import { useCallback, useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpDown, Eye, Search } from 'lucide-react';
import {
  fetchAdminEnquiries,
  fetchAdminEnquiryById,
  updateAdminEnquiryStatus,
  type AdminEnquiry,
  type EnquiryStatus,
  type PaginationMeta,
} from '@/lib/api';
import { EASE } from '@/utils/motion';
import AdminPagination from '@/components/admin/AdminPagination';
import {
  EnquiryStatusBadge,
  formatAdminDate,
} from '@/components/admin/AdminStatusBadge';
import { useAdminToast } from '@/components/admin/AdminToast';
import EnquiryDetailDrawer from '@/components/admin/EnquiryDetailDrawer';

type StatusTab = 'All' | EnquiryStatus;

const STATUS_TABS: StatusTab[] = ['All', 'New', 'In Progress', 'Resolved'];
const STATUS_OPTIONS: EnquiryStatus[] = ['New', 'In Progress', 'Resolved'];

interface AdminEnquiriesPageProps {
  onStatusCountsChanged?: (counts: Record<StatusTab, number>) => void;
}

export default function AdminEnquiriesPage({
  onStatusCountsChanged,
}: AdminEnquiriesPageProps) {
  const reduce = useReducedMotion();
  const { showToast } = useAdminToast();

  const [enquiries, setEnquiries] = useState<AdminEnquiry[]>([]);
  const [statusCounts, setStatusCounts] = useState<Record<StatusTab, number>>({
    All: 0,
    New: 0,
    'In Progress': 0,
    Resolved: 0,
  });
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [activeStatus, setActiveStatus] = useState<StatusTab>('All');
  const [sort, setSort] = useState<'newest' | 'oldest'>('newest');
  const [page, setPage] = useState(1);

  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [selectedEnquiry, setSelectedEnquiry] = useState<AdminEnquiry | null>(
    null
  );
  const [drawerLoading, setDrawerLoading] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const loadEnquiries = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchAdminEnquiries({
        search: debouncedSearch,
        status: activeStatus,
        sort,
        page,
        limit: 10,
      });
      setEnquiries(res.enquiries);
      setStatusCounts(res.statusCounts);
      setPagination(res.pagination);
      onStatusCountsChanged?.(res.statusCounts);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Failed to load enquiries.',
        'error'
      );
    } finally {
      setLoading(false);
    }
  }, [
    debouncedSearch,
    activeStatus,
    sort,
    page,
    showToast,
    onStatusCountsChanged,
  ]);

  useEffect(() => {
    void loadEnquiries();
  }, [loadEnquiries]);

  const handleOpenDetails = async (enquiry: AdminEnquiry) => {
    setSelectedEnquiry(enquiry);
    setDrawerLoading(true);
    try {
      const res = await fetchAdminEnquiryById(enquiry.id);
      setSelectedEnquiry(res.enquiry);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Failed to load enquiry details.',
        'error'
      );
    } finally {
      setDrawerLoading(false);
    }
  };

  const handleStatusChange = async (id: number, nextStatus: EnquiryStatus) => {
    setUpdatingId(id);
    try {
      const res = await updateAdminEnquiryStatus(id, nextStatus);
      showToast(res.message, 'success');

      setSelectedEnquiry((prev) =>
        prev && prev.id === id ? res.enquiry : prev
      );
      await loadEnquiries();
    } catch (err) {
      showToast(
        err instanceof Error
          ? err.message
          : 'Failed to update enquiry status.',
        'error'
      );
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: reduce ? 0 : 0.3, ease: EASE }}
      className="space-y-5"
    >
      {/* Filters & Search Card */}
      <div className="rounded-2xl border border-black/5 bg-white p-4 shadow-[0_1px_3px_rgba(23,23,23,0.04)] sm:p-5">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          {/* Status Filter Tabs */}
          <div
            className="flex flex-wrap items-center gap-2"
            role="tablist"
            aria-label="Filter enquiries by status"
          >
            {STATUS_TABS.map((tab) => {
              const active = activeStatus === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setActiveStatus(tab);
                    setPage(1);
                  }}
                  className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-all duration-200 ${
                    active
                      ? 'border-ink bg-ink text-cream shadow-sm'
                      : 'border-black/10 bg-cream text-ink-soft hover:border-tan hover:text-ink'
                  }`}
                >
                  <span>{tab === 'All' ? 'All Enquiries' : tab}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      active
                        ? 'bg-white/15 text-cream'
                        : 'bg-white text-ink-muted'
                    }`}
                  >
                    {statusCounts[tab] ?? 0}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search & Sort */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1 sm:w-72">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
                strokeWidth={1.9}
              />
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search name, email, phone, subject…"
                aria-label="Search enquiries"
                className="w-full rounded-xl border border-black/10 bg-cream py-2.5 pl-10 pr-4 text-sm text-ink placeholder:text-ink-muted/70 outline-none transition-all focus:border-tan focus:bg-white focus:ring-4 focus:ring-tan/15"
              />
            </div>

            <button
              type="button"
              onClick={() => {
                setSort((prev) => (prev === 'newest' ? 'oldest' : 'newest'));
                setPage(1);
              }}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-black/10 bg-cream px-3.5 py-2.5 text-xs font-semibold text-ink transition-colors hover:border-tan hover:bg-white"
            >
              <ArrowUpDown className="h-3.5 w-3.5 text-tan-dark" strokeWidth={2} />
              {sort === 'newest' ? 'Newest First' : 'Oldest First'}
            </button>
          </div>
        </div>
      </div>

      {/* Enquiries Table */}
      <div className="overflow-hidden rounded-2xl border border-black/5 bg-white shadow-[0_1px_3px_rgba(23,23,23,0.04)]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] text-left">
            <thead>
              <tr className="border-b border-black/5 bg-cream/70 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
                <th className="px-5 py-3.5">Enquiry ID</th>
                <th className="px-5 py-3.5">Customer Name</th>
                <th className="px-5 py-3.5">Email</th>
                <th className="px-5 py-3.5">Phone Number</th>
                <th className="px-5 py-3.5">Subject</th>
                <th className="px-5 py-3.5">Submission Date</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5 text-sm">
              {loading ? (
                Array.from({ length: 5 }).map((_, idx) => (
                  <tr key={idx}>
                    <td colSpan={8} className="px-5 py-4">
                      <div className="h-6 animate-pulse rounded-lg bg-cream-deep/70" />
                    </td>
                  </tr>
                ))
              ) : enquiries.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-5 py-14 text-center text-sm text-ink-muted"
                  >
                    No enquiries matched your search or status filter.
                  </td>
                </tr>
              ) : (
                enquiries.map((enq) => (
                  <tr
                    key={enq.id}
                    className="transition-colors duration-150 hover:bg-cream/60"
                  >
                    <td className="px-5 py-4 font-mono text-xs font-semibold text-ink-muted">
                      #{enq.id}
                    </td>
                    <td className="px-5 py-4 font-semibold text-ink">
                      {enq.full_name}
                    </td>
                    <td className="px-5 py-4 text-ink-soft">{enq.email}</td>
                    <td className="px-5 py-4 text-ink-soft">{enq.phone}</td>
                    <td className="max-w-[200px] truncate px-5 py-4 font-medium text-ink">
                      {enq.subject}
                    </td>
                    <td className="px-5 py-4 text-ink-muted">
                      {formatAdminDate(enq.created_at)}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <EnquiryStatusBadge status={enq.status} />
                        <select
                          value={enq.status}
                          disabled={updatingId === enq.id}
                          onChange={(e) =>
                            void handleStatusChange(
                              enq.id,
                              e.target.value as EnquiryStatus
                            )
                          }
                          aria-label={`Change status for enquiry #${enq.id}`}
                          className="rounded-lg border border-black/10 bg-cream px-2 py-1 text-xs font-medium text-ink outline-none transition-colors hover:border-tan focus:border-tan disabled:opacity-50"
                        >
                          {STATUS_OPTIONS.map((statusOpt) => (
                            <option key={statusOpt} value={statusOpt}>
                              {statusOpt}
                            </option>
                          ))}
                        </select>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => void handleOpenDetails(enq)}
                        title="View details"
                        aria-label="View details"
                        className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-cream px-3.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-tan hover:bg-tan hover:text-white"
                      >
                        <Eye className="h-3.5 w-3.5" strokeWidth={2} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <AdminPagination pagination={pagination} onPageChange={setPage} />
      </div>

      <EnquiryDetailDrawer
        enquiry={selectedEnquiry}
        loading={drawerLoading}
        onClose={() => setSelectedEnquiry(null)}
        onStatusChange={handleStatusChange}
      />
    </motion.div>
  );
}
