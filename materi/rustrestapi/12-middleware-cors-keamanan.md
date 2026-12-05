# Pelajaran 12 — Middleware, CORS & Keamanan API

> **Durasi:** ± 15 menit
> **Prasyarat:** Pelajaran 8 (Arsitektur Modular), Pelajaran 11 (Authentication & Authorization), paham dasar HTTP dan CORS

---

## Tujuan belajar

Setelah pelajaran ini kamu bisa:

- Menjelaskan konsep middleware/layer pada Axum dan Tower serta urutan pemasangannya.
- Menempelkan request ID unik dan mencatat method, path, status, serta durasi tiap request.
- Mengatur CORS: origin yang diizinkan, method, header, dan preflight.
- Membatasi waktu tunggu (timeout) dan ukuran body request.
- Menerapkan rate limiting sederhana pada endpoint login.
- Mencegah SQL injection dengan parameter binding dan mass assignment dengan DTO eksplisit.
- Menerapkan least privilege pada akun MariaDB, secret dari environment, dan log yang bersih dari data sensitif.

---

## Cerita pembuka: lapisan-lapisan di bawah setiap request

Kalau kamu membongkar sample project, request dari client tidak langsung mengenai handler: ia melewati serangkaian lapisan seperti gedung yang punya satpam, lobi, dan lift sebelum sampai ke ruangan kerja. Setiap lapisan punya tugas kecil — mencatat, membatasi, memverifikasi — dan semuanya dirangkai oleh Tower, mesin yang berada di balik Axum. Pelajaran ini kita pasang lapisan-lapisan yang wajib ada di API produksi.

Di Axum, lapisan dipasang dengan `.layer(...)` pada `Router`. Urutannya penting: lapisan yang dipasang paling akhir berada paling luar, sehingga ia yang pertama melihat request dan terakhir melihat response.

| Lapisan | Tugas | Contoh di sample project |
|---------|-------|--------------------------|
| Request ID | Menempelkan id unik tiap request | header `x-request-id` |
| Trace | Mencatat method, path, status, durasi | `tower_http::trace` |
| CORS | Mengizinkan origin tertentu | `tower_http::cors` |
| Timeout | Menolak request yang kelamaan | `tower_http::timeout` |
| Limit | Membatasi ukuran body | `DefaultBodyLimit` |
| Auth | Membaca token (Pelajaran 11) | extractor `AuthUser` |

Dengan urutan ini, request yang berasal dari origin ilegal atau body yang terlalu besar sudah ditolak sebelum menyentuh database — biaya paling murah adalah menolak di lapisan paling luar.

---

## Request ID & tracing request–response

Saat ada laporan "error tapi tidak tahu request yang mana", satu-satunya jalan adalah menelusuri dari satu titik awal. Request ID adalah titik awal itu: id unik yang menempel dari lapisan terluar sampai ke log aplikasi. Sample project menempelkan header `x-request-id` dan menyertakannya di setiap baris log request.

```rust
use axum::extract::Request;
use axum::middleware::{self, Next};
use axum::response::Response;

async fn request_id(req: Request, next: Next) -> Response {
    let id = req
        .headers()
        .get("x-request-id")
        .and_then(|v| v.to_str().ok())
        .map(str::to_owned)
        .unwrap_or_else(|| uuid::Uuid::new_v4().to_string());

    tracing::info!(request_id = %id, method = %req.method(), path = %req.uri().path(), "request masuk");
    let started = std::time::Instant::now();

    let value: axum::http::HeaderValue = id.parse().unwrap();
    let mut req = req;
    req.headers_mut().insert("x-request-id", value.clone());
    let mut res = next.run(req).await;

    res.headers_mut().insert("x-request-id", value);
    tracing::info!(
        request_id = %id,
        status = res.status().as_u16(),
        duration_ms = started.elapsed().as_millis(),
        "request selesai"
    );
    res
}
```

Middleware ini dijalankan untuk semua route, mencatat dua baris log saling terhubung lewat `request_id` yang sama, lalu meneruskan request ke lapisan berikutnya dengan `next.run(req)`.

```text
INFO request masuk    request_id=8f14e45f method=GET path=/api/products
INFO request selesai  request_id=8f14e45f status=200 duration_ms=7
```

Dua baris itu membuat kamu bisa mengukur durasi request dan menyaring semua log milik satu request hanya dengan satu nilai ID.

```rust
let app = Router::new()
    .merge(api_routes())
    .layer(middleware::from_fn(request_id))
    .layer(TraceLayer::new_for_http())
    .with_state(state);
```

Pemasangan `.layer()` dilakukan setelah semua route didaftarkan, supaya lapisan membungkus seluruh route termasuk route yang menolak request di awal.

---

## CORS: izinkan origin yang tepat

CORS (*Cross-Origin Resource Sharing*) adalah aturan browser yang melarang situs `A` membaca respons situs `B` tanpa izin. Tanpa konfigurasi CORS, frontend di `http://localhost:5173` tidak akan pernah bisa membaca respons API di `http://localhost:8080` meski request-nya sampai ke server.

```rust
use tower_http::cors::CorsLayer;

let cors = CorsLayer::new()
    .allow_origin([
        "http://localhost:5173".parse::<axum::http::HeaderValue>().unwrap(),
    ])
    .allow_methods([
        Method::GET, Method::POST, Method::PUT, Method::PATCH, Method::DELETE,
    ])
    .allow_headers([header::AUTHORIZATION, header::CONTENT_TYPE])
    .max_age(std::time::Duration::from_secs(600));
```

Daftar origin ditulis eksplisit per environment; jangan memakai `Any` di produksi karena siapa pun boleh membaca API-mu. `max_age` memberi tahu browser berapa lama hasil preflight boleh disimpan, sehingga browser tidak mengirim OPTIONS di setiap request.

```text
$ curl -i -X OPTIONS http://localhost:8080/api/products \
    -H 'Origin: http://localhost:5173' \
    -H 'Access-Control-Request-Method: POST'

HTTP/1.1 204 No Content
access-control-allow-origin: http://localhost:5173
access-control-allow-methods: GET,POST,PUT,PATCH,DELETE
access-control-allow-headers: authorization,content-type
```

OPTIONS adalah *preflight*: browser menanyakan dulu apakah POST dengan header `Authorization` diizinkan. Kalau server membalas `204` dengan header yang benar, baru request sesungguhnya dikirim.

---

## Timeout & batas ukuran body

Request yang menggantung dan body raksasa adalah dua cara termudah membuat API sehat jadi mati. Timeout memastikan handler tidak berjalan selamanya, sedangkan pembatas ukuran body menolak payload berlebihan sebelum ia dialokasikan penuh di memori.

```rust
use axum::extract::DefaultBodyLimit;
use tower_http::timeout::TimeoutLayer;

let app = Router::new()
    .merge(api_routes())
    .layer(TimeoutLayer::new(std::time::Duration::from_secs(10)))
    .layer(DefaultBodyLimit::max(1024 * 1024)) // 1 MiB
    .with_state(state);
```

`DefaultBodyLimit` berasal dari Axum dan berlaku untuk extractor seperti `Json`; alternatifnya `tower_http::limit::RequestBodyLimitLayer` yang membatasi langsung di lapisan transport untuk semua route.

```text
POST /api/products dengan body 2 MB
HTTP/1.1 413 Payload Too Large

GET /api/products yang menggantung lebih dari 10 detik
HTTP/1.1 504 Gateway Timeout
```

Client mendapat `413` atau `504` yang jelas, sementara server tetap punya memori dan koneksi bebas untuk melayani request lain.

---

## Rate limiting untuk login

Endpoint login adalah pintu masuk paling menarik bagi penyerang karena bisa dicoba ribuan kali. Rate limiting membatasi berapa percobaan diperbolehkan dalam satu jendela waktu untuk satu kombinasi email dan IP.

```rust
use std::collections::HashMap;
use std::sync::Mutex;
use std::time::{Duration, Instant};

pub struct LoginLimiter {
    hits: Mutex<HashMap<String, Vec<Instant>>>,
}

impl LoginLimiter {
    pub fn allow(&self, key: &str, max: u32, window: Duration) -> bool {
        let mut map = self.hits.lock().unwrap();
        let now = Instant::now();
        let list = map.entry(key.to_string()).or_default();
        list.retain(|t| now.duration_since(*t) < window);
        if list.len() as u32 >= max {
            return false;
        }
        list.push(now);
        true
    }
}
```

Kunci `key` dibuat dari email plus IP client, dan `retain` membuang catatan yang sudah lewat jendela waktu sehingga hitungan terus menyusut sendiri. Ketika `allow` mengembalikan `false`, handler login membalas `429 Too Many Requests` tanpa memeriksa password sama sekali.

```text
percobaan ke-1 sampai ke-5 : HTTP/1.1 401 Unauthorized
percobaan ke-6            : HTTP/1.1 429 Too Many Requests
```

Dengan menolak sebelum verifikasi password, biaya percobaan penyerang naik drastis sementara user yang lupa password tetap bisa mencoba lagi setelah jendela waktu habis. Untuk deployment multi-instance, pindahkan limiter ke Redis supaya hitungannya bersama antar pod.

---

## Security headers & error produksi

Response API juga butuh header pertahanan, dan pesan error harus tetap ramah tanpa membocorkan isi dapur. Pasang header keamanan di lapisan yang sama dengan request ID.

```rust
async fn security_headers(req: Request, next: Next) -> Response {
    let mut res = next.run(req).await;
    let h = res.headers_mut();
    h.insert("x-content-type-options", "nosniff".parse().unwrap());
    h.insert("x-frame-options", "DENY".parse().unwrap());
    h.insert("referrer-policy", "no-referrer".parse().unwrap());
    res
}
```

Header `nosniff` melarang browser menebak tipe konten, `DENY` melarang situs lain membingkai halamanmu, dan `no-referrer` menjaga URL tidak bocor ke pihak ketiga.

```text
HTTP/1.1 500 Internal Server Error
x-content-type-options: nosniff
x-frame-options: DENY
content-type: application/json
{"error":"internal server error","request_id":"8f14e45f"}
```

Kalau di development kamu memang butuh detail, tampilkan pesan panjang hanya ketika `APP_ENV=development`. Di produksi, cukup pesan generik plus `request_id` supaya user bisa melaporkan id yang sama dengan yang muncul di log server.

---

## SQL injection & mass assignment

SQL injection terjadi ketika string dari client digabung langsung ke query. Axum + SQLx memberi kita parameter binding yang membuat nilai client selalu diperlakukan sebagai data, bukan sebagai SQL.

```rust
// BERBAHAYA: string digabung langsung
let q = format!("SELECT id, email FROM users WHERE email = '{}'", email);

// AMAN: parameter binding
let user = sqlx::query_as::<_, (i64, String)>(
    "SELECT id, email FROM users WHERE email = ?",
)
.bind(&email)
.fetch_optional(&pool)
.await?;
```

`format!` menyisipkan apapun yang dikirim client ke dalam query, termasuk tanda kutip yang menutup string. Dengan `.bind()`, SQLx mengirim nilai terpisah dari perintah SQL sehingga tidak ada bagian input yang bisa berubah jadi sintaks.

```text
input : ' OR '1'='1
bind  : SELECT id, email FROM users WHERE email = ?   ← diperlakukan sebagai data
hasil : tidak ada baris yang cocok, login tetap gagal
```

Mass assignment adalah celah sejenis di level aplikasi: kalau DTO menerima semua field yang dikirim client, attacker bisa mengirim `role: "admin"` saat register. Solusinya adalah DTO yang eksplisit hanya memuat field yang memang boleh diisi client.

```rust
#[derive(Deserialize)]
pub struct CreateUser {
    pub name: String,
    pub email: String,
    pub password: String,
    // role sengaja TIDAK ikut di sini — client tidak bisa menentukan perannya
}
```

Field `role` yang tidak ada di DTO akan diabaikan serde saat deserialisasi, sehingga peran user selalu ditentukan server (default `user`) dan hanya admin yang bisa mengubahnya lewat endpoint khusus.

---

## Least privilege & secret environment

Akun database aplikasi tidak butuh kuasa penuh. Buat akun khusus runtime dengan izin seperlunya dan simpan semua secret di environment yang tidak ikut masuk version control.

```text
CREATE USER 'app_user'@'%' IDENTIFIED BY 'rahasia-kuat';
GRANT SELECT, INSERT, UPDATE, DELETE ON appdb.* TO 'app_user'@'%';
-- tidak ada CREATE, DROP, ALTER, GRANT: aplikasi tidak membutuhkannya saat runtime
```

Migrasi skema dijalankan dengan akun terpisah yang hanya dipakai saat deploy, bukan oleh aplikasi yang berjalan 24 jam. Secret diatur lewat file environment yang tidak ikut masuk version control.

```bash
# file .env — chmod 600 dan masukkan ke .gitignore
DATABASE_URL=mariadb://app_user:rahasia-kuat@db:3306/appdb
JWT_SECRET=acak-panjang-dari-secret-manager
APP_ENV=production
```

`DATABASE_URL` menunjuk ke akun `app_user` yang izinnya terbatas, sedangkan `JWT_SECRET` datang dari secret manager sehingga rahasia tidak pernah tertinggal di commit.

---

## Kebersihan log: jangan catat rahasia

Log harus menjawab "siapa, kapan, dan dari mana" tanpa pernah menuliskan rahasia yang bisa dipakai ulang. Terapkan tiga aturan ini secara konsisten di seluruh middleware dan handler.

- Jangan pernah mencatat body request mentah — bisa berisi password atau data pribadi.
- Catat id user dan request ID, bukan token, cookie, atau nomor kartu.
- Redaksi field sensitif secara eksplisit sebelum masuk ke format log JSON.

```text
BAD : login attempt email=budi@example.com password=rahasia123 ip=10.0.0.5
GOOD: login attempt user_id=2 status=401 request_id=8f14e45f ip=10.0.0.5
```

Baris `GOOD` tetap menjawab pertanyaan "siapa yang gagal, kapan, dari mana" tanpa pernah menyimpan rahasia yang bisa dipakai ulang oleh siapapun yang membaca log.

---

## Lab: uji CORS, body limit, dan rate limit

Jalankan sample project lalu uji satu per satu kontrol keamanan yang baru dipasang.

```bash
cd examples/rust-restapi-podman && podman compose up --build -d
curl -s http://localhost:8080/api/health
```

Server harus menjawab `{"status":"ok"}`; kalau kosong, periksa `podman compose logs` sebelum lanjut ke pengujian.

```bash
# preflight CORS dari origin frontend
curl -i -X OPTIONS http://localhost:8080/api/products \
  -H 'Origin: http://localhost:5173' \
  -H 'Access-Control-Request-Method: POST'

# origin lain harus ditolak
curl -i -X OPTIONS http://localhost:8080/api/products \
  -H 'Origin: http://evil.example.com' \
  -H 'Access-Control-Request-Method: POST'
```

Origin frontend dijawab `204` lengkap dengan header izin, sedangkan origin yang tidak terdaftar tidak menerima `access-control-allow-origin` sehingga browser memblokir responsnya.

```text
HTTP/1.1 204 No Content
access-control-allow-origin: http://localhost:5173

HTTP/1.1 204 No Content
(access-control-allow-origin tidak muncul → browser menolak)
```

Terakhir, uji rate limit login dengan mengirim password salah beruntun dan amati status code berubah di percobaan ke-enam.

```bash
for i in 1 2 3 4 5 6; do
  curl -s -o /dev/null -w "%{http_code}\n" -X POST http://localhost:8080/api/auth/login \
    -H 'Content-Type: application/json' \
    -d '{"email":"budi@example.com","password":"salah"}'
done
```

Lima percobaan pertama membalas `401`, percobaan keenam membalas `429` — bukti bahwa limiter bekerja sebelum verifikasi password dijalankan.

```text
401
401
401
401
401
429
```

Enam angka itu membuktikan rate limit bekerja di depan verifikasi password — setelah jendela waktu habis, percobaan berikutnya kembali membalas `401` dan user yang lupa password tetap bisa mencoba lagi.

---

## Kesalahan umum

- Memakai `CorsLayer` dengan origin `Any` di produksi — siapa pun boleh membaca API dan mencuri data user.
- Lupa preflight OPTIONS sehingga request dari browser dengan header `Authorization` selalu gagal.
- Tidak membatasi ukuran body — server bisa kehabisan memori karena payload raksasa.
- Menggabungkan input client ke query SQL dengan `format!` — pintu masuk utama SQL injection.
- Membuat akun MariaDB dengan hak penuh (`ALL PRIVILEGES`) untuk aplikasi runtime.
- Mencatat body request mentah atau header `Authorization` di log.
- Menampilkan pesan error internal (nama file, baris, isi database) ke client di produksi.

---

## Rangkuman

- Middleware/layer di Axum dipasang dengan `.layer()`; lapisan terakhir dipasang adalah yang paling luar.
- Request ID menempel dari lapisan terluar ke log, membuat satu request bisa ditelusuri utuh.
- Log request minimal memuat method, path, status, durasi, dan request ID.
- CORS menentukan origin, method, dan header yang diizinkan; preflight dijawab `204`.
- Timeout dan `DefaultBodyLimit` menolak request bermasalah sebelum membebani server.
- Rate limit pada login menghasilkan `429` sebelum password diperiksa.
- Parameter binding SQLx mencegah SQL injection; DTO eksplisit mencegah mass assignment.
- Least privilege, secret dari environment, dan log tanpa data sensitif adalah tiga pilar kebersihan operasional.

---

## Latihan

1. Jelaskan dengan 2 kalimat kenapa lapisan `Trace` dipasang paling luar dibanding lapisan auth.
2. Tulis contoh payload JSON yang mencoba mengirim `role: "admin"` saat register, lalu jelaskan kenapa DTO `CreateUser` mengabaikannya.
3. Ubah `LoginLimiter` agar jendela waktunya 15 menit dan maksimal 10 percobaan, lalu uji dengan `curl`.
4. Bandingkan `DefaultBodyLimit` dan `tower_http::limit::RequestBodyLimitLayer` — mana yang kamu pilih untuk route upload dan kenapa?
5. Matikan CORS di sample project, buka frontend, dan jelaskan pesan error apa yang muncul di console browser.

---

## Istilah baru

| Istilah | Arti singkat |
|---------|--------------|
| **Middleware / layer** | Lapisan kode yang berjalan sebelum/sesudah handler untuk semua request. |
| **Tower** | Library service dan layer yang menjadi fondasi Axum. |
| **Request ID** | Id unik per request untuk menghubungkan semua log satu request. |
| **CORS** | Aturan browser soal izin lintas origin membaca respons API. |
| **Preflight** | Request OPTIONS sebelum request asli untuk menanyakan izin CORS. |
| **Rate limiting** | Pembatas jumlah percobaan dalam jendela waktu tertentu. |
| **SQL injection** | Serupa menyisipkan SQL lewat input yang digabung ke query. |
| **Mass assignment** | Celah field tersembunyi di payload ikut tersimpan saat create. |
| **Least privilege** | Akun diberi izin sesedikit mungkin untuk tugasnya. |

**Lanjut ke [Pelajaran 13 — Testing REST API →](13-testing-rest-api.md)**
