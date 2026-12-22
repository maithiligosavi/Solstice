import { useCallback, useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUpDown,
  Calendar,
  Eye,
  Search,
  Users,
} from 'lucide-react';
import {
  fetchAdminUserById,
  fetchAdminUsers,
  type AdminUser,
  type AdminUsersQuery,
  type PaginationMeta,
} from '@/lib/api';
import { EASE } from '@/utils/motion';
import AdminPagination from '@/components/admin/AdminPagination';
import {
  formatAdminDate,
  UserRoleBadge,
} from '@/components/admin/AdminStatusBadge';
import { useAdminToast } from '@/components/admin/AdminToast';
import UserDetailDrawer from '@/components/admin/UserDetailDrawer';

const DATE_FILTER_OPTIONS: {
  value: NonNullable<AdminUsersQuery['dateFilter']>;
  label: string;
}[] = [
  { value: 'all', label: 'All Time' },
  { value: 'today', label: 'Today' },
  { value: '7d', label: 'Last 7 Days' },
  { value: '30d', label: 'Last 30 Days' },
  { value: 'this_month', label: 'This Month' },
];

export default function AdminUsersPage() {
  const reduce = useReducedMotion();
  const { showToast } = useAdminToast();

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [dateFilter, setDateFilter] =
    useState<NonNullable<AdminUsersQuery['dateFilter']>>('all');
  const [sort, setSort] = useState<'newest' | 'oldest'>('newest');
  const [page, setPage] = useState(1);

  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
  const [drawerLoading, setDrawerLoading] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchAdminUsers({
        search: debouncedSearch,
        dateFilter,
        sort,
        page,
        limit: 10,
      });
      setUsers(res.users);
      setPagination(res.pagination);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Failed to load users.',
        'error'
      );
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, dateFilter, sort, page, showToast]);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  const handleOpenDetails = async (user: AdminUser) => {
    setSelectedUser(user);
    setDrawerLoading(true);
    try {
      const res = await fetchAdminUserById(user.id);
      setSelectedUser(res.user);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Failed to load user details.',
        'error'
      );
    } finally {
      setDrawerLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: reduce ? 0 : 0.3, ease: EASE }}
      className="space-y-5"
    >
      {/* Controls Card */}
      <div className="rounded-2xl border border-black/5 bg-white p-4 shadow-[0_1px_3px_rgba(23,23,23,0.04)] sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-ink text-tan-light">
              <Users className="h-5 w-5" strokeWidth={1.9} />
            </span>
            <div>
              <p className="text-sm font-bold text-ink">
                {pagination.total.toLocaleString()} Registered{' '}
                {pagination.total === 1 ? 'User' : 'Users'}
              </p>
              <p className="text-xs text-ink-muted">
                Live customer & administrator records
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            {/* Search */}
            <div className="relative flex-1 sm:w-64">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
                strokeWidth={1.9}
              />
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search name or email…"
                aria-label="Search users by name or email"
                className="w-full rounded-xl border border-black/10 bg-cream py-2.5 pl-10 pr-4 text-sm text-ink placeholder:text-ink-muted/70 outline-none transition-all focus:border-tan focus:bg-white focus:ring-4 focus:ring-tan/15"
              />
            </div>

            {/* Date Filter */}
            <div className="relative">
              <Calendar
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted"
                strokeWidth={2}
              />
              <select
                value={dateFilter}
                onChange={(e) => {
                  setDateFilter(
                    e.target.value as NonNullable<AdminUsersQuery['dateFilter']>
                  );
                  setPage(1);
                }}
                aria-label="Filter users by registration date"
                className="w-full appearance-none rounded-xl border border-black/10 bg-cream py-2.5 pl-9 pr-8 text-xs font-semibold text-ink outline-none transition-all focus:border-tan focus:bg-white sm:w-auto"
              >
                {DATE_FILTER_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Sort */}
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

      {/* Users Table */}
      <div className="overflow-hidden rounded-2xl border border-black/5 bg-white shadow-[0_1px_3px_rgba(23,23,23,0.04)]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left">
            <thead>
              <tr className="border-b border-black/5 bg-cream/70 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
                <th className="px-5 py-3.5">User ID</th>
                <th className="px-5 py-3.5">Full Name</th>
                <th className="px-5 py-3.5">Email</th>
                <th className="px-5 py-3.5">Phone Number</th>
                <th className="px-5 py-3.5">Registration Date</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5 text-sm">
              {loading ? (
                Array.from({ length: 5 }).map((_, idx) => (
                  <tr key={idx}>
                    <td colSpan={6} className="px-5 py-4">
                      <div className="h-6 animate-pulse rounded-lg bg-cream-deep/70" />
                    </td>
                  </tr>
                ))
              ) : users.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-14 text-center text-sm text-ink-muted"
                  >
                    No users matched your search or filter criteria.
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr
                    key={u.id}
                    className="transition-colors duration-150 hover:bg-cream/60"
                  >
                    <td className="px-5 py-4 font-mono text-xs font-semibold text-ink-muted">
                      #{u.id}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2.5">
                        <span className="font-semibold text-ink">
                          {u.full_name}
                        </span>
                        {u.role === 'admin' && <UserRoleBadge role={u.role} />}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-ink-soft">{u.email}</td>
                    <td className="px-5 py-4 text-ink-soft">{u.phone}</td>
                    <td className="px-5 py-4 text-ink-muted">
                      {formatAdminDate(u.created_at)}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => void handleOpenDetails(u)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-cream px-3.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-tan hover:bg-tan hover:text-white"
                      >
                        <Eye className="h-3.5 w-3.5" strokeWidth={2} />
                        View Details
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

      <UserDetailDrawer
        user={selectedUser}
        loading={drawerLoading}
        onClose={() => setSelectedUser(null)}
      />
    </motion.div>
  );
}
