# Roadmap Belajar Alpine.js dari 0 sampai Mahir

Roadmap ini **fokus pada Alpine.js saja**. Diasumsikan sudah memahami HTML, CSS, dan JavaScript, termasuk DOM, event, function, array/object, Promise, `async/await`, dan `fetch`.

Target akhir: mampu membangun UI interaktif dengan Alpine.js, menyusun komponen reusable, mengelola state, berintegrasi dengan API/backend, serta membuat aplikasi yang terstruktur, accessible, aman, dan siap production.

## Cara Belajar

- [ ] Ikuti fase secara berurutan.
- [ ] Praktikkan setiap directive pada halaman kecil.
- [ ] Bangun proyek mini setelah menyelesaikan beberapa topik.
- [ ] Gunakan dokumentasi resmi untuk memastikan sintaks sesuai versi Alpine yang dipakai.
- [ ] Fokus memahami pola Alpine, bukan hanya menghafal directive.

---

## Fase 1 — Pengenalan dan Setup Alpine.js

### 1.1 Konsep Alpine.js
- [ ] Filosofi Alpine.js: menambahkan interaktivitas langsung pada markup
- [ ] Cara Alpine menginisialisasi dan mengelola elemen
- [ ] Alpine.js sebagai progressive enhancement
- [ ] Perbedaan Alpine dengan framework SPA dan manipulasi DOM manual
- [ ] Kapan Alpine cocok: widget, halaman server-rendered, admin panel, dan UI interaktif ringan-menengah

### 1.2 Instalasi dan konfigurasi
- [ ] Memulai Alpine melalui CDN
- [ ] Memasang Alpine melalui npm
- [ ] Menggunakan Alpine bersama Vite atau bundler
- [ ] Memahami entry point aplikasi
- [ ] Memahami urutan registrasi komponen/plugin dan `Alpine.start()`
- [ ] Menghindari pemanggilan `Alpine.start()` lebih dari sekali
- [ ] Memahami perbedaan setup development dan production

**Latihan:** pasang Alpine dan buat halaman dengan satu komponen counter.

---

## Fase 2 — Directive Inti

Pelajari directive berikut sampai benar-benar memahami kapan dan bagaimana menggunakannya.

### 2.1 State dan inisialisasi
- [ ] `x-data`
- [ ] `x-init`
- [ ] Method dan property di dalam `x-data`
- [ ] Scope parent-child
- [ ] Nested component dan akses data dari scope terdekat

### 2.2 Menampilkan dan mengikat data
- [ ] `x-text`
- [ ] `x-html` dan risiko keamanan
- [ ] `x-bind` / shorthand `:`
- [ ] Binding atribut seperti `:class`, `:style`, `:disabled`, `:value`
- [ ] Binding class dengan object dan array
- [ ] Binding style secara dinamis

### 2.3 Event
- [ ] `x-on` / shorthand `@`
- [ ] `$event`
- [ ] Event modifier `.prevent`, `.stop`, `.once`
- [ ] Modifier keyboard seperti `.enter` dan `.escape`
- [ ] Modifier mouse yang relevan
- [ ] Event bubbling dan propagation
- [ ] Custom event dengan `$dispatch`

### 2.4 Conditional dan list rendering
- [ ] `x-show`
- [ ] `x-if`
- [ ] Perbedaan `x-show` dan `x-if`
- [ ] `x-for`
- [ ] Key pada `x-for`
- [ ] Empty state dan conditional rendering

### 2.5 Form binding
- [ ] `x-model`
- [ ] `x-model` pada input, textarea, select, checkbox, dan radio
- [ ] Modifier `.trim`, `.number`, `.lazy`, `.debounce`
- [ ] Binding nilai dan status form
- [ ] Reset form dan pengelolaan state form

**Latihan:** buat counter, toggle, dropdown, tabs, daftar dinamis, dan form sederhana tanpa framework lain.

---

## Fase 3 — Magic Properties dan Fitur Reaktif

### 3.1 Magic properties
- [ ] `$el`
- [ ] `$refs`
- [ ] `$root`
- [ ] `$data`
- [ ] `$dispatch`
- [ ] `$watch`
- [ ] `$nextTick`
- [ ] `$id`

### 3.2 Mengelola reaktivitas
- [ ] Memahami perubahan state dan pembaruan DOM
- [ ] Menggunakan getter untuk nilai turunan
- [ ] Mengamati perubahan dengan `$watch`
- [ ] Menghindari watcher yang saling memicu tanpa batas
- [ ] Menggunakan `$nextTick` saat perlu menunggu DOM selesai diperbarui
- [ ] Mengelola state array dan object

### 3.3 Lifecycle komponen
- [ ] Method `init()`
- [ ] Method `destroy()`
- [ ] Kapan `x-init` dijalankan
- [ ] Inisialisasi komponen secara tepat
- [ ] Membersihkan event listener atau resource
- [ ] Mencegah inisialisasi dan side effect ganda

**Latihan:** buat komponen search dengan debounce, watcher, dan fokus otomatis pada input.

---

## Fase 4 — Membuat UI Interaktif

### 4.1 Komponen UI umum
- [ ] Dropdown
- [ ] Modal/dialog
- [ ] Tabs
- [ ] Accordion
- [ ] Tooltip
- [ ] Toast/notification
- [ ] Drawer/sidebar
- [ ] Multi-step form

### 4.2 Transisi dan animasi
- [ ] `x-transition`
- [ ] Transisi enter dan leave
- [ ] Durasi, delay, opacity, dan scale
- [ ] Menggabungkan transition dengan `x-show`
- [ ] Memahami batas penggunaan transition
- [ ] Menghormati `prefers-reduced-motion`

### 4.3 Interaksi lanjutan
- [ ] Klik di luar komponen untuk menutup dropdown
- [ ] Menutup modal dengan Escape
- [ ] Menangani focus saat modal dibuka dan ditutup
- [ ] Menangani event antar-komponen
- [ ] Menjaga state komponen tetap konsisten

**Proyek fase:** bangun UI kit kecil berisi dropdown, modal, tabs, accordion, dan toast.

---

## Fase 5 — Komponen Reusable dengan `Alpine.data()`

### 5.1 Registrasi data component
- [ ] Mengenal `Alpine.data()`
- [ ] Mendaftarkan component sebelum Alpine dijalankan
- [ ] Membuat factory component
- [ ] Mengirim parameter konfigurasi ke component
- [ ] Memisahkan logic dari markup yang panjang
- [ ] Menentukan method dan state publik component

### 5.2 Pola component
- [ ] Component mandiri dengan `x-data`
- [ ] Component nested
- [ ] Komunikasi parent-child melalui scope
- [ ] Komunikasi melalui `$dispatch`
- [ ] Menentukan kapan component perlu dipisah
- [ ] Menghindari component yang terlalu besar

### 5.3 Struktur kode
- [ ] Memisahkan component ke file JavaScript
- [ ] Mengelompokkan component berdasarkan fitur
- [ ] Menetapkan pola nama component
- [ ] Menjaga markup tetap mudah dibaca
- [ ] Memindahkan expression kompleks ke method component

**Latihan:** buat reusable `dropdown()`, `modal()`, `tabs()`, dan `searchableSelect()`.

---

## Fase 6 — Global State dengan `Alpine.store()`

- [ ] Memahami kebutuhan state global
- [ ] Membuat store dengan `Alpine.store()`
- [ ] Mengakses store dari markup
- [ ] Mengubah state dan menjalankan method store
- [ ] Membuat store tema/dark mode
- [ ] Membuat store notifikasi
- [ ] Mengelola state autentikasi UI secara terbatas
- [ ] Menghindari memasukkan seluruh state aplikasi ke store
- [ ] Memahami dampak global state terhadap testing dan debugging

**Proyek fase:** dashboard dengan store tema, sidebar, dan notifikasi global.

---

## Fase 7 — Form Kompleks dan Validasi

- [ ] Mengelola state form yang memiliki banyak field
- [ ] Validasi required dan format
- [ ] Validasi antar-field
- [ ] Menampilkan error per field
- [ ] Validasi saat input, blur, dan submit
- [ ] Menangani status submitting
- [ ] Mencegah submit berulang
- [ ] Menampilkan success dan error response
- [ ] Reset form setelah berhasil
- [ ] Form multi-step
- [ ] Menyimpan draft form jika dibutuhkan
- [ ] Memisahkan validasi UX di frontend dan validasi utama di backend

**Proyek fase:** form multi-step dengan validasi, ringkasan data, dan status submit.

---

## Fase 8 — Integrasi API dan Backend

### 8.1 Pola request
- [ ] Menjalankan request dari method component
- [ ] Mengelola `loading`, `error`, `success`, dan `empty`
- [ ] Menangani response JSON
- [ ] Menangani status HTTP non-2xx
- [ ] Menggunakan `try/catch/finally`
- [ ] Membatalkan request dengan `AbortController`
- [ ] Mencegah race condition pada pencarian
- [ ] Debounce request pencarian

### 8.2 CRUD dengan Alpine
- [ ] GET dan menampilkan data
- [ ] POST untuk membuat data
- [ ] PUT/PATCH untuk mengubah data
- [ ] DELETE dengan konfirmasi
- [ ] Search, filter, dan sorting
- [ ] Pagination client-side dan server-side
- [ ] Refresh data setelah mutation
- [ ] Optimistic update dan rollback jika diperlukan

### 8.3 Pemisahan API service
- [ ] Memisahkan fungsi request dari component
- [ ] Membuat helper/base API client
- [ ] Mengatur base URL
- [ ] Menangani error secara konsisten
- [ ] Menghindari duplikasi kode request
- [ ] Menjaga data sensitif tidak terekspos di frontend

**Proyek fase:** aplikasi CRUD dengan Alpine.js yang terhubung ke REST API.

---

## Fase 9 — Plugin Resmi Alpine.js

Pelajari plugin sesuai kebutuhan proyek dan pastikan kompatibel dengan versi Alpine yang digunakan.

- [ ] **Persist** — menyimpan state tertentu pada browser
- [ ] **Collapse** — membuat konten expand/collapse
- [ ] **Focus** — membantu focus management dan focus trap
- [ ] **Intersect** — menjalankan aksi saat elemen masuk viewport
- [ ] **Resize** — merespons perubahan ukuran elemen
- [ ] **Morph** — memperbarui DOM dengan teknik morphing
- [ ] **Mask** — membantu format input
- [ ] **Anchor** — membantu positioning elemen
- [ ] **Sort** — membantu interaksi sorting/drag-and-drop bila sesuai versi

Untuk setiap plugin:
- [ ] Pahami API dan batasannya
- [ ] Pelajari cara instalasi CDN dan npm bila tersedia
- [ ] Uji interaksi keyboard dan mobile
- [ ] Periksa dampaknya terhadap state dan DOM
- [ ] Gunakan hanya jika memberikan manfaat nyata

**Proyek fase:** form dengan draft tersimpan, accordion, focus management, dan input mask.

---

## Fase 10 — Alpine.js dengan Vite dan Backend Template

### 10.1 Alpine dalam bundler
- [ ] Instal Alpine melalui npm
- [ ] Menggunakan Vite untuk development dan build
- [ ] Mendaftarkan `Alpine.data()` sebelum `Alpine.start()`
- [ ] Mendaftarkan store dan plugin
- [ ] Memisahkan component ke module
- [ ] Mengatur CSS dan asset
- [ ] Memahami production build dan dependency

### 10.2 Integrasi server-rendered
- [ ] Menggunakan Alpine pada halaman yang dirender backend
- [ ] Mengintegrasikan Alpine dengan template seperti CFML/Lucee, Blade, atau template engine lain
- [ ] Menyediakan initial data dari server secara aman
- [ ] Memahami escaping HTML dan JSON
- [ ] Menghindari konflik antara backend rendering dan Alpine
- [ ] Memilih bagian halaman yang perlu interaktivitas Alpine

**Proyek fase:** halaman server-rendered dengan widget Alpine dan build production.

---

## Fase 11 — Aksesibilitas, Keamanan, Testing, dan Debugging

### 11.1 Aksesibilitas
- [ ] Semua interaksi dapat digunakan dengan keyboard
- [ ] Mengelola focus pada modal dan dialog
- [ ] Menggunakan atribut ARIA sesuai kebutuhan
- [ ] Menyediakan label accessible
- [ ] Mengumumkan status dinamis melalui live region bila perlu
- [ ] Menangani reduced motion
- [ ] Menguji dropdown, tabs, dan modal tanpa mouse

### 11.2 Keamanan
- [ ] Menghindari `x-html` untuk data tidak tepercaya tanpa sanitasi
- [ ] Mencegah XSS dari konten API atau input pengguna
- [ ] Tidak menyimpan secret di kode frontend
- [ ] Memahami CSRF dan CORS sesuai arsitektur backend
- [ ] Tidak menganggap UI yang disembunyikan sebagai kontrol otorisasi
- [ ] Selalu validasi dan otorisasi data di backend

### 11.3 Testing dan debugging
- [ ] Membaca error expression Alpine
- [ ] Memeriksa state dan event melalui DevTools
- [ ] Menguji method component secara terpisah
- [ ] Menguji interaksi browser dengan Playwright atau Cypress
- [ ] Menguji form, modal, dropdown, dan CRUD
- [ ] Menguji loading/error/empty state
- [ ] Menguji production build

---

## Fase 12 — Performa dan Pola Mahir

- [ ] Menghindari state yang tidak dibutuhkan
- [ ] Menghindari expression berat di markup
- [ ] Memecah component besar
- [ ] Menghindari watcher berantai yang tidak perlu
- [ ] Menggunakan debounce/throttle pada event yang sering terjadi
- [ ] Mengelola list besar dengan pagination atau solusi virtualisasi eksternal
- [ ] Mengukur performa sebelum optimasi
- [ ] Mengoptimalkan bundle dan dependency
- [ ] Memahami Content Security Policy dan batasan evaluasi expression Alpine
- [ ] Menentukan kapan Alpine mulai tidak cocok untuk kompleksitas aplikasi

---

## Proyek Portofolio

### Proyek 1 — Alpine UI Kit
- [ ] Dropdown
- [ ] Modal
- [ ] Tabs
- [ ] Accordion
- [ ] Toast
- [ ] Tooltip
- [ ] Keyboard accessibility

### Proyek 2 — Task Manager
- [ ] CRUD task
- [ ] Filter dan search
- [ ] Prioritas dan status
- [ ] Persistensi state
- [ ] Component reusable

### Proyek 3 — Admin Dashboard
- [ ] Sidebar responsif
- [ ] Data table
- [ ] Search/filter/pagination
- [ ] Form tambah dan edit
- [ ] Konfirmasi delete
- [ ] API service terpisah
- [ ] Loading/error/empty state

### Proyek 4 — Aplikasi Server-rendered
- [ ] Alpine pada template backend
- [ ] Data awal dari server
- [ ] Widget interaktif tanpa SPA penuh
- [ ] Form dengan fallback yang baik
- [ ] Build dan deployment

### Proyek 5 — Capstone
Bangun aplikasi seperti inventaris, helpdesk, atau employee directory dengan:
- [ ] Struktur `Alpine.data()` yang jelas
- [ ] Store global seperlunya
- [ ] CRUD API
- [ ] Validasi form
- [ ] Plugin yang relevan
- [ ] Aksesibilitas keyboard
- [ ] Testing otomatis
- [ ] Dokumentasi setup dan keputusan teknis
- [ ] Production build

---

## Checklist Kompetensi Mahir

- [ ] Memahami seluruh directive inti dan memilihnya dengan tepat
- [ ] Mengelola scope, state, dan lifecycle
- [ ] Menggunakan magic properties dengan benar
- [ ] Membuat component reusable melalui `Alpine.data()`
- [ ] Menggunakan `Alpine.store()` secara proporsional
- [ ] Membuat form kompleks dan validasi
- [ ] Mengintegrasikan REST API dengan error handling
- [ ] Menggunakan plugin resmi secara selektif
- [ ] Mengintegrasikan Alpine dengan backend server-rendered
- [ ] Menjaga keamanan dan aksesibilitas
- [ ] Menguji, debugging, dan mengoptimalkan aplikasi
- [ ] Menilai kapan Alpine cukup dan kapan perlu framework lain

## Referensi Resmi

- [Alpine.js](https://alpinejs.dev/)
- [Start Here](https://alpinejs.dev/start-here)
- [Directives](https://alpinejs.dev/directives)
- [Magics](https://alpinejs.dev/magics)
- [Alpine.data()](https://alpinejs.dev/globals/alpine-data)
- [Alpine.store()](https://alpinejs.dev/globals/alpine-store)
- [Plugins](https://alpinejs.dev/plugins)

## Rencana Belajar 6 Minggu (Opsional)

| Minggu | Fokus | Target praktik |
|---|---|---|
| 1 | Setup, directive inti, scope | Counter, dropdown, list |
| 2 | Magic properties, reactivity, lifecycle | Search dan custom event |
| 3 | UI interaktif dan reusable component | UI kit |
| 4 | Store, form kompleks, API | CRUD mini |
| 5 | Plugin, Vite, backend template | Dashboard terstruktur |
| 6 | Aksesibilitas, testing, optimasi | Capstone siap production |

Durasi dapat disesuaikan. Ukur kemajuan dari kemampuan membangun fitur secara mandiri, bukan jumlah directive yang dihafal.
