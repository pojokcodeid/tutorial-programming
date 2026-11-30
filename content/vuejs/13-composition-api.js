/* ============================================================
   Pelajaran Vue.js — 13: Composition API & <script setup>
   (Roadmap Level 6 — bab Composition API)
   ============================================================ */
'use strict';

window.VUE_LESSONS = window.VUE_LESSONS || [];

window.VUE_LESSONS.push({
  id: 'composition-api',
  title: 'Composition API & <script setup>',
  chapter: 'Composition API',
  duration: '16 menit',
  intro: [
    'Options API mengelompokkan kode berdasarkan <i>jenisnya</i>: semua data di <code>data()</code>, semua metode di <code>methods</code>, semua pengamat di <code>watch</code>. Bagus untuk file kecil, melelahkan untuk file besar — untuk menambah satu fitur kamu membuka empat blok yang berbeda, dan logika yang sama terpecah menjadi potongan-potongan yang sulit dipindahkan. <b>Composition API membaliknya: kode dikelompokkan menurut fitur yang sedang dikerjakan</b>, lalu kelompok itu bisa dipindah utuh ke composable.',
    'Setelah diperkenalkan di Vue 3, pendekatan ini kini menjadi cara baku menulis Vue — terutama lewat <code><script setup></code>, sintaks compiler yang membuat seluruh deklarasi di bagian script langsung tersedia di template tanpa objek <code>return</code> apa pun.',
    'Pelajaran ini merangkum cara kerja <code>setup</code>, membaca ulang API reaktif dari sudut Composition, mengenal helper seperti <code>toRef</code>, <code>unref</code>, <code>shallowRef</code>, <code>readonly</code>, <code>markRaw</code>, serta menguasai compiler macro: <code>defineProps</code>, <code>defineEmits</code>, <code>defineExpose</code>, <code>defineOptions</code>, dan <code>defineModel</code>.'
  ],
  objectives: [
    'Menjelaskan batas dan keterbatasan Options API sehingga tahu persis apa yang diperbaiki Composition API',
    'Menulis komponen dengan <code><script setup></code> dan memahami urutan eksekusi <code>setup()</code>',
    'Menggunakan helper referensi (<code>toRef</code>, <code>toRefs</code>, <code>unref</code>, <code>isRef</code>) serta pilihan granularitas (<code>shallowRef</code>, <code>readonly</code>, <code>markRaw</code>) secara tepat sasaran',
    'Menggunakan seluruh compiler macro (<code>defineProps</code>, <code>defineEmits</code>, <code>defineExpose</code>, <code>defineOptions</code>, <code>defineModel</code>) tanpa impor apa pun'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Options API: apa yang terpecah dan apa yang tidak bisa dipindah</h3><p>Bayangkan satu komponen keranjang belanja yang memuat daftar produk, kupon, dan logika pengiriman. Di Options API, kode pengiriman tersebar: nilai ongkir di <code>data</code>, perhitungannya di <code>computed</code>, pemanggilan API-nya di <code>methods</code>, dan pemantauannya di <code>watch</code>. Tidak ada satu pun tempat yang bisa kamu blok lalu salin untuk memakainya di halaman checkout.</p><table><thead><tr><th>Aspek</th><th>Options API</th><th>Composition API</th></tr></thead><tbody><tr><td><b>Pengelompokan</b></td><td>Berdasarkan jenis kode</td><td>Berdasarkan fitur</td></tr><tr><td><b>Memindahkan logika</b></td><td>Buka banyak blok, salin satu per satu</td><td>Blok <code>setup</code> atau composable utuh</td></tr><tr><td><b>TypeScript</b></td><td>Butuh <code>defineComponent</code> & tipuan tipe</td><td>Alami: deklarasi biasa</td></tr><tr><td><b>Keterbacaan file kecil</b></td><td>Sangat jelas dan terstruktur</td><td>Juga jelas, asal penamaan rapi</td></tr><tr><td><b>Ulang pakai</b></td><td>Mixin (berisiko tabrakan nama)</td><td>Composable (explicit, aman)</td></tr></tbody></table><p>Vue tetap mendukung Options API sepenuhnya — tidak ada alasan untuk buru-buru memindahkan proyek lama. Tapi untuk <b>proyek baru, <code><script setup></code> adalah default</b>.</p>'
    },
    {
      type: 'example',
      title: 'Satu fitur dalam dua gaya: apa yang berubah sebenarnya',
      lang: 'html',
      output: false,
      code: `<!-- GAYA 1 — Options API: logika satu fitur tersebar di tiga blok -->
<script>
export default {
  data() {
    return { quantity: 1, price: 24000 };
  },
  computed: {
    subtotal() { return this.quantity * this.price; }
  },
  methods: {
    tambah() { this.quantity++; },
    kurangi() { if (this.quantity > 1) this.quantity--; }
  },
  watch: {
    quantity(v) { console.log('quantity berubah jadi', v); }
  }
};
</script>

<!-- GAYA 2 — Composition API: satu fitur, satu blok, siap dipindah -->
<script setup>
import { ref, computed, watch } from 'vue';

const quantity = ref(1);
const price = 24000;

const subtotal = computed(() => quantity.value * price);

function tambah() { quantity.value++; }
function kurangi() { if (quantity.value > 1) quantity.value--; }

watch(quantity, (v) => console.log('quantity berubah jadi', v));
// Tidak ada "return" — seluruh deklarasi di atas otomatis tersedia di template
</script>`,
      explain: [
        'Tidak ada <code>this</code> sama sekali: nilai dipanggil langsung lewat <code>quantity.value</code> di script, sementara di template cukup <code>{{ quantity }}</code>.',
        'Blok pertama dan kedua melakukan hal identik; perbedaannya hanya letak pengelompokan — dan gaya kedua bisa langsung dijadikan composable.',
        '<code><script setup></code> menghapus boilerplate <code>return</code>, <code>export default</code>, dan pendaftaran komponen lokal.'
      ]
    },
    {
      type: 'text',
      html: `<h3>Urutan eksekusi <code>setup</code> dan template</h3><p><code>setup()</code> dijalankan <b>sekali</b> saat komponen dibuat, tepat sebelum template dirender untuk pertama kali. Pada titik itu, elemen DOM belum ada — jangan menulis akses <code>document</code> atau query elemen di dalamnya; gunakan <code>onMounted</code> (pelajaran berikutnya). Karena hanya berjalan sekali, seluruh isi <code>setup</code> adalah lingkup (closure) pribadi komponen itu: tidak ada risiko dua komponen berbagi variabel.</p><p>Perhatikan juga perbedaan perilaku saat dipakai bersama Options API: bila komponen punya <code>data</code>/<code>methods</code>, isi <code>setup</code> mengembalikan props dan bindings — tetapi gaya modern memilih salah satu, bukan mencampurnya.</p><pre class="mini"><code>1. Props diterima <script setup> dievaluasi
2. Sesi/reactive state dibuat (sekali)
3. Template dirender dengan bindings itu
4. onMounted → DOM siap (bila ada)
5. Perubahan state → render ulang terbatas
6. onUnmounted → bersih-bersih, lingkup dibuang</code></pre>`
    },
    {
      type: 'example',
      title: 'setup() eksplisit vs <script setup> — kapan masing-masing',
      lang: 'html',
      output: false,
      code: `// Bentuk eksplisit (jarang dipakai sekarang, tapi berguna untuk memahami apa yang terjadi)
import { h } from 'vue';

export default {
  setup(props, { attrs, slots, emit }) {
    console.log('setup berjalan sekali sebelum render');
    return () => h('p', null, 'Setup yang mengembalikan render function');
  }
};

// Bentuk compiler yang dipakai hampir semua proyek:
// <script setup> — otomatis return-able, HMR jalan per komponen, dan komponen lokal
// tidak perlu didaftarkan satu per satu.
<script setup>
import TheHeader from './TheHeader.vue';   // langsung dipakai di template
const judul = 'Dasbor';
</script>

<template>
  <TheHeader :title="judul" />
</template>`,
      explain: [
        'Fungsi yang dikembalikan <code>setup</code> adalah <i>render function</i> — Vue memanggilnya untuk menghasilkan node virtual.',
        '<code><script setup></code> melakukan hal yang sama otomatis, dengan tambahan keuntungan analisis statis: Vue tahu template memakai apa saja sehingga impor mati bisa dibuang (tree shaking).',
        'Bila sebuah propertinya hanya diketahui saat runtime (mis. berdasarkan hasil fetching), <code>setup()</code> biasa kadang masih dipilih — tetapi sebagian besar kasus cukup dengan <code><script setup></code>.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Helper referensi: menjembatani nilai biasa dan ref</h3><p>Composition API punya beberapa alat kecil yang sering terlupakan padahal menyelesaikan masalah nyata: mengambil satu properti objek reactive agar tetap reaktif (<code>toRef</code>), mengubah seluruh objek menjadi kumpulan ref (<code>toRefs</code>), membaca nilai apa pun tanpa peduli itu ref atau bukan (<code>unref</code>), dan memeriksa tipe dengan aman (<code>isRef</code>). Empat kecil ini membuat composable bisa menerima input yang tidak selalu berupa <code>ref</code> tanpa kehilangan reaktivitas.</p>'
    },
    {
      type: 'example',
      title: 'toRef, toRefs, unref, isRef — empat alat kecil yang menyelesaikan masalah nyata',
      lang: 'html',
      output: false,
      code: `import { reactive, ref, toRef, toRefs, unref, isRef, computed } from 'vue';

const user = reactive({ name: 'Dinda', age: 24 });

// 1) toRef: satu baris reactive → ref yang tetap terhubung ke aslinya
const ageRef = toRef(user, 'age');
ageRef.value = 25;
console.log(user.age); // 25 — keduanya berubah bersama

// 2) toRefs: seluruh objek → kumpulan ref (berguna saat melempar ke fungsi)
function tampilkan({ name, age }) {
  console.log(name.value, age.value); // harus pakai .value
}
tampilkan(toRefs(user));

// 3) unref: aman untuk parameter yang mungkin ref atau bukan
const nilai = ref(10);
console.log(unref(nilai));  // 10
console.log(unref(5));      // 5 — tetap jalan

// 4) isRef: percabangan berdasarkan tipe
const tampil = computed(() => (isRef(nilai) ? nilai.value : nilai) + ' unit');`,
      explain: [
        '<code>toRef</code> menjaga koneksi ke objek asli — bukan salinan statis; kalau <code>user.age</code> berubah dari tempat lain, <code>ageRef</code> ikut berubah.',
        '<code>toRefs</code> cocok untuk menyebar props objek ke dalam fungsi reaktif, dengan konsekuensi akses memakai <code>.value</code>.',
        '<code>unref(x)</code> hanyalah <code>isRef(x) ? x.value : x</code> — berguna pada composable yang menerima nilai campuran.'
      ]
    },
    {
      type: 'example',
      title: 'shallowRef, readonly, markRaw: memilih granularitas reaktivitas',
      lang: 'html',
      output: false,
      code: `import { ref, shallowRef, reactive, readonly, markRaw, watchEffect } from 'vue';

// shallowRef: hanya referensi yang dipantau — cocok untuk data besar yang diganti utuh
const daftar10Ribu = shallowRef([]);
daftar10Ribu.value = hasilBaruDariApi; // memicu render
daftar10Ribu.value[0].nama = 'Baru';    // TIDAK memicu render (mutasi internal)

// readonly: lapisan pelindung — aman diberikan ke komponen yang hanya boleh membaca
const konfigurasi = readonly({ tema: 'gelap', fiturBeta: false });

// markRaw: objek yang tidak perlu sama sekali di-proxy (class instance, pustaka chart)
const peta = markRaw(new Map());
state.peta = peta; // Vue tidak membuang waktu membuat proxy reaktif di atasnya

// Kapan harus ekstra hati-hati? Saat menonton objek besar:
watchEffect(() => {
  console.log('panjang:', daftar10Ribu.value.length); // hanya berubah saat referensi berganti
});`,
      explain: [
        '<code>shallowRef</code> menghemat biaya proxy pada struktur berukuran besar; kontraknya adalah kamu mengganti seluruh nilai, bukan memotong-motongnya.',
        '<code>readonly</code> cocok untuk konfigurasi dan data turunan yang tidak boleh diubah komponen lain — pelanggaran terdeteksi di development.',
        '<code>markRaw</code> menghindari proxy yang justru merusak objek non-plain (mis. instance <code>Map</code>, <code>Set</code>, class) atau memperlambat render.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Compiler macro: lima alat yang tidak perlu diimpor</h3><p><code>defineProps</code>, <code>defineEmits</code>, <code>defineExpose</code>, <code>defineOptions</code>, dan <code>defineModel</code> adalah <b>macro compiler</b> — dikenali oleh compiler Vue dan sengaja tidak diimpor. Mereka harus ditulis di dalam <code><script setup></code> langsung (boleh tanpa tanda kurung bila dipakai sebagai deklarasi) dan berfungsi sebagai kontrak API komponen yang dibaca oleh analisis statis Vue, Devtools, maupun Volar.</p><p>Konsep <code>nextTick</code> melengkapi bagian ini: Vue memperbarui DOM secara tertunda (batching), jadi setelah mengubah state, DOM belum tentu ter-update. Bila kamu perlu membaca atau mengukur DOM setelah perubahan, bungkus dengan <code>await nextTick()</code>.</p>'
    },
    {
      type: 'example',
      title: 'Lima macro + nextTick dalam satu komponen utuh',
      lang: 'html',
      output: false,
      code: `<script setup>
import { nextTick, ref } from 'vue';

// 1) defineProps — kontrak input
const props = defineProps({
  modelValue: { type: String, default: '' },
  label: { type: String, default: 'Ketik' }
});

// 2) defineEmits — kontrak output
const emit = defineEmits(['save', 'update:modelValue']);

// 3) defineOptions — metadata komponen yang dulu butuh blok terpisah
defineOptions({ name: 'NoteEditor', inheritAttrs: false });

// 4) defineModel (Vue 3.4+) — v-model bawaan tanpa boilerplate modelValue
const model = defineModel();

// 5) defineExpose — membuka API terbatas saat komponen dirujuk dengan ref
function fokus() {
  input.value?.focus();
}
defineExpose({ fokus });

const input = ref(null);
const teks = ref(props.modelValue);

async function simpan() {
  emit('save', teks.value);
  await nextTick(); // DOM sudah diperbarui pada titik ini
  console.log('tinggi elemen setelah render:', input.value?.offsetHeight);
}
</script>

<template>
  <label>{{ label }}
    <input ref="input" v-model="model" @keyup.enter="simpan" />
  </label>
</template>`,
      explain: [
        'Tidak ada <code>import { defineProps }</code> — menulisnya justru memicu error karena merupakan macro compiler.',
        '<code>defineModel()</code> menghapus pola berulang <code>modelValue</code> + <code>update:modelValue</code> yang dulu harus ditulis manual.',
        '<code>await nextTick()</code> menjamin operasi DOM setelah render — berguna untuk animasi, pengukuran tinggi, dan fokus.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: satu fitur pindah dari Options API ke Composition API',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 14px; background: #f1f5f9; color: #0f172a; }
  .wrap { max-width: 780px; margin: 0 auto; }
  .tabs { display: flex; gap: 6px; margin-bottom: 10px; }
  .tabs button { padding: 8px 14px; border: 1px solid #cbd5e1; background: #fff; color: #334155;
                 border-radius: 7px; cursor: pointer; font-weight: 700; font-size: 12.5px; }
  .tabs button.on { background: #2563eb; border-color: #2563eb; color: #fff; }
  .panel { background: #fff; border: 1px solid #e2e8f0; border-radius: 10px; padding: 12px; }
  pre { margin: 0; font-family: ui-monospace, monospace; font-size: 12px; line-height: 1.5;
        background: #0f172a; color: #e2e8f0; padding: 12px; border-radius: 8px;
        overflow-x: auto; white-space: pre; }
  .k { color: #93c5fd; } .s { color: #fca5a5; } .c { color: #64748b; }
  .stats { display: flex; gap: 8px; margin-top: 10px; flex-wrap: wrap; }
  .chip { background: #eef2ff; border: 1px solid #c7d2fe; color: #3730a3;
          border-radius: 999px; padding: 5px 11px; font-size: 11.5px; font-weight: 700; }
  .note { margin-top: 10px; font-size: 12.5px; color: #475569; background: #f8fafc;
          border-left: 3px solid #2563eb; padding: 8px 10px; }
</style>
</head>
<body>
<div class="wrap">
  <div class="tabs" id="tabs">
    <button data-v="opt" class="on">Options API</button>
    <button data-v="comp">Composition API + script setup</button>
  </div>
  <div class="panel">
    <pre id="code"></pre>
    <div class="stats" id="stats"></div>
    <div class="note" id="note"></div>
  </div>
</div>

<script>
  var views = {
    opt: {
      code:
'<span class="c">// Logika satu fitur "subtotal keranjang"</span>\\n' +
'<span class="k">export default</span> {\\n' +
'  data() { <span class="k">return</span> { qty: 1, price: 24000 } },   <span class="c">// 1. data</span>\\n' +
'  computed: { subtotal() {...} },                   <span class="c">// 2. computed</span>\\n' +
'  methods: { tambah() {...}, kurangi() {...} },     <span class="c">// 3. methods</span>\\n' +
'  watch: { qty(v) {...} }                           <span class="c">// 4. watch</span>\\n' +
'}',
      stats: ['4 blok terpisah', 'sulit dipindah utuh', 'butuh this.'],
      note: 'Menambah satu fitur berarti membuka empat blok berbeda. Untuk memakainya di halaman lain, semua blok harus disalin — atau diubah menjadi mixin yang punya risiko tabrakan nama.'
    },
    comp: {
      code:
'<span class="c">// <script setup> — satu blok per fitur, siap jadi composable</span>\\n' +
'<span class="k">const</span> qty = ref(1);\\n' +
'<span class="k">const</span> price = 24000;\\n' +
'<span class="k">const</span> subtotal = computed(() => qty.value * price);\\n' +
'<span class="k">function</span> tambah() { qty.value++; }\\n' +
'<span class="k">function</span> kurangi() { <span class="k">if</span> (qty.value > 1) qty.value--; }\\n' +
'watch(qty, (v) => console.log(<span class="s">"ubah"</span>, v));\\n' +
'<span class="c">// tidak ada this, tidak ada return</span>',
      stats: ['1 blok per fitur', 'pindah ke useCart()', 'tanpa this.'],
      note: 'Blok di atas bisa langsung dipindah ke composables/useCart.js tanpa mengubah satu baris pun — inilah alasan Composition API menang untuk proyek yang terus berkembang.'
    }
  };

  var tabs = document.getElementById('tabs');
  function pilih(v) {
    [].forEach.call(tabs.children, function (b) {
      b.className = b.getAttribute('data-v') === v ? 'on' : '';
    });
    var d = views[v];
    document.getElementById('code').innerHTML = d.code;
    document.getElementById('stats').innerHTML = d.stats.map(function (s) {
      return '<span class="chip">' + s + '</span>';
    }).join('');
    document.getElementById('note').innerHTML = d.note;
  }
  tabs.onclick = function (e) {
    if (e.target.tagName === 'BUTTON') pilih(e.target.getAttribute('data-v'));
  };
  pilih('opt');
</script>
</body>
</html>`,
      hint: 'Beralih di antara dua tab: perhatikan berapa banyak blok yang harus dibuka untuk satu fitur, dan apakah blok itu bisa dipindah utuh ke composable.'
    },
    {
      type: 'tip',
      title: 'Menulis <code><script setup></code> yang enak dibaca',
      text: '<ol><li><b>Urutkan berdasarkan alur baca:</b> props → emit → state → computed → fungsi (dari yang dipakai pertama ke terakhir).</li><li><b>Spasi di antara kelompok</b> (state / turunan / aksi / lifecycle) — pengelompokan visual menggantikan blok-blok Options API.</li><li><b>Definisikan fungsi sebelum dipakai oleh <code>computed</code></code></b> bila masih dalam satu blok, atau cukup definisikan sebagai <code>function</code> declaration agar ter-hoisting.</li><li><b>Pindahkan blok yang mulai berulang</b> ke <code>composables/useXxx.js</code> begitu komponen kedua membutuhkannya.</li></ol>'
    },
    {
      type: 'warn',
      title: 'Empat kesalahan transisi dari Options API',
      text: '<ul><li><b>Mencampur gaya</b> — <code>data()</code> dan <code>ref</code> untuk fitur yang sama membuat dua sumber kebenaran. Pilih satu per komponen.</li><li><b>Menulis <code>this.</code> di dalam <code><script setup></code></b> — <code>this</code> tidak terdefinisi; gunakan nama langsung dan <code>.value</code> di script.</li><li><b>Mengakses DOM di baris paling atas setup</b> — elemen belum ada. Tunggu <code>onMounted</code>.</li><li><b>Lupa <code>.value</code></code> saat menulis di script</b> — perubahan diam-diam tidak memicu render; beri tanda di editor dan gunakan Devtools untuk memeriksanya.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['Composition API', 'Cara menulis Vue dengan mengelompokkan logika berdasarkan fitur di dalam fungsi <code>setup</code>, diperkenalkan sejak Vue 3.'],
        ['<code><script setup></code>', 'Sintaks compiler yang membuat seluruh isi script tersedia di template otomatis, tanpa <code>export default</code> dan <code>return</code>.'],
        ['Compiler macro', 'Fungsi khusus yang dikenali compiler Vue (<code>defineProps</code>, <code>defineEmits</code>, <code>defineModel</code>, dll.) dan tidak boleh diimpor.'],
        ['<code>toRef</code>', 'Mengubah satu properti objek reactive menjadi <code>ref</code> yang tetap terhubung ke objek aslinya.'],
        ['<code>toRefs</code>', 'Mengubah seluruh objek reactive menjadi kumpulan ref satu per properti.'],
        ['<code>unref</code> / <code>isRef</code>', 'Membaca nilai dari parametern yang bisa ref atau bukan, dan memeriksanya secara aman.'],
        ['<code>shallowRef</code>', 'Ref yang hanya memantau perubahan referensi, bukan kedalaman objek — untuk data besar.'],
        ['<code>readonly</code>', 'Membungkus objek reactive dengan lapisan yang menolak perubahan, cocok untuk konfigurasi bersama.'],
        ['<code>markRaw</code>', 'Menandai objek agar tidak dibuatkan proxy reaktif — hemat dan mencegah kerusakan objek non-plain.'],
        ['<code>nextTick</code>', 'Promise yang terpenuhi setelah Vue selesai memperbarui DOM setelah perubahan state.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Ambil komponen pertamamu yang memakai Options API, tulis ulang dengan <code><script setup></code>, lalu catat blok mana saja yang akhirnya bisa langsung dijadikan fungsi biasa.</li><li>Buat komponen <code>CounterBox.vue</code> yang memakai <code>defineExpose({ reset })</code> agar induk bisa memanggil <code>counterRef.value.reset()</code> lewat <code>ref</code>.</li><li>Tunjukkan perbedaan perilaku <code>ref</code> vs <code>shallowRef</code> pada daftar 10.000 objek: ukur waktu render saat memutasi satu properti vs mengganti seluruh array.</li><li><b>Checkpoint:</b> kamu mampu menulis komponen <code><script setup></code> dari nol, memilih <code>toRef</code>/<code>shallowRef</code>/<code>markRaw</code> dengan tepat, serta memakai kelima compiler macro tanpa lupa bahwa semuanya tidak perlu diimpor.</li></ol>'
    }
  ],
  recap: [
    '<b>Composition API mengelompokkan kode berdasarkan fitur</b>, bukan jenisnya — satu fitur pindah ke composable tanpa menyusun ulang empat blok.',
    '<code><script setup></code> adalah cara baku: tanpa <code>export default</code>, tanpa <code>return</code>, tanpa <code>this</code>, dan nama langsung dipakai di template.',
    'Helper referensi (<code>toRef</code>, <code>toRefs</code>, <code>unref</code>, <code>isRef</code>) menjembatani ref dan nilai biasa; pilihan granularitas (<code>shallowRef</code>, <code>readonly</code>, <code>markRaw</code>) menghemat biaya reaktivitas pada data besar.',
    'Compiler macro (<code>defineProps</code>, <code>defineEmits</code>, <code>defineExpose</code>, <code>defineOptions</code>, <code>defineModel</code>) tidak diimpor, dan <code>await nextTick()</code> dipakai untuk membaca DOM setelah render.'
  ]
});
