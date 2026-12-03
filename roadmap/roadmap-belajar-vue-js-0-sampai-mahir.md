# Roadmap Belajar Vue.js dari 0 sampai Mahir

> Fokus: menguasai Vue.js dan ekosistem inti Vue 3.  
> Asumsi: sudah memahami dasar HTML, CSS, JavaScript (ES6+), DOM, dan konsep HTTP/API secara umum.  
> Pendekatan: belajar konsep → praktik → mini project → project akhir.

---

## Gambaran Roadmap

- [ ] Level 0 — Pengenalan Vue.js & Setup
- [ ] Level 1 — Dasar Vue dan Template
- [ ] Level 2 — Reactivity dan Data
- [ ] Level 3 — Event, Form, dan Interaksi
- [ ] Level 4 — Component Fundamental
- [ ] Level 5 — Component Communication
- [ ] Level 6 — Composition API
- [ ] Level 7 — Lifecycle dan Side Effects
- [ ] Level 8 — Routing dengan Vue Router
- [ ] Level 9 — State Management dengan Pinia
- [ ] Level 10 — API Integration
- [ ] Level 11 — Advanced Vue
- [ ] Level 12 — Performance dan Optimasi
- [ ] Level 13 — Testing Vue
- [ ] Level 14 — Build, Deployment, dan Tooling
- [ ] Level 15 — Project Akhir

---

# Level 0 — Pengenalan Vue.js & Setup

## Tujuan
Memahami Vue, cara kerjanya, dan menyiapkan environment pengembangan.

## Materi
- [ ] Apa itu Vue.js?
- [ ] Vue sebagai progressive JavaScript framework
- [ ] Vue 2 vs Vue 3 (overview, fokus Vue 3)
- [ ] Konsep declarative UI
- [ ] Konsep reactive UI
- [ ] Single Page Application (SPA) secara singkat
- [ ] Vue ecosystem overview:
  - Vue Router
  - Pinia
  - Vue Devtools
  - Vite
- [ ] Setup Node.js dan package manager (npm/pnpm)
- [ ] Membuat project Vue dengan create-vue
- [ ] Struktur awal project
- [ ] Menjalankan development server
- [ ] Memahami `package.json` dan scripts
- [ ] Vue Devtools browser extension

## Praktik
- [ ] Buat project Vue kosong
- [ ] Jalankan server development
- [ ] Ubah tampilan halaman awal
- [ ] Kenali file `App.vue`, `main.js`/`main.ts`, dan folder `src`

---

# Level 1 — Dasar Vue dan Template

## Tujuan
Mampu membangun UI dinamis menggunakan template Vue.

## Materi
- [ ] Single File Component (SFC)
- [ ] Struktur `.vue`:
  - `<template>`
  - `<script>`
  - `<style>`
- [ ] Template syntax
- [ ] Text interpolation `{{ }}`
- [ ] Attribute binding dengan `v-bind` / `:`
- [ ] Class binding
- [ ] Style binding
- [ ] Conditional rendering:
  - `v-if`
  - `v-else-if`
  - `v-else`
  - `v-show`
- [ ] Perbedaan `v-if` dan `v-show`
- [ ] List rendering `v-for`
- [ ] Penggunaan `key` pada `v-for`
- [ ] Template expressions
- [ ] Membatasi logic di template agar tetap sederhana

## Praktik
- [ ] Profile card dinamis
- [ ] Toggle dark/light sederhana
- [ ] Daftar produk
- [ ] Menampilkan status berdasarkan kondisi
- [ ] Daftar menu dengan `v-for`

## Mini Project
**Dynamic Profile Page**
- Data profil
- Daftar skill
- Kondisi status aktif
- Styling dinamis

---

# Level 2 — Reactivity dan Data

## Tujuan
Memahami bagaimana Vue mendeteksi perubahan data dan memperbarui UI.

## Materi
- [ ] Konsep reactivity
- [ ] `ref()`
- [ ] Mengakses nilai `ref` melalui `.value` di script
- [ ] Auto-unwrapping `ref` pada template
- [ ] `reactive()`
- [ ] Perbedaan `ref()` dan `reactive()`
- [ ] Reactive object dan nested data
- [ ] `computed()`
- [ ] Computed property vs function
- [ ] Computed property dengan getter/setter
- [ ] `watch()`
- [ ] `watchEffect()`
- [ ] Kapan menggunakan `computed`, `watch`, atau `watchEffect`
- [ ] Watch source: ref, getter, reactive object
- [ ] Deep watch dan keterbatasannya
- [ ] Immediate watch
- [ ] Menjaga state tetap predictable

## Praktik
- [ ] Counter dengan `ref`
- [ ] Data user dengan `reactive`
- [ ] Filter list menggunakan `computed`
- [ ] Total harga keranjang
- [ ] Watch perubahan keyword pencarian
- [ ] Sinkronisasi nilai input dengan data lain

## Mini Project
**Shopping Cart Mini**
- [ ] Daftar produk
- [ ] Tambah dan kurangi jumlah
- [ ] Subtotal
- [ ] Total belanja dengan `computed`
- [ ] Watch perubahan keranjang

---

# Level 3 — Event, Form, dan Interaksi

## Tujuan
Membuat UI interaktif dan menangani input pengguna.

## Materi
- [ ] Event handling `v-on` / `@`
- [ ] Event handler dan inline expression
- [ ] Event modifiers:
  - `.stop`
  - `.prevent`
  - `.once`
  - `.capture`
  - `.self`
- [ ] Keyboard modifiers
- [ ] Mouse modifiers
- [ ] Form input binding
- [ ] `v-model`
- [ ] `v-model` pada input text
- [ ] Checkbox
- [ ] Radio button
- [ ] Select
- [ ] Textarea
- [ ] Modifiers `v-model`:
  - `.lazy`
  - `.number`
  - `.trim`
- [ ] Form validation sederhana
- [ ] Menangani submit form
- [ ] Reset form
- [ ] Menampilkan error validasi

## Praktik
- [ ] Form login
- [ ] Form tambah produk
- [ ] Form filter data
- [ ] Form registrasi dengan validasi
- [ ] Checkbox select-all

## Mini Project
**Todo App**
- [ ] Tambah todo
- [ ] Edit todo
- [ ] Hapus todo
- [ ] Tandai selesai
- [ ] Filter all/active/completed
- [ ] Hitung todo tersisa
- [ ] Validasi input kosong

---

# Level 4 — Component Fundamental

## Tujuan
Mampu membangun aplikasi modular dengan komponen reusable.

## Materi
- [ ] Apa itu component?
- [ ] Membuat component
- [ ] Menggunakan component di component lain
- [ ] Import dan export component
- [ ] Component naming convention
- [ ] Component props
- [ ] Mendefinisikan props dengan `defineProps`
- [ ] Props validation
- [ ] Default props
- [ ] Props bersifat one-way data flow
- [ ] Emit event dari component
- [ ] `defineEmits`
- [ ] Event payload
- [ ] Component slots
- [ ] Default slot
- [ ] Named slots
- [ ] Scoped slots
- [ ] Slot props
- [ ] Fallthrough attributes
- [ ] `$attrs`
- [ ] Component `v-model`
- [ ] Custom component `v-model`

## Praktik
- [ ] Button component
- [ ] Input component
- [ ] Modal component
- [ ] Card component
- [ ] Alert component
- [ ] Table component sederhana
- [ ] Membuat component dengan props dan emits

## Mini Project
**Reusable UI Components**
Buat kumpulan component:
- [ ] Button
- [ ] Input
- [ ] Badge
- [ ] Card
- [ ] Modal
- [ ] Alert
- [ ] Dropdown
- [ ] Loading indicator

---

# Level 5 — Component Communication

## Tujuan
Menguasai komunikasi antarcomponent dan membangun struktur component yang rapi.

## Materi
- [ ] Parent → Child melalui props
- [ ] Child → Parent melalui emits
- [ ] Komunikasi sibling melalui parent
- [ ] Component `v-model`
- [ ] Multiple `v-model`
- [ ] Named model dengan `defineModel` (Vue 3.4+)
- [ ] Slots untuk customization
- [ ] Provide / Inject
- [ ] Kapan menggunakan Provide / Inject
- [ ] Membuat component tree
- [ ] Menghindari props drilling
- [ ] Memisahkan UI component dan logic component

## Praktik
- [ ] Parent mengontrol modal child
- [ ] Child mengirim data form ke parent
- [ ] Komponen filter mengirim nilai ke daftar
- [ ] Theme provider menggunakan Provide / Inject
- [ ] Membuat nested component

## Mini Project
**Product Catalog Components**
- [ ] ProductList
- [ ] ProductCard
- [ ] ProductFilter
- [ ] ProductDetail
- [ ] ProductModal
- [ ] Komunikasi data antarcomponent

---

# Level 6 — Composition API

## Tujuan
Menguasai cara penulisan Vue modern dan mengorganisasi logic aplikasi.

## Materi
- [ ] Options API (overview)
- [ ] Composition API
- [ ] `<script setup>`
- [ ] `setup()`
- [ ] `ref`
- [ ] `reactive`
- [ ] `computed`
- [ ] `watch`
- [ ] `watchEffect`
- [ ] `toRef`
- [ ] `toRefs`
- [ ] `unref`
- [ ] `isRef`
- [ ] `shallowRef`
- [ ] `shallowReactive`
- [ ] `readonly`
- [ ] `markRaw` (overview dan use case)
- [ ] `nextTick`
- [ ] Composables
- [ ] Naming composable dengan prefix `use`
- [ ] Memisahkan state, logic, dan UI
- [ ] Reusable logic antarcomponent

## Praktik
- [ ] `useCounter()`
- [ ] `useToggle()`
- [ ] `useForm()`
- [ ] `useSearch()`
- [ ] `useLocalStorage()`
- [ ] `usePagination()`
- [ ] `useFetch()` sederhana

## Mini Project
**Composable Toolkit**
Buat kumpulan composables:
- [ ] `useCounter`
- [ ] `useToggle`
- [ ] `useDebounce`
- [ ] `useLocalStorage`
- [ ] `usePagination`
- [ ] `useFormValidation`

---

# Level 7 — Lifecycle dan Side Effects

## Tujuan
Mengelola proses component dari dibuat hingga dihancurkan, termasuk side effects.

## Materi
- [ ] Lifecycle component
- [ ] `onBeforeMount`
- [ ] `onMounted`
- [ ] `onBeforeUpdate`
- [ ] `onUpdated`
- [ ] `onBeforeUnmount`
- [ ] `onUnmounted`
- [ ] `onActivated`
- [ ] `onDeactivated`
- [ ] `onErrorCaptured`
- [ ] Lifecycle pada Composition API
- [ ] Lifecycle dalam composables
- [ ] Cleanup event listener
- [ ] Cleanup timer
- [ ] Cleanup side effects
- [ ] DOM access setelah component mounted
- [ ] Template refs
- [ ] `ref` untuk DOM element
- [ ] `nextTick`

## Praktik
- [ ] Focus input setelah mount
- [ ] Menambahkan dan menghapus event listener
- [ ] Timer dengan cleanup
- [ ] Fetch data saat component mount
- [ ] Mengakses element DOM dengan template ref

## Mini Project
**Live Clock & Dashboard Widget**
- [ ] Jam realtime
- [ ] Update data berkala
- [ ] Cleanup timer saat component unmount
- [ ] Loading dan error state

---

# Level 8 — Routing dengan Vue Router

## Tujuan
Membangun navigasi SPA dan route dinamis.

## Materi
- [ ] Konsep routing SPA
- [ ] Install Vue Router
- [ ] Router configuration
- [ ] `createRouter`
- [ ] `createWebHistory`
- [ ] `RouterLink`
- [ ] `RouterView`
- [ ] Route params
- [ ] Query params
- [ ] Dynamic routes
- [ ] Nested routes
- [ ] Named routes
- [ ] Redirect
- [ ] Alias
- [ ] Navigation guards
- [ ] Global guards
- [ ] Per-route guards
- [ ] Component guards
- [ ] Route meta
- [ ] Lazy-loaded routes
- [ ] 404 Not Found
- [ ] Scroll behavior
- [ ] Navigasi programmatic
- [ ] Route authentication guard

## Praktik
- [ ] Halaman Home
- [ ] Halaman About
- [ ] Detail user berdasarkan ID
- [ ] Search dengan query params
- [ ] Nested dashboard routes
- [ ] Route khusus user login

## Mini Project
**Multi-page SPA**
- [ ] Home
- [ ] Login
- [ ] Dashboard
- [ ] Profile
- [ ] Detail item berdasarkan ID
- [ ] 404 page
- [ ] Protected route

---

# Level 9 — State Management dengan Pinia

## Tujuan
Mengelola state global dengan rapi dan scalable.

## Materi
- [ ] Masalah state lokal vs global
- [ ] Install dan setup Pinia
- [ ] Membuat store
- [ ] State
- [ ] Getters
- [ ] Actions
- [ ] Setup stores dengan Composition API
- [ ] Options-style stores
- [ ] Mengakses store di component
- [ ] `storeToRefs`
- [ ] Mengubah state
- [ ] Action async
- [ ] Memisahkan store berdasarkan domain
- [ ] Store composition
- [ ] Persist state (konsep dan plugin bila diperlukan)
- [ ] Strategi reset store
- [ ] Hindari menjadikan semua state sebagai global

## Praktik
- [ ] Counter store
- [ ] User store
- [ ] Cart store
- [ ] Theme store
- [ ] Auth store
- [ ] Store untuk filter dan pagination

## Mini Project
**Shopping Cart SPA**
- [ ] Product store
- [ ] Cart store
- [ ] Tambah/hapus item
- [ ] Update quantity
- [ ] Total harga
- [ ] Persist cart secara selektif
- [ ] Checkout state

---

# Level 10 — API Integration

## Tujuan
Menghubungkan aplikasi Vue dengan REST API dan menangani berbagai kondisi request.

## Materi
- [ ] Fetch API di Vue
- [ ] Axios (opsional)
- [ ] Async / await
- [ ] Loading state
- [ ] Error state
- [ ] Empty state
- [ ] Data state
- [ ] Fetch saat lifecycle
- [ ] Fetch berdasarkan route params
- [ ] Watch data untuk request
- [ ] Debounce pencarian
- [ ] Cancel request dengan AbortController
- [ ] Race condition pada pencarian
- [ ] CRUD
- [ ] Pagination server-side
- [ ] Filtering dan sorting server-side
- [ ] Authentication flow overview
- [ ] Cookie-based authentication
- [ ] Interceptor Axios (jika menggunakan Axios)
- [ ] Penanganan 401/403
- [ ] Retry strategy (kapan layak)
- [ ] Error handling terpusat
- [ ] Membuat composable API

## Praktik
- [ ] Fetch daftar data
- [ ] Detail data berdasarkan ID
- [ ] Create data
- [ ] Update data
- [ ] Delete data
- [ ] Search dengan debounce
- [ ] Pagination API
- [ ] Loading skeleton

## Mini Project
**User Management**
- [ ] List user dari API
- [ ] Detail user
- [ ] Create user
- [ ] Edit user
- [ ] Delete user
- [ ] Search dan pagination
- [ ] Validasi form
- [ ] Loading, error, dan empty state

---

# Level 11 — Advanced Vue

## Tujuan
Menguasai fitur Vue untuk kasus kompleks dan membangun component yang fleksibel.

## Materi
- [ ] Dynamic components
- [ ] `<component :is>`
- [ ] Component registration (global vs local)
- [ ] Async components
- [ ] `defineAsyncComponent`
- [ ] `<Suspense>` (status dukungan dan use case)
- [ ] `<KeepAlive>`
- [ ] Include / exclude / max
- [ ] Teleport
- [ ] Transition
- [ ] Transition classes
- [ ] Transition hooks
- [ ] TransitionGroup
- [ ] Custom directives
- [ ] Directive lifecycle
- [ ] Render functions (overview)
- [ ] JSX di Vue (opsional)
- [ ] Functional components (overview)
- [ ] Compiler macros
- [ ] `defineProps`
- [ ] `defineEmits`
- [ ] `defineExpose`
- [ ] `defineSlots` (TypeScript)
- [ ] `defineOptions`
- [ ] `defineModel`
- [ ] Error boundaries menggunakan `onErrorCaptured`
- [ ] Reusable advanced components

## Praktik
- [ ] Tab dengan dynamic components
- [ ] Modal menggunakan Teleport
- [ ] Animated list menggunakan TransitionGroup
- [ ] Cache halaman dengan KeepAlive
- [ ] Async component
- [ ] Custom directive untuk autofocus

## Mini Project
**Advanced UI Playground**
- [ ] Tab dinamis
- [ ] Modal
- [ ] Toast notification
- [ ] Animated list
- [ ] Lazy-loaded panel
- [ ] Cache panel tertentu

---

# Level 12 — Performance dan Optimasi

## Tujuan
Membangun aplikasi Vue yang responsif dan efisien.

## Materi
- [ ] Cara Vue memperbarui DOM (overview)
- [ ] Virtual DOM (konsep)
- [ ] Reactive dependency tracking
- [ ] Memahami render ulang component
- [ ] Optimasi `v-for` dan key
- [ ] Menghindari computed yang tidak perlu
- [ ] Menghindari watch berlebihan
- [ ] Component splitting
- [ ] Lazy loading
- [ ] Route-level code splitting
- [ ] Async components
- [ ] Bundle analysis
- [ ] Tree shaking
- [ ] Large list rendering
- [ ] Virtual scrolling (gunakan library jika sesuai)
- [ ] `v-once`
- [ ] `v-memo` (use case dan batasannya)
- [ ] `shallowRef` untuk data besar tertentu
- [ ] Menghindari reactive data yang tidak perlu
- [ ] Vue Devtools Performance
- [ ] Profiling sebelum optimasi

## Praktik
- [ ] Optimasi daftar 10.000 data
- [ ] Lazy-load route
- [ ] Analisis ukuran bundle
- [ ] Bandingkan performa sebelum dan sesudah optimasi

---

# Level 13 — Testing Vue

## Tujuan
Memastikan component, composable, dan alur aplikasi bekerja dengan benar.

## Materi
- [ ] Dasar testing frontend
- [ ] Unit testing
- [ ] Component testing
- [ ] Vitest
- [ ] Vue Test Utils
- [ ] Mount component
- [ ] Props testing
- [ ] Emits testing
- [ ] Slots testing
- [ ] DOM interaction testing
- [ ] Testing composables
- [ ] Mock API
- [ ] Mock timers
- [ ] Testing Pinia store
- [ ] Testing router
- [ ] Integration testing
- [ ] E2E testing overview (Playwright/Cypress)
- [ ] Coverage
- [ ] Menulis test yang maintainable

## Praktik
- [ ] Test Button component
- [ ] Test form validation
- [ ] Test composable counter
- [ ] Test store cart
- [ ] Test API error
- [ ] Test navigation

---

# Level 14 — Build, Deployment, dan Tooling

## Tujuan
Mampu menyiapkan aplikasi Vue untuk production.

## Materi
- [ ] Vite
- [ ] Development vs production
- [ ] Environment variables
- [ ] `.env`
- [ ] `.env.development`
- [ ] `.env.production`
- [ ] Prefix `VITE_`
- [ ] Build production
- [ ] Preview build
- [ ] Asset handling
- [ ] Public directory
- [ ] Base path
- [ ] SPA fallback
- [ ] Deployment static hosting
- [ ] Deployment ke Nginx
- [ ] Deployment ke GitHub Pages (base path dan router mode)
- [ ] Deployment ke platform hosting
- [ ] Browser compatibility
- [ ] Source maps
- [ ] Error monitoring overview
- [ ] ESLint
- [ ] Prettier
- [ ] TypeScript dengan Vue (opsional, sangat direkomendasikan)
- [ ] Vue language tools / Volar
- [ ] `vue-tsc`

## Praktik
- [ ] Build project
- [ ] Jalankan preview
- [ ] Deploy ke static hosting
- [ ] Deploy di Nginx
- [ ] Konfigurasi environment API
- [ ] Perbaiki error routing saat refresh

---

# Level 15 — Project Akhir

Pilih satu project yang mencakup fitur inti Vue secara menyeluruh.

## Pilihan A — Admin Dashboard

### Fitur
- [ ] Login
- [ ] Dashboard overview
- [ ] Sidebar dan navbar
- [ ] Routing
- [ ] Protected route
- [ ] CRUD data
- [ ] Form validation
- [ ] Table
- [ ] Pagination
- [ ] Filter
- [ ] Search
- [ ] Modal
- [ ] Pinia store
- [ ] API integration
- [ ] Loading/error/empty states
- [ ] Responsive layout
- [ ] Unit testing
- [ ] Production build

## Pilihan B — E-Commerce Frontend

### Fitur
- [ ] Product listing
- [ ] Product detail
- [ ] Category
- [ ] Search
- [ ] Filter dan sorting
- [ ] Cart
- [ ] Wishlist
- [ ] Checkout flow
- [ ] State management
- [ ] API integration
- [ ] Authentication
- [ ] Responsive design

## Pilihan C — Task Management

### Fitur
- [ ] Login
- [ ] Board
- [ ] Task CRUD
- [ ] Status task
- [ ] Filter
- [ ] Search
- [ ] Due date
- [ ] User assignment
- [ ] Drag and drop (library tambahan)
- [ ] Pinia
- [ ] Routing
- [ ] API integration

---

# Struktur Project yang Direkomendasikan

Contoh struktur project Vue 3 yang berkembang secara modular:

```text
src/
├── assets/
├── components/
│   ├── common/
│   └── ui/
├── composables/
├── layouts/
├── pages/
├── router/
├── stores/
├── services/
├── utils/
├── types/
├── App.vue
└── main.ts
```

Catatan:
- Struktur ini bukan aturan wajib.
- Untuk project kecil, jangan membuat terlalu banyak folder.
- Saat domain aplikasi membesar, pertimbangkan feature-based structure.

Contoh feature-based:

```text
src/
├── features/
│   ├── users/
│   │   ├── components/
│   │   ├── composables/
│   │   ├── services/
│   │   ├── stores/
│   │   └── pages/
│   └── products/
├── shared/
│   ├── components/
│   ├── composables/
│   └── utils/
├── router/
└── App.vue
```

---

# Urutan Prioritas Belajar

Jika ingin fokus dan tidak terlalu lama, prioritaskan:

1. Template syntax
2. `ref`, `reactive`, `computed`
3. `v-if`, `v-for`, `v-model`
4. Event handling
5. Component
6. Props, emits, slots
7. Composition API dan `<script setup>`
8. Composables
9. Lifecycle
10. Vue Router
11. Pinia
12. API integration
13. Advanced components
14. Testing
15. Performance
16. Build dan deployment

---

# Target Kompetensi

## Beginner
- [ ] Memahami template Vue
- [ ] Menggunakan directive
- [ ] Mengelola data reactive
- [ ] Membuat interaksi sederhana
- [ ] Membuat component dasar

## Intermediate
- [ ] Component reusable
- [ ] Props, emits, slots
- [ ] Composition API
- [ ] Composables
- [ ] Routing
- [ ] Pinia
- [ ] CRUD dengan API
- [ ] Form validation

## Advanced
- [ ] Merancang arsitektur component
- [ ] Mengelola state kompleks
- [ ] Membuat composables reusable
- [ ] Menguasai advanced Vue features
- [ ] Mengoptimasi performa
- [ ] Menulis testing
- [ ] Menangani deployment production
- [ ] Membangun project besar yang maintainable

---

# Checklist Evaluasi Akhir

Sebelum menyatakan mahir Vue, pastikan mampu:

- [ ] Menjelaskan konsep reactivity Vue
- [ ] Memilih `ref` atau `reactive` dengan tepat
- [ ] Menggunakan `computed` untuk derived state
- [ ] Menggunakan `watch` untuk side effects
- [ ] Membuat component reusable
- [ ] Merancang props, emits, dan slots
- [ ] Menggunakan Composition API dengan `<script setup>`
- [ ] Membuat composables
- [ ] Mengelola lifecycle dan cleanup
- [ ] Menggunakan Vue Router secara efektif
- [ ] Mengelola global state dengan Pinia
- [ ] Mengintegrasikan REST API
- [ ] Mengelola loading, error, dan empty states
- [ ] Menggunakan advanced Vue features sesuai kebutuhan
- [ ] Menguji component dan logic
- [ ] Mengoptimasi performa berdasarkan profiling
- [ ] Build dan deploy aplikasi Vue
- [ ] Membuat aplikasi modular dan maintainable

---

## Saran Pola Belajar

- Pelajari satu topik, lalu langsung buat contoh kecil.
- Jangan hanya menonton tutorial; tulis ulang kode dari pemahaman sendiri.
- Setiap level harus menghasilkan mini project.
- Hindari mempelajari seluruh ecosystem sekaligus.
- Fokus pada Vue 3 Composition API untuk project baru.
- Pelajari TypeScript setelah nyaman dengan Composition API, atau gunakan sejak awal jika kebutuhan project mengharuskan.
- Gunakan dokumentasi resmi sebagai referensi utama: https://vuejs.org/
- Dokumentasi Vue Router: https://router.vuejs.org/
- Dokumentasi Pinia: https://pinia.vuejs.org/

**Target akhir:** mampu membangun aplikasi Vue 3 SPA yang modular, reactive, terhubung API, memiliki routing dan state management, teruji, serta siap production.
