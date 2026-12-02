/* ============================================================
   Pelajaran Alpine.js — 15: Aksesibilitas, Keamanan, Testing, & Performa Mahir
   (Fase 11 & Fase 12: Aksesibilitas, Keamanan, Testing, Debugging, & Performa)
   ============================================================ */
'use strict';

window.ALPINE_LESSONS = window.ALPINE_LESSONS || [];

window.ALPINE_LESSONS.push({
  id: 'aksesibilitas-keamanan-testing-performa',
  title: 'Aksesibilitas, Keamanan, Testing, dan Performa Mahir',
  chapter: 'Aksesibilitas, Keamanan, Testing & Performa',
  duration: '25 menit',
  intro: [
    'Membangun fitur yang "berjalan di laptop developer" barulah setengah perjalanan menuju aplikasi siap produksi. Di tingkat mahir, seorang engineer memastikan aplikasinya dapat dipakai tanpa mouse (<b>Aksesibilitas</b>), aman dari celah injeksi (<b>Keamanan &amp; CSP</b>), teruji secara otomatis (<b>Testing &amp; Debugging</b>), dan tetap ringan ketika data membengkak (<b>Performa</b>).',
    'Kita juga harus memahami batasan arsitektur Alpine.js — terutama bagaimana Alpine mengevaluasi ekspresi string di HTML menggunakan <code>new Function()</code> yang berdampak pada <b>Content Security Policy (CSP)</b> ketat (sehingga tersedia build khusus <code>@alpinejs/csp</code>), serta mengenali tanda-tanda kapan sebuah aplikasi sudah melampaui batas ideal Alpine dan lebih cocok memakai framework seperti Vue, Svelte, atau React.',
    'Di pelajaran ini kita merangkum praktik produksi terbaik untuk aksesibilitas, keamanan, testing (unit method + E2E Playwright/Cypress), debugging, optimasi performa, dan kebijakan CSP.'
  ],
  objectives: [
    'Menerapkan aksesibilitas lengkap (keyboard navigation, fokus modal, ARIA, label, aria-live, reduced motion)',
    'Menjaga keamanan aplikasi Alpine (menghindari x-html tanpa sanitasi, secret, CSRF/CORS, otorisasi server, dan memahami CSP build)',
    'Melakukan debugging expression error serta menulis unit test method komponen dan E2E test Playwright/Cypress',
    'Mengoptimasi performa (hindari watcher berantai & expression berat, pagination/virtualisasi, ukur dulu) dan menilai batas kecocokan Alpine'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>1. Aksesibilitas (a11y) &amp; Keamanan Produksi</h3><p>Pastikan seluruh widget interaktif Anda lulus empat pemeriksaan kunci berikut:</p><table><thead><tr><th>Bidang</th><th>Praktik Wajib</th><th>Yang Harus Dihindari</th></tr></thead><tbody><tr><td><b>Aksesibilitas</b></td><td>Dapat dioperasikan full keyboard (<code>Tab</code>, <code>Enter</code>, <code>Escape</code>), fokus terjebak di modal (<code>x-trap</code>), <code>&lt;label for&gt;</code> jelas, <code>aria-live="polite"</code> untuk status dinamis, dan <code>prefers-reduced-motion</code>.</td><td>Memakai <code>&lt;div @click="..."&gt;</code> untuk tombol tanpa peran &amp; dukungan keyboard; membiarkan fokus keluar saat modal terbuka.</td></tr><tr><td><b>Keamanan</b></td><td>Gunakan <code>x-text</code> sebagai default, sanitasi ketat (mis. DOMPurify) jika terpaksa memakai <code>x-html</code>, lindungi mutasi API dengan token CSRF &amp; CORS tepat, dan cek otorisasi di backend.</td><td>Menaruh API key/secret di JS frontend; menganggap tombol tersembunyi via <code>x-show="isAdmin"</code> sudah mengamankan endpoint backend.</td></tr></tbody></table><p><b>Catatan Penting Content Security Policy (CSP):</b> Build standar Alpine menggunakan evaluasi ekspresi dinamis (mirip <code>eval</code>/<code>new Function</code>) sehingga membutuhkan <code>\'unsafe-eval\'</code> pada header CSP. Jika organisasi Anda mewajibkan CSP ketat tanpa <code>\'unsafe-eval\'</code>, gunakan paket resmi <b><code>@alpinejs/csp</code></b> di mana semua logika didefinisikan di <code>Alpine.data()</code> dan HTML hanya memanggil nama properti/method sederhana tanpa ekspresi kompleks.</p>'
    },
    {
      type: 'example',
      title: 'Komponen aksesibel (aria-live + keyboard) dan pola aman @alpinejs/csp',
      lang: 'html',
      output: false,
      code: `<!-- 1. Status dinamis diumumkan otomatis oleh screen reader lewat aria-live -->
<div x-data="searchWidget">
  <label for="q-a11y">Cari Karyawan</label>
  <input id="q-a11y" type="search" x-model.debounce.300ms="query">

  <!-- live region mengumumkan jumlah hasil saat berubah -->
  <p aria-live="polite" x-text="statusText"></p>
</div>

<script>
  // 2. Gaya @alpinejs/csp: hindari ekspresi inline seperti @click="count = count + 1"
  // Semua logika ditaruh sebagai method bersih di Alpine.data()
  document.addEventListener('alpine:init', function () {
    Alpine.data('searchWidget', function () {
      return {
        query: '',
        count: 0,
        statusText: function () {
          return this.count + ' hasil ditemukan untuk "' + this.query + '"';
        }
      };
    });
  });
</script>`,
      explain: [
        'Atribut <code>aria-live="polite"</code> memberi tahu teknologi bantu (<i>screen reader</i>) agar membacakan teks terbaru saat hasil pencarian diperbarui tanpa menyela pembacaan saat itu.',
        'Pada build CSP ketat (<code>@alpinejs/csp</code>), ekspresi inline kompleks di HTML tidak diizinkan; memindahkan logika ke method di dalam <code>Alpine.data()</code> membuat aplikasi kompatibel dengan CSP bebas <code>unsafe-eval</code>.'
      ]
    },
    {
      type: 'text',
      html: '<h3>2. Testing, Debugging, dan Optimasi Performa Mahir</h3><ul><li><b>Debugging</b>: periksa console browser untuk error evaluasi ekspresi Alpine; pasang ekstensi browser <b>Alpine.js Devtools</b> (atau akses sementara <code>Alpine.$data(el)</code> di console) untuk menginspeksi state reaktif dan event.</li><li><b>Unit Testing Method Komponen</b>: karena factory <code>Alpine.data()</code> hanyalah fungsi JavaScript biasa yang mengembalikan objek, Anda bisa mengimpor fungsi factory itu ke <b>Vitest/Jest</b> dan langsung menguji method validasi, filter, atau API-nya tanpa butuh DOM rumit!</li><li><b>E2E Testing (Playwright / Cypress)</b>: uji alur dropdown, modal, form multi-field, dan state loading/error/empty langsung di browser nyata termasuk navigasi keyboard (<code>page.keyboard.press(\'Escape\')</code>).</li><li><b>Performa &amp; Batas Kecocokan Alpine</b>: hindari expression berat di dalam <code>x-for</code>, pecah komponen raksasa, hindari rantai <code>$watch</code> yang tidak perlu, gunakan pagination atau virtualisasi eksternal untuk ribuan baris, dan selalu <b>ukur profil performa dulu</b> di DevTools sebelum mengoptimasi. Apabila aplikasi berkembang menjadi SPA multi-rute yang sangat kompleks dengan ratusan komponen saling bergantung, itulah sinyal untuk beralih ke Vue, Svelte, atau React.</li></ul>'
    },
    {
      type: 'example',
      title: 'Unit test factory component (Vitest) & E2E keyboard test (Playwright)',
      lang: 'javascript',
      output: false,
      code: `// 1. Unit Test logika komponen Alpine.data() dengan Vitest (tanpa DOM berat)
import { describe, it, expect } from 'vitest';
import { filterTable } from '../src/components/filterTable.js';

describe('filterTable component', () => {
  it('menyaring daftar berdasarkan query tanpa memperhatikan huruf kapital', () => {
    const comp = filterTable([{ name: 'Siti' }, { name: 'Budi' }]);
    comp.query = 'sit';
    expect(comp.filtered).toEqual([{ name: 'Siti' }]);
  });
});

// 2. E2E Test dengan Playwright untuk interaksi keyboard & modal
import { test, expect } from '@playwright/test';

test('modal terbuka, fokus masuk, dan tertutup dengan tombol Escape', async ({ page }) => {
  await page.goto('http://localhost:5173/');
  await page.getByRole('button', { name: 'Buka Dialog' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
});`,
      explain: [
        'Memisahkan logika ke factory function ES module membuat unit test Alpine sangat cepat dan deterministik.',
        'Pengujian Playwright menggunakan <code>getByRole</code> secara otomatis memvalidasi bahwa tombol dan dialog memiliki peran aksesibilitas (ARIA) yang benar sekaligus menguji navigasi keyboard.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi audit interaktif: cek Aksesibilitas, Keamanan, CSP, & Skala Aplikasi',
      lang: 'html',
      hint: 'Centang praktik yang sudah diterapkan dan uji simulator penentu kecocokan Alpine vs Framework SPA.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; margin-bottom: 8px; }
  label { display: flex; align-items: center; gap: 6px; margin: 5px 0; font-size: 12px; cursor: pointer; }
  select { padding: 5px 8px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 12px; }
  .res { background: #0f172a; color: #7dd3fc; padding: 9px 10px; border-radius: 6px; font-size: 12px; }
</style>
</head>
<body>
<div class="card">
  <b>Audit Kesiapan Produksi Alpine.js</b>
  <label><input type="checkbox" class="chk" checked> Navigasi full keyboard (Tab, Enter, Escape) + aria-live</label>
  <label><input type="checkbox" class="chk" checked> Tidak ada x-html untuk data tak tersanitasi</label>
  <label><input type="checkbox" class="chk"> Otorisasi dicek di backend (bukan hanya x-show)</label>
  <label><input type="checkbox" class="chk"> Unit test method + Playwright E2E + Production build</label>
  <div id="score" style="margin-top:6px;font-weight:700;color:#0284c7;">Skor Kesiapan: 2 / 4</div>
</div>
<div class="card">
  <b>Evaluasi Kecocokan Arsitektur:</b><br><br>
  <label>Kompleksitas UI &amp; State:
    <select id="fit">
      <option value="widget">Widget interaktif pada halaman server-rendered</option>
      <option value="admin">Admin panel CRUD ringan-menengah</option>
      <option value="spa">SPA masif ratusan rute + offline sync kompleks</option>
    </select>
  </label>
</div>
<div class="res" id="fit-res">Rekomendasi: Alpine.js sangat ideal! Ringan (~15KB), cepat, tanpa kompleksitas bundler berat.</div>
<script>
  function updateScore() {
    var n = document.querySelectorAll('.chk:checked').length;
    document.getElementById('score').textContent = 'Skor Kesiapan Produksi: ' + n + ' / 4' + (n === 4 ? ' (Siap Rilis!)' : '');
  }
  document.querySelectorAll('.chk').forEach(function (c) { c.onchange = updateScore; });
  document.getElementById('fit').onchange = function () {
    var v = this.value;
    var box = document.getElementById('fit-res');
    if (v === 'widget') box.textContent = 'Rekomendasi: Alpine.js adalah pilihan paling tepat (progressive enhancement murni).';
    else if (v === 'admin') box.textContent = 'Rekomendasi: Alpine.js + Vite + API Service Layer sangat efisien untuk admin CRUD.';
    else box.textContent = 'Rekomendasi: Pertimbangkan framework SPA/Full-Stack penuh (Vue, Svelte, React, Nuxt, Next.js).';
  };
  updateScore();
</script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Inspeksi State Komponen Seketika Lewat Alpine.$data(el)',
      text: '<p>Saat men-debug di console DevTools browser tanpa ekstensi tambahan, cukup klik elemen komponen di tab Elements (sehingga tersimpan di variabel sementara browser <code>$0</code>), lalu jalankan <code>Alpine.$data($0)</code> di tab Console. Anda bisa langsung melihat dan menguji perubahan state komponen tersebut secara live.</p>'
    },
    {
      type: 'warn',
      title: 'Jangan Memaksa Alpine untuk Aplikasi Client-Heavy Berskala Raksasa',
      text: '<p>Salah satu tanda kedewasaan teknis adalah mengetahui kapan sebuah alat tidak lagi tepat. Jika aplikasi Anda membutuhkan routing sisi klien puluhan halaman yang kompleks, kolaborasi real-time penuh seperti Google Docs, atau ratusan komponen yang sangat bergantung pada TypeScript type-checking di dalam template HTML, beralihlah ke Svelte, Vue, React, atau Angular.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['aria-live', 'Atribut ARIA (misal polite) agar perubahan teks dinamis diumumkan otomatis oleh screen reader.'],
        ['@alpinejs/csp', 'Varian build resmi Alpine.js yang mematuhi Content Security Policy ketat tanpa memerlukan unsafe-eval.'],
        ['Content Security Policy (CSP)', 'Header keamanan HTTP untuk membatasi sumber skrip dan melarang eksekusi kode dinamis berbahaya.'],
        ['Alpine.$data(el)', 'Helper debugging untuk membaca objek state reaktif yang terikat pada elemen DOM tertentu.'],
        ['Unit Test Komponen', 'Menguji method dan getter dari fungsi factory Alpine.data() secara terisolasi memakai Vitest/Jest.'],
        ['Playwright E2E', 'Framework pengujian end-to-end di browser nyata untuk memverifikasi interaksi UI dan keyboard.'],
        ['List Virtualization', 'Teknik hanya merender baris DOM yang terlihat di layar ketika daftar mencapai ribuan item.'],
        ['Performance Profiling', 'Mengukur waktu eksekusi script dan layout di DevTools sebelum melakukan optimasi kode.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Audit salah satu komponen modal dan form Anda tanpa menyentuh mouse sama sekali: pastikan semua tombol, input, tab, dan tombol Escape berfungsi lancar dengan urutan fokus yang logis.</li><li>Tambahkan wilayah <code>aria-live="polite"</code> untuk mengumumkan status loading, error, atau jumlah hasil pencarian.</li><li>Tulis minimal dua unit test (dengan Vitest/Node test runner) untuk method factory <code>Alpine.data()</code> dan satu skenario E2E Playwright yang menguji alur modal + CRUD + keyboard Escape.</li><li><b>Checkpoint:</b> pembaca menguasai standar aksesibilitas, keamanan (termasuk CSP), pengujian unit &amp; E2E, optimasi performa, serta mampu menilai secara objektif kapan Alpine tepat dipakai.</li></ol>'
    }
  ],
  recap: [
    'Pastikan setiap komponen lulus uji keyboard penuh, mendukung <code>aria-live</code>, <code>x-trap</code> pada modal, dan <code>prefers-reduced-motion</code>.',
    'Hindari <code>x-html</code> tanpa sanitasi, jangan simpan secret di JS frontend, selalu cek otorisasi di backend, dan gunakan <code>@alpinejs/csp</code> bila kebijakan CSP melarang <code>unsafe-eval</code>.',
    'Pisahkan logika ke factory <code>Alpine.data()</code> agar mudah di-unit test, lalu lengkapi dengan uji E2E browser (Playwright/Cypress).',
    'Ukur performa terlebih dahulu, hindari expression berat dan watcher berantai, dan ketahui kapan proyek lebih cocok beralih ke framework SPA penuh.'
  ]
});
