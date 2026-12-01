# Perencanaan Bab: Nuxt.js

Dokumen ini adalah panduan penulisan materi **Nuxt.js** untuk aplikasi tutorial di
`/Volumes/Asep/Youtube/tutorial`, sebagai lanjutan bab Vue.js dan Next.js.
Sumber utama: `roadmap-belajar-nuxt.md` (wajib diikuti penuh).

---

## 1. Ringkasan & tujuan

- **Jumlah pelajaran**: **26 file** di `content/nuxt/` +  file kuis `quiz-questions.js`.
- **Kuis**: 40 soal bernama `nu01`…`nu40`.
- **Tujuan**: pembaca yang sudah paham Vue 3 (dan/atau Next.js) bisa membangun
  aplikasi Nuxt 4 full-stack — file-based routing, SSR/hybrid rendering, SEO,
  server routes Nitro, autentikasi, testing, sampai deploy — hanya dengan
  Nuxt dan Vue.
- **Cakupan Nuxt**: **Nuxt 4.x (rilis terbaru 4.7.0, Nov 2026)**, Vue 3,
  Nitro, Vite, `app/` directory structure, auto-imports,
  `useFetch`/`useAsyncData`, `useState`, `routeRules`, Unhead.

---

## 2. Sumber rujukan

- `roadmap-belajar-nuxt.md` — 12 level roadmap, **wajib diikuti penuh**.
- Dokumentasi resmi: `https://nuxt.com/docs/4.x/` (installation, routing,
  directory-structure, data-fetching, state-management, rendering,
  seo-meta, server, error-handling, deployment).
- Pola yang ditiru: `content/nextjs/` (struktur chapter & gaya), `content/vuejs/`
  (kedalaman & jumlah `vocab`/`example`).

---

## 3. Struktur file & spesifikasi teknis

Setiap file pelajaran **hanya berisi data**, tanpa manipulasi DOM/fetch:

```js
'use strict';

window.NUXT_LESSONS = window.NUXT_LESSONS || [];

window.NUXT_LESSONS.push({
  id: 'pengenalan-nuxt',
  title: 'Pengenalan Nuxt: Vue Framework Full-Stack',
  chapter: 'Fondasi',
  duration: '18 menit',
  intro: [ /* tepat 3 paragraf */ ],
  objectives: [ /* tepat 4 poin */ ],
  sections: [ /* array section */ ],
  recap: [ /* tepat 4 poin */ ]
});
```

### Field wajib

| Field | Ketentuan |
|---|---|
| `id` | unik, kebab-case, tanpa angka depan |
| `title` | judul informatif, 4–12 kata |
| `chapter` | salah satu dari daftar di §4 |
| `duration` | cocok regex `/^\d+ menit$/` (mis. `'18 menit'`) |
| `intro` | tepat **3** paragraf |
| `objectives` | tepat **4** poin |
| `sections` | minimal 8 section, rata-rata 10–14 |
| `recap` | tepat **4** poin |

### Jenis `sections` yang dirender aplikasi (hanya 6)

1. **`text`** — `{ type:'text', html:'…' }` · minimal 1 berisi `<h3>Latihan</h3>`.
   Boleh memuat `<p>`, `<ul>`, `<table>`, `<code>`, `<strong>`, dan
   `<figure class="fig">` berisi SVG (lihat §3.4).
2. **`example`** — `{ type:'example', title, lang, code, explain:[1–3 kalimat], output:false }`
   · minimal **3** per pelajaran · `output` **wajib `false`**.
3. **`live`** — `{ type:'live', title, lang:'html', code:'<!DOCTYPE html>…', hint }`
   · tepat **1** per pelajaran (boleh 2) · **wajib** dimulai `<!DOCTYPE html>`,
   **tanpa** resource eksternal (no CDN/font daring), jalan offline di iframe sandbox,
   `hint` satu kalimat ajakan.
4. **`tip`** — `{ type:'tip', html }` · catatan baik/praktik.
5. **`warn`** — `{ type:'warn', html }` · peringatan jebakan umum · minimal 1 per pelajaran.
6. **`vocab`** — `{ type:'vocab', title, items:[8–10 istilah] }` · tepat **1**
   per pelajaran, ditempatkan sebelum `<h3>Latihan</h3>` (zona terakhir).

> Section di luar keenam tipe itu **tidak dirender** oleh `js/app.js`.
> Simulasi `website` (seperti di Next.js) hanya boleh ada **di dalam string `code`**.

### 3.1 Aturan `example`

- `lang`: `vue` (SFC), `html`, `javascript`, `typescript`, `json`, `css`, `bash`, `text`.
- Kode akurat untuk Nuxt 4: `<script setup>`, auto-import (tanpa `import ref`),
  `<NuxtPage/>`, `<NuxtLayout/>`, `definePageMeta`, `useFetch`, `useState`,
  `defineEventHandler`, `defineNuxtConfig`.
- Selalu sertakan konteks file: `<!-- app/pages/index.vue -->`,
  `# server/api/hello.ts`, `// nuxt.config.ts`, ` ```bash `.
- **Jangan** menulis `import { ref } from 'vue'` kecuali sedang membahas
  auto-import — justru itu sering jadi poin penjelasan.
- `explain` menjelaskan *mengapa*/*apa yang terjadi*, bukan mengulang kode.

### 3.2 Aturan `live`

- Vanilla HTML/CSS/JS yang **mensimulasikan perilaku Nuxt** yang dibahas
  (mis. simulasi perpindahan route, loading skeleton, toggle SSR/CSR,
  checklist prerender, urutan hidrasi, guard middleware).
- Sistem UI sederhana: tombol/chip, teks status, indikator "X dari Y sudah dicoba"
  seperti `content/nextjs/01-pengenalan-nextjs.js`.

### 3.3 Pemakaian kata

- Hindari "kamu" lebih dari 10× per pelajaran; variasi "kita", "pembaca".
- Istilah teknis tetap bahasa Inggris; kalimat dan penjelasan Bahasa Indonesia baku.

### 3.4 Figur SVG (di dalam `sections` `text`)

- Bentuk: `<figure class="fig"><svg viewBox="0 0 640 300" …>…</svg><figcaption>…</figcaption></figure>`
- **Minimal 4 pelajaran** memuat figur; disarankan untuk topik arsitektur:
  `03` (struktur direktori), `16` (alur universal rendering), `19` (arsitektur Nitro),
  `21` (alur autentikasi).
- SVG offline (fill/stroke hex, tanpa `<image href="http…">`), teks di dalam SVG
  memakai `<text>` berukuran ≥11px dan kontras jelas.

---

## 4. Chapter (field `chapter`)

| Chapter | Pelajaran |
|---|---|
| `Fondasi` | 01–05 |
| `Routing & Navigasi` | 06–08 |
| `Layout & Middleware` | 09–11 |
| `Data Fetching & State` | 12–15 |
| `Rendering & SEO` | 16–18 |
| `Server & API` | 19–20 |
| `Autentikasi` | 21–22 |
| `Kualitas & Optimasi` | 23–24 |
| `Deployment & Proyek` | 25–26 |

---

## 5. Daftar 26 pelajaran (judul, file, cakupan)

1. **`01-pengenalan-nuxt.js`** · id `pengenalan-nuxt` · *Pengenalan Nuxt: Vue Framework Full-Stack* — roadmap Level 1: apa itu Nuxt, kenapa Vue saja tidak cukup untuk aplikasi besar, universal rendering vs SPA, SSR/SSG/ISR, ekosistem (Nitro, Unhead, UnJS, Vue 3), Nuxt 3 → 4, perbandingan singkat Nuxt vs Next.js vs Vue MPA, kapan memilih Nuxt.
2. **`02-setup-project-nuxt.js`** · id `setup-project-nuxt` · *Setup Project: create-nuxt & Struktur Nuxt 4* — Level 1: prasyarat Node 22 LTS, `npm create nuxt@latest`, pilihan template, dev server & port 3000, `nuxt.config.ts`, scripts (`dev`, `build`, `preview`, `generate`, `prepare`), `.nuxt/` vs `dist/`, Nuxt DevTools, TypeScript bawaan.
3. **`03-struktur-direktori.js`** · id `struktur-direktori` · *Struktur Direktori Nuxt 4 & `app/` Directory* — Level 1: layout root Nuxt 4 (`app/`, `server/`, `public/`, `shared/`, `modules/`), `app/app.vue`, `components/`, `composables/`, `utils/`, `pages/`, `layouts/`, `plugins/`, `middleware/`, alias `~` `@` `#`, kompatibilitas Nuxt 3 → 4 (`srcDir`, `compatibilityDate`), figur ilustrasi tree struktur.
4. **`04-auto-imports.js`** · id `auto-imports` · *Auto-Import, Komposabel & Utilitas* — Level 1: cara Nuxt auto-import component/composable/utils/Vue API, `components/` scan + prefix folder, `composables/` berbasis nama file, `utils/`, cara menonaktifkan/mengecualikan, tree-shaking, konsekuensi tiping di IDE, kapan harus import manual.
5. **`05-fondasi-vue-untuk-nuxt.js`** · id `fondasi-vue-untuk-nuxt` · *Fondasi Vue 3 untuk Nuxt* — Level 1: `<script setup>`, ref/reactive/computed/watch, props & emits, `v-model`, slots, lifecycle, template ref; penyesuaian komponen Vue biasa agar dipakai di Nuxt (tanpa `main.js`, tanpa `Vue.use`), memindahkan komponen Vue ke `app/components/`.
6. **`06-file-based-routing.js`** · id `file-based-routing` · *File-Based Routing* — Level 2: `app/pages/` → route, `app.vue` wajib berisi `<NuxtPage/>`, root route `/`, index/nested path, `definePageMeta` (title, alias, `layout`), route nama otomatis, dinonaktifkan bila `pages/` tidak ada, code-splitting per route, tabel pemetaan file ↔ URL.
7. **`07-dynamic-nested-routes.js`** · id `dynamic-nested-routes` · *Dynamic & Nested Routes* — Level 2: folder `[...]` vs `[[...]]` (catch-all & optional), param tunggal `[id]`, segmen ganda, route `children` otomatis lewat subfolder, `route.params` via `useRoute()`, named views bila perlu, kasus konflik route, tabel pola nama file.
8. **`08-navigasi-route-param.js`** · id `navigasi-route-param` · *Navigasi & Route Parameters* — Level 2: `<NuxtLink>`, `navigateTo()`, query & hash, `useRoute()` reaktif, `router.push/replace`, `scrollBehavior`, 404 dengan `app/error.vue` atau `throw createError`, navigasi programmatic setelah submit, **Mini Project: Katalog Produk** (list → detail → filter query).
9. **`09-layouts.js`** · id `layouts` · *Layouts & Struktur Halaman* — Level 3: `app/layouts/default.vue`, `<NuxtLayout/>`, memilih layout via `definePageMeta`, layout bersarang (`app/layouts/`), `<slot/>`, layout kosong untuk landing/auth, membandingkan layout vs component wrapper.
10. **`10-route-middleware.js`** · id `route-middleware` · *Route Middleware* — Level 3: global `app/middleware/`, `defineNuxtRouteMiddleware`, `to`/`from`, `navigateTo`, middleware per halaman lewat `definePageMeta({ middleware })`, `middleware: false`, pola proteksi route, pola log/role check, urutan eksekusi middleware → page.
11. **`11-error-loading.js`** · id `error-loading` · *Error & Loading Handling* — Level 3: `app/error.vue`, `clearError`, `createError({ statusCode, statusMessage })`, `app.vue` + `<NuxtLoadingIndicator/>`, `<NuxtErrorBoundary>`, menangani error async di halaman, error 404 vs 500, streaming/suspense.
12. **`12-data-fetching.js`** · id `data-fetching` · *Data Fetching: useFetch & useAsyncData* — Level 4: `useFetch`, `useAsyncData`, `$fetch`, perbedaan & kapan memakai mana, key, `pick`, `watch`, server + client tanpa double-fetch, `pending`/`error`/`refresh`, lazy option, polling/immediate, SSR payload.
13. **`13-mutation-form.js`** · id `mutation-form` · *Mutation, Form & Validasi* — Level 4: submit form ke server route, `useState` untuk loading/error, validasi client + server, optimistic update, invalidation lewat `refreshNuxtData`/`useAsyncData` key, redirect setelah sukses, `<form>` + `@submit.prevent`, penanganan error validasi per field.
14. **`14-state-nuxt.js`** · id `state-nuxt` · *State Management: useState & Composables* — Level 4: `useState` sebagai `ref` SSR-friendly, kunci unik, serialisasi JSON (larangan fungsi/class), membuat composable `useXxx` di `app/composables/`, state global vs lokal, kapan pindah ke Pinia, shallowRef/readOnly, pola `useCart`.
15. **`15-pinia-nuxt.js`** · id `pinia-nuxt` · *Integrasi Pinia di Nuxt* — Level 4: module `@pinia/nuxt`, setup store, `storeToRefs`, `useState` vs Pinia, persist state & SSR aman, plugin & middleware yang membaca store, Devtools, contoh auth + cart store.
16. **`16-rendering-modes.js`** · id `rendering-modes` · *Universal, Client-Side & Hybrid Rendering* — Level 5: universal (SSR) vs CSR, hydration & hydration mismatch, `ssr: false`, `routeRules` (`ssr`, `prerender`, `swr`, `isr`, `cache`), kapan memilih tiap mode, figur diagram alur request → render → hydrate, trade-off TTFB vs interaktif.
17. **`17-prerendering-ssg.js`** · id `prerendering-ssg` · *Prerendering, SSG & ISR* — Level 5: `nuxt generate`, `routeRules: { '/tentang': { prerender: true } }`, `nitro.prerender` & `crawlLinks`, hasil `dist/`, ISR/`swr` per route, kapan prerender vs SSR dinamis, kecepatan build vs freshness, prerender sitemap/robots.
18. **`18-seo-meta.js`** · id `seo-meta` · *SEO & Meta Tags* — Level 5: Unhead, `useHead`, `useSeoMeta`, `app.head` di `nuxt.config`, title template, og/twitter card, canonical & hreflang, structured data JSON-LD, meta per halaman via `definePageMeta`, prerender untuk crawler, `NuxtRouteAnnouncer`.
19. **`19-server-routes.js`** · id `server-routes` · *Server Routes & API* — Level 6: `server/api/` → `/api/*`, `defineEventHandler`, `readBody`/`getQuery`/`getRouterParams`, `setResponseStatus`, `sendRedirect`, `createError`, tipe balikan via `h3`, error handling & validasi, konsumsi `$fetch` dari halaman, figur arsitektur Nitro.
20. **`20-server-middleware.js`** · id `server-middleware` · *Server Middleware, Utils & Plugins* — Level 6: `server/middleware/`, `server/plugins/`, `server/utils/`, shared utils di `shared/`, `useRequestHeaders`, runtime config (`runtimeConfig` + `NUXT_` env), cookies via `setCookie`/`getCookie`, keamanan (jangan taruh secret di `public`), menjalankan kode di server saat build.
21. **`21-autentikasi-session.js`** · id `autentikasi-session` · *Autentikasi Berbasis Sesi* — Level 7: alur login → session cookie httpOnly, server route login/logout/me, hash password (bcrypt scrypt/bun), `setCookie` httpOnly + sameSite, `useFetch('/api/me')`, proteksi route dengan middleware, logout & anti-cache, figur diagram alur sesi.
22. **`22-oauth-jwt.js`** · id `oauth-jwt` · *OAuth, JWT & Proteksi Route* — Level 7: Bearer token vs cookie, JWT sign/verify, penyimpanan token di cookie vs `useState`, OAuth alur authorization code (Google/GitHub) dengan server route callback, role-based middleware, `navigateTo(..., { replace: true })`, pola integrate 3rd-party auth provider, catatan keamanan XSS/CSRF.
23. **`23-performance.js`** · id `performance` · *Web Workers & Optimasi Performa* — Level 8: memindahkan komputasi berat ke Web Worker dari dalam Nuxt (`new Worker`, `public/` worker, kirim hasil via `postMessage`), lazy hydration (`lazy`/`hydrate-on-visible`/`hydrate-on-idle`), islands/experimental server components, code splitting per route, transfer payload, `nuxt analyze`, tree shaking & kompresi, caching (`swr`/`isr`), `useRequestEvent` untuk data performa, studi kasus daftar besar.
24. **`24-testing.js`** · id `testing` · *Testing: Vitest & Playwright* — Level 8: setup `@nuxt/test-utils`, unit test util & composable dengan Vitest, `mountSuspended` untuk komponen Nuxt, `mockNuxtImport`, e2e dengan Playwright (login flow, navigasi), SSR test, coverage, `npm run test:unit` / `test:e2e`.
25. **`25-deployment.js`** · id `deployment` · *Deployment: Node, Static & Cloud* — Level 9–11: `node .output/server/index.mjs` (Node server), `nuxt generate` (static/CDN), preset Nitro (Vercel, Netlify, Cloudflare Workers, GitHub Pages), env & runtime config di production, build command & output directory per platform, Docker singkat, checklist rilis, `.env` + `runtimeConfig` public/private.
26. **`26-project-akhir.js`** · id `project-akhir` · *Proyek Akhir: Katalog + Dashboard Nuxt* — Level 12 (Capstone): perancangan fitur, struktur folder, layout & routing lengkap, server routes + data store, fetch & state UI, auth cookie + middleware, SEO per halaman, prerender halaman statis, testing singkat, deploy & checklist rilis.

> **Catatan cakupan roadmap**: level 8 (Advanced: middleware, performance,
> workers), level 9–11 (testing, deploy), level 12 (capstone) dipadatkan ke
> pelajaran 19–26 agar jumlah file tetap 26 dan tiap file tetap 300–460 baris.

---

## 6. Gaya bahasa & mutu

- Bahasa Indonesia baku, akrab, langsung ke praktek; gaya `content/nextjs/`.
- Setiap konsep disertai **contoh kode konkret** + **penjelasan konsekuensinya**.
- Gunakan tabel perbandingan (`useFetch` vs `useAsyncData`, SSR vs CSR,
  `useState` vs Pinia, cookie vs localStorage, prerender vs SSR).
- Jangan menyebut "kamu" lebih dari 10× per pelajaran.
- Sebut versi: **Nuxt 4.x**, **Vue 3.5+**, **Nitro**, **Vite**, **Node 22 LTS**.
- Dokumen resmi dirujuk di teks bila relevan: `nuxt.com/docs`, `unjs.io`,
  `vuejs.org`, `vitest.dev`, `playwright.dev`.
- Tidak ada HTML rusak; `&` ditulis `&` di dalam teks; `<`/`>` di dalam kode
  ditulis apa adanya (di-escape aplikasi).
- **Jangan** mengakses/mengubah file di luar daftar tugas; pendaftaran dilakukan
  pengelola (lihat §9).

---

## 7. Spesifikasi kuis — `content/nuxt/quiz-questions.js`

```js
/* ============================================================
   Soal kuis Nuxt — 40 soal (nu01–nu40)
   Sebaran: nu01–nu08 = Fondasi · nu09–nu15 = Routing & Middleware
            nu16–nu23 = Data & State · nu24–nu29 = Rendering & SEO
            nu30–nu34 = Server & Auth · nu35–nu40 = Kualitas & Deploy
   Jawaban berputar sehingga tiap indeks 0,1,2,3 = tepat 10 soal.
   ============================================================ */
'use strict';

window.NUXT_QUIZ_POOL = window.NUXT_QUIZ_POOL || [];

window.NUXT_QUIZ_POOL.push(
  {
    id: 'nu01',
    q: 'Pertanyaan situasional…',
    options: [ 'benar', 'pengecoh 1', 'pengecoh 2', 'pengecoh 3' ],
    answer: 0,
    explain: 'Alasan singkat kenapa jawaban itu benar dan yang lain salah.'
  },
  ...
);
```

Aturan:

- **40 soal**, id `nu01`…`nu40` berurutan.
- `q` berupa skenario singkat (1–3 kalimat), bukan definisi hafalan.
- 4 opsi; satu benar, tiga pengecoh yang **masuk akal** (kesalahan konsep lazim).
- `answer` indeks jawaban benar; **tepat 10 soal** untuk indeks 0, 1, 2, dan 3.
- `explain` ditampilkan **tanpa di-escape** (sebagai HTML) → pakai entity
  `<`, `>`, `&` untuk `<`, `>`, `&`, dan `<b>`, `<code>` untuk penekanan.
- `options` **di-escape** aplikasi → tulis `<`, `>`, `"` apa adanya.
- Cakup 26 pelajaran (± 1–2 soal per pelajaran), porsi lebih besar pada inti:
  file-based routing, auto-import, `useFetch` vs `useAsyncData`, `useState`,
  `routeRules`/prerender, SSR & hydration, SEO `useSeoMeta`, server routes,
  runtime config, cookie auth, middleware, testing, deploy.

---

## 8. Checklist verifikasi (wajib dijalankan sebelum selesai)

```bash
node --check content/nuxt/01-pengenalan-nuxt.js   # dsb untuk tiap file
node tests/smoke.js
```

- [ ] File valid JavaScript (lolos `node --check`)
- [ ] `window.NUXT_LESSONS` diinisialisasi lalu `.push(...)` tepat satu objek per file
- [ ] `id`, `title`, `chapter`, `duration`, `intro` (3), `objectives` (4), `sections`, `recap` (4) lengkap
- [ ] `duration` cocok `/^\d+ menit$/`
- [ ] Tepat satu `live` (`lang:'html'`, mulai `<!DOCTYPE html>`, ada `hint`)
- [ ] Minimal 3 `example` dengan `output:false`
- [ ] Minimal 1 section `text` berisi `<h3>Latihan</h3>`
- [ ] Minimal 1 `warn`, `vocab` berisi 8–10 istilah
- [ ] Minimal 4 pelajaran memuat `<figure class="fig">` berisi SVG
- [ ] Tidak ada resource eksternal pada `live`/`example`
- [ ] Kuis 40 soal, id `nuNN`, 4 opsi, `answer` 0–3 (tepat 10 tiap indeks)
- [ ] `tests/smoke.js` lulus penuh

---

## 9. Pendaftaran (dilakukan pengelola)

1. `js/content.js` — tambah entry `nuxt:` (objek `t` + baris `return`).
2. `index.html` — tambah tag `<script>` untuk tiap file di `content/nuxt/`.
3. `tests/smoke.js` — daftar file ke array `order` + blok check gaya Svelte.
4. `assets/logos/nuxt.svg` — logo Nuxt (SVG).
5. `README.md` dan `info.md` — daftar bab & 26 pelajaran Nuxt.
