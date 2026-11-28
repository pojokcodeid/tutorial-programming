# Planning — Materi Tutorial Vue.js (di dalam aplikasi)

> Sumber utama: `roadmap-belajar-vue-js-0-sampai-mahir.md`
> Pola yang diikuti: `content/nextjs/` (25 pelajaran, 1 file per pelajaran) + `content/nextjs/quiz-questions.js`
> Target: tutorial baru **Vue.js — dari 0 sampai Mahir**, 27 pelajaran + 40 soal kuis.

---

## 1. Konvensi global

- Folder: `content/vuejs/`
- Global variabel pelajaran: `window.VUE_LESSONS`
- Global variabel kuis: `window.VUE_QUIZ_POOL`
- Nama file: `NN-topik.js` (dua digit) → `01-pengenalan-vue.js`, `02-setup-project-vue.js`, …, `27-project-akhir.js`
- Kuis: `quiz-questions.js` dengan id soal `vu01` … `vu40`
- Setiap file diawali:

```js
/* ============================================================
   Pelajaran Vue.js — 01: <Judul>
   ============================================================ */
'use strict';

window.VUE_LESSONS = window.VUE_LESSONS || [];

window.VUE_LESSONS.push({
  ...
});
```

- Id pelajaran bersifat **kekal** (tidak boleh diubah lagi setelah rilis) dan unik, mis. `pengenalan-vue`, `setup-project-vue`, …
- File **hanya** memuat data (push ke global) — tanpa `document`, tanpa `fetch`, tanpa akses DOM.

---

## 2. Skema satu pelajaran

```js
window.VUE_LESSONS.push({
  id: 'pengenalan-vue',                    // unik, huruf kecil, tanda minus
  title: 'Pengenalan Vue.js: Progressive Framework untuk UI',
  chapter: 'Fundamental',                  // lihat daftar chapter §4
  duration: '14 menit',                    // angka wajar, 10–18 menit
  intro: [                                 // 3 paragraf pembuka (string HTML inline: <b>, <i>, <code>)
    '...',
    '...',
    '...'
  ],
  objectives: [                            // 4 butir, diawali kata kerja bentuk jamak
    '...',
    '...',
    '...',
    '...'
  ],
  sections: [ /* lihat §3 */ ],
  recap: [                                 // 4 butir ringkasan
    '...',
    '...',
    '...',
    '...'
  ]
});
```

---

## 3. Jenis `sections` (hanya 6 jenis ini yang dirender aplikasi)

| `type` | Field wajib | Keterangan |
|---|---|---|
| `text` | `html` | Paragraf/daftar/tabel/diagram. Diawali `<h3>Judul bagian</h3>`. Tag yang boleh: `h3`, `p`, `b`, `i`, `code`, `ul`, `ol`, `li`, `table/thead/tbody/tr/th/td`, `figure class="fig"`. **Jangan** pakai `<h1>/<h2>`, `<style>`, `<script>`, `<img src=...>` |
| `example` | `title`, `lang`, `code`, `explain`, `output: false` | Kartu kode. Selalu `output: false` (seperti pola Next.js). `explain` = array **3 butir** penjelasan konkret atas kode |
| `live` | `title`, `lang: 'html'`, `initial`, `hint` | Editor + pratinjau yang benar-benar dijalankan (iframe sandbox, **tanpa jaringan**). **Tepat 1 per pelajaran** |
| `tip` | `title`, `text` | Callout 💡 — praktik baik / saran belajar |
| `warn` | `title`, `text` | Callout ⚠️ — mitos, jebakan, anti-pola |
| `vocab` | `items` | `items: [['Istilah', 'Penjelasan'], ...]` — **8–10 baris** |

`text`, `tip`, `warn` berisi **HTML string**. Gunakan `&` untuk `&` dan `<`/`>` bila perlu menampilkan tag di dalam teks.

### Anatomi pelajaran yang baik (± 10–13 section)

Urutan rekomendasi:
1. `text` — h3 pengantar konsep + tabel/diagram
2. `example` — contoh kode 1
3. `text` — penjelasan lanjutan
4. `example` — contoh kode 2 (atau `example` perbandingan)
5. `text` (opsional) — diagram SVG `<figure class="fig">` atau tabel konsep
6. `example` — contoh kode 3 / anti-pola
7. `live` — simulasi interaktif
8. `tip` — praktik baik
9. `warn` — jebakan umum
10. `vocab` — 8–10 istilah
11. `text` — `<h3>Latihan</h3>` + `<ol>` 4 butir, butir terakhir diawali `<b>Checkpoint:</b>`

Target panjang file: **300–460 baris / 26–36 KB** per pelajaran (lihat `content/nextjs/*.js`).

### Aturan `live`

- Dokumen HTML lengkap (`<!DOCTYPE html>` … `</html>`) dengan `<style>` dan `<script>` inline.
- **Dilarang** memuat resource eksternal (tanpa `<script src="https://...">`, tanpa font/gambar daring) — harus jalan offline di iframe sandbox.
- Bahasa: vanilla HTML/CSS/JS yang **mensimulasikan perilaku Vue** yang sedang dibahas (misalnya simulasi reaktivitas, todo, keranjang, filter, guard route, dsb.).
- Tulis gaya rapi: sistem UI sederhana, tombol/chip interaktif, teks status yang berubah, indikator "X dari Y sudah dicoba" seperti pada `content/nextjs/01-pengenalan-nextjs.js`.
- `hint`: satu kalimat ajakan yang menjelaskan apa yang harus diperhatikan pembaca.

### Aturan `example`

- `lang` yang dipakai: `html` (untuk file `.vue`, template, dan HTML), `javascript` (script Vue/JS), `css`, `json` (`package.json`), `bash` (terminal), `text`.
- Kode **akurat dan siap tempel** untuk Vue 3 (Composition API + `<script setup>`), Vite, create-vue, Vue Router 4, Pinia 2, Vitest.
- Selalu sertakan konteks file bila membantu, mis. `<!-- App.vue -->`, `// src/stores/cart.js`, `# router/index.js`.
- `explain` tidak mengulang kode, tapi menjelaskan *mengapa* dan *apa yang terjadi*.

---

## 4. Chapter (field `chapter`)

| Chapter | Pelajaran |
|---|---|
| `Fundamental` | 01–04 |
| `Reactivity & Interaksi` | 05–09 |
| `Component` | 10–12 |
| `Composition API` | 13–15 |
| `Routing & Navigasi` | 16–17 |
| `State Management` | 18–19 |
| `API Integration` | 20–21 |
| `Advanced Vue` | 22–23 |
| `Performa & Pengujian` | 24–25 |
| `Deployment` | 26 |
| `Proyek Akhir` | 27 |

---

## 5. Daftar 27 pelajaran (judul, file, cakupan)

1. **`01-pengenalan-vue.js`** · id `pengenalan-vue` · *Pengenalan Vue.js: Progressive Framework untuk UI* — Level 0 roadmap: apa itu Vue, progressive framework, declarative & reactive UI, Vue 2 vs Vue 3, SPA singkat, peta ekosistem (Vue Router, Pinia, Vite, Vue Devtools, create-vue), kapan memilih Vue vs React/Vue vs vanilla.
2. **`02-setup-project-vue.js`** · id `setup-project-vue` · *Setup Project: create-vue, Vite, dan Struktur Folder* — Level 0: prasyarat Node/npm/pnpm, `npm create vue@latest`, pilihan template (TS, Router, Pinia, ESLint, Vitest), struktur folder, `main.js`, `App.vue`, `index.html`, dev server & HMR, `package.json` dan scripts (`dev`, `build`, `preview`, `test`, `lint`), Vue Devtools, script setup pertama.
3. **`03-template-sfc.js`** · id `template-sfc` · *Single File Component & Template Syntax* — Level 1: anatomi `.vue`, `{{ }}` dan ekspresi, `v-bind`/`:`, binding class & style, `v-text`/`v-html` (dan risikonya), template dibatasi agar tetap sederhana.
4. **`04-rendering-dinamis.js`** · id `rendering-dinamis` · *Conditional & List Rendering* — Level 1: `v-if`/`v-else-if`/`v-else`, `v-show`, perbedaan keduanya, `v-for` dengan objek/angka/rentang, `key`, pembacaan performance, **Mini Project: Dynamic Profile Page**.
5. **`05-reactivity-dasar.js`** · id `reactivity-dasar` · *Reactivity: ref() dan reactive()* — Level 2: konsep reaktivitas & dependency tracking, `ref()`, `.value`, auto-unwrapping, `reactive()`, ref vs reactive, nested object, kapan ref dipilih, memutasi vs mengganti, `markRaw`/`shallowRef` pengantar.
6. **`06-computed-watch.js`** · id `computed-watch` · *computed(), watch(), dan watchEffect()* — Level 2: derived state, computed vs method, getter/setter, `watch` (ref/getter/reactive), `watchEffect`, deep & immediate, kapan memakai ketiganya, **Mini Project: Shopping Cart** (subtotal, total, watch keranjang).
7. **`07-event-handling.js`** · id `event-handling` · *Event Handling & Modifiers* — Level 3: `v-on`/`@`, inline expression vs method, `$event`/`$el`, modifier `.stop/.prevent/.once/.capture/.self`, keyboard & mouse modifier, ekspresi kompleks.
8. **`08-form-v-model.js`** · id `form-v-model` · *Form Input dengan v-model & Validasi* — Level 3: `v-model` pada text/checkbox/radio/select/textarea, `.lazy/.number/.trim`, `v-model` dengan checkbox multi-nilai, validasi sederhana, submit & reset form, menampilkan error.
9. **`09-todo-app.js`** · id `todo-app` · *Mini Project: Todo App Lengkap* — Level 3: tambah/edit/hapus/toggle, filter all-active-completed, sisa todo, validasi input kosong, state terpusat di satu `reactive`, localStorage opsional, perancangan data & metode.
10. **`10-component-props.js`** · id `component-props` · *Component Dasar & Props* — Level 4: apa itu component, membuat & mendaftarkan component, naming convention, `defineProps`, tipe & validasi, default, one-way data flow, merender slot pengantar.
11. **`11-emits-slot.js`** · id `emits-slot` · *Emit, Slots, dan v-model Komponen* — Level 4: `defineEmits`, payload, default/named/scoped slot, slot props, fallthrough attrs/`$attrs`, `v-model` komponen, `defineModel`, **Mini Project: Reusable UI Kit** (Button, Input, Badge, Card, Modal, Alert, Dropdown, Loading).
12. **`12-component-communication.js`** · id `component-communication` · *Component Communication & Provide/Inject* — Level 5: parent↔child props/emits, sibling via parent, multiple `v-model`, provide/inject, tema & user context, menghindari props drilling, memisahkan UI vs logic component, **Mini Project: Product Catalog**.
13. **`13-composition-api.js`** · id `composition-api` · *Composition API & `<script setup>`* — Level 6: Options API overview & keterbatasannya, `<script setup>`, `setup()`, deklarasi ulang API reaktif, `toRef`/`toRefs`/`unref`/`isRef`, `shallowRef`/`shallowReactive`/`readonly`/`markRaw`, `nextTick`, compiler macros (`defineProps`, `defineEmits`, `defineExpose`, `defineOptions`, `defineModel`).
14. **`14-composables.js`** · id `composables` · *Composables: Meremas Logic Menjadi Reusable* — Level 6: pola `useXxx`, kontrak komposabel (return refs), state per instance, **Mini Project: Composable Toolkit** (`useCounter`, `useToggle`, `useDebounce`, `useLocalStorage`, `usePagination`, `useFormValidation`) dengan kode lengkap.
15. **`15-lifecycle.js`** · id `lifecycle` · *Lifecycle & Side Effects* — Level 7: diagram lifecycle, `onBeforeMount`…`onUnmounted`, `onActivated/onDeactivated`, `onErrorCaptured`, lifecycle dalam composables, cleanup listener/timer, template refs, `nextTick`, **Mini Project: Live Clock & Dashboard Widget**.
16. **`16-vue-router-dasar.js`** · id `vue-router-dasar` · *Vue Router: Dasar Navigasi SPA* — Level 8: konsep routing SPA, `createRouter`/`createWebHistory`, `RouterLink`/`RouterView`, route params, query, named routes, redirect & alias, navigasi programmatic, 404, scroll behavior, lazy route.
17. **`17-vue-router-lanjutan.js`** · id `vue-router-lanjutan` · *Vue Router: Nested Routes, Guards & Protected Route* — Level 8: nested routes + `<RouterView>` bertingkat, route meta, global/per-route/component guards, navigation guard autentikasi, lazy loading detail, **Mini Project: Multi-page SPA** (Home, Login, Dashboard, Profile, Detail, 404, protected route).
18. **`18-pinia-dasar.js`** · id `pinia-dasar` · *Pinia: State Management Dasar* — Level 9: masalah state lokal vs global, `createPinia`, setup store, state/getters/actions, `storeToRefs`, aksi async, menyimpan store di component, aturan kapan state layak global.
19. **`19-pinia-lanjutan.js`** · id `pinia-lanjutan` · *Pinia: Store Lanjutan & Shopping Cart SPA* — Level 9: store per domain, store composition, action async & loading/error, persist state (localStorage) dan plugin, strategi reset `$reset` vs setup store, Devtools, **Mini Project: Shopping Cart SPA**.
20. **`20-api-dasar.js`** · id `api-dasar` · *Integrasi API: Fetch, Loading, Error & Empty State* — Level 10: `fetch` + async/await, empat state UI (loading/error/empty/data), fetch pada `onMounted`, fetch berdasarkan route param, composable `useFetch` sederhana, AbortController & race condition, debounce pencarian, skeleton.
21. **`21-api-lanjutan.js`** · id `api-lanjutan` · *Integrasi API: CRUD, Search, Pagination & Auth* — Level 10: CRUD lengkap, pagination & filter server-side, axios (opsional) + interceptor, penanganan 401/403, auth flow overview (token di memory/localStorage vs cookie httpOnly), error terpusat, composable API, **Mini Project: User Management**.
22. **`22-advanced-vue.js`** · id `advanced-vue` · *Advanced Vue: Dynamic, Async, Teleport & KeepAlive* — Level 11: `<component :is>`, registrasi global vs lokal, `defineAsyncComponent`, `<Suspense>`, `<KeepAlive>` include/exclude/max, `<Teleport>`, error boundary dengan `onErrorCaptured`, `defineExpose`.
23. **`23-transisi-direktif.js`** · id `transisi-direktif` · *Transition, TransitionGroup & Custom Directive* — Level 11: `<Transition>` (CSS & JS hooks, mode enter/leave), `<TransitionGroup>`, direvtif bawaan (`v-if` dll.), custom directive (`v-autofocus`, `v-click-outside`), directive lifecycle, **Mini Project: Advanced UI Playground** (tab dinamis, modal teleport, toast, list animasi, lazy panel).
24. **`24-performance.js`** · id `performance` · *Performance & Optimasi Vue* — Level 12: cara Vue memperbarui DOM, virtual DOM & diffing, dependency tracking, key & v-for, computed/watch berlebih, component splitting, route-level code splitting, `v-once`, `v-memo`, `shallowRef`, virtual list, tree shaking, bundle analysis, profil sebelum optimasi, studi kasus daftar 10.000 data.
25. **`25-testing-vue.js`** · id `testing-vue` · *Testing Vue dengan Vitest & Vue Test Utils* — Level 13: unit vs component vs E2E, setup Vitest + jsdom, `mount`/`shallowMount`, props & emits & slots, interaksi DOM, testing composable, mock API (`vi.fn`, `fetchMock`), mock timer, testing Pinia & router, coverage, tips test yang maintainable.
26. **`26-build-deployment.js`** · id `build-deployment` · *Build, Deployment & Tooling* — Level 14: Vite dev vs production, `vite build` & `preview`, env `VITE_` & `.env.*`, base path, public dir, asset handling, SPA fallback (nginx `try_files`), deploy static hosting/GitHub Pages/Netlify/Nginx, ESLint + Prettier, TypeScript + `vue-tsc`, source map & error monitoring.
27. **`27-project-akhir.js`** · id `project-akhir` · *Proyek Akhir: Admin Dashboard Vue 3* — Level 15 (Pilihan A): struktur folder feature-based, login & protected route, layout sidebar/navbar, Pinia auth & data store, CRUD dengan API + form validation, table/pagination/search/filter, loading/error/empty state, modal konfirmasi, responsive, unit testing singkat, production build & checklist rilis.

---

## 6. Gaya bahasa & mutu

- **Bahasa Indonesia** baku, akrab, langsung ke praktek; gaya seperti `content/nextjs/`.
- Jangan menyebut "kamu" lebih dari 10× per pelajaran; variasi dengan "kita", "pembaca", atau kalimat langsung.
- Setiap konsep disertai **contoh kode konkret** dan **penjelasan konsekuensinya**, bukan sekadar definisi.
- Gunakan tabel perbandingan (mis. `v-if` vs `v-show`, `ref` vs `reactive`, Options vs Composition).
- Sebut versi teknologi yang mutakhir: **Vue 3.5+**, **Vite 6/7**, **Vue Router 4**, **Pinia 2.x/3**, **Vitest 3**.
- Fokus utama: **Composition API + `<script setup>`**; Options API hanya dibahas sebagai perbandingan singkat.
- Dokumen resmi dirujuk di dalam teks bila relevan: `vuejs.org`, `router.vuejs.org`, `pinia.vuejs.org`, `vite.dev`, `vitest.dev`.
- Tidak ada HTML yang rusak: tag dibuka-ditutup, `&` ditulis `&` di dalam teks, tanda `<`/`>` di dalam kode ditulis apa adanya karena kode di-escape oleh aplikasi.
- **Jangan** mengakses/mengubah file lain di luar daftar tugas; pendaftaran dilakukan oleh pengelola.

---

## 7. Spesifikasi kuis — `content/vuejs/quiz-questions.js`

```js
/* ============================================================
   Soal kuis Vue.js — 40 soal (vu01–vu40)
   Sebaran: vu01–vu10 = Level 0–1 Fundamental · vu11–vu20 = Level 2–3
            vu21–vu26 = Level 4–5 Component · vu27–vu32 = Level 6–7
            vu33–vu36 = Level 8–9 Router & Pinia · vu37–vu40 = Level 10–15
   Jawaban berputar sehingga tiap indeks 0,1,2,3 = tepat 10 soal.
   ============================================================ */
'use strict';

window.VUE_QUIZ_POOL = window.VUE_QUIZ_POOL || [];

window.VUE_QUIZ_POOL.push(
  {
    id: 'vu01',
    q: 'Pertanyaan situasional…',
    options: [ 'benar', 'pengecoh 1', 'pengecoh 2', 'pengecoh 3' ],
    answer: 0,
    explain: 'Alasan singkat kenapa jawaban itu benar dan yang lain salah.'
  },
  ...
);
```

Aturan:
- **40 soal**, id `vu01`…`vu040` berurutan.
- `q` berupa skenario singkat (1–3 kalimat), bukan definisi hafalan.
- 4 opsi; satu benar, tiga pengecoh yang **masuk akal** (kesalahan konsep lazim, bukan lelucon).
- `answer` adalah indeks jawaban benar. Sebarkan merata: **tepat 10 soal** untuk indeks 0, 1, 2, dan 3.
- `explain` ditampilkan **tanpa di-escape** (sebagai HTML) → gunakan entity `<`, `>`, `"`, `&` untuk tanda `<`, `>`, `"`, `&`, dan gunakan `<b>`, `<code>` untuk penekanan.
- `options` **di-escape** aplikasi sebelum tampil → tulis karakter `<`, `>`, `"` apa adanya (jangan memakai entity), agar tampil sebagai teks biasa.
- Cakup seluruh 27 pelajaran secara merata (± 1–2 soal per pelajaran), dengan porsi lebih banyak pada topik inti: reaktivitas, `ref` vs `reactive`, `computed`/`watch`, `v-if` vs `v-show`, `v-model`, props/emits/slots, composables, lifecycle, router guard, Pinia, fetch & state UI, testing, build/deploy.

---

## 8. Checklist verifikasi (wajib dijalankan sebelum selesai)

```bash
node --check content/vuejs/01-pengenalan-vue.js   # dsb untuk tiap file
```

- [ ] File valid sebagai JavaScript (lolos `node --check`)
- [ ] `window.VUE_LESSONS` diinisialisasi lalu `.push(...)` tepat satu objek
- [ ] `id`, `title`, `chapter`, `duration`, `intro` (3), `objectives` (4), `sections`, `recap` (4) lengkap
- [ ] Tepat satu section `type: 'live'`, minimal 3 `example`, minimal 1 `text` `<h3>Latihan</h3>`
- [ ] `vocab` berisi 8–10 istilah
- [ ] Tidak ada resource eksternal pada `live`/`example`
