/* ============================================================
   Pelajaran Axum — 16: Proyek Akhir: REST API Manajemen Perusahaan
   (Fase 12: Proyek Akhir & Kriteria Kelulusan)
   ============================================================ */
'use strict';

window.AXUM_LESSONS = window.AXUM_LESSONS || [];

window.AXUM_LESSONS.push({
  id: 'proyek-akhir-manajemen-perusahaan',
  title: 'Proyek Akhir: REST API Manajemen Perusahaan',
  chapter: 'Arsitektur, Produksi & Proyek Akhir',
  duration: '20 menit',
  intro: [
    'Selamat tiba di tahap puncak roadmap! Di pelajaran penutup ini kita menggabungkan seluruh materi dari Fase 1 sampai Fase 11 menjadi satu aplikasi <b>REST API Manajemen Perusahaan</b> yang utuh, modular, aman, terdokumentasi, teruji, dan siap dijalankan menggunakan <b>Podman</b>.',
    'Seluruh implementasi proyek akhir sudah tersedia dan dapat Anda pelajari baris demi baris di direktori <code>examples/axum-podman/</code>—mencakup modul <b>Authentication</b>, <b>Manajemen Pengguna (RBAC Admin)</b>, <b>Manajemen Produk &amp; Kategori</b>, <b>OpenAPI Docs</b>, <b>Rate Limiting</b>, <b>Integration Tests</b>, hingga orkestrasi container <b>MariaDB + Axum + Nginx</b>.',
    'Pada pelajaran ini kita meninjau peta seluruh fitur, menjalankan verifikasi end-to-end dengan Podman dan <code>curl</code>, serta memeriksa daftar <b>Kriteria Kelulusan</b> untuk memastikan Anda benar-benar menguasai Rust framework Axum.'
  ],
  objectives: [
    'Menjalankan seluruh stack Proyek Akhir (MariaDB + Axum API + Nginx) memakai Podman Compose',
    'Menguji alur lengkap Authentication (register, login, refresh, logout, profile /me) dan RBAC Admin',
    'Menguji fitur Manajemen Pengguna dan Manajemen Produk (CRUD, pagination, search, filter, sort, validasi)',
    'Memverifikasi seluruh Kriteria Kelulusan dari roadmap Belajar Rust Framework Axum'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Peta Lengkap Fitur Proyek Akhir (examples/axum-podman/)</h3><table><thead><tr><th>Modul</th><th>Endpoint Utama</th><th>Cakupan Fitur Roadmap</th></tr></thead><tbody><tr><td><b>Health &amp; Docs</b></td><td><code>GET /</code>, <code>/health</code>, <code>/ready</code>, <code>/docs</code>, <code>/api-docs/openapi.json</code></td><td>Liveness, DB readiness probe, spesifikasi OpenAPI Utoipa</td></tr><tr><td><b>Authentication</b></td><td><code>POST /api/v1/auth/{register,login,refresh,logout}</code>, <code>GET /me</code></td><td>Argon2 (spawn_blocking), JWT Access + Refresh token revocation</td></tr><tr><td><b>Manajemen Pengguna</b></td><td><code>GET/POST /api/v1/users</code>, <code>GET/PATCH/DELETE /api/v1/users/{id}</code></td><td>Khusus <code>AdminUser</code> (RBAC), pagination, search, filter status/role</td></tr><tr><td><b>Manajemen Produk</b></td><td><code>GET/POST /api/v1/products</code>, <code>GET/PUT/PATCH/DELETE /{id}</code>, <code>/categories</code></td><td>Pagination, pencarian nama/SKU, filter kategori, sorting harga, transaksi</td></tr><tr><td><b>Infrastruktur</b></td><td>Global Middleware &amp; Podman Stack</td><td>AppError konsisten, Request ID, CORS, Rate Limit, Tracing, Graceful Shutdown</td></tr></tbody></table>'
    },
    {
      type: 'example',
      title: 'Menjalankan Proyek Akhir dengan Podman & Uji Alur End-to-End',
      lang: 'bash',
      output: false,
      code: `cd examples/axum-podman

# 1. Jalankan seluruh stack (MariaDB + Axum API + Nginx)
podman compose up --build -d

# 2. Verifikasi health, readiness & dokumentasi OpenAPI
curl -s http://localhost:8080/health
curl -s http://localhost:8080/ready
curl -s http://localhost:8080/api-docs/openapi.json | head -c 300

# 3. Login sebagai admin seed (admin@axum.local / admin12345)
LOGIN_JSON=$(curl -s -X POST http://localhost:8080/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@axum.local","password":"admin12345"}')
echo "$LOGIN_JSON"`,
      explain: [
        'Saat boot pertama kali, aplikasi otomatis membuat skema tabel via migrasi SQLx serta menyiapkan akun admin default (<code>admin@axum.local</code> / <code>admin12345</code>) dan dua kategori/produk awal.',
        'Anda juga dapat mengakses seluruh endpoint melalui Nginx reverse proxy pada port <code>8081</code> (<code>http://localhost:8081/api/v1/products</code>).'
      ]
    },
    {
      type: 'example',
      title: 'Uji CRUD Produk, Manajemen User (RBAC) & Integration Tests',
      lang: 'bash',
      output: false,
      code: `# Ganti <TOKEN> dengan access_token dari hasil login admin
TOKEN="<TOKEN>"

# 1. Buat produk baru (status 201 Created)
curl -i -X POST http://localhost:8080/api/v1/products \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"sku":"AXM-101","name":"Server Rack 12U","category_id":1,"price":"2450000.00","stock":8}'

# 2. Cari, filter kategori, dan urutkan harga produk
curl -s "http://localhost:8080/api/v1/products?search=Server&category_id=1&sort=price_asc&page=1&per_page=5"

# 3. Akses endpoint admin manajemen pengguna
curl -s "http://localhost:8080/api/v1/users?status=active&page=1" \
  -H "Authorization: Bearer $TOKEN"

# 4. Jalankan automated test suite
cargo test`,
      explain: [
        'Jika Anda mengirim request ke <code>/api/v1/users</code> memakai token milik user biasa (<code>staff</code>), server akan otomatis membalas <code>403 Forbidden</code>.',
        'Semua test otomatis di <code>tests/api_tests.rs</code> memvalidasi kontrak error 422, fallback 404, RBAC, OpenAPI spec, security headers, dan rate limiter.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: Verifikasi Kriteria Kelulusan Proyek Akhir',
      lang: 'html',
      hint: 'Periksa setiap kriteria kelulusan dari Fase 12 roadmap untuk memastikan proyek akhir Anda memenuhi standar profesional.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; margin: 12px; background: #f8fafc; color: #0f172a; font-size: 13px; }
  .card { background: #fff; border: 1px solid #cbd5e1; border-radius: 8px; padding: 12px; }
  label { display: block; margin: 5px 0; font-size: 12.5px; cursor: pointer; }
  .status { margin-top: 10px; padding: 8px 10px; border-radius: 6px; font-weight: 700; background: #dcfce7; color: #166534; }
</style>
</head>
<body>
  <div class="card">
    <b>Checklist Kriteria Kelulusan Fase 12</b>
    <label><input type="checkbox" class="k" checked> Semua endpoint memakai HTTP method &amp; status code tepat (200/201/204/4xx/5xx)</label>
    <label><input type="checkbox" class="k" checked> Request divalidasi &amp; error JSON konsisten ({ success, message, errors })</label>
    <label><input type="checkbox" class="k" checked> Endpoint privat dilindungi JWT &amp; RBAC diperiksa (401 vs 403)</label>
    <label><input type="checkbox" class="k" checked> Query SQLx parameterized aman &amp; transaksi atomik</label>
    <label><input type="checkbox" class="k" checked> Integration test (ServiceExt) &amp; dokumentasi OpenAPI tersedia (/docs)</label>
    <label><input type="checkbox" class="k" checked> Aplikasi berjalan via Podman container, tracing aktif &amp; graceful shutdown</label>
    <div class="status" id="msg">LULUS 6/6 KRITERIA KELULUSAN!</div>
  </div>
  <script>
    var ks = Array.from(document.querySelectorAll('.k'));
    function upd() {
      var n = ks.filter(function(x) { return x.checked; }).length;
      var msg = document.getElementById('msg');
      if (n === ks.length) {
        msg.style.background = '#dcfce7'; msg.style.color = '#166534';
        msg.textContent = 'LULUS ' + n + '/' + ks.length + ' KRITERIA — Siap lanjut ke proyek produksi!';
      } else {
        msg.style.background = '#fef3c7'; msg.style.color = '#92400e';
        msg.textContent = 'Progres ' + n + '/' + ks.length + ' kriteria — selesaikan item yang tersisa.';
      }
    }
    ks.forEach(function(x) { x.onchange = upd; });
  </script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Langkah Pengembangan Lanjutan Setelah Lulus',
      text: '<p>Sebagai tantangan mandiri di atas <code>examples/axum-podman</code>, Anda bisa menambahkan modul <b>Orders</b> (dengan transaksi pengurangan stok produk menggunakan <code>SELECT ... FOR UPDATE</code>), integrasi cache <b>Redis</b> untuk katalog produk populer, serta CI workflow GitHub Actions yang menjalankan <code>cargo clippy</code> dan <code>cargo test</code> otomatis.</p>'
    },
    {
      type: 'warn',
      title: 'Ganti Semua Secret & Kredensial Default Sebelum Deploy ke Server Publik',
      text: '<p>Kredensial lab di <code>compose.yaml</code> (<code>root-local</code>, <code>admin12345</code>, dan <code>JWT_SECRET</code> contoh) hanya ditujukan untuk lingkungan belajar lokal di laptop Anda. Pada server produksi nyata, selalu hasilkan secret acak berentropi tinggi dan simpan di environment aman.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Kriteria Kelulusan', 'Daftar standar kualitas fungsional, keamanan, pengujian, dan operasional yang wajib dipenuhi API akhir.'],
        ['Readiness Probe', 'Endpoint /ready yang memastikan aplikasi maupun dependensi database siap menerima trafik.'],
        ['Seed Data', 'Data awal (akun admin & kategori contoh) yang disisipkan secara idempoten saat aplikasi pertama kali berjalan.'],
        ['API Versioning (/api/v1)', 'Pemberian nomor versi pada prefix URL agar perubahan besar API di masa depan tidak memutus client lama.'],
        ['Observability', 'Kemampuan memahami kondisi internal server di produksi melalui structured logging, request ID, dan health check.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Jalankan penuh <code>podman compose up --build -d</code> di <code>examples/axum-podman</code> dan uji seluruh alur: register user baru &rarr; login admin &rarr; buat kategori &amp; produk &rarr; filter &amp; pagination &rarr; kelola user &rarr; cek <code>http://localhost:8080/docs</code>.</li><li>Jalankan <code>cargo test</code> dan pastikan seluruh 6 integration test lulus tanpa error.</li><li>Hentikan container dengan <code>podman compose down</code> dan amati graceful shutdown di log.</li><li><b>Checkpoint:</b> Anda telah menuntaskan seluruh 12 fase Roadmap Belajar Rust Framework Axum dari 0 sampai Mahir!</li></ol>'
    }
  ],
  recap: [
    'Proyek Akhir di examples/axum-podman memadukan Auth JWT + Argon2, RBAC, Manajemen User & Produk, OpenAPI, Testing, dan Podman.',
    'Arsitektur modular (routes, handlers, services, repositories, models, dto, errors, middleware) menjaga proyek mudah dikembangkan.',
    'Seluruh endpoint mengikuti kontrak HTTP yang konsisten, tervalidasi, terlindungi middleware Tower, dan terdokumentasi via utoipa.',
    'Setelah menuntaskan kuis 40 soal di akhir bab, Anda siap membangun layanan web backend Rust Axum berskala produksi.'
  ]
});
