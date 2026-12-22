import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Loader2, UserPlus } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { BRAND_NAME } from '@/data/content';
import { ApiError } from '@/lib/api';
import { EASE } from '@/utils/motion';
import logo from '../assets/logo.png';

interface RegisterPageProps {
  onNavigate: (
    path: string,
    hash?: string,
    notice?: string,
    options?: { replace?: boolean }
  ) => void;
}

interface RegisterValues {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
}

const EMPTY_FORM: RegisterValues = {
  fullName: '',
  email: '',
  phone: '',
  password: '',
  confirmPassword: '',
};

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const PHONE_RE = /^[+\d][\d\s().-]{5,24}$/;

function validate(values: RegisterValues) {
  const errors: Partial<Record<keyof RegisterValues, string>> = {};

  if (!values.fullName.trim()) {
    errors.fullName = 'Please enter your full name.';
  } else if (values.fullName.trim().length < 2) {
    errors.fullName = 'Full name must be at least 2 characters.';
  }

  if (!values.email.trim()) {
    errors.email = 'Please enter your email address.';
  } else if (!EMAIL_RE.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!values.phone.trim()) {
    errors.phone = 'Please enter your phone number.';
  } else if (!PHONE_RE.test(values.phone.trim())) {
    errors.phone = 'Please enter a valid phone number.';
  }

  if (!values.password) {
    errors.password = 'Please choose a password.';
  } else if (values.password.length < 8) {
    errors.password = 'Password must be at least 8 characters.';
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = 'Please confirm your password.';
  } else if (values.confirmPassword !== values.password) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return errors;
}

const inputClasses = (hasError: boolean) =>
  `w-full rounded-xl border bg-cream px-4 py-3.5 text-sm text-ink-soft placeholder:text-ink-muted/60 outline-none transition-all duration-300 focus:border-tan focus:bg-white focus:ring-4 focus:ring-tan/15 ${
    hasError ? 'border-red-400' : 'border-black/10'
  }`;

export default function RegisterPage({ onNavigate }: RegisterPageProps) {
  const { register } = useAuth();
  const reduce = useReducedMotion();

  const [form, setForm] = useState<RegisterValues>(EMPTY_FORM);
  const [errors, setErrors] = useState<
    Partial<Record<keyof RegisterValues, string>>
  >({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const update =
    (field: keyof RegisterValues) =>
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setForm((prev) => ({ ...prev, [field]: e.target.value }));
      if (errors[field]) {
        setErrors((prev) => ({ ...prev, [field]: undefined }));
      }
    };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const nextErrors = validate(form);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    setServerError(null);

    try {
      await register({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
        confirmPassword: form.confirmPassword,
      });
      setForm(EMPTY_FORM);
      onNavigate(
        '/login',
        undefined,
        'Account created successfully. Please sign in with your credentials.'
      );
    } catch (err) {
      if (err instanceof ApiError) {
        setServerError(err.message);
        if (err.errors) {
          setErrors((prev) => ({ ...prev, ...err.errors }));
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
        <div className="mx-auto max-w-lg">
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
            <p className="eyebrow">Join Solstice</p>
            <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink">
              CREATE YOUR ACCOUNT.
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              Register for faster enquiries, personalized footwear sizing
              support, and exclusive collection updates.
            </p>

            <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-5">
              <div>
                <label
                  htmlFor="reg-fullName"
                  className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft"
                >
                  Full Name
                </label>
                <input
                  id="reg-fullName"
                  type="text"
                  autoComplete="name"
                  placeholder="Your full name"
                  value={form.fullName}
                  onChange={update('fullName')}
                  aria-invalid={!!errors.fullName}
                  className={inputClasses(!!errors.fullName)}
                />
                {errors.fullName && (
                  <p className="mt-1.5 text-xs text-red-500">
                    {errors.fullName}
                  </p>
                )}
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="reg-email"
                    className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft"
                  >
                    Email Address
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={update('email')}
                    aria-invalid={!!errors.email}
                    className={inputClasses(!!errors.email)}
                  />
                  {errors.email && (
                    <p className="mt-1.5 text-xs text-red-500">
                      {errors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="reg-phone"
                    className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft"
                  >
                    Phone Number
                  </label>
                  <input
                    id="reg-phone"
                    type="tel"
                    autoComplete="tel"
                    placeholder="+1 555 000 0000"
                    value={form.phone}
                    onChange={update('phone')}
                    aria-invalid={!!errors.phone}
                    className={inputClasses(!!errors.phone)}
                  />
                  {errors.phone && (
                    <p className="mt-1.5 text-xs text-red-500">
                      {errors.phone}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="reg-password"
                    className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft"
                  >
                    Password
                  </label>
                  <input
                    id="reg-password"
                    type="password"
                    autoComplete="new-password"
                    placeholder="At least 8 characters"
                    value={form.password}
                    onChange={update('password')}
                    aria-invalid={!!errors.password}
                    className={inputClasses(!!errors.password)}
                  />
                  {errors.password && (
                    <p className="mt-1.5 text-xs text-red-500">
                      {errors.password}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="reg-confirmPassword"
                    className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft"
                  >
                    Confirm Password
                  </label>
                  <input
                    id="reg-confirmPassword"
                    type="password"
                    autoComplete="new-password"
                    placeholder="Repeat your password"
                    value={form.confirmPassword}
                    onChange={update('confirmPassword')}
                    aria-invalid={!!errors.confirmPassword}
                    className={inputClasses(!!errors.confirmPassword)}
                  />
                  {errors.confirmPassword && (
                    <p className="mt-1.5 text-xs text-red-500">
                      {errors.confirmPassword}
                    </p>
                  )}
                </div>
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
                    Creating Account…
                  </>
                ) : (
                  <>
                    <UserPlus className="h-4 w-4" strokeWidth={2} />
                    Register
                  </>
                )}
              </motion.button>
            </form>

            <p className="mt-7 text-center text-sm text-ink-muted">
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => onNavigate('/login')}
                className="font-semibold text-ink underline decoration-tan/60 underline-offset-4 transition-colors hover:text-tan"
              >
                Sign in here
              </button>
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
