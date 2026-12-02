/* ============================================================
   Soal kuis Nuxt — 40 soal (nu01–nu40)
   Sebaran: nu01–nu08 = Fondasi · nu09–nu15 = Routing & Middleware
            nu16–nu23 = Data & State · nu24–nu29 = Rendering & SEO
            nu30–nu34 = Server & Auth · nu35–nu40 = Kualitas & Deploy
   Jawaban berputar sehingga tiap indeks 0,1,2,3 = tepat 10 soal.
   ============================================================ */
'use strict';

window.NUXT_QUIZ_POOL = window.NUXT_QUIZ_POOL || [];

window.NUXT_QUIZ_POOL.push(
  {
    id: 'nu01',
    q: 'Tim kamu menyarankan memakai Vue 3 biasa karena dianggap sudah cukup, padahal aplikasi katalog butuh halaman yang bisa diindeks mesin telusur dan URL-nya bisa dibagikan. Posisi Nuxt yang paling tepat dijelaskan adalah...',
    options: [
      'Nuxt adalah framework di atas Vue yang menambahkan rendering universal (SSR/SSG), file-based routing, server routes Nitro, dan optimasi build — Vue tetap fondasinya',
      'Nuxt menggantikan Vue sehingga seluruh komponen harus ditulis ulang dengan sintaks khas Nuxt',
      'Nuxt hanya menambahkan konfigurasi styling, sedangkan routing dan server sudah tersedia di dalam Vue',
      'Nuxt adalah library UI alternatif Vue yang tidak memakai <script setup>'
    ],
    answer: 0,
    explain: '<b>Nuxt</b> adalah framework full-stack di atas Vue: Vue tetap dipakai untuk komponen, Nuxt menambahkan routing, rendering di server, Nitro, dan optimasi build. Pilihan yang menyebut Nuxt menggantikan Vue atau hanya menambah styling keliru; <code>&lt;script setup&gt;</code> justru gaya baku yang didukung penuh.'
  },
  {
    id: 'nu02',
    q: 'Halaman katalog harus cepat dan selalu menampilkan stok terbaru, sedangkan halaman Tentang hampir tidak pernah berubah. Strategi rendering yang tepat adalah...',
    options: [
      'Seluruh halaman dirender di server pada setiap request agar perilakunya seragam',
      'Katalog memakai SSR atau ISR agar data tetap segar sekaligus terindeks, halaman Tentang diprender saat build lewat SSG — mode ditentukan per rute melalui routeRules',
      'Seluruh aplikasi menjadi CSR agar tidak perlu server sama sekali',
      'ISR hanya boleh dipakai untuk halaman tanpa data, jadi katalog wajib SSR penuh'
    ],
    answer: 1,
    explain: 'Nuxt mendukung hybrid rendering: setiap rute bebas memilih SSR, ISR, SSG, atau CSR sesuai kebutuhannya. CSR mengorbankan konten bagi mesin telusur, dan ISR justru dirancang untuk halaman berdata yang ingin cepat namun tetap diperbarui berkala.'
  },
  {
    id: 'nu03',
    q: 'Rekanmu menjalankan npm run start setelah build dan skrip itu tidak ada; ia juga masih memakai Node 16. Tindakan yang benar adalah...',
    options: [
      'Menambahkan skrip start ke package.json karena semua proyek Node pasti membutuhkannya',
      'Cukup menjalankan npm run dev untuk produksi karena dev server sudah paling cepat',
      'Naikkan ke Node 22 LTS sesuai prasyarat Nuxt 4, lalu pakai skrip bawaan create-nuxt: dev, build, preview, generate, dan prepare — tidak ada skrip start',
      'Versi Node tidak berpengaruh selama browser yang dipakai modern'
    ],
    answer: 2,
    explain: 'Nuxt 4 mensyaratkan <b>Node 22 LTS</b>, dan <code>npm create nuxt@latest</code> menyediakan skrip <code>dev</code>, <code>build</code>, <code>preview</code>, <code>generate</code>, serta <code>prepare</code>. Hasil build dijalankan lewat <code>preview</code> atau <code>node .output/server/index.mjs</code>, bukan <code>start</code>; konfigurasi framework sendiri ditulis di <code>nuxt.config.ts</code>.'
  },
  {
    id: 'nu04',
    q: 'Kamu menaruh file API di folder api/ dan komponen di src/components/, lalu tidak satu pun terbaca saat build. Struktur Nuxt 4 yang benar adalah...',
    options: [
      'api/ dan src/ keduanya dikenali otomatis tanpa konfigurasi tambahan',
      'Semua berkas cukup diletakkan di root proyek agar Nuxt membacanya',
      'API dibuat di pages/api/ agar otomatis menjadi server route',
      'Server route diletakkan di server/api/ (menjadi /api/*), komponen di app/components/; struktur root Nuxt 4 memisahkan app/, server/, public/, dan shared/'
    ],
    answer: 3,
    explain: '<code>app/</code> berisi kode aplikasi (pages, components, composables, layouts), <code>server/</code> untuk server routes dan middleware, <code>public/</code> untuk aset statis, dan <code>shared/</code> untuk kode yang dipakai klien sekaligus server. Folder <code>api/</code> atau <code>src/</code> lama tidak dikenali, sedangkan <code>pages/api/</code> justru menjadi halaman biasa, bukan endpoint.'
  },
  {
    id: 'nu05',
    q: 'Proyek lama Nuxt 3 kamu pindahkan ke Nuxt 4, tetapi seluruh isi src/ tidak terbaca lagi. Penyebab dan solusi yang tepat adalah...',
    options: [
      'Nuxt 4 memakai app/ sebagai srcDir bawaan; set compatibilityVersion: 4 (atau tetapkan srcDir: "src/") agar pola lama tetap dikenali',
      'Nuxt 4 mencabut dukungan proyek lama sehingga semua berkas harus ditulis ulang',
      'Cukup mengganti versi Vue di package.json menjadi 3 dan semuanya kembali jalan',
      'Membuat folder pages/ baru di root tanpa menyentuh konfigurasi apa pun'
    ],
    answer: 0,
    explain: 'Perpindahan ke Nuxt 4 mengubah perilaku baku, termasuk lokasi <code>srcDir</code> yang menjadi <code>app/</code>; kompatibilitas lama diaktifkan lewat <code>compatibilityVersion</code> atau dengan menetapkan <code>srcDir</code> sendiri. Menulis ulang seluruh berkas, mengganti versi Vue, atau menambah folder pages tidak menyelesaikan pemetaan direktori.'
  },
  {
    id: 'nu06',
    q: 'Di sebuah halaman kamu memanggil ref() dan menulis <MyCard /> tanpa import apa pun, lalu build tetap sukses. Penjelasan perilaku ini adalah...',
    options: [
      'Nuxt mengimpor semua library secara global sehingga bundle selalu memuat seluruh isi node_modules',
      'Nuxt melakukan auto-import: API Vue seperti ref dan computed, komponen dari app/components/, serta composables dan utils berbasis nama file dibuatkan oleh build sehingga tidak perlu import manual',
      'Auto-import hanya berlaku saat development, di produksi import tetap wajib ditulis',
      'Karena berkas berada di app/, import menjadi opsional untuk semua pustaka pihak ketiga'
    ],
    answer: 1,
    explain: 'Auto-import dihasilkan build dan tetap aktif di produksi, mencakup API Vue, komponen, composables, serta utilitas. Ia bukan impor global atas seluruh dependency (tree-shaking tetap berjalan) dan tidak otomatis berlaku untuk pustaka pihak ketiga yang tidak dikenal Nuxt.'
  },
  {
    id: 'nu07',
    q: 'Rekan bertanya mengapa Nuxt membutuhkan servernya sendiri padahal aplikasi bisa dijalankan di Node biasa. Peran Nitro yang paling tepat dijelaskan adalah...',
    options: [
      'Nitro adalah database bawaan Nuxt untuk menyimpan data aplikasi',
      'Nitro adalah pengganti Vue yang menjalankan komponen di sisi server',
      'Nitro adalah server engine bawaan yang menangani server routes, middleware, runtime config, dan prerender, lalu mengompilasi hasilnya ke berbagai target (Node, Vercel, Cloudflare) melalui preset',
      'Nitro hanya berfungsi saat development untuk keperluan hot reload'
    ],
    answer: 2,
    explain: 'Nitro dari ekosistem UnJS adalah inti sisi server Nuxt: endpoint, middleware, caching, dan prerender, plus keluaran per preset deploy. Ia bukan database, bukan pengganti Vue, dan tetap dipakai penuh di produksi.'
  },
  {
    id: 'nu08',
    q: 'Komponen Vue lama kamu pindahkan ke app/components/, tetapi berkasnya masih berisi export default { setup() {...} } beserta import { ref } dari vue. Penyesuaian yang diperlukan adalah...',
    options: [
      'Menambahkan main.js dan mendaftarkan plugin lewat Vue.use agar komponen lama bisa dirender',
      'Memindahkan berkas komponen ke folder public/ supaya tidak perlu proses build',
      'Mengganti seluruh <script setup> dengan Options API karena Nuxt tidak mendukung Composition API',
      'Tidak ada yang wajib diubah — Nuxt sudah menjalankan Vue tanpa main.js dan tanpa Vue.use; untuk gaya modern cukup memakai <script setup> dan memanfaatkan auto-import sehingga import ref tidak diperlukan'
    ],
    answer: 3,
    explain: 'Nuxt membuat instance Vue sendiri, jadi entry manual seperti <code>main.js</code> dan <code>Vue.use()</code> tidak dipakai; Options API maupun Composition API sama-sama jalan. Pindah ke <code>public/</code> justru menjadikannya berkas statis yang tidak diproses, dan mengganti gaya komponen bukan keharusan.'
  },
  {
    id: 'nu09',
    q: 'Kamu menambahkan app/pages/promo/index.vue dan app/promo.vue sekaligus. Saat membuka /promo, berkas yang tampil adalah...',
    options: [
      'Keduanya tampil bergantian karena Nuxt menggabungkan keduanya',
      'app/pages/promo/index.vue — selama folder pages/ ada, berkas di luar pages/ tidak menjadi route',
      'app/promo.vue karena nama berkasnya lebih pendek',
      'Build gagal karena Nuxt menemukan dua route untuk /promo'
    ],
    answer: 1,
    explain: 'File-based routing hanya membaca isi <code>pages/</code> selama direktori itu ada; berkas <code>.vue</code> lain dianggap komponen biasa, bukan route. Karena itu <code>app/promo.vue</code> tidak ikut bersaing dan tidak memicu error konflik.'
  },
  {
    id: 'nu10',
    q: 'Halaman blog perlu judul tab, alias untuk URL lama, dan layout khusus yang semuanya menempel pada halaman itu saja. Cara penulisan yang benar adalah...',
    options: [
      'Mendeklarasikannya di nuxt.config.ts supaya satu tempat menampung semua halaman',
      'Menulis tag <title> dan konfigurasi router langsung di dalam template halaman',
      'definePageMeta({ title, alias, layout }) di dalam berkas halaman — meta route dibaca Nuxt saat build, bukan sekadar atribut runtime',
      'Membuat folder meta/ di samping pages/ berisi berkas konfigurasi'
    ],
    answer: 2,
    explain: '<code>definePageMeta</code> adalah compiler macro untuk metadata per halaman seperti title, alias, layout, middleware, dan key. <code>nuxt.config.ts</code> hanya untuk pengaturan global, menulis <code>&lt;title&gt;</code> manual tidak membentuk konfigurasi route, dan folder <code>meta/</code> tidak dikenali Nuxt.'
  },
  {
    id: 'nu11',
    q: 'Kamu membuat app/pages/docs/[...slug].vue lalu membuka /docs tanpa segmen apa pun. Yang terjadi adalah...',
    options: [
      'Halaman tetap tampil dengan nilai slug kosong',
      'Nuxt otomatis membuat varian opsional untuk semua catch-all route',
      'Nuxt mengalihkan pengunjung ke halaman utama situs',
      '404, karena [...slug] menuntut minimal satu segmen; untuk menangkap kasus kosong gunakan [[...slug]].vue'
    ],
    answer: 3,
    explain: '<code>[...slug]</code> adalah catch-all wajib sehingga /docs tanpa segmen tidak cocok, sedangkan <code>[[...slug]]</code> bersifat opsional dan menangkap kasus itu. Tidak ada perilaku redirect atau pengisian kosong otomatis untuk pola nama berkas mana pun.'
  },
  {
    id: 'nu12',
    q: 'Daftar produk difilter lewat tombol kategori. Kamu ingin URL berubah menjadi /produk?kategori=baju agar tautannya bisa dibagikan, tanpa memuat ulang halaman. Cara yang tepat adalah...',
    options: [
      'Perbarui lewat router — navigateTo dengan query atau router.push — lalu baca perubahannya dari useRoute() yang reaktif; jangan window.location dan jangan <a> biasa',
      'Ganti seluruh <NuxtLink> dengan <a> biasa agar query ikut terkirim',
      'Simpan kategori hanya di useState sehingga URL tidak perlu berubah',
      'Muat ulang halaman setiap kali kategori dipilih agar data selalu benar'
    ],
    answer: 0,
    explain: 'Query dibaca dari <code>useRoute().query</code> yang reaktif, sehingga <code>navigateTo</code> atau <code>router.push</code> memperbarui URL tanpa reload. <code>&lt;a&gt;</code> memicu pemuatan penuh, <code>useState</code> tidak menyentuh URL sama sekali, dan reload berlebihan justru menghapus keunggulan navigasi klien.'
  },
  {
    id: 'nu13',
    q: 'Halaman login tidak boleh punya sidebar, sementara halaman lain harus; kini kode sidebar tersalin di banyak halaman. Solusi yang tepat adalah...',
    options: [
      'Membuat komponen Sidebar lalu menyisipkannya ke setiap halaman secara manual',
      'Buat app/layouts/default.vue dan app/layouts/auth.vue (tanpa sidebar), render <NuxtLayout/> di app.vue, lalu pilih layout per halaman lewat definePageMeta({ layout: "auth" })',
      'Menaruh sidebar di dalam setiap page agar struktur tetap sederhana',
      'Memakai v-if di app.vue berdasarkan nilai $route.path tanpa sistem layout'
    ],
    answer: 1,
    explain: 'Layout dipilih per halaman melalui <code>definePageMeta</code> dan dirender oleh <code>&lt;NuxtLayout/&gt;</code>, jadi markup sidebar cukup ada di satu tempat. Menyalin komponen ke tiap halaman tetap duplikatif, dan <code>v-if</code> manual tidak memakai slot bawaan layout.'
  },
  {
    id: 'nu14',
    q: 'Middleware global app/middleware/auth.ts berjalan untuk semua navigasi, termasuk halaman publik, sehingga pemeriksaan login jadi terlalu sering. Perbaikan yang tepat adalah...',
    options: [
      'Menghapus middleware dan memeriksa login hanya di dalam komponen halaman',
      'Menyerahkan pemeriksaan ke server API saja sehingga middleware tidak diperlukan',
      'Daftarkan hanya pada rute yang membutuhkan: pasang lewat definePageMeta({ middleware: "auth" }), atau biarkan global tetapi saring lewat meta route sehingga hanya rute tertentu yang dicek',
      'Memindahkan berkas middleware ke folder pages/'
    ],
    answer: 2,
    explain: 'Middleware per halaman hanya aktif untuk rute yang menandainya; middleware global tetap berjalan di semua navigasi tetapi dapat menyaring lewat <code>to.meta</code>. Pemeriksaan di komponen terlambat karena halaman sudah dirender, server API tidak melindungi halaman, dan folder <code>pages/</code> bukan tempat middleware rute.'
  },
  {
    id: 'nu15',
    q: 'Pengguna membuka URL yang salah dan melihat layar kosong, sementara di tempat lain progress bar loading tidak pernah muncul. Dua perbaikan yang tepat adalah...',
    options: [
      'Menampilkan pesan error lewat alert() di setiap halaman dan mengganti progress bar dengan spinner CSS biasa',
      'Menonaktifkan SSR agar error tidak pernah terjadi di sisi server',
      'Membungkus seluruh aplikasi dengan try/catch global di nuxt.config.ts',
      'Lempar error dengan createError({ statusCode, statusMessage }) dan tangani lewat app/error.vue (clearError untuk kembali), lalu pasang <NuxtLoadingIndicator/> di app.vue agar progres navigasi terlihat'
    ],
    answer: 3,
    explain: '<code>createError</code> melempar error yang kemudian dirender oleh <code>app/error.vue</code>, sehingga 404 atau 500 tampil benar; <code>clearError</code> mengembalikan pengguna ke halaman utama. <code>&lt;NuxtLoadingIndicator/&gt;</code> adalah komponen bawaan yang dipasang di <code>app.vue</code>; alert, try/catch di konfigurasi, dan menonaktifkan SSR bukan penanganan error rute.'
  },
  {
    id: 'nu16',
    q: 'Kamu menulis const data = await $fetch("/api/produk") di setup halaman. Data tampil, tetapi setelah reload request diulang di klien dan tidak ada status pending/error bawaan. Perbaikan yang tepat adalah...',
    options: [
      'Menggantinya dengan fetch bawaan browser agar lebih hemat',
      'Membungkusnya dengan useState agar hasilnya tidak diambil dua kali',
      'Pakai useFetch("/api/produk") atau useAsyncData dengan handler — keduanya mengeksekusi fetch saat SSR, mentransfer payload ke klien, dan menyediakan pending, error, serta refresh tanpa fetch ganda',
      'Menambahkan await kedua kali agar hasilnya lebih dulu tersedia'
    ],
    answer: 2,
    explain: '<code>$fetch</code> biasa berjalan di konteks pemanggil: ketika dipanggil saat SSR, hasilnya tidak ikut dipaketkan sehingga klien mengulang request yang sama. <code>useFetch</code> dan <code>useAsyncData</code> adalah composable asinkron Nuxt yang mengoordinasi server lalu klien; <code>useState</code> tidak menghilangkan request apa pun.'
  },
  {
    id: 'nu17',
    q: 'Halaman dashboard memanggil useFetch beberapa kali dengan URL berbeda; semuanya berjalan otomatis dan menahan render, padahal kamu hanya butuh dua field agar payload kecil. Pemanfaatan opsi yang tepat adalah...',
    options: [
      'Tambahkan transform agar field tetap lengkap tetapi prosesnya lebih cepat',
      'Ganti semua useFetch dengan fetch di onMounted agar lebih sederhana',
      'Beri key yang sama pada ketiganya supaya cache digabung',
      'Manfaatkan opsi bawaan: key unik per request agar dedup tidak bentrok, watch untuk mengatur pemicu refetch, lazy agar halaman tidak menunggu data, dan pick untuk mengambil hanya field yang dibutuhkan'
    ],
    answer: 3,
    explain: 'Key unik mencegah dua request berbeda berebut satu key, <code>watch</code> menentukan apa yang memicu pengambilan ulang, <code>lazy</code> membuat halaman tampil lebih dulu, dan <code>pick</code> memangkas payload. Key yang sama justru menggabungkan data berbeda, sedangkan fetch di <code>onMounted</code> kehilangan keuntungan SSR.'
  },
  {
    id: 'nu18',
    q: 'Setelah form berhasil menambah produk, daftar di halaman lain masih menampilkan data lama. Tindakan yang tepat setelah mutasi adalah...',
    options: [
      'Panggil refreshNuxtData(key) agar data pada kunci itu dimuat ulang (atau refreshNuxtData() untuk seluruh data), sehingga useFetch/useAsyncData ikut menarik versi terbaru',
      'Meminta pengguna membuka tab baru karena data lama sudah tersimpan selamanya',
      'Menambahkan v-if agar daftar dirender ulang dari awal',
      'Mengganti seluruh useFetch dengan useState'
    ],
    answer: 0,
    explain: 'Di Nuxt, hasil fetching diinvalidasi berbasis kunci: setelah mutasi, memanggil <code>refreshNuxtData</code> memicu pengambilan ulang sesuai mode rendering. <code>v-if</code> tidak menjalankan fetch, <code>useState</code> bukan cache hasil request, dan data tidak basi selamanya.'
  },
  {
    id: 'nu19',
    q: 'Form pendaftaran hanya divalidasi di sisi klien; seseorang mengirim request langsung ke /api/daftar dengan data kosong dan server tetap menerima. Perbaikan yang benar adalah...',
    options: [
      'Biarkan validasi di komponen saja karena pengalaman pengguna memang hanya ada di klien',
      'Validasi dua lapis: pesan per field di form untuk umpan balik cepat, lalu validasi ulang beserta sanitasi di server route karena input klien bisa dipalsukan',
      'Sembunyikan form dengan v-if agar tidak bisa dikirim ulang',
      'Ubah metode form menjadi GET agar input otomatis dibatasi'
    ],
    answer: 1,
    explain: 'Server adalah batas kepercayaan: siapa pun dapat memanggil endpoint langsung tanpa lewat form. Validasi klien hanya mempercepat umpan balik, sedangkan validasi server menjamin kebenaran data; menyembunyikan form atau mengganti metode tidak memvalidasi apa pun.'
  },
  {
    id: 'nu20',
    q: 'Dua composable sama-sama menulis useState("user") untuk data berbeda sehingga saling menimpa, dan penyimpanan fungsi di dalamnya memunculkan error serialisasi. Penjelasan yang benar adalah...',
    options: [
      'useState hanya boleh untuk angka, jadi objek apa pun harus dipindah ke Pinia',
      'Kunci boleh sama karena state selalu dibagi per komponen',
      'useState bersifat global-per-aplikasi berdasarkan kunci, jadi pakai kunci unik seperti useUser: () => useState("user", ...); nilainya diserialisasi sebagai JSON untuk transfer server ke klien sehingga fungsi atau class tidak boleh ikut',
      'Error serialisasi selesai dengan mengubah nilai menjadi string manual di dalam state'
    ],
    answer: 2,
    explain: 'Kunci menentukan satu instance state untuk seluruh aplikasi, sehingga kunci kembar berarti dua data berebut tempat yang sama. Isinya juga harus berupa nilai yang bisa di-JSON-kan karena ikut dikirim dari server ke klien; masalahnya terletak pada kunci dan tipe nilai, bukan pada jenis datanya.'
  },
  {
    id: 'nu21',
    q: 'Composable useCart() kamu simpan di variabel modul agar semua halaman memakai keranjang yang sama. Setelah pengguna berganti sesi, keranjang lama masih ikut tampil. Desain yang tepat adalah...',
    options: [
      'Tetap memakai variabel modul, cukup tambahkan tombol reset manual bagi pengguna',
      'Menyimpan keranjang ke localStorage lalu menimpanya saat login',
      'Membuat keranjang baru di setiap komponen agar tidak ada yang bocor antar halaman',
      'Bungkus state dengan useState (atau Pinia) agar ada satu sumber kebenaran yang reaktif dan dapat diganti saat sesi berganti — variabel modul memang terbagi, tetapi tidak reaktif dan tidak terikat siklus aplikasi'
    ],
    answer: 3,
    explain: '<code>useState</code> memberi state reaktif yang sama di seluruh aplikasi sekaligus aman untuk SSR, dan nilainya bisa diganti saat logout. Variabel modul sekadar berbagi referensi tanpa reaktivitas maupun pengetahuan soal sesi; <code>localStorage</code> tidak sinkron otomatis dengan state yang sedang aktif.'
  },
  {
    id: 'nu22',
    q: 'Setelah memasang modul @pinia/nuxt, di komponen kamu menulis const { total } = useCartStore() lalu mencoba total.value++ dan muncul error karena total bukan ref. Solusi yang tepat adalah...',
    options: [
      'Baca state lewat storeToRefs(store) agar tetap berupa ref reaktif, sementara mutasi lewat action atau store.total++ — destructuring biasa mengambil nilai pada saat dibaca',
      'Ganti nama state di store menjadi berawalan ref agar langsung reaktif',
      'Bungkus store dengan reactive() kedua kali agar reaktivitasnya kembali',
      'Pindahkan seluruh store ke useState agar storeToRefs tidak diperlukan'
    ],
    answer: 0,
    explain: '<code>storeToRefs</code> mengubah state dan getter store menjadi <code>ref</code>, sehingga destructuring tetap reaktif sementara mutasi tetap lewat store agar tercatat di Devtools. Berawalan <code>ref</code> tidak relevan di dalam store, membungkus dengan <code>reactive()</code> tidak menambal yang hilang, dan <code>useState</code> adalah API berbeda, bukan pengganti Pinia.'
  },
  {
    id: 'nu23',
    q: 'Plugin persist Pinia kamu menulis token ke localStorage, lalu halaman SSR membaca store di server sehingga muncul peringatan hydration karena nilainya berbeda. Keputusan yang tepat adalah...',
    options: [
      'Nonaktifkan SSR sepenuhnya agar server tidak pernah membaca store',
      'Pisahkan kebijakannya: token disimpan sebagai cookie httpOnly yang dibaca oleh server route, sementara persist Pinia hanya untuk data UI yang aman — jangan membaca localStorage saat setup server',
      'Simpan token juga di cookie biasa tanpa httpOnly agar mudah dibaca dari JavaScript',
      'Abaikan peringatan karena hanya muncul di development'
    ],
    answer: 1,
    explain: '<code>localStorage</code> tidak ada di server sehingga nilainya tidak akan pernah sama saat hidrasi; cookie <code>httpOnly</code> justru ikut dikirim ke server dan tidak terjangkau skrip. Menonaktifkan SSR mengorbankan SEO, cookie tanpa <code>httpOnly</code> rentan XSS, dan peringatan mismatch menandakan masalah nyata, bukan sekadar gangguan development.'
  },
  {
    id: 'nu24',
    q: 'Setiap membuka halaman, console penuh peringatan hydration mismatch dan jam di header sempat menampilkan waktu yang berbeda. Solusi yang tepat adalah...',
    options: [
      'Jalankan seluruh aplikasi dengan ssr: false agar hanya klien yang merender',
      'Hapus semua data dari server dan biarkan klien mengambil semuanya sendiri',
      'Tambahkan key acak pada setiap elemen agar DOM selalu dianggap cocok',
      'Pastikan render server dan klien identik: hindari new Date() atau angka acak di template, dan bila komponen benar-benar membutuhkan browser API bungkus dengan <ClientOnly> (atau set ssr: false untuk halaman murni klien)'
    ],
    answer: 3,
    explain: 'Hidrasi menuntut HTML server dan render klien sama persis; nilai tak deterministik seperti waktu membuat keduanya berbeda. <code>&lt;ClientOnly&gt;</code> menunda bagian itu sampai di klien, sedangkan <code>ssr: false</code> memang menghilangkan mismatch tetapi membuang keuntungan SEO — dan key acak justru memperburuk kecocokan.'
  },
  {
    id: 'nu25',
    q: 'Kamu ingin halaman promo diprender saat build, halaman dashboard dirender per request, dan halaman artikel boleh di-cache 60 detik di CDN — semuanya diatur dari satu tempat. Mekanisme yang tepat adalah...',
    options: [
      'routeRules di nuxt.config.ts, mis. "/promo": { prerender: true }, "/dashboard": { ssr: true }, serta "/artikel/**": { isr: 60 } atau { swr: true } — aturan per rute yang diterapkan Nitro',
      'Membuat tiga proyek terpisah agar tiap mode punya build sendiri',
      'Menambahkan meta tag di tiap halaman agar mode render berubah',
      'Mengubah seluruh aplikasi menjadi prerender penuh'
    ],
    answer: 0,
    explain: '<code>routeRules</code> adalah tempat berkumpulnya kebijakan per rute — <code>prerender</code>, <code>ssr</code>, <code>swr</code>, <code>isr</code>, hingga header cache — dan dibaca Nitro saat build maupun runtime. Tiga proyek berlebihan, meta tag tidak mengubah cara render, dan prerender penuh mustahil untuk halaman dashboard yang dinamis.'
  },
  {
    id: 'nu26',
    q: 'Setelah menjalankan nuxt generate, hanya halaman utama yang muncul di dist/ padahal masih banyak tautan internal. Penyebab dan solusinya adalah...',
    options: [
      'nuxt generate hanya cocok untuk SPA, jadi beralihlah ke nuxt build',
      'Aktifkan crawlLinks: true pada nitro.prerender (dan tandai rute statis lewat routeRules prerender) agar crawler mengikuti tautan internal saat generate; hasilnya berupa file statis di dist/ yang siap disajikan CDN',
      'Cukup tambahkan seluruh URL ke sitemap tanpa mengubah konfigurasi',
      'Generate harus dijalankan dua kali agar semua halaman ikut terbentuk'
    ],
    answer: 1,
    explain: 'Secara default <code>generate</code> hanya memprerender rute yang sudah dikenal; <code>crawlLinks</code> membuat prosesnya mengikuti tautan internal sehingga halaman turunan ikut dibentuk. Sitemap tidak membuat halaman ikut dirender, dan mengulang generate tidak menambah rute yang belum dikenal.'
  },
  {
    id: 'nu27',
    q: 'Artikel diperbarui setiap hari dan harus tetap cepat dibuka, tetapi tidak boleh menunggu render penuh di setiap request. Kombinasi yang tepat adalah...',
    options: [
      'Prerender penuh saat build tanpa pembaruan apa pun agar selalu segar',
      'SSR pada setiap request tanpa cache supaya tidak pernah ada data basi',
      'Prerender saat build lalu perbarui berkala dengan ISR (mis. isr: 60) atau swr per rute, sehingga pengunjung dilayani dari cache lalu konten disegarkan',
      'Simpan artikel pada localStorage pengunjung agar dimuat tanpa jaringan'
    ],
    answer: 2,
    explain: 'ISR menggabungkan halaman yang sudah terbentuk saat build dengan penyegaran berkala, sedangkan <code>swr</code> menyimpan hasil per rute lalu me-refresh-nya di latar belakang. Prerender tanpa pembaruan membuat konten basi, SSR tanpa cache justru lambat, dan <code>localStorage</code> bukan cache milik server.'
  },
  {
    id: 'nu28',
    q: 'Judul dan deskripsi harus berbeda untuk tiap produk (diambil dari data), sementara meta seperti viewport dan og:site_name berlaku untuk semua halaman. Penulisan yang tepat adalah...',
    options: [
      'Menulis tag <head> manual di setiap berkas halaman',
      'Mengandalkan app.head di nuxt.config.ts saja karena berlaku untuk semua halaman',
      'Memakai atribut meta name biasa tanpa useHead agar lebih ringan',
      'app.head untuk meta global sekali, lalu useSeoMeta (turunan Unhead) untuk judul dan deskripsi per halaman — lebih aman terhadap salah ketik properti dibanding useHead mentah'
    ],
    answer: 3,
    explain: '<code>app.head</code> di <code>nuxt.config.ts</code> bersifat global, sedangkan per halaman memakai <code>useSeoMeta</code> atau <code>useHead</code> di dalam setup dan boleh memakai data hasil fetch. Menulis <code>&lt;head&gt;</code> manual di SFC tidak didukung, dan menjadikan <code>app.head</code> satu-satunya sumber membuat semua halaman tampil identik.'
  },
  {
    id: 'nu29',
    q: 'Mesin telusur menganggap versi www dan non-www sebagai dua halaman berbeda, dan kamu ingin hasil pencarian memperlihatkan harga produk. Dua langkah yang tepat adalah...',
    options: [
      'Tetapkan canonical (link rel="canonical") ke satu URL utama, lalu tambahkan structured data JSON-LD berisi Product agar mesin memahami harga — keduanya diatur per halaman lewat useSeoMeta/useHead',
      'Tambahkan meta robots noindex agar duplikat langsung hilang',
      'Taruh berkas JSON-LD di folder public agar ikut terbaca',
      'Ganti seluruh routing ke hash routing agar URL selalu unik'
    ],
    answer: 0,
    explain: 'Canonical menyatukan sinyal ke satu URL sehingga duplikat tidak bersaing, sementara JSON-LD memberi struktur data yang bisa menjadi rich result. <code>noindex</code> justru mengeluarkan halaman dari indeks, berkas di <code>public/</code> tidak otomatis menjadi markup halaman, dan hash routing mempersulit indeks.'
  },
  {
    id: 'nu30',
    q: 'Kamu membuat server/api/produk/index.ts dan server/api/produk/[id].ts, lalu halaman memanggil $fetch("/api/produk/3"). Pernyataan yang benar adalah...',
    options: [
      'Berkas di folder server ikut terbundel ke halaman sehingga wajib diberi akhiran .server.ts',
      'Nitro memetakan server/api/ menjadi /api/* termasuk segmen dinamis seperti [id], sehingga /api/produk/3 dilayani [id].ts dan halaman cukup memanggil alamat itu dengan $fetch',
      'Route harus didaftarkan dulu di nuxt.config sebelum bisa dipanggil',
      'server/api hanya melayani GET, sedangkan POST harus lewat halaman'
    ],
    answer: 1,
    explain: 'Pemetaan berkas ke URL di Nitro terjadi otomatis berdasarkan nama berkas, termasuk pola dinamis, sehingga tidak perlu pendaftaran manual. <code>$fetch</code> dari halaman memanggil endpoint itu, dan method apa pun — bukan hanya GET — dapat ditangani di dalam handler.'
  },
  {
    id: 'nu31',
    q: 'Handler POST /api/daftar perlu membaca body JSON, query ?sumber=iklan, dan params dari /api/user/:id. Cara pengambilan yang benar adalah...',
    options: [
      'Membaca req.body, req.query, dan req.params mengikuti gaya Express',
      'Mengakses objek event langsung seperti req.url saja untuk ketiganya',
      'Di dalam defineEventHandler(event => ...): await readBody(event) untuk body, getQuery(event) untuk query, dan getRouterParams(event) untuk params — ketiganya helper h3 atas satu event',
      'Membuat objek Request baru terpisah untuk tiap jenis data'
    ],
    answer: 2,
    explain: 'Di Nitro semuanya berbasis <code>event</code> h3: <code>readBody</code>, <code>getQuery</code>, dan <code>getRouterParams</code> masing-masing membaca bagian request yang berbeda. Gaya Express seperti <code>req.body</code> tidak tersedia dan objek Request biasa tidak membawa parameter router; pemeriksaan lintas endpoint seperti cek token sebaiknya diletakkan di <code>server/middleware/</code> yang berjalan sebelum handler.'
  },
  {
    id: 'nu32',
    q: 'Kamu menaruh API_SECRET di runtimeConfig.public dengan alasan biar mudah dibaca dari halaman, lalu menyadari nilainya terlihat di bundle. Perbaikan dan kebiasaan yang benar adalah...',
    options: [
      'Cukup pindahkan API_SECRET ke berkas .env tanpa menyentuh konfigurasi',
      'Enkripsinya di public agar isinya terlihat rumit bagi pengguna',
      'Membaca secret lewat import langsung di komponen halaman',
      'Taruh secret di runtimeConfig private lalu baca lewat useRuntimeConfig().apiSecret; hanya nilai public yang dipakai klien, dan override produksi memakai variabel NUXT_API_SECRET — secret tidak pernah ikut ke bundle'
    ],
    answer: 3,
    explain: '<code>runtimeConfig.public</code> ikut diserialisasi ke klien sehingga tidak boleh memuat rahasia; nilai private hanya terbaca proses server. Nuxt membaca variabel lingkungan berprefix <code>NUXT_</code> untuk meng-override konfigurasi di produksi, sedangkan berkas <code>.env</code> saja tidak berguna bila kuncinya tidak dideklarasikan di <code>runtimeConfig</code>.'
  },
  {
    id: 'nu33',
    q: 'Setelah login kamu menyimpan sid ke localStorage dan menyimpan password pengguna dengan btoa(). Bagian yang keliru beserta perbaikannya adalah...',
    options: [
      'Hash password dengan bcrypt/argon2/scrypt beserta salt unik, lalu simpan sesi sebagai cookie httpOnly + sameSite (dan secure di HTTPS) — cookie tidak terjangkau JavaScript dan ikut dikirim tiap request',
      'Cukup ganti btoa menjadi AES lalu tetap simpan di localStorage',
      'Simpan password apa adanya agar bisa ditampilkan saat pengguna lupa',
      'localStorage aman selama aplikasi tidak pernah kena XSS'
    ],
    answer: 0,
    explain: '<code>btoa</code> bukan hash karena hasilnya bisa dibalik, dan <code>localStorage</code> terjangkau skrip sehingga sesi mudah dicuri. Cookie <code>httpOnly</code> menghapus sid dari jangkauan JavaScript, <code>sameSite</code> memitigasi CSRF, dan <code>secure</code> menuntut HTTPS — password memang di-hash, bukan dienkripsi.'
  },
  {
    id: 'nu34',
    q: 'Login dengan Google (OAuth) kamu tangani dengan mengambil access_token langsung di halaman lalu menyimpannya di klien. Alur yang benar menurut OAuth authorization code adalah...',
    options: [
      'Alur implicit: token dikirim langsung ke halaman klien karena lebih sederhana',
      'Halaman mengarahkan pengguna ke endpoint authorization, lalu server route callback menukar code dengan token; sesi disimpan di cookie httpOnly sehingga token tidak pernah melewati JavaScript klien',
      'Cukup minta pengguna menempelkan token Google ke dalam form login',
      'Panggil API Google dari komponen dengan kunci yang disimpan di runtimeConfig.public'
    ],
    answer: 1,
    explain: 'Pada authorization code, code ditukar di server (tempat client secret berada) lalu sesinya dibungkus cookie <code>httpOnly</code>, sehingga rentang serangan XSS jauh lebih kecil. Cookie adalah wadah penyimpanan sedangkan JWT adalah format token — keduanya bukan pilihan yang saling menggantikan; menyimpan kunci di <code>public</code> justru membocorkannya ke semua pengunjung.'
  },
  {
    id: 'nu35',
    q: 'Tabel 50.000 baris membuat halaman freeze saat dihitung, dan komponen rekomendasi di bawah fold memaksa hidrasi penuh. Kombinasi optimasi yang tepat adalah...',
    options: [
      'Pindahkan perhitungan ke Web Worker (berkas di public/) dan kirim hasilnya via postMessage, lalu terapkan lazy hydration (hydrate-on-visible/idle) pada komponen berat — verifikasi beban bundle dengan nuxt analyze',
      'Tambahkan lebih banyak setInterval agar UI tetap terasa responsif',
      'Aktifkan ssr: false untuk seluruh aplikasi',
      'Salin library perhitungan ke node_modules milik browser'
    ],
    answer: 0,
    explain: 'Web Worker mengalihkan komputasi berat dari main thread, lazy hydration menunda hidrasi sampai komponen terlihat atau browser menganggur, dan <code>nuxt analyze</code> memperlihatkan isi bundle. Interval tidak mengurangi blocking, <code>ssr: false</code> membuang keuntungan SEO tanpa mempercepat hitungan, dan node_modules bukan tempat menyalin aset.'
  },
  {
    id: 'nu36',
    q: 'Kamu mencoba menguji komponen Nuxt dengan mount() biasa, lalu composable useFetch gagal karena konteks Nuxt tidak ada. Cara yang benar adalah...',
    options: [
      'Pindahkan seluruh logika komponen ke berkas murni lalu menguji berkas itu saja tanpa pernah menyentuh komponen',
      'Pakai @nuxt/test-utils: mountSuspended() menyediakan konteks Nuxt (nuxtApp, router, composable) saat mount, dilengkapi mockNuxtImport() untuk mem-mock auto-import, di atas runner Vitest',
      'Cukup uji lewat tangkapan layar manual setiap kali kode berubah',
      'Jalankan seluruh test dengan Playwright agar prosesnya lebih cepat'
    ],
    answer: 1,
    explain: '<code>mount()</code> biasa hanya membawa Vue runtime sehingga composable Nuxt tidak menemukan konteksnya; <code>mountSuspended</code> menyediakan itu. <code>mockNuxtImport</code> meniru mekanisme auto-import untuk mock, sedangkan screenshot manual tidak otomatis dan Playwright berat dipakai untuk menggantikan unit test.'
  },
  {
    id: 'nu37',
    q: 'Unit test lulus semua, tetapi alur login → tambah produk → logout belum pernah terbukti berjalan di browser sungguhan. Peralatan yang tepat adalah...',
    options: [
      'ESLint, karena linting sudah menangkap alur yang rusak',
      'Coverage unit test yang tinggi sebagai satu-satunya bukti kualitas',
      'Playwright untuk end-to-end: menjalankan browser sungguhan guna memverifikasi navigasi, form, dan state antar halaman — pasangkan dengan script test:e2e dan jalankan di CI',
      'Menjalankan nuxt dev lalu mengkliknya secara manual sekali'
    ],
    answer: 2,
    explain: 'E2E menutup celah yang tidak terlihat dari unit test: integrasi router, cookie sesi, dan server route dalam satu alur nyata. Coverage tinggi tetap tidak membuktikan perilaku browser, lint hanya memeriksa pola kode, dan klik manual tidak terulang otomatis.'
  },
  {
    id: 'nu38',
    q: 'Hasil build Nuxt berada di folder .output dan kamu ingin menjalankannya di VPS sendiri sekaligus men-deploy versi statis ke Cloudflare. Yang benar adalah...',
    options: [
      '.output hanya untuk development, produksi harus menjalankan nuxt dev',
      'VPS cukup menyajikan dist/ lewat python -m http.server',
      'Salin seluruh source ke VPS lalu jalankan npm run dev di sana',
      'Jalankan Node dengan node .output/server/index.mjs untuk server lengkap (keluaran Nitro); untuk target tertentu pilih preset Nitro (Vercel, Netlify, Cloudflare) atau nuxt generate untuk statis — sesuaikan perintah dan direktori dengan platform'
    ],
    answer: 3,
    explain: '<code>.output/server/index.mjs</code> adalah entry server hasil build Nitro, sedangkan preset menentukan bentuk keluaran per platform dan <code>nuxt generate</code> menghasilkan berkas statis. <code>nuxt dev</code> tidak layak untuk produksi, folder statis bukan server, dan source mentah tidak punya runtime.'
  },
  {
    id: 'nu39',
    q: 'Aplikasi di-deploy di bawah domain example.com/app/ dan berjalan dalam Docker, tetapi semua tautan mengarah ke root sehingga aset 404. Perbaikan yang tepat adalah...',
    options: [
      'Set app.baseURL (dan variabel aset bila perlu) sesuai subpath lalu build ulang; untuk Docker pakai image multi-stage yang hanya menyalin .output dan menjalankan node .output/server/index.mjs',
      'Pindahkan seluruh aset ke domain berbeda agar jalurnya tidak bentrok',
      'Tambahkan tag <base href> manual di setiap halaman tanpa konfigurasi Nuxt',
      'Ganti seluruh routing ke hash router'
    ],
    answer: 0,
    explain: '<code>app.baseURL</code> memengaruhi routing maupun awalan path aset sehingga harus ditentukan saat build; image multi-stage menjaga Docker tetap ramping dengan hanya menyalin <code>.output</code>. Tanpa itu aset jatuh ke root domain, tag &lt;base&gt; manual tidak selaras dengan router, dan hash routing tidak menyelesaikan masalah path aset.'
  },
  {
    id: 'nu40',
    q: 'Proyek katalog + dashboard sudah CRUD, auth cookie, dan SEO berjalan. Namun belum ada test, error masih berupa layar kosong, dan semua halaman dirender penuh tiap request. Berdasarkan checklist rilis, langkah yang tepat adalah...',
    options: [
      'Langsung rilis karena fitur utama sudah berjalan',
      'Menambah fitur baru agar demo terlihat lebih menarik',
      'Lengkapi unit test (Vitest + @nuxt/test-utils) dan e2e ringan (Playwright), sediakan error page lewat createError/error.vue, lalu terapkan routeRules — prerender untuk halaman statis serta swr/isr untuk yang sering dibaca — dan periksa bundle dengan nuxt analyze sebelum deploy',
      'Hapus halaman yang lambat supaya rilis bisa lebih cepat'
    ],
    answer: 2,
    explain: 'Checklist rilis menuntut kualitas sekaligus performa: test menjaga perubahan kode, halaman error membuat kegagalan terbaca, dan <code>routeRules</code> menurunkan beban server tanpa mengorbankan SEO. Rilis tanpa test menunda masalah ke produksi, menambah fitur memperbesar utang teknis, dan menghapus halaman bukan perbaikan.'
  }
);
