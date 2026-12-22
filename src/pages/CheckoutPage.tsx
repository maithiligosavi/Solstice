import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  CreditCard,
  Lock,
  Mail,
  Phone,
  ShoppingBag,
  User as UserIcon,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { formatINR, resolveProductImage } from '@/lib/productImages';
import { EASE } from '@/utils/motion';

export default function CheckoutPage({
  onNavigate,
}: {
  onNavigate: (path: string) => void;
}) {
  const reduce = useReducedMotion();
  const { user } = useAuth();
  const { items, summary } = useCart();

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
            onClick={() => onNavigate('/cart')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-ink-soft transition-colors hover:text-tan-dark sm:text-sm"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Shopping Cart</span>
          </button>

          <p className="eyebrow mt-5">Checkout Preparation</p>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            Order Review &amp; Checkout
          </h1>
          <p className="mt-2 text-sm text-ink-muted">
            Review your selected footwear and account details before connecting
            a payment gateway.
          </p>
        </motion.div>

        {items.length === 0 ? (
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
          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            {/* Left: Customer & Payment Readiness */}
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

              <div className="rounded-3xl border border-tan/30 bg-white p-6 shadow-[0_8px_30px_rgba(23,23,23,0.04)]">
                <div className="flex items-start gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-cream text-tan-dark">
                    <CreditCard className="h-5 w-5" strokeWidth={1.8} />
                  </div>
                  <div>
                    <h2 className="font-display text-lg font-bold text-ink">
                      Payment Gateway Ready
                    </h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                      Your cart items, quantities, and INR totals are verified
                      and persisted in MySQL. Connect Razorpay, Stripe, or Cash
                      on Delivery here when ready to accept live payments.
                    </p>
                    <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-cream px-3.5 py-1.5 text-xs font-semibold text-ink-soft">
                      <Lock className="h-3.5 w-3.5 text-tan-dark" />
                      <span>No payment has been charged</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Order Totals */}
            <aside className="rounded-3xl border border-black/[0.06] bg-white p-6 shadow-[0_8px_30px_rgba(23,23,23,0.04)] lg:col-span-5">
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
            </aside>
          </div>
        )}
      </div>
    </section>
  );
}
