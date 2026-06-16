// Auth
export interface LoginRequest { email: string; password: string }
export interface RegisterRequest { email: string; password: string; fullName: string }
export interface AuthResponse {
  token: string; email: string; fullName: string; expiresIn: number
}

// Product
export type ProductStatus = 'ACTIVE' | 'DRAFT' | 'ARCHIVED'
export interface Product {
  id: number
  title: string
  description?: string
  price: number
  compareAtPrice?: number
  vendor?: string
  productType?: string
  shopifyProductId?: string
  shopifyHandle?: string
  seoTitle?: string
  seoDescription?: string
  metaKeywords?: string
  status: ProductStatus
  stockQuantity: number
  imageUrl?: string
  hasSeoTitle: boolean
  hasSeoDescription: boolean
  seoScore: number
  createdAt: string
  updatedAt: string
}

export interface ProductRequest {
  title: string
  description?: string
  price: number
  compareAtPrice?: number
  vendor?: string
  productType?: string
  seoTitle?: string
  seoDescription?: string
  metaKeywords?: string
  stockQuantity?: number
  imageUrl?: string
  status?: ProductStatus
}

// Order
export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED' | 'REFUNDED'
export type FulfillmentStatus = 'UNFULFILLED' | 'PARTIAL' | 'FULFILLED' | 'RESTOCKED'
export interface Order {
  id: number
  shopifyOrderId?: string
  orderNumber: string
  customerName: string
  customerEmail: string
  customerPhone?: string
  totalPrice: number
  subtotalPrice?: number
  totalTax?: number
  currencyCode: string
  status: OrderStatus
  fulfillmentStatus: FulfillmentStatus
  shippingAddress?: string
  notes?: string
  items?: OrderItem[]
  createdAt: string
  updatedAt: string
}

export interface OrderItem {
  id: number
  productTitle: string
  variantTitle?: string
  quantity: number
  price: number
  totalPrice: number
}

// SEO
export interface SeoReport {
  id: number
  reportDate: string
  lcpScore: number
  clsScore: number
  inpScore: number
  performanceScore: number
  seoScore: number
  accessibilityScore: number
  bestPracticesScore: number
  indexedPages: number
  crawlErrors: number
  missingMetaDescriptions: number
  missingAltTexts: number
  brokenLinks: number
  organicTraffic: number
  keywordRankings?: string
  recommendations?: string
  status: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED'
  createdAt: string
}

// Dashboard
export interface DashboardStats {
  totalRevenue: number
  revenueChangePercent: number
  totalOrders: number
  orderChangePercent: number
  seoScore: number
  seoScoreChange: number
  organicTraffic: number
  trafficChangePercent: number
  activeProducts: number
  lowStockProducts: number
  crawlErrors: number
  revenueChart: RevenuePoint[]
  recentOrders: RecentOrder[]
}

export interface RevenuePoint { month: string; revenue: number; orders: number }
export interface RecentOrder {
  orderNumber: string; customerName: string; totalPrice: number; status: string; createdAt: string
}

// Pagination
export interface Page<T> {
  content: T[]
  totalElements: number
  totalPages: number
  size: number
  number: number
}
