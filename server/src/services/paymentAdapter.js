import crypto from 'node:crypto';
import ApiError from '../utils/ApiError.js';

class MockDevPaymentAdapter {
  constructor() {
    this.name = 'mock_dev';
  }

  async createIntent({ amount, currency, referenceId }) {
    return {
      provider: this.name,
      intentReference: `DEV-INTENT-${referenceId}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
      amount,
      currency,
      mode: 'development_adapter',
    };
  }

  async verifyPayment({ payment, simulateFailure = false, failureReason = null }) {
    if (simulateFailure) {
      return {
        verified: false,
        status: 'failed',
        reason: failureReason || 'Simulated payment failure in development adapter',
        providerReference: payment.providerReference || `DEV-FAIL-${Date.now()}`,
      };
    }

    return {
      verified: true,
      status: 'completed',
      providerReference:
        payment.providerReference || `DEV-PAY-${crypto.randomBytes(5).toString('hex').toUpperCase()}`,
    };
  }
}

class RazorpayPaymentAdapter {
  constructor() {
    this.name = 'razorpay';
    this.keyId = process.env.RAZORPAY_KEY_ID || '';
    this.keySecret = process.env.RAZORPAY_KEY_SECRET || '';
  }

  assertConfigured() {
    if (!this.keyId || !this.keySecret) {
      throw new ApiError(
        501,
        'Razorpay merchant credentials (RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET) are not configured. Use mock_dev adapter in development.'
      );
    }
  }

  async createIntent({ amount, currency, referenceId }) {
    this.assertConfigured();
    return {
      provider: this.name,
      intentReference: `rzp_order_${referenceId}`,
      amount,
      currency,
      keyId: this.keyId,
    };
  }

  async verifyPayment({ razorpayOrderId, razorpayPaymentId, razorpaySignature }) {
    this.assertConfigured();
    if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      return {
        verified: false,
        status: 'failed',
        reason: 'Missing Razorpay signature verification fields',
      };
    }

    const expectedSignature = crypto
      .createHmac('sha256', this.keySecret)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest('hex');

    const valid = expectedSignature === razorpaySignature;
    return {
      verified: valid,
      status: valid ? 'completed' : 'failed',
      providerReference: razorpayPaymentId,
      reason: valid ? null : 'Razorpay signature mismatch',
    };
  }
}

const adapters = {
  mock_dev: new MockDevPaymentAdapter(),
  razorpay: new RazorpayPaymentAdapter(),
};

export function getPaymentAdapterStatus() {
  const keyId = (process.env.RAZORPAY_KEY_ID || '').trim();
  const keySecret = (process.env.RAZORPAY_KEY_SECRET || '').trim();
  const razorpayConfigured = Boolean(keyId && keySecret);
  return {
    configured: razorpayConfigured,
    fallbackActive: true,
    defaultDevelopmentProvider: 'mock_dev',
    activeProvider: razorpayConfigured ? 'razorpay' : 'mock_dev',
    supportedProviders: [
      { key: 'mock_dev', name: 'MockDevPaymentAdapter', available: true, mode: 'development_adapter' },
      { key: 'razorpay', name: 'Razorpay', available: razorpayConfigured, mode: razorpayConfigured ? 'live_gateway' : 'requires_credentials' },
    ],
  };
}

export function getPaymentAdapter(provider = 'mock_dev') {
  const adapter = adapters[provider];
  if (!adapter) {
    throw ApiError.badRequest(`Unsupported payment provider "${provider}"`);
  }
  return adapter;
}
