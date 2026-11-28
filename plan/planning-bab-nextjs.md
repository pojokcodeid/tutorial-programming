# Planning — Bab Tutorial Next.js (aplikasi web)

> Rujukan utama: [`roadmap-belajar-nextjs-0-sampai-mahir.md`](../roadmap-belajar-nextjs-0-sampai-mahir.md) — Tahap 0 sampai Tahap 9 (Final Project).
> Format mengikuti bab yang sudah ada: `content/react/`, `content/graphql/`, `content/elasticsearch/`.
> Lokasi materi: **`content/nextjs/*.js`** (tampil di aplikasi web, bukan markdown).

---

## 1. Daftar 25 pelajaran

| # | File | id | Judul | chapter | Durasi | Tahap roadmap |
|---|------|----|-------|---------|--------|---------------|
| 1 | `01-pengenalan-nextjs.js` | `pengenalan-nextjs` | Pengenalan Next.js: Framework di Atas React | Fundamental | 12 menit | 0.1 |
| 2 | `02-instalasi-setup.js` | `instalasi-setup` | Instalasi, Struktur Project & Konfigurasi | Fundamental | 15 menit | 0.2–0.3 |
| 3 | `03-file-based-routing.js` | `file-based-routing` | File-Based Routing & Special Files | Routing & Navigation | 14 menit | 1.1 |
| 4 | `04-nested-dynamic-routes.js` | `nested-dynamic-routes` | Nested Routes & Dynamic Routes | Routing & Navigation | 15 menit | 1.2–1.3 |
| 5 | `05-navigasi-route-groups.js` | `navigasi-route-groups` | Navigation, Programmatic Routing & Route Groups | Routing & Navigation | 14 menit | 1.4–1.5 |
| 6 | `06-parallel-intercepting-routes.js` | `parallel-intercepting-routes` | Parallel & Intercepting Routes (Modal Navigation) | Routing & Navigation | 13 menit | 1.6 |
| 7 | `07-server-client-components.js` | `server-client-components` | Server Components & Client Components | Rendering | 16 menit | 2.1–2.3 |
| 8 | `08-hydration-strategi-rendering.js` | `hydration-strategi-rendering` | Hydration & Strategi Rendering (CSR/SSR/SSG/ISR) | Rendering | 16 menit | 2.4–2.5 |
| 9 | `09-suspense-streaming.js` | `suspense-streaming` | Suspense, Streaming & Loading UI | Rendering | 14 menit | 2.5, 3.5 |
| 10 | `10-data-fetching.js` | `data-fetching` | Data Fetching: Server, Client & Pola Request | Data Fetching & Mutation | 15 menit | 3.1–3.2 |
| 11 | `11-caching-revalidation.js` | `caching-revalidation` | Caching & Revalidation | Data Fetching & Mutation | 16 menit | 3.3–3.4 |
| 12 | `12-mutasi-data.js` | `mutasi-data` | Data Mutation: Form, Validasi & Redirect | Data Fetching & Mutation | 14 menit | 3.6 |
| 13 | `13-route-handlers.js` | `route-handlers` | Route Handlers & REST API | Backend | 15 menit | 4.1–4.2 |
| 14 | `14-middleware-upload.js` | `middleware-upload` | Middleware, File Upload & Arsitektur Backend | Backend | 14 menit | 4.3, 4.5–4.6 |
| 15 | `15-server-actions.js` | `server-actions` | Server Actions Lengkap & Keamanannya | Backend | 16 menit | 4.4, 6.4 |
| 16 | `16-database-orm.js` | `database-orm` | Database & ORM: Prisma dan Drizzle | Database & Autentikasi | 16 menit | 5.1 |
| 17 | `17-authentication.js` | `authentication` | Authentication: Session, JWT & Cookie | Database & Autentikasi | 16 menit | 5.2–5.3 |
| 18 | `18-authorization-security.js` | `authorization-security` | Authorization (RBAC) & Security | Database & Autentikasi | 15 menit | 5.4–5.5 |
| 19 | `19-seo-metadata.js` | `seo-metadata` | SEO: Metadata API, Sitemap & Structured Data | Advanced | 14 menit | 6.7 |
| 20 | `20-optimasi-media-js.js` | `optimasi-media-js` | Optimasi Media, Font & JavaScript | Advanced | 14 menit | 6.8–6.9 |
| 21 | `21-optimistic-ui-i18n.js` | `optimistic-ui-i18n` | Optimistic UI & Internationalization (i18n) | Advanced | 13 menit | 6.5–6.6 |
| 22 | `22-performance-web-vitals.js` | `performance-web-vitals` | Performance & Core Web Vitals | Performa & Pengujian | 14 menit | 7.1–7.2 |
| 23 | `23-testing-monitoring.js` | `testing-monitoring` | Testing, Error Handling & Monitoring | Performa & Pengujian | 15 menit | 7.3–7.5 |
| 24 | `24-deployment-production.js` | `deployment-production` | Deployment & Production (Vercel, Docker, VPS) | Deployment | 15 menit | 8.1–8.5 |
| 25 | `25-final-project-employee.js` | `final-project-employee` | Proyek Akhir: Employee Management System | Proyek Akhir | 20 menit | 9 |

Kuis terpisah: `content/nextjs/quiz-questions.js` — **40 soal**, id `nx01` … `nx40`.

Sebaran kuis per tahap:

- `nx01`–`nx04` = Tahap 0 Fundamental · `nx05`–`nx08` = Tahap 1 Routing
- `nx09`–`nx12` = Tahap 2 Rendering · `nx13`–`nx16` = Tahap 3 Data
- `nx17`–`nx20` = Tahap 4 Backend · `nx21`–`nx24` = Tahap 5 Database/Auth/Security
- `nx25`–`nx30` = Tahap 6 Advanced · `nx31`–`nx34` = Tahap 7 Performa/Testing
- `nx35`–`nx38` = Tahap 8 Deployment · `nx39`–`nx40` = Tahap 9 Proyek Akhir

Catatan: materi Tahap 6 (Advanced) terdistribusi ke pelajaran 06, 08, 09, 11, 15, 19, 20, 21 — tidak perlu pelajaran terpisah.

---

## 2. Struktur file pelajaran (WAJIB)

```js
/* ============================================================
   Pelajaran Next.js — 01: <Judul>
   ============================================================ */
'use strict';

window.NEXTJS_LESSONS = window.NEXTJS_LESSONS || [];

window.NEXTJS_LESSONS.push({
  id: '<id persis tabel>',
  title: '<judul>',
  chapter: '<chapter persis tabel>',
  duration: '<N> menit',
  intro: [ '<paragraf 1>', '<paragraf 2>', '<paragraf 3>' ],   // tepat 3
  objectives: [ ... ],                                          // tepat 4
  sections: [ ... ],
  recap: [ ... ]                                                // tepat 4
});
```

Aturan `sections` (dicek otomatis oleh `tests/smoke.js`):

1. **Minimal 4 tipe berbeda** dari `text`, `example`, `tip`, `warn`, `live`, `vocab`.
2. **Wajib ada tepat SATU** section `text` yang memuat figur:
   `<figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 <tinggi>" width="760" role="img" aria-label="...">...</svg></div><figcaption class="fig-cap"><b>Gambar X.Y</b> — ...</figcaption></figure>`
   - Kelas SVG pakai konvensi yang sudah ada: `u-hd`, `u-box`, `u-hl`, `u-title`, `u-sub`, `u-lbl`, `u-text`, `u-line`, `u-dash`, panah `marker-end="url(#u-arrow)"`.
   - Panah `u-arrow` sudah didefinisikan global di `index.html` (tidak perlu didefinisikan ulang).
3. **Wajib ada** section `vocab` dengan `items` array pasangan `[istilah, penjelasan]` — minimal **6** item.
4. **Wajib ada** minimal satu `tip` DAN minimal satu `warn`
   (`warn` = kesalahan umum/jebakan pemula, `tip` = strategi praktik).
5. **Wajib ada** minimal 3 section `example` dengan bentuk:
   ```js
   {
     type: 'example',
     title: '...',
     lang: 'typescript' | 'tsx' | 'bash' | 'json' | 'text' | 'yaml' | 'sql' | 'http' | 'css' | 'html' | 'xml' | 'markdown',
     output: false,
     code: `...`,
     explain: [ '...', '...', '...' ]   // minimal 3
   }
   ```
   - `output` **harus `false`** (kode Next.js berjalan di server, tidak bisa dieksekusi browser).
   - `code` **tidak boleh** mengandung tanda kutip balik (`` ` ``) maupun `${`.
6. **Wajib ada tepat SATU** section `live` (latihan simulasi HTML interaktif):
   ```js
   {
     type: 'live',
     title: '...',
     lang: 'html',
     initial: `<!DOCTYPE html> ... </html>`,
     hint: 'Arahan singkat bagi pembaca untuk mencoba.'
   }
   ```
   - `initial` diawali `<!DOCTYPE html>` dan berisi dokumen HTML lengkap (ada `<style>`, ada `<script>` bila perlu).
   - Di dalam `initial` **dilarang** memakai tanda kutip balik maupun `${`. Jangan pakai escape `\n` di dalam kode JavaScript iframe — tulis string multi-baris apa adanya atau gabung dengan `'a' + 'b'`.
   - Simulasi harus benar-benar bisa diklik dan menggambarkan konsep pelajaran (bukan teks statis).
7. Ditutup dengan section `text` **Latihan** (`<h3>Latihan</h3><ol>...`) berisi 3–4 butir, dan **wajib memuat kata `Checkpoint`**.

Field HTML (`html`, `text`, `explain`, `intro`, `objectives`, `recap`):

- Boleh memakai template literal (backtick) sebagai pembungkus, tetapi **isi** string tidak boleh memuat `` ` `` atau `${`.
- Tag yang didukung renderer: `<h3>`, `<p>`, `<ul>/<ol>/<li>`, `<table>`, `<b>/<i>/<code>`, `<blockquote style="border-left:3px solid var(--accent);padding-left:12px;margin:12px 0">`.
- **recap** 4 poin ringkas ber-`<b>`.

---

## 3. Gaya penulisan

- Bahasa Indonesia, akrab dan konkret, konsisten memakai **kamu** (bukan "Anda").
- Tiap pelajaran dibuka dengan **analogi** di `intro` (lihat `content/graphql/01-pengenalan-graphql.js`).
- Jangan menghafal API — jelaskan *kenapa*, lalu *buktikan dengan contoh & simulasi*.
- Asumsi pembaca sudah paham dasar React (component, props, state, hooks, JSX) — **jelaskan React dari sudut Next.js**, jangan ulang materi React dari nol.
- Perhatikan **versi**: contoh memakai pola App Router Next.js 15/16 (mis. `params` dan `searchParams` adalah `Promise` yang harus di-`await`, ada catatan bila perilaku berubah antarversi — terutama caching & middleware/proxy).
- Selalu sebut **Checkpoint** ala roadmap di bagian latihan.
- Contoh kode konkret & benar secara sintaks, bukan potongan pseudo-code.

## 4. Cakupan isi per pelajaran

Ikuti roadmap apa adanya:

1. **Pengenalan Next.js** — apa itu Next.js, React framework vs library, framework vs library, tabel React vs Next.js (routing, rendering, SEO, backend, bundling), kapan pakai Next.js, kelebihan frontend & fullstack, ekosistem (Vercel, Tailwind, Prisma, Auth.js), App Router vs Pages Router, sejarah singkat & versi.
2. **Instalasi & Setup** — Node.js/npm, `npx create-next-app@latest`, pilihan instalasi (TypeScript, ESLint, Tailwind, `src/`, App Router, Turbopack), struktur folder awal, perintah `dev/build/start/lint`, `next.config.ts`, `tsconfig.json`, `package.json`, environment variables `.env.local`, `NEXT_PUBLIC_`, development vs production, mini project Personal Profile (homepage, profile, skills, projects, contact, responsive).
3. **File-Based Routing** — filesystem routing, folder sebagai route, `page.tsx`, `layout.tsx` (+ root layout wajib), `template.tsx`, `loading.tsx`, `error.tsx`, `not-found.tsx`, `global-error.tsx`, segment tree, tabel special files, peta folder → URL.
4. **Nested & Dynamic Routes** — nested routing, nested & shared layout, layout inheritance/persistence, dynamic segment `[id]`, `[slug]`, catch-all `[...slug]`, optional catch-all `[[...slug]]`, membaca `params` (di-`await`, Next 15+), `searchParams`, `generateStaticParams`, tabel pola URL.
5. **Navigation & Route Groups** — `<Link>` vs `<a>`, `useRouter`, `usePathname`, `useSearchParams`, `useParams`, programmatic navigation (`push`, `replace`, `back`), `redirect`/`permanentRedirect`, loading state navigasi, prefetch, Route Groups `(group)` untuk memisahkan layout & mengelompokkan fitur.
6. **Parallel & Intercepting Routes** — slot `@folder`, `default.tsx`, Intercepting Routes `(.)`, `(..)`, `(..)(..)`, modal navigation, contextual navigation, multi-view interface.
7. **Server & Client Components** — directive `"use client"`, kapan Client Component (state, hooks, event, browser API), hydration singgung, Server Component default di App Router, akses database/server-only, tabel perbandingan, strategi meminimalkan `"use client"`, composition (server parent → client child), batasan Server Component.
8. **Hydration & Strategi Rendering** — SSR HTML → hydration → mismatch (date/time, random, browser-only, conditional), CSR, SSR, SSG, ISR, streaming SSR, dynamic vs static rendering, tabel perbandingan (loading, network request, SEO, performance, server workload, UX), cara memantau (view source, header, build output), `cookies()`/`headers()` memaksa dynamic.
9. **Suspense & Streaming** — `loading.tsx` = Suspense boundary otomatis, React `Suspense`, streaming rendering, partial rendering, skeleton loading, loading per bagian independen, waterfall vs streaming, praktik menyusun boundary.
10. **Data Fetching** — fetch di Server Component (async), fetch di Client Component, REST API integration, error handling (`try/catch` + `error.tsx`), loading state, sequential vs parallel `Promise.all()`, dependent data fetching, waterfalls, streaming data, opsi `fetch` (`next: { revalidate, tags }`).
11. **Caching & Revalidation** — konsep cache 4 lapis (Request Memoization, Data Cache, Full Route Cache, Client Router Cache), cache key, invalidation, time-based `revalidate`, on-demand `revalidatePath` & `revalidateTag`, cache tags, data freshness, catatan perubahan default antarversi Next.js.
12. **Data Mutation** — form submission, perkenalan Server Actions, `FormData`, validasi data, mutasi database, error handling, success response, `redirect()` setelah submit, revalidation setelah mutasi, `useActionState` (pending/error state).
13. **Route Handlers & REST API** — `route.ts`, HTTP GET/POST/PUT/PATCH/DELETE/OPTIONS/HEAD, `Request`/`NextRequest`/`NextResponse`, JSON response, status code, headers, cookies, query parameters, route dynamic, REST API design (resource routing, endpoint structure, pagination, filtering, sorting, search, error response standar, versioning).
14. **Middleware, Upload & Arsitektur Backend** — middleware/proxy (catatan: nama & mekanisme berkembang antarversi — `middleware.ts` atau pendekatan `proxy.ts`; periksa dokumentasi versi yang dipakai), request interception, redirect/rewrite, auth check, matcher, cookie/headers, file upload via `FormData` (validasi ukuran, MIME, storage lokal vs S3), struktur folder backend berlapis (`lib/`, `services/`, `repositories/`, `schemas/`), separation of concerns, service & repository pattern, error handling architecture.
15. **Server Actions Lengkap** — `"use server"`, form action, action arguments, `FormData`, tabel Server Action vs Route Handler, validasi, error handling, redirect, revalidation, **security** (authorization, origin/CSRF, validasi input, jangan percaya input client), composition & reusable actions, `useActionState`, pending state, concurrent mutations.
16. **Database & ORM** — koneksi database dari Next.js, environment database, connection pooling, ORM (Prisma & Drizzle — tabel perbandingan), SQL fundamentals, migration, schema, seed data, CRUD, transaction, relationship (1-1, 1-many, many-many), pilihan PostgreSQL/MariaDB/MySQL.
17. **Authentication** — authentication vs authorization, login/logout/register, session vs JWT, cookie-based auth, HttpOnly/Secure/SameSite cookie, password hashing, password reset, email verification, OAuth/social login, library (Auth.js, Better Auth, custom) — fokus memahami flow, bukan sekadar instalasi.
18. **Authorization & Security** — RBAC (role ADMIN/MANAGER/USER), permission-based access, resource access, route protection (middleware + layout), server-side authorization, protecting Server Actions & Route Handlers, XSS, CSRF, SQL Injection, rate limiting, input validation, output sanitization, secret management, secure headers, CORS, cookie security, file upload security, API protection.
19. **SEO** — Metadata API, static `metadata`, dynamic `generateMetadata`, title template, description, Open Graph, Twitter cards, canonical, robots, `sitemap.ts`, `robots.ts`, structured data JSON-LD, viewport/icons.
20. **Optimasi Media & JavaScript** — `next/image` (responsive, sizes, priority, lazy loading, remote patterns, blur placeholder), `next/font` (font optimization, local/Google font), dynamic import, code splitting, tree shaking, bundle analyzer, dependency/import optimization.
21. **Optimistic UI & i18n** — alur optimistic (klik → UI langsung → request → server simpan → rollback bila gagal), `useOptimistic`, pending state, error handling, sinkronisasi; i18n: multi-language, locale routing (`/id`, `/en`, `/ja`), translation dictionary, localization tanggal/mata uang, RTL, pendekatan (middleware locale detection / library next-intl).
22. **Performance & Core Web Vitals** — LCP, CLS, INP, TTFB, server response time, bundle size, network waterfall, query performance, image/font optimization, caching, rendering performance; tools: Lighthouse, Chrome DevTools, React DevTools, Network/Performance tab, bundle analyzer, Web Vitals monitoring.
23. **Testing, Error Handling & Monitoring** — unit/component/integration/API/E2E testing, mocking, test Server Actions & Route Handlers; tools: Vitest, Jest, React Testing Library, Playwright, Cypress (tabel); `error.tsx`, `global-error.tsx`, error boundary, logging, server logging, error tracking (Sentry/OpenTelemetry), production debugging; reliability: retry, timeout, graceful failure, fallback UI, resilience patterns.
24. **Deployment & Production** — development vs production, `next build`/`next start`, build output & errors, environment variables produksi; Vercel; Docker (Dockerfile multi-stage, `output: 'standalone'`, image, container, compose, health check); VPS + Nginx reverse proxy, HTTPS/SSL, domain/DNS/CDN, CI/CD GitHub Actions, rollback; self-hosting (Node server, static export, standalone), arsitektur deploy.
25. **Proyek Akhir Employee Management System** — 4 pilihan final project, rekomendasi EMS, peta modul (Authentication, Dashboard, Employees, Departments, User Management, Reports), tabel technical requirements (App Router, TypeScript, Tailwind, PostgreSQL/MariaDB, Prisma/Drizzle, Auth.js/Better Auth, Route Handlers, Server Actions, Zod, Vitest+Playwright, Docker+VPS+Nginx), struktur project `src/` yang direkomendasikan, urutan milestone, checklist kompetensi & jadwal 16 minggu, kriteria "mahir".

---

## 5. Kuis (`quiz-questions.js`)

```js
window.NEXTJS_QUIZ_POOL = window.NEXTJS_QUIZ_POOL || [];

window.NEXTJS_QUIZ_POOL.push(
  { id: 'nx01', q: '...', options: [4 opsi], answer: <0-3>, explain: '...' },
  ... 40 soal ...   // nx01 … nx40
);
```

- Sebaran per tahap sesuai §1.
- Sebar `answer` **tepat 10 soal** per indeks 0, 1, 2, dan 3; `explain` menjelaskan *kenapa* jawaban benar.
- Opsi distractor harus masuk akal (keliruan konsep yang umum), bukan lelucon.

## 6. Registrasi (dikerjakan setelah file pelajaran ada)

- [ ] `js/content.js` — entry `nextjs` + daftar `return { ... }`.
- [ ] `index.html` — `<script>` 26 file (quiz dulu, lalu 01–25) sebelum `js/content.js`.
- [ ] `tests/smoke.js` — daftar `order` + blok pemeriksaan bab Next.js.
- [ ] `assets/logos/nextjs.svg`.
- [ ] `README.md` dan `info.md` — deskripsi bab baru.

## 7. Validasi sebelum selesai

```bash
for f in content/nextjs/*.js; do node --check "$f"; done
node tests/smoke.js
```

Kedua perintah harus lulus 100%.
