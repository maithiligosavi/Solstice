import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  CheckCircle2,
  Clock,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Send,
} from 'lucide-react';
import SectionHeading from '@/components/SectionHeading';
import Reveal from '@/components/Reveal';
import { CONTACT_DETAILS } from '@/data/content';
import { ApiError, submitEnquiry } from '@/lib/api';
import { fadeUp, staggerParent } from '@/utils/motion';

const ICONS = {
  mapPin: MapPin,
  phone: Phone,
  mail: Mail,
  clock: Clock,
} as const;

type Status = 'idle' | 'submitting' | 'success' | 'error';

interface FormValues {
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}

const EMPTY_FORM: FormValues = {
  fullName: '',
  email: '',
  phone: '',
  subject: '',
  message: '',
};

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const PHONE_RE = /^[+\d][\d\s().-]{5,24}$/;

function validate(form: FormValues) {
  const errors: Partial<Record<keyof FormValues, string>> = {};
  if (!form.fullName.trim()) errors.fullName = 'Please enter your full name.';
  else if (form.fullName.trim().length < 2)
    errors.fullName = 'Full name must be at least 2 characters.';
  if (!form.email.trim()) errors.email = 'Please enter your email address.';
  else if (!EMAIL_RE.test(form.email.trim()))
    errors.email = 'Please enter a valid email address.';
  if (!form.phone.trim()) errors.phone = 'Please enter your phone number.';
  else if (!PHONE_RE.test(form.phone.trim()))
    errors.phone = 'Please enter a valid phone number.';
  if (!form.subject.trim()) errors.subject = 'Please add a subject.';
  else if (form.subject.trim().length < 2)
    errors.subject = 'Subject must be at least 2 characters.';
  if (!form.message.trim()) errors.message = 'Please write your message.';
  else if (form.message.trim().length < 5)
    errors.message = 'Message must be at least 5 characters.';
  return errors;
}

const inputClasses = (hasError: boolean) =>
  `w-full rounded-xl border bg-cream px-4 py-3.5 text-sm text-ink-soft placeholder:text-ink-muted/60 outline-none transition-all duration-300 focus:border-tan focus:bg-white focus:ring-4 focus:ring-tan/15 ${
    hasError ? 'border-red-400' : 'border-black/10'
  }`;

export default function Contact() {
  const [form, setForm] = useState<FormValues>(EMPTY_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof FormValues, string>>>({});
  const [status, setStatus] = useState<Status>('idle');
  const [serverError, setServerError] = useState<string | null>(null);
  const [submittedFirstName, setSubmittedFirstName] = useState('');
  const reduce = useReducedMotion();

  const update =
    (field: keyof FormValues) =>
    (
      e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
      setForm((prev) => ({ ...prev, [field]: e.target.value }));
      if (errors[field]) {
        setErrors((prev) => ({ ...prev, [field]: undefined }));
      }
    };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === 'submitting') return;

    const nextErrors = validate(form);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setStatus('submitting');
    setServerError(null);

    try {
      const trimmedFirstName = form.fullName.trim().split(' ')[0];
      await submitEnquiry({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        subject: form.subject.trim(),
        message: form.message.trim(),
      });

      setSubmittedFirstName(trimmedFirstName);
      setForm(EMPTY_FORM);
      setErrors({});
      setStatus('success');
    } catch (err) {
      setStatus('error');
      if (err instanceof ApiError) {
        setServerError(err.message);
        if (err.errors) {
          setErrors((prev) => ({ ...prev, ...err.errors }));
        }
      } else {
        setServerError(
          'Something went wrong while sending your enquiry. Please try again in a moment.'
        );
      }
    }
  };

  return (
    <section id="contact" className="relative overflow-hidden py-24 sm:py-32">
      <div
        aria-hidden
        className="pointer-events-none absolute -left-32 bottom-0 h-80 w-80 rounded-full bg-tan/10 blur-3xl"
      />
      <div className="container-x">
        <SectionHeading
          eyebrow="Contact Us"
          title="LET'S TAKE THE NEXT STEP TOGETHER."
          description="Have a Question? We're Here to Help."
          align="center"
        />

        <div className="mt-14 grid gap-10 lg:grid-cols-[5fr_7fr] lg:gap-14">
          <motion.div
            variants={reduce ? undefined : staggerParent(0.1)}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            className="space-y-4"
          >
            {CONTACT_DETAILS.map((detail) => {
              const Icon = ICONS[detail.icon];
              return (
                <motion.div
                  key={detail.label}
                  variants={fadeUp(0)}
                  whileHover={reduce ? undefined : { x: 6 }}
                  transition={{ duration: 0.25 }}
                  className="flex items-start gap-4 rounded-2xl border border-black/5 bg-cream-deep/60 p-5 transition-shadow duration-300 hover:shadow-md"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-ink text-tan-light">
                    <Icon className="h-4 w-4" strokeWidth={1.8} />
                  </span>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-tan">
                      {detail.label}
                    </p>
                    <p className="mt-1 text-sm font-medium leading-relaxed text-ink-soft">
                      {detail.value}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>

          <Reveal>
            <div className="relative rounded-3xl border border-black/5 bg-white/70 p-6 shadow-sm backdrop-blur-sm sm:p-9">
              <AnimatePresence mode="wait">
                {status === 'success' ? (
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, scale: reduce ? 1 : 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                    className="flex min-h-[420px] flex-col items-center justify-center text-center"
                    role="status"
                  >
                    <motion.span
                      initial={{ scale: reduce ? 1 : 0 }}
                      animate={{ scale: 1 }}
                      transition={{
                        type: 'spring',
                        stiffness: 260,
                        damping: 14,
                        delay: 0.15,
                      }}
                      className="flex h-16 w-16 items-center justify-center rounded-full bg-tan/15"
                    >
                      <CheckCircle2
                        className="h-8 w-8 text-tan"
                        strokeWidth={1.8}
                      />
                    </motion.span>
                    <h3 className="mt-6 font-display text-2xl font-bold tracking-tight text-ink">
                      Thank you, {submittedFirstName || 'Friend'}.
                    </h3>
                    <p className="mt-3 max-w-sm text-sm leading-[1.7] text-ink-muted">
                      Your enquiry has been received. Our team will get back to
                      you at the email address you provided.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setForm(EMPTY_FORM);
                        setStatus('idle');
                      }}
                      className="mt-8 rounded-full border border-black/10 px-6 py-3 text-sm font-semibold text-ink transition-colors duration-300 hover:border-tan hover:text-tan"
                    >
                      Send another enquiry
                    </button>
                  </motion.div>
                ) : (
                  <motion.form
                    key="form"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, y: reduce ? 0 : -16 }}
                    transition={{ duration: 0.4 }}
                    onSubmit={onSubmit}
                    noValidate
                    className="space-y-5"
                  >
                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="fullName"
                          className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft"
                        >
                          Full Name
                        </label>
                        <input
                          id="fullName"
                          type="text"
                          autoComplete="name"
                          placeholder="Your name"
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
                      <div>
                        <label
                          htmlFor="email"
                          className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft"
                        >
                          Email Address
                        </label>
                        <input
                          id="email"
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
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="phone"
                          className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft"
                        >
                          Phone Number
                        </label>
                        <input
                          id="phone"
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
                      <div>
                        <label
                          htmlFor="subject"
                          className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft"
                        >
                          Subject
                        </label>
                        <input
                          id="subject"
                          type="text"
                          placeholder="What is this about?"
                          value={form.subject}
                          onChange={update('subject')}
                          aria-invalid={!!errors.subject}
                          className={inputClasses(!!errors.subject)}
                        />
                        {errors.subject && (
                          <p className="mt-1.5 text-xs text-red-500">
                            {errors.subject}
                          </p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="message"
                        className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft"
                      >
                        Your Message
                      </label>
                      <textarea
                        id="message"
                        rows={5}
                        placeholder="Tell us how we can help…"
                        value={form.message}
                        onChange={update('message')}
                        aria-invalid={!!errors.message}
                        className={`${inputClasses(!!errors.message)} resize-none`}
                      />
                      {errors.message && (
                        <p className="mt-1.5 text-xs text-red-500">
                          {errors.message}
                        </p>
                      )}
                    </div>

                    {status === 'error' && serverError && (
                      <p
                        className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600"
                        role="alert"
                      >
                        {serverError}
                      </p>
                    )}

                    <motion.button
                      type="submit"
                      disabled={status === 'submitting'}
                      whileHover={reduce ? undefined : { y: -2 }}
                      whileTap={reduce ? undefined : { scale: 0.98 }}
                      className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-ink px-8 py-4 text-sm font-semibold text-cream transition-colors duration-300 hover:bg-tan disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                    >
                      {status === 'submitting' ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2} />
                          Sending…
                        </>
                      ) : (
                        <>
                          Submit Enquiry
                          <Send
                            className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-0.5"
                            strokeWidth={2}
                          />
                        </>
                      )}
                    </motion.button>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
