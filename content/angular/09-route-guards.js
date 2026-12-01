/* ============================================================
   Pelajaran Angular — 09: Functional Route Guards & Admin Routing
   (Roadmap Level 7 bagian 2 — bab Services & Routing)
   ============================================================ */
'use strict';

window.ANGULAR_LESSONS = window.ANGULAR_LESSONS || [];

window.ANGULAR_LESSONS.push({
  id: 'route-guards',
  title: 'Functional Route Guards & Admin Routing',
  chapter: 'Services & Routing',
  duration: '20 menit',
  intro: [
    'Aplikasi admin atau dashboard tidak boleh membiarkan pengunjung yang belum login langsung membuka <code>/dashboard</code> atau <code>/settings</code>, dan tidak boleh membiarkan pengguna menutup halaman form yang belum disimpan tanpa peringatan. Untuk mengawal akses dan transisi rute itulah Angular menyediakan <b>Route Guards</b>.',
    'Pada Angular modern, guard ditulis sebagai <b>fungsi sederhana (Functional Guards)</b> — bukan lagi kelas yang mengimplementasikan interface. Karena berjalan di dalam injection context, sebuah functional guard dapat langsung memanggil <code>inject(AuthService)</code> dan <code>inject(Router)</code> hanya dalam beberapa baris kode.',
    'Di pelajaran ini kita mempelajari empat tipe functional guard (<code>CanActivateFn</code>, <code>CanActivateChildFn</code>, <code>CanDeactivateFn</code>, dan <code>CanMatchFn</code>), menerapkan pengecekan login serta role/permission, dan menuntaskan mini-project <b>Admin Dashboard</b> dengan seluruh rutenya.'
  ],
  objectives: [
    'Menulis functional guards (CanActivateFn, CanActivateChildFn, CanDeactivateFn, CanMatchFn)',
    'Menggunakan inject() dan UrlTree di dalam guard untuk redirect otomatis ke halaman login',
    'Menerapkan konsep role/permission-based guard menggunakan metadata route data',
    'Menyusun rute lengkap Admin Dashboard (/dashboard, /users, /users/:id, /products, /settings, /login, 404)'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Empat Jenis Functional Guard di Angular</h3><p>Setiap jenis guard mencegat momen yang berbeda dalam siklus navigasi router. Memilih guard yang tepat mencegah komponen yang tidak berhak dimuat atau dirender:</p><table><thead><tr><th>Guard Type</th><th>Momen Berjalan</th><th>Use Case Utama</th></tr></thead><tbody><tr><td><code>CanActivateFn</code></td><td>Sebelum masuk ke rute utama</td><td>Memeriksa apakah user sudah login atau memiliki role tertentu</td></tr><tr><td><code>CanActivateChildFn</code></td><td>Sebelum masuk ke setiap rute anak di bawah layout</td><td>Melindungi semua halaman admin (<code>/dashboard</code>, <code>/users</code>, <code>/settings</code>) sekaligus</td></tr><tr><td><code>CanDeactivateFn</code></td><td>Sebelum meninggalkan rute saat ini</td><td>Mencegah kehilangan data form yang belum tersimpan (<i>unsaved changes</i>)</td></tr><tr><td><code>CanMatchFn</code></td><td>Sebelum file lazy-loading rute dicocokkan &amp; diunduh</td><td>Memilih rute berdasarkan role/feature flag bahkan sebelum JS chunk diunduh</td></tr></tbody></table><p>Guard dapat mengembalikan <code>true</code> (izinkan), <code>false</code> (batalkan navigasi), atau sebuah <code>UrlTree</code> (misalnya <code>router.createUrlTree([\'/login\'])</code>) untuk langsung mengalihkan pengguna ke halaman lain.</p>'
    },
    {
      type: 'example',
      title: 'Menulis authGuard, roleGuard, dan unsavedChangesGuard (Functional Guards)',
      lang: 'typescript',
      output: false,
      code: `// src/app/core/guards/auth.guard.ts
import { inject } from '@angular/core';
import { CanActivateChildFn, CanActivateFn, CanDeactivateFn, CanMatchFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

// 1. Guard login dasar (mengalihkan ke /login beserta returnUrl)
export const authGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (auth.isAuthenticated()) return true;
  return router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
};

// 2. Guard untuk seluruh child routes sekaligus
export const authChildGuard: CanActivateChildFn = (childRoute, state) => {
  return authGuard(childRoute, state);
};

// 3. Guard role/permission berdasarkan metadata route.data['roles']
export const roleGuard: CanActivateFn = (route) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const allowedRoles = (route.data['roles'] as string[]) ?? [];
  if (allowedRoles.length === 0 || allowedRoles.includes(auth.userRole())) {
    return true;
  }
  return router.createUrlTree(['/dashboard']);
};

// 4. CanDeactivate: cegah keluar halaman bila form masih kotor (unsaved)
export interface HasUnsavedChanges {
  hasUnsavedChanges(): boolean;
}

export const unsavedChangesGuard: CanDeactivateFn<HasUnsavedChanges> = (component) => {
  if (!component.hasUnsavedChanges()) return true;
  return confirm('Perubahan belum disimpan. Yakin ingin meninggalkan halaman ini?');
};

// 5. CanMatch: rute hanya dicocokkan (dan chunk-nya diunduh) jika role cocok
export const adminMatchGuard: CanMatchFn = () => {
  return inject(AuthService).userRole() === 'admin';
};`,
      explain: [
        'Mengembalikan <code>router.createUrlTree([\'/login\'])</code> lebih bersih daripada memanggil <code>router.navigate()</code> lalu <code>return false</code> karena menghindari navigasi ganda.',
        'Menambahkan <code>queryParams: { returnUrl: state.url }</code> memudahkan halaman login mengembalikan user tepat ke URL yang tadinya ingin dibukanya.',
        '<code>CanMatchFn</code> sangat aman untuk fitur sensitif karena bundle JavaScript halaman admin bahkan tidak akan diunduh oleh browser user biasa.'
      ]
    },
    {
      type: 'example',
      title: 'Mini-project Admin Dashboard: merangkai semua rute dan guards di app.routes.ts',
      lang: 'typescript',
      output: false,
      code: `// src/app/app.routes.ts — Mini-project Admin Dashboard lengkap
import { Routes } from '@angular/router';
import { authGuard, authChildGuard, roleGuard, unsavedChangesGuard } from './core/guards/auth.guard';
import { AdminShellComponent } from './layout/admin-shell.component';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  {
    path: 'login',
    title: 'Login — Admin Dashboard',
    loadComponent: () => import('./pages/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: '',
    component: AdminShellComponent,
    canActivate: [authGuard],
    canActivateChild: [authChildGuard],
    children: [
      {
        path: 'dashboard',
        title: 'Dashboard',
        loadComponent: () => import('./pages/dashboard/dashboard.component').then(m => m.DashboardComponent)
      },
      {
        path: 'users',
        title: 'Manajemen User',
        loadComponent: () => import('./pages/users/users.component').then(m => m.UsersComponent)
      },
      {
        path: 'users/:id',
        title: 'Detail User',
        loadComponent: () => import('./pages/users/user-detail.component').then(m => m.UserDetailComponent)
      },
      {
        path: 'products',
        title: 'Manajemen Produk',
        loadComponent: () => import('./pages/products/products.component').then(m => m.ProductsComponent)
      },
      {
        path: 'settings',
        title: 'Pengaturan Sistem',
        canActivate: [roleGuard],
        canDeactivate: [unsavedChangesGuard],
        data: { roles: ['admin'] },
        loadComponent: () => import('./pages/settings/settings.component').then(m => m.SettingsComponent)
      }
    ]
  },
  {
    path: '**',
    title: '404 Not Found',
    loadComponent: () => import('./pages/not-found/not-found.component').then(m => m.NotFoundComponent)
  }
];`,
      explain: [
        'Seluruh halaman terproteksi (<code>dashboard</code>, <code>users</code>, <code>users/:id</code>, <code>products</code>, <code>settings</code>) berada di bawah satu rute shell yang dijaga oleh <code>authGuard</code>.',
        'Rute <code>settings</code> menambah lapisan ekstra: <code>roleGuard</code> memeriksa <code>data: { roles: [\'admin\'] }</code> dan <code>unsavedChangesGuard</code> menjaga form pengaturan agar tidak tertutup tidak sengaja.',
        'Rute <code>/login</code> berada di luar <code>AdminShellComponent</code> supaya halaman login tampil bersih tanpa sidebar/header admin.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: Admin Dashboard Routing & Functional Guards',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 10px; background: #f8fafc; color: #0f172a; }
  .authbar { display: flex; gap: 8px; align-items: center; background: #fff; border: 1px solid #e2e8f0; padding: 8px 10px; border-radius: 8px; margin-bottom: 8px; flex-wrap: wrap; }
  .nav { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 8px; }
  button, select { padding: 5px 9px; border: 1px solid #cbd5e1; background: #fff; border-radius: 6px; cursor: pointer; font-weight: 600; font-size: 12px; }
  button.on { background: #0f172a; color: #fff; border-color: #0f172a; }
  .screen { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px; min-height: 115px; }
  .log { margin-top: 8px; background: #0f172a; color: #94a3b8; font-family: monospace; font-size: 11.5px; padding: 8px 10px; border-radius: 6px; }
  .log b { color: #38bdf8; }
</style>
</head>
<body>
<div class="authbar">
  <label><input type="checkbox" id="loggedIn" /> Sudah Login</label>
  <label>Role:
    <select id="role">
      <option value="staff">staff</option>
      <option value="admin">admin</option>
    </select>
  </label>
  <label><input type="checkbox" id="dirty" /> Form Settings Unsaved</label>
</div>
<div class="nav" id="nav">
  <button data-r="/dashboard">/dashboard</button>
  <button data-r="/users">/users</button>
  <button data-r="/users/12">/users/:id</button>
  <button data-r="/products">/products</button>
  <button data-r="/settings">/settings (admin)</button>
  <button data-r="/login" class="on">/login</button>
</div>
<div class="screen" id="scr"></div>
<div class="log" id="log">Guard log siap.</div>
<script>
  var cur = '/login';
  function tryGo(target) {
    var logged = document.getElementById('loggedIn').checked;
    var role = document.getElementById('role').value;
    var dirty = document.getElementById('dirty').checked;
    var log = [];
    if (cur === '/settings' && target !== '/settings' && dirty) {
      log.push('CanDeactivateFn: ditahan karena Form Settings unsaved!');
      document.getElementById('log').innerHTML = '<b>Guard blocked:</b> ' + log.join(' -> ');
      return;
    }
    if (target !== '/login' && !logged) {
      log.push('authGuard: belum login -> redirect ke /login?returnUrl=' + target);
      cur = '/login';
      render(log);
      return;
    }
    if (target === '/settings' && role !== 'admin') {
      log.push('roleGuard: role "' + role + '" ditolak (butuh admin) -> redirect /dashboard');
      cur = '/dashboard';
      render(log);
      return;
    }
    log.push('Guards lulus -> render ' + target);
    cur = target;
    render(log);
  }
  function render(log) {
    var bs = document.querySelectorAll('#nav button');
    for (var i = 0; i < bs.length; i++) bs[i].className = bs[i].getAttribute('data-r') === cur ? 'on' : '';
    document.getElementById('scr').innerHTML = '<b>Halaman Aktif: ' + cur + '</b><p>Status login: ' +
      (document.getElementById('loggedIn').checked ? 'Authenticated' : 'Guest') +
      ' · Role: ' + document.getElementById('role').value + '</p>';
    if (log) document.getElementById('log').innerHTML = '<b>Router Trace:</b> ' + log.join(' | ');
  }
  var bs = document.querySelectorAll('#nav button');
  for (var i = 0; i < bs.length; i++) bs[i].onclick = function () { tryGo(this.getAttribute('data-r')); };
  render(['Menunggu navigasi']);
</script>
</body>
</html>`,
      hint: 'Coba klik /dashboard saat belum login, lalu centang Sudah Login dan coba masuk ke /settings sebagai staff vs admin, serta centang Form Settings Unsaved saat keluar.'
    },
    {
      type: 'tip',
      title: 'Kembalikan UrlTree dari guard alih-alih memanggil router.navigate() secara terpisah',
      text: '<p>Mengembalikan <code>router.createUrlTree([\'/login\'])</code> membiarkan Angular Router membatalkan navigasi lama dan langsung menggantinya dengan navigasi baru dalam satu siklus yang atomik, sehingga riwayat browser tetap bersih.</p>'
    },
    {
      type: 'warn',
      title: 'Route Guard hanya melindungi navigasi UI, bukan keamanan API backend',
      text: '<p>Kode JavaScript di frontend selalu bisa dimodifikasi melalui DevTools browser. Guard berguna untuk pengalaman pengguna dan tata letak UI, tetapi setiap endpoint sensitif di server backend <b>wajib</b> memverifikasi token dan hak akses secara independen.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Functional Guard', 'Fungsi murni yang menerima snapshot rute/state dan memakai <code>inject()</code> untuk memutuskan izin navigasi Angular.'],
        ['CanActivateFn', 'Tipe fungsi guard untuk mengizinkan, menolak, atau mengalihkan navigasi sebelum rute utama diaktifkan.'],
        ['CanActivateChildFn', 'Tipe fungsi guard yang otomatis dievaluasi sebelum setiap child route diaktifkan.'],
        ['CanDeactivateFn', 'Tipe fungsi guard untuk mencegah pengguna meninggalkan komponen saat ada perubahan belum disimpan.'],
        ['CanMatchFn', 'Tipe fungsi guard yang dievaluasi sebelum pencocokan rute dan pengunduhan chunk lazy loading.'],
        ['UrlTree', 'Representasi objek URL terstruktur milik Angular Router yang dapat dikembalikan dari guard sebagai target redirect.'],
        ['Route Metadata (data)', 'Objek statis di definisi rute (seperti <code>data: { roles: [\'admin\'] }</code>) yang dibaca oleh komponen atau guard.'],
        ['returnUrl', 'Query parameter standar untuk mengingat URL tujuan awal sebelum pengguna dialihkan ke halaman login.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat file <code>src/app/core/guards/auth.guard.ts</code> berisi <code>authGuard</code>, <code>roleGuard</code>, dan <code>unsavedChangesGuard</code> dengan gaya functional guard.</li><li>Rangkai mini-project <b>Admin Dashboard</b> dengan seluruh rute: <code>/dashboard</code>, <code>/users</code>, <code>/users/:id</code>, <code>/products</code>, <code>/settings</code>, <code>/login</code>, dan wildcard <code>**</code>.</li><li>Uji skenario berikut: buka <code>/settings</code> sebagai guest (teralihkan ke <code>/login</code>), masuk sebagai role non-admin (ditolak oleh <code>roleGuard</code>), dan ubah form settings lalu coba pindah halaman (ditahan oleh <code>unsavedChangesGuard</code>).</li><li><b>Checkpoint:</b> kamu mampu melindungi rute admin dan mencegah kehilangan data form memakai keempat functional guard Angular.</li></ol>'
    }
  ],
  recap: [
    'Angular modern menulis route guards sebagai fungsi (<code>CanActivateFn</code>, <code>CanActivateChildFn</code>, <code>CanDeactivateFn</code>, <code>CanMatchFn</code>) yang memanggil <code>inject()</code>.',
    'Kembalikan <code>router.createUrlTree()</code> dari guard untuk redirect yang bersih tanpa memicu navigasi ganda.',
    '<code>CanDeactivateFn</code> menjaga pengguna tidak kehilangan input form yang belum tersimpan, sedangkan <code>CanMatchFn</code> mencegah pengunduhan chunk rute yang tidak berhak diakses.',
    'Route guards meningkatkan alur UX dan keamanan UI, namun verifikasi otorisasi sesungguhnya harus tetap ditegakkan di backend.'
  ]
});
