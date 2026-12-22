import { useCallback, useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUpDown,
  Calendar,
  Eye,
  Pencil,
  Power,
  Search,
  Shield,
  UserPlus,
  Users,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import {
  fetchAdminUserById,
  fetchAdminUsers,
  updateAdminUserStatus,
  type AdminUser,
  type AdminUsersQuery,
  type PaginationMeta,
} from '@/lib/api';
import { EASE } from '@/utils/motion';
import AdminPagination from '@/components/admin/AdminPagination';
import {
  formatAdminDate,
  UserRoleBadge,
  UserStatusBadge,
} from '@/components/admin/AdminStatusBadge';
import { useAdminToast } from '@/components/admin/AdminToast';
import UserDetailDrawer from '@/components/admin/UserDetailDrawer';
import UserFormModal from '@/components/admin/UserFormModal';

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
  const { user: currentAdmin } = useAuth();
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
  const [roleFilter, setRoleFilter] =
    useState<NonNullable<AdminUsersQuery['role']>>('all');
  const [statusFilter, setStatusFilter] =
    useState<NonNullable<AdminUsersQuery['status']>>('all');
  const [sort, setSort] = useState<'newest' | 'oldest'>('newest');
  const [page, setPage] = useState(1);

  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
  const [drawerLoading, setDrawerLoading] = useState(false);

  const [formOpen, setFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);
  const [togglingId, setTogglingId] = useState<number | null>(null);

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
        role: roleFilter,
        status: statusFilter,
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
  }, [debouncedSearch, dateFilter, roleFilter, statusFilter, sort, page, showToast]);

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

  const handleOpenCreate = () => {
    setEditingUser(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (user: AdminUser) => {
    setSelectedUser(null);
    setEditingUser(user);
    setFormOpen(true);
  };

  const handleUserSaved = (savedUser: AdminUser, mode: 'create' | 'edit') => {
    setFormOpen(false);
    setEditingUser(null);
    showToast(
      mode === 'create'
        ? `User "${savedUser.full_name}" created (${savedUser.role}).`
        : `User "${savedUser.full_name}" updated.`,
      'success'
    );
    if (selectedUser?.id === savedUser.id) {
      setSelectedUser(savedUser);
    }
    void loadUsers();
  };

  const handleToggleStatus = async (user: AdminUser) => {
    if (togglingId === user.id) return;
    if (currentAdmin && user.id === currentAdmin.id && user.is_active) {
      showToast('You cannot deactivate your own account.', 'error');
      return;
    }

    setTogglingId(user.id);
    try {
      const nextActive = !user.is_active;
      const res = await updateAdminUserStatus(user.id, nextActive);
      setUsers((prev) =>
        prev.map((item) => (item.id === user.id ? res.user : item))
      );
      if (selectedUser?.id === user.id) {
        setSelectedUser(res.user);
      }
      showToast(res.message, 'success');
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Failed to update account status.',
        'error'
      );
    } finally {
      setTogglingId(null);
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
          <div className="flex items-center justify-between gap-3">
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
                  Manage accounts, assigned roles &amp; access status
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleOpenCreate}
              className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-cream transition-colors hover:bg-tan lg:hidden"
            >
              <UserPlus className="h-3.5 w-3.5" strokeWidth={2} />
              Add User
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Search */}
            <div className="relative min-w-[200px] flex-1 sm:w-56 sm:flex-none">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
                strokeWidth={1.9}
              />
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search name, email, phone…"
                aria-label="Search users by name, email, or phone"
                className="w-full rounded-xl border border-black/10 bg-cream py-2.5 pl-10 pr-4 text-sm text-ink placeholder:text-ink-muted/70 outline-none transition-all focus:border-tan focus:bg-white focus:ring-4 focus:ring-tan/15"
              />
            </div>

            {/* Role Filter */}
            <div className="relative">
              <Shield
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted"
                strokeWidth={2}
              />
              <select
                value={roleFilter}
                onChange={(e) => {
                  setRoleFilter(
                    e.target.value as NonNullable<AdminUsersQuery['role']>
                  );
                  setPage(1);
                }}
                aria-label="Filter users by role"
                className="appearance-none rounded-xl border border-black/10 bg-cream py-2.5 pl-8 pr-7 text-xs font-semibold text-ink outline-none transition-all focus:border-tan focus:bg-white"
              >
                <option value="all">All Roles</option>
                <option value="admin">Admin</option>
                <option value="customer">Customer</option>
              </select>
            </div>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(
                  e.target.value as NonNullable<AdminUsersQuery['status']>
                );
                setPage(1);
              }}
              aria-label="Filter users by account status"
              className="rounded-xl border border-black/10 bg-cream px-3 py-2.5 text-xs font-semibold text-ink outline-none transition-all focus:border-tan focus:bg-white"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>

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
                className="appearance-none rounded-xl border border-black/10 bg-cream py-2.5 pl-9 pr-7 text-xs font-semibold text-ink outline-none transition-all focus:border-tan focus:bg-white"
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
              {sort === 'newest' ? 'Newest' : 'Oldest'}
            </button>

            {/* Add User CTA (Desktop) */}
            <button
              type="button"
              onClick={handleOpenCreate}
              className="hidden items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-cream transition-colors hover:bg-tan lg:inline-flex"
            >
              <UserPlus className="h-3.5 w-3.5" strokeWidth={2} />
              Add User
            </button>
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="overflow-hidden rounded-2xl border border-black/5 bg-white shadow-[0_1px_3px_rgba(23,23,23,0.04)]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] text-left">
            <thead>
              <tr className="border-b border-black/5 bg-cream/70 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
                <th className="px-5 py-3.5">User</th>
                <th className="px-5 py-3.5">Email</th>
                <th className="px-5 py-3.5">Phone</th>
                <th className="px-5 py-3.5">Role</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Registered</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5 text-sm">
              {loading ? (
                Array.from({ length: 5 }).map((_, idx) => (
                  <tr key={idx}>
                    <td colSpan={7} className="px-5 py-4">
                      <div className="h-6 animate-pulse rounded-lg bg-cream-deep/70" />
                    </td>
                  </tr>
                ))
              ) : users.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-14 text-center text-sm text-ink-muted"
                  >
                    No users matched your search or filter criteria.
                  </td>
                </tr>
              ) : (
                users.map((u) => {
                  const isSelf = currentAdmin?.id === u.id;
                  const isToggling = togglingId === u.id;
                  return (
                    <tr
                      key={u.id}
                      className={`transition-colors duration-150 hover:bg-cream/60 ${
                        !u.is_active ? 'bg-cream/30 opacity-80' : ''
                      }`}
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2.5">
                          <span className="font-mono text-xs font-semibold text-ink-muted">
                            #{u.id}
                          </span>
                          <span className="font-semibold text-ink">
                            {u.full_name}
                          </span>
                          {isSelf && (
                            <span className="rounded-full bg-tan/15 px-2 py-0.5 text-[10px] font-semibold text-tan-dark">
                              You
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-4 text-ink-soft">{u.email}</td>
                      <td className="px-5 py-4 text-ink-soft">{u.phone}</td>
                      <td className="px-5 py-4">
                        <UserRoleBadge role={u.role} />
                      </td>
                      <td className="px-5 py-4">
                        <UserStatusBadge isActive={u.is_active} />
                      </td>
                      <td className="px-5 py-4 text-ink-muted">
                        {formatAdminDate(u.created_at)}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => void handleOpenDetails(u)}
                            title="View details"
                            aria-label={`View details for ${u.full_name}`}
                            className="inline-flex items-center gap-1 rounded-full border border-black/10 bg-cream px-2.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-tan hover:bg-tan hover:text-white"
                          >
                            <Eye className="h-3.5 w-3.5" strokeWidth={2} />
                            <span className="hidden xl:inline">View</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleOpenEdit(u)}
                            title="Edit user"
                            aria-label={`Edit ${u.full_name}`}
                            className="inline-flex items-center gap-1 rounded-full border border-black/10 bg-cream px-2.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-tan hover:bg-white"
                          >
                            <Pencil className="h-3.5 w-3.5" strokeWidth={2} />
                            <span className="hidden xl:inline">Edit</span>
                          </button>

                          <button
                            type="button"
                            disabled={isSelf || isToggling}
                            onClick={() => void handleToggleStatus(u)}
                            title={
                              isSelf
                                ? 'Cannot deactivate your own account'
                                : u.is_active
                                  ? 'Deactivate account'
                                  : 'Activate account'
                            }
                            aria-label={
                              u.is_active
                                ? `Deactivate ${u.full_name}`
                                : `Activate ${u.full_name}`
                            }
                            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1.5 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${
                              u.is_active
                                ? 'border-red-200 bg-red-50 text-red-700 hover:bg-red-100'
                                : 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                            }`}
                          >
                            <Power className="h-3.5 w-3.5" strokeWidth={2} />
                            <span className="hidden xl:inline">
                              {u.is_active ? 'Deactivate' : 'Activate'}
                            </span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <AdminPagination pagination={pagination} onPageChange={setPage} />
      </div>

      <UserDetailDrawer
        user={selectedUser}
        loading={drawerLoading}
        currentAdminId={currentAdmin?.id}
        onClose={() => setSelectedUser(null)}
        onEdit={handleOpenEdit}
        onToggleStatus={(u) => void handleToggleStatus(u)}
      />

      <UserFormModal
        open={formOpen}
        editingUser={editingUser}
        currentAdminId={currentAdmin?.id}
        onClose={() => {
          setFormOpen(false);
          setEditingUser(null);
        }}
        onSaved={handleUserSaved}
      />
    </motion.div>
  );
}
