/* ============================================================
   Pelajaran Alpine.js — 16: Capstone Project & Checklist Kompetensi Mahir
   (Proyek Portofolio 1–5 & Checklist Kompetensi Mahir)
   ============================================================ */
'use strict';

window.ALPINE_LESSONS = window.ALPINE_LESSONS || [];

window.ALPINE_LESSONS.push({
  id: 'capstone-employee-directory',
  title: 'Capstone: Employee Directory / Helpdesk & Checklist Kompetensi',
  chapter: 'Capstone & Referensi',
  duration: '30 menit',
  intro: [
    'Di pelajaran penutup ini kita merangkai seluruh pengetahuan dari Fase 1 sampai Fase 12 menjadi proyek portofolio puncak (<b>Proyek 5 — Capstone</b>) berupa aplikasi <b>Employee Directory &amp; Helpdesk</b> yang terstruktur, aksesibel, teruji, dan siap di-build untuk produksi. Proyek ini sekaligus merangkum pola dari empat proyek portofolio sebelumnya: UI Kit, Task Manager, Admin Dashboard, dan Server-Rendered Integration.',
    'Arsitektur Capstone memanfaatkan pembagian tugas yang bersih: <code>Alpine.data()</code> untuk komponen daftar pegawai/tiket dan form tambah/edit, <code>Alpine.store()</code> secara proporsional untuk tema &amp; notifikasi toast global, lapisan <b>API Service</b> dengan <code>AbortController</code>, validasi form per field, plugin resmi (<b>Persist</b>, <b>Focus</b>, <b>Collapse</b>), serta dukungan penuh navigasi keyboard.',
    'Setelah membedah struktur proyek dan implementasinya, kita menutup perjalanan belajar dengan <b>12 Checklist Kompetensi Mahir Alpine.js</b> sebagai acuan audit keterampilan mandiri sebelum melanjutkan ke kuis akhir.'
  ],
  objectives: [
    'Merancang struktur lengkap proyek Capstone Employee Directory dengan pemisahan Alpine.data(), Alpine.store(), dan API Service',
    'Mengintegrasikan CRUD API, validasi form, plugin resmi (Persist, Focus, Collapse), serta aksesibilitas keyboard',
    'Menyiapkan skrip pengujian otomatis, dokumentasi setup, dan build produksi Vite',
    'Mengukur penguasaan seluruh materi menggunakan 12 butir Checklist Kompetensi Mahir'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Arsitektur Capstone: Employee Directory</h3><p>Proyek Capstone menerapkan pemisahan tanggung jawab yang jelas sehingga setiap bagian mudah diuji dan dikembangkan oleh tim:</p><figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 215" width="760" role="img" aria-label="Arsitektur Capstone Employee Directory Alpine.js">
        <rect x="16" y="16" width="228" height="182" rx="8" class="u-box"/>
        <text x="130" y="42" class="u-title">Markup &amp; Aksesibilitas</text>
        <text x="130" y="66" class="u-lbl" text-anchor="middle">index.html / Template Server</text>
        <text x="130" y="84" class="u-lbl" text-anchor="middle">x-cloak + ARIA + aria-live</text>
        <text x="130" y="102" class="u-lbl" text-anchor="middle">x-trap.inert pada Modal</text>
        <text x="130" y="120" class="u-lbl" text-anchor="middle">x-collapse pada Filter/FAQ</text>
        <text x="130" y="138" class="u-lbl" text-anchor="middle">x-transition &amp; Reduced Motion</text>
        <text x="130" y="176" class="u-sub" text-anchor="middle">Full Keyboard Support</text>

        <line x1="248" y1="107" x2="288" y2="107" class="u-line" marker-end="url(#u-arrow)"/>

        <rect x="292" y="16" width="224" height="182" rx="8" class="u-hl"/>
        <text x="404" y="42" class="u-title">State &amp; Komponen (JS)</text>
        <text x="404" y="66" class="u-lbl" text-anchor="middle">Alpine.data('directoryApp')</text>
        <text x="404" y="84" class="u-lbl" text-anchor="middle">Alpine.data('employeeForm')</text>
        <text x="404" y="102" class="u-lbl" text-anchor="middle">Alpine.store('theme' &amp; 'toast')</text>
        <text x="404" y="120" class="u-lbl" text-anchor="middle">$persist filter &amp; preferensi</text>
        <text x="404" y="138" class="u-lbl" text-anchor="middle">Validasi per field + submit lock</text>
        <text x="404" y="176" class="u-sub" text-anchor="middle">Teruji Unit &amp; Playwright E2E</text>

        <line x1="520" y1="107" x2="560" y2="107" class="u-line" marker-end="url(#u-arrow)"/>

        <rect x="564" y="16" width="180" height="182" rx="8" class="u-box"/>
        <text x="654" y="42" class="u-title">Service &amp; Build</text>
        <text x="654" y="68" class="u-lbl" text-anchor="middle">employeeApi.js</text>
        <text x="654" y="86" class="u-lbl" text-anchor="middle">AbortController Search</text>
        <text x="654" y="104" class="u-lbl" text-anchor="middle">Optimistic Toggle / Del</text>
        <text x="654" y="122" class="u-lbl" text-anchor="middle">try/catch/finally</text>
        <text x="654" y="140" class="u-lbl" text-anchor="middle">Vite Production Build</text>
        <text x="654" y="176" class="u-sub" text-anchor="middle">README &amp; Keputusan Teknis</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 16.1</b> — Cetak biru arsitektur proyek akhir Employee Directory memadukan seluruh 12 Fase roadmap Alpine.js.</figcaption></figure>`
    },
    {
      type: 'example',
      title: 'Entry point & komponen utama Employee Directory (main.js & directoryApp.js)',
      lang: 'javascript',
      output: false,
      code: `// src/components/directoryApp.js
import { employeeApi } from '../services/employeeApi.js';

export function directoryApp(Alpine) {
  return function () {
    return {
      employees: [],
      query: Alpine.$persist('').as('dir_q'),
      department: Alpine.$persist('all').as('dir_dept'),
      page: 1,
      loading: false,
      error: '',
      modalOpen: false,
      editing: null,
      controller: null,

      init: function () {
        this.load();
        this.$watch('query', () => { this.page = 1; this.load(); });
        this.$watch('department', () => { this.page = 1; this.load(); });
      },

      load: async function () {
        if (this.controller) this.controller.abort();
        this.controller = new AbortController();
        this.loading = true;
        this.error = '';
        try {
          var res = await employeeApi.list(this.query, this.department, this.page, this.controller.signal);
          this.employees = res.data;
        } catch (err) {
          if (err.name === 'AbortError') return;
          this.error = err.message || 'Gagal memuat direktori pegawai.';
        } finally {
          this.loading = false;
        }
      },

      openAddModal: function () {
        this.editing = { id: null, name: '', email: '', department: 'Engineering' };
        this.modalOpen = true;
      },

      removeEmployee: async function (emp) {
        if (!confirm('Hapus data ' + emp.name + '?')) return;
        try {
          await employeeApi.remove(emp.id);
          this.employees = this.employees.filter(function (e) { return e.id !== emp.id; });
          Alpine.store('toast').push(emp.name + ' dihapus.');
        } catch (err) {
          Alpine.store('toast').push('Gagal menghapus: ' + err.message, 'error');
        }
      },

      destroy: function () {
        if (this.controller) this.controller.abort();
      }
    };
  };
}`,
      explain: [
        'Penggunaan <code>Alpine.$persist</code> menyimpan filter terakhir di browser sehingga admin tidak kehilangan konteks saat berpindah halaman.',
        '<code>AbortController</code> membatalkan request pencarian lama saat pengguna mengetik cepat atau berpindah departemen.',
        'Notifikasi keberhasilan atau kegagalan mutasi dikirim ke <code>Alpine.store(\'toast\')</code> sehingga komponen tabel tidak perlu mengelola markup toast sendiri.'
      ]
    },
    {
      type: 'example',
      title: 'Markup aksesibel Employee Directory dengan Collapse, Focus Trap, & Live Region',
      lang: 'html',
      output: false,
      code: `<main x-data="directoryApp" x-cloak>
  <section class="toolbar">
    <label for="dir-search">Cari Pegawai</label>
    <input id="dir-search" type="search" x-model.debounce.350ms="query" placeholder="Nama atau email...">

    <select aria-label="Filter Departemen" x-model="department">
      <option value="all">Semua Departemen</option>
      <option value="Engineering">Engineering</option>
      <option value="Design">Design</option>
    </select>
    <button type="button" @click="openAddModal()">+ Tambah Pegawai</button>
  </section>

  <!-- Live region aksesibel untuk status loading/error/jumlah data -->
  <p aria-live="polite" x-text="loading ? 'Memuat...' : (employees.length + ' pegawai ditampilkan')"></p>
  <div role="alert" x-show="error" x-text="error"></div>

  <template x-if="!loading && employees.length === 0">
    <p>Tidak ada pegawai yang cocok dengan filter saat ini.</p>
  </template>

  <!-- Modal Tambah/Edit dilindungi x-trap.inert.noscroll & Escape -->
  <div x-show="modalOpen"
       x-transition.opacity
       x-trap.inert.noscroll="modalOpen"
       @keydown.escape.window="modalOpen = false"
       @click.self="modalOpen = false"
       role="dialog"
       aria-modal="true">
    <div class="modal-box">
      <h2 x-text="editing && editing.id ? 'Edit Pegawai' : 'Tambah Pegawai'"></h2>
      <button type="button" @click="modalOpen = false">Tutup</button>
    </div>
  </div>
</main>`,
      explain: [
        'Setiap bagian UI memiliki tanggung jawab jelas: filter dengan debounce, status <code>aria-live="polite"</code>, empty state dengan <code>x-if</code>, dan modal ber-<code>x-trap</code>.',
        'Menggabungkan <code>x-cloak</code> dan <code>x-transition.opacity</code> membuat dialog modal tampil rapi dan halus tanpa kedipan awal.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Checklist Kompetensi Mahir Alpine.js (12 Butir)</h3><ol><li>Memahami seluruh directive inti (<code>x-data</code>, <code>x-init</code>, <code>x-text</code>, <code>x-html</code>, <code>x-bind</code>, <code>x-on</code>, <code>x-show</code>, <code>x-if</code>, <code>x-for</code>, <code>x-model</code>, <code>x-transition</code>) dan memilihnya dengan tepat.</li><li>Mengelola scope parent-child, state array/object, dan lifecycle <code>init()</code> / <code>destroy()</code> tanpa memory leak.</li><li>Menggunakan seluruh magic properties (<code>$el</code>, <code>$refs</code>, <code>$root</code>, <code>$data</code>, <code>$dispatch</code>, <code>$watch</code>, <code>$nextTick</code>, <code>$id</code>) dengan benar.</li><li>Membuat komponen reusable berparameter melalui <code>Alpine.data()</code> di modul JS terpisah.</li><li>Menggunakan <code>Alpine.store()</code> secara proporsional tanpa memindahkan seluruh state lokal ke global.</li><li>Membangun form kompleks dan multi-step dengan validasi per field, antar-field, serta proteksi double-submit.</li><li>Mengintegrasikan REST API dengan status loading/error/empty, <code>AbortController</code>, CRUD, dan API service terpisah.</li><li>Memasang dan memakai plugin resmi (Persist, Collapse, Focus, Intersect, Morph, Mask, Anchor, Sort, Resize) secara selektif.</li><li>Mengintegrasikan Alpine dengan bundler Vite maupun backend server-rendered secara aman dari konflik sintaks dan XSS.</li><li>Menjaga aksesibilitas (keyboard, fokus modal, ARIA, reduced motion) dan keamanan (anti-XSS, otorisasi server, CSP).</li><li>Menguji komponen dengan unit test maupun E2E browser, men-debug expression, dan mengoptimalkan performa.</li><li>Mampu menilai secara objektif kapan Alpine sudah cukup dan kapan proyek membutuhkan framework SPA penuh.</li></ol>'
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: Mini Capstone Employee Directory (Search, Filter, CRUD Modal, Toast)',
      lang: 'html',
      hint: 'Cari pegawai, filter departemen, tambah pegawai baru melalui Modal, atau hapus data untuk melihat seluruh alur Capstone bekerja terpadu.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 10px; background: #f8fafc; color: #0f172a; }
  .bar { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 8px; }
  input, select { padding: 5px 8px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 12px; }
  button { padding: 5px 9px; border-radius: 6px; border: 1px solid #cbd5e1; background: #fff; cursor: pointer; font-size: 12px; font-weight: 600; }
  button.pri { background: #0284c7; border-color: #0284c7; color: #fff; }
  table { width: 100%; border-collapse: collapse; background: #fff; border-radius: 6px; overflow: hidden; font-size: 12px; }
  th, td { border-bottom: 1px solid #e2e8f0; padding: 6px 8px; text-align: left; }
  .toast { background: #0f172a; color: #7dd3fc; padding: 6px 10px; border-radius: 6px; font-size: 12px; margin-bottom: 8px; display: none; }
  .mbg { position: fixed; inset: 0; background: rgba(15,23,42,0.5); display: none; align-items: center; justify-content: center; }
  .modal { background: #fff; padding: 12px; border-radius: 8px; width: 270px; }
</style>
</head>
<body>
<div id="toast" class="toast"></div>
<div class="bar">
  <input id="q" type="search" placeholder="Cari nama/email..." style="flex:1;min-width:130px;">
  <select id="dept">
    <option value="all">Semua Divisi</option>
    <option value="Engineering">Engineering</option>
    <option value="Design">Design</option>
  </select>
  <button id="add-btn" class="pri">+ Pegawai</button>
</div>
<table>
  <thead><tr><th>Nama</th><th>Divisi</th><th>Aksi</th></tr></thead>
  <tbody id="tb"></tbody>
</table>
<div id="mbg" class="mbg">
  <div class="modal">
    <h4 style="margin:0 0 8px;">Tambah Pegawai</h4>
    <input id="m-name" type="text" placeholder="Nama lengkap" style="width:100%;box-sizing:border-box;margin-bottom:6px;">
    <select id="m-dept" style="width:100%;margin-bottom:8px;">
      <option value="Engineering">Engineering</option>
      <option value="Design">Design</option>
    </select>
    <div id="m-err" style="color:#dc2626;font-size:11.5px;margin-bottom:6px;"></div>
    <button id="m-save" class="pri">Simpan</button>
    <button id="m-cancel">Batal</button>
  </div>
</div>
<script>
  var employees = [
    { id: 1, name: 'Siti Rahma', dept: 'Engineering' },
    { id: 2, name: 'Budi Santoso', dept: 'Design' },
    { id: 3, name: 'Asep Komarudin', dept: 'Engineering' }
  ];
  var nextId = 4;

  function toast(msg) {
    var t = document.getElementById('toast');
    t.textContent = '[$store.toast] ' + msg;
    t.style.display = 'block';
    setTimeout(function () { t.style.display = 'none'; }, 2400);
  }

  function render() {
    var q = document.getElementById('q').value.toLowerCase();
    var d = document.getElementById('dept').value;
    var filtered = employees.filter(function (e) {
      return (!q || e.name.toLowerCase().indexOf(q) !== -1) && (d === 'all' || e.dept === d);
    });
    var tb = document.getElementById('tb');
    if (!filtered.length) {
      tb.innerHTML = '<tr><td colspan="3"><em>Tidak ada pegawai ditemukan.</em></td></tr>';
      return;
    }
    var html = '';
    filtered.forEach(function (e) {
      html += '<tr><td>' + e.name + '</td><td>' + e.dept + '</td><td><button data-del="' + e.id + '">Hapus</button></td></tr>';
    });
    tb.innerHTML = html;
    tb.querySelectorAll('[data-del]').forEach(function (b) {
      b.onclick = function () {
        var id = Number(this.getAttribute('data-del'));
        if (!confirm('Hapus pegawai #' + id + '?')) return;
        employees = employees.filter(function (x) { return x.id !== id; });
        toast('Pegawai #' + id + ' dihapus.');
        render();
      };
    });
  }

  document.getElementById('q').oninput = render;
  document.getElementById('dept').onchange = render;
  document.getElementById('add-btn').onclick = function () {
    document.getElementById('m-err').textContent = '';
    document.getElementById('m-name').value = '';
    document.getElementById('mbg').style.display = 'flex';
    document.getElementById('m-name').focus();
  };
  document.getElementById('m-cancel').onclick = function () { document.getElementById('mbg').style.display = 'none'; };
  document.getElementById('m-save').onclick = function () {
    var nm = document.getElementById('m-name').value.trim();
    if (nm.length < 3) {
      document.getElementById('m-err').textContent = 'Nama minimal 3 karakter.';
      return;
    }
    employees.push({ id: nextId++, name: nm, dept: document.getElementById('m-dept').value });
    document.getElementById('mbg').style.display = 'none';
    toast(nm + ' ditambahkan!');
    render();
  };
  render();
</script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Bangun Portofolio Secara Bertahap dari Proyek 1 hingga Proyek 5',
      text: '<p>Ikuti urutan portofolio di roadmap: mulai dari <b>UI Kit</b> (Dropdown, Modal, Tabs, Accordion, Toast, Tooltip) &rarr; <b>Task Manager</b> (CRUD lokal + <code>$persist</code>) &rarr; <b>Admin Dashboard</b> (API service + pagination) &rarr; <b>Integrasi Server-Rendered</b> &rarr; hingga <b>Capstone Employee Directory</b> yang menggabungkan semuanya lengkap dengan testing dan dokumentasi setup.</p>'
    },
    {
      type: 'warn',
      title: 'Jangan Lewatkan Dokumentasi Keputusan Teknis dan Production Build Test',
      text: '<p>Banyak proyek gagal di tahap akhir karena hanya diuji di <code>vite dev</code> tetapi tidak pernah diuji pada hasil <code>vite build</code> (<code>vite preview</code>) atau lupa mendokumentasikan cara registrasi komponen dan batas store. Selalu uji hasil build akhir dengan skenario Playwright sebelum menyatakan proyek selesai.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Employee Directory', 'Aplikasi Capstone Alpine.js untuk mencari, memfilter, menambah, mengedit, dan menghapus data pegawai.'],
        ['Portofolio 5 Proyek', 'Jalur praktik bertahap: UI Kit, Task Manager, Admin Dashboard, Server-Rendered App, dan Capstone.'],
        ['Kompetensi Mahir', 'Dua belas tolok ukur penguasaan Alpine dari directive dasar hingga testing, CSP, dan keputusan arsitektur.'],
        ['Modular Architecture', 'Pemisahan jelas antara template HTML, komponen Alpine.data(), store Alpine.store(), dan API service.'],
        ['Selective Store', 'Prinsip hanya menempatkan state lintas-komponen (tema, toast) ke store global agar komponen utama tetap terisolasi.'],
        ['vite preview', 'Perintah Vite untuk menguji hasil production build di server lokal sebelum dideploy ke produksi.'],
        ['Decision Log', 'Catatan keputusan teknis mengenai pemilihan plugin, struktur komponen, dan kebijakan keamanan proyek.'],
        ['End-to-End Verification', 'Pengujian alur pengguna lengkap (pencarian, validasi form, modal aksesibel, dan mutasi API) secara otomatis.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Bangun aplikasi <b>Capstone Employee Directory</b> (atau Helpdesk) dengan struktur <code>Alpine.data()</code> yang terpisah, <code>Alpine.store()</code> untuk tema &amp; toast, CRUD REST API (atau mock server lokal) lengkap dengan <code>AbortController</code>, dan validasi form multi-field.</li><li>Pasang plugin resmi yang relevan (<code>$persist</code> untuk filter, <code>x-trap</code> untuk modal, <code>x-collapse</code> untuk panel filter lanjutan) dan pastikan seluruh alur bisa dioperasikan memakai keyboard.</li><li>Tulis unit test untuk logic helper/komponen, E2E test Playwright, dokumentasi README teknis, lalu jalankan <code>npm run build</code> dan uji hasil produksinya.</li><li><b>Checkpoint:</b> pembaca telah memenuhi seluruh 12 Checklist Kompetensi Mahir Alpine.js dan siap mengerjakan kuis evaluasi komprehensif di akhir materi.</li></ol>'
    }
  ],
  recap: [
    'Proyek Capstone <b>Employee Directory</b> menyatukan <code>Alpine.data()</code>, <code>Alpine.store()</code> proporsional, REST API + <code>AbortController</code>, validasi kompleks, dan plugin resmi.',
    'Lima proyek portofolio berjenjang membantu mengasah keterampilan dari komponen UI kecil hingga arsitektur aplikasi siap produksi.',
    'Dua belas <b>Checklist Kompetensi Mahir</b> menjadi alat ukur objektif atas pemahaman teknis, aksesibilitas, keamanan, testing, dan performa.',
    'Setelah menuntaskan Capstone, uji pengetahuan Anda pada kuis akhir berisi 40 soal skenario dunia nyata Alpine.js.'
  ]
});
