import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Badge from '../../components/ui/Badge.jsx';
import DataTable from '../../components/ui/DataTable.jsx';
import { fetchOrders } from '../../services/commerceService.js';

export function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchOrders()
      .then(setOrders)
      .catch((err) => setError(err?.response?.data?.message || 'Unable to load your order history.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-sm text-ink-muted">Loading orders...</p>;
  if (error) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
        {error}
      </div>
    );
  }

  const columns = [
    { key: 'orderNumber', label: 'Order #' },
    { key: 'invoiceNumber', label: 'Invoice #', render: (r) => r.invoiceNumber || '—' },
    { key: 'orderedAt', label: 'Date', render: (r) => new Date(r.orderedAt).toLocaleDateString() },
    { key: 'totalAmount', label: 'Total', render: (r) => `₹${Number(r.totalAmount).toFixed(2)}` },
    {
      key: 'status',
      label: 'Status',
      render: (r) => (
        <Badge tone={r.status === 'paid' ? 'success' : r.status === 'refunded' ? 'danger' : 'warning'}>
          {r.status}
        </Badge>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <div className="flex gap-3 text-xs font-semibold text-accent">
          <Link to={`/dashboard/orders/${r.id}`} className="hover:underline">Details</Link>
          <Link to={`/dashboard/orders/${r.id}/invoice`} className="hover:underline">Invoice</Link>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <h2 className="font-editorial text-2xl font-bold text-ink dark:text-white">Orders &amp; Purchase History</h2>
      <DataTable columns={columns} rows={orders} emptyText="No orders placed yet." />
    </div>
  );
}

export default OrdersPage;
