/* ============================================================
   Pelajaran Laravel — 08: Authentication, Gate & Policy Authorization
   (Tahap 6: Authentication dan Authorization)
   ============================================================ */
'use strict';

window.LARAVEL_LESSONS = window.LARAVEL_LESSONS || [];

window.LARAVEL_LESSONS.push({
  id: 'authentication-dan-authorization',
  title: 'Authentication, Gate & Policy Authorization',
  chapter: 'Validasi, Auth & Storage',
  duration: '19 menit',
  intro: [
    'Banyak developer pemula mencampuradukkan <b>Authentication</b> (memastikan <i>siapa</i> pengguna lewat login/session) dengan <b>Authorization</b> (menentukan <i>apa</i> yang boleh dilakukan pengguna tersebut terhadap suatu data). Keduanya harus ditangani di lapisan terpisah.',
    'Laravel menyediakan mekanisme session authentication lengkap bersama starter kit resmi (seperti Laravel Breeze / starter kits React, Vue, atau Livewire) yang langsung menyiapkan fitur registrasi, login, logout, reset password, hashing Bcrypt/Argon2, verifikasi email, dan rate limiting.',
    'Untuk otorisasi yang bersih tanpa memenuhi controller dengan percabangan <code>if ($user-&gt;id !== $task-&gt;user_id)</code>, kita menggunakan <b>Gate</b> (aturan umum berbasis closure) dan <b>Policy</b> (kelas terstruktur yang menempel pada sebuah Model).'
  ],
  objectives: [
    'Membedakan Authentication (identitas session/starter kit) dan Authorization (hak akses Gate & Policy)',
    'Mengamankan alur login, registrasi, session regeneration, logout, email verification, dan rate limiting',
    'Membuat dan menerapkan Policy serta Gate agar pengguna hanya bisa mengubah data miliknya atau sesuai role',
    'Memanfaatkan middleware auth, guest, can, serta directive @can di template Blade'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Alur Authentication vs Authorization (Middleware, Gate, Policy)</h3><p>Saat pengunjung mencoba mengubah tugas di <code>PATCH /tasks/12</code>, Laravel menjalankan dua pemeriksaan berurutan: pertama middleware <code>auth</code> memverifikasi apakah cookie session valid (jika tidak, redirect ke login). Kedua, <b>Policy</b> mengecek apakah pengguna tersebut berhak menyentuh record <code>Task #12</code> (jika tidak, kembalikan HTTP <code>403 Forbidden</code>).</p><figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 190" width="760" role="img" aria-label="Urutan pemeriksaan Authentication (middleware auth) lalu Authorization (Gate atau Policy)">
        <rect x="16" y="42" width="150" height="96" rx="8" class="u-box"/>
        <text x="91" y="70" class="u-title">1. Request Masuk</text>
        <text x="91" y="92" class="u-lbl" text-anchor="middle">PATCH /tasks/12</text>
        <text x="91" y="112" class="u-sub" text-anchor="middle">+ Session Cookie</text>
        <line x1="170" y1="90" x2="210" y2="90" class="u-line" marker-end="url(#u-arrow)"/>

        <rect x="214" y="34" width="210" height="112" rx="8" class="u-hl"/>
        <text x="319" y="64" class="u-title">2. Authentication (auth)</text>
        <text x="319" y="86" class="u-lbl" text-anchor="middle">Cek Auth::check()</text>
        <text x="319" y="106" class="u-lbl" text-anchor="middle">Gagal? 302 /login</text>
        <text x="319" y="128" class="u-sub" text-anchor="middle">Identitas $user valid</text>
        <line x1="428" y1="90" x2="468" y2="90" class="u-line" marker-end="url(#u-arrow)"/>

        <rect x="472" y="34" width="272" height="112" rx="8" class="u-box"/>
        <text x="608" y="64" class="u-title">3. Authorization (Policy / Gate)</text>
        <text x="608" y="86" class="u-lbl" text-anchor="middle">TaskPolicy::update($user, $task)</text>
        <text x="608" y="106" class="u-lbl" text-anchor="middle">$user->id === $task->user_id ?</text>
        <text x="608" y="128" class="u-sub" text-anchor="middle">Gagal? 403 Forbidden</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 8.1</b> — Authentication membuktikan siapa Anda; Authorization menentukan hak Anda terhadap resource tertentu.</figcaption></figure>`
    },
    {
      type: 'example',
      title: 'Session Login Aman, Hashing, Rate Limiting, dan Logout',
      lang: 'php',
      output: false,
      code: `<?php
// app/Http/Controllers/AuthController.php
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;

public function login(Request $request): RedirectResponse
{
    $credentials = $request->validate([
        'email' => ['required', 'email'],
        'password' => ['required', 'string'],
    ]);

    $throttleKey = Str::lower($credentials['email']) . '|' . $request->ip();
    if (RateLimiter::tooManyAttempts($throttleKey, 5)) {
        return back()->withErrors(['email' => 'Terlalu banyak percobaan login. Coba lagi nanti.']);
    }

    if (Auth::attempt($credentials, $request->boolean('remember'))) {
        RateLimiter::clear($throttleKey);
        $request->session()->regenerate(); // Cegah Session Fixation
        return redirect()->intended(route('tasks.index'));
    }

    RateLimiter::hit($throttleKey, 60);
    return back()->withErrors(['email' => 'Email atau password salah.'])->onlyInput('email');
}

public function logout(Request $request): RedirectResponse
{
    Auth::logout();
    $request->session()->invalidate();
    $request->session()->regenerateToken(); // Segarkan CSRF token
    return redirect('/');
}`,
      explain: [
        '<code>Auth::attempt()</code> otomatis mencocokkan password plaintext input terhadap hash Bcrypt/Argon2 di database tanpa membandingkan string secara manual.',
        '<code>$request->session()->regenerate()</code> wajib dipanggil setelah login berhasil untuk mengganti Session ID lama sehingga mencegah serangan <i>Session Fixation</i>.',
        '<code>RateLimiter</code> membatasi maksimal 5 percobaan gagal per kombinasi email + IP untuk meredam serangan brute-force.'
      ]
    },
    {
      type: 'example',
      title: 'Policy Model & Role-Based Gate (php artisan make:policy TaskPolicy --model=Task)',
      lang: 'php',
      output: false,
      code: `<?php
// app/Policies/TaskPolicy.php
namespace App\Policies;

use App\Models\Task;
use App\Models\User;

class TaskPolicy
{
    public function before(User $user, string $ability): ?bool
    {
        return $user->role === 'admin' ? true : null; // Admin boleh semua aksi
    }

    public function update(User $user, Task $task): bool
    {
        return $user->id === $task->user_id;
    }

    public function delete(User $user, Task $task): bool
    {
        return $user->id === $task->user_id && $task->status !== 'done';
    }
}

// Di Controller atau Route:
Gate::authorize('update', $task); // otomatis 403 jika ditolak
// Di Route: Route::delete('/tasks/{task}', ...)->middleware(['auth', 'can:delete,task']);
// Di Blade: @can('update', $task) <a href="...">Edit</a> @endcan`,
      explain: [
        'Method <code>before()</code> di Policy akan dieksekusi lebih dulu—jika mengembalikan <code>true</code> (misalnya untuk role <code>admin</code>), seluruh method lain dilewati; jika mengembalikan <code>null</code>, pemeriksaan berlanjut ke method spesifik seperti <code>update()</code>.',
        'Directive Blade <code>@can(\'update\', $task)</code> menyembunyikan tombol Edit di UI bagi user yang tidak berhak, sementara <code>Gate::authorize()</code> atau middleware <code>can:update,task</code> tetap menjaga sisi servernya.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: Uji Role & Policy Matrix (Admin vs Owner vs User Lain)',
      lang: 'html',
      hint: 'Pilih pengguna aktif dan aksi pada Task #10 (milik Budi, status: todo) untuk melihat hasil middleware auth dan TaskPolicy.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; margin: 14px; background: #f8fafc; color: #0f172a; font-size: 13px; }
  .bar { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; background: #fff; padding: 10px; border: 1px solid #e2e8f0; border-radius: 8px; margin-bottom: 10px; }
  select { padding: 6px 8px; border: 1px solid #cbd5e1; border-radius: 6px; }
  .box { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px; }
  .allow { color: #166534; background: #dcfce7; padding: 6px 10px; border-radius: 6px; font-weight: 700; display: inline-block; }
  .deny { color: #991b1b; background: #fee2e2; padding: 6px 10px; border-radius: 6px; font-weight: 700; display: inline-block; }
  pre { background: #0f172a; color: #e2e8f0; padding: 10px; border-radius: 6px; font-size: 12px; margin: 10px 0 0; }
</style>
</head>
<body>
  <div class="bar">
    <label>Pengguna Aktif:
      <select id="userSel">
        <option value="guest">Guest (Belum Login)</option>
        <option value="budi" selected>Budi (id: 2, role: user — Pemilik Task)</option>
        <option value="sari">Sari (id: 3, role: user — Bukan Pemilik)</option>
        <option value="admin">Rina (id: 1, role: admin)</option>
      </select>
    </label>
    <label>Aksi:
      <select id="actSel">
        <option value="view">view (Lihat Task #10)</option>
        <option value="update">update (Edit Task #10)</option>
        <option value="delete">delete (Hapus Task #10)</option>
      </select>
    </label>
    <label>Status Task #10:
      <select id="statSel">
        <option value="todo">todo</option>
        <option value="done">done</option>
      </select>
    </label>
  </div>
  <div class="box">
    <div id="resBadge"></div>
    <pre id="trace"></pre>
  </div>
  <script>
    var uSel = document.getElementById('userSel');
    var aSel = document.getElementById('actSel');
    var sSel = document.getElementById('statSel');
    function evalPolicy() {
      var u = uSel.value, a = aSel.value, st = sSel.value;
      var badge = document.getElementById('resBadge');
      var trace = document.getElementById('trace');
      if (u === 'guest') {
        badge.className = 'deny';
        badge.textContent = '302 Redirect -> /login (Ditolak Middleware auth)';
        trace.textContent = 'Auth::check() === false\\nPolicy tidak sempat dijalankan.';
        return;
      }
      if (u === 'admin') {
        badge.className = 'allow';
        badge.textContent = '200 OK — Diizinkan oleh TaskPolicy::before()';
        trace.textContent = '$user->role === "admin" -> before() mengembalikan true.\\nTombol aksi tampil via @can("' + a + '", $task).';
        return;
      }
      var isOwner = (u === 'budi');
      var allowed = false;
      var reason = '';
      if (a === 'view') { allowed = true; reason = 'Semua user login boleh melihat daftar/detail.'; }
      else if (a === 'update') { allowed = isOwner; reason = isOwner ? '$user->id (2) === $task->user_id (2)' : '$user->id (3) !== $task->user_id (2)'; }
      else if (a === 'delete') {
        allowed = isOwner && st !== 'done';
        reason = !isOwner ? 'Bukan pemilik task' : (st === 'done' ? 'Task berstatus done tidak boleh dihapus user biasa' : 'Pemilik sah & status bukan done');
      }
      badge.className = allowed ? 'allow' : 'deny';
      badge.textContent = allowed ? '200 OK — Policy mengizinkan "' + a + '"' : '403 Forbidden — Ditolak TaskPolicy::' + a + '()';
      trace.textContent = 'Evaluasi: ' + reason;
    }
    uSel.onchange = aSel.onchange = sSel.onchange = evalPolicy;
    evalPolicy();
  </script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Gunakan Starter Kit Resmi Saat Memulai Proyek Nyata',
      text: '<p>Jangan menulis ulang fitur reset password, konfirmasi password, dan email verification dari nol. Laravel menyediakan starter kit siap pakai (seperti <b>Laravel Breeze</b> atau starter kit bawaan Laravel 12) yang sudah mengimplementasikan praktik keamanan terbaik beserta suite test lengkap.</p>'
    },
    {
      type: 'warn',
      title: 'Menyembunyikan Tombol dengan @can Tidak Mengamankan Route!',
      text: '<p>Directive <code>@can</code> hanya menyembunyikan elemen HTML dari tampilan. Pengguna masih bisa mengirim request <code>DELETE /tasks/10</code> langsung memakai cURL/Postman. Anda <b>wajib</b> tetap memanggil <code>Gate::authorize()</code> di controller atau middleware <code>can:</code> di route.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Authentication', 'Proses memverifikasi identitas pengguna (siapa dia) melalui kredensial atau session.'],
        ['Authorization', 'Proses menentukan apakah pengguna terautentikasi memiliki hak akses terhadap suatu aksi atau data.'],
        ['Policy', 'Kelas PHP khusus yang mengorganisasi logika otorisasi untuk satu Model Eloquent (view, create, update, delete).'],
        ['Gate', 'Aturan otorisasi berbasis closure untuk aksi umum yang tidak terikat langsung pada satu Model tertentu.'],
        ['Session Fixation', 'Serangan di mana penyerang memaksa korban memakai Session ID tertentu; dicegah dengan session()->regenerate().'],
        ['Email Verification', 'Mekanisme memastikan alamat email benar-benar dimiliki pengguna lewat signed link sebelum mengakses fitur tertentu.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat kolom <code>role</code> pada tabel <code>users</code> (<code>admin</code> vs <code>user</code>) dan tambahkan user demo di Seeder menggunakan <code>Hash::make()</code>.</li><li>Buat <code>TaskPolicy</code> dengan <code>php artisan make:policy TaskPolicy --model=Task</code> agar hanya pemilik task atau admin yang boleh mengedit dan menghapus.</li><li>Lindungi route privat dengan middleware <code>auth</code> dan route login/register dengan middleware <code>guest</code> serta <code>throttle</code>.</li><li><b>Checkpoint:</b> Anda memahami batas Authentication vs Authorization dan mampu menerapkan Gate/Policy tanpa mengecek manual berulang di controller.</li></ol>'
    }
  ],
  recap: [
    'Pisahkan <b>Authentication</b> (identitas via session/starter kit) dan <b>Authorization</b> (hak akses via Gate/Policy).',
    'Selalu panggil <code>session()->regenerate()</code> saat login dan <code>invalidate()</code> + <code>regenerateToken()</code> saat logout.',
    'Gunakan <b>Policy</b> untuk otorisasi berbasis Model dan terapkan di server lewat <code>Gate::authorize()</code> atau middleware <code>can:</code>.',
    'Lindungi endpoint autentikasi dengan <code>RateLimiter</code> untuk mencegah serangan brute-force.'
  ]
});
