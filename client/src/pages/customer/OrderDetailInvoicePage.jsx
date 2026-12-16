import { Download, Printer } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import { fetchOrderDetail } from '../../services/commerceService.js';

export function OrderDetailInvoicePage({ invoiceMode = false }) {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const apiBase = import.meta.env.VITE_API_BASE_URL || '/api/v1';

  useEffect(() => {
    fetchOrderDetail(id).then(setOrder).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <p className="text-sm text-ink-muted">Loading order...</p>;
  if (!order) return <p className="text-sm text-ink-muted">Order not found.</p>;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-editorial text-2xl font-bold text-ink dark:text-white">
            {invoiceMode ? `Invoice ${order.invoiceNumber || order.orderNumber}` : `Order ${order.orderNumber}`}
          </h2>
          <p className="text-xs text-ink-muted">Placed on {new Date(order.orderedAt).toLocaleString()}</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge tone={order.status === 'paid' ? 'success' : 'warning'}>{order.status}</Badge>
          {invoiceMode ? (
            <Button variant="secondary" size="sm" onClick={() => window.print()}>
              <Printer className="h-4 w-4" /> Print Invoice
            </Button>
          ) : (
            <Link
              to={`/dashboard/orders/${order.id}/invoice`}
              className="rounded-lg border border-paper-border px-3 py-1.5 text-xs font-semibold"
            >
              View Invoice
            </Link>
          )}
        </div>
      </div>

      <Card className="space-y-6">
        <div className="grid gap-4 border-b border-paper-border pb-4 text-sm sm:grid-cols-2 ">
          <div>
            <p className="text-xs font-semibold uppercase text-ink-soft">Billed To</p>
            <p className="mt-1 font-medium text-ink dark:text-white">{order.billingName || 'Customer'}</p>
            <p className="text-xs text-ink-muted">{order.billingEmail}</p>
          </div>
          <div className="sm:text-right">
            <p className="text-xs font-semibold uppercase text-ink-soft">Payment Reference</p>
            <p className="mt-1 font-mono text-xs text-ink dark:text-white">
              {order.payments?.[0]?.providerReference || 'Pending'}
            </p>
            <p className="text-xs text-ink-muted">
              Method: {order.payments?.[0]?.paymentMethod || 'N/A'} ({order.payments?.[0]?.status || 'pending'})
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {(order.items || []).map((item) => {
            const fullFiles = (item.ebook?.files || []).filter((f) => !f.isSample);
            return (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-4 border-b border-paper-border/70 pb-3 last:border-0 "
              >
                <div>
                  <p className="font-editorial text-lg font-semibold text-ink dark:text-white">{item.ebook?.title}</p>
                  <p className="text-xs text-ink-muted">
                    {item.ebook?.author?.penName} • Qty {item.quantity} × ₹{Number(item.unitPrice).toFixed(2)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-semibold">₹{Number(item.lineTotal).toFixed(2)}</span>
                  {order.status === 'paid' && !invoiceMode
                    ? fullFiles.map((f) => (
                        <a
                          key={f.id}
                          href={`${apiBase}/books/${item.ebook.id}/download/${f.format}`}
                          className="inline-flex items-center gap-1 rounded-full bg-ink px-3 py-1 text-xs font-medium text-paper hover:opacity-90"
                        >
                          <Download className="h-3.5 w-3.5" /> {f.format.toUpperCase()}
                        </a>
                      ))
                    : null}
                </div>
              </div>
            );
          })}
        </div>

        <div className="space-y-1.5 border-t border-paper-border pt-4 text-sm ">
          <div className="flex justify-between">
            <span className="text-ink-muted">Subtotal</span>
            <span>₹{Number(order.subtotalAmount).toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-ink-muted">Discount</span>
            <span>-₹{Number(order.discountAmount).toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-base font-bold">
            <span>Total</span>
            <span>₹{Number(order.totalAmount).toFixed(2)}</span>
          </div>
        </div>
      </Card>
    </div>
  );
}

export default OrderDetailInvoicePage;
