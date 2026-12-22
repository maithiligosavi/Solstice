import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Calendar,
  Hash,
  Loader2,
  Mail,
  MessageSquareText,
  Phone,
  UserCheck,
  X,
} from 'lucide-react';
import type { AdminEnquiry, EnquiryStatus } from '@/lib/api';
import { EASE } from '@/utils/motion';
import {
  EnquiryStatusBadge,
  formatAdminDateTime,
} from '@/components/admin/AdminStatusBadge';

const STATUS_OPTIONS: EnquiryStatus[] = ['New', 'In Progress', 'Resolved'];

interface EnquiryDetailDrawerProps {
  enquiry: AdminEnquiry | null;
  loading?: boolean;
  onClose: () => void;
  onStatusChange: (id: number, status: EnquiryStatus) => Promise<void>;
}

export default function EnquiryDetailDrawer({
  enquiry,
  loading = false,
  onClose,
  onStatusChange,
}: EnquiryDetailDrawerProps) {
  const reduce = useReducedMotion();
  const [updatingStatus, setUpdatingStatus] = useState<EnquiryStatus | null>(
    null
  );

  const handleSelectStatus = async (status: EnquiryStatus) => {
    if (!enquiry || enquiry.status === status || updatingStatus) return;
    setUpdatingStatus(status);
    try {
      await onStatusChange(enquiry.id, status);
    } finally {
      setUpdatingStatus(null);
    }
  };

  return (
    <AnimatePresence>
      {(enquiry || loading) && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Enquiry details"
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
            className="relative z-10 flex h-full w-full max-w-lg flex-col bg-white shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-black/5 px-6 py-5">
              <div className="min-w-0">
                <div className="flex items-center gap-2.5">
                  <p className="eyebrow">
                    {enquiry ? `Enquiry #${enquiry.id}` : 'Enquiry Details'}
                  </p>
                  {enquiry && <EnquiryStatusBadge status={enquiry.status} />}
                </div>
                <h2 className="mt-1.5 truncate font-display text-xl font-bold text-ink">
                  {enquiry ? enquiry.subject : 'Loading enquiry…'}
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close enquiry details"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-black/10 text-ink-muted transition-colors hover:bg-cream hover:text-ink"
              >
                <X className="h-4 w-4" strokeWidth={2} />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-6">
              {loading && !enquiry ? (
                <div className="space-y-4">
                  {[1, 2, 3, 4].map((i) => (
                    <div
                      key={i}
                      className="h-16 animate-pulse rounded-2xl bg-cream-deep/70"
                    />
                  ))}
                </div>
              ) : enquiry ? (
                <div className="space-y-5">
                  {/* Status Management */}
                  <div className="rounded-2xl border border-tan/25 bg-cream p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-tan-dark">
                      Update Enquiry Status
                    </p>
                    <div className="mt-3 grid grid-cols-3 gap-2">
                      {STATUS_OPTIONS.map((status) => {
                        const isActive = enquiry.status === status;
                        const isBusy = updatingStatus === status;
                        return (
                          <button
                            key={status}
                            type="button"
                            disabled={Boolean(updatingStatus)}
                            onClick={() => void handleSelectStatus(status)}
                            className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-all duration-200 ${
                              isActive
                                ? 'border-ink bg-ink text-cream shadow-sm'
                                : 'border-black/10 bg-white text-ink-soft hover:border-tan hover:text-ink'
                            } disabled:cursor-not-allowed disabled:opacity-60`}
                          >
                            {isBusy && (
                              <Loader2
                                className="h-3.5 w-3.5 animate-spin"
                                strokeWidth={2}
                              />
                            )}
                            {status}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Customer Metadata */}
                  <div className="grid gap-3 sm:grid-cols-2">
                    <InfoTile
                      icon={UserCheck}
                      label="Customer Name"
                      value={enquiry.full_name}
                    />
                    <InfoTile
                      icon={Hash}
                      label="Associated User ID"
                      value={
                        enquiry.user_id
                          ? `User #${enquiry.user_id}`
                          : 'Guest Submission'
                      }
                    />
                    <InfoTile
                      icon={Mail}
                      label="Email Address"
                      value={enquiry.email}
                    />
                    <InfoTile
                      icon={Phone}
                      label="Phone Number"
                      value={enquiry.phone}
                    />
                  </div>

                  <InfoTile
                    icon={Calendar}
                    label="Submission Date"
                    value={formatAdminDateTime(enquiry.created_at)}
                  />

                  {/* Full Message */}
                  <div className="rounded-2xl border border-black/5 bg-cream/60 p-4">
                    <div className="flex items-center gap-2">
                      <MessageSquareText
                        className="h-4 w-4 text-tan-dark"
                        strokeWidth={1.9}
                      />
                      <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
                        Full Message
                      </p>
                    </div>
                    <p className="mt-2.5 whitespace-pre-wrap text-sm leading-relaxed text-ink">
                      {enquiry.message}
                    </p>
                  </div>
                </div>
              ) : null}
            </div>

            {/* Footer */}
            <div className="border-t border-black/5 px-6 py-4">
              <button
                type="button"
                onClick={onClose}
                className="w-full rounded-full bg-ink px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-cream transition-colors hover:bg-tan"
              >
                Done
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

function InfoTile({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Mail;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-black/5 bg-cream/60 p-3.5">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white text-tan-dark ring-1 ring-black/5">
        <Icon className="h-4 w-4" strokeWidth={1.9} />
      </span>
      <div className="min-w-0">
        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-muted">
          {label}
        </p>
        <p className="mt-0.5 break-words text-sm font-medium text-ink">
          {value}
        </p>
      </div>
    </div>
  );
}
