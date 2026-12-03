/* ============================================================
   Pelajaran Nuxt — 09: Layouts & Struktur Halaman
   (Roadmap Level 3 — bab Layout & Middleware)
   ============================================================ */
'use strict';

window.NUXT_LESSONS = window.NUXT_LESSONS || [];

window.NUXT_LESSONS.push({
  id: 'layouts',
  title: 'Layouts & Struktur Halaman',
  chapter: 'Layout & Middleware',
  duration: '20 menit',
  intro: [
    'Sebuah situs jarang memiliki satu bentuk kerangka. Beranda menampilkan navigasi lebar dengan hero, halaman dasbor menyisipkan sidebar, halaman masuk justru harus bersih tanpa menu sama sekali. Menyalin berkas <code>app.vue</code> untuk tiap kasus menghasilkan tiga salinan header yang perlahan berbeda satu sama lain — <b>dan di situlah layout masuk sebagai jawaban</b>.',
    '<b>Layout adalah kerangka yang hidup terpisah dari isi halaman.</b> Ia menyimpan elemen yang sama di banyak rute (header, menu, footer, toast), sementara <code>&lt;NuxtPage/&gt;</code> di dalamnya menjadi jendela tempat konten halaman berganti. Ketika satu perubahan pada header harus berlaku di dua puluh halaman, perubahan itu cukup ditulis satu kali.',
    'Pelajaran ini membahas penyusunan <code>app/layouts/</code>, pemilihan layout per halaman lewat <code>definePageMeta</code>, layout bersarang dengan banyak slot, layout kosong untuk halaman masuk dan pendaratan, sampai pertimbangan kapan layout lebih tepat daripada sekadar komponen pembungkus.'
  ],
  objectives: [
    'Membuat layout bawaan dan layout khusus pada <code>app/layouts/</code> lalu memilihnya lewat <code>definePageMeta</code>',
    'Menjelaskan peran <code>&lt;NuxtLayout&gt;</code> dan <code>&lt;NuxtPage/&gt;</code> serta urutan render keduanya',
    'Menyusun layout bersarang dengan slot bernama untuk kerangka bertingkat',
    'Memutuskan kapan sebuah bagian layak menjadi layout, komponen biasa, atau bagian halaman'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Tiga berkas yang membentuk kerangka sebuah halaman</h3><p>Sebelum menambah layout, pahami dulu urutan pembungkusan pada proyek Nuxt. <code>app.vue</code> adalah cangkang terluar yang selalu ada; ia boleh berisi elemen global seperti penunjuk pemuatan, tetapi sebaiknya <b>tidak</b> berisi header atau footer. Kedua elemen itu adalah tanggung jawab layout, karena sebagian halaman memang tidak memakainya.</p><table><thead><tr><th>Berkas</th><th>Peran</th><th>Boleh berisi</th></tr></thead><tbody><tr><td><code>app.vue</code></td><td>Cangkang terluar, selalu ikut dirender</td><td><code>&lt;NuxtRouteAnnouncer/&gt;</code>, <code>&lt;NuxtLoadingIndicator/&gt;</code>, <code>&lt;NuxtLayout&gt;</code></td></tr><tr><td><code>app/layouts/default.vue</code></td><td>Layout bawaan bila tidak ada pilihan eksplisit</td><td>Header, navigasi, footer, slot utama</td></tr><tr><td><code>app/pages/*.vue</code></td><td>Isi yang berganti</td><td>Konten halaman saja, tanpa kerangka</td></tr></tbody></table><p>Perhatikan bahwa <code>&lt;NuxtLayout&gt;</code> membungkus <code>&lt;NuxtPage/&gt;</code>, bukan sebaliknya. Urutan inilah yang membuat layout berubah ketika pengguna berpindah halaman, sementara elemen di luar <code>NuxtLayout</code> tetap tinggal diam.</p>'
    },
    {
      type: 'example',
      title: 'Cangkang aplikasi dan layout bawaan yang bersih',
      lang: 'html',
      output: false,
      code: `<!-- app.vue — hanya elemen global, tanpa header/footer -->
<script setup lang="ts">
useHead({
  htmlAttrs: { lang: 'id' },
  link: [{ rel: 'icon', href: '/favicon.svg' }],
})
</script>

<template>
  <NuxtRouteAnnouncer />
  <NuxtLoadingIndicator />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>

<!-- app/layouts/default.vue — kerangka untuk sebagian besar halaman -->
<script setup lang="ts">
const tahun = new Date().getFullYear()
</script>

<template>
  <div class="kerangka">
    <header class="atas">
      <NuxtLink to="/" class="logo">TokoNuxt</NuxtLink>
      <nav>
        <NuxtLink to="/produk">Produk</NuxtLink>
        <NuxtLink to="/tentang">Tentang</NuxtLink>
        <NuxtLink to="/dasbor">Dasbor</NuxtLink>
      </nav>
    </header>
    <main class="isi">
      <!-- konten halaman mendarat di sini -->
      <slot />
    </main>
    <footer class="bawah">© {{ tahun }} TokoNuxt</footer>
  </div>
</template>`,
      explain: [
        '<code>NuxtRouteAnnouncer</code> mengumumkan judul halaman baru kepada pembaca layar, sedangkan <code>NuxtLoadingIndicator</code> menampilkan garis progres selama navigasi berlangsung.',
        '<code>&lt;slot/&gt;</code> pada layout adalah titik penerima konten halaman; tanpa elemen ini halaman tetap dirender tetapi tidak pernah terlihat.',
        'Memisahkan header dan footer ke layout berarti perubahan navigasi cukup ditulis sekali dan langsung berlaku pada seluruh halaman yang memakai layout tersebut.'
      ]
    },
    {
      type: 'example',
      title: 'Memilih layout per halaman lewat definePageMeta',
      lang: 'typescript',
      output: false,
      code: `<!-- app/pages/masuk.vue — halaman masuk tanpa menu sama sekali -->
<script setup lang="ts">
definePageMeta({ layout: 'kosong' })
</script>

<template>
  <section class="kartu-masuk">
    <h1>Masuk ke akun</h1>
    <FormMasuk />
  </section>
</template>

<!-- app/pages/dasbor.vue — memakai layout khusus dasbor -->
<script setup lang="ts">
definePageMeta({ layout: 'dasbor' })
</script>

<!-- app/pages/index.vue — layout bawaan, tidak perlu dinyatakan -->
<script setup lang="ts">
// tanpa definePageMeta layout, Nuxt memakai app/layouts/default.vue
</script>

<!-- app/layouts/kosong.vue -->
<template>
  <div class="layar-penuh">
    <slot />
  </div>
</template>`,
      explain: [
        'Nilai <code>layout</code> adalah nama berkas tanpa ekstensi; <code>layout: \'dasbor\'</code> mencari <code>app/layouts/dasbor.vue</code>.',
        'Halaman yang tidak menyebut layout apa pun otomatis memakai <code>default</code> — inilah alasan layout bawaan wajib ada bila proyek punya header.',
        'Halaman masuk, pendaftaran, dan pendaratan paling sering memakai layout kosong agar tidak ada menu yang mengalihkan perhatian dari satu tujuan.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Layout bersarang: kerangka di dalam kerangka</h3><p>Layout dasbor punya sidebar, tetapi setiap bagian dasbor punya tata letak sendiri di dalam sidebar itu. Solusinya bukan menumpuk logika di satu berkas besar, melainkan menyusun layout secara bertingkat: layout induk menyediakan slot bernama, dan layout anak mengisi slot tersebut. Nuxt mendukung ini lewat <code>&lt;NuxtLayout&gt;</code> yang ditempatkan di dalam layout lain.</p><table><thead><tr><th>Lapisan</th><th>Berkas</th><th>Menyediakan</th></tr></thead><tbody><tr><td>1 (terluar)</td><td><code>default.vue</code></td><td>Header global dan footer</td></tr><tr><td>2</td><td><code>dasbor.vue</code></td><td>Sidebar navigasi + slot konten</td></tr><tr><td>3 (terdalam)</td><td>Halaman</td><td>Isi tabel, grafik, formulir</td></tr></tbody></table><p>Aturan penamaan slot sebaiknya konsisten antar lapisan: <code>default</code> untuk isi utama, <code>sidebar</code> untuk panel samping, dan <code>header-kanan</code> untuk aksi. Nama yang jelas membuat pembaca berkas berikutnya tidak perlu membuka dua berkas untuk memahami ke mana sebuah slot pergi.</p><p>Layout bersarang juga menyelesaikan masalah <b>pengulangan middleware</b>. Pemeriksaan sesi cukup ditulis satu kali di lapisan dasbor dan berlaku untuk seluruh halaman anaknya, tanpa tiap halaman harus menyatakan ulang. Prinsip yang sama berlaku untuk tema, lebar kontainer, dan penanganan toast — semuanya ditaruh pada lapisan paling rendah yang benar-benar membutuhkannya.</p>'
    },
    {
      type: 'example',
      title: 'Layout bersarang dengan slot bernama',
      lang: 'html',
      output: false,
      code: `<!-- app/layouts/dasbor.vue — lapisan kedua di dalam default -->
<template>
  <div class="tata-dasbor">
    <aside class="samping">
      <nav>
        <NuxtLink to="/dasbor">Ringkasan</NuxtLink>
        <NuxtLink to="/dasbor/pesanan">Pesanan</NuxtLink>
        <NuxtLink to="/dasbor/pengaturan">Pengaturan</NuxtLink>
      </nav>
      <!-- slot cadangan: bila halaman tidak mengirim isinya, tampilkan ini -->
      <slot name="samping-bawah">
        <p class="bantuan">Butuh bantuan? Hubungi kami.</p>
      </slot>
    </aside>
    <div class="utama">
      <header class="judul-halaman">
        <!-- slot untuk judul dan aksi di atas konten -->
        <slot name="judul" />
      </header>
      <section class="konten-dasbor">
        <slot />
      </section>
    </div>
  </div>
</template>

<!-- app/pages/dasbor/pesanan.vue — mengisi ketiga slot sekaligus -->
<script setup lang="ts">
definePageMeta({ layout: 'dasbor' })
</script>

<template>
  <template #judul>
    <h1>Pesanan</h1>
    <NuxtLink to="/dasbor/pesanan/baru" class="aksi">Buat pesanan</NuxtLink>
  </template>

  <template #samping-bawah>
    <p class="promo">Gratis ongkir untuk member.</p>
  </template>

  <!-- slot default: isi utama halaman -->
  <TabelPesanan />
</template>`,
      explain: [
        'Slot bernama diisi dengan blok <code>&lt;template #nama&gt;</code> di halaman; tanpa blok tersebut, slot menampilkan konten cadangannya bila ada.',
        'Konten yang tidak diberi nama slot apa pun otomatis masuk ke <code>default</code>, sehingga halaman sederhana tetap hanya perlu menulis isi utamanya.',
        'Menaruh promo atau bantuan sebagai slot cadangan membuat halaman yang lupa mengisinya tetap tampil rapi, bukan menyisakan area kosong.'
      ]
    },
    {
      type: 'example',
      title: 'Layout dinamis berdasarkan kondisi runtime',
      lang: 'typescript',
      output: false,
      code: `<!-- app/pages/artikel/[slug].vue — lebar saat layar besar, sempit saat kecil -->
<script setup lang="ts">
const lebar = useMediaQuery('(min-width: 1100px)')

// layout bisa ditentukan dari kondisi, bukan hanya dari nama tetap
definePageMeta({
  layout: computed(() => (lebar.value ? 'artikel-lebar' : 'artikel-simpel')),
})
</script>

<template>
  <article>
    <h1>{{ judul }}</h1>
    <div class="badan" v-html="isiHtml" />
  </article>
</template>

<!-- Pilihan statis tetap diperbolehkan; keduanya bisa dipakai bergantian -->
<script setup lang="ts">
// definePageMeta({ layout: 'artikel-lebar' })
</script>`,
      explain: [
        'Layout reaktif berguna ketika kerangka ikut berubah mengikuti ukuran layar atau mode tampilan, bukan sekadar mengikuti URL.',
        'Karena <code>definePageMeta</code> adalah kompilasi-time, nilai dinamis harus berupa ekspresi yang bisa dibaca alat bantu — <code>computed</code> adalah cara paling aman.',
        'Untuk kasus yang lebih kompleks seperti mode gelap atau peran pengguna, pertimbangkan menyelesaikannya di dalam satu layout dengan <code>v-if</code> daripada memecah menjadi banyak berkas.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Layout atau komponen pembungkus?</h3><p>Ini keputusan yang paling sering dipertanyakan. Perbedaannya terletak pada <b>siapa yang mengatur</b>. Layout dipilih oleh halaman melalui metadata dan menggantikan seluruh kerangka sebelumnya; komponen dipasang oleh halaman di dalam kerangka yang tetap. Menukar keduanya menghasilkan kode yang jalan tetapi membingungkan untuk dirawat.</p><table><thead><tr><th>Pertanyaan</th><td>Layout</td><td>Komponen</td></tr></thead><tbody><tr><td>Dipasang di mana?</td><td><code>definePageMeta</code> pada halaman</td><td>Di dalam template halaman</td></tr><tr><td>Ganti saat rute berganti?</td><td>Ya, otomatis</td><td>Tidak, tetap selama halaman sama</td></tr><tr><td>Punya slot sendiri?</td><td>Biasanya ya</td><td>Bisa, tapi tidak wajib</td></tr><tr><td>Cocok untuk</td><td>Header, sidebar, layar penuh</td><td>Kartu, tabel, banner, formulir</td></tr></tbody></table><p>Uji sederhananya: <b>apakah bagian ini perlu tampil di banyak halaman sekaligus dengan bentuk yang sama?</b> Bila ya dan tidak terikat pada satu halaman, itu layout. Bila ia hidup di tengah halaman dan hanya sebagian yang membutuhkannya, itu komponen.</p>'
    },
    {
      type: 'text',
      html: '<h3>Layout untuk area terproteksi dan halaman berstatus khusus</h3><p>Sebuah proyek sering punya dua dunia yang berbeda: situs publik yang terbuka untuk mesin pencari dan area anggota yang tertutup. Menyusunnya sebagai dua layout membuat perbedaan itu terlihat jelas pada daftar berkas, sekaligus membuka peluang untuk memisahkan kekhawatiran masing-masing. Area publik peduli pada meta tag dan prerender; area anggota peduli pada pemeriksaan sesi dan cache yang tidak boleh membeku.</p><table><thead><tr><th>Aspek</th><th>Situs publik</th><th>Area anggota</th></tr></thead><tbody><tr><td>Layout</td><td><code>default.vue</code> dengan navigasi lebar</td><td><code>dasbor.vue</code> dengan sidebar</td></tr><tr><td>Middleware</td><td>Tidak ada, atau hanya log</td><td><code>auth</code> pada tiap halaman anak</td></tr><tr><td>Prerender</td><td>Boleh penuh</td><td>Tidak boleh — isinya per pengguna</td></tr><tr><td>Cache header</td><td><code>isr</code> atau <code>swr</code></td><td><code>cache-control: no-store</code></td></tr></tbody></table><p>Pemisahan ini punya manfaat keamanan tersirat: ketika seluruh halaman anggota berada di bawah satu layout dan satu middleware, <b>penambahan halaman baru otomatis ikut terproteksi</b> selama ia diletakkan di folder yang benar. Sebaliknya, melindungi halaman satu per satu membuat halaman ke-41 nyaris pasti terlupa.</p>'
    },
    {
      type: 'example',
      title: 'Dua layout untuk dua dunia: publik dan anggota',
      lang: 'html',
      output: false,
      code: `<!-- app/layouts/dasbor.vue — area anggota: sidebar + aksi akun -->
<script setup lang="ts">
const sesi = useSesi()

async function keluar() {
  await $fetch('/api/keluar', { method: 'POST' })
  await navigateTo('/masuk', { replace: true })
}
</script>

<template>
  <div class="tata-anggota">
    <aside class="samping">
      <p class="akun">{{ sesi.pengguna?.nama }}</p>
      <nav>
        <NuxtLink to="/dasbor">Ringkasan</NuxtLink>
        <NuxtLink to="/dasbor/profil">Profil</NuxtLink>
      </nav>
      <button class="keluar" @click="keluar">Keluar</button>
    </aside>
    <section class="utama">
      <slot />
    </section>
  </div>
</template>

<!-- app/pages/dasbor/profil.vue — otomatis berada di bawah proteksi folder -->
<script setup lang="ts">
definePageMeta({ layout: 'dasbor', middleware: 'auth' })
</script>`,
      explain: [
        'Tombol keluar berada di layout sehingga tersedia di seluruh halaman anggota tanpa perlu diulang pada tiap berkas.',
        'Menumpuk <code>middleware: \'auth\'</code> pada metadata halaman bersama layout membuat kontrak keamanan terbaca pada satu baris.',
        'Dengan seluruh halaman anggota berada di folder <code>dasbor/</code>, penambahan halaman berikutnya hanya perlu menyalin satu baris metadata yang sama.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: menukar layout dan melihat sisa kerangka',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  h3 { margin: 0 0 8px; font-size: 14px; }
  .bar { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 8px; }
  .bar button { border: 1px solid #cbd5e1; background: #fff; border-radius: 6px; padding: 6px 11px; font-size: 12.5px; font-weight: 700; cursor: pointer; color: #334155; }
  .bar button.on { background: #2563eb; border-color: #2563eb; color: #fff; }
  .frame { border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden; background: #fff; }
  .hd { background: #1e40af; color: #fff; padding: 7px 10px; font-size: 12.5px; font-weight: 700; }
  .hd.empty { background: #64748b; font-style: italic; font-weight: 400; }
  .bd { display: flex; min-height: 96px; }
  .side { width: 150px; background: #f1f5f9; border-right: 1px dashed #cbd5e1; padding: 8px; font-size: 12px; color: #475569; }
  .side.none { display: flex; align-items: center; justify-content: center; color: #94a3b8; font-style: italic; }
  .main { flex: 1; padding: 10px; font-size: 12.5px; }
  .main h4 { margin: 0 0 6px; font-size: 13px; }
  .ft { background: #0f172a; color: #94a3b8; padding: 6px 10px; font-size: 11.5px; }
  .ft.none { background: #e2e8f0; color: #94a3b8; font-style: italic; }
  .foot { margin-top: 10px; font-size: 12px; background: #0f172a; color: #94a3b8; padding: 8px 10px; border-radius: 6px; }
  .foot b { color: #38bdf8; }
</style>
</head>
<body>
<h3>Pilih halaman, lalu perhatikan kerangka mana yang bertahan</h3>
<div class="bar" id="bar"></div>
<div class="frame">
  <div class="hd" id="hd"></div>
  <div class="bd">
    <div class="side" id="side"></div>
    <div class="main" id="main"></div>
  </div>
  <div class="ft" id="ft"></div>
</div>
<div class="foot" id="foot">Sudah dicoba: <b>0 dari 4 halaman</b> — bandingkan halaman yang memakai layout kosong dengan halaman dasbor.</div>
<script>
  var pages = [
    { nama: 'Beranda', layout: 'default', isi: '<h4>Beranda</h4><p>Hero, kartu unggulan, dan ringkasan kategori.</p>' },
    { nama: 'Produk', layout: 'default', isi: '<h4>Produk</h4><p>Grid kartu produk dengan filter di query string.</p>' },
    { nama: 'Masuk', layout: 'kosong', isi: '<h4>Masuk</h4><p>Satu formulir di tengah layar, tanpa distraksi.</p>' },
    { nama: 'Dasbor', layout: 'dasbor', isi: '<h4>Dasbor</h4><p>Tabel pesanan terbaru dan grafik penjualan.</p>' }
  ];
  var seen = {};

  function render(i) {
    var p = pages[i];
    var hd = document.getElementById('hd'), side = document.getElementById('side'), ft = document.getElementById('ft');
    if (p.layout === 'kosong') {
      hd.textContent = 'layout kosong.vue — tidak ada header';
      hd.className = 'hd empty';
      side.textContent = 'tanpa sidebar';
      side.className = 'side none';
      ft.textContent = 'layout kosong.vue — tidak ada footer';
      ft.className = 'ft none';
    } else if (p.layout === 'dasbor') {
      hd.textContent = 'default.vue → dasbor.vue — header global tetap ada';
      hd.className = 'hd';
      side.innerHTML = '<b>Sidebar dasbor</b><br>Ringkasan<br>Pesanan<br>Pengaturan';
      side.className = 'side';
      ft.textContent = 'default.vue — footer global tetap ada';
      ft.className = 'ft';
    } else {
      hd.textContent = 'default.vue — header global (navigasi + logo)';
      hd.className = 'hd';
      side.textContent = 'default.vue tidak punya sidebar';
      side.className = 'side none';
      ft.textContent = 'default.vue — footer global © 2026';
      ft.className = 'ft';
    }
    document.getElementById('main').innerHTML = p.isi;
    var btns = document.querySelectorAll('#bar button');
    for (var k = 0; k < btns.length; k++) btns[k].className = (k === i ? 'on' : '');
    seen[p.nama] = true;
    document.getElementById('foot').innerHTML =
      'Sudah dicoba: <b>' + Object.keys(seen).length + ' dari ' + pages.length +
      ' halaman</b> — perhatikan header/footer yang bertahan pada setiap layout.';
  }

  var bar = document.getElementById('bar');
  for (var i = 0; i < pages.length; i++) {
    (function (idx) {
      var b = document.createElement('button');
      b.textContent = pages[idx].nama + ' (' + pages[idx].layout + ')';
      b.onclick = function () { render(idx); };
      bar.appendChild(b);
    })(i);
  }
  render(0);
</script>
</body>
</html>`,
      hint: 'Buka halaman "Masuk" dan amati bagaimana layout kosong menghapus header dan footer, lalu buka "Dasbor" untuk melihat dua lapisan layout aktif bersamaan.'
    },
    {
      type: 'tip',
      title: 'Menjaga jumlah layout tetap sedikit',
      text: '<p>Setiap layout baru adalah kombinasi yang harus diuji pada seluruh halaman yang memakainya. Batasi jumlahnya: <b>default</b> untuk situs biasa, <b>kosong</b> untuk halaman fokus, dan paling banyak satu atau dua layout khusus untuk area terproteksi. Bila sebuah layout hanya dipakai satu halaman, pertimbangkan menggantinya dengan komponen — hasilnya sama, biaya pemeliharaannya jauh lebih rendah.</p><p>Kebiasaan yang membantu saat menambah halaman: tulis <code>definePageMeta({ layout })</code> lebih dulu, buka halamannya di browser, dan pastikan kerangkanya benar sebelum menulis isi. Memperbaiki kerangka setelah isi lengkap jauh lebih melelahkan karena harus menyentuh banyak berkas sekaligus.</p>'
    },
    {
      type: 'warn',
      title: 'Empat kesalahan layout yang paling sering muncul',
      text: '<ul><li><b>Menaruh header di <code>app.vue</code>.</b> Halaman yang memakai layout kosong tetap menampilkan header, dan layout berikutnya justru menumpuknya dua kali. Header hidup di layout, bukan di cangkang.</li><li><b>Lupa <code>&lt;slot/&gt;</code>.</b> Gejalanya: halaman termuat, statusnya 200, tetapi area konten kosong tanpa error. Periksa berkas layout lebih dulu sebelum menyelidiki data.</li><li><b>Menyebut nama layout yang salah.</b> <code>layout: \'Dashboard\'</code> tidak akan menemukan <code>dashboard.vue</code> pada sistem berkas yang peka huruf besar-kecil, dan Nuxt diam-diam jatuh ke layout default.</li><li><b>Menumpuk logika global di layout.</b> Layout dirender ulang ketika rute berganti; pekerjaan berat di sana (fetch tanpa jeda, listener tanpa pembersihan) berulang setiap kali pengguna berpindah halaman.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['Layout', 'Berkas pada <code>app/layouts/</code> yang menyediakan kerangka bersama — header, sidebar, footer — dengan <code>&lt;slot/&gt;</code> sebagai penerima isi halaman.'],
        ['app.vue', 'Cangkang terluar aplikasi yang selalu ikut dirender; idealnya hanya berisi elemen global, bukan kerangka halaman.'],
        ['NuxtLayout', 'Komponen yang menentukan layout mana yang dipakai oleh halaman saat ini dan merendernya di sekitar <code>&lt;NuxtPage/&gt;</code>.'],
        ['definePageMeta', 'Makro kompilasi untuk menyatakan metadata halaman, termasuk <code>layout</code>, <code>middleware</code>, <code>alias</code>, dan <code>prerender</code>.'],
        ['Slot bawaan', 'Slot tanpa nama yang menerima seluruh konten halaman; ditulis sebagai <code>&lt;slot/&gt;</code> di dalam layout.'],
        ['Slot bernama', 'Slot berlabel seperti <code>judul</code> atau <code>samping</code>, diisi lewat blok <code>&lt;template #nama&gt;</code>.'],
        ['Slot cadangan', 'Isi bawaan sebuah slot yang tampil hanya bila pengisi tidak mengirim konten apa pun.'],
        ['Layout kosong', 'Layout tanpa header, sidebar, maupun footer — dipakai halaman masuk dan pendaratan yang menuntut fokus penuh.'],
        ['Layout bersarang', 'Susunan dua lapis layout di mana <code>&lt;NuxtLayout&gt;</code> dipanggil di dalam berkas layout lain.'],
        ['Komponen pembungkus', 'Komponen biasa yang dipasang di dalam template halaman; alternatif layout untuk bagian yang hanya dipakai sebagian halaman.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat <code>app/layouts/default.vue</code> berisi header dan footer, lalu buktikan keduanya tampil pada tiga halaman berbeda tanpa mengulang kode.</li><li>Tambahkan <code>app/layouts/kosong.vue</code> dan pasang pada halaman masuk; pastikan menu navigasi benar-benar hilang dari halaman tersebut.</li><li>Susun layout dasbor bersarang dengan slot <code>judul</code> dan <code>samping</code>, lalu buat halaman yang mengisi kedua slot sekaligus.</li><li><b>Checkpoint:</b> kamu bisa memilih layout lewat <code>definePageMeta</code>, menjelaskan urutan <code>NuxtLayout</code> dan <code>NuxtPage</code>, menyusun slot bernama, serta memutuskan antara layout dan komponen pembungkus tanpa melihat catatan.</li></ol>'
    }
  ],
  recap: [
    'Kerangka halaman dibagi tiga lapisan: <b><code>app.vue</code></b> sebagai cangkang global, <b>layout</b> sebagai kerangka yang bisa berganti, dan halaman sebagai isi.',
    'Layout memilih dirinya lewat <b><code>definePageMeta({ layout })</code></b>; tanpa pernyataan itu, <code>app/layouts/default.vue</code> yang dipakai.',
    '<code>&lt;slot/&gt;</code> menerima isi halaman, <b>slot bernama</b> diisi dengan <code>&lt;template #nama&gt;</code>, dan slot cadangan menjaga tampilan tetap rapi saat kosong.',
    'Batasi jumlah layout; bagian yang hanya hidup di satu halaman sebaiknya menjadi <b>komponen pembungkus</b>, bukan layout baru.'
  ]
});
