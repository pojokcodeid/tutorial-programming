/* ============================================================
   Soal kuis HTMX — 40 soal (htmx01–htmx40)
   Mencakup seluruh 14 pelajaran (Fase 1–7 roadmap_belajar_htmx_0_mahir.md)
   Sebaran jawaban: indeks 0, 1, 2, 3 masing-masing tepat 10 soal.
   ============================================================ */
'use strict';

window.HTMX_QUIZ_POOL = window.HTMX_QUIZ_POOL || [];

window.HTMX_QUIZ_POOL.push(
  {
    id: 'htmx01',
    q: 'Dalam arsitektur Hypermedia-Driven Application (HDA) menggunakan HTMX, alasan utama server mengembalikan potongan HTML (HTML partial) alih-alih JSON adalah...',
    options: [
      'Mengikuti prinsip HATEOAS agar representasi hypermedia sudah membawa markup dan aksi valid tanpa duplikasi templating/state di client',
      'Browser modern tidak mampu mem-parsing payload JSON di atas 10 KB tanpa bundler',
      'Atribut hx-get hanya dapat terhubung ke file .html statis dan menolak endpoint backend dinamis',
      'HTMX secara otomatis mengonversi semua HTML partial menjadi Virtual DOM sebelum di-render'
    ],
    answer: 0,
    explain: 'Pada arsitektur <b>HDA</b> dan prinsip <b>HATEOAS</b>, server bertindak sebagai satu sumber kebenaran yang langsung mengirimkan fragmen HTML siap tempel beserta tombol aksi yang sah, sehingga logika tampilan dan otorisasi tidak diduplikasi di JavaScript klien.'
  },
  {
    id: 'htmx02',
    q: 'Kamu memasang tombol dengan hx-get="/api/produk", tetapi yang muncul di dalam elemen target justru teks mentah [{"id":1,"nama":"Buku"}]. Penyebab paling tepat adalah...',
    options: [
      'Atribut hx-target belum diset ke #body-json',
      'Endpoint server mengembalikan JSON alih-alih potongan HTML partial, sedangkan HTMX menyisipkan isi respons apa adanya ke DOM',
      'HTMX wajib dipasang menggunakan npm install agar bisa merender JSON secara otomatis',
      'Metode GET di HTMX memang tidak bisa membaca respons tanpa ekstensi sse'
    ],
    answer: 1,
    explain: 'HTMX mengharapkan respons berformat <b>HTML</b> (<code>text/html</code>). Jika endpoint mengembalikan JSON mentah, teks JSON itulah yang langsung dimasukkan ke DOM target.'
  },
  {
    id: 'htmx03',
    q: 'Sebuah tombol berada di luar tag <form>, namun saat diklik harus mengirimkan nilai dari input #filter-tahun dan #filter-status sekaligus menambahkan status="active". Kombinasi atribut yang paling tepat adalah...',
    options: [
      'hx-params="filter-tahun, filter-status" dan hx-confirm="active"',
      'hx-boost="true" dan hx-preserve="true"',
      'hx-include="#filter-tahun, #filter-status" dan hx-vals=\'{"status": "active"}\'',
      'hx-sync="this:abort" dan hx-headers=\'{"filter": "all"}\''
    ],
    answer: 2,
    explain: '<code>hx-include</code> menarik nilai elemen input lain di luar elemen pemicu menggunakan selector CSS, sementara <code>hx-vals</code> menambahkan pasangan kunci-nilai JSON ekstra ke request.'
  },
  {
    id: 'htmx04',
    q: 'Di dalam sebuah <form> terdapat input catatan internal bernama "draft_note" yang tidak boleh ikut terkirim saat form dikirim ke server via hx-post. Atribut HTMX yang paling ringkas untuk mengecualikan field tersebut adalah...',
    options: [
      'hx-params="none"',
      'hx-vals=\'{"draft_note": null}\'',
      'hx-disable="draft_note"',
      'hx-params="not draft_note"'
    ],
    answer: 3,
    explain: 'Atribut <code>hx-params="not draft_note"</code> mengirim seluruh parameter form kecuali field <code>draft_note</code>. Nilai <code>none</code> akan membuang semua parameter form.'
  },
  {
    id: 'htmx05',
    q: 'Kamu ingin tombol Hapus di dalam baris tabel langsung mengirim HTTP DELETE dan meminta persetujuan pengguna terlebih dahulu sebelum request keluar ke jaringan. Pasangan atribut yang tepat adalah...',
    options: [
      'hx-delete="/items/9" dan hx-confirm="Yakin hapus item ini?"',
      'hx-post="/items/9" dan hx-headers=\'{"Confirm": "true"}\'',
      'hx-delete="/items/9" dan hx-vals=\'{"confirm": true}\'',
      'hx-patch="/items/9" dan hx-preserve="true"'
    ],
    answer: 0,
    explain: '<code>hx-confirm</code> memunculkan dialog konfirmasi sebelum request dijalankan; jika pengguna membatalkan, request <code>hx-delete</code> tidak akan dikirim ke server.'
  },
  {
    id: 'htmx06',
    q: 'Pada setiap baris tabel <tr> terdapat tombol Arsipkan tanpa ID unik. Ketika diklik, server mengembalikan <tr> baru untuk menggantikan baris tempat tombol itu berada. Target dan swap yang paling tepat adalah...',
    options: [
      'hx-target="this" dan hx-swap="innerHTML"',
      'hx-target="closest tr" dan hx-swap="outerHTML"',
      'hx-target="next tr" dan hx-swap="beforeend"',
      'hx-target="find tr" dan hx-swap="afterbegin"'
    ],
    answer: 1,
    explain: 'Selector relatif <code>closest tr</code> mencari elemen leluhur <code>&lt;tr&gt;</code> terdekat dari tombol, dan <code>hx-swap="outerHTML"</code> menggantikan seluruh elemen <code>&lt;tr&gt;</code> tersebut dengan <code>&lt;tr&gt;</code> baru dari server.'
  },
  {
    id: 'htmx07',
    q: 'Saat pengguna menambahkan komentar baru lewat form, komentar terbaru harus muncul di bagian paling atas di dalam <ul id="comments"> tanpa menghapus komentar lama. Nilai hx-swap yang tepat adalah...',
    options: [
      'beforebegin',
      'beforeend',
      'afterbegin',
      'afterend'
    ],
    answer: 2,
    explain: '<code>afterbegin</code> menyisipkan HTML baru tepat di awal isi (anak pertama) elemen target, sedangkan <code>beforeend</code> menyisipkan di bagian paling bawah di dalam target.'
  },
  {
    id: 'htmx08',
    q: 'Setelah pengguna menambah produk ke keranjang lewat tombol hx-post, server perlu menambahkan item ke #cart-list sekaligus memperbarui angka jumlah keranjang pada <span id="cart-badge"> di navbar dalam satu respons HTTP. Fitur yang digunakan adalah...',
    options: [
      'Memanggil dua request hx-get berurutan lewat hx-sync',
      'Mengaktifkan hx-boost="true" pada navbar',
      'Memakai hx-preserve="true" pada #cart-badge',
      'Menambahkan atribut hx-swap-oob="true" pada elemen <span id="cart-badge"> di dalam respons server'
    ],
    answer: 3,
    explain: '<b>Out-of-Band Swap (<code>hx-swap-oob="true"</code>)</b> memungkinkan satu respons server memperbarui elemen lain di luar <code>hx-target</code> utama berdasarkan kecocokan atribut <code>id</code>.'
  },
  {
    id: 'htmx09',
    q: 'Kamu ingin membuat animasi fade-out selama 300ms saat sebuah baris dihapus menggunakan kelas .htmx-swapping sebelum baris tersebut benar-benar lenyap dari DOM. Modifier hx-swap yang diperlukan adalah...',
    options: [
      'hx-swap="outerHTML swap:300ms"',
      'hx-swap="outerHTML settle:300ms"',
      'hx-swap="delete delay:300ms"',
      'hx-swap="innerHTML throttle:300ms"'
    ],
    answer: 0,
    explain: 'Modifier <code>swap:300ms</code> menahan penghapusan elemen lama selama 300ms sementara kelas <code>.htmx-swapping</code> aktif, sehingga transisi CSS fade-out sempat berjalan tuntas.'
  },
  {
    id: 'htmx10',
    q: 'Jika sebuah tombol memanggil endpoint yang hanya bertugas mengirim header HX-Trigger dan fragmen hx-swap-oob tanpa mengubah isi tombol pemicunya, strategi hx-swap yang paling aman adalah...',
    options: [
      'delete',
      'none',
      'beforebegin',
      'outerHTML'
    ],
    answer: 1,
    explain: '<code>hx-swap="none"</code> memerintahkan HTMX untuk tidak menukar konten di target utama, namun tetap memproses header <code>HX-*</code> dan elemen <code>hx-swap-oob</code>.'
  },
  {
    id: 'htmx11',
    q: 'Dalam fitur Live Search, kamu ingin request hanya dikirim setelah pengguna berhenti mengetik 500ms, hanya jika nilai benar-benar berubah, dan tetap langsung mencari saat tombol silang (clear) pada <input type="search"> diklik. Atribut yang benar adalah...',
    options: [
      'hx-trigger="keyup throttle:500ms"',
      'hx-trigger="load, change once"',
      'hx-trigger="input changed delay:500ms, search"',
      'hx-trigger="focus delay:500ms"'
    ],
    answer: 2,
    explain: 'Kombinasi <code>input changed delay:500ms, search</code> menangani pengetikan maupun paste, mencegah request jika nilai sama, menerapkan debounce 500ms, dan langsung merespons klik clear via event <code>search</code>.'
  },
  {
    id: 'htmx12',
    q: 'Sebuah tombol "Ekspor Laporan" harus dibatasi agar maksimal hanya memicu satu request tiap 3 detik walaupun diklik beruntun, dan langsung jalan pada klik pertama. Modifier hx-trigger yang sesuai adalah...',
    options: [
      'delay:3s',
      'once',
      'changed',
      'throttle:3s'
    ],
    answer: 3,
    explain: '<code>throttle:3s</code> langsung mengeksekusi klik pertama lalu membatasi frekuensi agar maksimal 1 request per 3 detik, berbeda dengan <code>delay:3s</code> (debounce) yang selalu menunda eksekusi.'
  },
  {
    id: 'htmx13',
    q: 'Untuk membuat fitur Infinite Scroll ketika pengguna menggulir halaman mencapai elemen penanda terakhir di daftar feed, trigger khusus HTMX yang dipasang pada elemen penanda tersebut adalah...',
    options: [
      'hx-trigger="revealed"',
      'hx-trigger="load"',
      'hx-trigger="mouseenter once"',
      'hx-trigger="every 2s"'
    ],
    answer: 0,
    explain: '<code>hx-trigger="revealed"</code> memicu request tepat ketika elemen masuk ke viewport browser, sangat cocok dipadukan dengan <code>hx-swap="outerHTML"</code> untuk Infinite Scroll.'
  },
  {
    id: 'htmx14',
    q: 'Server mengembalikan status HTTP 422 Unprocessable Entity bersama HTML pesan error validasi form, namun HTMX tidak menampilkan pesan tersebut ke DOM. Cara standar mengizinkan swap pada status 422 adalah...',
    options: [
      'Mengganti metode form menjadi hx-get',
      'Mendengarkan event htmx:beforeSwap lalu mengatur evt.detail.shouldSwap = true untuk status 422',
      'Menambahkan hx-preserve="true" pada tag <form>',
      'Mengubah hx-swap menjadi delete'
    ],
    answer: 1,
    explain: 'Secara default HTMX tidak me-swap respons berstatus <code>4xx</code>/<code>5xx</code>. Pada event <code>htmx:beforeSwap</code>, mengatur <code>evt.detail.shouldSwap = true</code> saat status <code>422</code> membuat HTML error validasi tetap masuk ke DOM.'
  },
  {
    id: 'htmx15',
    q: 'Pada halaman pemutar podcast, kontainer episode di-swap saat pengguna memilih ringkasan bab baru, tetapi elemen <audio id="player"> tidak boleh terhenti atau ter-reset. Atribut yang harus ditambahkan pada <audio> adalah...',
    options: [
      'hx-boost="false"',
      'hx-history="false"',
      'hx-preserve="true"',
      'hx-disable="true"'
    ],
    answer: 2,
    explain: '<code>hx-preserve="true"</code> pada elemen ber-<code>id</code> unik membuat HTMX memindahkan instance DOM elemen tersebut apa adanya ke hasil swap baru tanpa mereset pemutaran audio.'
  },
  {
    id: 'htmx16',
    q: 'Saat membangun form unggah berkas dengan progress bar menggunakan HTMX, pasangan atribut dan event yang tepat adalah...',
    options: [
      'hx-params="file" dan event htmx:afterSettle',
      'hx-vals="multipart" dan event htmx:configRequest',
      'hx-headers=\'{"Content-Type":"json"}\' dan event htmx:beforeSwap',
      'hx-encoding="multipart/form-data" dan event htmx:xhr:progress'
    ],
    answer: 3,
    explain: 'Form unggah berkas wajib memakai <code>hx-encoding="multipart/form-data"</code>, sedangkan kemajuan unggahan byte-per-byte tersedia pada event <code>htmx:xhr:progress</code>.'
  },
  {
    id: 'htmx17',
    q: 'Pengguna sering menekan tombol "Bayar Sekarang" dua kali saat koneksi lambat. Atribut paling ringkas untuk otomatis menonaktifkan tombol selama request HTMX berlangsung adalah...',
    options: [
      'hx-disabled-elt="this"',
      'hx-confirm="false"',
      'hx-indicator="disabled"',
      'hx-trigger="click once"'
    ],
    answer: 0,
    explain: '<code>hx-disabled-elt="this"</code> menambahkan atribut <code>disabled</code> pada tombol selama request aktif dan mencabutnya kembali setelah selesai. (Berbeda dengan <code>once</code> yang mematikan tombol selamanya meski error).'
  },
  {
    id: 'htmx18',
    q: 'Di dalam <form>, input username melakukan validasi cek ketersediaan via hx-post, sementara pengguna bisa langsung menekan Submit. Agar aksi submit form langsung membatalkan request validasi input yang belum selesai, input diberi...',
    options: [
      'hx-sync="this:queue all"',
      'hx-sync="closest form:abort"',
      'hx-sync="closest form:drop"',
      'hx-indicator="closest form"'
    ],
    answer: 1,
    explain: '<code>hx-sync="closest form:abort"</code> pada input menjadikan elemen form sebagai koordinator yang membatalkan request validasi yang masih berjalan jika form disubmit.'
  },
  {
    id: 'htmx19',
    q: 'Kamu ingin menangani error HTTP 500 dari server agar selalu masuk ke #server-error-banner sementara sukses 200 masuk ke #result-box tanpa menulis banyak JavaScript manual. Solusi deklaratif resmi HTMX adalah...',
    options: [
      'Memakai hx-swap="none" lalu hx-preserve',
      'Mengubah semua status 500 menjadi 200 OK',
      'Memakai ekstensi response-targets (hx-ext="response-targets") dengan atribut hx-target-5*="#server-error-banner"',
      'Memasang hx-boost="true" pada #server-error-banner'
    ],
    answer: 2,
    explain: 'Ekstensi resmi <code>response-targets</code> memungkinkan pemetaan target berbeda berdasarkan kode status HTTP (misalnya <code>hx-target-5*</code> atau <code>hx-target-422</code>) langsung di atribut HTML.'
  },
  {
    id: 'htmx20',
    q: 'Saat merancang fitur Inline Edit (Click-to-Edit) pada baris tugas <div id="task-3">, pola pertukaran endpoint yang paling idiomatis di HTMX adalah...',
    options: [
      'Menyembunyikan form edit di setiap baris sejak awal lalu mengubah style.display lewat JS',
      'Memuat seluruh halaman edit baru tanpa hx-target',
      'Mengirim JSON mentah lewat hx-post lalu membangun input memakai document.createElement',
      'Tombol Edit memanggil hx-get="/tasks/3/edit" dengan outerHTML untuk menampilkan <form hx-put="/tasks/3">, yang saat disimpan membalas partial mode baca lagi'
    ],
    answer: 3,
    explain: 'Pola <b>Click-to-Edit</b> menukar markup mode baca menjadi form edit on-demand lewat <code>hx-get</code> + <code>outerHTML</code>, lalu <code>hx-put</code> mengembalikan markup mode baca terbaru setelah disimpan.'
  },
  {
    id: 'htmx21',
    q: 'Agar halaman hasil filter dan sorting tabel tetap bertahan saat pengguna menekan Refresh (F5) atau menyalin URL ke rekan kerjanya, atribut yang harus ditambahkan pada kontrol filter HTMX adalah...',
    options: [
      'hx-push-url="true"',
      'hx-preserve="true"',
      'hx-history-elt',
      'hx-swap-oob="true"'
    ],
    answer: 0,
    explain: '<code>hx-push-url="true"</code> (atau <code>hx-replace-url="true"</code>) menyinkronkan URL beserta query parameter filter ke address bar browser.'
  },
  {
    id: 'htmx22',
    q: 'Dalam pola Modal dinamis, modal detail dimuat ke #modal-root lewat hx-get. Cara terbaik menutup modal secara otomatis hanya ketika form di dalamnya sukses disimpan di server adalah...',
    options: [
      'Menutup modal langsung di onclick tombol Submit',
      'Server mengirim response header HX-Trigger: closeModal saat penyimpanan sukses, lalu listener di body mengosongkan #modal-root',
      'Memakai hx-swap="delete" pada tombol Simpan',
      'Menghapus seluruh <body> dengan HX-Refresh'
    ],
    answer: 1,
    explain: 'Dengan memicu event via header <code>HX-Trigger: closeModal</code> dari server, modal hanya ditutup apabila server berhasil memvalidasi dan menyimpan data (tidak tertutup jika validasi 422 gagal).'
  },
  {
    id: 'htmx23',
    q: 'Kamu mengaktifkan hx-boost="true" pada <body> agar navigasi menu secepat SPA, tetapi terdapat satu tautan menuju laporan PDF (<a href="/laporan.pdf">) yang harus diunduh normal oleh browser. Apa yang harus dilakukan?',
    options: [
      'Menghapus hx-boost dari seluruh aplikasi',
      'Mengubah tag <a> menjadi <button hx-get="/laporan.pdf">',
      'Menambahkan hx-boost="false" pada tautan <a href="/laporan.pdf">',
      'Menambahkan hx-swap="none" pada tautan tersebut'
    ],
    answer: 2,
    explain: 'Atribut <code>hx-boost="false"</code> menonaktifkan boost pada elemen tertentu sehingga klik pada tautan unduhan PDF ditangani secara native oleh browser.'
  },
  {
    id: 'htmx24',
    q: 'Mengapa pada fitur Live Search sering lebih disarankan memakai hx-replace-url="true" daripada hx-push-url="true"?',
    options: [
      'hx-push-url tidak mendukung query string',
      'hx-replace-url otomatis mengaktifkan debounce',
      'hx-push-url akan menonaktifkan History Cache localStorage',
      'hx-replace-url memperbarui URL tanpa menumpuk puluhan entri history tiap ketikan sehingga tombol Back tetap nyaman'
    ],
    answer: 3,
    explain: '<code>hx-replace-url="true"</code> memakai <code>history.replaceState</code> sehingga URL address bar tetap sinkron dengan hasil pencarian tanpa memaksa user menekan Back berkali-kali untuk setiap karakter yang diketik.'
  },
  {
    id: 'htmx25',
    q: 'Pada halaman detail rekening bank yang sangat sensitif, kamu tidak ingin HTMX menyimpan snapshot HTML halaman tersebut ke dalam localStorage History Cache browser. Atribut yang tepat adalah...',
    options: [
      'hx-history="false"',
      'hx-disable="true"',
      'hx-preserve="false"',
      'hx-boost="false"'
    ],
    answer: 0,
    explain: '<code>hx-history="false"</code> mencegah HTMX menyimpan snapshot DOM halaman tersebut di <code>localStorage</code>; saat tombol Back ditekan, HTMX akan meminta ulang halaman dari server.'
  },
  {
    id: 'htmx26',
    q: 'Setelah tab baru dimuat lewat HTMX ke dalam #tab-content, elemen input tanggal .js-datepicker di dalamnya perlu diinisialisasi ulang dengan library Flatpickr tanpa menginisialisasi ulang elemen di luar tab. Fungsi yang tepat adalah...',
    options: [
      'Menulis window.onload setiap selesai klik tab',
      'Memakai htmx.onLoad(function(content) { content.querySelectorAll(".js-datepicker")... })',
      'Menjalankan document.querySelectorAll di event htmx:beforeRequest',
      'Memakai hx-preserve="true" pada seluruh halaman'
    ],
    answer: 1,
    explain: '<code>htmx.onLoad(fn)</code> dipanggil saat halaman pertama dimuat dan pada setiap fragmen DOM baru hasil swap, dengan parameter <code>content</code> yang membatasi pencarian hanya pada subtree baru tersebut.'
  },
  {
    id: 'htmx27',
    q: 'Untuk interaksi murni sisi klien seperti membuka/menutup dropdown atau menyalin teks ke clipboard tanpa memanggil server, praktik terbaik dalam ekosistem HTMX adalah...',
    options: [
      'Mengirim hx-get="/api/toggle-dropdown" ke server setiap dropdown diklik',
      'Menulis ulang seluruh aplikasi menjadi SPA React',
      'Memadukan HTMX (untuk request server) dengan Micro-JS seperti Alpine.js atau Hyperscript untuk client-side UI state',
      'Menggunakan polling every 500ms'
    ],
    answer: 2,
    explain: 'Prinsip pembagian tugas yang bersih adalah HTMX mengurus pertukaran hypermedia dengan server, sementara Micro-JS seperti <b>Alpine.js</b> atau <b>Hyperscript</b> menangani state UI lokal secara instan di browser.'
  },
  {
    id: 'htmx28',
    q: 'Agar seluruh request mutasi (POST, PUT, PATCH, DELETE) otomatis membawa token CSRF di header X-CSRF-Token tanpa menulis hidden input di tiap tombol atau form, cara paling bersih adalah...',
    options: [
      'Menulis token CSRF di dalam URL query setiap tombol',
      'Mematikan validasi CSRF untuk semua endpoint hx-*',
      'Mengirim token lewat cookie tanpa proteksi sama sekali',
      'Menyisipkan header X-CSRF-Token pada event htmx:configRequest atau lewat hx-headers di tag <body>'
    ],
    answer: 3,
    explain: 'Menggunakan listener <code>htmx:configRequest</code> (atau <code>hx-headers</code> di <code>&lt;body&gt;</code>) menyematkan header <code>X-CSRF-Token</code> secara terpusat ke seluruh request HTMX.'
  },
  {
    id: 'htmx29',
    q: 'Aplikasi menampilkan komentar pengguna yang mengandung markup HTML hasil sanitasi. Agar penyerang tidak dapat menyuntikkan atribut tersembunyi seperti <div hx-get="..." hx-trigger="load"> ke dalam komentar, pembungkus komentar harus diberi atribut...',
    options: [
      'hx-disable',
      'hx-history="false"',
      'hx-swap="none"',
      'hx-params="none"'
    ],
    answer: 0,
    explain: '<code>hx-disable</code> menginstruksikan HTMX untuk mengabaikan seluruh atribut <code>hx-*</code> di dalam elemen tersebut dan seluruh elemen keturunannya, menutup celah injeksi hypermedia pada konten pengguna.'
  },
  {
    id: 'htmx30',
    q: 'Sesi login pengguna habis lalu ia mengklik tombol Hapus di dashboard HTMX. Jika server membalas HTTP 302 Redirect ke /login, bug yang terjadi adalah halaman login masuk ke dalam baris tabel. Header respons yang seharusnya dikirim server adalah...',
    options: [
      'HX-Target: body',
      'HX-Redirect: /login',
      'HX-Refresh: false',
      'HX-Reswap: afterend'
    ],
    answer: 1,
    explain: 'Header <code>HX-Redirect: /login</code> memerintahkan HTMX mengarahkan seluruh browser ke halaman <code>/login</code> (full page redirect), menghindari masuknya halaman login ke dalam target partial.'
  },
  {
    id: 'htmx31',
    q: 'Di halaman daftar karyawan, kamu menyembunyikan tombol "Hapus Karyawan" untuk pengguna non-admin di template HTML. Apakah hal ini sudah cukup menjamin keamanan fitur hapus?',
    options: [
      'Ya, karena HTMX tidak menampilkan tombol di DOM sehingga endpoint tidak dapat dipanggil',
      'Ya, asal tombol tersebut diberi hx-confirm',
      'Tidak; setiap endpoint partial/aksi wajib memvalidasi autentikasi dan otorisasi hak akses di sisi server karena request HTTP bisa dibuat langsung via curl/DevTools',
      'Tidak, kecuali tombol tersebut memakai hx-boost="false"'
    ],
    answer: 2,
    explain: 'Menyembunyikan tombol di HTML hanyalah UX (HATEOAS), bukan kontrol keamanan. Penyerang dapat mengirim <code>DELETE /employees/5</code> secara langsung, sehingga server wajib memvalidasi otorisasi.'
  },
  {
    id: 'htmx32',
    q: 'Sebuah endpoint GET /tasks melayani baik kunjungan browser langsung (full reload / hx-boost) maupun filter tabel via hx-get. Bagaimana cara server membedakannya sekaligus mencegah cache browser mencampur keduanya?',
    options: [
      'Membuat dua domain berbeda untuk partial dan full page',
      'Selalu mengembalikan halaman <html> lengkap untuk semua request',
      'Memeriksa User-Agent browser saja tanpa header HTMX',
      'Memeriksa header HX-Request: true (dan HX-Boosted) untuk memilih Layout vs Partial, serta selalu mengirim response header Vary: HX-Request'
    ],
    answer: 3,
    explain: 'Memeriksa <code>HX-Request</code> dan <code>HX-Boosted</code> menentukan apakah server mengirim full layout atau partial saja, sementara <code>Vary: HX-Request</code> mencegah cache menyimpan versi yang salah.'
  },
  {
    id: 'htmx33',
    q: 'Form pembuatan tugas di dalam tabel menargetkan #task-list dengan hx-swap="beforeend". Ketika input tidak valid, server ingin menampilkan pesan error di #form-alert dengan innerHTML tanpa mengubah kode form. Header respons yang harus dikirim server adalah...',
    options: [
      'HX-Retarget: #form-alert dan HX-Reswap: innerHTML',
      'HX-Location: #form-alert dan HX-Redirect: innerHTML',
      'HX-Trigger: #form-alert',
      'HX-Refresh: true'
    ],
    answer: 0,
    explain: '<code>HX-Retarget</code> menimpa <code>hx-target</code> dan <code>HX-Reswap</code> menimpa <code>hx-swap</code> secara dinamis dari server, sangat praktis untuk mengarahkan error validasi ke kotak alert khusus.'
  },
  {
    id: 'htmx34',
    q: 'Perbedaan utama antara response header HX-Redirect dan HX-Location adalah...',
    options: [
      'HX-Redirect hanya untuk metode GET, sedangkan HX-Location untuk POST',
      'HX-Redirect memicu full page reload oleh browser, sedangkan HX-Location melakukan navigasi AJAX HTMX tanpa reload penuh',
      'HX-Location hanya bekerja pada domain eksternal',
      'HX-Redirect memicu custom event JS, sedangkan HX-Location mengubah CSS'
    ],
    answer: 1,
    explain: '<code>HX-Redirect</code> melakukan hard redirect browser (reload penuh), sementara <code>HX-Location</code> melakukan navigasi gaya SPA secara AJAX di dalam HTMX.'
  },
  {
    id: 'htmx35',
    q: 'Untuk mendiagnosis mengapa sebuah tombol HTMX tidak menukar DOM sesuai dugaan saat pengembangan, langkah paling cepat di console browser untuk melihat jejak seluruh event internal HTMX adalah...',
    options: [
      'Menjalankan htmx.process(window)',
      'Menghapus semua atribut hx-target',
      'Menjalankan htmx.logAll() di console DevTools (atau memakai ekstensi debug)',
      'Menambahkan hx-sync="body:drop"'
    ],
    answer: 2,
    explain: '<code>htmx.logAll()</code> mencatat setiap event lifecycle HTMX ke console sehingga langsung terlihat apabila selector target meleset atau swap ditolak.'
  },
  {
    id: 'htmx36',
    q: 'Saat menulis Backend Integration Test untuk memastikan endpoint /tasks mengembalikan fragmen HTML partial saja (bukan dokumen penuh), hal yang wajib disimulasikan pada test HTTP request adalah...',
    options: [
      'Mengirim header Content-Type: application/json',
      'Mengirim query string ?htmx=1 secara manual ke semua route',
      'Mematikan server database saat pengujian',
      'Mengirim header HX-Request: true lalu memeriksa respons berisi elemen partial tanpa <!DOCTYPE html>'
    ],
    answer: 3,
    explain: 'Dengan menyertakan header <code>HX-Request: true</code> pada integration test, kita dapat langsung memverifikasi kontrak HTML partial dan header respons <code>HX-*</code> di backend tanpa browser.'
  },
  {
    id: 'htmx37',
    q: 'Kamu ingin menu navigasi di aplikasi HTMX terasa lebih cepat dengan mulai mengunduh HTML tujuan sesaat sebelum pengguna melepas klik mouse, tanpa membebani server saat mouse sekadar melintas. Konfigurasi ekstensi preload yang tepat adalah...',
    options: [
      'hx-ext="preload" dengan atribut preload="mousedown" pada tautan GET',
      'hx-ext="preload" dengan preload="mouseover" pada tombol hx-delete',
      'hx-trigger="every 100ms" pada semua menu',
      'hx-swap="outerHTML settle:0ms"'
    ],
    answer: 0,
    explain: '<code>preload="mousedown"</code> hanya melakukan pre-fetch GET ketika tombol mouse mulai ditekan pada link, memberi jeda awal 80-150ms tanpa memicu request sia-sia saat kursor sekadar lewat.'
  },
  {
    id: 'htmx38',
    q: 'Elemen pemantau proses ekspor memakai hx-trigger="every 2s". Ketika proses di server sudah selesai 100%, kode status HTTP khusus yang dikembalikan server agar HTMX otomatis menghentikan polling adalah...',
    options: [
      '204 No Content',
      '286 Polling Stopped',
      '304 Not Modified',
      '429 Too Many Requests'
    ],
    answer: 1,
    explain: 'HTMX mengenali kode status khusus HTTP <code>286</code> sebagai sinyal dari server untuk menukar respons terakhir (bila ada) lalu menghentikan interval polling selamanya.'
  },
  {
    id: 'htmx39',
    q: 'Untuk aplikasi chat dua arah real-time dibandingkan feed notifikasi satu arah dari server ke klien, ekstensi HTMX yang paling sesuai untuk masing-masing kebutuhan tersebut adalah...',
    options: [
      'Polling every 1s untuk chat dan json-enc untuk notifikasi satu arah',
      'preload untuk chat dan response-targets untuk notifikasi satu arah',
      'Ekstensi ws (ws-connect, ws-send) untuk chat dua arah, dan ekstensi sse (sse-connect, sse-swap) untuk notifikasi satu arah',
      'Ekstensi head-support untuk keduanya'
    ],
    answer: 2,
    explain: '<b>SSE</b> (<code>sse-connect</code>/<code>sse-swap</code>) optimal untuk aliran satu arah Server &rarr; Klien di atas HTTP standar, sedangkan <b>WebSockets</b> (<code>ws-connect</code>/<code>ws-send</code>) dirancang untuk komunikasi penuh dua arah.'
  },
  {
    id: 'htmx40',
    q: 'Dalam sebuah panel tabel yang diperbarui berkala lewat SSE/Polling, pengguna mengeluh fokus ketikan di dalam kolom input pencarian di dalam panel itu selalu hilang tiap kali swap terjadi. Ekstensi HTMX yang tepat untuk menyelesaikan masalah ini adalah...',
    options: [
      'Ekstensi debug',
      'Ekstensi json-enc',
      'Ekstensi head-support',
      'Ekstensi idiomorph / morphdom-swap (melakukan DOM morphing agar elemen yang tidak berubah tetap mempertahankan fokus dan state)'
    ],
    answer: 3,
    explain: 'Ekstensi <code>idiomorph</code> (atau <code>morphdom-swap</code>) membandingkan DOM lama dengan HTML baru dan hanya menambal bagian yang berubah, sehingga fokus input dan posisi scroll tetap terjaga.'
  }
);
