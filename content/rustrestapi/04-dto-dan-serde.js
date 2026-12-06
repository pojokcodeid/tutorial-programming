/* ============================================================
   Pelajaran HTTP Server & DTO — DTO & Serde: Kontrak Request/Response
   Sumber: materi/rustrestapi/04-dto-dan-serde.md (dihasilkan tools/md2content.js)
   ============================================================ */
'use strict';

window.RUSTAPI_LESSONS = window.RUSTAPI_LESSONS || [];

window.RUSTAPI_LESSONS.push({
  id: "dto-dan-serde",
  title: "DTO & Serde: Kontrak Request/Response",
  chapter: "HTTP Server & DTO",
  duration: "15 menit",
  intro: [
    "Struktur tabel database dan struktur JSON yang dikirim ke client hampir tidak pernah boleh sama. Tabel menyimpan hal yang tidak boleh keluar — <code>password_hash</code>, kolom audit, penanda hapus logis — sedangkan client hanya boleh melihat data yang memang untuknya.",
    "Serde bekerja lewat derive macro: <code>Serialize</code> mengubah struct Rust menjadi JSON, <code>Deserialize</code> mengubah JSON menjadi struct Rust. Cukup tambahkan salah satu atau keduanya pada struct, lalu <code>serde_json</code> yang menangani pemformatannya."
  ],
  objectives: [
    "Menjelaskan perbedaan model database, DTO request, dan DTO response.",
    "Memakai derive <code>Serialize</code> dan <code>Deserialize</code> dari Serde.",
    "Mengatur atribut <code>rename</code>, <code>rename_all</code>, <code>default</code>, dan <code>skip_serializing</code>.",
    "Menangani field opsional dengan <code>Option&lt;T&gt;</code> beserta kasus tidak dikirim dan <code>null</code>.",
    "Menyesuaikan format tanggal dengan <code>chrono</code> dan angka uang dengan <code>Decimal</code>.",
    "Membangun response envelope yang konsisten untuk seluruh API.",
    "Menerapkan aturan penamaan JSON yang tidak berubah-ubah."
  ],
  sections: [
    {
      type: "tip",
      title: "Prasyarat pelajaran",
      text: "<p>Pelajaran 3 (HTTP server Axum), dasar JSON (object, array, null), dan dasar struct Rust</p>"
    },
    {
      type: "text",
      html: "<h3>Jangan bocorkan bentuk tabel</h3><p>Solusinya adalah memisahkan tiga struct: satu untuk memetakan baris database, satu untuk membaca request, dan satu untuk menulis response. Serde adalah jembatan yang mengubah struct itu menjadi JSON dan sebaliknya, sehingga perubahan struktur tabel tidak otomatis mengubah kontrak API.</p><table><thead><tr><th>Tipe struct</th><th>Contoh</th><th>Dipakai untuk</th></tr></thead><tbody><tr><td>Model database</td><td><code>UserRow</code></td><td>memetakan kolom tabel, termasuk <code>password_hash</code></td></tr><tr><td>DTO request</td><td><code>CreateUserRequest</code></td><td>membaca dan memvalidasi input client</td></tr><tr><td>DTO response</td><td><code>UserResponse</code></td><td>mengirim JSON yang aman dan stabil</td></tr></tbody></table><p>Pemisahan ini terasa merepotkan saat baru dua field, tetapi menyelamatkan keamanan begitu ada field sensitif. Sample project memakai pola yang sama untuk users, products, categories, dan orders sepanjang tutorial ini.</p>"
    },
    {
      type: "text",
      html: "<h3>Serialize dan Deserialize</h3>"
    },
    {
      type: "example",
      title: "Contoh — Serialize dan Deserialize",
      lang: "rust",
      output: false,
      code: `use serde::{Deserialize, Serialize};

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
}`,
      explain: [
        "Atribut <code>#[serde(default)]</code> membuat field <code>stock</code> diisi nilai awal <code>0</code> ketika tidak ada dalam JSON, sehingga client lama tetap kompatibel setelah field baru ditambahkan. Tanpa atribut itu, JSON tanpa <code>stock</code> akan ditolak sebagai data yang tidak lengkap.",
        `<b>Keluaran:</b><pre style="margin:6px 0 0;white-space:pre-wrap">{"id":1,"name":"Kopi","price":15000,"stock":7}
Product { id: 2, name: "Teh", price: 8000, stock: 0 }</pre>`,
        "Baris pertama adalah hasil serialisasi, baris kedua membuktikan deserialisasi dari JSON yang sengaja tidak lengkap tetap berhasil. Nama field di JSON persis nama field Rust — dan di sinilah aturan penamaan harus kamu putuskan sejak awal."
      ]
    },
    {
      type: "text",
      html: "<h3>Atribut Serde yang paling sering dipakai</h3><p>Empat atribut berikut menyelesaikan hampir semua kebutuhan kontrak JSON: mengganti nama field, mengubah gaya seluruh field, menyembunyikan field dari response, dan mengisi nilai bawaan.</p>"
    },
    {
      type: "example",
      title: "Contoh — Atribut Serde yang paling sering dipakai",
      lang: "rust",
      output: false,
      code: `use serde::{Deserialize, Serialize};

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
}`,
      explain: [
        "<code>rename_all = \"camelCase\"</code> mengubah gaya seluruh field sekaligus, sedangkan <code>rename</code> bersifat eksplisit per field dan menanggalkannya. <code>skip_serializing</code> menyembunyikan field dari JSON keluaran tanpa menghapusnya dari struct — cocok untuk nilai yang hanya dipakai di sisi server.",
        "<b>Keluaran:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">{\"fullName\":\"Budi Santoso\",\"email\":\"budi@example.com\",\"active\":true}</pre>",
        "Perhatikan <code>internal_note</code> tidak muncul sama sekali, bukan jadi <code>null</code>. Untuk kasus yang memang perlu ditandai kosong, kirim <code>null</code> secara eksplisit; untuk kasus yang tidak boleh diketahui client, <code>skip_serializing</code> adalah pilihan yang tepat."
      ]
    },
    {
      type: "text",
      html: "<h3>Memisahkan model DB, DTO request, dan DTO response</h3><p>Sekarang kita terapkan prinsipnya pada entitas user: satu struct untuk input pembuatan yang wajib lengkap, satu untuk perubahan yang seluruhnya opsional, dan satu untuk response yang tidak pernah memuat password.</p>"
    },
    {
      type: "example",
      title: "Contoh — Memisahkan model DB, DTO request, dan DTO response",
      lang: "rust",
      output: false,
      code: `use serde::{Deserialize, Serialize};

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
}`,
      explain: [
        "<code>CreateUserRequest</code> memakai <code>String</code> biasa sehingga field yang hilang langsung menjadi error <code>400</code>. Sebaliknya <code>UpdateUserRequest</code> memakai <code>Option</code> dan derive <code>Default</code>, sehingga body kosong berarti \"tidak ada yang diubah\" — bukan menghapus seluruh data.",
        `<b>Keluaran:</b><pre style="margin:6px 0 0;white-space:pre-wrap">POST /api/users
{"name":"Budi","email":"budi@example.com","password":"rahasia123"}

201 Created
{"id":7,"name":"Budi","email":"budi@example.com","role":"user","created_at":"2026-12-05T10:00:00"}</pre>`,
        "Bandingkan permintaan dan balasannya: <code>password</code> masuk pada request tetapi tidak pernah muncul di response, karena struct yang dipakai untuk serialisasi memang berbeda. Model database <code>UserRow</code> masih menyimpan <code>password_hash</code>, tetapi struct itu tidak pernah di-<code>Serialize</code> langsung ke client."
      ]
    },
    {
      type: "text",
      html: "<h3>Option&lt;T&gt; untuk field opsional</h3><p><code>Option&lt;T&gt;</code> adalah mekanisme bawaan Serde untuk menandai field yang boleh tidak ada. Tiga kondisi sering membingungkan: field tidak dikirim sama sekali, field dikirim sebagai <code>null</code>, dan field dikirim dengan nilai.</p>"
    },
    {
      type: "example",
      title: "Contoh — Option<T> untuk field opsional",
      lang: "rust",
      output: false,
      code: `use serde::Deserialize;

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
}`,
      explain: [
        "Baik field yang tidak dikirim maupun yang bernilai <code>null</code> keduanya menghasilkan <code>None</code>, jadi handler cukup memeriksa satu kemungkinan untuk menentukan field mana yang benar-benar dikirim client. Field yang diisi selalu menghasilkan <code>Some</code> beserta nilainya.",
        `<b>Keluaran:</b><pre style="margin:6px 0 0;white-space:pre-wrap">FilterUser { name: None, limit: None }
FilterUser { name: None, limit: None }
FilterUser { name: Some("Budi Baru"), limit: None }</pre>`,
        "Untuk kasus yang benar-benar harus membedakan <code>null</code> dari tidak dikirim, kamu memerlukan tipe khusus seperti <code>Option&lt;Option&lt;T&gt;&gt;</code> atau <code>deserialize_with</code> — tetapi untuk update dan filter, pola <code>Option</code> biasa sudah lebih dari cukup."
      ]
    },
    {
      type: "text",
      html: "<h3>Tanggal, waktu, dan angka desimal</h3><p>Dua tipe data ini paling sering salah format: tanggal jadi string bebas dan uang jadi <code>f64</code> yang membulat. Serde menyelesaikannya dengan derive tambahan dari crate <code>chrono</code> dan <code>rust_decimal</code>.</p>"
    },
    {
      type: "example",
      title: "Contoh — Tanggal, waktu, dan angka desimal",
      lang: "toml",
      output: false,
      code: `[dependencies]
chrono = { version = "0.4", features = ["serde"] }
rust_decimal = { version = "1", features = ["serde"] }`,
      explain: [
        "Fitur <code>serde</code> pada kedua crate inilah yang mendaftarkan tipe mereka ke Serde; tanpa fitur itu, derive pada struct akan gagal kompilasi karena <code>NaiveDateTime</code> dan <code>Decimal</code> belum dikenal sebagai tipe yang bisa di-<code>Serialize</code>.",
        "Kedua crate tidak menambah dependency berat dan kompatibel dengan versi yang dipakai sample project, jadi cukup tambahkan dua baris ini ke <code>Cargo.toml</code> lalu jalankan <code>cargo check</code> untuk memastikan versinya saling cocok."
      ]
    },
    {
      type: "example",
      title: "Contoh — Tanggal, waktu, dan angka desimal",
      lang: "rust",
      output: false,
      code: `use chrono::NaiveDateTime;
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
}`,
      explain: [
        "<code>NaiveDateTime</code> dipakai karena kolom <code>TIMESTAMP</code> MariaDB tidak membawa zona waktu sendiri; bila API menyimpan zona waktu, ganti dengan <code>DateTime&lt;Utc&gt;</code> yang akan menghasilkan sufiks <code>Z</code>. <code>Decimal</code> menyimpan angka dalam basis desimal sehingga <code>15000.50</code> tidak berubah menjadi <code>15000.49999</code> seperti yang sering terjadi pada <code>f64</code>.",
        "<b>Keluaran:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">{\"created_at\":\"2026-12-05T10:00:00\",\"price\":15000.50}</pre>",
        "Format tanggal yang keluar mengikuti ISO 8601 tanpa zona waktu, dan angka uang keluar apa adanya tanpa pembulatan. Kedua format ini yang akan dipakai seluruh endpoint produk dan order pada pelajaran berikutnya."
      ]
    },
    {
      type: "text",
      html: "<h3>Response envelope yang konsisten</h3><p>Client lebih mudah menulis kode bila semua response — sukses maupun gagal — memakai bentuk yang sama. Envelope berupa satu generik yang membungkus data dengan <code>success</code> dan <code>message</code>, sehingga kegagalan pun punya tempat yang jelas.</p>"
    },
    {
      type: "example",
      title: "Contoh — Response envelope yang konsisten",
      lang: "rust",
      output: false,
      code: `use serde::Serialize;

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
}`,
      explain: [
        "Parameter generik <code>T</code> membuat envelope ini bisa membungkus satu objek, daftar, maupun <code>null</code> tanpa menulis ulang struct untuk tiap endpoint. Fungsi <code>fail</code> memakai <code>T = ()</code> sehingga error selalu mengirim <code>data</code> bernilai <code>null</code> dengan bentuk field yang tetap sama.",
        `<b>Keluaran:</b><pre style="margin:6px 0 0;white-space:pre-wrap">{"success":true,"message":"OK","data":[{"id":1,"name":"Kopi"}]}
{"success":false,"message":"Product not found","data":null}</pre>`,
        "Kedua bentuk di atas punya tiga field yang selalu ada, sehingga client cukup memeriksa <code>success</code> sebelum membaca <code>data</code>. Bentuk error inilah yang akan dipakai konsisten oleh seluruh endpoint sample project, termasuk validasi gagal dan record tidak ditemukan."
      ]
    },
    {
      type: "text",
      html: "<h3>Aturan penamaan JSON</h3><p>Aturan penamaan harus diputuskan sekali di awal proyek, bukan per endpoint. Campuran <code>camelCase</code> dan <code>snake_case</code> dalam satu API adalah sumber bug client yang paling menyebalkan dan paling mudah dihindari.</p><table><thead><tr><th>Aturan</th><th>Contoh</th><th>Alasan</th></tr></thead><tbody><tr><td><code>snake_case</code> untuk semua field</td><td><code>created_at</code></td><td>selaras dengan Rust dan kolom MariaDB</td></tr><tr><td><code>camelCase</code> hanya bila klien menuntut</td><td><code>createdAt</code></td><td>pilih satu gaya, jangan dicampur</td></tr><tr><td>Field gagal tetap dikirim sebagai <code>null</code></td><td><code>\"data\":null</code></td><td>klien tahu field itu ada</td></tr><tr><td>Tanggal selalu ISO 8601</td><td><code>2026-12-05T10:00:00</code></td><td>mudah diparse lintas bahasa</td></tr><tr><td>Uang sebagai desimal, bukan <code>f64</code></td><td><code>15000.50</code></td><td>tanpa pembulatan</td></tr></tbody></table><p>Tambahan yang tak kalah penting: jangan pernah mengirim field yang tidak dideklarasikan. Serde hanya memetakan field yang ada di struct, dan itulah pertahanan pertama terhadap <i>mass assignment</i> — serangan yang mengubah field seperti <code>role</code> hanya karena client ikut mengirimnya.</p>"
    },
    {
      type: "text",
      html: "<h3>Lab</h3><p>Uji kontrak DTO langsung ke sample project: kirim permintaan registrasi yang lengkap, lalu amati bentuk response-nya. Setelah itu kirim lagi tanpa field <code>email</code> untuk memastikan request ditolak dengan status <code>400</code>.</p>"
    },
    {
      type: "example",
      title: "Contoh — Lab",
      lang: "bash",
      output: false,
      code: `curl -s -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Budi","email":"budi@example.com","password":"rahasia123"}'`,
      explain: [
        "Header <code>Content-Type: application/json</code> memberi tahu Axum bahwa body berupa JSON sehingga extractor <code>Json&lt;T&gt;</code> bisa memprosesnya; tanpa header itu permintaan akan ditolak sebelum mencapai handler.",
        "<b>Keluaran:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">{\"success\":true,\"message\":\"User registered\",\"data\":{\"id\":7,\"name\":\"Budi\",\"email\":\"budi@example.com\",\"role\":\"user\"}}</pre>",
        "Keluaran di atas memperlihatkan tiga hal sekaligus: envelope konsisten, field <code>password</code> yang tidak ikut terkirim, serta nama field <code>snake_case</code> sesuai aturan tabel. Coba kirim permintaan yang sama tanpa <code>email</code> untuk melihat bentuk error validasinya."
      ]
    },
    {
      type: "warn",
      title: "Kesalahan umum",
      text: "<ul><li>Meng-<code>Serialize</code> struct database langsung sehingga <code>password_hash</code> atau kolom internal ikut bocor ke client.</li><li>Mengirim angka uang sebagai <code>f64</code> sehingga nilai membulat tanpa disadari.</li><li>Mengabaikan field <code>Option</code> pada update — client mengirim <code>null</code> lalu data terhapus tanpa sengaja.</li><li>Mencampur <code>camelCase</code> dan <code>snake_case</code> di endpoint yang berbeda sehingga client harus menulis logika ganda.</li><li>Lupa <code>#[serde(default)]</code> pada field baru sehingga client lama mendadak menerima error <code>400</code>.</li><li>Menyusun JSON dengan <code>format!</code> — selalu lewat Serde agar escaping dan format tipe data benar.</li></ul>"
    },
    {
      type: "text",
      html: "<h3>Latihan</h3><ol><li>Sebutkan tiga struct yang harus dipisahkan untuk entitas user beserta tugasnya masing-masing.</li><li>Tulis struct <code>CategoryResponse</code> dengan field <code>id</code>, <code>name</code>, dan <code>created_at</code> lalu cetak JSON-nya.</li><li>Apa yang terjadi bila JSON request tidak memuat field bertipe <code>String</code> biasa? Bandingkan dengan field <code>Option&lt;String&gt;</code>.</li><li>Jelaskan kenapa <code>15000.50</code> tidak boleh disimpan sebagai <code>f64</code>.</li><li>Kirim <code>curl</code> registrasi tanpa field <code>email</code> dan catat status code serta isi <code>message</code>-nya.</li></ol>"
    },
    {
      type: "vocab",
      items: [
        [
          "<b>DTO</b>",
          "Data Transfer Object: struct khusus kontrak request atau response API."
        ],
        [
          "<b>Serde</b>",
          "Crate Rust untuk serialisasi dan deserialisasi data."
        ],
        [
          "<b>Serialize</b>",
          "Proses mengubah struct Rust menjadi format JSON."
        ],
        [
          "<b>Deserialize</b>",
          "Proses mengubah JSON menjadi struct Rust."
        ],
        [
          "<b>Option&lt;T&gt;</b>",
          "Tipe yang menandai sebuah field boleh tidak ada (<code>None</code>)."
        ],
        [
          "<b>Response envelope</b>",
          "Bungkusan standar <code>success</code>, <code>message</code>, dan <code>data</code> pada semua response."
        ],
        [
          "<b>Mass assignment</b>",
          "Serangan mengubah field terlarang hanya karena ikut dikirim client."
        ]
      ]
    }
  ],
  recap: [
    "Pisahkan model database, DTO request, dan DTO response; jangan pernah memakai satu struct untuk ketiganya.",
    "<code>Serialize</code> mengubah struct ke JSON, <code>Deserialize</code> mengubah JSON ke struct.",
    "<code>rename</code>, <code>rename_all</code>, <code>default</code>, dan <code>skip_serializing</code> mengatur bentuk JSON tanpa mengubah struct.",
    "<code>Option&lt;T&gt;</code> menandai field opsional: tidak dikirim dan <code>null</code> sama-sama menjadi <code>None</code>.",
    "<code>chrono</code> menangani tanggal ISO 8601, <code>rust_decimal</code> menangani uang tanpa pembulatan.",
    "Response envelope <code>success</code> + <code>message</code> + <code>data</code> membuat sukses dan gagal seragam.",
    "Penamaan JSON diputuskan sekali untuk seluruh API dan diterapkan tanpa kecuali."
  ]
});
