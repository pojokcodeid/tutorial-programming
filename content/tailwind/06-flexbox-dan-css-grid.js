/* ============================================================
   Pelajaran Tailwind CSS — 06: Tata Letak Flexbox, CSS Grid & Subgrid
   (Fase 3: Layouting & Responsive System)
   ============================================================ */
'use strict';

window.TAILWIND_LESSONS = window.TAILWIND_LESSONS || [];

window.TAILWIND_LESSONS.push({
  id: 'flexbox-dan-css-grid',
  title: 'Tata Letak Flexbox, CSS Grid & Subgrid',
  chapter: 'Layouting & Responsive System',
  duration: '19 menit',
  intro: [
    'Mengatur tata letak halaman web modern bertumpu pada dua pilar utama CSS: <b>Flexbox</b> untuk penyelarasan satu dimensi (baris atau kolom, seperti navbar, grup tombol, dan kartu horizontal) dan <b>CSS Grid</b> untuk tata letak dua dimensi (kolom dan baris sekaligus, seperti galeri, dashboard, dan bento grid).',
    'Tailwind CSS membungkus seluruh properti Flexbox dan Grid menjadi utility class yang sangat ekspresif: <code>flex</code>, <code>inline-flex</code>, <code>flex-col</code>, <code>justify-between</code>, <code>items-center</code>, <code>grow</code>, <code>shrink-0</code>, hingga <code>grid</code>, <code>grid-cols-*</code>, <code>col-span-*</code>, <code>grid-rows-*</code>, dan fitur modern CSS <code>subgrid</code>.',
    'Di pelajaran ini kita memahami kapan memilih Flexbox vs Grid, cara mengendalikan penyusutan/pertumbuhan item dengan <code>grow</code> dan <code>shrink</code>, merentangkan sel memakai <code>col-span-*</code>, serta menyelaraskan kartu tidak rata tinggi menggunakan <code>grid-rows-subgrid</code>.'
  ],
  objectives: [
    'Mengatur arah, perataan sumbu utama/silang, dan pembungkusan Flexbox (flex, flex-col, justify-*, items-*, flex-wrap)',
    'Mengendalikan perilaku ukuran flex item menggunakan grow, shrink, shrink-0, dan flex-1',
    'Membangun tata letak dua dimensi dengan grid, grid-cols-*, col-span-*, dan grid-rows-*',
    'Menyelaraskan elemen dalam kartu bersarang menggunakan CSS subgrid (grid-rows-subgrid, row-span-*)'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Memilih Flexbox (1D) vs CSS Grid (2D)</h3><p>Aturan praktisnya sederhana: gunakan <b>Flexbox</b> ketika ukuran item mengikuti kontennya dalam satu arah (misalnya daftar tombol dengan panjang teks berbeda atau navbar dengan logo di kiri dan menu di kanan). Gunakan <b>CSS Grid</b> ketika Anda ingin memaksakan struktur kolom dan baris yang sejajar rapi tanpa bergantung pada panjang konten tiap kartu.</p><figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 200" width="760" role="img" aria-label="Perbandingan tata letak 1 dimensi Flexbox vs 2 dimensi CSS Grid">
        <rect x="16" y="20" width="350" height="162" rx="10" class="u-box"/>
        <text x="191" y="46" class="u-title">Flexbox (1 Dimensi: Baris / Kolom)</text>
        <text x="191" y="66" class="u-lbl" text-anchor="middle">flex items-center justify-between gap-3</text>
        <rect x="34" y="86" width="84" height="44" rx="6" class="u-hl"/>
        <text x="76" y="112" class="u-sub" text-anchor="middle">Logo</text>
        <rect x="150" y="86" width="110" height="44" rx="6" class="u-hd"/>
        <text x="205" y="112" class="u-sub" text-anchor="middle">Menu</text>
        <rect x="276" y="86" width="72" height="44" rx="6" class="u-hl"/>
        <text x="312" y="112" class="u-sub" text-anchor="middle">CTA</text>
        <text x="191" y="160" class="u-lbl" text-anchor="middle">Cocok: Navbar, Toolbar, Baris Aksi</text>

        <rect x="394" y="20" width="350" height="162" rx="10" class="u-box"/>
        <text x="569" y="46" class="u-title">CSS Grid (2 Dimensi: Kolom + Baris)</text>
        <text x="569" y="66" class="u-lbl" text-anchor="middle">grid grid-cols-3 gap-3</text>
        <rect x="412" y="82" width="204" height="36" rx="6" class="u-hl"/>
        <text x="514" y="104" class="u-sub" text-anchor="middle">col-span-2</text>
        <rect x="626" y="82" width="100" height="36" rx="6" class="u-hd"/>
        <text x="676" y="104" class="u-sub" text-anchor="middle">1 col</text>
        <rect x="412" y="124" width="100" height="36" rx="6" class="u-hd"/>
        <rect x="519" y="124" width="100" height="36" rx="6" class="u-hd"/>
        <rect x="626" y="124" width="100" height="36" rx="6" class="u-hd"/>
        <text x="569" y="172" class="u-lbl" text-anchor="middle">Cocok: Dashboard, Bento Grid, Galeri</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 6.1</b> — Flexbox menyelaraskan item sepanjang satu sumbu, sementara CSS Grid mengatur grid 2D dengan bentangan kolom (<code>col-span-*</code>).</figcaption></figure>`
    },
    {
      type: 'example',
      title: 'Flexbox praktis: navbar, inline-flex badge, dan kontrol grow/shrink-0',
      lang: 'html',
      output: false,
      code: `<!-- Navbar horizontal dengan flex & justify-between -->
<header class="flex items-center justify-between gap-4 border-b border-slate-200 px-6 py-4">
  <!-- inline-flex menjaga grup ikon+teks tetap inline -->
  <a href="#" class="inline-flex items-center gap-2 font-bold text-slate-900">
    <span class="size-8 shrink-0 rounded-lg bg-sky-600"></span>
    <span>TokoKita</span>
  </a>

  <!-- grow membuat input pencarian mengambil semua sisa ruang tengah -->
  <input type="search" placeholder="Cari produk..."
    class="min-w-0 grow rounded-lg border border-slate-300 px-3 py-1.5 text-sm">

  <!-- shrink-0 mencegah tombol tertekan mengecil saat ruang sempit -->
  <button class="shrink-0 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white">
    Keranjang (2)
  </button>
</header>`,
      explain: [
        '<code>grow</code> (atau <code>flex-1</code>) membuat elemen input mengisi ruang tersisa di antara logo dan tombol.',
        '<code>shrink-0</code> pada logo dan tombol Keranjang sangat krusial agar ikon bulat tidak gepeng atau teks tombol tidak turun ke dua baris ketika layar menyempit.',
        '<code>inline-flex</code> berguna untuk tombol atau link berisi ikon dan teks supaya tetap sejajar di tengah secara vertikal tanpa memaksa lebar penuh.'
      ]
    },
    {
      type: 'example',
      title: 'CSS Grid, col-span-*, dan Subgrid untuk menyelaraskan isi kartu',
      lang: 'html',
      output: false,
      code: `<!-- Bento Grid dengan col-span-2 -->
<section class="grid grid-cols-3 gap-4">
  <div class="col-span-2 rounded-xl bg-indigo-600 p-6 text-white">Grafik Utama (2 kolom)</div>
  <div class="rounded-xl bg-white p-6 shadow-sm">Statistik Ringkas (1 kolom)</div>
</section>

<!-- Subgrid: menyamakan garis judul & tombol pada kartu dengan panjang teks berbeda -->
<section class="mt-6 grid grid-cols-3 gap-4">
  <article class="row-span-3 grid grid-rows-subgrid gap-2 rounded-xl border border-slate-200 bg-white p-5">
    <h3 class="font-bold text-slate-900">Paket Starter</h3>
    <p class="text-sm text-slate-600">Cocok untuk proyek pribadi.</p>
    <button class="rounded-lg bg-slate-900 py-2 text-sm text-white">Pilih</button>
  </article>
  <article class="row-span-3 grid grid-rows-subgrid gap-2 rounded-xl border border-slate-200 bg-white p-5">
    <h3 class="font-bold text-slate-900">Paket Pro untuk Tim Berkembang</h3>
    <p class="text-sm text-slate-600">Mencakup analitik lengkap, audit log, dan kolaborasi tak terbatas untuk seluruh anggota tim Anda.</p>
    <button class="rounded-lg bg-sky-600 py-2 text-sm text-white">Pilih</button>
  </article>
</section>`,
      explain: [
        '<code>col-span-2</code> membuat kartu pertama menempati dua trek kolom dari <code>grid-cols-3</code>.',
        'Dengan <code>row-span-3 grid grid-rows-subgrid</code>, kartu mewarisi jalur baris milik kontainer induknya. Hasilnya, judul, deskripsi, dan tombol "Pilih" pada semua kartu tetap sejajar rapi secara horizontal meski panjang deskripsinya jauh berbeda.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: Playground Flexbox & CSS Grid',
      lang: 'html',
      hint: 'Beralih antara mode Flexbox dan CSS Grid untuk menguji justify-*, items-*, grid-cols-*, dan col-span-2 secara langsung.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; margin: 14px; background: #f8fafc; color: #0f172a; font-size: 13px; }
  .panel { display: flex; flex-wrap: wrap; gap: 10px; background: #fff; border: 1px solid #e2e8f0; border-radius: 10px; padding: 12px; margin-bottom: 12px; }
  label { display: block; font-size: 11px; font-weight: 700; margin-bottom: 4px; color: #475569; }
  select { padding: 5px 8px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 12px; }
  .stage { background: #e2e8f0; border-radius: 10px; padding: 14px; min-height: 150px; }
  .item { background: #fff; border: 2px solid #0284c7; border-radius: 8px; padding: 12px 14px; font-weight: 700; color: #0369a1; text-align: center; }
  .item.feat { background: #0284c7; color: #fff; }
  .out { margin-top: 10px; background: #0f172a; color: #7dd3fc; padding: 10px; border-radius: 8px; font-family: ui-monospace, monospace; font-size: 12px; }
</style>
</head>
<body>
  <div class="panel">
    <div>
      <label>Mode Tata Letak</label>
      <select id="mode">
        <option value="flex">Flexbox (flex)</option>
        <option value="grid">CSS Grid (grid)</option>
      </select>
    </div>
    <div id="fx-opts" style="display:flex;gap:10px;">
      <div>
        <label>justify-*</label>
        <select id="just">
          <option value="flex-start">justify-start</option>
          <option value="center">justify-center</option>
          <option value="space-between" selected>justify-between</option>
          <option value="space-evenly">justify-evenly</option>
        </select>
      </div>
      <div>
        <label>items-*</label>
        <select id="alit">
          <option value="stretch">items-stretch</option>
          <option value="flex-start">items-start</option>
          <option value="center" selected>items-center</option>
          <option value="flex-end">items-end</option>
        </select>
      </div>
    </div>
    <div id="gr-opts" style="display:none;gap:10px;">
      <div>
        <label>grid-cols-*</label>
        <select id="cols">
          <option value="2">grid-cols-2</option>
          <option value="3" selected>grid-cols-3</option>
          <option value="4">grid-cols-4</option>
        </select>
      </div>
      <div>
        <label>Item 1 Span</label>
        <select id="span">
          <option value="1">col-span-1</option>
          <option value="2" selected>col-span-2</option>
          <option value="3">col-span-3</option>
        </select>
      </div>
    </div>
  </div>
  <div id="stage" class="stage">
    <div id="it1" class="item feat" style="min-height:42px;">Item 1</div>
    <div class="item" style="min-height:70px;display:flex;align-items:center;justify-content:center;">Item 2 (Tinggi)</div>
    <div class="item">Item 3</div>
    <div class="item">Item 4</div>
  </div>
  <div class="out" id="cls-out"></div>
  <script>
    var mode = document.getElementById('mode'), just = document.getElementById('just'), alit = document.getElementById('alit');
    var cols = document.getElementById('cols'), span = document.getElementById('span');
    var stg = document.getElementById('stage'), it1 = document.getElementById('it1');
    function update() {
      var m = mode.value;
      document.getElementById('fx-opts').style.display = m === 'flex' ? 'flex' : 'none';
      document.getElementById('gr-opts').style.display = m === 'grid' ? 'flex' : 'none';
      if (m === 'flex') {
        stg.style.display = 'flex';
        stg.style.flexWrap = 'wrap';
        stg.style.gap = '12px';
        stg.style.justifyContent = just.value;
        stg.style.alignItems = alit.value;
        stg.style.gridTemplateColumns = '';
        it1.style.gridColumn = '';
        var jName = just.options[just.selectedIndex].text;
        var aName = alit.options[alit.selectedIndex].text;
        document.getElementById('cls-out').textContent = 'class="flex flex-wrap gap-3 ' + jName + ' ' + aName + '"';
      } else {
        stg.style.display = 'grid';
        stg.style.gap = '12px';
        stg.style.gridTemplateColumns = 'repeat(' + cols.value + ', minmax(0, 1fr))';
        stg.style.justifyContent = '';
        stg.style.alignItems = '';
        var sp = Math.min(Number(span.value), Number(cols.value));
        it1.style.gridColumn = 'span ' + sp + ' / span ' + sp;
        document.getElementById('cls-out').textContent = 'Kontainer: class="grid grid-cols-' + cols.value + ' gap-3" | Item 1: class="col-span-' + sp + '"';
      }
    }
    mode.onchange = just.onchange = alit.onchange = cols.onchange = span.onchange = update;
    update();
  </script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Catatan Perubahan Nama grow & shrink dari v2 ke v3/v4',
      text: '<p>Di Tailwind modern (v3 dan v4), gunakan <code>grow</code> / <code>grow-0</code> dan <code>shrink</code> / <code>shrink-0</code> (bukan lagi <code>flex-grow</code> atau <code>flex-shrink-0</code>). Penamaan baru ini jauh lebih singkat dan mudah dibaca.</p>'
    },
    {
      type: 'warn',
      title: 'Jangan Lupa min-w-0 pada Item Grid dan Flex',
      text: '<p>Secara bawaan, item di dalam <code>flex</code> atau <code>grid</code> memiliki <code>min-width: auto</code>, sehingga blok kode <code>&lt;pre&gt;</code> atau tabel lebar di dalamnya dapat membuat seluruh grid meluber ke kanan. Tambahkan <code>min-w-0</code> pada elemen anak agar konten di dalamnya bisa di-scroll atau dipotong rapi.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['flex / inline-flex', 'Mengaktifkan Flexbox sebagai blok penuh (flex) atau sebaris mengikuti ukuran konten (inline-flex).'],
        ['justify-*', 'Mengatur perataan dan distribusi ruang di sepanjang sumbu utama (main axis) Flexbox/Grid.'],
        ['items-*', 'Mengatur perataan elemen di sepanjang sumbu silang (cross axis) seperti atas, tengah, atau bawah.'],
        ['grow / shrink-0', 'Mengizinkan item tumbuh mengisi sisa ruang (grow) atau melarangnya menyusut saat sempit (shrink-0).'],
        ['grid-cols-*', 'Mendefinisikan jumlah kolom dengan lebar sama rata (repeat(n, minmax(0, 1fr))).'],
        ['col-span-*', 'Merentangkan satu sel grid agar menempati beberapa kolom sekaligus.'],
        ['subgrid', 'Fitur CSS Grid (grid-rows-subgrid / grid-cols-subgrid) agar anak grid ikut menyelaraskan garis grid induknya.'],
        ['place-items-center', 'Shorthand cepat untuk memusatkan konten baik secara horizontal maupun vertikal di dalam CSS Grid.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat komponen header responsif memakai <code>flex items-center justify-between gap-4</code> dengan logo <code>shrink-0</code>, kolom pencarian <code>grow min-w-0</code>, dan tombol aksi di kanan.</li><li>Susun tata letak dashboard bento menggunakan <code>grid grid-cols-4 gap-4</code> di mana kartu utama memakai <code>col-span-2 row-span-2</code> dan kartu metrik kecil memakai 1 kolom.</li><li>Buat 3 kartu harga berdampingan memakai <code>grid-rows-subgrid</code> sehingga tombol "Daftar Sekarang" di bagian bawah semua kartu selalu sejajar persis.</li><li><b>Checkpoint:</b> Anda menguasai utilitas Flexbox dan CSS Grid termasuk <code>grow</code>, <code>shrink-0</code>, <code>col-span-*</code>, dan <code>subgrid</code> untuk tata letak kompleks.</li></ol>'
    }
  ],
  recap: [
    'Pilih <b>Flexbox</b> untuk tata letak satu dimensi (navbar, baris aksi) dan <b>CSS Grid</b> untuk tata letak dua dimensi (bento grid, galeri, dashboard).',
    'Gunakan <code>shrink-0</code> pada ikon atau tombol agar tidak gepeng, dan <code>grow</code> + <code>min-w-0</code> pada area konten dinamis.',
    '<code>grid-cols-*</code> dan <code>col-span-*</code> memudahkan penyusunan grid proporsional.',
    '<code>grid-rows-subgrid</code> membuat elemen di dalam kartu bersarang sejajar sempurna antar-kartu.'
  ]
});
