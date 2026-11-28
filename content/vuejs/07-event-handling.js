/* ============================================================
   Pelajaran Vue.js — 07: Event Handling & Modifiers
   (Roadmap Level 3 — bab Reactivity & Interaksi)
   ============================================================ */
'use strict';

window.VUE_LESSONS = window.VUE_LESSONS || [];

window.VUE_LESSONS.push({
  id: 'event-handling',
  title: 'Event Handling & Modifiers',
  chapter: 'Reactivity & Interaksi',
  duration: '14 menit',
  intro: [
    'Template Vue sudah menampilkan data; langkah berikutnya membuatnya <b>merespons</b> pengguna: tombol yang ditekan, input yang diketik, form yang dikirim, tombol keyboard yang dipencet. Vue memasang semua itu lewat satu sintaks yang sangat pendek — <b><code>v-on:</code> beserta singkatannya <code>@</code></b> — sehingga logika tetap hidup di <code><script setup></code> sementara template hanya menempelkan perilaku pada elemen yang tepat.',
    'Yang membuat event handling Vue terasa ringkas adalah <b>modifier</b>: akhiran seperti <code>.stop</code>, <code>.prevent</code>, <code>.once</code>, <code>.enter</code> yang menggantikan baris-baris <code>event.stopPropagation()</code> dan <code>event.preventDefault()</code> yang biasanya ditulis berulang. Alih-alih menulis logika teknis di dalam handler, kamu cukup menyatakan niat: hentikan bubbling, cegah default, tangani hanya saat Enter ditekan.',
    'Di pelajaran ini kita membaca perbedaan method handler dengan ekspresi inline, memahami <code>$event</code> dan <code>$el</code>, memetakan modifier event, keyboard, dan mouse, lalu menutupnya dengan aturan menulis handler yang rapi beserta simulasi perilaku event di browser.'
  ],
  objectives: [
    'Memasang event handler dengan <code>v-on</code>/<code>@</code> serta membedakan method handler dari ekspresi inline',
    'Membaca objek event lewat parameter handler dan <code>$event</code>, termasuk memahami peran <code>$el</code>',
    'Menerapkan modifier <code>.stop</code>, <code>.prevent</code>, <code>.once</code>, <code>.capture</code>, dan <code>.self</code> beserta modifier keyboard dan mouse',
    'Menulis handler yang rapi: logika di script, ekspresi inline yang singkat, dan gabungan modifier yang mudah dibaca'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>v-on dan @: satu sintaks untuk semua perilaku</h3><p><code>v-on:click="handler"</code> menyuruh Vue memanggil fungsi <code>handler</code> setiap kali elemen menerima event <code>click</code>. Dalam praktiknya hampir semua orang menulis singkatannya: <code>@click="handler"</code>. Keduanya identik, dan direktif ini menerima nama event apa pun yang didukung browser — <code>submit</code>, <code>input</code>, <code>keydown</code>, <code>mouseenter</code>, sampai event kustom.</p><table><thead><tr><th>Aspek</th><th>Method handler</th><th>Ekspresi inline</th></tr></thead><tbody><tr><td><b>Penulisan</b></td><td><code>@click="tambah"</code></td><td><code>@click="jumlah += 1"</code></td></tr><tr><td><b>Isi</b></td><td>Fungsi bernama di <code><script setup></code></td><td>Satu ekspresi singkat langsung di template</td></tr><tr><td><b>Akses event</b></td><td>Parameter pertama berisi objek event</td><td>Pakai <code>$event</code> bila diperlukan</td></tr><tr><td><b>Cocok untuk</b></td><td>Logika apa pun, mudah diuji dan dipakai ulang</td><td>Perubahan satu baris: increment, toggle, kirim satu argumen</td></tr><tr><td><b>Risiko</b></td><td>Tidak ada — justru pola yang dianjurkan</td><td>Bertambah rumit bila ekspresinya mulai bersarang</td></tr></tbody></table><p>Aturan praktisnya: <b>ekspresi inline untuk satu baris, method untuk sisanya.</b> Begitu sebuah handler lebih dari sekadar menyetel satu nilai, pindahkan ke <code><script setup></code>.</p>'
    },
    {
      type: 'example',
      title: 'Method handler vs ekspresi inline',
      lang: 'html',
      output: false,
      code: `<!-- src/components/CounterPanel.vue -->
<template>
  <p>Jumlah: {{ jumlah }}</p>

  <!-- Method handler: fungsi dipanggil tanpa argumen -->
  <button @click="tambah">Tambah</button>

  <!-- Ekspresi inline: satu baris, langsung di template -->
  <button @click="jumlah += 1">Tambah cepat</button>
  <button @click="jumlah = 0">Reset</button>

  <!-- Ekspresi dengan argumen: memanggil method dengan data -->
  <button v-for="n in [5, 10]" :key="n" @click="tambahSebanyak(n)">
    +{{ n }}
  </button>

  <!-- Dua event berbeda, dua handler berbeda -->
  <button @mouseenter="status = 'diarahkan'" @mouseleave="status = 'siap'" @click="tambah">
    Arahkan lalu klik
  </button>
  <p>{{ status }}</p>
</template>

<script setup>
import { ref } from 'vue';

const jumlah = ref(0);
const status = ref('siap');

function tambah() {
  jumlah.value += 1;
}

function tambahSebanyak(n) {
  jumlah.value += n;
}
</script>`,
      explain: [
        'Method ditulis tanpa tanda kurung — Vue akan mengirim objek event sebagai argumen pertama; bila kamu menulis <code>@click="tambah()"</code>, event tetap dikirim hanya bila signature fungsi membutuhkannya.',
        'Ekspresi inline hanya boleh singkat; begitu ada percabangan, pindahkan ke method agar template tetap terbaca dan logika bisa diuji.',
        'Banyak handler dapat menempel pada satu elemen dengan menulis direktif <code>@</code> sebanyak nama event yang berbeda.'
      ]
    },
    {
      type: 'example',
      title: '$event dan $el: data event tersedia di template',
      lang: 'html',
      output: false,
      code: `<!-- src/components/SearchBox.vue -->
<template>
  <!-- $event: objek event, dipakai bila value tidak cukup -->
  <input :value="keyword" @input="keyword = $event.target.value" />
  <p>Ketik: {{ keyword }}</p>

  <!-- Gabungan argumen sendiri + objek event -->
  <input @keyup="onKeyup($event, 'pencarian')" />

  <!-- Handler biasa: objek event datang sebagai parameter pertama -->
  <a href="/dokumen.pdf" @click="cekSebelumUnduh">Unduh</a>

  <!-- $el: elemen yang mewakili komponen ini di runtime -->
  <div class="kartu" ref="kartu">
    <button @click="ukur">Ukur kartu ini</button>
    <p>{{ ukuran }}</p>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';

const keyword = ref('');
const ukuran = ref('');
const kartu = ref(null);

function onKeyup(event, sumber) {
  console.log(sumber, event.key);
}

function cekSebelumUnduh(event) {
  if (keyword.value === '') {
    event.preventDefault();
    console.log('Unduh dibatalkan, isi pencarian dulu');
  }
}

function ukur() {
  // $el hanya ada setelah komponen terpasang; template ref lebih disarankan
  const el = kartu.value || null;
  ukuran.value = el ? 'Lebar kartu: ' + el.offsetWidth + 'px' : 'Belum terpasang';
}

onMounted(() => {
  console.log('Root elemen komponen siap');
});
</script>`,
      explain: [
        '<code>$event</code> adalah cara membawa objek event ke dalam ekspresi inline ketika argumen pertama sudah dipakai oleh argumenmu sendiri.',
        '<code>$event.target.value</code> pada event <code>input</code> adalah cara paling dasar mengikat teks — di pelajaran berikutnya semuanya digantikan <code>v-model</code> dalam satu baris.',
        '<code>$el</code> menunjuk elemen root komponen dan hanya hidup setelah mounted; untuk mengukur atau memposisikan bagian tertentu, <code>template ref</code> jauh lebih eksplisit.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Sistem event dan modifier: menyatakan niat, bukan instruksi</h3><p>Ketika sebuah klik terjadi, event melewati tahapan <i>capture</i> (turun dari <code>window</code> ke target), <i>target</i> (elemen yang diklik), lalu <i>bubble</i> (naik kembali ke atas). Di vanilla JavaScript, mengelola alur ini berarti menulis <code>stopPropagation()</code> dan <code>preventDefault()</code> di dalam handler. Vue mengubahnya menjadi akhiran yang menempel pada direktif sehingga template tetap menyatakan <i>apa</i> yang diinginkan.</p><table><thead><tr><th>Modifier</th><th>Kepanjangan</th><th>Efek</th></tr></thead><tbody><tr><td><code>.stop</code></td><td><code>event.stopPropagation()</code></td><td>Menghentikan event agar tidak menggelembung ke induk</td></tr><tr><td><code>.prevent</code></td><td><code>event.preventDefault()</code></td><td>Membatalkan perilaku bawaan (kirim form, buka tautan)</td></tr><tr><td><code>.self</code></td><td>pengecekan <code>event.target === event.currentTarget</code></td><td>Handler hanya jalan bila elemen itulah yang benar-benar diklik</td></tr><tr><td><code>.once</code></td><td><code>{ once: true }</code></td><td>Handler berjalan tepat satu kali lalu lepas sendiri</td></tr><tr><td><code>.capture</code></td><td>phase capture</td><td>Handler berjalan pada fase turun, bukan saat bubbling</td></tr><tr><td><code>.passive</code></td><td><code>{ passive: true }</code></td><td>Menjanjikan tidak memanggil <code>preventDefault()</code>, mempercepat scroll/touch</td></tr></tbody></table><p>Modifier bisa ditumpuk: <code>@click.stop.prevent.once</code> dibaca dari kiri ke kanan oleh compiler, dan tidak satu pun menambah kode yang harus kamu tulis sendiri.</p>'
    },
    {
      type: 'example',
      title: 'Modifier event: .stop, .prevent, .once, .capture, .self',
      lang: 'html',
      output: false,
      code: `<!-- src/components/ModalConfirm.vue -->
<template>
  <div class="overlay" @click.self="tutup">
    <!-- Klik area gelap menutup modal; klik isinya tidak -->
    <div class="modal">
      <p>Yakin menghapus data ini?</p>

      <!-- Tanpa .stop, klik tombol juga menutup modal (bubbling) -->
      <button @click.stop="hapus">Hapus (stop)</button>

      <!-- Tanpa .prevent, halaman ikut dimuat ulang -->
      <form @submit.prevent="kirim">
        <input placeholder="Alasan penghapusan" />
        <button type="submit">Kirim</button>
      </form>

      <!-- Hanya boleh sekali: tombol promo -->
      <button @click.once="klaimBonus">Klaim bonus</button>
    </div>
  </div>

  <!-- Capture: parent mendahului anak, berguna untuk log/analytic -->
  <div @click.capture="catat('capture: induk')">
    <button @click="catat('target: tombol')">Klik untuk mencoba</button>
  </div>
</template>

<script setup>
import { ref } from 'vue';

const catatan = ref([]);

function catat(teks) {
  catatan.value.push(teks);
}
function tutup() { /* tutup modal */ }
function hapus() { /* kirim permintaan hapus */ }
function kirim() { /* proses form */ }
function klaimBonus() { console.log('Bonus diklaim sekali saja'); }
</script>`,
      explain: [
        '<code>@click.self</code> pada overlay membuat area yang benar-benar diklik harus overlay-nya sendiri, sehingga klik yang bocor dari anak tidak ikut menutup modal.',
        '<code>.prevent</code> meniadakan aksi bawaan <code><form></code> (reload halaman) tanpa perlu menulis <code>event.preventDefault()</code> di handler.',
        '<code>.capture</code> membalik urutan eksekusi: induk berjalan sebelum anak — berguna bila ada log atau analytics yang harus mencatat klik lebih dulu.'
      ]
    },
    {
      type: 'example',
      title: 'Keyboard dan mouse modifier',
      lang: 'html',
      output: false,
      code: `<!-- src/components/ProductFilter.vue -->
<template>
  <input
    v-model="keyword"
    @keyup.enter="cari"
    @keyup.esc="keyword = ''"
    @keyup.delete="bersihkan"
    placeholder="Ketik lalu tekan Enter"
  />

  <!-- Sistem key alias: .esc, .delete, .tab, .space, .up, .down -->
  <div class="area" @keyup.page-down="halamanBerikut">Daftar produk</div>

  <!-- Modifier sistem: .ctrl / .meta (Cmd) / .alt / .shift -->
  <button @click.ctrl="simpanSebagaiDraf" @click="simpan">
    Simpan (Ctrl+Klik = simpan sebagai draf)
  </button>

  <!-- Mouse modifier -->
  <div @mousedown.left="pilih" @mousedown.right="bukaMenu" @contextmenu.prevent>
    Klik kiri memilih, klik kanan membuka menu
  </div>
  <div @mousedown.middle="tutupTab" @dblclick="perbesar">
    Klik tengah atau klik ganda
  </div>

  <p>{{ status }}</p>
</template>

<script setup>
import { ref } from 'vue';

const keyword = ref('');
const status = ref('Siap');

function cari() { status.value = 'Mencari: ' + keyword.value; }
function bersihkan() { status.value = 'Dibersihkan'; }
function simpan() { status.value = 'Disimpan'; }
function simpanSebagaiDraf() { status.value = 'Disimpan sebagai draf'; }
function pilih() { status.value = 'Dipilih (klik kiri)'; }
function bukaMenu() { status.value = 'Menu konteks dibuka'; }
function tutupTab() { status.value = 'Tab ditutup (klik tengah)'; }
function perbesar() { status.value = 'Diperbesar (klik ganda)'; }
function halamanBerikut() { status.value = 'Halaman berikutnya'; }
</script>`,
      explain: [
        'Modifier keyboard menempel pada <code>keyup</code>/<code>keydown</code> dan mengecek nama tombolnya saja — <code>@keyup.enter</code> berarti hanya Enter yang memicu handler.',
        'Modifier sistem seperti <code>.ctrl</code> dan <code>.meta</code> dipasang bersama <code>@click</code>; handler tetap berjalan untuk klik biasa, dan aksi khusus hanya saat kombinasi tombol dipencet.',
        'Mouse modifier (<code>.left</code>, <code>.right</code>, <code>.middle</code>) menggantikan pembacaan <code>event.button</code>, sehingga handler tidak perlu mengurungkan tombol fisik yang tidak relevan.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Menulis handler yang rapi</h3><p>Ekspresi inline memang ringkas, tapi ia mudah melenceng menjadi "mini script" di dalam template. Beberapa batas yang menjaga template tetap sehat:</p><ul><li><b>Maksimal satu tujuan per ekspresi.</b> <code>@click="simpan()"</code> dan <code>@click="simpan(); tutup()"</code> — pilih yang kedua hanya bila keduanya memang satu aksi; selain itu buatlah method <code>simpanDanTutup()</code>.</li><li><b>Jangan menaruh logika percabangan panjang.</b> <code>@click="total > 100 ? diskon() : bayar()"</code> bekerja, tapi jauh lebih mudah dibaca sebagai method <code>prosesPembayaran()</code>.</li><li><b>Pisahkan logika teknis dengan niat.</b> Modifier menangani <i>bagaimana</i> event diproses; handler menangani <i>apa</i> yang terjadi di aplikasi.</li><li><b>Hindari efek ganda pada satu elemen.</b> Satu handler yang jelas lebih mudah diprediksi daripada tiga handler kecil yang urutannya tidak terlihat.</li></ul><p>Kombinasi modifier pun sebaiknya dibaca seperti kalimat: <code>@keyup.enter.esc.stop</code> berarti "proses ketika Enter, batalkan ketika Esc, jangan bocorkan ke induk".</p>'
    },
    {
      type: 'live',
      title: 'Simulasi: alur event, modifier, dan keyboard di browser',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  h3 { margin: 0 0 8px; font-size: 14px; }
  h4 { margin: 10px 0 6px; font-size: 12px; color: #64748b; text-transform: uppercase; letter-spacing: .04em; }
  .mods { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 8px; }
  .mods label { background: #fff; border: 1px solid #cbd5e1; border-radius: 9999px; padding: 5px 10px;
                font-size: 12px; font-weight: 700; cursor: pointer; color: #334155; user-select: none; }
  .mods label.on { background: #2563eb; border-color: #2563eb; color: #fff; }
  .stage { display: flex; gap: 10px; }
  .card { flex: 1; background: #fff; border: 2px dashed #cbd5e1; border-radius: 8px; padding: 12px; cursor: pointer; }
  .card.on { border-style: solid; border-color: #2563eb; }
  .inner { background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 6px; padding: 10px; margin-top: 8px; cursor: pointer; }
  .btn { display: inline-block; background: #2563eb; color: #fff; border: 0; border-radius: 6px;
         padding: 6px 12px; font-size: 12px; font-weight: 700; cursor: pointer; margin-top: 6px; }
  input[type=text] { width: 100%; box-sizing: border-box; border: 1px solid #cbd5e1; border-radius: 6px;
                     padding: 7px 9px; font-size: 13px; margin-top: 6px; }
  #log { font-family: ui-monospace, monospace; font-size: 11.5px; background: #0f172a; color: #94a3b8;
         border-radius: 6px; padding: 8px; min-height: 96px; max-height: 140px; overflow: auto; margin-top: 8px; }
  #log b { color: #38bdf8; }
  #log .hit { color: #fbbf24; }
  .foot { margin-top: 10px; font-size: 12px; background: #0f172a; color: #94a3b8; padding: 8px 10px; border-radius: 6px; }
  .foot b { color: #38bdf8; }
</style>
</head>
<body>
<h3>Simulasi Vue: @click dengan modifier</h3>
<div class="mods" id="mods"></div>
<div class="stage">
  <div class="card" id="card">
    <b>Kartu (elemen induk)</b>
    <div class="inner" id="inner">Area dalam (elemen target)</div>
    <button class="btn" id="btn">Tombol</button>
  </div>
  <div class="card">
    <b>Form & keyboard</b>
    <form id="form">
      <input type="text" id="input" placeholder="Ketik lalu tekan Enter" />
      <button class="btn" type="submit">Kirim (submit)</button>
    </form>
    <div id="hint" style="font-size:12px;color:#64748b;margin-top:6px">Coba: ketik Enter, Esc, lalu klik kirim.</div>
  </div>
</div>
<div id="log"></div>
<div class="foot" id="foot">Belum ada perilaku dicoba.</div>
<script>
  var mods = [
    { key: 'stop', label: '.stop', desc: 'event.stopPropagation() — klik tidak naik ke induk' },
    { key: 'prevent', label: '.prevent', desc: 'event.preventDefault() — submit tidak reload halaman' },
    { key: 'self', label: '.self', desc: 'handler hanya jalan bila elemennya sendiri yang diklik' },
    { key: 'capture', label: '.capture', desc: 'fase turun: induk dijalankan sebelum anak' },
    { key: 'once', label: '.once', desc: 'handler dilepas setelah berjalan sekali' }
  ];
  var on = {};
  var tried = {};
  var logs = [];
  var onceUsed = false;

  mods.forEach(function (m) {
    var el = document.createElement('label');
    el.textContent = m.label;
    el.onclick = function () {
      on[m.key] = !on[m.key];
      el.className = on[m.key] ? 'on' : '';
      if (m.key === 'once' && on[m.key]) onceUsed = false;
      say('<b>modifier ' + m.label + '</b> ' + (on[m.key] ? 'aktif' : 'nonaktif') + ' — ' + m.desc);
      tally();
    };
    document.getElementById('mods').appendChild(el);
  });

  function say(teks) {
    logs.unshift(teks);
    if (logs.length > 8) logs.pop();
    document.getElementById('log').innerHTML = logs.join('<br>');
  }

  function tally() {
    var n = Object.keys(tried).length;
    document.getElementById('foot').innerHTML =
      'Perilaku sudah dicoba: <b>' + n + ' dari 6</b> — ' +
      (n < 6 ? 'aktifkan lalu uji modifier yang tersisa.' : 'semua perilaku sudah kamu uji.');
  }

  function mark(key) { tried[key] = true; tally(); }

  var card = document.getElementById('card');
  var inner = document.getElementById('inner');
  var btn = document.getElementById('btn');

  // Satu klik diproses seperti Vue: capture (opsional) lalu target lalu bubble
  function onClick(e) {
    var t = e.target;
    var nama = t === btn ? 'tombol' : (t === inner ? 'area dalam' : 'kartu');
    var indukSudahJalan = false;

    if (on.capture) {
      mark('capture');
      say('capture: handler <b>kartu</b> berjalan sebelum ' + nama);
      indukSudahJalan = true;
    }

    if (on.once && onceUsed) {
      say('once: handler ' + nama + ' sudah dilepas, tidak berjalan lagi');
    } else {
      if (on.once) { onceUsed = true; mark('once'); }
      say('handler <b>' + nama + '</b> berjalan (fase target)');
    }

    if (indukSudahJalan) return;

    if (t !== card && on.stop) {
      mark('stop');
      say('stop: event tidak naik ke induk — handler kartu dilewati');
    } else if (t !== card && on.self) {
      mark('self');
      say('self: handler kartu ditahan karena yang diklik adalah ' + nama);
    } else {
      say('bubble: handler <b>kartu</b> berjalan setelah ' + nama);
    }
  }

  card.addEventListener('click', onClick);

  var form = document.getElementById('form');
  form.onsubmit = function (e) {
    if (on.prevent) {
      mark('prevent');
      e.preventDefault();
      say('submit: <b>.prevent</b> — perilaku bawaan dibatalkan, halaman tidak dimuat ulang');
    } else {
      say('submit: TANPA .prevent — halaman dimuat ulang, state hilang');
    }
    say('handler submit berjalan — data siap dikirim');
  };

  var input = document.getElementById('input');
  input.onkeydown = function (e) {
    if (e.key === 'Enter') { e.preventDefault(); mark('enter'); say('keyup.enter — aksi pencarian dijalankan'); }
    if (e.key === 'Escape') { input.value = ''; say('keyup.esc — input dikosongkan'); }
  };

  tally();
  say('Klik area dalam, tombol, atau kartu untuk melihat alur event.');
</script>
</body>
</html>`,
      hint: 'Aktifkan satu modifier lalu klik tombol dan area dalam — perhatikan apakah handler induk ikut berjalan, apakah submit masih memuat ulang, dan apakah .once benar-benar hanya sekali.'
    },
    {
      type: 'tip',
      title: 'Tiga kebiasaan handler yang membuat template bersih',
      text: '<ol><li><b>Gunakan <code>@</code> bukan <code>v-on:</code>.</b> Sintaks ini jauh lebih mudah dipindai, dan konvensi komunitas Vue 3.</li><li><b>Tulis niat lewat modifier, bukan kode.</b> <code>@submit.prevent</code> lebih singkat dan lebih jelas daripada baris <code>event.preventDefault()</code> yang tersebar di banyak handler.</li><li><b>Pindahkan handler ke <code><script setup></code> begitu bertambah kompleks.</b> Logika di script bisa dibaca ulang, diuji, dan diberi nama yang bermakna.</li></ol>'
    },
    {
      type: 'warn',
      title: 'Jebakan event yang sering bikin bingung',
      text: '<ul><li><b>Lupa <code>.prevent</code> pada form.</b> Tanpanya, menekan Enter akan memuat ulang halaman dan seluruh state Vue lenyap seketika.</li><li><b>Modifier <code>.self</code> bukan pengganti <code>.stop</code>.</b> <code>.self</code> menahan handler elemen itu sendiri; event tetap menggelembung ke induk. Untuk menghentikan bubbling tetap pakai <code>.stop</code>.</li><li><b>Memasang <code>@click</code> pada elemen bersarang tanpa <code>.stop</code></b> sehingga satu klik memicu dua handler — kasus klasiknya tombol di dalam kartu yang juga mengtoggle kartu.</li><li><b>Menumpuk modifier tanpa urutan yang dipahami.</b> <code>.stop.prevent</code> dan <code>.prevent.stop</code> bekerja sama, tapi baca dulu apa yang terjadi sebelum menulis banyak sekaligus.</li><li><b>Menempel listener ganda</b> lewat <code>addEventListener</code> manual di <code>onMounted</code> untuk hal yang sudah bisa diselesaikan <code>@</code> — listener itu tidak ikut dibersihkan Vue.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['Event', 'Peristiwa yang dihasilkan browser atau pengguna — klik, ketik, scroll — yang bisa ditangkap elemen lewat listener.'],
        ['<code>v-on</code>', 'Direktif Vue untuk memasang event handler; singkatannya <code>@</code>, dipakai misal <code>@click="handler"</code>.'],
        ['Handler', 'Fungsi di <code><script setup></code> yang dipanggil ketika event terjadi; objek event dikirim sebagai argumen pertama.'],
        ['Inline expression', 'Ekspresi singkat yang ditulis langsung di template, misal <code>@click="jumlah += 1"</code>, untuk perubahan satu baris.'],
        ['<code>$event</code>', 'Variabel template berisi objek event asli, dipakai saat argumen handler sudah dipakai oleh argumen sendiri.'],
        ['<code>$el</code>', 'Elemen root milik komponen setelah terpasang; untuk target yang lebih spesifik gunakan template ref.'],
        ['Bubbling', 'Fase kenaikan event dari target ke induk; dihentikan dengan modifier <code>.stop</code>.'],
        ['Capture phase', 'Fase turun dari root ke target; handler menjalankannya lebih dulu dengan modifier <code>.capture</code>.'],
        ['Modifier', 'Akhiran pada direktif Vue (<code>.stop</code>, <code>.prevent</code>, <code>.enter</code>) yang mengubah cara event diproses tanpa menulis kode manual.'],
        ['Event alias', 'Nama keyboard bawaan Vue seperti <code>.enter</code>, <code>.esc</code>, <code>.delete</code> yang dipasang bersama <code>@keyup</code>/<code>@keydown</code>.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat komponen hitung mundur dengan dua tombol: satu memakai ekspresi inline <code>sisa -= 1</code> dan satu memakai method <code>kurangi()</code>; catat kapan masing-masing mulai terasa membingungkan.</li><li>Simulasikan modal: overlay dengan <code>@click.self="tutup"</code>, tombol di dalamnya dengan <code>@click.stop</code>, serta form dengan <code>@submit.prevent</code> — jelaskan apa yang terjadi bila satu modifier dihapus.</li><li>Buat kotak pencarian dengan <code>@keyup.enter</code> untuk mencari, <code>@keyup.esc</code> untuk mengosongkan, dan tombol dengan <code>@click.once</code> untuk klaim voucher.</li><li><b>Checkpoint:</b> kamu bisa membedakan method handler dan ekspresi inline, memakai <code>$event</code> untuk membaca objek event, serta memilih modifier <code>.stop/.prevent/.once/.capture/.self</code> dan modifier keyboard/mouse sesuai kebutuhan.</li></ol>'
    }
  ],
  recap: [
    '<b><code>v-on</code> dan <code>@</code> adalah direktif yang sama</b> — <code>@click="handler"</code> menempelkan perilaku pada elemen, dengan method handler untuk logika dan ekspresi inline untuk perubahan satu baris.',
    '<b><code>$event</code></b> membawa objek event ke dalam ekspresi inline, sedangkan <b><code>$el</code></b> menunjuk elemen root komponen — untuk target spesifik lebih baik pakai template ref.',
    '<b>Modifier</b> menggantikan kode teknis: <code>.stop</code> menghentikan bubbling, <code>.prevent</code> membatalkan aksi bawaan, <code>.once</code> menjalankan sekali, <code>.capture</code> membalik urutan, <code>.self</code> mengecek elemen yang diklik.',
    '<b>Handler yang rapi</b> menempatkan logika di <code><script setup></code>, membatasi ekspresi inline satu tujuan, dan menyusun modifier seperti kalimat yang mudah dibaca.'
  ]
});
