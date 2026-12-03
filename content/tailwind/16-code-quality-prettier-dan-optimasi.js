/* ============================================================
   Pelajaran Tailwind CSS — 16: Code Quality: Prettier Sorting, Purge CSS & Dynamic Classes
   (Fase 6: Skala Produksi & Ekosistem Modern)
   ============================================================ */
'use strict';

window.TAILWIND_LESSONS = window.TAILWIND_LESSONS || [];

window.TAILWIND_LESSONS.push({
  id: 'code-quality-prettier-dan-optimasi',
  title: 'Code Quality: Prettier Sorting, Purge CSS & Dynamic Classes',
  chapter: 'Skala Produksi & Ekosistem Modern',
  duration: '17 menit',
  intro: [
    'Saat sebuah tim beranggotakan beberapa developer menulis Tailwind CSS bersama-sama, masalah klasik yang muncul adalah ketidakkonsistenan urutan kelas: developer A menulis <code>p-4 flex bg-white rounded-lg</code>, sedangkan developer B menulis <code>bg-white rounded-lg flex p-4</code>. Hal ini membuat diff Git berantakan dan menyulitkan peninjauan kode.',
    'Solusi resmi dari tim Tailwind adalah <b><code>prettier-plugin-tailwindcss</code></b> yang secara otomatis mengurutkan seluruh utility class mengikuti urutan cascade yang sama persis dengan stylesheet CSS hasil kompilasi Tailwind — dimulai dari tata letak (<code>flex</code>, <code>grid</code>), ukuran, spacing, tipografi, latar, efek visual, hingga variants.',
    'Selain kerapian kode, kesiapan produksi menuntut pemahaman cara Tailwind menghapus (<i>purge</i> / <i>tree-shake</i>) CSS tak terpakai saat build dan satu aturan wajib yang sering menjebak pemula: <b>larangan merangkai nama kelas secara dinamis</b> menggunakan interpolasi string.'
  ],
  objectives: [
    'Menginstal dan mengonfigurasi prettier-plugin-tailwindcss (termasuk dukungan fungsi cn/cva dan Tailwind v4)',
    'Memahami mekanisme static content scanning dan tree-shaking CSS produksi di Tailwind v4 vs v3',
    'Menghindari bug fatal dynamic class concatenation dan menggantinya dengan lookup object kelas utuh',
    'Mengontrol sumber file pemindaian pada monorepo atau library eksternal memakai directive @source di Tailwind v4'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Cara Kerja Purge / Tree-Shaking &amp; Aturan Dynamic Class Names</h3><p>Tailwind tidak memakai <i>headless browser</i> untuk menjalankan JavaScript Anda saat melakukan build. Mesin <b>Oxide</b> membaca seluruh berkas teks proyek (mengabaikan folder <code>node_modules</code> dan jalur di <code>.gitignore</code> secara otomatis di v4) dan mencocokkan kata-kata utuh terhadap kamus kelas Tailwind.</p><figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 200" width="760" role="img" aria-label="Perbandingan pola salah penggabungan string vs pola benar kamus kelas utuh">
        <rect x="16" y="20" width="352" height="160" rx="10" class="u-box"/>
        <text x="192" y="48" class="u-title">SALAH: Penggabungan String Dinamis</text>
        <text x="192" y="80" class="u-text" text-anchor="middle">'bg-' + color + '-500'</text>
        <text x="192" y="106" class="u-lbl" text-anchor="middle">Scanner melihat potongan 'bg-' dan '-500'</text>
        <text x="192" y="126" class="u-lbl" text-anchor="middle">bukan 'bg-emerald-500' secara utuh!</text>
        <text x="192" y="156" class="u-sub" text-anchor="middle">Hasil: CSS tidak dicetak saat produksi</text>

        <rect x="392" y="20" width="352" height="160" rx="10" class="u-hl"/>
        <text x="568" y="48" class="u-title">BENAR: Kamus / Lookup Object Utuh</text>
        <text x="568" y="80" class="u-text" text-anchor="middle">emerald: 'bg-emerald-500 text-white'</text>
        <text x="568" y="106" class="u-lbl" text-anchor="middle">Scanner menemukan string lengkap utuh</text>
        <text x="568" y="126" class="u-lbl" text-anchor="middle">'bg-emerald-500' di dalam kode sumber.</text>
        <text x="568" y="156" class="u-sub" text-anchor="middle">Hasil: CSS tercetak 100% di produksi</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 16.1</b> — Selalu tulis nama utility class Tailwind secara utuh di kode sumber agar tidak terhapus oleh proses purge saat build.</figcaption></figure>`
    },
    {
      type: 'example',
      title: 'Konfigurasi prettier-plugin-tailwindcss untuk sorting kelas otomatis',
      lang: 'json',
      output: false,
      code: `// 1. Instalasi: npm install -D prettier prettier-plugin-tailwindcss
// 2. .prettierrc
{
  "plugins": ["prettier-plugin-tailwindcss"],
  "tailwindStylesheet": "./src/app.css",
  "tailwindFunctions": ["clsx", "cn", "cva"]
}

// Sebelum diformat Prettier:
// className="text-white px-4 rounded-lg hover:bg-sky-700 flex bg-sky-600 py-2 items-center"

// Sesudah diformat Prettier (otomatis terurut sesuai cascade Tailwind):
// className="flex items-center rounded-lg bg-sky-600 px-4 py-2 text-white hover:bg-sky-700"`,
      explain: [
        'Pada proyek Tailwind v4, opsi <code>"tailwindStylesheet": "./src/app.css"</code> sangat penting agar Prettier mengetahui token kustom yang Anda daftarkan di dalam <code>@theme</code> dan <code>@utility</code>.',
        'Opsi <code>"tailwindFunctions": ["clsx", "cn", "cva"]</code> membuat Prettier juga mengurutkan kelas di dalam panggilan helper <code>cn(...)</code> dan <code>cva(...)</code>, bukan hanya atribut <code>class</code>/<code>className</code>.'
      ]
    },
    {
      type: 'example',
      title: 'Menangani variasi warna dinamis dengan Lookup Object dan @source di v4',
      lang: 'javascript',
      output: false,
      code: `// SALAH: jangan pernah merangkai nama kelas secara dinamis
// function StatusBadge({ color }) {
//   return '<span class="bg-' + color + '-100 text-' + color + '-800">...</span>';
// }

// BENAR: petakan ke objek kamus berisi string utility class yang utuh
const STATUS_CLASSES = {
  success: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  warning: 'bg-amber-100 text-amber-800 border-amber-200',
  danger:  'bg-rose-100 text-rose-800 border-rose-200',
};

export function getStatusClass(status) {
  return STATUS_CLASSES[status] || STATUS_CLASSES.success;
}

/* Jika Anda punya paket UI terpisah di monorepo (atau di node_modules)
   yang berisi kelas Tailwind, tambahkan directive @source di CSS v4:
   @import "tailwindcss";
   @source "../../packages/ui-kit/src";
*/`,
      explain: [
        'Dengan objek <code>STATUS_CLASSES</code>, seluruh nama kelas tertulis utuh sehingga scanner Tailwind pasti memasukkannya ke bundle produksi — sekaligus lebih aman karena nilai warna yang diizinkan terkontrol.',
        'Di Tailwind v4, jika ada file template di luar folder standar atau di dalam monorepo <code>node_modules</code> yang biasanya diabaikan scanner, tambahkan directive <code>@source</code> di file CSS.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: Uji Prettier Class Sorter & Cek Keamanan Scanner Dynamic Class',
      lang: 'html',
      hint: 'Klik "Urutkan Kelas (Prettier Style)" untuk melihat urutan kelas standar Tailwind, dan uji pemindai statis pada ekspresi kelas.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; margin: 14px; background: #f8fafc; color: #0f172a; font-size: 13px; }
  .box { background: #fff; border: 1px solid #e2e8f0; border-radius: 10px; padding: 14px; margin-bottom: 12px; }
  textarea { width: 100%; box-sizing: border-box; font-family: ui-monospace, monospace; font-size: 12px; padding: 8px; border: 1px solid #cbd5e1; border-radius: 6px; }
  .btn { margin-top: 8px; border: 0; background: #0284c7; color: #fff; padding: 7px 14px; border-radius: 6px; font-weight: 700; cursor: pointer; }
  .out { margin-top: 8px; background: #0f172a; color: #6ee7b7; padding: 10px; border-radius: 8px; font-family: ui-monospace, monospace; font-size: 12px; }
  .badge { display: inline-block; padding: 2px 8px; border-radius: 9999px; font-size: 11px; font-weight: 700; }
  .ok { background: #d1fae5; color: #065f46; }
  .err { background: #ffe4e6; color: #9f1239; }
</style>
</head>
<body>
  <div class="box">
    <div style="font-weight:700;margin-bottom:6px;">1. Simulasi Prettier Class Sorting</div>
    <textarea id="in-cls" rows="2">text-white shadow-md hover:bg-sky-700 px-4 flex rounded-lg bg-sky-600 items-center py-2</textarea>
    <button class="btn" onclick="sortClasses()">Urutkan Kelas ala Prettier</button>
    <div class="out" id="sort-out"></div>
  </div>
  <div class="box">
    <div style="font-weight:700;margin-bottom:6px;">2. Audit Static Scanner: Potongan Kode vs Hasil Build</div>
    <div style="display:flex;justify-content:space-between;align-items:center;padding:6px 0;border-bottom:1px solid #e2e8f0;">
      <code>'bg-' + warna + '-600'</code>
      <span class="badge err">GAGAL DI-PURGE: kelas tak ditemukan</span>
    </div>
    <div style="display:flex;justify-content:space-between;align-items:center;padding:6px 0;">
      <code>{ sky: 'bg-sky-600', rose: 'bg-rose-600' }[warna]</code>
      <span class="badge ok">LOLOS SCANNER: CSS tercetak di build</span>
    </div>
  </div>
  <script>
    function rank(c) {
      if (c.indexOf(':') !== -1) return 90;
      if (/^(block|flex|inline|grid|hidden)$/.test(c)) return 10;
      if (/^(items-|justify-|gap-)/.test(c)) return 20;
      if (/^(w-|h-|size-|max-w)/.test(c)) return 30;
      if (/^(p-|px-|py-|m-|mt-)/.test(c)) return 40;
      if (/^(rounded|border)/.test(c)) return 50;
      if (/^bg-/.test(c)) return 60;
      if (/^(text-|font-)/.test(c)) return 70;
      if (/^(shadow|ring)/.test(c)) return 80;
      return 85;
    }
    function sortClasses() {
      var list = document.getElementById('in-cls').value.trim().split(/\s+/).filter(Boolean);
      list.sort(function (a, b) { return rank(a) - rank(b) || a.localeCompare(b); });
      document.getElementById('sort-out').textContent = 'Hasil terurut: "' + list.join(' ') + '"';
    }
    sortClasses();
  </script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Gunakan @source inline(...) jika Wajib Memuat Kelas dari Database/CMS',
      text: '<p>Jika daftar kelas benar-benar berasal dari API atau database eksternal yang tidak pernah tertulis di kode sumber, di Tailwind v4 Anda dapat mendaftarkan safelist secara eksplisit memakai <code>@source inline("bg-sky-500 bg-emerald-500 bg-rose-500");</code> di file CSS, bukan mengorbankan lookup object untuk komponen lokal.</p>'
    },
    {
      type: 'warn',
      title: 'Kelas Terlihat di Dev Tapi Hilang Saat Production Build',
      text: '<p>Sering kali warna muncul di mode dev karena kebetulan file lain sempat memakainya saat hot-reload, lalu hilang total ketika dijalankan <code>npm run build</code>! Penyebab nomor satu selalu sama: Anda merangkai nama kelas dengan penggabungan string atau tidak mendaftarkan jalur folder paket monorepo melalui <code>@source</code>.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['prettier-plugin-tailwindcss', 'Plugin resmi Prettier yang otomatis mengurutkan utility class Tailwind sesuai urutan stylesheet CSS.'],
        ['tailwindStylesheet', 'Opsi Prettier untuk menunjuk entry CSS Tailwind v4 agar token @theme dan @utility ikut diurutkan.'],
        ['Tree-Shaking / Purge', 'Proses menyingkirkan seluruh utility class yang tidak terdeteksi di kode sumber agar CSS produksi sekecil mungkin.'],
        ['Dynamic Class Antipattern', 'Kebiasaan merangkai nama kelas secara terpotong seperti "bg-" + color + "-500" yang gagal dibaca scanner statis.'],
        ['Lookup Object', 'Objek kamus yang memetakan kunci logika (misal "danger") ke string kelas Tailwind utuh agar aman dipindai.'],
        ['@source', 'Directive Tailwind v4 untuk menambah jalur folder tambahan (seperti paket monorepo) ke daftar pemindaian Oxide Engine.'],
        ['@source inline()', 'Cara eksplisit di Tailwind v4 untuk mendaftarkan kelas safelist tanpa harus tertulis di HTML/JS.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Pasang <code>prettier</code> dan <code>prettier-plugin-tailwindcss</code> pada proyek latihan Anda, buat <code>.prettierrc</code> lengkap dengan <code>tailwindFunctions: ["cn", "cva"]</code>, lalu format satu file komponen berantakan.</li><li>Audit komponen Anda dan ubah setiap penggabungan string kelas terpotong menjadi objek kamus (<i>lookup object</i>) dengan nama kelas utuh.</li><li>Jalankan perintah build produksi (<code>npm run build</code>) dan periksa ukuran file CSS akhir di folder <code>dist/</code> untuk melihat betapa kecilnya output setelah tree-shaking.</li><li><b>Checkpoint:</b> Anda mampu menjaga konsistensi tim dengan <code>prettier-plugin-tailwindcss</code>, memahami cara kerja purge CSS produksi, dan menghindari bug <i>dynamic class names</i>.</li></ol>'
    }
  ],
  recap: [
    '<b><code>prettier-plugin-tailwindcss</code></b> menyeragamkan urutan utility class otomatis di seluruh proyek termasuk di dalam <code>cn()</code> dan <code>cva()</code>.',
    'Oxide Engine melakukan pemindaian statis sehingga hanya kelas yang tertulis utuh yang dicetak ke bundle CSS produksi.',
    'Jangan pernah merangkai kelas dengan penggabungan string seperti <code>"bg-" + color + "-500"</code>; gunakan selalu objek kamus berisi string utuh.',
    'Gunakan <code>@source</code> di Tailwind v4 bila perlu memindai paket eksternal atau monorepo di luar jalur standar.'
  ]
});
