# Roadmap Belajar Testing di Golang: 0 sampai Mahir

> Roadmap ini berfokus pada ekosistem testing di Go. Diasumsikan sudah memahami dasar Go seperti function, struct, interface, error handling, package, module, dan penggunaan `go` CLI.  
> Target akhir: mampu merancang strategi pengujian, menulis unit/integration/API test, mengukur kualitas test, serta mengintegrasikannya ke CI/CD.

---

## Daftar Tahapan

- [ ] Tahap 1 — Fondasi Testing dan `testing` Package
- [ ] Tahap 2 — Unit Testing
- [ ] Tahap 3 — Table-Driven Tests dan Subtests
- [ ] Tahap 4 — Testify dan Assertion
- [ ] Tahap 5 — Mocking, Stub, Fake, dan Dependency Injection
- [ ] Tahap 6 — HTTP/API Testing
- [ ] Tahap 7 — Integration Testing
- [ ] Tahap 8 — Database Testing
- [ ] Tahap 9 — Test Coverage dan Quality
- [ ] Tahap 10 — Benchmark dan Performance Testing
- [ ] Tahap 11 — Fuzz Testing
- [ ] Tahap 12 — Concurrent dan Race Testing
- [ ] Tahap 13 — Test Organization dan Test Architecture
- [ ] Tahap 14 — CI/CD dan Advanced Testing
- [ ] Proyek Akhir

---

## Tahap 1 — Fondasi Testing dan `testing` Package

### Tujuan
Memahami konsep testing dan cara Go menjalankan test tanpa framework tambahan.

### Materi
- Tujuan testing: correctness, regression prevention, dan confidence saat refactoring.
- Jenis pengujian:
  - Unit test
  - Integration test
  - End-to-end test
  - Regression test
  - Benchmark test
  - Fuzz test
- Struktur file test:
  - File berakhiran `_test.go`
  - Test dalam package yang sama atau package eksternal (`nama_package_test`)
  - Fungsi `TestXxx(t *testing.T)`
- Perintah dasar:
  - `go test ./...`
  - `go test`
  - `go test -v ./...`
  - `go test -run TestNama`
  - `go test -count=1 ./...`
- Menggunakan `t.Log`, `t.Error`, `t.Errorf`, `t.Fatal`, dan `t.Fatalf`.
- Perbedaan `Error` dan `Fatal`.
- Lifecycle dasar test dan penggunaan `t.Cleanup`.

### Praktik
- Buat package kalkulator dengan operasi tambah, kurang, kali, dan bagi.
- Tulis test untuk setiap fungsi.
- Uji input normal, input batas, dan kondisi error.

### Kriteria Selesai
- [ ] Bisa membuat dan menjalankan test bawaan Go.
- [ ] Memahami perbedaan `Error` dan `Fatal`.
- [ ] Bisa membaca output test yang gagal.

---

## Tahap 2 — Unit Testing

### Tujuan
Menguji satu unit kode secara terisolasi dengan hasil yang deterministik.

### Materi
- Menentukan unit yang layak diuji: function, method, atau perilaku sebuah komponen.
- Pola Arrange–Act–Assert (AAA).
- Menguji return value, error, dan perubahan state.
- Positive case, negative case, edge case, dan boundary value.
- Menguji error:
  - Membandingkan error secara tepat.
  - `errors.Is`
  - `errors.As`
  - Error wrapping dengan `%w`.
- Menguji pointer, nil, zero value, slice, map, dan struct.
- Menghindari test yang bergantung pada urutan atau kondisi lingkungan.
- Menulis test berdasarkan perilaku, bukan detail implementasi.

### Praktik
- Buat package validasi data pengguna.
- Uji email kosong, format tidak valid, nama terlalu pendek, dan data valid.
- Buat service yang mengembalikan error domain tertentu dan uji error tersebut.

### Kriteria Selesai
- [ ] Bisa menguji jalur sukses dan gagal.
- [ ] Bisa menguji error wrapping dengan benar.
- [ ] Test tidak bergantung pada urutan eksekusi.

---

## Tahap 3 — Table-Driven Tests dan Subtests

### Tujuan
Menulis test yang ringkas, mudah dikembangkan, dan mencakup banyak skenario.

### Materi
- Pola table-driven test menggunakan slice of struct.
- Field test case: `name`, `input`, `want`, `wantErr`.
- Perulangan test case.
- `t.Run` untuk subtest.
- Nested subtests.
- `t.Parallel` dan aturan aman penggunaannya.
- Menghindari masalah variable capture pada loop, terutama pada versi Go sebelum perilaku loop variable Go 1.22.
- Menyusun nama test yang informatif.

### Contoh pola

```go
func TestAdd(t *testing.T) {
    tests := []struct {
        name string
        a, b int
        want int
    }{
        {name: "positive numbers", a: 2, b: 3, want: 5},
        {name: "negative number", a: -2, b: 3, want: 1},
        {name: "zero", a: 0, b: 0, want: 0},
    }

    for _, tt := range tests {
        t.Run(tt.name, func(t *testing.T) {
            got := Add(tt.a, tt.b)
            if got != tt.want {
                t.Fatalf("Add(%d, %d) = %d; want %d", tt.a, tt.b, got, tt.want)
            }
        })
    }
}
```

### Praktik
- Refactor test kalkulator dan validator menjadi table-driven tests.
- Tambahkan subtest untuk setiap kelompok validasi.
- Jalankan test secara paralel hanya pada test yang benar-benar independen.

### Kriteria Selesai
- [ ] Mampu membuat table-driven tests.
- [ ] Mampu mengelompokkan skenario dengan `t.Run`.
- [ ] Memahami kapan `t.Parallel` aman digunakan.

---

## Tahap 4 — Testify dan Assertion

### Tujuan
Mengenal library populer untuk membuat assertion dan bantuan testing lebih ekspresif.

### Materi
- Instalasi: `go get github.com/stretchr/testify`
- Package `assert` dan `require`.
- Perbedaan `assert` (test berlanjut) dan `require` (test dihentikan).
- Assertion umum:
  - `Equal`, `NotEqual`
  - `Nil`, `NotNil`
  - `NoError`, `Error`
  - `Contains`, `Len`
  - `ElementsMatch`
  - `ErrorIs`, `ErrorAs`
- `require` untuk prasyarat test yang wajib terpenuhi.
- `testify/suite` dan kapan suite bermanfaat.
- Kapan cukup memakai `testing` bawaan Go.

### Praktik
- Ubah sebagian unit test menggunakan `testify`.
- Bandingkan keterbacaan test bawaan Go dengan `assert` dan `require`.
- Hindari assertion berlebihan yang membuat penyebab kegagalan sulit diketahui.

### Kriteria Selesai
- [ ] Bisa menggunakan `assert` dan `require`.
- [ ] Memilih library berdasarkan kebutuhan, bukan sekadar kebiasaan.
- [ ] Tetap memahami mekanisme `testing` bawaan Go.

---

## Tahap 5 — Mocking, Stub, Fake, dan Dependency Injection

### Tujuan
Mengisolasi unit yang diuji dari database, API eksternal, message broker, dan dependency lain.

### Materi
- Perbedaan:
  - Stub: memberikan respons yang sudah ditentukan.
  - Fake: implementasi sederhana yang bekerja, misalnya in-memory repository.
  - Mock: memverifikasi interaksi atau ekspektasi pemanggilan.
  - Spy: merekam interaksi untuk diperiksa.
- Dependency injection melalui constructor atau parameter.
- Merancang interface kecil di sisi consumer.
- Menghindari interface yang dibuat hanya untuk memudahkan mocking tanpa kebutuhan desain.
- Membuat manual mock/fake.
- Mocking dengan `testify/mock`.
- Mocking dengan `gomock` dan generator `mockgen` bila sesuai.
- Menguji pemanggilan dependency, argumen, urutan, dan jumlah pemanggilan jika memang bagian dari kontrak.
- Menghindari over-mocking dan test yang terlalu terikat implementasi.

### Praktik
- Buat `UserRepository` interface dan implementasi in-memory.
- Uji `UserService` tanpa database sungguhan.
- Buat mock untuk dependency pengiriman email.
- Uji kondisi repository mengembalikan data, data tidak ditemukan, dan database error.

### Kriteria Selesai
- [ ] Bisa mengisolasi service dari dependency eksternal.
- [ ] Memahami kapan menggunakan fake dibanding mock.
- [ ] Dapat menguji error dari dependency.

---

## Tahap 6 — HTTP/API Testing

### Tujuan
Menguji handler dan API HTTP menggunakan fasilitas standar Go.

### Materi
- `net/http/httptest`.
- `httptest.NewRequest`.
- `httptest.NewRecorder`.
- Menguji status code, header, dan response body.
- Menguji JSON request dan response.
- Menguji query parameter, path parameter, dan request body.
- Menguji validasi input dan error response.
- Menguji middleware: authentication, authorization, logging, CORS, dan recovery.
- Menguji handler secara langsung versus menjalankan server test.
- Menggunakan `httptest.NewServer` untuk menguji HTTP client.
- Menguji timeout dan pembatalan request dengan context.
- Menguji routing framework (misalnya Gin, Echo, Fiber, atau Chi) dengan pendekatan yang sesuai framework.

### Praktik
- Buat REST API sederhana untuk CRUD pengguna.
- Uji `GET`, `POST`, `PUT/PATCH`, dan `DELETE`.
- Uji request tanpa token, token tidak valid, payload tidak valid, resource tidak ditemukan, dan respons sukses.
- Uji middleware autentikasi secara terpisah.

### Kriteria Selesai
- [ ] Bisa menguji handler tanpa membuka port sungguhan.
- [ ] Bisa memvalidasi status code, header, dan JSON.
- [ ] Bisa menguji middleware dan HTTP client.

---

## Tahap 7 — Integration Testing

### Tujuan
Memastikan beberapa komponen bekerja bersama pada batas integrasi yang nyata.

### Materi
- Perbedaan unit test dan integration test.
- Menentukan batas integrasi: database, cache, filesystem, HTTP service, atau message broker.
- Menggunakan build tags, misalnya `//go:build integration`.
- Mengatur konfigurasi test melalui environment variable.
- Setup dan teardown resource.
- Isolasi data antar-test.
- Menjalankan dependency melalui Docker atau Podman.
- Testcontainers for Go (`github.com/testcontainers/testcontainers-go`).
- Menangani readiness check, timeout, dan cleanup container.
- Menghindari ketergantungan pada layanan development/production.

### Praktik
- Jalankan MariaDB dalam container khusus test.
- Jalankan migration, lalu uji alur repository dan service terhadap database nyata.
- Tambahkan integration test terpisah dari unit test.
- Pastikan resource dibersihkan meskipun test gagal.

### Kriteria Selesai
- [ ] Bisa menjalankan integration test secara terpisah.
- [ ] Bisa menyiapkan dan membersihkan dependency test.
- [ ] Test tidak menggunakan database production.

---

## Tahap 8 — Database Testing

### Tujuan
Menguji query dan perilaku repository terhadap database secara realistis.

### Materi
- Memilih strategi:
  - Database sementara dalam container.
  - Database khusus test.
  - SQLite untuk kasus tertentu, dengan memahami perbedaan perilaku SQL.
- Setup schema dan migration.
- Seed data dan fixture.
- Transaksi dan rollback untuk isolasi test jika sesuai.
- Menguji CRUD, filtering, sorting, pagination, dan relasi.
- Menguji constraint, unique key, foreign key, dan nullable field.
- Menguji transaksi dan rollback.
- Menguji concurrency pada operasi database.
- Memastikan query sesuai dialect database yang dipakai.
- Menguji repository dengan `database/sql`, `sqlx`, GORM, atau library yang digunakan.
- Menggunakan `sqlmock` untuk menguji interaksi SQL tanpa database nyata; pahami bahwa ini bukan pengganti integration test.

### Praktik
- Buat test repository untuk tabel `users` dan `roles`.
- Uji data duplikat, foreign key gagal, transaksi rollback, dan pagination.
- Bandingkan satu test dengan `sqlmock` dan satu integration test menggunakan MariaDB.

### Kriteria Selesai
- [ ] Bisa menguji repository dengan database nyata.
- [ ] Bisa mengisolasi data antar-test.
- [ ] Memahami batasan mocking database.

---

## Tahap 9 — Test Coverage dan Quality

### Tujuan
Mengukur bagian kode yang dieksekusi oleh test dan meningkatkan kualitas skenario.

### Materi
- Menjalankan coverage:
  - `go test -cover ./...`
  - `go test -coverprofile=coverage.out ./...`
  - `go tool cover -func=coverage.out`
  - `go tool cover -html=coverage.out`
- Statement coverage dan keterbatasannya.
- Mengukur coverage per package.
- Menentukan target coverage secara realistis.
- Branch dan edge-case coverage secara konseptual.
- Menguji perilaku penting, bukan mengejar angka coverage.
- Static analysis:
  - `go vet ./...`
  - `staticcheck ./...`
  - `golangci-lint run`
- Meninjau test yang rapuh, duplikatif, atau tidak memiliki assertion bermakna.

### Praktik
- Buat laporan coverage untuk proyek API.
- Temukan bagian yang belum diuji.
- Tambahkan test untuk jalur error dan kondisi batas, bukan sekadar menambah test untuk menaikkan angka.

### Kriteria Selesai
- [ ] Bisa menghasilkan dan membaca laporan coverage.
- [ ] Memahami bahwa coverage tinggi tidak otomatis berarti test berkualitas.
- [ ] Bisa menjalankan pemeriksaan statis.

---

## Tahap 10 — Benchmark dan Performance Testing

### Tujuan
Mengukur performa fungsi dan menemukan regresi performa.

### Materi
- Fungsi benchmark `BenchmarkXxx(b *testing.B)`.
- Menjalankan:
  - `go test -bench=.`
  - `go test -bench=. -benchmem`
  - `go test -bench=BenchmarkNama -count=5`
- `b.ResetTimer`, `b.StopTimer`, dan `b.StartTimer`.
- Mengukur alokasi memory dan bytes per operation.
- Benchmark dengan input kecil, sedang, dan besar.
- Benchmark paralel dengan `b.RunParallel`.
- Menggunakan `benchstat` untuk membandingkan hasil benchmark.
- Profiling:
  - CPU profile
  - Memory/heap profile
  - `go tool pprof`
- Menghindari kesimpulan dari benchmark yang tidak stabil.

### Praktik
- Benchmark beberapa implementasi pencarian atau parsing.
- Bandingkan penggunaan slice dan map untuk kasus tertentu.
- Ukur alokasi sebelum dan sesudah optimasi.

### Kriteria Selesai
- [ ] Bisa menulis benchmark.
- [ ] Bisa membaca hasil `ns/op`, `B/op`, dan `allocs/op`.
- [ ] Bisa membandingkan hasil benchmark secara masuk akal.

---

## Tahap 11 — Fuzz Testing

### Tujuan
Menemukan bug melalui input acak yang dihasilkan dan dimutasi secara otomatis.

### Materi
- Fuzzing bawaan Go (Go 1.18+).
- Fungsi `FuzzXxx(f *testing.F)`.
- Seed corpus dengan `f.Add`.
- Fuzz target dan invariant/property yang harus selalu benar.
- Menjalankan:
  - `go test -fuzz=FuzzNama`
  - `go test -fuzz=FuzzNama -fuzztime=30s`
- Corpus dan penyimpanan input yang menyebabkan kegagalan.
- Fuzzing parser, validator, encoder/decoder, dan fungsi pemrosesan input.
- Menulis target fuzz yang deterministik dan tidak memiliki side effect eksternal.

### Praktik
- Fuzz fungsi parser tanggal atau parser input sederhana.
- Fuzz fungsi encode/decode JSON atau parser format khusus.
- Perbaiki crash atau input edge case yang ditemukan.

### Kriteria Selesai
- [ ] Bisa menulis fuzz test bawaan Go.
- [ ] Bisa memahami dan mereproduksi input yang menyebabkan kegagalan.
- [ ] Bisa memilih fungsi yang cocok untuk fuzzing.

---

## Tahap 12 — Concurrent dan Race Testing

### Tujuan
Mendeteksi race condition dan bug pada kode concurrent.

### Materi
- Menguji goroutine dan channel.
- Sinkronisasi test tanpa `time.Sleep` sebagai mekanisme utama.
- Menggunakan channel, `sync.WaitGroup`, dan context untuk koordinasi.
- Race detector:
  - `go test -race ./...`
  - `go run -race .`
- Memahami data race dan shared mutable state.
- Menguji cancellation dan timeout.
- Menguji worker pool dan fan-out/fan-in.
- Menghindari test paralel yang berbagi state mutable.
- Menggunakan `t.Parallel` dengan aman.
- Memahami batasan race detector: ia hanya menemukan race yang terjadi pada eksekusi yang dijalankan.

### Praktik
- Buat counter concurrent yang aman dan versi yang memiliki race.
- Jalankan race detector.
- Uji worker pool dengan jumlah pekerjaan berbeda.
- Uji pembatalan pekerjaan menggunakan context.

### Kriteria Selesai
- [ ] Bisa menggunakan race detector.
- [ ] Bisa menulis test concurrent yang tidak bergantung pada timing rapuh.
- [ ] Memahami isolasi state pada test paralel.

---

## Tahap 13 — Test Organization dan Test Architecture

### Tujuan
Membangun struktur test yang mudah dirawat pada proyek Go berukuran menengah hingga besar.

### Materi
- Menempatkan test dekat package yang diuji.
- Internal test (`package foo`) dan external test (`package foo_test`).
- Helper test dan `t.Helper()`.
- Setup/teardown dengan `TestMain` dan `t.Cleanup`.
- Test fixture dan factory function.
- Golden files untuk output kompleks.
- Build constraints dan build tags.
- Mengelompokkan unit, integration, dan end-to-end test.
- Mengelola konfigurasi dan secret khusus test.
- Menghindari global state dan urutan test yang saling bergantung.
- Menulis test yang mudah dibaca, cepat, dan deterministik.

### Praktik
- Rapikan struktur test proyek API menjadi unit, integration, dan helper.
- Buat helper untuk membuat test user dan database.
- Jalankan test dengan urutan acak menggunakan `-shuffle=on`.
- Jalankan test berulang untuk mendeteksi flakiness menggunakan `-count`.

### Kriteria Selesai
- [ ] Struktur test konsisten.
- [ ] Test dapat dijalankan sendiri maupun bersama seluruh package.
- [ ] Tidak ada ketergantungan tersembunyi antar-test.

---

## Tahap 14 — CI/CD dan Advanced Testing

### Tujuan
Menjadikan testing bagian wajib dari proses pengembangan dan deployment.

### Materi
- Menjalankan test pada GitHub Actions atau GitLab CI.
- Pipeline dasar:
  1. Checkout source.
  2. Setup Go.
  3. Download module.
  4. Format dan static analysis.
  5. Unit test.
  6. Race test.
  7. Integration test.
  8. Coverage report.
- Cache Go modules dan build cache.
- Menjalankan test pada beberapa versi Go bila diperlukan.
- Menyimpan artifact coverage dan test report.
- Menentukan test yang wajib lulus sebelum merge.
- Test selection berdasarkan package atau build tag.
- Mengelola flaky test dan retry secara hati-hati.
- Contract testing untuk integrasi antar-service.
- End-to-end testing untuk alur bisnis kritis.
- Test reliability dan observability pada pipeline.

### Contoh perintah pipeline

```bash
gofmt -w .
go vet ./...
go test -race ./...
go test -coverprofile=coverage.out ./...
go tool cover -func=coverage.out
```

### Praktik
- Buat workflow CI yang menjalankan unit test pada setiap pull request.
- Tambahkan service MariaDB untuk integration test.
- Simpan laporan coverage sebagai artifact.
- Buat aturan agar pull request gagal jika test gagal.

### Kriteria Selesai
- [ ] Test berjalan otomatis pada CI.
- [ ] Unit test dan integration test dapat dipisahkan.
- [ ] Kegagalan test mencegah proses merge/deploy sesuai aturan tim.

---

## Proyek Akhir — REST API dengan Testing Menyeluruh

Bangun REST API manajemen pengguna atau task menggunakan Go. Pilih framework yang sudah dikuasai (misalnya Gin, Echo, Fiber, Chi) atau `net/http`.

### Fitur aplikasi
- Registrasi dan login.
- CRUD pengguna atau task.
- Validasi request.
- Authentication dan authorization.
- Repository MariaDB.
- Pagination, filtering, dan sorting.
- Logging dan middleware.
- Penanganan error yang konsisten.

### Persyaratan pengujian

#### Unit test
- [ ] Validasi input.
- [ ] Business logic/service.
- [ ] Konversi model dan response.
- [ ] Error handling.

#### Mock/fake test
- [ ] Service dengan repository palsu.
- [ ] Service dengan dependency eksternal yang di-mock.
- [ ] Skenario sukses dan gagal.

#### HTTP/API test
- [ ] Semua endpoint utama.
- [ ] Status code dan response JSON.
- [ ] Middleware autentikasi dan otorisasi.
- [ ] Payload tidak valid dan resource tidak ditemukan.

#### Integration test
- [ ] Repository dengan MariaDB dalam container.
- [ ] Migration dan seed data.
- [ ] Transaksi dan constraint.
- [ ] Cleanup data setelah test.

#### Quality dan performance
- [ ] Coverage report.
- [ ] `go vet` dan linter.
- [ ] Race detector.
- [ ] Benchmark endpoint atau fungsi penting.
- [ ] Minimal satu fuzz test untuk validator/parser.

#### CI/CD
- [ ] Unit test otomatis pada pull request.
- [ ] Integration test dengan database service/container.
- [ ] Coverage report tersimpan.
- [ ] Pipeline gagal jika pengujian gagal.

---

## Referensi dan Dokumentasi

### Dokumentasi resmi
- [Go Testing Package](https://pkg.go.dev/testing)
- [Go `net/http/httptest`](https://pkg.go.dev/net/http/httptest)
- [Go Blog: Testing](https://go.dev/doc/tutorial/add-a-test)
- [Go Blog: Fuzzing](https://go.dev/doc/security/fuzz/)
- [Go Blog: Profiling Go Programs](https://go.dev/blog/pprof)
- [Go Command Documentation](https://pkg.go.dev/cmd/go)

### Library dan tools
- [Testify](https://github.com/stretchr/testify)
- [GoMock](https://go.uber.org/mock)
- [Testcontainers for Go](https://golang.testcontainers.org/)
- [sqlmock](https://github.com/DATA-DOG/go-sqlmock)
- [GoConvey](https://github.com/smartystreets/goconvey)
- [Ginkgo](https://github.com/onsi/ginkgo)
- [Gomega](https://github.com/onsi/gomega)
- [Staticcheck](https://staticcheck.dev/)
- [golangci-lint](https://golangci-lint.run/)
- [benchstat](https://pkg.go.dev/golang.org/x/perf/cmd/benchstat)

---

## Urutan Belajar yang Disarankan

1. Kuasai `testing` bawaan Go terlebih dahulu.
2. Latih unit test dan table-driven test sampai terbiasa.
3. Pelajari HTTP testing karena umum dipakai pada backend.
4. Pahami interface dan dependency injection sebelum mendalami mocking.
5. Lanjutkan ke integration test dan database test.
6. Pelajari coverage, benchmark, fuzzing, dan race detector.
7. Tutup dengan CI/CD dan proyek akhir.

**Prinsip penting:** prioritaskan test yang cepat, deterministik, mudah dipahami, dan memeriksa perilaku penting. Jangan menjadikan angka coverage atau banyaknya mock sebagai satu-satunya ukuran kualitas testing.
