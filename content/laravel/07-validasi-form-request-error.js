/* ============================================================
   Pelajaran Laravel — 07: Validasi, Form Request & Penanganan Error
   (Tahap 5: Validasi, Form, dan Penanganan Error)
   ============================================================ */
'use strict';

window.LARAVEL_LESSONS = window.LARAVEL_LESSONS || [];

window.LARAVEL_LESSONS.push({
  id: 'validasi-form-request-error',
  title: 'Validasi, Form Request & Penanganan Error',
  chapter: 'Validasi, Auth & Storage',
  duration: '18 menit',
  intro: [
    'Validasi di sisi klien (HTML <code>required</code> atau JavaScript) mudah dilewati oleh pengguna yang memodifikasi request lewat cURL atau DevTools. Karena itu validasi di sisi server wajib menjadi garis pertahanan utama agar data rusak tidak pernah masuk ke database.',
    'Untuk kasus ringan Anda bisa memakai <code>$request->validate([...])</code> di controller, tetapi untuk form nyata Laravel menyediakan <b>Form Request</b>—kelas terpisah yang merangkum otorisasi akses (<code>authorize()</code>), aturan validasi (<code>rules()</code>), dan pesan error khusus (<code>messages()</code>).',
    'Di pelajaran ini kita membahas validasi upload file, aturan <code>Rule::unique()-&gt;ignore()</code> saat update data, named error bag untuk banyak form di satu halaman, Custom Validation Rule, kustomisasi Exception Handler di <code>bootstrap/app.php</code>, serta logging terstruktur dengan facade <code>Log</code>.'
  ],
  objectives: [
    'Membedakan penggunaan $request->validate() cepat dengan kelas Form Request untuk validasi dan otorisasi terpisah',
    'Menulis aturan validasi file upload dan Rule::unique()->ignore($id) dengan benar saat update',
    'Membuat Custom Validation Rule (ValidationRule) dan menangani Named Error Bag di Blade',
    'Mengelola exception handling global serta mencatat error terstruktur menggunakan facade Log'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Alur Validasi Otomatis Web vs API di Laravel</h3><p>Ketika validasi gagal, Laravel otomatis menyesuaikan format respons berdasarkan header <code>Accept</code> request masuk:</p><table><thead><tr><th>Jenis Request</th><th>Header</th><th>Respons Saat Validasi Gagal</th></tr></thead><tbody><tr><td><b>Web Form Biasa</b></td><td><code>Accept: text/html</code></td><td>Redirect <code>302</code> ke halaman sebelumnya, mengemas pesan ke <code>$errors</code> &amp; input lama ke <code>old()</code></td></tr><tr><td><b>AJAX / JSON API</b></td><td><code>Accept: application/json</code></td><td>Langsung mengembalikan HTTP <code>422 Unprocessable Entity</code> berformat JSON terstruktur per field</td></tr></tbody></table>`
    },
    {
      type: 'example',
      title: 'Form Request untuk Create/Update (Unique Ignore & File Upload) + Custom Rule',
      lang: 'php',
      output: false,
      code: `<?php
// app/Rules/NoForbiddenWord.php
namespace App\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

class NoForbiddenWord implements ValidationRule
{
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (str_contains(strtolower((string) $value), 'test-spam')) {
            $fail('Kolom :attribute mengandung kata yang dilarang.');
        }
    }
}

// app/Http/Requests/UpdateCategoryRequest.php
namespace App\Http\Requests;

use App\Rules\NoForbiddenWord;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateCategoryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->role === 'admin';
    }

    public function rules(): array
    {
        $category = $this->route('category');
        return [
            'name' => ['required', 'string', 'min:3', 'max:80', new NoForbiddenWord()],
            'slug' => [
                'required', 'alpha_dash',
                Rule::unique('categories', 'slug')->ignore($category?->id),
            ],
            'icon' => ['nullable', 'image', 'mimes:png,jpg,webp', 'max:1024'],
        ];
    }

    public function messages(): array
    {
        return ['slug.unique' => 'Slug kategori ini sudah dipakai kategori lain.'];
    }
}`,
      explain: [
        'Jika tidak menggunakan <code>->ignore($category?->id)</code> pada form edit, user akan selalu gagal validasi <code>unique</code> ketika menyimpan kategori tanpa mengubah slug-nya sendiri.',
        'Aturan <code>image</code> dan <code>mimes:png,jpg,webp</code> memeriksa isi biner/MIME file asli, bukan sekadar ekstensi nama file, dan <code>max:1024</code> membatasi ukuran maksimal 1 MB (dalam kilobyte).',
        'Custom rule modern di Laravel menerapkan interface <code>ValidationRule</code> dengan satu method <code>validate()</code> yang memanggil <code>$fail(...)</code> bila aturan dilanggar.'
      ]
    },
    {
      type: 'example',
      title: 'Exception Handling Global di bootstrap/app.php & Contextual Logging',
      lang: 'php',
      output: false,
      code: `<?php
// bootstrap/app.php (konfigurasi exception & logging)
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

->withExceptions(function (Exceptions $exceptions) {
    $exceptions->render(function (NotFoundHttpException $e, Request $request) {
        if ($request->is('api/*')) {
            return response()->json(['message' => 'Data yang diminta tidak ditemukan.'], 404);
        }
    });
});

// Di dalam Service / Controller saat menangani kegagalan pihak ketiga:
try {
    $gateway->charge($order);
} catch (Throwable $e) {
    Log::channel('daily')->error('Gagal memproses pembayaran', [
        'order_id' => $order->id,
        'user_id' => auth()->id(),
        'error' => $e->getMessage(),
    ]);
    return back()->withErrors(['payment' => 'Layanan pembayaran sedang gangguan.']);
}`,
      explain: [
        'Pada Laravel 11/12, penyesuaian handling exception tidak lagi di <code>app/Exceptions/Handler.php</code> melainkan langsung di blok <code>->withExceptions()</code> pada <code>bootstrap/app.php</code>.',
        'Menyertakan array konteks (<code>order_id</code>, <code>user_id</code>) di <code>Log::error()</code> sangat memudahkan pencarian masalah di log produksi tanpa mencampur password atau token rahasia.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: Validator Rules & Rule::unique()->ignore()',
      lang: 'html',
      hint: 'Ubah mode Create vs Update dan masukkan input untuk menguji validasi unique ignore, kata terlarang, dan format file.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; margin: 14px; background: #f8fafc; color: #0f172a; font-size: 13px; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px; }
  label { display: block; font-weight: 600; margin: 6px 0 3px; font-size: 12px; }
  input, select { width: 100%; box-sizing: border-box; padding: 6px 8px; border: 1px solid #cbd5e1; border-radius: 6px; }
  button { margin-top: 10px; background: #dc2626; color: #fff; border: 0; padding: 7px 12px; border-radius: 6px; cursor: pointer; font-weight: 700; }
  pre { background: #0f172a; color: #e2e8f0; padding: 10px; border-radius: 6px; font-size: 12px; margin: 0; overflow-x: auto; }
</style>
</head>
<body>
  <div class="grid">
    <div class="card">
      <div style="font-weight:700;">Form Kategori (ID DB saat ini: #1 = "infra", #2 = "api")</div>
      <label>Mode Form</label>
      <select id="mode">
        <option value="create">Create Baru</option>
        <option value="update_1">Update Kategori #1 (slug awal: infra)</option>
      </select>
      <label>Nama Kategori (Custom Rule: dilarang "test-spam")</label>
      <input id="name" value="Infrastruktur">
      <label>Slug (alpha_dash, unique)</label>
      <input id="slug" value="infra">
      <label>Lampiran (Simulasi Ekstensi &amp; Ukuran KB)</label>
      <input id="file" value="logo.png (450 KB)">
      <button id="valBtn">Jalankan Validasi</button>
    </div>
    <div class="card">
      <div style="font-weight:700;margin-bottom:6px;">Hasil Validator (422 JSON / Lolos)</div>
      <pre id="out"></pre>
    </div>
  </div>
  <script>
    var dbSlugs = { 1: 'infra', 2: 'api' };
    function validate() {
      var mode = document.getElementById('mode').value;
      var ignoreId = mode === 'update_1' ? 1 : null;
      var name = document.getElementById('name').value.trim();
      var slug = document.getElementById('slug').value.trim();
      var file = document.getElementById('file').value.trim();
      var errs = {};
      if (name.length < 3) errs.name = ['Nama minimal 3 karakter.'];
      else if (name.toLowerCase().indexOf('test-spam') !== -1) errs.name = ['Kolom name mengandung kata yang dilarang.'];
      if (!/^[a-zA-Z0-9_-]+$/.test(slug)) errs.slug = ['Slug hanya boleh huruf, angka, - dan _.'];
      else {
        Object.keys(dbSlugs).forEach(function (id) {
          if (dbSlugs[id] === slug && Number(id) !== ignoreId) {
            errs.slug = ['Slug kategori ini sudah dipakai kategori lain (ID #' + id + ').'];
          }
        });
      }
      if (file) {
        var okExt = /\.(png|jpg|webp)\b/i.test(file);
        var kbMatch = file.match(/(\d+)\s*KB/i);
        var kb = kbMatch ? Number(kbMatch[1]) : 500;
        if (!okExt) errs.icon = ['File harus bertipe png, jpg, atau webp.'];
        else if (kb > 1024) errs.icon = ['Ukuran file melebihi batas 1024 KB.'];
      }
      var hasErr = Object.keys(errs).length > 0;
      document.getElementById('out').textContent = hasErr
        ? 'HTTP 422 Unprocessable Entity\\n' + JSON.stringify({ message: 'Validasi gagal.', errors: errs }, null, 2)
        : 'HTTP 200 / 302 Validasi LOLOS\\n' + JSON.stringify({ validated: { name: name, slug: slug } }, null, 2);
    }
    document.getElementById('valBtn').onclick = validate;
    validate();
  </script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Gunakan Named Error Bag Saat Ada Dua Form di Satu Halaman',
      text: '<p>Jika halaman memiliki form login sekaligus form register, panggil <code>$request->validateWithBag(\'register\', [...])</code> atau set <code>protected $errorBag = \'register\';</code> di Form Request, lalu baca di Blade lewat <code>$errors->register->first(\'email\')</code> agar pesan error tidak tertukar.</p>'
    },
    {
      type: 'warn',
      title: 'Jangan Mengandalkan Authorize() Return True Jika Endpoint Terbuka',
      text: '<p>Method <code>authorize()</code> di Form Request dijalankan <b>sebelum</b> <code>rules()</code>. Jika mengembalikan <code>false</code>, Laravel otomatis mengirim HTTP <b>403 Forbidden</b>. Pastikan endpoint khusus admin memeriksa peran user di <code>authorize()</code> atau Policy, dan pastikan tidak menulis data sensitif (seperti password) ke <code>Log::info()</code>.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Form Request', 'Kelas PHP khusus (make:request) yang mengenkapsulasi authorize(), rules(), dan pesan error validasi.'],
        ['Rule::unique()->ignore()', 'Aturan keunikan database yang mengecualikan ID record yang sedang disunting pada operasi update.'],
        ['ValidationRule', 'Interface untuk membuat aturan validasi kustom yang dapat dipakai ulang di berbagai Form Request.'],
        ['Named Error Bag', 'Wadah pesan error validasi bernama khusus agar beberapa form di satu view tidak saling menimpa error.'],
        ['422 Unprocessable Entity', 'Status HTTP standar yang dikembalikan Laravel untuk kegagalan validasi pada request JSON/API.'],
        ['Facade Log', 'Lapisan pencatatan log Laravel (Monolog) yang mendukung berbagai channel seperti single, daily, dan stderr.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat dua Form Request (<code>StoreTaskRequest</code> dan <code>UpdateTaskRequest</code>) memakai <code>php artisan make:request</code> dengan validasi lampiran gambar maksimal 2 MB.</li><li>Tambahkan custom rule <code>ValidationRule</code> untuk menolak karakter atau kata tertentu pada judul tugas.</li><li>Simulasikan exception di satu route lalu catat konteks error menggunakan <code>Log::error()</code> dan periksa hasilnya di <code>storage/logs/laravel.log</code>.</li><li><b>Checkpoint:</b> Anda mampu membangun validasi server-side yang rapi, menangani update unik, memisahkan Form Request, dan mencatat error dengan aman.</li></ol>'
    }
  ],
  recap: [
    'Gunakan <b>Form Request</b> untuk menjaga controller tetap bersih dari puluhan baris array validasi.',
    'Selalu pakai <code>Rule::unique(...)->ignore($id)</code> pada form edit agar tidak menolak nilainya sendiri.',
    'Validasi file upload wajib membatasi tipe MIME (<code>mimes</code>) dan ukuran maksimum (<code>max</code>).',
    'Catat kegagalan sistem lewat <code>Log::error()</code> beserta array konteks, dan jangan ekspos detail stack trace di production.'
  ]
});
