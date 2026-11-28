/* ============================================================
   Soal kuis Vue.js — 40 soal (vu01–vu40)
   Sebaran: vu01–vu03 = Tahap 0–1 Fundamental · vu04–vu05 = Tahap 1 Rendering Dinamis
            vu06–vu09 = Tahap 2 Reactivitas & Computed/Watch · vu10–vu13 = Tahap 3 Event, Form, Todo
            vu14–vu18 = Tahap 4–5 Component · vu19–vu23 = Tahap 6–7 Composition & Lifecycle
            vu24–vu27 = Tahap 8 Vue Router · vu28–vu30 = Tahap 9 Pinia
            vu31–vu33 = Tahap 10 API Integration · vu34–vu36 = Tahap 11 Advanced Vue
            vu37 = Tahap 12 Performa · vu38 = Tahap 13 Testing
            vu39 = Tahap 14 Build & Deploy · vu40 = Tahap 15 Proyek Akhir
   Jawaban berputar sehingga tiap indeks 0,1,2,3 = tepat 10 soal.
   ============================================================ */
'use strict';

window.VUE_QUIZ_POOL = window.VUE_QUIZ_POOL || [];

window.VUE_QUIZ_POOL.push(
  {
    id: 'vu01',
    q: 'Tim kamu sedang memilih pustaka UI untuk aplikasi kantor internal. Rekan menyebut Vue "cuma cocok untuk prototipe cepat" karena konon framework-nya harus dipakai utuh sejak awal. Koreksi paling tepat atas pemahaman progressive framework adalah...',
    options: [
      'Vue bisa diadopsi bertahap — dari memanajemen sebagian halaman, sampai SPA penuh dengan router, state, dan build tool — tanpa harus memakai seluruh ekosistem sekaligus',
      'Vue hanya layak untuk proyek kecil; proyek produksi wajib memakai framework fullstack sejak baris pertama',
      'Progressive berarti Vue merilis versi mayor setiap bulan sehingga proyek cepat usang',
      'Vue hanya cocok untuk pemula karena sintaksnya paling pendek di antara semua pustaka'
    ],
    answer: 0,
    explain: '<b>Progressive</b> merujuk pada cara adopsinya: Vue bisa dipasang pada satu bagian halaman dulu, lalu diperluas hingga SPA lengkap dengan <code>vue-router</code> dan Pinia. Ia tidak berkaitan dengan ukuran proyek, frekuensi rilis, maupun tingkat kesulitan pengguna.'
  },
  {
    id: 'vu02',
    q: 'Kamu baru menjalankan npm create vue@latest lalu membaca package.json. Rekanmu menyarankan npm run start untuk melihat hasil produksi, padahal kamu hanya ingin memeriksa hasil build. Tindakan yang benar adalah...',
    options: [
      'npm run start memang script bawaan create-vue untuk menjalankan hasil build produksi',
      'Gunakan npm run dev untuk pengembangan (lengkap dengan HMR), lalu npm run build dan npm run preview untuk memeriksa hasil produksi — tidak ada script start bawaan',
      'Jalankan npm run lint karena linting sekaligus menjalankan server produksi',
      'Cukup membuka file index.html langsung di browser karena hasil build berdiri sendiri'
    ],
    answer: 1,
    explain: 'Template create-vue menyediakan <code>dev</code>, <code>build</code>, <code>preview</code>, serta <code>lint</code>/<code>test</code>. <code>preview</code> memang dibuat khusus untuk menyalakan hasil <code>build</code>; linting tidak menjalankan aplikasi, dan membuka <code>index.html</code> langsung membuat modul hasil build tidak termuat dengan benar.'
  },
  {
    id: 'vu03',
    q: 'Di halaman detail produk kamu menulis {{ judul }} untuk menampilkan nama produk dan memakai v-html untuk deskripsi yang datang dari API pihak ketiga. Risiko yang perlu disadari adalah...',
    options: [
      'Keduanya sama-sama aman sehingga tidak perlu sanitasi apa pun',
      'v-html membuat data tidak reaktif sehingga deskripsi tidak akan pernah berubah',
      'Deskripsi pihak ketiga lewat v-html bisa menyuntikkan skrip (XSS); {{ }} selalu merender sebagai teks biasa sedangkan v-html menafsirkan markup mentah',
      'Kode HTML di dalam {{ }} otomatis dirender menjadi elemen sehingga v-html tidak diperlukan'
    ],
    answer: 2,
    explain: '<code>{{ }}</code> selalu meng-escape sehingga angsa seperti <code><script></code> tampil sebagai teks. <code>v-html</code> menyalin string langsung ke <code>innerHTML</code>: bila isinya dari input pengguna atau API eksternal, skrip bisa ikut dijalankan. Interpolasi juga tetap reaktif, jadi alasan "v-html supaya berubah" tidak benar.'
  },
  {
    id: 'vu04',
    q: 'Panel filter di toko onlinemu dibuka-tutup ratusan kali dalam satu sesi. Rekan menyarankan v-show karena dianggap selalu cepat, kamu sempat berpikir v-if lebih ringan karena elemennya dihapus. Pertimbangan yang tepat adalah...',
    options: [
      'v-if selalu lebih cepat karena elemen benar-benar dibuang dari DOM',
      'Keduanya identik, pilih saja yang tulisannya paling pendek',
      'v-show selalu memakan banyak memori sehingga harus dihindari pada semua kasus',
      'v-if menambah dan menghapus elemen pada tiap perubahan (biaya toggle lebih besar, cocok untuk kondisi yang jarang berubah), sedangkan v-show hanya mengubah display lewat CSS sehingga cocok untuk panel yang sering dibuka-tutup'
    ],
    answer: 3,
    explain: '<code>v-if</code> = cabang render: elemen dibuat dan dihancurkan, bagus untuk tab yang jarang berganti atau demi keamanan (konten tidak ada sama sekali). <code>v-show</code> = biaya awal sedikit lebih berat karena elemen tetap dirender, tapi perubahan sesudahnya murah. Tidak ada yang "selalu cepat" maupun "selalu boros" — keputusannya dari pola pemakaian.'
  },
  {
    id: 'vu05',
    q: 'Daftar tugas kamu dibalik urutannya, lalu setelah satu judul diedit isi kolomnya tukar-tukar dengan baris lain. Vue tidak memberi error apa pun. Penyebab paling mungkin adalah...',
    options: [
      'Penggunaan v-if di dalam v-for sehingga Vue kebingungan menentukan urutan render',
      'Objek tugas harus disimpan sebagai array of string, bukan array of object',
      'v-for tidak diberi key unik (atau memakai index), sehingga Vue mencocokkan node lama ke elemen yang salah — pakai id data sebagai key, bukan index',
      'Karena data berasal dari localStorage, urutannya memang selalu berantakan'
    ],
    answer: 2,
    explain: 'Tanpa <code>key</code> (atau dengan <code>:key="index"</code>), Vue memakai posisi sebagai identitas: saat urutan berubah, patch node lama ke data baru sehingga isinya "menyasar" ke baris lain. <code>key</code> berbasis <code>id</code> membuat identitas mengikuti data, dan <code>v-if</code>/<code>array of object</code> bukan penyebab perpindahan isi.'
  },
  {
    id: 'vu06',
    q: 'Kamu memakai const user = reactive({ nama: \'Andi\' }) lalu mengganti seluruh objek user dengan hasil fetch baru. Beberapa komponen konsumen tetap menampilkan nama lama. Penjelasan paling tepat adalah...',
    options: [
      'Objek hasil fetch tidak reaktif, jadi seluruh pemakaian reactive() harus dihapus',
      'Reaktivitas hanya bekerja untuk nilai primitive sehingga objek wajib dipecah jadi beberapa ref',
      'Semua konsumen harus dipaksa render ulang lewat nextTick setiap kali data berubah',
      'Reaktivitas reactive() melekat pada objek asli, jadi mengganti seluruh referensi tidak terbaca konsumen lama; ref() justru menjaga perubahan lewat .value'
    ],
    answer: 3,
    explain: '<code>reactive()</code> mengembalikan proxy atas objek tertentu; konsumen menyimpan proxy itu, bukan variabelnya — jadi <code>user = {...}</code> (apalagi dengan <code>const</code>) tidak mengubah siapa pun yang sudah terikat. Dengan <code>ref</code>, semua akses melewati <code>user.value</code> sehingga penggantian referensi tetap terdeteksi; alternatif untuk <code>reactive</code> adalah <code>Object.assign(user, dataBaru)</code>.'
  },
  {
    id: 'vu07',
    q: 'Fitur pencarianmu tiba-tiba berhenti memperbarui hasil setelah kamu memindahkan deklarasi const keyword = ref('') ke dalam blok if di dalam setup. Tidak ada error di console. Penyebab teknisnya adalah...',
    options: [
      'Ref yang dibuat di dalam blok kondisional tidak lagi dibaca oleh render aktif, sehingga Vue kehilangan dependensi yang dipantau — state reaktif harus dideklarasikan di scope komponen',
      'Vue tidak mendukung kondisional, semua kode wajib ditulis di luar fungsi setup',
      'Nama keyword bentrok dengan API bawaan Vue sehingga nilainya ditimpa framework',
      'Blok if hanya dieksekusi di server, bukan di browser'
    ],
    answer: 0,
    explain: 'Vue melacak dependensi dengan mencatat ref mana saja yang <b>dibaca</b> selama render. Bila <code>keyword</code> dibentuk atau dibaca di cabang yang tidak aktif, tidak ada hubungan yang tercatat sehingga perubahan berikutnya tidak memicu render ulang. Bukan masalah sintaks kondisional, bukan bentrok nama, dan bukan urusan server.'
  },
  {
    id: 'vu08',
    q: 'Total belanja di keranjangmu dihitung oleh method hitungTotal() yang dipanggil langsung di template. Kamu menyadari fungsi itu dieksekusi ulang pada setiap render, termasuk saat state yang tidak berhubungan berubah. Solusi yang tepat adalah...',
    options: [
      'Memindahkan perhitungan ke dalam event handler supaya hanya berjalan saat tombol diklik',
      'Menggantinya dengan computed — hasilnya di-cache dan hanya dihitung ulang ketika dependensinya berubah',
      'Menyimpan hasilnya ke variabel biasa di dalam watch tanpa ref agar tidak ikut reaktif',
      'Menambahkan v-once pada seluruh halaman agar fungsi hanya dijalankan sekali'
    ],
    answer: 1,
    explain: '<code>computed</code> punya dependency tracking: selama <code>harga</code>/<code>jumlah</code> tidak berubah, hasil cache dipakai ulang tanpa hitung ulang. Method memang fungsi biasa yang dipanggil per render, <code>v-once</code> justru membekukan seluruh halaman, dan menaruh hasil di variabel biasa membuat nilainya mati (tidak reaktif).'
  },
  {
    id: 'vu09',
    q: 'Di komponen pencarian kamu menulis watchEffect(() => { if (aktif) ambilProduk(keyword) }), tetapi efek itu tidak pernah berjalan saat aktif berubah dari false ke true. Perbaikan yang tepat adalah...',
    options: [
      'watchEffect hanya dijalankan sekali, jadi bungkus isinya dengan setInterval agar berulang',
      'Tidak ada perbaikan karena watchEffect memang tidak boleh berisi cabang logika',
      'Simpan hasil pencarian ke objek reactive agar efeknya ikut terpicu otomatis',
      'watchEffect hanya melacak dependensi yang terbaca saat eksekusi pertama; ketika itu aktif bernilai false sehingga aktif tidak dipantau — pindahkan ke watch dengan sumber [aktif, keyword], atau pastikan aktif selalu terbaca'
    ],
    answer: 3,
    explain: 'Dependency <code>watchEffect</code> dibentuk dari apa yang dibaca pada run berjalan; nama di cabang <code>if</code> yang belum aktif tidak pernah dibaca sehingga tidak ikut dipantau (dan <code>keyword</code> di dalam cabang itu juga lolos). <code>watch</code> dengan sumber eksplisit memecahkannya. Interval dan objek <code>reactive</code> tidak menambal pelacakan yang hilang.'
  },
  {
    id: 'vu10',
    q: 'Form pencarianmu memakai @keyup.enter="cari" di dalam elemen form, dan setiap kali pengguna menekan Enter halaman ikut dimuat ulang karena form terkirim. Modif yang harus ditambahkan adalah...',
    options: [
      '.self pada elemen form agar hanya input itu yang menerima event',
      '.prevent pada event submit (atau panggil e.preventDefault() di handler) sehingga pengiriman bawaan browser tidak pernah terjadi',
      '.stop pada tombol submit agar event tidak merambat ke induk',
      '.once pada form agar form hanya boleh dikirim sekali seumur aplikasi'
    ],
    answer: 1,
    explain: 'Enter di input bawaan memicu <code>submit</code> form; <code>.prevent</code> adalah singkatan <code>preventDefault()</code> sehingga reload batal dan hanya handler kamu yang jalan. <code>.stop</code> menghentikan <b>propagasi</b> (bukan aksi bawaan), <code>.self</code> memfilter target, dan <code>.once</code> hanya membatasi jumlah eksekusi.'
  },
  {
    id: 'vu11',
    q: 'Input harga produk memakai <input v-model="harga">. Saat disimpan ke API, nilainya ternyata string "120000" sehingga perhitungan diskon (diskon = harga * 0.1) berantakan. Penanganan paling tepat adalah...',
    options: [
      'Mengubah state menjadi reactive() karena objek reaktif otomatis mengonversi string menjadi number',
      'Menambahkan modifier .trim saja, sebab trim mengubah segala input menjadi angka',
      'Memakai v-model.number agar input yang dapat diparse sebagai angka dikirim sebagai number, lengkap dengan validasi untuk nilai yang tidak valid',
      'Memanggil parseInt langsung di template setiap kali harga ditampilkan'
    ],
    answer: 2,
    explain: '<code>.number</code> memakai <code>parseFloat</code> dan hanya menerima hasilnya bila benar-benar angka; bila tidak, nilai mentah tetap disimpan — untuk itu tetap perlu validasi form. <code>.trim</code> hanya memotong spasi, <code>reactive()</code> bukan konverter tipe, dan parsing di template membuat logika tercecer serta tetap menyimpan string di state.'
  },
  {
    id: 'vu12',
    q: 'Form preferensi kamu memakai beberapa checkbox dengan v-model terhadap array interests. Setelah mencentang kotak kedua, array-nya berisi kombinasi angka dan boolean sehingga logika "sudah dipilih" rusak. Bagian yang keliru adalah...',
    options: [
      'Checkbox butuh value eksplisit, jadi seharusnya v-model="interests" value="Vue" — tanpa atribut value, Vue memakai true/false',
      'Array tidak boleh dipakai untuk v-model checkbox, wajib memakai objek',
      'Checkbox harus dipasangi modifier .number agar nilainya tidak berupa boolean',
      'Urutan checkbox harus dibalik agar Vue mampu membaca atribut value'
    ],
    answer: 0,
    explain: 'V-model checkbox mengumpulkan <code>value</code> setiap kotak ke dalam array; ketika <code>value</code> tidak ada, Vue memakai <code>true</code>/<code>false</code> sebagai gantinya sehingga isinya campur. Bukan larangan array, bukan urusan <code>.number</code>, dan bukan soal urutan.'
  },
  {
    id: 'vu13',
    q: 'Di Todo App, sisa tugas dan hasil filter disimpan pada reactive terpisah yang diperbarui manual di tiga method berbeda. Setelah satu judul diedit, angka sisa sering tidak sinkron. Desain yang lebih baik adalah...',
    options: [
      'Membuat satu reactive lagi khusus penampung selisih agar mudah diperbaiki bila muncul bug',
      'Menyimpan hasil filter ke localStorage setiap kali berubah supaya selalu sama',
      'Menggabungkan seluruh operasi ke dalam satu method raksasa sehingga tidak ada titik sinkronisasi',
      'Menyimpan satu sumber data berupa daftar todo, lalu menghitung sisa dan hasil filter sebagai derived state lewat computed'
    ],
    answer: 3,
    explain: 'Data turunan sebaiknya <b>diturunkan</b>, bukan disalin: dengan satu sumber kebenaran, menambah/mengubah/menghapus todo otomatis memperbarui <code>sisa</code> dan <code>filter</code> lewat <code>computed</code>. Menyimpan duplikat berarti setiap tulis harus diperbarui di banyak tempat — itu akar bug tidak sinkronnya.'
  },
  {
    id: 'vu14',
    q: 'Komponen ProductCard menerima prop product, lalu di template kamu menulis product.stock-- saat tombol kurang diklik. Parent tidak pernah tahu stok berubah. Pelanggaran beserta perbaikannya adalah...',
    options: [
      'Itu melanggar one-way data flow — child tidak boleh memutasi props; kirim perubahan lewat emit agar parent yang memperbarui state-nya',
      'Tidak ada masalah selama mutasinya dilakukan di dalam method komponen, bukan langsung di template',
      'Solusinya menduplikasi props ke variabel biasa lalu mengubah salinan itu diam-diam',
      'Solusinya mengganti props dengan provide/inject agar child bisa menulis balik ke parent'
    ],
    answer: 0,
    explain: 'Props mengalir satu arah (parent → child), sehingga mutasi di child membuat data parent tidak lagi menjadi sumber kebenaran. Pola yang benar: child <code>emit("kurangStok", id)</code>, parent memperbarui produk, dan perubahan mengalir kembali. Duplikasi lokal menyembunyikan masalah, <code>provide/inject</code> tetap arah baca, dan pemindahan ke metode tidak mengubah apapun.'
  },
  {
    id: 'vu15',
    q: 'Prop count kamu tulis sebagai { default: 0 } tanpa tipe. Ketika parent mengirim count="10" berupa string, hasil penjumlahan mendadak menjadi string. Penulisan props yang benar adalah...',
    options: [
      'count: [Number, String] agar segala jenis input diterima apa adanya tanpa perlu tipe',
      '{ type: Number, default: 0 } — tipe dideklarasikan sehingga Vue memberi warning saat parent mengirim string, dan default dipakai ketika prop tidak dikirim',
      'count: Number tanpa default, sebab adanya default membuat validasi tipe tidak jalan',
      'Mendeklarasikan tipenya pada variabel di dalam setup(), bukan pada opsi props'
    ],
    answer: 1,
    explain: 'Deklarasi <code>type</code> membuat Vue memvalidasi nilai yang masuk (dan memberi peringatan di dev), <code>default</code> mengisi saat prop tidak dikirim. Menerima <code>[Number, String]</code> justru melegalkan input string yang tadi merusak perhitungan; default tidak mematikan validasi; tipa tidak dideklarasikan di dalam <code>setup()</code>.'
  },
  {
    id: 'vu16',
    q: 'Komponen UserForm kamu pasang dengan @submit="simpan" dan di dalamnya memanggil emit("submit", payload), tetapi log di parent tidak pernah muncul. Penyebab paling mungkin beserta langkah verifikasinya adalah...',
    options: [
      'Nama event tidak boleh memakai tanda hubung, jadi ganti semuanya menjadi onSubmit',
      'Payload berupa objek otomatis dibuang oleh Vue sehingga data harus dikirim lewat query',
      'Nama yang di-emit dan yang didengarkan tidak cocok — cocokkan keduanya persis, lalu daftarkan lewat defineEmits([\'submit\']) agar event terdokumentasi dan tidak jatuh ke attrs',
      'Emit hanya berfungsi bila komponen didaftarkan secara global di main.js'
    ],
    answer: 2,
    explain: 'Vue tidak mencocokkan nama secara longgar: <code>emit("submit")</code> hanya terdeteksi oleh <code>@submit</code>. Mendeklarasikan <code>defineEmits([\'submit\'])</code> membuat <code>emit</code> tersedia di <code><script setup></code> sekaligus menandai event itu untuk Devtools; event yang tidak dikenal akan jatuh ke <code>attrs</code>. Tidak ada aturan larangan tanda hubung maupun pembuangan payload objek.'
  },
  {
    id: 'vu17',
    q: 'Kamu membuat komponen AppCard dan ingin parent dapat mengisi bagian header, body, dan footer secara terpisah, termasuk tombol aksi di footer. Fitur Vue yang tepat adalah...',
    options: [
      'Tiga prop string sehingga parent mengirim segala markup lewat v-html',
      'Tiga event emit agar parent mengirim konten kembali ke child setelah render',
      'Slot bernama (named slots) — <slot name="header">, <slot name="footer">, dan slot default untuk body, diisi parent lewat template #header dan #footer',
      'Satu prop berisi seluruh markup halaman agar child tinggal merendernya'
    ],
    answer: 2,
    explain: 'Slot adalah celah konten di template child yang diisi oleh parent; slot tanpa nama adalah <i>default slot</i>, sedangkan <code>name="header"</code> diisi dengan <code><template #header></code>. Bila isi footer butuh data child, gunakan <i>scoped slot</i>. Props string memaksa parent mengirim HTML mentah (risiko XSS), dan emit adalah jalur data biasa, bukan konten template.'
  },
  {
    id: 'vu18',
    q: 'Pohon komponenmu dalam: App → Layout → Sidebar → Menu → MenuItem, dan tema harus diteruskan lewat 4 lapis props hanya agar MenuItem bisa membaca warna. Cara paling tepat adalah...',
    options: [
      'provide("theme", tema) di komponen luar dan inject("theme") di MenuItem, sehingga lapisan di antaranya tidak perlu tahu-menahu soal tema',
      'Meneruskan tema lewat emit di setiap lapis agar tidak ada props yang menumpuk',
      'Menaruh tema pada window.theme agar semua komponen bisa membacanya kapan saja',
      'Menduplikasi state tema di tiap komponen lalu menyinkronkannya lewat localStorage'
    ],
    answer: 0,
    explain: '<code>provide/inject</code> memang dibuat untuk data lintas lapis tanpa props drilling; selama yang disediakan berupa <code>ref</code>, sifat reaktifnya ikut terbawa. Emit tetap butuh perantara, <code>window</code> tidak reaktif, dan duplikasi + sinkronisasi manual justru memperbanyak sumber kebenaran.'
  },
  {
    id: 'vu19',
    q: 'Kamu memakai <script setup> tetapi masih menulis export default { ... } di dalamnya dan memanggil defineProps tanpa import. Konsol build menolak. Praktik yang benar pada <script setup> adalah...',
    options: [
      'Tetap memakai export default karena Vue selalu membutuhkan default export di setiap berkas .vue',
      'Mengembalikan objek dari fungsi setup() di dalam blok <script setup>',
      'Menghapus <script setup> dan kembali ke Options API sepenuhnya agar tidak ada aturan baru',
      'Cukup tulis deklarasi top-level (ref, fungsi) yang otomatis terpakai di template, dan gunakan compiler macros defineProps/defineEmits tanpa import serta tanpa export default'
    ],
    answer: 3,
    explain: '<code><script setup></code> berarti seluruh deklarasi top-level otomatis menjadi bagian dari komponen — karena itu <code>export default</code> tidak diperlukan dan justru dilarang oleh compiler. <code>defineProps</code>, <code>defineEmits</code>, <code>defineModel</code>, dan <code>defineExpose</code> adalah <i>compiler macros</i>: cukup dipanggil, tidak perlu diimpor, dan hanya berfungsi di dalam blok setup.'
  },
  {
    id: 'vu20',
    q: 'Composable useCart() kamu mengembalikan { total: 100 } berupa angka biasa. Di komponen pemakai, total tidak pernah berubah walau item keranjang bertambah. Syarat kontrak composable yang benar adalah...',
    options: [
      'Menyimpan state di variabel modul agar semua pemanggil memakai angka yang sama',
      'State yang dibagikan harus berupa ref/reactive sehingga konsumen tetap menyaksikan perubahannya, bukan nilai yang sudah dihitung sekali',
      'Composable wajib mengembalikan Promise agar hasilnya bisa berubah',
      'Konsumen wajib memanggil composable dua kali agar state-nya terbentuk'
    ],
    answer: 1,
    explain: 'Kontrak <code>useXxx()</code>: ia men <i>return</i> <code>ref</code>/<code>computed</code> (atau objek reaktif) yang dibaca dari dalamnya. Angka biasa sudah terpotong dari dependency tracking sehingga template tidak pernah tahu nilainya berubah. Variabel modul malah membuat semua instance berbagi satu state (bukan kontrak, melainkan bahan bug), dan pemanggilan ganda/async tidak menambah reaktivitas apa pun.'
  },
  {
    id: 'vu21',
    q: 'Composable useToggle() kamu menyimpan state aktif pada variabel di luar fungsi useToggle(). Setelah dipakai di dua komponen, keduanya ikut menyala dan mati bersamaan. Penyebab beserta perbaikannya adalah...',
    options: [
      'State memang wajib global; perbaikannya menambahkan penanda agar komponen kedua tidak pernah aktif',
      'State dideklarasikan di luar fungsi sehingga dibagi semua pemanggil; pindahkan deklarasinya ke dalam useToggle() agar tiap instance punya salinan sendiri',
      'Karena dipanggil dua kali, composable harus diberi nama berbeda seperti useToggle2',
      'Solusinya hanya memanggil useToggle() sekali di App.vue lalu meneruskannya ke bawah lewat props'
    ],
    answer: 1,
    explain: 'Fungsi composable dieksekusi tiap kali dipanggil: deklarasi <code>ref</code> yang ada di dalamnya otomatis membuat state baru per instance. Bila diletakkan di scope modul, seluruh pemanggil menunjuk ke ref yang sama sehingga efeknya bocor antar komponen. Nama fungsi dan jumlah pemanggilan tidak berpengaruh pada ini.'
  },
  {
    id: 'vu22',
    q: 'Komponen LiveClock menjalankan setInterval dan memasang window listener scroll. Setelah tab dibuka-tutup ratusan kali, Devtools menunjukkan listener dan timer menumpuk. Perbaikan yang tepat adalah...',
    options: [
      'Memindahkan setInterval ke luar komponen agar hanya dibuat sekali selamanya',
      'Memanggil clearInterval di dalam onMounted sehingga timer langsung berhenti setelah siap',
      'Membersihkan di hook bongkar: simpan id interval pada onMounted, lalu di onUnmounted jalankan clearInterval dan removeEventListener yang bersesuaian',
      'Menonaktifkan Devtools di produksi karena penumpukan hanya terjadi saat development'
    ],
    answer: 2,
    explain: 'Apa pun yang dipasang saat komponen hidup (timer, listener, subscription, watcher eksternal) wajib dibatalkan saat komponen dibongkar, biasanya lewat fungsi pembersih yang dikembalikan dari composable. <code>clearInterval</code> di <code>onMounted</code> justru mematikan timer yang baru dibuat, dan memindahkannya ke modul hanya menunda masalah.'
  },
  {
    id: 'vu23',
    q: 'Tombol "Fokuskan" kamu tulis begitu: dialog.value = true; lalu langsung input.value.focus(). Yang muncul adalah error null. Urutan penanganan yang benar adalah...',
    options: [
      'Elemen baru baru dirender setelah perubahan state diproses, jadi tunggu dengan await nextTick() (atau lakukan setelah kondisi elemen benar-benar ada) sebelum memanggil focus()',
      'Ganti nama ref menjadi nama lain agar Vue lebih mudah menemukan elemennya',
      'Pakai document.querySelector sebagai gantinya agar tidak memerlukan template ref',
      'Tambahkan kata async pada nama ref supaya ia bisa dipanggil langsung'
    ],
    answer: 0,
    explain: 'Perubahan <code>ref</code> hanya memicu render ulang pada <i>microtask</i> berikutnya, jadi <code>input.value</code> masih <code>null</code> saat baris itu dijalankan. <code>await nextTick()</code> menunggu patch DOM selesai. <code>document.querySelector</code> akan menemui situasi yang sama (elemennya belum ada) dan menamai ulang ref tidak mengubah waktu render.'
  },
  {
    id: 'vu24',
    q: 'Halaman detail produkmu memakai path /product/:id. Kamu ingin menambahkan pilihan kategori dan urutan pengurutan tanpa mengubah identitas produk yang sedang dibuka. Struktur URL yang tepat adalah...',
    options: [
      'Semuanya menjadi query, mis. /product?kategori=baju&id=123 agar penulisannya paling pendek',
      'Semuanya menjadi params baru: /product/:id/:kategori/:urutan supaya URL selalu rapi',
      'Keduanya disimpan di Pinia saja sehingga URL tidak memerlukan parameter apa pun',
      'Id tetap sebagai params (/product/123) karena itu identitas resource, sedangkan opsi seperti kategori dan urutan dikirim sebagai query (/product/123?kategori=baju&urutan=termurah)'
    ],
    answer: 3,
    explain: 'Params membentuk <b>identitas</b> resource (dipakai <code>route.params.id</code>), query membentuk <b>opsi tampilan</b> yang boleh berubah tanpa mengganti halaman (dan tetap bisa dibagikan lewat URL). Menjejalkan semuanya ke params membuat tiap kombinasi jadi route baru, sedangkan menyimpan di Pinia membuat tautan tidak dapat dibagikan.'
  },
  {
    id: 'vu25',
    q: 'Setelah di-deploy, membuka URL yang tidak dikenal menampilkan halaman kosong. Di sisi lain, seluruh page diimpor penuh di router sehingga bundle awal membengkak. Dua perbaikan yang tepat adalah...',
    options: [
      'Daftarkan route catch-all { path: "/:pathMatch(.*)*", component: NotFound } untuk 404, dan muat page berat secara lazy lewat component: () => import("./pages/Report.vue")',
      'Ganti createWebHistory dengan mengganti sendiri handler onpopstate agar URL aneh otomatis dialihkan',
      'Impor semua page secara statis di berkas router supaya setiap route otomatis dikenali tanpa konfigurasi',
      'Tambahkan tag meta robots agar URL yang tidak dikenal otomatis dialihkan oleh browser'
    ],
    answer: 0,
    explain: 'Mode history tidak membuat fallback apa pun: 404 harus dideklarasikan sebagai route penangkap, dan untuk file di belakang server perlu <i>SPA fallback</i> (mis. <code>try_files</code> di nginx). Import dinamis memecah tiap page ke chunk sendiri sehingga hanya diunduh saat route dibuka; import statis justru menggabungkan semuanya ke bundle awal.'
  },
  {
    id: 'vu26',
    q: 'Halaman dashboard kamu punya sidebar (Statistik, Pengguna, Pengaturan). Saat ini kamu membuat tiga route terpisah yang masing-masing menyalin kode sidebar, sehingga sidebar berkedip setiap berpindah tab. Struktur Vue Router yang tepat adalah...',
    options: [
      'Membuat tiga komponen raksasa yang masing-masing berisi sidebar dan navbar sendiri-sendiri',
      'Memakai v-if di App.vue untuk memilih satu layout berdasarkan nilai $route.path',
      'Menyimpan halaman aktif di Pinia lalu merendernya sendiri tanpa RouterView',
      'Route bersarang: parent /dashboard berisi RouterView kedua untuk layout/sidebar, dan children (stats, users, settings) dirender di RouterView bersarang di dalamnya'
    ],
    answer: 3,
    explain: 'Route bersarang membuat induk bertanggung jawab atas shell (sidebar) sementara anak mengisi slot di dalamnya — state induk tidak dibongkar tiap ganti tab. <code>v-if</code> pada <code>$route.path</code> menulis ulang router secara manual, tanpa <code>RouterView</code> komponen route tidak pernah dirender, dan menyalin layout menggandakan kode.'
  },
  {
    id: 'vu27',
    q: 'Halaman /admin dilindungi router.beforeEach yang memeriksa token lalu mengarahkan ke /login. Nyatanya pengguna tanpa token tetap sempat melihat layar kosong berisi error API 401. Perbaikan paling tepat adalah...',
    options: [
      'Memindahkan pemeriksaan login ke dalam komponen admin saja karena guard terlalu cepat berjalan',
      'Memastikan guard benar-benar menilai token (termasuk kedaluwarsa) lalu menolak navigasi lebih dulu, dan mengarahkan ke /login?redirect=/admin agar pengguna kembali ke halaman asal setelah masuk',
      'Menambahkan v-if="!token" pada template admin agar isinya tidak terlihat oleh pengguna',
      'Menghapus guard karena error API sudah cukup memberi tahu pengguna'
    ],
    answer: 1,
    explain: 'Guard yang benar menghentikan navigasi <b>sebelum</b> komponen target dirender, sehingga layar admin tidak pernah sempat tampil; nilai kembali ke halaman asal disimpan lewat query redirect. Membaca <code>route.meta.requiresAuth</code> menambah deklarasi per route, menyembunyikan isi dengan <code>v-if</code> hanya menutup tampilan, dan menghapus guard membiarkan halaman terbuka bebas.'
  },
  {
    id: 'vu28',
    q: 'Di setup store Pinia kamu menulis totalBelanja sebagai fungsi biasa, lalu beberapa komponen memanggilnya berulang dan hasilnya tidak selalu sinkron dengan state keranjang. Cara Pinia yang tepat untuk derived state adalah...',
    options: [
      'Menaruh total pada variabel global di berkas store agar semua komponen membaca angka yang sama',
      'Menyimpan total sebagai state lalu memperbaruinya secara manual di setiap action',
      'Mendeklarasikannya sebagai computed di dalam setup store sehingga nilainya dihitung otomatis dari state lain',
      'Menjadikannya action agar total bisa dipanggil langsung dari template'
    ],
    answer: 2,
    explain: 'Di setup store, <code>computed(() => ...)</code> menempati peran getter: nilai diturunkan dari state dan selalu sinkron. State manual yang diperbarui di banyak action adalah resep lupa memperbarui; action dipanggil untuk <b>mengubah</b> state, bukan membaca hasil hitungan; variabel modul bukan bagian dari store.'
  },
  {
    id: 'vu29',
    q: 'Di komponen kamu menulis const { count, double } = useCounterStore(). Saat count++ dijalankan muncul error, sementara double tidak pernah ikut berubah walau state bertambah. Solusi yang benar adalah...',
    options: [
      'Membungkus hasil destructuring dengan reactive() agar keduanya kembali reaktif',
      'Mengganti nama state di store menjadi berawalan ref agar langsung dikenali',
      'Mengimpor store tersebut dari berkas .vue lain agar getter otomatis ikut terhitung',
      'Membaca lewat storeToRefs(store) agar state dan getter menjadi ref reaktif, lalu mutasi dilakukan lewat action atau store.count++ — destructuring biasa hanya mengambil nilai sekali baca'
    ],
    answer: 3,
    explain: 'Objek store Proxy mengizinkan akses langsung, tetapi mendestrukturisasi memecah keterkaitan: <code>count</code> menjadi angka hasil baca saat itu (sehingga <code>++</code> tidak sah) dan <code>double</code> menjadi nilai mati. <code>storeToRefs</code> mengubah state/getter menjadi <code>ref</code> sehingga tetap reaktif, sementara mutasi tetap lewat store agar Devtools mencatat aksinya.'
  },
  {
    id: 'vu30',
    q: 'Keranjang belanja di aplikasimu harus bertahan setelah refresh, tetapi token login tidak boleh tersimpan di localStorage karena bisa dibaca skrip. Keputusan yang tepat adalah...',
    options: [
      'Menyimpan seluruh isi store (termasuk token) ke localStorage agar tidak ada data yang hilang',
      'Persist secara selektif: hanya slice cart lewat plugin persist atau penulisan manual per field, sementara token mengikuti strategi keamanan tersendiri (mis. cookie HttpOnly) — bukan seluruh store sekaligus',
      'Tidak menyimpan apa pun sama sekali karena localStorage selalu dilarang untuk semua data',
      'Menyimpan token bersama cart di localStorage karena keduanya sama-sama data pengguna'
    ],
    answer: 1,
    explain: 'Persist penuh ikut menaruh data sensitif dan membuat state lama bangkit saat aplikasi dibuka. Cart (harga, id, jumlah) aman disimpan terpisah, sedangkan token lebih aman pada cookie <code>HttpOnly</code> yang tidak terjangkau JavaScript. Larangan bukan pada <code>localStorage</code>-nya, melainkan pada <b>jenis data</b> yang disimpan di sana.'
  },
  {
    id: 'vu31',
    q: 'Halaman daftar produkmu hanya menampilkan spinner selama fetch lalu memunculkan daftar bila panjangnya lebih dari nol. Saat API sukses dengan hasil kosong, layar justru putih tanpa keterangan sama sekali. Struktur state UI yang lengkap adalah...',
    options: [
      'Cukup menampilkan loading saja, sebab daftar kosong berarti memang tidak ada yang perlu ditampilkan',
      'Menganggap status 404 sebagai data kosong sehingga error dan empty digabung menjadi satu kondisi',
      'Empat state eksklusif: loading, error (dengan tombol coba lagi), data kosong (empty state + ajakan), dan data tersedia — masing-masing dipisahkan oleh kondisi yang saling menutup',
      'Mengisi array dengan data dummy agar halaman tidak pernah terlihat kosong'
    ],
    answer: 2,
    explain: 'Keempat kondisi berbeda maknanya: <i>loading</i> = permintaan berjalan, <i>error</i> = gagal (butuh aksi ulang), <i>empty</i> = berhasil tetapi tidak ada data (butuh pesan/pencarian), <i>data</i> = ada yang dirender. Menggabungkan 404 dengan empty membuat pengguna salah menafsirkan kegagalan server, dan data dummy menyembunyikan kondisi nyata.'
  },
  {
    id: 'vu32',
    q: 'Ketik "ab" lalu "abc" di kolom pencarian; respons untuk "ab" tiba paling akhir sehingga daftar menampilkan hasil yang salah. Perbaikan paling tepat adalah...',
    options: [
      'Simpan AbortController terakhir, jalankan controller.abort() sebelum request baru, dan tambahkan debounce agar tidak ada request tiap ketukan',
      'Memberi await pada setiap pemanggilan fetch agar respons tidak pernah saling menimpa',
      'Memperpendek jumlah karakter minimal pencarian sehingga request lebih sedikit',
      'Memindahkan pencarian ke onUnmounted agar berjalan setelah input selesai diketik'
    ],
    answer: 0,
    explain: 'Ini <b>race condition</b>: respons lama menulis di atas respons baru. <code>AbortController</code> membatalkan request sebelumnya sehingga hanya yang terbaru boleh menulis state, dan <code>debounce</code> menunda request sampai ketikan benar-benar selesai. <code>await</code> tidak menjamin urutan antar pemanggilan, dan memperpendek query bukan solusi arsitektur.'
  },
  {
    id: 'vu33',
    q: 'Setelah sesi berakhir, aplikasi CRUD kamu menampilkan layar kosong untuk semua endpoint dengan status 401, dan tiap komponen menangani kasus ini dengan cara berbeda. Penanganan yang tepat adalah...',
    options: [
      'Mengabaikan status respons dan tetap merender data apa adanya',
      'Mengulang request terus-menerus sampai server akhirnya membalas 200',
      'Menangani 401 di satu titik (interceptor Axios atau pembungkus fetch): arahkan ke halaman login dan hentikan request lanjutan, sementara 403 ditampilkan sebagai error "tidak berwenang"',
      'Menganggap 401 sebagai data kosong sehingga pengguna melihat empty state'
    ],
    answer: 2,
    explain: 'Membungkus semua panggilan pada satu tempat membuat kebijakan sesi konsisten dan komponen tetap fokus pada UI. <b>401</b> = belum/tidak terautentikasi (perlu login ulang), <b>403</b> = sudah login tetapi tidak berizin — keduanya bukan data kosong. Retry tanpa batas justru membanjiri server dan menutupi kedaluwarsa token.'
  },
  {
    id: 'vu34',
    q: 'Halaman laporan memuat pustaka chart sekitar 400 kB dan tidak boleh menghambat halaman awal; di sisi lain, panel tab harus tetap menyimpan state ketika pengguna berpindah dan kembali. Kombinasi fitur yang tepat adalah...',
    options: [
      'Mengimpor chart di App.vue agar dimuat sekali untuk semua halaman, sementara state tab disimpan pada variabel global modul',
      'Membungkus chart dengan defineAsyncComponent (lengkap dengan opsi loading dan error) agar terpisah ke chunk sendiri, dan memakai <KeepAlive> pada panel yang perlu menyimpan state antar kunjungan',
      'Mengganti seluruh aplikasi ke mode hash sehingga semua halaman dimuat di belakang layar',
      'Memakai v-show pada semua halaman supaya tidak pernah ada yang dimuat ulang'
    ],
    answer: 1,
    explain: 'Komponen asinkron menunda pemuatan sampai dibutuhkan sehingga chart tidak masuk bundle awal, dan <code><Suspense></code> menyediakan fallback saat masih dimuat. <code><KeepAlive></code> menahan instance komponen agar state tidak hilang, sedangkan <code>v-show</code> tetap merender semuanya dan variabel modul tidak punya hubungan dengan siklus komponen.'
  },
  {
    id: 'vu35',
    q: 'Modal dan toast kamu render di dalam komponen yang kadang terpotong oleh overflow: hidden pada induknya. Lebih parah, satu error di komponen anak membuat seluruh aplikasi jadi layar kosong. Dua fitur yang menyelesaikan keduanya adalah...',
    options: [
      'Memberi z-index besar pada modal karena masalahnya murni tumpuk-tumpukan elemen',
      'Membungkus seluruh aplikasi dengan try/catch di berkas App.vue saja',
      'Menggabungkan semua halaman menjadi satu komponen besar agar struktur lebih sederhana',
      '<Teleport to="body"> agar modal/toast keluar dari kontainer induk, dan onErrorCaptured di komponen tingkat atas untuk menangkap error turunan lalu menampilkan fallback, bukan layar kosong'
    ],
    answer: 3,
    explain: '<code><Teleport></code> merender node ke target DOM lain (biasanya <code>body</code>) sehingga tidak lagi terikat <code>overflow</code>/z-index induk. <code>onErrorCaptured</code> bekerja seperti <i>error boundary</i> pada rantai komponen; tanpanya, error saat render merambat ke atas dan menjatuhkan pohon. Z-index tidak mengubah tempat node berada di DOM.'
  },
  {
    id: 'vu36',
    q: 'Saat panel baru dibuka, panel lama masih terlihat sehingga keduanya menumpuk selama animasi. Kamu ingin pergantian yang rapi, satu elemen pada satu waktu. Penyetelan yang tepat adalah...',
    options: [
      'Menambahkan mode="out-in" pada <Transition> sehingga elemen lama selesai menjalani animasi leave sebelum elemen baru mulai masuk',
      'Mengatur durasi animasi menjadi 0 detik agar elemen tidak sempat menumpuk',
      'Menghapus kelas leave sehingga elemen langsung hilang tanpa animasi sama sekali',
      'Membungkus tiap panel dengan <TransitionGroup> agar urutan elemennya dijaga Vue'
    ],
    answer: 0,
    explain: 'Default <code><Transition></code> adalah mode <code>in-out</code>: elemen baru masuk sambil yang lama masih keluar sehingga terjadi tumpang tindih. <code>mode="out-in"</code> menunggu leave selesai baru enter dimulai. Durasi nol dan menghapus kelas justu menghilangkan efeknya, dan <code><TransitionGroup></code> adalah untuk <b>daftar</b> yang elemennya tampil bersamaan, bukan pertukaran satu panel.'
  },
  {
    id: 'vu37',
    q: 'Tabel berisi 10.000 baris merender lambat setiap kali satu sel diedit, dan key unik sudah kamu pasang. Optimasi berikut yang paling relevan untuk daftar sebesar itu adalah...',
    options: [
      'Menambahkan v-memo berbasis id baris agar baris yang tidak berubah dilewati, digabungkan virtual scrolling untuk baris di luar layar, serta shallowRef agar objek besar tidak ditraversals oleh reaktivitas',
      'Menghapus reaktivitas sepenuhnya dengan menulis hasil render ke innerHTML',
      'Mengganti key unik dengan index agar perhitungan key lebih ringan',
      'Membuat satu computed baru untuk setiap sel agar hasilnya saling di-cache'
    ],
    answer: 0,
    explain: 'Key unik mencegah salah pencocokan, tetapi <b>bukan</b> pemangkas jumlah render. <code>v-memo</code> melewatkan patch baris yang memorinya tidak berubah, virtual scrolling membuang baris di luar viewport dari DOM, dan <code>shallowRef</code> menghindari traversals reaktif atas 10.000 objek. <code>innerHTML</code> memutus binding Vue, key berbasis index memperburuk re-render, dan ribuan computed justru menambah overhead.'
  },
  {
    id: 'vu38',
    q: 'Kamu ingin menguji bahwa tombol benar-benar memancarkan event yang diharapkan dan memastikan fetch di dalam komponen tidak menyentuh jaringan sungguhan. Cara paling tepat adalah...',
    options: [
      'Menjalankan npm run dev lalu mengklik tombol secara manual sekali setiap kali kode berubah',
      'Menulis snapshot HTML saja sehingga perilaku event tidak perlu diuji terpisah',
      'Memakai Vitest bersama Vue Test Utils: mount komponen, pantau event lewat spies (vi.fn()) pada listener, dan mock fetch/modul service supaya test tidak pernah menghubungi jaringan',
      'Mengganti nama berkas test agar terbaca oleh ESLint'
    ],
    answer: 2,
    explain: 'Vue Test Utils menyediakan <code>mount()</code>, <code>emitted()</code>, serta <code>setValue()</code>/<code>trigger()</code> untuk interaksi DOM; Vitest menyediakan <code>vi.fn()</code>, <code>vi.mock()</code>, dan mock timer. Uji manual tidak terulang otomatis, snapshot hanya menangkap markup (bukan perilaku), dan penamaan berkas tidak mengubah cara runner menemukan test.'
  },
  {
    id: 'vu39',
    q: 'Kamu menulis API_SECRET = rahasia di .env lalu memakainya di komponen lewat import.meta.env.API_SECRET; build sukses tetapi nilainya kosong di browser. Fakta yang perlu dipahami adalah...',
    options: [
      'Seluruh isi .env ikut dibundel dan hanya dibaca sekali saat build sehingga otomatis aman',
      'Tanpa prefix VITE_ nilainya undefined di klien; memberi prefix pun tetap membuatnya terlihat di JS hasil build — untuk produksi baca alamat lewat import.meta.env.VITE_API_BASE, sedangkan rahasia disimpan di sisi server',
      'Cukup mengganti berkas menjadi .env.production maka nilainya otomatis ter-encrypt',
      'Nilai .env hanya boleh dibaca pada waktu build, jadi prefix VITE_ tidak diperlukan sama sekali'
    ],
    answer: 1,
    explain: 'Vite hanya mengekspos variabel berprefix <code>VITE_</code> ke bundel klien; tanpa prefix nilainya memang <code>undefined</code>. Namun begitu diberi prefix, nilainya ikut ter-embed dan bisa dibaca siapa pun di Network/Source — karena itu rahasia tidak boleh memakai prefix dan harus dijaga di server. <code>.env.production</code> hanya menentukan <b>kapan</b> file dipakai, bukan mengenkripsinya.'
  },
  {
    id: 'vu40',
    q: 'Proyek Admin Dashboard kamu sudah bisa CRUD dan tampil rapi di lokal, tetapi belum ada satupun test, error tampil sebagai layar kosong, dan hasil pencarian yang kosong tidak memberi keterangan. Berdasarkan checklist rilis, langkah yang tepat adalah...',
    options: [
      'Langsung di-deploy karena fitur utama sudah berjalan, sisanya menyusul tanpa batas waktu',
      'Menghapus state loading dan error agar tampilan selalu terlihat bersih saat demo',
      'Menambahkan fitur baru terlebih dahulu agar aplikasi terlihat lebih lengkap dari kompetitor',
      'Melengkapi keempat state UI (loading, error, empty, data), menambahkan uji unit untuk komponen dan store kritis, memastikan guard route serta penanganan 401 bekerja, lalu build produksi dan memeriksa bundle sebelum rilis'
    ],
    answer: 3,
    explain: 'Checklist rilis menuntut ketahanan, bukan jumlah fitur: state UI yang utuh membuat kegagalan terbaca, test melindungi perilaku saat kode berubah, guard dan 401 menutup celah sesi, serta build produksi memastikan yang dikirim ke pengguna adalah yang memang diuji. Menyembunyikan error justru menyembunyikan masalah, dan fitur baru tanpa fondasi memperbesar utang teknis.'
  }
);
