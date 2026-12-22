import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  CalendarClock,
  MessageSquareText,
  Package,
  RefreshCw,
  Sparkles,
  Users,
} from 'lucide-react';
import {
  fetchAdminDashboardStats,
  type DashboardStats,
} from '@/lib/api';
import { EASE } from '@/utils/motion';
import TrendChart from '@/components/admin/TrendChart';
import {
  EnquiryStatusBadge,
  formatAdminDate,
  UserRoleBadge,
} from '@/components/admin/AdminStatusBadge';

interface AdminDashboardPageProps {
  onNavigate: (path: string) => void;
  onStatsLoaded?: (stats: DashboardStats) => void;
}

export default function AdminDashboardPage({
  onNavigate,
  onStatsLoaded,
}: AdminDashboardPageProps) {
  const reduce = useReducedMotion();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadStats = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchAdminDashboardStats();
      setStats(res.data);
      onStatsLoaded?.(res.data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to load dashboard statistics.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadStats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-36 animate-pulse rounded-2xl border border-black/5 bg-white"
            />
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="h-72 animate-pulse rounded-2xl border border-black/5 bg-white" />
          <div className="h-72 animate-pulse rounded-2xl border border-black/5 bg-white" />
        </div>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="rounded-2xl border border-red-200 bg-white p-8 text-center">
        <AlertCircle
          className="mx-auto h-10 w-10 text-red-500"
          strokeWidth={1.8}
        />
        <h2 className="mt-3 font-display text-lg font-bold text-ink">
          Unable to Load Dashboard
        </h2>
        <p className="mt-1 text-sm text-ink-muted">
          {error || 'An unexpected error occurred.'}
        </p>
        <button
          type="button"
          onClick={() => void loadStats()}
          className="mt-5 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-cream transition-colors hover:bg-tan"
        >
          <RefreshCw className="h-3.5 w-3.5" strokeWidth={2} />
          Try Again
        </button>
      </div>
    );
  }

  const kpiCards = [
    {
      label: 'Total Registered Users',
      value: stats.kpis.totalUsers,
      description: 'Accounts in MySQL database',
      icon: Users,
      accent: 'bg-ink text-tan-light',
      onClick: () => onNavigate('/admin/users'),
    },
    {
      label: 'Total Contact Enquiries',
      value: stats.kpis.totalEnquiries,
      description: 'All-time customer submissions',
      icon: MessageSquareText,
      accent: 'bg-tan/15 text-tan-dark',
      onClick: () => onNavigate('/admin/enquiries'),
    },
    {
      label: 'New Enquiries',
      value: stats.kpis.newEnquiries,
      description: 'Awaiting initial response',
      icon: Sparkles,
      accent: 'bg-amber-50 text-amber-700',
      onClick: () => onNavigate('/admin/enquiries'),
    },
    {
      label: 'Enquiries This Month',
      value: stats.kpis.enquiriesThisMonth,
      description: 'Submitted in current month',
      icon: CalendarClock,
      accent: 'bg-emerald-50 text-emerald-700',
      onClick: () => onNavigate('/admin/enquiries'),
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: reduce ? 0 : 0.35, ease: EASE }}
      className="space-y-6"
    >
      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpiCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <motion.button
              key={card.label}
              type="button"
              onClick={card.onClick}
              initial={{ opacity: 0, y: reduce ? 0 : 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: reduce ? 0 : 0.45,
                delay: reduce ? 0 : index * 0.06,
                ease: EASE,
              }}
              whileHover={reduce ? undefined : { y: -3 }}
              className="group rounded-2xl border border-black/5 bg-white p-5 text-left shadow-[0_1px_3px_rgba(23,23,23,0.04)] transition-shadow duration-300 hover:border-tan/35 hover:shadow-[0_12px_30px_rgba(23,23,23,0.08)] sm:p-6"
            >
              <div className="flex items-start justify-between gap-3">
                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-105 ${card.accent}`}
                >
                  <Icon className="h-5 w-5" strokeWidth={1.9} />
                </span>
                <ArrowRight
                  className="h-4 w-4 text-ink-muted/40 transition-all duration-300 group-hover:translate-x-0.5 group-hover:text-tan"
                  strokeWidth={2}
                />
              </div>
              <p className="mt-4 font-display text-3xl font-bold tracking-tight text-ink">
                {card.value.toLocaleString()}
              </p>
              <p className="mt-1 text-sm font-semibold text-ink">
                {card.label}
              </p>
              <p className="mt-0.5 text-xs text-ink-muted">
                {card.description}
              </p>
            </motion.button>
          );
        })}
      </div>

      {/* Order Management Quick Overview */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-tan/25 bg-white p-5 shadow-[0_1px_3px_rgba(23,23,23,0.04)] sm:flex-row sm:items-center sm:p-6">
        <div className="flex items-center gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-ink text-tan-light">
            <Package className="h-5 w-5" strokeWidth={1.9} />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-tan-dark">
              Order Management
            </p>
            <p className="mt-0.5 font-display text-lg font-bold text-ink">
              {(stats.kpis.totalOrders ?? 0).toLocaleString()} Total Orders ·{' '}
              {(stats.kpis.pendingOrders ?? 0).toLocaleString()} Active /
              Pending
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('/admin/orders')}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-ink px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-cream transition-colors hover:bg-tan"
        >
          <span>Manage Orders</span>
          <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
        </button>
      </div>

      {/* Trend Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <TrendChart
          title="User Registrations"
          subtitle="Daily new accounts over the last 30 days"
          data={stats.trends.users}
          accentColor="#171717"
          valueLabel="users"
        />
        <TrendChart
          title="Contact Enquiries"
          subtitle="Daily incoming enquiries over the last 30 days"
          data={stats.trends.enquiries}
          accentColor="#B58B62"
          valueLabel="enquiries"
        />
      </div>

      {/* Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Registered Users */}
        <section className="rounded-2xl border border-black/5 bg-white p-5 shadow-[0_1px_3px_rgba(23,23,23,0.04)] sm:p-6">
          <div className="flex items-center justify-between gap-3 border-b border-black/5 pb-4">
            <div>
              <h2 className="font-display text-base font-bold text-ink">
                Recent Registered Users
              </h2>
              <p className="mt-0.5 text-xs text-ink-muted">
                Latest members from MySQL
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/admin/users')}
              className="inline-flex items-center gap-1.5 rounded-full border border-black/10 px-3.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-tan hover:text-tan"
            >
              View All
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
            </button>
          </div>

          {stats.recentUsers.length === 0 ? (
            <p className="py-10 text-center text-sm text-ink-muted">
              No registered users found yet.
            </p>
          ) : (
            <div className="mt-3 divide-y divide-black/5">
              {stats.recentUsers.map((u) => (
                <div
                  key={u.id}
                  className="flex items-center justify-between gap-3 py-3 transition-colors"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cream-deep font-display text-xs font-bold text-ink">
                      {u.full_name.charAt(0).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ink">
                        {u.full_name}
                      </p>
                      <p className="truncate text-xs text-ink-muted">
                        {u.email}
                      </p>
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <UserRoleBadge role={u.role} />
                    <p className="mt-1 text-[11px] text-ink-muted">
                      {formatAdminDate(u.created_at)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Recent Enquiries */}
        <section className="rounded-2xl border border-black/5 bg-white p-5 shadow-[0_1px_3px_rgba(23,23,23,0.04)] sm:p-6">
          <div className="flex items-center justify-between gap-3 border-b border-black/5 pb-4">
            <div>
              <h2 className="font-display text-base font-bold text-ink">
                Recent Enquiries
              </h2>
              <p className="mt-0.5 text-xs text-ink-muted">
                Latest contact submissions
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/admin/enquiries')}
              className="inline-flex items-center gap-1.5 rounded-full border border-black/10 px-3.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-tan hover:text-tan"
            >
              Manage
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
            </button>
          </div>

          {stats.recentEnquiries.length === 0 ? (
            <p className="py-10 text-center text-sm text-ink-muted">
              No contact enquiries found yet.
            </p>
          ) : (
            <div className="mt-3 divide-y divide-black/5">
              {stats.recentEnquiries.map((enq) => (
                <div
                  key={enq.id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">
                      {enq.subject}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-ink-muted">
                      {enq.full_name} · {enq.email}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <EnquiryStatusBadge status={enq.status} />
                    <p className="mt-1 text-[11px] text-ink-muted">
                      {formatAdminDate(enq.created_at)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </motion.div>
  );
}
