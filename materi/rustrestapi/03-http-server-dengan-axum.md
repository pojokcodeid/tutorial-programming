# Pelajaran 3 — HTTP Server dengan Axum

> **Durasi:** ± 15 menit
> **Prasyarat:** Pelajaran 2 (async Rust & Tokio), dasar HTTP (method, status code, header), dan pemahaman dasar JSON

---

## Tujuan belajar

Setelah pelajaran ini kamu bisa:

- Membuat HTTP server Axum di atas Tokio dan menjalankannya di port 8080.
- Mendaftarkan route untuk method `GET`, `POST`, `PUT`, `PATCH`, dan `DELETE`.
- Menulis handler dan memilih return type yang tepat.
- Menerima path parameter `/{id}` dan query parameter lewat extractor.
- Memakai extractor `Json<T>`, `Path<T>`, `Query<T>`, dan `State<T>`.
- Menggabungkan router dengan `nest` serta `merge` dan menyetel fallback route.
- Membuat endpoint health check untuk memverifikasi API hidup.

---

## Request masuk, response keluar

Setiap permintaan pada REST API harus berpindah dari jaringan ke fungsi Rust yang tepat, lalu kembali sebagai response. Axum menyediakan papan penunjuk itu dalam bentuk `Router`: kamu mendaftarkan pasangan method + path, dan Axum menyerahkan request ke handler yang cocok. Di pelajaran ini kita membangun server HTTP pertama tanpa database — semua data masih hidup di memori.

Endpoint yang kita bangun mengikuti sample project `examples/rust-restapi-podman/`: health check serta CRUD produk in-memory di `/api/products`. Karena belum ada MariaDB, kita bisa fokus murni pada routing, extractor, dan bentuk response; koneksi database baru masuk di Pelajaran 5.

| Framework | Karakteristik |
|---|---|
| **Axum** | Bagian dari proyek Tokio, memakai extractor, handler tanpa macro khusus |
| Actix Web | Paling populer soal performa, ekosistem dan sintaks sendiri |
| Rocket | Sintaks paling ramah, pengecekan ketat saat kompilasi |
| Poem | Ringkas, dokumentasi OpenAPI bawaan |

Axum kita pilih karena integrasinya dengan Tokio dan SQLx paling mulus, dan karena pola extractornya akan kamu temui lagi di seluruh contoh tutorial ini.

---

## Server pertama dengan Axum

Axum tidak punya `main` bawaan: kamu merakit `Router`, membuka listener TCP milik Tokio, lalu menyerahkan keduanya ke `axum::serve`. Karena itu Axum selalu berpasangan dengan Tokio, tidak berdiri sendiri.

```toml
[dependencies]
axum = "0.8"
tokio = { version = "1", features = ["full"] }
serde = { version = "1", features = ["derive"] }
serde_json = "1"
```

Empat dependency ini adalah tulang punggung API: `axum` untuk routing dan extractor, `tokio` untuk runtime async, `serde` untuk mengubah struct menjadi JSON, dan `serde_json` untuk menyusun JSON secara manual pada pesan error.

Versi di atas kompatibel satu sama lain; pastikan juga `Cargo.lock` ikut ter-commit supaya tim dan container memakai versi yang persis sama.

```rust
use axum::{routing::get, Router};

async fn health() -> &'static str {
    "ok"
}

#[tokio::main]
async fn main() {
    let app = Router::new().route("/api/health", get(health));

    let alamat = "0.0.0.0:8080";
    let listener = tokio::net::TcpListener::bind(alamat)
        .await
        .expect("port 8080 tidak bisa dibuka");
    println!("API berjalan di http://{}", alamat);

    axum::serve(listener, app).await.expect("server gagal berjalan");
}
```

`Router::new().route(path, handler)` mendaftarkan satu pasangan method dan path; `axum::serve` kemudian melayani request dari listener tersebut selamanya. Alamat `0.0.0.0:8080` dipilih supaya service di dalam container tetap bisa diakses dari luar, bukan hanya dari `localhost` di dalam container itu sendiri.

Bila port sudah terpakai, `.expect("port 8080 tidak bisa dibuka")` langsung menghentikan aplikasi dengan pesan yang jelas — lebih baik gagal cepat daripada berjalan tanpa bisa diakses siapa pun.

```bash
cargo run
# terminal lain:
curl -i http://localhost:8080/api/health
```

Perintah `cargo run` membangun lalu menjalankan server; setelah itu biarkan terminal pertama tetap terbuka karena server berjalan di sana. `curl -i` dipakai agar header response ikut terlihat, bukan hanya body-nya.

```text
HTTP/1.1 200 OK
content-type: text/plain; charset=utf-8

ok
```

Status `200 OK` menunjukkan route cocok dan handler selesai, sedangkan header `content-type` dihasilkan otomatis dari tipe return handler. Untuk API produksi kita akan mengganti body pola ini dengan JSON pada bagian berikutnya.

---

## Router dan routing per method

Satu path bisa melayani banyak method, dan tiap method menunjuk handler yang berbeda. Pola ini yang membuat representasi REST bekerja: koleksi ditangani `GET` dan `POST`, satu item ditangani `GET`, `PUT`, serta `DELETE`.

```rust
use axum::routing::{delete, get, post, put};
use axum::Router;

pub fn product_routes() -> Router {
    Router::new()
        .route("/api/products", get(list_products).post(create_product))
        .route(
            "/api/products/{id}",
            get(get_product).put(update_product).delete(delete_product),
        )
}
```

Pengechaining seperti `get(...).post(...)` mendaftarkan dua method pada path yang sama sehingga URL tidak berulang. Sintaks path parameter memakai `{id}` pada Axum 0.8 — versi lebih lama memakai `:id` — dan contoh endpoint produk ini persis dengan rancangan sample project.

Untuk perubahan sebagian, sample project memakai `PATCH /api/orders/{id}/status` karena hanya field status yang boleh berubah, bukan seluruh objek. Prinsipnya: `PUT` mengganti, `PATCH` memperbarui sebagian.

---

## Handler dan return type

Handler adalah fungsi async yang menerima extractor sebagai parameter dan mengembalikan apa pun yang bisa diubah jadi response. Axum menerima berbagai tipe return, sehingga kamu memilih yang paling jelas untuk keperluan itu.

| Return type | Contoh | Kegunaan |
|---|---|---|
| `impl IntoResponse` | `&'static str`, `String` | response sederhana |
| `Json<T>` | `Json(produk)` | body JSON dengan content-type otomatis |
| `StatusCode` | `StatusCode::NO_CONTENT` | respons tanpa body |
| `(StatusCode, Json<T>)` | `(StatusCode::CREATED, Json(p))` | status dan body sekaligus |
| `(StatusCode, Json<ErrorBody>)` | tuple untuk error | status error dan pesan JSON |

Aturan praktisnya: `201 Created` untuk pembuatan data, `204 No Content` untuk penghapusan sukses, dan tuple dipakai kalaupun kamu butuh mengirim status yang berbeda dari default. Tuple dua elemen inilah yang akan dipakai hampir di semua handler pada pelajaran berikutnya.

---

## Path parameter dan query parameter

Path parameter mengambil bagian dari URL sebagai tipe Rust, sedangkan query parameter mengambil pasangan kunci-nilai setelah tanda `tanya`. Keduanya masuk lewat extractor, jadi parsing dan konversi tipe tidak kamu tulis sendiri.

```rust
use axum::{
    extract::{Path, Query},
    Json,
};
use serde::Deserialize;

#[derive(Deserialize)]
pub struct ListQuery {
    pub page: Option<u32>,
    pub limit: Option<u32>,
}

pub async fn get_product(Path(id): Path<u64>) -> Json<Product> {
    Json(store::find(id))
}

pub async fn list_products(Query(q): Query<ListQuery>) -> Json<Vec<Product>> {
    let halaman = q.page.unwrap_or(1);
    let batas = q.limit.unwrap_or(10).min(100);
    Json(store::page(halaman, batas))
}
```

Pemakaian `Path<u64>` berarti `GET /api/products/7` menghasilkan `id` bernilai `7`, sementara `GET /api/products?page=2&limit=5` mengisi struct `ListQuery`. Semua field bertipe `Option` bersifat opsional: query tanpa `page` tetap sah karena nilainya `None` lalu diganti default.

Extractor juga menjaga validasi secara gratis: bila client mengirim `?limit=abc`, konversi ke `u32` gagal dan Axum otomatis membalas `400 Bad Request` tanpa kode tambahan. Inilah alasan validasi query tidak pernah ditulis manual di dalam handler.

---

## State: membagi data ke semua handler

Handler berdiri sendiri, tetapi mereka butuh akses ke sumber daya yang sama seperti kumpulan data, konfigurasi, dan connection pool. Axum menyediakannya lewat extractor `State<T>` dan pendaftaran `with_state` pada router.

```rust
use std::sync::{Arc, Mutex};

use axum::{routing::get, Router};

#[derive(Clone)]
pub struct AppState {
    pub products: Arc<Mutex<Vec<Product>>>,
}

#[tokio::main]
async fn main() {
    let state = AppState {
        products: Arc::new(Mutex::new(vec![
            Product { id: 1, name: "Kopi".into(), price: 15_000 },
        ])),
    };

    let app = Router::new()
        .route("/api/products", get(list_products))
        .with_state(state);

    let listener = tokio::net::TcpListener::bind("0.0.0.0:8080").await.unwrap();
    axum::serve(listener, app).await.unwrap();
}
```

Tipe state wajib `Clone + Send + Sync`, sebab Axum menyalinnya ke setiap request; `Arc` dipakai agar salinan itu tetap menunjuk data yang sama. Pembungkusan `Mutex` membuat banyak handler bisa menulis koleksi yang sama dengan aman.

Satu peringatan yang sudah dibahas di Pelajaran 2: jangan menahan kunci `Mutex` melewati titik `.await`. Ambil kunci, ubah data, lepaskan kunci, baru lanjut — kalau tidak, kompilasi akan menolak karena task tidak lagi memenuhi `Send`.

---

## nest, merge, dan fallback

Saat endpoint bertambah, satu `Router` raksasa menjadi sulit dirawat. Axum menyediakan tiga cara menata: `nest` untuk menggabungkan dengan prefix, `merge` untuk menggabungkan tanpa prefix, dan `fallback` untuk menangani path yang tidak dikenal.

```rust
use axum::{http::StatusCode, Json, Router};

pub fn build_router() -> Router {
    Router::new()
        .nest("/api/products", product_routes()) // prefix otomatis untuk semua path di dalamnya
        .merge(health_routes())                 // digabung tanpa penambahan prefix
        .fallback(route_tidak_dikenal)          // semua path yang tidak cocok
}

async fn route_tidak_dikenal() -> (StatusCode, Json<serde_json::Value>) {
    (
        StatusCode::NOT_FOUND,
        Json(serde_json::json!({
            "success": false,
            "message": "Route tidak ditemukan"
        })),
    )
}
```

`nest("/api/products", ...)` membuat seluruh route di dalam `product_routes()` otomatis berprefix, jadi route internal cukup ditulis `/{id}`. `merge` menggabungkan router lain apa adanya — cocok untuk health check yang selalu berada di akar API.

Fallback dipanggil untuk semua request yang tidak cocok route mana pun, termasuk path yang salah ketik. Tanpa fallback, Axum membalas teks polos `404 Not Found`; dengan fallback, klien selalu menerima JSON berbentuk sama seperti error lain — konsistensi yang akan dirapikan di Pelajaran 4.

---

## Health check

Health check adalah endpoint paling sederhana yang wajib dimiliki setiap API: bila endpoint ini tidak menjawab, masalahnya di server, bukan di data. Sample project memisahkannya menjadi dua: `/api/health` memastikan aplikasi hidup, `/api/ready` memastikan database terhubung dan baru kita bangun di Pelajaran 5.

```rust
use axum::{routing::get, Json, Router};

#[derive(serde::Serialize)]
pub struct Health {
    pub status: &'static str,
}

async fn health() -> Json<Health> {
    Json(Health { status: "ok" })
}

pub fn health_routes() -> Router {
    Router::new().route("/api/health", get(health))
}
```

Mengembalikan struct yang di-`Serialize` lebih baik daripada string pola karena bentuknya bisa dikembangkan nanti tanpa mengubah kontrak client. Endpoint ini juga tidak menyentuh database, sehingga tetap menjawab walau MariaDB sedang down — itulah gunanya dipisah dari `/api/ready`.

Router health sendiri dibuat terpisah lewat `health_routes()` agar bisa digabung dengan `merge` tanpa prefix, pola yang sama akan dipakai untuk route auth dan users pada pelajaran berikutnya.

```bash
curl -s http://localhost:8080/api/health
```

Jalankan perintah itu setelah server hidup; `-s` menyembunyikan progress meter agar hanya body response yang tampil. Untuk memeriksa handler fallback, coba juga `curl -i http://localhost:8080/tidak-ada` dan perhatikan status `404` beserta JSON-nya.

```text
{"status":"ok"}
```

Balasan `{"status":"ok"}` membuktikan seluruh rantai bekerja: request diterima listener, cocok dengan route, dieksekusi handler, lalu struct di-`serialize` menjadi JSON. Rantai inilah yang akan kita perluas dengan DTO di Pelajaran 4.

---

## Lab

Jalankan sample project dan sentuh tiga titik sekaligus: health check, daftar produk, dan fallback. Tujuannya memastikan server, route, handler, dan serialisasi JSON sudah terhubung sebelum masuk ke materi DTO.

```bash
cd examples/rust-restapi-podman && podman compose up --build -d
curl -s http://localhost:8080/api/health
curl -s http://localhost:8080/api/products
```

Perintah pertama membangun dan mengangkat API beserta MariaDB di background, lalu dua perintah terakhir mengambil health check dan koleksi produk. Bila daftar produk kosong sebagai array, itu normal — data di Pelajaran 7 akan datang dari database.

```text
{"status":"ok"}
[{"id":1,"name":"Kopi susu","price":15000,"stock":7},{"id":2,"name":"Air mineral","price":4000,"stock":20}]
```

Sempurnakan pemeriksaan dengan memanggil path yang tidak dikenal, misalnya `curl -i http://localhost:8080/tidak-ada`, lalu pastikan statusnya `404` dan body-nya berupa JSON — bukan halaman teks bawaan Axum.

---

## Kesalahan umum

- Menulis `localhost:8080` di dalam container untuk mengakses service lain — pakai nama service dari Podman Compose.
- Menaruh logika bisnis berat di dalam handler sehingga sulit diuji dan dipakai ulang.
- Mengembalikan `200 OK` untuk data yang tidak ditemukan — kirim `404 Not Found`.
- Lupa `.await` pada `TcpListener::bind` atau `axum::serve` sehingga server tidak pernah benar-benar berjalan.
- Menumpuk seluruh endpoint dalam satu `Router` besar tanpa `nest`, sehingga file routes sulit dirawat.
- Mengabaikan hasil kegagalan extractor: error tipe query yang salah seharusnya menjadi `400`, bukan panic.

---

## Rangkuman

- Axum berdiri di atas Tokio: rakit `Router`, buka `TcpListener`, serahkan ke `axum::serve`.
- Satu path dapat melayani banyak method lewat pengechaining `get(...).post(...)`.
- Path parameter memakai sintaks `{id}` dan diekstrak dengan `Path<T>`.
- Query parameter diekstrak dengan `Query<T>` ke struct yang di-`Deserialize`, lengkap dengan nilai default.
- `State<T>` plus `with_state` membagikan sumber daya yang sama ke semua handler; tipenya wajib `Clone + Send + Sync`.
- `nest` menambah prefix, `merge` menggabungkan apa adanya, dan `fallback` menangani path tak dikenal.
- Health check `/api/health` harus tetap menjawab tanpa database agar masalah bisa dipisah.

---

## Latihan

1. Tulis ulang fungsi `build_router()` agar health check juga dipasang lewat `merge` tanpa prefix.
2. Sebutkan perbedaan `nest` dan `merge` dengan satu contoh path hasil akhirnya masing-masing.
3. Buat handler `DELETE /api/products/{id}` yang mengembalikan `(StatusCode::NO_CONTENT, ())` untuk sukses dan `404` bila id tidak ada.
4. Apa yang terjadi bila client mengirim `GET /api/products?limit=abc`? Jelaskan siapa yang menanganinya.
5. Jalankan `curl -i http://localhost:8080/tidak-ada` dan catat status code serta content-type yang dikembalikan.

---

## Istilah baru

| Istilah | Arti singkat |
|---------|--------------|
| **Router** | Objek yang memetakan pasangan method + path ke handler. |
| **Handler** | Fungsi async yang menangani satu route dan mengembalikan response. |
| **Extractor** | Objek (`Json`, `Path`, `Query`, `State`) yang menarik data dari request. |
| **Fallback** | Route cadangan untuk semua path yang tidak cocok dengan route mana pun. |
| **nest** | Menggabungkan router lain dengan menambahkan prefix pada seluruh path-nya. |
| **merge** | Menggabungkan router lain tanpa menambah prefix apa pun. |
| **IntoResponse** | Trait yang menandai tipe bisa diubah menjadi response HTTP. |

**Lanjut ke [Pelajaran 4 — DTO & Serde →](04-dto-dan-serde.md)**
