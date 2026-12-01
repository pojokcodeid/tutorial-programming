/* ============================================================
   Pelajaran Angular — 14: Authentication & Authorization
   (Roadmap Level 11 — bab Auth & State)
   ============================================================ */
'use strict';

window.ANGULAR_LESSONS = window.ANGULAR_LESSONS || [];

window.ANGULAR_LESSONS.push({
  id: 'authentication-authorization',
  title: 'Authentication & Authorization',
  chapter: 'Auth & State',
  duration: '25 menit',
  intro: [
    '<b>Authentication</b> menjawab "siapa kamu?" (login, identitas pengguna, sesi), sedangkan <b>Authorization</b> menjawab "apa yang boleh kamu lakukan?" (akses rute admin, tombol hapus, menu pengaturan). Di aplikasi Angular, keduanya bekerja serempak melalui empat komponen: <code>AuthService</code> berbasis Signals, <b>Route Guards</b>, <b>HTTP Interceptor</b>, dan <b>Role-based UI</b>.',
    'Kita juga perlu memahami strategi pengelolaan token dan sesi yang aman: menyimpan access token berumur pendek di memori (Signal) dengan <b>refresh token</b> melalui <code>HttpOnly</code> cookie dari backend — mencegah skrip XSS mencuri kredensial permanen dari <code>localStorage</code> — serta menangani respons <code>401 Unauthorized</code> dan <i>session expiration</i> secara mulus.',
    'Di pelajaran ini kita merangkai alur login, redirect pasca-login (<code>returnUrl</code>), logout, refresh token otomatis di interceptor, directive/helper untuk menyembunyikan menu berdasarkan role, serta mengimplementasikan autentikasi penuh pada mini-project <b>Admin Dashboard</b>.'
  ],
  objectives: [
    'Membangun AuthService berbasis Signals untuk menyimpan auth state, user role, login, dan logout',
    'Menghubungkan Route Guard (login & permission-based) dengan redirect returnUrl pasca-login',
    'Memahami access/refresh token flow, pendekatan HttpOnly cookie, serta penanganan 401 session expiration di interceptor',
    'Menerapkan role-based UI dengan kesadaran bahwa frontend bukan satu-satunya pengaman API'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Alur Autentikasi, Refresh Token &amp; HttpOnly Cookie</h3><p>Menyimpan token rahasia jangka panjang di <code>localStorage</code> rentan dicuri jika terjadi serangan XSS. Pola integrasi backend yang jauh lebih aman adalah menyimpan <b>refresh token di <code>HttpOnly</code> cookie</b> (tidak bisa dibaca JavaScript) sementara <b>access token</b> berumur singkat disimpan di memori Angular (Signal).</p><figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 215" width="760" role="img" aria-label="Diagram alur login, access token di memori, refresh token HttpOnly cookie, dan interceptor 401">
        <rect x="20" y="24" width="160" height="68" rx="8" class="u-hl"/>
        <text x="100" y="52" class="u-title">1. Login Form</text>
        <text x="100" y="72" class="u-lbl" text-anchor="middle">POST /auth/login</text>

        <line x1="186" y1="58" x2="234" y2="58" class="u-line" marker-end="url(#u-arrow)"/>

        <rect x="240" y="24" width="230" height="68" rx="8" class="u-hd"/>
        <text x="355" y="52" class="u-title">2. AuthService (Memory Signal)</text>
        <text x="355" y="72" class="u-lbl" text-anchor="middle">accessToken + HttpOnly Cookie</text>

        <line x1="476" y1="58" x2="524" y2="58" class="u-line" marker-end="url(#u-arrow)"/>

        <rect x="530" y="24" width="210" height="68" rx="8" class="u-box"/>
        <text x="635" y="52" class="u-title">3. authInterceptor</text>
        <text x="635" y="72" class="u-lbl" text-anchor="middle">Authorization: Bearer + withCredentials</text>

        <rect x="140" y="128" width="480" height="68" rx="8" class="u-box"/>
        <text x="380" y="154" class="u-title">4. Saat Access Token Kedaluwarsa (401 Unauthorized)</text>
        <text x="380" y="174" class="u-lbl" text-anchor="middle">Interceptor memanggil POST /auth/refresh -&gt; ulangi request -&gt; jika gagal, logout() &amp; /login</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 14.1</b> — Kombinasi access token di memori Signal dan refresh token di <code>HttpOnly</code> cookie membuat sesi aman terhadap pencurian via XSS.</figcaption></figure>`
    },
    {
      type: 'example',
      title: 'AuthService berbasis Signals & Login dengan redirect returnUrl',
      lang: 'typescript',
      output: false,
      code: `// src/app/core/auth/auth.service.ts
import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';

export interface AuthUser {
  id: number;
  name: string;
  role: 'admin' | 'manager' | 'staff';
  permissions: string[];
}

export interface LoginResponse {
  accessToken: string;
  user: AuthUser;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  private readonly _user = signal<AuthUser | null>(null);
  private readonly _accessToken = signal<string | null>(null);

  readonly user = this._user.asReadonly();
  readonly accessToken = this._accessToken.asReadonly();
  readonly isAuthenticated = computed(() => this._user() !== null && this._accessToken() !== null);
  readonly userRole = computed(() => this._user()?.role ?? 'staff');

  hasPermission(permission: string): boolean {
    return this._user()?.permissions.includes(permission) ?? false;
  }

  login(email: string, password: string): Observable<LoginResponse> {
    return this.http
      .post<LoginResponse>('/api/auth/login', { email, password }, { withCredentials: true })
      .pipe(
        tap(res => {
          this._accessToken.set(res.accessToken);
          this._user.set(res.user);
        })
      );
  }

  refreshToken(): Observable<{ accessToken: string }> {
    return this.http
      .post<{ accessToken: string }>('/api/auth/refresh', {}, { withCredentials: true })
      .pipe(tap(res => this._accessToken.set(res.accessToken)));
  }

  logout(): void {
    this.http.post('/api/auth/logout', {}, { withCredentials: true }).subscribe({
      complete: () => this.clearSession(),
      error: () => this.clearSession()
    });
  }

  clearSession(): void {
    this._accessToken.set(null);
    this._user.set(null);
    this.router.navigate(['/login']);
  }
}`,
      explain: [
        'Opsi <code>{ withCredentials: true }</code> wajib dipasang agar browser mengirimkan dan menerima <code>HttpOnly</code> cookie pada request lintas-asal atau ke server backend.',
        '<code>_accessToken</code> dan <code>_user</code> disimpan di Signal memori privat sehingga tidak bisa diintip lewat <code>localStorage</code>, sementara halaman baru yang di-refresh cukup memanggil <code>refreshToken()</code> lewat <code>APP_INITIALIZER</code> / <code>provideAppInitializer</code>.',
        'Metode <code>hasPermission()</code> memudahkan pengecekan otorisasi halus baik di template UI maupun di dalam permission-based route guard.'
      ]
    },
    {
      type: 'example',
      title: 'Interceptor Refresh Token Otomatis saat 401 & Role-based UI di Admin Dashboard',
      lang: 'typescript',
      output: false,
      code: `// src/app/core/interceptors/auth-refresh.interceptor.ts
import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthService } from '../auth/auth.service';

export const authRefreshInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const token = auth.accessToken();

  const authReq = token
    ? req.clone({ setHeaders: { Authorization: 'Bearer ' + token }, withCredentials: true })
    : req.clone({ withCredentials: true });

  return next(authReq).pipe(
    catchError((err: HttpErrorResponse) => {
      const isAuthEndpoint = req.url.includes('/auth/login') || req.url.includes('/auth/refresh');
      if (err.status === 401 && !isAuthEndpoint) {
        return auth.refreshToken().pipe(
          switchMap(res => {
            const retried = req.clone({
              setHeaders: { Authorization: 'Bearer ' + res.accessToken },
              withCredentials: true
            });
            return next(retried);
          }),
          catchError(refreshErr => {
            auth.clearSession();
            return throwError(() => refreshErr);
          })
        );
      }
      return throwError(() => err);
    })
  );
};

// Pemakaian Role-based UI & Redirect setelah login:
// Di LoginComponent:
// const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') ?? '/dashboard';
// this.auth.login(email, pass).subscribe(() => this.router.navigateByUrl(returnUrl));
//
// Di SidebarComponent template:
// @if (auth.hasPermission('users.manage')) {
//   <a routerLink="/users">Kelola Karyawan</a>
// }`,
      explain: [
        'Ketika endpoint bisnis membalas <code>401 Unauthorized</code> karena access token habis masa berlakunya, interceptor memanggil <code>/auth/refresh</code> lalu otomatis mengulang request asli dengan token baru (<code>switchMap</code>).',
        'Pengecekan <code>!isAuthEndpoint</code> wajib ada untuk mencegah loop tak berujung jika request <code>/auth/refresh</code> itu sendiri yang membalas 401.',
        'Jika refresh token juga sudah kedaluwarsa, <code>auth.clearSession()</code> membersihkan state dan melempar user kembali ke <code>/login</code>.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: Login, Role-based Menu, Session Expiration (401) & Refresh Flow',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 10px; background: #f8fafc; color: #0f172a; }
  .grid { display: grid; grid-template-columns: 1fr 1.2fr; gap: 10px; }
  .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; }
  button, select { padding: 5px 9px; border: 1px solid #cbd5e1; background: #fff; border-radius: 6px; cursor: pointer; font-weight: 600; font-size: 12px; margin: 3px 3px 3px 0; }
  button.primary { background: #dd0031; color: #fff; border-color: #dd0031; }
  .menu a { display: block; padding: 5px 8px; border-radius: 5px; background: #f1f5f9; margin-bottom: 4px; font-size: 12px; }
  .log { margin-top: 8px; background: #0f172a; color: #e2e8f0; font-family: monospace; font-size: 11.5px; padding: 8px; border-radius: 6px; min-height: 85px; white-space: pre-wrap; }
</style>
</head>
<body>
<div class="grid">
  <div class="card">
    <b>Simulasi AuthService</b><br><br>
    Role login:
    <select id="roleSel">
      <option value="staff">staff (hanya Dashboard)</option>
      <option value="admin">admin (semua menu)</option>
    </select><br>
    <button class="primary" id="btnLogin">Login</button>
    <button id="btnLogout">Logout</button>
    <hr style="border:0;border-top:1px solid #e2e8f0;margin:8px 0">
    <b>Menu Role-Based UI:</b>
    <div class="menu" id="menu"></div>
  </div>
  <div class="card">
    <b>Uji Request &amp; Token Expiration</b><br><br>
    <label><input type="checkbox" id="expired" /> Simulasikan Access Token Expired</label><br>
    <label><input type="checkbox" id="refreshDead" /> Simulasikan Refresh Cookie Expired</label><br><br>
    <button id="btnCall">Panggil GET /api/employees</button>
    <div class="log" id="log">Belum login. Silakan klik Login terlebih dahulu.</div>
  </div>
</div>
<script>
  var user = null;
  function render() {
    var m = document.getElementById('menu');
    if (!user) { m.innerHTML = '<small style="color:#64748b">Belum login — rute terproteksi dialihkan ke /login</small>'; return; }
    var html = '<a>Dashboard (Semua user)</a><a>Profil Saya</a>';
    if (user.role === 'admin') html += '<a style="background:#fee2e2;color:#991b1b">Kelola User &amp; Settings (Admin only)</a>';
    m.innerHTML = html;
  }
  document.getElementById('btnLogin').onclick = function () {
    var r = document.getElementById('roleSel').value;
    user = { name: r === 'admin' ? 'Admin Utama' : 'Staf HR', role: r };
    document.getElementById('log').textContent = 'Login sukses sebagai ' + user.role + '. Access token tersimpan di Signal & HttpOnly cookie diset backend.';
    render();
  };
  document.getElementById('btnLogout').onclick = function () {
    user = null;
    document.getElementById('log').textContent = 'Logout: sesi dihapus, redirect ke /login.';
    render();
  };
  document.getElementById('btnCall').onclick = function () {
    if (!user) { document.getElementById('log').textContent = '401 Unauthorized: belum login!'; return; }
    var exp = document.getElementById('expired').checked;
    var dead = document.getElementById('refreshDead').checked;
    if (!exp) {
      document.getElementById('log').textContent = 'GET /api/employees -> 200 OK (Token valid)';
      return;
    }
    if (dead) {
      user = null;
      render();
      document.getElementById('log').textContent = '1. GET /api/employees -> 401 Token Expired\\n2. Interceptor POST /auth/refresh -> 401 Cookie Expired\\n3. clearSession() -> Redirect ke /login!';
    } else {
      document.getElementById('expired').checked = false;
      document.getElementById('log').textContent = '1. GET /api/employees -> 401 Token Expired\\n2. Interceptor POST /auth/refresh -> 200 Token Baru\\n3. Retry GET /api/employees -> 200 OK (Mulus!)';
    }
  };
  render();
</script>
</body>
</html>`,
      hint: 'Login sebagai staff vs admin untuk melihat menu Role-based UI, lalu aktifkan Access Token Expired untuk melihat auto-refresh interceptor.'
    },
    {
      type: 'tip',
      title: 'Cegah refresh token race condition saat beberapa request 401 bersamaan',
      text: '<p>Jika halaman memanggil 3 API paralel saat access token baru saja kedaluwarsa, ketiganya akan mendapat 401 bersamaan. Gunakan flag <code>isRefreshing</code> dan <code>BehaviorSubject&lt;string | null&gt;</code> di interceptor agar <code>/auth/refresh</code> hanya dipanggil <b>satu kali</b> sementara request lainnya menunggu token baru terbit.</p>'
    },
    {
      type: 'warn',
      title: 'Jangan pernah menganggap frontend sebagai pengaman utama aplikasi',
      text: '<p>Menyembunyikan tombol "Hapus Karyawan" dengan <code>@if (auth.hasPermission(...))</code> dan memasang <code>roleGuard</code> di Angular hanya meningkatkan kenyamanan UI. Seorang penyerang bisa langsung mengirim <code>DELETE /api/employees/5</code> lewat curl atau Postman — karena itu <b>otorisasi wajib divalidasi ulang di backend</b> pada setiap endpoint.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Authentication', 'Proses memverifikasi identitas pengguna (login dengan kredensial) untuk menerbitkan sesi atau token.'],
        ['Authorization', 'Proses memverifikasi hak akses atau role pengguna terhadap halaman maupun tindakan tertentu.'],
        ['Access Token', 'Token berumur pendek (umumnya JWT) yang dikirim pada header <code>Authorization: Bearer</code> tiap request API.'],
        ['Refresh Token', 'Kredensial berumur lebih panjang untuk meminta access token baru tanpa meminta user login ulang.'],
        ['HttpOnly Cookie', 'Cookie yang hanya dapat dibaca server dan tidak dapat diakses lewat <code>document.cookie</code> JavaScript (tahan XSS).'],
        ['withCredentials', 'Opsi pada <code>HttpClient</code> agar browser menyertakan cookie sesi saat memanggil API backend.'],
        ['Session Expiration', 'Kondisi ketika token atau sesi berakhir sehingga server membalas status <code>401 Unauthorized</code>.'],
        ['Role-Based UI', 'Penyesuaian elemen tampilan (menu, tombol, kolom tabel) secara dinamis mengikuti role dan permission user aktif.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat <code>AuthService</code> berbasis Signals dengan metode <code>login</code>, <code>logout</code>, <code>refreshToken</code>, dan <code>hasPermission</code>.</li><li>Hubungkan <code>LoginComponent</code> dengan <code>authGuard</code> dan <code>roleGuard</code> dari Level 7 pada mini-project <b>Admin Dashboard</b> sehingga setelah login user otomatis diarahkan kembali ke <code>returnUrl</code>.</li><li>Tambahkan <code>authRefreshInterceptor</code> untuk menyisipkan header Bearer token, menangani respons 401/403, dan menyembunyikan menu Settings bila user bukan admin.</li><li><b>Checkpoint:</b> kamu mampu merancang alur authentication &amp; authorization penuh dari form login, guard rute, interceptor refresh, hingga role-based UI.</li></ol>'
    }
  ],
  recap: [
    '<code>AuthService</code> berbasis Signal menyimpan status identitas dan hak akses secara terpusat serta mengekspos status autentikasi melalui <code>computed()</code>.',
    'Kombinasi access token di memori dan refresh token di <code>HttpOnly</code> cookie menjaga keamanan sesi sekaligus pengalaman pengguna tetap mulus.',
    '<code>authRefreshInterceptor</code> menangkap respons <code>401</code>, memperbarui access token, mengulang request gagal, atau memaksa logout bila sesi benar-benar habis.',
    'Role-based UI dan route guard selalu berjalan beriringan dengan validasi hak akses mutlak di sisi server backend.'
  ]
});
