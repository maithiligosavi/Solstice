import { motion, useReducedMotion } from 'framer-motion';
import { ChevronRight, Home } from 'lucide-react';
import breadcrumbBg from '@/assets/breadcrumb_image.png.png';
import { EASE } from '@/utils/motion';

export interface BreadcrumbItem {
  label: string;
  path?: string;
  href?: string;
}

interface BreadcrumbProps {
  items?: BreadcrumbItem[];
  route?: string;
  onNavigate: (path: string) => void;
  className?: string;
}

const ROUTE_LABELS: Record<string, string> = {
  '/shop': 'Shop',
  '/services': 'Collections',
  '/about': 'About',
  '/contact': 'Contact Us',
};

export default function Breadcrumb({
  items,
  route,
  onNavigate,
  className = 'mb-6',
}: BreadcrumbProps) {
  const reduce = useReducedMotion();
  const resolvedItems =
    items ??
    (route
      ? [{ label: 'Home', path: '/' }, { label: ROUTE_LABELS[route] ?? route }]
      : [{ label: 'Home', path: '/' }]);

  return (
    <motion.nav
      aria-label="Breadcrumb"
      initial={reduce ? false : { opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduce ? 0 : 0.45, ease: EASE }}
      className={`relative overflow-hidden rounded-2xl border border-[#d6e4e8] px-4 py-3 sm:px-5 sm:py-3.5 ${className}`}
      style={{
        backgroundImage: `url(${breadcrumbBg})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-white/75 backdrop-blur-[2px]"
      />
      <ol className="relative z-10 flex flex-wrap items-center gap-1.5 text-xs font-medium text-ink-muted sm:gap-2 sm:text-[13px]">
        {resolvedItems.map((item, index) => {
          const isLast = index === resolvedItems.length - 1;
          const isFirst = index === 0;
          const target = item.path ?? item.href;

          return (
            <li key={item.label} className="inline-flex items-center gap-1.5 sm:gap-2">
              {index > 0 && (
                <ChevronRight
                  className="h-3.5 w-3.5 shrink-0 text-ink-muted/60"
                  strokeWidth={2}
                  aria-hidden="true"
                />
              )}

              {isLast || !target ? (
                <span
                  aria-current={isLast ? 'page' : undefined}
                  className="inline-flex items-center gap-1.5 font-semibold text-ink"
                >
                  {isFirst && (
                    <Home className="h-3.5 w-3.5 text-tan" strokeWidth={2} aria-hidden="true" />
                  )}
                  <span>{item.label}</span>
                </span>
              ) : (
                <a
                  href={target}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(target);
                  }}
                  className="inline-flex items-center gap-1.5 text-ink-muted transition-colors duration-200 hover:text-tan-dark"
                >
                  {isFirst && (
                    <Home className="h-3.5 w-3.5 text-tan" strokeWidth={2} aria-hidden="true" />
                  )}
                  <span>{item.label}</span>
                </a>
              )}
            </li>
          );
        })}
      </ol>
    </motion.nav>
  );
}
