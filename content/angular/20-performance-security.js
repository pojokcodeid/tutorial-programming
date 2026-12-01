/* ============================================================
   Pelajaran Angular — 20: Performance Optimization & Web Security
   (Roadmap Level 16 bagian 2 — bab Testing & Architecture)
   ============================================================ */
'use strict';

window.ANGULAR_LESSONS = window.ANGULAR_LESSONS || [];

window.ANGULAR_LESSONS.push({
  id: 'performance-security',
  title: 'Performance Optimization & Web Security',
  chapter: 'Testing & Architecture',
  duration: '24 menit',
  intro: [
    'Aplikasi yang fiturnya lengkap akan terasa lambat jika bundel awalnya berukuran beberapa megabyte atau merender ribuan baris DOM sekaligus. Di Angular, sebagian besar optimasi performa datang langsung dari arsitektur yang benar: <b>lazy loading routes</b>, blok <b><code>@defer</code></b>, <b><code>OnPush</code> + Signals</b>, klausa <b><code>track</code></b> pada <code>@for</code>, <b><code>NgOptimizedImage</code></b>, serta <b>Virtual Scrolling</b> dari Angular CDK.',
    'Selain itu kita membahas cara membaca profil performa di <b>Angular DevTools</b>, menganalisis ukuran bundle hasil build agar <i>tree shaking</i> bekerja maksimal, dan menerapkan caching respons API bila diperlukan.',
    'Di paruh kedua pelajaran, kita membedah aspek <b>keamanan aplikasi web Angular</b>: bagaimana Angular melakukan sanitasi otomatis untuk mencegah <b>XSS</b>, bahaya <code>bypassSecurityTrustHtml</code>, perlindungan <b>CSRF</b>, peran <b>Content Security Policy (CSP)</b>, larangan menyimpan secret di kode frontend, serta alasan validasi backend tetap mutlak.'
  ],
  objectives: [
    'Mengoptimalkan waktu muat dan rendering memakai lazy routes, @defer, OnPush, Signals, track, NgOptimizedImage, dan Virtual Scrolling',
    'Melakukan bundle analysis serta profiling komponen menggunakan Angular DevTools sebelum mengoptimalkan',
    'Memahami mekanisme Angular Sanitization terhadap XSS serta risiko DOM security APIs',
    'Menerapkan praktik keamanan CSRF, HttpOnly cookie, Content Security Policy (CSP), dan perlindungan secret'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Checklist Optimasi Performa Angular</h3><p>Jangan mengoptimalkan secara membabi buta — ukur terlebih dahulu dengan tab Network/Lighthouse atau profiler <b>Angular DevTools</b>, lalu terapkan teknik yang paling berdampak:</p><table><thead><tr><th>Area</th><th>Teknik Angular</th><th>Dampak Utama</th></tr></thead><tbody><tr><td><b>Ukuran Bundle Awal</b></td><td><code>loadComponent</code>/<code>loadChildren</code> + <code>@defer</code> + Tree shaking</td><td>Memangkas JS awal yang diunduh pengguna saat membuka halaman pertama</td></tr><tr><td><b>Siklus Render</b></td><td><code>ChangeDetectionStrategy.OnPush</code> + Signals + <code>@for (...; track item.id)</code></td><td>Menghindari pemeriksaan komponen yang tidak berubah dan menjaga simpul DOM tetap utuh</td></tr><tr><td><b>Daftar Ribuan Baris</b></td><td><code>ScrollingModule</code> / <code>&lt;cdk-virtual-scroll-viewport&gt;</code></td><td>Hanya merender item yang tampak di layar (misal 15 dari 10.000 baris)</td></tr><tr><td><b>Optimasi Gambar</b></td><td>Direktif <code>NgOptimizedImage</code> (<code>ngSrc</code> + <code>priority</code>)</td><td>Mencegah layout shift (CLS), lazy-load gambar bawah layar, dan preload gambar LCP</td></tr></tbody></table>'
    },
    {
      type: 'example',
      title: 'NgOptimizedImage, Virtual Scrolling (CDK), dan Bundle Analysis',
      lang: 'typescript',
      output: false,
      code: `// src/app/features/employees/employee-gallery.component.ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { ScrollingModule } from '@angular/cdk/scrolling';

@Component({
  selector: 'app-employee-gallery',
  imports: [NgOptimizedImage, ScrollingModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template:
    '<!-- 1. Gambar hero di atas layar memakai priority agar LCP cepat -->' +
    '<img ngSrc="/images/office-banner.webp" width="800" height="240" priority alt="Kantor" />' +
    '<!-- 2. Virtual scrolling untuk daftar 5.000 log kehadiran tanpa membebani DOM -->' +
    '<cdk-virtual-scroll-viewport itemSize="44" style="height: 280px">' +
      '<div *cdkVirtualFor="let row of logs(); trackBy: trackById" class="log-row">' +
        '{{ row.name }} — {{ row.time }}' +
      '</div>' +
    '</cdk-virtual-scroll-viewport>'
})
export class EmployeeGalleryComponent {
  logs = signal(
    Array.from({ length: 5000 }, (_, i) => ({ id: i + 1, name: 'Karyawan #' + (i + 1), time: '08:00' }))
  );
  trackById(_idx: number, item: { id: number }): number {
    return item.id;
  }
}

// Perintah menganalisis ukuran bundle hasil build:
// $ ng build --stats-json
// $ npx webpack-bundle-analyzer dist/angular-learning/stats.json`,
      explain: [
        '<code>NgOptimizedImage</code> mewajibkan atribut <code>width</code> dan <code>height</code> untuk mencegah pergeseran tata letak (Cumulative Layout Shift) dan otomatis menambahkan <code>loading="lazy"</code> pada gambar non-priority.',
        '<code>cdk-virtual-scroll-viewport</code> dari <code>@angular/cdk/scrolling</code> menjaga jumlah elemen DOM tetap konstan (~10–15 elemen) meski datanya berisi 5.000 baris.',
        'Menghasilkan <code>stats.json</code> saat build membantu menemukan library pihak ketiga berukuran besar (misal library tanggal/chart raksasa) yang mengganggu tree shaking.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Keamanan Aplikasi Angular: XSS, Sanitasi, CSRF &amp; CSP</h3><p>Angular secara otomatis meng-escape nilai di dalam <code>{{ userInput }}</code> dan melakukan sanitasi pada binding seperti <code>[innerHTML]</code> untuk membuang tag berbahaya (<code>&lt;script&gt;</code>, atribut <code>onload</code>, atau URL <code>javascript:</code>). Namun lubang keamanan masih sering muncul jika developer memaksakan manipulasi DOM mentah:</p><ul><li><b>XSS &amp; DOM Security:</b> Hindari menyuntikkan HTML mentah dengan <code>nativeElement.innerHTML = ...</code>. Jika terpaksa menampilkan HTML terpercaya, biarkan sanitasi bawaan <code>[innerHTML]</code> bekerja, dan gunakan <code>DomSanitizer.bypassSecurityTrustHtml()</code> hanya bila sumber datanya benar-benar tersanitasi di server.</li><li><b>CSRF &amp; HttpOnly Cookie:</b> Jika autentikasi memakai cookie, pastikan backend mengirim cookie dengan <code>SameSite=Lax/Strict</code> dan token anti-CSRF — Angular <code>HttpClient</code> otomatis membaca cookie <code>XSRF-TOKEN</code> dan mengirimkannya lewat header <code>X-XSRF-TOKEN</code> untuk permintaan domain yang sama.</li><li><b>Content Security Policy (CSP):</b> Header HTTP dari web server (seperti <code>script-src \'self\'</code>) membatasi sumber skrip yang boleh dieksekusi browser sebagai jaring pengaman lapis kedua.</li><li><b>Tidak Ada Secret di Frontend:</b> API key privat, password database, atau kunci penandatangan JWT tidak boleh pernah ditaruh di <code>environment.ts</code> karena seluruh kode frontend dapat dibaca siapa saja di browser.</li></ul>'
    },
    {
      type: 'example',
      title: 'Sanitasi Aman vs Bahaya bypassSecurityTrustHtml & Integrasi XSRF Angular',
      lang: 'typescript',
      output: false,
      code: `// 1. Sanitasi aman di komponen Angular
import { Component, inject, signal } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Component({
  selector: 'app-safe-preview',
  template:
    '<!-- Aman: {{ }} otomatis me-render teks biasa, bukan HTML -->' +
    '<p>{{ rawUserBio() }}</p>' +
    '<!-- Aman: [innerHTML] otomatis membuang tag <script> & event onclick/onerror -->' +
    '<div [innerHTML]="rawUserBio()"></div>'
})
export class SafePreviewComponent {
  private sanitizer = inject(DomSanitizer);
  rawUserBio = signal('Halo <b>Tim</b> <img src="x" onerror="alert(1)" />');

  // JANGAN memanggil bypassSecurityTrustHtml(inputDariUser) — itu membuka celah XSS!
  trustedWidgetHtml(): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml('<span>Badge Statis Internal</span>');
  }
}

// 2. Mengonfigurasi XSRF Protection khusus di app.config.ts bila backend pakai nama cookie custom:
// provideHttpClient(
//   withXsrfConfiguration({ cookieName: 'XSRF-TOKEN', headerName: 'X-XSRF-TOKEN' })
// )`,
      explain: [
        'Pada string <code>rawUserBio()</code> di atas, Angular otomatis melucuti atribut <code>onerror="alert(1)"</code> di dalam binding <code>[innerHTML]</code> sehingga skrip berbahaya tidak pernah dieksekusi.',
        'Memanggil <code>DomSanitizer.bypassSecurityTrustHtml()</code> pada data yang berasal dari input user atau database bebas akan mematikan pertahanan XSS Angular.',
        '<code>withXsrfConfiguration</code> memberi tahu <code>HttpClient</code> nama cookie/header CSRF bila backend menggunakan konvensi selain default.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: Sanitasi XSS Angular & Performa DOM List Biasa vs Virtual Scroll',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 10px; background: #f8fafc; color: #0f172a; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; }
  textarea, button { font-size: 12px; border-radius: 6px; border: 1px solid #cbd5e1; }
  textarea { width: 100%; box-sizing: border-box; padding: 6px; font-family: monospace; height: 60px; }
  button { padding: 5px 9px; background: #fff; cursor: pointer; font-weight: 600; margin-top: 6px; }
  button.primary { background: #dd0031; color: #fff; border-color: #dd0031; }
  .out { margin-top: 8px; background: #f1f5f9; padding: 8px; border-radius: 6px; font-size: 12px; }
</style>
</head>
<body>
<div class="grid">
  <div class="card">
    <b>1. Simulasi Sanitasi [innerHTML]</b>
    <textarea id="xssIn">&lt;b&gt;Catatan:&lt;/b&gt; Cek &lt;script&gt;alert('XSS')&lt;/script&gt;&lt;img src=x onerror="steal()"&gt;</textarea>
    <button class="primary" id="btnSan">Simulasikan Sanitasi Angular</button>
    <div class="out" id="sanOut">Klik tombol untuk melihat HTML setelah dibersihkan Angular.</div>
  </div>
  <div class="card">
    <b>2. Virtual Scrolling vs Render 5.000 DOM</b><br><br>
    <button id="btnNaive">Render Semua (5.000 Node)</button>
    <button class="primary" id="btnVirt">CDK Virtual Scroll (12 Node)</button>
    <div class="out" id="perfOut">Pilih strategi rendering list besar di atas.</div>
  </div>
</div>
<script>
  document.getElementById('btnSan').onclick = function () {
    var raw = document.getElementById('xssIn').value;
    var cleaned = raw
      .replace(/<script[^>]*>[\\s\\S]*?<\\/script>/gi, '')
      .replace(/\\son\\w+\\s*=\\s*("[^"]*"|'[^']*'|[^\\s>]+)/gi, '');
    document.getElementById('sanOut').textContent = 'Output aman: ' + cleaned;
  };
  document.getElementById('btnNaive').onclick = function () {
    document.getElementById('perfOut').innerHTML =
      '<b style="color:#b91c1c">DOM Nodes aktif: 5.000 elemen</b><br>Memori tinggi, scroll patah-patah saat reflow.';
  };
  document.getElementById('btnVirt').onclick = function () {
    document.getElementById('perfOut').innerHTML =
      '<b style="color:#15803d">DOM Nodes aktif: 12 elemen (viewport)</b><br>Scroll mulus 60fps meski total data 5.000+ baris.';
  };
</script>
</body>
</html>`,
      hint: 'Uji sanitasi tag <script> dan atribut onerror pada kotak XSS, lalu bandingkan jumlah simpul DOM antara render biasa vs Virtual Scroll.'
    },
    {
      type: 'tip',
      title: 'Pakai profiler Angular DevTools untuk menemukan komponen yang terlalu sering re-render',
      text: '<p>Buka tab <b>Profiler</b> di ekstensi Angular DevTools saat menekan tombol atau menggulir halaman. Flamegraph akan memperlihatkan persis komponen mana yang memakan waktu change detection terlama sehingga optimasi <code>OnPush</code> atau <code>@defer</code> tepat sasaran.</p>'
    },
    {
      type: 'warn',
      title: 'Jangan pernah menaruh API Secret Key di src/environments/environment.ts',
      text: '<p>File <code>environment.ts</code> hanya membedakan konfigurasi build dan tetap ikut dikompilasi ke JavaScript publik di browser. Secret key pihak ketiga (payment gateway, AI key, DB credential) wajib disimpan di server backend dan dipanggil lewat proxy API.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Tree Shaking', 'Proses pemangkasan kode tak terpakai dari bundle akhir saat production build.'],
        ['NgOptimizedImage', 'Direktif resmi Angular (<code>ngSrc</code>) untuk mengoptimalkan pemuatan gambar, priority LCP, dan mencegah layout shift.'],
        ['Virtual Scrolling', 'Teknik CDK yang hanya merender elemen daftar yang terlihat di viewport meski dataset berisi ribuan baris.'],
        ['XSS (Cross-Site Scripting)', 'Serangan penyuntikan skrip JavaScript berbahaya ke halaman web untuk mencuri sesi atau memanipulasi DOM.'],
        ['DomSanitizer', 'Service Angular yang membersihkan nilai HTML/URL/Style sebelum disisipkan ke DOM untuk mencegah XSS.'],
        ['CSRF (Cross-Site Request Forgery)', 'Serangan yang memaksa browser pengguna mengirim request tak sah menggunakan cookie sesi yang masih aktif.'],
        ['Content Security Policy (CSP)', 'Header keamanan HTTP yang membatasi sumber skrip, gaya, dan koneksi yang diizinkan browser.'],
        ['Angular DevTools Profiler', 'Alat perekam siklus change detection di browser untuk mendiagnosis bottleneck performa komponen.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Audit proyek latihanmu: pastikan seluruh rute fitur memakai lazy loading, komponen memakai <code>OnPush</code>, blok berat memakai <code>@defer</code>, dan <code>@for</code> memakai <code>track item.id</code>.</li><li>Terapkan <code>NgOptimizedImage</code> pada gambar banner/avatar dan buat satu halaman uji berisi 2.000 baris log menggunakan <code>&lt;cdk-virtual-scroll-viewport&gt;</code>.</li><li>Jalankan <code>ng build --stats-json</code> dan periksa komposisi ukuran chunk, serta uji skenario penyisipan string <code>&lt;script&gt;</code>/<code>onerror</code> ke template untuk mengamati sanitasi otomatis Angular.</li><li><b>Checkpoint:</b> kamu mampu mendiagnosis dan mengoptimalkan performa rendering/bundle Angular serta menerapkan pertahanan keamanan frontend yang benar.</li></ol>'
    }
  ],
  recap: [
    'Performa Angular ditopang oleh lazy loading rute, <code>@defer</code>, <code>OnPush</code> + Signals, klausa <code>track</code> unik, <code>NgOptimizedImage</code>, dan CDK Virtual Scrolling.',
    'Analisis ukuran bundle (<code>--stats-json</code>) dan profiling di Angular DevTools memastikan optimasi didasarkan pada data nyata.',
    'Angular melindungi dari XSS secara otomatis melalui escaping template dan sanitasi <code>[innerHTML]</code>; hindari memanggil <code>bypassSecurityTrust*</code> pada input pengguna.',
    'Keamanan utuh memadukan CSRF token/<code>HttpOnly</code> cookie, header CSP dari server, bebas secret di frontend, serta validasi wajib di backend.'
  ]
});
