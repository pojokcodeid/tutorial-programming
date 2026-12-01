/* ============================================================
   Pelajaran Angular — 02: Angular Fundamentals & Struktur Aplikasi
   (Roadmap Level 1 — bab Fondasi & CLI)
   ============================================================ */
'use strict';

window.ANGULAR_LESSONS = window.ANGULAR_LESSONS || [];

window.ANGULAR_LESSONS.push({
  id: 'angular-fundamentals',
  title: 'Angular Fundamentals & Struktur Aplikasi',
  chapter: 'Fondasi & CLI',
  duration: '20 menit',
  intro: [
    'Berbeda dengan library tampilan yang hanya mengurusi lapisan view, <b>Angular adalah framework aplikasi web lengkap</b> yang menyediakan komponen, sistem reaktivitas, dependency injection, routing, form, hingga klien HTTP dalam satu arsitektur terpadu. Di versi modernnya, Angular meninggalkan keharusan <code>NgModule</code> dan beralih penuh ke <b>Standalone Application</b>.',
    'Di pelajaran ini kita memahami bagaimana sebuah aplikasi Angular dirakit: mulai dari komponen akar (<code>AppComponent</code>), konfigurasi global di <code>app.config.ts</code>, peran selector CSS komponen, serta cara kerja perintah <code>ng generate</code> untuk menghasilkan component, service, directive, dan pipe secara konsisten.',
    'Kita juga membedakan ruang lingkup global stylesheet versus component stylesheet yang terenkapsulasi otomatis, mengenal pengantar konfigurasi environment build, lalu menggabungkannya dalam mini-project <b>Personal Dashboard</b> dengan layout header, sidebar, content, dan footer.'
  ],
  objectives: [
    'Memahami arsitektur aplikasi Angular modern berbasis Standalone Application dan app.config.ts',
    'Menghasilkan component, service, directive, dan pipe memakai perintah ng generate CLI',
    'Membedakan peran global stylesheet (styles.css) dengan component stylesheet yang terisolasi',
    'Membangun kerangka Personal Dashboard responsif dari beberapa komponen standalone terpisah'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Arsitektur Aplikasi Angular Modern</h3><p>Pada Angular modern, setiap komponen berdiri sendiri (<b>standalone</b>) dan mendeklarasikan sendiri dependensi template yang dipakainya lewat properti <code>imports</code>. Aplikasi tidak lagi dibungkus <code>AppModule</code>: cukup satu panggilan <code>bootstrapApplication(AppComponent, appConfig)</code>.</p><figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 220" width="760" role="img" aria-label="Arsitektur bootstrap aplikasi standalone Angular">
        <rect x="20" y="25" width="190" height="76" rx="8" class="u-hd"/>
        <text x="115" y="54" class="u-title">app.config.ts</text>
        <text x="115" y="74" class="u-lbl" text-anchor="middle">provideRouter(routes)</text>
        <text x="115" y="90" class="u-lbl" text-anchor="middle">provideHttpClient(), dll</text>

        <line x1="216" y1="63" x2="274" y2="63" class="u-line" marker-end="url(#u-arrow)"/>

        <rect x="280" y="25" width="200" height="76" rx="8" class="u-hl"/>
        <text x="380" y="54" class="u-title">AppComponent</text>
        <text x="380" y="74" class="u-lbl" text-anchor="middle">selector: app-root</text>
        <text x="380" y="90" class="u-lbl" text-anchor="middle">imports: [Header, Sidebar, ...]</text>

        <line x1="380" y1="107" x2="380" y2="136" class="u-line"/>
        <line x1="150" y1="136" x2="610" y2="136" class="u-line"/>
        <line x1="150" y1="136" x2="150" y2="154" class="u-line" marker-end="url(#u-arrow)"/>
        <line x1="380" y1="136" x2="380" y2="154" class="u-line" marker-end="url(#u-arrow)"/>
        <line x1="610" y1="136" x2="610" y2="154" class="u-line" marker-end="url(#u-arrow)"/>

        <rect x="60" y="160" width="180" height="46" rx="8" class="u-box"/>
        <text x="150" y="188" class="u-sub" text-anchor="middle">HeaderComponent</text>

        <rect x="290" y="160" width="180" height="46" rx="8" class="u-box"/>
        <text x="380" y="188" class="u-sub" text-anchor="middle">SidebarComponent</text>

        <rect x="520" y="160" width="180" height="46" rx="8" class="u-box"/>
        <text x="610" y="188" class="u-sub" text-anchor="middle">FooterComponent</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 2.1</b> — <code>app.config.ts</code> memasok layanan global, sementara <code>AppComponent</code> menyusun komponen anak lewat array <code>imports</code>.</figcaption></figure><p>Pemisahan ini membuat pohon ketergantungan sangat eksplisit: komponen anak yang tidak pernah di-import tidak ikut terbawa ke bundle akhir halaman tersebut.</p>`
    },
    {
      type: 'example',
      title: 'Konfigurasi aplikasi di app.config.ts dan komponen standalone',
      lang: 'typescript',
      output: false,
      code: `// src/app/app.config.ts
import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes)
  ]
};

// src/app/app.component.ts
import { Component } from '@angular/core';
import { HeaderComponent } from './layout/header/header.component';
import { SidebarComponent } from './layout/sidebar/sidebar.component';
import { FooterComponent } from './layout/footer/footer.component';

@Component({
  selector: 'app-root',
  imports: [HeaderComponent, SidebarComponent, FooterComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  appTitle = 'Personal Dashboard';
}`,
      explain: [
        '<code>ApplicationConfig</code> mendaftarkan provider tingkat aplikasi seperti <code>provideRouter</code> atau nantinya <code>provideHttpClient</code> di satu tempat yang rapi.',
        'Pada Angular 19+, komponen sudah bersifat <code>standalone: true</code> secara default sehingga kita cukup menulis array <code>imports</code> untuk memakai komponen lain.',
        '<code>selector: \'app-root\'</code> mencocokkan komponen ini dengan tag <code>&lt;app-root&gt;&lt;/app-root&gt;</code> di <code>src/index.html</code>.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Perintah Angular CLI Generate &amp; Konfigurasi Environment</h3><p>Mengetik file komponen, test spec, dan stylesheet satu per satu sangat rawan typo. Angular CLI menyediakan <code>ng generate</code> (bisa disingkat <code>ng g</code>) untuk membuat seluruh berkas kerangka dengan penamaan standar Angular.</p><table><thead><tr><th>Perintah CLI</th><th>Singkatan</th><th>Hasil yang dibuat</th></tr></thead><tbody><tr><td><code>ng generate component pages/home</code></td><td><code>ng g c pages/home</code></td><td><code>.ts</code>, <code>.html</code>, <code>.css</code>, dan <code>.spec.ts</code> di <code>src/app/pages/home/</code></td></tr><tr><td><code>ng generate service services/user</code></td><td><code>ng g s services/user</code></td><td><code>user.service.ts</code> + <code>user.service.spec.ts</code></td></tr><tr><td><code>ng generate directive directives/highlight</code></td><td><code>ng g d directives/highlight</code></td><td><code>highlight.directive.ts</code> + <code>.spec.ts</code></td></tr><tr><td><code>ng generate pipe pipes/capitalize</code></td><td><code>ng g p pipes/capitalize</code></td><td><code>capitalize.pipe.ts</code> + <code>.spec.ts</code></td></tr></tbody></table><p>Untuk membedakan URL API atau mode debug antara pengembangan lokal dan produksi, gunakan <code>ng generate environments</code> agar Angular membuat <code>src/environments/environment.ts</code> (produksi) dan <code>environment.development.ts</code> (dev) yang otomatis ditukar lewat <code>fileReplacements</code> saat build.</p>'
    },
    {
      type: 'example',
      title: 'Global stylesheet vs Component stylesheet & Mini-project Personal Dashboard',
      lang: 'css',
      output: false,
      code: `/* src/styles.css — Global stylesheet: reset, font, CSS variables */
:root {
  --bg: #f8fafc;
  --surface: #ffffff;
  --primary: #dd0031;
  --border: #e2e8f0;
}

* { box-sizing: border-box; }
body {
  margin: 0;
  font-family: system-ui, sans-serif;
  background: var(--bg);
}

/* src/app/app.component.css — Component stylesheet (scoped otomatis) */
.shell {
  display: grid;
  grid-template-rows: 60px 1fr 48px;
  grid-template-columns: 220px 1fr;
  grid-template-areas:
    "header header"
    "sidebar content"
    "footer footer";
  min-height: 100vh;
}

.area-header  { grid-area: header; }
.area-sidebar { grid-area: sidebar; }
.area-content { grid-area: content; padding: 20px; }
.area-footer  { grid-area: footer; }

@media (max-width: 768px) {
  .shell {
    grid-template-columns: 1fr;
    grid-template-areas: "header" "sidebar" "content" "footer";
  }
}`,
      explain: [
        'Aturan di <code>src/styles.css</code> berlaku di seluruh aplikasi — cocok untuk CSS reset, tipografi dasar, dan design tokens (<code>--primary</code>).',
        'Aturan di <code>app.component.css</code> otomatis diberi atribut enkapsulasi (<code>_ngcontent-...</code>) oleh Angular sehingga kelas seperti <code>.shell</code> tidak bocor ke komponen lain.',
        'Grid area membuat struktur mini-project <b>Personal Dashboard</b> (header, sidebar, content, footer) mudah diubah menjadi satu kolom di layar mobile.'
      ]
    },
    {
      type: 'example',
      title: 'Template HTML Personal Dashboard yang memanggil komponen terpisah',
      lang: 'html',
      output: false,
      code: `<!-- src/app/app.component.html -->
<div class="shell">
  <app-header class="area-header" />
  <app-sidebar class="area-sidebar" />

  <main class="area-content">
    <section class="card">
      <h2>Ringkasan Aktivitas Hari Ini</h2>
      <p>Selamat datang di {{ appTitle }}. Pilih menu di sidebar untuk mulai bekerja.</p>
    </section>
  </main>

  <app-footer class="area-footer" />
</div>`,
      explain: [
        'Tag khusus seperti <code>&lt;app-header /&gt;</code> dan <code>&lt;app-sidebar /&gt;</code> berasal dari properti <code>selector</code> di masing-masing komponen.',
        'Angular modern mendukung self-closing tag (<code>&lt;app-header /&gt;</code>) untuk komponen tanpa konten anak — membuat template jauh lebih ringkas.',
        'Setiap bagian dashboard kini hidup di file komponennya sendiri sehingga mudah dirawat oleh anggota tim berbeda.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: Personal Dashboard & Generator Komponen CLI',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  * { box-sizing: border-box; }
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 10px; background: #f1f5f9; color: #0f172a; }
  .bar { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 10px; align-items: center; }
  .bar button { border: 1px solid #cbd5e1; background: #fff; padding: 5px 10px; border-radius: 6px; cursor: pointer; font-weight: 600; font-size: 12px; }
  .bar button.on { background: #2563eb; color: #fff; border-color: #2563eb; }
  .dash { display: grid; grid-template-columns: 150px 1fr; grid-template-rows: 42px 1fr 34px; grid-template-areas: "h h" "s c" "f f"; background: #fff; border: 1px solid #cbd5e1; border-radius: 8px; overflow: hidden; min-height: 210px; }
  .dash.mobile { grid-template-columns: 1fr; grid-template-rows: auto; grid-template-areas: "h" "s" "c" "f"; max-width: 340px; }
  .h { grid-area: h; background: #0f172a; color: #fff; padding: 10px 12px; font-weight: 700; display: flex; justify-content: space-between; align-items: center; }
  .s { grid-area: s; background: #f8fafc; border-right: 1px solid #e2e8f0; padding: 10px; }
  .dash.mobile .s { border-right: 0; border-bottom: 1px solid #e2e8f0; display: flex; gap: 8px; }
  .s div { padding: 5px 8px; border-radius: 5px; cursor: pointer; font-size: 12px; margin-bottom: 4px; }
  .s div.act { background: #fee2e2; color: #b91c1c; font-weight: 700; }
  .c { grid-area: c; padding: 12px; }
  .f { grid-area: f; background: #f8fafc; border-top: 1px solid #e2e8f0; padding: 8px 12px; font-size: 11.5px; color: #64748b; }
  .tag { font-size: 10.5px; background: #dd0031; color: #fff; padding: 2px 6px; border-radius: 4px; }
</style>
</head>
<body>
<div class="bar">
  <button id="btnDesk" class="on">Mode Desktop</button>
  <button id="btnMob">Mode Mobile</button>
  <span style="font-size:12px;color:#475569" id="cmdInfo">ng g c layout/header</span>
</div>
<div class="dash" id="dash">
  <div class="h"><span>Personal Dashboard</span><span class="tag">&lt;app-header&gt;</span></div>
  <div class="s">
    <div class="act" data-p="ringkasan">Ringkasan</div>
    <div data-p="tugas">Tugas</div>
    <div data-p="profil">Profil</div>
  </div>
  <div class="c" id="main">
    <b>&lt;main&gt; Content Area</b>
    <p>Panel utama Personal Dashboard tampil di sini. Selector <code>&lt;app-sidebar&gt;</code> merender menu di kiri.</p>
  </div>
  <div class="f">&lt;app-footer&gt; — Angular Standalone Layout</div>
</div>
<script>
  var pages = {
    ringkasan: '<b>Ringkasan</b><p>3 proyek aktif · 12 tugas selesai minggu ini. Semua komponen memakai scoped CSS.</p>',
    tugas: '<b>Daftar Tugas</b><p>1. Setup Angular CLI<br>2. Buat HeaderComponent &amp; SidebarComponent<br>3. Atur responsive grid.</p>',
    profil: '<b>Profil Pengembang</b><p>Mode: Standalone Application · Style: Component Encapsulation (Emulated).</p>'
  };
  document.getElementById('btnDesk').onclick = function () {
    document.getElementById('dash').className = 'dash';
    this.className = 'on';
    document.getElementById('btnMob').className = '';
  };
  document.getElementById('btnMob').onclick = function () {
    document.getElementById('dash').className = 'dash mobile';
    this.className = 'on';
    document.getElementById('btnDesk').className = '';
  };
  var items = document.querySelectorAll('.s div');
  for (var i = 0; i < items.length; i++) {
    items[i].onclick = function () {
      for (var j = 0; j < items.length; j++) items[j].className = '';
      this.className = 'act';
      var p = this.getAttribute('data-p');
      document.getElementById('main').innerHTML = pages[p];
      document.getElementById('cmdInfo').textContent = 'ng g c pages/' + p;
    };
  }
</script>
</body>
</html>`,
      hint: 'Ubah mode Desktop/Mobile untuk melihat responsivitas grid layout, lalu klik item sidebar untuk melihat komposisi komponen.'
    },
    {
      type: 'tip',
      title: 'Gunakan awalan selector yang konsisten untuk membedakan komponen aplikasi',
      text: '<p>Angular CLI secara default memberi prefiks <code>app-</code> pada setiap selector komponen (misalnya <code>app-header</code>, <code>app-user-card</code>). Prefiks ini mencegah bentrokan nama dengan elemen HTML standar maupun web component dari pustaka pihak ketiga.</p>'
    },
    {
      type: 'warn',
      title: 'Jangan lupa mendaftarkan komponen anak di array imports',
      text: '<p>Pada standalone component, menulis tag <code>&lt;app-sidebar /&gt;</code> di template HTML tanpa memasukkan <code>SidebarComponent</code> ke dalam array <code>imports: [...]</code> pada <code>@Component</code> akan memicu error kompilasi <i>"not a known element"</i>. Biasakan memeriksa keduanya berpasangan.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Standalone Component', 'Komponen Angular mandiri yang mengelola sendiri dependensinya lewat array <code>imports</code> tanpa memerlukan <code>NgModule</code>.'],
        ['bootstrapApplication', 'Fungsi untuk menyalakan aplikasi Angular standalone dari komponen akar dan konfigurasi aplikasi.'],
        ['app.config.ts', 'Berkas konfigurasi terpusat tempat provider tingkat aplikasi (router, HTTP, change detection) didaftarkan.'],
        ['Selector', 'Nama tag atau atribut CSS (seperti <code>app-header</code>) tempat Angular menyisipkan instance komponen ke DOM.'],
        ['ng generate (ng g)', 'Perintah CLI untuk membuat kerangka component, service, directive, pipe, atau environment secara otomatis.'],
        ['View Encapsulation', 'Mekanisme Angular mengisolasi CSS komponen sehingga gaya satu komponen tidak memengaruhi komponen lain.'],
        ['Global Stylesheet', 'Berkas CSS (<code>src/styles.css</code>) yang berlaku menyeluruh di seluruh halaman aplikasi.'],
        ['Environment File', 'Berkas konfigurasi berbeda antara mode pengembangan dan produksi yang ditukar otomatis saat build.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat tiga komponen baru memakai Angular CLI: <code>ng g c layout/header</code>, <code>ng g c layout/sidebar</code>, dan <code>ng g c layout/footer</code>.</li><li>Susun komponen-komponen tersebut di <code>AppComponent</code> menggunakan CSS Grid untuk membentuk mini-project <b>Personal Dashboard</b> yang responsif saat lebar layar di bawah <code>768px</code>.</li><li>Tambahkan variabel warna utama di <code>src/styles.css</code> dan gunakan di <code>header.component.css</code> untuk membuktikan kombinasi style global dan component stylesheet.</li><li><b>Checkpoint:</b> kamu memahami struktur <code>app.config.ts</code> dan standalone component, fasih memakai <code>ng generate</code>, serta telah merakit layout Personal Dashboard multi-komponen.</li></ol>'
    }
  ],
  recap: [
    'Aplikasi Angular modern menggunakan arsitektur <b>Standalone Application</b> yang di-bootstrap lewat <code>bootstrapApplication(AppComponent, appConfig)</code>.',
    '<code>app.config.ts</code> menampung provider global aplikasi, sedangkan setiap komponen mendaftarkan komponen/direktif yang dipakainya di array <code>imports</code>.',
    'Perintah <code>ng generate</code> (<code>c</code>, <code>s</code>, <code>d</code>, <code>p</code>) mempercepat pembuatan berkas standar dan menjaga konsistensi proyek.',
    'CSS global diletakkan di <code>src/styles.css</code>, sedangkan CSS per komponen terisolasi otomatis oleh View Encapsulation bawaan Angular.'
  ]
});
