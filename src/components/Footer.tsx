import { motion, useReducedMotion } from 'framer-motion';
import { Facebook, Instagram, Mail, Phone, Twitter, Youtube } from 'lucide-react';
import Reveal from '@/components/Reveal';
import { BRAND_NAME, CONTACT_INFO, NAV_LINKS, SERVICES } from '@/data/content';
import logo from '../assets/logo.png';

const SOCIALS = [
  { label: 'Instagram', icon: Instagram },
  { label: 'Facebook', icon: Facebook },
  { label: 'Twitter', icon: Twitter },
  { label: 'YouTube', icon: Youtube },
];

const SUPPORT_LINKS = [
  { label: 'Why Choose Us', href: '/why-choose-us' },
  { label: 'Size Guide', href: '/contact' },
  { label: 'Bulk & Wholesale', href: '/services' },
  { label: 'Contact & FAQs', href: '/contact' },
];

interface FooterProps {
  onNavigate?: (path: string, hash?: string) => void;
}

export default function Footer({ onNavigate }: FooterProps) {
  const reduce = useReducedMotion();

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    path: string
  ) => {
    if (!onNavigate) return;
    e.preventDefault();
    onNavigate(path);
  };

  const linkClass =
    'group relative inline-block text-sm text-mist/80 transition-colors duration-200 hover:text-white';

  const underline = (
    <span
      aria-hidden="true"
      className="absolute -bottom-0.5 left-0 h-px w-full origin-left scale-x-0 bg-aqua transition-transform duration-200 ease-out group-hover:scale-x-100"
    />
  );

  return (
    <footer className="relative overflow-hidden bg-teal-deep pt-16 pb-10 text-mist sm:pt-20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-teal/30 blur-3xl"
      />
      <div className="container-x">
        <Reveal>
          <div className="grid gap-12 lg:grid-cols-[5fr_7fr]">
            <div>
              <a
                href="/"
                onClick={(e) => handleLinkClick(e, '/')}
                className="group inline-flex items-center gap-3.5"
                aria-label={`${BRAND_NAME} home`}
              >
                <span className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white p-1.5 ring-1 ring-aqua/40 transition-transform duration-200 group-hover:scale-105 group-hover:ring-aqua">
                  <img
                    src={logo}
                    alt={`${BRAND_NAME} logo`}
                    loading="lazy"
                    className="h-full w-full rounded-full object-contain"
                  />
                </span>
                <span className="font-display text-lg font-bold tracking-[0.16em] text-white">
                  {BRAND_NAME}
                </span>
              </a>

              <p className="mt-5 max-w-sm text-sm leading-[1.75] text-mist/80">
                Step into comfort. Walk with confidence. {BRAND_NAME} crafts
                footwear that pairs modern design with dependable comfort — for
                work, for play, and for every step in between.
              </p>

              <div className="mt-6 space-y-2.5 text-sm text-mist/80">
                <a
                  href={`mailto:${CONTACT_INFO.email}`}
                  className="flex items-center gap-2.5 transition-colors hover:text-white"
                >
                  <Mail className="h-4 w-4 shrink-0 text-aqua" strokeWidth={1.8} />
                  <span>{CONTACT_INFO.email}</span>
                </a>
                <a
                  href={`tel:${CONTACT_INFO.phone.replace(/[^\d+]/g, '')}`}
                  className="flex items-center gap-2.5 transition-colors hover:text-white"
                >
                  <Phone className="h-4 w-4 shrink-0 text-aqua" strokeWidth={1.8} />
                  <span>{CONTACT_INFO.phone}</span>
                </a>
              </div>

              <div className="mt-7 flex items-center gap-3">
                {SOCIALS.map(({ label, icon: Icon }) => (
                  <motion.a
                    key={label}
                    href="/"
                    onClick={(e) => handleLinkClick(e, '/')}
                    aria-label={`${BRAND_NAME} on ${label}`}
                    whileHover={reduce ? undefined : { y: -3, scale: 1.05 }}
                    whileTap={reduce ? undefined : { scale: 0.96 }}
                    transition={{ duration: 0.18 }}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-aqua/30 text-mist/85 transition-colors duration-200 hover:border-aqua hover:bg-teal hover:text-white"
                  >
                    <Icon className="h-4 w-4" strokeWidth={1.8} />
                  </motion.a>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 sm:gap-10">
              <div>
                <h3 className="text-[11px] font-semibold uppercase tracking-mega text-aqua">
                  Quick Links
                </h3>
                <ul className="mt-5 space-y-3">
                  <li>
                    <a
                      href="/"
                      onClick={(e) => handleLinkClick(e, '/')}
                      className={linkClass}
                    >
                      Home
                      {underline}
                    </a>
                  </li>
                  {NAV_LINKS.map((link) => (
                    <li key={link.href}>
                      <a
                        href={link.href}
                        onClick={(e) => handleLinkClick(e, link.href)}
                        className={linkClass}
                      >
                        {link.label}
                        {underline}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-[11px] font-semibold uppercase tracking-mega text-aqua">
                  Collections
                </h3>
                <ul className="mt-5 space-y-3">
                  {SERVICES.slice(0, 5).map((service) => (
                    <li key={service.id}>
                      <a
                        href="/services"
                        onClick={(e) => handleLinkClick(e, '/services')}
                        className={linkClass}
                      >
                        {service.title}
                        {underline}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="col-span-2 sm:col-span-1">
                <h3 className="text-[11px] font-semibold uppercase tracking-mega text-aqua">
                  Customer Care
                </h3>
                <ul className="mt-5 space-y-3">
                  {SUPPORT_LINKS.map((item) => (
                    <li key={item.label}>
                      <a
                        href={item.href}
                        onClick={(e) => handleLinkClick(e, item.href)}
                        className={linkClass}
                      >
                        {item.label}
                        {underline}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </Reveal>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-aqua/20 pt-8 sm:flex-row">
          <p className="text-xs text-mist/70">
            Copyright {new Date().getFullYear()} {BRAND_NAME}. All rights
            reserved.
          </p>
          <p className="text-xs uppercase tracking-[0.2em] text-mist/70">
            Step into comfort. Walk with confidence.
          </p>
        </div>
      </div>
    </footer>
  );
}
