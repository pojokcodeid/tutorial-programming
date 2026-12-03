/* ============================================================
   Pelajaran Laravel — 11: Service Container, Dependency Injection & Provider
   (Tahap 9: Service Container, DI, dan Struktur Aplikasi)
   ============================================================ */
'use strict';

window.LARAVEL_LESSONS = window.LARAVEL_LESSONS || [];

window.LARAVEL_LESSONS.push({
  id: 'service-container-di-provider',
  title: 'Service Container, Dependency Injection & Provider',
  chapter: 'API & Arsitektur Aplikasi',
  duration: '18 menit',
  intro: [
    'Inti dari seluruh framework Laravel adalah sebuah <b>Service Container</b> (IoC Container)—mesin pintar yang otomatis merakit objek beserta seluruh ketergantungannya (<i>Dependency Injection</i>). Ketika Anda menulis type-hint di constructor controller atau method aksi, Laravel otomatis menyuntikkan instance yang dibutuhkan tanpa <code>new ClassName()</code> manual.',
    'Kekuatan sejati Container terasa saat Anda ingin menukar implementasi (misalnya mengganti gateway pembayaran atau notifikasi lokal ke produksi) atau memalsukannya saat unit test. Melalui <b>Service Provider</b>, Anda mengikat sebuah <i>Interface</i> ke kelas implementasi konkretnya dengan <code>$this->app->bind()</code> atau <code>singleton()</code>.',
    'Di pelajaran ini kita juga membahas cara kerja <b>Facade</b>, pemisahan logika bisnis ke kelas <b>Service / Action</b>, serta prinsip pragmatis Laravel agar tidak terjebak membuat abstraksi Repository berlebihan ketika Eloquent sudah cukup ekspresif.'
  ],
  objectives: [
    'Memahami cara Service Container melakukan auto-resolution lewat PHP Reflection pada constructor dan method',
    'Mengikat Interface ke implementasi konkret (bind vs singleton) di dalam Service Provider',
    'Membedakan peran method register() dan boot() pada Service Provider serta cara kerja Facade',
    'Menata kelas Service/Action secara pragmatis tanpa over-engineering Repository pattern yang tidak diperlukan'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3><code>register()</code> vs <code>boot()</code> &amp; Kapan Memakai Service/Action vs Repository</h3><p>Setiap Service Provider di <code>app/Providers/</code> memiliki dua fase daur hidup: <code>register()</code> hanya dipakai untuk mendaftarkan binding ke container (jangan akses layanan lain di sini karena provider lain mungkin belum siap), sedangkan <code>boot()</code> berjalan setelah semua provider terdaftar—cocok untuk konfigurasi Model, Gate, Macro, atau Event listener.</p><table><thead><tr><th>Pola Struktur</th><th>Kegunaan</th><th>Kapan Dihindari</th></tr></thead><tbody><tr><td><b>Action / Service Class</b></td><td>Mengemas proses bisnis multi-langkah (misal <code>AssignTicketAction</code>, <code>PaymentService</code>)</td><td>Jika hanya 1 baris <code>Model::create()</code> sederhana</td></tr><tr><td><b>Interface + Binding</b></td><td>Menukar implementasi pihak ketiga (SMS, Mail, Payment, Search) atau memudahkan mocking di test</td><td>Membuat interface untuk setiap class internal yang tak pernah punya >1 implementasi</td></tr><tr><td><b>Repository</b></td><td>Menyatukan query kompleks atau sumber data non-Eloquent (REST eksternal/Redis)</td><td>Membungkus ulang method dasar Eloquent seperti <code>find()</code>/<code>all()</code> tanpa nilai tambah</td></tr></tbody></table>`
    },
    {
      type: 'example',
      title: 'Binding Interface ke Implementasi via Service Provider & Constructor Injection',
      lang: 'php',
      output: false,
      code: `<?php
// app/Contracts/NotifierInterface.php
namespace App\Contracts;

interface NotifierInterface
{
    public function send(string $recipient, string $message): void;
}

// app/Services/SlackNotifier.php
namespace App\Services;

use App\Contracts\NotifierInterface;
use Illuminate\Support\Facades\Http;

class SlackNotifier implements NotifierInterface
{
    public function __construct(private readonly string $webhookUrl) {}

    public function send(string $recipient, string $message): void
    {
        Http::post($this->webhookUrl, ['text' => "{$recipient}: {$message}"]);
    }
}

// app/Providers/AppServiceProvider.php
public function register(): void
{
    $this->app->singleton(NotifierInterface::class, function ($app) {
        return new SlackNotifier(config('services.slack.webhook'));
    });
}

// app/Http/Controllers/TicketController.php (Constructor Injection)
class TicketController extends Controller
{
    public function __construct(private readonly NotifierInterface $notifier) {}

    public function escalate(Ticket $ticket)
    {
        $this->notifier->send('#oncall', "Tiket #{$ticket->id} butuh eskalasi");
        return back()->with('status', 'Tim on-call telah diberitahu.');
    }
}`,
      explain: [
        '<code>TicketController</code> hanya bergantung pada kontrak <code>NotifierInterface</code>, bukan <code>SlackNotifier</code>. Ketika di unit test Anda ingin menukar implementasi ke <code>FakeNotifier</code>, cukup panggil <code>$this->app->instance(NotifierInterface::class, new FakeNotifier())</code> tanpa menyentuh controller.',
        '<code>singleton()</code> memastikan objek dibuat hanya satu kali selama siklus request dan dipakai ulang, berbeda dengan <code>bind()</code> yang membuat instance baru setiap kali di-resolve.'
      ]
    },
    {
      type: 'example',
      title: 'Memindahkan Logika Bisnis Kompleks ke Action Class (Tanpa Over-Abstraction)',
      lang: 'php',
      output: false,
      code: `<?php
// app/Actions/CreateTicketAction.php
namespace App\Actions;

use App\Events\TicketCreated;
use App\Models\Ticket;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class CreateTicketAction
{
    public function execute(User $author, array $payload): Ticket
    {
        return DB::transaction(function () use ($author, $payload) {
            $ticket = Ticket::create([
                'user_id' => $author->id,
                'subject' => $payload['subject'],
                'message' => $payload['message'],
                'priority' => $payload['priority'] ?? 'normal',
                'status' => 'open',
            ]);

            TicketCreated::dispatch($ticket);
            return $ticket;
        });
    }
}

// Method Injection di Controller (Container otomatis inject CreateTicketAction):
public function store(StoreTicketRequest $request, CreateTicketAction $action)
{
    $ticket = $action->execute($request->user(), $request->validated());
    return redirect()->route('tasks.index')->with('status', "Tiket #{$ticket->id} dibuat.");
}`,
      explain: [
        'Action Class berfokus pada satu tugas (<code>CreateTicketAction</code>) dan dapat dipanggil ulang baik dari Web Controller, API Controller, maupun Artisan Command tanpa duplikasi logika.',
        'Perhatikan bahwa <code>CreateTicketAction</code> tidak perlu interface karena hanya memiliki satu implementasi nyata dan tidak bergantung pada layanan eksternal—sederhana, mudah dibaca, dan langsung teruji.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: Cara Kerja Service Container (Auto-Wiring, Bind vs Singleton)',
      lang: 'html',
      hint: 'Pilih mode binding Container dan jalankan dua kali resolve untuk melihat apakah instance yang dibuat baru atau sama (singleton).',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; margin: 14px; background: #f8fafc; color: #0f172a; font-size: 13px; }
  .bar { display: flex; gap: 10px; flex-wrap: wrap; align-items: center; background: #fff; padding: 10px; border: 1px solid #e2e8f0; border-radius: 8px; margin-bottom: 10px; }
  select, button { padding: 6px 10px; border-radius: 6px; font-size: 12.5px; }
  select { border: 1px solid #cbd5e1; }
  button { background: #dc2626; color: #fff; border: 0; font-weight: 700; cursor: pointer; }
  pre { background: #0f172a; color: #e2e8f0; padding: 12px; border-radius: 8px; font-size: 12px; margin: 0; overflow-x: auto; }
</style>
</head>
<body>
  <div class="bar">
    <label>Lingkungan:
      <select id="env">
        <option value="prod">Production (SlackNotifier)</option>
        <option value="test">Testing (FakeLogNotifier)</option>
      </select>
    </label>
    <label>Mode Binding:
      <select id="mode">
        <option value="bind">$app->bind() — Instance baru tiap resolve</option>
        <option value="singleton">$app->singleton() — 1 instance bersama</option>
      </select>
    </label>
    <button id="run">Resolve 2x via app(NotifierInterface::class)</button>
  </div>
  <pre id="out"></pre>
  <script>
    function runResolve() {
      var env = document.getElementById('env').value;
      var mode = document.getElementById('mode').value;
      var cls = env === 'prod' ? 'App\\\\Services\\\\SlackNotifier' : 'Tests\\\\Fakes\\\\FakeLogNotifier';
      var id1 = 'obj#' + Math.floor(100 + Math.random() * 899);
      var id2 = mode === 'singleton' ? id1 : 'obj#' + Math.floor(100 + Math.random() * 899);
      if (id2 === id1 && mode === 'bind') id2 = 'obj#999';
      document.getElementById('out').textContent =
        'Provider Register (' + mode + '):\\n' +
        '  NotifierInterface::class  ==>  ' + cls + '\\n\\n' +
        '1. $first  = app(NotifierInterface::class);  // -> ' + cls + ' (' + id1 + ')\\n' +
        '2. $second = app(NotifierInterface::class);  // -> ' + cls + ' (' + id2 + ')\\n\\n' +
        'Apakah $first === $second? ' + (id1 === id2 ? 'TRUE (hemat alokasi, cocok untuk client/config)' : 'FALSE (objek baru setiap dipanggil)');
    }
    document.getElementById('run').onclick = runResolve;
    document.getElementById('env').onchange = document.getElementById('mode').onchange = runResolve;
    runResolve();
  </script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Memahami Facade Sebagai Pintu Pintas ke Service Container',
      text: '<p>Facade seperti <code>Cache::get()</code> atau <code>Storage::put()</code> bukanlah method statis biasa yang sulit diuji; di balik layar Laravel me-resolve instance asli dari Service Container sehingga tetap mendukung <code>Cache::fake()</code> atau <code>Storage::fake()</code> saat testing.</p>'
    },
    {
      type: 'warn',
      title: 'Jangan Menyimpan State Per-Request di Singleton Jika Memakai Laravel Octane',
      text: '<p>Pada PHP-FPM biasa, memori dibersihkan setelah setiap request. Namun jika kelak menjalankan aplikasi dengan <b>Laravel Octane</b> (Swoole/FrankenPHP), instance <code>singleton</code> tetap hidup lintas request! Hindari menyimpan data user aktif di properti object singleton.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Service Container', 'IoC Container Laravel yang bertugas mengelola pembuatan objek dan menyuntikkan dependency otomatis.'],
        ['Dependency Injection', 'Pola desain menyuplai objek ketergantungan dari luar (constructor/method) alih-alih membuatnya dengan new di dalam class.'],
        ['Service Provider', 'Kelas bootstrap tempat mendaftarkan container binding (register) dan mengonfigurasi layanan (boot).'],
        ['bind() vs singleton()', 'bind() membuat instance baru tiap kali di-resolve, sedangkan singleton() memakai ulang satu instance yang sama.'],
        ['Facade', 'Kelas proksi statis (Cache, Storage, Log) yang meneruskan panggilan ke objek terkelola di Service Container.'],
        ['Action Class', 'Kelas ringkas berfokus tunggal (satu method execute/handle) untuk merangkum satu alur bisnis aplikasi.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat interface <code>TicketExporterInterface</code> beserta dua implementasi: <code>CsvTicketExporter</code> dan <code>JsonTicketExporter</code>.</li><li>Daftarkan binding di <code>AppServiceProvider::register()</code> menggunakan konfigurasi dari <code>config/services.php</code>.</li><li>Pindahkan proses pembuatan tiket dan dispatch event dari controller ke <code>CreateTicketAction</code> lalu inject ke <code>TicketApiController::store()</code>.</li><li><b>Checkpoint:</b> Anda memahami cara kerja Service Container, Constructor/Method Injection, binding Interface di Provider, dan kapan memisahkan Service/Action tanpa over-abstraction.</li></ol>'
    }
  ],
  recap: [
    '<b>Service Container</b> melakukan auto-wiring class secara otomatis melalui type-hint constructor atau method.',
    'Gunakan <code>register()</code> untuk mendaftarkan binding dan <code>boot()</code> setelah seluruh service siap.',
    'Ikat Interface ke implementasi konkret ketika perlu menukar driver eksternal atau mempermudah mocking di pengujian.',
    'Gunakan <b>Action / Service Class</b> untuk logika bisnis multi-langkah agar controller tetap tipis tanpa membuat abstraksi yang tidak perlu.'
  ]
});
