/* ============================================================
   Soal kuis Alpine.js — 40 soal (alp01–alp40)
   Mencakup seluruh 16 pelajaran (Fase 1–12 & Capstone roadmap-belajar-alpine-js.md)
   Sebaran jawaban: indeks 0, 1, 2, 3 masing-masing tepat 10 soal.
   ============================================================ */
'use strict';

window.ALPINE_QUIZ_POOL = window.ALPINE_QUIZ_POOL || [];

window.ALPINE_QUIZ_POOL.push(
  {
    id: 'alp01',
    q: 'Kamu memasang Alpine.js via npm di proyek Vite dan mendaftarkan komponen Alpine.data("dropdown", ...). Saat dijalankan di browser, muncul error "dropdown is not defined". Penyebab paling umum adalah...',
    options: [
      'Alpine.data() dipanggil setelah Alpine.start(), sehingga Alpine sudah selesai memindai DOM sebelum komponen terdaftar',
      'Tag HTML belum memakai atribut defer pada elemen <div>',
      'Alpine.start() hanya boleh dipakai pada mode CDN dan tidak boleh di Vite',
      'Nama komponen di Alpine.data() wajib diawali tanda dolar $'
    ],
    answer: 0,
    explain: 'Pada setup npm/bundler, seluruh <code>Alpine.plugin()</code>, <code>Alpine.store()</code>, dan <code>Alpine.data()</code> wajib didaftarkan <b>sebelum</b> memanggil <code>Alpine.start()</code>.'
  },
  {
    id: 'alp02',
    q: 'Saat menekan tombol + pada counter di halaman HTML, angka meloncat bertambah 2 setiap satu kali klik padahal kodenya hanya menulis @click="count++". Kemungkinan penyebabnya adalah...',
    options: [
      'Proxy reaktif Alpine selalu menjalankan ekspresi klik dua kali',
      'Skrip Alpine dimuat dua kali atau Alpine.start() dipanggil lebih dari satu kali pada halaman yang sama',
      'Atribut x-text tidak cocok dipakai bersama angka integer',
      'Tombol tersebut tidak memiliki modifier .prevent'
    ],
    answer: 1,
    explain: 'Memuat CDN sekaligus bundle npm, atau memanggil <code>Alpine.start()</code> dua kali, memasang dua listener identik pada elemen yang sama sehingga aksi klik terpicu ganda.'
  },
  {
    id: 'alp03',
    q: 'Saat halaman baru dimuat melalui koneksi lambat dengan CDN Alpine, modal bertanda x-show="open" sempat terlihat berkedip sepersekian detik sebelum menghilang. Solusi standar Alpine untuk mencegah kedipan ini adalah...',
    options: [
      'Mengubah x-show menjadi x-text="open"',
      'Memasang atribut x-init="open = false" pada tag <body>',
      'Menambahkan aturan CSS [x-cloak] { display: none !important; } dan memasang atribut x-cloak pada elemen modal',
      'Menghapus atribut defer dari tag <script> CDN Alpine'
    ],
    answer: 2,
    explain: 'Atribut <code>x-cloak</code> menyembunyikan elemen lewat CSS sampai Alpine selesai menginisialisasi elemen tersebut lalu otomatis mencabut atribut <code>x-cloak</code>.'
  },
  {
    id: 'alp04',
    q: 'Di dalam komponen bersarang (nested component), elemen induk punya x-data="{ role: \'user\', theme: \'dark\' }" dan elemen anak punya x-data="{ role: \'admin\' }". Jika di dalam anak ditulis <span x-text="role + \'-\' + theme"></span>, teks yang tampil adalah...',
    options: [
      'user-dark karena induk selalu mengalahkan anak',
      'Error karena properti theme tidak dideklarasikan ulang di anak',
      'admin-undefined karena anak tidak mewarisi induk',
      'admin-dark karena anak memakai scope terdekat untuk role dan mewarisi theme dari induk'
    ],
    answer: 3,
    explain: 'Pada nested <code>x-data</code>, scope anak mewarisi properti induk (<code>theme</code>), tetapi properti bernama sama di anak (<code>role</code>) menimpa milik induk (<i>shadowing</i>).'
  },
  {
    id: 'alp05',
    q: 'Aplikasi menampilkan komentar pengguna yang diambil dari API. Mengapa kamu harus memakai x-text="comment.body" alih-alih x-html="comment.body" apabila isi komentar belum disanitasi?',
    options: [
      'x-text mengisi textContent sehingga tag HTML/skrip diperlakukan sebagai teks biasa yang aman dari serangan XSS',
      'x-html hanya dapat merender string angka dan boolean',
      'x-text otomatis memanggil DOMPurify di dalam core Alpine',
      'x-html tidak bersifat reaktif ketika nilai state berubah'
    ],
    answer: 0,
    explain: '<code>x-html</code> menyuntikkan HTML mentah ke <code>innerHTML</code> sehingga membuka celah <b>XSS</b> jika input tidak tepercaya. <code>x-text</code> memakai <code>textContent</code> sehingga aman.'
  },
  {
    id: 'alp06',
    q: 'Sebuah tombol sudah punya class statis class="btn", lalu kamu ingin menambahkan kelas "btn-active" hanya saat isActive bernilai true tanpa menghapus class "btn". Penulisan yang tepat adalah...',
    options: [
      'class="btn" x-text="{ \'btn-active\': isActive }"',
      'class="btn" :class="{ \'btn-active\': isActive }"',
      'class="btn" @class="isActive ? \'btn-active\' : \'\'"',
      'class="btn" x-show="isActive"'
    ],
    answer: 1,
    explain: 'Binding <code>:class="{ \'btn-active\': isActive }"</code> menambah dan mencabut kelas dinamis secara otomatis sambil mempertahankan kelas statis di <code>class="btn"</code>.'
  },
  {
    id: 'alp07',
    q: 'Kamu membuat baris tabel <tr> yang punya @click="bukaDetail()", dan di dalamnya ada tombol Hapus. Saat tombol Hapus diklik, detail baris ikut terbuka. Modifier pada tombol Hapus untuk menghentikan bubbling tersebut adalah...',
    options: [
      '@click.prevent',
      '@click.once',
      '@click.stop',
      '@click.outside'
    ],
    answer: 2,
    explain: 'Modifier <code>.stop</code> memanggil <code>$event.stopPropagation()</code> sehingga klik pada tombol Hapus tidak merambat naik ke event klik milik <code>&lt;tr&gt;</code>.'
  },
  {
    id: 'alp08',
    q: 'Sebuah komponen modal ingin mengirim sinyal ke komponen notifikasi Toast terpisah di tingkat halaman ketika data disimpan. Cara komunikasi antar-komponen paling idiomatis di Alpine adalah...',
    options: [
      'Mengubah document.getElementById("toast").innerText langsung',
      'Memanggil $nextTick("toast") dari tombol modal',
      'Menyimpan seluruh markup modal di dalam x-for',
      'Memanggil $dispatch("notify", { msg: "Tersimpan" }) lalu didengar dengan @notify.window="..." di komponen Toast'
    ],
    answer: 3,
    explain: '<code>$dispatch</code> memancarkan <code>CustomEvent</code> yang bisa ditangkap komponen lain di mana saja melalui listener <code>@namaevent.window</code>.'
  },
  {
    id: 'alp09',
    q: 'Kapan sebaiknya kamu memilih <template x-if="show"> dibanding x-show="show"?',
    options: [
      'Saat konten mengandung <input required> bersyarat atau komponen berat yang benar-benar harus dicabut dari DOM ketika tersembunyi',
      'Saat menginginkan animasi transisi x-transition yang halus',
      'Saat ingin membuat elemen tetap berada di DOM dengan display: none',
      'Saat perlu mengikat beberapa elemen sekaligus tanpa tag <template>'
    ],
    answer: 0,
    explain: '<code>x-if</code> benar-benar menghapus elemen dari DOM (mencegah input tersembunyi memblokir validasi form HTML5 dan membersihkan komponen berat), sedangkan <code>x-show</code> hanya menyetel <code>display: none</code> dan cocok untuk <code>x-transition</code>.'
  },
  {
    id: 'alp10',
    q: 'Saat menulis perulangan daftar tugas dengan x-for="task in tasks", kamu menaruh atribut x-for langsung di tag <li> dan di dalamnya ada dua elemen sejajar tanpa pembungkus. Mengapa kode itu gagal berjalan?',
    options: [
      'x-for hanya mendukung array string, bukan array objek',
      'x-for wajib diletakkan pada tag <template> dan hanya boleh membungkus tepat satu elemen root di dalamnya',
      'x-for tidak boleh dipakai bersamaan dengan x-text',
      'x-for wajib memakai Alpine.store()'
    ],
    answer: 1,
    explain: 'Aturan sintaks Alpine mengharuskan <code>x-for</code> dipasang pada <code>&lt;template&gt;</code> dengan tepat <b>satu elemen root</b> di dalamnya (disertai <code>:key</code> unik).'
  },
  {
    id: 'alp11',
    q: 'Pada form kasir, kamu memakai <input type="number" x-model="qty"> dengan qty awal 2. Ketika dihitung qty + 1 di ekspresi, hasilnya justru "21" bukan 3. Perbaikan yang benar adalah...',
    options: [
      'Mengganti x-model menjadi x-model.trim="qty"',
      'Mengganti x-model menjadi x-model.lazy="qty"',
      'Mengganti x-model menjadi x-model.number="qty"',
      'Mengganti tag input menjadi <textarea>'
    ],
    answer: 2,
    explain: 'Nilai input HTML selalu berupa string secara default. Modifier <code>.number</code> memastikan <code>x-model</code> mengonversi nilai input menjadi tipe angka JavaScript.'
  },
  {
    id: 'alp12',
    q: 'Kamu memiliki tiga <input type="checkbox"> dengan value "html", "css", dan "js" yang harus menyimpan semua pilihan terpilih ke dalam satu array state bernama skills. Bentuk x-model yang tepat adalah...',
    options: [
      'Mengikat ketiganya ke x-model="skills.join()"',
      'Memakai x-model.number="skills" pada masing-masing checkbox',
      'Mengubah ketiga checkbox menjadi input radio dengan name yang sama',
      'Menginisialisasi skills: [] di x-data dan memberi ketiganya x-model="skills"'
    ],
    answer: 3,
    explain: 'Ketika beberapa checkbox terikat ke satu array state melalui <code>x-model="skills"</code>, Alpine otomatis menambah atau menghapus nilai atribut <code>value</code> tiap checkbox ke array tersebut.'
  },
  {
    id: 'alp13',
    q: 'Tombol "Cari" membuka kolom <input x-ref="search"> yang awalnya disembunyikan lewat x-show="open". Kamu menulis open = true; $refs.search.focus() namun input gagal mendapat fokus. Solusinya adalah...',
    options: [
      'Membungkus pemanggilan fokus di dalam $nextTick(() => $refs.search.focus())',
      'Mengganti $refs menjadi $root',
      'Menghapus x-ref dan memakai $id',
      'Memanggil fokus di dalam method destroy()'
    ],
    answer: 0,
    explain: 'Elemen dengan <code>x-show="false"</code> masih berstatus <code>display: none</code> sampai siklus pembaruan DOM Alpine selesai; <code>$nextTick</code> menunggu DOM tampil terlebih dahulu sebelum memanggil <code>.focus()</code>.'
  },
  {
    id: 'alp14',
    q: 'Di keranjang belanja, kamu butuh properti totalHarga yang selalu akurat saat qty atau daftar item berubah. Pendekatan paling bersih dan bebas risiko tidak sinkron adalah...',
    options: [
      'Membuat variabel totalHarga terpisah dan menulis tiga $watch untuk memperbaruinya',
      'Memakai JavaScript getter: get totalHarga() { return this.items.reduce(...); } di dalam objek x-data',
      'Menghitung total di dalam method destroy()',
      'Menaruh perhitungan di dalam x-init agar hanya jalan sekali'
    ],
    answer: 1,
    explain: 'JavaScript <b>getter</b> mengevaluasi nilai turunan secara reaktif berdasarkan state yang dibaca tanpa menduplikasi state atau berisiko lupa memperbarui lewat <code>$watch</code>.'
  },
  {
    id: 'alp15',
    q: 'Sebuah komponen Reusable memiliki dua instance identik di halaman yang sama, masing-masing berisi <label> dan <input>. Magic property Alpine untuk membangkitkan atribut id dan for yang dijamin unik per instance adalah...',
    options: [
      '$el',
      '$data',
      '$id (dipasangkan dengan x-id)',
      '$root'
    ],
    answer: 2,
    explain: '<code>x-id="[\'nama\']"</code> bersama <code>$id(\'nama\')</code> menghasilkan ID unik berurutan untuk tiap instance komponen sehingga label dan input tetap terhubung benar.'
  },
  {
    id: 'alp16',
    q: 'Kamu menulis method init() di dalam objek Alpine.data(), lalu juga menambahkan x-init="init()" di tag HTML-nya. Dampak yang terjadi adalah...',
    options: [
      'Method init() tidak akan jalan sama sekali',
      'Alpine menolak merender elemen tersebut',
      'x-init menimpa seluruh method lain di x-data',
      'Method init() dijalankan dua kali berturut-turut sehingga berisiko menggandakan fetch atau timer'
    ],
    answer: 3,
    explain: 'Alpine memanggil method <code>init()</code> di dalam <code>x-data</code> secara otomatis saat komponen dipasang. Menulis <code>x-init="init()"</code> memanggilnya untuk kedua kali.'
  },
  {
    id: 'alp17',
    q: 'Komponen jam real-time di dalam <template x-if="tampil"> memulai setInterval di init() dan memasang window.addEventListener("resize", ...). Saat tampil menjadi false, di mana pembersihan resource tersebut harus diletakkan?',
    options: [
      'Di dalam method destroy() pada objek komponen (memanggil clearInterval & removeEventListener dengan referensi handler yang disimpan)',
      'Di dalam x-cloak pada elemen root',
      'Di dalam getter get cleanup()',
      'Tidak perlu dibersihkan karena setInterval otomatis berhenti saat DOM hilang'
    ],
    answer: 0,
    explain: 'Method <code>destroy()</code> dipanggil otomatis oleh Alpine saat elemen komponen dihapus dari DOM, menjadikannya tempat wajib membersihkan timer dan listener eksternal guna mencegah memory leak.'
  },
  {
    id: 'alp18',
    q: 'Mengapa tombol buka dropdown sering dipasang @click.outside="open = false" pada pembungkus luar (yang berisi tombol dan menu) bukan hanya pada <div> daftar menunya saja?',
    options: [
      'Karena .outside tidak berfungsi pada tag <ul> atau <div>',
      'Jika dipasang di daftar menu saja, mengklik tombol pembuka dianggap klik di luar menu sehingga menu langsung tertutup lagi',
      'Karena .outside hanya mendeteksi klik kanan',
      'Agar x-transition tidak ikut terpicu'
    ],
    answer: 1,
    explain: 'Memasang <code>@click.outside</code> pada elemen induk yang mencakup tombol pemicu dan isi menu memastikan klik pada tombol tetap dianggap berada di dalam area dropdown.'
  },
  {
    id: 'alp19',
    q: 'Pada modal dialog yang dibuat dengan x-show="open", kamu ingin klik pada area gelap di belakang kotak dialog menutup modal, tetapi klik di dalam kotak dialog tidak menutupnya. Event modifier pada backdrop adalah...',
    options: [
      '@click.outside="open = false"',
      '@click.once="open = false"',
      '@click.self="open = false"',
      '@click.prevent="open = false"'
    ],
    answer: 2,
    explain: 'Modifier <code>.self</code> memastikan handler hanya jalan apabila target klik asli tepat mengenai elemen backdrop itu sendiri, bukan elemen anak di dalamnya.'
  },
  {
    id: 'alp20',
    q: 'Untuk menghormati preferensi pengguna prefers-reduced-motion pada animasi x-transition tanpa mematahkan fase leave Alpine (yang menunggu event transitionend selesai), praktik CSS yang paling tepat adalah...',
    options: [
      'Menghapus atribut x-show dari seluruh elemen',
      'Menyetel display: none !important untuk semua media query',
      'Menonaktifkan Alpine.start() saat reduced motion aktif',
      'Menyetel transition-duration: 0.01ms !important di dalam @media (prefers-reduced-motion: reduce)'
    ],
    answer: 3,
    explain: 'Mengatur durasi sangat singkat (<code>0.01ms</code>) di dalam <code>@media (prefers-reduced-motion: reduce)</code> menghilangkan gerakan animasi sekaligus tetap memicu <code>transitionend</code> agar Alpine menyelesaikan fase leave.'
  },
  {
    id: 'alp21',
    q: 'Mengapa pada Alpine.data("dropdown", () => ({ open: false })) fungsi callback harus mengembalikan objek literal baru setiap kali dipanggil, bukan mengembalikan satu variabel objek yang dideklarasikan di luar fungsi?',
    options: [
      'Agar setiap instance komponen di halaman memiliki salinan state terisolasi dan tidak saling menimpa properti open satu sama lain',
      'Karena Alpine melarang penggunaan kata kunci const di luar fungsi',
      'Karena objek di luar fungsi tidak mendukung x-text',
      'Agar Alpine.store() bisa menggantikan semua fungsi factory'
    ],
    answer: 0,
    explain: 'Factory function harus mengembalikan objek baru per pemanggilan agar setiap pemakaian <code>x-data="dropdown"</code> terisolasi dan independen.'
  },
  {
    id: 'alp22',
    q: 'Kamu membuat elemen <header><button @click="$store.theme.toggle()">Tema</button></header> di luar elemen x-data mana pun. Ketika diklik, store tidak berubah. Penyebabnya adalah...',
    options: [
      'Method di dalam Alpine.store() tidak boleh dipanggil lewat @click',
      'Alpine hanya memindai dan mengaktifkan directive di dalam elemen yang memiliki atribut x-data (tambahkan minimal x-data kosong pada <header>)',
      'Store hanya bisa diakses dari dalam Alpine.data()',
      'Nama $store wajib ditulis huruf kapital $STORE'
    ],
    answer: 1,
    explain: 'Sekalipun state berada di global <code>Alpine.store()</code>, elemen HTML yang memakai directive Alpine (seperti <code>@click</code> dan <code>x-text</code>) tetap harus berada di bawah elemen ber-<code>x-data</code>.'
  },
  {
    id: 'alp23',
    q: 'Kapan penggunaan Alpine.store() menjadi anti-pattern yang menyulitkan testing dan debugging?',
    options: [
      'Saat dipakai untuk toggle dark mode di navbar dan konten',
      'Saat dipakai untuk antrean toast notifikasi global',
      'Saat seluruh state lokal form sementara, filter tabel per komponen, atau status dropdown dimasukkan ke store global',
      'Saat dipakai untuk menyimpan status open sidebar utama'
    ],
    answer: 2,
    explain: 'Memasukkan state lokal yang seharusnya terisolasi ke dalam global store merusak enkapsulasi, memicu tabrakan antar-komponen sejenis, dan menyulitkan pelacakan bug.'
  },
  {
    id: 'alp24',
    q: 'Pada form pendaftaran, pengguna baru mulai mengetik satu huruf di kolom email dan pesan error merah langsung muncul sebelum ia selesai mengetik. Pola UX yang tepat untuk mengatasi ini adalah...',
    options: [
      'Menghapus seluruh validasi di frontend dan hanya mengandalkan alert browser',
      'Menampilkan error hanya setelah tombol submit diklik tiga kali',
      'Memakai x-model.number pada input email',
      'Melacak status touched per field saat @blur lalu baru menampilkan/memvalidasi ulang pada @input setelah field disentuh atau disubmit'
    ],
    answer: 3,
    explain: 'Dengan melacak <code>touched[field]</code> saat <code>@blur</code>, pengguna tidak diganggu error saat mengetik pertama kali, tetapi langsung melihat umpan balik perbaikan ketika mengedit ulang field yang sudah disentuh.'
  },
  {
    id: 'alp25',
    q: 'Dalam Multi-Step Form yang menyimpan draft isian sementara ke localStorage, aturan keamanan yang wajib diterapkan adalah...',
    options: [
      'Mengecualikan field sensitif (seperti kata sandi, PIN, atau data kartu) dari penyimpanan draft localStorage dan tetap memvalidasi seluruh data di backend',
      'Menyimpan kata sandi ke localStorage agar pengguna tidak perlu mengetik ulang',
      'Menonaktifkan validasi backend karena form sudah divalidasi per langkah di Alpine',
      'Memakai x-html untuk merender ringkasan input pengguna tanpa escape'
    ],
    answer: 0,
    explain: '<code>localStorage</code> mudah dibaca oleh skrip apa pun di origin yang sama sehingga tidak boleh menyimpan kata sandi, dan validasi frontend tidak pernah menggantikan validasi backend.'
  },
  {
    id: 'alp26',
    q: 'Saat memanggil REST API dengan fetch(), server membalas status HTTP 500 Internal Server Error, namun blok catch() milikmu tidak pernah terpanggil dan UI malah error saat membaca JSON. Mengapa hal ini terjadi?',
    options: [
      'async/await tidak kompatibel dengan Alpine.js',
      'fetch() hanya melempar error pada kegagalan jaringan; untuk status 4xx/5xx kita wajib memeriksa if (!res.ok) lalu melempar Error secara manual',
      'Blok try/catch hanya menangkap error sintaks JavaScript',
      'Header Accept: application/json membuat status 500 berubah menjadi 200'
    ],
    answer: 1,
    explain: 'API standar <code>fetch()</code> tidak menganggap status HTTP <code>4xx</code>/<code>5xx</code> sebagai rejection Promise, sehingga wrapper service API harus selalu mengecek <code>if (!res.ok) throw ...</code>.'
  },
  {
    id: 'alp27',
    q: 'Pada fitur pencarian API real-time, pengguna mengetik "abc" lalu respons request lama "a" datang lebih lambat daripada respons "abc" sehingga menimpa hasil di layar. Cara mengatasinya adalah...',
    options: [
      'Menghapus blok finally pada pemanggilan API',
      'Mengubah method fetch dari GET menjadi DELETE',
      'Memakai AbortController untuk membatalkan request sebelumnya setiap pencarian baru dimulai, dan mengabaikan error bertipe AbortError',
      'Menyimpan hasil pencarian ke x-cloak'
    ],
    answer: 2,
    explain: 'Menggabungkan debounce dengan <code>AbortController</code> (memanggil <code>controller.abort()</code> sebelum request baru dan melewati <code>err.name === \'AbortError\'</code>) menghilangkan race condition.'
  },
  {
    id: 'alp28',
    q: 'Ketika menerapkan Optimistic Update pada aksi toggle status tugas (PATCH /tasks/5), hal terpenting yang wajib ditulis di blok catch(err) jika request API gagal adalah...',
    options: [
      'Me-reload seluruh halaman dengan location.reload()',
      'Menghapus seluruh array items dari state',
      'Mengabaikan error agar UI tetap terlihat sukses',
      'Melakukan rollback nilai status tugas kembali ke nilai sebelumnya sebelum toggle dan memberi tahu pengguna'
    ],
    answer: 3,
    explain: '<b>Optimistic update</b> wajib selalu disertai mekanisme <b>rollback</b> di blok <code>catch</code> agar state UI tidak berbohong apabila server menolak atau gagal menyimpan perubahan.'
  },
  {
    id: 'alp29',
    q: 'Kamu menggunakan plugin resmi Persist, Collapse, dan Focus melalui tag <script defer> CDN, namun $persist tidak dikenal dan muncul error saat Alpine berjalan. Kesalahan urutan yang paling sering terjadi adalah...',
    options: [
      'Tag <script> plugin dimuat SETELAH tag <script> inti Alpine.js, padahal via CDN semua plugin wajib dimuat SEBELUM skrip inti Alpine',
      'Plugin resmi tidak bisa dipakai bersama mode CDN',
      'Atribut defer tidak boleh dipasang pada skrip plugin',
      'Plugin Focus dan Persist tidak boleh dipakai di halaman yang sama'
    ],
    answer: 0,
    explain: 'Pada instalasi CDN, seluruh tag <code>&lt;script defer&gt;</code> untuk plugin resmi harus diletakkan <b>di atas</b> tag <code>&lt;script defer&gt;</code> milik inti <code>alpinejs</code>.'
  },
  {
    id: 'alp30',
    q: 'Untuk membuat konten Accordion mengembang dan menyusut mulus mengikuti tinggi konten yang dinamis tanpa mengatur max-height manual di CSS, serta menjebak fokus Tab di dalam Modal, kombinasi plugin resmi Alpine yang tepat adalah...',
    options: [
      'Intersect dan Mask',
      'Collapse (x-collapse) untuk Accordion dan Focus (x-trap) untuk Modal',
      'Morph dan Resize',
      'Persist dan Anchor'
    ],
    answer: 1,
    explain: 'Plugin <b>Collapse</b> (<code>x-collapse</code>) menganimasikan tinggi dinamis accordion, sementara plugin <b>Focus</b> (<code>x-trap</code>) mengunci navigasi fokus keyboard di dalam dialog modal.'
  },
  {
    id: 'alp31',
    q: 'Salah satu risiko plugin x-mask pada form input nomor telepon atau tanggal yang wajib diuji secara khusus sebelum rilis adalah...',
    options: [
      'x-mask otomatis mengirim data ke localStorage',
      'x-mask menonaktifkan semua event @submit',
      'Perilaku posisi kursor (caret) dan tombol hapus (backspace) di keyboard virtual perangkat mobile seperti Android',
      'x-mask tidak bekerja di dalam tag <form>'
    ],
    answer: 2,
    explain: 'Manipulasi posisi kursor saat mengetik/menghapus karakter pemisah di <code>x-mask</code> bisa berperilaku berbeda pada keyboard lunak Android/iOS, sehingga pengujian di perangkat mobile sangat dianjurkan.'
  },
  {
    id: 'alp32',
    q: 'Pada aplikasi backend server-rendered (seperti Blade, Lucee CFML, atau Go), mengapa menyuntikkan JSON langsung ke atribut x-data="{ user: \'{{ name }}\' }" sangat berisiko, dan apa alternatif paling aman?',
    options: [
      'Tidak berisiko karena browser otomatis memvalidasi JSON di atribut HTML',
      'Berisiko memperlambat CSS; solusinya adalah menghapus x-data',
      'Hanya berisiko di mode Vite, sedangkan di CDN sepenuhnya aman',
      'Tanda kutip atau tag berbahaya di data dapat memecah sintaks JS / memicu XSS; solusinya pakai <script type="application/json"> lalu JSON.parse() atau helper escaping @js / encodeForHTMLAttribute'
    ],
    answer: 3,
    explain: 'Menulis data dari database ke blok <code>&lt;script type="application/json"&gt;</code> lalu mem-parsingnya di <code>init()</code>, atau memakai helper escaping resmi template backend, mencegah rusaknya kutip maupun celah XSS.'
  },
  {
    id: 'alp33',
    q: 'Di dalam template Laravel Blade, atribut shorthand :class="..." pada tag komponen Blade <x-button> bentrok dengan sintaks pengikat prop milik Blade. Cara menghindarinya di Alpine adalah...',
    options: [
      'Menulis sintaks lengkap x-bind:class="..." (atau ::class sesuai aturan template) dan x-on:click jika @ bentrok',
      'Menghapus seluruh komponen Blade dari proyek',
      'Mengganti Alpine.js dengan manipulasi jQuery',
      'Menaruh seluruh HTML di dalam file JSON'
    ],
    answer: 0,
    explain: 'Bentuk lengkap <code>x-bind:</code> dan <code>x-on:</code> adalah padanan identik dari shorthand <code>:</code> dan <code>@</code> yang aman dipakai saat simbol shorthand bentrok dengan sintaks template engine backend.'
  },
  {
    id: 'alp34',
    q: 'Untuk memenuhi standar aksesibilitas pada elemen indikator hasil pencarian yang diperbarui secara dinamis oleh Alpine, atribut ARIA yang paling tepat ditambahkan pada elemen pesan hasil adalah...',
    options: [
      'aria-hidden="true"',
      'aria-live="polite" agar pembaca layar mengumumkan perubahan jumlah hasil tanpa mengganggu',
      'aria-disabled="true"',
      'tabindex="-1" pada tombol cari'
    ],
    answer: 1,
    explain: '<code>aria-live="polite"</code> memberitahu teknologi bantu (screen reader) untuk membacakan perubahan teks status dinamis dengan sopan.'
  },
  {
    id: 'alp35',
    q: 'Server keamanan perusahaan menerapkan header Content-Security-Policy (CSP) ketat yang melarang \'unsafe-eval\', sehingga build standar Alpine gagal mengevaluasi ekspresi string di HTML. Solusi resmi Alpine untuk kasus ini adalah...',
    options: [
      'Mematikan header Content-Security-Policy di server produksi',
      'Mengubah seluruh atribut Alpine menjadi komentar HTML',
      'Menggunakan build resmi @alpinejs/csp dan memindahkan logika ekspresi ke method bersih di dalam Alpine.data()',
      'Memasang plugin Persist'
    ],
    answer: 2,
    explain: 'Paket <b><code>@alpinejs/csp</code></b> tidak memakai <code>new Function()</code>/eval untuk mengevaluasi ekspresi kompleks; logika ditulis di <code>Alpine.data()</code> dan HTML hanya memanggil nama properti/method sederhana.'
  },
  {
    id: 'alp36',
    q: 'Saat melakukan debugging di Chrome DevTools tanpa ekstensi tambahan, kamu memilih elemen komponen di tab Elements ($0). Perintah cepat di tab Console untuk memeriksa seluruh state reaktif komponen tersebut adalah...',
    options: [
      'Alpine.start($0)',
      'Alpine.store($0)',
      'Alpine.morph($0)',
      'Alpine.$data($0)'
    ],
    answer: 3,
    explain: 'Fungsi helper <code>Alpine.$data(element)</code> mengembalikan objek state reaktif milik scope elemen tersebut untuk diinspeksi langsung di Console.'
  },
  {
    id: 'alp37',
    q: 'Mengapa memisahkan definisi komponen ke modul ES Alpine.data() mempermudah unit testing dengan Vitest/Jest dibanding menulis logika langsung di atribut HTML?',
    options: [
      'Karena fungsi factory komponen dapat diimpor langsung sebagai modul JavaScript biasa dan method/getter-nya diuji cepat tanpa perlu merender browser penuh',
      'Karena Vitest hanya bisa membaca file bernama alpine.config.js',
      'Karena atribut HTML tidak dapat diuji dengan Playwright maupun Cypress',
      'Karena Alpine.data() otomatis menjalankan unit test saat npm run build'
    ],
    answer: 0,
    explain: 'Factory function pada <code>Alpine.data()</code> hanyalah fungsi JavaScript murni yang mengembalikan objek, sehingga mudah di-import dan diuji terpisah oleh test runner seperti Vitest.'
  },
  {
    id: 'alp38',
    q: 'Sebuah tabel yang dirender Alpine memiliki 5.000 baris sekaligus dalam satu x-for dengan beberapa ekspresi perhitungan di tiap sel sehingga halaman terasa patah-patah. Langkah optimasi paling tepat adalah...',
    options: [
      'Membungkus seluruh tabel dengan $persist',
      'Mengukur profil performa dulu lalu menerapkan server-side/client pagination (atau virtualisasi list) dan menyederhanakan ekspresi di dalam x-for',
      'Mengubah x-for menjadi 5.000 blok x-if terpisah',
      'Menambahkan x-transition pada setiap sel <td>'
    ],
    answer: 1,
    explain: 'Merender ribuan node DOM beserta ekspresi kompleks sekaligus membebani browser; gunakan pagination atau virtualisasi list dan hindari ekspresi berat di dalam <code>x-for</code>.'
  },
  {
    id: 'alp39',
    q: 'Dalam situasi manakah Alpine.js mulai tidak lagi menjadi pilihan arsitektur terbaik sehingga tim sebaiknya mempertimbangkan framework seperti Vue, Svelte, React, atau Angular?',
    options: [
      'Saat membangun landing page dengan 3 dropdown, 1 modal kontak, dan tab harga',
      'Saat menambahkan widget filter & keranjang interaktif di halaman e-commerce Laravel Blade/Lucee',
      'Saat membangun SPA masif puluhan rute dengan state lintas halaman yang sangat kompleks, kolaborasi real-time berat, atau tim butuh type-checking ketat di dalam template',
      'Saat membuat formulir multi-step sederhana dengan validasi per field'
    ],
    answer: 2,
    explain: 'Alpine unggul untuk progressive enhancement, widget server-rendered, dan admin UI ringan-menengah; aplikasi SPA client-heavy berskala besar lebih tepat ditangani framework UI penuh.'
  },
  {
    id: 'alp40',
    q: 'Pada proyek Capstone Employee Directory yang siap produksi, kombinasi arsitektur terbaik yang mencerminkan seluruh pembelajaran roadmap adalah...',
    options: [
      'Menulis seluruh logic CRUD, validasi, dan API fetch di dalam satu atribut x-data panjang di tag <body>',
      'Menyimpan daftar pegawai, error input, dan status modal ke dalam satu Alpine.store() raksasa',
      'Menjalankan Alpine lewat CDN tanpa x-cloak dan tanpa testing',
      'Memisahkan factory Alpine.data(), memakai Alpine.store() seperlunya (tema/toast), API Service terpisah + AbortController, validasi terstruktur, plugin selektif + a11y keyboard, uji otomatis, serta production build Vite'
    ],
    answer: 3,
    explain: 'Arsitektur produksi memadukan modularitas (<code>Alpine.data</code> + API service), penggunaan <code>Alpine.store</code> secara proporsional, ketahanan request (<code>AbortController</code>), aksesibilitas keyboard, testing, dan build Vite.'
  }
);
