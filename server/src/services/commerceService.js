import crypto from 'node:crypto';
import models, { sequelize } from '../models/index.js';
import ApiError from '../utils/ApiError.js';
import { recordAuditLog } from '../utils/audit.js';
import { getPaymentAdapter } from './paymentAdapter.js';
import { calculateCartSummary } from './wishlistCartService.js';

function generateOrderNumber() {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `BOOK-ORD-${datePart}-${rand}`;
}

function generateInvoiceNumber() {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `INV-${datePart}-${rand}`;
}

async function grantOrderEntitlements(order, transaction) {
  const items = await models.OrderItem.findAll({
    where: { orderId: order.id },
    transaction,
  });

  for (const item of items) {
    const [existing] = await models.PersonalLibrary.findOrCreate({
      where: { userId: order.userId, ebookId: item.ebookId },
      defaults: {
        userId: order.userId,
        ebookId: item.ebookId,
        acquisitionType: Number(item.unitPrice) === 0 ? 'free' : 'purchase',
        orderItemId: item.id,
        acquiredAt: new Date(),
      },
      transaction,
    });
    if (existing && !existing.orderItemId) {
      await existing.update({ orderItemId: item.id }, { transaction });
    }
  }

  await models.CartItem.destroy({ where: { userId: order.userId }, transaction });

  await models.Notification.create(
    {
      userId: order.userId,
      type: 'order_confirmed',
      title: 'Order Confirmed',
      message: `Your order ${order.orderNumber} is confirmed. Your eBooks are now available in My Library.`,
      channel: 'in_app',
      metadataJson: { orderId: order.id, orderNumber: order.orderNumber },
    },
    { transaction }
  );
}

export async function createCheckoutOrder(userId, payload, req = null) {
  const user = await models.User.findByPk(userId, {
    include: [{ model: models.CustomerProfile, as: 'profile' }],
  });
  if (!user) throw ApiError.notFound('User not found');

  let lineTargets = [];
  if (payload.ebookId) {
    const book = await models.Ebook.findByPk(payload.ebookId);
    if (!book || book.status !== 'published') {
      throw ApiError.notFound('Selected eBook is not available');
    }
    lineTargets = [{ ebook: book, quantity: 1 }];
  } else {
    const cartItems = await models.CartItem.findAll({
      where: { userId },
      include: [{ model: models.Ebook, as: 'ebook' }],
    });
    if (cartItems.length === 0) {
      throw ApiError.badRequest('Your shopping cart is empty');
    }
    lineTargets = cartItems.filter((c) => c.ebook && c.ebook.status === 'published');
    if (lineTargets.length === 0) {
      throw ApiError.badRequest('No published eBooks found in cart');
    }
  }

  const summary = calculateCartSummary(lineTargets, payload.couponCode);
  const isFreeOrder = summary.totalAmount === 0;
  const adapter = getPaymentAdapter(payload.provider || 'mock_dev');

  const result = await sequelize.transaction(async (t) => {
    const order = await models.Order.create(
      {
        orderNumber: generateOrderNumber(),
        invoiceNumber: generateInvoiceNumber(),
        userId,
        status: isFreeOrder ? 'paid' : 'pending',
        subtotalAmount: summary.subtotalAmount,
        discountAmount: summary.discountAmount,
        taxAmount: summary.taxAmount,
        totalAmount: summary.totalAmount,
        currency: summary.currency,
        couponCode: summary.couponCode,
        billingName:
          payload.billingName ||
          (user.profile ? `${user.profile.firstName} ${user.profile.lastName}` : user.email),
        billingEmail: payload.billingEmail || user.email,
        orderedAt: new Date(),
      },
      { transaction: t }
    );

    for (const target of lineTargets) {
      const book = target.ebook;
      const unitPrice = book.discountPrice !== null ? Number(book.discountPrice) : Number(book.price);
      const quantity = Number(target.quantity || 1);
      await models.OrderItem.create(
        {
          orderId: order.id,
          ebookId: book.id,
          unitPrice,
          quantity,
          lineTotal: Number((unitPrice * quantity).toFixed(2)),
        },
        { transaction: t }
      );
    }

    let payment = null;
    let paymentIntent = null;

    if (isFreeOrder) {
      payment = await models.Payment.create(
        {
          orderId: order.id,
          userId,
          paymentMethod: 'wallet',
          providerReference: `FREE-${order.orderNumber}`,
          amount: 0,
          currency: summary.currency,
          status: 'completed',
          paidAt: new Date(),
          metadataJson: { freeCheckout: true },
        },
        { transaction: t }
      );
      await grantOrderEntitlements(order, t);
    } else {
      paymentIntent = await adapter.createIntent({
        amount: summary.totalAmount,
        currency: summary.currency,
        referenceId: order.orderNumber,
      });

      payment = await models.Payment.create(
        {
          orderId: order.id,
          userId,
          paymentMethod: payload.paymentMethod || 'card',
          providerReference: paymentIntent.intentReference,
          amount: summary.totalAmount,
          currency: summary.currency,
          status: 'pending',
          metadataJson: { provider: adapter.name, intent: paymentIntent },
        },
        { transaction: t }
      );
    }

    return { order, payment, paymentIntent };
  });

  await recordAuditLog({
    actorUserId: userId,
    action: isFreeOrder ? 'order.completed_free' : 'order.checkout_initiated',
    entityType: 'order',
    entityId: result.order.id,
    req,
    details: { totalAmount: summary.totalAmount, orderNumber: result.order.orderNumber },
  });

  const fullOrder = await getOrderDetail(userId, result.order.id, false);
  return {
    order: fullOrder,
    payment: result.payment,
    paymentIntent: result.paymentIntent,
  };
}

export async function verifyPaymentOnBackend(userId, payload, req = null) {
  const payment = await models.Payment.findOne({
    where: { id: payload.paymentId, userId },
  });

  if (!payment) {
    throw ApiError.notFound('Payment record not found');
  }

  if (payment.status === 'completed') {
    return { payment, verified: true };
  }

  const adapter = getPaymentAdapter(payload.provider || payment.metadataJson?.provider || 'mock_dev');
  const verification = await adapter.verifyPayment({
    payment,
    razorpayOrderId: payload.razorpayOrderId,
    razorpayPaymentId: payload.razorpayPaymentId,
    razorpaySignature: payload.razorpaySignature,
    simulateFailure: payload.simulateFailure,
    failureReason: payload.failureReason,
  });

  await sequelize.transaction(async (t) => {
    if (!verification.verified) {
      await payment.update(
        {
          status: 'failed',
          failureReason: verification.reason || 'Payment verification failed',
        },
        { transaction: t }
      );
      return;
    }

    await payment.update(
      {
        status: 'completed',
        paidAt: new Date(),
        providerReference: verification.providerReference || payment.providerReference,
        failureReason: null,
      },
      { transaction: t }
    );

    if (payment.orderId) {
      const order = await models.Order.findByPk(payment.orderId, { transaction: t });
      if (order) {
        await order.update({ status: 'paid' }, { transaction: t });
        await grantOrderEntitlements(order, t);
      }
    }

    if (payment.subscriptionId) {
      const sub = await models.Subscription.findByPk(payment.subscriptionId, { transaction: t });
      if (sub) {
        await sub.update({ status: 'active' }, { transaction: t });
        await models.Notification.create(
          {
            userId,
            type: 'subscription_active',
            title: 'Subscription Activated',
            message: 'Your KitabGhar subscription is now active.',
            channel: 'in_app',
            metadataJson: { subscriptionId: sub.id },
          },
          { transaction: t }
        );
      }
    }
  });

  await recordAuditLog({
    actorUserId: userId,
    action: verification.verified ? 'payment.verified' : 'payment.failed',
    entityType: 'payment',
    entityId: payment.id,
    req,
    details: { status: verification.status, reason: verification.reason || null },
  });

  const refreshedPayment = await models.Payment.findByPk(payment.id);
  const order = refreshedPayment.orderId ? await getOrderDetail(userId, refreshedPayment.orderId, false) : null;
  const subscription = refreshedPayment.subscriptionId
    ? await models.Subscription.findByPk(refreshedPayment.subscriptionId, {
        include: [{ model: models.SubscriptionPlan, as: 'plan' }],
      })
    : null;

  return {
    verified: verification.verified,
    payment: refreshedPayment,
    order,
    subscription,
  };
}

export async function getUserOrders(userId) {
  return models.Order.findAll({
    where: { userId },
    include: [
      {
        model: models.OrderItem,
        as: 'items',
        include: [
          {
            model: models.Ebook,
            as: 'ebook',
            attributes: ['id', 'title', 'slug', 'coverImageUrl'],
            include: [{ model: models.Author, as: 'author', attributes: ['id', 'penName'] }],
          },
        ],
      },
      { model: models.Payment, as: 'payments' },
    ],
    order: [['orderedAt', 'DESC']],
  });
}

export async function getOrderDetail(userId, orderId, isAdmin = false) {
  const where = isAdmin ? { id: orderId } : { id: orderId, userId };
  const order = await models.Order.findOne({
    where,
    include: [
      {
        model: models.OrderItem,
        as: 'items',
        include: [
          {
            model: models.Ebook,
            as: 'ebook',
            include: [
              { model: models.Author, as: 'author', attributes: ['id', 'penName'] },
              { model: models.EbookFile, as: 'files', attributes: ['id', 'format', 'fileSizeBytes', 'isSample'] },
            ],
          },
        ],
      },
      { model: models.Payment, as: 'payments' },
    ],
  });

  if (!order) throw ApiError.notFound('Order not found');
  return order;
}

export async function getBillingHistory(userId) {
  return models.Payment.findAll({
    where: { userId },
    include: [
      { model: models.Order, as: 'order', attributes: ['id', 'orderNumber', 'invoiceNumber', 'status'] },
      {
        model: models.Subscription,
        as: 'subscription',
        include: [{ model: models.SubscriptionPlan, as: 'plan', attributes: ['id', 'name', 'billingCycle'] }],
      },
    ],
    order: [['created_at', 'DESC']],
  });
}

export async function refundPayment(paymentId, reason, actor, req = null) {
  const payment = await models.Payment.findByPk(paymentId);
  if (!payment) throw ApiError.notFound('Payment not found');
  if (payment.status !== 'completed') {
    throw ApiError.badRequest('Only completed payments can be refunded');
  }

  await sequelize.transaction(async (t) => {
    await payment.update(
      {
        status: 'refunded',
        refundReason: reason,
        refundedAt: new Date(),
      },
      { transaction: t }
    );

    if (payment.orderId) {
      await models.Order.update({ status: 'refunded' }, { where: { id: payment.orderId }, transaction: t });
    }
  });

  await recordAuditLog({
    actorUserId: actor.sub,
    action: 'payment.refund',
    entityType: 'payment',
    entityId: payment.id,
    req,
    details: { reason },
  });

  return models.Payment.findByPk(payment.id);
}

// --- Subscriptions ---
export async function listSubscriptionPlans() {
  return models.SubscriptionPlan.findAll({
    where: { isActive: true },
    order: [['price', 'ASC']],
  });
}

export async function getUserSubscriptions(userId) {
  return models.Subscription.findAll({
    where: { userId },
    include: [
      { model: models.SubscriptionPlan, as: 'plan' },
      { model: models.Payment, as: 'payments' },
    ],
    order: [['created_at', 'DESC']],
  });
}

function computeEndDate(startDate, billingCycle) {
  const end = new Date(startDate);
  if (billingCycle === 'annual') {
    end.setFullYear(end.getFullYear() + 1);
  } else if (billingCycle === 'quarterly') {
    end.setMonth(end.getMonth() + 3);
  } else {
    end.setMonth(end.getMonth() + 1);
  }
  return end;
}

export async function subscribeToPlan(userId, payload, req = null) {
  const plan = await models.SubscriptionPlan.findOne({
    where: { id: payload.planId, isActive: true },
  });
  if (!plan) throw ApiError.notFound('Subscription plan not found');

  const isFree = Number(plan.price) === 0;
  const startsAt = new Date();
  const endsAt = computeEndDate(startsAt, plan.billingCycle);
  const adapter = getPaymentAdapter(payload.provider || 'mock_dev');

  const result = await sequelize.transaction(async (t) => {
    const subscription = await models.Subscription.create(
      {
        userId,
        planId: plan.id,
        status: isFree ? 'active' : 'past_due',
        startsAt,
        endsAt,
        autoRenew: true,
      },
      { transaction: t }
    );

    if (isFree) {
      const payment = await models.Payment.create(
        {
          subscriptionId: subscription.id,
          userId,
          paymentMethod: 'wallet',
          providerReference: `FREE-SUB-${subscription.id}-${Date.now()}`,
          amount: 0,
          currency: plan.currency,
          status: 'completed',
          paidAt: new Date(),
        },
        { transaction: t }
      );
      return { subscription, payment, paymentIntent: null };
    }

    const paymentIntent = await adapter.createIntent({
      amount: Number(plan.price),
      currency: plan.currency,
      referenceId: `SUB-${subscription.id}`,
    });

    const payment = await models.Payment.create(
      {
        subscriptionId: subscription.id,
        userId,
        paymentMethod: payload.paymentMethod || 'card',
        providerReference: paymentIntent.intentReference,
        amount: Number(plan.price),
        currency: plan.currency,
        status: 'pending',
        metadataJson: { provider: adapter.name, intent: paymentIntent },
      },
      { transaction: t }
    );

    return { subscription, payment, paymentIntent };
  });

  await recordAuditLog({
    actorUserId: userId,
    action: 'subscription.created',
    entityType: 'subscription',
    entityId: result.subscription.id,
    req,
    details: { planSlug: plan.slug },
  });

  return result;
}

export async function cancelSubscription(userId, subscriptionId) {
  const sub = await models.Subscription.findOne({ where: { id: subscriptionId, userId } });
  if (!sub) throw ApiError.notFound('Subscription not found');
  await sub.update({ status: 'cancelled', autoRenew: false, cancelledAt: new Date() });
  return sub;
}

export async function renewSubscription(userId, subscriptionId) {
  const sub = await models.Subscription.findOne({
    where: { id: subscriptionId, userId },
    include: [{ model: models.SubscriptionPlan, as: 'plan' }],
  });
  if (!sub) throw ApiError.notFound('Subscription not found');

  const baseDate = new Date(sub.endsAt) > new Date() ? new Date(sub.endsAt) : new Date();
  const nextEnd = computeEndDate(baseDate, sub.plan?.billingCycle || 'monthly');
  await sub.update({ status: 'active', autoRenew: true, cancelledAt: null, endsAt: nextEnd });
  return sub;
}
