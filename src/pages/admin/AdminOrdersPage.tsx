import { useCallback, useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  ArrowUpDown,
  Calendar,
  Eye,
  Package,
  RefreshCw,
  Search,
} from 'lucide-react';
import {
  fetchAdminOrderById,
  fetchAdminOrders,
  updateAdminOrderStatus,
  type AdminOrdersQuery,
  type Order,
  type OrderStatus,
  type PaginationMeta,
  type PaymentStatus,
} from '@/lib/api';
import { formatINR, resolveProductImage } from '@/lib/productImages';
import { EASE } from '@/utils/motion';
import AdminPagination from '@/components/admin/AdminPagination';
import {
  formatAdminDate,
  OrderStatusBadge,
  PaymentStatusBadge,
} from '@/components/admin/AdminStatusBadge';
import { useAdminToast } from '@/components/admin/AdminToast';
import OrderDetailDrawer from '@/components/admin/OrderDetailDrawer';

const ORDER_STATUS_TABS: ('all' | OrderStatus)[] = [
  'all',
  'Pending',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
];

const PAYMENT_STATUS_OPTIONS: ('all' | PaymentStatus)[] = [
  'all',
  'Pending',
  'Paid',
  'Failed',
  'Refunded',
];

const DATE_FILTER_OPTIONS: {
  value: NonNullable<AdminOrdersQuery['dateFilter']>;
  label: string;
}[] = [
  { value: 'all', label: 'All Time' },
  { value: 'today', label: 'Today' },
  { value: '7d', label: 'Last 7 Days' },
  { value: '30d', label: 'Last 30 Days' },
  { value: 'this_month', label: 'This Month' },
];

export default function AdminOrdersPage() {
  const reduce = useReducedMotion();
  const { showToast } = useAdminToast();

  const [orders, setOrders] = useState<Order[]>([]);
  const [statusCounts, setStatusCounts] = useState<
    Record<'all' | OrderStatus, number>
  >({
    all: 0,
    Pending: 0,
    Processing: 0,
    Shipped: 0,
    Delivered: 0,
    Cancelled: 0,
  });
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<
    'all' | OrderStatus
  >('all');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState<
    'all' | PaymentStatus
  >('all');
  const [dateFilter, setDateFilter] =
    useState<NonNullable<AdminOrdersQuery['dateFilter']>>('all');
  const [sort, setSort] = useState<'newest' | 'oldest'>('newest');
  const [page, setPage] = useState(1);

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [drawerLoading, setDrawerLoading] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchAdminOrders({
        search: debouncedSearch,
        orderStatus: orderStatusFilter,
        paymentStatus: paymentStatusFilter,
        dateFilter,
        sort,
        page,
        limit: 10,
      });
      setOrders(res.orders);
      setStatusCounts(res.statusCounts);
      setPagination(res.pagination);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to load orders.';
      setError(message);
      showToast(message, 'error');
    } finally {
      setLoading(false);
    }
  }, [
    debouncedSearch,
    orderStatusFilter,
    paymentStatusFilter,
    dateFilter,
    sort,
    page,
    showToast,
  ]);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  const handleOpenDetails = async (order: Order) => {
    setSelectedOrder(order);
    setDrawerLoading(true);
    try {
      const res = await fetchAdminOrderById(order.id);
      setSelectedOrder(res.order);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Failed to load order details.',
        'error'
      );
    } finally {
      setDrawerLoading(false);
    }
  };

  const handleStatusChange = async (id: number, orderStatus: OrderStatus) => {
    try {
      const res = await updateAdminOrderStatus(id, orderStatus);
      setSelectedOrder(res.order);
      showToast(res.message, 'success');
      void loadOrders();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Failed to update order status.',
        'error'
      );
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
              <Package className="h-5 w-5" strokeWidth={1.9} />
            </span>
            <div>
              <p className="text-sm font-bold text-ink">
                {pagination.total.toLocaleString()} Customer{' '}
                {pagination.total === 1 ? 'Order' : 'Orders'}
              </p>
              <p className="text-xs text-ink-muted">
                Live order records from MySQL
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            {/* Search */}
            <div className="relative flex-1 sm:w-64 sm:flex-initial">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
                strokeWidth={1.9}
              />
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search order ID, name, email…"
                className="w-full rounded-xl border border-black/10 bg-cream/60 py-2.5 pl-10 pr-4 text-sm text-ink outline-none transition-colors focus:border-tan focus:bg-white"
              />
            </div>

            {/* Payment Status Filter */}
            <select
              value={paymentStatusFilter}
              onChange={(e) => {
                setPaymentStatusFilter(
                  e.target.value as 'all' | PaymentStatus
                );
                setPage(1);
              }}
              aria-label="Filter by payment status"
              className="rounded-xl border border-black/10 bg-cream/60 px-3.5 py-2.5 text-xs font-semibold text-ink outline-none transition-colors focus:border-tan focus:bg-white"
            >
              {PAYMENT_STATUS_OPTIONS.map((ps) => (
                <option key={ps} value={ps}>
                  {ps === 'all' ? 'All Payments' : `Payment: ${ps}`}
                </option>
              ))}
            </select>

            {/* Date Filter */}
            <div className="relative">
              <Calendar
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted"
                strokeWidth={1.9}
              />
              <select
                value={dateFilter}
                onChange={(e) => {
                  setDateFilter(
                    e.target.value as NonNullable<
                      AdminOrdersQuery['dateFilter']
                    >
                  );
                  setPage(1);
                }}
                aria-label="Filter by order date"
                className="rounded-xl border border-black/10 bg-cream/60 py-2.5 pl-9 pr-4 text-xs font-semibold text-ink outline-none transition-colors focus:border-tan focus:bg-white"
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
                setSort((s) => (s === 'newest' ? 'oldest' : 'newest'));
                setPage(1);
              }}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-black/10 bg-cream/60 px-3.5 py-2.5 text-xs font-semibold text-ink transition-colors hover:border-tan hover:bg-white"
            >
              <ArrowUpDown className="h-3.5 w-3.5 text-tan-dark" strokeWidth={2} />
              {sort === 'newest' ? 'Newest First' : 'Oldest First'}
            </button>
          </div>
        </div>

        {/* Order Status Filter Pills */}
        <div className="mt-4 flex flex-wrap gap-2 border-t border-black/5 pt-4">
          {ORDER_STATUS_TABS.map((status) => {
            const active = orderStatusFilter === status;
            const count = statusCounts[status] ?? 0;
            return (
              <button
                key={status}
                type="button"
                onClick={() => {
                  setOrderStatusFilter(status);
                  setPage(1);
                }}
                className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 ${
                  active
                    ? 'border-ink bg-ink text-cream shadow-xs'
                    : 'border-black/10 bg-cream/50 text-ink-soft hover:border-tan hover:text-ink'
                }`}
              >
                <span>{status === 'all' ? 'All Orders' : status}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                    active
                      ? 'bg-white/15 text-cream'
                      : 'bg-black/5 text-ink-muted'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Orders Table */}
      <div className="overflow-hidden rounded-2xl border border-black/5 bg-white shadow-[0_1px_3px_rgba(23,23,23,0.04)]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] text-left text-sm">
            <thead>
              <tr className="border-b border-black/5 bg-cream/70 text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-muted">
                <th className="px-5 py-3.5">Order ID</th>
                <th className="px-5 py-3.5">Customer</th>
                <th className="px-5 py-3.5">Products Purchased</th>
                <th className="px-5 py-3.5">Total Amount</th>
                <th className="px-5 py-3.5">Payment</th>
                <th className="px-5 py-3.5">Order Status</th>
                <th className="px-5 py-3.5">Order Date</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5">
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    <td colSpan={8} className="px-5 py-4">
                      <div className="h-10 animate-pulse rounded-xl bg-cream-deep/60" />
                    </td>
                  </tr>
                ))
              ) : error ? (
                <tr>
                  <td colSpan={8} className="px-5 py-14 text-center">
                    <AlertCircle
                      className="mx-auto h-9 w-9 text-red-500"
                      strokeWidth={1.6}
                    />
                    <p className="mt-3 text-sm font-semibold text-ink">
                      Unable to load orders
                    </p>
                    <p className="mt-1 text-xs text-ink-muted">{error}</p>
                    <button
                      type="button"
                      onClick={() => void loadOrders()}
                      className="mt-4 inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-xs font-semibold text-cream transition-colors hover:bg-tan"
                    >
                      <RefreshCw className="h-3.5 w-3.5" strokeWidth={2} />
                      Retry
                    </button>
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-14 text-center">
                    <Package
                      className="mx-auto h-9 w-9 text-ink-muted/40"
                      strokeWidth={1.6}
                    />
                    <p className="mt-3 text-sm font-semibold text-ink">
                      No orders found
                    </p>
                    <p className="mt-1 text-xs text-ink-muted">
                      Try adjusting your search query or status filters.
                    </p>
                  </td>
                </tr>
              ) : (
                orders.map((order) => {
                  const firstItem = order.items[0];
                  const extraItems = Math.max(0, order.items.length - 1);
                  return (
                    <tr
                      key={order.id}
                      onClick={() => void handleOpenDetails(order)}
                      className="cursor-pointer transition-colors hover:bg-cream/40"
                    >
                      <td className="px-5 py-4">
                        <p className="font-semibold text-ink">
                          {order.order_number}
                        </p>
                        <p className="text-[11px] text-ink-muted">
                          ID #{order.id}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-medium text-ink">
                          {order.customer_name}
                        </p>
                        <p className="text-xs text-ink-muted">
                          {order.customer_email}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        {firstItem ? (
                          <div className="flex items-center gap-2.5">
                            <img
                              src={resolveProductImage(firstItem.product_image)}
                              alt={firstItem.product_name}
                              className="h-9 w-9 shrink-0 rounded-lg border border-black/5 object-cover"
                            />
                            <div className="min-w-0">
                              <p className="max-w-[200px] truncate text-xs font-semibold text-ink">
                                {firstItem.product_name}
                              </p>
                              <p className="text-[11px] text-ink-muted">
                                {order.item_count}{' '}
                                {order.item_count === 1 ? 'pair' : 'pairs'}
                                {extraItems > 0
                                  ? ` (+${extraItems} more)`
                                  : ''}
                              </p>
                            </div>
                          </div>
                        ) : (
                          <span className="text-xs text-ink-muted">
                            No items
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-4 font-display font-bold text-ink">
                        {formatINR(order.total_amount)}
                      </td>
                      <td className="px-5 py-4">
                        <PaymentStatusBadge status={order.payment_status} />
                      </td>
                      <td className="px-5 py-4">
                        <OrderStatusBadge status={order.order_status} />
                      </td>
                      <td className="px-5 py-4 text-xs text-ink-muted">
                        {formatAdminDate(order.created_at)}
                      </td>
                      <td
                        className="px-5 py-4 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => void handleOpenDetails(order)}
                          title="View details"
                          aria-label="View details"
                          className="inline-flex items-center gap-1.5 rounded-xl border border-black/10 px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-tan hover:bg-cream"
                        >
                          <Eye className="h-3.5 w-3.5 text-tan-dark" strokeWidth={2} />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <AdminPagination
          pagination={pagination}
          onPageChange={(nextPage) => setPage(nextPage)}
        />
      </div>

      {/* Order Details & Status Drawer */}
      <OrderDetailDrawer
        order={selectedOrder}
        loading={drawerLoading}
        onClose={() => {
          setSelectedOrder(null);
          setDrawerLoading(false);
        }}
        onStatusChange={handleStatusChange}
      />
    </motion.div>
  );
}
