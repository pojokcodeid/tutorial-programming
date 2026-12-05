# Pelajaran 5 — Koneksi MariaDB dengan SQLx

> **Durasi:** ± 15 menit
> **Prasyarat:** Pelajaran 4 (DTO & Serde), dasar SQL (SELECT, INSERT, UPDATE, DELETE), dan MariaDB berjalan lewat Podman dari Pelajaran 1

---

## Tujuan belajar

Setelah pelajaran ini kamu bisa:

- Menambahkan SQLx dengan fitur `runtime-tokio`, `mysql`, `chrono`, dan `migrate`.
- Membuat `MySqlPool` saat startup beserta pengaturan `max_connections`, `min_connections`, dan timeout.
- Menyimpan connection pool ke dalam application state Axum.
- Menjalankan query dengan `query` dan `query_as` memakai bind parameter.
- Membedakan `fetch_one`, `fetch_optional`, `fetch_all`, dan `execute`.
- Memetakan baris database ke struct dengan derive `FromRow`.
- Menjelaskan perbedaan query runtime dan compile-time checked macro.
- Menangani record tidak ditemukan serta mencegah SQL injection.

---

## Koneksi yang dipakai bergiliran

Membuka satu koneksi MariaDB untuk tiap request terdengar sederhana, tetapi biaya pembukaan koneksi begitu mahal sehingga API akan jatuh di bawah beban sedikit saja. Solusinya connection pool: segelintir koneksi dibuat sekali lalu dipakai bergiliran oleh semua request.

SQLx adalah driver async yang dirancang untuk pola itu. Ia berbicara langsung SQL tanpa lapisan query builder, berjalan di atas Tokio, dan menyediakan pool bawaan — persis kebutuhan sample project yang menghubungkan Axum ke MariaDB.

| Library | Karakteristik |
|---|---|
| **SQLx** | Async murni, SQL ditulis apa adanya, pool bawaan |
| Diesel | Query dicek saat kompilasi, query builder, ekosistem matang |
| Sea-ORM | Lapisan ORM modern dengan query builder dan migrasi |

SQLx kita pilih karena transparan: setiap SQL yang kamu tulis adalah SQL yang benar-benar dijalankan MariaDB, sehingga kamu tetap belajar membaca dan menulis query, bukan hanya memanggil metode ORM.

---

## Menambahkan SQLx ke proyek

Fitur SQLx diaktifkan lewat Cargo, dan pemilihan fitur menentukan driver mana serta tipe pendukung apa yang ikut terkombinasi. Untuk proyek ini kita hanya membutuhkan empat.

```toml
[dependencies]
sqlx = { version = "0.8", features = ["runtime-tokio", "mysql", "chrono", "migrate"] }
```

Fitur `runtime-tokio` mengikat SQLx ke runtime yang kita pakai, `mysql` mengaktifkan driver yang juga dipakai untuk MariaDB, `chrono` membuat tipe tanggal Serde dikenali, dan `migrate` menyiapkan fitur migration yang baru kita pakai di Pelajaran 6.

Bila kebutuhan berubah — misalnya menambah dukungan TLS atau tipe JSON — cukup tambahkan fiturnya di baris yang sama tanpa mengganti nama crate.

```bash
cargo add sqlx --features runtime-tokio,mysql,chrono,migrate
cargo check
```

Perintah `cargo add` adalah cara singkat menambahkan dependency beserta fiturnya tanpa mengetik versi secara manual. Setelah itu `cargo check` memastikan seluruh fitur terunduh dan kompilasi bersih sebelum kita menulis kode koneksi.

```text
    Updating crates.io index
     Adding sqlx v0.8.2 to dependencies
```

Bila muncul pesan bahwa versi tidak ditemukan, hapus angka versi dan biarkan `cargo add` memilih versi terbaru yang kompatibel. Selanjutnya `Cargo.lock` akan mengunci hasilnya supaya build di container identik dengan build di mesinmu.

---

## MySqlPool dibuat saat startup

Pool dibuat tepat sekali saat aplikasi mulai berjalan, bukan di dalam handler. Dengan begitu kegagalan koneksi diketahui sejak awal, dan seluruh request berikutnya tinggal meminjam koneksi yang sudah tersedia.

```rust
use sqlx::mysql::{MySqlPool, MySqlPoolOptions};

pub async fn create_pool(database_url: &str) -> Result<MySqlPool, sqlx::Error> {
    MySqlPoolOptions::new()
        .max_connections(10)
        .min_connections(2)
        .acquire_timeout(std::time::Duration::from_secs(3))
        .connect(database_url)
        .await
}
```

`max_connections` membatasi jumlah koneksi agar MariaDB tidak kewalahan saat trafik naik, `min_connections` menjaga sebagian koneksi tetap hangat, dan `acquire_timeout` memastikan request tidak menunggu koneksi tanpa batas. Nilai awal yang wajar untuk aplikasi kecil adalah 10 koneksi dengan timeout 3 detik.

Karena `connect` bersifat async, fungsi ini di-`await` di dalam `main` sebelum router disusun. Bila kredensial salah atau database mati, aplikasi berhenti dengan pesan jelas sejak awal — bukan baru gagal ketika request pertama masuk.

---

## Pool disimpan di State Axum

Pool harus tersedia di setiap handler, dan cara paling bersih di Axum adalah menaruhnya sebagai application state. Axum menyalin state ini ke tiap request, sehingga semua handler meminjam koneksi dari pool yang sama.

```rust
use axum::{
    extract::State,
    http::StatusCode,
    routing::get,
    Json, Router,
};
use sqlx::MySqlPool;

#[tokio::main]
async fn main() {
    dotenvy::dotenv().ok();
    let url = std::env::var("DATABASE_URL").expect("DATABASE_URL wajib diisi");
    let pool = create_pool(&url).await.expect("pool gagal dibuat");

    let app = Router::new()
        .route("/api/ready", get(ready))
        .with_state(pool);

    let listener = tokio::net::TcpListener::bind("0.0.0.0:8080").await.unwrap();
    axum::serve(listener, app).await.unwrap();
}

async fn ready(State(pool): State<MySqlPool>) -> (StatusCode, Json<serde_json::Value>) {
    match sqlx::query("SELECT 1").execute(&pool).await {
        Ok(_) => (StatusCode::OK, Json(serde_json::json!({ "database": "up" }))),
        Err(_) => (
            StatusCode::SERVICE_UNAVAILABLE,
            Json(serde_json::json!({ "database": "down" })),
        ),
    }
}
```

Extractor `State<MySqlPool>` menarik pool dari state yang didaftarkan lewat `with_state`, jadi handler tidak perlu menerima konfigurasi apa pun secara manual. Endpoint `/api/ready` memakai `SELECT 1` sebagai ping paling murah dan membalas `503 Service Unavailable` begitu database tidak terjangkau.

Perhatikan pemisahannya dengan `/api/health`: health hanya membuktikan proses hidup dan tidak menyentuh database, sedangkan ready membuktikan kesiapan melayani trafik nyata. Pemisahan ini yang membuat orchestrator container bisa memutuskan kapan API layak menerima request.

---

## query, query_as, dan bind parameter

Paling dasar dari SQLx adalah `query()` yang menerima string SQL lalu diikuti `bind()` untuk setiap parameter. SQL dan nilai dikirim terpisah, itulah alasan pola ini sekaligus aman dari SQL injection.

```rust
use sqlx::{MySqlPool, Row};

pub async fn cari_email(pool: &MySqlPool, email: &str) -> Result<Option<String>, sqlx::Error> {
    let baris = sqlx::query("SELECT id, name FROM users WHERE email = ?")
        .bind(email)
        .fetch_optional(pool)
        .await?;

    Ok(baris.map(|r| r.try_get::<String, _>("name").unwrap_or_default()))
}
```

Tanda `?` adalah placeholder parameter untuk driver MySQL; nilai sebenarnya dikirim lewat `.bind()` pada tahap terpisah sebagai prepared statement. `try_get` membaca kolom dari satu baris berdasarkan nama kolomnya dan mengembalikan `Result` bila tipe tidak cocok.

```text
[sqlx] SELECT id, name FROM users WHERE email = ? — 1 row in 0.9 ms
```

Dengan `RUST_LOG=sqlx::debug` kamu bisa melihat query persis seperti di atas, lengkap dengan placeholder yang belum diganti. Catatan ini sangat berguna untuk menemukan query ganda atau query tanpa index saat pelajaran optimasi nanti.

---

## fetch_one, fetch_optional, fetch_all, execute

Empat metode pengambilan hasil dipilih berdasarkan apa yang diharapkan dari query. Memilih yang salah bukan sekadar gaya — `fetch_one` pada data yang kosong akan menghasilkan error, sementara `fetch_all` pada satu baris justru membuang memori.

| Metode | Mengembalikan | Cocok untuk |
|---|---|---|
| `fetch_one` | 1 baris, `Err` bila kosong | SELECT dengan primary key yang pasti ada |
| `fetch_optional` | `Option<Row>` | data bisa tidak ada, misalnya untuk balasan 404 |
| `fetch_all` | `Vec<Row>` | daftar seluruh user pada `GET /api/users` |
| `execute` | jumlah baris terpengaruh | INSERT, UPDATE, dan DELETE |

Aturan pemilihannya sederhana: bila tidak ada jaminan baris ada, pakai `fetch_optional`; bila hasilnya daftar, pakai `fetch_all`; dan untuk operasi tulis yang tidak butuh hasil query, cukup `execute`. Pada UPDATE, periksa `rows_affected()` untuk mengetahui apakah id yang dituju benar-benar ada.

---

## Derive FromRow

Membaca kolom satu per satu dengan `try_get` cepat jadi repetitif. Derive `FromRow` memetakan seluruh kolom ke field struct sekaligus, sehingga query dan tipe data kembali rapi.

```rust
use chrono::NaiveDateTime;
use serde::Serialize;
use sqlx::FromRow;

#[derive(Debug, FromRow, Serialize)]
pub struct UserRow {
    pub id: i64,
    pub name: String,
    pub email: String,
    pub created_at: NaiveDateTime,
}

pub async fn semua_user(pool: &MySqlPool) -> Result<Vec<UserRow>, sqlx::Error> {
    sqlx::query_as::<_, UserRow>(
        "SELECT id, name, email, created_at FROM users ORDER BY id",
    )
    .fetch_all(pool)
    .await
}
```

`query_as::<_, UserRow>` langsung mengembalikan `Vec<UserRow>` tanpa konversi manual. Pemetaan didasarkan pada nama, jadi kolom `created_at` harus cocok dengan field `created_at`; bila berbeda, gunakan alias SQL seperti `SELECT full_name AS name`.

`UserRow` di sini adalah model database yang tadi kita sepakati tidak pernah di-`Serialize` langsung ke client. Hasilnya tetap diubah menjadi `UserResponse` sebelum keluar sebagai JSON, sebagaimana dibahas di Pelajaran 4.

---

## Query runtime vs compile-time checked macro

SQLx punya dua mode: query runtime yang kita pakai, dan macro `query!` yang mengecek SQL saat kompilasi. Keduanya sah, tetapi kebutuhannya berbeda dan sample project sengaja memilih yang pertama.

| Aspek | `sqlx::query` (runtime) | `sqlx::query!` (macro) |
|---|---|---|
| Cek kebenaran query | saat runtime | saat kompilasi |
| Butuh `DATABASE_URL` saat build | tidak | ya |
| Query dinamis (kolom bertambah) | mudah | tidak memungkinkan |
| Dipakai sample project | ya | tidak |

Macro `query!` menghubungkan proses build ke database hidup, sehingga build image di container akan gagal bila database belum tersedia. Karena itu sample project memakai query runtime: migrasi tetap dijalankan terpisah di Pelajaran 6, dan build tetap bisa dilakukan tanpa koneksi database.

---

## SQL injection: larangan string concat

SQL injection terjadi ketika input pengguna disisipkan langsung ke dalam string perintah SQL. Penyerang cukup mengirim nilai seperti `x' OR '1'='1` untuk mengubah arti query, dan seluruh lapisan aplikasi tidak akan menyadarinya.

```rust
pub async fn cari_user(pool: &MySqlPool, email: &str) -> Result<(), sqlx::Error> {
    // BERBAHAYA: nilai input disisipkan langsung ke string SQL
    let sql = format!("SELECT * FROM users WHERE email = '{email}'");
    let _ = sqlx::query(&sql).fetch_all(pool).await?;

    // AMAN: nilai dikirim terpisah dari perintah SQL sebagai parameter
    let _ = sqlx::query("SELECT * FROM users WHERE email = ?")
        .bind(email)
        .fetch_all(pool)
        .await?;
    Ok(())
}
```

Contoh pertama membiarkan isi `email` ikut menyusun SQL, sedangkan contoh kedua mengirim `email` sebagai data yang tidak pernah dieksekusi oleh server.

Prinsip yang sama berlaku untuk UPDATE, DELETE, dan ORDER BY — daftar kolom sortir harus berasal dari whitelist, bukan dari query string mentah yang dikirim client.

---

## CRUD users dan record tidak ditemukan

Kombinasi semua materi tadi menghasilkan fungsi CRUD yang ringkas: baca berdasarkan id, simpan data baru, dan hapus. Perhatikan bagaimana `find_by_id` memakai `Option` karena sebuah id memang boleh tidak ada.

```rust
pub async fn find_by_id(pool: &MySqlPool, id: i64) -> Result<Option<UserRow>, sqlx::Error> {
    sqlx::query_as::<_, UserRow>("SELECT id, name, email, created_at FROM users WHERE id = ?")
        .bind(id)
        .fetch_optional(pool)
        .await
}

pub async fn insert_user(pool: &MySqlPool, name: &str, email: &str) -> Result<i64, sqlx::Error> {
    let hasil = sqlx::query("INSERT INTO users (name, email) VALUES (?, ?)")
        .bind(name)
        .bind(email)
        .execute(pool)
        .await?;
    Ok(hasil.last_insert_id())
}

pub async fn delete_user(pool: &MySqlPool, id: i64) -> Result<u64, sqlx::Error> {
    let hasil = sqlx::query("DELETE FROM users WHERE id = ?")
        .bind(id)
        .execute(pool)
        .await?;
    Ok(hasil.rows_affected())
}
```

`last_insert_id()` mengembalikan id hasil INSERT sehingga handler bisa langsung membangun `UserResponse`, sedangkan `rows_affected()` memberi tahu apakah DELETE benar-benar mengenai satu baris. Bila hasilnya nol, berarti id tidak ada dan handler wajib membalas `404`.

Handler yang memakai fungsi di atas membedakan tiga keadaan: data ketemu, data tidak ketemu, dan query gagal. Pembedaan ini penting supaya client tidak pernah menebak-nebak penyebab kegagalan dari isi pesan error.

```rust
use axum::{
    extract::{Path, State},
    http::StatusCode,
    Json,
};

pub async fn get_user(
    State(pool): State<MySqlPool>,
    Path(id): Path<i64>,
) -> Result<(StatusCode, Json<UserResponse>), (StatusCode, Json<serde_json::Value>)> {
    match find_by_id(&pool, id).await {
        Ok(Some(row)) => Ok((StatusCode::OK, Json(row.into()))),
        Ok(None) => Err((
            StatusCode::NOT_FOUND,
            Json(serde_json::json!({ "success": false, "message": "User not found" })),
        )),
        Err(kesalahan) => {
            eprintln!("query gagal: {kesalahan}");
            Err((
                StatusCode::INTERNAL_SERVER_ERROR,
                Json(serde_json::json!({ "success": false, "message": "Internal error" })),
            ))
        }
    }
}
```

`Ok(None)` diterjemahkan menjadi `404 Not Found`, sementara `Err` dari database menjadi `500` tanpa satu pun detail SQL ikut terkirim. Detail error dicatat di log server lewat `eprintln!` — nanti diganti `tracing` pada Pelajaran 15 — supaya bisa diselidiki tanpa membocorkan apa pun ke client.

```text
GET /api/users/999
HTTP/1.1 404 Not Found
{"success":false,"message":"User not found"}
```

Bentuk 404 di atas konsisten dengan envelope dari Pelajaran 4, jadi client cukup memeriksa `success` untuk menentukan langkah berikutnya. Pola tiga cabang match ini akan dipakai ulang pada seluruh endpoint users, products, categories, dan orders.

---

## Lab

Jalankan stack sample project, lalu sentuh endpoint readiness yang mengecek koneksi pool ke MariaDB. Bila readiness menjawab `up`, berarti konfigurasi `DATABASE_URL`, pool, dan driver MySQL sudah bekerja sebagaimana mestinya.

```bash
cd examples/rust-restapi-podman && podman compose up --build -d
curl -s http://localhost:8080/api/ready
curl -s http://localhost:8080/api/health
```

Urutan perintahnya disengaja: bila `/api/ready` menjawab sedangkan `/api/health` juga hidup, masalah berada di aplikasi atau konfigurasi; bila readiness gagal, langsung periksa container database dan isi file `.env` terlebih dahulu.

```text
{"database":"up"}
{"status":"ok"}
```

Untuk melihat query yang benar-benar dijalankan, jalankan ulang stack dengan `RUST_LOG=sqlx::debug` lalu panggil kembali `/api/ready`. Pesan log yang menampilkan placeholder `?` membuktikan seluruh parameter dikirim lewat bind, bukan disatukan ke dalam string SQL.

---

## Kesalahan umum

- Membuka koneksi baru di dalam handler setiap request — pakai `MySqlPool` yang dibuat sekali saat startup.
- Menyusun SQL dengan `format!` atau `format_args!` dari input client — selalu lewat bind parameter.
- Memakai `fetch_one` pada data yang boleh tidak ada sehingga muncul error yang seharusnya menjadi `404`.
- Mengirim pesan error database apa adanya ke client sehingga struktur tabel dan isi query bocor.
- Menaruh `DATABASE_URL` dengan password di source code alih-alih file `.env`.
- Lupa `acquire_timeout` sehingga request menunggu koneksi bebas tanpa batas waktu saat pool penuh.

---

## Rangkuman

- Connection pool dibuat sekali saat startup lalu dipakai bergiliran oleh semua request.
- Fitur SQLx yang dipakai: `runtime-tokio`, `mysql`, `chrono`, dan `migrate`.
- Pool disimpan di application state Axum dan diambil kembali dengan extractor `State<T>`.
- `query` untuk SQL mentah, `query_as` untuk pemetaan langsung ke struct, keduanya memakai bind parameter.
- `fetch_one`, `fetch_optional`, `fetch_all`, dan `execute` dipilih sesuai harapan hasil query.
- Derive `FromRow` memetakan kolom ke field berdasarkan nama.
- Query runtime dipilih agar build tidak bergantung pada database hidup.
- Record tidak ditemukan menjadi `404`, kegagalan database menjadi `500` tanpa detail internal.

---

## Latihan

1. Sebutkan tiga pengaturan `MySqlPoolOptions` beserta fungsi masing-masing.
2. Apa bedanya `fetch_optional` dan `fetch_one`? Kapan kamu memakai tiap-tiapnya?
3. Tulis fungsi `update_user` yang mengembalikan `rows_affected()` untuk menandai id tidak ditemukan.
4. Jelaskan dalam 2 kalimat kenapa query runtime dipakai alih-alih macro `query!`.
5. Uji kegagalan database: hentikan container `db`, panggil `/api/ready`, lalu catat status code yang diterima.

---

## Istilah baru

| Istilah | Arti singkat |
|---------|--------------|
| **Connection pool** | Kumpulan koneksi database yang dipakai bergiliran oleh banyak request. |
| **MySqlPool** | Tipe pool SQLx untuk database MySQL/MariaDB. |
| **Bind parameter** | Nilai yang dikirim terpisah dari SQL sebagai prepared statement. |
| **fetch_one / fetch_optional / fetch_all** | Metode mengambil satu, opsional, atau seluruh baris hasil query. |
| **execute** | Menjalankan INSERT/UPDATE/DELETE dan mengembalikan jumlah baris terpengaruh. |
| **FromRow** | Derive yang memetakan kolom hasil query ke field struct. |
| **SQL injection** | Serangan menyisipkan SQL lewat input yang disatukan ke string query. |

**Lanjut ke [Pelajaran 6 — Database Migration & Pengelolaan Skema →](06-migration-database.md)**
