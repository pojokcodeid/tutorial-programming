# Roadmap Belajar Laravel dari 0 sampai Mahir

## Fokus: Laravel --- dengan asumsi sudah memahami dasar PHP dan database

Roadmap ini berfokus pada fitur, konsep, pola kerja, dan ekosistem
Laravel. Dasar PHP seperti variabel, function, OOP dasar, serta SQL
dasar tidak dibahas ulang secara mendalam.

> **Target akhir:** mampu membangun aplikasi Laravel yang terstruktur,
> aman, teruji, siap dideploy, dan dapat dipelihara untuk kebutuhan
> nyata.

## Cara menggunakan roadmap

-   Ikuti tahap secara berurutan. Jangan hanya membaca; kerjakan latihan
    dan proyek pada setiap tahap.
-   Gunakan dokumentasi resmi Laravel sebagai referensi utama:
    https://laravel.com/docs
-   Pilih satu versi Laravel yang sesuai dengan versi PHP di lingkungan
    belajar, lalu gunakan dokumentasi versi tersebut.
-   Simpan latihan dalam Git dan buat catatan tentang keputusan teknis.
-   Untuk proyek latihan, gunakan satu domain sederhana secara
    konsisten, misalnya aplikasi manajemen tugas, inventaris, atau
    helpdesk.

------------------------------------------------------------------------

## Tahap 0 --- Mengenal Laravel dan menyiapkan lingkungan

### Pelajari

-   Apa itu Laravel dan peran framework dalam aplikasi web.
-   Struktur aplikasi Laravel dan alur request-response.
-   Instalasi Laravel melalui Laravel Installer atau Composer.
-   Konfigurasi `.env` dan file konfigurasi di `config/`.
-   Menjalankan aplikasi dengan development server.
-   Perbedaan environment local, testing, dan production.
-   Artisan sebagai command-line interface Laravel.

### Praktik

-   Buat project Laravel baru.
-   Jalankan aplikasi secara lokal.
-   Ubah konfigurasi nama aplikasi dan koneksi database.
-   Kenali folder penting: `app`, `bootstrap`, `config`, `database`,
    `public`, `resources`, `routes`, `storage`, dan `tests`.
-   Coba perintah Artisan umum seperti `php artisan list`, `route:list`,
    dan `make:controller`.

### Target

-   Dapat membuat dan menjalankan project Laravel sendiri.
-   Memahami lokasi file utama dan cara menggunakan Artisan.

------------------------------------------------------------------------

## Tahap 1 --- Routing dan alur request

### Pelajari

-   File route web dan API.
-   HTTP method: GET, POST, PUT, PATCH, DELETE.
-   Route parameter dan parameter opsional.
-   Named route.
-   Route group dan prefix.
-   Route middleware.
-   Route model binding dasar.
-   Route fallback dan penanganan route tidak ditemukan.
-   Perbedaan route web dan API.

### Praktik

-   Buat route untuk halaman daftar, detail, tambah, edit, dan hapus
    data.
-   Gunakan named route untuk membuat URL.
-   Kelompokkan route berdasarkan prefix dan middleware.
-   Gunakan route parameter untuk mengambil detail item.
-   Periksa route dengan `php artisan route:list`.

### Target

-   Mampu mendesain routing yang jelas dan mudah dikembangkan.

------------------------------------------------------------------------

## Tahap 2 --- Controller, Request, dan Response

### Pelajari

-   Controller biasa dan resource controller.
-   Resource route dan resourceful controller.
-   Mengembalikan view, redirect, JSON, dan response khusus.
-   Mengakses data request melalui `Request`.
-   Redirect dengan flash session.
-   Form request dasar.
-   Pemisahan tanggung jawab controller.

### Praktik

-   Buat CRUD lengkap menggunakan resource controller.
-   Gunakan `Route::resource()` untuk resource yang sesuai.
-   Buat controller yang mengembalikan JSON.
-   Setelah menyimpan data, redirect ke halaman yang tepat dengan pesan
    status.

### Target

-   Mampu mengelola alur aplikasi tanpa menumpuk seluruh logika di
    route.

------------------------------------------------------------------------

## Tahap 3 --- Blade dan tampilan Laravel

### Pelajari

-   Blade template dan interpolasi data.
-   Layout, section, yield, dan template inheritance.
-   Blade component dan slot.
-   Conditional dan loop di Blade.
-   Include dan partial.
-   Form, old input, serta menampilkan error validasi.
-   Escaping output dan perbedaan `{!! !!}` dengan `{{ }}`.
-   Vite untuk mengelola asset frontend.

### Praktik

-   Buat layout utama dengan header, sidebar, dan footer.
-   Buat komponen tombol, input, alert, dan modal sederhana.
-   Buat halaman daftar data dengan pagination.
-   Tampilkan pesan sukses dan error validasi.

### Target

-   Mampu membangun tampilan yang konsisten dan reusable menggunakan
    Blade.

------------------------------------------------------------------------

## Tahap 4 --- Database Laravel: Migration, Model, dan Eloquent

### Pelajari

-   Migration: membuat, mengubah, dan rollback struktur tabel.
-   Schema Builder.
-   Model Eloquent dan konvensi penamaan.
-   Mass assignment: `$fillable` dan `$guarded`.
-   Query Builder dan Eloquent query.
-   Create, read, update, delete.
-   Cast atribut dan accessor/mutator.
-   Soft delete.
-   Seeder dan factory.
-   Relasi: one-to-one, one-to-many, many-to-many, polymorphic.
-   Foreign key dan constraint.
-   Eager loading, `with()`, dan masalah N+1.
-   Pagination dan filtering query.

### Praktik

-   Buat migration dan model untuk user, kategori, dan item.
-   Buat relasi antar-model.
-   Isi data dummy menggunakan factory dan seeder.
-   Buat daftar data dengan pencarian, filter, sorting, dan pagination.
-   Identifikasi dan perbaiki query N+1.

### Target

-   Mampu memodelkan data dan mengakses database dengan cara Laravel
    yang idiomatis.

------------------------------------------------------------------------

## Tahap 5 --- Validasi, Form, dan penanganan error

### Pelajari

-   Validasi menggunakan `$request->validate()`.
-   Form Request: rules, messages, dan authorize.
-   Validasi file upload.
-   Validasi unik dengan pengecualian record saat update.
-   Error bag dan menampilkan error di Blade.
-   Custom validation rule.
-   Exception handling dan halaman error.
-   Logging menggunakan facade `Log`.

### Praktik

-   Buat Form Request untuk create dan update.
-   Validasi upload gambar.
-   Buat aturan validasi khusus untuk satu field.
-   Catat error aplikasi dengan konteks yang sesuai.

### Target

-   Input tervalidasi dengan benar dan error ditangani secara konsisten.

------------------------------------------------------------------------

## Tahap 6 --- Authentication dan Authorization

### Pelajari

-   Authentication vs authorization.
-   Session authentication.
-   Starter kit Laravel yang tersedia pada versi yang digunakan.
-   Login, logout, registrasi, dan reset password.
-   Middleware `auth` dan `guest`.
-   Authorization menggunakan Gate dan Policy.
-   Role dan permission: konsep serta implementasinya.
-   Email verification.
-   Password hashing.
-   Proteksi CSRF.
-   Rate limiting pada endpoint autentikasi.

### Praktik

-   Tambahkan autentikasi pada aplikasi.
-   Batasi halaman berdasarkan status login.
-   Buat Policy agar pengguna hanya dapat mengubah data miliknya.
-   Buat role admin dan user dengan aturan akses yang jelas.

### Target

-   Mampu membuat sistem login dan otorisasi yang aman tanpa
    mengandalkan pemeriksaan manual di setiap controller.

------------------------------------------------------------------------

## Tahap 7 --- File, Storage, dan upload

### Pelajari

-   Filesystem abstraction Laravel.
-   Disk local dan public.
-   Konfigurasi storage.
-   `Storage` facade.
-   Upload, validasi, membaca, memindahkan, dan menghapus file.
-   Symbolic link storage.
-   Private file dan download terotorisasi.
-   Konsep object storage seperti S3.

### Praktik

-   Buat fitur upload foto profil atau lampiran.
-   Simpan path file di database, bukan isi file.
-   Buat download file yang hanya dapat diakses pemilik atau admin.
-   Tangani penghapusan file saat record dihapus.

### Target

-   Mampu mengelola file secara aman dan tidak mengikat aplikasi pada
    satu lokasi penyimpanan.

------------------------------------------------------------------------

## Tahap 8 --- API Laravel

### Pelajari

-   Merancang REST API.
-   Route API dan middleware API.
-   JSON response dan status code HTTP.
-   API Resource dan Resource Collection.
-   Pagination API.
-   Validasi request API.
-   Authentication API menggunakan mekanisme yang sesuai, misalnya
    Sanctum.
-   Token abilities dan revoke token jika menggunakan token.
-   CORS.
-   Versioning API.
-   API rate limiting.
-   Dokumentasi API dan kontrak request-response.

### Praktik

-   Buat API CRUD untuk resource utama.
-   Gunakan API Resource untuk format response.
-   Amankan endpoint dengan autentikasi dan Policy.
-   Buat endpoint pagination dan filter.
-   Uji endpoint menggunakan REST client atau automated test.

### Target

-   Mampu membuat API yang konsisten, terdokumentasi, dan aman.

------------------------------------------------------------------------

## Tahap 9 --- Service Container, Dependency Injection, dan struktur aplikasi

### Pelajari

-   Service Container.
-   Dependency Injection pada controller dan class.
-   Binding interface ke implementation.
-   Service Provider.
-   Facade dan kapan menggunakannya.
-   Konfigurasi class dan environment.
-   Pemisahan controller, service/action, dan repository bila memang
    dibutuhkan.
-   Laravel conventions dan kapan tidak perlu membuat abstraksi
    tambahan.

### Praktik

-   Pindahkan proses bisnis yang kompleks dari controller ke class
    khusus.
-   Inject dependency melalui constructor atau method.
-   Buat interface untuk dependency yang perlu ditukar atau diuji.
-   Daftarkan binding melalui Service Provider bila diperlukan.

### Target

-   Mampu menyusun aplikasi yang mudah diuji dan tidak terlalu
    bergantung pada satu class.

------------------------------------------------------------------------

## Tahap 10 --- Events, Listeners, Notifications, dan Mail

### Pelajari

-   Event dan Listener.
-   Event discovery dan registrasi.
-   Queued listener.
-   Notification channel.
-   Email menggunakan Mail.
-   Markdown email.
-   Notification database.
-   Event subscriber.
-   Perbedaan event untuk decoupling dan pemanggilan langsung.

### Praktik

-   Kirim email setelah user mendaftar.
-   Buat notifikasi ketika status item berubah.
-   Gunakan event untuk memisahkan proses sampingan dari proses utama.
-   Jalankan listener secara asynchronous menggunakan queue.

### Target

-   Mampu memisahkan proses utama dari efek samping yang tidak harus
    dijalankan langsung.

------------------------------------------------------------------------

## Tahap 11 --- Queue, Job, dan proses asynchronous

### Pelajari

-   Queue connection dan queue driver.
-   Job class.
-   Dispatch job.
-   Queue worker.
-   Retry, timeout, backoff, dan failed jobs.
-   Job batching dan chaining.
-   Middleware pada job.
-   Idempotency dan keamanan menjalankan job berulang.
-   Supervisor atau process manager untuk worker production.

### Praktik

-   Buat job untuk mengirim email atau memproses file.
-   Jalankan worker secara lokal.
-   Simulasikan job gagal dan periksa failed jobs.
-   Buat job yang aman jika diproses lebih dari sekali.
-   Gunakan queue backend yang sesuai untuk kebutuhan aplikasi.

### Target

-   Mampu memindahkan pekerjaan berat dari request web ke worker dengan
    penanganan kegagalan yang baik.

------------------------------------------------------------------------

## Tahap 12 --- Cache, Session, dan optimasi query

### Pelajari

-   Cache facade dan cache store.
-   Cache key, TTL, dan invalidation.
-   Cache remember dan cache tags jika didukung driver.
-   Session driver.
-   Redis sebagai cache/session/queue backend.
-   Database indexing dari sisi kebutuhan query.
-   Query profiling dan `EXPLAIN`.
-   Eager loading dan select kolom yang diperlukan.
-   Rate limiter.
-   Cache route, config, dan view.

### Praktik

-   Cache hasil query yang sering dibaca.
-   Tentukan kapan cache harus dihapus atau diperbarui.
-   Bandingkan performa sebelum dan sesudah optimasi.
-   Gunakan Redis pada environment latihan.
-   Hindari caching data sensitif tanpa pertimbangan.

### Target

-   Mampu mengukur bottleneck dan menerapkan optimasi yang berdampak
    nyata.

------------------------------------------------------------------------

## Tahap 13 --- Testing Laravel

### Pelajari

-   PHPUnit atau Pest sesuai pilihan project.
-   Unit test dan feature test.
-   Test database dan refresh database.
-   Factory untuk data test.
-   HTTP test.
-   Authentication test.
-   Testing validation, authorization, dan API.
-   Mocking/fake untuk Mail, Queue, Storage, Event, dan Notification.
-   Test coverage sebagai indikator, bukan satu-satunya ukuran kualitas.

### Praktik

-   Test CRUD utama.
-   Test akses user yang tidak berhak.
-   Test validasi gagal dan berhasil.
-   Test API response dan status code.
-   Test job, event, dan notification menggunakan fake.
-   Jalankan test otomatis sebelum commit.

### Target

-   Mampu menjaga perilaku aplikasi tetap benar ketika fitur
    dikembangkan atau diubah.

------------------------------------------------------------------------

## Tahap 14 --- Fitur Laravel tingkat lanjut

### Pelajari

-   Middleware custom.
-   Custom cast dan custom rule.
-   Macro dan collection.
-   Collections: map, filter, reduce, groupBy, dan operasi terkait.
-   Task Scheduling.
-   Artisan custom command.
-   Broadcasting dan real-time event bila dibutuhkan.
-   Laravel Reverb atau solusi broadcasting yang sesuai versi.
-   Localization.
-   URL signed dan temporary signed URL.
-   Transactions dan `DB::transaction()`.
-   Optimistic/pessimistic locking jika diperlukan.
-   Multi-tenancy sebagai konsep lanjutan.
-   Package development dasar.

### Praktik

-   Buat command untuk proses maintenance.
-   Jadwalkan command menggunakan scheduler.
-   Buat signed URL untuk akses terbatas.
-   Gunakan transaction untuk proses multi-tabel yang harus konsisten.
-   Buat package kecil yang memiliki service provider dan konfigurasi
    sendiri.

### Target

-   Mampu memilih fitur lanjutan Laravel berdasarkan kebutuhan, bukan
    sekadar menggunakannya karena tersedia.

------------------------------------------------------------------------

## Tahap 15 --- Security Laravel

### Pelajari

-   CSRF protection.
-   XSS dan output escaping Blade.
-   SQL injection dan penggunaan parameter binding.
-   Mass assignment vulnerability.
-   Authentication dan authorization.
-   Validasi file upload dan path.
-   Secrets dan `.env`.
-   Password hashing dan reset password.
-   Rate limiting.
-   Session security dan cookie flags.
-   CORS yang tepat.
-   Dependency audit dan update keamanan.
-   Security headers dan HTTPS.

### Praktik

-   Audit seluruh endpoint yang mengubah data.
-   Pastikan setiap resource memiliki pemeriksaan authorization.
-   Jangan mengembalikan stack trace di production.
-   Jangan commit `.env` atau credential.
-   Uji upload file dengan validasi tipe, ukuran, dan akses.
-   Review dependency secara berkala.

### Target

-   Mampu mengenali risiko umum pada aplikasi Laravel dan menerapkan
    mitigasi yang sesuai.

------------------------------------------------------------------------

## Tahap 16 --- Deployment dan production readiness

### Pelajari

-   Konfigurasi production dan environment variables.
-   Web server seperti Nginx atau Apache dengan PHP-FPM.
-   PHP extensions dan Composer install production.
-   Document root harus mengarah ke folder `public`.
-   Permission `storage` dan `bootstrap/cache`.
-   `APP_DEBUG=false`.
-   Cache config, route, dan view.
-   Database migration saat deployment.
-   Queue worker dan scheduler di production.
-   Log, monitoring, backup, dan restore.
-   Health check dan graceful restart worker.
-   CI/CD dasar.
-   Rollback deployment dan migrasi database yang aman.

### Praktik

-   Deploy aplikasi ke VPS atau platform hosting.
-   Jalankan migration secara terkontrol.
-   Konfigurasikan worker dan scheduler.
-   Buat backup database dan uji proses restore.
-   Buat pipeline CI untuk menjalankan test.
-   Simulasikan deployment versi baru dan rollback.

### Target

-   Mampu menjalankan aplikasi Laravel secara stabil dan aman di
    production.

------------------------------------------------------------------------

## Tahap 17 --- Arsitektur dan kemampuan mahir

### Pelajari

-   Design patterns yang relevan dengan Laravel.
-   Domain-driven design (konsep dasar).
-   Modular monolith dan pemisahan domain.
-   Batas antara HTTP layer, application logic, dan domain logic.
-   Transaksi dan konsistensi data.
-   Observability: logging, metrics, tracing.
-   Performance profiling.
-   Skalabilitas queue dan cache.
-   Package internal dan reusable component.
-   Upgrade Laravel antarversi dan membaca upgrade guide.

### Praktik

-   Refactor proyek besar menjadi modul yang memiliki tanggung jawab
    jelas.
-   Buat dokumentasi arsitektur dan keputusan teknis.
-   Analisis bottleneck menggunakan profiling, bukan tebakan.
-   Buat strategi upgrade framework.
-   Evaluasi trade-off antara solusi sederhana dan abstraksi yang
    kompleks.

### Target

-   Mampu merancang aplikasi Laravel yang dapat berkembang, dipelihara
    tim, dan memiliki kualitas production.

------------------------------------------------------------------------

# Proyek bertahap

## Proyek 1 --- Task Manager

**Materi:** routing, controller, Blade, Eloquent, migration, CRUD,
validation.

Fitur: - CRUD tugas. - Status dan prioritas. - Pagination dan filter. -
Flash message dan validasi.

## Proyek 2 --- Inventory Management

**Materi:** relasi, policy, authentication, upload, query filtering.

Fitur: - Login. - Produk dan kategori. - Stok masuk/keluar. - Role admin
dan staff. - Riwayat perubahan stok. - Upload foto produk.

## Proyek 3 --- REST API Helpdesk

**Materi:** API Resource, Sanctum, authorization, testing.

Fitur: - API tiket. - User dan admin. - Status tiket dan komentar. -
Pagination dan filter. - Token authentication. - Test endpoint dan
Policy.

## Proyek 4 --- Aplikasi Production-ready

**Materi:** queue, event, notification, cache, testing, deployment.

Fitur: - Email dan notifikasi. - Proses asynchronous. - Dashboard dengan
cache. - Automated tests. - Logging dan error handling. - Deployment
dengan worker dan scheduler.

------------------------------------------------------------------------

# Checklist kompetensi akhir

-   [ ] Membuat project Laravel dan mengelola konfigurasi environment.
-   [ ] Mendesain route, controller, middleware, dan request-response.
-   [ ] Membuat UI dengan Blade dan reusable components.
-   [ ] Mengelola database dengan migration, Eloquent, relation,
    factory, dan seeder.
-   [ ] Menulis validasi yang konsisten menggunakan Form Request.
-   [ ] Mengimplementasikan authentication dan authorization.
-   [ ] Membuat API yang aman dan konsisten.
-   [ ] Menggunakan Service Container dan Dependency Injection.
-   [ ] Mengimplementasikan event, notification, mail, dan queue.
-   [ ] Mengoptimasi query dan menggunakan cache dengan tepat.
-   [ ] Menulis unit dan feature test.
-   [ ] Memahami fitur Laravel tingkat lanjut.
-   [ ] Melakukan security review dasar.
-   [ ] Deploy dan mengelola aplikasi di production.
-   [ ] Membaca dokumentasi, upgrade guide, dan source code Laravel saat
    diperlukan.

## Urutan belajar yang disarankan

**Fundamental Laravel → CRUD dan Eloquent → Validasi →
Authentication/Authorization → API → Struktur aplikasi → Event/Queue →
Cache/Testing → Security → Deployment → Arsitektur tingkat lanjut**

Jangan terburu-buru masuk ke arsitektur kompleks. Kuasai konvensi
Laravel dan bangun aplikasi yang berfungsi terlebih dahulu; tambahkan
abstraksi ketika kebutuhan nyata mulai muncul.
