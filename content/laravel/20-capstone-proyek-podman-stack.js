/* ============================================================
   Pelajaran Laravel — 20: Capstone: Proyek Bertahap & Stack Podman Nyata
   (Proyek 1–4 Roadmap + Checklist Kompetensi Akhir)
   ============================================================ */
'use strict';

window.LARAVEL_LESSONS = window.LARAVEL_LESSONS || [];

window.LARAVEL_LESSONS.push({
  id: 'capstone-proyek-podman-stack',
  title: 'Capstone: Proyek Bertahap & Stack Podman Nyata',
  chapter: 'Produksi, Arsitektur & Capstone',
  duration: '25 menit',
  intro: [
    'Selamat tiba di pelajaran puncak (<i>Capstone</i>) jalur belajar Laravel dari 0 sampai Mahir! Di sini kita merangkai empat proyek bertahap dari roadmap—<b>Task Manager</b>, <b>Inventory/Attachment</b>, <b>REST API Helpdesk (Sanctum)</b>, dan <b>Production-Ready Stack</b>—menjadi satu proyek utuh di repositori ini: <code>examples/laravel-podman/</code>.',
    'Seluruh stack dijalankan tanpa instalasi PHP lokal di mesin Anda: cukup satu perintah <code>podman compose up --build -d</code> untuk menyalakan Nginx, PHP 8.4 FPM, MariaDB 11.4, Redis 7.4, Queue Worker, dan Task Scheduler beserta migrasi, Seeder, dan Feature Test otomatis.',
    'Di akhir pelajaran ini tersedia pula <b>Checklist Kompetensi Akhir</b> dari roadmap agar Anda bisa mengukur kesiapan membangun aplikasi Laravel skala nyata secara mandiri.'
  ],
  objectives: [
    'Menjalankan seluruh stack proyek nyata examples/laravel-podman/ memakai Podman Compose dari nol hingga sehat',
    'Menghubungkan fitur Web Blade CRUD Task Manager, Upload Storage, REST API Sanctum, Event/Job Queue, dan Cache Redis',
    'Memverifikasi endpoint web, API Sanctum, queue worker, serta suite php artisan test di dalam container Podman',
    'Mengaudit penguasaan seluruh 15 poin Checklist Kompetensi Akhir roadmap belajar Laravel'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Peta 4 Proyek Bertahap dalam <code>examples/laravel-podman/</code></h3><p>Proyek capstone ini menggabungkan kompetensi seluruh tahap roadmap ke dalam satu codebase yang dapat langsung Anda jalankan dan kembangkan lebih lanjut:</p><table><thead><tr><th>Proyek Roadmap</th><th>Implementasi di <code>examples/laravel-podman/</code></th><th>Komponen Kunci</th></tr></thead><tbody><tr><td><b>1. Task Manager</b></td><td><code>TaskController</code>, <code>tasks/index.blade.php</code>, <code>StoreTaskRequest</code></td><td>CRUD, filter status/pencarian, pagination, flash session, validasi</td></tr><tr><td><b>2. Upload &amp; Authz</b></td><td>Lampiran di disk <code>local</code>, kolom <code>role</code>, <code>TicketPolicy</code></td><td>Upload tervalidasi, hapus file lama, hak akses admin vs user</td></tr><tr><td><b>3. REST API Helpdesk</b></td><td><code>TicketApiController</code>, <code>TicketResource</code>, <code>AuthTokenController</code></td><td>Sanctum token abilities, Policy, filter &amp; pagination API, Feature Test</td></tr><tr><td><b>4. Production-Ready</b></td><td><code>compose.yaml</code>, <code>nginx/default.conf</code>, <code>SendTicketDigestJob</code></td><td>Event &rarr; Queue Redis Worker, Cache remember, Scheduler, Health <code>/up</code></td></tr></tbody></table>`
    },
    {
      type: 'example',
      title: 'Menjalankan Proyek Capstone Laravel dengan Podman & Menguji Alur End-to-End',
      lang: 'bash',
      output: false,
      code: `# 1. Masuk ke folder contoh proyek Podman
cd examples/laravel-podman
cp .env.example .env

# 2. Bangun dan jalankan 6 layanan: db, redis, app, web, worker, scheduler
podman compose up --build -d

# 3. Verifikasi semua container sehat
podman compose ps

# 4. Uji halaman Web Task Manager & endpoint Health Check
curl -I http://localhost:8085/tasks
curl -s http://localhost:8085/up

# 5. Uji Login API Sanctum lalu buat tiket baru (memicu Event -> Queue Job)
TOKEN=$(curl -s -X POST http://localhost:8085/api/v1/auth/login \\
  -H "Content-Type: application/json" -H "Accept: application/json" \\
  -d '{"email":"staff@laravel.local","password":"password123"}' | grep -o '"token":"[^"]*"' | cut -d'"' -f4)

curl -s -X POST http://localhost:8085/api/v1/tickets \\
  -H "Authorization: Bearer $TOKEN" \\
  -H "Content-Type: application/json" -H "Accept: application/json" \\
  -d '{"subject":"Uji Stack Podman","message":"Verifikasi API + Event + Queue Redis"}'`,
      explain: [
        'Skrip <code>scripts/entrypoint.sh</code> di container <code>app</code> otomatis memasang kerangka Laravel terbaru beserta <code>laravel/sanctum</code> ke volume <code>app-code</code>, menyalin kode dari <code>src/</code>, membuat <code>APP_KEY</code>, serta menjalankan <code>migrate</code> dan <code>DemoSeeder</code>.',
        'Setelah tiket dibuat via API, pantau log worker dengan <code>podman compose logs -f worker</code> untuk menyaksikan <code>SendTicketDigestJob</code> diproses di background.'
      ]
    },
    {
      type: 'example',
      title: 'Menjalankan Automated Test & Menginspeksi Database/Redis di Container Podman',
      lang: 'bash',
      output: false,
      code: `# Menjalankan seluruh Feature Test (TicketApiTest) di dalam container app
podman compose exec app php artisan test

# Memeriksa daftar route web dan API
podman compose exec app php artisan route:list --except-vendor

# Memeriksa isi cache Redis yang tersimpan dari TaskController
podman compose exec redis redis-cli keys "*"

# Menghentikan seluruh container tanpa menghapus data volume
podman compose down`,
      explain: [
        '<code>podman compose down</code> menghapus container &amp; network sementara tetapi tetap mempertahankan data MariaDB (<code>db-data</code>) dan kode proyek (<code>app-code</code>).',
        'Gunakan <code>podman compose down -v</code> hanya jika Anda ingin mereset bersih seluruh database dan memulai instalasi ulang dari awal.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: Checklist Kompetensi Akhir Roadmap Belajar Laravel',
      lang: 'html',
      hint: 'Tandai setiap kompetensi yang telah Anda kuasai dan uji skenario alur lengkap Capstone Podman dari request hingga worker.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; margin: 14px; background: #f8fafc; color: #0f172a; font-size: 12.5px; }
  .grid { display: grid; grid-template-columns: 1.2fr 1fr; gap: 12px; }
  .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px; }
  label { display: block; margin: 4px 0; cursor: pointer; }
  .bar { height: 10px; background: #e2e8f0; border-radius: 999px; overflow: hidden; margin: 8px 0; }
  .fill { height: 100%; background: #dc2626; width: 0%; transition: width .2s; }
  pre { background: #0f172a; color: #e2e8f0; padding: 10px; border-radius: 6px; font-size: 11.5px; margin: 8px 0 0; overflow-x: auto; }
</style>
</head>
<body>
  <div class="grid">
    <div class="card">
      <div style="font-weight:700;">Checklist Kompetensi Akhir (15 Item Roadmap)</div>
      <div class="bar"><div class="fill" id="fill"></div></div>
      <div id="pct" style="font-weight:700;margin-bottom:6px;">0 / 15 dikuasai (0%)</div>
      <div id="list" style="max-height:190px;overflow:auto;"></div>
    </div>
    <div class="card">
      <div style="font-weight:700;margin-bottom:6px;">Status Kesiapan Capstone</div>
      <pre id="summary"></pre>
    </div>
  </div>
  <script>
    var skills = [
      'Setup Laravel & konfigurasi .env / Podman',
      'Routing, middleware & Route Model Binding',
      'Blade UI & komponen reusable + Vite',
      'Migration, Eloquent, relasi, factory & seeder',
      'Validasi konsisten dengan Form Request',
      'Authentication & Authorization (Gate/Policy)',
      'Storage upload aman & private download',
      'REST API Resource, Sanctum & rate limit',
      'Service Container & Dependency Injection',
      'Event, Listener, Mail & Notification',
      'Queue Worker, Retry & Backoff',
      'Optimasi Query & Cache Redis',
      'Unit Test & Feature Test + Fakes',
      'Security review & Production deployment',
      'Arsitektur Modular & Upgrade Guide'
    ];
    var listEl = document.getElementById('list');
    skills.forEach(function (s, i) {
      var lbl = document.createElement('label');
      var cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = i < 6;
      cb.onchange = update;
      lbl.appendChild(cb);
      lbl.appendChild(document.createTextNode(' ' + (i + 1) + '. ' + s));
      listEl.appendChild(lbl);
    });
    function update() {
      var cbs = listEl.querySelectorAll('input');
      var done = 0;
      for (var i = 0; i < cbs.length; i++) if (cbs[i].checked) done++;
      var pct = Math.round((done / skills.length) * 100);
      document.getElementById('fill').style.width = pct + '%';
      document.getElementById('pct').textContent = done + ' / ' + skills.length + ' dikuasai (' + pct + '%)';
      document.getElementById('summary').textContent =
        'Skor Kompetensi: ' + pct + '%\\n\\n' +
        (pct === 100
          ? 'SELAMAT! Anda siap merancang, menguji, mengamankan, dan men-deploy aplikasi Laravel skala produksi dengan Podman.'
          : 'Langkah berikutnya:\\n1. Jalankan examples/laravel-podman\\n2. Uji CRUD Web + API Sanctum + Queue\\n3. Lengkapi test & audit keamanan lalu centang item tersisa.');
    }
    update();
  </script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Kuasai Konvensi Laravel Sebelum Menambah Abstraksi Kompleks',
      text: '<p>Sesuai pesan penutup roadmap: <i>Fundamental &rarr; CRUD &amp; Eloquent &rarr; Validasi &rarr; Auth/Policy &rarr; API &rarr; Service Container &rarr; Event/Queue &rarr; Cache/Testing &rarr; Security &rarr; Deployment &rarr; Arsitektur Lanjut</i>. Bangun aplikasi yang berjalan bersih dengan konvensi standar terlebih dahulu sebelum memperkenalkan abstraksi tambahan.</p>'
    },
    {
      type: 'warn',
      title: 'Ganti Seluruh Credential Lab Sebelum Mempublikasikan ke Internet',
      text: '<p>Proyek <code>examples/laravel-podman</code> memakai password database <code>root-local</code>, akun demo <code>password123</code>, dan <code>APP_DEBUG=true</code> agar mudah dipelajari secara lokal. Untuk server publik nyata, wajib ubah seluruh rahasia di <code>.env</code>, nonaktifkan <code>APP_DEBUG</code>, dan pasang sertifikat HTTPS TLS.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Capstone Stack', 'Aplikasi lengkap yang menggabungkan Web CRUD, Upload, API Sanctum, Event/Queue, Cache Redis, dan Test.'],
        ['Podman Multi-Service', 'Orkestrasi container terpisah (web, app, db, redis, worker, scheduler) melalui satu file compose.yaml.'],
        ['Entrypoint Bootstrap', 'Skrip startup container yang otomatis menyiapkan dependensi Composer, APP_KEY, storage:link, dan migrasi.'],
        ['Sanctum Bearer Flow', 'Alur login API yang menerbitkan token ber-abilities untuk mengautentikasi request endpoint selanjutnya.'],
        ['Worker & Scheduler', 'Dua proses pendamping PHP-FPM untuk menjalankan antrean job dan jadwal tugas berkala di produksi.'],
        ['Kompetensi Akhir', 'Daftar tolok ukur penguasaan menyeluruh mulai dari setup lingkungan hingga deployment dan arsitektur.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Jalankan proyek capstone di <code>examples/laravel-podman/</code> menggunakan Podman Compose dan uji seluruh fitur Web Task Manager serta endpoint REST API Helpdesk.</li><li>Tambahkan satu fitur lanjutan baru ke proyek tersebut (misalnya komentar tiket atau ekspor laporan via Queue Job) lengkap dengan Policy dan Feature Test-nya.</li><li>Review seluruh 15 poin Checklist Kompetensi Akhir dan lanjutkan ke ujian kuis Laravel di akhir materi ini.</li><li><b>Checkpoint:</b> Anda telah menyelesaikan seluruh roadmap belajar Laravel dari 0 sampai Mahir dan memiliki proyek referensi Podman yang siap dijalankan serta dikembangkan.</li></ol>'
    }
  ],
  recap: [
    '<code>examples/laravel-podman/</code> merangkum Proyek 1–4 roadmap dalam satu stack container Podman siap jalan.',
    'Selalu ikuti urutan belajar bertahap: kuasai konvensi inti Laravel terlebih dahulu sebelum masuk ke arsitektur kompleks.',
    'Pastikan setiap fitur baru selalu disertai validasi Form Request, otorisasi Policy, penanganan error, dan Feature Test.',
    'Selamat! Anda kini siap mengikuti kuis evaluasi akhir dan membangun aplikasi Laravel produksi.'
  ]
});
