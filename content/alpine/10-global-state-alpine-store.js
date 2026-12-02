/* ============================================================
   Pelajaran Alpine.js — 10: Global State dengan Alpine.store()
   (Fase 6: Global State dengan Alpine.store())
   ============================================================ */
'use strict';

window.ALPINE_LESSONS = window.ALPINE_LESSONS || [];

window.ALPINE_LESSONS.push({
  id: 'global-state-alpine-store',
  title: 'Global State dengan Alpine.store() dan Batasannya',
  chapter: 'Reusable Component & Global State',
  duration: '20 menit',
  intro: [
    'Selama state hanya dipakai di dalam satu bagian halaman (seperti status buka-tutup dropdown atau input modal), state lokal <code>x-data</code> adalah pilihan terbaik. Namun, bagaimana jika beberapa bagian halaman yang saling berjauhan — misalnya tombol toggle di navbar, sidebar di kiri, dan banner notifikasi di pojok bawah — perlu membaca dan mengubah data yang sama?',
    '<b><code>Alpine.store()</code></b> adalah mekanisme manajemen state global resmi bawaan Alpine.js. Anda cukup mendaftarkan objek store (seperti <code>theme</code>, <code>notifications</code>, atau <code>sidebar</code>) satu kali, lalu mengaksesnya dari elemen mana saja di seluruh dokumen lewat magic property <code>$store.namaStore</code> — bahkan pada elemen yang tidak berada di dalam <code>x-data</code> apa pun.',
    'Di pelajaran ini kita mempelajari pembuatan dan pengubahan store, studi kasus nyata (store tema/dark mode, store notifikasi, dan store auth UI terbatas), serta kapan harus menahan diri agar tidak menumpuk seluruh state aplikasi ke dalam store global demi kemudahan testing dan debugging.'
  ],
  objectives: [
    'Mengidentifikasi kapan state cukup lokal di x-data dan kapan membutuhkan global state Alpine.store()',
    'Membuat, membaca, dan menjalankan method pada Alpine.store() baik dari markup HTML ($store) maupun JavaScript',
    'Membangun store tema/dark mode, notifikasi global, dan informasi auth UI terbatas',
    'Menghindari over-centralization di store serta memahami dampaknya pada testing dan debugging'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Memilih Skala State: Lokal vs Reusable vs Global Store</h3><p>Memilih tempat menyimpan state menentukan seberapa mudah aplikasi dirawat saat berkembang:</p><figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 195" width="760" role="img" aria-label="Perbandingan skala state: x-data lokal, Alpine.data reusable, dan Alpine.store global">
        <rect x="16" y="18" width="228" height="158" rx="8" class="u-box"/>
        <text x="130" y="44" class="u-title">1. x-data Lokal</text>
        <text x="130" y="68" class="u-lbl" text-anchor="middle">State spesifik 1 komponen</text>
        <text x="130" y="88" class="u-lbl" text-anchor="middle">Dropdown, Accordion,</text>
        <text x="130" y="104" class="u-lbl" text-anchor="middle">Form input sementara</text>
        <text x="130" y="144" class="u-sub" text-anchor="middle">Isolasi tinggi, mudah hapus</text>

        <rect x="264" y="18" width="232" height="158" rx="8" class="u-box"/>
        <text x="380" y="44" class="u-title">2. Alpine.data() Reusable</text>
        <text x="380" y="68" class="u-lbl" text-anchor="middle">Cetak biru komponen</text>
        <text x="380" y="88" class="u-lbl" text-anchor="middle">Tiap pemakaian punya</text>
        <text x="380" y="104" class="u-lbl" text-anchor="middle">state terpisah sendiri</text>
        <text x="380" y="144" class="u-sub" text-anchor="middle">Cocok untuk UI Kit &amp; tabel</text>

        <rect x="514" y="18" width="230" height="158" rx="8" class="u-hl"/>
        <text x="629" y="44" class="u-title">3. Alpine.store() Global</text>
        <text x="629" y="68" class="u-lbl" text-anchor="middle">Satu instance bersama</text>
        <text x="629" y="88" class="u-lbl" text-anchor="middle">Tema dark mode, sidebar,</text>
        <text x="629" y="104" class="u-lbl" text-anchor="middle">toast &amp; info user UI</text>
        <text x="629" y="144" class="u-sub" text-anchor="middle">Pakai seperlunya saja!</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 10.1</b> — Tiga tingkat pengelolaan state di Alpine.js: simpan state sedekat mungkin dengan komponen yang memakainya.</figcaption></figure>`
    },
    {
      type: 'example',
      title: 'Mendaftarkan Alpine.store() untuk tema, sidebar, notifikasi, dan auth UI',
      lang: 'javascript',
      output: false,
      code: `// Daftarkan di dalam alpine:init atau sebelum Alpine.start()
document.addEventListener('alpine:init', function () {
  // 1. Store Tema (mendukung init() otomatis saat store dibuat!)
  Alpine.store('theme', {
    dark: localStorage.getItem('dark') === 'true',
    init: function () {
      document.documentElement.classList.toggle('dark', this.dark);
    },
    toggle: function () {
      this.dark = !this.dark;
      localStorage.setItem('dark', String(this.dark));
      document.documentElement.classList.toggle('dark', this.dark);
    }
  });

  // 2. Store Notifikasi Global
  Alpine.store('notif', {
    items: [],
    push: function (message, type) {
      var id = Date.now() + Math.random();
      this.items.push({ id: id, message: message, type: type || 'info' });
      setTimeout(() => {
        this.items = this.items.filter(function (n) { return n.id !== id; });
      }, 3000);
    }
  });

  // 3. Store Auth UI terbatas (hanya info non-sensitif dari server untuk tampilan)
  Alpine.store('auth', {
    userName: null,
    isLoggedIn: false,
    setUser: function (name) {
      this.userName = name;
      this.isLoggedIn = Boolean(name);
    }
  });
});`,
      explain: [
        'Sama seperti <code>Alpine.data()</code>, jika sebuah store memiliki method <code>init()</code>, Alpine langsung menjalankannya sekali saat store didaftarkan.',
        'Store <code>auth</code> di frontend hanya menyimpan data tampilan non-rahasia (seperti nama tampilan atau status login UI); validasi sesi asli tetap berada di cookie/token <code>HttpOnly</code> pada backend.',
        'Dari luar HTML (misal setelah pemanggilan API di modul JavaScript), Anda tetap bisa mengubah store via <code>Alpine.store(\'notif\').push(\'Data tersimpan!\')</code>.'
      ]
    },
    {
      type: 'example',
      title: 'Mengakses dan mengubah $store langsung dari markup HTML',
      lang: 'html',
      output: false,
      code: `<!-- Elemen cukup memakai x-data kosong atau berada di dalam x-data mana saja -->
<header x-data>
  <span>Halo, <strong x-text="$store.auth.isLoggedIn ? $store.auth.userName : 'Tamu'"></strong></span>

  <button @click="$store.theme.toggle()">
    <span x-text="$store.theme.dark ? 'Mode Terang' : 'Mode Gelap'"></span>
  </button>

  <button @click="$store.notif.push('Profil diperbarui!', 'success')">
    Simpan &amp; Notifikasi
  </button>
</header>

<!-- Daftar notifikasi global di bagian lain dokumen -->
<div x-data class="toast-stack">
  <template x-for="n in $store.notif.items" :key="n.id">
    <div class="toast" x-text="n.message"></div>
  </template>
</div>`,
      explain: [
        'Perhatikan bahwa elemen <code>&lt;header&gt;</code> tetap perlu memiliki minimal atribut <code>x-data</code> kosong agar Alpine memproses directive <code>@click</code> dan <code>x-text</code> di dalamnya.',
        '<code>$store.theme.toggle()</code> memanggil method pada store yang langsung memperbarui semua elemen lain di halaman yang membaca <code>$store.theme.dark</code>.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Mengapa Tidak Boleh Menaruh Semua State ke Store?</h3><p>Menaruh state tabel, input pencarian sementara, atau modal lokal ke dalam <code>Alpine.store()</code> justru menimbulkan tiga masalah besar:</p><ul><li><b>Hilangnya Isolasi</b>: dua komponen tabel yang memakai store yang sama akan saling menimpa filter dan halamannya.</li><li><b>Sulit Di-test &amp; Di-debug</b>: ketika puluhan komponen berbeda bebas memodifikasi satu objek global, sangat sulit melacak siapa yang mengubah nilai state tertentu (<i>action-at-a-distance</i>).</li><li><b>State Kotor Antar-Halaman/Reset</b>: komponen yang sudah dicabut oleh <code>x-if</code> tidak otomatis membersihkan state-nya bila state itu tinggal di store global.</li></ul><p>Simpan hanya state yang benar-benar lintas-komponen (tema, sidebar global, toast queue, keranjang global) di dalam <code>Alpine.store()</code>.</p>'
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: Dashboard dengan Global Store Tema, Sidebar, dan Notifikasi',
      lang: 'html',
      hint: 'Ubah tema di header, toggle sidebar, dan kirim notifikasi dari area konten untuk melihat sinkronisasi beberapa bagian UI melalui satu store global.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 10px; background: #f8fafc; color: #0f172a; transition: background .2s, color .2s; }
  body.dark { background: #0f172a; color: #f8fafc; }
  .shell { border: 1px solid #cbd5e1; border-radius: 8px; overflow: hidden; }
  .top { display: flex; justify-content: space-between; align-items: center; padding: 8px 10px; background: #e2e8f0; }
  body.dark .top { background: #1e293b; border-bottom: 1px solid #334155; }
  .main { display: flex; min-height: 120px; }
  .side { width: 130px; background: #fff; border-right: 1px solid #e2e8f0; padding: 8px; }
  body.dark .side { background: #1e293b; border-color: #334155; }
  .content { flex: 1; padding: 10px; background: #fff; }
  body.dark .content { background: #0f172a; }
  button { padding: 5px 8px; border-radius: 6px; border: 1px solid #cbd5e1; background: #fff; cursor: pointer; font-size: 11.5px; font-weight: 600; }
  button.pri { background: #0284c7; border-color: #0284c7; color: #fff; }
  .notifs { margin-top: 8px; display: flex; flex-direction: column; gap: 4px; }
  .nitem { background: #0284c7; color: #fff; padding: 5px 8px; border-radius: 5px; font-size: 12px; }
</style>
</head>
<body>
<div class="shell">
  <div class="top">
    <button id="tog-side">Toggle Sidebar ($store.ui)</button>
    <b>Dashboard</b>
    <button id="tog-dark">Mode Gelap ($store.theme)</button>
  </div>
  <div class="main">
    <div id="side" class="side"><b>Sidebar</b><br><small>Menu 1<br>Menu 2</small></div>
    <div class="content">
      <button id="push-n" class="pri">Kirim Toast ($store.notif.push)</button>
      <div class="notifs" id="nlist"></div>
    </div>
  </div>
</div>
<script>
  var store = { dark: false, sidebarOpen: true, notifs: [] };
  function render() {
    document.body.className = store.dark ? 'dark' : '';
    document.getElementById('tog-dark').textContent = store.dark ? 'Mode Terang ($store.theme)' : 'Mode Gelap ($store.theme)';
    document.getElementById('side').style.display = store.sidebarOpen ? 'block' : 'none';
    var html = '';
    for (var i = 0; i < store.notifs.length; i++) {
      html += '<div class="nitem">' + store.notifs[i].msg + '</div>';
    }
    document.getElementById('nlist').innerHTML = html || '<small style="opacity:.7">Belum ada notifikasi global.</small>';
  }
  document.getElementById('tog-dark').onclick = function () { store.dark = !store.dark; render(); };
  document.getElementById('tog-side').onclick = function () { store.sidebarOpen = !store.sidebarOpen; render(); };
  document.getElementById('push-n').onclick = function () {
    var id = Date.now() + Math.random();
    store.notifs.push({ id: id, msg: 'Aksi tersimpan pada ' + new Date().toLocaleTimeString() });
    render();
    setTimeout(function () {
      store.notifs = store.notifs.filter(function (x) { return x.id !== id; });
      render();
    }, 2500);
  };
  render();
</script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Akses Store dari JavaScript Biasa via Alpine.store("nama")',
      text: '<p>Selain melalui <code>$store.notif</code> di dalam HTML, modul API atau event handler JavaScript biasa di luar komponen juga bisa memanggil <code>Alpine.store(\'notif\').push(\'Koneksi pulih\')</code> kapan saja setelah Alpine diinisialisasi. Ini sangat praktis untuk memicu toast notifikasi dari lapisan service HTTP.</p>'
    },
    {
      type: 'warn',
      title: 'Jangan Lupa x-data pada Elemen Pembungkus saat Memakai $store',
      text: '<p>Walaupun store bersifat global, Alpine hanya memindai directive (<code>x-text</code>, <code>@click</code>, <code>x-show</code>) yang berada di dalam pohon DOM elemen bertanda <code>x-data</code>. Jika Anda meletakkan <code>&lt;button @click="$store.theme.toggle()"&gt;</code> di luar komponen <code>x-data</code> mana pun, tombol tersebut tidak akan bereaksi — tambahkan minimal atribut <code>x-data</code> kosong pada elemen tersebut atau induknya.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Alpine.store()', 'API global Alpine untuk membuat dan mengakses state reaktif tunggal yang dibagikan lintas komponen.'],
        ['$store', 'Magic property di markup HTML untuk membaca properti dan memanggil method dari store yang terdaftar.'],
        ['Store init()', 'Method opsional pada objek store yang langsung dijalankan sekali ketika store pertama kali didaftarkan.'],
        ['Over-Centralization', 'Anti-pattern menumpuk seluruh state lokal komponen ke dalam store global sehingga merusak isolasi.'],
        ['Auth UI State', 'Informasi tampilan non-rahasia (seperti nama pengguna atau status login UI) yang dipakai menyelaraskan header/menu.'],
        ['Global Toast Queue', 'Antrean notifikasi terpusat di dalam store agar komponen mana pun dapat memicu pesan toast.'],
        ['x-data Kosong', 'Atribut x-data tanpa nilai pada elemen agar Alpine memproses directive ($store, @click) di dalamnya.'],
        ['Action-at-a-Distance', 'Kesulitan melacak asal bug ketika terlalu banyak komponen bebas memodifikasi state global yang sama.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat proyek mini <b>Dashboard Layout</b> dengan dua store global: <code>Alpine.store(\'theme\', ...)</code> (menyimpan preferensi dark mode ke <code>localStorage</code>) dan <code>Alpine.store(\'sidebar\', { open: true, toggle() { ... } })</code>.</li><li>Tambahkan <code>Alpine.store(\'notifications\', ...)</code> yang menampung daftar pesan notifikasi serta tombol "Simpan Pengaturan" di dalam konten yang memanggil <code>$store.notifications.push(...)</code>.</li><li>Pastikan state form di dalam halaman pengaturan tetap berada di <code>x-data</code> lokal komponen, bukan masuk ke store global.</li><li><b>Checkpoint:</b> pembaca mampu merancang dan memakai <code>Alpine.store()</code> untuk kebutuhan lintas komponen, memanggilnya dari HTML maupun JS, serta menjaga porsi store tetap proporsional.</li></ol>'
    }
  ],
  recap: [
    '<code>Alpine.store()</code> menyediakan state global reaktif yang diakses dari markup lewat <code>$store.nama</code> dan dari JS lewat <code>Alpine.store(\'nama\')</code>.',
    'Store cocok untuk kebutuhan lintas-komponen seperti tema/dark mode, status sidebar global, antrean notifikasi, dan status UI auth non-sensitif.',
    'Elemen yang memakai <code>$store</code> di HTML tetap harus berada di dalam elemen ber-<code>x-data</code> (boleh <code>x-data</code> kosong).',
    'Hindari memasukkan seluruh state aplikasi ke store; pertahankan state lokal di <code>x-data</code> / <code>Alpine.data()</code> demi kemudahan testing dan isolasi.'
  ]
});
