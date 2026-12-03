/* ============================================================
   Pelajaran Laravel — 03: Controller, Request & Response
   (Tahap 2: Controller, Request, dan Response)
   ============================================================ */
'use strict';

window.LARAVEL_LESSONS = window.LARAVEL_LESSONS || [];

window.LARAVEL_LESSONS.push({
  id: 'controller-request-response',
  title: 'Controller, Request & Response',
  chapter: 'Routing, Controller & Blade',
  duration: '17 menit',
  intro: [
    'Menulis seluruh logika aplikasi sebagai <i>closure</i> di dalam file <code>routes/web.php</code> akan membuat file routing cepat membengkak dan tidak bisa di-cache oleh <code>php artisan route:cache</code>. <b>Controller</b> hadir untuk mengorganisasi penanganan request yang saling berkaitan ke dalam satu kelas PHP yang rapi.',
    'Laravel mengikuti konvensi RESTful melalui <b>Resource Controller</b> dengan tujuh method standar (<code>index</code>, <code>create</code>, <code>store</code>, <code>show</code>, <code>edit</code>, <code>update</code>, <code>destroy</code>) yang dapat didaftarkan hanya dengan satu baris <code>Route::resource()</code>.',
    'Di pelajaran ini kita membahas cara membaca input dari objek <code>Illuminate\\Http\\Request</code>, memvalidasi dengan Form Request dasar, mengembalikan berbagai jenis response (View, Redirect dengan Flash Session, JSON, Download), serta menjaga controller tetap ramping.'
  ],
  objectives: [
    'Membuat controller standar, invokable controller (__invoke), dan resource controller (--resource / --api)',
    'Memetakan 7 aksi CRUD standar menggunakan Route::resource() dan Route::apiResource()',
    'Mengakses input query, body, header, dan file dari objek Request secara aman',
    'Mengembalikan View, Redirect beserta Flash Session, JSON dengan status code tepat, dan file response'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>7 Aksi Standar Resource Controller</h3><p>Saat membuat <code>php artisan make:controller TaskController --resource --model=Task</code>, Laravel menyiapkan tujuh method yang konsisten dengan HTTP verb dan konvensi nama route:</p><table><thead><tr><th>HTTP Verb</th><th>URI</th><th>Method Controller</th><th>Nama Route</th></tr></thead><tbody><tr><td><code>GET</code></td><td><code>/tasks</code></td><td><code>index()</code></td><td><code>tasks.index</code></td></tr><tr><td><code>GET</code></td><td><code>/tasks/create</code></td><td><code>create()</code></td><td><code>tasks.create</code></td></tr><tr><td><code>POST</code></td><td><code>/tasks</code></td><td><code>store()</code></td><td><code>tasks.store</code></td></tr><tr><td><code>GET</code></td><td><code>/tasks/{task}</code></td><td><code>show(Task $task)</code></td><td><code>tasks.show</code></td></tr><tr><td><code>GET</code></td><td><code>/tasks/{task}/edit</code></td><td><code>edit(Task $task)</code></td><td><code>tasks.edit</code></td></tr><tr><td><code>PUT/PATCH</code></td><td><code>/tasks/{task}</code></td><td><code>update(Request $r, Task $task)</code></td><td><code>tasks.update</code></td></tr><tr><td><code>DELETE</code></td><td><code>/tasks/{task}</code></td><td><code>destroy(Task $task)</code></td><td><code>tasks.destroy</code></td></tr></tbody></table><p>Untuk endpoint JSON murni tanpa halaman form HTML, gunakan <code>Route::apiResource()</code> (atau generator <code>--api</code>) yang otomatis mengecualikan method <code>create</code> dan <code>edit</code>.</p>`
    },
    {
      type: 'example',
      title: 'Resource Controller CRUD dengan Request, Redirect + Flash Session, dan JSON',
      lang: 'php',
      output: false,
      code: `<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreTaskRequest;
use App\Models\Task;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\View\View;

class TaskController extends Controller
{
    public function index(Request $request): View
    {
        $status = $request->query('status');
        $tasks = Task::query()
            ->when($status, fn ($q) => $q->where('status', $status))
            ->latest()
            ->paginate(10);

        return view('tasks.index', compact('tasks', 'status'));
    }

    public function store(StoreTaskRequest $request): RedirectResponse
    {
        $task = $request->user()->tasks()->create($request->validated());

        return redirect()
            ->route('tasks.show', $task)
            ->with('status', 'Tugas berhasil disimpan.');
    }

    public function apiSummary(Request $request): JsonResponse
    {
        return response()->json([
            'total' => Task::count(),
            'filter' => $request->input('priority', 'all'),
        ], 200);
    }
}`,
      explain: [
        '<code>$request->query(\'status\')</code> membaca query string (<code>?status=todo</code>), sedangkan <code>$request->input()</code> membaca query maupun body POST/JSON. Pada <code>store()</code>, memakai <code>$request->validated()</code> jauh lebih aman daripada <code>$request->all()</code>.',
        '<code>->with(\'status\', \'...\')</code> menyimpan pesan sementara ke dalam <b>Flash Session</b>—pesan ini hanya bertahan untuk satu request berikutnya dan otomatis terhapus setelah halaman hasil redirect dirender.',
        'Pemisahan tanggung jawab: validasi dipindah ke <code>StoreTaskRequest</code>, dan bila proses bisnis kompleks (misal kirim notifikasi + kalkulasi skor), pindahkan ke kelas Service/Action agar controller tetap tipis.'
      ]
    },
    {
      type: 'example',
      title: 'Mendaftarkan Resource Route, Invokable Controller, dan Response Khusus',
      lang: 'php',
      output: false,
      code: `<?php
// routes/web.php
use App\Http\Controllers\ExportTasksCsvController;
use App\Http\Controllers\TaskController;
use Illuminate\Support\Facades\Route;

// Daftarkan hanya aksi yang dibutuhkan dengan only() atau except()
Route::resource('tasks', TaskController::class)->except(['destroy']);

// Single Action (Invokable) Controller untuk satu tugas spesifik
Route::get('/tasks-export', ExportTasksCsvController::class)->name('tasks.export');

// Contoh Download & Custom Header Response
Route::get('/panduan-pdf', function () {
    return response()->download(storage_path('app/public/panduan.pdf'), 'panduan-laravel.pdf');
});`,
      explain: [
        '<b>Invokable Controller</b> (dibuat dengan <code>php artisan make:controller ExportTasksCsvController --invokable</code>) hanya memiliki satu method <code>__invoke()</code>, ideal untuk aksi tunggal seperti ekspor CSV atau webhook.',
        'Selain <code>view()</code> dan <code>json()</code>, objek <code>response()</code> menyediakan <code>download()</code>, <code>file()</code> (tampil inline di browser), serta <code>noContent()</code> (status 204).'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: Siklus CRUD Controller & Flash Session',
      lang: 'html',
      hint: 'Uji aksi Store (redirect + flash session) atau JSON API Summary untuk mengamati perbedaan response web stateful dan API stateless.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; margin: 14px; background: #f8fafc; color: #0f172a; font-size: 13px; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px; }
  input, select { width: 100%; box-sizing: border-box; padding: 6px 8px; border: 1px solid #cbd5e1; border-radius: 6px; margin-bottom: 8px; }
  button { background: #dc2626; color: #fff; border: 0; padding: 7px 12px; border-radius: 6px; cursor: pointer; font-weight: 700; margin-right: 6px; }
  button.sec { background: #0f172a; }
  .flash { background: #ecfdf5; border: 1px solid #86efac; color: #166534; padding: 8px; border-radius: 6px; margin-bottom: 8px; display: none; }
  pre { background: #0f172a; color: #e2e8f0; padding: 10px; border-radius: 6px; font-size: 12px; margin: 8px 0 0; overflow-x: auto; }
</style>
</head>
<body>
  <div class="grid">
    <div class="card">
      <div style="font-weight:700;margin-bottom:8px;">Simulasi Request ke TaskController</div>
      <label>Judul Tugas</label>
      <input id="title" value="Refactor Controller">
      <label>Mode Response</label>
      <select id="mode">
        <option value="web">POST /tasks (Redirect + Flash Session)</option>
        <option value="json">GET /api/tasks/summary (JSON Response)</option>
      </select>
      <button id="send">Kirim Request</button>
      <button id="reload" class="sec">Muat Ulang Halaman</button>
    </div>
    <div class="card">
      <div style="font-weight:700;margin-bottom:8px;">Output Controller &amp; Session</div>
      <div id="flash" class="flash"></div>
      <pre id="out"></pre>
    </div>
  </div>
  <script>
    var flashMsg = '';
    var items = ['Setup Podman', 'Desain Routing'];
    function render(meta) {
      var fl = document.getElementById('flash');
      if (flashMsg) {
        fl.style.display = 'block';
        fl.textContent = 'Flash Session ("status"): ' + flashMsg;
        flashMsg = '';
      } else {
        fl.style.display = 'none';
      }
      document.getElementById('out').textContent = meta;
    }
    document.getElementById('send').onclick = function () {
      var mode = document.getElementById('mode').value;
      var t = document.getElementById('title').value.trim();
      if (mode === 'web') {
        if (t.length < 3) {
          render('HTTP 302 Redirect back()\\nErrors: { title: "Minimal 3 karakter" }');
          return;
        }
        items.push(t);
        flashMsg = 'Tugas "' + t + '" berhasil disimpan!';
        render('1) POST /tasks -> HTTP 302 Found -> Location: /tasks\\n2) Browser otomatis GET /tasks -> HTTP 200 OK\\nTotal tugas: ' + items.length);
      } else {
        render('HTTP 200 OK\\nContent-Type: application/json\\n' + JSON.stringify({ total: items.length, tasks: items }, null, 2));
      }
    };
    document.getElementById('reload').onclick = function () {
      render('GET /tasks (reload manual)\\nPerhatikan Flash Session kini sudah kosong (sekali pakai).\\nTotal tugas: ' + items.length);
    };
    render('Pilih mode lalu tekan Kirim Request.');
  </script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Prinsip Fat Model / Service, Skinny Controller',
      text: '<p>Tugas utama Controller hanyalah tiga hal: menerima request (yang sudah divalidasi Form Request), memanggil query atau Service untuk bekerja, lalu mengembalikan Response (View/Redirect/JSON). Hindari menumpuk puluhan baris kalkulasi bisnis atau pemanggilan API pihak ketiga langsung di method controller.</p>'
    },
    {
      type: 'warn',
      title: 'Hindari $request->all() Langsung ke Model::create()',
      text: '<p>Melempar <code>$request->all()</code> langsung ke <code>create()</code> atau <code>update()</code> membuka celah keamanan jika properti <code>$fillable</code> lengah. Gunakan <code>$request->validated()</code> atau <code>$request->only([...])</code> agar hanya field yang diizinkan yang diproses.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Resource Controller', 'Controller konvensi Laravel yang menangani 7 aksi CRUD standar untuk satu resource data.'],
        ['Invokable Controller', 'Controller berisi satu method __invoke() untuk menangani tepat satu aksi atau endpoint.'],
        ['Flash Session', 'Data session berumur satu request berikutnya (redirect()->with()), ideal untuk notifikasi sukses/gagal.'],
        ['Route::resource()', 'Helper router yang otomatis mendaftarkan 7 route CRUD ke sebuah Resource Controller.'],
        ['Route::apiResource()', 'Varian api dari Route::resource() yang mengecualikan route form HTML (create dan edit).'],
        ['Response JSON', 'Helper response()->json($data, $status) yang mengatur header Content-Type: application/json dan status code HTTP.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat <code>TaskController</code> menggunakan perintah <code>php artisan make:controller TaskController --resource --model=Task</code> di container Podman.</li><li>Daftarkan dengan <code>Route::resource(\'tasks\', TaskController::class)</code> lalu periksa ke-7 route hasilnya di <code>route:list</code>.</li><li>Implementasikan method <code>store()</code> yang mengembalikan <code>redirect()->route(\'tasks.index\')->with(\'status\', \'Tugas dibuat\')</code> dan satu method JSON endpoint.</li><li><b>Checkpoint:</b> Anda mampu membangun alur CRUD controller yang terstruktur, memisahkan logika validasi, dan memanfaatkan flash session serta JSON response.</li></ol>'
    }
  ],
  recap: [
    '<code>Route::resource()</code> dan <code>--resource</code> menyeragamkan konvensi CRUD tanpa perlu mengetik route satu per satu.',
    'Gunakan <code>$request->validated()</code> dan hindari <code>$request->all()</code> agar hanya data tervalidasi yang menyentuh database.',
    '<code>redirect()->with()</code> menyimpan pesan sementara di Flash Session untuk satu siklus halaman berikutnya.',
    'Jaga controller tetap ramping dengan mendelegasikan validasi ke Form Request dan logika kompleks ke Service.'
  ]
});
