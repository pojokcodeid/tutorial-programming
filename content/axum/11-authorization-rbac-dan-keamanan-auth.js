/* ============================================================
   Pelajaran Axum — 11: Authorization (RBAC) & Keamanan Cookie/CSRF
   (Fase 8.2: Authorization & Proteksi Endpoint)
   ============================================================ */
'use strict';

window.AXUM_LESSONS = window.AXUM_LESSONS || [];

window.AXUM_LESSONS.push({
  id: 'authorization-rbac-dan-keamanan-auth',
  title: 'Authorization (RBAC), Permission & Keamanan Cookie/CSRF',
  chapter: 'Auth & Authorization',
  duration: '15 menit',
  intro: [
    'Jika <i>Authentication</i> memastikan siapa penggunanya, maka <b>Authorization</b> menjawab pertanyaan: <i>"Apa yang boleh dilakukan pengguna tersebut?"</i>. Di API Manajemen Perusahaan, user biasa (<code>staff</code>) tidak boleh mengakses manajemen user <code>/api/v1/users</code> atau menghapus produk seenaknya.',
    'Di Axum, otorisasi dapat diterapkan secara elegan melalui dua pendekatan yang saling melengkapi: <b>Extractor khusus peran</b> (seperti <code>AdminUser</code>) atau <b>middleware proteksi grup route</b>, serta pemeriksaan kepemilikan resource (<i>resource-based permission</i>) di layer service.',
    'Pelajaran ini juga membahas pertimbangan penting bila Anda memilih menyimpan token di <b>cookie HTTP</b> untuk aplikasi web browser: pengaturan atribut cookie (<code>HttpOnly</code>, <code>Secure</code>, <code>SameSite</code>), CORS dengan credentials, serta perlindungan terhadap serangan <b>CSRF</b>.'
  ],
  objectives: [
    'Membedakan status 401 Unauthorized (autentikasi gagal) dan 403 Forbidden (otorisasi ditolak)',
    'Menerapkan Role-Based Access Control (RBAC) dengan extractor AdminUser maupun route_layer',
    'Menerapkan pemeriksaan kepemilikan resource (misal user hanya boleh mengubah profil miliknya sendiri)',
    'Memahami konfigurasi aman cookie, CORS, dan mitigasi CSRF bila memakai autentikasi berbasis cookie'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Matriks RBAC &amp; Resource Permission</h3><p>Pada proyek <code>examples/axum-podman</code>, hak akses dipisahkan jelas antar role:</p><table><thead><tr><th>Endpoint</th><th>Publik</th><th><code>staff</code> / <code>manager</code></th><th><code>admin</code></th></tr></thead><tbody><tr><td><code>GET /api/v1/products</code></td><td>Boleh</td><td>Boleh</td><td>Boleh</td></tr><tr><td><code>POST/PUT/PATCH /api/v1/products</code></td><td>401</td><td>Boleh (<code>AuthUser</code>)</td><td>Boleh</td></tr><tr><td><code>DELETE /api/v1/products/{id}</code></td><td>401</td><td>403 Forbidden</td><td>Boleh (<code>AdminUser</code>)</td></tr><tr><td><code>/api/v1/users/*</code></td><td>401</td><td>403 Forbidden</td><td>Boleh (<code>AdminUser</code>)</td></tr><tr><td><code>GET /api/v1/auth/me</code></td><td>401</td><td>Milik sendiri</td><td>Milik sendiri</td></tr></tbody></table>'
    },
    {
      type: 'example',
      title: 'Extractor RBAC AdminUser & Pemeriksaan Resource Ownership',
      lang: 'rust',
      output: false,
      code: `use axum::extract::FromRequestParts;
use axum::http::request::Parts;

#[derive(Debug, Clone)]
pub struct AdminUser(pub AuthUser);

impl FromRequestParts<AppState> for AdminUser {
    type Rejection = AppError;

    async fn from_request_parts(
        parts: &mut Parts,
        state: &AppState,
    ) -> Result<Self, Self::Rejection> {
        let user = AuthUser::from_request_parts(parts, state).await?;
        if user.role != "admin" {
            return Err(AppError::Forbidden(
                "Endpoint ini hanya dapat diakses oleh admin".to_string(),
            ));
        }
        Ok(AdminUser(user))
    }
}

// Contoh permission berbasis resource (IDOR protection):
pub fn ensure_owner_or_admin(actor: &AuthUser, resource_owner_id: u64) -> Result<(), AppError> {
    if actor.role == "admin" || actor.id == resource_owner_id {
        return Ok(());
    }
    Err(AppError::Forbidden(
        "Anda tidak memiliki izin mengakses resource milik user lain".to_string(),
    ))
}`,
      explain: [
        '<code>AdminUser</code> memanggil <code>AuthUser::from_request_parts</code> lebih dulu: jika tidak ada token hasilnya <code>401</code>; jika ada token tapi role bukan <code>admin</code> hasilnya <code>403 Forbidden</code>.',
        'Fungsi <code>ensure_owner_or_admin</code> mencegah celah <b>IDOR (Insecure Direct Object Reference)</b> ketika user mengganti angka <code>/{id}</code> di URL untuk mengintip atau mengubah data milik orang lain.'
      ]
    },
    {
      type: 'example',
      title: 'Mengamankan Grup Route dengan Middleware RBAC (route_layer)',
      lang: 'rust',
      output: false,
      code: `use axum::{extract::Request, middleware::{self, Next}, response::Response, Router};

async fn require_roles(
    auth: AuthUser,
    req: Request,
    next: Next,
) -> Result<Response, AppError> {
    if !matches!(auth.role.as_str(), "admin" | "manager") {
        return Err(AppError::Forbidden("Akses ditolak untuk role Anda".to_string()));
    }
    Ok(next.run(req).await)
}

pub fn manager_routes(state: AppState) -> Router<AppState> {
    Router::new()
        .route("/reports/summary", axum::routing::get(|| async { "ok" }))
        .route_layer(middleware::from_fn_with_state(state, require_roles))
}`,
      explain: [
        'Extractor dapat digunakan langsung di dalam fungsi <code>middleware::from_fn_with_state</code>! Jadi <code>auth: AuthUser</code> otomatis berjalan sebelum masuk ke body middleware.',
        'Memakai <code>.route_layer(...)</code> sangat praktis untuk memproteksi puluhan endpoint sekaligus tanpa mengulang parameter extractor di setiap handler.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Catatan Penting Bila Memakai Cookie untuk Autentikasi</h3><p>Jika frontend SPA menggunakan <code>HttpOnly</code> cookie (alih-alih header <code>Authorization: Bearer</code>) untuk menyimpan token, perhatikan tiga aturan wajib:</p><ul><li><b>Flag Cookie:</b> Set <code>HttpOnly</code> (tidak bisa dibaca JavaScript/XSS), <code>Secure</code> (hanya HTTPS), dan <code>SameSite=Lax</code> atau <code>Strict</code>.</li><li><b>CORS Credentials:</b> Di <code>CorsLayer</code>, aktifkan <code>.allow_credentials(true)</code> dan <b>wajib</b> sebutkan origin secara spesifik (tidak boleh wildcard <code>*</code>).</li><li><b>Perlindungan CSRF:</b> Karena browser otomatis mengirim cookie pada setiap request lintas situs, endpoint mutasi (<code>POST/PUT/PATCH/DELETE</code>) wajib dilindungi token CSRF atau verifikasi header <code>Origin</code>/<code>SameSite=Strict</code>.</li></ul>'
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: Uji Keputusan RBAC & Resource Ownership',
      lang: 'html',
      hint: 'Pilih role user, aksi endpoint, dan pemilik resource untuk melihat apakah API mengizinkan atau menolak dengan 401/403.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; margin: 12px; background: #f8fafc; color: #0f172a; font-size: 13px; }
  .card { background: #fff; border: 1px solid #cbd5e1; border-radius: 8px; padding: 12px; }
  label { display: block; font-weight: 600; margin: 6px 0 3px; font-size: 12px; }
  select { width: 100%; padding: 6px; border: 1px solid #cbd5e1; border-radius: 6px; }
  pre { background: #0f172a; color: #e2e8f0; padding: 10px; border-radius: 6px; font-size: 12px; margin-top: 10px; }
</style>
</head>
<body>
  <div class="card">
    <label>Role Pengirim (JWT)</label>
    <select id="role">
      <option value="anon">Tanpa Token (Anonim)</option>
      <option value="staff">staff (user_id: 2)</option>
      <option value="manager">manager (user_id: 3)</option>
      <option value="admin">admin (user_id: 1)</option>
    </select>
    <label>Endpoint Target</label>
    <select id="ep">
      <option value="list_prod">GET /api/v1/products</option>
      <option value="create_prod">POST /api/v1/products</option>
      <option value="del_prod">DELETE /api/v1/products/1</option>
      <option value="users">GET /api/v1/users (Admin)</option>
      <option value="owner_order">GET /api/v1/orders/99 (Pemilik: user_id 2)</option>
    </select>
    <pre id="out"></pre>
  </div>
  <script>
    function evalRbac() {
      var r = document.getElementById('role').value;
      var e = document.getElementById('ep').value;
      var res = '';
      if (e === 'list_prod') res = '200 OK — Endpoint publik, semua boleh membaca katalog.';
      else if (r === 'anon') res = '401 Unauthorized — Token JWT wajib disertakan.';
      else if (e === 'create_prod') res = '201 Created — Semua user terautentikasi boleh membuat produk.';
      else if (e === 'del_prod' || e === 'users') {
        res = r === 'admin'
          ? '200/204 OK — Lolos extractor AdminUser (role == "admin").'
          : '403 Forbidden — Role "' + r + '" tidak diizinkan (khusus admin).';
      } else if (e === 'owner_order') {
        res = (r === 'admin' || r === 'staff')
          ? '200 OK — Lolos ensure_owner_or_admin (pemilik user_id=2 atau admin).'
          : '403 Forbidden — Bukan pemilik resource (user_id=3 != 2) dan bukan admin.';
      }
      document.getElementById('out').textContent = res;
    }
    role.onchange = ep.onchange = evalRbac;
    evalRbac();
  </script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Gabungkan RBAC di Route dengan Ownership Check di Service',
      text: '<p>Pemeriksaan role kasar (seperti <code>admin</code> vs <code>staff</code>) paling bersih diletakkan di extractor atau <code>route_layer</code>, sedangkan pemeriksaan kepemilikan berbasis data database paling tepat diletakkan di layer <b>Service</b> setelah record diambil dari repository.</p>'
    },
    {
      type: 'warn',
      title: 'Jangan Mengandalkan Data Role yang Dikirim Client di Request Body',
      text: '<p>Selalu baca <code>user_id</code> dan <code>role</code> dari klaim JWT yang sudah terverifikasi tandatangannya (<code>AuthUser</code>), bukan dari field JSON request body. Menerima <code>user_id</code> dari payload body tanpa verifikasi membuka celah privilege escalation.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Authorization', 'Proses memeriksa apakah pengguna yang sudah terautentikasi berhak melakukan operasi tertentu.'],
        ['RBAC', 'Role-Based Access Control: pengaturan hak akses berdasarkan peran seperti admin, manager, atau staff.'],
        ['403 Forbidden', 'Status HTTP ketika identitas valid (token sah) tetapi peran/izin tidak mencukupi.'],
        ['IDOR', 'Insecure Direct Object Reference: celah keamanan saat user dapat mengakses data user lain dengan mengganti ID di URL.'],
        ['CSRF', 'Cross-Site Request Forgery: serangan yang memanfaatkan pengiriman cookie otomatis browser dari situs pihak ketiga.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Register user baru via <code>POST /api/v1/auth/register</code> (otomatis mendapat role <code>staff</code>).</li><li>Gunakan token user <code>staff</code> tersebut untuk mengakses <code>GET http://localhost:8080/api/v1/users</code> dan pastikan responsnya <code>403 Forbidden</code>.</li><li>Login dengan akun admin (<code>admin@axum.local</code> / <code>admin12345</code>) dan akses kembali <code>GET /api/v1/users</code>—pastikan mengembalikan daftar user dengan status <code>200 OK</code>.</li><li><b>Checkpoint:</b> Anda mampu menerapkan RBAC dan perlindungan kepemilikan resource pada API Axum.</li></ol>'
    }
  ],
  recap: [
    '401 Unauthorized berarti belum terautentikasi; 403 Forbidden berarti tidak punya hak akses.',
    'Extractor AdminUser dan route_layer memudahkan penerapan RBAC secara konsisten tanpa duplikasi kode.',
    'Selalu periksa kepemilikan resource di service untuk mencegah celah IDOR.',
    'Jika autentikasi memakai cookie, wajib aktifkan HttpOnly, Secure, SameSite, origin CORS spesifik, serta mitigasi CSRF.'
  ]
});
