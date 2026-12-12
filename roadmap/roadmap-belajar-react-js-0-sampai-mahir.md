# Roadmap Belajar React.js dari 0 sampai Mahir

> Roadmap ini disusun sebagai panduan belajar bertahap dari pemula hingga mampu membangun aplikasi React.js skala produksi. Struktur materi mengacu pada **React Developer Roadmap 2026** dari [roadmap.sh/react](https://roadmap.sh/react), lalu dikembangkan menjadi urutan belajar, target kompetensi, latihan, dan proyek praktik.

- **Target:** Pemula → Menengah → Mahir
- **Estimasi waktu:** 5–8 bulan dengan 8–12 jam belajar per minggu. Waktu dapat lebih singkat atau panjang sesuai pengalaman dan intensitas praktik.
- **Stack praktik:** React, JavaScript modern, Vite, React Router, TanStack Query, Zustand atau Redux Toolkit, Vitest, React Testing Library, dan TypeScript sebagai materi lanjutan.
- **Prinsip belajar:** Pahami konsep, praktikkan tanpa menyalin tutorial secara penuh, lalu bangun proyek yang menggabungkan beberapa konsep.

---

## Cara Menggunakan Roadmap

- [ ] Pelajari materi secara berurutan.
- [ ] Kerjakan latihan kecil pada setiap topik.
- [ ] Buat catatan tentang konsep, masalah, dan solusi yang ditemukan.
- [ ] Selesaikan proyek pada akhir setiap fase.
- [ ] Jangan lanjut hanya karena sudah membaca materi; lanjutkan setelah mampu menjelaskan dan mempraktikkannya.
- [ ] Simpan proyek di Git dan biasakan membuat commit secara teratur.

## Fase 0 — Persiapan dan Fondasi Web

**Tujuan:** Memahami cara kerja aplikasi web sebelum masuk ke React.

### 0.1 Cara kerja web

- [ ] Memahami client, server, browser, dan HTTP.
- [ ] Memahami request dan response.
- [ ] Memahami URL, domain, query string, dan fragment.
- [ ] Memahami HTTP method: GET, POST, PUT, PATCH, DELETE.
- [ ] Memahami status code umum: 200, 201, 400, 401, 403, 404, 500.
- [ ] Memahami JSON sebagai format pertukaran data.
- [ ] Mengenal REST API.

### 0.2 HTML

- [ ] Struktur dokumen HTML.
- [ ] Semantic HTML: `header`, `nav`, `main`, `section`, `article`, `footer`.
- [ ] Form, input, label, select, textarea, dan button.
- [ ] Attribute, `data-*`, serta penggunaan `id` dan `class`.
- [ ] Dasar aksesibilitas: label, alt text, heading, dan semantic element.

### 0.3 CSS

- [ ] Selector, specificity, inheritance, dan cascade.
- [ ] Box model.
- [ ] Display: block, inline, inline-block, none.
- [ ] Position: static, relative, absolute, fixed, sticky.
- [ ] Flexbox.
- [ ] CSS Grid.
- [ ] Responsive design dan media query.
- [ ] Pseudo-class dan pseudo-element.
- [ ] CSS variables.
- [ ] Dasar animasi dan transition.

**Latihan:** Buat halaman profil, halaman login, dan dashboard statis yang responsive.

**Kriteria selesai:** Mampu membuat layout web responsive tanpa bergantung pada framework CSS.

---

## Fase 1 — JavaScript untuk React

**Tujuan:** Menguasai JavaScript yang paling sering digunakan dalam pengembangan React.

### 1.1 Dasar JavaScript

- [ ] `let`, `const`, dan perbedaan dengan `var`.
- [ ] Tipe data primitive dan reference.
- [ ] Operator aritmatika, perbandingan, logika, dan nullish.
- [ ] Conditional: `if`, `switch`, ternary.
- [ ] Perulangan: `for`, `while`, `for...of`.
- [ ] Function declaration, expression, dan arrow function.
- [ ] Scope dan lexical scope.
- [ ] Hoisting.
- [ ] Truthy dan falsy.
- [ ] Error handling dengan `try...catch`.

### 1.2 Array dan Object

- [ ] Membuat dan mengakses object.
- [ ] Destructuring object dan array.
- [ ] Spread dan rest operator.
- [ ] Optional chaining (`?.`).
- [ ] Nullish coalescing (`??`).
- [ ] Array method: `map`, `filter`, `reduce`, `find`, `some`, `every`.
- [ ] Sorting dan immutable update.
- [ ] Shallow copy dan deep copy (konsep dan batasannya).

### 1.3 JavaScript modern

- [ ] Template literals.
- [ ] ES Modules: `import` dan `export`.
- [ ] Default export dan named export.
- [ ] Callback.
- [ ] Closure.
- [ ] Higher-order function.
- [ ] Pure function dan side effect.
- [ ] Event handling dan event bubbling.
- [ ] DOM dasar untuk memahami interaksi browser.

### 1.4 Asynchronous JavaScript

- [ ] Synchronous vs asynchronous.
- [ ] Event loop, call stack, dan task queue secara konseptual.
- [ ] Promise.
- [ ] `async` dan `await`.
- [ ] `fetch`.
- [ ] Menangani loading, success, empty, dan error state.
- [ ] Membatalkan request menggunakan `AbortController`.
- [ ] Memahami CORS dan credential secara konseptual.

**Latihan:**
- [ ] Manipulasi daftar data menggunakan `map`, `filter`, dan `reduce`.
- [ ] Ambil data dari public API menggunakan `fetch`.
- [ ] Buat pencarian dan filter data tanpa library.

**Proyek:** Aplikasi katalog sederhana berbasis JavaScript tanpa React.

**Kriteria selesai:** Mampu mengolah data array/object, menggunakan module, dan mengambil data API secara asynchronous.

---

## Fase 2 — Tooling dan Lingkungan Pengembangan

**Tujuan:** Mampu menyiapkan, menjalankan, dan mengelola proyek React.

### 2.1 Peralatan dasar

- [ ] Node.js dan npm.
- [ ] Memahami package, dependency, dan `package.json`.
- [ ] Perintah npm: `install`, `uninstall`, `run`, `update`.
- [ ] Memahami `node_modules` dan lockfile.
- [ ] Git: init, clone, add, commit, branch, merge, pull, push.
- [ ] Browser DevTools: Console, Network, Elements, Application.

### 2.2 Build tooling

- [ ] Memahami fungsi bundler dan dev server.
- [ ] Membuat proyek React menggunakan Vite.
- [ ] Mengenal struktur folder proyek.
- [ ] Memahami script `dev`, `build`, dan `preview`.
- [ ] Environment variable dan pemisahan konfigurasi development/production.
- [ ] ESLint dan formatter.
- [ ] Memahami source map secara umum.

### 2.3 Dasar penggunaan npm package

- [ ] Memasang dan menghapus package.
- [ ] Memahami dependency vs devDependency.
- [ ] Memahami versi package dan semantic versioning.
- [ ] Membaca dokumentasi package.
- [ ] Mengenali risiko memasang package yang tidak terawat.

**Praktik:** Buat proyek Vite, atur linting, jalankan development server, dan hasilkan production build.

**Kriteria selesai:** Mampu membuat proyek React baru dan memahami alur development hingga build.

---

## Fase 3 — Dasar React.js

**Tujuan:** Memahami model deklaratif React dan membangun UI berbasis komponen.

### 3.1 Pengenalan React

- [ ] Apa itu React dan masalah yang diselesaikannya.
- [ ] Declarative UI vs imperative DOM manipulation.
- [ ] Component-based architecture.
- [ ] Virtual DOM dan reconciliation pada tingkat konsep.
- [ ] React DOM dan proses render.
- [ ] JSX dan aturan penulisannya.

### 3.2 Component

- [ ] Function component.
- [ ] Membuat dan menggunakan component.
- [ ] Memecah UI menjadi component kecil.
- [ ] Component composition.
- [ ] Import dan export component.
- [ ] Menentukan tanggung jawab component.
- [ ] Reusable component.

### 3.3 Props

- [ ] Mengirim data melalui props.
- [ ] Destructuring props.
- [ ] Default value.
- [ ] Props berupa string, number, boolean, object, array, dan function.
- [ ] `children` prop.
- [ ] Komposisi component menggunakan `children`.
- [ ] One-way data flow.

### 3.4 Rendering

- [ ] Menampilkan data dengan JSX.
- [ ] Conditional rendering.
- [ ] Rendering list dengan `map`.
- [ ] Memahami `key` dan mengapa key harus stabil.
- [ ] Fragment.
- [ ] Menampilkan fallback ketika data kosong.
- [ ] Menghindari mutasi data saat render.

### 3.5 Event dan state dasar

- [ ] Event handler React.
- [ ] Mengirim argument ke event handler.
- [ ] Pengenalan state.
- [ ] `useState`.
- [ ] State update dan proses render ulang.
- [ ] Functional state update.
- [ ] State bersifat immutable.
- [ ] Memahami bahwa state adalah snapshot pada suatu render.

**Latihan:**
- [ ] Counter.
- [ ] Toggle tema.
- [ ] Daftar todo.
- [ ] Form input sederhana.
- [ ] Daftar produk dengan conditional rendering.

**Proyek:** Todo List dengan tambah, edit, hapus, filter, dan status selesai.

**Kriteria selesai:** Mampu membangun UI dari component, props, state, event, dan list rendering.

---

## Fase 4 — React Hooks dan Pengelolaan State

**Tujuan:** Mengelola state dan side effect dengan pola React yang benar.

### 4.1 Hooks fundamental

- [ ] Aturan penggunaan Hooks.
- [ ] `useState`.
- [ ] `useEffect`.
- [ ] Dependency array.
- [ ] Cleanup function.
- [ ] Kapan effect diperlukan dan kapan tidak.
- [ ] Menghindari effect untuk menghitung nilai turunan.
- [ ] Menghindari infinite loop dan stale closure.

### 4.2 Hooks lanjutan

- [ ] `useRef` untuk menyimpan nilai dan mengakses DOM.
- [ ] `useMemo` untuk memoization nilai.
- [ ] `useCallback` untuk memoization function.
- [ ] `useReducer` untuk state dengan transisi yang lebih terstruktur.
- [ ] `useContext` untuk berbagi data lintas component.
- [ ] Memahami biaya dan trade-off memoization.

### 4.3 Custom Hooks

- [ ] Alasan membuat custom Hook.
- [ ] Aturan penamaan `use...`.
- [ ] Memisahkan reusable logic dari UI.
- [ ] Membuat `useFetch` sederhana.
- [ ] Membuat `useLocalStorage`.
- [ ] Membuat `useDebounce`.
- [ ] Mengelola cleanup pada custom Hook.

### 4.4 Strategi state

- [ ] Memahami local state.
- [ ] Mengangkat state (lifting state up).
- [ ] Derived state.
- [ ] State colocation.
- [ ] Memilih antara `useState` dan `useReducer`.
- [ ] Context untuk state lintas component.
- [ ] Menghindari terlalu banyak state global.

**Proyek:** Aplikasi catatan dengan pencarian, filter kategori, penyimpanan lokal, dan custom Hooks.

**Kriteria selesai:** Mampu memilih Hook dan lokasi state berdasarkan kebutuhan, bukan sekadar memakai semua Hook.

---

## Fase 5 — Form dan Validasi

**Tujuan:** Membuat form yang terstruktur, mudah digunakan, dan aman dalam menangani input.

- [ ] Controlled component.
- [ ] Uncontrolled component.
- [ ] Input text, number, checkbox, radio, select, textarea.
- [ ] Menangani submit.
- [ ] Validasi client-side.
- [ ] Menampilkan pesan error per field.
- [ ] Menangani touched/dirty state.
- [ ] Form dinamis dan field array.
- [ ] Reset form.
- [ ] Aksesibilitas form.
- [ ] Menghindari duplikasi state form.
- [ ] Mengenal React Hook Form.
- [ ] Mengenal schema validation dengan Zod atau Yup.
- [ ] Validasi server tetap wajib meskipun sudah ada validasi client.

**Proyek:** Form registrasi dan pengelolaan profil dengan validasi, pesan error, dan submit ke API.

---

## Fase 6 — Integrasi API dan Data Fetching

**Tujuan:** Menghubungkan React dengan backend dan mengelola siklus data server.

### 6.1 Dasar integrasi

- [ ] HTTP request menggunakan `fetch`.
- [ ] Mengirim JSON.
- [ ] Mengirim query parameter.
- [ ] Mengirim header dan authorization.
- [ ] Mengirim multipart/form-data untuk upload.
- [ ] Menangani response dan status code.
- [ ] Menangani timeout dan pembatalan request.
- [ ] Mengelola loading, error, empty, dan success state.
- [ ] Pagination dan infinite scrolling.
- [ ] Search dan filtering dari server.

### 6.2 Pola data fetching

- [ ] Memahami server state vs client state.
- [ ] Mengapa fetching tidak selalu harus dilakukan langsung di `useEffect`.
- [ ] Membuat service/API layer.
- [ ] Memisahkan UI dari logika komunikasi API.
- [ ] Mengelola cache dan invalidation.
- [ ] Refetch dan background update.
- [ ] Optimistic update.
- [ ] Retry dan stale data.

### 6.3 Library

- [ ] Mengenal TanStack Query.
- [ ] `useQuery`.
- [ ] `useMutation`.
- [ ] Query key.
- [ ] Cache dan invalidation.
- [ ] Pagination dan infinite query.
- [ ] Error handling dan retry policy.
- [ ] Mengenal SWR sebagai alternatif.

**Proyek:** Dashboard data karyawan/produk yang menggunakan REST API, pencarian, filter, pagination, dan CRUD.

---

## Fase 7 — Routing dan Navigasi

**Tujuan:** Membuat aplikasi React multi-halaman tanpa reload penuh.

- [ ] Konsep SPA dan routing.
- [ ] Client-side routing.
- [ ] Mengenal React Router.
- [ ] Membuat route.
- [ ] Link dan navigasi programatik.
- [ ] Dynamic route dan route parameter.
- [ ] Query string dan URL search params.
- [ ] Nested routes.
- [ ] Layout route.
- [ ] Index route.
- [ ] 404 / not found route.
- [ ] Protected route sebagai pola UI, bukan pengganti otorisasi backend.
- [ ] Route-level lazy loading.
- [ ] Loading dan error boundary pada route.
- [ ] Navigasi kembali dan forward.

**Proyek:** Aplikasi admin dengan halaman dashboard, daftar data, detail, tambah, edit, dan halaman tidak ditemukan.

---

## Fase 8 — Styling dan UI Ecosystem

**Tujuan:** Membangun antarmuka konsisten, responsive, dan reusable.

### 8.1 Styling React

- [ ] CSS biasa di React.
- [ ] CSS Modules.
- [ ] CSS-in-JS: konsep dan trade-off.
- [ ] Utility-first CSS.
- [ ] Tailwind CSS.
- [ ] Conditional class.
- [ ] Responsive layout.
- [ ] Design token dan CSS variables.
- [ ] Dark mode.
- [ ] Mengelola style component agar konsisten.

### 8.2 UI component library

- [ ] Mengenal Ant Design.
- [ ] Mengenal Material UI.
- [ ] Mengenal Chakra UI atau library sejenis.
- [ ] Memahami kapan menggunakan component library.
- [ ] Theming dan customization.
- [ ] Membuat reusable UI component sendiri.
- [ ] Memahami trade-off ukuran bundle dan fleksibilitas.

### 8.3 UI/UX dan aksesibilitas

- [ ] Semantic HTML dalam component.
- [ ] Keyboard navigation.
- [ ] Focus management.
- [ ] ARIA hanya ketika diperlukan.
- [ ] Kontras warna.
- [ ] Responsive dan mobile-first.
- [ ] Loading skeleton dan feedback interaksi.
- [ ] Empty state dan error state.

**Proyek:** Bangun design system mini berisi Button, Input, Select, Modal, Table, Alert, Badge, dan Pagination.

---

## Fase 9 — State Management Lanjutan

**Tujuan:** Menentukan solusi state management sesuai skala dan kompleksitas aplikasi.

- [ ] Memetakan local state, shared state, URL state, dan server state.
- [ ] Kapan Context cukup digunakan.
- [ ] Keterbatasan Context untuk state yang sering berubah.
- [ ] Mengenal Zustand.
- [ ] Membuat store dan selector di Zustand.
- [ ] Persist state bila diperlukan.
- [ ] Mengenal Redux Toolkit.
- [ ] Store, slice, reducer, action, dan selector.
- [ ] Async thunk atau RTK Query.
- [ ] Middleware dan Redux DevTools.
- [ ] Membandingkan Zustand, Redux Toolkit, dan Context.
- [ ] Menghindari global state yang tidak diperlukan.

**Proyek:** Aplikasi shopping cart atau admin dashboard dengan autentikasi UI, preferensi pengguna, dan state lintas halaman.

---

## Fase 10 — Testing dan Quality Assurance

**Tujuan:** Memastikan component dan alur aplikasi bekerja sesuai harapan.

### 10.1 Dasar testing

- [ ] Tujuan unit, integration, dan end-to-end testing.
- [ ] Test case, assertion, dan mocking.
- [ ] Test behavior, bukan detail implementasi internal.
- [ ] Test untuk kondisi normal, error, dan edge case.

### 10.2 Testing React

- [ ] Vitest.
- [ ] React Testing Library.
- [ ] Render component dalam test.
- [ ] Query element berdasarkan role/label/text.
- [ ] Simulasi interaksi dengan user-event.
- [ ] Test props dan conditional rendering.
- [ ] Test form validation.
- [ ] Test asynchronous UI.
- [ ] Mock API request.
- [ ] Test custom Hooks bila relevan.
- [ ] Coverage dan batas kegunaannya.

### 10.3 End-to-end testing

- [ ] Mengenal Playwright atau Cypress.
- [ ] Test alur login.
- [ ] Test CRUD.
- [ ] Test navigasi.
- [ ] Test responsive behavior pada viewport berbeda.
- [ ] Menjalankan test di CI.

**Proyek:** Tambahkan unit/integration test dan E2E test untuk aplikasi admin dari fase sebelumnya.

---

## Fase 11 — TypeScript dengan React

**Tujuan:** Menulis aplikasi React yang lebih aman dan mudah dirawat dengan tipe statis.

> TypeScript dapat dipelajari setelah konsep React dan JavaScript cukup kuat. Jangan menjadikan TypeScript sebagai penghalang untuk memahami dasar React.

- [ ] Membuat proyek React + TypeScript.
- [ ] Type annotation dan type inference.
- [ ] `type` dan `interface`.
- [ ] Union dan intersection.
- [ ] Optional property.
- [ ] Function type.
- [ ] Typing props component.
- [ ] Typing `children`.
- [ ] Typing event handler.
- [ ] Typing `useState`.
- [ ] Typing `useReducer`.
- [ ] Typing Context.
- [ ] Typing custom Hooks.
- [ ] Generic component dan function.
- [ ] Typing API response.
- [ ] Discriminated union untuk status UI.
- [ ] Menghindari penggunaan `any` tanpa alasan.
- [ ] Memahami `unknown`, narrowing, dan type guard.

**Proyek:** Migrasikan salah satu proyek React JavaScript ke TypeScript secara bertahap.

---

## Fase 12 — Performance Optimization

**Tujuan:** Mengukur dan memperbaiki masalah performa berdasarkan bukti.

- [ ] Memahami proses render dan commit.
- [ ] Mengetahui penyebab component render ulang.
- [ ] Menghindari state yang tidak diperlukan.
- [ ] Mengoptimalkan struktur component.
- [ ] React DevTools Profiler.
- [ ] `React.memo`.
- [ ] `useMemo` dan `useCallback` secara selektif.
- [ ] Code splitting.
- [ ] `React.lazy` dan `Suspense`.
- [ ] Lazy load route dan component berat.
- [ ] Mengoptimalkan asset gambar.
- [ ] Virtualization untuk list besar.
- [ ] Mengurangi bundle size.
- [ ] Analisis bundle.
- [ ] Debounce dan throttle.
- [ ] Menghindari request berulang.
- [ ] Memahami Core Web Vitals.
- [ ] Mengukur sebelum dan sesudah optimasi.

**Proyek:** Optimalkan halaman tabel dengan ribuan data, pencarian, filter, pagination/virtualization, dan lazy loading.

---

## Fase 13 — Arsitektur Aplikasi React

**Tujuan:** Menyusun aplikasi yang scalable, mudah diuji, dan mudah dikembangkan tim.

- [ ] Memilih struktur folder berdasarkan fitur/domain.
- [ ] Feature-based architecture.
- [ ] Memisahkan component, hooks, services, dan utilities.
- [ ] Membedakan presentational dan container responsibility sebagai konsep.
- [ ] Membuat shared component tanpa over-abstraction.
- [ ] Menentukan batas domain/fitur.
- [ ] Mengelola konfigurasi environment.
- [ ] Error boundary dan strategi error handling.
- [ ] Logging dan monitoring frontend.
- [ ] Authentication flow.
- [ ] Refresh token dan session lifecycle secara aman.
- [ ] Memahami cookie HttpOnly, Secure, SameSite, dan CSRF.
- [ ] Tidak menyimpan credential sensitif di source code.
- [ ] Memahami XSS dan sanitasi output.
- [ ] Authorization harus ditegakkan di backend.
- [ ] Mengelola permission UI tanpa menganggapnya sebagai keamanan backend.
- [ ] Internationalization (i18n).
- [ ] Feature flags.
- [ ] Dokumentasi component dan keputusan arsitektur.

**Proyek:** Aplikasi business dashboard modular dengan autentikasi, role-based UI, beberapa fitur CRUD, API layer, testing, dan dokumentasi.

---

## Fase 14 — React Ecosystem dan Framework

**Tujuan:** Mengenal ekosistem React dan memahami kapan membutuhkan framework.

- [ ] Memahami React sebagai library UI.
- [ ] Mengenal Next.js.
- [ ] Server-side rendering (SSR).
- [ ] Static site generation (SSG).
- [ ] Client-side rendering (CSR).
- [ ] React Server Components pada konteks framework yang mendukung.
- [ ] Hydration.
- [ ] Routing berbasis file pada framework.
- [ ] Data loading dan mutation pada framework.
- [ ] SEO untuk aplikasi web.
- [ ] Mengenal Remix / React Router framework mode sesuai kebutuhan.
- [ ] Memahami trade-off SPA murni vs framework React.

**Praktik:** Buat versi sederhana aplikasi yang sama menggunakan React + Vite dan framework React seperti Next.js, lalu bandingkan kebutuhan dan trade-off-nya.

---

## Fase 15 — Build, Deployment, dan CI/CD

**Tujuan:** Mampu merilis aplikasi React ke lingkungan production.

- [ ] Menjalankan production build.
- [ ] Memahami output build.
- [ ] Mengatur environment variable untuk build.
- [ ] Mengonfigurasi base path bila aplikasi berada di subpath.
- [ ] Deploy static React app ke hosting.
- [ ] Mengenal Nginx sebagai static file server/reverse proxy.
- [ ] Mengatur SPA fallback ke `index.html`.
- [ ] Mengatur cache asset dan compression.
- [ ] HTTPS dan domain.
- [ ] Mengelola konfigurasi API production.
- [ ] CI pipeline: install, lint, test, build.
- [ ] Preview deployment.
- [ ] Monitoring error frontend.
- [ ] Source map dan pengelolaan aksesnya.
- [ ] Rollback dan strategi release.

**Proyek:** Deploy aplikasi dashboard ke hosting atau server sendiri dengan pipeline lint, test, dan build otomatis.

---

## Fase 16 — Materi Mahir dan Pendalaman

**Tujuan:** Mampu mengambil keputusan teknis dan menangani kebutuhan aplikasi kompleks.

- [ ] Memahami lebih dalam reconciliation dan identity component.
- [ ] Memahami state preservation dan reset.
- [ ] Concurrent rendering dan Suspense pada konteks penggunaan yang tepat.
- [ ] Transitions dengan `useTransition`.
- [ ] Deferred value dengan `useDeferredValue`.
- [ ] Optimasi interaksi yang berat.
- [ ] Integrasi WebSocket atau Server-Sent Events.
- [ ] Real-time UI dan sinkronisasi state.
- [ ] Offline capability dan PWA.
- [ ] Accessibility audit.
- [ ] Security review frontend.
- [ ] Monorepo dan workspace bila diperlukan.
- [ ] Micro-frontend: konsep, manfaat, dan kompleksitasnya.
- [ ] Design system pada skala tim.
- [ ] Migrasi dan upgrade versi React.
- [ ] Membaca dokumentasi resmi dan RFC/changelog yang relevan.
- [ ] Code review dan technical decision record.

**Capstone project:** Bangun aplikasi business management yang memiliki:
- [ ] Login dan session lifecycle.
- [ ] Role-based UI dan proteksi otorisasi di backend.
- [ ] Dashboard dengan data dari REST API.
- [ ] CRUD, filter, pencarian, sorting, dan pagination.
- [ ] Form kompleks dengan validasi.
- [ ] State server dan client yang dipisahkan dengan tepat.
- [ ] Routing nested dan lazy loading.
- [ ] Responsive design dan aksesibilitas.
- [ ] Unit/integration test dan E2E test.
- [ ] Error handling, logging, dan monitoring.
- [ ] TypeScript.
- [ ] CI/CD dan deployment production.
- [ ] Dokumentasi setup, arsitektur, dan keputusan teknis.

---

## Urutan Proyek Praktik

| Level | Proyek | Materi utama |
|---|---|---|
| Pemula | Counter dan Todo List | JSX, component, props, state, event |
| Pemula+ | Notes App | Hooks, form, local storage, custom Hook |
| Menengah | Product Catalog | API, loading/error state, search, filter |
| Menengah+ | Admin Dashboard | Routing, CRUD, pagination, form validation |
| Lanjutan | Shopping Cart | State management, derived state, persistence |
| Lanjutan+ | Business Management App | Arsitektur, TypeScript, testing, auth, deployment |
| Mahir | Capstone skala production | Performance, security, CI/CD, monitoring |

## Estimasi Jadwal Belajar

| Periode | Fokus | Hasil yang diharapkan |
|---|---|---|
| Minggu 1–3 | Fondasi web dan JavaScript | Mampu membuat UI dan mengolah data dengan JavaScript |
| Minggu 4 | Tooling dan setup React | Mampu membuat proyek React dengan Vite |
| Minggu 5–7 | Dasar React | Mampu membuat component interaktif |
| Minggu 8–9 | Hooks dan state | Mampu mengelola state dan reusable logic |
| Minggu 10 | Form dan validasi | Mampu membuat form yang baik |
| Minggu 11–12 | API dan data fetching | Mampu mengintegrasikan backend |
| Minggu 13 | Routing | Mampu membuat aplikasi multi-halaman |
| Minggu 14–15 | Styling dan UI ecosystem | Mampu membangun UI konsisten |
| Minggu 16–17 | State management | Mampu memilih solusi state |
| Minggu 18–19 | Testing | Mampu menguji aplikasi |
| Minggu 20–21 | TypeScript | Mampu mengembangkan React dengan tipe statis |
| Minggu 22–24 | Performance dan arsitektur | Mampu merancang aplikasi lebih kompleks |
| Minggu 25–28 | Framework, deployment, capstone | Mampu merilis aplikasi production-ready |

Jadwal ini fleksibel. Jika suatu fase belum dipahami, tambah waktu praktik sebelum berpindah ke fase berikutnya.

## Referensi Belajar

### Dokumentasi utama

- [React — Learn](https://react.dev/learn)
- [React — Reference](https://react.dev/reference/react)
- [React — API Reference](https://react.dev/reference/react)
- [Vite Guide](https://vite.dev/guide/)
- [MDN JavaScript Guide](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide)
- [React Router](https://reactrouter.com/)
- [TanStack Query](https://tanstack.com/query/latest)
- [Zustand](https://zustand.docs.pmnd.rs/)
- [Redux Toolkit](https://redux-toolkit.js.org/)
- [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/)
- [Vitest](https://vitest.dev/guide/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)
- [Next.js Documentation](https://nextjs.org/docs)

### Roadmap acuan

- [roadmap.sh — React Developer Roadmap](https://roadmap.sh/react)

## Checklist Kompetensi Akhir

Anda dapat menganggap telah mencapai level mahir ketika mampu:

- [ ] Menjelaskan cara kerja React dan lifecycle render dengan benar.
- [ ] Merancang component yang reusable dan memiliki tanggung jawab jelas.
- [ ] Memilih Hooks dan strategi state secara tepat.
- [ ] Mengintegrasikan REST API dengan loading, error, cache, dan mutation yang baik.
- [ ] Membangun routing dan form kompleks.
- [ ] Memilih library berdasarkan kebutuhan, bukan tren.
- [ ] Menulis test yang memverifikasi perilaku aplikasi.
- [ ] Menggunakan TypeScript untuk memperkuat kontrak data dan component.
- [ ] Menganalisis dan memperbaiki masalah performa.
- [ ] Menerapkan praktik keamanan frontend yang tepat dan memahami batas tanggung jawab backend.
- [ ] Menyusun arsitektur aplikasi yang dapat dikembangkan tim.
- [ ] Melakukan build, deployment, monitoring, dan pemeliharaan aplikasi production.
- [ ] Mampu membaca dokumentasi resmi dan memecahkan masalah tanpa selalu bergantung pada tutorial.

---

**Catatan penting:** Menguasai React bukan berarti menghafal semua Hooks atau library. Fokus utama adalah memahami model component, aliran data, state, rendering, efek samping, dan cara memilih solusi yang sederhana untuk masalah yang sedang dihadapi.
