import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Calendar,
  CreditCard,
  Hash,
  Loader2,
  Mail,
  MapPin,
  Package,
  Phone,
  Truck,
  UserCheck,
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
  const [updatingStatus, setUpdatingStatus] = useState<OrderStatus | null>(
    null
  );

  const handleSelectStatus = async (status: OrderStatus) => {
    if (!order || order.order_status === status || updatingStatus) return;
    setUpdatingStatus(status);
    try {
      await onStatusChange(order.id, status);
    } finally {
      setUpdatingStatus(null);
    }
  };

  const isCancelled = order?.order_status === 'Cancelled';

  return (
    <AnimatePresence>
      {(order || loading) && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Order details"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-ink/40 backdrop-blur-xs"
          />

          <motion.div
            initial={{ x: reduce ? 0 : '100%' }}
            animate={{ x: 0 }}
            exit={{ x: reduce ? 0 : '100%' }}
            transition={{ duration: reduce ? 0 : 0.3, ease: EASE }}
            className="relative z-10 flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-black/5 px-6 py-5">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <p className="eyebrow">
                    {order ? `Order #${order.id}` : 'Order Details'}
                  </p>
                  {order && <OrderStatusBadge status={order.order_status} />}
                  {order && (
                    <PaymentStatusBadge status={order.payment_status} />
                  )}
                </div>
                <h2 className="mt-1.5 truncate font-display text-xl font-bold text-ink">
                  {order ? order.order_number : 'Loading order…'}
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close order details"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-black/10 text-ink-muted transition-colors hover:bg-cream hover:text-ink"
              >
                <X className="h-4 w-4" strokeWidth={2} />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-6">
              {loading && !order ? (
                <div className="space-y-4">
                  {[1, 2, 3, 4].map((i) => (
                    <div
                      key={i}
                      className="h-20 animate-pulse rounded-2xl bg-cream-deep/70"
                    />
                  ))}
                </div>
              ) : order ? (
                <div className="space-y-6">
                  {/* Order Status Workflow */}
                  <div className="rounded-2xl border border-tan/25 bg-cream p-4">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-tan-dark">
                        Update Order Status
                      </p>
                      {isCancelled && (
                        <span className="text-[11px] font-medium text-red-700">
                          Cancelled orders cannot be reopened
                        </span>
                      )}
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
                      {ORDER_STATUS_OPTIONS.map((status) => {
                        const isActive = order.order_status === status;
                        const isBusy = updatingStatus === status;
                        const disabled =
                          Boolean(updatingStatus) ||
                          (isCancelled && status !== 'Cancelled');
                        return (
                          <button
                            key={status}
                            type="button"
                            disabled={disabled}
                            onClick={() => void handleSelectStatus(status)}
                            className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-all duration-200 ${
                              isActive
                                ? 'border-ink bg-ink text-cream shadow-sm'
                                : 'border-black/10 bg-white text-ink-soft hover:border-tan hover:text-ink'
                            } disabled:cursor-not-allowed disabled:opacity-55`}
                          >
                            {isBusy && (
                              <Loader2
                                className="h-3.5 w-3.5 animate-spin"
                                strokeWidth={2}
                              />
                            )}
                            {status}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Customer Details */}
                  <div>
                    <h3 className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-ink-muted">
                      Customer Information
                    </h3>
                    <div className="grid gap-3 sm:grid-cols-3">
                      <InfoTile
                        icon={UserCheck}
                        label="Customer Name"
                        value={order.customer_name}
                      />
                      <InfoTile
                        icon={Mail}
                        label="Email Address"
                        value={order.customer_email}
                      />
                      <InfoTile
                        icon={Phone}
                        label="Phone Number"
                        value={order.customer_phone}
                      />
                    </div>
                  </div>

                  {/* Products Purchased */}
                  <div>
                    <div className="mb-3 flex items-center justify-between">
                      <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-muted">
                        Products Purchased ({order.item_count})
                      </h3>
                    </div>
                    <div className="divide-y divide-black/5 rounded-2xl border border-black/5 bg-cream-deep/30">
                      {order.items.map((item) => (
                        <div
                          key={item.id}
                          className="flex flex-wrap items-center justify-between gap-4 p-4"
                        >
                          <div className="flex items-center gap-3.5">
                            <img
                              src={resolveProductImage(item.product_image)}
                              alt={item.product_name}
                              className="h-14 w-14 rounded-xl border border-black/5 object-cover"
                            />
                            <div>
                              <p className="font-semibold text-ink">
                                {item.product_name}
                              </p>
                              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-muted">
                                <span>
                                  Product ID:{' '}
                                  <strong className="text-ink-soft">
                                    {item.product_id ?? 'Archived'}
                                  </strong>
                                </span>
                                {item.selected_size && (
                                  <span>
                                    Size:{' '}
                                    <strong className="text-ink-soft">
                                      {item.selected_size}
                                    </strong>
                                  </span>
                                )}
                                <span>
                                  Qty:{' '}
                                  <strong className="text-ink-soft">
                                    {item.quantity}
                                  </strong>
                                </span>
                                <span>
                                  Unit Price:{' '}
                                  <strong className="text-ink-soft">
                                    {formatINR(item.unit_price)}
                                  </strong>
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-[11px] uppercase tracking-[0.14em] text-ink-muted">
                              Subtotal
                            </p>
                            <p className="font-display text-sm font-bold text-ink">
                              {formatINR(item.line_total)}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Order Summary & Payment */}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-2xl border border-black/5 bg-cream-deep/40 p-4">
                      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-tan-dark">
                        <Package className="h-4 w-4" strokeWidth={2} />
                        <span>Order Summary</span>
                      </div>
                      <dl className="mt-3 space-y-2 text-xs">
                        <div className="flex justify-between">
                          <dt className="text-ink-muted">Order ID</dt>
                          <dd className="font-semibold text-ink">
                            {order.order_number} (#{order.id})
                          </dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-ink-muted">Order Date</dt>
                          <dd className="font-medium text-ink-soft">
                            {formatAdminDateTime(order.created_at)}
                          </dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-ink-muted">Subtotal</dt>
                          <dd className="font-semibold text-ink">
                            {formatINR(order.subtotal)}
                          </dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-ink-muted">Discounts</dt>
                          <dd className="font-semibold text-emerald-700">
                            -{formatINR(order.discount_amount)}
                          </dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-ink-muted">Shipping Charges</dt>
                          <dd className="font-semibold text-ink">
                            {order.shipping_charge === 0
                              ? 'FREE'
                              : formatINR(order.shipping_charge)}
                          </dd>
                        </div>
                        <div className="flex justify-between border-t border-black/10 pt-2 text-sm">
                          <dt className="font-bold text-ink">Final Amount</dt>
                          <dd className="font-display font-extrabold text-ink">
                            {formatINR(order.total_amount)}
                          </dd>
                        </div>
                      </dl>
                    </div>

                    <div className="rounded-2xl border border-black/5 bg-cream-deep/40 p-4">
                      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-tan-dark">
                        <CreditCard className="h-4 w-4" strokeWidth={2} />
                        <span>Payment Information</span>
                      </div>
                      <dl className="mt-3 space-y-2.5 text-xs">
                        <div className="flex justify-between gap-2">
                          <dt className="text-ink-muted">Payment Method</dt>
                          <dd className="font-semibold text-ink">
                            {order.payment_method}
                          </dd>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <dt className="text-ink-muted">Payment Status</dt>
                          <dd>
                            <PaymentStatusBadge status={order.payment_status} />
                          </dd>
                        </div>
                        <div className="flex justify-between gap-2">
                          <dt className="text-ink-muted">Transaction ID</dt>
                          <dd className="font-mono text-[11px] font-medium text-ink-soft">
                            {order.transaction_id || 'Not available'}
                          </dd>
                        </div>
                      </dl>
                      <p className="mt-3 border-t border-black/5 pt-2.5 text-[11px] text-ink-muted">
                        Payment status reflects verified gateway or collection
                        records and cannot be manually faked.
                      </p>
                    </div>
                  </div>

                  {/* Delivery Details */}
                  <div className="rounded-2xl border border-black/5 bg-cream-deep/40 p-4">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-tan-dark">
                      <Truck className="h-4 w-4" strokeWidth={2} />
                      <span>Delivery Information</span>
                    </div>
                    <div className="mt-3 space-y-2.5 text-sm">
                      <div className="flex items-start gap-2.5">
                        <MapPin
                          className="mt-0.5 h-4 w-4 shrink-0 text-tan-dark"
                          strokeWidth={1.9}
                        />
                        <div>
                          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
                            Shipping Address
                          </p>
                          <p className="mt-0.5 whitespace-pre-wrap text-ink">
                            {order.shipping_address}
                          </p>
                        </div>
                      </div>
                      {order.delivery_notes && (
                        <div className="flex items-start gap-2.5 border-t border-black/5 pt-2.5">
                          <Hash
                            className="mt-0.5 h-4 w-4 shrink-0 text-tan-dark"
                            strokeWidth={1.9}
                          />
                          <div>
                            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
                              Delivery Notes
                            </p>
                            <p className="mt-0.5 text-ink-soft">
                              {order.delivery_notes}
                            </p>
                          </div>
                        </div>
                      )}
                      <div className="flex items-center gap-2 border-t border-black/5 pt-2.5 text-xs text-ink-muted">
                        <Calendar className="h-3.5 w-3.5" strokeWidth={1.9} />
                        <span>
                          Last updated: {formatAdminDateTime(order.updated_at)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

function InfoTile({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Mail;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-black/5 bg-cream-deep/40 p-3.5">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-tan-dark shadow-xs">
        <Icon className="h-4 w-4" strokeWidth={1.9} />
      </span>
      <div className="min-w-0">
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
          {label}
        </p>
        <p className="mt-0.5 break-words text-sm font-medium text-ink">
          {value}
        </p>
      </div>
    </div>
  );
}
