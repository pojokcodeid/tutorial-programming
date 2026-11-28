# Roadmap Belajar Svelte: 0 sampai Mahir

> Fokus roadmap ini adalah **Svelte itu sendiri**: syntax, reactivity, component, state, lifecycle, event, forms, snippets, runes, dan pola pengembangan aplikasi Svelte. Materi JavaScript, HTML, CSS, tooling, backend, serta framework lain hanya dibahas seperlunya.

Roadmap disusun dengan pendekatan praktik. Selesaikan setiap tahap dengan mini-project sebelum melanjutkan.

---

## Cara Menggunakan Roadmap

- [ ] Pelajari konsep dan API pada setiap tahap.
- [ ] Praktikkan contoh kecil tanpa menyalin mentah-mentah.
- [ ] Buat mini-project sebagai bukti pemahaman.
- [ ] Refactor project setelah memahami konsep yang baru.
- [ ] Catat bagian yang masih membingungkan dan ulangi.

## Tahap 0 — Mengenal Svelte

### Tujuan
Memahami apa itu Svelte, cara kerjanya, dan struktur aplikasi Svelte.

### Materi
- [ ] Apa itu Svelte dan pendekatan compiler-nya
- [ ] Perbedaan Svelte dengan framework/library UI lain secara garis besar
- [ ] Svelte 5 dan konsep **Runes**
- [ ] Membuat project Svelte menggunakan template resmi
- [ ] Struktur folder dan file dasar
- [ ] Peran file `.svelte`
- [ ] Memahami bagian script, markup, dan style dalam Svelte component
- [ ] Menjalankan development server dan melihat perubahan

### Praktik
- [ ] Buat halaman profil sederhana
- [ ] Ubah teks, markup, dan styling pada component

**Mini-project:** Halaman profil dengan beberapa bagian informasi.

---

## Tahap 1 — Svelte Component & Template Syntax

### Tujuan
Mampu membuat UI menggunakan syntax template Svelte.

### Materi
- [ ] Anatomi component `.svelte`
- [ ] Menulis markup HTML di dalam component
- [ ] Expression `{...}` untuk menampilkan nilai
- [ ] Attribute dan attribute expression
- [ ] Shorthand attribute
- [ ] Class directive dan class expression
- [ ] Style component dan scoped CSS
- [ ] Global style (`:global`)
- [ ] Conditional rendering:
  - [ ] `{#if}`
  - [ ] `{:else if}`
  - [ ] `{:else}`
- [ ] List rendering:
  - [ ] `{#each}`
  - [ ] Keyed each block
  - [ ] `{:else}` pada each
- [ ] `{#key}` block
- [ ] `{@const}` untuk deklarasi nilai di template
- [ ] `{@html}` dan risiko memasukkan HTML yang tidak tepercaya

### Praktik
- [ ] Buat card berdasarkan data
- [ ] Buat daftar item dari array
- [ ] Tampilkan UI berbeda berdasarkan kondisi
- [ ] Gunakan keyed list untuk data dinamis

**Mini-project:** Daftar produk sederhana dengan kategori, kondisi stok, dan tampilan card.

---

## Tahap 2 — Reactivity Svelte 5 (Runes)

### Tujuan
Memahami sistem reactive Svelte 5 dan mengelola perubahan state.

### Materi
- [ ] Mengapa reactivity diperlukan
- [ ] `$state` untuk state reactive
- [ ] Primitive state dan object/array state
- [ ] Memodifikasi object dan array reactive
- [ ] `$state` deep reactivity
- [ ] `$state.raw` dan kapan diperlukan
- [ ] `$state.snapshot` untuk mendapatkan snapshot
- [ ] `$derived` untuk nilai turunan
- [ ] `$derived.by` untuk perhitungan yang lebih kompleks
- [ ] Perbedaan state dan derived state
- [ ] Menghindari state duplikat yang tidak perlu
- [ ] `$effect` dan kapan efek diperlukan
- [ ] `$effect` dependency tracking
- [ ] Cleanup pada effect
- [ ] `$effect.pre`
- [ ] `$effect.root` (konsep dan use case)
- [ ] Menghindari penggunaan `$effect` untuk sekadar menghitung derived value

### Praktik
- [ ] Counter dengan beberapa state
- [ ] Kalkulasi total harga dari array produk
- [ ] Filter data berdasarkan input
- [ ] Simulasi perubahan object nested

**Mini-project:** Shopping cart mini: tambah/kurangi jumlah item, hitung subtotal, dan total otomatis.

---

## Tahap 3 — Props, Data Flow, dan Component Composition

### Tujuan
Membuat component reusable dan memahami aliran data antarcomponent.

### Materi
- [ ] `$props()` pada Svelte 5
- [ ] Props default
- [ ] Destructuring props
- [ ] Prop typing dengan TypeScript (opsional)
- [ ] Props reaktif dan memahami batasan destructuring
- [ ] Mengirim data parent ke child
- [ ] Callback props untuk child ke parent
- [ ] Menggunakan `bind:` untuk binding dua arah secara tepat
- [ ] Component composition
- [ ] Children content dan slot legacy
- [ ] Snippets:
  - [ ] `{#snippet}`
  - [ ] `{@render}`
  - [ ] Snippet sebagai props
  - [ ] Snippet dengan parameter
- [ ] Memilih antara props, callback, binding, dan snippet
- [ ] Membuat component UI reusable

### Praktik
- [ ] Buat `Button`, `Card`, `Badge`, dan `Modal`
- [ ] Buat component tabel yang menerima data
- [ ] Buat component list dengan render item yang dapat dikustomisasi

**Mini-project:** UI component mini-library (Button, Input, Card, Modal, Alert, Table).

---

## Tahap 4 — Event Handling & Bindings

### Tujuan
Mengelola interaksi pengguna dengan pola Svelte.

### Materi
- [ ] Event handler di Svelte 5
- [ ] Event attributes (`onclick`, `oninput`, dan sebagainya)
- [ ] Event handler inline dan function
- [ ] Event object dan target
- [ ] Event bubbling dan propagation
- [ ] `stopPropagation` dan `preventDefault`
- [ ] Perbedaan syntax event Svelte modern dengan syntax legacy `on:`
- [ ] `bind:value`
- [ ] `bind:checked`
- [ ] Binding element properties
- [ ] Binding component props
- [ ] Binding ke state dan batasan penggunaannya
- [ ] `bind:this` untuk referensi element/component
- [ ] Binding ukuran dan scroll (sesuai kebutuhan)
- [ ] Event delegation secara konsep

### Praktik
- [ ] Toggle menu
- [ ] Counter dengan tombol
- [ ] Input yang mengubah state
- [ ] Checkbox dan radio
- [ ] Mengontrol element melalui binding

**Mini-project:** Form interaktif dengan input, checkbox, pilihan, dan preview data langsung.

---

## Tahap 5 — Forms & Validasi

### Tujuan
Membangun form yang terstruktur, reaktif, dan mudah digunakan.

### Materi
- [ ] Form HTML di Svelte
- [ ] `bind:value` untuk input
- [ ] Binding checkbox, radio, select, textarea
- [ ] Binding form ke object state
- [ ] Mengelola nilai default
- [ ] Validasi manual
- [ ] Menampilkan error per field
- [ ] Validasi ketika input berubah dan ketika submit
- [ ] Submit handler
- [ ] `onsubmit` dan `preventDefault`
- [ ] Mengelola loading, success, dan error state
- [ ] Reset form
- [ ] Form component reusable
- [ ] Accessible label dan pesan error

### Praktik
- [ ] Form login
- [ ] Form registrasi dengan validasi
- [ ] Form tambah/edit data
- [ ] Validasi kombinasi beberapa field

**Mini-project:** Form CRUD sederhana dengan validasi, status submit, dan preview hasil.

---

## Tahap 6 — Lifecycle, DOM, dan Actions

### Tujuan
Memahami kapan component dibuat, diperbarui, dan dihancurkan serta berinteraksi dengan DOM.

### Materi
- [ ] Lifecycle component
- [ ] `onMount`
- [ ] `onDestroy`
- [ ] `tick`
- [ ] Lifecycle dalam Svelte 5 dan hubungan dengan effect
- [ ] Memahami kapan kode berjalan di browser dan kapan tidak
- [ ] Menggunakan `bind:this` secara aman
- [ ] DOM manipulation: kapan perlu dan kapan sebaiknya dihindari
- [ ] Svelte actions (`use:`) pada pola legacy/kompatibilitas
- [ ] Action function dan parameter
- [ ] Cleanup action
- [ ] Event listener dan cleanup
- [ ] Timer dan cleanup

### Praktik
- [ ] Fokus otomatis ke input
- [ ] Membuat tooltip sederhana
- [ ] Membuat action untuk click outside
- [ ] Mengelola timer dan listener agar tidak bocor

**Mini-project:** Modal dialog dengan fokus, keyboard handling, dan cleanup yang benar.

---

## Tahap 7 — State Sharing & Context

### Tujuan
Mengelola state yang dipakai banyak component tanpa prop drilling berlebihan.

### Materi
- [ ] Prop drilling dan masalahnya
- [ ] Context API:
  - [ ] `setContext`
  - [ ] `getContext`
  - [ ] `hasContext`
- [ ] Context dengan state rune
- [ ] Context object dan pola provider
- [ ] Membuat state module
- [ ] Shared state antarcomponent
- [ ] Memahami batas state global
- [ ] Menentukan state lokal, shared, atau context
- [ ] Menjaga state tetap terisolasi antarinstance jika dibutuhkan

### Praktik
- [ ] Theme context
- [ ] Authentication UI state (simulasi)
- [ ] State keranjang yang digunakan banyak component
- [ ] Context untuk konfigurasi component

**Mini-project:** Dashboard mini dengan theme context, sidebar, header, dan beberapa component yang berbagi state.

---

## Tahap 8 — Advanced Template & UI Patterns

### Tujuan
Menguasai fitur template dan pola UI yang sering dipakai pada aplikasi nyata.

### Materi
- [ ] Conditional dan list rendering tingkat lanjut
- [ ] Nested blocks
- [ ] Keyed rendering dan identitas item
- [ ] Snippet composition
- [ ] Dynamic component (pola Svelte yang sesuai versi)
- [ ] Transition:
  - [ ] `transition:`
  - [ ] `in:`
  - [ ] `out:`
  - [ ] `transition:` dengan kondisi
- [ ] Built-in transitions
- [ ] Custom transition function
- [ ] Animation:
  - [ ] `animate:`
  - [ ] `flip`
- [ ] Motion:
  - [ ] `Tween`
  - [ ] `Spring`
- [ ] Styling berdasarkan state
- [ ] CSS custom properties dari props
- [ ] Component events dan composition patterns
- [ ] Membuat UI state machine sederhana

### Praktik
- [ ] Accordion
- [ ] Tabs
- [ ] Dropdown
- [ ] Toast notification
- [ ] Animated list
- [ ] Skeleton/loading UI

**Mini-project:** Dashboard UI dengan tabs, dropdown, toast, accordion, dan animasi transisi.

---

## Tahap 9 — Svelte 5 Advanced Reactivity

### Tujuan
Memahami reactivity secara mendalam dan membuat abstraksi state yang reusable.

### Materi
- [ ] Memahami dependency tracking
- [ ] Reactive graph secara konseptual
- [ ] `$state` dalam module
- [ ] Shared reactive state patterns
- [ ] `$derived` versus `$effect`
- [ ] Effect timing dan cleanup
- [ ] Menghindari reactive loops
- [ ] Memahami proxy state dan snapshot
- [ ] State encapsulation
- [ ] Membuat class yang menggunakan `$state`
- [ ] `$state` pada class fields
- [ ] `$derived` pada class
- [ ] Membuat controller/state object
- [ ] Memisahkan logic dari UI component
- [ ] Reusable state logic tanpa membuat abstraksi berlebihan

### Praktik
- [ ] Buat counter controller
- [ ] Buat search/filter state reusable
- [ ] Buat pagination state reusable
- [ ] Buat cart state reusable

**Mini-project:** Implementasi state layer untuk aplikasi katalog (search, filter, sort, pagination, cart).

---

## Tahap 10 — TypeScript dengan Svelte

### Tujuan
Menggunakan TypeScript untuk meningkatkan ketepatan dan maintainability component Svelte.

### Materi
- [ ] `<script lang="ts">`
- [ ] Typing `$state`
- [ ] Typing `$derived`
- [ ] Typing props melalui `$props`
- [ ] Interface/type untuk props
- [ ] Typing callback props
- [ ] Typing event handler
- [ ] Typing snippet parameter
- [ ] Typing context
- [ ] Typing component state
- [ ] Generic component (sesuai kebutuhan)
- [ ] Type narrowing di template
- [ ] Menghindari `any`
- [ ] Type-safe reusable component

### Praktik
- [ ] Refactor component mini-library ke TypeScript
- [ ] Buat generic list/table
- [ ] Buat component input dengan tipe value yang jelas

**Mini-project:** Component library kecil yang typed, reusable, dan memiliki contoh penggunaan.

---

## Tahap 11 — Testing Component Svelte

### Tujuan
Menguji behavior component dan memastikan perubahan tidak merusak UI.

### Materi
- [ ] Strategi testing component
- [ ] Unit test untuk fungsi/state logic
- [ ] Component testing
- [ ] Memeriksa DOM dan output
- [ ] Simulasi user interaction
- [ ] Testing props
- [ ] Testing callback props
- [ ] Testing bindings
- [ ] Testing conditional/list rendering
- [ ] Testing lifecycle dan cleanup
- [ ] Testing async UI
- [ ] Memahami test yang stabil dan tidak bergantung detail implementasi

### Praktik
- [ ] Test Button
- [ ] Test form validation
- [ ] Test modal behavior
- [ ] Test list filter
- [ ] Test loading/error state

**Mini-project:** Tambahkan test untuk component dan fitur utama dari project sebelumnya.

---

## Tahap 12 — Accessibility & Performance

### Tujuan
Membuat component Svelte yang accessible, efisien, dan nyaman digunakan.

### Materi
- [ ] Accessibility warning Svelte
- [ ] Semantic HTML
- [ ] Keyboard navigation
- [ ] Focus management
- [ ] ARIA: kapan dibutuhkan dan kapan tidak
- [ ] Accessible form
- [ ] Accessible modal dan dropdown
- [ ] Reduced motion
- [ ] Optimasi rendering list
- [ ] Key yang tepat pada each block
- [ ] Menghindari state dan effect yang tidak perlu
- [ ] Menghindari update yang tidak perlu
- [ ] Profiling dan pengukuran sebelum optimasi
- [ ] Memahami trade-off antara abstraksi dan kompleksitas

### Praktik
- [ ] Audit keyboard navigation
- [ ] Perbaiki accessibility warning
- [ ] Optimasi list besar
- [ ] Tambahkan reduced-motion behavior

**Mini-project:** Refactor dashboard agar keyboard-accessible dan nyaman untuk pengguna assistive technology.

---

## Tahap 13 — Svelte Expert Patterns

### Tujuan
Mampu merancang component dan state architecture Svelte yang fleksibel untuk aplikasi skala besar.

### Materi
- [ ] Merancang component API
- [ ] Controlled vs uncontrolled component
- [ ] Composition-first design
- [ ] Snippets untuk extensibility
- [ ] Context untuk dependency/state sharing
- [ ] State module dan encapsulation
- [ ] Reusable state logic
- [ ] Component boundaries
- [ ] Membuat design system
- [ ] Mengelola state UI kompleks
- [ ] Error boundary/pola penanganan error sesuai ekosistem Svelte
- [ ] Migrasi syntax legacy ke Svelte 5
- [ ] Memahami compatibility mode dan kapan diperlukan
- [ ] Membaca source code component/library Svelte
- [ ] Menentukan kapan fitur bawaan Svelte cukup dan kapan perlu library

### Praktik
- [ ] Buat API component yang konsisten
- [ ] Buat design tokens dan component primitives
- [ ] Buat state logic reusable untuk beberapa halaman
- [ ] Refactor component yang terlalu besar

**Mini-project:** Design system mini dengan primitives, form controls, overlay, dan component composition.

---

## Tahap 14 — Capstone Project

Pilih satu project dan implementasikan dengan fitur Svelte yang telah dipelajari.

### Opsi Project
- [ ] Task management app
- [ ] Dashboard analytics
- [ ] Inventory management UI
- [ ] Expense tracker
- [ ] E-commerce frontend
- [ ] Admin panel
- [ ] Kanban board

### Checklist Capstone
- [ ] Component terstruktur dan reusable
- [ ] Menggunakan `$state`, `$derived`, dan `$effect` secara tepat
- [ ] Props dan callback props jelas
- [ ] State sharing menggunakan context/module jika diperlukan
- [ ] Form dan validasi
- [ ] Loading, empty, success, dan error states
- [ ] Transitions/animations secukupnya
- [ ] TypeScript
- [ ] Accessibility
- [ ] Testing component penting
- [ ] Tidak ada reactive loop atau effect yang tidak diperlukan
- [ ] Dokumentasi singkat untuk component/state architecture

---

## Ringkasan Urutan Belajar

| Tahap | Fokus | Hasil |
|---|---|---|
| 0 | Pengenalan Svelte | Project pertama |
| 1 | Template syntax | UI dari data dan kondisi |
| 2 | Runes & reactivity | State dan derived value |
| 3 | Props & composition | Component reusable |
| 4 | Events & bindings | UI interaktif |
| 5 | Forms | Form tervalidasi |
| 6 | Lifecycle & DOM | Integrasi DOM dan cleanup |
| 7 | Context & shared state | State lintas component |
| 8 | UI patterns | UI kompleks dan animasi |
| 9 | Advanced reactivity | State logic reusable |
| 10 | TypeScript | Component typed |
| 11 | Testing | Component teruji |
| 12 | Accessibility & performance | UI berkualitas |
| 13 | Expert patterns | Arsitektur component |
| 14 | Capstone | Aplikasi lengkap |

## Kriteria Sudah Mahir Svelte

Anda dapat dikatakan mahir jika mampu:

- [ ] Membuat component tanpa bergantung tutorial.
- [ ] Memahami Svelte 5 Runes dan memilih rune yang tepat.
- [ ] Mengelola state tanpa menumpuk `$effect` yang tidak diperlukan.
- [ ] Membuat component reusable dengan API yang baik.
- [ ] Memahami props, callback, binding, snippets, dan context.
- [ ] Mengelola lifecycle, DOM, event listener, dan cleanup.
- [ ] Membuat forms, transitions, animations, dan UI patterns.
- [ ] Menggunakan TypeScript dalam component Svelte.
- [ ] Menulis test untuk behavior component.
- [ ] Menjaga accessibility dan performa.
- [ ] Membaca serta memahami component Svelte buatan orang lain.
- [ ] Membangun aplikasi end-to-end dengan struktur Svelte yang maintainable.

---

## Referensi Utama

- Dokumentasi resmi Svelte: https://svelte.dev/docs
- Tutorial resmi Svelte: https://svelte.dev/tutorial
- Playground Svelte: https://svelte.dev/playground

> **Catatan:** Prioritaskan dokumentasi Svelte 5 dan Runes untuk project baru. Syntax legacy tetap perlu dikenali agar dapat membaca dan memelihara project Svelte lama.
