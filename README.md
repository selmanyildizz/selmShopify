# Shopify Full Stack — React + Spring Boot

Shopify tabanlı e-ticaret yönetim paneli.
**Frontend:** React 18 + TypeScript + Vite + Tailwind + TanStack Query + Zustand
**Backend:** Spring Boot 3 + PostgreSQL + Redis + JWT + Shopify API

---

## Proje Yapısı

```
shopify-fullstack/
├── backend/                   # Spring Boot 3 (Java 21)
│   └── src/main/java/com/shopifyapp/
│       ├── model/             # Product, Order, OrderItem, User, SeoReport
│       ├── repository/        # JPA repositories
│       ├── service/           # AuthService, ProductService, OrderService,
│       │                        SeoService (aylık scheduler), ShopifyApiService
│       ├── controller/        # REST controllers + WebhookController
│       ├── config/            # SecurityConfig, JwtUtil, JwtAuthFilter
│       └── dto/               # Request/Response DTOs
│
└── frontend/                  # React 18 + TypeScript
    └── src/
        ├── pages/             # LoginPage, DashboardPage, ProductsPage,
        │                        OrdersPage, SeoPage
        ├── components/layout/ # Sidebar + Layout
        ├── services/          # axios client + service functions
        ├── store/             # Zustand auth store
        └── types/             # TypeScript types
```

---

## Hızlı Başlangıç

### 1. Docker ile (Önerilen)

```bash
cp .env.example .env
# .env dosyasına Shopify API bilgilerini girin
docker-compose up --build
```

Uygulama: http://localhost:3000
API Docs: http://localhost:8080/swagger-ui.html

---

### 2. Manuel

**Backend:**
```bash
cd backend
./mvnw spring-boot:run
# H2 konsol: http://localhost:8080/h2-console
# API: http://localhost:8080
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
# http://localhost:5173
```

---

## Shopify Kurulumu

1. Shopify Partners hesabı oluşturun: https://partners.shopify.com
2. Yeni uygulama oluşturun → API anahtarlarını alın
3. `.env` veya `application.yml`'e ekleyin:

```yaml
app:
  shopify:
    api-key: your-shopify-api-key
    api-secret: your-shopify-api-secret
    store-domain: your-store.myshopify.com
    webhook-secret: your-webhook-secret
```

4. Shopify Admin → Ayarlar → Bildirimler → Webhook ekleyin:
   - `orders/created`  → `https://yourapi.com/api/webhooks/orders/created`
   - `orders/updated`  → `https://yourapi.com/api/webhooks/orders/updated`
   - `products/updated` → `https://yourapi.com/api/webhooks/products/updated`

---

## API Endpoint'leri

| Metod | URL | Açıklama |
|-------|-----|----------|
| POST | `/api/auth/login` | JWT ile giriş |
| POST | `/api/auth/register` | Kayıt |
| GET  | `/api/dashboard` | Dashboard istatistikleri |
| GET  | `/api/products` | Ürün listesi (sayfalı) |
| POST | `/api/products` | Ürün oluştur |
| PUT  | `/api/products/{id}` | Ürün güncelle |
| DELETE | `/api/products/{id}` | Ürün sil |
| GET  | `/api/products/search?q=` | Ürün ara |
| GET  | `/api/products/low-stock` | Az stoklu ürünler |
| GET  | `/api/orders` | Sipariş listesi |
| PATCH | `/api/orders/{id}/status` | Sipariş durumu güncelle |
| GET  | `/api/seo/latest` | Son SEO raporu |
| POST | `/api/seo/run-audit` | Manuel SEO denetimi (ADMIN) |
| POST | `/api/webhooks/orders/created` | Shopify webhook |

---

## SEO Otomasyonu

`SeoService` ayın 1'inde saat 03:00'te otomatik çalışır:
- Core Web Vitals kontrolü (PageSpeed Insights API entegrasyonu)
- Eksik meta description / alt text tespiti
- Crawl hatalarını raporlama
- Aylık SEO skoru geçmişi

Manuel tetiklemek için: `POST /api/seo/run-audit` (ADMIN rolü gerekir)

---

## Demo Giriş

```
E-posta: admin@shopify.com
Şifre:   password
```

---

## Deployment

```bash
# Production build
cd frontend && npm run build

# Backend JAR
cd backend && ./mvnw package -DskipTests
java -jar target/shopify-backend-1.0.0.jar --spring.profiles.active=prod
```
