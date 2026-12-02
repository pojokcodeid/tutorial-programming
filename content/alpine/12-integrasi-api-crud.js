/* ============================================================
   Pelajaran Alpine.js — 12: Integrasi REST API, CRUD, dan API Service Layer
   (Fase 8: Integrasi API dan Backend)
   ============================================================ */
'use strict';

window.ALPINE_LESSONS = window.ALPINE_LESSONS || [];

window.ALPINE_LESSONS.push({
  id: 'integrasi-api-crud',
  title: 'Integrasi REST API, AbortController, CRUD, dan API Service Layer',
  chapter: 'Form Kompleks & Integrasi API',
  duration: '25 menit',
  intro: [
    'Aplikasi interaktif modern hampir selalu berkomunikasi dengan backend melalui REST API berbasis JSON menggunakan <code>fetch()</code> dan <code>async/await</code>. Namun menulis <code>fetch()</code> sembarangan di dalam handler tombol cepat memunculkan masalah klasik: lupa mengecek status HTTP non-2xx (karena <code>fetch</code> tidak melempar error untuk status 404/500!), tidak ada indikator <i>loading/empty/error</i>, hingga <i>race condition</i> saat pengguna mengetik di kotak pencarian.',
    'Dalam pelajaran ini kita menerapkan pola request yang tangguh dengan blok <code>try/catch/finally</code>, membatalkan request pencarian sebelumnya memakai <b><code>AbortController</code></b>, serta membangun alur <b>CRUD lengkap</b> (<code>GET</code>, <code>POST</code>, <code>PUT/PATCH</code>, <code>DELETE</code> dengan konfirmasi, filter, sorting, pagination, dan <i>optimistic update + rollback</i>).',
    'Terakhir, kita merapikan arsitektur kode dengan memisahkan fungsi pemanggil API ke dalam <b>API Service Layer</b> tersendiri sehingga komponen <code>Alpine.data()</code> tetap fokus pada state tampilan dan bebas dari duplikasi konfigurasi URL maupun header.'
  ],
  objectives: [
    'Mengelola empat status UI API (loading, error, success, empty) dengan try/catch/finally dan cek res.ok',
    'Menggunakan AbortController bersama debounce untuk membatalkan request lama dan mencegah race condition',
    'Mengimplementasikan CRUD RESTful lengkap, filter/sort/pagination, serta optimistic update dengan rollback',
    'Memisahkan pemanggilan fetch ke API Service Layer terpusat dan bebas duplikasi di luar komponen Alpine'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Arsitektur Request API yang Bersih &amp; Anti Race Condition</h3><p>Jangan memanggil <code>fetch()</code> lengkap dengan URL dasar, header JSON, dan pengecekan <code>!res.ok</code> berulang-ulang di dalam komponen Alpine. Pisahkan ke modul <code>apiClient.js</code> dan kembalikan hanya hasil bersih ke komponen:</p><figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 195" width="760" role="img" aria-label="Arsitektur Alpine.data, AbortController, dan API Service Layer">
        <rect x="16" y="34" width="215" height="124" rx="8" class="u-box"/>
        <text x="123" y="62" class="u-title">Komponen Alpine.data</text>
        <text x="123" y="84" class="u-lbl" text-anchor="middle">State: loading, error, items</text>
        <text x="123" y="102" class="u-lbl" text-anchor="middle">Debounce + AbortController</text>
        <text x="123" y="120" class="u-lbl" text-anchor="middle">try / catch / finally</text>

        <line x1="235" y1="96" x2="279" y2="96" class="u-line" marker-end="url(#u-arrow)"/>

        <rect x="283" y="34" width="215" height="124" rx="8" class="u-hl"/>
        <text x="390" y="62" class="u-title">API Service Layer</text>
        <text x="390" y="84" class="u-lbl" text-anchor="middle">Base URL &amp; JSON headers</text>
        <text x="390" y="102" class="u-lbl" text-anchor="middle">Cek res.ok (tangkap 4xx/5xx)</text>
        <text x="390" y="120" class="u-lbl" text-anchor="middle">productsApi.list / remove</text>

        <line x1="502" y1="96" x2="546" y2="96" class="u-line" marker-end="url(#u-arrow)"/>

        <rect x="550" y="34" width="194" height="124" rx="8" class="u-box"/>
        <text x="647" y="62" class="u-title">REST API Backend</text>
        <text x="647" y="84" class="u-lbl" text-anchor="middle">GET / POST / PATCH / DELETE</text>
        <text x="647" y="102" class="u-lbl" text-anchor="middle">Validasi &amp; Auth Server</text>
        <text x="647" y="120" class="u-lbl" text-anchor="middle">Balas JSON + Status HTTP</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 12.1</b> — Memisahkan <i>API Service Layer</i> menjaga komponen Alpine tetap ringkas dan memudahkan penggantian endpoint maupun pengujian.</figcaption></figure>`
    },
    {
      type: 'example',
      title: 'Membuat API Client Helper terpisah (apiClient.js)',
      lang: 'javascript',
      output: false,
      code: `// src/services/apiClient.js
var BASE_URL = 'https://api.contoh.test/v1';

export async function apiRequest(path, options) {
  var cfg = Object.assign({ headers: {} }, options || {});
  cfg.headers = Object.assign({ 'Content-Type': 'application/json', Accept: 'application/json' }, cfg.headers);

  var res = await fetch(BASE_URL + path, cfg);
  var data = res.status === 204 ? null : await res.json().catch(function () { return null; });

  if (!res.ok) {
    var msg = (data && data.message) ? data.message : ('HTTP Error ' + res.status);
    var err = new Error(msg);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

export var tasksApi = {
  list: function (q, page, signal) {
    var params = new URLSearchParams({ q: q || '', page: String(page || 1) });
    return apiRequest('/tasks?' + params.toString(), { signal: signal });
  },
  create: function (payload) {
    return apiRequest('/tasks', { method: 'POST', body: JSON.stringify(payload) });
  },
  toggle: function (id, done) {
    return apiRequest('/tasks/' + id, { method: 'PATCH', body: JSON.stringify({ done: done }) });
  },
  remove: function (id) {
    return apiRequest('/tasks/' + id, { method: 'DELETE' });
  }
};`,
      explain: [
        '<code>fetch()</code> tidak menolak Promise untuk status <code>404</code> atau <code>500</code>; pemeriksaan <code>if (!res.ok) throw err</code> di satu tempat memastikan semua error HTTP masuk ke blok <code>catch</code> komponen.',
        'Menangani status <code>204 No Content</code> mencegah error parsing <code>res.json()</code> pada respons kosong seperti <code>DELETE</code>.',
        'Meneruskan opsi <code>signal</code> dari <code>AbortController</code> memungkinkan pemanggilan pencarian membatalkan request sebelumnya yang belum selesai.'
      ]
    },
    {
      type: 'example',
      title: 'Komponen CRUD Alpine.data() dengan AbortController & Optimistic Update + Rollback',
      lang: 'javascript',
      output: false,
      code: `// src/components/taskManager.js
import { tasksApi } from '../services/apiClient.js';

export function taskManager() {
  return {
    items: [],
    query: '',
    page: 1,
    loading: false,
    error: '',
    controller: null,

    init: function () {
      this.fetchTasks();
      this.$watch('query', () => {
        this.page = 1;
        this.fetchTasks();
      });
    },

    fetchTasks: async function () {
      // Batalkan request pencarian sebelumnya agar tidak terjadi race condition
      if (this.controller) this.controller.abort();
      this.controller = new AbortController();

      this.loading = true;
      this.error = '';
      try {
        var res = await tasksApi.list(this.query, this.page, this.controller.signal);
        this.items = res.data || [];
      } catch (err) {
        if (err.name === 'AbortError') return; // Abaikan karena sengaja dibatalkan
        this.error = err.message || 'Gagal memuat data.';
      } finally {
        this.loading = false;
      }
    },

    // Optimistic update + rollback jika request PATCH gagal
    toggleTask: async function (task) {
      var prev = task.done;
      task.done = !prev;
      try {
        await tasksApi.toggle(task.id, task.done);
      } catch (err) {
        task.done = prev; // Rollback ke nilai semula bila server gagal!
        this.error = 'Gagal memperbarui status: ' + err.message;
      }
    },

    deleteTask: async function (id) {
      if (!confirm('Hapus tugas ini secara permanen?')) return;
      try {
        await tasksApi.remove(id);
        this.items = this.items.filter(function (t) { return t.id !== id; });
      } catch (err) {
        this.error = 'Gagal menghapus: ' + err.message;
      }
    },

    destroy: function () {
      if (this.controller) this.controller.abort();
    }
  };
}`,
      explain: [
        'Memeriksa <code>if (err.name === \'AbortError\') return;</code> wajib dilakukan agar pembatalan request lama tidak memunculkan pesan error palsu ke pengguna.',
        'Pada <code>toggleTask</code>, UI berubah seketika (<i>optimistic update</i>) agar terasa instan, namun bila backend gagal atau error 500, blok <code>catch</code> segera melakukan <i>rollback</i> ke <code>prev</code>.',
        'Menambahkan <code>this.controller.abort()</code> di <code>destroy()</code> mencegah pembaruan state setelah komponen ditutup.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: uji State Loading/Error/Empty, AbortController, & Optimistic Rollback',
      lang: 'html',
      hint: 'Ketik kata kunci cepat untuk melihat request lama dibatalkan (AbortController), uji Simulasi API Gagal untuk melihat rollback optimistic update, dan coba hapus item.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  .bar { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; margin-bottom: 8px; }
  input[type=search] { flex: 1; min-width: 150px; padding: 6px 8px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 12px; }
  button { padding: 5px 9px; border-radius: 6px; border: 1px solid #cbd5e1; background: #fff; cursor: pointer; font-size: 12px; font-weight: 600; }
  .row { display: flex; align-items: center; gap: 8px; background: #fff; border: 1px solid #e2e8f0; border-radius: 6px; padding: 6px 9px; margin-bottom: 5px; }
  .done { text-decoration: line-through; color: #64748b; }
  .err { background: #fef2f2; border: 1px solid #fecaca; color: #b91c1c; padding: 6px 8px; border-radius: 6px; margin-bottom: 8px; display: none; font-size: 12px; }
  .log { background: #0f172a; color: #7dd3fc; padding: 8px; border-radius: 6px; font-family: ui-monospace, monospace; font-size: 11.5px; margin-top: 8px; min-height: 55px; white-space: pre-wrap; }
</style>
</head>
<body>
<div class="bar">
  <input id="q" type="search" placeholder="Cari tugas (uji AbortController)...">
  <label style="font-size:12px;"><input id="fail-mode" type="checkbox"> Simulasi API Gagal (Rollback)</label>
</div>
<div id="err" class="err"></div>
<div id="list"></div>
<div class="log" id="log">API Client siap...</div>
<script>
  var db = [
    { id: 1, title: 'Bangun apiClient.js', done: true },
    { id: 2, title: 'Terapkan AbortController', done: false },
    { id: 3, title: 'Uji Optimistic Rollback', done: false }
  ];
  var activeReq = 0;

  function log(m) { document.getElementById('log').textContent = m + '\n' + document.getElementById('log').textContent; }

  function render(items, loading) {
    var box = document.getElementById('list');
    if (loading) { box.innerHTML = '<em>Loading data dari API...</em>'; return; }
    if (!items.length) { box.innerHTML = '<em>Empty state: tidak ada data cocok.</em>'; return; }
    var html = '';
    items.forEach(function (t) {
      html += '<div class="row"><input type="checkbox" data-tog="' + t.id + '" ' + (t.done ? 'checked' : '') + '>' +
        '<span style="flex:1" class="' + (t.done ? 'done' : '') + '">' + t.title + '</span>' +
        '<button data-del="' + t.id + '">Hapus</button></div>';
    });
    box.innerHTML = html;
    box.querySelectorAll('[data-tog]').forEach(function (cb) {
      cb.onchange = function () {
        var id = Number(this.getAttribute('data-tog'));
        var item = db.filter(function (x) { return x.id === id; })[0];
        var prev = item.done;
        item.done = !prev; // Optimistic
        render(filterLocal(), false);
        log('PATCH /tasks/' + id + ' (optimistic done=' + item.done + ')...');
        setTimeout(function () {
          if (document.getElementById('fail-mode').checked) {
            item.done = prev; // Rollback!
            document.getElementById('err').style.display = 'block';
            document.getElementById('err').textContent = 'HTTP 500: Gagal update! Status dikembalikan (rollback).';
            log('ROLLBACK /tasks/' + id + ' kembali ke done=' + prev);
            render(filterLocal(), false);
          } else {
            document.getElementById('err').style.display = 'none';
            log('HTTP 200 OK: /tasks/' + id + ' tersimpan.');
          }
        }, 450);
      };
    });
    box.querySelectorAll('[data-del]').forEach(function (b) {
      b.onclick = function () {
        var id = Number(this.getAttribute('data-del'));
        if (!confirm('Hapus item #' + id + '?')) return;
        db = db.filter(function (x) { return x.id !== id; });
        log('DELETE /tasks/' + id + ' -> 204 No Content');
        render(filterLocal(), false);
      };
    });
  }

  function filterLocal() {
    var q = document.getElementById('q').value.toLowerCase();
    return db.filter(function (x) { return !q || x.title.toLowerCase().indexOf(q) !== -1; });
  }

  document.getElementById('q').oninput = function () {
    activeReq++;
    var myReq = activeReq;
    if (myReq > 1) log('[AbortController] Request #' + (myReq - 1) + ' dibatalkan!');
    render([], true);
    setTimeout(function () {
      if (myReq !== activeReq) return;
      log('GET /tasks?q=' + encodeURIComponent(document.getElementById('q').value) + ' -> 200 OK');
      render(filterLocal(), false);
    }, 400);
  };
  render(db, false);
</script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Pilih Pagination Server-Side untuk Dataset Ratusan Hingga Ribuan Baris',
      text: '<p>Jika total data masih di bawah ~100 baris, mengambil sekali lalu memfilter/pagination di sisi klien (<i>client-side</i>) terasa sangat cepat. Namun begitu data bisa tumbuh menjadi ratusan atau ribuan baris, selalu kirim parameter <code>?page=...&amp;limit=20&amp;sort=...&amp;q=...</code> ke REST API (<i>server-side pagination</i>) agar browser tidak kewalahan.</p>'
    },
    {
      type: 'warn',
      title: 'Jangan Pernah Menaruh API Key Rahasia atau Token Admin di File Service Frontend',
      text: '<p>Seluruh kode di <code>apiClient.js</code> dikirim ke browser pengguna dan dapat dibuka kapan saja melalui tab Sources di DevTools. Jangan pernah menaruh <i>secret key</i> pihak ketiga atau <i>master token</i> di variabel JavaScript frontend — simpan rahasia hanya di backend proxy dan gunakan sesi/cookie <code>HttpOnly</code> atau token user berbatas hak akses.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['res.ok', 'Properti boolean pada objek Response milik fetch() yang bernilai true hanya untuk status HTTP 200–299.'],
        ['AbortController', 'Web API untuk membatalkan permintaan fetch() yang masih menggantung guna mencegah race condition.'],
        ['AbortError', 'Tipe error yang dilempar fetch() saat dibatalkan oleh AbortController (harus diabaikan agar tidak tampil sebagai error).'],
        ['Optimistic Update', 'Memperbarui tampilan UI seketika sebelum respons API datang agar terasa instan, disertai rollback jika gagal.'],
        ['Rollback', 'Mengembalikan state UI ke kondisi sebelum mutasi apabila request API backend mengembalikan error.'],
        ['API Service Layer', 'Modul JavaScript terpisah yang membungkus base URL, header, dan penanganan error fetch di luar komponen UI.'],
        ['Empat Status UI API', 'Kondisi loading, error, success (berisi data), dan empty state yang wajib ditangani pada setiap pemanggilan data.'],
        ['Server-Side Pagination', 'Pembagian halaman, filter, dan pengurutan yang dikerjakan oleh query database di backend.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat modul <code>apiClient.js</code> yang membungkus <code>fetch()</code> dengan pemeriksaan <code>!res.ok</code>, parsing JSON aman untuk status <code>204</code>, dan dukungan <code>AbortController</code>.</li><li>Bangun aplikasi <b>CRUD Manajemen Tugas</b> memakai <code>Alpine.data()</code> yang mendukung Search ber-debounce, Filter status, Pagination, Tambah (<code>POST</code>), Toggle selesai dengan <i>optimistic update + rollback</i> (<code>PATCH</code>), dan Hapus dengan konfirmasi (<code>DELETE</code>).</li><li>Pastikan UI selalu menampilkan keempat kondisi secara jelas: skeleton/spinner saat <code>loading</code>, pesan ramah saat <code>error</code>, daftar saat berhasil, dan pesan kosong saat <code>items.length === 0</code>.</li><li><b>Checkpoint:</b> pembaca mampu merancang integrasi REST API berbasis <code>async/await</code> yang tahan race condition, bebas duplikasi kode berkat API service terpisah, serta tangguh menghadapi error jaringan.</li></ol>'
    }
  ],
  recap: [
    'Selalu tangani empat status UI (<code>loading</code>, <code>error</code>, <code>success</code>, <code>empty</code>) dan cek <code>if (!res.ok)</code> di dalam blok <code>try/catch/finally</code>.',
    'Kombinasikan <code>debounce</code> dengan <code>AbortController</code> pada fitur pencarian agar respons request lama tidak menimpa hasil terbaru.',
    'Gunakan <i>optimistic update</i> dengan mekanisme <i>rollback</i> pada aksi cepat seperti toggle selesai atau tombol suka.',
    'Pisahkan fungsi <code>fetch()</code> ke modul <b>API Service Layer</b> terpisah agar komponen Alpine tetap bersih dan tidak membocorkan secret apa pun.'
  ]
});
