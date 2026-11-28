/* ============================================================
   Pelajaran Svelte — Tahap 0: Mengenal Svelte & Pendekatan Compiler
   ============================================================ */
'use strict';

window.SVELTE_LESSONS = window.SVELTE_LESSONS || [];

window.SVELTE_LESSONS.push({
  id: 'mengenal-svelte',
  title: 'Mengenal Svelte, Compiler, dan Svelte 5 Runes',
  chapter: 'Fondasi',
  duration: '15 menit',
  intro: [
    'Sebagian besar framework UI modern bekerja seperti kurir yang membawa lemari perkakas lengkap ke browser pengguna: setiap kali data berubah, runtime di browser membandingkan pohon virtual (Virtual DOM) lalu menambal DOM asli. <b>Svelte</b> mengambil jalan berbeda: ia adalah <b>compiler</b>. Semua pekerjaan berat — menganalisis template, melacak ketergantungan state, dan menulis instruksi pembaruan DOM yang presisi — dikerjakan saat proses <i>build</i>, bukan di browser pengguna.',
    'Hasilnya terasa langsung: ukuran bundle lebih kecil, tidak ada overhead Virtual DOM diffing, dan kode yang kamu tulis di file <code>.svelte</code> tetap dekat dengan HTML, CSS, dan JavaScript standar. Di era <b>Svelte 5</b>, sistem reaktivitasnya berevolusi menjadi <b>Runes</b> (<code>$state</code>, <code>$derived</code>, <code>$effect</code>, <code>$props</code>) yang eksplisit, konsisten, dan bisa dipakai baik di dalam komponen maupun di file JavaScript/TypeScript biasa.',
    'Di pelajaran pertama ini kamu akan memahami cara kerja compiler Svelte, perbandingannya dengan framework lain, mengenal Svelte 5 Runes, membuat project resmi dengan CLI <code>sv</code>, membedah anatomi file <code>.svelte</code>, menjalankan dev server, dan membangun mini-project halaman profil.'
  ],
  objectives: [
    'Menjelaskan perbedaan pendekatan compiler Svelte dengan framework berbasis Virtual DOM',
    'Mengenal peran Svelte 5 Runes sebagai fondasi reaktivitas modern',
    'Membuat project Svelte baru menggunakan template resmi dan memahami struktur foldernya',
    'Membedakan peran blok script, markup, dan style di dalam file .svelte',
    'Menjalankan development server dan membangun halaman profil sederhana'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Apa Itu Svelte dan Pendekatan Compiler-nya?</h3><p><b>Svelte</b> adalah framework UI deklaratif untuk membangun antarmuka web. Jika React atau Vue membawa mesin runtime + Virtual DOM ke browser untuk membandingkan tampilan lama dan baru saat state berubah, Svelte mengompilasi komponenmu saat build menjadi instruksi JavaScript yang langsung menyentuh simpul DOM spesifik yang berubah.</p><figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 185" width="760" role="img" aria-label="Perbandingan alur Virtual DOM vs Compiler Svelte">
        <rect x="16" y="18" width="728" height="68" rx="10" class="u-box"/>
        <text x="112" y="47" class="u-title">Framework Virtual DOM</text>
        <text x="112" y="67" class="u-lbl" text-anchor="middle">Kerja berat di browser</text>
        <rect x="220" y="30" width="150" height="44" rx="8" class="u-hd"/>
        <text x="295" y="56" class="u-sub" text-anchor="middle">State berubah</text>
        <line x1="374" y1="52" x2="404" y2="52" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="408" y="30" width="160" height="44" rx="8" class="u-hd"/>
        <text x="488" y="56" class="u-sub" text-anchor="middle">Diff Virtual DOM</text>
        <line x1="572" y1="52" x2="602" y2="52" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="606" y="30" width="122" height="44" rx="8" class="u-box"/>
        <text x="667" y="56" class="u-sub" text-anchor="middle">Patch DOM</text>

        <rect x="16" y="102" width="728" height="68" rx="10" class="u-hl"/>
        <text x="112" y="131" class="u-title">Svelte (Compiler)</text>
        <text x="112" y="151" class="u-lbl" text-anchor="middle">Kerja berat saat build</text>
        <rect x="220" y="114" width="150" height="44" rx="8" class="u-box"/>
        <text x="295" y="140" class="u-sub" text-anchor="middle">File .svelte</text>
        <line x1="374" y1="136" x2="404" y2="136" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="408" y="114" width="160" height="44" rx="8" class="u-box"/>
        <text x="488" y="140" class="u-sub" text-anchor="middle">Svelte Compiler</text>
        <line x1="572" y1="136" x2="602" y2="136" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="606" y="114" width="122" height="44" rx="8" class="u-box"/>
        <text x="667" y="140" class="u-sub" text-anchor="middle">Update DOM langsung</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 0.1</b> — Virtual DOM melakukan perbandingan struktur di browser, sedangkan Svelte menyusun pembaruan DOM langsung saat build</figcaption></figure>`
    },
    {
      type: 'text',
      html: '<h3>Perbedaan Svelte dengan Framework UI Lain</h3><p>Secara garis besar, seluruh framework modern bertujuan sama: menjaga tampilan selaras dengan state. Yang membedakan adalah sintaks, model eksekusi, dan ergonominya:</p><table class="vocab"><tr><th>Aspek</th><th>Svelte 5</th><th>React</th><th>Vue 3</th></tr><tr><td><b>Mekanisme update</b></td><td>Compiler + Signals (Runes), tanpa Virtual DOM</td><td>Virtual DOM diffing + fiber scheduler</td><td>Virtual DOM + compiler-assisted reactivity</td></tr><tr><td><b>Format file</b></td><td><code>.svelte</code> (HTML + JS + CSS dalam satu file)</td><td><code>.jsx</code> / <code>.tsx</code> (HTML di dalam JS)</td><td><code>.vue</code> (SFC dengan template, script, style)</td></tr><tr><td><b>Reactivity</b></td><td>Eksplisit lewat Runes (<code>$state</code>, <code>$derived</code>)</td><td><code>useState</code>, <code>useMemo</code>, immutable update</td><td><code>ref</code>, <code>reactive</code>, <code>computed</code></td></tr><tr><td><b>Scoped CSS</b></td><td>Bawaan otomatis pada tag <code>&lt;style&gt;</code></td><td>Butuh CSS Modules / CSS-in-JS / Tailwind</td><td>Memakai atribut <code>&lt;style scoped&gt;</code></td></tr><tr><td><b>Ukuran runtime</b></td><td>Sangat tipis (hanya helper kecil hasil compile)</td><td>Memuat React + ReactDOM</td><td>Memuat runtime Vue</td></tr></table>'
    },
    {
      type: 'text',
      html: '<h3>Svelte 5 dan Konsep Runes</h3><p>Di Svelte versi lama (Svelte 3 &amp; 4), reaktivitas bergantung pada sintaks khusus compiler seperti deklarasi <code>let count = 0</code> yang otomatis reaktif di level teratas file <code>.svelte</code> dan label JavaScript <code>$:</code>. Pola itu ringkas, tetapi membingungkan ketika logika dipindah ke file <code>.js</code> biasa atau saat bekerja dengan object bersarang.</p><p><b>Svelte 5</b> memperkenalkan <b>Runes</b> — simbol berawalan tanda <code>$</code> yang dikenali compiler Svelte sebagai primitif reaktif eksplisit. Empat rune terpenting yang akan menjadi tulang punggung belajarmu:</p><ul><li><code>$state</code> — mendeklarasikan data reaktif.</li><li><code>$derived</code> — menghitung nilai turunan otomatis dari state lain.</li><li><code>$effect</code> — menjalankan side effect saat state yang dibaca berubah.</li><li><code>$props</code> — menerima data dari komponen induk.</li></ul>'
    },
    {
      type: 'example',
      title: 'Komponen pertama Svelte 5 (.svelte)',
      lang: 'html',
      output: false,
      code: `<script>
  // 1. Bagian logika & state (JavaScript / TypeScript)
  let nama = $state('Siti');
  let jumlahKlik = $state(0);

  function tambahKlik() {
    jumlahKlik += 1;
  }
</script>

<!-- 2. Bagian markup HTML + ekspresi dinamis -->
<section class="kartu">
  <h1>Halo, {nama}!</h1>
  <p>Tombol sudah ditekan {jumlahKlik} kali.</p>
  <button onclick={tambahKlik}>Klik Saya</button>
</section>

<!-- 3. Bagian styling (otomatis scoped ke komponen ini saja) -->
<style>
  .kartu {
    padding: 16px;
    border-radius: 10px;
    border: 1px solid #e2e8f0;
  }
  button {
    background: #ff3e00;
    color: white;
    border: none;
    padding: 8px 14px;
    border-radius: 6px;
    cursor: pointer;
  }
</style>`,
      explain: [
        'Setiap file <code>.svelte</code> terbagi menjadi tiga blok opsional: <code>&lt;script&gt;</code> untuk logika, markup HTML di luar tag khusus, dan <code>&lt;style&gt;</code> untuk CSS lokal.',
        'Aturan CSS <code>button { ... }</code> di dalam komponen ini tidak akan bocor ke <code>&lt;button&gt;</code> di komponen lain karena compiler menambahkan kelas hash unik.',
        '<code>$state(0)</code> membuat variabel reaktif; mengubah nilainya dengan <code>jumlahKlik += 1</code> langsung memperbarui teks di dalam DOM.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Membuat Project Svelte Resmi &amp; Menjalankan Dev Server</h3><p>Project Svelte modern (Svelte 5 + Vite) dibuat menggunakan CLI resmi <code>sv</code>. Untuk belajar fokus pada Svelte tanpa kerumitan routing server dulu, pilih template <b>Svelte minimal (Vite)</b> — bukan SvelteKit dulu, meskipun CLI-nya sama.</p>'
    },
    {
      type: 'example',
      title: 'Membuat project Svelte 5 dengan npx sv create',
      lang: 'bash',
      output: false,
      code: `# Buat project baru dengan CLI resmi Svelte
npx sv create belajar-svelte
# Pilih:
# - Template: Svelte minimal (atau Vite + Svelte)
# - Type checking: No dulu (atau TypeScript bila siap)

cd belajar-svelte
npm install
npm run dev

# Terminal akan menampilkan URL lokal, biasanya:
#   VITE v6.x  ready in 220 ms
#   -> Local: http://localhost:5173/`,
      explain: [
        '<code>npx sv create</code> adalah generator resmi terbaru ekosistem Svelte (menggantikan <code>npm create vite</code> sebagai jalur utama resmi).',
        '<code>npm run dev</code> menjalankan server Vite dengan Hot Module Replacement (HMR): perubahan di editor langsung muncul di browser tanpa reload penuh.'
      ]
    },
    {
      type: 'example',
      title: 'Struktur folder dasar project Svelte + Vite',
      lang: 'text',
      output: false,
      code: `belajar-svelte/
├── index.html          # dokumen HTML tunggal tempat aplikasi dimount
├── package.json        # dependensi (svelte, vite, @sveltejs/vite-plugin-svelte)
├── svelte.config.js    # konfigurasi preprocessor & opsi compiler Svelte
├── vite.config.js      # konfigurasi bundler Vite + plugin Svelte
└── src/
    ├── main.js         # titik masuk: memanggil mount(App, { target })
    ├── app.css         # gaya global aplikasi
    ├── App.svelte      # komponen akar aplikasi
    └── lib/            # folder komponen & helper reusable`,
      explain: [
        'Di <code>src/main.js</code>, Svelte 5 memakai fungsi <code>mount(App, { target: document.getElementById(\'app\') })</code> (pada Svelte 4 sebelumnya memakai <code>new App(...)</code>).',
        'Semua komponen baru biasanya diletakkan di <code>src/lib/</code> agar rapi dan mudah diimpor dari <code>App.svelte</code>.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Mini-Project Tahap 0: Halaman Profil Sederhana</h3><p>Untuk membuktikan pemahaman Tahap 0, buatlah halaman profil pribadi di <code>src/App.svelte</code> yang memuat: bagian header (nama, peran, bio singkat), daftar keahlian, info kontak, dan satu tombol interaktif sederhana (misalnya tombol ubah status atau tampilkan email). Ubah teks, struktur markup, dan warna CSS-nya, lalu amati perubahan langsung di dev server.</p>'
    },
    {
      type: 'example',
      title: 'Referensi solusi Mini-Project: Profil.svelte',
      lang: 'html',
      output: false,
      code: `<script>
  let nama = 'Asep Komarudin';
  let peran = 'Frontend Developer';
  let tampilkanKontak = $state(false);
</script>

<main class="profil">
  <header class="kepala">
    <h1>{nama}</h1>
    <p class="peran">{peran}</p>
    <p>Sedang mendalami Svelte 5 dari dasar sampai mahir.</p>
  </header>

  <section class="bagian">
    <h2>Keahlian</h2>
    <ul>
      <li>HTML &amp; CSS Semantik</li>
      <li>JavaScript Modern</li>
      <li>Svelte 5 Runes</li>
    </ul>
  </section>

  <section class="bagian">
    <button onclick={() => (tampilkanKontak = !tampilkanKontak)}>
      {tampilkanKontak ? 'Sembunyikan Kontak' : 'Lihat Kontak'}
    </button>
    {#if tampilkanKontak}
      <p class="kontak">Email: asep@contoh.id · GitHub: @asep</p>
    {/if}
  </section>
</main>

<style>
  .profil { max-width: 560px; margin: 24px auto; font-family: system-ui, sans-serif; }
  .kepala { border-bottom: 2px solid #ff3e00; padding-bottom: 12px; }
  .peran { color: #ff3e00; font-weight: 600; margin: 4px 0; }
  .bagian { margin-top: 18px; }
  button { background: #ff3e00; color: #fff; border: 0; padding: 8px 14px; border-radius: 6px; cursor: pointer; }
  .kontak { margin-top: 10px; background: #fff7ed; padding: 10px; border-radius: 6px; }
</style>`,
      explain: [
        'Halaman profil ini menggabungkan ketiga bagian komponen <code>.svelte</code>: <code>&lt;script&gt;</code> dengan <code>$state</code>, markup kondisional, dan scoped <code>&lt;style&gt;</code>.',
        'Coba ubah warna <code>#ff3e00</code> atau tambah bagian pengalaman kerja di editor proyek lokalmu untuk melihat HMR bekerja instan.'
      ]
    },
    {
      type: 'tip',
      title: 'Fokus ke Svelte 5 Runes Terlebih Dahulu',
      text: 'Saat mencari referensi di internet, kamu akan sering menemukan tutorial Svelte 4 yang memakai <code>export let</code> atau <code>$:</code>. Untuk project baru, prioritaskan sintaks <b>Svelte 5 Runes</b> karena jauh lebih konsisten dan menjadi standar resmi Svelte ke depan.'
    },
    {
      type: 'warn',
      title: 'Jangan Langsung Memulai dengan SvelteKit Jika Fokus Masih Dasar UI',
      text: 'SvelteKit menambahkan konsep routing berbasis folder, SSR, load function, dan form actions. Kuasai dulu fondasi komponen Svelte di Vite minimal sebelum melompat ke SvelteKit agar tidak bingung membedakan mana fitur Svelte dan mana fitur SvelteKit.'
    },
    {
      type: 'vocab',
      items: [
        ['Compiler', 'Alat yang menerjemahkan file .svelte saat build menjadi JavaScript efisien yang langsung memperbarui DOM.'],
        ['Svelte 5 Runes', 'Primitif reaktif eksplisit berawalan $ (seperti $state, $derived, $effect, $props) yang menggantikan sintaks implisit lama.'],
        ['Component (.svelte)', 'Unit UI mandiri yang membungkus script, markup HTML, dan style CSS dalam satu berkas.'],
        ['Scoped CSS', 'Aturan CSS di dalam tag <style> komponen yang otomatis dibatasi hanya untuk elemen di komponen itu saja.'],
        ['HMR', 'Hot Module Replacement: fitur dev server yang memperbarui komponen di browser secara instan saat kode disimpan.'],
        ['mount()', 'Fungsi Svelte 5 di src/main.js untuk menempelkan komponen akar ke elemen DOM target di index.html.']
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: eksperimen markup & styling halaman profil',
      lang: 'html',
      hint: 'Ini sandbox HTML/CSS/JS di browser untuk mencoba tata letak dan interaksi profil sebelum menulis versi .svelte di editor lokalmu.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <title>Profil Svelte</title>
  <style>
    body { font-family: system-ui, sans-serif; margin: 0; padding: 24px; background: #fffaf7; color: #1e293b; }
    .profil { max-width: 480px; margin: 0 auto; background: #fff; padding: 20px; border-radius: 12px; border: 1px solid #fed7aa; }
    h1 { margin: 0; font-size: 22px; }
    .peran { color: #ff3e00; font-weight: 600; margin: 4px 0 12px; }
    button { background: #ff3e00; color: #fff; border: 0; padding: 8px 14px; border-radius: 8px; cursor: pointer; font-weight: 600; }
    .kontak { margin-top: 12px; padding: 10px 12px; background: #fff7ed; border-radius: 8px; display: none; }
    .kontak.tampil { display: block; }
  </style>
</head>
<body>
  <main class="profil">
    <h1>Asep Komarudin</h1>
    <div class="peran">Frontend Developer</div>
    <p>Belajar Svelte 5 dari dasar: compiler cepat, kode ringkas, dan scoped CSS bawaan.</p>
    <button id="btn-kontak">Lihat Kontak</button>
    <div id="box-kontak" class="kontak">Email: asep@contoh.id · Kota: Bandung</div>
  </main>
  <script>
    const btn = document.getElementById('btn-kontak');
    const box = document.getElementById('box-kontak');
    btn.addEventListener('click', () => {
      const terbuka = box.classList.toggle('tampil');
      btn.textContent = terbuka ? 'Sembunyikan Kontak' : 'Lihat Kontak';
    });
  <\/script>
</body>
</html>`
    }
  ],
  recap: [
    'Svelte adalah UI compiler yang menerjemahkan komponen saat build menjadi pembaruan DOM langsung tanpa Virtual DOM.',
    'Svelte 5 memperkenalkan Runes ($state, $derived, $effect, $props) agar reaktivitas eksplisit dan portable.',
    'Project resmi dibuat dengan npx sv create dan dijalankan menggunakan npm run dev.',
    'File .svelte memadukan <script>, markup HTML, dan <style> yang otomatis scoped ke komponen tersebut.'
  ]
});
