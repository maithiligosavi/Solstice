import { useEffect } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, Calendar, LogOut, Mail, Phone, User as UserIcon } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { EASE } from '@/utils/motion';

interface ProfilePageProps {
  onNavigate: (path: string, hash?: string) => void;
}

export default function ProfilePage({ onNavigate }: ProfilePageProps) {
  const { user, isLoading, isAuthenticated, logout } = useAuth();
  const reduce = useReducedMotion();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      onNavigate('/login');
    }
  }, [isLoading, isAuthenticated, onNavigate]);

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
        </div>
      </div>
    </section>
  );
}
