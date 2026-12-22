import type { EnquiryStatus, OrderStatus, PaymentStatus } from '@/lib/api';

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

export function UserStatusBadge({ isActive }: { isActive: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${
        isActive
          ? 'border-emerald-200/80 bg-emerald-50 text-emerald-800'
          : 'border-red-200/80 bg-red-50 text-red-700'
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          isActive ? 'bg-emerald-500' : 'bg-red-500'
        }`}
      />
      {isActive ? 'Active' : 'Inactive'}
    </span>
  );
}

const ORDER_STATUS_STYLES: Record<
  OrderStatus,
  { bg: string; text: string; dot: string; border: string }
> = {
  Pending: {
    bg: 'bg-amber-50',
    text: 'text-amber-800',
    dot: 'bg-amber-500',
    border: 'border-amber-200/80',
  },
  Processing: {
    bg: 'bg-tan/15',
    text: 'text-tan-dark',
    dot: 'bg-tan',
    border: 'border-tan/30',
  },
  Shipped: {
    bg: 'bg-sky-50',
    text: 'text-sky-800',
    dot: 'bg-sky-500',
    border: 'border-sky-200/80',
  },
  Delivered: {
    bg: 'bg-emerald-50',
    text: 'text-emerald-800',
    dot: 'bg-emerald-500',
    border: 'border-emerald-200/80',
  },
  Cancelled: {
    bg: 'bg-red-50',
    text: 'text-red-700',
    dot: 'bg-red-500',
    border: 'border-red-200/80',
  },
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const style = ORDER_STATUS_STYLES[status] || ORDER_STATUS_STYLES.Pending;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold tracking-wide ${style.bg} ${style.text} ${style.border}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
      {status}
    </span>
  );
}

const PAYMENT_STATUS_STYLES: Record<
  PaymentStatus,
  { bg: string; text: string; dot: string; border: string }
> = {
  Pending: {
    bg: 'bg-amber-50',
    text: 'text-amber-800',
    dot: 'bg-amber-500',
    border: 'border-amber-200/80',
  },
  Paid: {
    bg: 'bg-emerald-50',
    text: 'text-emerald-800',
    dot: 'bg-emerald-500',
    border: 'border-emerald-200/80',
  },
  Failed: {
    bg: 'bg-red-50',
    text: 'text-red-700',
    dot: 'bg-red-500',
    border: 'border-red-200/80',
  },
  Refunded: {
    bg: 'bg-slate-100',
    text: 'text-slate-700',
    dot: 'bg-slate-500',
    border: 'border-slate-200',
  },
};

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  const style = PAYMENT_STATUS_STYLES[status] || PAYMENT_STATUS_STYLES.Pending;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold tracking-wide ${style.bg} ${style.text} ${style.border}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
      {status}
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
