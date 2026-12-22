import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Activity,
  Calendar,
  Hash,
  Mail,
  MessageSquareText,
  Pencil,
  Phone,
  Power,
  ShieldCheck,
  User as UserIcon,
  X,
} from 'lucide-react';
import type { AdminUser } from '@/lib/api';
import { EASE } from '@/utils/motion';
import {
  formatAdminDateTime,
  UserRoleBadge,
  UserStatusBadge,
} from '@/components/admin/AdminStatusBadge';

interface UserDetailDrawerProps {
  user: AdminUser | null;
  loading?: boolean;
  currentAdminId?: number;
  onClose: () => void;
  onEdit?: (user: AdminUser) => void;
  onToggleStatus?: (user: AdminUser) => void;
}

export default function UserDetailDrawer({
  user,
  loading = false,
  currentAdminId,
  onClose,
  onEdit,
  onToggleStatus,
}: UserDetailDrawerProps) {
  const reduce = useReducedMotion();
  const isSelf = Boolean(user && currentAdminId && user.id === currentAdminId);

  return (
    <AnimatePresence>
      {(user || loading) && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="User details"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-ink/40 backdrop-blur-xs"
          />

          <motion.div
            initial={{ x: reduce ? 0 : '100%' }}
            animate={{ x: 0 }}
            exit={{ x: reduce ? 0 : '100%' }}
            transition={{ duration: reduce ? 0 : 0.3, ease: EASE }}
            className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-black/5 px-6 py-5">
              <div>
                <p className="eyebrow">User Account</p>
                <h2 className="mt-1 font-display text-xl font-bold text-ink">
                  {user ? user.full_name : 'Loading user…'}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close user details"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-black/10 text-ink-muted transition-colors hover:bg-cream hover:text-ink"
              >
                <X className="h-4 w-4" strokeWidth={2} />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-6">
              {loading && !user ? (
                <div className="space-y-4">
                  {[1, 2, 3, 4].map((i) => (
                    <div
                      key={i}
                      className="h-16 animate-pulse rounded-2xl bg-cream-deep/70"
                    />
                  ))}
                </div>
              ) : user ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3 rounded-2xl border border-black/5 bg-cream p-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-ink font-display text-base font-bold text-tan-light">
                        {user.full_name.charAt(0).toUpperCase()}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-ink">
                          {user.full_name}
                        </p>
                        <p className="text-xs text-ink-muted">User #{user.id}</p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1.5 shrink-0">
                      <UserRoleBadge role={user.role} />
                      <UserStatusBadge isActive={user.is_active} />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <DetailItem
                      icon={Hash}
                      label="User ID"
                      value={`#${user.id}`}
                    />
                    <DetailItem
                      icon={UserIcon}
                      label="Full Name"
                      value={user.full_name}
                    />
                    <DetailItem
                      icon={Mail}
                      label="Email Address"
                      value={user.email}
                    />
                    <DetailItem
                      icon={Phone}
                      label="Phone Number"
                      value={user.phone}
                    />
                    <DetailItem
                      icon={ShieldCheck}
                      label="Account Role"
                      value={user.role === 'admin' ? 'Administrator' : 'Customer'}
                    />
                    <DetailItem
                      icon={Activity}
                      label="Account Status"
                      value={user.is_active ? 'Active' : 'Inactive (Deactivated)'}
                    />
                    <DetailItem
                      icon={Calendar}
                      label="Registration Date"
                      value={formatAdminDateTime(user.created_at)}
                    />
                    {typeof user.enquiry_count === 'number' && (
                      <DetailItem
                        icon={MessageSquareText}
                        label="Submitted Enquiries"
                        value={`${user.enquiry_count} ${
                          user.enquiry_count === 1 ? 'enquiry' : 'enquiries'
                        }`}
                      />
                    )}
                  </div>
                </div>
              ) : null}
            </div>

            {/* Footer */}
            <div className="border-t border-black/5 px-6 py-4 space-y-2.5">
              {user && (onEdit || onToggleStatus) && (
                <div className="flex gap-2.5">
                  {onEdit && (
                    <button
                      type="button"
                      onClick={() => onEdit(user)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-black/10 bg-cream px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-ink transition-colors hover:border-tan hover:bg-white"
                    >
                      <Pencil className="h-3.5 w-3.5" strokeWidth={2} />
                      Edit User
                    </button>
                  )}
                  {onToggleStatus && (
                    <button
                      type="button"
                      disabled={isSelf}
                      onClick={() => onToggleStatus(user)}
                      className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                        user.is_active
                          ? 'border-red-200 bg-red-50 text-red-700 hover:bg-red-100'
                          : 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                      }`}
                    >
                      <Power className="h-3.5 w-3.5" strokeWidth={2} />
                      {user.is_active ? 'Deactivate' : 'Activate'}
                    </button>
                  )}
                </div>
              )}
              <button
                type="button"
                onClick={onClose}
                className="w-full rounded-full bg-ink px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-cream transition-colors hover:bg-tan"
              >
                Close Details
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

function DetailItem({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof UserIcon;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3.5 rounded-2xl border border-black/5 bg-cream/60 p-4">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-tan-dark ring-1 ring-black/5">
        <Icon className="h-4 w-4" strokeWidth={1.9} />
      </span>
      <div className="min-w-0">
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
          {label}
        </p>
        <p className="mt-0.5 break-words text-sm font-medium text-ink">
          {value}
        </p>
      </div>
    </div>
  );
}
