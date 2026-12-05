# 🚀 Roadmap Belajar Golang: Dari Nol Sampai Mahir

Panduan terstruktur ini dirancang untuk membantu Anda menguasai bahasa pemrograman **Go (Golang)** dari dasar hingga siap membangun sistem skala produksi.

---

## 📌 Fase 1: Dasar-Dasar Pemrograman Go (Fundamental)
*Fokus: Memahami sintaks dasar, cara kerja compiler Go, dan manajemen proyek.*

- [ ] **Pengenalan & Instalasi**
  - Menginstal Go SDK & mengatur `GOPATH` / `GOROOT`.
  - Memahami ekosistem Go Modules (`go mod init`, `go mod tidy`, `go get`).
  - Menjalankan program pertama (`go run`, `go build`).
- [ ] **Sintaks & Tipe Data Dasar**
  - Deklarasi variabel (`var`, `:=`, `const`).
  - Tipe data primitif: `int`, `float64`, `string`, `bool`.
  - Zero values & Type Conversion.
- [ ] **Kontrol Alur (Control Flow)**
  - Percabangan: `if-else`, `switch-case` (tanpa break otomatis).
  - Perulangan: `for` loop (satu-satunya keyword perulangan di Go), `for-range`, `break`, dan `continue`.
- [ ] **Struktur Data Bawaan (Built-in Collections)**
  - `Array` (ukuran tetap) vs `Slice` (ukuran dinamis, `append`, `copy`, `len`, `cap`).
  - `Map` (key-value pairs, pengecekan key, `delete`).
- [ ] **Fungsi (Functions)**
  - Parameter & Multiple Return Values.
  - Named Return Values & Variadic Functions (`...`).
  - Anonymous Functions, Closures, dan `defer`.

> **🎯 Mini Project Fase 1:** Buat aplikasi CLI sederhana seperti *Kalkulator*, *To-Do List berbasis terminal*, atau *Konverter Mata Uang*.

---

## 📌 Fase 2: Konsep Menengah & Idiomatik Go (Intermediate)
*Fokus: Menulis kode dengan gaya "Idiomatic Go" (cara khas programmer Go menulis kode).*

- [ ] **Pointer & Manajemen Memori**
  - Memahami alamat memori (`&`) dan dereferencing (`*`).
  - Pass by Value vs Pass by Reference.
- [ ] **Struct & Method**
  - Mendefinisikan `Struct` dan Struct Tags (misal untuk JSON).
  - Membuat `Method` (Value Receiver vs Pointer Receiver).
  - Struct Embedding (komposisi sebagai pengganti *inheritance* di OOP).
- [ ] **Interface & Polymorphism**
  - Konsep Implicit Interface di Go (Duck Typing).
  - Empty Interface (`any` / `interface{}`) & Type Assertion / Type Switch.
- [ ] **Error Handling**
  - Filosofi error sebagai nilai (`error` interface).
  - Membuat custom error (`errors.New`, `fmt.Errorf`).
  - Error wrapping (`%w`), `errors.Is()`, dan `errors.As()`.
  - Memahami `panic` dan `recover` (kapan harus dan tidak boleh digunakan).
- [ ] **Package & Modularitas**
  - Visibilitas (Exported vs Unexported menggunakan huruf kapital).
  - Mengorganisir kode ke dalam beberapa package.

> **🎯 Mini Project Fase 2:** Buat aplikasi *Manajemen Inventaris Barang* yang menyimpan data ke dalam file JSON lokal dengan penanganan error yang rapi.

---

## 📌 Fase 3: Concurrency (Kekuatan Utama Go)
*Fokus: Memanfaatkan pemrosesan paralel dan konkuren secara aman dan efisien.*

- [ ] **Goroutines**
  - Konsep Concurrency vs Parallelism.
  - Membuat dan menjalankan `goroutine` dengan keyword `go`.
- [ ] **Channels**
  - Unbuffered vs Buffered Channels.
  - Mengirim dan menerima data antar goroutine.
  - Menutup channel (`close`) dan iterasi menggunakan `range`.
  - Statement `select` untuk menangani multiple channels & timeout.
- [ ] **Synchronization (`sync` package)**
  - Menghindari *Race Condition* (menggunakan flag `-race`).
  - `sync.WaitGroup` untuk menunggu goroutine selesai.
  - `sync.Mutex` & `sync.RWMutex` untuk mengunci akses memori bersama.
  - `sync.Once` dan `sync.Pool`.
- [ ] **Context (`context` package)**
  - Mengelola lifecycle request, pembatalan proses (`WithCancel`), dan batas waktu (`WithTimeout`, `WithDeadline`).

> **🎯 Mini Project Fase 3:** Buat *Concurrent Web Scraper* atau *Worker Pool* untuk memproses ratusan file/gambar secara bersamaan.

---

## 📌 Fase 4: Pengembangan Web & Backend (Backend Engineering)
*Fokus: Membangun REST API, berinteraksi dengan database, dan menerapkan standar industri.*

- [ ] **HTTP Server & Routing**
  - Menggunakan standard library `net/http` (termasuk peningkatan routing di Go 1.22+).
  - Mengenal web framework/router populer: **Gin**, **Echo**, atau **Fiber**.
  - Membuat Middleware (Logging, CORS, Authentication, Rate Limiting).
- [ ] **Bekerja dengan JSON & Validasi**
  - Encoding & Decoding JSON (`encoding/json`).
  - Validasi input request menggunakan library seperti `go-playground/validator`.
- [ ] **Database & ORM**
  - Menggunakan standard library `database/sql` dengan driver (PostgreSQL/MySQL).
  - Mengenal query builder / code generator: **SQLC** atau **Squirrel**.
  - Mengenal ORM populer: **GORM** atau **Ent**.
  - Database Migration (menggunakan `golang-migrate` atau `goose`).
- [ ] **Autentikasi & Keamanan**
  - Implementasi JWT (JSON Web Token) & OAuth2.
  - Hashing password menggunakan `bcrypt` atau `argon2`.
  - Manajemen konfigurasi & environment variables (`Viper` atau `godotenv`).

> **🎯 Project Utama Fase 4:** Bangun **RESTful API E-Commerce** atau **Sistem Manajemen Tugas** lengkap dengan autentikasi JWT, relasi database PostgreSQL, dan dokumentasi Swagger.

---

## 📌 Fase 5: Testing, Arsitektur & DevOps (Level Mahir)
*Fokus: Kualitas kode, skalabilitas sistem, performa, dan deployment.*

- [ ] **Testing & Benchmarking**
  - Unit testing menggunakan package `testing` dan *Table-Driven Tests*.
  - Mocking dependencies menggunakan `testify/mock` atau `gomock`.
  - Integration testing (menggunakan Docker / `testcontainers-go`).
  - Profiling & Benchmarking (`go test -bench`, `pprof` untuk analisis CPU & memori).
- [ ] **Arsitektur & Design Patterns**
  - Menerapkan *Clean Architecture* atau *Hexagonal Architecture* di Go.
  - Dependency Injection (manual atau menggunakan `Google Wire` / `Uber Fx`).
  - Standard Go Project Layout (`cmd/`, `internal/`, `pkg/`).
- [ ] **Komunikasi Antar Layanan (Microservices)**
  - Memahami **gRPC** dan **Protocol Buffers (Protobuf)**.
  - Message Broker / Event-Driven menggunakan **Kafka**, **RabbitMQ**, atau **NATS**.
  - Caching menggunakan **Redis**.
- [ ] **Observability & Deployment**
  - Structured Logging menggunakan `log/slog` (standard library) atau `Zerolog`/`Zap`.
  - Monitoring & Tracing dengan **Prometheus**, **Grafana**, dan **OpenTelemetry**.
  - Containerization dengan **Docker** (Multi-stage build untuk ukuran image minimal) & orkestrasi dasar **Kubernetes**.

> **🎯 Capstone Project (Level Mahir):** Bangun sistem **Microservices** (misal: *Order Service*, *Payment Service*, dan *Notification Service*) yang berkomunikasi via gRPC dan Message Broker, dilengkapi Docker Compose, Redis caching, serta unit test dengan coverage >80%.

---

## 📚 Sumber Belajar Rekomendasi

1. **Dokumentasi Resmi:** [go.dev/doc](https://go.dev/doc/) & [A Tour of Go](https://go.dev/tour/)
2. **Referensi Sintaks Cepat:** [Go by Example](https://gobyexample.com/)
3. **Panduan Gaya Penulisan:** [Effective Go](https://go.dev/doc/effective_go)
4. **Buku Rekomendasi:**
   - *The Go Programming Language* (Alan A. A. Donovan & Brian W. Kernighan)
   - *100 Go Mistakes and How to Avoid Them* (Teiva Harsanyi)
   - *Let's Go* & *Let's Go Further* (Alex Edwards)

---

*💡 **Tips Belajar:** Jangan terjebak dalam "Tutorial Hell". Setiap kali menyelesaikan satu fase, segera bangun proyek kecil tanpa melihat tutorial untuk melatih pemecahan masalah Anda.*