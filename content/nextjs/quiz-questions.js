/* ============================================================
   Soal kuis Next.js — 40 soal (nx01–nx40)
   Sebaran: nx01–nx04 = Tahap 0 Fundamental · nx05–nx08 = Tahap 1 Routing
            nx09–nx12 = Tahap 2 Rendering · nx13–nx16 = Tahap 3 Data
            nx17–nx20 = Tahap 4 Backend · nx21–nx24 = Tahap 5 Database/Auth/Security
            nx25–nx30 = Tahap 6 Advanced · nx31–nx34 = Tahap 7 Performa/Testing
            nx35–nx38 = Tahap 8 Deployment · nx39–nx40 = Tahap 9 Proyek Akhir
   Jawaban berputar sehingga tiap indeks 0,1,2,3 = tepat 10 soal.
   ============================================================ */
'use strict';

window.NEXTJS_QUIZ_POOL = window.NEXTJS_QUIZ_POOL || [];

window.NEXTJS_QUIZ_POOL.push(
  {
    id: 'nx01',
    q: 'Rekan kerjamu bingung beda React dengan Next.js. Penjelasan paling tepat untuk kamu sampaikan adalah...',
    options: [
      'React adalah library UI berbasis komponen, sedangkan Next.js adalah framework di atas React yang menambahkan routing berbasis file, rendering di server, optimasi bundling, dan backend',
      'React dan Next.js adalah dua pilihan yang saling menggantikan — pilih salah satu saja',
      'React sudah menyertakan router dan server bawaan, jadi Next.js hanya menambahkan styling',
      'Next.js adalah library UI, sedangkan React adalah framework fullstack untuk database'
    ],
    answer: 0,
    explain: 'React hanya mengurus komponen dan state; Next.js membangun di atasnya lalu menambah routing, SSR/SSG, bundler, dan API server. Keduanya pelengkap, bukan pesaing — jadi pilihan yang menyebut keduanya setara atau terbalik salah semua.'
  },
  {
    id: 'nx02',
    q: 'Kamu akan men-deploy aplikasi ke server produksi. Perintah untuk membangun dan menjalankan versi produksi yang benar adalah...',
    options: [
      'next dev saja, karena mode development sudah dioptimasi untuk produksi',
      'npm run lint — linting sekaligus menjalankan server produksi',
      'next build lalu next start — build menghasilkan optimasi produksi, start menjalankan server hasil build itu',
      'next start tanpa build, karena build otomatis dilakukan browser saat pertama dibuka'
    ],
    answer: 2,
    explain: 'next build mengompilasi, mem-prerender, dan mengoptimasi; next start menyajikan hasilnya. next dev justru tanpa optimasi dan hanya untuk pengembangan, linting tidak menjalankan aplikasi, dan browser tidak pernah membangun proyek kamu.'
  },
  {
    id: 'nx03',
    q: 'Di sebuah halaman kamu memakai dua variabel dari .env.local: NEXT_PUBLIC_API_BASE dan DATABASE_URL. Perilaku keduanya adalah...',
    options: [
      'Keduanya otomatis ikut ke bundle klien sehingga aman dipakai untuk rahasia apa pun',
      'NEXT_PUBLIC_API_BASE ikut ke bundle klien, sedangkan DATABASE_URL hanya dibaca di server — karena itu rahasia seperti password database harus tanpa prefix NEXT_PUBLIC_',
      'Prefix NEXT_PUBLIC_ justru menyembunyikan variabel dari browser sehingga selalu aman',
      'Keduanya hanya boleh dibaca di next.config.ts, bukan di kode aplikasi'
    ],
    answer: 1,
    explain: 'Prefix NEXT_PUBLIC_ berarti nilai tersebut di-embed saat build dan bisa dilihat siapa pun di bundle JS. Variabel rahasia harus tanpa prefix agar hanya dibaca proses server; pilihan yang menganggap NEXT_PUBLIC_ membuat rahasia atau menyimpan password di sana sangat keliru.'
  },
  {
    id: 'nx04',
    q: 'Kamu memilih App Router atau Pages Router untuk proyek baru. Pertimbangan yang tepat adalah...',
    options: [
      'Pages Router lebih baru karena file-nya berada di folder pages',
      'App Router hanya untuk aplikasi statis, Pages Router untuk aplikasi dinamis',
      'Keduanya identik, hanya berbeda nama folder saja',
      'App Router adalah pendekatan terbaru: route di folder app, mendukung Server Components, streaming, dan layout bersarang lebih dalam; Pages Router masih ada untuk proyek lama'
    ],
    answer: 3,
    explain: 'App Router (app/) memakai React Server Components, Suspense/streaming, dan segment tree yang lebih kaya; Pages Router adalah pendekatan lama. Menyamakan keduanya atau mengira pages lebih baru/selalu untuk dinamis adalah miskonsepsi umum.'
  },
  {
    id: 'nx05',
    q: 'Pada navigasi utama kamu memakai &lt;a href=&quot;/products&quot;&gt; alih-alih &lt;Link&gt;. Dampak yang akan kamu lihat adalah...',
    options: [
      'Tidak ada perbedaan — keduanya memicu navigasi client-side dengan prefetch yang sama',
      'Setiap klik memicu pemuatan halaman penuh dari server (state aplikasi hilang, tanpa prefetch), padahal &lt;Link&gt; justru memberi navigasi client-side dan prefetch saat idle',
      '&lt;a&gt; hanya boleh ada di Server Component, &lt;Link&gt; hanya boleh ada di Client Component',
      '&lt;a&gt; membuat Next.js streaming, sedangkan &lt;Link&gt; membuat hydration'
    ],
    answer: 1,
    explain: '&lt;a&gt; adalah navigasi biasa: reload penuh, JS dan state dimuat ulang. &lt;Link&gt; mempertahankan aplikasi di klien dan prefetch halaman tujuan. Perbedaannya bukan soal lokasi komponen maupun streaming/hydration.'
  },
  {
    id: 'nx06',
    q: 'Kamu membuat folder app/promo/baju tetapi lupa menambahkan page.tsx. Yang terjadi pada URL /promo/baju adalah...',
    options: [
      'Route-nya tidak ada (404), karena hanya folder yang berisi file khusus route seperti page.tsx atau route.ts yang menjadi route — folder saja tidak cukup',
      'Folder otomatis menjadi route yang menampilkan daftar isi folder',
      'Next.js otomatis membuat page.tsx kosong sehingga tampil halaman putih',
      'Kamu harus mendaftarkan folder itu di next.config.ts agar dikenali'
    ],
    answer: 0,
    explain: 'File-based routing bergantung pada file special (page, route, dll.) di dalam folder; tanpa itu URL tidak dibentuk dan jatuh ke not-found. Tidak ada pendaftaran manual di config maupun pembuatan file otomatis.'
  },
  {
    id: 'nx07',
    q: 'Di Next.js 15+, komponen page untuk app/products/[id]/page.tsx menerima params. Cara membaca id yang benar adalah...',
    options: [
      'const id = params.id — params sudah berupa objek biasa',
      'Membaca window.location sehingga params tidak diperlukan',
      'Mengambil dari useRouter().query.id seperti gaya Pages Router',
      'params adalah Promise, jadi buat komponen async lalu const { id } = await params'
    ],
    answer: 3,
    explain: 'Sejak Next.js 15 params (dan searchParams) adalah Promise dan wajib di-await, baik di page maupun di layout. Membaca props params secara langsung, memakai window.location, atau gaya query router akan gagal atau jalan tidak konsisten.'
  },
  {
    id: 'nx08',
    q: 'Kamu ingin saat foto diklik muncul modal di atas galeri, URL berubah ke /photos/123, dan tombol back justru menutup modal. Fitur yang tepat adalah...',
    options: [
      'Route Groups (folder (modal)) saja agar URL tetap rapi dan modal selalu tampil',
      'Parallel slot @modal tanpa intercepting, karena modal harus selalu ada di setiap halaman',
      'Intercepting Routes, misal app/photos/(.)photos/[id], ditambah slot @modal dan default.tsx — navigasi dari level yang sama ditangkap dan dirender di atas halaman saat ini',
      'Memakai &lt;a&gt; biasa agar reload penuh membuka modal'
    ],
    answer: 2,
    explain: 'Intercepting Routes ((.), (..), (..)(..)) menangkap navigasi pada level tertentu dan merendernya di slot (@modal) lengkap dengan default.tsx, sehingga URL berubah tapi tampilannya menumpuk. Route Groups tidak memengaruhi URL, dan reload penuh justru menghilangkan efek modal.'
  },
  {
    id: 'nx09',
    q: 'Kamu menambahkan useState ke komponen di folder app, lalu dev server menolak dengan pesa bahwa komponen membutuhkan &quot;use client&quot;. Perbaikan paling tepat adalah...',
    options: [
      'Menambahkan &quot;use client&quot; di bagian atas seluruh file project agar semua komponen berjalan di browser',
      'Memindahkan seluruh halaman ke folder public agar tidak diproses server',
      'Menambahkan directive &quot;use client&quot; hanya pada komponen yang benar-benar membutuhkannya (state, hooks, event handler, browser API), sisanya tetap Server Component',
      'Mengganti React dengan versi lama yang belum mengenal Server Components'
    ],
    answer: 2,
    explain: 'Di App Router semua komponen adalah Server Component secara default; &quot;use client&quot; hanya diperlukan di batas yang memakai fitur klien. Menyebarnya ke semua file justru mengirim lebih banyak JS ke browser, dan memindahkan ke public tidak menyelesaikan apa pun.'
  },
  {
    id: 'nx10',
    q: 'Pengguna melaporkan angka total keranjang berubah setelah sekejap dan console penuh warning hydration mismatch. Penyebab paling mungkin adalah...',
    options: [
      'Bundle terlalu besar sehingga React gagal mencocokkan HTML',
      'Pemakaian CSS yang tidak konsisten antar halaman',
      'Data fetching dilakukan di Server Component',
      'Nilai yang dirender berbeda antara render server dan render client, misal new Date(), Math.random(), atau data yang belum siap di klien — HTML keduanya tidak pernah sama'
    ],
    answer: 3,
    explain: 'Hydration menuntut HTML server dan render client identik. Sumber nilai tak deterministik (waktu, random, browser-only API) membuat keduanya berbeda sehingga React memperingatkan mismatch. Bundle besar dan CSS tidak menimpa nilai render, sedangkan fetch di Server Component justru mengurangi masalah ini.'
  },
  {
    id: 'nx11',
    q: 'Rekanmu menjelaskan ISR sebagai &quot;halaman dirender on-demand ketika pengunjung pertama datang&quot;. Koreksi yang tepat adalah...',
    options: [
      'ISR adalah halaman yang sudah dipr-render saat build lalu diperbarui menurut interval revalidate, jadi pengunjung tidak menunggu render pertama; revalidate on-demand lewat revalidatePath/revalidateTag adalah mekanisme terpisah',
      'ISR memang sama persis dengan on-demand revalidate, jadi penjelasannya sudah benar',
      'ISR berarti setiap request dirender ulang tanpa cache sama sekali',
      'ISR hanya berlaku untuk halaman yang tidak punya data'
    ],
    answer: 0,
    explain: 'ISR = prerender saat build + refresh berkala (misal revalidate 60 detik), pengunjung selalu dilayani halaman yang sudah ada lalu diganti di latar belakang. Menganggapnya sebagai render on-demand pertama, render ulang tiap request, atau khusus halaman tanpa data keliru semua.'
  },
  {
    id: 'nx12',
    q: 'Kamu menambahkan loading.tsx di folder app/products/. Fungsi file itu adalah...',
    options: [
      'Menampilkan loading screen selama proses next build berjalan di CI',
      'Secara otomatis membungkus segmen itu dengan Suspense boundary sehingga bagian yang lambat bisa di-stream lebih dulu tanpa memblokir seluruh halaman',
      'Menyimpan hasil render ke cache agar fetching tidak diulang',
      'Menunda semua rendering sampai data selesai dimuat di browser'
    ],
    answer: 1,
    explain: 'loading.tsx adalah shortcut Suspense boundary per segmen: fallback tampil segera sementara data disiapkan lalu dikirim bertahap. Ia tidak berhubungan dengan proses build, tidak menyimpan cache, dan tidak menunda render ke browser.'
  },
  {
    id: 'nx13',
    q: 'Di Server Component kamu menulis await getProfile() lalu await getPosts() padahal keduanya tidak saling bergantung, sehingga total waktu adalah jumlah keduanya. Perbaikan yang tepat adalah...',
    options: [
      'Memindahkan keduanya ke useEffect agar berjalan paralel di browser',
      'Menambahkan opsi revalidate agar hasilnya diambil dari cache',
      'Mengganti keduanya dengan Promise.allSettled lalu membiarkan error diam-diam tertelan',
      'Membungkus dengan Promise.all([getProfile(), getPosts()]) lalu await sekali, sehingga keduanya berjalan bersamaan dan waterfall kehilangan waktu hilang'
    ],
    answer: 3,
    explain: 'Fetch yang tidak bergantung sebaiknya dijalankan paralel dengan Promise.all — waktunya mendekati yang terlama, bukan jumlahnya. Pindah ke useEffect justru memindahkan beban ke klien (dan menambah waterfall), revalidate tidak mempercepat panggilan pertama, allSettled menyembunyikan kegagalan.'
  },
  {
    id: 'nx14',
    q: 'Setelah Server Action menyimpan produk baru, halaman daftar yang sudah lama terbuka di tab lain masih menampilkan data lama. Tindakan yang tepat di dalam action adalah...',
    options: [
      'Meminta pengguna menghapus cache browser-nya sendiri agar data segar',
      'Memanggil revalidatePath(&quot;/products&quot;) atau revalidateTag setelah mutasi sukses agar Full Route Cache dan Data Cache segmen itu dibuang dan dimuat ulang',
      'Menjalankan router.push berulang kali agar komponen dimuat ulang',
      'Mengubah halaman menjadi statis agar selalu paling baru'
    ],
    answer: 1,
    explain: 'Mutasi membuat cache basi; invalidasi on-demand (revalidatePath/revalidateTag) adalah cara resmi membersihkannya. Cache browser pengguna, router.push, dan membuat halaman statis justru memperpanjang usia data lama.'
  },
  {
    id: 'nx15',
    q: 'Dalam satu request, dua Server Component memanggil fetch dengan URL dan opsi yang sama. Lapisan cache Next.js yang dipakai adalah...',
    options: [
      'Full Route Cache, karena keduanya berada pada route yang sama',
      'Client Router Cache, karena cache selalu disimpan di browser pengunjung',
      'Request Memoization — permintaan identik dalam satu request digabung sehingga panggilan kedua tidak mengeluarkan request jaringan baru',
      'Tidak ada cache, request dikirim dua kali ke jaringan'
    ],
    answer: 2,
    explain: 'Request Memoization berlaku selama satu request server (lewat deduplikasi promise fetch), sehingga URL sama dipakai ulang. Full Route Cache menyimpan hasil render halaman, Client Router Cache di sisi browser — keduanya bukan tempat panggilan fetch kembar diselesaikan.'
  },
  {
    id: 'nx16',
    q: 'Di dalam Server Action kamu menulis try { ...; redirect(&quot;/dashboard&quot;); } catch (err) { ... } dan redirect selalu jatuh ke catch. Penjelasan beserta perbaikan yang benar adalah...',
    options: [
      'redirect() bekerja dengan melempar pengecualian internal, jadi panggil di luar try/catch (atau tangkap lalu lempar ulang) agar tidak tertelan blok catch',
      'redirect() harus diganti window.location.href karena redirect hanya bekerja di Client Component',
      'redirect() hanya untuk URL luar; untuk tujuan internal pakai res.redirect',
      'Cukup tambahkan await pada redirect() agar tidak masuk catch'
    ],
    answer: 0,
    explain: 'redirect memang sengaja melempar pengecualian untuk menghentikan eksekusi, dan catch di sekitarnya ikut menangkapnya — itu sebabnya ia dipanggil setelah blok try/catch. Await tidak mengubah perilaku itu, dan redirect adalah API App Router yang justru bekerja di server.'
  },
  {
    id: 'nx17',
    q: 'Kamu membuat REST endpoint produk di app/api/products/route.ts. Ekspor yang benar untuk menangani POST adalah...',
    options: [
      'export async function POST(request: Request) { ... } — nama ekspor menentukan method HTTP yang dilayani',
      'export default function handler(req, res) { ... } gaya Pages Router',
      'export const getProducts = (req, res) => { ... }',
      'export async function route() { ... } dengan pengecekan method manual saja'
    ],
    answer: 0,
    explain: 'Route Handlers dieksplisitkan per method: GET, POST, PUT, PATCH, DELETE, dan seterusnya. Gaya default handler atau fungsi bebas tidak dikenali Next.js, dan mengecek method manual membuat semua method tertangani oleh fungsi yang sama.'
  },
  {
    id: 'nx18',
    q: 'Kamu ingin membatalkan request ke /admin/* ketika cookie sesi tidak ada, sebelum halaman dirender. Penempatan paling tepat adalah...',
    options: [
      'Di dalam komponen page, karena paling dekat dengan UI yang ingin dilindungi',
      'Di useEffect agar pengalihan terjadi setelah halaman tampil',
      'Di Client Component agar bisa membaca cookie lewat document.cookie',
      'Di middleware (atau proxy sesuai versi) — berjalan di server sebelum request mencapai route, dibatasi matcher path tertentu, dan membaca cookie dari request'
    ],
    answer: 3,
    explain: 'Middleware menjalankan logika sebelum route dan cache, sehingga request tidak pernah sampai ke halaman admin. Pemeriksaan di page/effect terlambat (sudah merender), dan document.cookie tidak bisa membaca HttpOnly cookie.'
  },
  {
    id: 'nx19',
    q: 'Server Action deletePost(id) kamu hanya mengandalkan tombol hapus yang disembunyikan berdasarkan role di UI. Celah dan perbaikannya adalah...',
    options: [
      'Tidak ada celah karena Server Action otomatis dilindungi framework',
      'Celanya action tetap bisa dipanggil langsung; perbaikannya memvalidasi identitas dan authorization dari sesi server di dalam action, plus memvalidasi input — bukan mengandalkan tampilan UI',
      'Celanya action tidak bisa diakses dari luar, cukup disembunyikan lebih rapi',
      'Perbaikannya memindahkan aksi ke Client Component supaya tidak bisa dipanggil bebas'
    ],
    answer: 1,
    explain: 'Endpoint dan Server Action adalah API publik: siapa pun bisa memanggilnya dengan tools. Karena itu authorization wajib di server, sekali lagi di setiap action. UI tersembunyi, Server Client-side, dan penyembunyian tidak menutup celah apa pun.'
  },
  {
    id: 'nx20',
    q: 'Form upload menerima file PDF lalu menyimpannya. Validasi keamanan yang wajib kamu lakukan di server adalah...',
    options: [
      'Percaya atribut accept pada input sehingga selain PDF tidak akan mungkin masuk',
      'Menyimpan langsung ke folder public agar mudah dibagikan tanpa validasi apa pun',
      'Memvalidasi ulang di server: ukuran maksimal, MIME dan ekstensi, nama file dibuat acak/aman, lalu menolak yang tidak sesuai — karena data dari client bisa dipalsukan',
      'Mengonversi semuanya menjadi gambar agar otomatis aman'
    ],
    answer: 2,
    explain: 'Client bisa mengirim apa pun (dengan mengubah header dan isi request), jadi validasi upload harus terjadi di server beserta batas ukuran dan penyimpanan yang tidak dapat dieksekusi. Atribut accept hanya saran UI, folder public justru mengekspos file, dan konversi tidak menjamin keamanan.'
  },
  {
    id: 'nx21',
    q: 'Saat ramai, Prisma kamu memunculkan pesan &quot;connection pool exhausted&quot;. Penjelasan paling tepat adalah...',
    options: [
      'Database-nya rusak dan harus diganti setiap kali ramai',
      'Sebaiknya membuat Prisma Client baru di dalam setiap request agar koneksi selalu segar',
      'Jumlah koneksi melebihi batas pool — solusinya memakai satu Prisma Client yang di-reuse (singleton) dan menyesuaikan limit pool, bukan membuat client baru per request yang justru menumpuk koneksi',
      'Query-nya berjalan terlalu cepat sehingga server kewalahan'
    ],
    answer: 2,
    explain: 'Setiap Prisma Client membawa koneksi sendiri; membuatnya per request menghabiskan quota pool dan memperparah kebocoran. Singleton di module scope plus pengaturan limit/pooling adalah pola yang benar — pesan errornya sendiri soal kuota, bukan kerusakan database.'
  },
  {
    id: 'nx22',
    q: 'Kamu menyimpan sesi pengguna pada cookie dengan opsi HttpOnly. Manfaat utamanya adalah...',
    options: [
      'JavaScript di browser (termasuk skrip hasil injeksi XSS) tidak bisa membaca cookie sehingga token sesi sulit dicuri',
      'Isi cookie otomatis terenkripsi sehingga isinya rahasia',
      'Cookie tidak akan pernah kedaluwarsa',
      'Cookie otomatis dikirim ke semua domain sehingga CORS tidak diperlukan'
    ],
    answer: 0,
    explain: 'HttpOnly menghapus cookie dari jangkauan document.cookie sehingga XSS tidak bisa menyeret token. Enkripsi datang dari opsi lain (Secure + HTTPS), kedaluwarsa diatur expires/max-age, dan pengiriman lintas domain tetap dibatasi SameSite/CORS.'
  },
  {
    id: 'nx23',
    q: 'Pada aplikasi dengan role ADMIN dan USER, halaman /admin/dashboard hanya menampilkan menu untuk ADMIN. Satu-satunya penjagaan yang benar adalah...',
    options: [
      'Menyembunyikan tautan menuju /admin untuk role USER',
      'Memberi CSS display:none pada menu admin',
      'Menambahkan aturan path di next.config.ts agar USER tidak bisa membuka /admin',
      'Pemeriksaan role di server — pada layout/route segmen admin, dan tetap di Server Action serta Route Handler — karena UI yang disembunyikan tetap bisa dipanggil langsung'
    ],
    answer: 3,
    explain: 'Authorization harus di server pada setiap titik masuk (halaman, action, API). Menyembunyikan tautan, CSS, atau konfigurasi hanya menutup tampilan; URL dan endpoint masih bisa dipanggil tanpa lewat UI.'
  },
  {
    id: 'nx24',
    q: 'Tim menyimpan password dengan MD5 dan garam statis. Bagian yang paling salah beserta penggantinya adalah...',
    options: [
      'Tidak ada masalah asal garamnya unik untuk tiap aplikasi',
      'MD5 dan SHA biasa terlalu cepat dipecah; gunakan bcrypt/argon2/scrypt yang lambat dan menghasilkan garam unik per pengguna',
      'Hanya garam statis yang salah, hash-nya boleh tetap MD5',
      'Sebaiknya mengenkripsi password agar bisa dikirim ulang ketika pengguna lupa'
    ],
    answer: 1,
    explain: 'Hash cepat membuat brute-force murah, dan garam statis membuat seluruh basis data rentan terhadap precomputed table. Password di-hash (bukan dienkripsi) dengan algoritma lambat + salt unik; lupa kata sandi ditangani alur reset, bukan membaca kembali password.'
  },
  {
    id: 'nx25',
    q: 'Gambar hero di bawah fold sering menggeser layout saat muncul. Penggunaan next/image yang paling tepat adalah...',
    options: [
      'Memberi priority pada semua gambar agar semuanya dimuat lebih dulu',
      'Menentukan width/height (atau fill) dan sizes yang benar agar rasio terjaga dan browser memilih sumber berukuran tepat; priority hanya untuk gambar LCP seperti hero',
      'Mengganti next/image dengan &lt;img&gt; biasa agar ukurannya bebas',
      'Menyetel loading=&quot;eager&quot; pada seluruh gambar'
    ],
    answer: 1,
    explain: 'CLS terjadi karena ruang kosong tidak diprediksi — dimensi eksplisit mencegahnya, dan sizes membuat browser mengunduh yang pas. Memberi priority/eager pada semua gambar justru memperebutkan bandwidth, sedangkan &lt;img&gt; kehilangan optimasi otomatis Next.js.'
  },
  {
    id: 'nx26',
    q: 'Kamu memuat font lewat &lt;link&gt; di root layout dan mengeluh teks berkedip serta layout bergeser. Keunggulan next/font adalah...',
    options: [
      'next/font mengunduh font dari Google saat runtime sehingga lebih fleksibel',
      'next/font mengubah font menjadi gambar sehingga teks tidak perlu dimuat',
      'next/font hanya bekerja untuk font lokal, bukan Google Font',
      'Font diunduh dan di-self-host saat build, di-preload, serta fallback-nya disesuaikan metriknya sehingga tidak berkedip dan tidak menggeser layout'
    ],
    answer: 3,
    explain: 'next/font menghilangkan request ke Google di runtime, mengpreload aset, dan menyesuaikan ukuran fallback sehingga ruang teks sudah benar sebelum font tiba. Ia tetap mendukung Google Font, tidak menghasilkan gambar, dan bukan pengunduh runtime.'
  },
  {
    id: 'nx27',
    q: 'Kamu butuh judul dan deskripsi meta yang berbeda untuk tiap produk (diambil dari database). Cara yang benar di App Router adalah...',
    options: [
      'Mengekspor fungsi async generateMetadata({ params }) di page, mengambil data lalu mengembalikan objek metadata',
      'Menulis tag &lt;head&gt; secara manual di dalam komponen page',
      'Menambahkan &lt;title&gt; langsung pada JSX return tanpa Metadata API',
      'Mengatur title hanya di root layout karena berlaku untuk semua halaman'
    ],
    answer: 0,
    explain: 'generateMetadata dijalankan Next.js sebelum page render dan boleh async, sehingga judul bisa berasal dari data. Menulis &lt;head&gt; manual atau &lt;title&gt; di JSX tidak dipakai App Router; title di root layout hanya template statis untuk semua halaman.'
  },
  {
    id: 'nx28',
    q: 'Kamu menerapkan optimistic UI pada fitur centang todo: daftar langsung bercentang, tetapi request ke server gagal. Perilaku yang benar adalah...',
    options: [
      'UI tetap bercentang karena kesan cepat lebih penting daripada data benar',
      'Seluruh daftar dikembalikan ke keadaan awal dan pengguna dimuat ulang',
      'Tampilkan centang seketika lalu rollback ke keadaan sebelumnya ketika server mengembalikan error, sambil menampilkan pesan gagal — useOptimistic membantu menyinkronkan state ini dengan server',
      'Tunggu server selesai dulu sebelum memperbarui apa pun, itulah arti optimistic'
    ],
    answer: 2,
    explain: 'Optimistic = asumsi sukses dulu demi respons instan, lalu disesuaikan dengan hasil server; kegagalan berarti rollback plus umpan balik error. Membiarkan data salah, mereset semua, atau menunggu server bukanlah perilaku optimistic UI yang benar.'
  },
  {
    id: 'nx29',
    q: 'Aplikasi kamu mendukung bahasa Indonesia, Inggris, dan Jepang pada rute /id, /en, dan /ja. Keputusan arsitektur yang tepat adalah...',
    options: [
      'Menyimpan bahasa hanya di cookie tanpa segmen URL, agar SEO tidak terganggu sama sekali',
      'Menampilkan semua bahasa berdampingan lalu menyembunyikannya dengan CSS',
      'Memakai segmen locale di URL dengan deteksi via middleware atau library seperti next-intl, satu dictionary per bahasa, plus hreflang dan canonical yang benar agar mesin telusur memahami relasinya',
      'Mengganti seluruh teks dengan emoji sehingga tidak perlu penerjemahan'
    ],
    answer: 2,
    explain: 'Locale di URL membuat tiap bahasa punya alamat sendiri yang bisa diindeks dan dibagikan; dictionary memisahkan teks, hreflang menandai versi bahasa. Cookie tanpa URL menyulitkan indexing, menyembunyikan teks dengan CSS tetap ikut terkirim dan tidak terjemahan.'
  },
  {
    id: 'nx30',
    q: 'Komponen chart berat hanya dipakai di satu halaman tetapi membuat bundle awal membengkak. Langkah paling tepat adalah...',
    options: [
      'Dynamic import komponen itu (dengan opsi ssr:false bila murni klien) sehingga terpisah ke chunk sendiri dan hanya diunduh saat halaman itu dibuka',
      'Menambahkannya ke root layout agar dimuat sekali untuk semua halaman',
      'Mengubah seluruh aplikasi menjadi static export',
      'Menyalin library chart ke folder public agar tidak masuk bundle'
    ],
    answer: 0,
    explain: 'Dynamic import memisahkan kode jarang terpakai dari bundle awal (code splitting), menurunkan biaya halaman lain. Meletakkannya di layout justru membebankan semua route, static export tidak menyelesaikan ukuran chunk, dan file di public tetap diunduh tanpa manajemen chunk.'
  },
  {
    id: 'nx31',
    q: 'Pengguna mengeluh halaman lambat merespons saat tombol diklik (bukan gambar besar, bukan layout bergeser). Metrik Core Web Vitals yang paling relevan adalah...',
    options: [
      'LCP, karena itu menyangkut waktu gambar atau konten terbesar muncul',
      'CLS, karena itu menyangkut pergeseran tata letak',
      'TTFB, karena itu menyangkut respons awal server',
      'INP, karena INP mengukur responsivitas terhadap input sepanjang sesi; LCP untuk konten besar dan CLS untuk geseran layout'
    ],
    answer: 3,
    explain: 'INP (Interaction to Next Paint) adalah metrik respons interaksi; INP buruk berarti handler lambat atau blocking. LCP soal kecepatan konten utama tampil, CLS soal pergeseran layout, TTFB soal respons awal server — ketiganya bukan ukuran respons klik.'
  },
  {
    id: 'nx32',
    q: 'Kamu membuat app/dashboard/error.tsx untuk menangkap error pada segmen dashboard. Perilaku yang benar adalah...',
    options: [
      'File error.tsx berjalan otomatis sebagai Server Component sehingga bebas memakai state lokal',
      'error.tsx wajib Client Component, menangkap error dari segmen dan turunannya, tetapi tidak menangkap error di root layout — untuk itu tersedia global-error.tsx',
      'error.tsx menangkap semua error aplikasi, termasuk yang terjadi di middleware',
      'Error selalu menampilkan stack trace penuh ke pengguna agar mudah dilaporkan'
    ],
    answer: 1,
    explain: 'Boundary error butuh state sehingga error.tsx harus Client Component dan berlaku pada segmennya ke bawah; error yang menembus root layout ditangani global-error.tsx. Stack trace produksi disembunyikan dan dicatat ke log, bukan ditampilkan ke pengguna.'
  },
  {
    id: 'nx33',
    q: 'Kamu perlu memastikan tombol checkout benar-benar memicu Server Action dan menampilkan pesan sukses pada UI nyata. Peralatan yang paling tepat adalah...',
    options: [
      'React Testing Library bersama Vitest/Jest untuk unit dan komponen, dilengkapi Playwright untuk alur end-to-end yang benar-benar menjalankan browser',
      'Hanya ESLint, karena linting sudah menangkap bug perilaku',
      'Hanya Cypress untuk semua level sehingga unit test tidak diperlukan',
      'Tidak perlu test otomatis, cukup klik manual sekali di development'
    ],
    answer: 0,
    explain: 'Perilaku UI diuji dengan Testing Library + runner unit, sedangkan alur lengkap lintas halaman butuh E2E seperti Playwright. ESLint hanya memeriksa pola kode, E2E tunggal tidak memberi umpan balik cepat saat refactor, dan uji manual tidak terulang otomatis.'
  },
  {
    id: 'nx34',
    q: 'Di produksi, error hanya terjadi pada sebagian pengguna dan kamu tidak bisa membuka DevTools mereka. Praktik monitoring yang tepat adalah...',
    options: [
      'Menampilkan seluruh stack trace di layar pengguna agar cepat dilaporkan',
      'Menonaktifkan penanganan error agar pengalaman pengguna selalu mulus',
      'Mengirim log terstruktur dari server dan error tracking seperti Sentry atau OpenTelemetry lengkap dengan konteks (user, request id), sambil mengarahkan pengguna ke fallback error.tsx',
      'Mengandalkan komentar pengguna di media sosial sebagai sumber error'
    ],
    answer: 2,
    explain: 'Di server kamu yang punya akses penuh ke log dan konteks; error tracking menyatukan kejadian lintas pengguna untuk dicari polanya. Menyembunyikan error justru menghapus jejak, dan stack trace mentah ke pengguna membocorkan detail internal.'
  },
  {
    id: 'nx35',
    q: 'Docker image aplikasi Next.js kamu mencapai 1,2 GB karena memuat source lengkap dan node_modules development. Langkah yang tepat adalah...',
    options: [
      'Menaikkan batas memori container agar build tidak gagal',
      'Menjalankan next dev di image produksi sehingga tidak perlu build',
      'Mengaktifkan output: &quot;standalone&quot; di next.config lalu memakai Dockerfile multi-stage: tahap builder mem-build, tahap runtime hanya menyalin output standalone sehingga image jauh lebih kecil',
      'Menyalin seluruh folder project ke image tanpa build agar cepat'
    ],
    answer: 2,
    explain: 'Multi-stage membuang toolchain dan dependensi dev dari image final, dan standalone output menyertakan runtime Node minimal. Menaikkan memori tidak mengecilkan image, next dev jauh lebih berat, dan menyalin source mentah justru mempertahankan semua yang tidak diperlukan.'
  },
  {
    id: 'nx36',
    q: 'Kamu ingin setiap push ke branch main otomatis diuji lalu dideploy, dan tetap bisa mundur bila ada masalah. Rancangan CI/CD yang tepat adalah...',
    options: [
      'Developer men-deploy langsung dari laptop masing-masing ke server produksi agar cepat',
      'Pipeline menjalankan lint, test, dan next build pada setiap push; artefak yang sudah lulus dipromosikan antar environment dan versi sebelumnya disimpan sehingga rollback cukup mengalihkan rilis ke versi lama',
      'Versi lama selalu dihapus setiap build baru agar tidak membingungkan',
      'Melewati tahap test agar proses deploy selesai lebih cepat'
    ],
    answer: 1,
    explain: 'CI/CD membuat hasil build konsisten, diuji, dan dapat dipulihkan; rollback berarti beralih ke artefak lama, bukan membangun ulang. Deploy dari laptop tidak terulang dan tanpa jejak, menghapus versi lama menghapus kemampuan rollback, dan melewati test memindahkan masalah ke produksi.'
  },
  {
    id: 'nx37',
    q: 'Kamu mengaktifkan output: &quot;export&quot; tetapi build gagal karena ada route dinamis dan route handler. Kesimpulan yang benar adalah...',
    options: [
      'Static export selalu rusak dan tidak boleh dipakai sama sekali',
      'Route handler seharusnya tetap jalan karena berjalan di Node',
      'Cukup hapus folder app lalu buat ulang dari template',
      'Static export menghasilkan file statis murni sehingga tidak mendukung rendering dinamis saat runtime, route handler, ISR on-demand, dan API server — hanya cocok untuk konten yang bisa seluruhnya dipr-render'
    ],
    answer: 3,
    explain: 'Ekspor statis tidak menyertakan proses server, jadi semua yang butuh runtime server (param dinamis on-demand, API route, ISR) tidak mungkin berjalan. Masalahnya bukan file rusak atau perlu dibuat ulang — fitur yang dipilih memang di luar cakupan statis export.'
  },
  {
    id: 'nx38',
    q: 'Di VPS, aplikasi (next start) berjalan di port 3000 dan kamu ingin domain punya HTTPS. Rancangan yang benar adalah...',
    options: [
      'Nginx berdiri di depan sebagai reverse proxy: menerima port 80/443, mengurus sertifikat SSL, lalu meneruskan request ke port 3000 — Next.js tetap melayani SSR di belakangnya',
      'Mematikan Nginx karena Next.js sudah membawa SSL bawaan framework',
      'Menjalankan next dev di port 3000 agar respons produksi lebih cepat',
      'Mengarahkan Nignx ke folder .next langsung tanpa menjalankan proses Node, karena semua halaman dianggap statis'
    ],
    answer: 0,
    explain: 'Pola umum: Nginx sebagai TLS terminator dan reverse proxy ke proses Node di belakangnya. Next.js tidak memegang sertifikat sendiri, next dev tidak untuk produksi, dan folder .next bukan dokumen statis yang bisa disajikan apa adanya.'
  },
  {
    id: 'nx39',
    q: 'Pada Employee Management System, kamu menulis Prisma Client dan helper sesi langsung di dalam komponen page. Penataan folder yang disarankan adalah...',
    options: [
      'Semua file dikembalikan ke satu folder app agar paling mudah ditemukan',
      'Kode bersama diletakkan di src/lib (Prisma Client singleton, auth) dan src/services — page cukup memanggilnya, sehingga logika terpakai ulang dan mudah diuji',
      'Logika database ditulis ulang di setiap page agar tidak ada dependensi antar file',
      'Seluruh project dipindah ke Pages Router agar folder src/ berfungsi'
    ],
    answer: 1,
    explain: 'Pemisahan lib/services membuat koneksi database, sesi, dan bisnis logika terpusat serta teruji terpisah dari UI. Menumpuk semuanya di satu folder mempersulit perawatan, duplikasi menggandakan bug, dan src/ tetap dipakai oleh App Router.'
  },
  {
    id: 'nx40',
    q: 'Proyek akhirmu sudah berjalan dan bisa didemokan. Berdasarkan checklist kompetensi, penilaian bahwa kamu sudah mahir adalah...',
    options: [
      'Jumlah fitur paling banyak dibanding proyek lain',
      'Berhasil demo di lokal tanpa ada error sama sekali',
      'Tidak perlu test otomatis asal demo mulus',
      'Seluruh Definition of Done terpenuhi: seluruh milestone modul (auth, RBAC, CRUD, laporan) berjalan dengan test otomatis, authorization di sisi server, dan kamu bisa menjelaskan alasan tiap keputusan (kenapa Server Action, kenapa revalidate, kenapa Docker) sambil membuktikan aplikasi tetap masuk akal di produksi'
    ],
    answer: 3,
    explain: 'Kemahiran diukur dari pemahaman atas alasan keputusan, kualitas (test, keamanan server-side), dan ketahanan di produksi — bukan jumlah fitur, demo tanpa error, atau mengandalkan uji manual.'
  }
);
