import { useState, type FormEvent } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Loader2,
  Mail,
  MapPin,
  Phone,
  ShoppingBag,
  User as UserIcon,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/context/ToastContext';
import { ApiError, placeOrder, type Order } from '@/lib/api';
import { formatINR, resolveProductImage } from '@/lib/productImages';
import { EASE } from '@/utils/motion';

export default function CheckoutPage({
  onNavigate,
}: {
  onNavigate: (path: string) => void;
}) {
  const reduce = useReducedMotion();
  const { user } = useAuth();
  const { items, summary, refreshCart } = useCart();
  const { showToast } = useToast();

  const [shippingAddress, setShippingAddress] = useState('');
  const [phone, setPhone] = useState(user?.phone || '');
  const [deliveryNotes, setDeliveryNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const trimmedAddress = shippingAddress.trim();
    if (trimmedAddress.length < 10) {
      setFormError(
        'Please enter your complete shipping address (at least 10 characters).'
      );
      return;
    }

    setFormError(null);
    setSubmitting(true);
    try {
      const res = await placeOrder({
        shippingAddress: trimmedAddress,
        phone: phone.trim() || undefined,
        deliveryNotes: deliveryNotes.trim() || undefined,
        paymentMethod: 'Cash on Delivery',
      });
      setPlacedOrder(res.order);
      await refreshCart();
      showToast(res.message, 'success');
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : 'Unable to place your order. Please try again.';
      setFormError(message);
      showToast(message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="min-h-screen bg-cream pt-24 pb-20 sm:pt-28 lg:pt-32">
      <div className="container-x max-w-5xl">
        <motion.div
          initial={reduce ? { opacity: 1 } : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduce ? 0 : 0.45, ease: EASE }}
        >
          <button
            type="button"
            onClick={() => onNavigate(placedOrder ? '/shop' : '/cart')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-ink-soft transition-colors hover:text-tan-dark sm:text-sm"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>
              {placedOrder ? 'Continue Shopping' : 'Back to Shopping Cart'}
            </span>
          </button>

          <p className="eyebrow mt-5">
            {placedOrder ? 'Order Confirmed' : 'Checkout'}
          </p>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            {placedOrder ? 'Thank You for Your Order' : 'Order Review & Checkout'}
          </h1>
          <p className="mt-2 text-sm text-ink-muted">
            {placedOrder
              ? 'Your order has been saved and is now queued for processing.'
              : 'Enter your delivery details and confirm your footwear order.'}
          </p>
        </motion.div>

        {placedOrder ? (
          <div className="mt-8 rounded-3xl border border-emerald-200/80 bg-white p-6 shadow-[0_8px_30px_rgba(23,23,23,0.04)] sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-black/5 pb-6">
              <div className="flex items-start gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                  <CheckCircle2 className="h-6 w-6" strokeWidth={2} />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-700">
                    Order #{placedOrder.order_number}
                  </p>
                  <h2 className="mt-1 font-display text-xl font-bold text-ink">
                    Order Placed Successfully
                  </h2>
                  <p className="mt-1 text-sm text-ink-muted">
                    Payment Method: {placedOrder.payment_method} (Payment Status:{' '}
                    {placedOrder.payment_status})
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs text-ink-muted">Total Payable</p>
                <p className="font-display text-2xl font-extrabold text-ink">
                  {formatINR(placedOrder.total_amount)}
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('/profile')}
                className="rounded-full bg-ink px-6 py-3 text-xs font-semibold tracking-wide text-cream transition-colors hover:bg-tan"
              >
                View My Orders
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/shop')}
                className="rounded-full border border-black/15 px-6 py-3 text-xs font-semibold tracking-wide text-ink transition-colors hover:border-tan hover:text-tan-dark"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        ) : items.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-black/[0.06] bg-white px-6 py-14 text-center">
            <ShoppingBag
              className="mx-auto h-10 w-10 text-tan"
              strokeWidth={1.6}
            />
            <h2 className="mt-4 font-display text-xl font-bold text-ink">
              No items to check out
            </h2>
            <p className="mt-2 text-sm text-ink-muted">
              Add footwear to your cart before proceeding to checkout.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('/shop')}
              className="mt-6 rounded-full bg-ink px-7 py-3 text-xs font-semibold tracking-wide text-cream transition-colors hover:bg-tan"
            >
              Browse Shop
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="mt-8 grid gap-8 lg:grid-cols-12"
          >
            {/* Left: Customer, Delivery & Payment */}
            <div className="space-y-6 lg:col-span-7">
              <div className="rounded-3xl border border-black/[0.06] bg-white p-6 shadow-[0_8px_30px_rgba(23,23,23,0.04)]">
                <h2 className="font-display text-lg font-bold text-ink">
                  Customer Details
                </h2>
                <div className="mt-4 space-y-3 text-sm text-ink-soft">
                  <p className="flex items-center gap-2.5">
                    <UserIcon className="h-4 w-4 text-tan" strokeWidth={2} />
                    <span className="font-medium text-ink">
                      {user?.full_name}
                    </span>
                  </p>
                  <p className="flex items-center gap-2.5">
                    <Mail className="h-4 w-4 text-tan" strokeWidth={2} />
                    <span>{user?.email}</span>
                  </p>
                  <p className="flex items-center gap-2.5">
                    <Phone className="h-4 w-4 text-tan" strokeWidth={2} />
                    <span>{user?.phone}</span>
                  </p>
                </div>
              </div>

              <div className="rounded-3xl border border-black/[0.06] bg-white p-6 shadow-[0_8px_30px_rgba(23,23,23,0.04)]">
                <div className="flex items-center gap-2.5">
                  <MapPin className="h-5 w-5 text-tan-dark" strokeWidth={1.9} />
                  <h2 className="font-display text-lg font-bold text-ink">
                    Delivery Address
                  </h2>
                </div>

                {formError && (
                  <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
                    {formError}
                  </div>
                )}

                <div className="mt-4 space-y-4">
                  <div>
                    <label
                      htmlFor="checkout-address"
                      className="block text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted"
                    >
                      Full Shipping Address *
                    </label>
                    <textarea
                      id="checkout-address"
                      rows={3}
                      required
                      value={shippingAddress}
                      onChange={(e) => setShippingAddress(e.target.value)}
                      placeholder="House/Flat No., Street, Landmark, City, State, PIN Code"
                      className="mt-1.5 w-full rounded-2xl border border-black/10 bg-cream/40 px-4 py-3 text-sm text-ink outline-none transition-colors focus:border-tan focus:bg-white"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-phone"
                      className="block text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted"
                    >
                      Delivery Contact Phone
                    </label>
                    <input
                      id="checkout-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="mt-1.5 w-full rounded-2xl border border-black/10 bg-cream/40 px-4 py-2.5 text-sm text-ink outline-none transition-colors focus:border-tan focus:bg-white"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-notes"
                      className="block text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted"
                    >
                      Delivery Instructions (Optional)
                    </label>
                    <input
                      id="checkout-notes"
                      type="text"
                      maxLength={500}
                      value={deliveryNotes}
                      onChange={(e) => setDeliveryNotes(e.target.value)}
                      placeholder="e.g. Call on arrival, leave with security"
                      className="mt-1.5 w-full rounded-2xl border border-black/10 bg-cream/40 px-4 py-2.5 text-sm text-ink outline-none transition-colors focus:border-tan focus:bg-white"
                    />
                  </div>
                </div>
              </div>

              <div className="rounded-3xl border border-tan/30 bg-white p-6 shadow-[0_8px_30px_rgba(23,23,23,0.04)]">
                <div className="flex items-start gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-cream text-tan-dark">
                    <CreditCard className="h-5 w-5" strokeWidth={1.8} />
                  </div>
                  <div>
                    <h2 className="font-display text-lg font-bold text-ink">
                      Payment Method: Cash on Delivery
                    </h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                      Pay in cash or via UPI at the time of delivery. Payment
                      status remains <strong className="text-ink">Pending</strong>{' '}
                      until collected upon delivery.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Order Totals */}
            <aside className="h-fit rounded-3xl border border-black/[0.06] bg-white p-6 shadow-[0_8px_30px_rgba(23,23,23,0.04)] lg:col-span-5">
              <h2 className="font-display text-lg font-bold text-ink">
                Items ({summary.itemCount})
              </h2>

              <ul className="mt-4 divide-y divide-black/5">
                {items.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-3 py-3 text-sm"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={resolveProductImage(item.image)}
                        alt={item.name}
                        className="h-12 w-10 rounded-lg object-cover"
                      />
                      <div>
                        <p className="font-semibold text-ink">{item.name}</p>
                        <p className="text-xs text-ink-muted">
                          {item.selected_size} × {item.quantity}
                        </p>
                      </div>
                    </div>
                    <span className="font-semibold text-ink">
                      {formatINR(item.line_total)}
                    </span>
                  </li>
                ))}
              </ul>

              <dl className="mt-4 space-y-2.5 border-t border-black/10 pt-4 text-sm">
                <div className="flex justify-between">
                  <dt className="text-ink-muted">Subtotal</dt>
                  <dd className="font-semibold text-ink">
                    {formatINR(summary.subtotal)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink-muted">Shipping</dt>
                  <dd className="font-semibold text-ink">
                    {summary.shippingCharge === 0
                      ? 'FREE'
                      : formatINR(summary.shippingCharge)}
                  </dd>
                </div>
                <div className="flex justify-between border-t border-black/10 pt-3">
                  <dt className="font-display text-base font-bold text-ink">
                    Total Payable
                  </dt>
                  <dd className="font-display text-xl font-extrabold text-ink">
                    {formatINR(summary.estimatedTotal)}
                  </dd>
                </div>
              </dl>

              <button
                type="submit"
                disabled={submitting}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-ink px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-cream transition-colors hover:bg-tan disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting && (
                  <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2} />
                )}
                <span>{submitting ? 'Placing Order…' : 'Place Order'}</span>
              </button>
            </aside>
          </form>
        )}
      </div>
    </section>
  );
}
