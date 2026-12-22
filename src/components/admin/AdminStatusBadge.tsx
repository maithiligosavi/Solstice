import type { EnquiryStatus } from '@/lib/api';

const STATUS_STYLES: Record<
  EnquiryStatus,
  { bg: string; text: string; dot: string; border: string }
> = {
  New: {
    bg: 'bg-amber-50',
    text: 'text-amber-800',
    dot: 'bg-amber-500',
    border: 'border-amber-200/80',
  },
  'In Progress': {
    bg: 'bg-tan/15',
    text: 'text-tan-dark',
    dot: 'bg-tan',
    border: 'border-tan/30',
  },
  Resolved: {
    bg: 'bg-emerald-50',
    text: 'text-emerald-800',
    dot: 'bg-emerald-500',
    border: 'border-emerald-200/80',
  },
};

export function EnquiryStatusBadge({ status }: { status: EnquiryStatus }) {
  const style = STATUS_STYLES[status] || STATUS_STYLES.New;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold tracking-wide ${style.bg} ${style.text} ${style.border}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
      {status}
    </span>
  );
}

export function UserRoleBadge({ role }: { role: 'customer' | 'admin' }) {
  const isAdmin = role === 'admin';
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.12em] ${
        isAdmin
          ? 'border-tan/40 bg-ink text-tan-light'
          : 'border-black/10 bg-cream-deep text-ink-muted'
      }`}
    >
      {role}
    </span>
  );
}

export function formatAdminDate(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatAdminDateTime(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
