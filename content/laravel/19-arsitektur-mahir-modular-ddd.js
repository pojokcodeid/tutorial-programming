/* ============================================================
   Pelajaran Laravel — 19: Arsitektur Mahir, Modular Monolith, Observability & Upgrade
   (Tahap 17: Arsitektur dan Kemampuan Mahir)
   ============================================================ */
'use strict';

window.LARAVEL_LESSONS = window.LARAVEL_LESSONS || [];

window.LARAVEL_LESSONS.push({
  id: 'arsitektur-mahir-modular-ddd',
  title: 'Arsitektur Mahir, Modular Monolith, Observability & Upgrade',
  chapter: 'Produksi, Arsitektur & Capstone',
  duration: '20 menit',
  intro: [
    'Saat aplikasi Laravel tumbuh dari belasan file menjadi ratusan Model dan puluhan fitur bisnis, tantangan terbesarnya bergeser dari "bagaimana cara membuat fitur jalan" menjadi "bagaimana menjaga kode tetap terawat oleh tim besar selama bertahun-tahun".',
    'Di tahap mahir ini kita membedah pola desain yang relevan dengan Laravel—memisahkan batas tegas antara <b>HTTP Layer</b> (Controller/Request/Resource), <b>Application Layer</b> (Action/UseCase/Transaction), dan <b>Domain Layer</b> (Entities/Value Objects/Rules)—serta menyusun kode ke dalam <b>Modular Monolith</b> berbasis domain alih-alih satu folder raksasa.',
    'Terakhir, kita membahas <b>Observability</b> (structured logging, metrics, request tracing, query/performance profiling), strategi skalabilitas horizontal queue &amp; cache, package internal tim, serta cara profesional membaca <i>Upgrade Guide</i> saat menaikkan versi mayor Laravel.'
  ],
  objectives: [
    'Memisahkan batas tegas antara HTTP Layer, Application Logic, dan Domain Logic tanpa over-engineering',
    'Merancang struktur Modular Monolith (Domain/Module-based) lengkap dengan ServiceProvider per modul',
    'Menerapkan Observability (correlation ID logging, metrics, Laravel Pulse/Telescope profiling) untuk menemukan bottleneck',
    'Menyusun strategi upgrade versi Laravel antar-rilis secara aman berbasis automated test dan Upgrade Guide resmi'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Modular Monolith &amp; Batas Lapisan Aplikasi</h3><p>Daripada memecah terlalu dini menjadi banyak microservice yang rumit jaringan, <b>Modular Monolith</b> membagi satu aplikasi Laravel ke dalam folder modul domain independen (misalnya <code>app/Modules/Ticketing/</code>, <code>app/Modules/Inventory/</code>, <code>app/Modules/Billing/</code>) yang masing-masing punya Model, Action, Policy, dan ServiceProvider sendiri dan berkomunikasi antardomain lewat Event atau kontrak Interface.</p><table><thead><tr><th>Lapisan</th><th>Isi &amp; Tanggung Jawab</th><th>Aturan Ketat</th></tr></thead><tbody><tr><td><b>HTTP Layer</b></td><td>Controller, FormRequest, API Resource, Middleware</td><td>Tidak boleh ada query kompleks atau aturan bisnis di sini</td></tr><tr><td><b>Application Layer</b></td><td>Action / UseCase, Orkestrasi <code>DB::transaction()</code>, Dispatch Event</td><td>Menghubungkan input DTO/array tervalidasi ke Domain &amp; Persistence</td></tr><tr><td><b>Domain Layer</b></td><td>Model, Value Object, State Machine, Aturan Bisnis Murni</td><td>Bebas dari objek <code>Request</code> atau <code>RedirectResponse</code> HTTP</td></tr></tbody></table>`
    },
    {
      type: 'example',
      title: 'Struktur Modular Monolith dengan Module ServiceProvider & DTO Readonly',
      lang: 'php',
      output: false,
      code: `<?php
// app/Modules/Ticketing/DTOs/OpenTicketData.php (PHP 8.2+ readonly DTO)
namespace App\Modules\Ticketing\DTOs;

final readonly class OpenTicketData
{
    public function __construct(
        public int $authorId,
        public string $subject,
        public string $message,
        public string $priority = 'normal',
    ) {}
}

// app/Modules/Ticketing/Actions/OpenTicketAction.php
namespace App\Modules\Ticketing\Actions;

use App\Events\TicketCreated;
use App\Models\Ticket;
use App\Modules\Ticketing\DTOs\OpenTicketData;
use Illuminate\Support\Facades\DB;

class OpenTicketAction
{
    public function execute(OpenTicketData $data): Ticket
    {
        return DB::transaction(function () use ($data) {
            $ticket = Ticket::create([
                'user_id' => $data->authorId,
                'subject' => $data->subject,
                'message' => $data->message,
                'priority' => $data->priority,
                'status' => 'open',
            ]);

            TicketCreated::dispatch($ticket);
            return $ticket;
        });
    }
}`,
      explain: [
        'Memakai <code>readonly class</code> DTO (<i>Data Transfer Object</i>) menjamin kontrak data masuk ke Action selalu bertipe jelas (bukan array asosiatif acak) dan dapat dipanggil ulang dari HTTP Controller, API, maupun Artisan Command.',
        'Setiap modul dapat memiliki <code>TicketingServiceProvider</code> sendiri yang mendaftarkan migrasi, route, atau binding interface modul tersebut secara terisolasi.'
      ]
    },
    {
      type: 'example',
      title: 'Observability: Request Correlation ID Logging & Query Profiling',
      lang: 'php',
      output: false,
      code: `<?php
// app/Http/Middleware/AttachRequestContext.php
namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class AttachRequestContext
{
    public function handle(Request $request, Closure $next)
    {
        $requestId = $request->header('X-Request-Id', (string) Str::uuid());

        // Seluruh Log::info/error di request ini otomatis membawa request_id & user_id
        Log::shareContext([
            'request_id' => $requestId,
            'user_id' => $request->user()?->id,
            'path' => $request->path(),
        ]);

        $response = $next($request);
        $response->headers->set('X-Request-Id', $requestId);
        return $response;
    }
}`,
      explain: [
        '<code>Log::shareContext()</code> membuat setiap catatan log selama satu siklus request—termasuk di dalam Action dan Job (bila diteruskan)—memiliki <code>request_id</code> yang sama sehingga tim mudah melacak akar masalah lintas modul.',
        'Untuk memantau query lambat, antrean menumpuk, dan penggunaan CPU secara real-time di produksi, Laravel menyediakan paket resmi <b>Laravel Pulse</b> (ringan untuk produksi) serta <b>Laravel Telescope</b> (profiling mendalam di lokal/staging).'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: Evaluasi Trade-off Arsitektur & Strategi Upgrade Laravel',
      lang: 'html',
      hint: 'Pilih skenario ukuran proyek dan kebutuhan tim untuk melihat rekomendasi pola arsitektur dan langkah upgrade Laravel yang tepat.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; margin: 14px; background: #f8fafc; color: #0f172a; font-size: 13px; }
  .bar { display: flex; gap: 10px; flex-wrap: wrap; background: #fff; padding: 10px; border: 1px solid #e2e8f0; border-radius: 8px; margin-bottom: 10px; }
  select { padding: 6px 8px; border: 1px solid #cbd5e1; border-radius: 6px; }
  pre { background: #0f172a; color: #e2e8f0; padding: 12px; border-radius: 8px; font-size: 12px; margin: 0; overflow-x: auto; white-space: pre-wrap; }
</style>
</head>
<body>
  <div class="bar">
    <label>Skala Aplikasi:
      <select id="scale">
        <option value="small">Proyek Kecil / MVP (1-2 dev, CRUD standar)</option>
        <option value="medium" selected>Menengah / Tumbuh (3-8 dev, 5+ domain bisnis)</option>
        <option value="enterprise">Besar / Multi-Tim (10+ dev, trafik tinggi)</option>
      </select>
    </label>
    <label>Topik Keputusan:
      <select id="topic">
        <option value="arch">Pola Struktur Kode</option>
        <option value="upgrade">Strategi Upgrade Versi Laravel</option>
        <option value="scale">Skalabilitas Queue &amp; Cache</option>
      </select>
    </label>
  </div>
  <pre id="out"></pre>
  <script>
    var matrix = {
      small: {
        arch: 'REKOMENDASI: Konvensi MVC Laravel Standar + FormRequest + Policy.\\nHindari Repository & DDD berat—fokus bangun fitur yang teruji dan rapi.',
        upgrade: '1. Pastikan suite php artisan test hijau.\\n2. Baca Upgrade Guide resmi (High/Medium Impact).\\n3. Naikkan versi PHP & paket composer.json bertahap satu rilis mayor.',
        scale: 'Satu container app + worker Redis sudah sangat cukup. Aktifkan OPcache & php artisan optimize.'
      },
      medium: {
        arch: 'REKOMENDASI: MVC + Action Classes + Readonly DTO + Event/Listener.\\nPisahkan HTTP Layer dari Application Logic agar Action bisa dipakai ulang Web, API & CLI.',
        upgrade: '1. Jalankan composer audit & cek kompatibilitas paket vendor.\\n2. Terapkan Rector / Laravel Shift atau ikuti Upgrade Guide resmi per versi.\\n3. Uji di staging Podman sebelum production.',
        scale: 'Pisahkan antrean queue per prioritas (--queue=high,default), pakai Redis cluster/managed, dan pantau dengan Laravel Horizon / Pulse.'
      },
      enterprise: {
        arch: 'REKOMENDASI: Modular Monolith (app/Modules/{Domain}) + Batas Kontrak Interface/Event + Package Internal.\\nGunakan DDD tactical patterns (Value Object, State Transition) hanya pada domain inti yang kompleks.',
        upgrade: '1. Buat branch upgrade khusus dengan CI test penuh.\\n2. Audit seluruh breaking change di Upgrade Guide (middleware, casts, queue payload).\\n3. Canary deployment dengan observability error rate & latency.',
        scale: 'Horizontal scaling multiple app containers (stateless via Redis & S3), Read/Write DB replica, serta autoscaling worker dengan Horizon.'
      }
    };
    function render() {
      var s = document.getElementById('scale').value;
      var t = document.getElementById('topic').value;
      document.getElementById('out').textContent = matrix[s][t];
    }
    document.getElementById('scale').onchange = document.getElementById('topic').onchange = render;
    render();
  </script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Tulis Catatan Keputusan Arsitektur (ADR) Ringkas di Repositori',
      text: '<p>Setiap kali tim memilih keputusan besar (misal memakai Modular Monolith alih-alih Microservices, atau memilih Sanctum alih-alih Passport), catat alasannya dalam satu berkas Markdown singkat (<code>docs/adr/001-modular-monolith.md</code>). Ini menghemat berjam-jam perdebatan bagi anggota baru di masa depan.</p>'
    },
    {
      type: 'warn',
      title: 'Jangan Melakukan Loncatan Dua Versi Mayor Laravel Sekaligus Tanpa Tahap Antara',
      text: '<p>Saat meng-upgrade proyek lama (misalnya dari Laravel 10 ke 12), selesaikan upgrade ke versi 11 terlebih dahulu beserta seluruh pengujiannya sebelum lanjut ke 12, dan selalu periksa bagian <i>High Impact Changes</i> di dokumentasi Upgrade Guide resmi Laravel.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Modular Monolith', 'Arsitektur satu unit deployment yang diorganisasi secara internal menjadi modul-modul domain independen.'],
        ['DTO (Data Transfer Object)', 'Objek readonly sederhana ber-type-hint untuk mengirim data terstruktur antarlapisan aplikasi.'],
        ['DDD (Domain-Driven Design)', 'Pendekatan perancangan perangkat lunak yang memodelkan kode berdasarkan bahasa dan aturan domain bisnis nyata.'],
        ['Observability', 'Kemampuan memahami kondisi internal sistem produksi lewat logs terstruktur, metrics, dan tracing.'],
        ['Laravel Horizon / Pulse', 'Perkakas observability resmi Laravel untuk memantau performa aplikasi dan metrik worker Redis.'],
        ['Upgrade Guide', 'Dokumentasi resmi perubahan kompatibilitas (High/Medium/Low Impact) saat berpindah ke versi mayor Laravel baru.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Refaktor satu alur fitur kompleks di proyek Anda agar HTTP Controller hanya memvalidasi lalu memanggil <code>OpenTicketAction</code> dengan DTO <code>OpenTicketData</code>.</li><li>Tambahkan middleware <code>AttachRequestContext</code> dengan <code>Log::shareContext()</code> dan amati header <code>X-Request-Id</code> serta output log JSON.</li><li>Buka dokumentasi resmi Laravel bagian <i>Upgrade Guide</i> dan catat tiga perubahan berdampak tinggi pada versi terbaru.</li><li><b>Checkpoint:</b> Anda mampu mengevaluasi trade-off arsitektur secara dewasa, menjaga batas antar-layer, membangun observability, dan merencanakan upgrade versi framework.</li></ol>'
    }
  ],
  recap: [
    'Jangan terburu-buru membuat abstraksi rumit: mulai dari konvensi Laravel, lalu perkenalkan Action/DTO dan <b>Modular Monolith</b> seiring pertumbuhan domain.',
    'Jaga batas tegas antara <b>HTTP Layer</b> (Request/Resource), <b>Application Layer</b> (Action/Transaction), dan <b>Domain Layer</b>.',
    'Gunakan <code>Log::shareContext()</code>, correlation ID, dan profiling (Laravel Pulse/Telescope) untuk memburu bottleneck berdasarkan data nyata.',
    'Lakukan upgrade versi Laravel secara bertahap dengan berpedoman pada Upgrade Guide resmi dan suite automated test.'
  ]
});
