import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Calendar,
  CreditCard,
  Loader2,
  Mail,
  MapPin,
  Package,
  Phone,
  RefreshCw,
  Save,
  Truck,
  User,
  X,
} from 'lucide-react';
import type { Order, OrderStatus } from '@/lib/api';
import { formatINR, resolveProductImage } from '@/lib/productImages';
import { EASE } from '@/utils/motion';
import {
  formatAdminDateTime,
  OrderStatusBadge,
  PaymentStatusBadge,
} from '@/components/admin/AdminStatusBadge';

const ORDER_STATUS_OPTIONS: OrderStatus[] = [
  'Pending',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
];

interface OrderDetailDrawerProps {
  order: Order | null;
  loading?: boolean;
  onClose: () => void;
  onStatusChange: (id: number, orderStatus: OrderStatus) => Promise<void>;
}

export default function OrderDetailDrawer({
  order,
  loading = false,
  onClose,
  onStatusChange,
}: OrderDetailDrawerProps) {
  const reduce = useReducedMotion();
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [draftStatus, setDraftStatus] = useState<OrderStatus | null>(null);

  useEffect(() => {
    setDraftStatus(order?.order_status ?? null);
  }, [order?.id, order?.order_status]);

  const handleSaveStatus = async () => {
    if (!order || !draftStatus || draftStatus === order.order_status || updatingStatus) return;
    setUpdatingStatus(true);
    try {
      await onStatusChange(order.id, draftStatus);
    } finally {
      setUpdatingStatus(false);
    }
  };

  const estimatedDelivery = order?.estimated_delivery_date
    ? new Date(`${order.estimated_delivery_date.slice(0, 10)}T00:00:00`).toLocaleDateString(
        'en-GB',
        { day: '2-digit', month: 'short', year: 'numeric' }
      )
    : 'Not available';

  return (
    <AnimatePresence>
      {(order || loading) && (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Order details">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-ink/40 backdrop-blur-sm"
          />
          <motion.div
            initial={{ x: reduce ? 0 : '100%' }}
            animate={{ x: 0 }}
            exit={{ x: reduce ? 0 : '100%' }}
            transition={{ duration: reduce ? 0 : 0.3, ease: EASE }}
            className="relative z-10 flex h-full w-full max-w-[896px] flex-col bg-white shadow-2xl"
          >
            {loading && !order ? (
              <div className="space-y-4 p-5">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-20 animate-pulse rounded-xl bg-cream-deep/70" />
                ))}
              </div>
            ) : order ? (
              <>
                <header className="shrink-0 border-b border-black/5 px-5 pb-4 pt-3">
                  <div className="flex items-start justify-between">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-aqua/25 px-2.5 py-1 text-[11px] font-semibold text-teal-deep">
                          Order #{order.id}
                        </span>
                        <OrderStatusBadge status={draftStatus ?? order.order_status} />
                      </div>
                      <h2 className="mt-2 font-display text-xl font-extrabold tracking-tight text-ink">
                        {order.order_number}
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={onClose}
                      aria-label="Close order details"
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-black/10 text-ink-muted hover:bg-cream"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-3">
                    <p className="mb-2 flex items-center gap-2 text-xs font-semibold text-ink">
                      <RefreshCw className="h-4 w-4 text-teal" />
                      Update Order Status
                    </p>
                    <div className="flex items-center gap-3">
                      <select
                        value={draftStatus ?? order.order_status}
                        onChange={(e) => setDraftStatus(e.target.value as OrderStatus)}
                        className="h-10 min-w-0 flex-1 rounded-xl border border-black/10 bg-cream px-3 text-sm font-semibold text-ink outline-none"
                        aria-label="Order status"
                      >
                        {ORDER_STATUS_OPTIONS.map((status) => (
                          <option key={status}>{status}</option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => void handleSaveStatus()}
                        disabled={!draftStatus || draftStatus === order.order_status || updatingStatus}
                        className="inline-flex h-10 items-center gap-2 rounded-xl bg-teal-deep px-5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        {updatingStatus ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                        Save Changes
                      </button>
                    </div>
                  </div>
                </header>

                <div className="flex-1 overflow-y-auto px-5 py-4">
                  <div className="grid grid-cols-3 rounded-xl bg-mist-deep/70 px-2 py-3">
                    <CustomerTile icon={User} label="Customer" value={order.customer_name || 'Not available'} />
                    <CustomerTile icon={Mail} label="Email" value={order.customer_email || 'Not available'} truncate />
                    <CustomerTile icon={Phone} label="Phone" value={order.customer_phone || 'Not available'} />
                  </div>

                  <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_280px]">
                    <section className="overflow-hidden rounded-xl border border-black/5">
                      <div className="flex items-center justify-between border-b border-black/5 px-4 py-3">
                        <h3 className="flex items-center gap-2 text-sm font-bold text-ink">
                          <Package className="h-4 w-4 text-teal" />
                          Products Purchased ({order.items.length})
                        </h3>
                        <span className="rounded-full bg-mist-deep px-2.5 py-1 text-[10px] font-semibold text-teal-deep">
                          {order.item_count} Items
                        </span>
                      </div>
                      <div className="divide-y divide-black/5">
                        {order.items.map((item) => (
                          <div key={item.id} className="flex items-center gap-3 px-3 py-2.5">
                            <img
                              src={resolveProductImage(item.product_image)}
                              alt=""
                              className="h-12 w-12 shrink-0 rounded-lg object-cover"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-xs font-bold text-ink">{item.product_name}</p>
                              <p className="mt-1 truncate text-[10px] text-ink-muted">
                                Product ID: {item.product_id ?? 'Archived'} · Size: {item.selected_size || 'N/A'} · Qty: {item.quantity}
                              </p>
                            </div>
                            <p className="shrink-0 text-xs font-bold tabular-nums text-ink">{formatINR(item.line_total)}</p>
                          </div>
                        ))}
                      </div>
                    </section>

                    <div className="space-y-4">
                      <section className="rounded-xl border border-black/5 p-4">
                        <h3 className="flex items-center gap-2 text-sm font-bold text-ink">
                          <Package className="h-4 w-4 text-teal" />
                          Order Summary
                        </h3>
                        <dl className="mt-3 space-y-2 text-xs">
                          <SummaryRow label="Subtotal" value={formatINR(order.subtotal)} />
                          <SummaryRow
                            label="Shipping Charges"
                            value={order.shipping_charge === 0 ? 'FREE' : formatINR(order.shipping_charge)}
                          />
                        </dl>
                        <div className="mt-3 flex items-center justify-between rounded-lg bg-mist-deep px-3 py-3">
                          <span className="text-sm font-bold text-ink">Final Amount</span>
                          <span className="font-display text-lg font-extrabold tabular-nums text-teal-deep">{formatINR(order.total_amount)}</span>
                        </div>
                      </section>

                      <section className="rounded-xl border border-black/5 p-4">
                        <h3 className="flex items-center gap-2 text-sm font-bold text-ink">
                          <CreditCard className="h-4 w-4 text-teal" />
                          Payment Information
                        </h3>
                        <dl className="mt-3 space-y-2.5 text-xs">
                          <SummaryRow label="Payment Method" value={order.payment_method || 'Not available'} />
                          <div className="flex items-center justify-between gap-3">
                            <dt className="text-ink-muted">Payment Status</dt>
                            <dd><PaymentStatusBadge status={order.payment_status} /></dd>
                          </div>
                          <SummaryRow label="Transaction ID" value={order.transaction_id || 'Not available'} />
                        </dl>
                      </section>
                    </div>
                  </div>

                  <section className="mt-4 rounded-xl bg-mist-deep/70 px-2 py-4">
                    <h3 className="mb-3 flex items-center gap-2 px-3 text-sm font-bold text-ink">
                      <Truck className="h-4 w-4 text-teal" />
                      Delivery Information
                    </h3>
                    <div className="grid grid-cols-3">
                      <DeliveryTile icon={MapPin} label="Shipping Address" value={order.shipping_address || 'Not available'} />
                      <DeliveryTile icon={Calendar} label="Estimated Delivery" value={estimatedDelivery} />
                      <DeliveryTile icon={RefreshCw} label="Last Updated" value={formatAdminDateTime(order.updated_at)} />
                    </div>
                  </section>
                </div>
              </>
            ) : null}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

function CustomerTile({
  icon: Icon,
  label,
  value,
  truncate = false,
}: {
  icon: typeof User;
  label: string;
  value: string;
  truncate?: boolean;
}) {
  return (
    <div className="flex min-w-0 items-center gap-3 border-r border-black/10 px-3 last:border-r-0">
      <Icon className="h-5 w-5 shrink-0 text-teal" />
      <div className="min-w-0">
        <p className={`text-xs font-semibold text-ink ${truncate ? 'truncate' : ''}`} title={truncate ? value : undefined}>{value}</p>
        <p className="mt-0.5 text-[10px] text-ink-muted">{label}</p>
      </div>
    </div>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-ink-muted">{label}</dt>
      <dd className="max-w-[60%] truncate text-right font-semibold tabular-nums text-ink">{value}</dd>
    </div>
  );
}

function DeliveryTile({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof MapPin;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-2 border-r border-black/10 px-3 last:border-r-0">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-teal" />
      <div className="min-w-0">
        <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-muted">{label}</p>
        <p className="mt-1 truncate text-xs font-semibold text-ink" title={value}>{value}</p>
      </div>
    </div>
  );
}
