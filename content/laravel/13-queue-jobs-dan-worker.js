/* ============================================================
   Pelajaran Laravel — 13: Queue, Job, Batching & Worker Production
   (Tahap 11: Queue, Job, dan Proses Asynchronous)
   ============================================================ */
'use strict';

window.LARAVEL_LESSONS = window.LARAVEL_LESSONS || [];

window.LARAVEL_LESSONS.push({
  id: 'queue-jobs-dan-worker',
  title: 'Queue, Job, Batching & Worker Production',
  chapter: 'Asinkron, Cache & Optimasi',
  duration: '19 menit',
  intro: [
    'Pekerjaan berat seperti mengonversi laporan PDF ribuan baris, memproses gambar beresolusi tinggi, atau memanggil API eksternal tidak boleh dijalankan secara sinkron di dalam HTTP request PHP-FPM—pengguna akan melihat loading macet dan Nginx berisiko memutus koneksi dengan <i>504 Gateway Timeout</i>.',
    '<b>Laravel Queue</b> memindahkan pekerjaan berat tersebut ke kelas <b>Job</b> yang didorong ke backend antrean (seperti <b>Redis</b> atau tabel <code>database</code>) dan dikerjakan oleh proses <b>Queue Worker</b> terpisah di latar belakang.',
    'Di pelajaran ini kita membahas penulisan Job yang tangguh (retry, timeout, exponential backoff, penanganan <code>failed_jobs</code>), <b>Job Chaining &amp; Batching</b>, <b>Job Middleware</b> (rate limit di worker), prinsip <b>Idempotency</b> agar aman dijalankan ulang, serta menjalankan worker stabil di Podman dan Supervisor.'
  ],
  objectives: [
    'Membedakan queue driver (sync, database, redis) serta menulis dan men-dispatch kelas Job ShouldQueue',
    'Mengonfigurasi tries, timeout, exponential backoff, dan memeriksa/mengulang failed_jobs',
    'Merangkai alur asinkron menggunakan Job Chaining (Bus::chain) dan Job Batching (Bus::batch)',
    'Menerapkan prinsip idempotency pada Job dan mengelola worker melalui Podman atau Supervisor'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Arsitektur Antrean Queue, Retry, Backoff &amp; Failed Jobs</h3><p>Saat controller memanggil <code>ProcessReportJob::dispatch($id)</code>, PHP-FPM hanya menulis payload JSON ke Redis dalam hitungan milidetik dan langsung membalas HTTP <code>202 Accepted</code> atau redirect ke user. Container <code>worker</code> kemudian mengambil Job, mengeksekusinya, dan jika gagal sementara (misal API eksternal down) menundanya sesuai jeda <code>backoff()</code> hingga maksimal <code>$tries</code> sebelum memindahkannya ke tabel <code>failed_jobs</code>.</p><figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 195" width="760" role="img" aria-label="Alur Queue Laravel: Controller dispatch ke Redis Queue -> Worker mengeksekusi Job -> Sukses atau Retry Backoff -> Tabel failed_jobs">
        <rect x="14" y="42" width="142" height="94" rx="8" class="u-box"/>
        <text x="85" y="70" class="u-title">1. Web Request</text>
        <text x="85" y="92" class="u-lbl" text-anchor="middle">Job::dispatch($id)</text>
        <text x="85" y="112" class="u-sub" text-anchor="middle">Respon cepat (~5ms)</text>
        <line x1="160" y1="89" x2="196" y2="89" class="u-line" marker-end="url(#u-arrow)"/>

        <rect x="200" y="42" width="146" height="94" rx="8" class="u-hl"/>
        <text x="273" y="70" class="u-title">2. Queue Broker</text>
        <text x="273" y="92" class="u-lbl" text-anchor="middle">Redis / Database</text>
        <text x="273" y="112" class="u-sub" text-anchor="middle">Antrean FIFO</text>
        <line x1="350" y1="89" x2="386" y2="89" class="u-line" marker-end="url(#u-arrow)"/>

        <rect x="390" y="34" width="176" height="110" rx="8" class="u-box"/>
        <text x="478" y="64" class="u-title">3. Queue Worker</text>
        <text x="478" y="86" class="u-lbl" text-anchor="middle">queue:work redis</text>
        <text x="478" y="106" class="u-lbl" text-anchor="middle">Gagal? Tunggu backoff</text>
        <text x="478" y="126" class="u-sub" text-anchor="middle">Cek idempotency</text>
        <line x1="570" y1="89" x2="606" y2="89" class="u-line" marker-end="url(#u-arrow)"/>

        <rect x="610" y="42" width="136" height="94" rx="8" class="u-box"/>
        <text x="678" y="70" class="u-title">4. Hasil Akhir</text>
        <text x="678" y="92" class="u-lbl" text-anchor="middle">Selesai /</text>
        <text x="678" y="112" class="u-sub" text-anchor="middle">failed_jobs</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 13.1</b> — Worker yang berjalan terpisah menjaga server web tetap responsif meski beban pemrosesan latar belakang meningkat.</figcaption></figure>`
    },
    {
      type: 'example',
      title: 'Job Class Idempoten dengan Retry, Timeout, Backoff, dan Job Middleware',
      lang: 'php',
      output: false,
      code: `<?php
// app/Jobs/SendTicketDigestJob.php
namespace App\Jobs;

use App\Models\Ticket;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Queue\Middleware\WithoutOverlapping;
use Illuminate\Support\Facades\Log;
use Throwable;

class SendTicketDigestJob implements ShouldQueue
{
    use Queueable;

    public int $tries = 3;
    public int $timeout = 30;

    public function __construct(public readonly int $ticketId) {}

    // Exponential backoff: coba ulang setelah 10 detik, lalu 30 detik, lalu 60 detik
    public function backoff(): array
    {
        return [10, 30, 60];
    }

    // Job Middleware: cegah 2 worker memproses tiket ID yang sama bersamaan
    public function middleware(): array
    {
        return [new WithoutOverlapping("ticket-digest-{$this->ticketId}")];
    }

    public function handle(): void
    {
        $ticket = Ticket::query()->find($this->ticketId);
        // Idempotency guard: jika sudah diproses sebelumnya, langsung hentikan dengan aman
        if (! $ticket || $ticket->digest_sent_at !== null) {
            return;
        }

        // Kirim digest lalu tandai sudah terkirim secara atomik
        $ticket->update(['digest_sent_at' => now()]);
        Log::info('Digest tiket selesai dikirim', ['ticket_id' => $ticket->id]);
    }

    public function failed(Throwable $e): void
    {
        Log::error('SendTicketDigestJob gagal permanen', ['ticket_id' => $this->ticketId, 'error' => $e->getMessage()]);
    }
}`,
      explain: [
        '<b>Idempotency</b> berarti job aman jika dieksekusi lebih dari satu kali (misalnya akibat timeout jaringan setelah email terkirim tapi belum ack ke broker). Mengecek kolom penanda <code>digest_sent_at !== null</code> mencegah pengiriman ganda.',
        'Job middleware <code>WithoutOverlapping</code> mengunci Redis secara otomatis berdasarkan key unik selama eksekusi job.'
      ]
    },
    {
      type: 'example',
      title: 'Job Chaining, Job Batching & Menjalankan Worker di Podman / Supervisor',
      lang: 'php',
      output: false,
      code: `<?php
use Illuminate\Bus\Batch;
use Illuminate\Support\Facades\Bus;

// 1. Chaining: dijalankan berurutan; jika langkah 1 gagal, langkah berikutnya batal
Bus::chain([
    new GenerateMonthlyCsvJob($month),
    new CompressReportJob($month),
    new NotifyAdminReportReadyJob($month),
])->dispatch();

// 2. Batching: banyak job paralel dengan callback setelah semua selesai
Bus::batch([
    new SendTicketDigestJob(101),
    new SendTicketDigestJob(102),
])->then(function (Batch $batch) {
    // Semua job sukses
})->catch(function (Batch $batch, Throwable $e) {
    // Terjadi kegagalan pertama di batch
})->dispatch();`,
      explain: [
        'Pada lingkungan Podman, service <code>worker</code> di <code>compose.yaml</code> menjalankan <code>php artisan queue:work redis --tries=3 --backoff=10</code> secara terus-menerus.',
        'Pada VPS tradisional tanpa container orchestrator, gunakan <b>Supervisor</b> untuk menjaga proses <code>queue:work</code> tetap hidup otomatis bila crash atau server restart.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: Simulator Queue Worker, Backoff Retry & Failed Jobs',
      lang: 'html',
      hint: 'Tambahkan Job ke antrean (sukses atau gagal berulang) dan jalankan langkah Worker untuk mengamati retry backoff dan failed_jobs.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; margin: 14px; background: #f8fafc; color: #0f172a; font-size: 13px; }
  .bar { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 10px; }
  button { background: #dc2626; color: #fff; border: 0; padding: 6px 10px; border-radius: 6px; font-weight: 700; cursor: pointer; font-size: 12px; }
  button.sec { background: #0f172a; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; }
  pre { background: #0f172a; color: #e2e8f0; padding: 10px; border-radius: 6px; font-size: 11.5px; margin: 6px 0 0; min-height: 120px; overflow: auto; }
</style>
</head>
<body>
  <div class="bar">
    <button onclick="pushJob(false)">Dispatch Job Normal</button>
    <button onclick="pushJob(true)">Dispatch Job Bermasalah (Timeout)</button>
    <button class="sec" onclick="stepWorker()">Jalankan 1 Siklus Worker</button>
    <button class="sec" onclick="retryFailed()">php artisan queue:retry all</button>
  </div>
  <div class="grid">
    <div class="card">
      <div style="font-weight:700;">Antrean Redis (tries=3, backoff=[10,30,60])</div>
      <pre id="qBox"></pre>
    </div>
    <div class="card">
      <div style="font-weight:700;">Tabel <code>failed_jobs</code> &amp; Log Worker</div>
      <pre id="fBox"></pre>
    </div>
  </div>
  <script>
    var nextId = 1;
    var queue = [];
    var failed = [];
    var logs = [];
    function draw() {
      document.getElementById('qBox').textContent = queue.length
        ? queue.map(function (j) { return '#' + j.id + ' | attempt ' + j.attempts + '/3 | delay: ' + j.delay + 's | willFail=' + j.fail; }).join('\\n')
        : '(antrean kosong)';
      document.getElementById('fBox').textContent =
        'FAILED JOBS (' + failed.length + '):\\n' +
        (failed.length ? failed.map(function (j) { return '#' + j.id + ' (RuntimeException: SMTP timeout)'; }).join('\\n') : '(kosong)') +
        '\\n\\nLOG WORKER:\\n' + logs.slice(0, 5).join('\\n');
    }
    window.pushJob = function (fail) {
      queue.push({ id: nextId++, attempts: 0, delay: 0, fail: fail });
      logs.unshift('Dispatched Job #' + (nextId - 1));
      draw();
    };
    window.stepWorker = function () {
      if (!queue.length) { logs.unshift('Worker idle: tidak ada job.'); draw(); return; }
      var job = queue.shift();
      job.attempts++;
      if (!job.fail) {
        logs.unshift('PROCESSED Job #' + job.id + ' di percobaan #' + job.attempts);
      } else if (job.attempts < 3) {
        var backoff = [10, 30, 60][job.attempts - 1];
        job.delay = backoff;
        queue.push(job);
        logs.unshift('RETRY Job #' + job.id + ' gagal (attempt ' + job.attempts + '), tunda ' + backoff + 's');
      } else {
        failed.push(job);
        logs.unshift('FAILED Job #' + job.id + ' dipindah ke tabel failed_jobs!');
      }
      draw();
    };
    window.retryFailed = function () {
      while (failed.length) {
        var j = failed.shift();
        j.attempts = 0; j.fail = false; j.delay = 0;
        queue.push(j);
        logs.unshift('RETRYING Job #' + j.id + ' kembali ke antrean.');
      }
      draw();
    };
    draw();
  </script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Selalu Jalankan php artisan queue:restart Setelah Deploy Kode Baru',
      text: '<p>Worker <code>queue:work</code> adalah proses long-lived yang menyimpan kode PHP di memori. Setelah Anda men-deploy perubahan kode Job, worker lama tidak mengetahuinya sampai di-restart! Perintah <code>php artisan queue:restart</code> memberi sinyal graceful agar setiap worker berhenti setelah menyelesaikan job aktif lalu dinyalakan ulang oleh Podman/Supervisor.</p>'
    },
    {
      type: 'warn',
      title: 'Jangan Membiarkan QUEUE_CONNECTION=sync di Production',
      text: '<p>Driver <code>sync</code> menjalankan Job langsung di dalam thread HTTP request—seolah-olah tidak ada queue sama sekali. Pastikan di server maupun Podman lab Anda memakai <code>QUEUE_CONNECTION=redis</code> (atau <code>database</code>) dan benar-benar memiliki proses worker yang aktif.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Queue Driver', 'Backend penyimpanan antrean pekerjaan seperti redis, database, sqs, atau sync (untuk debug lokal).'],
        ['Queue Worker', 'Proses CLI jangka panjang (queue:work) yang terus mengambil dan menjalankan job dari antrean.'],
        ['Exponential Backoff', 'Strategi jeda waktu bertahap (misal 10s, 30s, 60s) sebelum mencoba ulang job yang gagal.'],
        ['failed_jobs', 'Tabel database tempat Laravel menyimpan payload dan stack trace job yang melewati batas maksimal $tries.'],
        ['Job Batching', 'Mengelompokkan sejumlah job agar diproses paralel dengan callback progress, selesai, atau gagal.'],
        ['Idempotency', 'Sifat operasi yang menghasilkan efek akhir sama meski job tidak sengaja dijalankan lebih dari satu kali.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat job <code>SendTicketDigestJob</code> di proyek Podman dengan <code>$tries = 3</code>, <code>backoff()</code>, dan pemeriksaan idempotency.</li><li>Periksa container <code>worker</code> di <code>examples/laravel-podman/compose.yaml</code> berjalan dengan <code>podman compose logs -f worker</code>.</li><li>Simulasikan kegagalan dengan melempar <code>RuntimeException</code> sementara, periksa <code>php artisan queue:failed</code>, lalu ulangi dengan <code>php artisan queue:retry all</code>.</li><li><b>Checkpoint:</b> Anda mampu memindahkan pekerjaan berat dari HTTP request ke queue worker dengan mekanisme retry, backoff, failed_jobs, dan idempotency yang aman.</li></ol>'
    }
  ],
  recap: [
    'Gunakan <b>Queue &amp; Job</b> untuk tugas lambat (email, ekspor, webhook) agar HTTP response tetap instan.',
    'Tetapkan batas <code>$tries</code>, <code>$timeout</code>, dan <code>backoff()</code> serta tangani kegagalan di <code>failed_jobs</code>.',
    'Rancang setiap Job agar <b>idempoten</b> sehingga aman bila dijalankan ulang.',
    'Selalu panggil <code>php artisan queue:restart</code> saat deploy agar worker memuat versi kode terbaru.'
  ]
});
