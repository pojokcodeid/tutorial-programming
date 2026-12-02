/* ============================================================
   Pelajaran Nuxt — 14: State Management dengan useState
   (Roadmap Level 4 — bab Data Fetching & State)
   ============================================================ */
'use strict';

window.NUXT_LESSONS = window.NUXT_LESSONS || [];

window.NUXT_LESSONS.push({
  id: 'state-nuxt',
  title: 'State Management dengan useState',
  chapter: 'Data Fetching & State',
  duration: '20 menit',
  intro: [
    'Aplikasi jarang berhenti pada satu komponen: keranjang belanja dibaca oleh header dan halaman checkout, tema terang-gelap dibaca oleh tombol toolbar dan halaman pengaturan, status login dibaca oleh middleware dan menu pengguna. Di Vue murni kita menjembatani semuanya dengan sebuah <code>ref</code> di komponen induk lalu meneruskannya lewat props — pola yang segera berantakan begitu dua komponen tidak lagi berada dalam satu rantas induk dan anak.',
    '<b><code>useState</code> adalah jawaban Nuxt atas kebutuhan itu</b>: komposabel yang mengembalikan sebuah ref biasa, tetapi nilainya disimpan pada penyimpanan bersama, ikut disertakan dalam payload saat render server, lalu dibaca kembali ketika halaman dihidrasi. Hasilnya, seluruh komponen melihat nilai yang sama tanpa props bertingkat dan tanpa request tambahan.',
    'Pelajaran ini menelusuri pemakaian <code>useState</code> dari yang paling dasar sampai batasnya: kunci yang unik dan konsisten antar berkas, initializer yang wajib berbentuk fungsi, aturan serialisasi JSON yang menentukan nilai apa yang boleh masuk ke state, pola composable <code>useCart()</code>, pemilihan antara state lokal dan global, pemakaian <code>shallowRef</code> dan <code>readonly</code> untuk data besar, larangan menaruh rahasia di state, sampai tanda bahwa sebuah proyek sudah wajar pindah ke Pinia di pelajaran berikutnya.'
  ],
  objectives: [
    'Memakai <code>useState(\'kunci\', () => nilai)</code> sebagai pengganti <code>ref</code> ketika satu nilai harus dibaca oleh beberapa komponen',
    'Menentukan kunci yang unik dan konsisten antar berkas, serta menjelaskan alasan argumen keduanya harus berupa fungsi',
    'Menyeleksi nilai yang aman masuk state sesuai aturan serialisasi JSON dan menggantinya dengan bentuk yang tetap utuh setelah transfer',
    'Membedakan state lokal dari state global, termasuk kapan <code>shallowRef</code>/<code>readonly</code> dipakai dan kapan sebaiknya pindah ke Pinia'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>useState: satu ref, satu rumah untuk seluruh aplikasi</h3><p><code>useState</code> adalah komposabel bawaan Nuxt yang mengembalikan sebuah ref, tetapi nilai ref itu tidak disimpan di dalam komponen. Nilainya menempel pada instance aplikasi yang sedang berjalan, sehingga dua komponen yang sama-sama memanggil <code>useState(\'keranjang\')</code> pada akhirnya memperoleh ref yang benar-benar identik. Menambah item di halaman produk langsung terbaca oleh badge di header, tanpa satu pun props di antaranya.</p><p>Yang membuat <code>useState</code> berbeda dari <code>ref</code> biasa adalah perilakunya pada saat render server. Nuxt menjalankan satu instance aplikasi per permintaan, dan state yang dibuat lewat <code>useState</code> menempel pada instance itu — nilainya diserialisasi ke dalam payload, dikirim bersama HTML, lalu dibaca lagi oleh komponen yang sama saat hidrasi. Karena itu tidak ada data yang tertinggal di server, tidak ada state milik pengunjung satu bocor ke pengunjung lain, dan tidak ada kilatan konten kosong saat halaman dibuka.</p><p>Sebagai peta awal, berikut empat tempat menyimpan state beserta umur hidupnya masing-masing:</p><table><thead><tr><th>Tempat menyimpan</th><th>Umur hidup</th><th>Paling tepat untuk</th></tr></thead><tbody><tr><td><code>ref</code> biasa di komponen</td><td>Selama komponen terpasang</td><td>Nilai yang hanya dipakai komponen itu: isi input, tab aktif, dialog terbuka</td></tr><tr><td><code>ref</code> di <code>app/app.vue</code></td><td>Selama aplikasi berjalan, diteruskan lewat props atau slot</td><td>Dua sampai tiga komponen yang masih saling terhubung secara langsung</td></tr><tr><td><code>useState</code></td><td>Per kunci, dibagikan ke siapa pun</td><td>Data lintas modul: tema, keranjang, pengguna login, preferensi bahasa</td></tr><tr><td>Pinia</td><td>Per store, lengkap dengan getter dan aksi</td><td>State besar dengan banyak aksi dan alur asinkron (pelajaran 15)</td></tr></tbody></table><p>Aturan praktis yang dipakai sepanjang pelajaran ini: <b>mulai dari yang paling lokal, naik satu tingkat hanya ketika ada komponen kedua yang benar-benar membutuhkan nilai yang sama.</b></p>'
    },
    {
      type: 'example',
      title: 'Dua komponen terpisah membagi satu nilai',
      lang: 'vue',
      output: false,
      code: `<!-- app/components/KeranjangBadge.vue -->
<script setup lang="ts">
// kunci sama di komponen mana pun = satu sumber kebenaran
const items = useState('keranjang-items', () => [])
</script>

<template>
  <NuxtLink to="/keranjang">Keranjang ({{ items.length }})</NuxtLink>
</template>

<!-- app/components/PosterProduk.vue — tidak satu induk pun dengan komponen di atas -->
<script setup lang="ts">
const items = useState('keranjang-items', () => [])

function tambah(produk: { id: string; nama: string }) {
  items.value.push({ ...produk, jumlah: 1 })
}
</script>

<template>
  <button @click="tambah({ id: 'p-9', nama: 'Kopi Susu' })">
    Tambah ke keranjang
  </button>
</template>`,
      explain: [
        'Kedua komponen memanggil <code>useState</code> dengan kunci yang sama, sehingga Nuxt menyerahkan ref yang identik — perubahan lewat <code>push</code> langsung mengubah angka badge tanpa event, tanpa provide/inject, dan tanpa event bus.',
        'Initializer <code>() => []</code> hanya dievaluasi ketika kunci itu belum punya nilai; begitu payload dari server mengisi kuncinya, pabrik tidak lagi dipanggil sehingga nilai server yang menang dan tidak ada tulis-menulis ganda saat hidrasi.',
        'Tanpa kunci yang sama persis, kedua komponen justru membuat dua state terpisah yang isinya tidak pernah sinkron — kegagalan ini sangat sunyi karena tidak memunculkan error apa pun.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Kunci yang unik, konsisten, dan initializer yang wajib fungsi</h3><p>Kunci pada <code>useState</code> adalah identitas sebuah nilai di dalam payload. Ia harus dibaca manusia sekaligus dipastikan tidak berbenturan dengan kunci milik modul lain. Pola yang paling aman adalah penamaan bernama domain: <code>tema-aktif</code>, <code>keranjang-items</code>, <code>pengguna-login</code>, <code>filter-katalog</code>. Hindari nama generik seperti <code>state</code>, <code>data</code>, <code>value</code>, atau <code>store</code> — nama itu akan bertabrakan begitu proyek tumbuh, dan tab Payload di Nuxt DevTools akan penuh entri yang tidak bisa dibedakan.</p><p>Dua aturan keras mengikuti kunci itu. <b>Pertama, kunci harus konsisten antar berkas</b>: satu karakter yang salah ketik menghasilkan dua state terpisah, dan karena keduanya valid, tidak ada error yang muncul — hanya data yang diam-diam tidak pernah sinkron. <b>Kedua, satu kunci untuk satu jenis nilai</b>; jangan menaruh objek raksasa berisi banyak bidang di bawah satu kunci hanya karena terasa ringkas, sebab setiap perubahan bagian mana pun akan menyalakan seluruh pemantau yang menempel pada kunci itu.</p><p>Lalu mengapa argumen keduanya harus fungsi? <code>useState(\'tema\', () => \'gelap\')</code> bukan sekadar gaya penulisan. Fungsi pabrik itu dievaluasi <i>sekali</i>, dan hanya ketika kunci belum memiliki nilai. Bila nilai ditulis langsung, objek atau array literal tetap dibangun ulang pada tiap kali fungsi setup komponen berjalan — termasuk pada render server yang diulang tiap permintaan — lalu hasilnya dibuang begitu payload mengambil alih. Selain itu, tanda tangan <code>useState</code> memang menerima fungsi penghasil nilai, sehingga menulis nilai mentah membuat kode bergantung pada perilaku yang tidak dijanjikan API. Fungsi pabrik juga membuka satu kemungkinan berguna: nilai awal boleh dihitung dari <code>useRuntimeConfig()</code> atau dari request yang sedang berjalan, karena ia dieksekusi tepat di server saat kunci pertama dibaca.</p>'
    },
    {
      type: 'example',
      title: 'Composable useCart: satu berkas, seluruh aplikasi',
      lang: 'typescript',
      output: false,
      code: `// app/composables/useCart.ts — auto-import: cukup panggil useCart()
export interface Baris {
  id: string
  nama: string
  harga: number
  jumlah: number
}

export function useCart() {
  // kunci bernama domain agar tidak bentrok dengan modul lain
  const items = useState<Baris[]>('keranjang-items', () => [])

  const totalItem = computed(() =>
    items.value.reduce((jumlah, b) => jumlah + b.jumlah, 0)
  )
  const totalHarga = computed(() =>
    items.value.reduce((jumlah, b) => jumlah + b.harga * b.jumlah, 0)
  )

  function tambah(baru: Omit<Baris, 'jumlah'>) {
    const ada = items.value.find((b) => b.id === baru.id)
    if (ada) ada.jumlah++
    else items.value.push({ ...baru, jumlah: 1 })
  }

  function kurang(id: string) {
    const baris = items.value.find((b) => b.id === id)
    if (!baris) return
    baris.jumlah--
    if (baris.jumlah <= 0) {
      items.value = items.value.filter((b) => b.id !== id)
    }
  }

  function kosongkan() { items.value = [] }

  return { items, totalItem, totalHarga, tambah, kurang, kosongkan }
}`,
      explain: [
        'Composable hanya membungkus <code>useState</code> dan <code>computed</code>; ia tidak membuat state sendiri, sehingga pemanggil di halaman mana pun tetap memperoleh kunci <code>keranjang-items</code> yang sama dan seluruh berkas cukup mengubah satu tempat bila penamaannya perlu diganti.',
        'Aksi ditempatkan berdampingan dengan state karena state tanpa cara memperbarui sering kali berujung pada komponen yang mengubah <code>items.value</code> langsung dari template dan menyulitkan pelacakan asal perubahan.',
        'Kembalian berupa objek berisi ref, bukan objek biasa — selama pemanggil tidak mendestrukturisasi nilai menjadi data mentah, reaktivitas tetap utuh karena ref-nya yang dibagikan.'
      ]
    },
    {
      type: 'text',
      html: '<h3>State dikirim sebagai JSON: apa yang lolos dan apa yang hilang</h3><p>Seluruh isi <code>useState</code> dikirim dari server ke browser sebagai JSON di dalam payload. JSON adalah format data, bukan format objek JavaScript: ia menyimpan angka, teks, boolean, array, dan objek datar — sisanya hilang atau berubah bentuk tanpa peringatan. Inilah sebab paling sering sebuah state tampak berisi di server, lalu tiba di klien dalam keadaan berbeda.</p><table><thead><tr><th>Nilai yang disimpan</th><th>Nasibnya di payload</th><th>Bentuk pengganti yang aman</th></tr></thead><tbody><tr><td><code>string</code>, <code>number</code>, <code>boolean</code></td><td>Utuh, tipe sama</td><td>Tetap dipakai apa adanya</td></tr><tr><td>array dan objek datar</td><td>Utuh, tipe sama</td><td>Struktur sedatar mungkin</td></tr><tr><td><code>new Date()</code></td><td>Menjadi string ISO; di klien tipenya berubah jadi <code>string</code></td><td>Simpan string ISO, tampilkan lewat <code>computed</code> dengan <code>toLocaleString</code></td></tr><tr><td>fungsi atau arrow</td><td>Dibuang senyap, tidak muncul di klien</td><td>Pindahkan ke composable sebagai <code>computed</code> atau aksi</td></tr><tr><td><code>Symbol</code></td><td>Dibuang senyap</td><td>Pakai string biasa sebagai penanda</td></tr><tr><td><code>Map</code> / <code>Set</code></td><td>Menjadi objek datar atau array yang salah isi</td><td>Objek biasa atau array of pairs</td></tr><tr><td>instance kelas</td><td>Menjadi objek datar, prototipe dan metode hilang</td><td>Simpan data mentah, bangun objek kelas saat dipakai</td></tr></tbody></table><p>Perubahan tipe itulah yang memicu <i>hydration mismatch</i>: server mengirim HTML yang dibangun dari sebuah <code>Date</code>, sedangkan klien menghidrasi dengan <code>string</code>, lalu Vue menemukan dua render yang tidak cocok dan melempar peringatan di konsol. Pelajaran 16 membahas akibatnya lebih jauh; cukup diingat bahwa <b>bila sebuah nilai tidak dapat ditulis ulang dengan <code>JSON.stringify</code> tanpa kehilangan makna, nilai itu bukan kandidat baik untuk <code>useState</code></b>.</p>'
    },
    {
      type: 'example',
      title: 'Menyelamatkan tanggal, fungsi, dan class dari serialisasi',
      lang: 'typescript',
      output: false,
      code: `// app/composables/useAcara.ts

// SALAH: tiga jenis nilai yang tidak selamat dari perjalanan payload
const rusak = useState('acara-rusak', () => ({
  mulai: new Date(),                 // tiba di klien sebagai string ISO
  format: () => 'id-ID',             // dibuang, tidak pernah ada di klien
  penanda: Symbol('penting'),        // dibuang tanpa bekas
  rincian: new Map([['ruang', 1]])   // berubah jadi objek kosong
}))

// BENAR: simpan hanya data mentah, lalu olah saat dipakai
const acara = useState('acara', () => ({
  mulaiIso: '',
  zona: 'Asia/Jakarta',
  label: 'Rapat Tim'
}))

const mulaiTampil = computed(() => {
  const d = new Date(acara.value.mulaiIso)
  if (Number.isNaN(d.getTime())) return 'jadwal belum diisi'
  return d.toLocaleString('id-ID', {
    dateStyle: 'long',
    timeStyle: 'short',
    timeZone: acara.value.zona
  })
})

export function useAcara() {
  return { acara, mulaiTampil }
}`,
      explain: [
        'Bentuk yang salah tetap berjalan mulus selama di server — tidak ada error sama sekali — baru kemudian klien menerima salinan yang sudah terpotong, sehingga bug muncul sebagai nilai <code>undefined</code> atau tipe yang tiba-tiba berbeda.',
        'Tanggal disimpan sebagai teks ISO beserta zonanya, lalu diubah kembali menjadi objek <code>Date</code> di dalam <code>computed</code>: isi payload tetap primitif dan identik di dua sisi, sementara tampilan tetap memakai format lokal Indonesia.',
        'Fungsi tidak pernah disimpan di state; ia dipindahkan ke <code>computed</code> dan composable, tempat di mana fungsi memang berada sejak awal dan tetap dijalankan di kedua lingkungan.'
      ]
    },
    {
      type: 'text',
      html: '<h3>State lokal atau global: kapan sebuah ref di app.vue sudah cukup</h3><p>Global berarti bisa diakses siapa pun, dan akses tanpa batas itu ada harganya: setiap komponen yang menyentuh state ikut bereaksi, dan setiap perubahan mengirim sinyal ke seluruh pohon. Sebelum memindahkan sebuah nilai ke <code>useState</code>, tanyakan dulu dua hal. <b>Apakah ada komponen kedua yang benar-benar membutuhkan nilai itu?</b> <b>Apakah kedua komponen itu masih bisa dijangkau lewat satu induk?</b> Bila keduanya terjawab ya, taruh <code>ref</code> di <code>app/app.vue</code>, lalu teruskan lewat props atau slot — strukturnya justru terbaca lebih jelas daripada kunci global yang dipanggil dari mana saja.</p><p>Naik ke <code>useState</code> ketika nilai itu dipakai oleh bagian aplikasi yang tidak saling terkait: header dan halaman checkout, sidebar dan dialog, komponen yang dimuat setelah navigasi. Naik lagi ke Pinia ketika state itu dikelilingi banyak aksi, getter lintas modul, dan alur asinkron — topik pelajaran 15.</p><p>Ada satu batas performa yang perlu diketahui sejak awal: nilai di dalam <code>useState</code> dan <code>ref</code> biasa direaktif secara dalam, artinya setiap objek bersarang diubah menjadi proxy. Untuk daftar besar yang jarang berubah per elemennya, dua alat berikut menjaga reaktivitas tetap murah:</p><table><thead><tr><th>Alat</th><th>Apa yang direaktif</th><th>Kapan dipakai</th></tr></thead><tbody><tr><td><code>shallowRef</code></td><td>Hanya referensinya; isi objek tidak diproxy</td><td>Daftar ribuan baris yang selalu diganti utuh lewat <code>.value = baru</code></td></tr><tr><td><code>readonly</code></td><td>Membaca bebas, menulis melempar peringatan</td><td>Membagikan state ke banyak tempat tanpa khawatir diubah diam-diam</td></tr><tr><td><code>triggerRef</code></td><td>Memaksa pemberitahuan pada <code>shallowRef</code></td><td>Ketika isi objek diubah di tempat dan referensinya tidak berganti</td></tr></tbody></table>'
    },
    {
      type: 'example',
      title: 'shallowRef dan readonly untuk data yang besar',
      lang: 'typescript',
      output: false,
      code: `// app/composables/useHasilPencarian.ts
export interface BarisKatalog {
  id: string
  nama: string
  harga: number
  skor: number
}

export function useHasilPencarian() {
  // hanya referensi yang reaktif — 10.000 baris tidak dibuat proxy
  const hasil = shallowRef<BarisKatalog[]>([])
  const status = useState<string>('pencarian-status', () => 'siap')

  // penggantian selalu lewat referensi baru agar shallowRef tetap sadar
  function gantiDaftar(list: BarisKatalog[]) {
    hasil.value = list
    status.value = 'selesai'
  }

  function urut(kunci: 'nama' | 'skor') {
    const urutkan = [...hasil.value].sort((a, b) =>
      a[kunci] > b[kunci] ? 1 : -1
    )
    gantiDaftar(urutkan)
  }

  // salinan hanya-baca untuk dikonsumsi komponen lain
  const lihat = readonly(hasil)

  return { hasil, lihat, status, gantiDaftar, urut }
}`,
      explain: [
        '<code>shallowRef</code> memantau perubahan pada <code>.value</code> saja; selama penggantian selalu memakai array baru seperti <code>gantiDaftar</code>, seluruh daftar terasa reaktif tanpa biaya proxy untuk tiap barisnya.',
        'Jebakannya adalah mengubah isi array lewat <code>push</code> atau mengurutkan di tempat: referensinya tidak berubah, jadi Vue tidak diberi tahu apa pun. Fungsi <code>gantiDaftar</code> sengaja dibuat sebagai satu-satunya pintu masuk agar kebiasaan itu sulit terjadi.',
        '<code>readonly</code> memberi komponen lain akses baca yang aman; percobaan menulis memunculkan peringatan dev, sehingga perubahan state hanya terjadi melalui aksi yang memang ditulis di composable.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: mengantar empat jenis data dari server ke klien',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  h3 { margin: 0 0 8px; font-size: 14px; }
  .baris { display: flex; gap: 8px; margin-bottom: 8px; flex-wrap: wrap; align-items: center; }
  .baris button { border: 1px solid #cbd5e1; background: #fff; border-radius: 6px; padding: 7px 12px; font-size: 12.5px; font-weight: 700; cursor: pointer; color: #334155; }
  .baris button.on { background: #2563eb; border-color: #2563eb; color: #fff; }
  #run { background: #0f172a; border-color: #0f172a; color: #fff; }
  .stat { display: flex; gap: 8px; margin-bottom: 8px; flex-wrap: wrap; }
  .chip { font-size: 11.5px; font-weight: 700; padding: 4px 10px; border-radius: 9999px; background: #f1f5f9; color: #475569; border: 1px solid #e2e8f0; }
  .chip.bad { background: #fef2f2; color: #b91c1c; border-color: #fecaca; }
  .chip.good { background: #f0fdf4; color: #15803d; border-color: #bbf7d0; }
  .note { font-size: 12.5px; color: #475569; background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 8px 10px; margin: 0 0 8px; min-height: 34px; }
  .log { background: #0f172a; color: #94a3b8; border-radius: 8px; padding: 10px; min-height: 118px; font-family: ui-monospace, monospace; font-size: 12px; white-space: pre-wrap; }
  .log .s { color: #38bdf8; } .log .c { color: #facc15; }
  .log .b { color: #f87171; font-weight: 700; } .log .g { color: #4ade80; font-weight: 700; }
  .foot { margin-top: 8px; font-size: 12.5px; background: #111827; color: #94a3b8; padding: 8px 10px; border-radius: 6px; }
  .foot b { color: #38bdf8; }
</style>
</head>
<body>
<h3>Pilih jenis data lalu tekan Jalankan Alur</h3>
<div class="baris">
  <button data-j="teks" class="on">teks</button>
  <button data-j="angka">angka</button>
  <button data-j="tanggal">tanggal</button>
  <button data-j="fungsi">fungsi</button>
  <button id="run">Jalankan Alur</button>
</div>
<p class="note" id="note">teks: nilai primitif lewat payload tanpa perubahan, server dan klien langsung cocok.</p>
<div class="stat"><span class="chip" id="s1">payload: -</span> <span class="chip" id="s2">klien: -</span> <span class="chip" id="s3">hasil: -</span></div>
<div class="log" id="log">Log akan muncul di sini, urut dari renderer server sampai hidrasi selesai.</div>
<div class="foot" id="foot">Sudah dicoba: <b>0 dari 4 langkah</b> — jalankan keempat jenis data lalu bandingkan hasilnya.</div>
<script>
  var jenis = 'teks';
  var sibuk = false;
  var sudah = {};

  var DATA = {
    teks: {
      note: 'teks: nilai primitif lewat payload tanpa perubahan, server dan klien langsung cocok.',
      payload: '"Halo Nuxt"', klien: 'string', hasil: 'cocok', kelas: 'good',
      langkah: [
        ['s', "[server] useState('data-teks', () => 'Halo Nuxt')"],
        ['s', '[server] payload.state berisi {"data-teks":"Halo Nuxt"}'],
        ['c', '[klien] payload dibaca, nilai terbaca sebagai string'],
        ['g', '[hidrasi] tipe dan isi sama — tidak ada mismatch']
      ]
    },
    angka: {
      note: 'angka: JSON membedakan angka dan teks dengan tepat, jadi tipe tetap terjaga.',
      payload: '42', klien: 'number', hasil: 'cocok', kelas: 'good',
      langkah: [
        ['s', "[server] useState('data-angka', () => 42)"],
        ['s', '[server] payload.state berisi {"data-angka":42} tanpa tanda kutip'],
        ['c', '[klien] nilai terbaca sebagai number, bukan teks "42"'],
        ['g', '[hidrasi] perhitungan turunan tetap valid — tidak ada mismatch']
      ]
    },
    tanggal: {
      note: 'tanggal: Date berubah menjadi string ISO, sehingga tipe di dua sisi berbeda dan hidrasi protes.',
      payload: '"2026-12-02T08:00:00.000Z"', klien: 'string', hasil: 'MISMATCH', kelas: 'bad',
      langkah: [
        ['s', "[server] useState('data-tanggal', () => new Date())"],
        ['s', '[server] JSON menuliskan tanggal sebagai teks ISO'],
        ['c', '[klien] nilai berupa string, bukan objek Date'],
        ['b', '[hidrasi] server object, klien string — peringatan hydration mismatch']
      ]
    },
    fungsi: {
      note: 'fungsi: JSON tidak punya representasi untuk kode, jadi nilainya hilang begitu saja.',
      payload: 'dibuang', klien: 'undefined', hasil: 'hilang', kelas: 'bad',
      langkah: [
        ['s', "[server] useState('data-fungsi', () => () => 'gelap')"],
        ['s', '[server] JSON.stringify melewatkan bidang bertipe fungsi'],
        ['c', '[klien] bidang tidak pernah sampai, nilainya undefined'],
        ['b', '[hidrasi] memanggil fungsi ini melempar TypeError di klien']
      ]
    }
  };

  function setJenis(j) {
    if (sibuk) return;
    jenis = j;
    var tombol = document.querySelectorAll('.baris button[data-j]');
    for (var i = 0; i < tombol.length; i++) {
      tombol[i].className = tombol[i].getAttribute('data-j') === j ? 'on' : '';
    }
    document.getElementById('note').textContent = DATA[j].note;
    document.getElementById('s1').textContent = 'payload: -';
    document.getElementById('s2').textContent = 'klien: -';
    document.getElementById('s3').textContent = 'hasil: -';
    document.getElementById('s1').className = 'chip';
    document.getElementById('s2').className = 'chip';
    document.getElementById('s3').className = 'chip';
  }

  var tombol = document.querySelectorAll('.baris button[data-j]');
  for (var i = 0; i < tombol.length; i++) {
    tombol[i].onclick = function () { setJenis(this.getAttribute('data-j')); };
  }

  document.getElementById('run').onclick = function () {
    if (sibuk) return;
    sibuk = true;
    var cfg = DATA[jenis];
    var log = document.getElementById('log');
    log.innerHTML = '';
    document.getElementById('s1').textContent = 'payload: menghitung';
    document.getElementById('s2').textContent = 'klien: menghitung';
    document.getElementById('s3').textContent = 'hasil: menghitung';
    var n = 0;
    var timer = setInterval(function () {
      var baris = cfg.langkah[n];
      log.innerHTML += '<span class="' + baris[0] + '">' + baris[1] + '</span>\\n';
      n++;
      if (n >= cfg.langkah.length) {
        clearInterval(timer);
        document.getElementById('s1').textContent = 'payload: ' + cfg.payload;
        document.getElementById('s2').textContent = 'klien: ' + cfg.klien;
        document.getElementById('s3').textContent = 'hasil: ' + cfg.hasil;
        document.getElementById('s3').className = 'chip ' + cfg.kelas;
        document.getElementById('s2').className = cfg.kelas === 'bad' ? 'chip bad' : 'chip good';
        sudah[jenis] = true;
        var total = 0;
        for (var k in sudah) { if (sudah[k]) total++; }
        document.getElementById('foot').innerHTML =
          'Sudah dicoba: <b>' + total + ' dari 4 langkah</b> — bandingkan dua langkah yang lolos dengan dua yang gagal.';
        sibuk = false;
      }
    }, 260);
  };
</script>
</body>
</html>`,
      hint: 'Jalankan alur untuk keempat jenis data dan perhatikan dua langkah terakhir: itulah nilai yang harus diganti bentuk sebelum masuk ke useState.'
    },
    {
      type: 'tip',
      title: 'Kebiasaan yang membuat state tetap terkendali',
      text: '<p>Berangkatlah dari composable, bukan dari kunci yang tersebar. Tulis <code>useTema()</code>, <code>useKeranjang()</code>, atau <code>useSesi()</code> di <code>app/composables/</code>, lalu biarkan kunci <code>useState</code> menjadi detail di dalam berkas itu. Komponen memanggil composable tanpa perlu tahu kuncinya, sehingga penamaan dapat diubah di satu tempat tanpa menyisir seluruh proyek.</p><p>Rawat juga kebiasaan menamai kunci dengan pola <code>domain-bidang</code>, menaruh aksi bersama state-nya, dan menghitung nilai turunan lewat <code>computed</code> alih-alih menyimpan hasilnya di state. Terakhir, pantau lewat tab State di Nuxt DevTools: bila sebuah kunci menampung data yang jarang berubah atau berukuran besar, saatnya mempertimbangkan <code>shallowRef</code> atau memindahkannya ke Pinia.</p>'
    },
    {
      type: 'warn',
      title: 'Empat jebakan useState yang paling sering merugikan',
      text: '<ul><li><b>Rahasia tidak boleh masuk ke <code>useState</code>.</b> Apa pun yang disimpan di sana ikut diserialisasi ke payload dan dibaca siapa pun yang membuka View Source. Token, kunci API, dan data internals harus tinggal di <code>runtimeConfig</code> di luar blok <code>public</code>, dan hanya dikirim ke klien bila memang dibutuhkan.</li><li><b>State di tingkat modul bukan pengganti <code>useState</code>.</b> <code>const keranjang = ref([])</code> di luar fungsi akan dievaluasi sekali untuk seluruh proses server, sehingga nilai milik pengunjung pertama ikut terbaca oleh pengunjung kedua. Di server, state wajib menempel pada instance per permintaan.</li><li><b>Salah ketik kunci tidak menghasilkan error.</b> <code>keranjang-item</code> dan <code>keranjang-items</code> sama-sama sah dan sama-sama kosong; gejalanya hanya satu bagian UI yang tidak pernah ikut berubah. Periksa lewat tab State di DevTools setelah menambah kunci baru.</li><li><b>Mendestrukturisasi <code>useState</code> menjadi nilai mentah memutus reaktivitas.</b> <code>const nilai = useState(\'tema\').value</code> menyalin nilai saat itu saja; sepanjang sisa komponen, yang dipakai haruslah ref-nya: <code>const tema = useState(\'tema\')</code>.</li></ul>'
    },
    {
      type: 'text',
      html: '<h3>Kapan sebaiknya pindah ke Pinia</h3><p><code>useState</code> memang sengaja dibuat ringkas, dan untuk banyak proyek ia sudah lebih dari cukup. Namun ada titik tertentu ketika kelengkapan sebuah pustaka store mulai terasa lebih murah daripada terus menyusun sendiri. Tanda-tandanya mudah dikenali:</p><ul><li><b>Aksi bertambah dan saling memanggil.</b> Ketika login memicu pengambilan profil, lalu profil memicu penyusunan menu, state yang hanya berisi data mulai kehilangan tempat yang wajar untuk logika itu.</li><li><b>Getter saling bergantung.</b> Perhitungan yang membutuhkan beberapa sumber data lebih terbaca sebagai getter bernama dalam satu store daripada deretan <code>computed</code> yang tersebar di banyak composable.</li><li><b>Butuh Devtools store yang sesungguhnya.</b> Nuxt DevTools memang menampilkan isi state, tetapi Pinia menambahkan pemeriksaan aksi, waktu tempuh, dan pelacakan perubahan nilai per aksi.</li><li><b>Butuh persistensi atau reset terpusat.</b> Menyimpan sebagian state ke penyimpanan lalu memulihkannya di awal aplikasi jauh lebih rapi bila kebijakan itu berada di satu store, bukan di beberapa berkas composable.</li></ul><p>Kabar baiknya: keduanya bisa hidup berdampingan. <code>useState</code> tetap dipakai untuk nilai kecil yang menempel pada satu halaman, sementara data lintas modul pindah ke Pinia tanpa perlu membongkar seluruh komponen sekaligus. Pelajaran berikutnya memasang <code>@pinia/nuxt</code> dan menulis store pertama, lengkap dengan pemetaan langsung dari pola yang sudah dipakai di pelajaran ini.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['useState', 'Komposabel bawaan Nuxt yang membuat ref bersama per kunci, nilainya ikut dikirim lewat payload sehingga terbaca sama di server maupun browser.'],
        ['Kunci state', 'Penanda unik sebuah nilai di dalam payload; harus ditulis konsisten antar berkas agar tidak terbentuk dua state terpisah.'],
        ['Initializer', 'Fungsi argumen kedua <code>useState</code> yang menghasilkan nilai awal, dievaluasi hanya ketika kunci belum punya nilai.'],
        ['Payload', 'Objek JSON pembawa data dari server ke browser; seluruh isi <code>useState</code> melewatinya sebelum tiba di klien.'],
        ['Serialisasi', 'Proses mengubah objek menjadi JSON; hanya teks, angka, boolean, array, dan objek datar yang selamat dari proses ini.'],
        ['Hydration mismatch', 'Ketidakcocokan HTML hasil server dengan render klien, sering muncul karena tipe nilai berubah setelah diserialisasi.'],
        ['shallowRef', 'Ref yang hanya memantau perubahannya sendiri sehingga isi objek besar tidak perlu dibuat proxy reaktif.'],
        ['readonly', 'Pembungkus yang mengizinkan pembacaan tetapi memperingatkan upaya penulisan, dipakai untuk membagikan state dengan aman.'],
        ['Composable', 'Fungsi <code>useXxx</code> di <code>app/composables/</code> yang di-auto-import dan menjadi rumah yang wajar bagi state beserta aksinya.'],
        ['Pinia', 'Pustaka store untuk Vue dengan state, getters, aksi, dan Devtools; dipasang lewat modul <code>@pinia/nuxt</code> pada pelajaran berikutnya.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat dua komponen yang tidak saling terkait, lalu buktikan bahwa keduanya membaca nilai yang sama dengan menambahkan satu <code>useState</code> berjudul <code>keranjang-items</code> dan mengamati tab State pada Nuxt DevTools.</li><li>Tulis composable <code>useTema()</code> berisi state, aksi ganti, dan computed turunan, lalu panggilnya dari header dan dari halaman pengaturan tanpa props sama sekali.</li><li>Simpan sebuah tanggal dan sebuah fungsi ke dalam <code>useState</code>, muat ulang halaman, dan amati peringatan di konsol; ubah keduanya menjadi string ISO dan <code>computed</code> sampai peringatan hilang.</li><li><b>Checkpoint:</b> pemahaman dianggap utuh bila penjelasan mencakup kunci unik antar berkas, alasan initializer berbentuk fungsi, nilai yang lolos serialisasi JSON, batas larangan rahasia, serta tanda sebuah proyek layak pindah ke Pinia.</li></ol>'
    }
  ],
  recap: [
    '<b><code>useState(\'kunci\', () => nilai)</code></b> mengembalikan ref bersama bagi seluruh aplikasi: nilai diisi di server, ikut payload, lalu dibaca kembali saat hidrasi sehingga tidak ada data ganda.',
    'Kunci harus <b>unik dan konsisten antar berkas</b>, sedangkan argumen keduanya wajib fungsi pabrik yang hanya dievaluasi ketika kunci belum memiliki nilai.',
    'Seluruh isi state melewat <b>JSON</b>: teks, angka, boolean, array, dan objek datar selamat; tanggal berubah jadi string, sementara fungsi, symbol, dan instance kelas hilang.',
    'Mulailah dari ref lokal, naik ke <code>useState</code> saat ada komponen kedua, pertimbangkan <code>shallowRef</code>/<code>readonly</code> untuk data besar, dan pindah ke <b>Pinia</b> begitu aksi serta getter mulai banyak.'
  ]
});
