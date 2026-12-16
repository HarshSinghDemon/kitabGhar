import { useEffect, useState } from 'react';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import DataTable from '../../components/ui/DataTable.jsx';
import useAuth from '../../hooks/useAuth.js';
import {
  cancelSubscription,
  fetchBillingHistory,
  fetchMySubscriptions,
  fetchSubscriptionPlans,
  renewSubscription,
  subscribeToPlan,
  verifyPayment,
} from '../../services/commerceService.js';

export function SubscriptionsPage() {
  const { user, isAuthenticated } = useAuth();
  const [plans, setPlans] = useState([]);
  const [subs, setSubs] = useState([]);
  const [billing, setBilling] = useState([]);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadAll = async () => {
    setLoading(true);
    setError(null);
    try {
      const p = await fetchSubscriptionPlans();
      setPlans(p);
      if (isAuthenticated) {
        const [s, b] = await Promise.all([fetchMySubscriptions(), fetchBillingHistory()]);
        setSubs(s);
        setBilling(b);
      }
    } catch (err) {
      setError(err?.message || 'Unable to load subscription plans and billing history.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, [isAuthenticated]);

  const handleSubscribe = async (planId) => {
    if (!isAuthenticated) {
      setError('Please sign in to activate a membership plan.');
      return;
    }
    setMessage(null);
    setError(null);
    try {
      const created = await subscribeToPlan({ planId, paymentMethod: 'card', provider: 'mock_dev' });
      if (created.payment && created.payment.status === 'pending') {
        await verifyPayment({
          paymentId: created.payment.id,
          provider: 'mock_dev',
          providerReference: created.payment.providerReference,
        });
      }
      setMessage('Subscription activated and verified.');
      await loadAll();
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to complete subscription activation.');
    }
  };

  if (loading) return <p className="text-sm text-ink-muted">Loading plans &amp; billing...</p>;

  const billingCols = [
    { key: 'created_at', label: 'Date', render: (r) => new Date(r.created_at).toLocaleDateString() },
    { key: 'providerReference', label: 'Reference', render: (r) => <span className="font-mono text-xs">{r.providerReference}</span> },
    { key: 'paymentMethod', label: 'Method' },
    { key: 'amount', label: 'Amount', render: (r) => `₹${Number(r.amount).toFixed(2)}` },
    {
      key: 'status',
      label: 'Status',
      render: (r) => (
        <Badge tone={r.status === 'completed' ? 'success' : r.status === 'refunded' ? 'warning' : 'danger'}>
          {r.status}
        </Badge>
      ),
    },
  ];

  return (
    <div className="space-y-8">
      {error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
          {error}
        </div>
      ) : null}
      {message ? (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200">
          {message}
        </div>
      ) : null}

      <section className="space-y-4">
        <h2 className="font-editorial text-2xl font-medium text-ink">Subscription Plans</h2>
        <div className="grid gap-5 md:grid-cols-3">
          {plans.map((plan) => (
            <Card key={plan.id} className="flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <Badge tone="accent">{plan.billingCycle}</Badge>
                <h3 className="font-editorial text-xl font-medium text-ink">{plan.name}</h3>
                <p className="text-2xl font-semibold tabular-nums text-ink">
                  {Number(plan.price) === 0 ? 'Free' : `₹${Number(plan.price).toFixed(0)}`}
                </p>
                <p className="font-reading text-sm text-ink-muted">{plan.description}</p>
                <p className="text-xs text-ink-muted">
                  Up to {plan.maxDevices} devices • {plan.offlineDownloadLimit} offline downloads
                </p>
              </div>
              <Button onClick={() => handleSubscribe(plan.id)}>
                {isAuthenticated ? 'Select Plan' : 'Sign In to Subscribe'}
              </Button>
            </Card>
          ))}
        </div>
      </section>

      {isAuthenticated ? (
        <>
          <section className="space-y-4">
            <h2 className="font-editorial text-2xl font-medium text-ink">My Subscriptions</h2>
        {subs.length === 0 ? (
          <Card><p className="text-sm text-ink-muted">No subscriptions yet.</p></Card>
        ) : (
          <div className="space-y-3">
            {subs.map((sub) => (
              <Card key={sub.id} className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-ink dark:text-white">{sub.plan?.name}</h3>
                    <Badge tone={sub.status === 'active' ? 'success' : 'warning'}>{sub.status}</Badge>
                  </div>
                  <p className="text-xs text-ink-muted">
                    Valid: {new Date(sub.startsAt).toLocaleDateString()} — {new Date(sub.endsAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex gap-2">
                  {sub.status === 'active' ? (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={async () => {
                        await cancelSubscription(sub.id);
                        await loadAll();
                      }}
                    >
                      Cancel
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      onClick={async () => {
                        await renewSubscription(sub.id);
                        await loadAll();
                      }}
                    >
                      Renew
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="font-editorial text-2xl font-medium text-ink">Billing History</h2>
        <DataTable columns={billingCols} rows={billing} emptyText="No payment transactions recorded." />
      </section>
        </>
      ) : null}
    </div>
  );
}

export default SubscriptionsPage;
