/* ============================================================
   Pelajaran Tailwind CSS — 08: Responsive Mobile-First, Breakpoint & Container Queries
   (Fase 3: Layouting & Responsive System)
   ============================================================ */
'use strict';

window.TAILWIND_LESSONS = window.TAILWIND_LESSONS || [];

window.TAILWIND_LESSONS.push({
  id: 'responsive-mobile-first-container-queries',
  title: 'Responsive Mobile-First, Breakpoint & Container Queries',
  chapter: 'Layouting & Responsive System',
  duration: '19 menit',
  intro: [
    'Salah satu keunggulan paling disukai dari Tailwind CSS adalah cara penulisan desain responsif secara <i>inline</i> tanpa memindahkan blok kode ke media query terpisah. Anda cukup menambahkan prefiks breakpoint seperti <code>sm:</code>, <code>md:</code>, <code>lg:</code>, <code>xl:</code>, atau <code>2xl:</code> di depan utility class mana saja.',
    'Tailwind menggunakan strategi <b>Mobile-First</b> (berbasis <code>min-width</code>): kelas tanpa prefiks berlaku untuk seluruh ukuran layar dimulai dari ponsel terkecil, sedangkan prefiks seperti <code>md:grid-cols-3</code> baru aktif mulai lebar <code>768px</code> ke atas. Selain itu, tersedia pula prefiks rentang maksimal seperti <code>max-md:</code> dan kustomisasi breakpoint di <code>@theme</code>.',
    'Terobosan modern di Tailwind v4 adalah dukungan bawaan untuk <b>Container Queries</b> (<code>@container</code> dan prefiks <code>@sm:</code>, <code>@md:</code>, <code>@lg:</code>) tanpa plugin tambahan — memungkinkan sebuah komponen beradaptasi terhadap lebar wadahnya sendiri, bukan lebar layar browser.'
  ],
  objectives: [
    'Menerapkan strategi desain Mobile-First dengan breakpoint bawaan (sm, md, lg, xl, 2xl)',
    'Menggunakan max-width breakpoints (max-md:, max-lg:) dan mendefinisikan custom breakpoint di @theme',
    'Membedakan media query layar (md:) dengan Container Queries (@container dan @md:)',
    'Membangun komponen adaptif yang tetap rapi baik di sidebar sempit maupun area konten lebar memakai @container'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Strategi Mobile-First &amp; Tabel Breakpoint</h3><p>Di Tailwind, menulis <code>sm:bg-red-500</code> <b>bukan</b> berarti "hanya berlaku di layar kecil". Artinya adalah: "berlaku mulai ukuran <code>sm</code> (<code>640px</code>) <i>dan seterusnya ke layar yang lebih besar</i>". Jadi, untuk menargetkan ponsel secara khusus, tulis kelasnya <b>tanpa prefiks</b>, lalu timpa di ukuran yang lebih besar.</p><table><thead><tr><th>Prefiks</th><th>Lebar Minimum (Mobile-First)</th><th>Rentang Maksimal Kebalikan</th><th>Target Perangkat Umum</th></tr></thead><tbody><tr><td><i>(tanpa prefiks)</i></td><td><code>0px</code> ke atas</td><td>—</td><td>Ponsel (basis utama semua gaya)</td></tr><tr><td><code>sm:</code></td><td><code>40rem</code> (640px)</td><td><code>max-sm:</code> (&lt; 640px)</td><td>Ponsel landscape / tablet kecil</td></tr><tr><td><code>md:</code></td><td><code>48rem</code> (768px)</td><td><code>max-md:</code> (&lt; 768px)</td><td>Tablet portrait</td></tr><tr><td><code>lg:</code></td><td><code>64rem</code> (1024px)</td><td><code>max-lg:</code> (&lt; 1024px)</td><td>Laptop / tablet landscape</td></tr><tr><td><code>xl:</code></td><td><code>80rem</code> (1280px)</td><td><code>max-xl:</code> (&lt; 1280px)</td><td>Monitor desktop standar</td></tr><tr><td><code>2xl:</code></td><td><code>96rem</code> (1536px)</td><td><code>max-2xl:</code> (&lt; 1536px)</td><td>Layar lebar / widescreen</td></tr></tbody></table>`
    },
    {
      type: 'text',
      html: `<h3>Container Queries (<code>@container</code>): Komponen Responsif terhadap Wadahnya</h3><p>Bayangkan Anda membuat komponen <i>Kartu Produk</i>. Di halaman beranda yang lebar, kartu itu punya ruang cukup untuk tata letak horizontal. Namun ketika kartu yang sama ditaruh di dalam sidebar sempit berukuran <code>280px</code> pada desktop <code>1440px</code>, media query <code>md:flex-row</code> tetap aktif karena layar desktop lebar — akibatnya kartu di sidebar menjadi terjepit! <b>Container Queries</b> memecahkan masalah ini dengan mengecek lebar elemen pembungkusnya (<code>@container</code>).</p><figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 205" width="760" role="img" aria-label="Perbandingan Media Query viewport vs Container Query @container">
        <rect x="16" y="18" width="352" height="170" rx="10" class="u-box"/>
        <text x="192" y="44" class="u-title">Media Query (md:flex-row)</text>
        <text x="192" y="64" class="u-lbl" text-anchor="middle">Mengukur lebar seluruh jendela browser</text>
        <rect x="34" y="84" width="316" height="68" rx="6" class="u-hd"/>
        <text x="192" y="112" class="u-sub" text-anchor="middle">Di sidebar sempit pada desktop 1440px:</text>
        <text x="192" y="132" class="u-lbl" text-anchor="middle">md: tetap aktif -&gt; kartu terjepit horizontal!</text>

        <rect x="392" y="18" width="352" height="170" rx="10" class="u-hl"/>
        <text x="568" y="44" class="u-title">Container Query (@container + @md:flex-row)</text>
        <text x="568" y="64" class="u-lbl" text-anchor="middle">Mengukur lebar elemen induk @container</text>
        <rect x="410" y="84" width="120" height="68" rx="6" class="u-box"/>
        <text x="470" y="112" class="u-sub" text-anchor="middle">Sidebar</text>
        <text x="470" y="130" class="u-lbl" text-anchor="middle">Tetap vertikal</text>
        <rect x="544" y="84" width="182" height="68" rx="6" class="u-box"/>
        <text x="635" y="112" class="u-sub" text-anchor="middle">Konten Utama</text>
        <text x="635" y="130" class="u-lbl" text-anchor="middle">Otomatis horizontal</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 8.1</b> — Container Query membuat komponen portabel karena beradaptasi pada ukuran wadah induknya, bukan ukuran layar global.</figcaption></figure>`
    },
    {
      type: 'example',
      title: 'Mobile-First grid, max-width breakpoint, dan kustom breakpoint di @theme',
      lang: 'html',
      output: false,
      code: `<!-- Mobile: 1 kolom -> Tablet (md): 2 kolom -> Desktop (lg): 4 kolom -->
<section class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
  <div class="rounded-xl bg-white p-4 shadow-sm">Kartu 1</div>
  <div class="rounded-xl bg-white p-4 shadow-sm">Kartu 2</div>
  <div class="rounded-xl bg-white p-4 shadow-sm">Kartu 3</div>
  <div class="rounded-xl bg-white p-4 shadow-sm">Kartu 4</div>
</section>

<!-- max-md: menyembunyikan elemen hanya saat layar DI BAWAH 768px -->
<nav class="flex items-center justify-between p-4">
  <span class="font-bold">Logo</span>
  <div class="flex gap-4 max-md:hidden">Menu Desktop Saja</div>
</nav>

<!-- Di CSS v4: menambah custom breakpoint --breakpoint-3xl -->
<!--
@theme {
  --breakpoint-xs: 30rem;
  --breakpoint-3xl: 120rem;
}
-->`,
      explain: [
        'Pada grid di atas, kita memulai dari <code>grid-cols-1</code> (untuk ponsel), kemudian menaikkan menjadi <code>md:grid-cols-2</code> dan <code>lg:grid-cols-4</code>.',
        '<code>max-md:hidden</code> memakai rentang atas (<code>@media (width &lt; 48rem)</code>) sehingga sangat praktis ketika Anda hanya ingin menargetkan layar kecil sekali tanpa harus menuliskan pasangan <code>hidden md:flex</code>.'
      ]
    },
    {
      type: 'example',
      title: 'Container Queries bawaan Tailwind v4 (@container dan @md:)',
      lang: 'html',
      output: false,
      code: `<!-- Tandai induk dengan @container (bisa dinamai seperti @container/card) -->
<div class="@container">
  <!-- Anak merespons lebar induk: vertikal saat sempit, mendatar saat induk >= 28rem (@md:) -->
  <article class="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 @md:flex-row @md:items-center">
    <div class="h-24 w-full shrink-0 rounded-lg bg-sky-500 @md:size-24"></div>
    <div class="min-w-0">
      <h3 class="text-base font-bold text-slate-900 @lg:text-xl">Judul Adaptif</h3>
      <p class="mt-1 text-sm text-slate-600">
        Tata letak berubah otomatis sesuai lebar kontainer, bukan ukuran jendela browser.
      </p>
    </div>
  </article>
</div>`,
      explain: [
        'Di Tailwind v4, <code>@container</code> dan prefiks ukuran <code>@xs:</code>, <code>@sm:</code>, <code>@md:</code>, <code>@lg:</code> sudah aktif langsung di inti tanpa perlu menginstal plugin terpisah.',
        'Anda juga bisa memakai named container (<code>@container/sidebar</code> lalu <code>@md/sidebar:flex-row</code>) jika ada beberapa kontainer bersarang.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: Uji Container Query dengan Penggeser Lebar Wadah',
      lang: 'html',
      hint: 'Geser slider lebar wadah dari 260px hingga 640px untuk menyaksikan komponen kartu berpindah otomatis dari mode bertumpuk (mobile) ke mode baris (@md:flex-row).',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; margin: 14px; background: #f8fafc; color: #0f172a; font-size: 13px; }
  .bar { background: #fff; border: 1px solid #e2e8f0; padding: 10px 14px; border-radius: 10px; margin-bottom: 12px; display: flex; align-items: center; gap: 12px; }
  input[type="range"] { flex: 1; }
  .pill { background: #0f172a; color: #38bdf8; padding: 3px 9px; border-radius: 9999px; font-family: ui-monospace, monospace; font-size: 11.5px; font-weight: 700; }
  .wrapper { margin: 0 auto; border: 2px dashed #94a3b8; border-radius: 12px; padding: 12px; background: #f1f5f9; container-type: inline-size; transition: width 0.08s linear; }
  .card { display: flex; flex-direction: column; gap: 12px; background: #fff; border: 1px solid #cbd5e1; border-radius: 10px; padding: 14px; }
  .thumb { height: 84px; width: 100%; border-radius: 8px; background: linear-gradient(135deg, #0ea5e9, #6366f1); flex-shrink: 0; display: flex; align-items: center; justify-content: center; color: #fff; font-weight: 800; }
  @container (min-width: 448px) {
    .card { flex-direction: row; align-items: center; }
    .thumb { width: 112px; height: 92px; }
  }
</style>
</head>
<body>
  <div class="bar">
    <b>Lebar @container:</b>
    <input id="w-in" type="range" min="250" max="660" value="320">
    <span id="w-lbl" class="pill">320px (vertikal)</span>
  </div>
  <div id="wrap" class="wrapper" style="width:320px;">
    <div class="card">
      <div class="thumb">FOTO</div>
      <div>
        <div style="font-weight:800;font-size:15px;">Kartu @container Adaptif</div>
        <p style="margin:4px 0 0;color:#475569;line-height:1.45;">Komponen ini mengamati lebar pembungkusnya sendiri. Saat mencapai 448px (<code>@md:</code>), ia berubah menjadi <code>flex-row</code>.</p>
      </div>
    </div>
  </div>
  <script>
    var wIn = document.getElementById('w-in');
    var wrap = document.getElementById('wrap');
    var lbl = document.getElementById('w-lbl');
    wIn.oninput = function () {
      var v = Number(wIn.value);
      wrap.style.width = v + 'px';
      lbl.textContent = v + 'px (' + (v >= 448 ? '@md:flex-row aktif' : 'flex-col default') + ')';
    };
  </script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Urutkan Kelas dari Layar Kecil ke Layar Besar Secara Konsisten',
      text: '<p>Biasakan selalu menulis ukuran default terlebih dahulu, diikuti urutan menaik (<code>grid-cols-1 sm:grid-cols-2 lg:grid-cols-4</code>). Pola baca kiri-ke-kanan ini mencerminkan alur dari ponsel menuju desktop dan otomatis dirapikan oleh plugin Prettier Tailwind.</p>'
    },
    {
      type: 'warn',
      title: 'Jangan Salah Mengira sm: Hanya untuk Layar Kecil',
      text: '<p>Jangan menulis <code>sm:text-center md:text-left</code> jika Anda hanya ingin teks rata tengah di ponsel dan rata kiri di tablet/desktop. Pada penulisan tersebut, layar di bawah <code>640px</code> justru tidak mendapat <code>text-center</code>! Penulisan yang benar adalah <code>text-center md:text-left</code>.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Mobile-First', 'Strategi mendesain gaya dasar untuk layar ponsel tanpa prefiks lalu menimpanya untuk layar lebih besar dengan sm:, md:, lg:.'],
        ['Breakpoint', 'Ambang lebar viewport (640px, 768px, 1024px, 1280px, 1536px) tempat aturan tata letak berubah.'],
        ['max-md: / max-lg:', 'Variant rentang terbalik untuk menerapkan gaya hanya ketika lebar layar di bawah breakpoint tertentu.'],
        ['@theme --breakpoint-*', 'Variabel konfigurasi Tailwind v4 untuk menambah atau mengubah nilai breakpoint kustom.'],
        ['@container', 'Kelas pembungkus yang mengaktifkan Container Query sehingga elemen anak bisa merespons lebar induknya.'],
        ['@sm: / @md: / @lg:', 'Prefiks Container Query (24rem, 28rem, 32rem) yang memeriksa lebar wadah @container terdekat.'],
        ['Named Container', 'Menamai wadah dengan @container/nama dan menargetkannya lewat @md/nama: agar kontainer bersarang tidak rancu.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat galeri 6 kartu yang menampilkan 1 kolom di ponsel, 2 kolom di <code>sm:</code>, 3 kolom di <code>md:</code>, dan 4 kolom di <code>xl:</code> dengan jarak <code>gap-4 md:gap-6</code>.</li><li>Tambahkan menu navigasi yang memakai <code>max-md:hidden</code> pada daftar tautan desktop dan tombol menu hamburger yang memakai <code>md:hidden</code>.</li><li>Bungkus satu komponen kartu profil dengan <code>@container</code> dan buat tata letaknya berubah dari bertumpuk ke berdampingan pada <code>@md:flex-row</code>, lalu tempatkan kartu yang sama ke sidebar sempit dan area utama sekaligus.</li><li><b>Checkpoint:</b> Anda memahami logika Mobile-First <code>min-width</code>, dapat membalik rentang dengan <code>max-*</code>, serta mampu menerapkan Container Queries (<code>@container</code>, <code>@md:</code>).</li></ol>'
    }
  ],
  recap: [
    'Tailwind bersifat <b>Mobile-First</b>: kelas tanpa prefiks berlaku mulai <code>0px</code>, sedangkan <code>sm:</code>–<code>2xl:</code> berlaku mulai ambang tersebut ke atas.',
    'Gunakan <code>max-md:</code> atau <code>max-lg:</code> saat butuh gaya khusus yang hanya aktif di bawah ukuran tertentu.',
    'Breakpoint kustom bisa ditambahkan di Tailwind v4 melalui variabel <code>--breakpoint-*</code> di blok <code>@theme</code>.',
    '<b>Container Queries</b> (<code>@container</code> dan <code>@md:</code>) membuat komponen responsif terhadap ukuran wadahnya sendiri.'
  ]
});
