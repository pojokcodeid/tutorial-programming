# Pelajaran 4 — DTO & Serde: Kontrak Request/Response

> **Durasi:** ± 15 menit
> **Prasyarat:** Pelajaran 3 (HTTP server Axum), dasar JSON (object, array, null), dan dasar struct Rust

---

## Tujuan belajar

Setelah pelajaran ini kamu bisa:

- Menjelaskan perbedaan model database, DTO request, dan DTO response.
- Memakai derive `Serialize` dan `Deserialize` dari Serde.
- Mengatur atribut `rename`, `rename_all`, `default`, dan `skip_serializing`.
- Menangani field opsional dengan `Option<T>` beserta kasus tidak dikirim dan `null`.
- Menyesuaikan format tanggal dengan `chrono` dan angka uang dengan `Decimal`.
- Membangun response envelope yang konsisten untuk seluruh API.
- Menerapkan aturan penamaan JSON yang tidak berubah-ubah.

---

## Jangan bocorkan bentuk tabel

Struktur tabel database dan struktur JSON yang dikirim ke client hampir tidak pernah boleh sama. Tabel menyimpan hal yang tidak boleh keluar — `password_hash`, kolom audit, penanda hapus logis — sedangkan client hanya boleh melihat data yang memang untuknya.

Solusinya adalah memisahkan tiga struct: satu untuk memetakan baris database, satu untuk membaca request, dan satu untuk menulis response. Serde adalah jembatan yang mengubah struct itu menjadi JSON dan sebaliknya, sehingga perubahan struktur tabel tidak otomatis mengubah kontrak API.

| Tipe struct | Contoh | Dipakai untuk |
|---|---|---|
| Model database | `UserRow` | memetakan kolom tabel, termasuk `password_hash` |
| DTO request | `CreateUserRequest` | membaca dan memvalidasi input client |
| DTO response | `UserResponse` | mengirim JSON yang aman dan stabil |

Pemisahan ini terasa merepotkan saat baru dua field, tetapi menyelamatkan keamanan begitu ada field sensitif. Sample project memakai pola yang sama untuk users, products, categories, dan orders sepanjang tutorial ini.

---

## Serialize dan Deserialize

Serde bekerja lewat derive macro: `Serialize` mengubah struct Rust menjadi JSON, `Deserialize` mengubah JSON menjadi struct Rust. Cukup tambahkan salah satu atau keduanya pada struct, lalu `serde_json` yang menangani pemformatannya.

```rust
use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize)]
pub struct Product {
    pub id: u64,
    pub name: String,
    pub price: u64,
    #[serde(default)]
    pub stock: u32,
}

fn main() {
    let produk = Product { id: 1, name: "Kopi".into(), price: 15_000, stock: 7 };
    let json = serde_json::to_string(&produk).unwrap();
    println!("{json}");

    let balik: Product =
        serde_json::from_str(r#"{"id":2,"name":"Teh","price":8000}"#).unwrap();
    println!("{balik:?}");
}
```

Atribut `#[serde(default)]` membuat field `stock` diisi nilai awal `0` ketika tidak ada dalam JSON, sehingga client lama tetap kompatibel setelah field baru ditambahkan. Tanpa atribut itu, JSON tanpa `stock` akan ditolak sebagai data yang tidak lengkap.

```text
{"id":1,"name":"Kopi","price":15000,"stock":7}
Product { id: 2, name: "Teh", price: 8000, stock: 0 }
```

Baris pertama adalah hasil serialisasi, baris kedua membuktikan deserialisasi dari JSON yang sengaja tidak lengkap tetap berhasil. Nama field di JSON persis nama field Rust — dan di sinilah aturan penamaan harus kamu putuskan sejak awal.

---

## Atribut Serde yang paling sering dipakai

Empat atribut berikut menyelesaikan hampir semua kebutuhan kontrak JSON: mengganti nama field, mengubah gaya seluruh field, menyembunyikan field dari response, dan mengisi nilai bawaan.

```rust
use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct UserDto {
    #[serde(rename = "fullName")]
    pub full_name: String,
    pub email: String,
    #[serde(skip_serializing)]
    pub internal_note: String,
    #[serde(default)]
    pub active: bool,
}

fn main() {
    let user = UserDto {
        full_name: "Budi Santoso".into(),
        email: "budi@example.com".into(),
        internal_note: "catatan internal".into(),
        active: true,
    };
    println!("{}", serde_json::to_string(&user).unwrap());
}
```

`rename_all = "camelCase"` mengubah gaya seluruh field sekaligus, sedangkan `rename` bersifat eksplisit per field dan menanggalkannya. `skip_serializing` menyembunyikan field dari JSON keluaran tanpa menghapusnya dari struct — cocok untuk nilai yang hanya dipakai di sisi server.

```text
{"fullName":"Budi Santoso","email":"budi@example.com","active":true}
```

Perhatikan `internal_note` tidak muncul sama sekali, bukan jadi `null`. Untuk kasus yang memang perlu ditandai kosong, kirim `null` secara eksplisit; untuk kasus yang tidak boleh diketahui client, `skip_serializing` adalah pilihan yang tepat.

---

## Memisahkan model DB, DTO request, dan DTO response

Sekarang kita terapkan prinsipnya pada entitas user: satu struct untuk input pembuatan yang wajib lengkap, satu untuk perubahan yang seluruhnya opsional, dan satu untuk response yang tidak pernah memuat password.

```rust
use serde::{Deserialize, Serialize};

// DTO request pembuatan — seluruh field wajib ada
#[derive(Debug, Deserialize)]
pub struct CreateUserRequest {
    pub name: String,
    pub email: String,
    pub password: String,
}

// DTO request perubahan — boleh hanya mengubah satu field
#[derive(Debug, Default, Deserialize)]
pub struct UpdateUserRequest {
    pub name: Option<String>,
    pub email: Option<String>,
    pub role: Option<String>,
}

// DTO response — tidak pernah memuat password
#[derive(Debug, Serialize)]
pub struct UserResponse {
    pub id: i64,
    pub name: String,
    pub email: String,
    pub role: String,
    pub created_at: String,
}
```

`CreateUserRequest` memakai `String` biasa sehingga field yang hilang langsung menjadi error `400`. Sebaliknya `UpdateUserRequest` memakai `Option` dan derive `Default`, sehingga body kosong berarti "tidak ada yang diubah" — bukan menghapus seluruh data.

```text
POST /api/users
{"name":"Budi","email":"budi@example.com","password":"rahasia123"}

201 Created
{"id":7,"name":"Budi","email":"budi@example.com","role":"user","created_at":"2026-12-05T10:00:00"}
```

Bandingkan permintaan dan balasannya: `password` masuk pada request tetapi tidak pernah muncul di response, karena struct yang dipakai untuk serialisasi memang berbeda. Model database `UserRow` masih menyimpan `password_hash`, tetapi struct itu tidak pernah di-`Serialize` langsung ke client.

---

## Option<T> untuk field opsional

`Option<T>` adalah mekanisme bawaan Serde untuk menandai field yang boleh tidak ada. Tiga kondisi sering membingungkan: field tidak dikirim sama sekali, field dikirim sebagai `null`, dan field dikirim dengan nilai.

```rust
use serde::Deserialize;

#[derive(Debug, Deserialize)]
pub struct FilterUser {
    pub name: Option<String>,
    pub limit: Option<u32>,
}

fn main() {
    let kosong: FilterUser = serde_json::from_str("{}").unwrap();
    let null: FilterUser = serde_json::from_str(r#"{"name":null}"#).unwrap();
    let isi: FilterUser = serde_json::from_str(r#"{"name":"Budi Baru"}"#).unwrap();

    println!("{kosong:?}");
    println!("{null:?}");
    println!("{isi:?}");
}
```

Baik field yang tidak dikirim maupun yang bernilai `null` keduanya menghasilkan `None`, jadi handler cukup memeriksa satu kemungkinan untuk menentukan field mana yang benar-benar dikirim client. Field yang diisi selalu menghasilkan `Some` beserta nilainya.

```text
FilterUser { name: None, limit: None }
FilterUser { name: None, limit: None }
FilterUser { name: Some("Budi Baru"), limit: None }
```

Untuk kasus yang benar-benar harus membedakan `null` dari tidak dikirim, kamu memerlukan tipe khusus seperti `Option<Option<T>>` atau `deserialize_with` — tetapi untuk update dan filter, pola `Option` biasa sudah lebih dari cukup.

---

## Tanggal, waktu, dan angka desimal

Dua tipe data ini paling sering salah format: tanggal jadi string bebas dan uang jadi `f64` yang membulat. Serde menyelesaikannya dengan derive tambahan dari crate `chrono` dan `rust_decimal`.

```toml
[dependencies]
chrono = { version = "0.4", features = ["serde"] }
rust_decimal = { version = "1", features = ["serde"] }
```

Fitur `serde` pada kedua crate inilah yang mendaftarkan tipe mereka ke Serde; tanpa fitur itu, derive pada struct akan gagal kompilasi karena `NaiveDateTime` dan `Decimal` belum dikenal sebagai tipe yang bisa di-`Serialize`.

Kedua crate tidak menambah dependency berat dan kompatibel dengan versi yang dipakai sample project, jadi cukup tambahkan dua baris ini ke `Cargo.toml` lalu jalankan `cargo check` untuk memastikan versinya saling cocok.

```rust
use chrono::NaiveDateTime;
use rust_decimal::Decimal;
use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize)]
pub struct ProductPrice {
    pub created_at: NaiveDateTime,
    pub price: Decimal,
}

fn main() {
    let data = ProductPrice {
        created_at: NaiveDateTime::parse_from_str("2026-12-05T10:00:00", "%Y-%m-%dT%H:%M:%S").unwrap(),
        price: "15000.50".parse().unwrap(),
    };
    println!("{}", serde_json::to_string(&data).unwrap());
}
```

`NaiveDateTime` dipakai karena kolom `TIMESTAMP` MariaDB tidak membawa zona waktu sendiri; bila API menyimpan zona waktu, ganti dengan `DateTime<Utc>` yang akan menghasilkan sufiks `Z`. `Decimal` menyimpan angka dalam basis desimal sehingga `15000.50` tidak berubah menjadi `15000.49999` seperti yang sering terjadi pada `f64`.

```text
{"created_at":"2026-12-05T10:00:00","price":15000.50}
```

Format tanggal yang keluar mengikuti ISO 8601 tanpa zona waktu, dan angka uang keluar apa adanya tanpa pembulatan. Kedua format ini yang akan dipakai seluruh endpoint produk dan order pada pelajaran berikutnya.

---

## Response envelope yang konsisten

Client lebih mudah menulis kode bila semua response — sukses maupun gagal — memakai bentuk yang sama. Envelope berupa satu generik yang membungkus data dengan `success` dan `message`, sehingga kegagalan pun punya tempat yang jelas.

```rust
use serde::Serialize;

#[derive(Serialize)]
pub struct ApiResponse<T: Serialize> {
    pub success: bool,
    pub message: String,
    pub data: Option<T>,
}

impl<T: Serialize> ApiResponse<T> {
    pub fn ok(message: &str, data: T) -> Self {
        Self { success: true, message: message.into(), data: Some(data) }
    }
}

pub fn fail(message: &str) -> ApiResponse<()> {
    ApiResponse { success: false, message: message.into(), data: None }
}
```

Parameter generik `T` membuat envelope ini bisa membungkus satu objek, daftar, maupun `null` tanpa menulis ulang struct untuk tiap endpoint. Fungsi `fail` memakai `T = ()` sehingga error selalu mengirim `data` bernilai `null` dengan bentuk field yang tetap sama.

```text
{"success":true,"message":"OK","data":[{"id":1,"name":"Kopi"}]}
{"success":false,"message":"Product not found","data":null}
```

Kedua bentuk di atas punya tiga field yang selalu ada, sehingga client cukup memeriksa `success` sebelum membaca `data`. Bentuk error inilah yang akan dipakai konsisten oleh seluruh endpoint sample project, termasuk validasi gagal dan record tidak ditemukan.

---

## Aturan penamaan JSON

Aturan penamaan harus diputuskan sekali di awal proyek, bukan per endpoint. Campuran `camelCase` dan `snake_case` dalam satu API adalah sumber bug client yang paling menyebalkan dan paling mudah dihindari.

| Aturan | Contoh | Alasan |
|---|---|---|
| `snake_case` untuk semua field | `created_at` | selaras dengan Rust dan kolom MariaDB |
| `camelCase` hanya bila klien menuntut | `createdAt` | pilih satu gaya, jangan dicampur |
| Field gagal tetap dikirim sebagai `null` | `"data":null` | klien tahu field itu ada |
| Tanggal selalu ISO 8601 | `2026-12-05T10:00:00` | mudah diparse lintas bahasa |
| Uang sebagai desimal, bukan `f64` | `15000.50` | tanpa pembulatan |

Tambahan yang tak kalah penting: jangan pernah mengirim field yang tidak dideklarasikan. Serde hanya memetakan field yang ada di struct, dan itulah pertahanan pertama terhadap *mass assignment* — serangan yang mengubah field seperti `role` hanya karena client ikut mengirimnya.

---

## Lab

Uji kontrak DTO langsung ke sample project: kirim permintaan registrasi yang lengkap, lalu amati bentuk response-nya. Setelah itu kirim lagi tanpa field `email` untuk memastikan request ditolak dengan status `400`.

```bash
curl -s -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Budi","email":"budi@example.com","password":"rahasia123"}'
```

Header `Content-Type: application/json` memberi tahu Axum bahwa body berupa JSON sehingga extractor `Json<T>` bisa memprosesnya; tanpa header itu permintaan akan ditolak sebelum mencapai handler.

```text
{"success":true,"message":"User registered","data":{"id":7,"name":"Budi","email":"budi@example.com","role":"user"}}
```

Keluaran di atas memperlihatkan tiga hal sekaligus: envelope konsisten, field `password` yang tidak ikut terkirim, serta nama field `snake_case` sesuai aturan tabel. Coba kirim permintaan yang sama tanpa `email` untuk melihat bentuk error validasinya.

---

## Kesalahan umum

- Meng-`Serialize` struct database langsung sehingga `password_hash` atau kolom internal ikut bocor ke client.
- Mengirim angka uang sebagai `f64` sehingga nilai membulat tanpa disadari.
- Mengabaikan field `Option` pada update — client mengirim `null` lalu data terhapus tanpa sengaja.
- Mencampur `camelCase` dan `snake_case` di endpoint yang berbeda sehingga client harus menulis logika ganda.
- Lupa `#[serde(default)]` pada field baru sehingga client lama mendadak menerima error `400`.
- Menyusun JSON dengan `format!` — selalu lewat Serde agar escaping dan format tipe data benar.

---

## Rangkuman

- Pisahkan model database, DTO request, dan DTO response; jangan pernah memakai satu struct untuk ketiganya.
- `Serialize` mengubah struct ke JSON, `Deserialize` mengubah JSON ke struct.
- `rename`, `rename_all`, `default`, dan `skip_serializing` mengatur bentuk JSON tanpa mengubah struct.
- `Option<T>` menandai field opsional: tidak dikirim dan `null` sama-sama menjadi `None`.
- `chrono` menangani tanggal ISO 8601, `rust_decimal` menangani uang tanpa pembulatan.
- Response envelope `success` + `message` + `data` membuat sukses dan gagal seragam.
- Penamaan JSON diputuskan sekali untuk seluruh API dan diterapkan tanpa kecuali.

---

## Latihan

1. Sebutkan tiga struct yang harus dipisahkan untuk entitas user beserta tugasnya masing-masing.
2. Tulis struct `CategoryResponse` dengan field `id`, `name`, dan `created_at` lalu cetak JSON-nya.
3. Apa yang terjadi bila JSON request tidak memuat field bertipe `String` biasa? Bandingkan dengan field `Option<String>`.
4. Jelaskan kenapa `15000.50` tidak boleh disimpan sebagai `f64`.
5. Kirim `curl` registrasi tanpa field `email` dan catat status code serta isi `message`-nya.

---

## Istilah baru

| Istilah | Arti singkat |
|---------|--------------|
| **DTO** | Data Transfer Object: struct khusus kontrak request atau response API. |
| **Serde** | Crate Rust untuk serialisasi dan deserialisasi data. |
| **Serialize** | Proses mengubah struct Rust menjadi format JSON. |
| **Deserialize** | Proses mengubah JSON menjadi struct Rust. |
| **Option<T>** | Tipe yang menandai sebuah field boleh tidak ada (`None`). |
| **Response envelope** | Bungkusan standar `success`, `message`, dan `data` pada semua response. |
| **Mass assignment** | Serangan mengubah field terlarang hanya karena ikut dikirim client. |

**Lanjut ke [Pelajaran 5 — Koneksi MariaDB dengan SQLx →](05-koneksi-mariadb-sqlx.md)**
