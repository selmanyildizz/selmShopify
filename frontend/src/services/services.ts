import api from './api'
import type {
  AuthResponse, LoginRequest, RegisterRequest,
  Product, ProductRequest, Page,
  Order, DashboardStats, SeoReport
} from '@/types'

// ===== AUTH =====
export const authService = {
  login: (data: LoginRequest) =>
    api.post<AuthResponse>('/auth/login', data).then(r => r.data),
  register: (data: RegisterRequest) =>
    api.post<AuthResponse>('/auth/register', data).then(r => r.data),
}

// ===== PRODUCTS =====
export const productService = {
  getAll: (page = 0, size = 20, status?: string) =>
    api.get<Page<Product>>('/products', { params: { page, size, status } }).then(r => r.data),
  getById: (id: number) =>
    api.get<Product>(`/products/${id}`).then(r => r.data),
  search: (q: string, page = 0) =>
    api.get<Page<Product>>('/products/search', { params: { q, page } }).then(r => r.data),
  create: (data: ProductRequest) =>
    api.post<Product>('/products', data).then(r => r.data),
  update: (id: number, data: ProductRequest) =>
    api.put<Product>(`/products/${id}`, data).then(r => r.data),
  delete: (id: number) =>
    api.delete(`/products/${id}`),
  getLowStock: (threshold = 5) =>
    api.get<Product[]>('/products/low-stock', { params: { threshold } }).then(r => r.data),
  getSeoStats: () =>
    api.get<{ missingSeo: number }>('/products/seo-stats').then(r => r.data),
}

// ===== ORDERS =====
export const orderService = {
  getAll: (page = 0, size = 20, status?: string) =>
    api.get<Page<Order>>('/orders', { params: { page, size, status } }).then(r => r.data),
  getById: (id: number) =>
    api.get<Order>(`/orders/${id}`).then(r => r.data),
  getRecent: () =>
    api.get<Order[]>('/orders/recent').then(r => r.data),
  updateStatus: (id: number, status: string) =>
    api.patch<Order>(`/orders/${id}/status`, { status }).then(r => r.data),
}

// ===== DASHBOARD =====
export const dashboardService = {
  getStats: () =>
    api.get<DashboardStats>('/dashboard').then(r => r.data),
}

// ===== SEO =====
export const seoService = {
  getLatest: () =>
    api.get<SeoReport>('/seo/latest').then(r => r.data),
  getHistory: () =>
    api.get<SeoReport[]>('/seo/history').then(r => r.data),
  runAudit: () =>
    api.post<SeoReport>('/seo/run-audit').then(r => r.data),
}
