/* ============================================================
   Pelajaran Testing & Dokumentasi — Testing REST API
   Sumber: materi/rustrestapi/13-testing-rest-api.md (dihasilkan tools/md2content.js)
   ============================================================ */
'use strict';

window.RUSTAPI_LESSONS = window.RUSTAPI_LESSONS || [];

window.RUSTAPI_LESSONS.push({
  id: "testing-rest-api",
  title: "Testing REST API",
  chapter: "Testing & Dokumentasi",
  duration: "15 menit",
  intro: [
    "Menulis API tanpa test itu seperti membangun jembatan tanpa menghitung beban: hari ini lewat, minggu depan runtuh tanpa peringatan. Test mengubah ketakutan itu menjadi daftar periksa yang bisa kamu jalankan kapan saja dalam hitungan detik. Pelajaran ini kita susun dua lapis: unit test untuk logika murni, lalu integration test yang benar-benar mengirim request ke router Axum.",
    "Bagian paling murah untuk dites adalah fungsi murni: masukannya jelas, keluarannya bisa dibandingkan, dan tidak butuh server maupun database. Di sample project, validasi DTO dan perhitungan seperti normalisasi pagination dipisah dari handler supaya bisa diuji langsung. Cukup jalankan <code>cargo test</code> — test unit berjalan lebih dulu dan berhenti lebih dulu kalau ada yang gagal."
  ],
  objectives: [
    "Menulis unit test dengan <code>#[test]</code> dan menjalankannya lewat <code>cargo test</code>.",
    "Menulis test asinkron dengan <code>#[tokio::test]</code> untuk logika yang butuh I/O.",
    "Menguji validasi dan business logic tanpa menjalankan HTTP server.",
    "Membuat integration test di folder <code>tests/</code> yang mengirim request ke router Axum memakai <code>tower::ServiceExt::oneshot</code>.",
    "Menyiapkan database khusus testing, menjalankan migration, dan membersihkan data antar test.",
    "Menyusun skenario sukses dan gagal: register, login, otorisasi, CRUD, pagination, transaksi order, dan payload kosong.",
    "Memakai fake/mock dependency dan mengenal testcontainers untuk MariaDB sementara."
  ],
  sections: [
    {
      type: "tip",
      title: "Prasyarat pelajaran",
      text: "<p>Pelajaran 7 (CRUD REST API), Pelajaran 9 (Validasi &amp; Error Handling), Pelajaran 11 (Authentication &amp; Authorization), sudah bisa menjalankan <code>cargo build</code> pada sample project</p>"
    },
    {
      type: "text",
      html: "<h3>Cerita pembuka: jaring pengaman sebelum deploy</h3><p>Sample project sudah menyediakan dua tempat test: modul <code>#[cfg(test)]</code> di dalam file untuk unit test, dan folder <code>tests/</code> untuk integration test yang memakai database testing terpisah.</p><table><thead><tr><th>Jenis test</th><th>Apa yang diuji</th><th>Butuh server?</th><th>Butuh database?</th></tr></thead><tbody><tr><td>Unit</td><td>Fungsi murni, validasi, perhitungan</td><td>Tidak</td><td>Tidak</td></tr><tr><td>Integration</td><td>Handler, routing, extractor, query</td><td>Tidak, cukup router</td><td>Ya</td></tr><tr><td>E2E</td><td>API berjalan sungguhan + client asli</td><td>Ya</td><td>Ya</td></tr></tbody></table><p>Kita mulai dari yang paling murah: unit test berjalan dalam milidetik dan memberi tahu persis baris mana yang rusak.</p>"
    },
    {
      type: "text",
      html: "<h3>Unit test untuk validasi &amp; business logic</h3>"
    },
    {
      type: "example",
      title: "Contoh — Unit test untuk validasi & business logic",
      lang: "rust",
      output: false,
      code: `#[cfg(test)]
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
}`,
      explain: [
        "Setiap <code>#[test]</code> berdiri sendiri: <code>assert!</code> mengecek syarat, dan kalau syaratnya tidak terpenuhi test langsung gagal lengkap dengan nama fungsi yang bermasalah.",
        `<b>Keluaran:</b><pre style="margin:6px 0 0;white-space:pre-wrap">running 4 tests
tests::password_kosong_ditolak ... ok
tests::password_terlalu_pendek_ditolak ... ok
tests::password_sah_diterima ... ok
tests::limit_pagination_dinormalisasi ... ok

test result: ok. 4 passed; 0 failed; 0 ignored; 0 measured; 0 filtered out</pre>`,
        "Angka <code>4 passed; 0 failed</code> adalah definisi \"hijau\" — hanya angka itulah yang boleh kamu jadikan syarat merge ke branch utama."
      ]
    },
    {
      type: "text",
      html: "<h3>Async test dengan #[tokio::test]</h3><p>Sebagian fungsi di sample project berjalan asinkron — misalnya koneksi database dan readiness check — sehingga test-nya pun harus asinkron. Atribut <code>#[tokio::test]</code> membungkus tubuh fungsi dalam runtime Tokio sehingga kamu boleh memakai <code>await</code> di dalamnya.</p>"
    },
    {
      type: "example",
      title: "Contoh — Async test dengan #[tokio::test]",
      lang: "toml",
      output: false,
      code: `[dev-dependencies]
tokio = { version = "1", features = ["macros", "rt-multi-thread"] }`,
      explain: [
        "<code>[dev-dependencies]</code> hanya ikut dikompilasi saat menjalankan test, tidak menambah ukuran binary produksi sama sekali."
      ]
    },
    {
      type: "example",
      title: "Contoh — Async test dengan #[tokio::test]",
      lang: "rust",
      output: false,
      code: `#[tokio::test]
async fn readiness_gagal_ketika_database_tidak_bisa_dihubungi() {
    let url = "mariadb://app_user:salah@127.0.0.1:3306/appdb_test";
    let pool = sqlx::MySqlPool::connect(url).await;

    assert!(pool.is_err(), "koneksi ke port mati harus mengembalikan error");
}`,
      explain: [
        "Fungsi ini memang menunggu koneksi gagal — tanpa runtime Tokio, <code>await</code> di baris itu tidak akan bisa dikompilasi. Assert <code>is_err()</code> memastikan aplikasi tidak pernah menganggap database hidup padahal sebenarnya tidak.",
        `<b>Keluaran:</b><pre style="margin:6px 0 0;white-space:pre-wrap">test readiness_gagal_ketika_database_tidak_bisa_dihubungi ... ok

test result: ok. 1 passed; 0 failed</pre>`,
        "Tanpa <code>#[tokio::test]</code>, kode <code>await</code> akan menghasilkan error kompilasi <code>await is only allowed inside async functions</code> — tanda pasti bahwa test-nya belum dibungkus runtime."
      ]
    },
    {
      type: "text",
      html: "<h3>Integration test: memanggil router tanpa server</h3><p>Integration test hidup di folder <code>tests/</code> dan dianggap crate terpisah oleh Cargo. Kita tidak perlu membuka port: <code>tower::ServiceExt::oneshot</code> mengirim request langsung ke objek <code>Router</code> dan mengembalikan response seolah-olah ada server sungguhan.</p>"
    },
    {
      type: "example",
      title: "Contoh — Integration test: memanggil router tanpa server",
      lang: "rust",
      output: false,
      code: `// tests/api.rs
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
}`,
      explain: [
        "<code>oneshot</code> memakai service sekali lalu memakainya, jadi setiap test membuat <code>Router</code> baru — persis seperti perilaku server yang memproses request independen.",
        `<b>Keluaran:</b><pre style="margin:6px 0 0;white-space:pre-wrap">test health_mengembalikan_ok ... ok
test profile_tanpa_token_ditolak ... ok

test result: ok. 2 passed; 0 failed</pre>`,
        "Kedua skenario memakai router yang sama persis dengan produksi, sehingga urutan middleware, extractor auth, dan handler ikut teruji tanpa membuka port 8080."
      ]
    },
    {
      type: "text",
      html: "<h3>Database khusus testing &amp; migration</h3><p>Test tidak boleh menyentuh database dev: satu <code>DELETE</code> yang salah bisa menghapus data latihanmu. Siapkan database terpisah <code>appdb_test</code> dan jalankan migration di sana sebelum test pertama berjalan.</p>"
    },
    {
      type: "example",
      title: "Contoh — Database khusus testing & migration",
      lang: "bash",
      output: false,
      code: `# database khusus test — terpisah dari appdb yang dipakai development
export DATABASE_URL_TEST=mariadb://app_user:rahasia-kuat@localhost:3306/appdb_test
sqlx migrate run --database-url "$DATABASE_URL_TEST"`,
      explain: [
        "Perintah <code>sqlx migrate run</code> menerapkan seluruh file migrasi yang belum jalan, sehingga skema test selalu sama dengan skema produksi dari sisi struktur.",
        `<b>Keluaran:</b><pre style="margin:6px 0 0;white-space:pre-wrap">applied 8 migrations to appdb_test in 12ms
database is up to date</pre>`,
        "Dalam kode test, URL ini dibaca dari environment dengan fallback aman supaya test tidak pernah menyentuh URL produksi:"
      ]
    },
    {
      type: "example",
      title: "Contoh — Database khusus testing & migration",
      lang: "rust",
      output: false,
      code: `fn test_pool() -> sqlx::MySqlPool {
    let url = std::env::var("DATABASE_URL_TEST")
        .expect("set DATABASE_URL_TEST sebelum menjalankan test");
    sqlx::MySqlPool::connect_lazy(&url).unwrap()
}`,
      explain: [
        "<code>connect_lazy</code> tidak membuka koneksi saat dibuat, jadi test yang tidak memakai database tidak ikut menunggu MariaDB hidup."
      ]
    },
    {
      type: "text",
      html: "<h3>Isolation &amp; pembersihan data antar test</h3><p>Kalau test A menyisipkan product dan test B mengharapkan daftar kosong, hasilnya akan saling menyalahkan. Karena itu tiap test mengembalikan database ke keadaan bersih di awal — bukan di akhir, supaya kegagalan di tengah test pun tidak meninggalkan bekas.</p>"
    },
    {
      type: "example",
      title: "Contoh — Isolation & pembersihan data antar test",
      lang: "rust",
      output: false,
      code: `pub async fn clean(pool: &sqlx::MySqlPool) {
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
}`,
      explain: [
        "Urutan <code>DELETE</code> mengikuti relasi: data anak dihapus sebelum data induknya. Reset <code>AUTO_INCREMENT</code> membuat id selalu mulai dari 1 sehingga assert terhadap id menjadi deterministik.",
        `<b>Keluaran:</b><pre style="margin:6px 0 0;white-space:pre-wrap">test buat_lalu_hapus_product ... ok
test id_mulai_dari_satu ... ok

test result: ok. 2 passed; 0 failed</pre>`,
        "Prinsipnya sederhana: setiap test mengatur sendiri datanya (disebut <i>given</i>), melakukan aksi (<i>when</i>), lalu memeriksa hasilnya (<i>then</i>), tanpa mengharapkan test lain sudah berjalan sebelum dirinya."
      ]
    },
    {
      type: "text",
      html: "<h3>Skenario sukses &amp; gagal</h3><p>Test yang hanya memeriksa jalur bahagia memberi rasa aman palsu. Sertakan selalu pasangan skenario gagal untuk setiap fitur — table berikut adalah checklist minimum sample project.</p><table><thead><tr><th>#</th><th>Skenario</th><th>Ekspektasi status</th></tr></thead><tbody><tr><td>1</td><td>Register dengan data valid</td><td><code>201 Created</code></td></tr><tr><td>2</td><td>Register dengan email duplikat</td><td><code>409 Conflict</code></td></tr><tr><td>3</td><td>Login dengan password benar</td><td><code>200 OK</code> + token</td></tr><tr><td>4</td><td>Login dengan password salah</td><td><code>401 Unauthorized</code></td></tr><tr><td>5</td><td><code>GET /api/profile</code> tanpa token</td><td><code>401 Unauthorized</code></td></tr><tr><td>6</td><td>Role <code>user</code> membuka <code>GET /api/users</code></td><td><code>403 Forbidden</code></td></tr><tr><td>7</td><td>CRUD product: buat, ubah, hapus</td><td><code>201</code>, <code>200</code>, <code>204</code></td></tr><tr><td>8</td><td>Pagination <code>?page=2&amp;limit=2</code></td><td>array + meta</td></tr><tr><td>9</td><td>Order melebihi stok</td><td><code>409 Conflict</code></td></tr><tr><td>10</td><td>Payload kosong <code>{}</code></td><td><code>400 Bad Request</code></td></tr></tbody></table><p>Untuk payload kosong, pastikan response-nya menjelaskan field mana yang bermasalah supaya client bisa menampilkan pesan yang benar:</p>"
    },
    {
      type: "example",
      title: "Contoh — Skenario sukses & gagal",
      lang: "json",
      output: false,
      code: `{
  "error": "bad request",
  "detail": "name wajib diisi, password minimal 8 karakter"
}`,
      explain: [
        "Response yang deskriptif membuat test skenario 10 cukup mengecek status <code>400</code> plus keberadaan field <code>detail</code>, tanpa harus mencocokkan seluruh teks pesan yang bisa berubah kapan saja."
      ]
    },
    {
      type: "text",
      html: "<h3>Mock/fake dependency &amp; testcontainers</h3><p>Kadang dependency terlalu berat untuk test: hashing lambat, API eksternal berbayar, atau database belum hidup. Pola <i>fake</i> mengganti implementasi asli dengan versi ringan yang berperilaku sama di mata pemanggil.</p>"
    },
    {
      type: "example",
      title: "Contoh — Mock/fake dependency & testcontainers",
      lang: "rust",
      output: false,
      code: `pub trait UserRepo: Send + Sync {
    fn find_by_email(&self, email: &str) -> Option<UserRow>;
}

pub struct FakeUserRepo {
    pub users: Vec<UserRow>,
}

impl UserRepo for FakeUserRepo {
    fn find_by_email(&self, email: &str) -> Option<UserRow> {
        self.users.iter().find(|u| u.email == email).cloned()
    }
}`,
      explain: [
        "Service login cukup menerima <code>Box&lt;dyn UserRepo&gt;</code> — saat development ia memakai implementasi SQLx, saat test ia memakai <code>FakeUserRepo</code> yang isinya sudah kamu tentukan di dalam test."
      ]
    },
    {
      type: "example",
      title: "Contoh — Mock/fake dependency & testcontainers",
      lang: "toml",
      output: false,
      code: `[dev-dependencies]
testcontainers = "0.23"`,
      explain: [
        "Kalau kamu butuh MariaDB sungguhan tapi tidak ingin tergantung database yang sudah terpasang, <code>testcontainers</code> menjalankan kontainer MariaDB sementara selama test berjalan lalu membuangnya otomatis — cocok untuk CI yang dimulai dari keadaan kosong."
      ]
    },
    {
      type: "text",
      html: "<h3>Lab: jalankan seluruh test</h3><p>Sample project menyertakan unit test dan integration test. Jalankan semuanya, lalu filter hanya yang sedang kamu kerjakan.</p>"
    },
    {
      type: "example",
      title: "Contoh — Lab: jalankan seluruh test",
      lang: "bash",
      output: false,
      code: `cd examples/rust-restapi-podman
cargo test`,
      explain: [
        "Pastikan MariaDB lewat Podman sudah hidup terlebih dulu karena integration test membaca <code>DATABASE_URL_TEST</code>."
      ]
    },
    {
      type: "example",
      title: "Contoh — Lab: jalankan seluruh test",
      lang: "bash",
      output: false,
      code: `cd examples/rust-restapi-podman && podman compose up --build -d
curl -s http://localhost:8080/api/health`,
      explain: [
        "Setelah server sehat, kembali ke perintah test dan amati hasilnya — satu angka <code>failed</code> pun harus langsung kamu perbaiki sebelum lanjut menulis fitur baru."
      ]
    },
    {
      type: "example",
      title: "Contoh — Lab: jalankan seluruh test",
      lang: "bash",
      output: false,
      code: `cargo test                 # semua test
cargo test password         # hanya test yang namanya mengandung "password"
cargo test -- --nocapture   # tampilkan output println! di dalam test`,
      explain: [
        "Filter nama memakai substring, jadi <code>cargo test register</code> sudah cukup untuk menguji seluruh skenario registrasi saat kamu sedang memperbaikinya.",
        `<b>Keluaran:</b><pre style="margin:6px 0 0;white-space:pre-wrap">running 24 tests
tests::password_sah_diterima ... ok
tests::limit_pagination_dinormalisasi ... ok
api::health_mengembalikan_ok ... ok
api::profile_tanpa_token_ditolak ... ok
api::register_duplikat_ditolak ... ok

test result: ok. 24 passed; 0 failed; 0 ignored; 0 measured; 0 filtered out</pre>`,
        "Jalankan test lagi sekarang juga — test yang deterministik akan menghasilkan angka yang sama persis setiap kali, dan itulah tanda test-mu sudah bisa diandalkan."
      ]
    },
    {
      type: "warn",
      title: "Kesalahan umum",
      text: "<ul><li>Menjalankan test integration pada database dev — satu <code>DELETE</code> bisa menghapus data latihanmu.</li><li>Tidak membersihkan data antar test sehingga hasil test berubah tergantung urutan berjalan.</li><li>Hanya menulis skenario sukses — bug paling mahal justru ada di jalur gagal.</li><li>Mengandalkan id hasil auto increment dari test sebelumnya — selalu siapkan data sendiri di tiap test.</li><li>Membandingkan pesan error utuh ke pesan user — pesan bisa berubah tanpa mengubah perilaku.</li><li>Menulis <code>#[test]</code> biasa untuk fungsi yang memakai <code>await</code> sehingga gagal kompilasi.</li><li>Menganggap test hijau sekali cukup — jalankan berulang untuk memastikan tidak ada test yang saling bergantung.</li></ul>"
    },
    {
      type: "text",
      html: "<h3>Latihan</h3><ol><li>Tulis 3 unit test baru untuk fungsi validasi email: format tidak valid, email terlalu panjang, dan email sah.</li><li>Buat integration test yang mengirim register dua kali dengan email sama lalu assert status <code>409</code>.</li><li>Tulis test yang membuka <code>GET /api/users</code> dengan token role <code>user</code> dan assert <code>403</code>.</li><li>Modifikasi <code>clean()</code> agar ikut mengosongkan tabel <code>inventory_movements</code> dan jalankan ulang <code>cargo test</code>.</li><li>Jalankan <code>cargo test</code> dua kali berturut-turut — kalau hasilnya berbeda, temukan test mana yang bergantung pada test lain.</li></ol>"
    },
    {
      type: "vocab",
      items: [
        [
          "<b>Unit test</b>",
          "Test fungsi kecil tanpa I/O eksternal."
        ],
        [
          "<b>Integration test</b>",
          "Test yang menggabungkan beberapa komponen, biasanya butuh database."
        ],
        [
          "<b><code>#[tokio::test]</code></b>",
          "Atribut yang menjalankan test asinkron di dalam runtime Tokio."
        ],
        [
          "<b><code>oneshot</code></b>",
          "Cara mengirim satu request langsung ke service/router tanpa server."
        ],
        [
          "<b>Isolation</b>",
          "Kondisi test tidak saling mempengaruhi hasil satu sama lain."
        ],
        [
          "<b>Migration</b>",
          "Berkas berurutan yang mendefinisikan perubahan skema database."
        ],
        [
          "<b>Fake / mock</b>",
          "Pengganti ringan dependency asli untuk keperluan test."
        ],
        [
          "<b>Testcontainers</b>",
          "Alat menjalankan kontainer (mis. MariaDB) khusus selama test."
        ]
      ]
    }
  ],
  recap: [
    "Unit test (<code>#[test]</code>) menguji fungsi murni; test asinkron memakai <code>#[tokio::test]</code>.",
    "Integration test hidup di <code>tests/</code> dan mengirim request ke router lewat <code>tower::ServiceExt::oneshot</code>.",
    "Test tidak butuh port terbuka, tetapi tetap butuh router yang sama dengan produksi.",
    "Database test terpisah dari database dev, dengan migration yang dijalankan terlebih dulu.",
    "Bersihkan data di awal test dan urutkan penghapusan sesuai relasi foreign key.",
    "Selalu sediakan pasangan skenario sukses dan gagal untuk setiap endpoint.",
    "Fake repository memutus ketergantungan pada dependency berat; testcontainers menyediakan MariaDB sementara.",
    "<code>cargo test</code> adalah satu perintah untuk menjalankan semuanya, plus filter nama untuk fokus."
  ]
});
