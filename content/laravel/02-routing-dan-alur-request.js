/* ============================================================
   Pelajaran Laravel — 02: Routing, Middleware & Route Model Binding
   (Tahap 1: Routing dan Alur Request)
   ============================================================ */
'use strict';

window.LARAVEL_LESSONS = window.LARAVEL_LESSONS || [];

window.LARAVEL_LESSONS.push({
  id: 'routing-dan-alur-request',
  title: 'Routing, Middleware & Route Model Binding',
  chapter: 'Routing, Controller & Blade',
  duration: '17 menit',
  intro: [
    '<b>Routing</b> adalah peta jalan aplikasi yang menghubungkan kombinasi metode HTTP dan pola URL ke controller atau closure yang menanganinya. Pada Laravel, definisi route dipisah jelas antara jalur halaman web stateful di <code>routes/web.php</code> dan jalur endpoint stateless di <code>routes/api.php</code>.',
    'Lebih dari sekadar pencocokan URL statis, router Laravel menyediakan parameter wajib maupun opsional, validasi pola parameter, <b>named route</b> agar URL tidak pernah di-hardcode, pengelompokan <code>prefix</code> dan <code>middleware</code>, hingga <b>Route Model Binding</b> yang otomatis mengambil baris database dari parameter URL.',
    'Di pelajaran ini kita juga membedah cara kerja pipeline middleware, penanganan halaman tidak ditemukan melalui <code>Route::fallback</code>, serta cara memeriksa seluruh daftar route aktif menggunakan <code>php artisan route:list</code>.'
  ],
  objectives: [
    'Membedakan karakteristik routes/web.php (session & CSRF) dengan routes/api.php (stateless & prefix /api)',
    'Menggunakan seluruh HTTP method utama (GET, POST, PUT, PATCH, DELETE), parameter wajib/opsional, dan named route',
    'Mengelompokkan route dengan prefix, name prefix, dan middleware serta menangani URL tak dikenal via Route::fallback',
    'Menerapkan Route Model Binding dasar agar Laravel otomatis melakukan query model atau mengembalikan 404'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Perbedaan <code>routes/web.php</code> vs <code>routes/api.php</code> &amp; Pipeline Middleware</h3><p>Secara bawaan pada Laravel 11/12, seluruh route di <code>routes/web.php</code> dibungkus oleh grup middleware <code>web</code> (menangani cookie terenkripsi, session, dan proteksi CSRF). Sebaliknya, <code>routes/api.php</code> memakai prefix otomatis <code>/api</code> serta grup middleware <code>api</code> yang bersifat <i>stateless</i> tanpa session maupun pengecekan CSRF token.</p><figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 190" width="760" role="img" aria-label="Pipeline Middleware dan Router Laravel">
        <rect x="16" y="42" width="145" height="96" rx="8" class="u-box"/>
        <text x="88" y="70" class="u-title">HTTP Request</text>
        <text x="88" y="92" class="u-lbl" text-anchor="middle">GET /tasks/42</text>
        <text x="88" y="112" class="u-sub" text-anchor="middle">Header + Cookie</text>
        <line x1="165" y1="90" x2="200" y2="90" class="u-line" marker-end="url(#u-arrow)"/>

        <rect x="204" y="34" width="185" height="112" rx="8" class="u-hl"/>
        <text x="296" y="62" class="u-title">Middleware Stack</text>
        <text x="296" y="84" class="u-lbl" text-anchor="middle">web: Session, CSRF</text>
        <text x="296" y="102" class="u-lbl" text-anchor="middle">auth / throttle:60,1</text>
        <text x="296" y="124" class="u-sub" text-anchor="middle">Gagal? Stop &amp; 401/419/429</text>
        <line x1="393" y1="90" x2="428" y2="90" class="u-line" marker-end="url(#u-arrow)"/>

        <rect x="432" y="42" width="150" height="96" rx="8" class="u-box"/>
        <text x="507" y="70" class="u-title">Model Binding</text>
        <text x="507" y="92" class="u-lbl" text-anchor="middle">Task::findOrFail(42)</text>
        <text x="507" y="112" class="u-sub" text-anchor="middle">Tidak ada? 404</text>
        <line x1="586" y1="90" x2="620" y2="90" class="u-line" marker-end="url(#u-arrow)"/>

        <rect x="624" y="42" width="122" height="96" rx="8" class="u-box"/>
        <text x="685" y="70" class="u-title">Handler</text>
        <text x="685" y="92" class="u-lbl" text-anchor="middle">Controller /</text>
        <text x="685" y="112" class="u-sub" text-anchor="middle">Response</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 2.1</b> — Middleware menyaring request sebelum menyentuh controller, lalu Route Model Binding menyelesaikan parameter ID menjadi objek model.</figcaption></figure><table><thead><tr><th>Method Helper</th><th>Kegunaan Umum</th><th>Idempoten?</th></tr></thead><tbody><tr><td><code>Route::get()</code></td><td>Menampilkan halaman daftar, detail, atau form</td><td>Ya</td></tr><tr><td><code>Route::post()</code></td><td>Membuat resource baru atau mengirim aksi form</td><td>Tidak</td></tr><tr><td><code>Route::put()</code> / <code>patch()</code></td><td>Mengganti seluruh (<code>PUT</code>) atau sebagian (<code>PATCH</code>) data resource</td><td>Ya (PUT)</td></tr><tr><td><code>Route::delete()</code></td><td>Menghapus atau mengarsipkan resource</td><td>Ya</td></tr></tbody></table>`
    },
    {
      type: 'example',
      title: 'Named Route, Parameter Opsional, Grouping, dan Route Model Binding',
      lang: 'php',
      output: false,
      code: `<?php
// routes/web.php
use App\Http\Controllers\TaskController;
use App\Models\Task;
use Illuminate\Support\Facades\Route;

// Parameter opsional dengan nilai default + regex constraint
Route::get('/tasks/filter/{status?}', function (string $status = 'all') {
    return "Menampilkan tugas dengan status: {$status}";
})->whereIn('status', ['all', 'todo', 'done'])->name('tasks.filter');

// Route group dengan prefix URL, prefix nama, dan middleware auth
Route::middleware(['auth'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('/tasks', [TaskController::class, 'index'])->name('tasks.index');
    Route::post('/tasks', [TaskController::class, 'store'])->name('tasks.store');

    // Implicit Route Model Binding: otomatis query Task berdasar ID (atau slug)
    Route::get('/tasks/{task}', [TaskController::class, 'show'])->name('tasks.show');
    Route::patch('/tasks/{task}/status', [TaskController::class, 'updateStatus'])->name('tasks.status');
    Route::delete('/tasks/{task}', [TaskController::class, 'destroy'])->name('tasks.destroy');
});

// Fallback route bila tidak ada rute di atas yang cocok
Route::fallback(function () {
    return response()->view('errors.404', [], 404);
});`,
      explain: [
        'Memakai <code>->name(\'admin.tasks.show\')</code> memungkinkan Anda membuat URL melalui <code>route(\'admin.tasks.show\', $task)</code> di Blade atau Controller sehingga perubahan URL di satu tempat tidak merusak tautan di halaman lain.',
        'Pada <code>/tasks/{task}</code>, selama parameter di method controller memiliki type-hint <code>Task $task</code>, Laravel otomatis mencari record berdasarkan primary key dan langsung melempar HTTP <code>404 Not Found</code> jika ID tidak ada.',
        'Anda juga dapat mengikat berdasarkan kolom unik selain ID, misalnya <code>/categories/{category:slug}</code>.'
      ]
    },
    {
      type: 'example',
      title: 'Mengaktifkan routes/api.php & memeriksa seluruh route via Artisan',
      lang: 'bash',
      output: false,
      code: `# Pada Laravel 11/12, aktifkan routes/api.php dan Sanctum lewat satu perintah:
podman compose exec app php artisan install:api

# Memeriksa seluruh route terdaftar beserta middleware dan nama route-nya:
podman compose exec app php artisan route:list

# Memfilter hanya route yang mengarah ke prefix api atau controller tertentu:
podman compose exec app php artisan route:list --path=api/v1
podman compose exec app php artisan route:list --except-vendor`,
      explain: [
        '<code>php artisan route:list --except-vendor</code> sangat berguna untuk mengaudit semua endpoint aplikasi milik kita sendiri tanpa tertimbun route internal package vendor.',
        'Dari daftar output <code>route:list</code>, Anda bisa memverifikasi urutan route, nama route, middleware apa saja yang menempel, serta target method controller-nya.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: Pencocokan Router, Middleware & Route Model Binding',
      lang: 'html',
      hint: 'Pilih method HTTP, isi path URL, dan ubah status login untuk melihat bagaimana router Laravel mencocokkan route atau mengembalikan 404/401/405.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; margin: 14px; background: #f8fafc; color: #0f172a; font-size: 13px; }
  .bar { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; margin-bottom: 10px; }
  select, input[type="text"] { padding: 6px 8px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 12.5px; }
  button { background: #dc2626; color: #fff; border: 0; padding: 7px 12px; border-radius: 6px; cursor: pointer; font-weight: 700; }
  .box { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px; }
  .preset { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 10px; }
  .preset button { background: #fff; color: #334155; border: 1px solid #cbd5e1; font-weight: 600; padding: 4px 8px; font-size: 11.5px; }
  pre { background: #0f172a; color: #e2e8f0; padding: 10px; border-radius: 6px; font-size: 12px; margin: 8px 0 0; }
</style>
</head>
<body>
  <div class="preset">
    <button onclick="setReq('GET','/tasks')">GET /tasks</button>
    <button onclick="setReq('GET','/tasks/2')">GET /tasks/2 (ada)</button>
    <button onclick="setReq('GET','/tasks/999')">GET /tasks/999 (hilang)</button>
    <button onclick="setReq('DELETE','/tasks/2')">DELETE /tasks/2</button>
    <button onclick="setReq('POST','/tasks/2')">POST /tasks/2 (405)</button>
    <button onclick="setReq('GET','/halaman-asing')">GET /halaman-asing</button>
  </div>
  <div class="bar">
    <select id="meth"><option>GET</option><option>POST</option><option>PATCH</option><option>DELETE</option></select>
    <input id="path" type="text" value="/tasks/2" style="flex:1;min-width:180px;">
    <label><input type="checkbox" id="auth" checked> Sudah Login (auth)</label>
    <button id="run">Kirim Request</button>
  </div>
  <div class="box">
    <div><b>Keputusan Router:</b> <span id="status"></span></div>
    <pre id="trace"></pre>
  </div>
  <script>
    var existingIds = { '1': 'Setup Podman', '2': 'Audit Sanctum' };
    window.setReq = function (m, p) {
      document.getElementById('meth').value = m;
      document.getElementById('path').value = p;
      runMatch();
    };
    function runMatch() {
      var m = document.getElementById('meth').value;
      var p = document.getElementById('path').value.trim();
      var authed = document.getElementById('auth').checked;
      var status = document.getElementById('status');
      var trace = document.getElementById('trace');
      if (p === '/tasks' && (m === 'GET' || m === 'POST')) {
        if (!authed) { status.textContent = '302 Redirect -> /login (ditahan middleware auth)'; trace.textContent = 'Route: tasks.' + (m === 'GET' ? 'index' : 'store') + '\\nMiddleware: [web, auth] -> GAGAL (guest)'; return; }
        status.textContent = '200 OK -> TaskController@' + (m === 'GET' ? 'index' : 'store');
        trace.textContent = 'Route Name: tasks.' + (m === 'GET' ? 'index' : 'store') + '\\nMiddleware: [web, auth] -> LOLOS';
        return;
      }
      var match = p.match(/^\\/tasks\\/(\\d+)$/);
      if (match) {
        if (m === 'POST') {
          status.textContent = '405 Method Not Allowed';
          trace.textContent = 'URL /tasks/{task} terdaftar untuk GET/PATCH/DELETE, bukan POST.';
          return;
        }
        if (!authed) { status.textContent = '302 Redirect -> /login (ditahan middleware auth)'; trace.textContent = 'Middleware auth berjalan sebelum Route Model Binding.'; return; }
        var id = match[1];
        if (!existingIds[id]) {
          status.textContent = '404 Not Found (Route Model Binding gagal)';
          trace.textContent = 'Model: Task::findOrFail(' + id + ') -> tidak ditemukan di tabel tasks.';
          return;
        }
        var act = m === 'GET' ? 'show' : (m === 'PATCH' ? 'update' : 'destroy');
        status.textContent = '200 OK -> TaskController@' + act;
        trace.textContent = 'Route: tasks.' + act + '\\nBinding $task = { id: ' + id + ', title: "' + existingIds[id] + '" }';
        return;
      }
      status.textContent = '404 Not Found -> Route::fallback()';
      trace.textContent = 'Tidak ada route yang cocok; ditangani oleh Route::fallback().';
    }
    document.getElementById('run').onclick = runMatch;
    runMatch();
  </script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Gunakan route() Helper, Jangan String URL Statis',
      text: '<p>Selalu tulis <code>route(\'tasks.show\', $task)</code> alih-alih <code>"/tasks/" . $task-&gt;id</code>. Bila suatu hari URL diubah dari <code>/tasks</code> menjadi <code>/pekerjaan</code> atau memakai slug, seluruh tautan otomatis ikut menyesuaikan tanpa mencari satu per satu di seluruh view.</p>'
    },
    {
      type: 'warn',
      title: 'Urutan Definisi Route Menentukan Kecocokan (Spesifik Sebelum Dinamis)',
      text: '<p>Jika Anda menulis <code>Route::get(\'/tasks/{task}\', ...)</code> di atas <code>Route::get(\'/tasks/create\', ...)</code>, maka kunjungan ke <code>/tasks/create</code> akan ditangkap oleh parameter <code>{task}</code> dengan nilai <code>"create"</code> dan berujung 404! Selalu tempatkan route statis lebih atas daripada route berparameter.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Named Route', 'Pemberian nama unik pada route via ->name() agar URL dibangkitkan secara dinamis dengan fungsi route().'],
        ['Route Parameter', 'Segmen dinamis pada URL seperti {id} atau {status?} yang diteruskan sebagai argumen ke handler.'],
        ['Route Model Binding', 'Fitur Laravel yang otomatis melakukan query model database dari parameter route dengan type-hint kelas Model.'],
        ['Middleware', 'Lapisan penyaring request/response (seperti auth, guest, throttle) sebelum atau sesudah handler dijalankan.'],
        ['Route Group', 'Pengelompokan sejumlah route agar berbagi prefix URL, prefix nama, atau middleware yang sama.'],
        ['Route::fallback', 'Handler cadangan terakhir yang dijalankan saat tidak ada satupun route yang cocok dengan URL masuk.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Tambahkan route daftar, detail, tambah, edit, dan hapus untuk resource <code>tasks</code> dengan nama <code>tasks.*</code> di <code>routes/web.php</code>.</li><li>Kelompokkan route tersebut dalam <code>Route::prefix(\'workspace\')->name(\'workspace.\')</code> dan verifikasi URL akhirnya menggunakan <code>podman compose exec app php artisan route:list</code>.</li><li>Tambahkan <code>Route::fallback()</code> yang mengembalikan JSON 404 pada request API atau view 404 pada web.</li><li><b>Checkpoint:</b> Anda mampu merancang struktur routing web dan API yang rapi, memakai named route, middleware group, serta Route Model Binding.</li></ol>'
    }
  ],
  recap: [
    '<code>routes/web.php</code> bersifat stateful (session &amp; CSRF), sedangkan <code>routes/api.php</code> stateless dengan prefix otomatis <code>/api</code>.',
    'Selalu definisikan route statis (<code>/tasks/create</code>) di atas route dinamis (<code>/tasks/{task}</code>).',
    'Manfaatkan <b>Named Route</b> dan <b>Route Model Binding</b> agar tautan aman di-refactor dan query boilerplate berkurang.',
    'Gunakan <code>php artisan route:list</code> sebagai alat audit cepat untuk memeriksa seluruh endpoint aktif.'
  ]
});
