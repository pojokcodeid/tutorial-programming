/* ============================================================
   Pelajaran Laravel — 16: Fitur Lanjut (Collections, Scheduler, Signed URL & DB Transaction)
   (Tahap 14: Fitur Laravel Tingkat Lanjut)
   ============================================================ */
'use strict';

window.LARAVEL_LESSONS = window.LARAVEL_LESSONS || [];

window.LARAVEL_LESSONS.push({
  id: 'fitur-lanjut-scheduler-transaction',
  title: 'Collections, Scheduler, Signed URL & DB Transaction',
  chapter: 'Kualitas, Fitur Lanjut & Keamanan',
  duration: '20 menit',
  intro: [
    'Setelah menguasai fondasi CRUD dan API, Laravel menyediakan seperangkat perkakas tingkat lanjut untuk kebutuhan produksi yang kompleks: <b>Collections</b> yang ekspresif (<code>map</code>, <code>filter</code>, <code>reduce</code>, <code>groupBy</code>), <b>Custom Middleware &amp; Custom Cast</b>, <b>Macro</b>, hingga <b>Localization</b> multibahasa.',
    'Untuk tugas pemeliharaan berkala tanpa menulis banyak entri cron di OS, Anda cukup menulis satu baris cron server menuju <code>schedule:run</code> dan mengatur jadwal seluruh tugas di <code>routes/console.php</code> bersama <b>Artisan Custom Command</b>.',
    'Di pelajaran ini kita juga mempelajari <b>Signed &amp; Temporary Signed URL</b> untuk tautan unduhan/verifikasi anti-ubah, menjaga konsistensi mutasi multi-tabel dengan <code>DB::transaction()</code> dan <i>Pessimistic Locking</i> (<code>lockForUpdate()</code>), serta gambaran konsep <b>Broadcasting (Laravel Reverb)</b>, <b>Multi-Tenancy</b>, dan dasar pembuatan <b>Package internal</b>.'
  ],
  objectives: [
    'Mengolah dataset menggunakan Collections (map, filter, reduce, groupBy), Custom Middleware, Custom Cast, dan Macro',
    'Membuat Artisan Custom Command dan menjadwalkannya lewat Task Scheduling (routes/console.php)',
    'Membuat serta memverifikasi Signed / Temporary Signed URL dan localization multibahasa',
    'Menjaga konsistensi mutasi multi-tabel menggunakan DB::transaction() dan lockForUpdate(), serta mengenal Reverb & Package development'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Ringkasan Perkakas Lanjutan &amp; Kapan Memakainya</h3><p>Prinsip penting pada tahap ini adalah <b>memilih fitur sesuai kebutuhan nyata</b>, bukan memaksakan kompleksitas hanya karena fiturnya tersedia:</p><table><thead><tr><th>Fitur Lanjutan</th><th>Masalah yang Diselesaikan</th><th>Contoh Kasus Nyata</th></tr></thead><tbody><tr><td><b>Collections</b></td><td>Transformasi array/hasil Eloquent deklaratif tanpa loop bersarang</td><td><code>$tasks->groupBy('status')->map->count()</code></td></tr><tr><td><b>Task Scheduling + Custom Command</b></td><td>Pekerjaan berkala terjadwal terpusat di kode Git</td><td>Arsip tiket selesai tiap jam 02:00, kirim ringkasan harian</td></tr><tr><td><b>Signed / Temporary Signed URL</b></td><td>Akses link publik terbatas waktu yang tak bisa dipalsukan parameternya</td><td>Tautan unduh invoice 15 menit tanpa wajib login</td></tr><tr><td><b><code>DB::transaction()</code> + <code>lockForUpdate()</code></b></td><td>Mencegah race condition &amp; data setengah tersimpan antar-tabel</td><td>Pemotongan stok inventaris + catat mutasi riwayat stok</td></tr><tr><td><b>Laravel Reverb (Broadcasting)</b></td><td>Mendorong pembaruan WebSocket real-time dari Event ke browser</td><td>Status tiket berubah langsung di layar agent tanpa refresh</td></tr><tr><td><b>Multi-Tenancy &amp; Package</b></td><td>Isolasi data per perusahaan/klien (<code>tenant_id</code> / DB terpisah) &amp; kode internal reusable</td><td>Aplikasi SaaS B2B atau package audit log milik perusahaan</td></tr></tbody></table>`
    },
    {
      type: 'example',
      title: 'DB::transaction() + Pessimistic Locking (lockForUpdate) & Signed URL',
      lang: 'php',
      output: false,
      code: `<?php
use App\Models\Product;
use App\Models\StockMovement;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\URL;

// 1. Transaksi atomik + pessimistic locking untuk stok keluar (cegah race condition minus)
DB::transaction(function () use ($productId, $qty) {
    $product = Product::query()->whereKey($productId)->lockForUpdate()->firstOrFail();

    if ($product->stock < $qty) {
        throw new \RuntimeException('Stok tidak mencukupi.');
    }

    $product->decrement('stock', $qty);
    StockMovement::create(['product_id' => $product->id, 'type' => 'out', 'qty' => $qty]);
});

// 2. Membuat Temporary Signed URL berlaku 30 menit
$signedUrl = URL::temporarySignedRoute('invoices.download', now()->addMinutes(30), ['invoice' => 55]);

// 3. Route penerima memverifikasi tanda tangan kriptografis otomatis via middleware 'signed'
Route::get('/invoices/{invoice}/download', function (Request $request, int $invoice) {
    return "Mengunduh invoice #{$invoice} dengan URL bertanda tangan sah.";
})->name('invoices.download')->middleware('signed');`,
      explain: [
        '<code>lockForUpdate()</code> mengunci baris produk di MariaDB/PostgreSQL hingga blok <code>DB::transaction()</code> selesai di-commit, sehingga dua kasir yang mengurangi stok bersamaan tidak akan menyebabkan stok bentrok atau minus.',
        'Middleware <code>signed</code> memvalidasi parameter query <code>?expires=...&amp;signature=...</code>; jika ada satu karakter saja diubah di URL (misal ganti <code>invoice=55</code> jadi <code>56</code>) atau waktunya lewat, Laravel langsung menolak dengan HTTP <b>403 Invalid Signature</b>.'
      ]
    },
    {
      type: 'example',
      title: 'Custom Artisan Command, Task Scheduling, Collections, Macro & Custom Middleware',
      lang: 'php',
      output: false,
      code: `<?php
// app/Console/Commands/ArchiveClosedTickets.php
namespace App\Console\Commands;

use App\Models\Ticket;
use Illuminate\Console\Command;

class ArchiveClosedTickets extends Command
{
    protected $signature = 'tickets:archive {--days=30 : Umur tiket selesai}';
    protected $description = 'Mengarsipkan tiket berstatus closed lebih dari N hari';

    public function handle(): int
    {
        $count = Ticket::query()
            ->where('status', 'closed')
            ->where('updated_at', '<', now()->subDays((int) $this->option('days')))
            ->delete();

        $this->info("Berhasil mengarsipkan {$count} tiket.");
        return self::SUCCESS;
    }
}

// routes/console.php (Task Scheduling)
use Illuminate\Support\Facades\Schedule;
Schedule::command('tickets:archive --days=30')->dailyAt('02:00')->withoutOverlapping();

// Transformasi Collection: groupBy + map + reduce
$totalUrgent = $tickets
    ->filter(fn ($t) => $t->status === 'open')
    ->groupBy('priority')
    ->map(fn ($group) => $group->count());`,
      explain: [
        '<code>->withoutOverlapping()</code> mencegah scheduler menjalankan ulang command yang sama jika eksekusi sebelumnya masih berjalan.',
        'Selain scheduler, fitur seperti <b>Custom Middleware</b> (<code>php artisan make:middleware ForceJsonResponse</code>), <b>Localization</b> (<code>__(\'messages.welcome\')</code> di folder <code>lang/id/</code>), dan <b>Package Development</b> (mengemas ServiceProvider + config lewat <code>$this->publishes()</code>) membantu proyek tumbuh rapi.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: Signed URL Tampering & Race Condition DB::transaction()',
      lang: 'html',
      hint: 'Coba ubah parameter ID di Signed URL atau simulasikan 2 request stok bersamaan dengan vs tanpa lockForUpdate().',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; margin: 14px; background: #f8fafc; color: #0f172a; font-size: 13px; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px; }
  input { width: 100%; box-sizing: border-box; padding: 6px 8px; border: 1px solid #cbd5e1; border-radius: 6px; font-family: monospace; font-size: 12px; margin: 6px 0; }
  button { background: #dc2626; color: #fff; border: 0; padding: 6px 10px; border-radius: 6px; font-weight: 700; cursor: pointer; font-size: 12px; margin-right: 4px; }
  button.sec { background: #0f172a; }
  pre { background: #0f172a; color: #e2e8f0; padding: 10px; border-radius: 6px; font-size: 11.5px; margin: 8px 0 0; overflow-x: auto; }
</style>
</head>
<body>
  <div class="grid">
    <div class="card">
      <div style="font-weight:700;">1. Uji Middleware Signed URL</div>
      <input id="surl" value="/invoices/55/download?expires=1890000000&signature=a9f3c1e8">
      <button onclick="checkSig()">Verifikasi URL</button>
      <button class="sec" onclick="tamperSig()">Ubah ID 55 -> 56</button>
      <pre id="sigOut"></pre>
    </div>
    <div class="card">
      <div style="font-weight:700;">2. Uji Race Condition Stok (Stok Awal = 5, 2 Request -4)</div>
      <label><input type="checkbox" id="useLock" checked> Pakai DB::transaction + lockForUpdate()</label><br><br>
      <button onclick="runRace()">Jalankan 2 Request Bersamaan</button>
      <pre id="raceOut"></pre>
    </div>
  </div>
  <script>
    var validUrl = '/invoices/55/download?expires=1890000000&signature=a9f3c1e8';
    window.checkSig = function () {
      var u = document.getElementById('surl').value.trim();
      document.getElementById('sigOut').textContent = (u === validUrl)
        ? 'HTTP 200 OK\\nHMAC-SHA256 signature cocok & belum kedaluwarsa.'
        : 'HTTP 403 Forbidden (InvalidSignatureException)\\nTanda tangan kriptografis tidak cocok dengan path/query!';
    };
    window.tamperSig = function () {
      document.getElementById('surl').value = '/invoices/56/download?expires=1890000000&signature=a9f3c1e8';
      checkSig();
    };
    window.runRace = function () {
      var locked = document.getElementById('useLock').checked;
      document.getElementById('raceOut').textContent = locked
        ? 'Req A: LOCK row -> baca stok=5 -> decrement 4 -> COMMIT (stok=1)\\nReq B: Tunggu lock -> baca stok=1 -> Gagal (<4) -> ROLLBACK!\\nHasil Akhir Stok: 1 (Konsisten)'
        : 'Req A: baca stok=5 -> kurangi 4\\nReq B: baca stok=5 (sebelum A commit!) -> kurangi 4\\nHasil Akhir Stok: -3 atau Lost Update! (Data Rusak)';
    };
    checkSig();
    runRace();
  </script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Gunakan Optimistic Locking (Kolom version) Saat Lock Baris Panjang Terlalu Berat',
      text: '<p>Jika pengguna membaca form edit selama 10 menit sebelum menekan Simpan, jangan tahan lock database. Gunakan <i>Optimistic Locking</i>: simpan kolom integer <code>version</code> di tabel lalu lakukan <code>WHERE id = ? AND version = ?</code> saat update; jika 0 baris terpengaruh, beri tahu pengguna bahwa data baru saja diubah orang lain.</p>'
    },
    {
      type: 'warn',
      title: 'Jangan Jalankan Operasi HTTP Eksternal Lambat di Dalam DB::transaction()',
      text: '<p>Memanggil API pihak ketiga yang butuh 3 detik di dalam <code>DB::transaction()</code> menahan lock database selama 3 detik penuh dan bisa menghabiskan connection pool! Lakukan mutasi DB di dalam transaksi, lalu dispatch Job/HTTP setelah transaksi berhasil di-commit.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Collection', 'Pembungkus array super kuat Laravel dengan method fluent seperti map, filter, reduce, pluck, dan groupBy.'],
        ['Task Scheduling', 'Penjadwalan perintah Artisan dan Job secara deklaratif di routes/console.php menggunakan Schedule.'],
        ['Signed URL', 'URL berisi hash signature kriptografis (dan optional expires) untuk mencegah manipulasi parameter oleh pengguna.'],
        ['DB::transaction()', 'Menjamin sekelompok query berjalan atomik: semua berhasil di-commit, atau semua dibatalkan (rollback) jika terjadi error.'],
        ['Pessimistic Locking', 'Mengunci baris database (lockForUpdate) selama transaksi agar proses paralel tidak membaca/mengubah baris yang sama bersamaan.'],
        ['Laravel Reverb', 'Server WebSocket resmi bawaan Laravel untuk menyiarkan event real-time (Broadcasting) dengan latensi rendah.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat Artisan command <code>tickets:archive</code> menggunakan <code>php artisan make:command</code> dan jadwalkan di <code>routes/console.php</code>.</li><li>Jalankan <code>podman compose logs -f scheduler</code> pada <code>examples/laravel-podman</code> untuk memastikan worker scheduler berjalan.</li><li>Buat satu route unduhan dengan middleware <code>signed</code> serta satu transaksi multi-tabel memakai <code>DB::transaction()</code>.</li><li><b>Checkpoint:</b> Anda menguasai fitur lanjutan Laravel (Collections, Scheduler, Command, Signed URL, Transaction &amp; Locking) serta tahu kapan menggunakannya secara tepat guna.</li></ol>'
    }
  ],
  recap: [
    'Gunakan <b>Collections</b> (<code>map</code>, <code>filter</code>, <code>groupBy</code>) setelah menyaring dataset utama di SQL.',
    '<b>Task Scheduling</b> memusatkan seluruh jadwal cron aplikasi ke dalam kode di <code>routes/console.php</code>.',
    '<b>Signed URL</b> melindungi tautan berbatas waktu dari modifikasi parameter tanpa perlu kolom token di database.',
    'Selalu lindungi mutasi multi-tabel kritis dengan <code>DB::transaction()</code> (dan <code>lockForUpdate()</code> untuk stok/saldo).'
  ]
});
