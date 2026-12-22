export interface User {
  id: number;
  full_name: string;
  email: string;
  phone: string;
  role: 'customer' | 'admin';
  created_at: string;
}

export type EnquiryStatus = 'New' | 'In Progress' | 'Resolved';

export interface AdminUser extends User {
  enquiry_count?: number;
}

export interface AdminEnquiry {
  id: number;
  user_id: number | null;
  full_name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: EnquiryStatus;
  created_at: string;
}

export interface TrendPoint {
  date: string;
  count: number;
}

export interface DashboardStats {
  kpis: {
    totalUsers: number;
    totalEnquiries: number;
    newEnquiries: number;
    enquiriesThisMonth: number;
  };
  statusCounts: Record<EnquiryStatus, number>;
  trends: {
    users: TrendPoint[];
    enquiries: TrendPoint[];
  };
  recentUsers: AdminUser[];
  recentEnquiries: Omit<AdminEnquiry, 'message'>[];
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface EnquiryPayload {
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}

export class ApiError extends Error {
  status: number;
  errors?: Record<string, string>;

  constructor(
    message: string,
    status: number,
    errors?: Record<string, string>
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });

  let data: Record<string, unknown> = {};
  let isJson = false;
  try {
    const text = await response.text();
    if (text) {
      data = JSON.parse(text) as Record<string, unknown>;
      isJson = true;
    }
  } catch {
    data = {};
  }

  if (!response.ok) {
    const message =
      typeof data.message === 'string'
        ? data.message
        : !isJson && response.status >= 500
          ? 'Unable to connect to the backend server. Please ensure the Express server is running.'
          : 'Something went wrong. Please try again.';
    const errors =
      data.errors && typeof data.errors === 'object'
        ? (data.errors as Record<string, string>)
        : undefined;
    throw new ApiError(message, response.status, errors);
  }

  return data as T;
}

export function registerUser(payload: RegisterPayload) {
  return request<{ success: boolean; message: string; user: User }>(
    '/api/auth/register',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    }
  );
}

export function loginUser(payload: LoginPayload) {
  return request<{ success: boolean; message: string; user: User }>(
    '/api/auth/login',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    }
  );
}

export function logoutUser() {
  return request<{ success: boolean; message: string }>('/api/auth/logout', {
    method: 'POST',
  });
}

export function fetchCurrentUser() {
  return request<{ success: boolean; user: User }>('/api/auth/me', {
    method: 'GET',
  });
}

export function submitEnquiry(payload: EnquiryPayload) {
  return request<{
    success: boolean;
    message: string;
    enquiry: {
      id: number;
      user_id: number | null;
      full_name: string;
      email: string;
      phone: string;
      subject: string;
      message: string;
      created_at: string;
    };
  }>('/api/enquiries', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

function buildQuery(params: Record<string, string | number | undefined>) {
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== '') {
      qs.set(key, String(value));
    }
  }
  const str = qs.toString();
  return str ? `?${str}` : '';
}

export function fetchAdminDashboardStats() {
  return request<{ success: boolean; data: DashboardStats }>(
    '/api/admin/dashboard/stats',
    { method: 'GET' }
  );
}

export interface AdminUsersQuery {
  search?: string;
  dateFilter?: 'all' | 'today' | '7d' | '30d' | 'this_month';
  sort?: 'newest' | 'oldest';
  page?: number;
  limit?: number;
}

export function fetchAdminUsers(params: AdminUsersQuery = {}) {
  return request<{
    success: boolean;
    users: AdminUser[];
    pagination: PaginationMeta;
  }>(
    `/api/admin/users${buildQuery({
      search: params.search,
      dateFilter: params.dateFilter,
      sort: params.sort,
      page: params.page,
      limit: params.limit,
    })}`,
    { method: 'GET' }
  );
}

export function fetchAdminUserById(id: number) {
  return request<{ success: boolean; user: AdminUser }>(
    `/api/admin/users/${id}`,
    { method: 'GET' }
  );
}

export interface AdminEnquiriesQuery {
  search?: string;
  status?: 'All' | EnquiryStatus;
  sort?: 'newest' | 'oldest';
  page?: number;
  limit?: number;
}

export function fetchAdminEnquiries(params: AdminEnquiriesQuery = {}) {
  return request<{
    success: boolean;
    enquiries: AdminEnquiry[];
    statusCounts: Record<'All' | EnquiryStatus, number>;
    pagination: PaginationMeta;
  }>(
    `/api/admin/enquiries${buildQuery({
      search: params.search,
      status: params.status,
      sort: params.sort,
      page: params.page,
      limit: params.limit,
    })}`,
    { method: 'GET' }
  );
}

export function fetchAdminEnquiryById(id: number) {
  return request<{ success: boolean; enquiry: AdminEnquiry }>(
    `/api/admin/enquiries/${id}`,
    { method: 'GET' }
  );
}

export function updateAdminEnquiryStatus(id: number, status: EnquiryStatus) {
  return request<{
    success: boolean;
    message: string;
    enquiry: AdminEnquiry;
  }>(`/api/admin/enquiries/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

export type ProductCategory =
  | 'Sneakers'
  | 'Heels'
  | 'Flats'
  | 'Sandals'
  | 'Formal Shoes'
  | 'Sports Shoes';

export type ProductSortOption = 'newest' | 'price_asc' | 'price_desc';

export interface Product {
  id: number;
  name: string;
  description: string;
  category: ProductCategory;
  price: number;
  original_price: number | null;
  image: string;
  sizes: string[];
  stock_quantity: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CartItem {
  id: number;
  cart_id: number;
  product_id: number;
  selected_size: string;
  quantity: number;
  name: string;
  description: string;
  category: ProductCategory;
  price: number;
  original_price: number | null;
  line_total: number;
  image: string;
  sizes: string[];
  stock_quantity: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CartSummary {
  itemCount: number;
  subtotal: number;
  discount: number;
  shippingCharge: number;
  freeShippingThreshold: number;
  estimatedTotal: number;
  shippingPolicy: string;
}

export interface CartResponse {
  success: boolean;
  message?: string;
  cartId: number;
  items: CartItem[];
  summary: CartSummary;
}

export interface ProductsQuery {
  category?: 'All' | ProductCategory;
  search?: string;
  sort?: ProductSortOption;
}

export function fetchProducts(params: ProductsQuery = {}) {
  return request<{ success: boolean; products: Product[] }>(
    `/api/products${buildQuery({
      category: params.category,
      search: params.search,
      sort: params.sort,
    })}`,
    { method: 'GET' }
  );
}

export function fetchProductById(id: number) {
  return request<{ success: boolean; product: Product }>(
    `/api/products/${id}`,
    { method: 'GET' }
  );
}

export function fetchCart() {
  return request<CartResponse>('/api/cart', { method: 'GET' });
}

export function addToCartItem(payload: {
  productId: number;
  quantity?: number;
  selectedSize?: string;
}) {
  return request<CartResponse>('/api/cart/items', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateCartItemQuantity(itemId: number, quantity: number) {
  return request<CartResponse>(`/api/cart/items/${itemId}`, {
    method: 'PATCH',
    body: JSON.stringify({ quantity }),
  });
}

export function removeCartItem(itemId: number) {
  return request<CartResponse>(`/api/cart/items/${itemId}`, {
    method: 'DELETE',
  });
}

export function clearCartItems() {
  return request<CartResponse>('/api/cart', {
    method: 'DELETE',
  });
}
