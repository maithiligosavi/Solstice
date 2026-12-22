import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  CheckCircle2,
  ChevronDown,
  Clock,
  ExternalLink,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Send,
} from 'lucide-react';
import Breadcrumb from '@/components/Breadcrumb';
import Reveal from '@/components/Reveal';
import SectionHeading from '@/components/SectionHeading';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { CONTACT_INFO } from '@/data/content';
import { ApiError, submitEnquiry } from '@/lib/api';
import { EASE, fadeUp, staggerParent } from '@/utils/motion';

interface ContactPageProps {
  onNavigate: (path: string) => void;
}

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

const FAQS = [
  {
    question: 'How can I find the right footwear?',
    answer:
      'You can browse our curated footwear categories in the Shop page by style and occasion — including casual, active, sneakers, formal, heels, and flats. If you need guidance on sizing or selecting a pair, reach out to our team using the contact form above.',
  },
  {
    question: 'How can I enquire about a product?',
    answer:
      'Submit your question through the enquiry form on this page with the product name or category in the subject line. You can also reach us directly by phone or email during business hours.',
  },
  {
    question: 'Do you offer bulk or wholesale supply?',
    answer:
      'Yes, we welcome bulk and wholesale footwear enquiries for retail partners and businesses. Please share your requirements using the contact form and our team will follow up with you.',
  },
  {
    question: 'How can I contact your team?',
    answer:
      'You can reach us via the contact form on this page, by email at hello@solsticefootwear.com, or by phone at +91 20 2553 0194 during our working hours (Mon – Sat: 9:00 AM – 7:00 PM).',
  },
  {
    question: 'Where can I explore your footwear collection?',
    answer:
      'Visit our Shop page from the top navigation menu to view all available footwear styles, sizes, and product details.',
  },
];

export default function ContactPage({ onNavigate }: ContactPageProps) {
  const reduce = useReducedMotion();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [form, setForm] = useState<FormValues>(EMPTY_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof FormValues, string>>>({});
  const [status, setStatus] = useState<Status>('idle');
  const [serverError, setServerError] = useState<string | null>(null);
  const [submittedFirstName, setSubmittedFirstName] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    if (!user) return;
    setForm((prev) => ({
      ...prev,
      fullName: prev.fullName || user.full_name || '',
      email: prev.email || user.email || '',
      phone: prev.phone || user.phone || '',
    }));
  }, [user]);

  const update =
    (field: keyof FormValues) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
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
      showToast('Please fix the highlighted fields before submitting.', 'error');
      return;
    }

    setStatus('submitting');
    setServerError(null);

    try {
      const trimmedFirstName = form.fullName.trim().split(' ')[0];
      const res = await submitEnquiry({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        subject: form.subject.trim(),
        message: form.message.trim(),
      });

      setSubmittedFirstName(trimmedFirstName);
      setForm({
        fullName: user?.full_name || '',
        email: user?.email || '',
        phone: user?.phone || '',
        subject: '',
        message: '',
      });
      setErrors({});
      setStatus('success');
      showToast(
        res.message || 'Your enquiry has been submitted successfully.',
        'success'
      );
    } catch (err) {
      setStatus('error');
      const message =
        err instanceof ApiError
          ? err.message
          : 'Something went wrong while sending your enquiry. Please try again.';
      setServerError(message);
      if (err instanceof ApiError && err.errors) {
        setErrors((prev) => ({ ...prev, ...err.errors }));
      }
      showToast(message, 'error');
    }
  };

  const sanitizedTel = CONTACT_INFO.phone.replace(/[^\d+]/g, '');
  const mapQuery = encodeURIComponent(CONTACT_INFO.address);

  const infoCards = [
    {
      title: 'Visit Us',
      value: CONTACT_INFO.address,
      icon: MapPin,
      href: `https://www.google.com/maps/search/?api=1&query=${mapQuery}`,
      external: true,
    },
    {
      title: 'Call Us',
      value: CONTACT_INFO.phone,
      icon: Phone,
      href: `tel:${sanitizedTel}`,
      external: false,
    },
    {
      title: 'Email Us',
      value: CONTACT_INFO.email,
      icon: Mail,
      href: `mailto:${CONTACT_INFO.email}`,
      external: false,
    },
    {
      title: 'Business Hours',
      value: CONTACT_INFO.hours,
      icon: Clock,
      href: undefined,
      external: false,
    },
  ];

  return (
    <div className="bg-cream pt-16 sm:pt-[76px]">
      <div className="border-b border-black/5 bg-cream/95 py-3.5 backdrop-blur-sm">
        <div className="container-x">
          <Breadcrumb
            items={[{ label: 'Home', path: '/' }, { label: 'Contact Us' }]}
            onNavigate={onNavigate}
            className="mb-0"
          />
        </div>
      </div>

      {/* Section 1: Hero Section */}
      <section className="relative overflow-hidden bg-ink py-20 text-cream sm:py-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-tan/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 bottom-0 h-72 w-72 rounded-full bg-tan/10 blur-3xl"
        />
        <div className="container-x relative z-10">
          <motion.div
            variants={reduce ? undefined : staggerParent(0.12, 0.08)}
            initial="hidden"
            animate="visible"
            className="mx-auto max-w-3xl text-center"
          >
            <motion.p
              variants={fadeUp(0, 18)}
              className="text-[11px] font-semibold uppercase tracking-mega text-tan-light"
            >
              Contact Us
            </motion.p>
            <motion.h1
              variants={fadeUp(0, 26)}
              className="mt-4 font-display text-4xl font-bold leading-[1.06] tracking-tightest text-cream sm:text-5xl lg:text-6xl"
            >
              We&apos;d Love to Hear From You.
            </motion.h1>
            <motion.p
              variants={fadeUp(0, 22)}
              className="mt-5 text-base leading-[1.7] text-cream/80 sm:text-lg"
            >
              Have a question, product enquiry or business requirement? Get in
              touch with our team.
            </motion.p>
          </motion.div>
        </div>
      </section>

      {/* Section 2: Contact Information Cards */}
      <section className="py-16 sm:py-20">
        <div className="container-x">
          <motion.div
            variants={reduce ? undefined : staggerParent(0.08)}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
          >
            {infoCards.map((card) => {
              const Icon = card.icon;
              return (
                <motion.div
                  key={card.title}
                  variants={fadeUp(0, 22)}
                  whileHover={reduce ? undefined : { y: -4 }}
                  transition={{ duration: 0.25, ease: EASE }}
                  className="group flex flex-col justify-between rounded-3xl border border-black/5 bg-white/80 p-6 shadow-sm transition-shadow duration-300 hover:border-tan/30 hover:shadow-lg"
                >
                  <div>
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-ink text-tan-light transition-colors duration-300 group-hover:bg-tan group-hover:text-cream">
                      <Icon className="h-5 w-5" strokeWidth={1.8} />
                    </span>
                    <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.18em] text-tan-dark">
                      {card.title}
                    </p>
                    {card.href ? (
                      <a
                        href={card.href}
                        target={card.external ? '_blank' : undefined}
                        rel={card.external ? 'noopener noreferrer' : undefined}
                        className="mt-2 inline-flex items-start gap-1.5 text-sm font-semibold leading-relaxed text-ink transition-colors hover:text-tan-dark"
                      >
                        <span>{card.value}</span>
                        {card.external && (
                          <ExternalLink className="mt-1 h-3.5 w-3.5 shrink-0 text-tan" />
                        )}
                      </a>
                    ) : (
                      <p className="mt-2 text-sm font-semibold leading-relaxed text-ink">
                        {card.value}
                      </p>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* Section 3: Contact Form & Section 4: Map and Location */}
      <section className="pb-20 sm:pb-28">
        <div className="container-x grid gap-10 lg:grid-cols-12 lg:items-start">
          {/* Contact Form */}
          <Reveal className="lg:col-span-7">
            <div className="rounded-3xl border border-black/5 bg-white/85 p-6 shadow-sm sm:p-9">
              <p className="eyebrow">Send an Enquiry</p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                Write to Our Team
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                Share your product question, sizing enquiry, or business
                requirement below and we will respond promptly.
              </p>

              <div className="mt-7">
                <AnimatePresence mode="wait">
                  {status === 'success' ? (
                    <motion.div
                      key="success"
                      initial={{ opacity: 0, scale: reduce ? 1 : 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.45, ease: EASE }}
                      className="flex min-h-[380px] flex-col items-center justify-center text-center"
                      role="status"
                    >
                      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-tan/15">
                        <CheckCircle2
                          className="h-8 w-8 text-tan"
                          strokeWidth={1.8}
                        />
                      </span>
                      <h3 className="mt-6 font-display text-2xl font-bold tracking-tight text-ink">
                        Thank you, {submittedFirstName || 'Friend'}.
                      </h3>
                      <p className="mt-3 max-w-sm text-sm leading-[1.7] text-ink-muted">
                        Your enquiry has been received and saved. Our team will
                        get back to you at the email address you provided.
                      </p>
                      <button
                        type="button"
                        onClick={() => setStatus('idle')}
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
                      exit={{ opacity: 0 }}
                      onSubmit={onSubmit}
                      noValidate
                      className="space-y-5"
                    >
                      <div className="grid gap-5 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="contact-fullName"
                            className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft"
                          >
                            Full Name <span className="text-tan-dark">*</span>
                          </label>
                          <input
                            id="contact-fullName"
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

                        <div>
                          <label
                            htmlFor="contact-email"
                            className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft"
                          >
                            Email Address{' '}
                            <span className="text-tan-dark">*</span>
                          </label>
                          <input
                            id="contact-email"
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
                            htmlFor="contact-phone"
                            className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft"
                          >
                            Phone Number <span className="text-tan-dark">*</span>
                          </label>
                          <input
                            id="contact-phone"
                            type="tel"
                            autoComplete="tel"
                            placeholder="+91 20 2553 0194"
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
                            htmlFor="contact-subject"
                            className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft"
                          >
                            Subject <span className="text-tan-dark">*</span>
                          </label>
                          <input
                            id="contact-subject"
                            type="text"
                            placeholder="Product or bulk enquiry"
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
                          htmlFor="contact-message"
                          className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft"
                        >
                          Message <span className="text-tan-dark">*</span>
                        </label>
                        <textarea
                          id="contact-message"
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
                            <Loader2
                              className="h-4 w-4 animate-spin"
                              strokeWidth={2}
                            />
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
            </div>
          </Reveal>

          {/* Map & Location */}
          <Reveal delay={0.12} className="lg:col-span-5">
            <div className="overflow-hidden rounded-3xl border border-black/5 bg-white/85 shadow-sm">
              <div className="p-6 sm:p-8">
                <p className="eyebrow">Our Location</p>
                <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-ink">
                  Find Us in Pune
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                  {CONTACT_INFO.address}
                </p>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-tan-dark transition-colors hover:text-ink"
                >
                  Open in Google Maps
                  <ExternalLink className="h-3.5 w-3.5" strokeWidth={2} />
                </a>
              </div>

              <div className="h-72 w-full border-t border-black/5 bg-cream-deep sm:h-80">
                <iframe
                  title="SOLSTICE Footwear Location Map"
                  src={`https://maps.google.com/maps?q=${mapQuery}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-full w-full border-0"
                />
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Section 5: Frequently Asked Questions */}
      <section className="bg-cream-deep/60 py-20 sm:py-28">
        <div className="container-x">
          <SectionHeading
            eyebrow="FAQs"
            title="Frequently Asked Questions."
            description="Quick answers to common questions about our footwear collection, enquiries, and business support."
            align="center"
          />

          <div className="mx-auto mt-12 max-w-3xl space-y-3.5">
            {FAQS.map((faq, index) => {
              const isOpen = openFaq === index;
              return (
                <div
                  key={faq.question}
                  className="overflow-hidden rounded-2xl border border-black/5 bg-white/85 shadow-sm transition-colors duration-200 hover:border-tan/30"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : index)}
                    className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                  >
                    <span className="font-display text-base font-bold tracking-tight text-ink sm:text-lg">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-tan-dark transition-transform duration-300 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      strokeWidth={2}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        key="content"
                        initial={reduce ? false : { height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={reduce ? undefined : { height: 0, opacity: 0 }}
                        transition={{ duration: 0.28, ease: EASE }}
                        className="overflow-hidden"
                      >
                        <p className="border-t border-black/5 px-6 pb-5 pt-4 text-sm leading-[1.75] text-ink-muted sm:text-[15px]">
                          {faq.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
