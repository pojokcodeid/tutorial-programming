/* ============================================================
   Kuis Svelte — 45 Soal Pilihan Ganda (3 soal per pelajaran)
   ============================================================ */
'use strict';

window.SVELTE_QUIZ_POOL = window.SVELTE_QUIZ_POOL || [];

window.SVELTE_QUIZ_POOL.push(
  /* ---------------- Pelajaran 01 — Mengenal Svelte ---------------- */
  {
    id: 'sv01',
    q: 'Apa perbedaan utama pendekatan Svelte dibanding framework berbasis Virtual DOM seperti React?',
    options: [
      'Svelte hanya berjalan di server dan tidak bisa membuat UI interaktif di browser',
      'Svelte mengompilasi komponen saat build menjadi instruksi pembaruan DOM langsung tanpa Virtual DOM diffing di browser',
      'Svelte mewajibkan penulisan HTML di dalam string JavaScript secara manual',
      'Svelte tidak memiliki sistem reactivity dan bergantung pada refresh halaman penuh'
    ],
    answer: 1,
    explain: 'Svelte adalah compiler: analisis template dan pelacakan dependency dilakukan saat build sehingga bundle lebih ringan dan pembaruan DOM dilakukan langsung pada node yang berubah.'
  },
  {
    id: 'sv02',
    q: 'Pada file .svelte, bagaimana perilaku CSS yang ditulis di dalam tag <style> secara default?',
    options: [
      'Berlaku global ke seluruh halaman dan menimpa komponen lain',
      'Otomatis ter-scope hanya untuk elemen di dalam komponen tersebut saja',
      'Dihapus otomatis oleh compiler saat mode production',
      'Hanya aktif bila atribut scoped="true" ditambahkan'
    ],
    answer: 1,
    explain: 'Svelte otomatis menambahkan kelas hash unik pada elemen dan selektor di dalam <style> komponen sehingga CSS tidak bocor ke komponen lain.'
  },
  {
    id: 'sv03',
    q: 'Perintah CLI resmi terbaru untuk membuat project Svelte 5 baru adalah…',
    options: [
      'npx create-react-app belajar-svelte',
      'npx sv create belajar-svelte',
      'npm init svelte-v2',
      'npx svelte-compile init'
    ],
    answer: 1,
    explain: 'Generator resmi ekosistem Svelte modern menggunakan npx sv create untuk memilih template Svelte minimal (Vite) maupun SvelteKit.'
  },

  /* ---------------- Pelajaran 02 — Component & Template Syntax ---------------- */
  {
    id: 'sv04',
    q: 'Mengapa disarankan menambahkan key unik seperti (item.id) pada blok {#each items as item (item.id)}?',
    options: [
      'Agar array otomatis terurut sesuai abjad',
      'Agar Svelte dapat melacak identitas elemen DOM saat item ditambah, dihapus, atau diurutkan ulang tanpa menukar state DOM secara keliru',
      'Karena tanpa key, blok {#each} gagal dikompilasi',
      'Untuk mengaktifkan enkripsi otomatis pada teks HTML'
    ],
    answer: 1,
    explain: 'Dengan keyed {#each}, Svelte memetakan setiap node DOM ke identitas unik item.id sehingga pergeseran atau penghapusan elemen di tengah daftar tetap akurat.'
  },
  {
    id: 'sv05',
    q: 'Apa fungsi blok {#key ekspresi}...{/key} di dalam template Svelte?',
    options: [
      'Mendeklarasikan primary key database di template',
      'Menghancurkan dan membuat ulang isi di dalamnya setiap kali nilai ekspresi berubah',
      'Menjaga agar komponen di dalamnya tidak pernah render ulang',
      'Menggantikan blok {#each} untuk iterasi object'
    ],
    answer: 1,
    explain: '{#key nilai} memaksa Svelte me-remount elemen atau komponen di dalamnya setiap kali nilai berubah, berguna untuk memicu animasi ulang atau mereset state anak.'
  },
  {
    id: 'sv06',
    q: 'Risiko keamanan apa yang muncul saat memakai {@html konten} dengan data dari pengguna atau API luar?',
    options: [
      'Kebocoran memori CSS scoped',
      'Serangan Cross-Site Scripting (XSS) jika konten berisi skrip berbahaya karena {@html} tidak menyaring HTML',
      'Server Vite akan otomatis mati saat dev mode',
      'Seluruh $state di komponen berubah menjadi read-only'
    ],
    answer: 1,
    explain: '{@html} menyisipkan string mentah langsung ke DOM tanpa sanitasi; selalu sanitasi input luar (misalnya dengan DOMPurify) sebelum merendernya.'
  },

  /* ---------------- Pelajaran 03 — Reactivity Runes ---------------- */
  {
    id: 'sv07',
    q: 'Jika kamu memiliki state array keranjang = $state([...]), cara paling tepat untuk menghitung totalHarga adalah…',
    options: [
      'Menyimpan totalHarga di $state terpisah lalu memperbaruinya di dalam $effect',
      'Menghitungnya dengan const totalHarga = $derived(...) atau $derived.by(...)',
      'Memanggil setInterval setiap 100ms untuk menjumlahkan harga',
      'Mengubah nilai array menggunakan $state.snapshot terlebih dahulu sebelum ditampilkan'
    ],
    answer: 1,
    explain: 'Nilai yang dapat dihitung dari state lain harus memakai $derived atau $derived.by agar tidak ada state duplikat dan tidak memicu efek samping tak perlu.'
  },
  {
    id: 'sv08',
    q: 'Kapan sebaiknya kamu memilih $state.raw() dibanding $state() biasa?',
    options: [
      'Saat ingin menyinkronkan form input dua arah secara mendalam',
      'Untuk object atau array besar yang hanya diganti referensinya secara utuh dan tidak membutuhkan deep Proxy per properti',
      'Untuk menjalankan timer di dalam $effect',
      'Ketika ingin memaksa seluruh komponen anak tidak memiliki props'
    ],
    answer: 1,
    explain: '$state.raw menonaktifkan pembungkusan Proxy rekursif sehingga hemat memori dan cepat untuk dataset besar hasil fetch yang diganti lewat reassignment.'
  },
  {
    id: 'sv09',
    q: 'Mengapa $state.snapshot(objekState) berguna saat ingin mengirim data state ke API atau structuredClone()?',
    options: [
      'Karena state Svelte 5 dibungkus Proxy reaktif, sedangkan $state.snapshot mengembalikan salinan plain JS object biasa',
      'Karena $state.snapshot otomatis mengenkripsi password sebelum dikirim',
      'Karena API fetch di browser menolak tipe data string biasa',
      'Karena $state.snapshot mengubah nilai turunan menjadi fungsi callback'
    ],
    answer: 0,
    explain: 'Deep $state berupa Proxy; $state.snapshot mengekstrak objek JavaScript polos saat itu juga sehingga aman untuk structuredClone, postMessage, atau console.log bersih.'
  },

  /* ---------------- Pelajaran 04 — Props & Composition ---------------- */
  {
    id: 'sv10',
    q: 'Di Svelte 5, bagaimana cara standar komponen anak memberitahu komponen induk bahwa tombol hapus diklik?',
    options: [
      'Memanggil createEventDispatcher() dan dispatch("hapus")',
      'Menerima callback prop dari induk melalui $props() (misalnya onHapus) lalu memanggilnya',
      'Mengubah langsung variabel milik induk lewat window',
      'Menggunakan directive <slot on:hapus>'
    ],
    answer: 1,
    explain: 'Svelte 5 menggantikan createEventDispatcher dengan callback props biasa (seperti onHapus) yang diterima lewat $props().'
  },
  {
    id: 'sv11',
    q: 'Apa yang terjadi jika di dalam komponen anak kamu menulis: let { nilai } = $props(); let ganda = nilai * 2; (tanpa $derived)?',
    options: [
      'ganda otomatis selalu ikut berubah saat induk mengirim nilai baru',
      'ganda hanya dihitung sekali saat komponen dibuat dan tidak ikut reaktif saat prop nilai berubah',
      'Compiler otomatis mengubah let ganda menjadi $state',
      'Induk tidak diizinkan mengubah prop nilai setelah render pertama'
    ],
    answer: 1,
    explain: 'Hasil destructuring $props() tetap reaktif jika dibaca di template atau di dalam $derived(() => nilai * 2), namun menyimpannya ke variabel JS biasa hanya mengambil nilai awal.'
  },
  {
    id: 'sv12',
    q: 'Bagaimana cara merender konten anak (children) dan snippet berparameter di Svelte 5?',
    options: [
      'Memakai <slot /> dan let:item',
      'Memakai {@render children?.()} dan {@render row(item, idx)} dari {#snippet}',
      'Memakai {@html children}',
      'Memakai <svelte:fragment>'
    ],
    answer: 1,
    explain: 'Svelte 5 menggantikan <slot> dengan snippets: children dan snippet bernama dipanggil memakai tag {@render ...}.'
  },

  /* ---------------- Pelajaran 05 — Event Handling & Bindings ---------------- */
  {
    id: 'sv13',
    q: 'Bagaimana cara mencegah reload halaman bawaan form pada Svelte 5?',
    options: [
      '<form on:submit|preventDefault={handleSubmit}>',
      '<form onsubmit={(e) => { e.preventDefault(); handleSubmit(e); }}>',
      '<form bind:submit={false}>',
      '<form preventDefault={handleSubmit}>'
    ],
    answer: 1,
    explain: 'Svelte 5 menggunakan event attribute standar (onsubmit) tanpa modifier pipe; panggil e.preventDefault() langsung di dalam handler.'
  },
  {
    id: 'sv14',
    q: 'Apa fungsi rune $bindable() pada deklarasi props komponen anak?',
    options: [
      'Memaksa semua prop menjadi konstanta read-only',
      'Mengizinkan komponen induk melakukan two-way binding (bind:namaProp) ke prop tersebut',
      'Menjalankan efek samping saat prop dihapus',
      'Mengikat gaya CSS komponen ke tema sistem'
    ],
    answer: 1,
    explain: 'Secara default props mengalir satu arah; menandai nilai default dengan $bindable() mengizinkan induk memakai bind: pada prop komponen tersebut.'
  },
  {
    id: 'sv15',
    q: 'Untuk mengelompokkan beberapa checkbox agar nilai yang dicentang terkumpul dalam satu array state, directive mana yang dipakai?',
    options: [
      'bind:checked={pilihan}',
      'bind:group={pilihan}',
      'bind:this={pilihan}',
      'bind:array={pilihan}'
    ],
    answer: 1,
    explain: 'bind:group pada sekumpulan checkbox mengumpulkan value dari checkbox yang tercentang ke dalam satu array state (dan pada radio menyimpan satu nilai terpilih).'
  },

  /* ---------------- Pelajaran 06 — Forms & Validasi ---------------- */
  {
    id: 'sv16',
    q: 'Mengapa pola touched state (onblur) sering dipadukan dengan validasi $derived pada form?',
    options: [
      'Agar input tidak bisa diketik sebelum tombol submit diklik',
      'Agar pesan error tidak langsung muncul mengganggu sebelum pengguna selesai berinteraksi dengan field tersebut',
      'Agar browser menonaktifkan CSS scoped pada input',
      'Karena $derived tidak bisa membaca object $state'
    ],
    answer: 1,
    explain: 'Menampilkan error hanya ketika field sudah touched atau form pernah disubmit membuat pengalaman pengisian form jauh lebih ramah pengguna.'
  },
  {
    id: 'sv17',
    q: 'Atribut ARIA mana yang tepat dipasang pada <input> untuk menghubungkannya dengan pesan error yang tampil di bawahnya?',
    options: [
      'aria-hidden dan tabindex="-1"',
      'aria-invalid dan aria-describedby yang menunjuk ID elemen pesan error',
      'role="dialog" dan aria-modal="true"',
      'aria-controls dan draggable="true"'
    ],
    answer: 1,
    explain: 'aria-invalid memberi tahu assistive technology bahwa nilai input belum valid, dan aria-describedby menautkan teks pesan error ke input tersebut.'
  },
  {
    id: 'sv18',
    q: 'Cara terbaik mencegah double submit pada form asinkron adalah…',
    options: [
      'Menghapus elemen <form> setelah diklik',
      'Menyimpan status "submitting", mengeceknya di awal handler submit, dan menonaktifkan tombol kirim saat status tersebut aktif',
      'Memakai setTimeout 10 detik sebelum membaca bind:value',
      'Mengganti semua input menjadi readonly secara manual lewat document.querySelector'
    ],
    answer: 1,
    explain: 'Menjaga guard di fungsi submit sekaligus memasang disabled={status === "submitting"} mencegah klik ganda maupun tekan Enter berulang.'
  },

  /* ---------------- Pelajaran 07 — Lifecycle, DOM & Actions ---------------- */
  {
    id: 'sv19',
    q: 'Apa tujuan utama memanggil await tick() sebelum memanggil inputEl.focus() setelah mengubah flag tampil = true?',
    options: [
      'Menunggu server backend selesai mengirim respons HTTP',
      'Menunggu Svelte selesai menerapkan perubahan state tertunda ke DOM sehingga inputEl sudah ter-mount',
      'Menjalankan garbage collector browser',
      'Mengubah input menjadi $state.raw'
    ],
    answer: 1,
    explain: 'Perubahan DOM Svelte dikelompokkan dalam microtask; await tick() memastikan node DOM baru di dalam {#if} sudah ada sebelum diakses lewat bind:this.'
  },
  {
    id: 'sv20',
    q: 'Mengapa kita TIDAK boleh menjadikan callback onMount(async () => { ... return cleanup; }) sebagai fungsi async jika mengandalkan return cleanup?',
    options: [
      'Karena syntax async dilarang di dalam file .svelte',
      'Karena fungsi async mengembalikan Promise, bukan fungsi cleanup, sehingga fungsi cleanup tidak akan dipanggil saat unmount',
      'Karena async membuat onMount berjalan di server SSR',
      'Karena onMount hanya menerima parameter angka'
    ],
    answer: 1,
    explain: 'onMount hanya memanggil nilai kembalian jika bertipe fungsi sinkron. Bila butuh fetch async di onMount, pasang listener sinkron di luar atau pakai onDestroy/$effect.'
  },
  {
    id: 'sv21',
    q: 'Di dalam Svelte Action function action(node, param), metode apa yang dikembalikan untuk membersihkan event listener saat elemen dilepas dari DOM?',
    options: [
      'unmount()',
      'destroy()',
      'dispose()',
      'cleanup()'
    ],
    answer: 1,
    explain: 'Svelte Action mengembalikan objek dengan metode opsional update(newParam) dan destroy() yang otomatis dipanggil ketika elemen dihapus dari DOM.'
  },

  /* ---------------- Pelajaran 08 — State Sharing & Context ---------------- */
  {
    id: 'sv22',
    q: 'Kapan setContext() dan getContext() wajib dipanggil di dalam komponen Svelte?',
    options: [
      'Di dalam event handler onclick',
      'Di dalam fungsi async setelah fetch selesai',
      'Secara sinkron pada level teratas <script> saat inisialisasi komponen',
      'Di dalam blok <style>'
    ],
    answer: 2,
    explain: 'Context API Svelte mengaitkan state ke instance komponen yang sedang diinisialisasi, sehingga harus dipanggil sinkron saat komponen dibuat.'
  },
  {
    id: 'sv23',
    q: 'Mengapa menyimpan data user yang sedang login di variabel state module (.svelte.js) level global berbahaya pada aplikasi SSR?',
    options: [
      'Karena file .svelte.js tidak bisa dikompilasi di Node.js',
      'Karena state module bersifat singleton di server dan berisiko membocorkan data satu pengguna ke pengguna lain yang mengakses bersamaan',
      'Karena module .svelte.js tidak mendukung $derived',
      'Karena CSS tidak bisa membaca variabel dari file .svelte.js'
    ],
    answer: 1,
    explain: 'Pada SSR, satu proses server melayani banyak request user; menyimpan data per-user di module global bisa bocor antar sesi. Gunakan Context API per pohon komponen.'
  },
  {
    id: 'sv24',
    q: 'Agar nilai yang dibagikan lewat setContext() tetap reaktif ketika berubah di Svelte 5, apa yang harus diteruskan ke context?',
    options: [
      'Nilai string atau angka primitif secara langsung',
      'Object ber-getter / setter atau instance Class yang propertinya memakai $state',
      'Hasil JSON.stringify dari state',
      'Variabel CSS custom property'
    ],
    answer: 1,
    explain: 'Mengirim primitif langsung hanya meneruskan salinan nilai awal. Membungkusnya dalam getter atau object/class $state membuat setiap consumer tetap reaktif.'
  },

  /* ---------------- Pelajaran 09 — Advanced Template & UI Patterns ---------------- */
  {
    id: 'sv25',
    q: 'Bagaimana cara merender komponen secara dinamis dari variabel di Svelte 5?',
    options: [
      '<svelte:component this={KomponenAktif} /> tetap wajib dipakai',
      'Langsung menulis variabel berhuruf kapital sebagai tag: <KomponenAktif />',
      'Memakai {@render KomponenAktif}',
      'Memakai <div component={KomponenAktif}>'
    ],
    answer: 1,
    explain: 'Di Svelte 5, komponen dinamis dirender langsung layaknya tag komponen biasa (<KomponenAktif /> atau <tabs[aktif] />), menggantikan <svelte:component>.'
  },
  {
    id: 'sv26',
    q: 'Syarat wajib agar direktif animate:flip bekerja saat item dalam daftar diurutkan ulang adalah…',
    options: [
      'Dipasang di dalam blok {#if}',
      'Dipasang pada elemen anak langsung dari keyed {#each ... (item.id)}',
      'Memakai state $state.raw tanpa key',
      'Dipasang pada tag <svelte:window>'
    ],
    answer: 1,
    explain: 'animate:flip membutuhkan key unik pada {#each} agar Svelte bisa melacak posisi awal (First) dan akhir (Last) setiap elemen yang berpindah.'
  },
  {
    id: 'sv27',
    q: 'Pada class Tween dan Spring dari svelte/motion di Svelte 5, bagaimana cara mengubah tujuan animasi dan membaca nilainya saat ini?',
    options: [
      'progress.set(80) dan $progress',
      'progress.target = 80 dan progress.current',
      'progress.value = 80 dan progress.get()',
      'progress.animate(80) dan progress.now'
    ],
    answer: 1,
    explain: 'Svelte 5 menyediakan class Tween dan Spring berbasis runes: ubah tujuan lewat properti .target dan baca nilai animasi reaktifnya lewat .current.'
  },

  /* ---------------- Pelajaran 10 — Advanced Reactivity ---------------- */
  {
    id: 'sv28',
    q: 'Kapan kita menggunakan fungsi untrack(() => ...) di dalam $effect?',
    options: [
      'Untuk menghapus komponen dari DOM',
      'Untuk membaca nilai suatu $state tanpa menjadikannya dependency yang memicu ulang $effect tersebut',
      'Untuk membuat variabel menjadi tidak bisa diubah sama sekali',
      'Untuk menonaktifkan TypeScript di file .svelte.ts'
    ],
    answer: 1,
    explain: 'untrack() mencegah pembacaan sinyal di dalamnya terdaftar sebagai ketergantungan efek, sangat berguna untuk menghindari reactive loop.'
  },
  {
    id: 'sv29',
    q: 'Jika method pada class controller reaktif (seperti counter.inc) diteruskan langsung ke onclick={counter.inc}, agar "this" tidak hilang sebaiknya method tersebut ditulis sebagai…',
    options: [
      'Static method',
      'Arrow function class field (inc = () => { this.count++; }) atau dipanggil via () => counter.inc()',
      'Async generator function',
      'Private getter #inc'
    ],
    answer: 1,
    explain: 'Melepas method prototipe biasa sebagai callback event akan melepas konteks "this"; arrow function field mengikat "this" ke instance class.'
  },
  {
    id: 'sv30',
    q: 'Apa keuntungan memisahkan logika filter, sort, dan paginasi ke dalam Class di file .svelte.ts?',
    options: [
      'Agar CSS ikut terkompilasi ke dalam file .ts',
      'Logika bisnis terenkapsulasi rapi, mudah diuji terpisah di Vitest, dan membuat komponen .svelte tetap ramping',
      'Agar ukuran aplikasi bertambah dua kali lipat',
      'Supaya browser tidak perlu menjalankan JavaScript'
    ],
    answer: 1,
    explain: 'Memisahkan state layer kompleks ke Class .svelte.ts menjaga komponen fokus pada presentasi UI sekaligus memudahkan unit testing.'
  },

  /* ---------------- Pelajaran 11 — TypeScript dengan Svelte ---------------- */
  {
    id: 'sv31',
    q: 'Tipe bawaan dari modul "svelte" untuk mendeklarasikan prop snippet yang menerima parameter User dan boolean adalah…',
    options: [
      'Slot<[User, boolean]>',
      'Snippet<[User, boolean]>',
      'TemplateFn<User, boolean>',
      'Children<User, boolean>'
    ],
    answer: 1,
    explain: 'Svelte 5 mengekspor tipe generik Snippet<ParametersTuple> dari "svelte", misalnya Snippet<[User, boolean]>.'
  },
  {
    id: 'sv32',
    q: 'Bagaimana cara membuat komponen Svelte bertipe generik (misalnya DataTable yang menerima berbagai bentuk item)?',
    options: [
      'Menulis <template generic="T">',
      'Menambahkan atribut generics="T" pada tag <script lang="ts" generics="T">',
      'Mengimpor GenericComponent dari "svelte/types"',
      'Memakai tipe any untuk seluruh props'
    ],
    answer: 1,
    explain: 'Svelte mendukung atribut generics="..." langsung pada <script lang="ts"> untuk mendefinisikan parameter tipe komponen.'
  },
  {
    id: 'sv33',
    q: 'Mengapa npx svelte-check lebih lengkap daripada tsc --noEmit untuk proyek Svelte?',
    options: [
      'Karena tsc memeriksa kode Rust di browser',
      'Karena svelte-check memvalidasi TypeScript di dalam <script> sekaligus ekspresi, props, snippet di template HTML, serta a11y warnings',
      'Karena svelte-check otomatis menjalankan server produksi',
      'Karena tsc hanya bisa berjalan di Windows'
    ],
    answer: 1,
    explain: 'tsc biasa tidak memahami file .svelte; svelte-check menggunakan language-tools Svelte untuk mengecek script, template markup, dan aksesibilitas.'
  },

  /* ---------------- Pelajaran 12 — Testing Component Svelte ---------------- */
  {
    id: 'sv34',
    q: 'Mengapa pengujian unit runes di file .svelte.test.ts sering memanggil flushSync() dari "svelte"?',
    options: [
      'Untuk menghapus seluruh database SQLite lokal',
      'Untuk memaksa efek ($effect) dan pembaruan reaktif tertunda dijalankan segera sebelum assertion expect()',
      'Untuk memuat CSS dari CDN eksternal',
      'Untuk menonaktifkan jsdom'
    ],
    answer: 1,
    explain: 'Efek Svelte dijadwalkan secara batch/asinkron; flushSync() memastikan seluruh efek dan DOM sudah ter-update saat itu juga di dalam test sinkron.'
  },
  {
    id: 'sv35',
    q: 'Query mana di @testing-library/svelte yang paling disarankan karena tahan terhadap perubahan class CSS dan memverifikasi aksesibilitas sekaligus?',
    options: [
      'container.querySelector(".btn-blue-123")',
      'screen.getByRole("button", { name: /simpan/i }) dan screen.getByLabelText(...)',
      'component.$$.ctx[0]',
      'document.getElementsByTagName("div")[4]'
    ],
    answer: 1,
    explain: 'Query berbasis role dan label menguji komponen sebagaimana pengguna dan screen reader berinteraksi, bukan detail implementasi internal.'
  },
  {
    id: 'sv36',
    q: 'Apa alasan memakai userEvent dari @testing-library/user-event dibanding memanggil element.click() mentah?',
    options: [
      'userEvent menyimulasikan alur interaksi browser realistis (fokus, pointer, keydown, input, blur)',
      'userEvent hanya berjalan tanpa Vite',
      'element.click() dilarang di JavaScript modern',
      'userEvent otomatis melewati semua validasi form'
    ],
    answer: 0,
    explain: 'userEvent memodelkan interaksi nyata pengguna secara menyeluruh sehingga bug fokus, keyboard, atau urutan event lebih mudah tertangkap.'
  },

  /* ---------------- Pelajaran 13 — Accessibility & Performance ---------------- */
  {
    id: 'sv37',
    q: 'Compiler Svelte menampilkan warning a11y_click_events_have_key_events pada <div onclick={pilih}>. Perbaikan terbaik adalah…',
    options: [
      'Menambahkan <!-- svelte-ignore --> tanpa mengubah apa pun',
      'Mengganti <div onclick={pilih}> menjadi elemen semantik <button type="button" onclick={pilih}>',
      'Menghapus handler onclick-nya',
      'Mengubahnya menjadi <span> tanpa atribut'
    ],
    answer: 1,
    explain: '<button> secara bawaan sudah dapat difokuskan via Tab dan diaktifkan dengan Enter/Space, jauh lebih baik daripada menambal <div> dengan banyak ARIA.'
  },
  {
    id: 'sv38',
    q: 'Bagaimana cara Svelte 5 memantau preferensi prefers-reduced-motion secara reaktif di komponen?',
    options: [
      'Memakai new MediaQuery("(prefers-reduced-motion: reduce)") dari svelte/reactivity',
      'Membaca navigator.battery secara berkala',
      'Menggunakan {#key window.innerWidth}',
      'Menambahkan atribut reduced pada tag <style>'
    ],
    answer: 0,
    explain: 'Class MediaQuery di svelte/reactivity mengekspos properti reaktif .current sehingga durasi transisi dapat disetel ke 0 saat pengguna memilih reduced motion.'
  },
  {
    id: 'sv39',
    q: 'Saat merender daftar sangat besar yang datanya diganti secara keseluruhan lewat fetch API, langkah optimasi Svelte yang paling tepat adalah…',
    options: [
      'Membungkus setiap baris dengan 5 buah $effect',
      'Memakai key unik (item.id), menggunakan $state.raw untuk dataset read-only besar, serta paginasi atau virtual list',
      'Memakai indeks array (i) sebagai key pada {#each}',
      'Mengubah semua tag menjadi {@html}'
    ],
    answer: 1,
    explain: 'Key unik menjaga pemetaan DOM efisien, $state.raw menghindari overhead Proxy pada ribuan objek, dan paginasi/virtualisasi membatasi jumlah node DOM.'
  },

  /* ---------------- Pelajaran 14 — Svelte Expert Patterns ---------------- */
  {
    id: 'sv40',
    q: 'Apa kegunaan elemen spesial <svelte:boundary> yang diperkenalkan di Svelte 5?',
    options: [
      'Membatasi lebar maksimum CSS sebuah container',
      'Menangkap error runtime saat rendering/efek komponen anak dan menampilkan fallback {#snippet failed(error, reset)}',
      'Membagi bundle JS ke dalam web worker',
      'Menggantikan router SvelteKit'
    ],
    answer: 1,
    explain: '<svelte:boundary> mengisolasi error di sub-pohon komponen agar tidak merobohkan seluruh halaman sekaligus memberi mekanisme reset().'
  },
  {
    id: 'sv41',
    q: 'Saat memigrasikan komponen Svelte 4 ke Svelte 5, sintaks export let judul = "Halo"; berubah menjadi…',
    options: [
      'let judul = $state("Halo");',
      'let { judul = "Halo" } = $props();',
      'const judul = $derived("Halo");',
      'import { judul } from "$props";'
    ],
    answer: 1,
    explain: 'Semua deklarasi props di Svelte 5 dikumpulkan melalui rune $props() dengan destructuring dan nilai default JavaScript standar.'
  },
  {
    id: 'sv42',
    q: 'Mengapa pendekatan composition-first (memakai children & snippets) lebih disukai dalam Design System dibanding menambah banyak prop seperti leftIcon, rightIcon, footerText?',
    options: [
      'Karena Svelte membatasi maksimal 3 prop per komponen',
      'Karena menghindari prop explosion dan memberi kebebasan penuh kepada pemakai komponen untuk menyusun isi serta layout-nya',
      'Karena snippet lebih lambat tapi lebih berwarna',
      'Karena props string tidak didukung di TypeScript'
    ],
    answer: 1,
    explain: 'Composition-first membuat API komponen tetap ringkas, fleksibel untuk variasi UI baru, dan mudah dirawat dalam jangka panjang.'
  },

  /* ---------------- Pelajaran 15 — Capstone Project ---------------- */
  {
    id: 'sv43',
    q: 'Dalam arsitektur proyek Capstone Kanban Board yang bersih, di mana seharusnya logika filter pencarian, pengelompokan kolom, dan mutasi task ditempatkan?',
    options: [
      'Di dalam tag <style> komponen',
      'Di dalam state store/class terpisah (mis. src/lib/state/board.svelte.ts) agar mudah diuji dan UI tetap ramping',
      'Di dalam index.html langsung',
      'Di dalam banyak $effect saling memanggil di App.svelte'
    ],
    answer: 1,
    explain: 'Memisahkan logika bisnis ke Class/module .svelte.ts membuat komponen UI fokus pada tampilan dan memudahkan unit testing tanpa DOM.'
  },
  {
    id: 'sv44',
    q: 'Saat menyimpan array tasks yang memakai $state ke localStorage di Capstone Project, fungsi apa yang perlu dipanggil sebelum JSON.stringify?',
    options: [
      '$state.raw(tasks)',
      '$state.snapshot(tasks)',
      'untrack(tasks)',
      'flushSync(tasks)'
    ],
    answer: 1,
    explain: '$state.snapshot mengekstrak plain JS array/object bebas Proxy sehingga bersih saat diserialisasi ke JSON.'
  },
  {
    id: 'sv45',
    q: 'Sebelum menyatakan Capstone Project siap, kombinasi pemeriksaan apa yang memastikan kualitas tipe, template, aksesibilitas, dan perilaku aplikasi?',
    options: [
      'Hanya membuka DevTools sekali tanpa tes apa pun',
      'Menjalankan npx svelte-check (nol error & a11y warning), audit navigasi keyboard, serta menjalankan seluruh unit & component test Vitest hingga lulus',
      'Menghapus seluruh file .test.ts agar build lebih cepat',
      'Menambahkan svelte-ignore di baris pertama setiap file'
    ],
    answer: 1,
    explain: 'Kombinasi svelte-check (type + template + a11y), audit keyboard/reduced-motion, dan test otomatis Vitest menjamin aplikasi benar-benar siap produksi.'
  }
);
