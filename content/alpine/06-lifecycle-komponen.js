/* ============================================================
   Pelajaran Alpine.js — 06: Lifecycle Komponen (init, destroy, x-init)
   (Fase 3: Reaktivitas & Lifecycle — Bagian 2)
   ============================================================ */
'use strict';

window.ALPINE_LESSONS = window.ALPINE_LESSONS || [];

window.ALPINE_LESSONS.push({
  id: 'lifecycle-komponen',
  title: 'Lifecycle Komponen (init, destroy, x-init) dan Cleanup',
  chapter: 'Reaktivitas & Lifecycle',
  duration: '18 menit',
  intro: [
    'Komponen antarmuka yang matang sering kali berinteraksi dengan sumber daya di luar dirinya — seperti menjalankan interval waktu (<code>setInterval</code>), mendaftarkan listener global pada <code>window</code>, membuka koneksi <code>WebSocket</code>, atau menginisialisasi library pihak ketiga (seperti grafik atau peta). Tanpa manajemen siklus hidup (<i>lifecycle</i>) yang disiplin, komponen yang hilang dari DOM via <code>x-if</code> atau navigasi parsial dapat meninggalkan kebocoran memori (<i>memory leak</i>).',
    'Alpine.js menyediakan kait lifecycle yang sangat ringkas: method otomatis <code>init()</code> di dalam objek komponen, directive <code>x-init</code> pada elemen HTML, serta method otomatis <code>destroy()</code> (diperkenalkan di Alpine 3.13+) yang dipanggil tepat saat elemen komponen dihapus dari DOM.',
    'Di pelajaran ini kita membedah urutan eksekusi <code>init()</code> vs <code>x-init</code>, pola pembersihan event listener dan timer lewat <code>destroy()</code>, cara mencegah inisialisasi serta side effect ganda, lalu menutup Fase 3 dengan latihan komponen pencarian ber-debounce, watcher, dan fokus otomatis.'
  ],
  objectives: [
    'Membedakan peran dan urutan eksekusi antara method init() dan directive x-init',
    'Membersihkan timer, observer, dan event listener global menggunakan method destroy()',
    'Mencegah inisialisasi ganda dan side effect berulang saat komponen dirender ulang',
    'Membangun komponen Search lengkap dengan debounce, $watch, dan fokus otomatis $nextTick'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Urutan Lifecycle: <code>init()</code>, <code>x-init</code>, dan <code>destroy()</code></h3><p>Saat Alpine memproses elemen ber-atribut <code>x-data</code>, urutan langkah yang terjadi adalah:</p><ol><li>Alpine mengevaluasi objek dari <code>x-data</code> dan membungkusnya dengan reaktivitas <code>Proxy</code>.</li><li>Jika objek tersebut memiliki method bernama <b><code>init()</code></b>, Alpine langsung menjalankannya otomatis (tanpa perlu menulis <code>x-init="init()"</code>!).</li><li>Jika elemen juga memiliki atribut <b><code>x-init</code></b>, ekspresi di dalamnya dieksekusi tepat setelahnya. (Anda bisa juga memakai <code>x-init</code> di elemen anak non-<code>x-data</code> untuk menjalankan kode saat elemen anak itu dipasang).</li><li>Ketika elemen komponen dihapus dari DOM (misalnya oleh <code>&lt;template x-if="false"&gt;</code>, swap HTMX, atau <code>element.remove()</code>), Alpine memanggil method <b><code>destroy()</code></b> milik objek tersebut jika tersedia.</li></ol>'
    },
    {
      type: 'example',
      title: 'Mengelola timer dan listener window dengan init() serta membersihkannya di destroy()',
      lang: 'html',
      output: false,
      code: `<script>
  document.addEventListener('alpine:init', function () {
    Alpine.data('liveClock', function () {
      return {
        timeText: '',
        timerId: null,
        onResizeHandler: null,
        width: window.innerWidth,

        init() {
          // 1. Jalankan timer berkala dan simpan ID-nya untuk dibersihkan nanti
          this.updateTime();
          this.timerId = setInterval(() => this.updateTime(), 1000);

          // 2. Simpan referensi handler agar removeEventListener bekerja tepat
          this.onResizeHandler = () => { this.width = window.innerWidth; };
          window.addEventListener('resize', this.onResizeHandler);
        },

        updateTime() {
          this.timeText = new Date().toLocaleTimeString('id-ID');
        },

        destroy() {
          // Wajib bersihkan resource saat komponen dicabut oleh x-if / DOM removal!
          if (this.timerId) clearInterval(this.timerId);
          if (this.onResizeHandler) {
            window.removeEventListener('resize', this.onResizeHandler);
          }
          console.log('liveClock dibersihkan tanpa memory leak.');
        }
      };
    });
  });
</script>

<div x-data="{ showClock: true }">
  <button @click="showClock = !showClock">Toggle Jam</button>
  <template x-if="showClock">
    <div x-data="liveClock">
      <strong x-text="timeText"></strong> (Lebar layar: <span x-text="width"></span>px)
    </div>
  </template>
</div>`,
      explain: [
        'Menyimpan referensi fungsi <code>this.onResizeHandler</code> di state sangat krusial: jika Anda menulis fungsi anonim baru di <code>removeEventListener</code>, listener lama tidak akan pernah terhapus.',
        'Setiap kali <code>showClock</code> diubah menjadi <code>false</code>, <code>&lt;template x-if&gt;</code> mencabut elemen jam dan Alpine otomatis memanggil <code>destroy()</code> sehingga interval dan listener ikut berhenti.',
        'Gunakan method <code>init()</code> di objek komponen untuk logika inisialisasi terstruktur, dan simpan <code>x-init</code> hanya untuk ekspresi satu baris sederhana di markup.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Mencegah Inisialisasi &amp; Side Effect Ganda</h3><p>Ada dua skenario jebakan yang sering menimbulkan inisialisasi ganda di proyek nyata:</p><ul><li><b>Menulis <code>x-data="myComp()" x-init="init()"</code></b>: karena Alpine otomatis memanggil <code>init()</code> di dalam <code>x-data</code>, menulis <code>x-init="init()"</code> lagi membuat fungsi <code>init()</code> berjalan <b>dua kali berturut-turut</b>!</li><li><b>Memasang library eksternal pada elemen yang mungkin di-init ulang</b>: jika Anda membungkus library seperti Chart.js atau Flatpickr di dalam komponen Alpine, simpan instance library (misal <code>this.chart = new Chart(...)</code>) dan panggil <code>this.chart.destroy()</code> di dalam <code>destroy()</code> komponen.</li></ul>'
    },
    {
      type: 'example',
      title: 'Latihan Terpadu Fase 3: Search dengan Debounce, Watcher, dan Fokus Otomatis',
      lang: 'html',
      output: false,
      code: `<div x-data="{
  open: false,
  query: '',
  results: ['Alpine.js Dasar', 'Magic Properties', 'Lifecycle init & destroy'],
  filtered: [],
  init() {
    this.filtered = this.results;
    this.$watch('query', (val) => {
      var q = val.toLowerCase().trim();
      this.filtered = this.results.filter(function (item) {
        return item.toLowerCase().indexOf(q) !== -1;
      });
    });
  },
  toggleSearch() {
    this.open = !this.open;
    if (this.open) {
      this.$nextTick(() => this.$refs.qInput.focus());
    }
  }
}">
  <button @click="toggleSearch()">Cari Materi</button>
  <div x-show="open">
    <input x-ref="qInput"
           type="search"
           x-model.debounce.300ms="query"
           placeholder="Ketik kata kunci...">
    <ul>
      <template x-for="item in filtered" :key="item">
        <li x-text="item"></li>
      </template>
    </ul>
  </div>
</div>`,
      explain: [
        '<code>init()</code> menyalin nilai awal ke <code>filtered</code> dan mendaftarkan <code>$watch(\'query\', ...)</code> cukup satu kali.',
        '<code>x-model.debounce.300ms</code> meredam perubahan <code>query</code> sehingga callback <code>$watch</code> hanya berjalan 300ms setelah pengguna berhenti mengetik.',
        '<code>$nextTick</code> memastikan <code>$refs.qInput.focus()</code> baru dipanggil sesudah elemen pencarian berubah menjadi tampil.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: pantau siklus init() -> aktif -> destroy() dan cleanup timer',
      lang: 'html',
      hint: 'Klik Pasang/Cabut Komponen Jam berulang kali dan amati di panel log bahwa timer sebelumnya selalu dihentikan oleh destroy() sehingga tidak ada tick ganda.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  .bar { display: flex; gap: 8px; margin-bottom: 10px; align-items: center; }
  button { padding: 7px 11px; border-radius: 6px; border: 1px solid #cbd5e1; background: #fff; cursor: pointer; font-size: 12px; font-weight: 600; }
  button.pri { background: #0284c7; border-color: #0284c7; color: #fff; }
  .box { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; margin-bottom: 8px; min-height: 36px; }
  .log { background: #0f172a; color: #7dd3fc; padding: 8px 10px; border-radius: 8px; font-family: ui-monospace, monospace; font-size: 11.5px; min-height: 100px; white-space: pre-wrap; }
</style>
</head>
<body>
<div class="bar">
  <button id="tog" class="pri">Cabut Komponen (x-if = false)</button>
  <span>Timer Aktif di Memori: <b id="t-count">1</b></span>
</div>
<div class="box" id="host"></div>
<div class="log" id="log"></div>
<script>
  var mounted = true;
  var timerId = null;
  var activeTimers = 0;

  function addLog(msg) {
    var l = document.getElementById('log');
    l.textContent = msg + '\n' + l.textContent;
  }

  function mountClock() {
    activeTimers++;
    document.getElementById('t-count').textContent = activeTimers;
    addLog('[init()] Komponen dipasang -> setInterval dimulai.');
    function tick() {
      var now = new Date().toLocaleTimeString();
      document.getElementById('host').innerHTML = '<b>Jam Live Aktif:</b> ' + now;
    }
    tick();
    timerId = setInterval(tick, 1000);
  }

  function destroyClock() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
      activeTimers--;
    }
    document.getElementById('t-count').textContent = activeTimers;
    document.getElementById('host').innerHTML = '<em>Komponen dicabut oleh &lt;template x-if="false"&gt;.</em>';
    addLog('[destroy()] clearInterval dipanggil -> 0 memory leak!');
  }

  document.getElementById('tog').onclick = function () {
    mounted = !mounted;
    if (mounted) {
      mountClock();
      this.textContent = 'Cabut Komponen (x-if = false)';
    } else {
      destroyClock();
      this.textContent = 'Pasang Komponen (x-if = true)';
    }
  };
  mountClock();
</script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Gunakan Modifier Deklaratif .window untuk Listener Sederhana',
      text: '<p>Jika Anda hanya perlu mendengarkan event global seperti Escape atau Scroll pada <code>window</code> di dalam satu komponen, sering kali Anda tidak perlu menulis <code>window.addEventListener</code> manual di <code>init()</code> dan membersihkannya di <code>destroy()</code>. Menulis <code>@keydown.escape.window="open = false"</code> pada elemen komponen sudah otomatis dibersihkan oleh Alpine saat elemen tersebut dicabut dari DOM.</p>'
    },
    {
      type: 'warn',
      title: 'Jangan Panggil init() Lagi di Dalam x-init',
      text: '<p>Mengingat Alpine otomatis mengeksekusi method <code>init()</code> milik objek <code>x-data</code> saat komponen dipasang, menambahkan <code>x-init="init()"</code> di atribut HTML akan menjalankan fungsi tersebut dua kali — berisiko menggandakan request API awal, menggandakan <code>setInterval</code>, atau mendaftarkan dua watcher identik.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['init()', 'Method lifecycle otomatis pada objek komponen Alpine yang dipanggil tepat satu kali saat komponen dipasang.'],
        ['destroy()', 'Method lifecycle otomatis yang dipanggil Alpine ketika elemen komponen dihapus dari pohon DOM.'],
        ['x-init', 'Directive HTML yang mengeksekusi ekspresi saat elemen selesai diinisialisasi Alpine.'],
        ['Cleanup', 'Proses menghentikan timer, observer, koneksi, atau event listener eksternal agar tidak meninggalkan kebocoran memori.'],
        ['Memory Leak', 'Kondisi resource/listener terus berjalan di memori meski komponen UI-nya sudah dihapus dari halaman.'],
        ['Side Effect Ganda', 'Bug ketika efek samping seperti fetch atau interval tereksekusi lebih dari sekali akibat kesalahan pemanggilan init.'],
        ['Event Reference', 'Menyimpan fungsi callback ke properti agar bisa dilepas dengan tepat oleh removeEventListener saat destroy().'],
        ['Auto Cleanup', 'Pembersihan otomatis oleh Alpine terhadap directive seperti @keydown.window atau $watch ketika elemen dicabut.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat komponen penghitung mundur (<i>countdown timer</i>) di dalam <code>&lt;template x-if&gt;</code> yang memulai <code>setInterval</code> di <code>init()</code> dan menghentikannya lewat <code>clearInterval</code> di <code>destroy()</code>.</li><li>Pastikan saat tombol Toggle ditekan berkali-kali, tidak pernah ada dua interval berjalan bersamaan.</li><li>Bangun komponen <b>Live Search Widget</b> sesuai target latihan Fase 3: gunakan <code>x-model.debounce.300ms</code>, <code>$watch</code> untuk memfilter daftar, serta tombol pintasan (<code>Ctrl+K</code> / klik tombol) yang membuka kolom dan memfokuskan input via <code>$nextTick</code> + <code>$refs</code>.</li><li><b>Checkpoint:</b> pembaca memahami perbedaan <code>init()</code> dan <code>x-init</code>, disiplin membersihkan resource lewat <code>destroy()</code>, mencegah inisialisasi ganda, dan siap membangun UI interaktif penuh di Fase 4.</li></ol>'
    }
  ],
  recap: [
    'Method <code>init()</code> pada objek komponen dijalankan otomatis oleh Alpine saat komponen dibuat — jangan memanggilnya ulang di <code>x-init</code>.',
    'Method <code>destroy()</code> menjadi tempat standar membersihkan <code>setInterval</code>, <code>AbortController</code>, library chart/datepicker, dan <code>window.addEventListener</code>.',
    'Directive bawaan Alpine seperti <code>@keydown.window</code> dan <code>$watch</code> otomatis dibersihkan saat elemen keluar dari DOM.',
    'Menggabungkan <code>init()</code>, <code>$watch</code>, <code>x-model.debounce</code>, dan <code>$nextTick</code> menghasilkan komponen Search responsif yang bebas kebocoran memori.'
  ]
});
