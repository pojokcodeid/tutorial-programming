/* ============================================================
   Pelajaran Angular — 22: Capstone Project: Enterprise Employee Management
   (Roadmap Level 18 — bab Build, Deploy & Capstone)
   ============================================================ */
'use strict';

window.ANGULAR_LESSONS = window.ANGULAR_LESSONS || [];

window.ANGULAR_LESSONS.push({
  id: 'capstone-employee-management',
  title: 'Capstone Project: Enterprise Employee Management',
  chapter: 'Build, Deploy & Capstone',
  duration: '35 menit',
  intro: [
    'Selamat tiba di puncak roadmap! Di pelajaran penutup ini kita merakit aplikasi nyata berskala enterprise dari ujung ke ujung — <b>Enterprise Employee Management System (HRIS)</b> — yang menyatukan seluruh pilar Angular modern yang telah dipelajari dari Level 0 hingga Level 17.',
    'Arsitektur aplikasi disusun rapi mengikuti pemisahan <code>core/</code> (auth, guards, interceptors, notification/loading service), <code>shared/</code> (UI kit modal, badge, tooltip directive, pipes), dan <code>features/</code> (dashboard, employees, departments, positions, settings) dengan lazy loading dan <code>@defer</code> untuk widget analitik.',
    'Semua kebutuhan produksi ikut terpasang: login dengan role-based UI, CRUD Employee/Department/Position dengan Typed Reactive Forms + upload avatar multipart, pencarian debounce + filter + sorting + pagination API, shared signal state + loading/empty/error/toast notification, unit test + E2E Playwright, hingga production build &amp; deployment container Nginx.'
  ],
  objectives: [
    'Merancang struktur lengkap Enterprise Employee Management (core/, shared/, features/) dengan lazy loading dan guards',
    'Menghubungkan Signal Facade Store, Typed Reactive Forms, HttpClient, Interceptors, Upload File, dan Toast Notification',
    'Menerapkan loading/empty/error state konsisten, role-based UI, @defer dashboard widget, dan layout responsif',
    'Memverifikasi kesiapan produksi aplikasi melalui unit test, E2E test, production build, dan checklist rilis'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Peta Arsitektur &amp; Struktur Folder Capstone HRIS</h3><p>Aplikasi Enterprise Employee Management menampung modul Authentication, Dashboard, Employee CRUD, Department CRUD, Position CRUD, Profile, dan Settings. Perhatikan bagaimana seluruh konsep dari Level 1–17 bertemu di satu blueprint proyek yang bersih:</p><figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 230" width="760" role="img" aria-label="Blueprint arsitektur Capstone Enterprise Employee Management">
        <rect x="20" y="20" width="210" height="190" rx="8" class="u-box"/>
        <text x="125" y="46" class="u-title">core/ &amp; app.config.ts</text>
        <text x="125" y="72" class="u-lbl" text-anchor="middle">AuthService (Signals)</text>
        <text x="125" y="92" class="u-lbl" text-anchor="middle">authGuard &amp; roleGuard</text>
        <text x="125" y="112" class="u-lbl" text-anchor="middle">authRefresh &amp; errorInterceptor</text>
        <text x="125" y="132" class="u-lbl" text-anchor="middle">ToastNotificationService</text>
        <text x="125" y="152" class="u-lbl" text-anchor="middle">provideRouter + provideHttpClient</text>

        <line x1="236" y1="115" x2="274" y2="115" class="u-line" marker-end="url(#u-arrow)"/>

        <rect x="280" y="20" width="225" height="190" rx="8" class="u-hl"/>
        <text x="392" y="46" class="u-title">features/ (Lazy Routes)</text>
        <text x="392" y="72" class="u-lbl" text-anchor="middle">dashboard/ (@defer charts)</text>
        <text x="392" y="92" class="u-lbl" text-anchor="middle">employees/ (CRUD + Upload + Paging)</text>
        <text x="392" y="112" class="u-lbl" text-anchor="middle">departments/ &amp; positions/</text>
        <text x="392" y="132" class="u-lbl" text-anchor="middle">profile/ &amp; settings/ (Admin)</text>
        <text x="392" y="152" class="u-lbl" text-anchor="middle">Masing-masing pakai Facade Store</text>

        <line x1="511" y1="115" x2="544" y2="115" class="u-line" marker-end="url(#u-arrow)"/>

        <rect x="550" y="20" width="190" height="190" rx="8" class="u-hd"/>
        <text x="645" y="46" class="u-title">shared/ &amp; Quality</text>
        <text x="645" y="72" class="u-lbl" text-anchor="middle">UiModal, UiButton, UiTable</text>
        <text x="645" y="92" class="u-lbl" text-anchor="middle">TooltipDirective &amp; Pipes</text>
        <text x="645" y="112" class="u-lbl" text-anchor="middle">TestBed + HttpTestingController</text>
        <text x="645" y="132" class="u-lbl" text-anchor="middle">Playwright E2E Flow</text>
        <text x="645" y="152" class="u-lbl" text-anchor="middle">ng build + Nginx Container</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 22.1</b> — Integrasi utuh seluruh lapisan arsitektur Capstone Enterprise Employee Management.</figcaption></figure>`
    },
    {
      type: 'example',
      title: 'Struktur Proyek Lengkap & Notification Service + Routing Utama Capstone',
      lang: 'typescript',
      output: false,
      code: `// Struktur direktori src/app/ Capstone:
// ├── core/ (auth/, guards/, interceptors/, services/toast.service.ts)
// ├── shared/ (components/, directives/, pipes/)
// ├── features/ (dashboard/, employees/, departments/, positions/, profile/, settings/)
// ├── app.config.ts
// └── app.routes.ts

// src/app/core/services/toast.service.ts
import { Injectable, signal } from '@angular/core';

export interface ToastMsg { id: number; type: 'success' | 'error'; text: string; }

@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly _toasts = signal<ToastMsg[]>([]);
  readonly toasts = this._toasts.asReadonly();

  show(type: 'success' | 'error', text: string): void {
    const id = Date.now();
    this._toasts.update(list => [...list, { id, type, text }]);
    setTimeout(() => this.dismiss(id), 3500);
  }

  dismiss(id: number): void {
    this._toasts.update(list => list.filter(t => t.id !== id));
  }
}

// src/app/app.routes.ts — Rute lazy-loaded dengan authGuard & roleGuard
import { Routes } from '@angular/router';
import { authGuard, roleGuard } from './core/guards/auth.guard';
import { MainShellComponent } from './layout/main-shell.component';

export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./features/auth/login.component').then(m => m.LoginComponent) },
  {
    path: '',
    component: MainShellComponent,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent) },
      { path: 'employees', loadChildren: () => import('./features/employees/employees.routes').then(m => m.EMPLOYEE_ROUTES) },
      { path: 'departments', loadComponent: () => import('./features/departments/departments.component').then(m => m.DepartmentsComponent) },
      { path: 'positions', loadComponent: () => import('./features/positions/positions.component').then(m => m.PositionsComponent) },
      { path: 'profile', loadComponent: () => import('./features/profile/profile.component').then(m => m.ProfileComponent) },
      {
        path: 'settings',
        canActivate: [roleGuard],
        data: { roles: ['admin'] },
        loadComponent: () => import('./features/settings/settings.component').then(m => m.SettingsComponent)
      }
    ]
  },
  { path: '**', loadComponent: () => import('./shared/components/not-found.component').then(m => m.NotFoundComponent) }
];`,
      explain: [
        'Seluruh halaman fitur di-lazy-load dengan <code>loadComponent</code>/<code>loadChildren</code> sehingga login awal super cepat.',
        '<code>ToastService</code> berbasis Signal menyimpan antrean notifikasi sukses/gagal dari aksi CRUD dan otomatis menutup diri setelah 3,5 detik.',
        'Rute <code>settings</code> dilindungi ganda oleh <code>authGuard</code> di induk shell dan <code>roleGuard</code> khusus role <code>admin</code>.'
      ]
    },
    {
      type: 'example',
      title: 'EmployeesFacade: Search Debounce, Filter, Sorting, Pagination & Upload File',
      lang: 'typescript',
      output: false,
      code: `// src/app/features/employees/state/employees.facade.ts
import { Injectable, computed, inject, signal } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { catchError, debounceTime, distinctUntilChanged, of, switchMap, tap } from 'rxjs';
import { EmployeeApiService, Employee } from '../../../core/services/employee-api.service';
import { ToastService } from '../../../core/services/toast.service';

@Injectable({ providedIn: 'root' })
export class EmployeesFacade {
  private api = inject(EmployeeApiService);
  private toast = inject(ToastService);

  private readonly _rows = signal<Employee[]>([]);
  private readonly _total = signal(0);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);

  readonly query = signal({ page: 1, search: '', department: 'ALL', sort: 'name:asc' });
  readonly rows = this._rows.asReadonly();
  readonly total = this._total.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();
  readonly isEmpty = computed(() => !this._loading() && !this._error() && this._rows().length === 0);

  constructor() {
    // Reaktif setiap kali query berubah: debounce -> batalkan request lama -> perbarui state
    toObservable(this.query).pipe(
      debounceTime(250),
      distinctUntilChanged((a, b) => JSON.stringify(a) === JSON.stringify(b)),
      tap(() => { this._loading.set(true); this._error.set(null); }),
      switchMap(q => this.api.list(q.page, q.search).pipe(
        catchError(err => {
          this._error.set(err.message);
          return of({ data: [], total: 0, page: q.page });
        })
      ))
    ).subscribe(res => {
      this._rows.set(res.data);
      this._total.set(res.total);
      this._loading.set(false);
    });
  }

  updateFilter(patch: Partial<{ page: number; search: string; department: string; sort: string }>): void {
    this.query.update(cur => ({ ...cur, page: 1, ...patch }));
  }

  deleteEmployee(id: number): void {
    this.api.remove(id).subscribe({
      next: () => {
        this._rows.update(list => list.filter(e => e.id !== id));
        this.toast.show('success', 'Data karyawan berhasil dihapus.');
      },
      error: () => this.toast.show('error', 'Gagal menghapus karyawan.')
    });
  }
}`,
      explain: [
        'Kombinasi <code>toObservable(this.query)</code> + <code>debounceTime(250)</code> + <code>switchMap</code> menyatukan search, filter departemen, sorting, dan pagination dalam satu aliran reaktif anti-race-condition.',
        'Derived signal <code>isEmpty</code> mencegah template perlu menulis logika panjang untuk membedakan status loading, error, dan daftar kosong.',
        'Setiap mutasi (hapus, simpan, upload avatar) memberi umpan balik instan melalui <code>ToastService</code>.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: Capstone Enterprise Employee Management (Dashboard, CRUD, Filter & Role)',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 12.5px; margin: 0; background: #f1f5f9; color: #0f172a; }
  .app { display: grid; grid-template-columns: 155px 1fr; min-height: 295px; }
  .side { background: #0f172a; color: #e2e8f0; padding: 10px; }
  .side h4 { margin: 0 0 8px; color: #f87171; font-size: 13px; }
  .side button { display: block; width: 100%; text-align: left; background: transparent; color: #cbd5e1; border: 0; padding: 6px 8px; border-radius: 5px; cursor: pointer; font-size: 12px; margin-bottom: 3px; }
  .side button.on { background: #dd0031; color: #fff; font-weight: 700; }
  .main { padding: 10px; }
  .top { display: flex; gap: 6px; justify-content: space-between; align-items: center; margin-bottom: 8px; flex-wrap: wrap; }
  .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; }
  input, select { padding: 5px 7px; border: 1px solid #cbd5e1; border-radius: 5px; font-size: 12px; }
  .btn { padding: 5px 9px; border: 1px solid #cbd5e1; background: #fff; border-radius: 5px; cursor: pointer; font-weight: 600; font-size: 11.5px; }
  .btn.pri { background: #dd0031; color: #fff; border-color: #dd0031; }
  table { width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 12px; }
  th, td { text-align: left; padding: 5px 6px; border-bottom: 1px solid #f1f5f9; }
  .toast { position: fixed; right: 10px; bottom: 10px; background: #16a34a; color: #fff; padding: 6px 10px; border-radius: 6px; font-weight: 600; display: none; }
</style>
</head>
<body>
<div class="app">
  <aside class="side">
    <h4>HRIS Angular</h4>
    <button class="on" data-v="dash">Dashboard</button>
    <button data-v="emp">Employees CRUD</button>
    <button data-v="dept">Departments</button>
    <button id="setBtn" data-v="set">Settings (Admin)</button>
    <hr style="border:0;border-top:1px solid #334155;margin:8px 0">
    <small>Role aktif:</small>
    <select id="roleSel" style="width:100%;margin-top:4px;background:#1e293b;color:#fff;border-color:#334155">
      <option value="admin">admin</option>
      <option value="staff">staff</option>
    </select>
  </aside>
  <main class="main">
    <div id="view"></div>
  </main>
</div>
<div class="toast" id="toast"></div>
<script>
  var page = 'dash';
  var role = 'admin';
  var employees = [
    { id: 1, name: 'Rina Wijaya', dept: 'Engineering', pos: 'Tech Lead' },
    { id: 2, name: 'Budi Santoso', dept: 'Product', pos: 'PM' },
    { id: 3, name: 'Sari Lestari', dept: 'Finance', pos: 'Analyst' }
  ];
  var q = '';
  function notify(txt) {
    var t = document.getElementById('toast');
    t.textContent = txt;
    t.style.display = 'block';
    setTimeout(function () { t.style.display = 'none'; }, 2000);
  }
  function render() {
    document.getElementById('setBtn').style.display = role === 'admin' ? 'block' : 'none';
    if (role !== 'admin' && page === 'set') page = 'dash';
    var bs = document.querySelectorAll('.side button[data-v]');
    for (var i = 0; i < bs.length; i++) bs[i].className = bs[i].getAttribute('data-v') === page ? 'on' : '';
    var v = document.getElementById('view');
    if (page === 'dash') {
      v.innerHTML = '<div class="card"><b>Dashboard HRIS</b><p>Total Karyawan: <b>' + employees.length + '</b> · Departemen: <b>3</b> · Role: <b>' + role + '</b></p><small>Widget grafik dimuat malas via @defer (on viewport).</small></div>';
    } else if (page === 'emp') {
      var list = employees.filter(function (e) { return e.name.toLowerCase().indexOf(q.toLowerCase()) !== -1; });
      v.innerHTML = '<div class="card"><div class="top"><input id="sq" placeholder="Cari karyawan..." value="' + q + '"/>' +
        '<button class="btn pri" id="addE">+ Tambah Karyawan</button></div>' +
        '<table><thead><tr><th>Nama</th><th>Departemen</th><th>Posisi</th><th>Aksi</th></tr></thead><tbody>' +
        (list.map(function (e) {
          return '<tr><td>' + e.name + '</td><td>' + e.dept + '</td><td>' + e.pos + '</td>' +
            '<td><button class="btn" data-del="' + e.id + '">Hapus</button></td></tr>';
        }).join('') || '<tr><td colspan="4">Empty state: tidak ada hasil</td></tr>') +
        '</tbody></table></div>';
      document.getElementById('sq').oninput = function () { q = this.value; render(); document.getElementById('sq').focus(); };
      document.getElementById('addE').onclick = function () {
        employees.unshift({ id: Date.now(), name: 'Karyawan Baru #' + (employees.length + 1), dept: 'Engineering', pos: 'Developer' });
        notify('Berhasil menambah karyawan baru!');
        render();
      };
      var dels = v.querySelectorAll('[data-del]');
      for (var d = 0; d < dels.length; d++) dels[d].onclick = function () {
        var id = Number(this.getAttribute('data-del'));
        employees = employees.filter(function (e) { return e.id !== id; });
        notify('Karyawan dihapus!');
        render();
      };
    } else if (page === 'dept') {
      v.innerHTML = '<div class="card"><b>Departments &amp; Positions CRUD</b><p>Engineering · Product · Finance</p></div>';
    } else {
      v.innerHTML = '<div class="card"><b>Settings (Dilindungi roleGuard admin)</b><p>Konfigurasi periode absensi &amp; keamanan perusahaan.</p></div>';
    }
  }
  var navs = document.querySelectorAll('.side button[data-v]');
  for (var i = 0; i < navs.length; i++) navs[i].onclick = function () { page = this.getAttribute('data-v'); render(); };
  document.getElementById('roleSel').onchange = function () { role = this.value; render(); };
  render();
</script>
</body>
</html>`,
      hint: 'Jelajahi Dashboard, Employees CRUD (cari, tambah, hapus dengan toast notification), dan ubah Role menjadi staff untuk melihat proteksi menu Settings.'
    },
    {
      type: 'tip',
      title: 'Gunakan checklist akhir sebelum menganggap Capstone siap produksi',
      text: '<p>Pastikan aplikasi Capstone telah melewati 6 gerbang: (1) seluruh rute fitur lazy-loaded &amp; terlindungi guard, (2) zero secret di kode frontend, (3) state loading/empty/error tampil konsisten di semua halaman data, (4) unit test service/form/interceptor &amp; minimal 1 skenario E2E lulus, (5) <code>ng build --configuration=production</code> lolos budget, dan (6) SPA fallback Nginx + HTTPS teruji.</p>'
    },
    {
      type: 'warn',
      title: 'Jangan menggabungkan seluruh logika CRUD di satu God Service',
      text: '<p>Meskipun saling terkait, pisahkan tanggung jawab antara <code>EmployeeApiService</code> / <code>EmployeesFacade</code>, <code>DepartmentFacade</code>, <code>PositionFacade</code>, dan <code>AuthService</code>. Pemisahan per fitur membuat proyek mudah dikerjakan bersama tim dan mudah diuji per modul.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Capstone Project', 'Proyek akhir end-to-end yang mengintegrasikan seluruh kompetensi dari setup, UI, state, API, auth, testing, hingga deploy.'],
        ['HRIS (Employee Management)', 'Sistem manajemen karyawan, departemen, jabatan, kehadiran, profil, dan hak akses perusahaan.'],
        ['Toast Notification', 'Komponen umpan balik singkat berbasis signal untuk menginformasikan keberhasilan atau kegagalan aksi CRUD.'],
        ['Production Readiness', 'Kondisi aplikasi yang telah teruji fungsional, aman, responsif, lolos test otomatis, dan siap disajikan di server produksi.'],
        ['End-to-End Integration', 'Keterhubungan utuh antara antarmuka Angular, interceptors, API backend, hingga container deployment.'],
        ['Release Checklist', 'Daftar verifikasi sistematis sebelum menaikkan versi aplikasi ke lingkungan produksi.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan Akhir (Capstone)</h3><ol><li>Bangun repositori baru <code>enterprise-hris-angular</code> dengan struktur <code>core/</code>, <code>shared/</code>, dan <code>features/</code> (<code>dashboard</code>, <code>employees</code>, <code>departments</code>, <code>positions</code>, <code>profile</code>, <code>settings</code>).</li><li>Implementasikan seluruh fitur: Login + protected routes + role-based UI, CRUD Employee/Department/Position dengan Typed Reactive Forms &amp; upload avatar, search/filter/sorting/pagination, loading/empty/error state, toast notification, serta layout responsif.</li><li>Tambahkan unit test (service, form, component, interceptor) + skenario E2E Playwright, lalu jalankan <code>ng build</code>, kemas dengan <code>Containerfile</code> + <code>nginx.conf</code> SPA fallback, dan jalankan pipeline CI/CD.</li><li><b>Checkpoint Akhir:</b> selamat! Kamu telah menguasai ekosistem Angular modern dari level 0 (CLI &amp; Fundamentals) sampai level mahir (Signals, Routing, Reactive Forms, HTTP/RxJS, Auth, State, Advanced <code>@defer</code>/Zoneless, Testing, Architecture, Security, dan Deployment).</li></ol>'
    }
  ],
  recap: [
    'Capstone <b>Enterprise Employee Management</b> memadukan seluruh blok Angular modern dalam struktur modular <code>core/</code>, <code>shared/</code>, dan <code>features/</code>.',
    'Aliran data menyatukan Signals (Facade Store + <code>computed()</code>), RxJS (debounce search + <code>switchMap</code>), Typed Reactive Forms, serta functional guards &amp; interceptors.',
    'Optimasi <code>loadChildren</code>, <code>@defer</code>, <code>OnPush</code>, dan sanitasi XSS menjamin aplikasi cepat sekaligus aman.',
    'Rangkaian unit test, HTTP test, E2E Playwright, production build, Nginx SPA fallback, dan CI/CD menyempurnakan aplikasi hingga siap produksi.'
  ]
});
