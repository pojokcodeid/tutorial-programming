/* ============================================================
   Pelajaran HTMX — 12: Testing, Debugging, dan Optimasi Performa
   (Fase 6: Tingkat Mahir & Produksi)
   ============================================================ */
'use strict';

window.HTMX_LESSONS = window.HTMX_LESSONS || [];

window.HTMX_LESSONS.push({
  id: 'testing-debugging-performa',
  title: 'Testing, Debugging, dan Optimasi Performa',
  chapter: 'Tingkat Mahir & Produksi',
  duration: '20 menit',
  intro: [
    'Aplikasi yang siap menuju produksi membutuhkan alur debugging yang jelas, jaring pengaman berupa pengujian otomatis, dan performa responsif di jaringan lambat. Karena HTMX berbasis HTML standar dan pertukaran HTTP biasa, proses debugging dan testing-nya sebenarnya lebih transparan dibanding aplikasi SPA yang tersembunyi di balik state reaktif kompleks.',
    'Untuk debugging, Anda cukup memanfaatkan <code>htmx.logAll()</code> di console browser, memeriksa header <code>HX-*</code> pada tab Network DevTools, atau mengaktifkan ekstensi <code>debug</code> pada elemen bermasalah. Di sisi testing, endpoint partial dapat diuji cepat lewat <b>Backend Integration Test</b> dengan mengirim header <code>HX-Request: true</code>, sementara alur interaksi DOM dan transisi swap diuji secara menyeluruh lewat <b>End-to-End (E2E) Test</b> memakai Playwright atau Cypress.',
    'Di pelajaran ini kita juga mengupas optimasi performa HDA: memuat halaman terlebih dahulu memakai ekstensi <code>preload</code> sebelum klik selesai, memanfaatkan kompresi Gzip/Brotli untuk fragmen HTML yang berulang, serta memangkas ukuran payload HTML partial.'
  ],
  objectives: [
    'Melakukan debugging cepat memakai htmx.logAll(), tab Network DevTools, dan ekstensi debug',
    'Menulis Backend Integration Test untuk endpoint partial dengan header HX-Request: true',
    'Merancang End-to-End (E2E) Test interaksi DOM dan swap menggunakan Playwright atau Cypress',
    'Mengoptimasi kecepatan aplikasi lewat ekstensi preload, kompresi Gzip/Brotli, dan efisiensi payload partial'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Teknik Debugging Aplikasi HTMX</h3><p>Ketika tombol HTMX tidak bereaksi atau hasil swap meleset dari target yang diharapkan, ikuti tiga langkah diagnosis berikut:</p><ol><li><b>Aktifkan <code>htmx.logAll()</code></b> di console browser (atau dalam kode pengembangan): HTMX akan mencetak seluruh detail event lifecycle — elemen pemicu, target yang ditemukan, request/response, hingga alasan jika swap dibatalkan.</li><li><b>Periksa tab Network DevTools</b>: filter permintaan bertipe Fetch/XHR, periksa Request Headers (<code>HX-Request</code>, <code>HX-Target</code>, <code>HX-Trigger</code>) dan Response Headers (<code>HX-Retarget</code>, <code>HX-Trigger</code>, status kode HTTP seperti <code>422</code>/<code>500</code>).</li><li><b>Gunakan ekstensi resmi <code>debug</code></b> (<code>hx-ext="debug"</code>) pada kontainer tertentu untuk melacak log terperinci hanya pada bagian halaman itu saja.</li></ol>'
    },
    {
      type: 'example',
      title: 'Debugging dengan htmx.logAll() dan Backend Integration Test (Supertest / Node)',
      lang: 'javascript',
      output: false,
      code: `// 1. Di console browser saat development: cetak seluruh event HTMX
htmx.logAll();

// 2. Backend Integration Test: uji endpoint partial dengan header HX-Request
const assert = require('node:assert');
const request = require('supertest');
const app = require('../app');

async function testTaskPartial() {
  const res = await request(app)
    .get('/tasks?status=open')
    .set('HX-Request', 'true');

  assert.strictEqual(res.status, 200);
  // Pastikan yang kembali adalah partial (tidak mengandung <html> penuh)
  assert.ok(!res.text.includes('<!DOCTYPE html>'));
  assert.ok(res.text.includes('id="task-list"'));
  assert.strictEqual(res.headers['vary'], 'HX-Request');
}`,
      explain: [
        '<code>htmx.logAll()</code> langsung menunjukkan apabila <code>hx-target</code> gagal menemukan elemen (misalnya karena typo ID) atau apabila respons status <code>422</code> tertahan oleh <code>beforeSwap</code>.',
        'Integration test cukup mengirimkan header <code>HX-Request: true</code> lalu memverifikasi isi HTML partial, status HTTP, serta keberadaan header <code>HX-*</code> atau <code>Vary</code>.'
      ]
    },
    {
      type: 'text',
      html: '<h3>End-to-End (E2E) Testing dengan Playwright &amp; Optimasi Performa</h3><p>Untuk menguji alur penuh di browser nyata (seperti debounce Live Search, modal tertutup oleh <code>HX-Trigger</code>, dan animasi hapus), gunakan <b>Playwright</b> atau Cypress. Pastikan menunggu elemen hasil swap muncul menggunakan <i>auto-waiting locator</i> milik Playwright alih-alih memakai jeda statis <code>sleep</code> yang rapuh.</p><p>Dari sisi performa, aplikasi HTMX sangat diuntungkan oleh tiga hal:</p><ul><li><b>Ekstensi <code>preload</code></b>: menambahkan <code>hx-ext="preload"</code> dan atribut <code>preload="mousedown"</code> (atau <code>mouseover</code>) mulai mengunduh HTML tujuan beberapa ratus milidetik sebelum user melepas klik — perpindahan halaman terasa instan!</li><li><b>Kompresi Gzip/Brotli</b>: tag HTML dan nama kelas CSS sangat berulang sehingga rasio kompresi Gzip/Brotli pada HTML partial biasanya sangat tinggi (sering mengecil 70–85%).</li><li><b>Minimalisasi Payload</b>: kirim hanya fragmen DOM yang benar-benar berubah, hindari inline JSON besar atau tabel tersembunyi di partial.</li></ul>'
    },
    {
      type: 'example',
      title: 'Playwright E2E test dan penggunaan ekstensi preload',
      lang: 'javascript',
      output: false,
      code: `// 1. Contoh E2E Test dengan Playwright untuk alur Live Search & Hapus HTMX
const { test, expect } = require('@playwright/test');

test('live search dan hapus tugas memperbarui DOM tanpa reload', async ({ page }) => {
  await page.goto('http://localhost:3000/tasks');

  // Ketik kata kunci; Playwright otomatis menunggu hasil swap muncul
  await page.getByPlaceholder('Cari tugas...').fill('Audit');
  await expect(page.locator('#task-list')).toContainText('Audit Keamanan');

  // Uji hapus dengan dialog hx-confirm
  page.once('dialog', (dialog) => dialog.accept());
  await page.getByRole('button', { name: 'Hapus' }).first().click();

  // Pastikan elemen benar-benar hilang dari DOM
  await expect(page.locator('#task-list')).not.toContainText('Audit Keamanan');
});`,
      explain: [
        'Playwright menyediakan <code>page.once(\'dialog\', ...)</code> untuk menyetujui atau menolak dialog konfirmasi bawaan dari <code>hx-confirm</code>.',
        '<code>expect(locator).toContainText(...)</code> otomatis menunggu request debounce dan swap HTMX selesai tanpa perlu menebak waktu tunggu.'
      ]
    },
    {
      type: 'example',
      title: 'Mengaktifkan ekstensi preload pada navigasi link dan tab',
      lang: 'html',
      output: false,
      code: `<!-- Muat ekstensi preload lalu aktifkan di kontainer navigasi -->
<body hx-ext="preload" hx-boost="true">
  <nav>
    <!-- Mulai fetch saat pointer masuk atau tombol mouse ditekan (mousedown) -->
    <a href="/dashboard" preload="mousedown">Dashboard</a>
    <a href="/laporan" preload="mouseover">Laporan</a>
  </nav>
</body>`,
      explain: [
        '<code>preload="mousedown"</code> sangat aman karena hampir setiap klik diawali penekanan tombol mouse sekitar 80–150ms sebelum dilepas, memberi waktu ekstra bagi server merespons tanpa membebani server dengan hover sembarangan.',
        'Gunakan <code>preload="mouseover"</code> hanya untuk tautan yang bersifat <i>idempotent</i> (<code>GET</code>) dan ringan di server, jangan pernah pada aksi mutasi.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: trace log htmx.logAll() dan efek Preload mousedown',
      lang: 'html',
      hint: 'Arahkan/tekan tombol tab dengan Preload aktif vs tanpa Preload untuk melihat perbandingan waktu tunggu yang dirasakan pengguna.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  .bar { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 10px; }
  button { padding: 7px 11px; border-radius: 6px; border: 1px solid #cbd5e1; background: #fff; cursor: pointer; font-size: 12px; font-weight: 600; }
  button.pri { background: #2563eb; border-color: #2563eb; color: #fff; }
  .panel { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; margin-bottom: 8px; }
  .log { background: #0f172a; color: #38bdf8; padding: 10px; border-radius: 8px; font-family: ui-monospace, monospace; font-size: 11.5px; min-height: 95px; white-space: pre-wrap; }
</style>
</head>
<body>
<div class="bar">
  <button id="b-nopre">Klik Tanpa Preload (Latency 400ms)</button>
  <button id="b-pre" class="pri">Hover/Mousedown lalu Klik (Preload Aktif)</button>
</div>
<div class="panel" id="view">Konten awal — pilih salah satu tombol di atas untuk mengukur waktu tampil.</div>
<div class="log" id="log">[htmx.logAll] Menunggu interaksi...</div>
<script>
  var preloaded = false;
  var preloadDone = false;
  var logBox = document.getElementById('log');

  function log(msg) {
    logBox.textContent += '\n' + msg;
  }

  document.getElementById('b-nopre').onclick = function () {
    var t0 = performance.now();
    logBox.textContent = '[htmx.logAll] Mode: Tanpa Preload';
    log('htmx:beforeRequest -> GET /laporan (mulai 0ms)');
    setTimeout(function () {
      var dt = Math.round(performance.now() - t0);
      document.getElementById('view').innerHTML = '<b>Laporan dimuat</b> — waktu tunggu terasa: <b>' + dt + ' ms</b>.';
      log('htmx:afterSwap -> selesai dalam ' + dt + ' ms');
    }, 400);
  };

  var preBtn = document.getElementById('b-pre');
  preBtn.onmouseenter = function () {
    if (preloaded) return;
    preloaded = true;
    logBox.textContent = '[htmx.logAll] Mode: Preload mouseover/mousedown';
    log('preload: mulai fetch /laporan di latar belakang saat kursor masuk...');
    setTimeout(function () {
      preloadDone = true;
      log('preload: cache HTML partial siap!');
    }, 350);
  };
  preBtn.onclick = function () {
    var t0 = performance.now();
    if (preloadDone) {
      var dt = Math.round(performance.now() - t0);
      document.getElementById('view').innerHTML = '<b>Laporan dimuat dari cache preload</b> — waktu tunggu klik: <b>' + dt + ' ms</b>!';
      log('htmx:afterSwap -> instan dari cache preload (' + dt + ' ms)');
    } else {
      setTimeout(function () {
        var dt = Math.round(performance.now() - t0);
        document.getElementById('view').innerHTML = '<b>Laporan dimuat (sisa waktu fetch)</b> — waktu tunggu: <b>' + dt + ' ms</b>.';
        log('htmx:afterSwap -> selesai dalam ' + dt + ' ms');
      }, 150);
    }
    preloaded = false;
    preloadDone = false;
  };
</script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Kombinasikan Gzip/Brotli di Reverse Proxy dengan Partial Kecil',
      text: '<p>Aktifkan kompresi <b>Brotli</b> atau <b>Gzip</b> di Nginx, Caddy, atau server aplikasi Anda untuk tipe MIME <code>text/html</code>. Karena tag HTML pada baris tabel atau kartu memiliki pola struktur yang sangat mirip, ukuran transfer jaringan berkurang drastis tanpa menambah beban parsing JavaScript di browser.</p>'
    },
    {
      type: 'warn',
      title: 'Jangan Pasang Preload pada Semua Link di Halaman Panjang',
      text: '<p>Mengaktifkan <code>preload="mouseover"</code> pada ratusan link di tabel yang sangat panjang atau pada endpoint yang melakukan query database berat dapat memicu lonjakan beban server saat pengguna sekadar menggerakkan kursor melintasi layar. Utamakan <code>preload="mousedown"</code> pada menu navigasi utama dan tab penting saja.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['htmx.logAll()', 'Fungsi debugging bawaan HTMX untuk mencatat seluruh event internal HTMX secara real-time di console browser.'],
        ['Ekstensi debug', 'Ekstensi resmi HTMX (hx-ext="debug") untuk melacak alur eksekusi pada elemen spesifik.'],
        ['Backend Integration Test', 'Pengujian otomatis sisi server dengan menyimulasikan header HX-Request: true dan memeriksa HTML partial yang dihasilkan.'],
        ['End-to-End (E2E) Test', 'Pengujian otomatis di browser nyata (Playwright/Cypress) untuk memverifikasi klik, swap DOM, dialog konfirmasi, dan navigasi.'],
        ['Ekstensi preload', 'Ekstensi HTMX untuk mengunduh konten tautan GET lebih awal saat mouseover atau mousedown.'],
        ['Brotli / Gzip', 'Algoritma kompresi HTTP di server/proxy yang mengecilkan payload HTML partial secara signifikan saat dikirim lewat jaringan.'],
        ['Auto-Waiting Locator', 'Fitur Playwright yang otomatis menunggu elemen hasil swap HTMX muncul atau berubah sebelum melakukan assertion.'],
        ['Payload Partial', 'Ukuran HTML fragmen yang dikembalikan server per request; semakin ringkas semakin cepat proses transfer dan swap DOM.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Jalankan <code>htmx.logAll()</code> di DevTools pada aplikasi HTMX Anda, lalu periksa event yang muncul saat melakukan pencarian dan submit form.</li><li>Tulis minimal dua buah Backend Integration Test yang mengirim header <code>HX-Request: true</code> dan memverifikasi bahwa endpoint mengembalikan HTML partial yang valid tanpa tag <code>&lt;html&gt;</code> penuh.</li><li>Pasang Playwright dan tulis satu E2E test untuk skenario tambah-cari-hapus item, serta aktifkan ekstensi <code>preload</code> pada menu utama dengan mode <code>mousedown</code>.</li><li><b>Checkpoint:</b> pembaca terampil mendiagnosis bug HTMX lewat log dan Network tab, menguji endpoint partial maupun DOM E2E secara otomatis, serta mengoptimasi performa transfer dan navigasi.</li></ol>'
    }
  ],
  recap: [
    'Gunakan <code>htmx.logAll()</code>, tab Network (header <code>HX-*</code>), dan ekstensi <code>debug</code> untuk mendiagnosis kendala target atau swap dengan cepat.',
    'Backend Integration Test cukup mengirim header <code>HX-Request: true</code> untuk memvalidasi status, header respons, dan fragmen HTML partial.',
    'E2E Test dengan <b>Playwright</b> atau <b>Cypress</b> memverifikasi alur interaksi DOM asinkron, dialog <code>hx-confirm</code>, dan efek <code>HX-Trigger</code>.',
    'Optimasi performa dilakukan lewat ekstensi <code>preload</code> (<code>mousedown</code>), kompresi <b>Gzip/Brotli</b>, dan menjaga payload partial tetap ringkas.'
  ]
});
