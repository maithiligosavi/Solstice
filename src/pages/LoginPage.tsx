import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Loader2, LogIn, RefreshCw } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { BRAND_NAME } from '@/data/content';
import { ApiError } from '@/lib/api';
import { EASE } from '@/utils/motion';
import logo from '../assets/logo.png';

interface LoginPageProps {
  onNavigate: (
    path: string,
    hash?: string,
    notice?: string,
    options?: { replace?: boolean; redirectTo?: string }
  ) => void;
  notice?: string | null;
  redirectTo?: string | null;
  connectionError?: string | null;
  onRetryConnection?: () => void;
}

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

const inputClasses = (hasError: boolean) =>
  `w-full rounded-xl border bg-cream px-4 py-3.5 text-sm text-ink-soft placeholder:text-ink-muted/60 outline-none transition-all duration-300 focus:border-tan focus:bg-white focus:ring-4 focus:ring-tan/15 ${
    hasError ? 'border-red-400' : 'border-black/10'
  }`;

export default function LoginPage({
  onNavigate,
  notice,
  redirectTo,
  connectionError,
  onRetryConnection,
}: LoginPageProps) {
  const { login } = useAuth();
  const reduce = useReducedMotion();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>(
    {}
  );
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const next: { email?: string; password?: string } = {};
    if (!email.trim()) next.email = 'Please enter your email address.';
    else if (!EMAIL_RE.test(email.trim()))
      next.email = 'Please enter a valid email address.';
    if (!password) next.password = 'Please enter your password.';
    return next;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const nextErrors = validate();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    setServerError(null);

    try {
      const loggedInUser = await login({ email: email.trim(), password });
      const destination =
        redirectTo || (loggedInUser.role === 'admin' ? '/admin' : '/');
      onNavigate(destination, undefined, undefined, { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        setServerError(err.message);
        if (err.errors) {
          setErrors(err.errors);
        }
      } else {
        setServerError('Unable to reach the server. Please try again shortly.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="relative flex min-h-screen items-center overflow-hidden bg-cream py-12 sm:py-16">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 top-20 h-80 w-80 rounded-full bg-tan/15 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -left-24 bottom-10 h-72 w-72 rounded-full bg-tan/10 blur-3xl"
      />

      <div className="container-x relative">
        <div className="mx-auto max-w-md">
          <div className="mb-8 flex items-center justify-center gap-3">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white p-1 ring-1 ring-black/10 shadow-sm">
              <img
                src={logo}
                alt={`${BRAND_NAME} logo`}
                className="h-full w-full rounded-full object-contain"
              />
            </span>
            <span className="font-display text-xl font-bold tracking-tightest text-ink">
              {BRAND_NAME}
            </span>
          </div>

          <motion.div
            initial={{ opacity: 0, y: reduce ? 0 : 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE }}
            className="rounded-3xl border border-black/5 bg-white/80 p-7 shadow-sm backdrop-blur-sm sm:p-10"
          >
            <p className="eyebrow">Member Access</p>
            <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink">
              WELCOME BACK.
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              Sign in to your Solstice account to manage your profile and track
              your enquiries.
            </p>

            {notice && (
              <div
                role="status"
                className="mt-6 flex items-start gap-2.5 rounded-xl border border-tan/30 bg-tan/10 px-4 py-3 text-sm text-ink"
              >
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-tan-dark"
                  strokeWidth={2}
                />
                <span>{notice}</span>
              </div>
            )}

            {connectionError && (
              <div
                role="alert"
                className="mt-6 flex items-start justify-between gap-3 rounded-xl border border-amber-300/60 bg-amber-50 px-4 py-3 text-xs text-amber-900"
              >
                <div className="flex items-start gap-2.5">
                  <AlertCircle
                    className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
                    strokeWidth={2}
                  />
                  <span>{connectionError}</span>
                </div>
                {onRetryConnection && (
                  <button
                    type="button"
                    onClick={onRetryConnection}
                    className="inline-flex shrink-0 items-center gap-1 font-semibold text-amber-900 underline underline-offset-2 hover:text-amber-700"
                  >
                    <RefreshCw className="h-3 w-3" strokeWidth={2} />
                    Retry
                  </button>
                )}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-5">
              <div>
                <label
                  htmlFor="login-email"
                  className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft"
                >
                  Email Address
                </label>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
                  }}
                  aria-invalid={!!errors.email}
                  className={inputClasses(!!errors.email)}
                />
                {errors.email && (
                  <p className="mt-1.5 text-xs text-red-500">{errors.email}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft"
                >
                  Password
                </label>
                <input
                  id="login-password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password)
                      setErrors((p) => ({ ...p, password: undefined }));
                  }}
                  aria-invalid={!!errors.password}
                  className={inputClasses(!!errors.password)}
                />
                {errors.password && (
                  <p className="mt-1.5 text-xs text-red-500">
                    {errors.password}
                  </p>
                )}
              </div>

              {serverError && (
                <p
                  className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600"
                  role="alert"
                >
                  {serverError}
                </p>
              )}

              <motion.button
                type="submit"
                disabled={submitting}
                whileHover={reduce ? undefined : { y: -2 }}
                whileTap={reduce ? undefined : { scale: 0.98 }}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-ink px-8 py-4 text-sm font-semibold text-cream transition-colors duration-300 hover:bg-tan disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2} />
                    Signing In…
                  </>
                ) : (
                  <>
                    <LogIn className="h-4 w-4" strokeWidth={2} />
                    Login
                  </>
                )}
              </motion.button>
            </form>

            <p className="mt-7 text-center text-sm text-ink-muted">
              New to Solstice?{' '}
              <button
                type="button"
                onClick={() => onNavigate('/register')}
                className="font-semibold text-ink underline decoration-tan/60 underline-offset-4 transition-colors hover:text-tan"
              >
                Create an account
              </button>
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
