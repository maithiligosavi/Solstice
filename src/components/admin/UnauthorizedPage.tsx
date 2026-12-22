import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, LogOut, ShieldAlert } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { EASE } from '@/utils/motion';

interface UnauthorizedPageProps {
  onNavigate: (
    path: string,
    hash?: string,
    notice?: string,
    options?: { replace?: boolean }
  ) => void;
}

export default function UnauthorizedPage({ onNavigate }: UnauthorizedPageProps) {
  const { user, logout } = useAuth();
  const reduce = useReducedMotion();

  const handleSwitchAccount = async () => {
    await logout();
    onNavigate('/login', undefined, 'Please sign in with an administrator account.', {
      replace: true,
    });
  };

  return (
    <section className="relative flex min-h-screen items-center justify-center overflow-hidden bg-cream px-5 py-16">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 top-20 h-80 w-80 rounded-full bg-tan/15 blur-3xl"
      />
      <motion.div
        initial={{ opacity: 0, y: reduce ? 0 : 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduce ? 0 : 0.45, ease: EASE }}
        className="relative w-full max-w-md rounded-3xl border border-black/5 bg-white p-8 text-center shadow-sm sm:p-10"
      >
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600 ring-1 ring-red-200/70">
          <ShieldAlert className="h-7 w-7" strokeWidth={1.8} />
        </div>

        <p className="eyebrow mt-6">Restricted Area</p>
        <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Unauthorized Access
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-muted">
          You are currently signed in as{' '}
          <span className="font-semibold text-ink">{user?.email}</span>, which
          does not have administrator privileges to view the Solstice Admin
          Panel.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => onNavigate('/', undefined, undefined, { replace: true })}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-ink px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-cream transition-colors hover:bg-tan"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} />
            Back to Store
          </button>
          <button
            type="button"
            onClick={handleSwitchAccount}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-black/10 px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-ink transition-colors hover:border-tan hover:text-tan"
          >
            <LogOut className="h-3.5 w-3.5" strokeWidth={2} />
            Switch Account
          </button>
        </div>
      </motion.div>
    </section>
  );
}
