import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  Calendar,
  LogOut,
  Mail,
  Package,
  Phone,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { fetchMyOrders, type Order } from '@/lib/api';
import { formatINR, resolveProductImage } from '@/lib/productImages';
import { EASE } from '@/utils/motion';

interface ProfilePageProps {
  onNavigate: (path: string, hash?: string) => void;
}

export default function ProfilePage({ onNavigate }: ProfilePageProps) {
  const { user, isLoading, isAuthenticated, logout } = useAuth();
  const reduce = useReducedMotion();
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      onNavigate('/login');
    }
  }, [isLoading, isAuthenticated, onNavigate]);

  useEffect(() => {
    if (!isAuthenticated) return;
    let active = true;
    setOrdersLoading(true);
    fetchMyOrders(1, 10)
      .then((res) => {
        if (active) setOrders(res.orders);
      })
      .catch(() => {
        // Ignore transient errors
      })
      .finally(() => {
        if (active) setOrdersLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  const handleLogout = async () => {
    await logout();
    onNavigate('/');
  };

  if (isLoading || !user) {
    return (
      <section className="flex min-h-[calc(100vh-5rem)] items-center justify-center pt-28 pb-20">
        <p className="text-sm text-ink-muted">Loading your profile…</p>
      </section>
    );
  }

  return (
    <section className="relative flex min-h-[calc(100vh-5rem)] items-center overflow-hidden pt-28 pb-20 sm:pt-32">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 top-20 h-80 w-80 rounded-full bg-tan/15 blur-3xl"
      />
      <div className="container-x relative">
        <div className="mx-auto max-w-xl">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="mb-8 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-ink-muted transition-colors hover:text-tan"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} />
            Back to Store
          </button>

          <motion.div
            initial={{ opacity: 0, y: reduce ? 0 : 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE }}
            className="rounded-3xl border border-black/5 bg-white/80 p-7 shadow-sm backdrop-blur-sm sm:p-10"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="eyebrow">Your Account</p>
                <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink">
                  {user.full_name}
                </h1>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.12em] ${
                      user.role === 'admin'
                        ? 'border-tan/40 bg-ink text-tan-light'
                        : 'border-black/10 bg-cream-deep text-ink-muted'
                    }`}
                  >
                    <ShieldCheck className="h-3 w-3" strokeWidth={2} />
                    {user.role === 'admin' ? 'Administrator' : 'Customer'}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                      user.is_active
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                        : 'border-red-200 bg-red-50 text-red-700'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        user.is_active ? 'bg-emerald-500' : 'bg-red-500'
                      }`}
                    />
                    {user.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-2 rounded-full border border-black/10 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-ink transition-colors hover:border-tan hover:text-tan"
              >
                <LogOut className="h-3.5 w-3.5" strokeWidth={2} />
                Logout
              </button>
            </div>

            <div className="mt-8 space-y-4">
              <div className="flex items-center gap-4 rounded-2xl border border-black/5 bg-cream-deep/60 p-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ink text-tan-light">
                  <UserIcon className="h-4 w-4" strokeWidth={1.8} />
                </span>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-tan">
                    Full Name
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-ink-soft">
                    {user.full_name}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 rounded-2xl border border-black/5 bg-cream-deep/60 p-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ink text-tan-light">
                  <Mail className="h-4 w-4" strokeWidth={1.8} />
                </span>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-tan">
                    Email Address
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-ink-soft">
                    {user.email}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 rounded-2xl border border-black/5 bg-cream-deep/60 p-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ink text-tan-light">
                  <Phone className="h-4 w-4" strokeWidth={1.8} />
                </span>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-tan">
                    Phone Number
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-ink-soft">
                    {user.phone}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 rounded-2xl border border-black/5 bg-cream-deep/60 p-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ink text-tan-light">
                  <Calendar className="h-4 w-4" strokeWidth={1.8} />
                </span>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-tan">
                    Member Since
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-ink-soft">
                    {new Date(user.created_at).toLocaleDateString(undefined, {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Customer's Own Orders */}
          <motion.div
            initial={{ opacity: 0, y: reduce ? 0 : 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08, ease: EASE }}
            className="mt-6 rounded-3xl border border-black/5 bg-white/80 p-7 shadow-sm backdrop-blur-sm sm:p-10"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Package className="h-5 w-5 text-tan-dark" strokeWidth={1.9} />
                <h2 className="font-display text-xl font-bold text-ink">
                  My Orders
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/orders')}
                className="text-xs font-semibold text-tan-dark hover:underline"
              >
                Track All Orders
              </button>
            </div>

            {ordersLoading ? (
              <p className="mt-5 text-sm text-ink-muted">Loading your orders…</p>
            ) : orders.length === 0 ? (
              <p className="mt-5 text-sm text-ink-muted">
                You haven&apos;t placed any orders yet.
              </p>
            ) : (
              <div className="mt-5 space-y-4">
                {orders.map((order) => (
                  <div
                    key={order.id}
                    className="rounded-2xl border border-black/5 bg-cream-deep/40 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-bold text-ink">
                          {order.order_number}
                        </p>
                        <p className="text-[11px] text-ink-muted">
                          {new Date(order.created_at).toLocaleDateString(
                            undefined,
                            {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                            }
                          )}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="rounded-full border border-black/10 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-ink">
                          {order.order_status}
                        </span>
                        <span className="text-sm font-bold text-ink">
                          {formatINR(order.total_amount)}
                        </span>
                      </div>
                    </div>
                    <ul className="mt-3 space-y-2 border-t border-black/5 pt-3">
                      {order.items.map((item) => (
                        <li
                          key={item.id}
                          className="flex items-center justify-between gap-3 text-xs"
                        >
                          <div className="flex items-center gap-2.5">
                            <img
                              src={resolveProductImage(item.product_image)}
                              alt={item.product_name}
                              className="h-9 w-9 rounded-lg object-cover"
                            />
                            <div>
                              <p className="font-semibold text-ink">
                                {item.product_name}
                              </p>
                              <p className="text-ink-muted">
                                Size: {item.selected_size} × {item.quantity}
                              </p>
                            </div>
                          </div>
                          <span className="font-semibold text-ink">
                            {formatINR(item.line_total)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
