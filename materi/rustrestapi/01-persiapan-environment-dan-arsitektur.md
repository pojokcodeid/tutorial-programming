# Pelajaran 1 — Persiapan Environment & Arsitektur Proyek

> **Durasi:** ± 15 menit
> **Prasyarat:** dasar terminal (`cd`, `ls`, menjalankan perintah), Podman terpasang, dan pemahaman dasar REST API

---

## Tujuan belajar

Setelah pelajaran ini kamu bisa:

- Memasang Rust lewat `rustup` dan mengunci toolchain ke kanal `stable`.
- Menjelaskan isi `Cargo.toml`, `src/`, `tests/`, dan `Cargo.lock`.
- Menjalankan siklus kerja harian: `cargo new`, `check`, `build`, `run`, `test`, `fmt`, `clippy`, dan `add`.
- Menjalankan MariaDB lewat Podman Compose beserta database khusus pengembangan.
- Menyimpan connection string di environment variable lewat file `.env` dan crate `dotenvy`.
- Memisahkan konfigurasi development, test, dan production sejak awal.
- Menyusun struktur direktori proyek modular yang dipakai sepanjang tutorial ini.

---

## Bengkel dulu, mesin kemudian

Membangun REST API dengan Rust itu seperti menyiapkan bengkel sebelum menghidupkan mesin. Kalau compiler, database, dan konfigurasi sudah siap sejak awal, pelajaran berikutnya tinggal menambah kode — bukan memperbaiki setelan yang lupa dipasang. Karena itu kita mulai dari lingkungan kerja: Rust stable, MariaDB dalam Podman, dan konfigurasi environment yang rapi.

Sample project seri ini bernama `examples/rust-restapi-podman/`, yaitu proyek Axum + SQLx + MariaDB yang dijalankan dengan Podman Compose dan memakai port API 8080. Sepanjang 19 pelajaran kita menambahkan fitur ke proyek yang sama, jadi setelan yang kamu kerjakan di pelajaran ini tidak akan dibuang.

| Komponen | Teknologi | Peran |
|---|---|---|
| Bahasa | Rust (kanal stable) | Bahasa utama backend |
| HTTP framework | Axum | Routing, handler, extractor |
| Async runtime | Tokio | Menjalankan operasi asynchronous |
| Database | MariaDB | Penyimpanan data relasional |
| Driver database | SQLx | Query async dan connection pool |
| Container | Podman Compose | Menjalankan API dan database bersama |
| Konfigurasi | dotenvy + `std::env` | Membaca environment variable |

Setiap komponen punya satu tugas yang jelas dan kita memakainya bertahap: Rust dan Tokio sejak Pelajaran 2, Axum sejak Pelajaran 3, lalu SQLx dan MariaDB sejak Pelajaran 5.

---

## Memasang toolchain Rust

Rust dipasang lewat **rustup**, yaitu manajer toolchain resmi dari tim Rust. Lewat rustup kamu bisa mengganti versi compiler per proyek, tapi untuk tutorial ini kita cukup memakai kanal `stable`. Kalau Rust sudah terpasang, lewati perintah instalasi dan langsung ke langkah verifikasi.

```bash
# macOS / Linux
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh

# buka terminal baru, lalu kunci ke kanal stable
rustup default stable
rustup update
rustc --version
cargo --version
```

Perintah `rustup default stable` membuat proyek baru selalu memakai compiler stable, sedangkan `rustup update` menyamakan toolchain dengan rilis terbaru. Verifikasi dengan `rustc --version` dan `cargo --version` supaya kamu tahu compiler mana yang akan dipanggil Cargo.

```text
rustc 1.90.0
cargo 1.90.0
```

Angka versinya bisa berbeda mengikuti rilis terbaru — yang penting kedua perintah terdeteksi dan tidak mengembalikan error "command not found".

---

## Anatomi proyek Cargo

Cargo adalah build system sekaligus package manager untuk Rust. Perintah `cargo new` membuat kerangka proyek dengan struktur yang sudah baku, sehingga kamu dan tools lain selalu tahu di mana kode, konfigurasi, dan test berada.

```text
rustrestapi-podman/
├── Cargo.toml        # manifest: dependensi, edition, profil build
├── Cargo.lock        # versi persis tiap dependency (dikunci, ikut di-commit)
├── .env              # kredensial & setelan lokal (tidak di-commit)
├── src/
│   ├── main.rs       # titik masuk aplikasi
│   └── lib.rs        # deklarasi modul seluruh aplikasi
├── tests/            # integration test (dijalankan cargo test)
├── migrations/       # file migrasi SQLx (dibahas di Pelajaran 6)
└── target/           # hasil build (diabaikan git)
```

`Cargo.lock` wajib ikut di-commit untuk aplikasi (bukan library) supaya seluruh tim dan container memakai versi dependency yang identik. Folder `target/` bisa dibuang kapan saja karena selalu dibangun ulang dari nol.

Folder `tests/` berisi integration test berformat `*_test.rs`, dijalankan terpisah dari unit test yang hidup di dalam `src/`. Dengan pemisahan itu kamu bisa menguji logika kecil di dalam modul sekaligus menguji alur lengkap dari luar aplikasi.

```toml
[package]
name = "rust-restapi-podman"
version = "0.1.0"
edition = "2021"

[dependencies]
axum = "0.8"
tokio = { version = "1", features = ["full"] }
serde = { version = "1", features = ["derive"] }
```

Blok `[dependencies]` adalah daftar crate yang dipakai proyek; angka `"0.8"` berarti versi minor apa pun di seri 0.8 yang kompatibel. Blok `[package]` menyimpan identitas proyek, dan `edition` menentukan gaya sintaks Rust yang dipakai compiler.

Saat `cargo check` dijalankan pertama kali, Cargo mengunduh versi yang cocok lalu mengunci hasilnya ke `Cargo.lock`. File itulah yang membuat proyekmu, container, dan mesin tim lain membangun aplikasi dari dependency yang persis sama.

---

## Perintah cargo harian

Sebagian besar waktu kamu akan berputar di delapan perintah ini. Hafalkan alurnya: `check` untuk umpan balik cepat, `run` untuk melihat hasil, `test` untuk memastikan tidak ada yang rusak, lalu `fmt` dan `clippy` sebelum menganggap pekerjaan selesai.

```bash
cargo new hello && cd hello   # buat proyek baru
cargo check                   # compile cepat tanpa menghasilkan binary
cargo build                   # build profil debug
cargo build --release         # build optimasi untuk produksi
cargo run                     # build lalu jalankan
cargo test                    # jalankan unit & integration test
cargo fmt                     # format kode sesuai gaya baku
cargo clippy                  # lint: peringatan dan saran perbaikan
cargo add serde --features derive   # tambah dependency ke Cargo.toml
```

`cargo check` jauh lebih cepat dari `cargo build` karena tidak menulis binary, jadi pakai ini saat menulis kode. `cargo add` menambahkan baris dependency ke `Cargo.toml` secara otomatis sehingga kamu tidak perlu mengetik versi crate sendiri.

```text
    Finished `dev` profile [unoptimized + debuginfo] target(s) in 0.18s
     Running `target/debug/hello`
Halo dari Rust!
```

Keluaran di atas adalah hasil `cargo run`: Cargo mengompilasi dulu bila ada perubahan, lalu menjalankan binary hasil build. Pesan `warning` dari `clippy` bukan error — perbaiki dulu sebelum lanjut agar kode tetap bersih.

---

## MariaDB lewat Podman

Database untuk tutorial ini dijalankan dalam container supaya tidak memengaruhi MariaDB yang mungkin sudah terpasang di mesin kamu, dan supaya lingkungan semua pembaca identik. Cukup satu perintah untuk mengangkat seluruh stack.

```bash
cd examples/rust-restapi-podman && podman compose up --build -d
podman compose ps
```

Flag `-d` membuat container berjalan di background sehingga terminal tetap bisa dipakai. Perintah `ps` menampilkan status tiap service; pastikan kolom `STATUS` menunjukkan `Up` sebelum melanjutkan.

```text
NAME            IMAGE                     STATUS
rustrestapi-db  docker.io/library/mariadb:11.4  Up 10 seconds
rustrestapi-api docker.io/library/rust:1.85     Up 10 seconds
```

Setelah database hidup, buat database khusus pengembangan. Pisahkan database dev dari database test sejak awal supaya data eksperimenmu tidak mengotori data uji dan sebaliknya.

```bash
podman compose exec db mariadb -uroot -pRootPass123 \
  -e "CREATE DATABASE IF NOT EXISTS rustrestapi_dev CHARACTER SET utf8mb4"

podman compose exec db mariadb -uroot -pRootPass123 -e "SHOW DATABASES"
```

Perintah pertama membuat `rustrestapi_dev` dengan encoding `utf8mb4` (wajib untuk mendukung emoji dan karakter internasional). Perintah kedua memverifikasi database benar-benar terdaftar sebelum aplikasi mencoba menyambung.

```text
+----------------------+
| Database             |
+----------------------+
| information_schema   |
| mysql                |
| rustrestapi_dev      |
| performance_schema   |
+----------------------+
```

Daftar di atas menunjukkan database aplikasi sudah berdampingan dengan database bawaan MariaDB. Catat nama database ini karena akan menjadi bagian terakhir dari connection string di bagian berikutnya.

---

## Connection string dan environment variable

Kredensial tidak boleh ditulis di source code: source code bisa ter-commit ke git, ikut ter-build ke binary, dan bocor lewat log. Semua setelan sensitif disimpan di environment variable, dan untuk pengembangan lokal kita isi lewat file `.env` yang dibaca crate `dotenvy`.

```text
APP_ENV=development
DATABASE_URL=mysql://app:rahasia123@mariadb:3306/rustrestapi_dev
SERVER_ADDR=0.0.0.0:8080
RUST_LOG=info
```

Connection string mengikuti pola `mysql://user:password@host:port/nama_database`. Bagian terakhir adalah nama database yang tadi kita buat lewat Podman.

Host `mariadb` adalah nama service di dalam network Podman Compose, bukan `localhost` — kode yang berjalan di container tidak melihat container lain lewat `localhost`. Selain `DATABASE_URL`, file ini juga memuat alamat server dan level log supaya satu tempat menjadi rujukan konfigurasi lokal.

```rust
use std::env;

fn main() {
    // baca .env bila ada; abaikan bila tidak (produksi memakai environment container)
    dotenvy::dotenv().ok();

    let database_url = env::var("DATABASE_URL")
        .expect("DATABASE_URL belum diset — periksa file .env");

    // jangan pernah mencetak isi connection string: di dalamnya ada password
    println!("DATABASE_URL terbaca, panjang {} karakter", database_url.len());
}
```

Panggilan `dotenvy::dotenv().ok()` sebaiknya menjadi baris pertama `main` supaya semua variabel tersedia sebelum konfigurasi dibaca. Fungsi `env::var` mengembalikan `Result`, jadi `.expect` dipakai untuk menggagalkan aplikasi dengan pesan yang jelas ketika variabel belum diisi.

Contoh ini sengaja hanya mencetak panjang string: mencetak isi connection string lewat `println!` akan membocorkan password ke log aplikasi, dan kebocoran semacam itu sering terjadi tanpa disadari siapa pun.

---

## Konfigurasi development, test, production

Satu proyek harus bisa berubah perilaku tanpa mengubah kode. Caranya dengan membedakan nilai environment variable per lingkungan, lalu aplikasi cukup membaca `APP_ENV` untuk menentukan perilaku mana yang aktif.

| Aspek | Development | Test | Production |
|---|---|---|---|
| Sumber konfigurasi | file `.env` | `.env.test` / environment CI | environment container / secret manager |
| Database | `rustrestapi_dev` | `rustrestapi_test` | database produksi |
| `RUST_LOG` | `debug` | `warn` | `info` dengan format JSON |
| `APP_ENV` | `development` | `test` | `production` |

Aturan praktisnya: file `.env` tidak pernah di-commit, secret produksi tidak pernah lewat file sama sekali, dan test selalu menunjuk database sendiri agar bisa dijalankan berulang kali tanpa takut menghapus data development.

---

## Struktur direktori modular

Sejak awal kita menyusun struktur modular agar penambahan endpoint baru tidak mengharuskan perubahan pada kode yang sudah ada. Tiap direktori punya satu tanggung jawab, dan Pelajaran 8 akan membahas pembagian layer ini secara mendalam.

```text
src/
├── main.rs              # membaca konfigurasi, lalu memanggil app.rs
├── lib.rs               # deklarasi seluruh modul
├── app.rs               # penyusunan Router dan application state
├── config/mod.rs        # pemetaan environment variable ke struct Config
├── database/pool.rs     # pembuatan MySqlPool
├── errors/mod.rs        # tipe error aplikasi
├── modules/
│   ├── users/           # routes, handlers, service, repository, model, dto
│   ├── products/
│   ├── orders/
│   └── auth/
└── utils/mod.rs

migrations/              # versi skema database
tests/                   # integration test
```

Setiap modul di `modules/` berisi berkas dengan pola yang sama: `routes.rs` mendaftarkan endpoint, `handlers.rs` menangani HTTP, `service.rs` memegang logika bisnis, `repository.rs` menulis SQL, `model.rs` memetakan tabel, dan `dto.rs` memetakan JSON kontrak API.

Pembagian ini membuat penambahan modul baru — misalnya `inventory` — cukup meniru pola yang sudah ada tanpa menyentuh modul `users` atau `products`. Kita akan membuktikannya saat membangun CRUD di Pelajaran 7.

---

## Lab

Buktikan seluruh lingkungan siap sebelum masuk ke materi berikutnya. Jalankan stack sample project, pastikan tidak ada error kompilasi, lalu sentuh endpoint health untuk memastikan API dan database merespons.

```bash
cd examples/rust-restapi-podman && podman compose up --build -d
cargo check
curl -s http://localhost:8080/api/health
```

Perintah `cargo check` memvalidasi bahwa seluruh dependency terunduh dan kode terkompilasi tanpa menjalankan aplikasi. Endpoint `/api/health` merespons tanpa perlu database, jadi keberhasilannya membuktikan router API sudah hidup di port 8080.

```text
{"status":"ok"}
```

Bila keluaran di atas muncul, tahap persiapan selesai: compiler, database, konfigurasi, dan API sudah saling terhubung. Simpan juga `curl -s http://localhost:8080/api/ready` — endpoint itu memeriksa koneksi database dan akan kita pakai lagi di Pelajaran 5.

---

## Kesalahan umum

- Menaruh password database langsung di source code — pindahkan ke file `.env` atau environment variable, dan jangan pernah meng-commit `.env`.
- Menjalankan `cargo build --release` pada setiap iterasi pengembangan — lambat; pakai `cargo check` atau `cargo run` untuk umpan balik cepat.
- Lupa `rustup default stable` sehingga proyek memakai toolchain beta atau nightly yang tidak kompatibel dengan contoh.
- Memakai database yang sama untuk development dan test sehingga data eksperimen mengotori hasil pengujian.
- Menjalankan `podman compose up` tanpa flag `-d` lalu menutup terminal — container ikut berhenti dan data kerja terputus.
- Menyimpan connection string dengan host `localhost` di dalam container, padahal service database punya nama service sendiri.

---

## Rangkuman

- Rust dipasang lewat `rustup` dan dikunci ke kanal `stable` agar proyek selalu kompatibel.
- Struktur baku Cargo: `Cargo.toml` (manifest), `src/` (kode), `tests/` (integration test), dan `Cargo.lock` (versi dependency terkunci).
- Siklus kerja harian: `cargo check`, `cargo run`, `cargo test`, `cargo fmt`, dan `cargo clippy`.
- MariaDB dijalankan dengan `podman compose up --build -d`, dilengkapi database khusus `rustrestapi_dev`.
- Kredensial hidup di environment variable yang dibaca dari file `.env` oleh `dotenvy`, bukan di source code.
- Development, test, dan production dipisahkan lewat nilai environment variable, bukan lewat perubahan kode.
- Struktur `src/modules/` disiapkan sejak awal agar tiap endpoint punya routes, handlers, service, repository, model, dan DTO sendiri.

---

## Latihan

1. Jalankan `rustup default stable` lalu `cargo --version`, dan catat versi compiler yang terpasang di mesinmu.
2. Sebutkan isi empat folder wajib proyek Cargo dan satu tugas tiap folder.
3. Buat database `rustrestapi_test` lewat Podman, lalu tulis connection string untuknya dalam format `mysql://`.
4. Jelaskan dalam 2 kalimat kenapa password database tidak boleh ditulis di source code.
5. Cocokkan konfigurasi `APP_ENV=production` dengan dua pengaturan yang harus berbeda dari development.

---

## Istilah baru

| Istilah | Arti singkat |
|---------|--------------|
| **rustup** | Manajer toolchain resmi untuk memasang dan berganti versi Rust. |
| **Cargo** | Build system dan package manager bawaan Rust. |
| **Cargo.lock** | File yang mengunci versi persis seluruh dependency proyek. |
| **Connection string** | Satu string berisi user, password, host, port, dan nama database. |
| **Environment variable** | Variabel lingkungan tempat kredensial dan setelan aplikasi disimpan. |
| **Podman Compose** | Tool menjalankan banyak container sebagai satu stack layanan. |
| **Database khusus dev** | Database terpisah untuk pengembangan agar tidak bercampur dengan data test. |

**Lanjut ke [Pelajaran 2 — Async Rust untuk Backend →](02-async-rust-untuk-backend.md)**
