# Pelajaran 13 — Testing REST API

> **Durasi:** ± 15 menit
> **Prasyarat:** Pelajaran 7 (CRUD REST API), Pelajaran 9 (Validasi & Error Handling), Pelajaran 11 (Authentication & Authorization), sudah bisa menjalankan `cargo build` pada sample project

---

## Tujuan belajar

Setelah pelajaran ini kamu bisa:

- Menulis unit test dengan `#[test]` dan menjalankannya lewat `cargo test`.
- Menulis test asinkron dengan `#[tokio::test]` untuk logika yang butuh I/O.
- Menguji validasi dan business logic tanpa menjalankan HTTP server.
- Membuat integration test di folder `tests/` yang mengirim request ke router Axum memakai `tower::ServiceExt::oneshot`.
- Menyiapkan database khusus testing, menjalankan migration, dan membersihkan data antar test.
- Menyusun skenario sukses dan gagal: register, login, otorisasi, CRUD, pagination, transaksi order, dan payload kosong.
- Memakai fake/mock dependency dan mengenal testcontainers untuk MariaDB sementara.

---

## Cerita pembuka: jaring pengaman sebelum deploy

Menulis API tanpa test itu seperti membangun jembatan tanpa menghitung beban: hari ini lewat, minggu depan runtuh tanpa peringatan. Test mengubah ketakutan itu menjadi daftar periksa yang bisa kamu jalankan kapan saja dalam hitungan detik. Pelajaran ini kita susun dua lapis: unit test untuk logika murni, lalu integration test yang benar-benar mengirim request ke router Axum.

Sample project sudah menyediakan dua tempat test: modul `#[cfg(test)]` di dalam file untuk unit test, dan folder `tests/` untuk integration test yang memakai database testing terpisah.

| Jenis test | Apa yang diuji | Butuh server? | Butuh database? |
|------------|----------------|---------------|-----------------|
| Unit | Fungsi murni, validasi, perhitungan | Tidak | Tidak |
| Integration | Handler, routing, extractor, query | Tidak, cukup router | Ya |
| E2E | API berjalan sungguhan + client asli | Ya | Ya |

Kita mulai dari yang paling murah: unit test berjalan dalam milidetik dan memberi tahu persis baris mana yang rusak.

---

## Unit test untuk validasi & business logic

Bagian paling murah untuk dites adalah fungsi murni: masukannya jelas, keluarannya bisa dibandingkan, dan tidak butuh server maupun database. Di sample project, validasi DTO dan perhitungan seperti normalisasi pagination dipisah dari handler supaya bisa diuji langsung. Cukup jalankan `cargo test` — test unit berjalan lebih dulu dan berhenti lebih dulu kalau ada yang gagal.

```rust
#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn password_kosong_ditolak() {
        assert!(validate_password("").is_some());
    }

    #[test]
    fn password_terlalu_pendek_ditolak() {
        assert!(validate_password("abc").is_some());
    }

    #[test]
    fn password_sah_diterima() {
        assert!(validate_password("rahasia123").is_ok());
    }

    #[test]
    fn limit_pagination_dinormalisasi() {
        assert_eq!(normalize_limit(0), 1);
        assert_eq!(normalize_limit(9999), 100);
        assert_eq!(normalize_limit(20), 20);
    }
}
```

Setiap `#[test]` berdiri sendiri: `assert!` mengecek syarat, dan kalau syaratnya tidak terpenuhi test langsung gagal lengkap dengan nama fungsi yang bermasalah.

```text
running 4 tests
tests::password_kosong_ditolak ... ok
tests::password_terlalu_pendek_ditolak ... ok
tests::password_sah_diterima ... ok
tests::limit_pagination_dinormalisasi ... ok

test result: ok. 4 passed; 0 failed; 0 ignored; 0 measured; 0 filtered out
```

Angka `4 passed; 0 failed` adalah definisi "hijau" — hanya angka itulah yang boleh kamu jadikan syarat merge ke branch utama.

---

## Async test dengan #[tokio::test]

Sebagian fungsi di sample project berjalan asinkron — misalnya koneksi database dan readiness check — sehingga test-nya pun harus asinkron. Atribut `#[tokio::test]` membungkus tubuh fungsi dalam runtime Tokio sehingga kamu boleh memakai `await` di dalamnya.

```toml
[dev-dependencies]
tokio = { version = "1", features = ["macros", "rt-multi-thread"] }
```

`[dev-dependencies]` hanya ikut dikompilasi saat menjalankan test, tidak menambah ukuran binary produksi sama sekali.

```rust
#[tokio::test]
async fn readiness_gagal_ketika_database_tidak_bisa_dihubungi() {
    let url = "mariadb://app_user:salah@127.0.0.1:3306/appdb_test";
    let pool = sqlx::MySqlPool::connect(url).await;

    assert!(pool.is_err(), "koneksi ke port mati harus mengembalikan error");
}
```

Fungsi ini memang menunggu koneksi gagal — tanpa runtime Tokio, `await` di baris itu tidak akan bisa dikompilasi. Assert `is_err()` memastikan aplikasi tidak pernah menganggap database hidup padahal sebenarnya tidak.

```text
test readiness_gagal_ketika_database_tidak_bisa_dihubungi ... ok

test result: ok. 1 passed; 0 failed
```

Tanpa `#[tokio::test]`, kode `await` akan menghasilkan error kompilasi `await is only allowed inside async functions` — tanda pasti bahwa test-nya belum dibungkus runtime.

---

## Integration test: memanggil router tanpa server

Integration test hidup di folder `tests/` dan dianggap crate terpisah oleh Cargo. Kita tidak perlu membuka port: `tower::ServiceExt::oneshot` mengirim request langsung ke objek `Router` dan mengembalikan response seolah-olah ada server sungguhan.

```rust
// tests/api.rs
use axum::body::Body;
use axum::http::{Request, StatusCode};
use tower::ServiceExt;

#[tokio::test]
async fn health_mengembalikan_ok() {
    let app = build_router(test_state()).await;

    let req = Request::builder()
        .uri("/api/health")
        .body(Body::empty())
        .unwrap();

    let res = app.oneshot(req).await.unwrap();
    assert_eq!(res.status(), StatusCode::OK);
}

#[tokio::test]
async fn profile_tanpa_token_ditolak() {
    let app = build_router(test_state()).await;

    let req = Request::builder()
        .uri("/api/profile")
        .body(Body::empty())
        .unwrap();

    let res = app.oneshot(req).await.unwrap();
    assert_eq!(res.status(), StatusCode::UNAUTHORIZED);
}
```

`oneshot` memakai service sekali lalu memakainya, jadi setiap test membuat `Router` baru — persis seperti perilaku server yang memproses request independen.

```text
test health_mengembalikan_ok ... ok
test profile_tanpa_token_ditolak ... ok

test result: ok. 2 passed; 0 failed
```

Kedua skenario memakai router yang sama persis dengan produksi, sehingga urutan middleware, extractor auth, dan handler ikut teruji tanpa membuka port 8080.

---

## Database khusus testing & migration

Test tidak boleh menyentuh database dev: satu `DELETE` yang salah bisa menghapus data latihanmu. Siapkan database terpisah `appdb_test` dan jalankan migration di sana sebelum test pertama berjalan.

```bash
# database khusus test — terpisah dari appdb yang dipakai development
export DATABASE_URL_TEST=mariadb://app_user:rahasia-kuat@localhost:3306/appdb_test
sqlx migrate run --database-url "$DATABASE_URL_TEST"
```

Perintah `sqlx migrate run` menerapkan seluruh file migrasi yang belum jalan, sehingga skema test selalu sama dengan skema produksi dari sisi struktur.

```text
applied 8 migrations to appdb_test in 12ms
database is up to date
```

Dalam kode test, URL ini dibaca dari environment dengan fallback aman supaya test tidak pernah menyentuh URL produksi:

```rust
fn test_pool() -> sqlx::MySqlPool {
    let url = std::env::var("DATABASE_URL_TEST")
        .expect("set DATABASE_URL_TEST sebelum menjalankan test");
    sqlx::MySqlPool::connect_lazy(&url).unwrap()
}
```

`connect_lazy` tidak membuka koneksi saat dibuat, jadi test yang tidak memakai database tidak ikut menunggu MariaDB hidup.

---

## Isolation & pembersihan data antar test

Kalau test A menyisipkan product dan test B mengharapkan daftar kosong, hasilnya akan saling menyalahkan. Karena itu tiap test mengembalikan database ke keadaan bersih di awal — bukan di akhir, supaya kegagalan di tengah test pun tidak meninggalkan bekas.

```rust
pub async fn clean(pool: &sqlx::MySqlPool) {
    // anak dulu baru induk agar tidak melanggar foreign key
    for table in [
        "inventory_movements",
        "orders",
        "products",
        "categories",
        "users",
    ] {
        sqlx::query(&format!("DELETE FROM {}", table))
            .execute(pool)
            .await
            .expect("gagal membersihkan tabel test");
    }
    sqlx::query("ALTER TABLE users AUTO_INCREMENT = 1")
        .execute(pool)
        .await
        .expect("gagal reset auto increment");
}
```

Urutan `DELETE` mengikuti relasi: data anak dihapus sebelum data induknya. Reset `AUTO_INCREMENT` membuat id selalu mulai dari 1 sehingga assert terhadap id menjadi deterministik.

```text
test buat_lalu_hapus_product ... ok
test id_mulai_dari_satu ... ok

test result: ok. 2 passed; 0 failed
```

Prinsipnya sederhana: setiap test mengatur sendiri datanya (disebut *given*), melakukan aksi (*when*), lalu memeriksa hasilnya (*then*), tanpa mengharapkan test lain sudah berjalan sebelum dirinya.

---

## Skenario sukses & gagal

Test yang hanya memeriksa jalur bahagia memberi rasa aman palsu. Sertakan selalu pasangan skenario gagal untuk setiap fitur — table berikut adalah checklist minimum sample project.

| # | Skenario | Ekspektasi status |
|---|----------|-------------------|
| 1 | Register dengan data valid | `201 Created` |
| 2 | Register dengan email duplikat | `409 Conflict` |
| 3 | Login dengan password benar | `200 OK` + token |
| 4 | Login dengan password salah | `401 Unauthorized` |
| 5 | `GET /api/profile` tanpa token | `401 Unauthorized` |
| 6 | Role `user` membuka `GET /api/users` | `403 Forbidden` |
| 7 | CRUD product: buat, ubah, hapus | `201`, `200`, `204` |
| 8 | Pagination `?page=2&limit=2` | array + meta |
| 9 | Order melebihi stok | `409 Conflict` |
| 10 | Payload kosong `{}` | `400 Bad Request` |

Untuk payload kosong, pastikan response-nya menjelaskan field mana yang bermasalah supaya client bisa menampilkan pesan yang benar:

```json
{
  "error": "bad request",
  "detail": "name wajib diisi, password minimal 8 karakter"
}
```

Response yang deskriptif membuat test skenario 10 cukup mengecek status `400` plus keberadaan field `detail`, tanpa harus mencocokkan seluruh teks pesan yang bisa berubah kapan saja.

---

## Mock/fake dependency & testcontainers

Kadang dependency terlalu berat untuk test: hashing lambat, API eksternal berbayar, atau database belum hidup. Pola *fake* mengganti implementasi asli dengan versi ringan yang berperilaku sama di mata pemanggil.

```rust
pub trait UserRepo: Send + Sync {
    fn find_by_email(&self, email: &str) -> Option<UserRow>;
}

pub struct FakeUserRepo {
    pub users: Vec<UserRow>,
}

impl UserRepo for FakeUserRepo {
    fn find_by_email(&self, email: &str) -> Option<UserRow> {
        self.users.iter().find(|u| u.email == email).cloned()
    }
}
```

Service login cukup menerima `Box<dyn UserRepo>` — saat development ia memakai implementasi SQLx, saat test ia memakai `FakeUserRepo` yang isinya sudah kamu tentukan di dalam test.

```toml
[dev-dependencies]
testcontainers = "0.23"
```

Kalau kamu butuh MariaDB sungguhan tapi tidak ingin tergantung database yang sudah terpasang, `testcontainers` menjalankan kontainer MariaDB sementara selama test berjalan lalu membuangnya otomatis — cocok untuk CI yang dimulai dari keadaan kosong.

---

## Lab: jalankan seluruh test

Sample project menyertakan unit test dan integration test. Jalankan semuanya, lalu filter hanya yang sedang kamu kerjakan.

```bash
cd examples/rust-restapi-podman
cargo test
```

Pastikan MariaDB lewat Podman sudah hidup terlebih dulu karena integration test membaca `DATABASE_URL_TEST`.

```bash
cd examples/rust-restapi-podman && podman compose up --build -d
curl -s http://localhost:8080/api/health
```

Setelah server sehat, kembali ke perintah test dan amati hasilnya — satu angka `failed` pun harus langsung kamu perbaiki sebelum lanjut menulis fitur baru.

```bash
cargo test                 # semua test
cargo test password         # hanya test yang namanya mengandung "password"
cargo test -- --nocapture   # tampilkan output println! di dalam test
```

Filter nama memakai substring, jadi `cargo test register` sudah cukup untuk menguji seluruh skenario registrasi saat kamu sedang memperbaikinya.

```text
running 24 tests
tests::password_sah_diterima ... ok
tests::limit_pagination_dinormalisasi ... ok
api::health_mengembalikan_ok ... ok
api::profile_tanpa_token_ditolak ... ok
api::register_duplikat_ditolak ... ok

test result: ok. 24 passed; 0 failed; 0 ignored; 0 measured; 0 filtered out
```

Jalankan test lagi sekarang juga — test yang deterministik akan menghasilkan angka yang sama persis setiap kali, dan itulah tanda test-mu sudah bisa diandalkan.

---

## Kesalahan umum

- Menjalankan test integration pada database dev — satu `DELETE` bisa menghapus data latihanmu.
- Tidak membersihkan data antar test sehingga hasil test berubah tergantung urutan berjalan.
- Hanya menulis skenario sukses — bug paling mahal justru ada di jalur gagal.
- Mengandalkan id hasil auto increment dari test sebelumnya — selalu siapkan data sendiri di tiap test.
- Membandingkan pesan error utuh ke pesan user — pesan bisa berubah tanpa mengubah perilaku.
- Menulis `#[test]` biasa untuk fungsi yang memakai `await` sehingga gagal kompilasi.
- Menganggap test hijau sekali cukup — jalankan berulang untuk memastikan tidak ada test yang saling bergantung.

---

## Rangkuman

- Unit test (`#[test]`) menguji fungsi murni; test asinkron memakai `#[tokio::test]`.
- Integration test hidup di `tests/` dan mengirim request ke router lewat `tower::ServiceExt::oneshot`.
- Test tidak butuh port terbuka, tetapi tetap butuh router yang sama dengan produksi.
- Database test terpisah dari database dev, dengan migration yang dijalankan terlebih dulu.
- Bersihkan data di awal test dan urutkan penghapusan sesuai relasi foreign key.
- Selalu sediakan pasangan skenario sukses dan gagal untuk setiap endpoint.
- Fake repository memutus ketergantungan pada dependency berat; testcontainers menyediakan MariaDB sementara.
- `cargo test` adalah satu perintah untuk menjalankan semuanya, plus filter nama untuk fokus.

---

## Latihan

1. Tulis 3 unit test baru untuk fungsi validasi email: format tidak valid, email terlalu panjang, dan email sah.
2. Buat integration test yang mengirim register dua kali dengan email sama lalu assert status `409`.
3. Tulis test yang membuka `GET /api/users` dengan token role `user` dan assert `403`.
4. Modifikasi `clean()` agar ikut mengosongkan tabel `inventory_movements` dan jalankan ulang `cargo test`.
5. Jalankan `cargo test` dua kali berturut-turut — kalau hasilnya berbeda, temukan test mana yang bergantung pada test lain.

---

## Istilah baru

| Istilah | Arti singkat |
|---------|--------------|
| **Unit test** | Test fungsi kecil tanpa I/O eksternal. |
| **Integration test** | Test yang menggabungkan beberapa komponen, biasanya butuh database. |
| **`#[tokio::test]`** | Atribut yang menjalankan test asinkron di dalam runtime Tokio. |
| **`oneshot`** | Cara mengirim satu request langsung ke service/router tanpa server. |
| **Isolation** | Kondisi test tidak saling mempengaruhi hasil satu sama lain. |
| **Migration** | Berkas berurutan yang mendefinisikan perubahan skema database. |
| **Fake / mock** | Pengganti ringan dependency asli untuk keperluan test. |
| **Testcontainers** | Alat menjalankan kontainer (mis. MariaDB) khusus selama test. |

**Lanjut ke [Pelajaran 14 — Dokumentasi API dengan OpenAPI →](14-dokumentasi-openapi.md)**
