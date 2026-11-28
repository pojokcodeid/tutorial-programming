# Roadmap Belajar Next.js dari 0 sampai Mahir

> Fokus Next.js, dengan asumsi sudah memahami dasar React.js (component, props, state, hooks, JSX, event handling).
>
> **Target:** mampu membangun, menguji, mengoptimasi, dan men-deploy aplikasi Next.js production-ready.
>
> **Estimasi:** 10–16 minggu, belajar 1–2 jam per hari. Sesuaikan kecepatan dengan waktu praktik.

---

## Target Akhir

- [ ] Memahami arsitektur Next.js dan App Router.
- [ ] Menguasai routing berbasis filesystem.
- [ ] Memahami Server Components dan Client Components.
- [ ] Menguasai SSR, SSG, ISR, CSR, dan streaming.
- [ ] Melakukan data fetching, mutation, caching, dan revalidation.
- [ ] Membuat backend dengan Route Handlers dan Server Actions.
- [ ] Mengintegrasikan database, authentication, dan authorization.
- [ ] Memahami security, SEO, dan performance optimization.
- [ ] Menguji dan men-deploy aplikasi ke production.

## Roadmap Overview

| Tahap | Materi | Estimasi |
|---|---|---:|
| 0 | Fundamental Next.js & Setup | 2–3 hari |
| 1 | Routing & Navigation | 1 minggu |
| 2 | Rendering Architecture | 1–2 minggu |
| 3 | Data Fetching & Mutation | 1–2 minggu |
| 4 | Backend Development | 1–2 minggu |
| 5 | Database, Authentication & Security | 2 minggu |
| 6 | Advanced Next.js | 1–2 minggu |
| 7 | Performance, Testing & Monitoring | 1 minggu |
| 8 | Deployment & Production | 1 minggu |
| 9 | Final Project | 2–4 minggu |

---

# Tahap 0 — Fundamental Next.js & Setup

**Estimasi: 2–3 hari**

## 0.1 Mengenal Next.js

- [ ] Apa itu Next.js?
- [ ] Perbedaan React.js dan Next.js
- [ ] Next.js sebagai React framework
- [ ] Framework vs library
- [ ] Kapan menggunakan Next.js?
- [ ] Kelebihan Next.js untuk frontend dan fullstack
- [ ] Ekosistem Next.js
- [ ] App Router vs Pages Router

### Perbandingan React.js dan Next.js

| React.js | Next.js |
|---|---|
| Library UI | Framework berbasis React |
| Routing perlu library tambahan | Routing bawaan |
| Umumnya CSR | CSR, SSR, SSG, ISR |
| SEO perlu konfigurasi tambahan | SEO terintegrasi |
| Backend biasanya terpisah | Bisa membuat backend di project |
| Konfigurasi bundling dapat ditentukan sendiri | Konfigurasi build terintegrasi |

## 0.2 Instalasi dan Setup Project

- [ ] Node.js dan npm
- [ ] Membuat project Next.js
- [ ] `create-next-app`
- [ ] Memahami pilihan instalasi
- [ ] TypeScript
- [ ] ESLint
- [ ] Struktur folder project
- [ ] Development server
- [ ] Production build
- [ ] Environment variables

### Praktik

```bash
npx create-next-app@latest belajar-nextjs
```

Pelajari perintah:

```bash
npm run dev
npm run build
npm run start
npm run lint
```

Kenali struktur awal project:

```text
belajar-nextjs/
├── app/
├── public/
├── node_modules/
├── package.json
├── next.config.ts
├── tsconfig.json
└── eslint.config.mjs
```

## 0.3 Konfigurasi Next.js

- [ ] `next.config.ts`
- [ ] `tsconfig.json`
- [ ] `package.json`
- [ ] Environment variables
- [ ] `.env.local`
- [ ] Variable `NEXT_PUBLIC_`
- [ ] Development vs production environment

### Mini Project: Personal Profile Website

Fitur:

- [ ] Homepage
- [ ] Profile
- [ ] Skills
- [ ] Projects
- [ ] Contact
- [ ] Responsive layout

**Target:** memahami struktur project dan workflow Next.js.

---

# Tahap 1 — Routing & Navigation

**Estimasi: 1 minggu**

Fokus menggunakan **App Router**.

## 1.1 File-Based Routing

- [ ] Filesystem routing
- [ ] Folder sebagai route
- [ ] `page.tsx`
- [ ] `layout.tsx`
- [ ] `template.tsx`
- [ ] `loading.tsx`
- [ ] `error.tsx`
- [ ] `not-found.tsx`
- [ ] `global-error.tsx`

Contoh:

```text
app/
├── page.tsx
├── about/
│   └── page.tsx
├── contact/
│   └── page.tsx
└── products/
    └── page.tsx
```

Routes:

```text
/          → Homepage
/about     → About
/contact   → Contact
/products  → Products
```

## 1.2 Nested Routes

- [ ] Nested routing
- [ ] Nested layouts
- [ ] Layout inheritance
- [ ] Shared layout
- [ ] Layout persistence
- [ ] Navigation antar halaman

Contoh:

```text
app/
├── dashboard/
│   ├── layout.tsx
│   ├── page.tsx
│   ├── profile/
│   │   └── page.tsx
│   └── settings/
│       └── page.tsx
```

## 1.3 Dynamic Routes

- [ ] Dynamic segment `[id]`
- [ ] Slug `[slug]`
- [ ] Catch-all `[...slug]`
- [ ] Optional catch-all `[[...slug]]`
- [ ] Membaca route params
- [ ] Query string
- [ ] Search params

Contoh:

```text
app/
└── products/
    └── [id]/
        └── page.tsx
```

URL:

```text
/products/1001
/products/1002
/products/1003
```

Contoh page (API `params` dapat berbeda sesuai versi Next.js):

```tsx
export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  return <h1>Product ID: {id}</h1>
}
```

## 1.4 Navigation

- [ ] `Link`
- [ ] `useRouter`
- [ ] `usePathname`
- [ ] `useSearchParams`
- [ ] `useParams`
- [ ] Programmatic navigation
- [ ] `router.push()`
- [ ] `router.replace()`
- [ ] `router.back()`
- [ ] Redirect
- [ ] Permanent redirect
- [ ] Navigation loading state

## 1.5 Route Groups

- [ ] Route Groups `(group)`
- [ ] Memisahkan layout
- [ ] Mengelompokkan fitur
- [ ] Struktur aplikasi skala besar

Contoh:

```text
app/
├── (public)/
│   ├── page.tsx
│   └── about/
│       └── page.tsx
├── (auth)/
│   ├── login/
│   │   └── page.tsx
│   └── register/
│       └── page.tsx
└── (dashboard)/
    └── dashboard/
        └── page.tsx
```

Route Group tidak menjadi bagian URL.

## 1.6 Parallel & Intercepting Routes

- [ ] Parallel Routes `@folder`
- [ ] Default slot `default.tsx`
- [ ] Intercepting Routes
- [ ] Modal navigation
- [ ] Contextual navigation
- [ ] Multi-view interface

### Mini Project: Admin Dashboard

- [ ] Dashboard
- [ ] User management
- [ ] User detail dynamic route
- [ ] Settings
- [ ] Profile
- [ ] Login page
- [ ] Nested layouts
- [ ] Sidebar navigation
- [ ] Loading state
- [ ] Not found page

---

# Tahap 2 — Rendering Architecture

**Estimasi: 1–2 minggu**

Ini adalah tahapan paling penting untuk memahami Next.js secara mendalam.

## 2.1 Client Components

- [ ] Apa itu Client Component?
- [ ] Directive `"use client"`
- [ ] Kapan menggunakan Client Component?
- [ ] State management
- [ ] Hooks
- [ ] Event handling
- [ ] Browser API
- [ ] Hydration
- [ ] Hydration mismatch

Contoh:

```tsx
"use client"

import { useState } from "react"

export default function Counter() {
  const [count, setCount] = useState(0)

  return (
    <button onClick={() => setCount(count + 1)}>
      Count: {count}
    </button>
  )
}
```

## 2.2 Server Components

- [ ] Apa itu React Server Components?
- [ ] Server Component default di App Router
- [ ] Perbedaan Server dan Client Components
- [ ] Component yang dieksekusi di server
- [ ] Mengakses database dari Server Component melalui server code
- [ ] Mengakses server-only resources
- [ ] Keuntungan Server Components
- [ ] Batasan Server Components

Contoh:

```tsx
export default async function UsersPage() {
  const users = await getUsers()

  return (
    <main>
      <h1>Users</h1>

      {users.map((user) => (
        <div key={user.id}>{user.name}</div>
      ))}
    </main>
  )
}
```

## 2.3 Server vs Client Components

| Aspek | Server Component | Client Component |
|---|---|---|
| Default | Ya | Tidak |
| Hooks | Tidak | Ya |
| Event handling | Tidak | Ya |
| Database access | Melalui server code | Tidak langsung |
| Browser API | Tidak | Bisa |
| JavaScript client | Tidak dikirim seperti Client Component | Dikirim ke client |
| Async component | Bisa | Tidak untuk pola async Server Component |

Pelajari strategi:

- [ ] Meminimalkan `"use client"`
- [ ] Membuat component client sekecil mungkin
- [ ] Menempatkan boundary client dengan tepat
- [ ] Server Component sebagai parent
- [ ] Client Component sebagai child
- [ ] Composition pattern

## 2.4 Hydration

- [ ] SSR HTML
- [ ] Hydration process
- [ ] Hydration mismatch
- [ ] Penyebab mismatch
- [ ] Date/time rendering
- [ ] Browser-only code
- [ ] Random value
- [ ] Conditional rendering

## 2.5 Rendering Strategies

- [ ] CSR — Client-Side Rendering
- [ ] SSR — Server-Side Rendering
- [ ] SSG — Static Site Generation
- [ ] ISR — Incremental Static Regeneration
- [ ] Streaming SSR
- [ ] Partial rendering
- [ ] Dynamic rendering
- [ ] Static rendering

### Praktik Rendering

Buat halaman serupa menggunakan beberapa pendekatan:

1. Client-side fetching
2. Server-side fetching
3. Static page
4. Dynamic page
5. Page dengan revalidation

Bandingkan:

- [ ] Loading
- [ ] Network request
- [ ] SEO
- [ ] Performance
- [ ] Server workload
- [ ] User experience

### Mini Project: Blog Website

- [ ] Blog homepage
- [ ] Blog detail
- [ ] Dynamic slug
- [ ] Static generation
- [ ] Metadata SEO
- [ ] Loading skeleton
- [ ] Not found
- [ ] Responsive design

---

# Tahap 3 — Data Fetching & Data Mutation

**Estimasi: 1–2 minggu**

## 3.1 Data Fetching

- [ ] Fetch data pada Server Component
- [ ] Fetch data pada Client Component
- [ ] `fetch()`
- [ ] Async Server Component
- [ ] Fetch API
- [ ] REST API integration
- [ ] External API
- [ ] Error handling
- [ ] Loading state

Contoh:

```tsx
async function getProducts() {
  const response = await fetch(
    "https://dummyjson.com/products"
  )

  if (!response.ok) {
    throw new Error("Failed to fetch products")
  }

  return response.json()
}

export default async function ProductsPage() {
  const data = await getProducts()

  return (
    <div>
      {data.products.map((product: any) => (
        <div key={product.id}>{product.title}</div>
      ))}
    </div>
  )
}
```

## 3.2 Data Fetching Patterns

- [ ] Sequential fetching
- [ ] Parallel fetching
- [ ] `Promise.all()`
- [ ] Dependent data fetching
- [ ] Waterfall request
- [ ] Optimasi request
- [ ] Streaming data

Contoh parallel fetching:

```tsx
const [users, products] = await Promise.all([
  getUsers(),
  getProducts(),
])
```

## 3.3 Caching

- [ ] Konsep cache
- [ ] Data cache
- [ ] Request memoization
- [ ] Cache behavior
- [ ] Cache invalidation
- [ ] Revalidation
- [ ] Time-based revalidation
- [ ] On-demand revalidation
- [ ] Cache key
- [ ] Cache tags

> Caching Next.js berubah antarversi. Pelajari default behavior dan konfigurasi caching eksplisit berdasarkan versi yang digunakan.

## 3.4 Revalidation

- [ ] `revalidate`
- [ ] `revalidatePath`
- [ ] `revalidateTag`
- [ ] Time-based revalidation
- [ ] On-demand revalidation
- [ ] Data freshness

## 3.5 Suspense & Streaming

- [ ] React Suspense
- [ ] `loading.tsx`
- [ ] Suspense boundary
- [ ] Streaming rendering
- [ ] Partial UI rendering
- [ ] Skeleton loading
- [ ] Independent loading components

Contoh:

```tsx
import { Suspense } from "react"

export default function DashboardPage() {
  return (
    <div>
      <h1>Dashboard</h1>

      <Suspense fallback={<p>Loading statistics...</p>}>
        <Statistics />
      </Suspense>
    </div>
  )
}
```

## 3.6 Data Mutation

- [ ] Form submission
- [ ] Server Actions
- [ ] FormData
- [ ] Validasi data
- [ ] Mutasi database
- [ ] Error handling
- [ ] Success response
- [ ] Redirect setelah submit
- [ ] Revalidation setelah mutasi

### Mini Project: Product Management

- [ ] Product list
- [ ] Product detail
- [ ] Search
- [ ] Filter
- [ ] Pagination
- [ ] Create product
- [ ] Edit product
- [ ] Delete product
- [ ] Form validation
- [ ] Loading state
- [ ] Error handling
- [ ] Revalidation

---

# Tahap 4 — Backend Development dengan Next.js

**Estimasi: 1–2 minggu**

## 4.1 Route Handlers

- [ ] Apa itu Route Handler?
- [ ] File `route.ts`
- [ ] HTTP GET
- [ ] HTTP POST
- [ ] HTTP PUT
- [ ] HTTP PATCH
- [ ] HTTP DELETE
- [ ] HTTP OPTIONS
- [ ] HTTP HEAD
- [ ] Request object
- [ ] Response object
- [ ] `NextRequest`
- [ ] `NextResponse`
- [ ] JSON response
- [ ] HTTP status code
- [ ] Headers
- [ ] Cookies
- [ ] Query parameters

Struktur:

```text
app/
└── api/
    └── users/
        └── route.ts
```

Contoh:

```tsx
import { NextResponse } from "next/server"

export async function GET() {
  return NextResponse.json({
    message: "Users API",
    data: [],
  })
}

export async function POST(request: Request) {
  const body = await request.json()

  return NextResponse.json(
    {
      message: "User created",
      data: body,
    },
    { status: 201 }
  )
}
```

## 4.2 REST API Architecture

- [ ] REST API design
- [ ] Resource-based routing
- [ ] API endpoint structure
- [ ] HTTP methods
- [ ] Status codes
- [ ] Validation
- [ ] Error response
- [ ] API response standardization
- [ ] Pagination
- [ ] Filtering
- [ ] Sorting
- [ ] Search
- [ ] API versioning

Contoh endpoint:

```text
GET    /api/users
GET    /api/users/1
POST   /api/users
PUT    /api/users/1
PATCH  /api/users/1
DELETE /api/users/1
```

## 4.3 Middleware / Proxy

- [ ] Middleware atau mekanisme Proxy pada versi Next.js yang digunakan
- [ ] Request interception
- [ ] Redirect
- [ ] Rewrite
- [ ] Authentication checks
- [ ] Request headers
- [ ] Response headers
- [ ] Route protection
- [ ] Matcher
- [ ] Cookie handling

> Pada versi Next.js terbaru, konsep dan penamaan middleware mengalami perkembangan. Periksa dokumentasi versi yang digunakan untuk mengetahui apakah menggunakan `middleware.ts` atau pendekatan `proxy.ts`.

## 4.4 Server Actions

- [ ] Apa itu Server Actions?
- [ ] `"use server"`
- [ ] Server Action vs Route Handler
- [ ] Form action
- [ ] Action arguments
- [ ] FormData
- [ ] Mutation
- [ ] Validation
- [ ] Error handling
- [ ] Redirect
- [ ] Revalidation
- [ ] Security Server Actions

Contoh:

```tsx
"use server"

export async function createUser(formData: FormData) {
  const name = formData.get("name")

  // Simpan data ke database

  return {
    success: true,
    name,
  }
}
```

Penggunaan:

```tsx
import { createUser } from "./actions"

export default function UserForm() {
  return (
    <form action={createUser}>
      <input name="name" />
      <button type="submit">Save</button>
    </form>
  )
}
```

## 4.5 File Upload

- [ ] Upload file menggunakan FormData
- [ ] Validasi file
- [ ] File size limit
- [ ] MIME type
- [ ] Upload image
- [ ] Upload document
- [ ] Storage lokal
- [ ] Cloud storage
- [ ] S3-compatible storage

## 4.6 Backend Architecture

Pelajari cara mengorganisasi backend:

```text
src/
├── app/
│   └── api/
│       └── users/
│           └── route.ts
├── lib/
│   ├── database.ts
│   ├── auth.ts
│   └── utils.ts
├── services/
│   └── user.service.ts
├── repositories/
│   └── user.repository.ts
└── schemas/
    └── user.schema.ts
```

- [ ] Separation of concerns
- [ ] Service layer
- [ ] Repository pattern
- [ ] Validation layer
- [ ] Reusable business logic
- [ ] Error handling architecture

### Mini Project: REST API User Management

- [ ] CRUD
- [ ] Validasi
- [ ] Pagination
- [ ] Search
- [ ] Filtering
- [ ] Sorting
- [ ] Standardized response
- [ ] Error handling
- [ ] Upload avatar

---

# Tahap 5 — Database, Authentication & Security

**Estimasi: 2 minggu**

## 5.1 Database Integration

- [ ] Koneksi database dari Next.js
- [ ] Environment database
- [ ] Database connection pooling
- [ ] ORM
- [ ] Prisma
- [ ] Drizzle ORM
- [ ] SQL fundamentals untuk integrasi
- [ ] Migration
- [ ] Schema
- [ ] Seed data
- [ ] CRUD
- [ ] Transaction
- [ ] Relationship

Pilihan database untuk praktik:

- PostgreSQL
- MariaDB
- MySQL

## 5.2 Authentication

- [ ] Authentication vs Authorization
- [ ] Login
- [ ] Logout
- [ ] Register
- [ ] Session
- [ ] JWT
- [ ] Cookie-based authentication
- [ ] HttpOnly cookie
- [ ] Secure cookie
- [ ] SameSite
- [ ] Password hashing
- [ ] Password reset
- [ ] Email verification
- [ ] OAuth
- [ ] Social login

## 5.3 Authentication Libraries

Pelajari salah satu:

- [ ] Auth.js
- [ ] Better Auth
- [ ] Authentication custom

Fokus memahami flow authentication, bukan sekadar mengikuti instalasi.

## 5.4 Authorization

- [ ] Role-based access control (RBAC)
- [ ] Permission-based access
- [ ] Role
- [ ] Permission
- [ ] Admin
- [ ] User
- [ ] Resource access
- [ ] Route protection
- [ ] Server-side authorization
- [ ] Protecting Server Actions
- [ ] Protecting Route Handlers

Contoh:

```text
Roles:

ADMIN
MANAGER
USER

Permissions:

USER_READ
USER_CREATE
USER_UPDATE
USER_DELETE
```

## 5.5 Security

- [ ] XSS
- [ ] CSRF
- [ ] SQL Injection
- [ ] Authentication vulnerabilities
- [ ] Authorization vulnerabilities
- [ ] Rate limiting
- [ ] Input validation
- [ ] Output sanitization
- [ ] Secret management
- [ ] Secure headers
- [ ] CORS
- [ ] Cookie security
- [ ] File upload security
- [ ] Server Action security
- [ ] API protection

### Mini Project: Employee Management System

- [ ] Login
- [ ] Logout
- [ ] Register
- [ ] Role admin dan user
- [ ] Employee CRUD
- [ ] Database
- [ ] Protected routes
- [ ] Protected APIs
- [ ] Authorization
- [ ] Pagination
- [ ] Search
- [ ] Upload foto
- [ ] Validasi
- [ ] Audit field
- [ ] Error handling

---

# Tahap 6 — Advanced Next.js

**Estimasi: 1–2 minggu**

## 6.1 Advanced Routing

- [ ] Parallel Routes
- [ ] Intercepting Routes
- [ ] Modal routing
- [ ] Nested layouts kompleks
- [ ] Route Groups
- [ ] Dynamic segments
- [ ] Catch-all routes
- [ ] Route-level loading
- [ ] Route-level error handling
- [ ] Route-level metadata

## 6.2 Advanced Rendering

- [ ] Streaming
- [ ] Suspense boundary
- [ ] Partial rendering
- [ ] Server rendering strategy
- [ ] Client rendering strategy
- [ ] Static rendering
- [ ] Dynamic rendering
- [ ] Hydration optimization
- [ ] Server Components composition
- [ ] Client boundaries

## 6.3 Advanced Caching

- [ ] Cache architecture
- [ ] Cache invalidation
- [ ] Data cache
- [ ] Full route caching
- [ ] Request memoization
- [ ] Revalidation
- [ ] Cache tags
- [ ] Cache path
- [ ] Dynamic data
- [ ] Cache consistency
- [ ] CDN cache
- [ ] Distributed cache

## 6.4 Advanced Server Actions

- [ ] Action composition
- [ ] Reusable actions
- [ ] Server-side validation
- [ ] Optimistic UI
- [ ] `useOptimistic`
- [ ] `useActionState`
- [ ] Pending state
- [ ] Error state
- [ ] Form state
- [ ] Concurrent mutations
- [ ] Action security

## 6.5 Optimistic UI

Pelajari pola UI yang berubah sebelum server menyelesaikan proses:

```text
User klik Like
      ↓
UI langsung berubah
      ↓
Request ke server
      ↓
Server menyimpan data
      ↓
Jika gagal → rollback UI
```

- [ ] Optimistic update
- [ ] Rollback
- [ ] Pending state
- [ ] Error handling
- [ ] Synchronization

## 6.6 Internationalization (i18n)

- [ ] Multi-language
- [ ] Locale routing
- [ ] Bahasa berdasarkan URL
- [ ] Translation dictionary
- [ ] Localization
- [ ] Date localization
- [ ] Currency localization
- [ ] RTL support

Contoh:

```text
/id/products
/en/products
/ja/products
```

## 6.7 SEO

- [ ] Metadata API
- [ ] Static metadata
- [ ] Dynamic metadata
- [ ] `generateMetadata`
- [ ] Title template
- [ ] Description
- [ ] Open Graph
- [ ] Twitter cards
- [ ] Canonical URL
- [ ] Robots metadata
- [ ] Sitemap
- [ ] Robots.txt
- [ ] Structured data
- [ ] JSON-LD

Contoh:

```tsx
export const metadata = {
  title: "Products",
  description: "Product catalog",
}
```

Untuk dynamic page:

```tsx
export async function generateMetadata({ params }) {
  const { id } = await params
  const product = await getProduct(id)

  return {
    title: product.name,
    description: product.description,
  }
}
```

## 6.8 Optimasi Media

- [ ] `next/image`
- [ ] Image optimization
- [ ] Responsive images
- [ ] Image sizes
- [ ] Image loading
- [ ] Lazy loading
- [ ] Priority images
- [ ] Remote image configuration
- [ ] `next/font`
- [ ] Font optimization

## 6.9 Optimasi JavaScript

- [ ] Bundle size
- [ ] Dynamic import
- [ ] Lazy loading
- [ ] Code splitting
- [ ] Tree shaking
- [ ] Client bundle analysis
- [ ] Dependency optimization
- [ ] Import optimization

Contoh:

```tsx
import dynamic from "next/dynamic"

const HeavyComponent = dynamic(
  () => import("./HeavyComponent"),
  {
    loading: () => <p>Loading...</p>,
  }
)
```

### Mini Project: E-Commerce Frontend

- [ ] Product listing
- [ ] Product detail
- [ ] Search
- [ ] Filter
- [ ] Pagination
- [ ] Cart
- [ ] Optimistic cart update
- [ ] Product image optimization
- [ ] SEO
- [ ] Dynamic metadata
- [ ] Loading skeleton
- [ ] Streaming

---

# Tahap 7 — Performance, Testing & Monitoring

**Estimasi: 1 minggu**

## 7.1 Performance Optimization

- [ ] Core Web Vitals
- [ ] LCP
- [ ] CLS
- [ ] INP
- [ ] Server response time
- [ ] TTFB
- [ ] Bundle size
- [ ] Network waterfall
- [ ] Database query performance
- [ ] Image optimization
- [ ] Font optimization
- [ ] Caching
- [ ] Rendering performance

## 7.2 Performance Tools

- [ ] Lighthouse
- [ ] Chrome DevTools
- [ ] React DevTools
- [ ] Network tab
- [ ] Performance tab
- [ ] Bundle analyzer
- [ ] Web Vitals monitoring

## 7.3 Testing

- [ ] Unit testing
- [ ] Component testing
- [ ] Integration testing
- [ ] API testing
- [ ] E2E testing
- [ ] Mocking
- [ ] Test Server Actions
- [ ] Test Route Handlers

Tools:

| Tool | Fungsi |
|---|---|
| Vitest | Unit testing |
| Jest | Unit testing |
| React Testing Library | Component testing |
| Playwright | End-to-end testing |
| Cypress | End-to-end testing |

## 7.4 Error Handling & Monitoring

- [ ] `error.tsx`
- [ ] `global-error.tsx`
- [ ] Error boundary
- [ ] Logging
- [ ] Server logging
- [ ] Client error tracking
- [ ] Monitoring
- [ ] Error reporting
- [ ] Production debugging

Tools yang bisa dieksplorasi:

- Sentry
- OpenTelemetry
- Platform monitoring
- Application logs

## 7.5 Reliability

- [ ] Retry
- [ ] Timeout
- [ ] Graceful failure
- [ ] API failure
- [ ] Database failure
- [ ] External service failure
- [ ] Fallback UI
- [ ] Resilience patterns

### Mini Project: Optimized Content Website

- [ ] SEO
- [ ] Static content
- [ ] Dynamic content
- [ ] Caching
- [ ] Optimized image
- [ ] Optimized font
- [ ] Lighthouse improvement
- [ ] Error monitoring
- [ ] Unit test
- [ ] E2E test

---

# Tahap 8 — Deployment & Production

**Estimasi: 1 minggu**

## 8.1 Production Build

- [ ] Development vs production
- [ ] `next build`
- [ ] `next start`
- [ ] Build output
- [ ] Build errors
- [ ] Runtime errors
- [ ] Environment variables
- [ ] Production configuration
- [ ] Static assets
- [ ] Production debugging

Praktik:

```bash
npm run build
npm run start
```

## 8.2 Deployment Platform

Pelajari deployment ke:

- [ ] Vercel
- [ ] VPS
- [ ] Docker
- [ ] Reverse proxy
- [ ] Nginx
- [ ] Cloud hosting

## 8.3 Docker

- [ ] Dockerfile
- [ ] Multi-stage build
- [ ] Next.js standalone output
- [ ] Docker image
- [ ] Container
- [ ] Environment variables
- [ ] Docker Compose
- [ ] Production container
- [ ] Health check

Contoh arsitektur:

```text
Internet
   │
   ▼
 Nginx
   │
   ▼
 Next.js Container
   │
   ├── PostgreSQL
   ├── Redis
   └── External API
```

## 8.4 Deployment Architecture

- [ ] Reverse proxy
- [ ] HTTPS
- [ ] SSL
- [ ] Domain
- [ ] DNS
- [ ] CDN
- [ ] Load balancing
- [ ] Horizontal scaling
- [ ] Environment separation
- [ ] CI/CD
- [ ] GitHub Actions
- [ ] Deployment rollback

## 8.5 Next.js Self Hosting

- [ ] Self-hosting
- [ ] Node.js server
- [ ] Docker deployment
- [ ] Static export
- [ ] Standalone mode
- [ ] Reverse proxy
- [ ] Cache coordination
- [ ] Multiple instances
- [ ] Deployment strategy

### Mini Project: Deploy Aplikasi

```text
GitHub
   │
   ▼
GitHub Actions
   │
   ▼
Docker Build
   │
   ▼
VPS
   │
   ▼
Nginx Reverse Proxy
   │
   ▼
Next.js
   │
   ▼
Database
```

---

# Tahap 9 — Final Project (Production-Level)

**Estimasi: 2–4 minggu**

Pilih satu aplikasi fullstack untuk menerapkan seluruh materi.

## Pilihan Final Project

### 1. SaaS Management System

- [ ] User management
- [ ] Role
- [ ] Permission
- [ ] Subscription
- [ ] Dashboard
- [ ] Analytics

### 2. E-Commerce

- [ ] Product catalog
- [ ] Cart
- [ ] Checkout
- [ ] Payment integration
- [ ] Order management

### 3. Project Management System

- [ ] Projects
- [ ] Tasks
- [ ] Kanban
- [ ] Members
- [ ] Comments
- [ ] Notifications

### 4. Employee Management System

- [ ] Employee
- [ ] Department
- [ ] Attendance
- [ ] Role
- [ ] Reports
- [ ] Authentication

## Rekomendasi Final Project: Employee Management System

Project ini bagus untuk menguji Next.js dalam skenario aplikasi bisnis.

### Modul

```text
Employee Management
├── Authentication
│   ├── Login
│   ├── Logout
│   └── Session
│
├── Dashboard
│   ├── Statistics
│   ├── Charts
│   └── Recent Activities
│
├── Employees
│   ├── Employee List
│   ├── Employee Detail
│   ├── Create Employee
│   ├── Update Employee
│   └── Delete Employee
│
├── Departments
│   ├── Department List
│   └── Department Management
│
├── User Management
│   ├── Users
│   ├── Roles
│   └── Permissions
│
└── Reports
    ├── Employee Reports
    └── Export Data
```

### Technical Requirements

| Requirement | Teknologi / Konsep |
|---|---|
| Frontend | Next.js App Router |
| UI | Tailwind CSS / UI Library |
| Language | TypeScript |
| Database | PostgreSQL / MariaDB |
| ORM | Prisma / Drizzle |
| Authentication | Auth.js / Better Auth |
| API | Route Handlers |
| Mutation | Server Actions |
| Validation | Zod |
| Rendering | Server Components |
| Interactive UI | Client Components |
| SEO | Metadata API |
| Cache | Next.js caching |
| Testing | Vitest + Playwright |
| Deployment | Docker + VPS |
| Reverse Proxy | Nginx |

---

# Struktur Project Next.js yang Direkomendasikan

Untuk project yang lebih kompleks, jangan memasukkan semua kode ke folder `app`.

Contoh struktur:

```text
src/
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   └── register/
│   │
│   ├── (dashboard)/
│   │   ├── dashboard/
│   │   ├── employees/
│   │   └── settings/
│   │
│   ├── api/
│   │   └── employees/
│   │
│   ├── layout.tsx
│   └── page.tsx
│
├── components/
│   ├── ui/
│   ├── layout/
│   └── shared/
│
├── features/
│   ├── employees/
│   │   ├── components/
│   │   ├── actions/
│   │   ├── schemas/
│   │   └── services/
│   │
│   └── auth/
│
├── lib/
│   ├── database.ts
│   ├── auth.ts
│   └── utils.ts
│
├── services/
├── hooks/
├── types/
└── config/
```

Pelajari kapan menggunakan struktur tersebut, bukan sekadar menghafalnya.

---

# Checklist Kompetensi Next.js

## Fundamental

- [ ] Bisa membuat project Next.js
- [ ] Memahami struktur folder
- [ ] Memahami App Router
- [ ] Memahami konfigurasi
- [ ] Memahami environment variables
- [ ] Bisa build aplikasi

## Routing

- [ ] Bisa membuat static route
- [ ] Bisa membuat dynamic route
- [ ] Bisa membuat nested route
- [ ] Bisa membuat route groups
- [ ] Bisa membuat catch-all route
- [ ] Memahami layout
- [ ] Memahami loading
- [ ] Memahami error handling
- [ ] Memahami parallel routes
- [ ] Memahami intercepting routes

## Rendering

- [ ] Memahami Client Components
- [ ] Memahami Server Components
- [ ] Memahami hydration
- [ ] Memahami CSR
- [ ] Memahami SSR
- [ ] Memahami SSG
- [ ] Memahami ISR
- [ ] Memahami streaming
- [ ] Bisa menentukan strategi rendering

## Data

- [ ] Bisa fetch data dari server
- [ ] Bisa fetch data dari client
- [ ] Bisa membuat parallel fetching
- [ ] Bisa membuat data mutation
- [ ] Memahami caching
- [ ] Memahami revalidation
- [ ] Memahami Suspense
- [ ] Bisa membuat optimistic UI

## Backend

- [ ] Bisa membuat Route Handler
- [ ] Bisa membuat REST API
- [ ] Bisa membuat Server Actions
- [ ] Bisa melakukan validasi
- [ ] Bisa upload file
- [ ] Bisa membuat error handling
- [ ] Bisa membuat API pagination

## Authentication & Security

- [ ] Bisa membuat login
- [ ] Bisa membuat logout
- [ ] Memahami session
- [ ] Memahami JWT
- [ ] Memahami cookie
- [ ] Bisa membuat authorization
- [ ] Bisa membuat RBAC
- [ ] Memahami CSRF
- [ ] Memahami XSS
- [ ] Memahami SQL Injection
- [ ] Bisa mengamankan API

## Advanced

- [ ] Bisa membuat SEO metadata
- [ ] Bisa optimasi image
- [ ] Bisa optimasi font
- [ ] Bisa mengurangi bundle
- [ ] Bisa menggunakan dynamic import
- [ ] Bisa membuat i18n
- [ ] Bisa melakukan testing
- [ ] Bisa monitoring error

## Production

- [ ] Bisa build production
- [ ] Bisa deploy ke Vercel
- [ ] Bisa deploy menggunakan Docker
- [ ] Bisa deploy ke VPS
- [ ] Bisa menggunakan Nginx
- [ ] Bisa konfigurasi HTTPS
- [ ] Bisa membuat CI/CD
- [ ] Bisa melakukan debugging production

---

# Jadwal Belajar yang Direkomendasikan

Jika belajar 1–2 jam per hari:

| Minggu | Materi | Target |
|---|---|---|
| 1 | Fundamental + Setup | Project pertama |
| 2 | Routing | Dashboard |
| 3 | Server & Client Components | Memahami arsitektur |
| 4 | Rendering | Blog |
| 5 | Data Fetching & Caching | Product catalog |
| 6 | Server Actions & Route Handlers | CRUD API |
| 7 | Database & ORM | Database integration |
| 8 | Authentication & Security | Login dan RBAC |
| 9 | Advanced Next.js | Optimasi dan advanced routing |
| 10 | SEO & Performance | Optimized application |
| 11 | Testing & Deployment | Production deployment |
| 12–16 | Final Project | Aplikasi fullstack |

---

# Strategi Belajar agar Tidak Terlalu Lama

Karena sudah mengetahui React.js, jangan terlalu lama di bagian fundamental.

## Pola belajar 30 : 70

- **30% belajar konsep:** dokumentasi, memahami konsep, melihat contoh.
- **70% praktik:** project, debugging, implementasi fitur, eksplorasi masalah nyata.

## Urutan Prioritas

1. **App Router**
2. **Server Components vs Client Components**
3. **Rendering Strategy**
4. **Data Fetching**
5. **Caching dan Revalidation**
6. **Server Actions**
7. **Route Handlers**
8. **Authentication & Authorization**
9. **Performance**
10. **Deployment**

---

# Referensi Belajar

## Dokumentasi Resmi

- [Next.js Documentation](https://nextjs.org/docs) — referensi utama fitur, API, dan konsep Next.js.
- [Next.js Learn](https://nextjs.org/learn) — tutorial praktis membangun aplikasi.
- [React Documentation](https://react.dev/) — referensi Server Components, Suspense, hooks, dan arsitektur React.

---

# Urutan Project Praktik

Jangan langsung membuat satu project besar. Bangun secara bertahap:

```text
Project 1
Personal Profile
       ↓
Project 2
Admin Dashboard
       ↓
Project 3
Blog dengan SSR/SSG
       ↓
Project 4
Product CRUD + REST API
       ↓
Project 5
Authentication + RBAC
       ↓
Project 6
Fullstack Employee Management
       ↓
Project 7
Docker + VPS + Nginx + CI/CD
```

Dengan urutan ini, setiap project memperkuat konsep sebelumnya, bukan mengulang semuanya dari nol.

---

## Catatan

- Roadmap berfokus pada **Next.js App Router**.
- API dan perilaku caching bisa berubah antarversi Next.js; gunakan dokumentasi yang sesuai versi project.
- Checklist dapat digunakan sebagai tracking progres belajar.
- Selesaikan mini project tiap tahap sebelum melanjutkan ke tahap berikutnya.
