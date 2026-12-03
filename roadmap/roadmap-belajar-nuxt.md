# Roadmap Belajar Nuxt.js dari 0 sampai Mahir

> **Asumsi:** Sudah menguasai JavaScript dan Vue.js. Roadmap ini berfokus pada Nuxt, bukan mengulang fundamental JavaScript/Vue.
>
> **Target:** Mampu membangun, menguji, mengoptimalkan, dan melakukan deployment aplikasi Nuxt production-ready.
>
> **Catatan versi:** Materi menggunakan konsep Nuxt modern (Nuxt 3/4). Perhatikan dokumentasi versi yang digunakan pada proyek karena struktur direktori dan beberapa API dapat berbeda.

---

## Roadmap Overview

1. Nuxt Fundamentals
2. Routing & Application Structure
3. Layout, Middleware & Navigation
4. Data Fetching
5. State Management
6. Rendering Modes & SEO
7. Server Development dengan Nitro
8. Authentication & Authorization
9. Advanced Nuxt
10. Performance, Testing & Deployment
11. Capstone Projects

---

## Level 1 — Nuxt Fundamentals

### Tujuan
Memahami apa yang Nuxt tambahkan di atas Vue dan mampu membuat aplikasi Nuxt pertama.

### Materi
- [ ] Apa itu Nuxt dan peran framework meta-framework
- [ ] Perbedaan Vue SPA dengan Nuxt
- [ ] SSR, CSR, SSG secara konseptual
- [ ] Nuxt project structure
- [ ] Membuat proyek dengan `nuxi`
- [ ] Menjalankan development server
- [ ] Build dan preview aplikasi
- [ ] Konfigurasi `nuxt.config`
- [ ] Nuxt DevTools
- [ ] Auto-import component, composable, dan utilitas
- [ ] Vue component di dalam Nuxt
- [ ] Asset: `public/` dan assets directory
- [ ] Environment variables dan runtime config

### Praktik
Buat aplikasi **Personal Profile**:
- Halaman profil
- Daftar skill
- Daftar proyek
- Navigasi sederhana
- Responsive layout
- Konfigurasi title dan description

### Output
Memahami lifecycle pengembangan Nuxt dan struktur dasar proyek.

---

## Level 2 — Routing & Application Structure

### Tujuan
Menguasai sistem routing berbasis file Nuxt.

### Materi
- [ ] File-based routing
- [ ] `pages/`
- [ ] Route dinamis: `[id].vue`
- [ ] Nested routes
- [ ] Catch-all routes: `[...slug].vue`
- [ ] Route params dan query
- [ ] `useRoute()`
- [ ] `useRouter()`
- [ ] Navigasi dengan `NuxtLink`
- [ ] Programmatic navigation
- [ ] `navigateTo()`
- [ ] Route validation menggunakan `validate`
- [ ] Error page dan `error.vue`
- [ ] `createError()` dan `showError()`
- [ ] `definePageMeta()`

### Praktik
Buat **Blog UI**:
- `/posts`
- `/posts/[id]`
- `/categories/[slug]`
- Halaman 404
- Filter melalui query string
- Navigasi antarhalaman

### Output
Mampu membuat struktur halaman dan navigasi aplikasi tanpa konfigurasi router manual.

---

## Level 3 — Layout, Middleware & Navigation

### Tujuan
Membuat struktur aplikasi reusable dan mengatur alur navigasi.

### Materi
- [ ] `layouts/`
- [ ] Default layout
- [ ] Layout custom
- [ ] `NuxtLayout`
- [ ] `NuxtPage`
- [ ] Route middleware
- [ ] Middleware global
- [ ] Middleware named
- [ ] Middleware inline
- [ ] `defineNuxtRouteMiddleware()`
- [ ] `abortNavigation()`
- [ ] `navigateTo()` dalam middleware
- [ ] Page metadata
- [ ] Breadcrumb berdasarkan route
- [ ] Loading state navigasi
- [ ] `useLoadingIndicator()`

### Praktik
Buat **Dashboard Admin UI**:
- Layout sidebar
- Header
- Dashboard
- Halaman users
- Halaman settings
- Middleware simulasi proteksi halaman
- Layout khusus halaman login

### Output
Mampu membangun layout kompleks dan mengontrol navigasi aplikasi.

---

## Level 4 — Data Fetching

### Tujuan
Menguasai cara mengambil data yang sesuai dengan lifecycle dan rendering Nuxt.

### Materi
- [ ] `$fetch`
- [ ] `useFetch()`
- [ ] `useAsyncData()`
- [ ] Perbedaan `$fetch`, `useFetch`, dan `useAsyncData`
- [ ] Reactive fetch
- [ ] Route parameter sebagai sumber data
- [ ] Query parameter sebagai sumber data
- [ ] Data transform
- [ ] `pick`
- [ ] `lazy`
- [ ] `server`
- [ ] `immediate`
- [ ] `watch`
- [ ] Refresh dan re-fetch
- [ ] `refreshNuxtData()`
- [ ] `clearNuxtData()`
- [ ] Pending, error, dan data states
- [ ] Error handling
- [ ] Parallel fetching
- [ ] Dependent fetching
- [ ] Data caching dasar
- [ ] Menghindari duplicate request saat SSR dan hydration

### Praktik
Buat **Product Catalog** menggunakan API:
- List produk
- Detail produk
- Search
- Filter kategori
- Pagination
- Loading skeleton
- Error state
- Refresh data

### Output
Mampu memilih mekanisme fetching yang tepat dan mengelola state request.

---

## Level 5 — State Management

### Tujuan
Memahami pengelolaan state lokal, global, dan state yang terhubung dengan server.

### Materi
- [ ] State component dengan `ref` dan `reactive`
- [ ] `useState()` Nuxt
- [ ] Shared state antarcomponent
- [ ] Key pada `useState`
- [ ] State hydration
- [ ] State server dan client
- [ ] State management dengan Pinia
- [ ] Store setup
- [ ] Actions
- [ ] Getters
- [ ] Store composables
- [ ] Persist state secara aman
- [ ] State URL: query dan route params
- [ ] Kapan state perlu global
- [ ] Kapan state sebaiknya tetap lokal
- [ ] Perbedaan server data dengan client UI state

### Praktik
Buat **Shopping Cart**:
- Tambah item
- Hapus item
- Ubah quantity
- Hitung total
- Shared cart state
- Simpan state sesuai kebutuhan
- Simulasi checkout

### Output
Mampu merancang state tanpa membuat global state berlebihan.

---

## Level 6 — Rendering Modes, SEO & Web Fundamentals Nuxt

### Tujuan
Memahami rendering Nuxt dan memilih strategi rendering sesuai kebutuhan halaman.

### Materi
- [ ] Client-side rendering (CSR)
- [ ] Server-side rendering (SSR)
- [ ] Static site generation (SSG / prerender)
- [ ] Hybrid rendering
- [ ] Server dan client lifecycle
- [ ] Hydration
- [ ] Hydration mismatch
- [ ] `onMounted()` dan batas eksekusi browser
- [ ] Browser-only libraries
- [ ] Client-only components
- [ ] `<ClientOnly>`
- [ ] `ssr: false` pada konfigurasi bila memang diperlukan
- [ ] Route rules
- [ ] Prerender routes
- [ ] Cache strategy dan revalidation
- [ ] SEO metadata
- [ ] `useSeoMeta()`
- [ ] `useHead()`
- [ ] Canonical URL
- [ ] Open Graph
- [ ] Sitemap
- [ ] Robots
- [ ] Structured data dasar
- [ ] Dynamic metadata berdasarkan data halaman

### Praktik
Buat **Company / Product Landing Website**:
- Homepage
- Halaman produk
- Blog
- Dynamic SEO
- Open Graph
- Sitemap
- Prerender halaman statis
- SSR untuk halaman yang memerlukan data dinamis

### Output
Mampu menentukan strategi rendering dan membuat halaman yang SEO-friendly.

---

## Level 7 — Backend Development dengan Nitro

### Tujuan
Menggunakan Nuxt sebagai full-stack framework dengan server API.

### Materi
- [ ] Nitro overview
- [ ] `server/` directory
- [ ] `server/api/`
- [ ] API route
- [ ] HTTP methods pada file API
- [ ] Route parameters
- [ ] Query parameters
- [ ] Request body
- [ ] `readBody()`
- [ ] `getQuery()`
- [ ] `getRouterParam()`
- [ ] `getRequestURL()`
- [ ] Response handling
- [ ] `setResponseStatus()`
- [ ] Headers
- [ ] Cookies
- [ ] `getCookie()`, `setCookie()`, `deleteCookie()`
- [ ] Error handling server
- [ ] `createError()`
- [ ] Server middleware
- [ ] Server utilities
- [ ] Server routes
- [ ] Server plugins
- [ ] Runtime config server/client
- [ ] Secret management
- [ ] Proxy API / BFF pattern
- [ ] Validasi input
- [ ] Integrasi database
- [ ] Repository/service separation
- [ ] API security basics

### Praktik
Buat **REST API Task Manager**:
- GET tasks
- GET task by ID
- POST task
- PUT/PATCH task
- DELETE task
- Validasi payload
- Error response konsisten
- Integrasi database (pilih PostgreSQL, MySQL/MariaDB, atau database yang sudah familiar)
- Pisahkan route, service, dan akses data

### Output
Mampu membuat backend API menggunakan Nuxt/Nitro atau menjadikan Nuxt sebagai BFF untuk backend terpisah.

---

## Level 8 — Authentication & Authorization

### Tujuan
Membangun authentication yang aman dalam aplikasi Nuxt.

### Materi
- [ ] Authentication vs authorization
- [ ] Session-based authentication
- [ ] Token-based authentication
- [ ] Cookie dan HttpOnly
- [ ] Secure cookie
- [ ] SameSite
- [ ] Login dan logout
- [ ] Session validation
- [ ] Refresh token concept
- [ ] Server-side auth validation
- [ ] Middleware proteksi halaman
- [ ] Middleware proteksi API
- [ ] Role-based access control (RBAC)
- [ ] Permission-based access control
- [ ] CSRF concept dan mitigation
- [ ] XSS prevention
- [ ] Password hashing (di server)
- [ ] OAuth overview
- [ ] Integrasi OAuth provider
- [ ] Menghindari menyimpan secret di client
- [ ] Auth state saat SSR/hydration

### Praktik
Buat **Admin Dashboard dengan Authentication**:
- Login
- Logout
- Session
- Protected routes
- Protected API
- Role admin/user
- Profile page
- Unauthorized page
- Cookie-based auth

### Output
Mampu menerapkan auth flow yang konsisten pada server dan client.

---

## Level 9 — Advanced Nuxt

### Tujuan
Menguasai fitur lanjutan untuk aplikasi berskala lebih besar.

### Materi
- [ ] Nuxt plugins
- [ ] `plugins/`
- [ ] Plugin server dan client
- [ ] Plugin ordering
- [ ] Plugin injection
- [ ] Composables reusable
- [ ] Custom composables
- [ ] Auto-import configuration
- [ ] Components auto-import configuration
- [ ] Component lazy loading
- [ ] Dynamic imports
- [ ] `defineAsyncComponent()`
- [ ] Nuxt modules
- [ ] Menggunakan module ecosystem
- [ ] Membuat module Nuxt sederhana
- [ ] Layers
- [ ] Extend configuration
- [ ] Shared application layer
- [ ] Runtime hooks
- [ ] Nuxt hooks
- [ ] `useNuxtApp()`
- [ ] `useRuntimeConfig()`
- [ ] `useAppConfig()`
- [ ] `app.config`
- [ ] Custom error handling
- [ ] Internationalization (i18n)
- [ ] File upload
- [ ] Image optimization dengan Nuxt Image
- [ ] WebSocket/realtime integration (menggunakan server/service yang sesuai)
- [ ] PWA concept dan module
- [ ] Content module untuk content-driven site

### Praktik
Buat **Multi-Module Application**:
- Shared layout dan composables
- Module/layer reusable
- Multi-language
- Upload file
- Image optimization
- Lazy-loaded feature
- Reusable form components

### Output
Mampu mengembangkan arsitektur Nuxt modular dan reusable.

---

## Level 10 — Performance & Optimization

### Tujuan
Meningkatkan performa aplikasi dan mengurangi biaya rendering serta transfer data.

### Materi
- [ ] Memahami performance bottleneck
- [ ] Bundle analysis
- [ ] Code splitting
- [ ] Lazy loading pages/components
- [ ] Optimize imports
- [ ] Reduce JavaScript payload
- [ ] Optimize images
- [ ] Font optimization
- [ ] Critical CSS
- [ ] SSR performance
- [ ] Server response time
- [ ] Caching
- [ ] Route rules
- [ ] HTTP caching headers
- [ ] CDN
- [ ] Data caching
- [ ] Cache invalidation
- [ ] Avoid unnecessary reactivity
- [ ] Avoid unnecessary client-side fetch
- [ ] Optimize hydration
- [ ] Lighthouse
- [ ] Core Web Vitals
- [ ] Profiling browser
- [ ] Profiling server

### Praktik
Optimalkan project Product Catalog:
- Bandingkan bundle sebelum/sesudah
- Lazy-load fitur berat
- Optimasi gambar
- Caching API
- Evaluasi SSR/CSR
- Lighthouse audit
- Catat hasil sebelum dan sesudah

### Output
Mampu melakukan optimasi berbasis pengukuran, bukan sekadar asumsi.

---

## Level 11 — Testing

### Tujuan
Memastikan aplikasi dan API berjalan stabil.

### Materi
- [ ] Testing strategy
- [ ] Unit testing composables
- [ ] Unit testing utility
- [ ] Component testing
- [ ] Mock API
- [ ] Test server routes
- [ ] Integration testing
- [ ] End-to-end testing
- [ ] Test navigation
- [ ] Test form
- [ ] Test authentication
- [ ] Test error states
- [ ] CI test workflow

### Tools yang dapat dipelajari
- Vitest
- Vue Test Utils
- Nuxt test utilities
- Playwright

### Praktik
Tambahkan test untuk:
- Form login
- Composable fetch
- Pinia store
- API CRUD
- Protected route
- User flow utama

### Output
Mampu membangun test suite untuk fitur penting sebelum deployment.

---

## Level 12 — Deployment & Production

### Tujuan
Mampu menjalankan aplikasi Nuxt pada environment production.

### Materi
- [ ] `nuxt build`
- [ ] `nuxt preview`
- [ ] Nitro deployment presets
- [ ] Node.js server deployment
- [ ] Static deployment
- [ ] Docker
- [ ] Environment configuration
- [ ] Production runtime config
- [ ] Reverse proxy
- [ ] Nginx
- [ ] HTTPS
- [ ] Process manager/container orchestration
- [ ] Logging
- [ ] Error monitoring
- [ ] Health check
- [ ] CI/CD
- [ ] Deployment rollback
- [ ] Database migration
- [ ] Production troubleshooting

### Praktik
Deploy aplikasi ke:
- VPS dengan Node.js
- Docker/Podman
- Platform hosting yang mendukung Nuxt/Nitro
- Static hosting jika aplikasi memang dapat diprerender

### Output
Aplikasi berjalan di production dengan environment, logging, dan deployment workflow yang terkelola.

---

# Capstone Projects

## Project 1 — Blog / Content Website
**Level:** Beginner–Intermediate

Fitur:
- Blog list
- Detail artikel
- Dynamic route
- SEO
- Category
- Search
- Pagination
- SSR atau prerender
- Sitemap

## Project 2 — Product Catalog
**Level:** Intermediate

Fitur:
- Product list
- Product detail
- Search/filter
- Pagination
- API integration
- Loading/error state
- SEO metadata
- Caching

## Project 3 — Admin Dashboard
**Level:** Intermediate–Advanced

Fitur:
- Authentication
- Authorization
- Dashboard layout
- CRUD
- Data table
- Form validation
- API backend
- Protected route
- Server-side pagination

## Project 4 — Full-Stack Task Management
**Level:** Advanced

Fitur:
- Login dan session
- CRUD task
- Database
- User ownership
- Roles
- Search dan filter
- Pagination
- API validation
- Unit/integration/E2E test
- Docker
- CI/CD

## Project 5 — Production-Ready SaaS Starter
**Level:** Expert

Fitur:
- Multi-tenant concept
- RBAC
- Authentication
- Billing integration (opsional)
- Audit log
- API
- Database
- Caching
- Monitoring
- Testing
- Deployment pipeline
- Documentation

---

# Checklist Kompetensi

## Beginner
- [ ] Membuat project Nuxt
- [ ] Memahami struktur project
- [ ] Membuat pages dan layouts
- [ ] Menggunakan file-based routing
- [ ] Menggunakan auto-import

## Intermediate
- [ ] Menggunakan `useFetch` dan `useAsyncData`
- [ ] Mengelola shared state
- [ ] Membuat middleware
- [ ] Mengatur SEO
- [ ] Memahami SSR, CSR, SSG
- [ ] Membuat API Nitro
- [ ] Integrasi database

## Advanced
- [ ] Membuat auth flow yang aman
- [ ] Mengatur caching
- [ ] Membuat module/layer reusable
- [ ] Menulis testing
- [ ] Mengoptimalkan performa
- [ ] Deploy production
- [ ] Troubleshooting SSR dan hydration
- [ ] Merancang arsitektur aplikasi besar

---

# Saran Urutan Belajar

1. Jangan langsung mempelajari seluruh fitur Nuxt. Buat aplikasi kecil di setiap level.
2. Pelajari perbedaan `useFetch`, `useAsyncData`, dan `$fetch` dengan praktik langsung.
3. Pahami SSR dan hydration sebelum menggunakan library browser-only.
4. Pelajari Nitro setelah nyaman dengan pages, routing, dan data fetching.
5. Implementasikan authentication dengan validasi di server—jangan hanya mengandalkan middleware client.
6. Gunakan dokumentasi resmi sebagai referensi API: https://nuxt.com/docs
7. Untuk setiap project, gunakan Git dan tulis README berisi setup, fitur, dan cara menjalankan.

---

# Target Akhir

Setelah menyelesaikan roadmap, kamu diharapkan mampu:

- Merancang arsitektur aplikasi Nuxt.
- Memilih rendering strategy yang sesuai.
- Membuat routing, layouts, middleware, dan composables.
- Mengintegrasikan API dan database.
- Membuat backend menggunakan Nitro.
- Mengimplementasikan authentication dan authorization.
- Mengoptimalkan SEO dan performa.
- Menulis testing.
- Melakukan deployment dan troubleshooting aplikasi Nuxt production-ready.
