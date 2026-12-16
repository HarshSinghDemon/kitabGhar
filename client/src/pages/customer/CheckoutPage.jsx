import { CheckCircle2, ShieldAlert } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import Input from '../../components/ui/Input.jsx';
import Select from '../../components/ui/Select.jsx';
import useAuth from '../../hooks/useAuth.js';
import useCart from '../../hooks/useCart.js';
import { fetchBookDetail } from '../../services/bookService.js';
import { checkoutOrder, fetchCart, verifyPayment } from '../../services/commerceService.js';
import { fetchIntegrationsStatus } from '../../services/phase3Service.js';

export function CheckoutPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { refreshCommerceState } = useCart();

  const directBookId = params.get('bookId');
  const initialCoupon = params.get('coupon') || '';

  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState({ subtotalAmount: 0, discountAmount: 0, totalAmount: 0 });
  const [billingName, setBillingName] = useState(
    user?.profile ? `${user.profile.firstName} ${user.profile.lastName}` : ''
  );
  const [billingEmail, setBillingEmail] = useState(user?.email || '');
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [provider, setProvider] = useState('mock_dev');
  const [razorpayReady, setRazorpayReady] = useState(false);
  const [couponCode, setCouponCode] = useState(initialCoupon);

  const [pendingSession, setPendingSession] = useState(null);
  const [paymentResult, setPaymentResult] = useState(null);
  const [error, setError] = useState(null);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    fetchIntegrationsStatus()
      .then((list) => {
        const gw = Array.isArray(list) ? list.find((i) => i.key === 'payment_gateway') : null;
        setRazorpayReady(Boolean(gw?.configured));
      })
      .catch(() => {});

    if (directBookId) {
      fetchBookDetail(directBookId)
        .then((res) => {
          const b = res.book;
          const unit = Number(b.discountPrice ?? b.price);
          setItems([{ ebook: b, quantity: 1 }]);
          setSummary({ subtotalAmount: unit, discountAmount: 0, totalAmount: unit });
        })
        .catch((err) => setError(err.message));
    } else {
      fetchCart(initialCoupon)
        .then((res) => {
          setItems(res.items || []);
          setSummary(res.summary);
        })
        .catch((err) => setError(err.message));
    }
  }, [directBookId, initialCoupon]);

  const handleCreateOrder = async (e) => {
    e.preventDefault();
    setError(null);
    setProcessing(true);
    try {
      const res = await checkoutOrder({
        ...(directBookId ? { ebookId: Number(directBookId) } : {}),
        couponCode: couponCode || null,
        paymentMethod,
        provider,
        billingName,
        billingEmail,
      });

      if (res.order.status === 'paid') {
        await refreshCommerceState();
        navigate(`/dashboard/orders/${res.order.id}`);
        return;
      }

      setPendingSession(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setProcessing(false);
    }
  };

  const handleVerifyPayment = async (simulateFailure = false) => {
    if (!pendingSession?.payment) return;
    setProcessing(true);
    setError(null);
    try {
      const res = await verifyPayment({
        paymentId: pendingSession.payment.id,
        provider,
        providerReference: pendingSession.payment.providerReference,
        simulateFailure,
      });
      setPaymentResult(res);
      if (res.success) {
        await refreshCommerceState();
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setProcessing(false);
    }
  };

  if (paymentResult?.data?.verified) {
    return (
      <Card className="mx-auto max-w-xl space-y-4 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
        <h2 className="font-editorial text-2xl font-bold text-ink dark:text-white">Payment Verified &amp; Order Complete</h2>
        <p className="text-sm text-ink-muted dark:text-slate-300">
          Reference: <code>{paymentResult.data.payment.providerReference}</code>. Your eBooks have been unlocked in My Library.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <Link to="/dashboard/library" className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white">
            Open My Library
          </Link>
          <Link
            to={`/dashboard/orders/${paymentResult.data.order.id}/invoice`}
            className="rounded-lg border border-paper-border px-4 py-2 text-sm font-medium"
          >
            View Invoice
          </Link>
        </div>
      </Card>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <h2 className="font-editorial text-2xl font-bold text-ink dark:text-white">Checkout</h2>

      {pendingSession ? (
        <Card className="space-y-4">
          <h3 className="font-editorial text-xl font-bold text-ink dark:text-white">
            Verify Payment ({pendingSession.order.orderNumber})
          </h3>
          <p className="text-sm text-ink-muted dark:text-slate-300">
            Order created for <strong>₹{Number(pendingSession.order.totalAmount).toFixed(2)}</strong> via{' '}
            <strong>{provider}</strong> ({paymentMethod}). Card details are never stored on KitabGhar servers.
          </p>

          {paymentResult && !paymentResult.success ? (
            <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-200">
              <ShieldAlert className="h-4 w-4 shrink-0" />
              <span>{paymentResult.data?.payment?.failureReason || 'Payment verification failed.'}</span>
            </div>
          ) : null}

          <div className="flex flex-wrap gap-3 pt-2">
            <Button onClick={() => handleVerifyPayment(false)} disabled={processing}>
              {processing ? 'Verifying...' : 'Confirm Payment (Dev Adapter)'}
            </Button>
            <Button variant="danger" onClick={() => handleVerifyPayment(true)} disabled={processing}>
              Simulate Payment Failure
            </Button>
          </div>
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <form onSubmit={handleCreateOrder} className="space-y-4 lg:col-span-7">
            <Card className="space-y-4">
              <h3 className="font-editorial text-lg font-bold text-ink dark:text-white">Billing &amp; Payment Method</h3>
              <Input label="Billing Name" required value={billingName} onChange={(e) => setBillingName(e.target.value)} />
              <Input label="Billing Email" type="email" required value={billingEmail} onChange={(e) => setBillingEmail(e.target.value)} />
              <Input label="Coupon Code" value={couponCode} onChange={(e) => setCouponCode(e.target.value)} placeholder="Optional (KITAB10)" />

              <Select label="Payment Method" value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
                <option value="card">Credit / Debit Card (Tokenized)</option>
                <option value="upi">UPI</option>
                <option value="easypaisa">Easypaisa</option>
                <option value="jazzcash">JazzCash</option>
                <option value="bank_transfer">Bank Transfer</option>
              </Select>

              <Select label="Payment Gateway Adapter" value={provider} onChange={(e) => setProvider(e.target.value)}>
                <option value="mock_dev">MockDevPaymentAdapter (Active Development Provider)</option>
                {razorpayReady ? (
                  <option value="razorpay">Razorpay (Live Merchant Gateway)</option>
                ) : (
                  <option value="razorpay" disabled>
                    Razorpay (Production Only — Unconfigured Locally)
                  </option>
                )}
              </Select>

              {error ? <p className="text-xs text-rose-600">{error}</p> : null}

              <Button type="submit" className="w-full" disabled={processing || items.length === 0}>
                {processing ? 'Initiating Order...' : `Place Order (₹${Number(summary.totalAmount).toFixed(2)})`}
              </Button>
            </Card>
          </form>

          <div className="lg:col-span-5">
            <Card className="space-y-3">
              <h3 className="font-editorial text-lg font-bold text-ink dark:text-white">Items ({items.length})</h3>
              <ul className="divide-y divide-paper-border text-sm ">
                {items.map((item, idx) => (
                  <li key={idx} className="flex justify-between py-2">
                    <span className="text-ink dark:text-slate-200">
                      {item.ebook?.title} × {item.quantity}
                    </span>
                    <span className="font-medium">
                      ₹{(Number(item.ebook?.discountPrice ?? item.ebook?.price ?? 0) * item.quantity).toFixed(2)}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="border-t border-paper-border pt-2 flex justify-between font-bold ">
                <span>Total</span>
                <span>₹{Number(summary.totalAmount).toFixed(2)}</span>
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}

export default CheckoutPage;
