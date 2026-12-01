/* ============================================================
   Pelajaran Angular — 08: Routing, Navigation & Lazy Loading
   (Roadmap Level 7 bagian 1 — bab Services & Routing)
   ============================================================ */
'use strict';

window.ANGULAR_LESSONS = window.ANGULAR_LESSONS || [];

window.ANGULAR_LESSONS.push({
  id: 'routing-navigation',
  title: 'Routing, Navigation & Lazy Loading',
  chapter: 'Services & Routing',
  duration: '24 menit',
  intro: [
    'Aplikasi web nyata terdiri atas banyak halaman — dashboard, daftar pengguna, detail pengguna, pengaturan, dan halaman 404 — yang berpindah seketika tanpa memuat ulang seluruh dokumen dari server. Tugas itu dijalankan oleh <b>Angular Router</b> melalui konfigurasi <code>Routes</code> yang didaftarkan lewat <code>provideRouter(routes)</code> di <code>app.config.ts</code>.',
    'Di pelajaran ini kita mempelajari elemen inti navigasi Angular: <code>RouterOutlet</code> sebagai wadah tampilan rute aktif, <code>RouterLink</code> dan <code>RouterLinkActive</code> untuk tautan deklaratif, navigasi terprogram lewat <code>Router.navigate()</code>, serta cara membaca <b>route parameters</b> dan <b>query parameters</b> baik secara snapshot maupun reaktif.',
    'Kita juga membahas fitur router tingkat lanjut yang wajib dikuasai di aplikasi produksi: nested &amp; child routes, redirect dan wildcard 404 (<code>**</code>), judul halaman otomatis lewat properti <code>title</code>, route-level providers, serta <b>lazy loading</b> berbasis standalone dengan <code>loadComponent</code> dan <code>loadChildren</code>.'
  ],
  objectives: [
    'Mengonfigurasi Routes dengan provideRouter, RouterOutlet, RouterLink, dan RouterLinkActive',
    'Membaca route parameters dan query parameters secara snapshot maupun reaktif (termasuk withComponentInputBinding)',
    'Menyusun nested/child routes, redirect, wildcard 404, title halaman, dan route-level providers',
    'Menerapkan lazy loading komponen dan sub-rute menggunakan loadComponent() serta loadChildren()'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Peta Konsep Angular Router &amp; Lazy Loading</h3><p>Angular Router mencocokkan URL browser dari atas ke bawah pada array <code>Routes</code>. Karena itu, urutan penulisan rute sangat penting: rute spesifik harus selalu diletakkan di atas rute wildcard <code>**</code>.</p><figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 215" width="760" role="img" aria-label="Diagram alur pencocokan URL di Angular Router dan lazy loading">
        <rect x="20" y="24" width="165" height="68" rx="8" class="u-hl"/>
        <text x="102" y="52" class="u-title">URL: /users/42?tab=log</text>
        <text x="102" y="72" class="u-lbl" text-anchor="middle">RouterLink / navigate()</text>

        <line x1="191" y1="58" x2="239" y2="58" class="u-line" marker-end="url(#u-arrow)"/>

        <rect x="245" y="24" width="230" height="68" rx="8" class="u-hd"/>
        <text x="360" y="52" class="u-title">app.routes.ts</text>
        <text x="360" y="72" class="u-lbl" text-anchor="middle">cocokkan path: &apos;users/:id&apos;</text>

        <line x1="481" y1="58" x2="529" y2="58" class="u-line" marker-end="url(#u-arrow)"/>

        <rect x="535" y="24" width="205" height="68" rx="8" class="u-box"/>
        <text x="637" y="52" class="u-title">loadComponent()</text>
        <text x="637" y="72" class="u-lbl" text-anchor="middle">Unduh chunk JS saat dibuka</text>

        <rect x="140" y="128" width="480" height="68" rx="8" class="u-box"/>
        <text x="380" y="154" class="u-title">&lt;router-outlet /&gt; merender UserDetailComponent</text>
        <text x="380" y="174" class="u-lbl" text-anchor="middle">Params (:id = &apos;42&apos;) &amp; Query (?tab = &apos;log&apos;) masuk ke komponen</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 8.1</b> — Perjalanan navigasi dari URL menuju pencocokan rute, pengunduhan chunk lazy loading, hingga render di dalam <code>&lt;router-outlet /&gt;</code>.</figcaption></figure>`
    },
    {
      type: 'example',
      title: 'Konfigurasi Routes lengkap: lazy loading, nested routes, redirect, title, dan 404',
      lang: 'typescript',
      output: false,
      code: `// src/app/app.routes.ts
import { Routes } from '@angular/router';
import { AdminLayoutComponent } from './layout/admin-layout.component';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  {
    path: 'login',
    title: 'Masuk — Admin App',
    loadComponent: () => import('./pages/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: '',
    component: AdminLayoutComponent,
    children: [
      {
        path: 'dashboard',
        title: 'Dashboard',
        loadComponent: () => import('./pages/dashboard/dashboard.component').then(m => m.DashboardComponent)
      },
      {
        path: 'users',
        title: 'Daftar Pengguna',
        loadChildren: () => import('./features/users/users.routes').then(m => m.USERS_ROUTES)
      }
    ]
  },
  {
    path: '**',
    title: 'Halaman Tidak Ditemukan',
    loadComponent: () => import('./pages/not-found/not-found.component').then(m => m.NotFoundComponent)
  }
];

// src/app/features/users/users.routes.ts — Route-level provider & parameter :id
import { UsersAnalyticsService } from './users-analytics.service';

export const USERS_ROUTES: Routes = [
  {
    path: '',
    providers: [UsersAnalyticsService],
    children: [
      { path: '', loadComponent: () => import('./users-list.component').then(m => m.UsersListComponent) },
      { path: ':id', loadComponent: () => import('./user-detail.component').then(m => m.UserDetailComponent) }
    ]
  }
];`,
      explain: [
        '<code>loadComponent</code> dan <code>loadChildren</code> memecah bundel aplikasi menjadi potongan kecil yang hanya diunduh saat pengguna mengunjungi rute tersebut.',
        'Pada redirect rute kosong <code>path: \'\'</code>, wajib menulis <code>pathMatch: \'full\'</code> agar tidak cocok dengan semua URL.',
        'Properti <code>title</code> langsung memperbarui teks tab browser (<code>&lt;title&gt;</code>) secara otomatis saat rute berubah.'
      ]
    },
    {
      type: 'example',
      title: 'Navigasi deklaratif (RouterLink) & programmatic serta membaca params/query',
      lang: 'typescript',
      output: false,
      code: `// src/app/app.config.ts — aktifkan withComponentInputBinding()!
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { routes } from './app.routes';

// providers: [ provideRouter(routes, withComponentInputBinding()) ]

// src/app/features/users/users-list.component.ts
import { Component, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-users-list',
  imports: [RouterLink, RouterLinkActive],
  template:
    '<nav>' +
      '<a routerLink="/dashboard" routerLinkActive="active-link">Dashboard</a>' +
      '<a routerLink="/users" routerLinkActive="active-link" [routerLinkActiveOptions]="{ exact: true }">Users</a>' +
    '</nav>' +
    '<input [value]="searchQuery()" (input)="updateSearch($event)" placeholder="Filter via query param..." />' +
    '<button (click)="openDetail(42)">Lihat User #42</button>'
})
export class UsersListComponent {
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  // Reaktif terhadap perubahan query param (?q=...)
  private queryParams = toSignal(this.route.queryParamMap);

  searchQuery(): string {
    return this.queryParams()?.get('q') ?? '';
  }

  updateSearch(event: Event): void {
    const q = (event.target as HTMLInputElement).value;
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { q: q || null },
      queryParamsHandling: 'merge'
    });
  }

  openDetail(id: number): void {
    this.router.navigate(['/users', id], { queryParams: { tab: 'profile' } });
  }
}`,
      explain: [
        '<code>withComponentInputBinding()</code> memetakan parameter URL <code>:id</code> dan query parameter langsung ke <code>input()</code> milik komponen halaman — sangat bersih tanpa boilerplate.',
        'Memakai <code>this.route.queryParamMap</code> secara reaktif (lewat <code>toSignal</code> atau subscribe) menjamin komponen tetap ter-update saat hanya parameter/query yang berubah tanpa komponen di-recreate — berbeda dari <code>this.route.snapshot</code> yang hanya membaca sekali.',
        'Mengirim <code>q: null</code> dengan <code>queryParamsHandling: \'merge\'</code> otomatis menghapus parameter <code>?q=</code> dari URL saat kotak pencarian dikosongkan.'
      ]
    },
    {
      type: 'example',
      title: 'Membaca route parameter :id di UserDetailComponent dengan input() & ActivatedRoute',
      lang: 'typescript',
      output: false,
      code: `// src/app/features/users/user-detail.component.ts
import { Component, inject, input } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

@Component({
  selector: 'app-user-detail',
  imports: [RouterLink],
  template:
    '<h2>Detail Pengguna #{{ id() }}</h2>' +
    '<p>Tab aktif (query): {{ tab() ?? "overview" }}</p>' +
    '<a routerLink="/users">← Kembali ke Daftar</a>'
})
export class UserDetailComponent {
  // Otomatis terisi dari path ":id" & "?tab=" berkat withComponentInputBinding()
  id = input.required<string>();
  tab = input<string>();

  // Alternatif pembacaan sekali via snapshot (hanya aman bila URL :id tidak berubah di komponen yang sama)
  private route = inject(ActivatedRoute);
  initialIdSnapshot = this.route.snapshot.paramMap.get('id');
}`,
      explain: [
        'Dengan <code>withComponentInputBinding()</code>, setiap segmen <code>:id</code> di route langsung masuk ke <code>id = input.required&lt;string&gt;()</code> dan selalu reaktif bila berpindah dari <code>/users/1</code> ke <code>/users/2</code>.',
        '<code>this.route.snapshot.paramMap</code> cocok jika yakin komponen selalu di-destroy saat pindah, namun pembacaan reaktif jauh lebih aman dari bug data basi.',
        'Jangan lupa mengimpor <code>RouterOutlet</code> di komponen tata letak (<code>AdminLayoutComponent</code>) tempat child routes dirender.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: Angular Router, Child Routes, Query Params & Wildcard 404',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 10px; background: #f8fafc; color: #0f172a; }
  .nav { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 8px; }
  .nav button { padding: 6px 10px; border: 1px solid #cbd5e1; background: #fff; border-radius: 6px; cursor: pointer; font-weight: 600; font-size: 12px; }
  .nav button.act { background: #dd0031; color: #fff; border-color: #dd0031; }
  .addr { background: #0f172a; color: #38bdf8; padding: 7px 10px; border-radius: 6px; font-family: monospace; font-size: 12px; margin-bottom: 10px; }
  .outlet { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px; min-height: 110px; }
  input { padding: 5px 8px; border: 1px solid #cbd5e1; border-radius: 5px; font-size: 12px; }
</style>
</head>
<body>
<div class="nav" id="nav">
  <button data-u="/dashboard" class="act">Dashboard</button>
  <button data-u="/users">Users</button>
  <button data-u="/users/7?tab=aktivitas">User #7</button>
  <button data-u="/halaman-ngasal">Uji 404 (**)</button>
</div>
<div class="addr" id="url">URL aktif: /dashboard</div>
<div class="outlet" id="outlet"></div>
<script>
  var curUrl = '/dashboard';
  var q = '';
  function go(url) {
    curUrl = url;
    var btns = document.querySelectorAll('#nav button');
    for (var i = 0; i < btns.length; i++) {
      btns[i].className = btns[i].getAttribute('data-u') === url ? 'act' : '';
    }
    render();
  }
  function render() {
    var displayUrl = curUrl + (curUrl === '/users' && q ? '?q=' + encodeURIComponent(q) : '');
    document.getElementById('url').textContent = 'URL aktif: ' + displayUrl;
    var out = document.getElementById('outlet');
    if (curUrl === '/dashboard') {
      out.innerHTML = '<b>&lt;router-outlet&gt; → DashboardComponent</b><p>Chunk <code>dashboard.component.js</code> berhasil di-lazy-load.</p>';
    } else if (curUrl === '/users') {
      var list = ['Asep', 'Rina', 'Budi'].filter(function (n) { return n.toLowerCase().indexOf(q.toLowerCase()) !== -1; });
      out.innerHTML = '<b>&lt;router-outlet&gt; → UsersListComponent</b><br><br>' +
        '<input id="search" placeholder="Cari via query ?q=..." value="' + q + '"/>' +
        '<ul>' + list.map(function (n) { return '<li>' + n + '</li>'; }).join('') + '</ul>';
      document.getElementById('search').oninput = function () { q = this.value; render(); document.getElementById('search').focus(); };
    } else if (curUrl.indexOf('/users/7') === 0) {
      out.innerHTML = '<b>&lt;router-outlet&gt; → UserDetailComponent</b><p>Route param <code>:id = 7</code> · Query param <code>tab = aktivitas</code></p>';
    } else {
      out.innerHTML = '<b style="color:#b91c1c">404 — Wildcard path: "**" → NotFoundComponent</b><p>URL <code>' + curUrl + '</code> tidak cocok dengan rute mana pun.</p>';
    }
  }
  var bs = document.querySelectorAll('#nav button');
  for (var i = 0; i < bs.length; i++) bs[i].onclick = function () { go(this.getAttribute('data-u')); };
  render();
</script>
</body>
</html>`,
      hint: 'Berpindahlah antar rute untuk melihat simulasi <router-outlet>, ketik di kotak pencarian pada tab Users untuk melihat query param ?q=, lalu uji rute 404.'
    },
    {
      type: 'tip',
      title: 'Aktifkan withComponentInputBinding() di app.config.ts sejak awal proyek',
      text: '<p>Menambahkan <code>withComponentInputBinding()</code> di dalam <code>provideRouter(routes, withComponentInputBinding())</code> menghilangkan kebutuhan menyuntikkan <code>ActivatedRoute</code> berulang kali hanya untuk mengambil parameter <code>:id</code> atau <code>queryParams</code> — cukup deklarasikan <code>id = input.required&lt;string&gt;()</code> di komponen halaman.</p>'
    },
    {
      type: 'warn',
      title: 'Selalu letakkan rute wildcard (**) paling akhir di array Routes',
      text: '<p>Angular Router menggunakan strategi <i>first-match wins</i>. Jika rute <code>{ path: \'**\', ... }</code> diletakkan di urutan atas atau tengah, seluruh rute di bawahnya tidak akan pernah tercapai dan pengguna selalu diarahkan ke halaman Not Found.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Routes', 'Array konfigurasi yang memetakan pola path URL ke komponen atau sub-rute yang harus dirender.'],
        ['RouterOutlet', 'Direktif placeholder (<code>&lt;router-outlet /&gt;</code>) tempat komponen rute aktif dirender.'],
        ['RouterLink', 'Direktif navigasi deklaratif pada elemen <code>&lt;a&gt;</code> atau tombol agar pindah rute tanpa reload halaman.'],
        ['RouterLinkActive', 'Direktif untuk menambah class CSS otomatis ketika URL saat ini cocok dengan tautan rute tersebut.'],
        ['Route Parameter', 'Segmen dinamis pada path URL seperti <code>users/:id</code> untuk mengirim identitas resource.'],
        ['Query Parameter', 'Pasangan kunci-nilai setelah tanda <code>?</code> (seperti <code>?page=2&amp;q=angular</code>) untuk filter, sorting, atau tab.'],
        ['loadComponent / loadChildren', 'Fungsi dynamic <code>import()</code> untuk melakukan lazy loading komponen tunggal atau sekumpulan child routes.'],
        ['Wildcard Route (**)', 'Rute penangkap seluruh URL yang tidak cocok dengan rute mana pun, umumnya untuk halaman 404.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Daftarkan <code>provideRouter(routes, withComponentInputBinding())</code> di <code>app.config.ts</code> dan pasang <code>&lt;router-outlet /&gt;</code> di template aplikasi.</li><li>Buat rute multi-halaman menggunakan <code>loadComponent</code> untuk halaman Home, Products, Product Detail (<code>/products/:id</code>), dan halaman 404 (<code>**</code>).</li><li>Implementasikan kotak pencarian pada halaman daftar produk yang menyinkronkan kata kunci ke query parameter <code>?q=</code> menggunakan <code>router.navigate</code> serta membaca nilainya secara reaktif.</li><li><b>Checkpoint:</b> kamu mampu menyusun nested &amp; lazy-loaded routes, menavigasi secara deklaratif maupun programmatic, serta membaca route &amp; query parameters dengan aman.</li></ol>'
    }
  ],
  recap: [
    'Angular Router dikonfigurasi lewat <code>provideRouter(routes)</code> dan merender halaman aktif ke dalam <code>&lt;router-outlet /&gt;</code>.',
    'Gunakan <code>RouterLink</code> / <code>RouterLinkActive</code> untuk tautan UI dan <code>Router.navigate()</code> untuk navigasi programmatic.',
    '<code>loadComponent</code> dan <code>loadChildren</code> mengaktifkan lazy loading per fitur agar bundle awal tetap kecil dan cepat.',
    'Data URL dibaca lewat route/query parameters secara reaktif (atau langsung lewat <code>input()</code> dengan <code>withComponentInputBinding()</code>), sementara rute tak dikenal ditangkap wildcard <code>**</code>.'
  ]
});
