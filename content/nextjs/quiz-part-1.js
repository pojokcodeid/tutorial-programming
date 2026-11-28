/* ============================================================
   Kuis Next.js — bagian 1 (pelajaran 01–06)
   ============================================================ */
'use strict';

window.NEXTJS_QUIZ_POOL = window.NEXTJS_QUIZ_POOL || [];

window.NEXTJS_QUIZ_POOL.push(
/* ---------------- Pelajaran 01 — Pengenalan Next.js ---------------- */
  {
    id: 'nx01',
    q: 'React polos membutuhkan pustaka tambahan untuk routing, sedangkan Next.js App Router menentukan rute berdasarkan…',
    options: [
      'Daftar rute yang dideklarasikan dalam berkas routes.json',
      'Struktur folder di dalam app/ — setiap folder menjadi URL dan page.tsx membuatnya hidup',
      'Atribut path pada setiap komponen React',
      'Konfigurasi terpisah di next.config.ts untuk setiap halaman'
    ],
    answer: 1,
    explain: 'App Router memakai filesystem routing: nama folder menyusun URL, sedangkan page.tsx menjadi penanda bahwa rute itu benar-benar ada. Karena itu tidak ada daftar rute yang harus didaftarkan atau dijaga secara manual seperti pada react-router.'
  },
  {
    id: 'nx02',
    q: 'Perbedaan paling mendasar antara Pages Router dan App Router terletak pada…',
    options: [
      'Pages Router hanya mendukung JavaScript, sedangkan App Router hanya mendukung TypeScript',
      'Pages Router memakai _app.tsx tunggal untuk semua halaman, App Router memakai layout.tsx yang bersarang dan bertahan saat navigasi',
      'Pages Router hanya bisa dirender di server, App Router hanya bisa dirender di browser',
      'Pages Router menyimpan rute di folder public/, App Router menyimpannya di folder src/'
    ],
    answer: 1,
    explain: 'Di Pages Router, seluruh halaman dibungkus satu _app.tsx sehingga tampilan luar cenderung statis dan state halaman di-reset saat pindah rute. App Router memecahnya menjadi layout.tsx per segmen yang bersarang, mewarisi turunannya, dan tidak di-remount saat navigasi.'
  },
  {
    id: 'nx03',
    q: 'Situasi mana yang justru menunjukkan Next.js berlebihan untuk dipilih?',
    options: [
      'Katalog produk publik yang membutuhkan SEO kuat dan performa awal yang baik',
      'Situs profil perusahaan dengan halaman marketing yang harus terindeks mesin pencari',
      'Dashboard internal yang hanya dibuka setelah login, tanpa kebutuhan SEO, dan dibangun satu-dua pengembang',
      'Aplikasi fullstack yang ingin menyatukan halaman, API, dan mutasi data dalam satu proyek'
    ],
    answer: 2,
    explain: 'Manfaat utama Next.js — SEO, HTML awal, gabungan frontend-backend — tidak terpakai pada aplikasi internal yang tidak perlu terindeks. Untuk kasus itu, React + Vite biasanya lebih sederhana dan sudah cukup cepat; memilih Next.js karena tren justru menambah server, konsep rendering, dan aturan caching yang harus dirawat.'
  },

/* ---------------- Pelajaran 02 — Instalasi dan Setup ---------------- */
  {
    id: 'nx04',
    q: 'Apa akibat menyimpan kunci API rahasia dalam variabel dengan awalan NEXT_PUBLIC_ ?',
    options: [
      'Nilainya hanya terbaca oleh Node.js di server produksi',
      'Nilainya disisipkan ke bundle JavaScript sehingga bisa dilihat semua pengunjung lewat DevTools',
      'Variabel otomatis dienkripsi oleh Next.js sebelum dikirim ke browser',
      'Variabel hanya terbaca saat mode development, di produksi menjadi undefined'
    ],
    answer: 1,
    explain: 'Prefix NEXT_PUBLIC_ membuat nilainya di-inline saat build dan ikut terkirim ke browser, sehingga bukan rahasia lagi. Kunci database, token, dan secret session harus memakai nama biasa yang hanya dibaca process.env di kode server.'
  },
  {
    id: 'nx05',
    q: 'Setelah menambahkan variabel baru ke .env.local, kode server tidak membacanya. Tindakan yang benar adalah…',
    options: [
      'Memindahkan variabel ke berkas package.json agar otomatis terbaca',
      'Menambahkan prefix NEXT_PUBLIC_ agar langsung dikenali',
      'Memulai ulang server development — hot reload tidak memantau perubahan berkas .env',
      'Menjalankan npm run build berulang kali sampai variabel terbaca'
    ],
    answer: 2,
    explain: 'Perubahan .env.local baru berlaku setelah proses server development dimulai ulang, karena nilainya dibaca saat proses startup. Menambah prefix NEXT_PUBLIC_ justru membocorkannya ke browser dan bukan cara memperbaiki pembacaan variabel sisi server.'
  },
  {
    id: 'nx06',
    q: 'Urutan perintah yang benar untuk menguji aplikasi sebagaimana pengguna akhir akan mengalaminya adalah…',
    options: [
      'npm run start lalu npm run build',
      'npm run dev saja sudah cukup mewakili kondisi produksi',
      'npm run build lalu npm run start',
      'npm run lint lalu npm run dev tanpa build'
    ],
    answer: 2,
    explain: 'npm run build mengompilasi aplikasi ke bentuk produksi, lalu npm run start menyajikan hasil build itu. Development server bersifat memaafkan dan mengompilasi on-demand, sehingga masalah seperti komponen server yang memakai hook baru ketahuan saat build.'
  },

/* ---------------- Pelajaran 03 — File-Based Routing ---------------- */
  {
    id: 'nx07',
    q: 'Di dalam app/ terdapat folder marketing yang hanya berisi layout.tsx dan loading.tsx. Apa yang terjadi pada URL /marketing ?',
    options: [
      'URL itu melayani halaman kosong yang dibuat otomatis oleh Next.js',
      'URL itu tidak menjadi rute — tanpa page.tsx, folder hanya menjadi wadah layout dan berkas lain',
      'URL itu otomatis menghasilkan 500 karena layout tanpa page',
      'URL itu dialihkan ke halaman beranda'
    ],
    answer: 1,
    explain: 'Hanya page.tsx yang membuat rute hidup; folder tanpa page.tsx murni wadah untuk layout, loading, dan berkas istimewa lain. Konsekuensinya, /marketing akan menghasilkan 404 karena tidak ada halaman yang menangkapnya.'
  },
  {
    id: 'nx08',
    q: 'Perbedaan perilaku antara layout.tsx dan template.tsx saat pengguna berpindah antar rute dalam segmen yang sama adalah…',
    options: [
      'Keduanya selalu di-remount sehingga state selalu direset',
      'Layout bertahan sehingga state di dalamnya tetap hidup, sedangkan template dipasang ulang sehingga state direset',
      'Layout hanya bekerja pada Server Component, template hanya pada Client Component',
      'Template tidak menerima props children'
    ],
    answer: 1,
    explain: 'Layout persist: React mempertahankannya saat pindah rute sehingga scroll, input, dan efek tidak hilang. Template sengaja dipasang ulang tiap kunjungan segmen, cocok untuk wizard atau tur yang harus dimulai ulang — bukan untuk sidebar atau navigasi.'
  },
  {
    id: 'nx09',
    q: 'Dua fakta yang benar tentang error.tsx dan global-error.tsx adalah…',
    options: [
      'error.tsx boleh Server Component biasa, sedangkan global-error.tsx tidak perlu merender html',
      'Keduanya wajib berada di folder app/ root agar menangkap seluruh galat aplikasi',
      'error.tsx wajib Client Component dengan props error dan reset; global-error.tsx menggantikan root layout sehingga harus merender html dan body sendiri',
      'global-error.tsx hanya menangkap galat pada route handler'
    ],
    answer: 2,
    explain: 'error.tsx memakai hook reset sehingga harus diawali 'use client', dan ia menangkap galat pada segmennya saja. global-error.tsx adalah jaring terakhir yang menggantikan root layout, jadi ia bertanggung jawab atas tag html dan body — kalau tidak, halaman error tidak pernah terbentuk.'
  },

/* ---------------- Pelajaran 04 — Nested dan Dynamic Routes ---------------- */
  {
    id: 'nx10',
    q: 'Pada Next.js 15+, bagaimana cara yang benar membaca segmen dinamis di dalam halaman Server Component?',
    options: [
      'Langsung mendestructure params seperti objek: const { id } = params',
      'Membaca params lewat window.location di dalam komponen',
      'Meng-await params terlebih dahulu: const { id } = await params',
      'Mengambilnya dari process.env.NEXT_PUBLIC_PARAMS'
    ],
    answer: 2,
    explain: 'Mulai Next.js 15, params adalah Promise sehingga wajib di-await (atau React.use(params) di Client Component). Mendestructure-nya secara langsung menghasilkan undefined atau galat tipe — gejala paling umum saat memindahkan kode dari Next.js 14.'
  },
  {
    id: 'nx11',
    q: 'Folder app/docs/[[...slug]]/page.tsx dipasang, sementara sebelumnya memakai [...slug]. URL mana yang kini ikut terlayani?',
    options: [
      'Hanya /docs/a/b — /docs dan /docs/a tetap 404',
      '/docs, /docs/a, dan /docs/a/b semuanya terlayani, karena optional catch-all juga menangkap nol segmen',
      'Semua URL yang diawali /docs apa pun, termasuk /docs?q=1',
      'Tidak ada perubahan perilaku, hanya beda penulisan'
    ],
    answer: 1,
    explain: 'Optional catch-all [[...slug]] menangkap nol segmen atau lebih sehingga URL induk /docs ikut cocok, sedangkan [...slug] menolaknya dan menghasilkan 404. Karena itu nilainya bisa berupa undefined saat URL berhenti di induknya — kondisi yang harus ditangani di dalam halaman.'
  },
  {
    id: 'nx12',
    q: 'Halaman membaca searchParams dengan await pada Next.js 15. Pernyataan mana yang benar?',
    options: [
      'searchParams adalah objek biasa sehingga cukup dibaca tanpa await',
      'searchParams adalah Promise; nilainya berupa objek, nilai ganda berupa array, dan parameter yang absen berupa undefined — membacanya membuat rute menjadi dinamis',
      'searchParams hanya tersedia di Client Component melalui props',
      'searchParams selalu berupa string tunggal yang sudah di-parse'
    ],
    answer: 1,
    explain: 'Sama seperti params, searchParams pada Next.js 15 adalah Promise yang harus di-await. Membacanya membuat halaman dirender per-request, jadi hindari pada halaman yang ingin tetap statis; untuk Client Component gunakan hook useSearchParams().'
  },

/* ---------------- Pelajaran 05 — Navigasi Programatik ---------------- */
  {
    id: 'nx13',
    q: 'Setelah pengguna login, tombol Back browser tidak boleh mengembalikannya ke form login. Pemanggilan yang tepat adalah…',
    options: [
      'router.push(\'/dashboard\')',
      'router.replace(\'/dashboard\')',
      'router.back()',
      'redirect(\'/dashboard\') dari Client Component'
    ],
    answer: 1,
    explain: 'replace mengganti entri riwayat saat ini, sehingga halaman login tidak tersimpan sebagai langkah sebelumnya dan Back langsung melewatinya. push justru menambah entri, sedangkan redirect() hanya tersedia di kode server — di Client Component pakai router.'
  },
  {
    id: 'nx14',
    q: 'Di mana redirect() dari next/navigation boleh dipanggil, dan apa yang harus dihindari?',
    options: [
      'Di mana saja, termasuk event onClick',
      'Di kode server (page, layout, Server Action); jangan membungkusnya dalam try/catch yang menelan error-nya',
      'Hanya di dalam berkas next.config.ts',
      'Di Server Component saja, tetapi wajib di-setelah pernyataan return'
    ],
    answer: 1,
    explain: 'redirect() bekerja dengan melempar khusus untuk menghentikan rendering, sehingga hanya valid di kode server dan tidak boleh ditelan try/catch biasa. Ia juga harus dipanggil sebelum return — kode setelahnya tidak akan pernah dijalankan.'
  },
  {
    id: 'nx15',
    q: 'Mengapa rute internal sebaiknya dinavigasi dengan <Link> daripada <Link> diganti tag <a> biasa?',
    options: [
      'Karena tag <a> tidak didukung browser modern',
      'Karena <a> memicu penuhatan halaman sehingga state layout, prefetch, dan transisi halus hilang',
      'Karena <a> hanya boleh dipakai untuk URL eksternal di Next.js',
      'Karena App Router menghapus tag <a> dari HTML yang dirender'
    ],
    answer: 1,
    explain: 'Tag <a> biasa membuat browser memuat ulang dokumen dari nol: layout di-remount, state hilang, dan prefetch Next.js tidak berjalan. Link melakukan navigasi sisi klien sehingga layout bertahan dan halaman tujuan sering sudah disiapkan sebelum diklik.'
  },

/* ---------------- Pelajaran 06 — Route Group, Parallel, Intercepting ---------------- */
  {
    id: 'nx16',
    q: 'Folder app/(dashboard)/settings/page.tsx menghasilkan URL apa, dan apa manfaat pembungkus (dashboard)?',
    options: [
      'URL /dashboard/settings; manfaatnya seluruh rute di group bisa berbagi layout dashboard yang sama',
      'URL /settings/dashboard; manfaatnya rute diurutkan alfabetis',
      'URL /(dashboard)/settings; manfaatnya menandai folder privat',
      'URL /settings saja; group hanya menambah prefix ke segmen layout'
    ],
    answer: 0,
    explain: 'Kurung bundar menandai route group yang tidak pernah muncul di URL, sehingga alamatnya tetap /settings. Manfaatnya adalah organisasi dan layout: semua isi group menerima layout.tsx milik group itu (misalnya sidebar admin) tanpa mengubah alamat satupun halamannya.'
  },
  {
    id: 'nx17',
    q: 'Apa fungsi berkas default.tsx di dalam folder slot @team, dan apa akibat bila tidak dibuat?',
    options: [
      'Menggantikan loading.tsx saat data tim lambat; tanpanya tampilan tetap utuh',
      'Menjadi isi cadangan slot saat navigasi menuju rute yang tidak menyediakan isi untuk slot itu; tanpanya tampilan bisa kosong atau galat',
      'Menentukan slot mana yang dirender pertama kali',
      'Mendefinisikan error boundary khusus slot paralel'
    ],
    answer: 1,
    explain: 'Pada soft navigation, React perlu tahu apa yang dirender di slot yang kehilangan pasangan — default.tsx adalah jawabannya. loading.tsx hanya berlaku saat menunggu data, sehingga keduanya punya peran berbeda dan keduanya sebaiknya disediakan.'
  },
  {
    id: 'nx18',
    q: 'Pengguna berada di /feed lalu mengklik foto; URL berubah menjadi /feed/photo/7 tetapi yang tampil adalah modal detail di atas feed. Ini dicapai dengan…',
    options: [
      'Parallel routes @modal yang selalu menampilkan modal apa pun isinya',
      'Route group (feed) yang menyembunyikan URL foto',
      'Intercepting routes dengan konvensi (..) yang mengambil render rute satu level di atas, plus slot modal dengan default.tsx',
      'Mengubah URL secara manual lewat history.pushState tanpa merender rute baru'
    ],
    answer: 2,
    explain: 'Intercepting routes membuat folder foto di dalam (..) menangkap render untuk /feed/photo/7 ketika pengguna datang dari feed, sehingga modal terbuka sementara URL tetap jujur. Membuka URL yang sama secara langsung (refresh) menampilkan halaman penuh — memang perilaku yang diinginkan, bukan bug.'
  }
);
