import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Truck,
} from 'lucide-react';
import Breadcrumb from '@/components/Breadcrumb';
import { useCart } from '@/context/CartContext';
import { formatINR, resolveProductImage } from '@/lib/productImages';
import { EASE } from '@/utils/motion';

export default function CartPage({
  onNavigate,
}: {
  onNavigate: (path: string) => void;
}) {
  const reduce = useReducedMotion();
  const {
    items,
    summary,
    isLoading,
    mutatingItemId,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  const amountToFreeShipping = Math.max(
    0,
    summary.freeShippingThreshold - summary.subtotal
  );

  return (
    <section className="min-h-screen bg-cream pt-24 pb-20 sm:pt-28 lg:pt-32">
      <div className="container-x">
        <Breadcrumb
          items={[
            { label: 'Home', path: '/' },
            { label: 'Shop', path: '/shop' },
            { label: 'Cart' },
          ]}
          onNavigate={onNavigate}
        />

        {/* Header */}
        <motion.div
          initial={reduce ? { opacity: 1 } : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduce ? 0 : 0.45, ease: EASE }}
          className="flex flex-col gap-3 border-b border-black/10 pb-7 sm:flex-row sm:items-end sm:justify-between"
        >
          <div>
            <p className="eyebrow">Your Selection</p>
            <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
              Shopping Cart
            </h1>
            <p className="mt-1.5 text-sm text-ink-muted">
              {summary.itemCount === 0
                ? 'Your cart is currently empty.'
                : `${summary.itemCount} ${summary.itemCount === 1 ? 'pair' : 'pairs'} ready for checkout.`}
            </p>
          </div>

          {items.length > 0 && (
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('/shop')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-ink-soft transition-colors hover:text-tan-dark sm:text-sm"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Continue Shopping</span>
              </button>
              <button
                type="button"
                onClick={() => void clearCart()}
                className="rounded-full border border-black/10 px-4 py-2 text-xs font-semibold text-ink-muted transition-colors hover:border-red-300 hover:text-red-600"
              >
                Clear Cart
              </button>
            </div>
          )}
        </motion.div>

        {/* Loading State */}
        {isLoading && items.length === 0 ? (
          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-8">
              {[1, 2].map((i) => (
                <div
                  key={i}
                  className="h-36 animate-pulse rounded-3xl border border-black/5 bg-white p-6"
                />
              ))}
            </div>
            <div className="h-80 animate-pulse rounded-3xl border border-black/5 bg-white p-6 lg:col-span-4" />
          </div>
        ) : items.length === 0 ? (
          /* Empty Cart State */
          <motion.div
            initial={reduce ? { opacity: 1 } : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduce ? 0 : 0.45, ease: EASE }}
            className="mx-auto mt-10 max-w-xl rounded-3xl border border-black/[0.06] bg-white px-6 py-16 text-center shadow-[0_12px_36px_rgba(23,23,23,0.04)] sm:px-10"
          >
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-cream-deep text-tan-dark">
              <ShoppingBag className="h-9 w-9" strokeWidth={1.6} />
            </div>
            <h2 className="mt-6 font-display text-2xl font-bold text-ink">
              Your Shopping Cart is Empty
            </h2>
            <p className="mx-auto mt-2.5 max-w-md text-sm leading-relaxed text-ink-muted">
              Looks like you haven&apos;t added any footwear yet. Explore our
              curated collection of sneakers, heels, flats, sandals, formals,
              and active shoes.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('/shop')}
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-ink px-8 py-3.5 text-sm font-semibold tracking-wide text-cream transition-colors duration-300 hover:bg-tan"
            >
              <span>Continue Shopping</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </motion.div>
        ) : (
          /* Main Cart + Order Summary Layout */
          <div className="mt-8 grid items-start gap-8 lg:grid-cols-12">
            {/* Left Side: Cart Products */}
            <div className="rounded-3xl border border-black/[0.06] bg-white p-4 shadow-[0_8px_30px_rgba(23,23,23,0.04)] sm:p-6 lg:col-span-8">
              <div className="mb-4 flex items-center justify-between border-b border-black/5 pb-3">
                <h2 className="font-display text-lg font-bold text-ink">
                  Cart Items ({summary.itemCount})
                </h2>
                <span className="text-xs font-medium text-ink-muted">
                  Prices inclusive of taxes
                </span>
              </div>

              <div className="divide-y divide-black/5">
                <AnimatePresence initial={false}>
                  {items.map((item) => {
                    const isMutating = mutatingItemId === item.id;
                    const atMin = item.quantity <= 1;
                    const atMax = item.quantity >= item.stock_quantity;

                    return (
                      <motion.div
                        key={item.id}
                        layout={!reduce}
                        initial={reduce ? { opacity: 1 } : { opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={
                          reduce
                            ? { opacity: 0 }
                            : { opacity: 0, x: -24, height: 0 }
                        }
                        transition={{ duration: reduce ? 0 : 0.28, ease: EASE }}
                        className="flex flex-col gap-4 py-5 first:pt-2 last:pb-2 sm:flex-row sm:items-center sm:justify-between"
                      >
                        {/* Product Image + Details */}
                        <div className="flex items-start gap-4">
                          <div className="h-24 w-20 shrink-0 overflow-hidden rounded-2xl bg-cream-deep sm:h-28 sm:w-24">
                            <img
                              src={resolveProductImage(item.image)}
                              alt={item.name}
                              className="h-full w-full object-cover"
                            />
                          </div>

                          <div className="min-w-0 flex-1">
                            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-tan-dark">
                              {item.category}
                            </span>
                            <h3 className="mt-0.5 font-display text-base font-bold text-ink sm:text-lg">
                              {item.name}
                            </h3>

                            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                              <span className="rounded-md bg-cream px-2 py-0.5 font-semibold text-ink">
                                Size: {item.selected_size}
                              </span>
                              <span>•</span>
                              <span>{formatINR(item.price)} per pair</span>
                            </div>

                            {item.stock_quantity <= 5 && (
                              <p className="mt-1.5 text-[11px] font-medium text-tan-dark">
                                Only {item.stock_quantity} left in stock
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Quantity Selector, Line Total & Remove */}
                        <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end sm:gap-3">
                          <div className="flex items-center gap-3">
                            {/* Quantity Stepper */}
                            <div className="inline-flex items-center rounded-full border border-black/10 bg-cream p-1">
                              <button
                                type="button"
                                disabled={atMin || isMutating}
                                onClick={() =>
                                  void updateQuantity(item.id, item.quantity - 1)
                                }
                                aria-label={`Decrease quantity of ${item.name}`}
                                className="flex h-7 w-7 items-center justify-center rounded-full text-ink transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                <Minus className="h-3.5 w-3.5" strokeWidth={2} />
                              </button>

                              <span className="min-w-[2rem] text-center text-sm font-semibold text-ink">
                                {item.quantity}
                              </span>

                              <button
                                type="button"
                                disabled={atMax || isMutating}
                                onClick={() =>
                                  void updateQuantity(item.id, item.quantity + 1)
                                }
                                aria-label={`Increase quantity of ${item.name}`}
                                className="flex h-7 w-7 items-center justify-center rounded-full text-ink transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                <Plus className="h-3.5 w-3.5" strokeWidth={2} />
                              </button>
                            </div>

                            {/* Remove Button */}
                            <button
                              type="button"
                              disabled={isMutating}
                              onClick={() => void removeItem(item.id)}
                              aria-label={`Remove ${item.name} from cart`}
                              className="flex h-9 w-9 items-center justify-center rounded-full border border-black/10 text-ink-muted transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-40"
                            >
                              <Trash2 className="h-4 w-4" strokeWidth={1.8} />
                            </button>
                          </div>

                          <div className="text-right">
                            <p className="font-display text-base font-bold text-ink sm:text-lg">
                              {formatINR(item.line_total)}
                            </p>
                            {item.original_price &&
                              item.original_price > item.price && (
                                <p className="text-xs text-ink-muted line-through">
                                  {formatINR(
                                    item.original_price * item.quantity
                                  )}
                                </p>
                              )}
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            </div>

            {/* Right Side: Order Summary */}
            <aside className="rounded-3xl border border-black/[0.06] bg-white p-6 shadow-[0_8px_30px_rgba(23,23,23,0.04)] sm:p-7 lg:sticky lg:top-28 lg:col-span-4">
              <h2 className="font-display text-xl font-bold text-ink">
                Order Summary
              </h2>

              {/* Free Shipping Progress */}
              <div className="mt-4 rounded-2xl bg-cream p-3.5">
                <div className="flex items-start gap-2.5 text-xs leading-relaxed text-ink-soft">
                  <Truck
                    className="mt-0.5 h-4 w-4 shrink-0 text-tan-dark"
                    strokeWidth={2}
                  />
                  {amountToFreeShipping === 0 ? (
                    <span>
                      You&apos;ve unlocked{' '}
                      <strong className="text-ink">
                        complimentary shipping
                      </strong>
                      !
                    </span>
                  ) : (
                    <span>
                      Add{' '}
                      <strong className="text-ink">
                        {formatINR(amountToFreeShipping)}
                      </strong>{' '}
                      more for complimentary shipping.
                    </span>
                  )}
                </div>
              </div>

              {/* Price Breakdown */}
              <dl className="mt-6 space-y-3.5 border-b border-black/10 pb-5 text-sm">
                <div className="flex items-center justify-between">
                  <dt className="text-ink-muted">
                    Subtotal ({summary.itemCount}{' '}
                    {summary.itemCount === 1 ? 'item' : 'items'})
                  </dt>
                  <dd className="font-semibold text-ink">
                    {formatINR(summary.subtotal)}
                  </dd>
                </div>

                {summary.discount > 0 && (
                  <div className="flex items-center justify-between text-emerald-700">
                    <dt>Product Savings</dt>
                    <dd className="font-semibold">
                      -{formatINR(summary.discount)}
                    </dd>
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <dt className="text-ink-muted">Shipping Charges</dt>
                  <dd className="font-semibold text-ink">
                    {summary.shippingCharge === 0 ? (
                      <span className="text-emerald-700">FREE</span>
                    ) : (
                      formatINR(summary.shippingCharge)
                    )}
                  </dd>
                </div>
              </dl>

              <div className="mt-5 flex items-baseline justify-between">
                <span className="font-display text-base font-bold text-ink">
                  Estimated Total
                </span>
                <span className="font-display text-2xl font-extrabold text-ink">
                  {formatINR(summary.estimatedTotal)}
                </span>
              </div>

              <p className="mt-2 text-[11px] leading-relaxed text-ink-muted">
                {summary.shippingPolicy}
              </p>

              <motion.button
                type="button"
                onClick={() => onNavigate('/checkout')}
                whileHover={reduce ? undefined : { scale: 1.01 }}
                whileTap={reduce ? undefined : { scale: 0.98 }}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-ink px-6 py-3.5 text-sm font-semibold tracking-wide text-cream transition-colors duration-300 hover:bg-tan"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="h-4 w-4" />
              </motion.button>

              <button
                type="button"
                onClick={() => onNavigate('/shop')}
                className="mt-3 block w-full rounded-full border border-black/10 px-6 py-3 text-center text-xs font-semibold tracking-wide text-ink-soft transition-colors hover:border-tan hover:text-ink"
              >
                Continue Shopping
              </button>

              <div className="mt-5 flex items-center justify-center gap-2 text-[11px] text-ink-muted">
                <ShieldCheck className="h-4 w-4 text-tan" strokeWidth={1.8} />
                <span>Verified stock &amp; secure MySQL cart persistence</span>
              </div>
            </aside>
          </div>
        )}
      </div>
    </section>
  );
}
