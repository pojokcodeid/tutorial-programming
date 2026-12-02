# 🚀 Roadmap Belajar HTMX: Dari 0 Sampai Mahir

Roadmap ini dirancang secara bertahap untuk membantu Anda menguasai **HTMX**—mulai dari memahami filosofi *Hypermedia-Driven Applications (HDA)* hingga membangun aplikasi web modern yang interaktif tanpa kompleksitas SPA (Single Page Application) yang berat.

---

## 📌 Fase 1: Fondasi & Paradigma Baru

### 1. Dasar Paradigma HTMX dan Server-Rendered HTML
- [ ] **Memahami Hypermedia-Driven Application (HDA):** Perbedaan antara arsitektur SPA (JSON API + Client State) dengan HDA (HTML over the wire).
- [ ] **HATEOAS (Hypermedia as the Engine of Application State):** Mengapa server mengirimkan HTML utuh atau potongan HTML (*HTML partials*), bukan JSON.
- [ ] **Setup & Instalasi:** Memasang HTMX via CDN, npm, atau file lokal ke dalam template backend pilihan Anda (Go, Python/Django/FastAPI, PHP/Laravel, Node/Express, Ruby on Rails, dll).
- [ ] **Konsep Dasar:** Atribut `hx-*` sebagai perluasan kemampuan HTML standar (tidak hanya `<a>` dan `<form>` yang bisa melakukan HTTP request).

---

## 📌 Fase 2: Mekanisme Inti HTMX

### 2. HTTP Request Menggunakan `hx-get`, `hx-post`, dan Lainnya
- [ ] **Metode HTTP Lengkap:** Menggunakan `hx-get`, `hx-post`, `hx-put`, `hx-patch`, dan `hx-delete`.
- [ ] **Mengirim Data Tambahan:** Penggunaan `hx-vals` (JSON statis/dinamis) dan `hx-include` (mengambil nilai dari elemen input lain di luar elemen pemicu).
- [ ] **Parameter & Query String:** Mengelola `hx-params` (memfilter parameter apa saja yang dikirim ke server) dan `hx-headers` (menambahkan custom HTTP header pada request).
- [ ] **Konfirmasi Aksi:** Menggunakan `hx-confirm` untuk dialog konfirmasi sederhana sebelum request dijalankan.

### 3. `hx-target`, `hx-swap`, dan DOM Lifecycle
- [ ] **Menentukan Target (`hx-target`):** Menggunakan CSS selector (`#id`, `.class`), serta selector relatif (`this`, `closest <selector>`, `find <selector>`, `next`, `previous`).
- [ ] **Strategi Penggantian DOM (`hx-swap`):**
  - `innerHTML` (default) & `outerHTML`
  - `beforebegin`, `afterbegin`, `beforeend`, `afterend`
  - `delete` (menghapus elemen target) & `none` (tidak mengubah DOM)
- [ ] **Modifier `hx-swap`:** Mengatur scroll (`scroll:top`, `show:bottom`), transisi (`transition:true`), dan jeda waktu (`swap:1s`, `settle:200ms`).
- [ ] **Out-of-Band Swaps (`hx-swap-oob`):** Memperbarui beberapa bagian halaman sekaligus dalam satu kali respons dari server (misal: update tabel sekaligus update badge notifikasi di navbar).
- [ ] **DOM Lifecycle HTMX:** Memahami alur *Request $\rightarrow$ Response $\rightarrow$ Swap $\rightarrow$ Settle* (penting untuk transisi CSS).

### 4. Trigger, Debounce, Throttle, dan Live Search
- [ ] **Event Pemicu (`hx-trigger`):** Mengubah pemicu default (`click`, `change`, `submit`) menjadi event lain (`keyup`, `mouseenter`, `focus`, dll).
- [ ] **Modifier Event:**
  - `once`: Hanya dijalankan sekali.
  - `changed`: Hanya dijalankan jika nilai input benar-benar berubah.
  - `delay:<waktu>` (**Debounce**): Menunggu user berhenti mengetik sebelum mengirim request.
  - `throttle:<waktu>` (**Throttle**): Membatasi frekuensi request dalam rentang waktu tertentu.
- [ ] **Trigger Khusus HTMX:** `load` (saat elemen dimuat), `revealed` (saat elemen masuk ke viewport — cocok untuk *infinite scroll*), dan `intersect`.
- [ ] **Studi Kasus — Live Search:** Membangun fitur pencarian *real-time* menggunakan kombinasi `hx-get`, `hx-trigger="input changed delay:500ms, search"`, dan `hx-target`.

---

## 📌 Fase 3: Interaksi Form & UX

### 5. Form, Validasi, dan Upload File
- [ ] **Pengiriman Form:** Menggunakan `hx-post` pada tag `<form>` dan memahami bagaimana HTMX menserialisasi data input secara otomatis.
- [ ] **Validasi Server-Side & Inline Validation:** Mengembalikan fragment HTML berisi pesan error (misal status `422 Unprocessable Entity` atau `200 OK` dengan class error) tepat di bawah field input yang salah.
- [ ] **Menjaga Nilai Input (`hx-preserve`):** Mencegah elemen tertentu (seperti video player atau input tertentu) ter-reset saat terjadi swap.
- [ ] **Upload File:** Menggunakan `hx-encoding="multipart/form-data"` untuk mengunggah file dan memanfaatkan event `htmx:xhr:progress` untuk membuat *progress bar*.

### 6. Loading State, Error Handling, dan Request Synchronization
- [ ] **Indikator Loading (`hx-indicator`):** Menampilkan spinner atau skeleton loading menggunakan class otomatis `.htmx-request`.
- [ ] **Disable Elemen Saat Request (`hx-disabled-elt`):** Mencegah *double-submit* dengan menonaktifkan tombol atau form secara otomatis selama request berlangsung.
- [ ] **Sinkronisasi Request (`hx-sync`):** Mengatasi *race condition* antar request (misal: `hx-sync="closest form:abort"` atau `drop`, `queue`, `replace`).
- [ ] **Error Handling:** Menangani status HTTP `4xx` dan `5xx` menggunakan event `htmx:responseError` atau konfigurasi `htmx.config.responseTarget` (ekstensi `response-targets`).

---

## 📌 Fase 4: Pola UI Modern (Design Patterns)

### 7. CRUD, Pagination, Filtering, Sorting, Inline Edit, Modal
- [ ] **CRUD Lengkap:** Create (append ke list), Read (partial render), Update (replace row), Delete (remove row dengan animasi fade-out).
- [ ] **Pagination & Infinite Scroll:** Menggunakan tombol *Load More* atau `hx-trigger="revealed"` pada elemen terakhir di daftar.
- [ ] **Filtering & Sorting:** Menggabungkan state filter dan urutan kolom menggunakan `hx-include` dan memperbarui URL via `hx-push-url`.
- [ ] **Inline Edit (Click-to-Edit):** Mengubah baris teks menjadi form input saat diklik, lalu mengembalikannya menjadi teks setelah disimpan (`hx-get` untuk form edit $\rightarrow$ `hx-put` untuk simpan).
- [ ] **Modal & Dialog:** Memuat konten modal secara dinamis dari server ke dalam kontainer modal kosong, serta menutup modal melalui event atau header `HX-Trigger`.

### 8. `hx-boost` dan Browser History
- [ ] **Progressive Enhancement (`hx-boost="true"`):** Mengubah link (`<a>`) dan form standar menjadi request AJAX secara otomatis agar navigasi terasa secepat SPA, namun tetap berfungsi jika JavaScript mati.
- [ ] **Manajemen History Browser:**
  - `hx-push-url="true"`: Memperbarui URL di address bar dan menambahkannya ke riwayat browser.
  - `hx-replace-url="true"`: Mengubah URL tanpa menambah entri riwayat baru.
- [ ] **History Cache & Restoration:** Memahami cara HTMX menyimpan snapshot DOM di `localStorage` dan menangani tombol *Back/Forward* browser (`hx-history-elt`).

---

## 📌 Fase 5: Ekosistem, Keamanan & Arsitektur

### 9. Event Lifecycle dan Integrasi JavaScript
- [ ] **Memahami HTMX Events:** `htmx:configRequest`, `htmx:beforeRequest`, `htmx:beforeSwap`, `htmx:afterSwap`, `htmx:afterSettle`, `htmx:load`.
- [ ] **Integrasi Library Pihak Ketiga:** Menginisialisasi ulang library JS (seperti Chart.js, Flatpickr, SortableJS, atau Select2) pada elemen baru menggunakan `htmx.onLoad(...)`.
- [ ] **Kolaborasi dengan Micro-JS:** Menggunakan **Alpine.js** atau **Hyperscript** untuk interaksi murni sisi klien (*client-side state* seperti toggle dropdown atau tab) tanpa perlu memanggil server.

### 10. Keamanan: CSRF, XSS, Authentication, Authorization
- [ ] **Proteksi CSRF:** Menyisipkan token CSRF secara global ke setiap request HTMX melalui event `htmx:configRequest` atau atribut `hx-headers` pada tag `<body>`.
- [ ] **Pencegahan XSS:** Melakukan *auto-escaping* pada template engine di sisi server dan berhati-hati menggunakan `hx-disable` pada konten yang dibuat oleh pengguna (*user-generated content*).
- [ ] **Authentication & Session Expiry:** Menangani sesi yang habis saat request HTMX terjadi (menggunakan response header `HX-Redirect: /login` alih-alih HTTP 302 redirect biasa yang hanya akan merender halaman login di dalam target kecil).
- [ ] **Authorization:** Validasi hak akses di setiap endpoint fragment/partial (jangan pernah mengandalkan penyembunyian tombol di HTML saja).

### 11. Arsitektur Backend dan Response Header HTMX
- [ ] **Struktur Template Backend:** Memisahkan halaman penuh (*Full Page Layout*) dengan potongan komponen (*Partials / Fragments*). Mendeteksi header request `HX-Request: true` di server untuk menentukan apakah merender halaman penuh atau partial saja.
- [ ] **Menguasai Response Headers dari Server ke HTMX:**
  - `HX-Redirect`: Redirect penuh sisi klien.
  - `HX-Location`: Navigasi AJAX ke URL baru tanpa reload halaman penuh.
  - `HX-Refresh`: Memaksa browser melakukan full refresh.
  - `HX-Trigger` / `HX-Trigger-After-Swap`: Memicu event JavaScript custom di browser dari server (misal: menampilkan toast notification setelah data tersimpan).
  - `HX-Retarget` & `HX-Reswap`: Mengubah target dan metode swap secara dinamis dari server (sangat berguna saat terjadi error validasi).

---

## 📌 Fase 6: Tingkat Mahir & Produksi

### 12. Testing, Debugging, dan Optimasi Performa
- [ ] **Debugging:** Menggunakan `htmx.logAll()` di console browser, memantau tab Network (memeriksa header `HX-*`), dan memakai ekstensi `debug`.
- [ ] **Testing:**
  - *Backend Integration Test:* Menguji endpoint dengan mengirimkan header `HX-Request: true` dan memverifikasi potongan HTML yang dikembalikan.
  - *End-to-End (E2E) Test:* Menggunakan Playwright atau Cypress untuk menguji alur interaksi DOM dan transisi swap.
- [ ] **Optimasi Performa:**
  - Menggunakan ekstensi `preload` untuk memuat halaman sebelum user mengklik link (`mousedown` atau `mouseover`).
  - Kompresi Gzip/Brotli di server (HTML partial berulang sangat efisien dikompresi).
  - Meminimalkan ukuran payload HTML partial.

### 13. SSE, WebSockets, Polling, dan Fitur Lanjutan
- [ ] **Polling (`hx-trigger="every 2s"`):** Melakukan pembaruan berkala dan menghentikannya dari server dengan mengembalikan status HTTP `286`.
- [ ] **Server-Sent Events (SSE):** Menggunakan ekstensi `sse` (`sse-connect`, `sse-swap`) untuk pembaruan satu arah *real-time* dari server (seperti live feed atau status proses latar belakang).
- [ ] **WebSockets:** Menggunakan ekstensi `ws` (`ws-connect`, `ws-send`) untuk komunikasi dua arah *real-time* (seperti aplikasi chat) dengan pertukaran fragmen HTML.
- [ ] **Ekstensi Populer Lainnya:** `head-support` (update tag `<title>` dan meta), `morphdom-swap` / `idiomorph` (menjaga state DOM saat swap kompleks), dan `json-enc`.

---

## 🏆 Fase 7: Capstone Project & Quality Checklist

### 14. Capstone Project: Aplikasi Manajemen Proyek / Task Tracker (Kanban & Issue Tracker)
Bangun aplikasi *Full-Stack* menggunakan bahasa backend favorit Anda + HTMX dengan fitur wajib berikut:
1. **Autentikasi & Proteksi CSRF** (Login, Register, Logout dengan `HX-Redirect`).
2. **Dashboard dengan `hx-boost`** untuk navigasi antar halaman yang mulus.
3. **Daftar Tugas (CRUD)** dengan *Inline Edit* untuk judul tugas dan *Modal* untuk detail deskripsi & komentar.
4. **Live Search, Multi-Filter & Sorting** yang tersinkronisasi dengan URL browser (`hx-push-url`).
5. **Infinite Scroll** pada riwayat aktivitas (*activity log*).
6. **Upload Lampiran File** dengan *progress bar* dan validasi ukuran/tipe file.
7. **Notifikasi Toast Real-Time** yang dipicu oleh server menggunakan header `HX-Trigger` dan diperbarui via SSE.

### Checklist Kualitas Aplikasi HTMX
- [ ] **Progressive Enhancement:** Link dan form utama tetap dapat diakses atau memiliki fallback yang masuk akal.
- [ ] **URL Statefulness:** Halaman hasil filter/pencarian/pagination bisa di-*bookmark* dan di-*refresh* tanpa kehilangan state.
- [ ] **Feedback Visual:** Setiap aksi asinkron memiliki indikator loading (`hx-indicator`) atau tombol yang ter-disable (`hx-disabled-elt`).
- [ ] **Penanganan Error Anggun:** Kegagalan jaringan atau error server (`500`/`422`) menampilkan pesan yang jelas kepada pengguna, tidak diam saja.
- [ ] **Keamanan Terjamin:** Semua request mutasi (`POST`, `PUT`, `DELETE`) dilindungi token CSRF dan validasi otorisasi di backend.
- [ ] **Responsif & Cepat:** Ukuran HTML partial kecil dan tidak ada *race condition* pada input cepat (`hx-sync` & `debounce` diterapkan).

---

## 📋 Lampiran: Cheat Sheet Atribut & Header HTMX

### Atribut Utama
| Atribut | Fungsi | Contoh Penggunaan |
| :--- | :--- | :--- |
| `hx-get` | Mengirim HTTP `GET` request ke URL | `hx-get="/api/items"` |
| `hx-post` | Mengirim HTTP `POST` request ke URL | `hx-post="/api/items"` |
| `hx-put` / `hx-patch` | Mengirim HTTP `PUT` atau `PATCH` request | `hx-put="/api/items/1"` |
| `hx-delete` | Mengirim HTTP `DELETE` request | `hx-delete="/api/items/1"` |
| `hx-target` | Menentukan elemen target tempat hasil disisipkan | `hx-target="#item-list"` |
| `hx-swap` | Menentukan cara penyisipan HTML ke target | `hx-swap="beforeend"` |
| `hx-trigger` | Menentukan event pemicu request | `hx-trigger="keyup changed delay:300ms"` |
| `hx-vals` | Menambahkan data JSON ke parameter request | `hx-vals='{"status": "done"}'` |
| `hx-include` | Menyertakan nilai input lain dalam request | `hx-include="[name='filter']"` |
| `hx-indicator` | Menunjuk elemen indikator loading | `hx-indicator="#spinner"` |
| `hx-push-url` | Memperbarui URL browser & riwayat navigasi | `hx-push-url="true"` |
| `hx-boost` | Mengubah link & form standar menjadi AJAX | `hx-boost="true"` |
| `hx-confirm` | Menampilkan dialog konfirmasi sebelum request | `hx-confirm="Yakin hapus data?"` |
| `hx-sync` | Mengatur antrean/pembatalan request bersamaan | `hx-sync="closest form:abort"` |
| `hx-swap-oob` | Memperbarui elemen di luar target utama | `hx-swap-oob="true"` |
| `hx-disabled-elt` | Menonaktifkan elemen selama request berjalan | `hx-disabled-elt="this"` |

### Modifier `hx-swap` Populer
- `innerHTML` : Mengganti isi di dalam elemen target *(default)*.
- `outerHTML` : Mengganti seluruh elemen target itu sendiri.
- `beforeend` : Menyisipkan di bagian paling bawah di dalam target *(cocok untuk append list)*.
- `afterbegin` : Menyisipkan di bagian paling atas di dalam target *(cocok untuk feed terbaru)*.
- `delete` : Menghapus elemen target dari DOM.
- `none` : Tidak melakukan perubahan DOM apapun.

### HTTP Headers Penting
| Tipe | Nama Header | Fungsi |
| :--- | :--- | :--- |
| **Request** | `HX-Request` | Bernilai `true` jika request berasal dari HTMX. |
| **Request** | `HX-Target` | ID dari elemen target yang dituju. |
| **Request** | `HX-Trigger` | ID dari elemen yang memicu request. |
| **Response** | `HX-Redirect` | Mengarahkan browser ke halaman baru (full page reload). |
| **Response** | `HX-Location` | Navigasi ke URL baru via AJAX HTMX. |
| **Response** | `HX-Trigger` | Memicu event client-side dari server (bisa membawa payload JSON). |
| **Response** | `HX-Retarget` | Mengganti selector `hx-target` secara dinamis dari server. |
| **Response** | `HX-Reswap` | Mengganti strategi `hx-swap` secara dinamis dari server. |
| **Response** | `HX-Refresh` | Bernilai `true` untuk me-refresh seluruh halaman. |