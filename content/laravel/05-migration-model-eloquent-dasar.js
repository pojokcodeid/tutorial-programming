/* ============================================================
   Pelajaran Laravel — 05: Migration, Schema Builder, Model & Eloquent CRUD
   (Tahap 4 Bagian 1: Database Laravel)
   ============================================================ */
'use strict';

window.LARAVEL_LESSONS = window.LARAVEL_LESSONS || [];

window.LARAVEL_LESSONS.push({
  id: 'migration-model-eloquent-dasar',
  title: 'Migration, Schema Builder, Model & Eloquent CRUD',
  chapter: 'Database & Eloquent ORM',
  duration: '19 menit',
  intro: [
    'Mengelola struktur tabel secara manual lewat klien SQL mudah menimbulkan ketidaksinkronan antaranggota tim. <b>Migration</b> berperan sebagai version control untuk skema database: setiap penambahan tabel, kolom, indeks, atau foreign key dicatat dalam file PHP berurutan yang dapat dijalankan (<code>migrate</code>) maupun dibatalkan (<code>rollback</code>).',
    'Untuk berinteraksi dengan baris data tanpa menulis string SQL berulang, Laravel menyediakan <b>Eloquent ORM</b>—implementasi pola Active Record tempat setiap tabel direpresentasikan oleh satu kelas Model PHP (misalnya tabel <code>tasks</code> dipetakan ke model <code>App\\Models\\Task</code>).',
    'Di pelajaran ini kita menguasai Schema Builder, proteksi <i>mass assignment</i> (<code>$fillable</code> vs <code>$guarded</code>), perbedaan Query Builder dan Eloquent, casting tipe data &amp; accessor/mutator, serta fitur <b>Soft Deletes</b>.'
  ],
  objectives: [
    'Membuat, menjalankan, dan melakukan rollback migration tabel beserta foreign key constraint menggunakan Schema Builder',
    'Memahami konvensi penamaan Model Eloquent dan melindungi mass assignment lewat $fillable atau $guarded',
    'Melakukan operasi Create, Read, Update, Delete dengan Eloquent maupun Query Builder (DB::table)',
    'Menerapkan attribute casting, Attribute accessor/mutator, serta SoftDeletes pada Model'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Konvensi Eloquent &amp; Perbandingan Query Builder vs Eloquent</h3><p>Secara bawaan, Eloquent memetakan nama kelas tunggal PascalCase menjadi nama tabel jamak snake_case (<code>Task</code> &rarr; <code>tasks</code>, <code>Category</code> &rarr; <code>categories</code>), mengasumsikan primary key bernama <code>id</code>, dan mengelola kolom <code>created_at</code>/<code>updated_at</code> otomatis.</p><table><thead><tr><th>Aspek</th><th>Query Builder (<code>DB::table()</code>)</th><th>Eloquent ORM (<code>Task::query()</code>)</th></tr></thead><tbody><tr><td><b>Hasil query</b></td><td>Mengembalikan <code>stdClass</code> ringan</td><td>Mengembalikan objek <code>Model</code> &amp; <code>Collection</code></td></tr><tr><td><b>Relasi &amp; Casting</b></td><td>Harus <code>join()</code> dan konversi manual</td><td>Relasi (<code>$task-&gt;user</code>), casts, events otomatis</td></tr><tr><td><b>Kapan dipakai</b></td><td>Agregasi laporan berat atau query analitik mentah</td><td>Seluruh operasi domain &amp; CRUD aplikasi</td></tr></tbody></table>`
    },
    {
      type: 'example',
      title: 'Migration dengan Foreign Key, Index, dan SoftDeletes',
      lang: 'php',
      output: false,
      code: `<?php
// database/migrations/2026_01_01_000100_create_tasks_table.php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tasks', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('category_id')->nullable()->constrained()->nullOnDelete();
            $table->string('title', 160);
            $table->text('description')->nullable();
            $table->string('status', 20)->default('todo')->index();
            $table->json('tags')->nullable();
            $table->boolean('is_pinned')->default(false);
            $table->timestamp('due_at')->nullable();
            $table->softDeletes();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tasks');
    }
};`,
      explain: [
        '<code>foreignId(\'user_id\')->constrained()->cascadeOnDelete()</code> otomatis membuat kolom <code>UNSIGNED BIGINT</code> beserta constraint foreign key ke tabel <code>users(id)</code>.',
        '<code>$table->softDeletes()</code> menambah kolom nullable <code>deleted_at</code>; saat <code>$task-&gt;delete()</code> dipanggil, baris tidak terhapus permanen melainkan ditandai waktunya.',
        'Jalankan skema di Podman dengan <code>podman compose exec app php artisan migrate</code>, atau batalkan batch terakhir dengan <code>php artisan migrate:rollback</code>.'
      ]
    },
    {
      type: 'example',
      title: 'Model Eloquent: $fillable, casts(), Accessor/Mutator, dan CRUD',
      lang: 'php',
      output: false,
      code: `<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Task extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'user_id', 'category_id', 'title', 'description',
        'status', 'tags', 'is_pinned', 'due_at',
    ];

    protected function casts(): array
    {
        return [
            'tags' => 'array',
            'is_pinned' => 'boolean',
            'due_at' => 'datetime',
        ];
    }

    // Mutator & Accessor modern: rapikan spasi saat simpan, huruf kapital awal saat baca
    protected function title(): Attribute
    {
        return Attribute::make(
            get: fn (string $value) => ucfirst($value),
            set: fn (string $value) => trim($value),
        );
    }
}

// Operasi CRUD Eloquent
$task = Task::create([
    'user_id' => 1,
    'title' => '  setup podman lab  ',
    'tags' => ['docker', 'php'],
    'is_pinned' => true,
]);
$task->update(['status' => 'done']);
$task->delete(); // Soft delete: mengisi deleted_at
Task::withTrashed()->find($task->id)?->restore();`,
      explain: [
        '<code>$fillable</code> bertindak sebagai whitelist kolom yang boleh diisi melalui <code>Task::create([...])</code> atau <code>$task-&gt;update([...])</code> sehingga user jahat tidak bisa menyuntik kolom sensitif seperti <code>is_admin</code>.',
        'Method <code>casts()</code> (konvensi modern Laravel 11+) otomatis mengubah kolom JSON di database menjadi array PHP dan kolom tinyint menjadi boolean murni.',
        'Trait <code>SoftDeletes</code> otomatis menyembunyikan data terhapus dari query normal; gunakan <code>withTrashed()</code> atau <code>onlyTrashed()</code> untuk mengaudit atau memulihkan (<code>restore()</code>).'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: Mass Assignment ($fillable), Casts & Soft Deletes',
      lang: 'html',
      hint: 'Kirim payload dengan kolom ekstra berbahaya dan uji Delete vs Restore untuk mengamati perlindungan $fillable dan perilaku SoftDeletes.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; margin: 14px; background: #f8fafc; color: #0f172a; font-size: 13px; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px; }
  textarea { width: 100%; box-sizing: border-box; font-family: monospace; font-size: 12px; padding: 8px; border: 1px solid #cbd5e1; border-radius: 6px; }
  button { background: #dc2626; color: #fff; border: 0; padding: 6px 10px; border-radius: 6px; cursor: pointer; font-weight: 700; margin: 6px 4px 0 0; font-size: 12px; }
  button.sec { background: #0f172a; }
  pre { background: #0f172a; color: #e2e8f0; padding: 10px; border-radius: 6px; font-size: 12px; margin: 8px 0 0; overflow-x: auto; }
</style>
</head>
<body>
  <div class="grid">
    <div class="card">
      <div style="font-weight:700;margin-bottom:6px;">Payload Task::create($input)</div>
      <div style="font-size:11.5px;color:#475569;margin-bottom:6px;"><code>$fillable = ['title', 'status', 'tags', 'is_pinned']</code></div>
      <textarea id="payload" rows="7">{
  "title": "  audit migration  ",
  "status": "todo",
  "tags": ["db", "schema"],
  "is_pinned": 1,
  "role": "superadmin"
}</textarea>
      <div>
        <button id="createBtn">Task::create()</button>
        <button id="delBtn" class="sec">$task->delete()</button>
        <button id="resBtn" class="sec">$task->restore()</button>
      </div>
    </div>
    <div class="card">
      <div style="font-weight:700;margin-bottom:6px;">State Baris Tabel &amp; Output Eloquent</div>
      <pre id="out"></pre>
    </div>
  </div>
  <script>
    var fillable = ['title', 'status', 'tags', 'is_pinned'];
    var row = null;
    function show(msg) {
      var vis = row && !row.deleted_at ? 'Tampil di Task::all()' : (row ? 'Tersembunyi (hanya muncul di Task::withTrashed())' : 'Belum ada data');
      document.getElementById('out').textContent = msg + '\\n\\nStatus Query: ' + vis + '\\nRow DB: ' + JSON.stringify(row, null, 2);
    }
    document.getElementById('createBtn').onclick = function () {
      try {
        var inp = JSON.parse(document.getElementById('payload').value);
        var dropped = Object.keys(inp).filter(function (k) { return fillable.indexOf(k) === -1; });
        var cleanTitle = String(inp.title || '').trim();
        cleanTitle = cleanTitle ? cleanTitle.charAt(0).toUpperCase() + cleanTitle.slice(1) : '';
        row = {
          id: 1,
          title: cleanTitle,
          status: inp.status || 'todo',
          tags: Array.isArray(inp.tags) ? inp.tags : [],
          is_pinned: Boolean(inp.is_pinned),
          deleted_at: null
        };
        show('Disimpan! Kolom ditolak oleh $fillable: ' + (dropped.length ? dropped.join(', ') : '(tidak ada)'));
      } catch (e) {
        document.getElementById('out').textContent = 'JSON tidak valid: ' + e.message;
      }
    };
    document.getElementById('delBtn').onclick = function () {
      if (!row) return;
      row.deleted_at = new Date().toISOString();
      show('Soft delete dijalankan (deleted_at terisi, baris fisik tetap ada).');
    };
    document.getElementById('resBtn').onclick = function () {
      if (!row) return;
      row.deleted_at = null;
      show('Data dipulihkan via restore() (deleted_at kembali null).');
    };
    document.getElementById('createBtn').click();
  </script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Aktifkan Model::shouldBeStrict() di Development untuk Menangkap Kesalahan Dini',
      text: '<p>Tambahkan <code>Model::preventSilentlyDiscardingAttributes(! app()-&gt;isProduction());</code> di <code>AppServiceProvider::boot()</code> agar Laravel langsung melempar exception saat ada kode yang tak sengaja mencoba mengisi kolom di luar <code>$fillable</code>.</p>'
    },
    {
      type: 'warn',
      title: 'Jangan Mengubah File Migration yang Sudah Dijalankan di Tim/Production',
      text: '<p>Jika migration <code>create_tasks_table</code> sudah di-push dan dijalankan rekan tim atau server staging, jangan mengedit file tersebut lalu berharap <code>php artisan migrate</code> mengulanginya. Buat file migration baru (misal <code>add_priority_to_tasks_table</code>) dengan method <code>up()</code> dan <code>down()</code> yang seimbang.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Migration', 'Berkas PHP terurut waktu yang mendefinisikan perubahan skema database secara reproducible (up & down).'],
        ['Schema Builder', 'API fluent Laravel (Schema::create, Blueprint) untuk membuat tabel lintas database (MySQL/PostgreSQL/SQLite).'],
        ['Eloquent ORM', 'Pemetaan relasional objek bergaya Active Record di Laravel untuk mengelola tabel lewat kelas Model PHP.'],
        ['Mass Assignment', 'Pengisian banyak kolom model sekaligus melalui array (create/update) yang wajib dibatasi $fillable atau $guarded.'],
        ['Attribute Casting', 'Konversi otomatis tipe kolom database (JSON, timestamp, integer) ke tipe native PHP/Carbon saat diakses.'],
        ['Soft Deletes', 'Pola penghapusan non-destruktif dengan mengisi timestamp deleted_at alih-alih menghapus baris SQL secara permanen.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat model dan migration sekaligus memakai <code>podman compose exec app php artisan make:model Category -m</code> lalu tambahkan foreign key <code>category_id</code> di tabel <code>tasks</code>.</li><li>Jalankan <code>php artisan migrate</code>, uji <code>php artisan migrate:rollback --step=1</code>, lalu jalankan ulang <code>migrate</code>.</li><li>Definisikan <code>$fillable</code>, <code>casts()</code>, dan trait <code>SoftDeletes</code> di <code>App\\Models\\Task</code>, lalu uji CRUD via <code>php artisan tinker</code>.</li><li><b>Checkpoint:</b> Anda menguasai pembuatan skema migration beserta rollback-nya serta operasi CRUD Eloquent yang aman dari mass assignment.</li></ol>'
    }
  ],
  recap: [
    'Gunakan <b>Migration</b> untuk seluruh perubahan skema tabel dan buat migration baru jika skema sudah ter-deploy.',
    'Selalu definisikan <code>$fillable</code> secara eksplisit pada setiap Model Eloquent.',
    'Manfaatkan <code>casts()</code> dan <code>Attribute::make()</code> untuk menjaga konsistensi tipe data di aplikasi.',
    '<code>SoftDeletes</code> melindungi data penting dari penghapusan tidak sengaja dan memudahkan fitur arsip/pemulihan.'
  ]
});
