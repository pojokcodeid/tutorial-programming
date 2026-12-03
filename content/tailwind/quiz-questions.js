/* ============================================================
   Soal kuis Tailwind CSS — 40 soal (tw01–tw40)
   Mencakup seluruh 18 pelajaran (Fase 1–6 & Latihan Praktik
   roadmap_belajar_tailwind_css.md)
   Sebaran jawaban: indeks 0, 1, 2, 3 masing-masing tepat 10 soal.
   ============================================================ */
'use strict';

window.TAILWIND_QUIZ_POOL = window.TAILWIND_QUIZ_POOL || [];

window.TAILWIND_QUIZ_POOL.push(
  {
    id: 'tw01',
    q: 'Apa keunggulan utama paradigma Utility-First pada Tailwind CSS dibandingkan penulisan kelas semantik CSS tradisional (seperti BEM) saat proyek semakin membesar?',
    options: [
      'Ukuran file CSS cenderung stabil karena utility class dipakai ulang di seluruh halaman dan refactor lebih aman karena gaya terlokalisasi di markup',
      'Browser mengeksekusi utility class langsung sebagai inline style tanpa perlu mengunduh stylesheet CSS',
      'Developer tidak perlu lagi memahami konsep CSS seperti Flexbox, Grid, atau Box Model',
      'Setiap komponen baru otomatis membuat file CSS terpisah tanpa proses kompilasi'
    ],
    answer: 0,
    explain: 'Pada <b>Utility-First</b>, utility class dipakai ulang lintas halaman sehingga file CSS berhenti membengkak, dan mengubah kelas pada satu elemen tidak berisiko merusak komponen lain.'
  },
  {
    id: 'tw02',
    q: 'Bagaimana JIT Engine / Oxide Engine di Tailwind CSS memastikan bundle CSS produksi tidak membengkak oleh ribuan kelas yang tidak dipakai?',
    options: [
      'Menghapus seluruh aturan CSS secara acak saat halaman dimuat di browser pengguna',
      'Memindai berkas kode sumber secara statis dan hanya mengompilasi CSS untuk utility class yang benar-benar ditemukan tertulis',
      'Menjalankan kode JavaScript proyek di headless browser untuk memeriksa DOM yang ter-render',
      'Mengharuskan developer mendaftarkan setiap nama kelas secara manual di dalam package.json'
    ],
    answer: 1,
    explain: '<b>JIT / Oxide Engine</b> bekerja sebagai kompilator statis: ia memindai file template sebagai teks mentah dan mencetak hanya utility class yang benar-benar tertulis di proyek Anda.'
  },
  {
    id: 'tw03',
    q: 'Pada Tailwind CSS v4, konfigurasi mengadopsi pendekatan CSS-First Configuration. Directive apa yang digunakan untuk mengimpor Tailwind dan mendefinisikan token desain di dalam file CSS?',
    options: [
      '@tailwind base; dan module.exports = {}',
      'import Tailwind from "tailwindcss"; di HTML',
      '@import "tailwindcss"; dan blok @theme { ... }',
      '@use "tailwindcss/all"; dan @config { ... }'
    ],
    answer: 2,
    explain: 'Tailwind CSS v4 menggantikan <code>@tailwind</code> dan <code>tailwind.config.js</code> wajib dengan satu baris <code>@import "tailwindcss";</code> serta blok <code>@theme { ... }</code> langsung di file CSS.'
  },
  {
    id: 'tw04',
    q: 'Mengapa ekstensi Tailwind CSS IntelliSense sangat dianjurkan dipasang di VS Code selama pengembangan?',
    options: [
      'Karena ekstensi tersebut menggantikan Vite untuk mengompilasi bundle produksi',
      'Karena tanpa ekstensi tersebut browser tidak dapat merender kelas p-4 atau flex',
      'Karena ekstensi tersebut otomatis mengonversi kode React menjadi Vue',
      'Karena menyediakan autocomplete nama kelas, hover preview nilai CSS asli, serta linting konflik kelas seperti p-4 p-8'
    ],
    answer: 3,
    explain: 'Ekstensi <b>Tailwind CSS IntelliSense</b> membantu developer dengan saran autocomplete, preview CSS saat kursor diarahkan ke kelas, serta peringatan bila ada kelas yang saling bertentangan.'
  },
  {
    id: 'tw05',
    q: 'Berdasarkan sistem skala numerik standar Tailwind (1 unit = 0.25rem / 4px pada font root 16px), berapakah ukuran piksel yang dihasilkan oleh kelas p-6 dan gap-3?',
    options: [
      'padding: 24px dan gap: 12px',
      'padding: 6px dan gap: 3px',
      'padding: 16px dan gap: 8px',
      'padding: 32px dan gap: 16px'
    ],
    answer: 0,
    explain: 'Kalikan angka skala dengan 4px: <code>p-6</code> = 6 × 4px = <code>24px</code> (<code>1.5rem</code>), dan <code>gap-3</code> = 3 × 4px = <code>12px</code> (<code>0.75rem</code>).'
  },
  {
    id: 'tw06',
    q: 'Kamu memiliki daftar tag yang memakai flex flex-wrap agar bisa turun ke baris baru saat penuh. Mengapa kamu harus memilih gap-2 daripada space-x-2?',
    options: [
      'space-x-2 hanya berfungsi pada elemen <table> dan tidak berlaku di Flexbox',
      'space-x-2 menyisipkan margin-left pada elemen setelah item pertama sehingga item awal di baris kedua ikut terdorong ke kanan, sedangkan gap-2 mengatur celah bersih antar-item',
      'gap-2 secara otomatis membuat semua item memiliki tinggi yang sama seperti subgrid',
      'space-x-2 tidak didukung oleh browser modern berbasis Chromium'
    ],
    answer: 1,
    explain: '<code>space-x-*</code> memakai <code>margin-left</code> via <code>&gt; :not(:first-child)</code> yang mengacaukan tepi kiri saat flex item membungkus ke baris baru, sedangkan <code>gap-*</code> ditangani langsung oleh Flexbox/Grid.'
  },
  {
    id: 'tw07',
    q: 'Apa fungsi utility size-10 di Tailwind CSS modern?',
    options: [
      'Mengatur font-size menjadi 40px',
      'Mengatur padding sebesar 2.5rem di keempat sisi',
      'Shorthand yang menyetel width: 2.5rem dan height: 2.5rem sekaligus (40px x 40px)',
      'Mengatur max-width kontainer menjadi 10 kolom grid'
    ],
    answer: 2,
    explain: '<code>size-10</code> menggantikan penulisan berulang <code>w-10 h-10</code> dengan mengatur lebar dan tinggi sekaligus menjadi <code>2.5rem</code> (40px).'
  },
  {
    id: 'tw08',
    q: 'Untuk menjaga ukuran paragraf panjang tetap nyaman dibaca sekitar 65 karakter per baris dan tinggi penuh halaman mobile tidak terpotong address bar, pasangan kelas mana yang paling tepat?',
    options: [
      'max-w-7xl dan h-12',
      'w-screen dan min-h-px',
      'max-w-xs dan h-full',
      'max-w-prose dan min-h-dvh'
    ],
    answer: 3,
    explain: '<code>max-w-prose</code> membatasi lebar paragraf pada <code>65ch</code>, sementara <code>min-h-dvh</code> menggunakan Dynamic Viewport Height agar akurat di browser mobile.'
  },
  {
    id: 'tw09',
    q: 'Kamu ingin membuat kotak info biru lembut transparan dengan garis tepi biru setengah transparan. Penulisan opacity modifier Tailwind yang tepat adalah...',
    options: [
      'bg-sky-500/10 border border-sky-500/50',
      'bg-sky-500-opacity-10 border-sky-500-50',
      'opacity-10 bg-sky-500 border-opacity-50',
      'bg-sky-500@10 border-sky-500@50'
    ],
    answer: 0,
    explain: 'Tailwind memakai garis miring (<code>/angka</code>) langsung pada kelas warna (<code>bg-sky-500/10</code>) agar hanya warna latar tersebut yang transparan tanpa memengaruhi opasitas teks di dalamnya.'
  },
  {
    id: 'tw10',
    q: 'Pada tipografi Tailwind, kelas mana yang bertugas mengatur properti CSS line-height dan letter-spacing berturut-turut?',
    options: [
      'spacing-* dan kerning-*',
      'leading-* dan tracking-*',
      'height-* dan gap-*',
      'align-* dan indent-*'
    ],
    answer: 1,
    explain: 'Dalam istilah tipografi yang diadopsi Tailwind, <code>leading-*</code> mengatur <i>line-height</i> (jarak antar-baris) dan <code>tracking-*</code> mengatur <i>letter-spacing</i> (jarak antar-huruf).'
  },
  {
    id: 'tw11',
    q: 'Apa perbedaan utama antara border-2 dan ring-2 ketika dipakai untuk menyorot fokus tombol atau input?',
    options: [
      'border-2 hanya bekerja di Firefox sedangkan ring-2 bekerja di Chrome',
      'ring-2 tidak mendukung warna dari palet Tailwind 50–950',
      'ring-2 digambar memakai box-shadow sehingga tidak memengaruhi ukuran kotak atau menggeser tata letak, dan fokus keyboard sebaiknya memakai focus-visible:ring-2',
      'border-2 otomatis memberi bayangan blur sedangkan ring-2 membuat sudut membulat'
    ],
    answer: 2,
    explain: '<code>ring-*</code> menggunakan <code>box-shadow</code> sehingga menambah cincin fokus tanpa mengubah dimensi elemen, dan <code>focus-visible:</code> membuatnya hanya muncul saat navigasi keyboard.'
  },
  {
    id: 'tw12',
    q: 'Pada Tailwind CSS v4, bagaimana cara membuat teks bergradien tiga warna dari biru langit, nila, ke ungu?',
    options: [
      'text-gradient-to-r from-sky-500 via-indigo-500 to-purple-600',
      'bg-gradient-to-r from-sky-500 to-purple-600 text-white',
      'linear-text from-sky-500 via-indigo-500 to-purple-600',
      'bg-linear-to-r from-sky-500 via-indigo-500 to-purple-600 bg-clip-text text-transparent'
    ],
    answer: 3,
    explain: 'Di v4, gradien memakai <code>bg-linear-to-r</code> dengan titik warna <code>from-*</code>, <code>via-*</code>, <code>to-*</code>, lalu dipotong ke bentuk huruf memakai <code>bg-clip-text text-transparent</code>.'
  },
  {
    id: 'tw13',
    q: 'Di dalam navbar Flexbox, ada logo di kiri, kolom pencarian di tengah, dan tombol di kanan. Saat layar menyempit, logo berubah gepeng. Kelas apa yang harus ditambahkan ke logo?',
    options: [
      'shrink-0',
      'grow',
      'flex-wrap',
      'items-stretch'
    ],
    answer: 0,
    explain: 'Menambahkan <code>shrink-0</code> (<code>flex-shrink: 0</code>) mencegah item Flexbox menyusut lebih kecil dari ukuran aslinya ketika ruang kontainer menyempit.'
  },
  {
    id: 'tw14',
    q: 'Kamu menyusun 3 kartu harga berdampingan memakai grid grid-cols-3, tetapi panjang deskripsi tiap kartu berbeda sehingga posisi tombol di bawah tidak sejajar. Fitur CSS Grid di Tailwind untuk menyelaraskan jalur baris antar-kartu tersebut adalah...',
    options: [
      'flex-col justify-evenly pada grid induk',
      'row-span-3 grid grid-rows-subgrid pada setiap kartu anak',
      'col-span-full pada setiap tombol',
      'overflow-hidden pada kontainer kartu'
    ],
    answer: 1,
    explain: '<code>grid-rows-subgrid</code> dikombinasikan dengan <code>row-span-*</code> membuat anak grid ikut menyelaraskan trek barisnya terhadap grid induk sehingga judul dan tombol semua kartu rata.'
  },
  {
    id: 'tw15',
    q: 'Sebuah elemen diberi kelas sticky top-0 z-20 agar menempel saat halaman digulir, namun ternyata tetap ikut tergulir ke atas dan tidak menempel. Penyebab paling umum adalah...',
    options: [
      'Elemen sticky harus selalu diberi lebar w-screen agar aktif',
      'z-20 tidak boleh dipakai bersama posisi sticky',
      'Salah satu elemen leluhurnya memiliki overflow-hidden / overflow-x-hidden (seharusnya pakai overflow-x-clip)',
      'sticky hanya berlaku di dalam elemen <table> dan tidak bekerja di <div>'
    ],
    answer: 2,
    explain: 'Pemasangan <code>overflow-hidden</code> pada elemen pembungkus luar mematikan mekanisme <code>position: sticky</code>. Ganti dengan <code>overflow-x-clip</code> agar luapan horizontal terpotong tanpa merusak sticky.'
  },
  {
    id: 'tw16',
    q: 'Kamu ingin membuat badge notifikasi menempel di pojok kanan atas sebuah tombol, serta modal overlay menutupi penuh viewport layar. Kombinasi kelas positioning yang tepat berturut-turut adalah...',
    options: [
      'Tombol: absolute, Badge: relative; Modal: sticky inset-0',
      'Tombol: static, Badge: fixed top-0; Modal: relative inset-0',
      'Tombol: fixed, Badge: sticky; Modal: absolute w-full',
      'Tombol: relative, Badge: absolute -top-1.5 -right-1.5; Modal: fixed inset-0 z-50'
    ],
    answer: 3,
    explain: '<code>relative</code> pada tombol menjadi jangkar koordinat untuk badge <code>absolute</code>, sedangkan <code>fixed inset-0 z-50</code> merentangkan overlay modal penuh ke seluruh viewport di lapisan teratas.'
  },
  {
    id: 'tw17',
    q: 'Dalam strategi Mobile-First Tailwind, kamu ingin teks rata tengah di ponsel dan baru berubah rata kiri mulai ukuran tablet (md: 768px) ke atas. Penulisan kelas yang benar adalah...',
    options: [
      'text-center md:text-left',
      'sm:text-center md:text-left',
      'max-sm:text-center text-left',
      'mobile:text-center desktop:text-left'
    ],
    answer: 0,
    explain: 'Kelas tanpa prefiks (<code>text-center</code>) berlaku dari <code>0px</code> (ponsel), lalu ditimpa pada layar <code>md:</code> (768px ke atas) oleh <code>md:text-left</code>.'
  },
  {
    id: 'tw18',
    q: 'Kapan Container Queries (@container dan @md:) lebih tepat digunakan dibandingkan media query viewport biasa (md:)?',
    options: [
      'Saat ingin menyembunyikan navbar utama hanya ketika dicetak ke printer',
      'Saat membuat komponen reusable (misal kartu produk) yang harus beradaptasi terhadap lebar wadah induknya (sidebar sempit vs konten lebar) terlepas dari ukuran layar browser',
      'Saat ingin mengubah warna latar <body> ketika mode gelap OS aktif',
      'Saat mengatur tinggi minimum viewport dengan min-h-dvh'
    ],
    answer: 1,
    explain: 'Container Queries (<code>@container</code> + <code>@md:</code>) mengukur lebar wadah tempat komponen berada, sehingga kartu tetap tampil rapi baik saat diletakkan di sidebar sempit maupun area utama.'
  },
  {
    id: 'tw19',
    q: 'Kamu ingin membuat bingkai input (div pembungkus berisi ikon dan <input>) menyala biru ketika pengguna mengetik di dalam <input> tersebut. Variant mana yang dipasang pada div pembungkus?',
    options: [
      'hover:border-sky-500',
      'active:border-sky-500',
      'focus-within:border-sky-500 focus-within:ring-2',
      'placeholder-shown:border-sky-500'
    ],
    answer: 2,
    explain: '<code>focus-within:</code> aktif pada elemen induk apabila elemen itu sendiri atau elemen anak mana pun di dalamnya (seperti <code>&lt;input&gt;</code>) sedang menerima fokus.'
  },
  {
    id: 'tw20',
    q: 'Untuk membuat baris tabel selang-seling berwarna (zebra striping) dan mewarnai titik bullet pada daftar <ul> tanpa menambah tag ekstra, variant Tailwind mana yang dipakai?',
    options: [
      'before: dan after:',
      'first: dan last:',
      'selection: dan invalid:',
      'odd: / even: pada <tr> dan marker: pada <ul> / <li>'
    ],
    answer: 3,
    explain: '<code>odd:</code> dan <code>even:</code> membedakan baris ganjil-genap tabel, sementara <code>marker:</code> menata warna/ukuran bullet atau angka pada daftar.'
  },
  {
    id: 'tw21',
    q: 'Sebuah kartu produk memakai kelas group/card, dan di dalamnya terdapat tombol "Lihat" yang memakai group/btn. Bagaimana menulis kelas pada ikon panah agar bergeser saat kartu di-hover, tetapi membesar hanya saat tombol di-hover?',
    options: [
      'group-hover/card:translate-x-1 group-hover/btn:scale-125',
      'hover-group/card:translate-x-1 hover-group/btn:scale-125',
      'peer-hover/card:translate-x-1 peer-hover/btn:scale-125',
      'group/card:hover:translate-x-1 group/btn:hover:scale-125'
    ],
    answer: 0,
    explain: 'Named groups menggunakan pola <code>group/nama</code> di induk dan <code>group-{state}/nama:</code> di elemen anak agar group bersarang tidak saling bertabrakan.'
  },
  {
    id: 'tw22',
    q: 'Mengapa pesan error dengan kelas peer-invalid:block tidak muncul ketika diletakkan di SEBELUM tag <input class="peer"> di dalam HTML?',
    options: [
      'Karena peer-invalid: hanya bekerja pada elemen <select>',
      'Karena variant peer bekerja memakai CSS sibling combinator (~) sehingga elemen .peer wajib berada sebelum elemen target peer-* di saudara kandung yang sama',
      'Karena elemen pesan error wajib memakai ID yang sama dengan input',
      'Karena pesan error harus diberi kelas group terlebih dahulu'
    ],
    answer: 1,
    explain: 'Aturan CSS <code>.peer:invalid ~ .peer-invalid\:block</code> hanya dapat menargetkan saudara kandung yang muncul <b>setelah</b> elemen <code>.peer</code>.'
  },
  {
    id: 'tw23',
    q: 'Kamu ingin seluruh bingkai kartu <label> berubah latar menjadi biru lembut ketika input radio di dalamnya terpilih, tanpa menulis JavaScript. Variant Tailwind yang tepat pada <label> adalah...',
    options: [
      'peer-checked:bg-sky-50',
      'group-checked:bg-sky-50',
      'has-checked:bg-sky-50 has-checked:border-sky-600',
      'checked-within:bg-sky-50'
    ],
    answer: 2,
    explain: 'Variant <code>has-*</code> (seperti <code>has-checked:</code> di v4 atau <code>has-[:checked]:</code>) menata elemen induk berdasarkan kondisi elemen anak di dalamnya.'
  },
  {
    id: 'tw24',
    q: 'Apa fungsi variant modern starting: di Tailwind CSS v4 (misalnya starting:opacity-0 starting:translate-y-2)?',
    options: [
      'Mengatur gaya halaman hanya saat aplikasi baru pertama kali diinstal',
      'Memaksa transisi hanya berjalan di perangkat mobile berlayar kecil',
      'Menonaktifkan seluruh animasi jika OS menyalakan mode hemat baterai',
      'Membungkus gaya awal di dalam @starting-style sehingga elemen yang baru muncul di DOM atau baru dibuka dapat bertransisi masuk dengan mulus'
    ],
    answer: 3,
    explain: '<code>starting:</code> memanfaatkan fitur CSS <code>@starting-style</code> agar elemen yang baru dirender atau berubah dari <code>display: none</code> punya titik awal transisi.'
  },
  {
    id: 'tw25',
    q: 'Bagaimana cara mengonfigurasi Dark Mode di Tailwind CSS v4 agar variant dark: aktif mengikuti kelas .dark pada tag <html> (mode sakelar manual) bukan hanya preferensi OS?',
    options: [
      'Menambahkan @custom-variant dark (&:where(.dark, .dark *)); di file CSS utama',
      'Menulis darkMode: "manual" di dalam tag <body>',
      'Menginstal plugin @tailwindcss/dark-mode via npm',
      'Mengganti seluruh prefiks dark: menjadi night:'
    ],
    answer: 0,
    explain: 'Di Tailwind v4, satu baris <code>@custom-variant dark (&amp;:where(.dark, .dark *));</code> mengalihkan pemicu <code>dark:</code> menjadi berbasis kelas <code>.dark</code>.'
  },
  {
    id: 'tw26',
    q: 'Mengapa saat memetakan CSS Custom Properties untuk sistem multi-theme di Tailwind v4 disarankan menulis @theme inline { --color-brand: var(--brand); }?',
    options: [
      'Agar Tailwind hanya mendukung satu warna statis di seluruh aplikasi',
      'Agar utility class bg-brand merujuk langsung ke var(--brand) secara dinamis sehingga otomatis berubah saat tema atau .dark diganti di runtime',
      'Agar file CSS otomatis disematkan sebagai <style> inline di dalam index.html',
      'Agar Tailwind menonaktifkan seluruh warna bawaan slate dan sky'
    ],
    answer: 1,
    explain: '<code>@theme inline</code> menjaga referensi <code>var(--brand)</code> tetap hidup di dalam utility class sehingga perubahan nilai CSS variable pada <code>.dark</code> atau <code>[data-theme]</code> langsung berlaku.'
  },
  {
    id: 'tw27',
    q: 'Kamu membutuhkan grid dengan tiga kolom selebar persis 64px, sisa ruang fleksibel (1fr), dan ukuran konten (auto). Bagaimana cara menulis Arbitrary Value yang benar di Tailwind?',
    options: [
      'grid-cols-[64px 1fr auto]',
      'grid-cols-(64px_1fr_auto)',
      'grid-cols-[64px_1fr_auto]',
      'grid-cols-[64px,1fr,auto]'
    ],
    answer: 2,
    explain: 'Di dalam kurung siku arbitrary value, setiap spasi CSS <b>wajib diganti garis bawah (underscore <code>_</code>)</b> agar parser HTML tidak memecahnya menjadi kelas terpisah.'
  },
  {
    id: 'tw28',
    q: 'Dari ketiga kelas berikut: (1) w-[342px], (2) [writing-mode:vertical-rl], dan (3) [&>p]:mt-4, manakah yang termasuk Arbitrary Property dan Arbitrary Variant secara berturut-turut?',
    options: [
      '(1) dan (2)',
      '(1) dan (3)',
      '(3) dan (2)',
      '(2) sebagai Arbitrary Property dan (3) sebagai Arbitrary Variant'
    ],
    answer: 3,
    explain: '<code>[writing-mode:vertical-rl]</code> menulis properti CSS lengkap (Arbitrary Property), sedangkan <code>[&amp;&gt;p]:mt-4</code> adalah selektor anak langsung di depan titik dua (Arbitrary Variant).'
  },
  {
    id: 'tw29',
    q: 'Apa keunggulan membuat utility kustom memakai @utility di Tailwind CSS v4 dibandingkan menulis kelas CSS biasa di luar layer?',
    options: [
      'Kelas @utility otomatis menjadi bagian dari layer utilities dan mendukung semua variants seperti hover:, md:, serta dark:',
      'Kelas @utility tidak perlu dipanggil di HTML karena aktif di semua elemen',
      'Kelas @utility otomatis mengeksekusi JavaScript saat halaman dimuat',
      'Kelas @utility selalu memaksa !important pada setiap properti CSS'
    ],
    answer: 0,
    explain: 'Directive <code>@utility</code> di v4 mendaftarkan utility baru langsung ke Oxide Engine sehingga dapat digabungkan dengan seluruh variant (<code>hover:</code>, <code>md:</code>, <code>dark:</code>) dan ter-tree-shake bila tak dipakai.'
  },
  {
    id: 'tw30',
    q: 'Mengapa tim inti Tailwind menyarankan untuk membatasi pemakaian @apply dan memilih memecah pengulangan kelas menjadi komponen UI (React/Vue/Blade)?',
    options: [
      'Karena @apply akan dihapus dari seluruh spesifikasi CSS browser',
      'Karena menyalahgunakan @apply mengembalikan masalah CSS tradisional: stylesheet membengkak, sulit dilacak, dan kehilangan fleksibilitas override; komponen framework menjaga sumber kebenaran di satu tempat',
      'Karena @apply tidak mendukung kelas warna Tailwind',
      'Karena @apply membuat aplikasi tidak bisa berjalan di Vite'
    ],
    answer: 1,
    explain: 'Pemakaian <code>@apply</code> berlebihan menduplikasi blok CSS dan mengaburkan struktur utility-first. Untuk pola berulang seperti Button atau Card, membuat komponen UI adalah praktik terbaik.'
  },
  {
    id: 'tw31',
    q: 'Kamu menerima konten HTML mentah dari CMS/Markdown berisi tag <h1>, <p>, <ul>, dan <blockquote> tanpa kelas Tailwind apa pun. Plugin resmi apa yang paling cepat menata seluruh artikel tersebut sekaligus mendukung dark mode?',
    options: [
      '@tailwindcss/forms dengan kelas form-prose',
      '@tailwindcss/aspect-ratio dengan kelas prose-ratio',
      '@tailwindcss/typography dengan kelas prose dan dark:prose-invert',
      '@tailwindcss/container-queries dengan kelas @prose'
    ],
    answer: 2,
    explain: 'Plugin <code>@tailwindcss/typography</code> menyediakan kelas <code>prose</code> (beserta varian ukuran dan <code>dark:prose-invert</code>) khusus untuk menata konten HTML/Markdown dari CMS.'
  },
  {
    id: 'tw32',
    q: 'Komponen <Button /> punya kelas bawaan "px-4 bg-sky-600". Ketika dipanggil dengan <Button className="px-8 bg-rose-600" />, mengapa penggabungan string biasa saja bisa gagal menggantikan warna biru?',
    options: [
      'Karena browser melarang elemen <button> memiliki lebih dari 5 kelas',
      'Karena React mengabaikan prop className jika komponen sudah punya className lokal',
      'Karena bg-rose-600 hanya bekerja di mode gelap',
      'Karena prioritas CSS ditentukan oleh urutan aturan di file CSS hasil kompilasi, bukan urutan penulisan nama kelas di atribut HTML — sehingga tailwind-merge dibutuhkan untuk menghapus kelas yang bentrok'
    ],
    answer: 3,
    explain: 'Di CSS, jika aturan <code>.bg-sky-600</code> muncul lebih bawah di stylesheet daripada <code>.bg-rose-600</code>, warna biru tetap menang. <code>tailwind-merge</code> membuang kelas lama yang bentrok dari string akhir.'
  },
  {
    id: 'tw33',
    q: 'Apa peran masing-masing dari clsx, tailwind-merge, dan CVA (Class Variance Authority) dalam pembuatan komponen UI modern?',
    options: [
      'clsx menyusun kelas kondisional, tailwind-merge menyelesaikan konflik antar-utility saat override, dan CVA mengelola varian terstruktur (variant, size) secara type-safe',
      'clsx mengurutkan kelas di VS Code, tailwind-merge mengompresi gambar, dan CVA menggantikan router React',
      'Ketiganya merupakan compiler pengganti PostCSS untuk Tailwind v4',
      'CVA hanya dipakai di Vue, sedangkan clsx khusus untuk CSS Grid'
    ],
    answer: 0,
    explain: 'Trio <code>clsx</code> + <code>tailwind-merge</code> (dibungkus dalam <code>cn()</code>) + <code>CVA</code> adalah arsitektur standar industri untuk membangun sistem komponen reusable yang kokoh dan bebas konflik.'
  },
  {
    id: 'tw34',
    q: 'Mengapa ekosistem Headless UI (seperti Radix UI, Headless UI, atau Shadcn UI) sangat cocok dipasangkan dengan Tailwind CSS?',
    options: [
      'Karena Headless UI memaksakan tema Material Design sehingga kita tidak perlu menulis kelas Tailwind',
      'Karena Headless UI menangani logika rumit & aksesibilitas (focus trap, ARIA, navigasi keyboard) tanpa memaksakan gaya visual, sehingga 100% bebas ditata dengan Tailwind',
      'Karena Headless UI meniadakan kebutuhan HTML semantik pada formulir',
      'Karena Headless UI berjalan di server database sebelum HTML dikirim'
    ],
    answer: 1,
    explain: 'Komponen interaktif kompleks seperti Dialog, Combobox, atau Dropdown butuh aksesibilitas ARIA & keyboard yang rumit; Headless UI menyediakan perilakunya dan menyerahkan tampilan sepenuhnya ke Tailwind.'
  },
  {
    id: 'tw35',
    q: 'Pada konfigurasi .prettierrc untuk proyek Tailwind v4 yang memiliki helper cn() dan cva(), dua opsi penting yang sebaiknya ditambahkan untuk prettier-plugin-tailwindcss adalah...',
    options: [
      'tailwindPurge dan tailwindPrefix',
      'tailwindColors dan tailwindScreens',
      'tailwindStylesheet (menunjuk file CSS utama) dan tailwindFunctions (["clsx", "cn", "cva"])',
      'tailwindMode dan tailwindEngine'
    ],
    answer: 2,
    explain: '<code>tailwindStylesheet</code> memberi tahu Prettier lokasi <code>@theme</code>/<code>@utility</code> pada v4, sedangkan <code>tailwindFunctions</code> mengaktifkan pengurutan kelas di dalam argumen fungsi <code>cn()</code> dan <code>cva()</code>.'
  },
  {
    id: 'tw36',
    q: 'Di mode development warna tombol tampil normal, tetapi saat build produksi warna tersebut hilang. Kode komponennya menulis: className={"bg-" + color + "-500"}. Mengapa hal ini terjadi?',
    options: [
      'Tailwind v4 melarang pemakaian warna tingkat 500 di build produksi',
      'Prettier menghapus kelas tersebut secara otomatis saat build',
      'Browser produksi memblokir penggabungan string di JSX',
      'Scanner statis Tailwind mencari nama kelas utuh di teks kode; penggabungan string terpotong membuat "bg-emerald-500" tidak pernah terdeteksi sehingga tidak dicetak ke CSS produksi'
    ],
    answer: 3,
    explain: 'Jangan pernah merangkai nama kelas Tailwind secara dinamis! Selalu petakan nilai dinamis ke objek kamus (<i>lookup object</i>) yang memuat string kelas utuh.'
  },
  {
    id: 'tw37',
    q: 'Kamu membangun monorepo di mana komponen UI berada di folder ../../packages/ui/src di luar folder aplikasi utama. Directive Tailwind v4 apa yang memastikan file di folder tersebut ikut dipindai?',
    options: [
      '@source "../../packages/ui/src";',
      '@include "../../packages/ui/src";',
      '@scan "../../packages/ui/src";',
      '@content "../../packages/ui/src";'
    ],
    answer: 0,
    explain: 'Di Tailwind CSS v4, directive <code>@source</code> di file CSS menambahkan direktori atau paket eksternal ke cakupan pemindaian Oxide Engine.'
  },
  {
    id: 'tw38',
    q: 'Saat membuat Custom Toggle Switch murni tanpa JavaScript, mengapa checkbox asli disembunyikan dengan kelas sr-only alih-alih hidden (display: none)?',
    options: [
      'Karena kelas hidden tidak valid dipakai pada tag <input>',
      'Karena sr-only menyembunyikan checkbox secara visual namun tetap menjaganya fokusabel oleh keyboard (Tab/Spasi) dan terbaca screen reader',
      'Karena hidden mematikan fungsi label for="..." pada seluruh form',
      'Karena sr-only otomatis menggambar animasi lingkaran switch tanpa pseudo-element'
    ],
    answer: 1,
    explain: '<code>display: none</code> (<code>hidden</code>) mengeluarkan elemen dari aksesibilitas keyboard dan screen reader. <code>sr-only</code> menjadikannya tidak terlihat mata namun tetap 100% aksesibel.'
  },
  {
    id: 'tw39',
    q: 'Agar Floating Label Input murni Tailwind (menggunakan peer-placeholder-shown:) berfungsi dengan benar pada <input>, syarat wajib apa yang harus dipenuhi?',
    options: [
      'Elemen <label> harus diletakkan tepat di atas <input> tanpa placeholder',
      'Elemen <input> wajib memiliki tipe type="email" dan atribut disabled',
      'Elemen <input> harus punya kelas peer serta atribut placeholder=" " (bersama placeholder-transparent), dan <label> diletakkan setelah <input>',
      'Pembungkusnya harus diberi kelas group/float dan overflow-hidden'
    ],
    answer: 2,
    explain: 'Pseudo-class <code>:placeholder-shown</code> hanya aktif bila <code>&lt;input&gt;</code> memiliki atribut <code>placeholder</code> (spasi <code>" "</code> disembunyikan dengan <code>placeholder-transparent</code>), dan <code>&lt;label&gt;</code> harus hadir setelah <code>.peer</code>.'
  },
  {
    id: 'tw40',
    q: 'Teknik Tailwind CSS apa yang paling efektif untuk menganimasikan buka-tutup Accordion murni CSS ketika tinggi konten di dalamnya bersifat dinamis dan tidak diketahui sebelumnya?',
    options: [
      'Mengubah height: 0 menjadi height: auto dengan transition-all',
      'Menggunakan animate-bounce pada paragraf jawaban',
      'Mengatur scale-y-0 ke scale-y-100 tanpa mengubah ukuran kontainer',
      'Mengubah grid-rows-[0fr] menjadi peer-checked:grid-rows-[1fr] dengan transition-all dan membungkus isi di dalam elemen anak overflow-hidden'
    ],
    answer: 3,
    explain: 'Animasi CSS Grid dari <code>grid-rows-[0fr]</code> ke <code>grid-rows-[1fr]</code> memungkinkan tinggi konten dinamis membuka dan menutup secara halus tanpa mengetahui nilai pikselnya.'
  }
);
