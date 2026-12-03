/* ============================================================
   Pelajaran Laravel — 15: Testing Laravel (PHPUnit/Pest, RefreshDatabase & Fakes)
   (Tahap 13: Testing Laravel)
   ============================================================ */
'use strict';

window.LARAVEL_LESSONS = window.LARAVEL_LESSONS || [];

window.LARAVEL_LESSONS.push({
  id: 'testing-phpunit-pest-fake',
  title: 'Testing Laravel: Feature/Unit Test, RefreshDatabase & Fakes',
  chapter: 'Kualitas, Fitur Lanjut & Keamanan',
  duration: '20 menit',
  intro: [
    'Menguji aplikasi secara manual dengan mengklik browser setiap kali mengubah kode memakan waktu dan mudah terlewat. <b>Automated Testing</b> memastikan fitur lama (CRUD, validasi, otorisasi Policy, hingga kontrak JSON API) tetap berjalan benar saat fitur baru ditambahkan.',
    'Laravel mendukung penuh <b>PHPUnit</b> maupun <b>Pest</b> (sintaks ekspresif di atas PHPUnit), lengkap dengan trait <code>RefreshDatabase</code> untuk mereset skema migrasi bersih pada setiap pengujian, Model Factory untuk data uji, serta helper HTTP seperti <code>actingAs()</code>, <code>postJson()</code>, dan <code>assertDatabaseHas()</code>.',
    'Untuk mencegah test mengirim email sungguhan, mengunggah file ke S3 nyata, atau mendorong job ke worker luar, Laravel menyediakan metode <b>Fake</b> bawaan pada facade: <code>Mail::fake()</code>, <code>Queue::fake()</code>, <code>Storage::fake()</code>, <code>Event::fake()</code>, dan <code>Notification::fake()</code>.'
  ],
  objectives: [
    'Membedakan Unit Test (logika terisolasi cepat) dan Feature Test (siklus penuh HTTP, middleware, DB, Policy)',
    'Menggunakan RefreshDatabase, Factory, dan Sanctum::actingAs() untuk menguji CRUD, validasi gagal, dan otorisasi 403',
    'Menggunakan Mail::fake(), Queue::fake(), Storage::fake(), Event::fake(), dan Notification::fake() dalam test',
    'Memahami peran test coverage sebagai indikator kualitas tanpa mengejar angka 100% secara membabi buta'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Unit Test vs Feature Test &amp; Ekosistem Facade Fakes</h3><p>Di Laravel, sebagian besar nilai pengujian datang dari <b>Feature Test</b> karena ia mengeksekusi perjalanan request sesungguhnya melewati Routing, Middleware, Form Request, Policy, Eloquent, hingga JSON/View assertion. Sementara <b>Unit Test</b> ideal untuk menguji kelas algoritma murni atau helper tanpa menyentuh database.</p><figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 190" width="760" role="img" aria-label="Piramida & Lapisan Testing Laravel: Unit Test, Feature HTTP Test + RefreshDatabase, dan Facade Fakes">
        <rect x="16" y="36" width="225" height="114" rx="8" class="u-box"/>
        <text x="128" y="64" class="u-title">Unit Test</text>
        <text x="128" y="88" class="u-lbl" text-anchor="middle">tests/Unit/*</text>
        <text x="128" y="108" class="u-lbl" text-anchor="middle">Kalkulasi murni, Custom Rule</text>
        <text x="128" y="128" class="u-sub" text-anchor="middle">Milidetik, tanpa DB/HTTP</text>
        <line x1="245" y1="93" x2="275" y2="93" class="u-line" marker-end="url(#u-arrow)"/>

        <rect x="279" y="28" width="235" height="130" rx="8" class="u-hl"/>
        <text x="396" y="56" class="u-title">Feature Test (HTTP + DB)</text>
        <text x="396" y="80" class="u-lbl" text-anchor="middle">tests/Feature/* + RefreshDatabase</text>
        <text x="396" y="100" class="u-lbl" text-anchor="middle">actingAs() / Sanctum::actingAs()</text>
        <text x="396" y="120" class="u-lbl" text-anchor="middle">Cek 201, 422 Validasi, 403 Policy</text>
        <text x="396" y="142" class="u-sub" text-anchor="middle">assertDatabaseHas()</text>
        <line x1="518" y1="93" x2="548" y2="93" class="u-line" marker-end="url(#u-arrow)"/>

        <rect x="552" y="36" width="194" height="114" rx="8" class="u-box"/>
        <text x="649" y="64" class="u-title">Facade Fakes</text>
        <text x="649" y="88" class="u-lbl" text-anchor="middle">Storage::fake('local')</text>
        <text x="649" y="108" class="u-lbl" text-anchor="middle">Queue::fake() / Event::fake()</text>
        <text x="649" y="128" class="u-sub" text-anchor="middle">Mail::fake() / Notification::fake()</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 15.1</b> — Kombinasi Feature Test + <code>RefreshDatabase</code> + Facade Fakes menguji integrasi nyata secara cepat dan deterministik.</figcaption></figure>`
    },
    {
      type: 'example',
      title: 'Feature Test CRUD, Validasi 422, Otorisasi Policy 403 & API Sanctum (PHPUnit)',
      lang: 'php',
      output: false,
      code: `<?php
// tests/Feature/TicketApiTest.php
namespace Tests\Feature;

use App\Events\TicketCreated;
use App\Models\Ticket;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Event;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class TicketApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_validation_fails_when_subject_is_too_short(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user, ['tickets:write']);

        $this->postJson('/api/v1/tickets', ['subject' => 'ab', 'message' => 'ok'])
            ->assertUnprocessable() // HTTP 422
            ->assertJsonValidationErrors(['subject', 'message']);
    }

    public function test_other_user_receives_403_when_viewing_private_ticket(): void
    {
        $owner = User::factory()->create(['role' => 'user']);
        $stranger = User::factory()->create(['role' => 'user']);
        $ticket = Ticket::factory()->for($owner)->create();

        Sanctum::actingAs($stranger, ['tickets:read']);

        $this->getJson("/api/v1/tickets/{$ticket->id}")->assertForbidden();
    }

    public function test_creating_ticket_persists_record_and_dispatches_event(): void
    {
        Event::fake([TicketCreated::class]);
        $user = User::factory()->create();
        Sanctum::actingAs($user, ['tickets:write']);

        $this->postJson('/api/v1/tickets', [
            'subject' => 'Permintaan akses staging',
            'message' => 'Mohon aktifkan akses QA untuk staging.',
        ])->assertCreated();

        $this->assertDatabaseHas('tickets', ['user_id' => $user->id]);
        Event::assertDispatched(TicketCreated::class);
    }
}`,
      explain: [
        '<code>RefreshDatabase</code> membungkus setiap test case di dalam transaksi database yang otomatis di-rollback saat test selesai, sehingga data antartest tidak pernah saling mencemari.',
        '<code>Event::fake([TicketCreated::class])</code> hanya memalsukan event tertentu dan tetap membiarkan event internal Eloquent lain berjalan normal.'
      ]
    },
    {
      type: 'example',
      title: 'Menguji Upload File dengan Storage::fake(), Queue::fake(), dan Gaya Pest',
      lang: 'php',
      output: false,
      code: `<?php
// Contoh menggunakan Pest (tests/Feature/AttachmentUploadTest.php)
use App\Jobs\SendTicketDigestJob;
use App\Models\Task;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Queue;
use Illuminate\Support\Facades\Storage;

it('menyimpan lampiran pdf di disk local secara aman', function () {
    Storage::fake('local');
    Queue::fake();

    $user = User::factory()->create();
    $task = Task::factory()->for($user)->create();
    $file = UploadedFile::fake()->create('dokumen.pdf', 120, 'application/pdf');

    $this->actingAs($user)
        ->post(route('tasks.attachment', $task), ['attachment' => $file])
        ->assertRedirect();

    $task->refresh();
    Storage::disk('local')->assertExists($task->attachment_path);
});

// Menjalankan suite test di dalam container Podman:
// podman compose exec app php artisan test --filter=TicketApiTest`,
      explain: [
        '<code>Storage::fake(\'local\')</code> mengarahkan seluruh penulisan file ke direktori sementara khusus pengujian yang otomatis dibersihkan—tidak pernah menyentuh folder <code>storage/app</code> asli.',
        '<code>UploadedFile::fake()->create(...)</code> atau <code>->image(\'foto.jpg\')</code> membuat file simulasi di memori tanpa perlu menyimpan file gambar biner di repositori Git.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: Runner Suite Test & Verifikasi Assertion',
      lang: 'html',
      hint: 'Pilih skenario pengujian (sukses, lupa Policy, validasi longgar) lalu jalankan php artisan test untuk membaca hasil assertion.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; margin: 14px; background: #f8fafc; color: #0f172a; font-size: 13px; }
  .bar { display: flex; gap: 10px; flex-wrap: wrap; align-items: center; background: #fff; padding: 10px; border: 1px solid #e2e8f0; border-radius: 8px; margin-bottom: 10px; }
  select, button { padding: 6px 10px; border-radius: 6px; font-size: 12.5px; }
  select { border: 1px solid #cbd5e1; }
  button { background: #16a34a; color: #fff; border: 0; font-weight: 700; cursor: pointer; }
  pre { background: #0f172a; color: #e2e8f0; padding: 12px; border-radius: 8px; font-size: 12px; margin: 0; overflow-x: auto; }
</style>
</head>
<body>
  <div class="bar">
    <label>Kondisi Implementasi Kode:
      <select id="sim">
        <option value="all_ok">Semua Policy, Validasi &amp; Event Fake Lengkap</option>
        <option value="no_policy">Bug: Lupa Gate::authorize() di Controller show()</option>
        <option value="no_fake">Bug: Lupa Event::fake() &amp; SMTP lokal mati</option>
      </select>
    </label>
    <button id="run">php artisan test</button>
  </div>
  <pre id="out"></pre>
  <script>
    function runTest() {
      var mode = document.getElementById('sim').value;
      var out = document.getElementById('out');
      if (mode === 'all_ok') {
        out.textContent =
          '   PASS  Tests\\\\Feature\\\\TicketApiTest\\n' +
          '  ✓ validation fails when subject is too short        0.04s\\n' +
          '  ✓ other user receives 403 when viewing ticket       0.03s\\n' +
          '  ✓ creating ticket persists record & dispatches      0.03s\\n\\n' +
          '  Tests:    3 passed (8 assertions)\\n  Duration: 0.14s';
      } else if (mode === 'no_policy') {
        out.textContent =
          '   FAIL  Tests\\\\Feature\\\\TicketApiTest\\n' +
          '  ✓ validation fails when subject is too short        0.04s\\n' +
          '  ⨯ other user receives 403 when viewing ticket       0.03s\\n' +
          '  Expected response status code [403] but received 200.\\n\\n' +
          '  Celah keamanan terdeteksi sebelum push ke Git!';
      } else {
        out.textContent =
          '   FAIL  Tests\\\\Feature\\\\TicketApiTest\\n' +
          '  ⨯ creating ticket persists record & dispatches      0.52s\\n' +
          '  Symfony\\\\Component\\\\Mailer\\\\Exception: Connection refused localhost:1025\\n\\n' +
          '  Tips: Gunakan Event::fake() / Mail::fake() agar unit/feature test terisolasi!';
      }
    }
    document.getElementById('run').onclick = runTest;
    document.getElementById('sim').onchange = runTest;
    runTest();
  </script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Gunakan Coverage Sebagai Peta Titik Buta, Bukan Target Angka Kaku',
      text: '<p>Jalankan <code>php artisan test --coverage</code> untuk melihat baris mana pada Policy, Form Request, atau Service bisnis yang belum pernah tersentuh test. Lebih penting memiliki 80% test pada alur krusial (pembayaran, otorisasi, API) daripada mengejar 100% dengan menguji getter/setter sepele.</p>'
    },
    {
      type: 'warn',
      title: 'Pastikan phpunit.xml Memakai Database Testing Terpisah, Bukan Database Dev/Prod',
      text: '<p>Trait <code>RefreshDatabase</code> akan menghapus dan membangun ulang tabel! Pastikan konfigurasi <code>&lt;env name="DB_DATABASE" value="laravel_testing"/&gt;</code> atau <code>:memory:</code> SQLite di <code>phpunit.xml</code> benar-benar terpisah agar data latihan Anda di MariaDB tidak terhapus saat menjalankan test.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Feature Test', 'Pengujian alur end-to-end HTTP di Laravel mulai dari route, middleware, validasi, hingga database dan response.'],
        ['Unit Test', 'Pengujian terisolasi terhadap satu fungsi atau kelas kecil tanpa mem-boot koneksi database/HTTP penuh.'],
        ['RefreshDatabase', 'Trait pengujian Laravel yang otomatis menjalankan migrasi dan me-rollback transaksi antar-test.'],
        ['Facade Fake', 'Pengganti tiruan (Mail::fake, Queue::fake, Storage::fake, Event::fake) agar efek samping eksternal tidak berjalan saat test.'],
        ['actingAs()', 'Helper pengujian untuk mensimulasikan request yang sudah login sebagai user tertentu (atau Sanctum::actingAs untuk API).'],
        ['Test Coverage', 'Persentase baris/cabang kode yang tereksekusi selama suite pengujian dijalankan.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Jalankan suite test bawaan di Podman: <code>podman compose exec app php artisan test</code>.</li><li>Tulis test untuk keempat skenario utama: CRUD sukses, validasi gagal (422 / session errors), otorisasi user lain ditolak (403), dan <code>Storage::fake()</code> upload.</li><li>Gunakan <code>Event::fake()</code> dan <code>Notification::fake()</code> untuk memastikan notifikasi hanya terkirim ke pemilik tiket yang tepat.</li><li><b>Checkpoint:</b> Anda terbiasa menulis Feature Test &amp; Unit Test yang andal dan menjalankannya sebelum setiap commit.</li></ol>'
    }
  ],
  recap: [
    'Prioritaskan <b>Feature Test</b> untuk melindungi endpoint CRUD, validasi, autentikasi, dan otorisasi Policy.',
    'Gunakan <code>RefreshDatabase</code> dan <code>Factory</code> agar setiap test berjalan bersih dan independen.',
    'Pakai <code>Mail::fake()</code>, <code>Queue::fake()</code>, <code>Storage::fake()</code>, <code>Event::fake()</code>, dan <code>Notification::fake()</code> untuk mengisolasi efek samping.',
    'Pastikan konfigurasi <code>phpunit.xml</code> selalu mengarah ke database testing khusus, bukan database utama.'
  ]
});
