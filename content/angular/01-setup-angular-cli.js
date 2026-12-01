/* ============================================================
   Pelajaran Angular — 01: Setup Environment & Angular CLI
   (Roadmap Level 0 — bab Fondasi & CLI)
   ============================================================ */
'use strict';

window.ANGULAR_LESSONS = window.ANGULAR_LESSONS || [];

window.ANGULAR_LESSONS.push({
  id: 'setup-angular-cli',
  title: 'Setup Environment & Angular CLI',
  chapter: 'Fondasi & CLI',
  duration: '18 menit',
  intro: [
    'Membangun aplikasi frontend berskala tim membutuhkan lebih dari sekadar pustaka tampilan: kita memerlukan struktur proyek yang seragam, kompiler TypeScript yang konsisten, pengelola bundel, dan server pengembangan yang cepat. <b>Angular CLI</b> (<code>ng</code>) hadir sebagai perkakas resmi satu pintu untuk membuat, menguji, menghasilkan kode kerangka, dan membangun aplikasi Angular siap produksi.',
    'Roadmap belajar ini berfokus penuh pada <b>Angular modern</b> (Standalone Components, Signals, modern control flow, dan functional APIs) dengan asumsi dasar JavaScript serta TypeScript sudah dipahami. Di pelajaran pembuka ini kita menyiapkan lingkungan kerja mulai dari Node.js LTS, pemasangan <code>@angular/cli</code>, hingga memasang ekstensi editor dan Angular DevTools.',
    'Setelah aplikasi pertama berjalan lewat <code>ng serve</code>, kita membedah anatomi proyek hasil CLI — khususnya peran <code>angular.json</code>, <code>package.json</code>, <code>tsconfig.json</code>, dan entry point aplikasi — lalu menutupnya dengan menjalankan build produksi pertama.'
  ],
  objectives: [
    'Menyiapkan Node.js LTS, npm, Angular CLI, editor (Angular Language Service), dan Angular DevTools',
    'Membuat proyek Angular modern baru dengan perintah ng new dan menjalankannya lewat ng serve',
    'Memahami struktur folder serta fungsi file konfigurasi angular.json, package.json, dan tsconfig.json',
    'Menelusuri alur entry point aplikasi dari index.html ke main.ts dan menjalankan ng build'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Persiapan Alat Kerja &amp; Ekosistem Awal</h3><p>Angular berjalan di atas Node.js untuk proses tooling (kompilasi TypeScript, bundling Vite/esbuild, dan pengujian). Gunakan <b>Node.js LTS</b> (misalnya v20 LTS atau v22 LTS) agar seluruh perkakas Angular modern berjalan stabil tanpa masalah kompatibilitas.</p><table><thead><tr><th>Alat</th><th>Peran</th><th>Verifikasi / Sumber</th></tr></thead><tbody><tr><td><b>Node.js LTS &amp; npm</b></td><td>Runtime JavaScript &amp; package manager untuk Angular CLI</td><td><code>node -v</code> dan <code>npm -v</code></td></tr><tr><td><b>Angular CLI (<code>@angular/cli</code>)</b></td><td>Perintah <code>ng</code> untuk scaffold, serve, generate, test, dan build</td><td><code>ng version</code></td></tr><tr><td><b>VS Code + Angular Language Service</b></td><td>Autocomplete di template HTML, lompat ke definisi, cek tipe langsung</td><td>Ekstensi resmi Angular.ng-template</td></tr><tr><td><b>Angular DevTools</b></td><td>Ekstensi browser untuk inspeksi tree komponen, injector DI, dan profiler</td><td>Chrome / Firefox Web Store</td></tr></tbody></table><p>Dengan <b>Angular Language Service</b>, kesalahan nama properti atau binding di template HTML langsung ditandai garis merah sebelum aplikasi sempat dijalankan di browser.</p>'
    },
    {
      type: 'example',
      title: 'Instalasi Angular CLI, membuat proyek baru, dan menjalankan dev server',
      lang: 'bash',
      output: false,
      code: `# 1. Pastikan Node.js LTS dan npm sudah terpasang
node -v
npm -v

# 2. Pasang Angular CLI secara global
npm install -g @angular/cli
ng version

# 3. Buat workspace & aplikasi Angular baru (standalone sebagai default modern)
ng new angular-learning
# Pilihan saat interaktif:
# - Stylesheet format: CSS (atau SCSS)
# - Enable Server-Side Rendering (SSR): No dulu untuk fokus SPA dasar

# 4. Masuk ke folder proyek dan jalankan development server
cd angular-learning
ng serve
# Buka browser di http://localhost:4200/`,
      explain: [
        '<code>npm install -g @angular/cli</code> mendaftarkan perintah global <code>ng</code> sehingga bisa membuat proyek dari direktori mana saja.',
        'Pada Angular modern, <code>ng new</code> otomatis menghasilkan proyek berbasis <b>Standalone Components</b> tanpa <code>NgModule</code> — lebih ringkas dan bersih.',
        '<code>ng serve</code> menjalankan server pengembangan lokal di port <code>4200</code> lengkap dengan live reload setiap kali file di <code>src/</code> disimpan.'
      ]
    },
    {
      type: 'text',
      html: `<h3>Anatomi Proyek &amp; Tiga File Konfigurasi Inti</h3><p>Setelah <code>ng new angular-learning</code> selesai, kita mendapati beberapa file konfigurasi di akar proyek dan folder <code>src/</code> sebagai rumah kode aplikasi. Memahami pembagian tugas tiap file mencegah kita mengubah file yang salah.</p><figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 250" width="760" role="img" aria-label="Diagram alur bootstrap dan konfigurasi proyek Angular CLI">
        <rect x="20" y="24" width="170" height="72" rx="8" class="u-hd"/>
        <text x="105" y="54" class="u-title">angular.json</text>
        <text x="105" y="74" class="u-lbl" text-anchor="middle">Konfigurasi workspace</text>
        <text x="105" y="88" class="u-lbl" text-anchor="middle">entry, assets, styles, build</text>

        <line x1="196" y1="60" x2="244" y2="60" class="u-line" marker-end="url(#u-arrow)"/>

        <rect x="250" y="24" width="160" height="72" rx="8" class="u-box"/>
        <text x="330" y="54" class="u-title">src/index.html</text>
        <text x="330" y="74" class="u-lbl" text-anchor="middle">Dokumen HTML tunggal</text>
        <text x="330" y="88" class="u-lbl" text-anchor="middle">memuat &lt;app-root&gt;</text>

        <line x1="416" y1="60" x2="464" y2="60" class="u-line" marker-end="url(#u-arrow)"/>

        <rect x="470" y="24" width="265" height="72" rx="8" class="u-hl"/>
        <text x="602" y="54" class="u-title">src/main.ts</text>
        <text x="602" y="74" class="u-lbl" text-anchor="middle">bootstrapApplication(AppComponent, appConfig)</text>
        <text x="602" y="88" class="u-lbl" text-anchor="middle">Entry point JavaScript / TypeScript</text>

        <rect x="20" y="138" width="225" height="82" rx="8" class="u-box"/>
        <text x="132" y="166" class="u-title">package.json</text>
        <text x="132" y="186" class="u-lbl" text-anchor="middle">Dependensi @angular/*, rxjs,</text>
        <text x="132" y="202" class="u-lbl" text-anchor="middle">script npm start / build / test</text>

        <rect x="268" y="138" width="225" height="82" rx="8" class="u-box"/>
        <text x="380" y="166" class="u-title">tsconfig.json &amp; .app.json</text>
        <text x="380" y="186" class="u-lbl" text-anchor="middle">Aturan ketat TypeScript &amp;</text>
        <text x="380" y="202" class="u-lbl" text-anchor="middle">strictTemplates Angular</text>

        <rect x="516" y="138" width="219" height="82" rx="8" class="u-box"/>
        <text x="625" y="166" class="u-title">dist/ (hasil ng build)</text>
        <text x="625" y="186" class="u-lbl" text-anchor="middle">Bundle JS/CSS teroptimasi</text>
        <text x="625" y="202" class="u-lbl" text-anchor="middle">siap deploy ke web server</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 1.1</b> — Peta file konfigurasi proyek Angular CLI dan alur eksekusi dari <code>angular.json</code> menuju <code>main.ts</code>.</figcaption></figure>`
    },
    {
      type: 'example',
      title: 'Struktur folder proyek dan bagian penting angular.json & package.json',
      lang: 'json',
      output: false,
      code: `// Struktur folder hasil ng new angular-learning:
// angular-learning/
// ├── src/
// │   ├── app/
// │   │   ├── app.component.ts      (komponen akar)
// │   │   ├── app.component.html    (template akar)
// │   │   ├── app.component.css     (style khusus komponen akar)
// │   │   ├── app.config.ts         (konfigurasi provider global)
// │   │   └── app.routes.ts         (daftar rute aplikasi)
// │   ├── index.html                (berisi <app-root></app-root>)
// │   ├── main.ts                   (bootstrap aplikasi)
// │   └── styles.css                (stylesheet global)
// ├── public/                       (aset statis seperti favicon/gambar)
// ├── angular.json
// ├── package.json
// └── tsconfig.json

// Cuplikan angular.json (architect -> build):
{
  "projects": {
    "angular-learning": {
      "architect": {
        "build": {
          "builder": "@angular/build:application",
          "options": {
            "outputPath": "dist/angular-learning",
            "index": "src/index.html",
            "browser": "src/main.ts",
            "styles": ["src/styles.css"],
            "assets": [{ "glob": "**/*", "input": "public" }]
          }
        }
      }
    }
  }
}`,
      explain: [
        'Builder modern <code>@angular/build:application</code> memakai esbuild + Vite sehingga waktu start dan rebuild terasa jauh lebih cepat dibanding Webpack klasik.',
        'Bagian <code>browser: "src/main.ts"</code> memberi tahu Angular CLI file mana yang pertama kali dijalankan setelah <code>src/index.html</code> dimuat.',
        'Seluruh stylesheet global seperti CSS reset atau tema utama didaftarkan di array <code>styles</code> pada <code>angular.json</code>.'
      ]
    },
    {
      type: 'example',
      title: 'Entry point main.ts, tsconfig.json, dan perintah ng build',
      lang: 'typescript',
      output: false,
      code: `// src/main.ts — entry point utama aplikasi Angular
import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { AppComponent } from './app/app.component';

bootstrapApplication(AppComponent, appConfig)
  .catch((err) => console.error(err));

// Cek compilerOptions penting di tsconfig.json:
// "strict": true,
// "angularCompilerOptions": {
//   "strictInjectionParameters": true,
//   "strictInputAccessModifiers": true,
//   "strictTemplates": true
// }

// Jalankan build produksi di terminal:
// $ ng build
// Output tersimpan di folder dist/angular-learning/browser/`,
      explain: [
        '<code>bootstrapApplication(AppComponent, appConfig)</code> menyalakan Angular langsung dari satu komponen standalone tanpa perlu <code>AppModule</code>.',
        'Opsi <code>strictTemplates: true</code> memastikan kesalahan tipe di dalam file HTML ikut dicek saat kompilasi.',
        'Perintah <code>ng build</code> mengompilasi template HTML menjadi instruksi JavaScript efisien, melakukan tree-shaking, dan menghasilkan file statis di <code>dist/</code>.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: Eksplorasi file proyek & alur kerja Angular CLI',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  h3 { margin: 0 0 8px; font-size: 14px; }
  .cmds { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 10px; }
  .cmds button { border: 1px solid #cbd5e1; background: #fff; padding: 6px 10px; border-radius: 6px; font-weight: 600; cursor: pointer; font-size: 12px; }
  .cmds button.on { background: #dd0031; border-color: #dd0031; color: #fff; }
  .term { background: #0f172a; color: #e2e8f0; border-radius: 8px; padding: 10px 12px; font-family: ui-monospace, monospace; font-size: 12px; min-height: 110px; white-space: pre-wrap; line-height: 1.5; }
  .files { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 6px; margin-top: 10px; }
  .fcard { background: #fff; border: 1px solid #e2e8f0; border-radius: 6px; padding: 8px; cursor: pointer; }
  .fcard.sel { border-color: #dd0031; background: #fff1f2; }
  .fcard b { display: block; font-size: 12px; color: #be123c; }
  .fcard span { font-size: 11px; color: #475569; }
  .stat { margin-top: 8px; font-size: 12px; color: #334155; background: #e2e8f0; padding: 6px 10px; border-radius: 6px; }
</style>
</head>
<body>
<h3>Uji Perintah Angular CLI &amp; Inspeksi File Konfigurasi</h3>
<div class="cmds">
  <button data-c="version" class="on">ng version</button>
  <button data-c="new">ng new angular-learning</button>
  <button data-c="serve">ng serve</button>
  <button data-c="build">ng build</button>
</div>
<div class="term" id="out"></div>
<div class="files" id="files">
  <div class="fcard sel" data-f="angular"><b>angular.json</b><span>Peta proyek &amp; builder</span></div>
  <div class="fcard" data-f="package"><b>package.json</b><span>Dependensi &amp; scripts</span></div>
  <div class="fcard" data-f="tsconfig"><b>tsconfig.json</b><span>Strict TypeScript</span></div>
  <div class="fcard" data-f="main"><b>src/main.ts</b><span>bootstrapApplication</span></div>
</div>
<div class="stat" id="info"></div>
<script>
  var cmds = {
    version: '$ ng version\\nAngular CLI: 19.x\\nNode: 22.x (LTS)\\nPackage Manager: npm 10.x\\nOS: darwin/linux/win32',
    new: '$ ng new angular-learning\\nCREATE angular-learning/angular.json\\nCREATE angular-learning/package.json\\nCREATE angular-learning/src/main.ts\\nCREATE angular-learning/src/app/app.config.ts\\n✔ Packages installed successfully.',
    serve: '$ ng serve\\nApplication bundle generation complete.\\nWatch mode enabled. Watching for file changes...\\n➜ Local: http://localhost:4200/',
    build: '$ ng build\\nInitial chunk files | Names | Size\\nmain-XYZ.js | main | 145 kB\\nstyles-ABC.css | styles | 4 kB\\nOutput location: dist/angular-learning/browser'
  };
  var files = {
    angular: 'angular.json: mengatur builder (@angular/build:application), index.html, main.ts, styles.css, dan budgets ukuran bundle.',
    package: 'package.json: mencantumkan @angular/core, @angular/router, rxjs, serta skrip start (ng serve) dan build (ng build).',
    tsconfig: 'tsconfig.json: mengaktifkan strict: true dan strictTemplates: true agar bug binding terdeteksi sebelum runtime.',
    main: 'src/main.ts: memanggil bootstrapApplication(AppComponent, appConfig) untuk menyalakan root component di <app-root>.'
  };
  var tried = { version: true };
  function showCmd(k) {
    document.getElementById('out').textContent = cmds[k];
    var bs = document.querySelectorAll('.cmds button');
    for (var i = 0; i < bs.length; i++) bs[i].className = bs[i].getAttribute('data-c') === k ? 'on' : '';
    tried[k] = true;
    updateCount();
  }
  function showFile(f) {
    document.getElementById('info').textContent = files[f];
    var cs = document.querySelectorAll('.fcard');
    for (var i = 0; i < cs.length; i++) cs[i].className = 'fcard' + (cs[i].getAttribute('data-f') === f ? ' sel' : '');
  }
  function updateCount() {
    var n = Object.keys(tried).length;
    if (n >= 4) document.getElementById('info').textContent += ' [Semua 4 perintah CLI telah dicoba!]';
  }
  var bs = document.querySelectorAll('.cmds button');
  for (var i = 0; i < bs.length; i++) bs[i].onclick = function () { showCmd(this.getAttribute('data-c')); };
  var cs = document.querySelectorAll('.fcard');
  for (var j = 0; j < cs.length; j++) cs[j].onclick = function () { showFile(this.getAttribute('data-f')); };
  showCmd('version');
  showFile('angular');
</script>
</body>
</html>`,
      hint: 'Klik keempat tombol perintah Angular CLI dan klik setiap kartu file konfigurasi untuk melihat tugasnya masing-masing.'
    },
    {
      type: 'tip',
      title: 'Biasakan memakai Angular Language Service & Angular DevTools sejak hari pertama',
      text: '<p>Jangan menulis template Angular tanpa bantuan ekstensi <b>Angular Language Service</b> di editor. Ekstensi ini memvalidasi variabel template, menyarankan nama properti <code>@Input</code>/<code>input()</code>, dan mempercepat navigasi dari HTML ke file TypeScript dengan satu klik. Di browser, pasang <b>Angular DevTools</b> untuk melihat hierarki komponen dan memantau sinyal secara visual.</p>'
    },
    {
      type: 'warn',
      title: 'Kesalahan umum saat setup proyek pertama',
      text: '<ul><li><b>Menjalankan <code>ng serve</code> di luar folder proyek</b> — pastikan terminal sudah berada di dalam folder <code>angular-learning</code> yang memiliki <code>angular.json</code>, bukan di folder induknya.</li><li><b>Memakai Node.js versi terlalu lama atau terlalu eksperimental</b> — selalu gunakan versi Node.js LTS yang didukung Angular CLI agar <code>npm install</code> tidak gagal saat mengunduh paket native.</li><li><b>Mengedit file di dalam folder <code>dist/</code></b> — folder <code>dist/</code> adalah hasil build yang akan ditimpa setiap kali <code>ng build</code> dijalankan. Semua perubahan kode hanya dilakukan di <code>src/</code>.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['Angular CLI', 'Command-line interface resmi (<code>ng</code>) untuk membuat, melayani, menghasilkan file, menguji, dan membangun proyek Angular.'],
        ['Node.js LTS', 'Versi Long-Term Support dari Node.js yang direkomendasikan agar alat build Angular berjalan stabil.'],
        ['angular.json', 'Berkas konfigurasi workspace Angular yang mendefinisikan target build, serve, test, stylesheet global, dan aset.'],
        ['package.json', 'Manifest proyek Node/npm yang menyimpan daftar dependensi Angular serta skrip perintah seperti <code>start</code> dan <code>build</code>.'],
        ['tsconfig.json', 'Konfigurasi kompiler TypeScript dan Angular compiler (<code>strictTemplates</code>) untuk memeriksa keamanan tipe.'],
        ['main.ts', 'Entry point utama aplikasi Angular yang memanggil <code>bootstrapApplication</code> untuk merender komponen akar.'],
        ['index.html', 'Dokumen HTML tunggal (SPA shell) yang memuat selector root seperti <code>&lt;app-root&gt;</code>.'],
        ['ng serve', 'Perintah CLI untuk menjalankan development server lokal beserta live reload pada port 4200.'],
        ['ng build', 'Perintah CLI untuk mengompilasi dan memaketkan aplikasi ke folder <code>dist/</code> siap produksi.'],
        ['Angular DevTools', 'Ekstensi browser resmi untuk memeriksa pohon komponen, dependency injection, dan profiling performa.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Periksa versi Node.js dan npm di terminal dengan <code>node -v</code> dan <code>npm -v</code>, lalu pasang Angular CLI secara global dan verifikasi dengan <code>ng version</code>.</li><li>Jalankan <code>ng new angular-learning</code>, buka folder proyek di VS Code dengan ekstensi Angular Language Service aktif, lalu jalankan <code>ng serve</code> dan akses <code>http://localhost:4200</code>.</li><li>Buka <code>angular.json</code>, temukan letak pendaftaran <code>src/index.html</code>, <code>src/main.ts</code>, dan <code>src/styles.css</code>, kemudian jalankan <code>ng build</code> dan amati isi folder <code>dist/</code>.</li><li><b>Checkpoint:</b> kamu mampu membuat proyek Angular dari nol, menjalankannya di browser, melakukan build produksi, serta menjelaskan fungsi <code>angular.json</code>, <code>package.json</code>, <code>tsconfig.json</code>, dan <code>main.ts</code>.</li></ol>'
    }
  ],
  recap: [
    'Lingkungan Angular memerlukan <b>Node.js LTS</b>, <b>Angular CLI</b> (<code>@angular/cli</code>), editor dengan Angular Language Service, serta Angular DevTools di browser.',
    'Proyek modern dibuat lewat <code>ng new</code> dengan pendekatan <b>Standalone Components</b> sebagai standar baku.',
    'Alur masuk aplikasi dimulai dari <code>index.html</code> (<code>&lt;app-root&gt;</code>) menuju <code>src/main.ts</code> yang memanggil <code>bootstrapApplication</code>, dipandu oleh <code>angular.json</code>.',
    '<code>ng serve</code> dipakai selama pengembangan lokal (port 4200), sedangkan <code>ng build</code> menghasilkan aset statis teroptimasi di folder <code>dist/</code>.'
  ]
});
