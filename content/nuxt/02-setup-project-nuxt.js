/* ============================================================
   Pelajaran Nuxt — 02: Setup Project: create-nuxt & Struktur Awal
   (Roadmap Level 1 — bab Fondasi)
   ============================================================ */
'use strict';

window.NUXT_LESSONS = window.NUXT_LESSONS || [];

window.NUXT_LESSONS.push({
  id: 'setup-project-nuxt',
  title: 'Setup Project: create-nuxt & Struktur Awal',
  chapter: 'Fondasi',
  duration: '20 menit',
  intro: [
    'Menyiapkan proyek Nuxt terlihat seperti urusan satu perintah, tetapi keputusan kecil di menit-menit pertama menentukan apakah minggu berikutnya dihabiskan untuk menulis kode atau memperbaiki lingkungan. <b>Versi Node yang salah, dua package manager bercampur, atau folder artefak yang ikut ter-commit</b> adalah tiga sumber masalah paling sering — dan ketiganya bisa dicegah sebelum baris pertama ditulis.',
    '<b><code>npm create nuxt@latest</code> menghasilkan proyek yang sudah lengkap</b>: dev server dengan hot reload, TypeScript yang terkonfigurasi, auto-import aktif, Nuxt DevTools, serta konfigurasi minimal di <code>nuxt.config.ts</code>. Tidak ada langkah tersembunyi seperti menulis entry point, mendaftarkan router, atau menyusun webpack — semuanya sudah ditangani kerangka kerja.',
    'Pelajaran ini membahas lima hal yang wajib dipahami sejak awal: prasyarat lingkungan kerja, proses scaffold beserta pilihannya, kelima perintah pada <code>package.json</code>, perbedaan folder <code>.nuxt/</code>, <code>.output/</code>, dan <code>dist/</code>, lalu cara kerja DevTools, hot reload, TypeScript, serta penanganan rahasia lewat <code>.env</code> dan <code>runtimeConfig</code>.'
  ],
  objectives: [
    'Menyiapkan lingkungan Node 22 LTS dan memilih satu package manager yang dipakai konsisten sepanjang proyek',
    'Menjalankan <code>npm create nuxt@latest</code> sambil memahami arti tiap pilihan pada proses scaffold',
    'Menjelaskan fungsi kelima script pada <code>package.json</code> serta membedakan folder <code>.nuxt/</code>, <code>.output/</code>, dan <code>dist/</code>',
    'Menulis <code>nuxt.config.ts</code> minimal, mengatur <code>runtimeConfig</code> bersama <code>.env</code>, serta mengenali perilaku hot reload dan Nuxt DevTools'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Prasyarat: Node 22 LTS dan satu package manager</h3><p><b>Nuxt 4 mensyaratkan Node.js 22 LTS ke atas.</b> Versi yang lebih tua membuat instalasi berhenti di tengah jalan dengan pesan modul native yang membingungkan, sehingga langkah pertama selalu sama: jalankan <code>node -v</code>, dan bila hasilnya kurang dari 22, pasang versi LTS dari nodejs.org atau lewat version manager seperti nvm. Langkah kedua sama pentingnya: pilih <b>satu</b> package manager dan bertahan pada pilihan itu selama proyek hidup.</p><table><thead><tr><th>Package manager</th><th>Perintah membuat proyek</th><th>Kapan memilih</th></tr></thead><tbody><tr><td><b>npm</b></td><td><code>npm create nuxt@latest</code></td><td>Bawaan Node, tanpa instalasi tambahan — pilihan acuan untuk materi ini</td></tr><tr><td><b>pnpm</b></td><td><code>pnpm create nuxt</code></td><td>Instalasi lebih cepat dan hemat disk; aktifkan dengan <code>corepack enable</code></td></tr><tr><td><b>yarn</b></td><td><code>yarn create nuxt</code></td><td>Tim sudah memakai yarn di seluruh monorepo</td></tr><tr><td><b>bun</b></td><td><code>bun create nuxt</code></td><td>Runtime dan resolver paket yang sangat cepat</td></tr></tbody></table><p>Keempat jalur menghasilkan hal yang sama: satu proyek berisi <code>package.json</code>, lockfile milik package manager terpilih, dan struktur Nuxt 4 yang langsung bisa dijalankan. Yang berbeda hanya nama berkas lockfile — <code>package-lock.json</code>, <code>pnpm-lock.yaml</code>, atau <code>bun.lock</code> — dan itulah alasan mencampurnya harus dihindari.</p>'
    },
    {
      type: 'example',
      title: 'Dari terminal kosong sampai dev server berjalan',
      lang: 'bash',
      output: false,
      code: `$ node -v
v22.14.0

# scaffold interaktif create-nuxt (menjawab pertanyaan satu per satu)
$ npm create nuxt@latest toko-online
√ Package manager ... npm
√ Template ... Nuxt starter (rekomendasi)
√ Initialize a git repository? ... yes
√ Install with npm and start now? ... yes

# masuk ke folder proyek dan lihat hasilnya
$ cd toko-online
$ ls
app  server  public  shared  nuxt.config.ts
package.json  tsconfig.json  .gitignore  .env.example

# nyalakan dev server
$ npm run dev
Nuxt 4.7.0 with Node v22.14.0
➜ Local:    http://localhost:3000/
➜ DevTools: http://localhost:3000/__nuxt_devtools__/
✔ Client warmed up in 412ms`,
      explain: [
        'Pertanyaan pada proses scaffold menentukan arah proyek: pilihan package manager menentukan lockfile, pilihan template menentukan seberapa banyak contoh bawaan, dan opsi git memastikan struktur bersih terekam sejak commit pertama.',
        'Daftar berkas hasil <code>ls</code> sudah memuat seluruh kerangka Nuxt 4: <code>app/</code> untuk kode sisi klien, <code>server/</code> untuk Nitro, <code>nuxt.config.ts</code> sebagai satu-satunya titik konfigurasi, dan <code>.env.example</code> sebagai templat variabel lingkungan.',
        'Perintah <code>npm run dev</code> menyalakan Vite dan Nitro sekaligus; baris Local dan DevTools adalah tanda siap pakai. Bila port 3000 sudah terpakai, Nuxt menawarkan port berikutnya tanpa perlu mengubah konfigurasi.'
      ]
    },
    {
      type: 'example',
      title: 'Isi package.json: kelima script yang dipakai sepanjang proyek',
      lang: 'json',
      output: false,
      code: `{
  "name": "toko-online",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "nuxt dev",
    "build": "nuxt build",
    "generate": "nuxt generate",
    "preview": "nuxt preview",
    "prepare": "nuxt prepare",
    "typecheck": "nuxt typecheck"
  },
  "dependencies": {
    "nuxt": "^4.7.0",
    "vue": "^3.5.0",
    "vue-router": "^4.5.0"
  },
  "devDependencies": {
    "typescript": "^5.7.0",
    "vue-tsc": "^2.2.0"
  }
}`,
      explain: [
        'Dependensi utama hanya <code>nuxt</code> — Vue, Vue Router, Vite, dan Nitro ikut terpasang sebagai dependensi turunannya sehingga versinya selalu kompatibel satu sama lain dan tidak perlu dirakit manual.',
        'Script <code>prepare</code> menjalankan <code>nuxt prepare</code> yang menghasilkan folder <code>.nuxt/</code> beserta tsconfig dan deklarasi tipe; perintah ini berguna setelah <code>git clone</code> agar IDE langsung mengenali auto-import sebelum dev server dinyalakan.',
        'Script <code>typecheck</code> memeriksa seluruh berkas <code>.vue</code> dan <code>.ts</code> memakai <code>vue-tsc</code>; menaruhnya di CI mencegah kesalahan tipe lolos sampai produksi.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Lima perintah dan tiga folder hasil</h3><p>Setiap script pada <code>package.json</code> memanggil satu perintah Nuxt dengan hasil yang berbeda. Memahami pemetaannya menghemat waktu saat ada yang terasa aneh, misalnya mengapa perubahan kode belum muncul padahal build sudah dijalankan.</p><table><thead><tr><th>Perintah</th><th>Fungsi</th><th>Hasil</th></tr></thead><tbody><tr><td><code>npm run dev</code></td><td>Dev server + hot reload di port 3000</td><td>Folder <code>.nuxt/</code> diperbarui terus</td></tr><tr><td><code>npm run build</code></td><td>Bundel produksi: server Nitro + aset klien</td><td>Folder <code>.output/</code></td></tr><tr><td><code>npm run generate</code></td><td>Prerender seluruh halaman menjadi situs statis</td><td>Folder <code>dist/</code></td></tr><tr><td><code>npm run preview</code></td><td>Menyajikan hasil build secara lokal</td><td>Tidak menghasilkan folder baru</td></tr><tr><td><code>npm run prepare</code></td><td>Menyiapkan tipe dan tsconfig untuk editor</td><td>Folder <code>.nuxt/</code></td></tr></tbody></table><p>Lalu bagaimana membedakan tiga folder yang sering tertukar?</p><table><thead><tr><th>Folder</th><th>Isi</th><th>Sikap</th></tr></thead><tbody><tr><td><code>.nuxt/</code></td><td>Artefak internal: tsconfig, deklarasi tipe, hasil scan folder</td><td>Sementara — jangan diedit, jangan di-commit</td></tr><tr><td><code>.output/</code></td><td>Hasil <code>nuxt build</code>: server Nitro siap deploy</td><td>Dihasilkan ulang tiap build</td></tr><tr><td><code>dist/</code></td><td>Hasil <code>nuxt generate</code>: HTML + aset statis</td><td>Dihasilkan ulang tiap generate</td></tr></tbody></table><p><b>Aturan emasnya: yang diketik manusia ada di <code>app/</code>, <code>server/</code>, <code>public/</code>, dan <code>nuxt.config.ts</code>; sisanya adalah hasil build.</b> Berkas <code>.gitignore</code> bawaan sudah benar — pastikan tetap memuat <code>node_modules/</code>, <code>.nuxt/</code>, <code>.output/</code>, <code>dist/</code>, <code>.env</code>, <code>.data/</code>, dan <code>coverage/</code> agar artefak serta rahasia tidak pernah masuk ke riwayat Git.</p>'
    },
    {
      type: 'example',
      title: 'nuxt.config.ts dalam bentuk paling minimal',
      lang: 'typescript',
      output: false,
      code: `// nuxt.config.ts
// Bentuk paling minimal: satu ekspor kosong, semua key punya default
export default defineNuxtConfig({})

// defineNuxtConfig di-auto-import, sehingga tidak ada baris import sama sekali
// File ini dibaca oleh Node saat dev, build, dan generate — tidak pernah dikirim ke browser

// Key yang paling sering ditambahkan nanti (semuanya opsional):
//   modules: ['@nuxtjs/google-fonts'],
//   css: ['~/assets/css/main.css'],
//   routeRules: { '/': { prerender: true } },
//   runtimeConfig: { apiSecret: '' },
//   app: { head: { titleTemplate: '%s · Toko Online' } }`,
      explain: [
        'Kosong bukan berarti tanpa konfigurasi: Nuxt sudah menentukan default untuk routing, rendering, alias, dan auto-import, sehingga file ini hanya perlu diisi ketika ada kebutuhan yang keluar dari jalur bawaan.',
        '<code>compatibilityDate</code>, <code>modules</code>, <code>routeRules</code>, dan <code>runtimeConfig</code> adalah key yang paling sering ditambahkan seiring proyek tumbuh; menunda pemakaiannya menjaga konfigurasi tetap mudah dibaca.',
        'Karena <code>defineNuxtConfig</code> datang dari auto-import, editor yang sudah menjalankan <code>nuxt prepare</code> langsung mengenali seluruh key beserta tipenya — termasuk peringatan bila ada key yang salah eja.'
      ]
    },
    {
      type: 'text',
      html: '<h3>TypeScript sejak menit pertama</h3><p>Nuxt 4 ditulis dalam TypeScript dan menyertakannya sebagai bagian dari pengalaman bawaan, jadi tidak ada tahap migrasi di kemudian hari. Berkas konfigurasi memakai <code>nuxt.config.ts</code>, sedangkan <code>tsconfig.json</code> di root proyek hanyalah berkas tipis yang mewarisi pengaturan dari <code>.nuxt/tsconfig.app.json</code>, <code>.nuxt/tsconfig.server.json</code>, dan <code>.nuxt/tsconfig.shared.json</code> — alias, include, dan paths dikelola Nuxt agar selalu sinkron dengan struktur folder.</p><p>Editor mulai mengenali auto-import setelah <code>.nuxt/imports.d.ts</code> dibuat oleh <code>nuxt prepare</code>, <code>nuxt dev</code>, atau <code>nuxt build</code>. Tanpa salah satu dari ketiganya, menulis <code>useFetch</code> akan menampilkan garis merah <i>Cannot find name</i> meskipun kodenya benar. Bila ingin pemeriksaan tipe ketat dijalankan otomatis, pasang <code>typescript</code> dan <code>vue-tsc</code> sebagai devDependencies lalu set <code>typescript: { typeCheck: true }</code> agar ikut diperiksa saat build.</p>'
    },
    {
      type: 'example',
      title: 'runtimeConfig: memisahkan rahasia dari konfigurasi publik',
      lang: 'typescript',
      output: false,
      code: `// nuxt.config.ts
export default defineNuxtConfig({
  runtimeConfig: {
    // hanya dibaca di server — tidak pernah ikut terkirim ke browser
    apiSecret: '',
    stripeKey: '',
    public: {
      // bagian public ikut masuk ke payload halaman
      siteName: 'Toko Online',
      apiBase: '/api',
    },
  },
})

// app/pages/index.vue
const { apiSecret, public: publik } = useRuntimeConfig()
console.log(publik.siteName) // selalu aman ditampilkan di browser
// apiSecret tetap kosong di browser berapa pun caranya membuka DevTools`,
      explain: [
        'Struktur dua lapis inilah yang membuat kebocoran rahasia sulit terjadi: hanya objek <code>public</code> yang diekspos ke klien, sementara <code>apiSecret</code> dan <code>stripeKey</code> tetap berada di memori server.',
        'Nilai default di <code>nuxt.config.ts</code> bisa ditimpa lewat variabel lingkungan dengan pola <code>NUXT_</code> plus nama key berhuruf kapital — <code>NUXT_API_SECRET</code> mengisi <code>apiSecret</code> dan <code>NUXT_PUBLIC_SITE_NAME</code> mengisi <code>public.siteName</code>.',
        'Berkas <code>.env</code> di root proyek adalah tempat menaruh nilai lokal; ia wajib masuk <code>.gitignore</code>, dan yang dikirim ke tim cukup <code>.env.example</code> berisi nama variabel tanpa isinya.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Nuxt DevTools dan hot module replacement</h3><p>Perintah <code>nuxt dev</code> menyalakan dua hal sekaligus: aplikasi di <code>http://localhost:3000</code> dan panel <b>Nuxt DevTools</b> di <code>/__nuxt_devtools__</code>. Panel itu bisa dibuka lewat tombol melayang di pojok layar atau dengan mengetik URL-nya langsung; isinya memetakan modules yang termuat, daftar route, timeline request, konfigurasi runtime, hingga integrasi Vue DevTools — semuanya tanpa memasang ekstensi browser tambahan.</p><p>Sisi lain dari pengalaman pengembangan adalah <b>hot module replacement</b>. Perilakunya berlapis:</p><ul><li>Mengubah template atau logika di <code>app/pages/</code> dan <code>app/components/</code> → modul diganti di tempat, <b>halaman tidak dimuat ulang</b>, state seperti isi input tetap utuh.</li><li>Menambah komposable atau utilitas baru di <code>app/composables/</code> → memicu pemuatan ulang penuh supaya daftar auto-import dibangun ulang.</li><li>Mengubah <code>nuxt.config.ts</code> atau <code>.env</code> → dev server melakukan restart; terminal menampilkan pesan restart, bukan error.</li><li>Mengubah <code>server/api/</code> → handler Nitro diganti tanpa menyentuh sisi klien.</li></ul><p>Kebiasaan yang membantu: biarkan terminal terlihat di samping browser. Pesan restart dan peringatan modul di sana adalah jendela paling jujur ke apa yang sebenarnya dilakukan Nuxt di balik layar.</p>'
    },
    {
      type: 'example',
      title: 'Empat perintah dan keluaran yang diharapkan dari masing-masing',
      lang: 'bash',
      output: false,
      code: `# 1. mode pengembangan — hot reload aktif
$ npm run dev
Nuxt 4.7.0 with Node v22.14.0
➜ Local:    http://localhost:3000/
➜ DevTools: http://localhost:3000/__nuxt_devtools__/

# setelah app.vue disimpan — HMR, tanpa pemuatan ulang penuh
✔ client  updated in 38ms (21 modules)

# 2. bundel produksi — menghasilkan folder .output/
$ npm run build
✔ Client built in 4.1s
✔ Server built in 2.8s
✔ nitro   output generated  .output/server/index.mjs

# 3. uji hasil build secara lokal
$ npm run preview
➜ Local:    http://localhost:3000/

# 4. situs statis — menghasilkan folder dist/
$ npm run generate
✔ Prerendered 12 routes in 3.4s
✔ nitro   output generated  dist/`,
      explain: [
        'Keluaran dev server menyebutkan dua URL sekaligus karena ada dua proses: Vite melayani kode sisi klien dan Nitro melayani render serta API — keduanya berada di satu port sehingga tidak perlu mengatur proxy.',
        '<code>preview</code> berbeda dari <code>dev</code>: ia menjalankan hasil <code>build</code>, sehingga perilakunya mendekati produksi — kompresi, minifikasi, dan mode SSR yang sesungguhnya ikut teruji sebelum deploy.',
        'Baris <code>Prerendered 12 routes</code> pada <code>generate</code> menunjukkan seluruh halaman sudah dibuat menjadi HTML statis; angka itu pula yang dipakai untuk memverifikasi tidak ada halaman yang luput dari prerender.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: dari proyek kosong sampai hot reload bekerja',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  h3 { margin: 0 0 8px; font-size: 14px; }
  .wrap { display: flex; gap: 12px; flex-wrap: wrap; }
  .col { flex: 1 1 250px; }
  .lbl { font-size: 10.5px; font-weight: 700; text-transform: uppercase; letter-spacing: .05em; color: #64748b; margin: 8px 0 4px; }
  .steps button { display: block; width: 100%; text-align: left; margin-bottom: 6px; padding: 8px 10px;
                  border: 1px solid #cbd5e1; background: #fff; border-radius: 6px; font-size: 12.5px;
                  cursor: pointer; color: #334155; font-family: ui-monospace, monospace; }
  .steps button:hover { border-color: #94a3b8; }
  .steps button.done { background: #f0fdf4; border-color: #86efac; color: #15803d; font-weight: 700; }
  .term { background: #0f172a; color: #a5f3fc; font-family: ui-monospace, monospace; font-size: 11.5px;
          padding: 10px; border-radius: 6px; min-height: 168px; white-space: pre-wrap; line-height: 1.5; }
  .term b { color: #4ade80; }
  .term i { color: #facc15; font-style: normal; }
  .folders { display: flex; gap: 6px; flex-wrap: wrap; }
  .chip { padding: 4px 10px; border-radius: 9999px; font-size: 11.5px; font-weight: 700;
          background: #f1f5f9; color: #94a3b8; border: 1px dashed #cbd5e1; font-family: ui-monospace, monospace; }
  .chip.on { background: #eef2ff; color: #4338ca; border: 1px solid #a5b4fc; border-style: solid; }
  .note { font-size: 12px; color: #475569; background: #fff; border: 1px solid #e2e8f0;
          border-radius: 6px; padding: 8px 10px; margin-top: 8px; min-height: 54px; }
  .foot { margin-top: 10px; font-size: 12px; background: #0f172a; color: #94a3b8; padding: 8px 10px; border-radius: 6px; }
  .foot b { color: #38bdf8; }
</style>
</head>
<body>
<h3>Simulasi: proyek Nuxt baru, urutan langkah yang benar</h3>
<div class="wrap">
  <div class="col steps" id="steps">
    <button data-i="0">1 · node -v</button>
    <button data-i="1">2 · npm create nuxt@latest toko</button>
    <button data-i="2">3 · npm install</button>
    <button data-i="3">4 · npm run dev</button>
    <button data-i="4">5 · buka /__nuxt_devtools__</button>
    <button data-i="5">6 · ubah teks app.vue (HMR)</button>
    <button data-i="6">7 · npm run build</button>
    <button data-i="7">8 · npm run generate</button>
  </div>
  <div class="col">
    <div class="term" id="term">$ jalankan langkah di kiri secara berurutan</div>
    <div class="lbl">Folder yang muncul</div>
    <div class="folders">
      <span class="chip" id="c-nuxt">.nuxt/</span>
      <span class="chip" id="c-output">.output/</span>
      <span class="chip" id="c-dist">dist/</span>
    </div>
    <div class="lbl">Catatan langkah</div>
    <div class="note" id="note">Langkah 1 memastikan Node 22 LTS; tanpa itu instalasi bisa gagal di tengah.</div>
  </div>
</div>
<div class="foot" id="foot">Sudah dicoba: <b>0 dari 8 langkah</b> — mulai dari cek versi Node.</div>
<script>
  var done = {};
  var reloads = 0;
  var out = [];
  var steps = [
    {
      line: '<b>$ node -v</b>\\nv22.14.0  <i>-> syarat Nuxt 4 terpenuhi</i>',
      note: 'Node 22 LTS adalah ambang batas Nuxt 4; versi lebih tua membuat instalasi berhenti dengan pesan modul native.'
    },
    {
      line: '<b>$ npm create nuxt@latest toko</b>\\n√ Package manager ... npm\\n√ Template ... Nuxt starter\\n<i>-> struktur app/, server/, nuxt.config.ts siap</i>',
      note: 'Scaffold sudah menanyakan package manager sekaligus — pilihan inilah yang menentukan lockfile proyek.'
    },
    {
      line: '<b>$ npm install</b>\\nadded 312 packages in 6s\\n<i>-> node_modules/ dan package-lock.json dibuat</i>',
      note: 'Hanya nuxt sebagai dependensi utama; Vue, Vite, dan Nitro ikut terpasang sebagai dependensi turunannya.'
    },
    {
      line: '<b>$ npm run dev</b>\\nNuxt 4.7.0 with Node v22.14.0\\n➜ Local: http://localhost:3000/\\n<i>-> folder .nuxt/ dibangun ulang</i>',
      note: 'Dev server menyalakan Vite dan Nitro sekaligus di satu port; folder .nuxt/ lahir dari sini.',
      folder: 'nuxt'
    },
    {
      line: '<b>$ buka http://localhost:3000/__nuxt_devtools__</b>\\n✔ modules  ✔ routes  ✔ timeline  ✔ config',
      note: 'DevTools menampilkan daftar module, route, dan timeline request tanpa memasang ekstensi browser — semuanya berasal dari proses yang sama.'
    },
    {
      line: '<b>$ ubah app.vue lalu simpan</b>\\n✔ client updated in 38ms (21 modules)\\n<i>-> pemuatan ulang halaman: 0 kali</i>',
      note: 'HMR mengganti modul di tempat: teks berubah, state halaman tetap utuh, dan browser tidak melakukan reload penuh.',
      reload: true
    },
    {
      line: '<b>$ npm run build</b>\\n✔ Client built in 4.1s\\n✔ Server built in 2.8s\\n<i>-> folder .output/ dibuat</i>',
      note: '.output/ berisi server Nitro siap deploy — folder ini tidak pernah disentuh tangan.',
      folder: 'output'
    },
    {
      line: '<b>$ npm run generate</b>\\n✔ Prerendered 12 routes in 3.4s\\n<i>-> folder dist/ dibuat</i>',
      note: 'dist/ berisi HTML statis untuk CDN; angka route menunjukkan halaman mana saja yang berhasil diprarender.',
      folder: 'dist'
    }
  ];

  var term = document.getElementById('term');
  var note = document.getElementById('note');
  var foot = document.getElementById('foot');

  function render() {
    term.innerHTML = out.join('\\n');
    term.scrollTop = term.scrollHeight;
    var n = 0;
    for (var k in done) if (done[k]) n++;
    foot.innerHTML = 'Sudah dicoba: <b>' + n + ' dari 8 langkah</b> — ' +
      (n === 8 ? 'seluruh alur setup sudah dicoba, dari cek Node sampai generate.' :
        'lanjutkan berurutan agar urutan sebab-akibatnya terlihat.');
  }

  var btns = document.querySelectorAll('#steps button');
  for (var i = 0; i < btns.length; i++) {
    btns[i].onclick = function () {
      var idx = +this.getAttribute('data-i');
      var s = steps[idx];
      if (done[idx]) return;
      done[idx] = true;
      this.className = 'done';
      out.push(s.line);
      note.textContent = s.note;
      if (s.folder === 'nuxt') document.getElementById('c-nuxt').className = 'chip on';
      if (s.folder === 'output') document.getElementById('c-output').className = 'chip on';
      if (s.folder === 'dist') document.getElementById('c-dist').className = 'chip on';
      if (s.reload) reloads++;
      render();
    };
  }
</script>
</body>
</html>`,
      hint: 'Jalankan langkah berurutan dari cek versi Node sampai generate, lalu perhatikan folder mana yang baru muncul pada tiap perintah dan berapa kali halaman dimuat ulang saat HMR bekerja.'
    },
    {
      type: 'tip',
      title: 'Menjaga proyek tetap bersih sejak menit pertama',
      text: '<p>Tiga kebiasaan kecil yang terbayar mahal nanti: <b>pertama</b>, simpan <code>.env.example</code> berisi nama variabel tanpa nilai agar rekan kerja tahu apa yang perlu diisi setelah <code>git clone</code>. <b>Kedua</b>, jalankan <code>npm run prepare</code> setelah clone agar <code>.nuxt/</code> dan tsconfig langsung tersedia untuk editor. <b>Ketiga</b>, kunci satu package manager lewat field <code>packageManager</code> pada <code>package.json</code> bila tim terdiri dari beberapa orang — dua lockfile yang berbeda di satu repositori adalah awal dari masalah instalasi yang sulit ditebak.</p>'
    },
    {
      type: 'warn',
      title: 'Jebakan klasik pada tahap setup',
      text: '<ul><li><b>Node versi lama.</b> Gejalanya beragam: instalasi modul native gagal, dev server langsung mati, atau tipe generik aneh. Cek dengan <code>node -v</code> sebelum menyalahkan konfigurasi.</li><li><b>Mencampur package manager.</b> Menjalankan <code>pnpm install</code> di proyek yang lockfile-nya <code>package-lock.json</code> menghasilkan dua sumber kebenaran. Pilih satu, lalu hapus lockfile yang bukan miliknya bila terlanjur terbentuk.</li><li><b>Menganggap <code>.nuxt/</code> sebagai sumber kode.</b> Folder itu dibangun ulang kapan saja; perubahan di dalamnya hilang saat dev server berikutnya dinyalakan, dan justru menimbulkan konflik merge.</li><li><b>Menaruh rahasia di berkas yang ikut ter-commit.</b> <code>.env</code> wajib masuk <code>.gitignore</code>, dan nilai yang aman untuk dikirim ke browser hanya yang berada di bawah blok <code>public</code>.</li><li><b>Bingung mengapa perubahan tidak terlihat.</b> <code>npm run preview</code> menyajikan hasil <code>build</code> lama; perubahan terbaru baru muncul setelah <code>npm run build</code> dijalankan ulang.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['create-nuxt', 'Generator proyek resmi yang dipanggil lewat <code>npm create nuxt@latest</code>; menjawab pertanyaan scaffold lalu menghasilkan struktur Nuxt 4 lengkap.'],
        ['package manager', 'Alat mengelola dependensi — npm, pnpm, yarn, atau bun — yang menentukan perintah instalasi dan jenis lockfile sebuah proyek.'],
        ['nuxt.config.ts', 'Satu berkas titik konfigurasi proyek; seluruh key bersifat opsional dan dibaca oleh Node saat dev, build, maupun generate.'],
        ['nuxt prepare', 'Perintah yang membangun folder <code>.nuxt/</code> beserta tsconfig dan deklarasi tipe tanpa menjalankan server; berguna setelah clone.'],
        ['HMR', 'Hot module replacement: mekanisme mengganti modul yang berubah di tempat sehingga halaman tidak dimuat ulang dan state pengguna tetap utuh.'],
        ['Nuxt DevTools', 'Panel bawaan di rute <code>/__nuxt_devtools__</code> yang menampilkan modules, routes, timeline request, dan konfigurasi runtime.'],
        ['.nuxt/', 'Folder artefak internal berisi tsconfig, deklarasi tipe, dan hasil scan folder; dibangun ulang otomatis dan tidak boleh di-commit.'],
        ['.output/', 'Hasil <code>nuxt build</code>: server Nitro siap deploy beserta aset klien yang sudah dikompresi.'],
        ['dist/', 'Hasil <code>nuxt generate</code>: kumpulan HTML dan aset statis yang disajikan lewat CDN tanpa server.'],
        ['runtimeConfig', 'Objek konfigurasi berlapis pada <code>nuxt.config.ts</code> — <code>public</code> diekspos ke browser, sisanya hanya dibaca di server — dan bisa ditimpa variabel <code>NUXT_</code>.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Pasang Node 22 LTS, buat proyek bernama <code>latihan-setup</code> dengan <code>npm create nuxt@latest</code>, lalu catat tiap pertanyaan yang muncul beserta arti pilihannya.</li><li>Bandingkan isi <code>package.json</code> hasil scaffold dengan tabel kelima script di pelajaran ini, lalu jalankan <code>npm run preview</code> tanpa pernah menjalankan build dan jelaskan apa yang tampil serta mengapa.</li><li>Tambahkan dua key pada <code>nuxt.config.ts</code> — <code>runtimeConfig</code> dengan satu rahasia dan satu nilai <code>public</code> — lalu buktikan lewat DevTools bahwa hanya nilai public yang sampai ke browser.</li><li><b>Checkpoint:</b> pemain mampu menyiapkan proyek Nuxt dari terminal kosong, menjelaskan peran tiap script dan isi folder <code>.nuxt/</code>, <code>.output/</code>, serta <code>dist/</code>, dan menunjukkan bagaimana HMR serta DevTools bekerja tanpa membuka catatan.</li></ol>'
    }
  ],
  recap: [
    '<b>Node 22 LTS ke atas</b> dan satu package manager yang konsisten adalah prasyarat; <code>npm create nuxt@latest</code> lalu menghasilkan proyek lengkap dengan pilihan template dan git bawaan.',
    'Lima script utama: <b>dev</b> untuk pengembangan, <b>build</b> ke <code>.output/</code>, <b>generate</b> ke <code>dist/</code>, <b>preview</b> untuk menguji hasil build, dan <b>prepare</b> untuk menyiapkan tipe editor.',
    '<code>nuxt.config.ts</code> boleh sangat minimal karena semua key punya default; TypeScript bekerja penuh lewat warisan tsconfig ke <code>.nuxt/</code> dan deklarasi tipe yang dibuat <code>nuxt prepare</code>.',
    'Rahasia dikelola lewat <code>runtimeConfig</code> dua lapis dan <code>.env</code> berprefiks <code>NUXT_</code>, sementara DevTools di <code>/__nuxt_devtools__</code> dan HMR membuat proses pengembangan terpantau tanpa memuat ulang halaman.'
  ]
});
