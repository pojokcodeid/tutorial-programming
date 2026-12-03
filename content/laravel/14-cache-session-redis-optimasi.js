/* ============================================================
   Pelajaran Laravel — 14: Cache, Session, Redis & Optimasi Query
   (Tahap 12: Cache, Session, dan Optimasi Query)
   ============================================================ */
'use strict';

window.LARAVEL_LESSONS = window.LARAVEL_LESSONS || [];

window.LARAVEL_LESSONS.push({
  id: 'cache-session-redis-optimasi',
  title: 'Cache, Session, Redis & Optimasi Query',
  chapter: 'Asinkron, Cache & Optimasi',
  duration: '19 menit',
  intro: [
    'Saat trafik meningkat, basis data relasional (MariaDB/PostgreSQL) hampir selalu menjadi titik leher botol pertama. Sebelum menaikkan spesifikasi server, dua langkah paling efektif adalah mengurangi beban query berulang memakai <b>Caching</b> serta mempercepat query itu sendiri dengan <b>Database Indexing</b> dan seleksi kolom yang tepat.',
    'Di lingkungan multi-container Podman (atau server horizontal dengan lebih dari satu node PHP-FPM), menyimpan session dan cache ke file lokal tidak lagi aman karena tiap container punya disk lokal terpisah. <b>Redis</b> hadir sebagai backend bersama super cepat di memori untuk <i>Cache</i>, <i>Session</i>, <i>RateLimiter</i>, dan <i>Queue</i> sekaligus.',
    'Di pelajaran ini kita membahas <code>Cache::remember()</code>, strategi <i>cache invalidation</i> dengan <code>forget()</code> atau <i>Cache Tags</i>, analisis query lambat memakai <code>EXPLAIN</code>, pemilihan kolom spesifik dengan <code>select()</code>, serta perintah optimasi <code>config:cache</code>, <code>route:cache</code>, dan <code>view:cache</code>.'
  ],
  objectives: [
    'Mengonfigurasi Redis sebagai backend bersama untuk Cache, Session, dan RateLimiter di Podman',
    'Menggunakan Cache::remember() dengan TTL tepat serta melakukan cache invalidation saat data berubah',
    'Mendiagnosis bottleneck query database menggunakan EXPLAIN, indeks komposit, eager loading, dan select()',
    'Mengoptimalkan kompilasi framework melalui route:cache, config:cache, dan view:cache (php artisan optimize)'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Peran Redis &amp; Strategi Cache Invalidation</h3><p>Cache menyimpan hasil komputasi atau query yang sering dibaca tapi jarang berubah (contoh: daftar kategori, statistik ringkasan dashboard) selama durasi tertentu (<b>TTL</b> — <i>Time To Live</i>). Tantangan terpenting cache adalah <b>invalidation</b>: memastikan pengguna tidak melihat data usang setelah record di-update.</p><table><thead><tr><th>Strategi</th><th>Cara Kerja</th><th>Kapan Dipakai</th></tr></thead><tbody><tr><td><b>TTL Berbasis Waktu</b></td><td><code>Cache::remember('stats', 300, ...)</code> kedaluwarsa tiap 5 menit</td><td>Statistik dashboard / analitik yang toleran selisih beberapa menit</td></tr><tr><td><b>Explicit Forget</b></td><td>Memanggil <code>Cache::forget('categories.all')</code> di Model Observer/Controller</td><td>Data master seperti kategori, pengaturan situs</td></tr><tr><td><b>Cache Tags (Redis)</b></td><td><code>Cache::tags(['tasks'])-&gt;flush()</code> menghapus sekelompok kunci terkait</td><td>Daftar dengan banyak kombinasi filter halaman</td></tr></tbody></table>`
    },
    {
      type: 'example',
      title: 'Cache::remember(), Cache Tags, Invalidation, dan Query Select Minimal',
      lang: 'php',
      output: false,
      code: `<?php
use App\Models\Category;
use App\Models\Task;
use Illuminate\Support\Facades\Cache;

// 1. Cache daftar kategori selama 10 menit (600 detik)
$categories = Cache::remember('categories.all', 600, function () {
    return Category::query()->select(['id', 'name', 'slug'])->orderBy('name')->get();
});

// 2. Cache invalidation otomatis setiap kali kategori dibuat/diubah/dihapus (di Model booted())
protected static function booted(): void
{
    static::saved(fn () => Cache::forget('categories.all'));
    static::deleted(fn () => Cache::forget('categories.all'));
}

// 3. Cache Tags (hanya didukung driver Redis/Memcached, tidak didukung file/database)
$summary = Cache::tags(['dashboard', "user:{$userId}"])
    ->remember("summary.{$userId}", now()->addMinutes(5), function () use ($userId) {
        return Task::query()
            ->where('user_id', $userId)
            ->selectRaw('status, COUNT(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status');
    });`,
      explain: [
        'Memilih hanya kolom <code>select([\'id\', \'name\', \'slug\'])</code> mengurangi ukuran payload serialisasi yang disimpan di Redis dan menghemat trafik jaringan antara MariaDB, PHP, dan Redis.',
        'Mendaftarkan event model <code>static::saved()</code> dan <code>static::deleted()</code> di method <code>booted()</code> memastikan cache langsung dibersihkan setiap kali kategori diperbarui dari mana pun.'
      ]
    },
    {
      type: 'example',
      title: 'Query Profiling, EXPLAIN Index, dan Cache Framework Produksi',
      lang: 'php',
      output: false,
      code: `<?php
// Profiling jumlah dan waktu eksekusi SQL selama debugging lokal
use Illuminate\Support\Facades\DB;

DB::enableQueryLog();
$tasks = Task::query()
    ->select(['id', 'user_id', 'title', 'status', 'created_at'])
    ->with(['user:id,name'])
    ->where('status', 'open')
    ->latest()
    ->limit(20)
    ->get();
$queries = DB::getQueryLog();

// Memeriksa rencana eksekusi SQL (pastikan kolom 'type' bukan 'ALL' / full scan)
$plan = DB::select('EXPLAIN SELECT id, title FROM tasks WHERE status = ? ORDER BY created_at DESC LIMIT 20', ['open']);`,
      explain: [
        'Pada hasil <code>EXPLAIN</code>, jika kolom <code>type</code> bernilai <code>ALL</code> dan kolom <code>key</code> bernilai <code>NULL</code>, artinya MariaDB memindai seluruh baris tabel! Tambahkan indeks komposit <code>$table->index([\'status\', \'created_at\'])</code> di migration.',
        'Untuk produksi, jalankan <code>php artisan optimize</code> yang sekaligus mengompilasi <code>config:cache</code>, <code>route:cache</code>, <code>view:cache</code>, dan <code>event:cache</code>.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: Simulator Cache Hit/Miss, TTL & Invalidation',
      lang: 'html',
      hint: 'Kirim request dashboard berulang kali untuk melihat Cache Miss vs Cache Hit di Redis, lalu ubah data untuk menguji Cache Invalidation.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; margin: 14px; background: #f8fafc; color: #0f172a; font-size: 13px; }
  .bar { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 10px; }
  button { background: #dc2626; color: #fff; border: 0; padding: 6px 10px; border-radius: 6px; font-weight: 700; cursor: pointer; font-size: 12px; }
  button.sec { background: #0f172a; }
  .metrics { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-bottom: 10px; }
  .m { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 8px; text-align: center; }
  .m b { font-size: 18px; display: block; }
  pre { background: #0f172a; color: #e2e8f0; padding: 10px; border-radius: 6px; font-size: 11.5px; margin: 0; overflow: auto; max-height: 155px; }
</style>
</head>
<body>
  <div class="bar">
    <button onclick="hitDashboard()">Buka Dashboard (Cache::remember)</button>
    <button class="sec" onclick="addTask()">Tambah Tugas + Cache::forget()</button>
    <button class="sec" onclick="expireTtl()">Simulasikan TTL Habis</button>
  </div>
  <div class="metrics">
    <div class="m"><span>DB Hits</span><b id="dbCnt">0</b></div>
    <div class="m"><span>Redis Cache Hits</span><b id="rdCnt">0</b></div>
    <div class="m"><span>Status Cache Key</span><b id="cState">MISS</b></div>
  </div>
  <pre id="log"></pre>
  <script>
    var dbTotal = 12, cachedVal = null, dbHits = 0, rdHits = 0, logs = [];
    function render() {
      document.getElementById('dbCnt').textContent = dbHits;
      document.getElementById('rdCnt').textContent = rdHits;
      document.getElementById('cState').textContent = cachedVal !== null ? 'HIT (total=' + cachedVal + ')' : 'EMPTY / MISS';
      document.getElementById('log').textContent = logs.slice(0, 7).join('\\n');
    }
    window.hitDashboard = function () {
      if (cachedVal !== null) {
        rdHits++;
        logs.unshift('[0.4ms] CACHE HIT Redis key="tasks.count" -> value=' + cachedVal + ' (0 query SQL)');
      } else {
        dbHits++;
        cachedVal = dbTotal;
        logs.unshift('[18.2ms] CACHE MISS -> Query SELECT COUNT(*) FROM tasks (' + dbTotal + ') -> Simpan ke Redis (TTL 300s)');
      }
      render();
    };
    window.addTask = function () {
      dbTotal++;
      cachedVal = null;
      logs.unshift('Task baru disimpan (total DB=' + dbTotal + ') -> Cache::forget("tasks.count") dijalankan.');
      render();
    };
    window.expireTtl = function () {
      cachedVal = null;
      logs.unshift('TTL 300s habis -> key "tasks.count" otomatis dihapus oleh Redis.');
      render();
    };
    hitDashboard();
  </script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Gunakan Cache::lock() untuk Mencegah Cache Stampede pada Query Berat',
      text: '<p>Ketika cache key populer kedaluwarsa dan 100 request datang di detik yang sama, semua 100 request akan menggempur database bersamaan (<i>Cache Stampede</i>). Bungkus perhitungan berat dengan <code>Cache::flexible()</code> (stale-while-revalidate di Laravel 11.23+) atau <code>Cache::lock(\'rebuild-report\', 10)-&gt;block(5, ...)</code>.</p>'
    },
    {
      type: 'warn',
      title: 'Jangan Menyimpan Data Privat User di Key Cache Global Tanpa User ID',
      text: '<p>Kesalahan fatal yang sering terjadi adalah menulis <code>Cache::remember(\'my-tasks\', ...)</code> tanpa menyertakan <code>$user-&gt;id</code> pada key-nya! Akibatnya user B akan melihat data tugas milik user A dari Redis. Selalu sertakan identitas pemilik atau tenant pada cache key untuk data non-publik, dan jangan cache token/kredensial mentah tanpa enkripsi.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Cache::remember()', 'Mengambil nilai dari cache jika ada, atau menjalankan closure lalu menyimpannya dengan TTL tertentu jika miss.'],
        ['TTL (Time To Live)', 'Durasi masa berlaku sebuah entri cache sebelum kedaluwarsa dan dihapus otomatis.'],
        ['Cache Invalidation', 'Proses menghapus atau memperbarui entri cache ketika data sumbernya di database berubah.'],
        ['Cache Tags', 'Pengelompokan entri cache berdasarkan tag agar banyak kunci terkait bisa di-flush sekaligus (Redis/Memcached).'],
        ['Redis', 'Basis data in-memory super cepat yang dipakai Laravel sebagai store bersama untuk Cache, Session, dan Queue.'],
        ['EXPLAIN', 'Perintah SQL untuk menginspeksi rencana eksekusi query (indeks yang dipakai, estimasi baris, full table scan).']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Pastikan <code>CACHE_STORE=redis</code> dan <code>SESSION_DRIVER=redis</code> aktif di <code>examples/laravel-podman/.env</code> lalu cek koneksinya dengan <code>podman compose exec redis redis-cli keys "*"</code>.</li><li>Terapkan <code>Cache::remember(\'categories.all\', 300, ...)</code> pada halaman daftar tugas serta invalidasi <code>Cache::forget()</code> saat kategori diubah.</li><li>Jalankan <code>EXPLAIN</code> lewat <code>php artisan tinker</code> pada query filter tabel <code>tasks</code> untuk memastikan indeks status terpakai.</li><li><b>Checkpoint:</b> Anda mampu mengukur bottleneck query SQL, mengindeks kolom dengan tepat, memanfaatkan Redis untuk cache/session, dan menjalankan invalidasi cache yang aman.</li></ol>'
    }
  ],
  recap: [
    'Pakai <b>Redis</b> di arsitektur container/multi-node untuk menyatukan Cache, Session, RateLimiter, dan Queue.',
    'Selalu pasangkan <code>Cache::remember()</code> dengan strategi <b>invalidation</b> (TTL atau <code>forget()</code> saat data berubah).',
    'Sertakan <code>user_id</code> di key cache untuk data privat agar tidak terjadi kebocoran data lintas pengguna.',
    'Gunakan <code>select()</code> kolom minimal, <code>with()</code>, indeks komposit, dan <code>EXPLAIN</code> sebelum menambah cache.'
  ]
});
