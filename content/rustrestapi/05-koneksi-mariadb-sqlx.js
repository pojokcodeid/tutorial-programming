/* ============================================================
   Pelajaran Database & CRUD — Koneksi MariaDB dengan SQLx
   Sumber: materi/rustrestapi/05-koneksi-mariadb-sqlx.md (dihasilkan tools/md2content.js)
   ============================================================ */
'use strict';

window.RUSTAPI_LESSONS = window.RUSTAPI_LESSONS || [];

window.RUSTAPI_LESSONS.push({
  id: "koneksi-mariadb-sqlx",
  title: "Koneksi MariaDB dengan SQLx",
  chapter: "Database & CRUD",
  duration: "15 menit",
  intro: [
    "Membuka satu koneksi MariaDB untuk tiap request terdengar sederhana, tetapi biaya pembukaan koneksi begitu mahal sehingga API akan jatuh di bawah beban sedikit saja. Solusinya connection pool: segelintir koneksi dibuat sekali lalu dipakai bergiliran oleh semua request.",
    "Fitur SQLx diaktifkan lewat Cargo, dan pemilihan fitur menentukan driver mana serta tipe pendukung apa yang ikut terkombinasi. Untuk proyek ini kita hanya membutuhkan empat."
  ],
  objectives: [
    "Menambahkan SQLx dengan fitur <code>runtime-tokio</code>, <code>mysql</code>, <code>chrono</code>, dan <code>migrate</code>.",
    "Membuat <code>MySqlPool</code> saat startup beserta pengaturan <code>max_connections</code>, <code>min_connections</code>, dan timeout.",
    "Menyimpan connection pool ke dalam application state Axum.",
    "Menjalankan query dengan <code>query</code> dan <code>query_as</code> memakai bind parameter.",
    "Membedakan <code>fetch_one</code>, <code>fetch_optional</code>, <code>fetch_all</code>, dan <code>execute</code>.",
    "Memetakan baris database ke struct dengan derive <code>FromRow</code>.",
    "Menjelaskan perbedaan query runtime dan compile-time checked macro.",
    "Menangani record tidak ditemukan serta mencegah SQL injection."
  ],
  sections: [
    {
      type: "tip",
      title: "Prasyarat pelajaran",
      text: "<p>Pelajaran 4 (DTO &amp; Serde), dasar SQL (SELECT, INSERT, UPDATE, DELETE), dan MariaDB berjalan lewat Podman dari Pelajaran 1</p>"
    },
    {
      type: "text",
      html: "<h3>Koneksi yang dipakai bergiliran</h3><p>SQLx adalah driver async yang dirancang untuk pola itu. Ia berbicara langsung SQL tanpa lapisan query builder, berjalan di atas Tokio, dan menyediakan pool bawaan — persis kebutuhan sample project yang menghubungkan Axum ke MariaDB.</p><table><thead><tr><th>Library</th><th>Karakteristik</th></tr></thead><tbody><tr><td><b>SQLx</b></td><td>Async murni, SQL ditulis apa adanya, pool bawaan</td></tr><tr><td>Diesel</td><td>Query dicek saat kompilasi, query builder, ekosistem matang</td></tr><tr><td>Sea-ORM</td><td>Lapisan ORM modern dengan query builder dan migrasi</td></tr></tbody></table><p>SQLx kita pilih karena transparan: setiap SQL yang kamu tulis adalah SQL yang benar-benar dijalankan MariaDB, sehingga kamu tetap belajar membaca dan menulis query, bukan hanya memanggil metode ORM.</p>"
    },
    {
      type: "text",
      html: "<h3>Menambahkan SQLx ke proyek</h3>"
    },
    {
      type: "example",
      title: "Contoh — Menambahkan SQLx ke proyek",
      lang: "toml",
      output: false,
      code: `[dependencies]
sqlx = { version = "0.8", features = ["runtime-tokio", "mysql", "chrono", "migrate"] }`,
      explain: [
        "Fitur <code>runtime-tokio</code> mengikat SQLx ke runtime yang kita pakai, <code>mysql</code> mengaktifkan driver yang juga dipakai untuk MariaDB, <code>chrono</code> membuat tipe tanggal Serde dikenali, dan <code>migrate</code> menyiapkan fitur migration yang baru kita pakai di Pelajaran 6.",
        "Bila kebutuhan berubah — misalnya menambah dukungan TLS atau tipe JSON — cukup tambahkan fiturnya di baris yang sama tanpa mengganti nama crate."
      ]
    },
    {
      type: "example",
      title: "Contoh — Menambahkan SQLx ke proyek",
      lang: "bash",
      output: false,
      code: `cargo add sqlx --features runtime-tokio,mysql,chrono,migrate
cargo check`,
      explain: [
        "Perintah <code>cargo add</code> adalah cara singkat menambahkan dependency beserta fiturnya tanpa mengetik versi secara manual. Setelah itu <code>cargo check</code> memastikan seluruh fitur terunduh dan kompilasi bersih sebelum kita menulis kode koneksi.",
        `<b>Keluaran:</b><pre style="margin:6px 0 0;white-space:pre-wrap">    Updating crates.io index
     Adding sqlx v0.8.2 to dependencies</pre>`,
        "Bila muncul pesan bahwa versi tidak ditemukan, hapus angka versi dan biarkan <code>cargo add</code> memilih versi terbaru yang kompatibel. Selanjutnya <code>Cargo.lock</code> akan mengunci hasilnya supaya build di container identik dengan build di mesinmu."
      ]
    },
    {
      type: "text",
      html: "<h3>MySqlPool dibuat saat startup</h3><p>Pool dibuat tepat sekali saat aplikasi mulai berjalan, bukan di dalam handler. Dengan begitu kegagalan koneksi diketahui sejak awal, dan seluruh request berikutnya tinggal meminjam koneksi yang sudah tersedia.</p>"
    },
    {
      type: "example",
      title: "Contoh — MySqlPool dibuat saat startup",
      lang: "rust",
      output: false,
      code: `use sqlx::mysql::{MySqlPool, MySqlPoolOptions};

pub async fn create_pool(database_url: &str) -> Result<MySqlPool, sqlx::Error> {
    MySqlPoolOptions::new()
        .max_connections(10)
        .min_connections(2)
        .acquire_timeout(std::time::Duration::from_secs(3))
        .connect(database_url)
        .await
}`,
      explain: [
        "<code>max_connections</code> membatasi jumlah koneksi agar MariaDB tidak kewalahan saat trafik naik, <code>min_connections</code> menjaga sebagian koneksi tetap hangat, dan <code>acquire_timeout</code> memastikan request tidak menunggu koneksi tanpa batas. Nilai awal yang wajar untuk aplikasi kecil adalah 10 koneksi dengan timeout 3 detik.",
        "Karena <code>connect</code> bersifat async, fungsi ini di-<code>await</code> di dalam <code>main</code> sebelum router disusun. Bila kredensial salah atau database mati, aplikasi berhenti dengan pesan jelas sejak awal — bukan baru gagal ketika request pertama masuk."
      ]
    },
    {
      type: "text",
      html: "<h3>Pool disimpan di State Axum</h3><p>Pool harus tersedia di setiap handler, dan cara paling bersih di Axum adalah menaruhnya sebagai application state. Axum menyalin state ini ke tiap request, sehingga semua handler meminjam koneksi dari pool yang sama.</p>"
    },
    {
      type: "example",
      title: "Contoh — Pool disimpan di State Axum",
      lang: "rust",
      output: false,
      code: `use axum::{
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
}`,
      explain: [
        "Extractor <code>State&lt;MySqlPool&gt;</code> menarik pool dari state yang didaftarkan lewat <code>with_state</code>, jadi handler tidak perlu menerima konfigurasi apa pun secara manual. Endpoint <code>/api/ready</code> memakai <code>SELECT 1</code> sebagai ping paling murah dan membalas <code>503 Service Unavailable</code> begitu database tidak terjangkau.",
        "Perhatikan pemisahannya dengan <code>/api/health</code>: health hanya membuktikan proses hidup dan tidak menyentuh database, sedangkan ready membuktikan kesiapan melayani trafik nyata. Pemisahan ini yang membuat orchestrator container bisa memutuskan kapan API layak menerima request."
      ]
    },
    {
      type: "text",
      html: "<h3>query, query_as, dan bind parameter</h3><p>Paling dasar dari SQLx adalah <code>query()</code> yang menerima string SQL lalu diikuti <code>bind()</code> untuk setiap parameter. SQL dan nilai dikirim terpisah, itulah alasan pola ini sekaligus aman dari SQL injection.</p>"
    },
    {
      type: "example",
      title: "Contoh — query, query_as, dan bind parameter",
      lang: "rust",
      output: false,
      code: `use sqlx::{MySqlPool, Row};

pub async fn cari_email(pool: &MySqlPool, email: &str) -> Result<Option<String>, sqlx::Error> {
    let baris = sqlx::query("SELECT id, name FROM users WHERE email = ?")
        .bind(email)
        .fetch_optional(pool)
        .await?;

    Ok(baris.map(|r| r.try_get::<String, _>("name").unwrap_or_default()))
}`,
      explain: [
        "Tanda <code>?</code> adalah placeholder parameter untuk driver MySQL; nilai sebenarnya dikirim lewat <code>.bind()</code> pada tahap terpisah sebagai prepared statement. <code>try_get</code> membaca kolom dari satu baris berdasarkan nama kolomnya dan mengembalikan <code>Result</code> bila tipe tidak cocok.",
        "<b>Keluaran:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">[sqlx] SELECT id, name FROM users WHERE email = ? — 1 row in 0.9 ms</pre>",
        "Dengan <code>RUST_LOG=sqlx::debug</code> kamu bisa melihat query persis seperti di atas, lengkap dengan placeholder yang belum diganti. Catatan ini sangat berguna untuk menemukan query ganda atau query tanpa index saat pelajaran optimasi nanti."
      ]
    },
    {
      type: "text",
      html: "<h3>fetch_one, fetch_optional, fetch_all, execute</h3><p>Empat metode pengambilan hasil dipilih berdasarkan apa yang diharapkan dari query. Memilih yang salah bukan sekadar gaya — <code>fetch_one</code> pada data yang kosong akan menghasilkan error, sementara <code>fetch_all</code> pada satu baris justru membuang memori.</p><table><thead><tr><th>Metode</th><th>Mengembalikan</th><th>Cocok untuk</th></tr></thead><tbody><tr><td><code>fetch_one</code></td><td>1 baris, <code>Err</code> bila kosong</td><td>SELECT dengan primary key yang pasti ada</td></tr><tr><td><code>fetch_optional</code></td><td><code>Option&lt;Row&gt;</code></td><td>data bisa tidak ada, misalnya untuk balasan 404</td></tr><tr><td><code>fetch_all</code></td><td><code>Vec&lt;Row&gt;</code></td><td>daftar seluruh user pada <code>GET /api/users</code></td></tr><tr><td><code>execute</code></td><td>jumlah baris terpengaruh</td><td>INSERT, UPDATE, dan DELETE</td></tr></tbody></table><p>Aturan pemilihannya sederhana: bila tidak ada jaminan baris ada, pakai <code>fetch_optional</code>; bila hasilnya daftar, pakai <code>fetch_all</code>; dan untuk operasi tulis yang tidak butuh hasil query, cukup <code>execute</code>. Pada UPDATE, periksa <code>rows_affected()</code> untuk mengetahui apakah id yang dituju benar-benar ada.</p>"
    },
    {
      type: "text",
      html: "<h3>Derive FromRow</h3><p>Membaca kolom satu per satu dengan <code>try_get</code> cepat jadi repetitif. Derive <code>FromRow</code> memetakan seluruh kolom ke field struct sekaligus, sehingga query dan tipe data kembali rapi.</p>"
    },
    {
      type: "example",
      title: "Contoh — Derive FromRow",
      lang: "rust",
      output: false,
      code: `use chrono::NaiveDateTime;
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
}`,
      explain: [
        "<code>query_as::&lt;_, UserRow&gt;</code> langsung mengembalikan <code>Vec&lt;UserRow&gt;</code> tanpa konversi manual. Pemetaan didasarkan pada nama, jadi kolom <code>created_at</code> harus cocok dengan field <code>created_at</code>; bila berbeda, gunakan alias SQL seperti <code>SELECT full_name AS name</code>.",
        "<code>UserRow</code> di sini adalah model database yang tadi kita sepakati tidak pernah di-<code>Serialize</code> langsung ke client. Hasilnya tetap diubah menjadi <code>UserResponse</code> sebelum keluar sebagai JSON, sebagaimana dibahas di Pelajaran 4."
      ]
    },
    {
      type: "text",
      html: "<h3>Query runtime vs compile-time checked macro</h3><p>SQLx punya dua mode: query runtime yang kita pakai, dan macro <code>query!</code> yang mengecek SQL saat kompilasi. Keduanya sah, tetapi kebutuhannya berbeda dan sample project sengaja memilih yang pertama.</p><table><thead><tr><th>Aspek</th><th><code>sqlx::query</code> (runtime)</th><th><code>sqlx::query!</code> (macro)</th></tr></thead><tbody><tr><td>Cek kebenaran query</td><td>saat runtime</td><td>saat kompilasi</td></tr><tr><td>Butuh <code>DATABASE_URL</code> saat build</td><td>tidak</td><td>ya</td></tr><tr><td>Query dinamis (kolom bertambah)</td><td>mudah</td><td>tidak memungkinkan</td></tr><tr><td>Dipakai sample project</td><td>ya</td><td>tidak</td></tr></tbody></table><p>Macro <code>query!</code> menghubungkan proses build ke database hidup, sehingga build image di container akan gagal bila database belum tersedia. Karena itu sample project memakai query runtime: migrasi tetap dijalankan terpisah di Pelajaran 6, dan build tetap bisa dilakukan tanpa koneksi database.</p>"
    },
    {
      type: "text",
      html: "<h3>SQL injection: larangan string concat</h3><p>SQL injection terjadi ketika input pengguna disisipkan langsung ke dalam string perintah SQL. Penyerang cukup mengirim nilai seperti <code>x' OR '1'='1</code> untuk mengubah arti query, dan seluruh lapisan aplikasi tidak akan menyadarinya.</p>"
    },
    {
      type: "example",
      title: "Contoh — SQL injection: larangan string concat",
      lang: "rust",
      output: false,
      code: `pub async fn cari_user(pool: &MySqlPool, email: &str) -> Result<(), sqlx::Error> {
    // BERBAHAYA: nilai input disisipkan langsung ke string SQL
    let sql = format!("SELECT * FROM users WHERE email = '{email}'");
    let _ = sqlx::query(&sql).fetch_all(pool).await?;

    // AMAN: nilai dikirim terpisah dari perintah SQL sebagai parameter
    let _ = sqlx::query("SELECT * FROM users WHERE email = ?")
        .bind(email)
        .fetch_all(pool)
        .await?;
    Ok(())
}`,
      explain: [
        "Contoh pertama membiarkan isi <code>email</code> ikut menyusun SQL, sedangkan contoh kedua mengirim <code>email</code> sebagai data yang tidak pernah dieksekusi oleh server.",
        "Prinsip yang sama berlaku untuk UPDATE, DELETE, dan ORDER BY — daftar kolom sortir harus berasal dari whitelist, bukan dari query string mentah yang dikirim client."
      ]
    },
    {
      type: "text",
      html: "<h3>CRUD users dan record tidak ditemukan</h3><p>Kombinasi semua materi tadi menghasilkan fungsi CRUD yang ringkas: baca berdasarkan id, simpan data baru, dan hapus. Perhatikan bagaimana <code>find_by_id</code> memakai <code>Option</code> karena sebuah id memang boleh tidak ada.</p>"
    },
    {
      type: "example",
      title: "Contoh — CRUD users dan record tidak ditemukan",
      lang: "rust",
      output: false,
      code: `pub async fn find_by_id(pool: &MySqlPool, id: i64) -> Result<Option<UserRow>, sqlx::Error> {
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
}`,
      explain: [
        "<code>last_insert_id()</code> mengembalikan id hasil INSERT sehingga handler bisa langsung membangun <code>UserResponse</code>, sedangkan <code>rows_affected()</code> memberi tahu apakah DELETE benar-benar mengenai satu baris. Bila hasilnya nol, berarti id tidak ada dan handler wajib membalas <code>404</code>.",
        "Handler yang memakai fungsi di atas membedakan tiga keadaan: data ketemu, data tidak ketemu, dan query gagal. Pembedaan ini penting supaya client tidak pernah menebak-nebak penyebab kegagalan dari isi pesan error."
      ]
    },
    {
      type: "example",
      title: "Contoh — CRUD users dan record tidak ditemukan",
      lang: "rust",
      output: false,
      code: `use axum::{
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
}`,
      explain: [
        "<code>Ok(None)</code> diterjemahkan menjadi <code>404 Not Found</code>, sementara <code>Err</code> dari database menjadi <code>500</code> tanpa satu pun detail SQL ikut terkirim. Detail error dicatat di log server lewat <code>eprintln!</code> — nanti diganti <code>tracing</code> pada Pelajaran 15 — supaya bisa diselidiki tanpa membocorkan apa pun ke client.",
        `<b>Keluaran:</b><pre style="margin:6px 0 0;white-space:pre-wrap">GET /api/users/999
HTTP/1.1 404 Not Found
{"success":false,"message":"User not found"}</pre>`,
        "Bentuk 404 di atas konsisten dengan envelope dari Pelajaran 4, jadi client cukup memeriksa <code>success</code> untuk menentukan langkah berikutnya. Pola tiga cabang match ini akan dipakai ulang pada seluruh endpoint users, products, categories, dan orders."
      ]
    },
    {
      type: "text",
      html: "<h3>Lab</h3><p>Jalankan stack sample project, lalu sentuh endpoint readiness yang mengecek koneksi pool ke MariaDB. Bila readiness menjawab <code>up</code>, berarti konfigurasi <code>DATABASE_URL</code>, pool, dan driver MySQL sudah bekerja sebagaimana mestinya.</p>"
    },
    {
      type: "example",
      title: "Contoh — Lab",
      lang: "bash",
      output: false,
      code: `cd examples/rust-restapi-podman && podman compose up --build -d
curl -s http://localhost:8080/api/ready
curl -s http://localhost:8080/api/health`,
      explain: [
        "Urutan perintahnya disengaja: bila <code>/api/ready</code> menjawab sedangkan <code>/api/health</code> juga hidup, masalah berada di aplikasi atau konfigurasi; bila readiness gagal, langsung periksa container database dan isi file <code>.env</code> terlebih dahulu.",
        `<b>Keluaran:</b><pre style="margin:6px 0 0;white-space:pre-wrap">{"database":"up"}
{"status":"ok"}</pre>`,
        "Untuk melihat query yang benar-benar dijalankan, jalankan ulang stack dengan <code>RUST_LOG=sqlx::debug</code> lalu panggil kembali <code>/api/ready</code>. Pesan log yang menampilkan placeholder <code>?</code> membuktikan seluruh parameter dikirim lewat bind, bukan disatukan ke dalam string SQL."
      ]
    },
    {
      type: "warn",
      title: "Kesalahan umum",
      text: "<ul><li>Membuka koneksi baru di dalam handler setiap request — pakai <code>MySqlPool</code> yang dibuat sekali saat startup.</li><li>Menyusun SQL dengan <code>format!</code> atau <code>format_args!</code> dari input client — selalu lewat bind parameter.</li><li>Memakai <code>fetch_one</code> pada data yang boleh tidak ada sehingga muncul error yang seharusnya menjadi <code>404</code>.</li><li>Mengirim pesan error database apa adanya ke client sehingga struktur tabel dan isi query bocor.</li><li>Menaruh <code>DATABASE_URL</code> dengan password di source code alih-alih file <code>.env</code>.</li><li>Lupa <code>acquire_timeout</code> sehingga request menunggu koneksi bebas tanpa batas waktu saat pool penuh.</li></ul>"
    },
    {
      type: "text",
      html: "<h3>Latihan</h3><ol><li>Sebutkan tiga pengaturan <code>MySqlPoolOptions</code> beserta fungsi masing-masing.</li><li>Apa bedanya <code>fetch_optional</code> dan <code>fetch_one</code>? Kapan kamu memakai tiap-tiapnya?</li><li>Tulis fungsi <code>update_user</code> yang mengembalikan <code>rows_affected()</code> untuk menandai id tidak ditemukan.</li><li>Jelaskan dalam 2 kalimat kenapa query runtime dipakai alih-alih macro <code>query!</code>.</li><li>Uji kegagalan database: hentikan container <code>db</code>, panggil <code>/api/ready</code>, lalu catat status code yang diterima.</li></ol>"
    },
    {
      type: "vocab",
      items: [
        [
          "<b>Connection pool</b>",
          "Kumpulan koneksi database yang dipakai bergiliran oleh banyak request."
        ],
        [
          "<b>MySqlPool</b>",
          "Tipe pool SQLx untuk database MySQL/MariaDB."
        ],
        [
          "<b>Bind parameter</b>",
          "Nilai yang dikirim terpisah dari SQL sebagai prepared statement."
        ],
        [
          "<b>fetch_one / fetch_optional / fetch_all</b>",
          "Metode mengambil satu, opsional, atau seluruh baris hasil query."
        ],
        [
          "<b>execute</b>",
          "Menjalankan INSERT/UPDATE/DELETE dan mengembalikan jumlah baris terpengaruh."
        ],
        [
          "<b>FromRow</b>",
          "Derive yang memetakan kolom hasil query ke field struct."
        ],
        [
          "<b>SQL injection</b>",
          "Serangan menyisipkan SQL lewat input yang disatukan ke string query."
        ]
      ]
    }
  ],
  recap: [
    "Connection pool dibuat sekali saat startup lalu dipakai bergiliran oleh semua request.",
    "Fitur SQLx yang dipakai: <code>runtime-tokio</code>, <code>mysql</code>, <code>chrono</code>, dan <code>migrate</code>.",
    "Pool disimpan di application state Axum dan diambil kembali dengan extractor <code>State&lt;T&gt;</code>.",
    "<code>query</code> untuk SQL mentah, <code>query_as</code> untuk pemetaan langsung ke struct, keduanya memakai bind parameter.",
    "<code>fetch_one</code>, <code>fetch_optional</code>, <code>fetch_all</code>, dan <code>execute</code> dipilih sesuai harapan hasil query.",
    "Derive <code>FromRow</code> memetakan kolom ke field berdasarkan nama.",
    "Query runtime dipilih agar build tidak bergantung pada database hidup.",
    "Record tidak ditemukan menjadi <code>404</code>, kegagalan database menjadi <code>500</code> tanpa detail internal."
  ]
});
