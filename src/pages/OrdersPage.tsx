import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CalendarDays,
  MapPin,
  Package,
  ReceiptText,
  Truck,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import {
  fetchMyOrderById,
  fetchMyOrders,
  type Order,
  type OrderStatus,
} from '@/lib/api';
import { formatINR, resolveProductImage } from '@/lib/productImages';

interface OrdersPageProps {
  onNavigate: (path: string, hash?: string) => void;
}

const STATUS_STEPS: OrderStatus[] = [
  'Pending',
  'Processing',
  'Shipped',
  'Delivered',
];

const statusClass: Record<OrderStatus, string> = {
  Pending: 'border-amber-200 bg-amber-50 text-amber-800',
  Processing: 'border-blue-200 bg-blue-50 text-blue-800',
  Shipped: 'border-violet-200 bg-violet-50 text-violet-800',
  Delivered: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  Cancelled: 'border-red-200 bg-red-50 text-red-800',
};

function formatDate(value: string) {
  return new Date(`${value.slice(0, 10)}T00:00:00`).toLocaleDateString(
    undefined,
    { year: 'numeric', month: 'long', day: 'numeric' }
  );
}

export default function OrdersPage({ onNavigate }: OrdersPageProps) {
  const { isAuthenticated, isLoading } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<Order | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) onNavigate('/login');
  }, [isLoading, isAuthenticated, onNavigate]);

  useEffect(() => {
    if (!isAuthenticated) return;
    let active = true;
    setLoading(true);
    fetchMyOrders(1, 50)
      .then((res) => {
        if (active) setOrders(res.orders);
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Failed to load orders.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  const openDetails = async (order: Order) => {
    setDetailLoading(true);
    setSelected(order);
    try {
      const res = await fetchMyOrderById(order.id);
      setSelected(res.order);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load order details.');
    } finally {
      setDetailLoading(false);
    }
  };

  if (isLoading) {
    return (
      <section className="flex min-h-[calc(100vh-5rem)] items-center justify-center pt-28">
        <p className="text-sm text-ink-muted">Loading your orders…</p>
      </section>
    );
  }

  return (
    <section className="min-h-[calc(100vh-5rem)] pt-28 pb-20 sm:pt-32">
      <div className="container-x">
        <button
          type="button"
          onClick={() => onNavigate('/profile')}
          className="mb-8 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-ink-muted hover:text-tan"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Profile
        </button>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <div>
            <p className="eyebrow">Order History</p>
            <h1 className="mt-2 font-display text-3xl font-bold text-ink">
              Track Your Orders
            </h1>

            {loading ? (
              <p className="mt-6 text-sm text-ink-muted">Loading your orders…</p>
            ) : error ? (
              <p className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {error}
              </p>
            ) : orders.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-black/5 bg-white p-6 text-sm text-ink-muted">
                You haven&apos;t placed any orders yet.
              </div>
            ) : (
              <div className="mt-6 space-y-3">
                {orders.map((order) => (
                  <button
                    key={order.id}
                    type="button"
                    onClick={() => void openDetails(order)}
                    className={`w-full rounded-2xl border p-4 text-left transition-colors ${
                      selected?.id === order.id
                        ? 'border-tan bg-cream-deep/60'
                        : 'border-black/5 bg-white hover:border-tan/60'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-bold text-ink">
                          {order.order_number}
                        </p>
                        <p className="mt-1 text-xs text-ink-muted">
                          {new Date(order.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <span
                        className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold ${statusClass[order.order_status]}`}
                      >
                        {order.order_status}
                      </span>
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-black/5 pt-3">
                      <span className="text-xs text-ink-muted">
                        {order.item_count} item{order.item_count === 1 ? '' : 's'}
                      </span>
                      <span className="font-bold text-ink">
                        {formatINR(order.total_amount)}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-3xl border border-black/5 bg-white p-5 shadow-sm sm:p-7">
            {!selected ? (
              <div className="flex min-h-64 flex-col items-center justify-center text-center">
                <Package className="h-10 w-10 text-tan-dark" />
                <p className="mt-3 font-semibold text-ink">Select an order</p>
                <p className="mt-1 text-sm text-ink-muted">
                  View status, products and delivery details.
                </p>
              </div>
            ) : detailLoading ? (
              <p className="text-sm text-ink-muted">Loading order details…</p>
            ) : (
              <div>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-tan-dark">
                      {selected.order_number}
                    </p>
                    <h2 className="mt-1 font-display text-xl font-bold text-ink">
                      Order Details
                    </h2>
                  </div>
                  <span
                    className={`rounded-full border px-3 py-1 text-xs font-semibold ${statusClass[selected.order_status]}`}
                  >
                    {selected.order_status}
                  </span>
                </div>

                {selected.order_status !== 'Cancelled' && (
                  <div className="mt-5 grid grid-cols-4 gap-2">
                    {STATUS_STEPS.map((status, index) => {
                      const currentIndex = STATUS_STEPS.indexOf(selected.order_status);
                      const complete = currentIndex >= index;
                      return (
                        <div key={status} className="text-center">
                          <div
                            className={`mx-auto h-2 rounded-full ${complete ? 'bg-teal' : 'bg-black/10'}`}
                          />
                          <p className={`mt-2 text-[10px] ${complete ? 'font-semibold text-teal' : 'text-ink-muted'}`}>
                            {status}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="mt-6 space-y-3">
                  {selected.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-3 rounded-xl border border-black/5 p-3"
                    >
                      <img
                        src={resolveProductImage(item.product_image)}
                        alt={item.product_name}
                        className="h-14 w-14 rounded-lg object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-ink">
                          {item.product_name}
                        </p>
                        <p className="text-xs text-ink-muted">
                          Size {item.selected_size} · Qty {item.quantity}
                        </p>
                        <p className="text-xs text-ink-muted">
                          {formatINR(item.unit_price)} each
                        </p>
                      </div>
                      <p className="text-sm font-bold text-ink">
                        {formatINR(item.line_total)}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl bg-cream-deep/60 p-4">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-tan-dark">
                      <MapPin className="h-4 w-4" />
                      Delivery Address
                    </div>
                    <p className="mt-2 whitespace-pre-wrap text-sm text-ink">
                      {selected.shipping_address}
                    </p>
                  </div>
                  <div className="rounded-xl bg-cream-deep/60 p-4">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-tan-dark">
                      <CalendarDays className="h-4 w-4" />
                      Estimated Delivery
                    </div>
                    <p className="mt-2 text-sm font-semibold text-ink">
                      {selected.estimated_delivery_date
                        ? formatDate(selected.estimated_delivery_date)
                        : 'To be confirmed'}
                    </p>
                    <div className="mt-3 flex items-center gap-2 text-xs text-ink-muted">
                      <Truck className="h-3.5 w-3.5" />
                      {selected.payment_method}
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-black/5 pt-4">
                  <div className="flex items-center gap-2 text-sm text-ink-muted">
                    <ReceiptText className="h-4 w-4" />
                    Total
                  </div>
                  <p className="font-display text-xl font-bold text-ink">
                    {formatINR(selected.total_amount)}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
