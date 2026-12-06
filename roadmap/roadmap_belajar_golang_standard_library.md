# Roadmap Belajar Go (Golang) Standard Library

Roadmap ini dirancang untuk membantu Anda menguasai *Standard Library* bawaan Go secara bertahap, mulai dari persiapan proyek dasar, manipulasi data, hingga pengelolaan *file* dan langkah selanjutnya dalam pengembangan aplikasi Go.

---

## Fase 1: Persiapan & Dasar-Dasar I/O (Input/Output)
Fase ini berfokus pada cara menginisialisasi proyek Go dan berinteraksi dengan terminal serta sistem operasi.

### 1. Membuat Project
* **Tujuan:** Memahami struktur dasar proyek Go dan manajemen modul.
* **Materi:**
  * Inisialisasi modul menggunakan `go mod init <nama-module>`.
  * Memahami struktur folder standar (`cmd/`, `internal/`, `pkg/`).
  * Menjalankan kode (`go run`) dan melakukan kompilasi menjadi *binary* (`go build`).

### 2. Package `fmt`
* **Tujuan:** Mengatur format pencetakan teks ke konsol dan pembacaan *input*.
* **Materi:**
  * Fungsi cetak dasar: `Print`, `Println`, `Printf`.
  * *Formatting verbs*: `%v` (nilai default), `%+v` (struct dengan nama field), `%#v` (representasi sintaks Go), `%T` (tipe data), `%s` (string), `%d` (integer), `%f` (float).
  * Membuat string terformat tanpa mencetaknya menggunakan `Sprintf`.

### 3. Package `errors`
* **Tujuan:** Menangani dan membuat pesan kesalahan (*error*) sesuai standar idiomatik Go.
* **Materi:**
  * Membuat error baru dengan `errors.New()`.
  * Membungkus (*wrapping*) error menggunakan `fmt.Errorf("...: %w", err)`.
  * Memeriksa jenis error secara aman dengan `errors.Is()` dan `errors.As()`.

### 4. Package `os`
* **Tujuan:** Berinteraksi langsung dengan sistem operasi.
* **Materi:**
  * Membaca argumen baris perintah (*command-line arguments*) via `os.Args`.
  * Mengelola *Environment Variables*: `os.Getenv()`, `os.Setenv()`.
  * Menghentikan program dengan kode status tertentu menggunakan `os.Exit()`.

### 5. Package `flag`
* **Tujuan:** Membuat aplikasi CLI (*Command-Line Interface*) yang lebih rapi dan terstruktur dibandingkan `os.Args`.
* **Materi:**
  * Mendefinisikan flag berdasarkan tipe data (`flag.String`, `flag.Int`, `flag.Bool`).
  * Memparsing flag menggunakan `flag.Parse()`.
  * Menampilkan pesan bantuan otomatis (`-h` atau `--help`).

---

## Fase 2: Manipulasi Teks, Angka, & Waktu
Fase ini mencakup operasi sehari-hari pada tipe data primitif dan waktu.

### 6. Package `strings`
* **Tujuan:** Melakukan berbagai operasi manipulasi pada tipe data `string`.
* **Materi:**
  * Pencarian: `Contains`, `HasPrefix`, `HasSuffix`, `Index`.
  * Pemotongan & Penggabungan: `Split`, `Join`, `Trim`, `TrimSpace`.
  * Modifikasi: `Replace`, `ReplaceAll`, `ToLower`, `ToUpper`.

### 7. Package `strconv`
* **Tujuan:** Mengonversi tipe data `string` ke tipe data lain (dan sebaliknya).
* **Materi:**
  * Konversi integer: `strconv.Atoi()` (string ke int) dan `strconv.Itoa()` (int ke string).
  * Konversi tipe lain: `ParseBool`, `ParseFloat`, `ParseInt`.
  * Memformat tipe primitif menjadi string: `FormatBool`, `FormatFloat`, `FormatInt`.

### 8. Package `math`
* **Tujuan:** Melakukan operasi matematika tingkat lanjut dan mengakses konstanta matematis.
* **Materi:**
  * Pembulatan: `math.Round()`, `math.Floor()`, `math.Ceil()`.
  * Perbandingan & Nilai Absolut: `math.Max()`, `math.Min()`, `math.Abs()`.
  * Pangkat & Akar: `math.Pow()`, `math.Sqrt()`.

### 9. Package `time`
* **Tujuan:** Mengelola tanggal, waktu, durasi, dan penjadwalan.
* **Materi:**
  * Mengambil waktu saat ini: `time.Now()`.
  * *Formatting* dan *Parsing* waktu menggunakan layout referensi khas Go (`2006-01-02 15:04:05`).
  * Operasi durasi: `time.Sleep()`, `time.Duration`, `Add()`, `Sub()`.
  * Menggunakan `time.Timer` dan `time.Ticker` untuk eksekusi berkala.

---

## Fase 3: Struktur Data & Pengurutan (Sorting)
Memahami struktur data bawaan dan cara mengelola kumpulan data secara efisien.

### 10. Package `container/list`
* **Tujuan:** Mengimplementasikan struktur data *Doubly Linked List*.
* **Materi:**
  * Membuat list baru (`list.New()`).
  * Menambah elemen di depan/belakang (`PushFront`, `PushBack`).
  * Melakukan iterasi elemen dari depan ke belakang (`Front()`, `Next()`) maupun sebaliknya (`Back()`, `Prev()`).

### 11. Package `container/ring`
* **Tujuan:** Mengimplementasikan struktur data *Circular List* (cincin).
* **Materi:**
  * Inisialisasi ring dengan kapasitas tetap (`ring.New(n)`).
  * Mengisi nilai (`r.Value = ...`) dan berpindah antar elemen (`r.Next()`, `r.Prev()`).
  * Iterasi seluruh elemen menggunakan `r.Do()`.

### 12. Package `sort`
* **Tujuan:** Mengurutkan slice dan koleksi data kustom.
* **Materi:**
  * Pengurutan tipe primitif: `sort.Ints()`, `sort.Strings()`, `sort.Float64s()`.
  * Pengurutan kustom dengan `sort.Slice()` dan `sort.SliceStable()`.
  * Memahami antarmuka `sort.Interface` (`Len`, `Less`, `Swap`).

### 13. Package `slices` (Go 1.21+)
* **Tujuan:** Menggunakan fungsi utilitas modern berbasis *Generics* untuk memanipulasi slice dengan performa tinggi.
* **Materi:**
  * Pencarian: `slices.Contains()`, `slices.Index()`, `slices.BinarySearch()`.
  * Pengurutan modern: `slices.Sort()`, `slices.SortFunc()`, `slices.IsSorted()`.
  * Modifikasi: `slices.Insert()`, `slices.Delete()`, `slices.Clone()`, `slices.Compact()`.

---

## Fase 4: Pencocokan Pola, Refleksi, & Encoding
Fase ini membahas teknik tingkat menengah untuk memproses struktur data dinamis dan pertukaran data.

### 14. Package `regexp`
* **Tujuan:** Melakukan validasi dan pencarian teks menggunakan *Regular Expression*.
* **Materi:**
  * Mengompilasi pola regex: `regexp.MustCompile()` vs `regexp.Compile()`.
  * Mencocokkan string: `MatchString()`.
  * Mencari dan mengganti pola teks: `FindString()`, `FindAllString()`, `ReplaceAllString()`.

### 15. Package `reflect`
* **Tujuan:** Memeriksa dan memanipulasi struktur serta tipe data program saat *runtime* (metaprogramming).
* **Materi:**
  * Membaca tipe dan nilai variabel: `reflect.TypeOf()`, `reflect.ValueOf()`.
  * Membaca metadata *Struct Field* dan *Struct Tag* (sangat berguna untuk membuat validator atau ORM sederhana).

### 16. Package `encoding` (Fokus: `encoding/json`, `encoding/csv`, `encoding/base64`)
* **Tujuan:** Mengubah data Go menjadi format pertukaran data standar dan sebaliknya.
* **Materi:**
  * **`encoding/json`:** Konversi struct ke JSON (`json.Marshal`) dan JSON ke struct (`json.Unmarshal`), serta penggunaan *struct tags* (`json:"nama_field"`).
  * **`encoding/csv`:** Membaca (`csv.NewReader`) dan menulis (`csv.NewWriter`) data tabular.
  * **`encoding/base64`:** Melakukan *encode* dan *decode* data biner ke format teks Base64.

---

## Fase 5: Stream I/O, Path, & Manipulasi File
Fase ini berfokus pada cara Go membaca dan menulis aliran data (*streams*) serta berinteraksi dengan sistem berkas (*filesystem*).

### 17. Package `path` dan `path/filepath`
* **Tujuan:** Memanipulasi lokasi direktori dan nama file secara aman di berbagai sistem operasi.
* **Materi:**
  * Perbedaan `path` (untuk URL/slash `/`) dan `path/filepath` (menyesuaikan OS: `/` di Linux/Mac, `\` di Windows).
  * Fungsi utama: `filepath.Join()`, `filepath.Base()`, `filepath.Dir()`, `filepath.Ext()`.

### 18. Package `io`
* **Tujuan:** Memahami konsep fundamental *streaming* data di Go.
* **Materi:**
  * Memahami dua antarmuka terpenting di Go: `io.Reader` dan `io.Writer`.
  * Menyalin aliran data antar sumber menggunakan `io.Copy()`.
  * Membaca seluruh isi reader dengan `io.ReadAll()`.

### 19. Package `bufio`
* **Tujuan:** Meningkatkan performa operasi I/O menggunakan teknik *buffering* (penyangga memori).
* **Materi:**
  * Membaca data baris demi baris secara efisien dengan `bufio.Scanner` atau `bufio.NewReader()`.
  * Menulis data ke buffer sebelum menyimpannya ke disk menggunakan `bufio.NewWriter()` dan `Flush()`.

### 20. File Manipulation (Kombinasi `os`, `io`, `bufio`)
* **Tujuan:** Menguasai operasi CRUD (*Create, Read, Update, Delete*) pada file dan direktori.
* **Materi:**
  * Membaca & menulis file cepat (file kecil): `os.ReadFile()`, `os.WriteFile()`.
  * Membuka file dengan izin akses spesifik (*flags* & *permissions*): `os.OpenFile()` dengan `os.O_CREATE`, `os.O_APPEND`, `os.O_WRONLY`.
  * Mengelola direktori: `os.MkdirAll()`, `os.Remove()`, `os.RemoveAll()`, `os.ReadDir()`.

---

## Fase 6: Ekspansi & Langkah Selanjutnya

### 21. Package Lainnya (Rekomendasi Tambahan Penting)
Setelah menguasai daftar di atas, pelajari *package* standar berikut yang sangat krusial di dunia kerja:
* **`net/http`:** Membangun web server, REST API, dan melakukan HTTP request (*client*).
* **`context`:** Mengatur pembatalan proses (*cancellation*), *timeout*, dan pengiriman data lintas goroutine/request.
* **`sync`:** Mengelola konkurensi dengan aman menggunakan `sync.WaitGroup` dan `sync.Mutex`.
* **`database/sql`:** Berinteraksi dengan database relasional (MySQL, PostgreSQL, SQLite).
* **`testing`:** Menulis *unit test* dan *benchmark* bawaan Go.
* **`log/slog`:** Melakukan pencatatan log terstruktur (*structured logging*) standar Go modern.

### 22. Materi Selanjutnya (Setelah Standard Library)
Untuk menjadi *Golang Developer* yang siap produksi (*production-ready*), lanjutkan perjalanan belajar Anda ke topik berikut:
1. **Concurrency in Go:** Mendalami *Goroutines*, *Channels*, `select` statement, dan *Concurrency Patterns* (Worker Pool, Pipeline).
2. **Web Framework & Router:** Mempelajari router ringan seperti **Chi**, **Gin**, **Echo**, atau **Fiber** (setelah paham `net/http`).
3. **Database & ORM/Query Builder:** Menggunakan driver seperti `pgx`, atau library seperti **GORM** dan **SQLC**.
4. **Arsitektur & Clean Code:** Menerapkan *Clean Architecture* atau *Hexagonal Architecture*, *Dependency Injection*, serta penanganan konfigurasi aplikasi (misal dengan Viper).
5. **Microservices & Komunikasi Antar Layanan:** Mempelajari **gRPC** (Protocol Buffers) dan *Message Broker* (RabbitMQ / Kafka).

---

### 💡 Saran Proyek Latihan (Capstone Mini-Project)
Untuk menguji seluruh materi dari Fase 1 hingga Fase 5, cobalah bangun sebuah **Aplikasi CLI Pengelola Tugas (Todo List) atau Pencatat Keuangan**:
* Gunakan `flag` untuk menerima perintah (`add`, `list`, `delete`).
* Gunakan `time` untuk mencatat tanggal pembuatan tugas.
* Gunakan `encoding/json` atau `encoding/csv` untuk memformat data.
* Gunakan `os`, `bufio`, dan `path/filepath` untuk menyimpan dan membaca data dari file lokal.
* Gunakan `errors` dan `fmt` untuk validasi dan tampilan terminal yang rapi.