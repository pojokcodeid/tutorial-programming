/* ============================================================
   Pelajaran Laravel — 10: REST API, API Resource & Autentikasi Sanctum
   (Tahap 8: API Laravel)
   ============================================================ */
'use strict';

window.LARAVEL_LESSONS = window.LARAVEL_LESSONS || [];

window.LARAVEL_LESSONS.push({
  id: 'rest-api-resource-sanctum',
  title: 'REST API, API Resource & Autentikasi Sanctum',
  chapter: 'API & Arsitektur Aplikasi',
  duration: '20 menit',
  intro: [
    'Saat backend Laravel melayani aplikasi mobile, SPA frontend (React/Vue/Nuxt), atau integrasi antarlayanan, kita membutuhkan <b>REST API</b> yang mengembalikan JSON konsisten—bukan HTML Blade. Mengembalikan objek Model Eloquent mentah-mentah di API berisiko membocorkan kolom internal dan mengubah kontrak JSON setiap kali skema tabel berubah.',
    'Laravel mengatasi ini dengan <b>API Resource</b> (<code>JsonResource</code> dan <code>ResourceCollection</code>) sebagai lapisan transformasi eksplisit antara Model database dan struktur JSON yang dikirim ke klien—lengkap dengan metadata pagination otomatis.',
    'Untuk autentikasi stateless berbasis Bearer Token (dan dukungan SPA cookie-session), Laravel menyediakan package resmi <b>Laravel Sanctum</b> lengkap dengan fitur <i>Token Abilities</i> (scope izin), pencabutan token, versioning route (<code>/api/v1</code>), konfigurasi CORS, serta rate limiting API.'
  ],
  objectives: [
    'Merancang endpoint RESTful di routes/api.php dengan versioning (/api/v1) dan status code HTTP yang tepat',
    'Mentransformasikan Model dan Paginator menjadi kontrak JSON konsisten menggunakan API Resource',
    'Mengimplementasikan autentikasi API token dengan Laravel Sanctum termasuk token abilities dan revoke token',
    'Mengonfigurasi Rate Limiting API serta memahami pengaturan CORS di config/cors.php'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Alur Autentikasi Token Sanctum &amp; API Resource Layer</h3><p>Setiap endpoint API di <code>routes/api.php</code> (yang diawali prefix <code>/api</code>) memvalidasi header <code>Authorization: Bearer &lt;token&gt;</code> melalui middleware <code>auth:sanctum</code>, memeriksa izin token (abilities) dan <code>Policy</code>, lalu memformat output melalui <code>TicketResource</code>.</p><figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 190" width="760" role="img" aria-label="Alur request API Laravel: Client mengirim Bearer Token -> auth:sanctum -> RateLimiter -> Controller + Policy -> API Resource JSON">
        <rect x="14" y="42" width="142" height="96" rx="8" class="u-box"/>
        <text x="85" y="70" class="u-title">1. API Client</text>
        <text x="85" y="92" class="u-lbl" text-anchor="middle">Accept: application/json</text>
        <text x="85" y="112" class="u-sub" text-anchor="middle">Bearer 1|a8f9...</text>
        <line x1="160" y1="90" x2="196" y2="90" class="u-line" marker-end="url(#u-arrow)"/>

        <rect x="200" y="34" width="185" height="112" rx="8" class="u-hl"/>
        <text x="292" y="64" class="u-title">2. Sanctum &amp; Throttle</text>
        <text x="292" y="86" class="u-lbl" text-anchor="middle">Hash SHA-256 token lookup</text>
        <text x="292" y="106" class="u-lbl" text-anchor="middle">Cek ability &amp; throttle:api</text>
        <text x="292" y="128" class="u-sub" text-anchor="middle">Gagal? 401 / 429 JSON</text>
        <line x1="389" y1="90" x2="425" y2="90" class="u-line" marker-end="url(#u-arrow)"/>

        <rect x="429" y="42" width="150" height="96" rx="8" class="u-box"/>
        <text x="504" y="70" class="u-title">3. Controller</text>
        <text x="504" y="92" class="u-lbl" text-anchor="middle">FormRequest (422)</text>
        <text x="504" y="112" class="u-sub" text-anchor="middle">Policy (403)</text>
        <line x1="583" y1="90" x2="619" y2="90" class="u-line" marker-end="url(#u-arrow)"/>

        <rect x="623" y="42" width="123" height="96" rx="8" class="u-box"/>
        <text x="684" y="70" class="u-title">4. Resource</text>
        <text x="684" y="92" class="u-lbl" text-anchor="middle">JsonResource</text>
        <text x="684" y="112" class="u-sub" text-anchor="middle">data + links + meta</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 10.1</b> — Sanctum memverifikasi token personal access yang di-hash di tabel <code>personal_access_tokens</code>, sementara API Resource menjaga bentuk JSON stabil.</figcaption></figure>`
    },
    {
      type: 'example',
      title: 'API Resource dengan Relasi Kondisional (whenLoaded) & Kontrak JSON Konsisten',
      lang: 'php',
      output: false,
      code: `<?php
// app/Http/Resources/TicketResource.php
namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TicketResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'subject' => $this->subject,
            'status' => $this->status,
            'priority' => $this->priority,
            // Hanya ikutkan objek owner jika controller sudah memanggil ->with('user')
            'owner' => $this->whenLoaded('user', fn () => [
                'id' => $this->user->id,
                'name' => $this->user->name,
            ]),
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}

// app/Http/Controllers/Api/V1/TicketController.php
public function index(Request $request)
{
    $tickets = Ticket::query()->with('user:id,name')->latest()->paginate(15);
    return TicketResource::collection($tickets); // Otomatis bungkus data, links, meta
}`,
      explain: [
        '<code>$this->whenLoaded(\'user\', ...)</code> mencegah Resource secara tak sengaja memicu query lazy-loading N+1 ketika relasi belum di-eager-load.',
        'Memakai <code>TicketResource::collection($paginator)</code> otomatis menyertakan blok <code>data</code>, <code>links</code> (next/prev page), dan <code>meta</code> (current_page, total, per_page) dalam satu format standar.'
      ]
    },
    {
      type: 'example',
      title: 'Sanctum Login Token, Abilities, Revoke, CORS & Versioning (/api/v1)',
      lang: 'php',
      output: false,
      code: `<?php
// routes/api.php
use App\Http\Controllers\AuthTokenController;
use App\Http\Controllers\TicketApiController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    Route::post('/auth/login', [AuthTokenController::class, 'login'])->middleware('throttle:10,1');

    Route::middleware(['auth:sanctum', 'throttle:api'])->group(function () {
        Route::post('/auth/logout', function (Illuminate\Http\Request $request) {
            $request->user()->currentAccessToken()->delete(); // Revoke token aktif
            return response()->json(['message' => 'Token berhasil dicabut.']);
        });

        Route::apiResource('tickets', TicketApiController::class);
    });
});

// Cek token ability di dalam controller/middleware:
if (! $request->user()->tokenCan('tickets:write')) {
    abort(403, 'Token tidak memiliki izin tickets:write.');
}`,
      explain: [
        'Penomoran versi di URI (<code>/api/v1/...</code>) memungkinkan Anda merilis perubahan kontrak API di <code>v2</code> tanpa langsung mematahkan aplikasi mobile versi lama yang masih memakai <code>v1</code>.',
        'Saat logout pada API berbasis token, panggil <code>currentAccessToken()->delete()</code> untuk mencabut hanya token perangkat saat ini (atau <code>tokens()->delete()</code> untuk keluar dari semua perangkat).'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: Sanctum Bearer Token, Abilities & API Resource Tester',
      lang: 'html',
      hint: 'Terbitkan token Sanctum (User atau Admin), lalu panggil endpoint /api/v1/tickets dengan atau tanpa token untuk melihat status HTTP & JSON.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; margin: 14px; background: #f8fafc; color: #0f172a; font-size: 13px; }
  .row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px; }
  button { background: #dc2626; color: #fff; border: 0; padding: 6px 10px; border-radius: 6px; cursor: pointer; font-weight: 700; margin: 4px 4px 0 0; font-size: 12px; }
  button.sec { background: #0f172a; }
  pre { background: #0f172a; color: #e2e8f0; padding: 10px; border-radius: 6px; font-size: 11.5px; margin: 8px 0 0; overflow-x: auto; max-height: 220px; }
</style>
</head>
<body>
  <div class="row">
    <div class="card">
      <div style="font-weight:700;margin-bottom:6px;">1. Sanctum Auth &amp; Token Abilities</div>
      <button onclick="login('user')">Login User (read, write)</button>
      <button onclick="login('admin')">Login Admin (read, write, delete)</button>
      <button class="sec" onclick="revoke()">Revoke Token</button>
      <div style="margin-top:8px;font-size:12px;">Token Aktif: <code id="tokLbl">(kosong)</code></div>
      <div style="font-weight:700;margin:12px 0 6px;">2. Uji Endpoint /api/v1/tickets</div>
      <button class="sec" onclick="callApi('GET')">GET /api/v1/tickets</button>
      <button class="sec" onclick="callApi('POST')">POST /api/v1/tickets</button>
      <button class="sec" onclick="callApi('DELETE')">DELETE /api/v1/tickets/1</button>
    </div>
    <div class="card">
      <div style="font-weight:700;margin-bottom:6px;">Respons HTTP &amp; JSON</div>
      <pre id="out"></pre>
    </div>
  </div>
  <script>
    var session = null;
    window.login = function (role) {
      session = {
        token: role === 'admin' ? '1|adm_9f8a7c' : '2|usr_3b1e4d',
        role: role,
        abilities: role === 'admin' ? ['tickets:read', 'tickets:write', 'tickets:delete'] : ['tickets:read', 'tickets:write']
      };
      document.getElementById('tokLbl').textContent = session.token + ' [' + session.abilities.join(', ') + ']';
      document.getElementById('out').textContent = 'HTTP 200 OK\\n' + JSON.stringify({ token: session.token, token_type: 'Bearer', abilities: session.abilities }, null, 2);
    };
    window.revoke = function () {
      session = null;
      document.getElementById('tokLbl').textContent = '(dicabut / kosong)';
      document.getElementById('out').textContent = 'HTTP 200 OK\\n{"message": "Token berhasil dicabut."}';
    };
    window.callApi = function (meth) {
      if (!session) {
        document.getElementById('out').textContent = 'HTTP 401 Unauthorized\\n{"message": "Unauthenticated."}';
        return;
      }
      if (meth === 'DELETE' && session.abilities.indexOf('tickets:delete') === -1) {
        document.getElementById('out').textContent = 'HTTP 403 Forbidden\\n{"message": "Token tidak memiliki ability tickets:delete."}';
        return;
      }
      if (meth === 'GET') {
        document.getElementById('out').textContent = 'HTTP 200 OK\\n' + JSON.stringify({
          data: [{ id: 1, subject: 'Worker Redis belum aktif', status: 'open', owner: { id: 2, name: 'Staff' } }],
          meta: { current_page: 1, per_page: 15, total: 1 }
        }, null, 2);
      } else if (meth === 'POST') {
        document.getElementById('out').textContent = 'HTTP 201 Created\\n' + JSON.stringify({
          data: { id: 2, subject: 'Tiket Baru API', status: 'open', priority: 'normal' }
        }, null, 2);
      } else {
        document.getElementById('out').textContent = 'HTTP 200 OK\\n{"message": "Tiket berhasil dihapus."}';
      }
    };
    document.getElementById('out').textContent = 'Silakan Login terlebih dahulu atau langsung uji GET tanpa token untuk melihat 401.';
  </script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Publikasikan config/cors.php Jika Frontend Berada di Domain/Port Berbeda',
      text: '<p>Jalankan <code>php artisan config:publish cors</code> jika SPA React/Vue Anda berjalan di <code>http://localhost:5173</code> sementara API Laravel di <code>http://localhost:8085</code>. Atur <code>allowed_origins</code> secara spesifik—hindari wildcard <code>*</code> jika mengaktifkan <code>supports_credentials => true</code>.</p>'
    },
    {
      type: 'warn',
      title: 'Selalu Sertakan Header Accept: application/json Saat Menguji API Laravel',
      text: '<p>Tanpa header <code>Accept: application/json</code>, request ke API yang gagal autentikasi atau validasi bisa dianggap request web biasa dan memicu redirect <code>302</code> ke route <code>login</code> alih-alih JSON <code>401</code> atau <code>422</code>.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['API Resource', 'Kelas transformasi (JsonResource) untuk mengontrol kolom JSON dan metadata yang keluar dari API.'],
        ['Laravel Sanctum', 'Sistem autentikasi resmi ringan untuk Bearer Token API maupun autentikasi cookie SPA.'],
        ['Token Abilities', 'Daftar izin (scope) spesifik yang melekat pada sebuah Personal Access Token Sanctum.'],
        ['CORS', 'Cross-Origin Resource Sharing: kebijakan header HTTP yang mengatur domain mana yang boleh memanggil API dari browser.'],
        ['API Versioning', 'Pemberian versi pada URI/header (/api/v1) agar perubahan skema API tidak merusak klien lama.'],
        ['Rate Limiting', 'Pembatasan jumlah request per menit (throttle) per user/IP untuk menjaga stabilitas API (429 Too Many Requests).']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Tambahkan endpoint <code>POST /api/v1/auth/login</code> dan <code>Route::apiResource(\'tickets\', TicketApiController::class)</code> di <code>examples/laravel-podman</code>.</li><li>Buat <code>TicketResource</code> agar hanya mengirim field publik tiket beserta relasi <code>user</code> menggunakan <code>whenLoaded()</code>.</li><li>Uji endpoint melalui <code>curl</code> dengan header <code>Accept: application/json</code> dan token Sanctum, lalu pastikan user biasa mendapat <code>403</code> saat menghapus tiket.</li><li><b>Checkpoint:</b> Anda mampu merancang REST API Laravel yang konsisten, terversi, aman dengan Sanctum + Policy, serta terlindungi rate limiter.</li></ol>'
    }
  ],
  recap: [
    'Gunakan <b>API Resource</b> (<code>JsonResource</code>) alih-alih me-return objek Model Eloquent langsung.',
    '<b>Sanctum</b> menyediakan personal access token dengan <i>abilities</i> dan pencabutan token per perangkat.',
    'Selalu sertakan header <code>Accept: application/json</code> agar error validasi (422) dan auth (401) berbentuk JSON.',
    'Terapkan versioning <code>/api/v1</code>, CORS yang ketat, serta <code>RateLimiter</code> pada semua endpoint API.'
  ]
});
