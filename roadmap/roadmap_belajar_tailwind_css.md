# 🚀 Roadmap Belajar Tailwind CSS: Dari 0 Sampai Mahir

Panduan belajar terstruktur yang berfokus penuh pada penguasaan **Tailwind CSS** (termasuk arsitektur terbaru v4), mulai dari konsep dasar *utility-first* hingga arsitektur skala produksi.

---

## 🟢 Fase 1: Arsitektur, Filosofi & Setup (Minggu 1)

Memahami cara kerja mesin Tailwind di balik layar dan menyiapkan lingkungan kerja yang optimal.

### 1. Filosofi & Cara Kerja Tailwind

* [ ] Memahami paradigma *Utility-First* dan perbedaannya dengan pendekatan komponen tradisional.
* [ ] Memahami cara kerja JIT (*Just-In-Time*) Engine / Oxide Engine dalam memindai file dan menghasilkan CSS secara *on-demand*.
* [ ] Menguasai navigasi Dokumentasi Resmi Tailwind CSS (cara mencari properti CSS ke dalam *utility class* dengan cepat).

### 2. Instalasi & Tooling

* [ ] Eksperimen cepat menggunakan **Tailwind Play** (online playground).
* [ ] Setup proyek menggunakan **Tailwind CLI** atau integrasi *build tool* (**Vite** / PostCSS).
* [ ] Memahami struktur konfigurasi modern: **CSS-First Configuration** (`@import "tailwindcss";` dan `@theme` pada v4) serta perbandingannya dengan `tailwind.config.js` (v3).
* [ ] **Wajib:** Menginstal dan mengonfigurasi ekstensi **Tailwind CSS IntelliSense** di VS Code untuk *autocomplete*, *linting*, dan *hover preview*.

---

## 🟡 Fase 2: Sistem Desain & Utility Inti (Minggu 2)

Menguasai konvensi penamaan (*naming convention*) dan skala desain bawaan Tailwind.

### 1. Skala Spacing & Sizing

* [ ] Memahami sistem skala numerik Tailwind (1 unit = `0.25rem` / `4px`).
* [ ] *Padding* (`p-*`, `px-*`, `py-*`, `ps-*`, `pe-*`) dan *Margin* (`m-*`, `-m-*` untuk nilai negatif).
* [ ] *Space Between* (`space-x-*`, `space-y-*`) vs *Gap* (`gap-*`).
* [ ] *Sizing*: `w-*`, `h-*`, `size-*` (untuk lebar dan tinggi yang sama), `min-w-*`, `max-w-*` (seperti `max-w-prose`, `max-w-7xl`).

### 2. Sistem Warna & Tipografi

* [ ] Memahami skala warna Tailwind (`50` hingga `950`) dan *opacity modifier* (`bg-indigo-600/75`, `text-slate-900/50`).
* [ ] Tipografi: `font-sans`, `font-serif`, `font-mono`, skala ukuran (`text-xs` - `text-9xl`), `leading-*`, dan `tracking-*`.
* [ ] Efek visual: `shadow-*`, `ring-*` (sangat penting untuk *focus states*), `backdrop-blur-*`, dan gradien (`bg-linear-to-r` / `bg-gradient-to-r`, `from-*`, `via-*`, `to-*`).

---

## 🟠 Fase 3: Layouting & Responsive System (Minggu 3)

Menerapkan tata letak kompleks dan responsif menggunakan *prefix* Tailwind.

### 1. Layout Utilities

* [ ] Utilitas Flexbox (`flex`, `inline-flex`, `flex-col`, `justify-*`, `items-*`, `grow`, `shrink`).
* [ ] Utilitas Grid (`grid`, `grid-cols-*`, `col-span-*`, `grid-rows-*`, `subgrid`).
* [ ] Posisi & Tumpukan (`relative`, `absolute`, `fixed`, `sticky`, `inset-*`, `z-*`).

### 2. Breakpoint & Responsive Prefixes

* [ ] Menerapkan strategi *Mobile-First* dengan *breakpoint prefixes*: `sm:`, `md:`, `lg:`, `xl:`, `2xl:`.
* [ ] Mengatur *custom breakpoints* dan *max-width breakpoints* (`max-md:`, `max-lg:`).
* [ ] **Container Queries:** Menggunakan `@container` pada elemen induk dan *prefix* `@sm:`, `@md:`, `@lg:` pada elemen anak agar komponen responsif terhadap wadahnya, bukan layar.

---

## 🔵 Fase 4: Variants, Modifiers & Interaktivitas (Minggu 4)

Memanfaatkan kekuatan *variants* Tailwind untuk menangani berbagai *state* elemen secara deklaratif.

### 1. State & Pseudo-Class Variants

* [ ] Interaksi pengguna: `hover:`, `focus:`, `focus-visible:`, `focus-within:`, `active:`.
* [ ] State Form: `disabled:`, `checked:`, `indeterminate:`, `invalid:`, `required:`, `placeholder-shown:`.
* [ ] Struktural & Pseudo-elements: `first:`, `last:`, `odd:`, `even:`, `before:`, `after:`, `selection:`, `marker:`.

### 2. Relational Variants (`group` & `peer`)

* [ ] **`group` & `group-*`:** Mengubah gaya elemen anak berdasarkan *state* elemen induk (termasuk *named groups* seperti `group/card` dan `group-hover/card:`).
* [ ] **`peer` & `peer-*`:** Mengubah gaya elemen berdasarkan *state* elemen saudara sebelumnya (termasuk *named peers* seperti `peer/email`).
* [ ] **`has-*`:** Styling elemen induk berdasarkan kondisi elemen anaknya (contoh: `has-[:checked]:bg-blue-50`).

### 3. Transisi & Animasi

* [ ] Mengontrol transisi: `transition-*`, `duration-*`, `ease-*`, `delay-*`.
* [ ] Transformasi 2D/3D: `scale-*`, `rotate-*`, `translate-*`, `skew-*`.
* [ ] Animasi bawaan (`animate-spin`, `animate-pulse`, `animate-bounce`) dan animasi *entry* (`starting:` untuk transisi `@starting-style`).

---

## 🟣 Fase 5: Kustomisasi & Arsitektur CSS (Minggu 5)

Menyesuaikan Tailwind dengan kebutuhan *Design System* spesifik dan menjaga kebersihan kode.

### 1. Dark Mode & Theming

* [ ] Menggunakan variant `dark:` untuk mendukung tema gelap.
* [ ] Mengonfigurasi strategi Dark Mode (berdasarkan preferensi sistem OS vs kelas/atribut manual seperti `.dark`).
* [ ] Membuat *multi-theme* menggunakan CSS Variables yang dipetakan ke dalam konfigurasi tema Tailwind.

### 2. Escape Hatches (Arbitrary Values & Properties)

* [ ] **Arbitrary Values:** Menyisipkan nilai *hardcoded* saat dibutuhkan (`w-[342px]`, `top-[117px]`, `bg-[#1e293b]`).
* [ ] **Arbitrary Properties:** Menulis properti CSS yang belum didukung Tailwind secara langsung (`[mask-type:luminance]`, `[writing-mode:vertical-rl]`).
* [ ] **Arbitrary Variants:** Membuat selektor kustom langsung di HTML (`[&>p]:mt-4`, `[&_svg]:size-5`).

### 3. Directives & Ekstensi

* [ ] Memahami penggunaan `@layer base`, `@layer components`, dan `@layer utilities`.
* [ ] Menggunakan `@apply` secara bijak (hanya untuk elemen dasar seperti *typography* atau tombol global, hindari abstraksi berlebihan).
* [ ] Menggunakan `@utility` (pada v4) untuk membuat *utility class* kustom yang mendukung *variants* (`hover:`, `md:`, dll.).
* [ ] Menggunakan plugin resmi: `@tailwindcss/typography` (class `prose` untuk styling konten Markdown/CMS) dan `@tailwindcss/forms`.

---

## 🔴 Fase 6: Skala Produksi & Ekosistem Modern (Minggu 6+)

Integrasi dengan *framework* JavaScript modern dan standar industri dalam tim.

### 1. Integrasi Component-Based Frameworks

* [ ] Menerapkan pola *component-driven* di React, Vue, Next.js, atau Svelte (memecah pengulangan *class* menjadi komponen, bukan menggunakan `@apply`).
* [ ] Menggabungkan **`clsx`** (untuk logika kondisional) dan **`tailwind-merge`** (untuk mengatasi konflik *class* saat *override* prop `className`).
* [ ] Membangun sistem varian komponen yang terstruktur menggunakan **CVA (Class Variance Authority)** atau **Tailwind Variants**.
* [ ] Eksplorasi ekosistem *Headless UI* yang dibangun di atas Tailwind (seperti **Shadcn UI**, Radix UI, atau Headless UI).

### 2. Code Quality & Optimasi Produksi

* [ ] Menginstal dan mengonfigurasi **`prettier-plugin-tailwindcss`** agar urutan *class* selalu konsisten secara otomatis di seluruh tim.
* [ ] Memahami bagaimana Tailwind menghapus (*purge*) seluruh CSS yang tidak terpakai saat *build* produksi, serta aturan *dynamic class names* (hindari penggabungan string seperti ``bg-${color}-500``).

---

## 🛠️ Latihan Praktik Khusus Tailwind

Fokuskan latihan Anda untuk menguji fitur-fitur spesifik Tailwind:

1. **Latihan Variants (`peer` & `has`):** Buat *custom toggle switch*, *floating label input*, dan *accordion* interaktif murni menggunakan *utility classes* Tailwind tanpa menulis satu baris pun JavaScript.
2. **Latihan Sistem Desain & Dark Mode:** Buat satu halaman komponen UI (Button, Card, Badge, Alert, Modal) yang mendukung *Light Mode*, *Dark Mode*, dan warna tema kustom yang diatur melalui `@theme` / konfigurasi Tailwind.
3. **Latihan Komponen Reusability (React/Vue):** Buat komponen `<Button variant="primary" size="lg" />` menggunakan kombinasi `clsx`, `tailwind-merge`, dan `CVA` agar *class* Tailwind bisa di-*override* dengan aman dari luar komponen.