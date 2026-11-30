/* ============================================================
   Pelajaran Vue.js — 10: Component Dasar & Props
   (Roadmap Level 4 — bab Component)
   ============================================================ */
'use strict';

window.VUE_LESSONS = window.VUE_LESSONS || [];

window.VUE_LESSONS.push({
  id: 'component-props',
  title: 'Component Dasar & Props',
  chapter: 'Component',
  duration: '15 menit',
  intro: [
    'Sampai di sini, seluruh kode yang kamu tulis berada di satu file. Aplikasi nyata tidak begitu: daftar produk, kartu pengguna, tombol aksi, dan modal konfirmasi masing-masing punya aturannya sendiri. <b>Component adalah cara Vue memotong antarmuka menjadi berkas yang punya batas jelas</b> — punya template, punya data, punya nama, dan bisa dipakai ulang di mana saja.',
    'Bentuk komunikasi pertama antar komponen adalah <b>props</b>: data mengalir dari induk ke anak, satu arah, tidak bisa diubah oleh anak. Anggap seperti parameter fungsi — induk meneruskan nilai, anak hanya membacanya. Kebalikannya (anak memberi tahu induk) dibahas di pelajaran berikutnya lewat <code>emit</code>.',
    'Pelajaran ini membangun fondasi Level 4: membuat dan mengimpor komponen di <code><script setup></code>, konvensi penamaan, mendeklarasikan props dengan tipe, default, dan validasi, sampai memahami mengapa mengubah props langsung adalah anti-pola yang diam-diam membuat bug.'
  ],
  objectives: [
    'Menjelaskan manfaat memecah UI menjadi komponen serta menerapkan konvensi penamaan komponen Vue',
    'Mendeklarasikan props dengan <code>defineProps</code> beserta tipe, default, dan validasi',
    'Menerapkan pola one-way data flow dan menghindari kebiasaan memodifikasi props dari dalam komponen anak',
    'Membangun beberapa komponen dasar (Button, Card, Alert, Stat) yang dipakai ulang di berbagai halaman'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Mengapa UI harus dipecah: batas yang bisa diandalkan</h3><p>Ketika satu file berisi 600 baris template dan logika, kamu tidak punya cara mengetahui baris mana yang saling memengaruhi. Dengan komponen, kamu mendapatkan <b>batas yang bisa diandalkan</b>: komponen hanya berinteraksi lewat kanal resmi — props masuk, event keluar. Itu membuat perubahan aman, komponen bisa diuji sendiri, dan dua orang bisa mengerjakan dua komponen berbeda tanpa konflik.</p><table><thead><tr><th>Aspek</th><th>Tanpa komponen</th><th>Dengan komponen</th></tr></thead><tbody><tr><td><b>Perubahan</b></td><td>Mengubah satu baris bisa berdampak ke seluruh halaman</td><td>Berdampak di komponen itu saja, kanal interaksi terbatas</td></tr><tr><td><b>Penamaan</b></td><td>Sebutan "bagian biru di bawah"</td><td><code><ProductCard></code> — ide yang jelas untuk seluruh tim</td></tr><tr><td><b>Uji coba</b></td><td>Harus menjalankan seluruh halaman</td><td>Bisa dipasang di mana saja dengan data contoh</td></tr><tr><td><b>Ulang pakai</b></td><td>Salin-tempel, lalu dua versi mulai berbeda</td><td>Satu sumber, dipakai di 10 tempat</td></tr></tbody></table><p>Ukuran yang sehat: <b>satu komponen satu tanggung jawab</b>, kira-kira 50–200 baris. Bila judulnya sudah tidak bisa diucapkan dalam satu frasa, pecah lagi.</p>'
    },
    {
      type: 'example',
      title: 'Membuat dan memakai komponen pertama',
      lang: 'html',
      output: false,
      code: `<!-- src/components/BaseButton.vue -->
<template>
  <button class="btn" :class="variant" :disabled="disabled" :type="type">
    <slot />
  </button>
</template>

<script setup>
// Props dideklarasikan; template di atas langsung bisa memakainya
defineProps({
  variant: { type: String, default: 'primary' },
  disabled: { type: Boolean, default: false },
  type: { type: String, default: 'button' }
});
</script>

<style scoped>
.btn { padding: 8px 14px; border-radius: 8px; border: 1px solid transparent; font-weight: 600; }
.btn.primary { background: #2563eb; color: #fff; }
.btn.ghost { background: transparent; color: #2563eb; border-color: #2563eb; }
.btn:disabled { opacity: .5; cursor: not-allowed; }
</style>

<!-- src/App.vue — impor lokal lalu pakai dengan PascalCase -->
<script setup>
import BaseButton from './components/BaseButton.vue';
</script>

<template>
  <main>
    <BaseButton variant="primary" @click="simpan">Simpan</BaseButton>
    <BaseButton variant="ghost" :disabled="sedangMuat">Batal</BaseButton>
  </main>
</template>`,
      explain: [
        'Di <code><script setup></code>, impor otomatis menjadi bagian dari template — tidak ada registrasi manual seperti <code>components: {}</code> pada Options API.',
        'Nama file <code>BaseButton.vue</code> dipakai sebagai <code><BaseButton></code> (PascalCase); nama diawali kata seperti <code>Base</code>/<code>App</code> menandakan komponen generik siap pakai.',
        '<code><slot /></code> membuat isi tombol ditentukan pemakai, sehingga komponen ini melayani label apa pun tanpa prop <code>text</code>.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Props: kontrak data induk → anak</h3><p>Props adalah kontrak. Dengan <code>defineProps</code> (compiler macro, tidak perlu diimpor), kamu menyatakan bahwa komponen ini <b>butuh</b> data tertentu, bertipe apa, dan bila tidak diberikan apa nilainya. Kontrak itu membawa dua keuntungan sekaligus: template jelas tentang apa yang masuk, dan pengembang lain langsung tahu cara memakai komponenmu hanya dengan membaca deklarasinya.</p><p>Default untuk objek dan array harus berupa <b>fungsi pengembalik</b> — kalau tidak, semua instansi berbagi satu objek yang sama dan perubahan di komponen satu merambat ke komponen lain secara diam-diam.</p>'
    },
    {
      type: 'example',
      title: 'Tiga cara menulis props beserta konsekuensinya',
      lang: 'html',
      output: false,
      code: `<!-- 1) Bentuk ringkas: hanya daftar nama -->
<script setup>
const props = defineProps(['title', 'count']);
// props.title — tanpa validasi tipe, tanpa default
</script>

<!-- 2) Bentuk objek: tipe + default (untuk objek pakai fungsi) -->
<script setup>
const props = defineProps({
  title: { type: String, required: true },
  items: { type: Array, default: () => [] },
  active: { type: Boolean, default: false }
});
// 'required' menampilkan peringatan di console dev bila tidak diisi
</script>

<!-- 3) Bentuk ringkas TypeScript: tipe langsung terbaca -->
<script setup lang="ts">
interface Props {
  title: string;
  count?: number;
  items?: () => unknown[];
}
const props = defineProps<Props>();
</script>`,
      explain: [
        'Bentuk objek lebih baik daripada daftar nama karena menolak data salah tipe lebih awal: pengguna mengirim angka untuk <code>title</code>, devtools menandainya.',
        '<code>default: () => []</code> membuat setiap instansi punya array sendiri — inilah alasan default objek berbentuk fungsi.',
        'Dengan TypeScript, tipe membaca lebih ringkas dan langsung didukung autocompletion oleh Volar.'
      ]
    },
    {
      type: 'example',
      title: 'Satu komponen, empat gaya: Button, Card, Alert, Stat',
      lang: 'html',
      output: false,
      code: `<!-- StatCard.vue — data angka yang bisa dipakai di dashboard mana pun -->
<template>
  <article class="stat">
    <p class="label">{{ label }}</p>
    <p class="value">{{ display }}</p>
    <p v-if="trend" class="trend" :class="trend > 0 ? 'up' : 'down'">
      {{ trend > 0 ? '▲' : '▼' }} {{ Math.abs(trend) }}%
    </p>
  </article>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  label: { type: String, required: true },
  value: { type: Number, required: true },
  prefix: { type: String, default: '' },
  trend: { type: Number, default: 0 }
});

const display = computed(() => props.prefix + props.value.toLocaleString('id-ID'));
</script>

<!-- Alert.vue — level pesan + slot untuk isi -->
<template>
  <div class="alert" :role="level === 'error' ? 'alert' : 'status'">
    <b>{{ title }}</b>
    <slot />
  </div>
</template>

<script setup>
defineProps({
  title: { type: String, default: 'Informasi' },
  level: { type: String, default: 'info', validator: (v) => ['info', 'success', 'error'].includes(v) }
});
</script>`,
      explain: [
        '<code>Math.abs</code> dan label arah menangani tren positif maupun negatif tanpa perlu dua komponen terpisah.',
        '<code>validator</code> memberi peringatan spesifik saat nilai di luar daftar diizinkan masuk — lebih membantu daripada sekadar <code>String</code>.',
        'Kedua komponen ini tidak tahu datang dari mana: statistik dari API, peringatan dari form. Itulah tanda komponen yang benar-benar reusable.'
      ]
    },
    {
      type: 'text',
      html: `<h3>One-way data flow: mengapa anak tidak boleh mengubah props</h3><p>Vue memberi peringatan keras bila kamu menulis <code>props.title = "x"</code> di komponen anak. Peringatan itu bukan sekadar formalitas: props adalah <b>salinan yang dikendalikan induk</b>. Begitu anak menimpanya, dua sumber kebenaran muncul — induk percaya nilainya A, anak menampilkan B — dan ketika induk me-render ulang, perubahan anak lenyap tanpa jejak.</p><p>Pola yang benar selalu sama: <b>anak meminta, induk memutuskan</b>. Anak menyatakan keinginannya lewat event, induk mengubah datanya sendiri, lalu nilai baru mengalir turun kembali sebagai props.</p><figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 250" width="760" role="img" aria-label="Diagram alur data satu arah: induk memegang state lalu mengirim props ke anak, anak mengirim balik event ketika ada interaksi, induk memperbarui state dan data mengalir turun lagi">
        <text x="380" y="30" class="u-title" text-anchor="middle">Alur data satu arah dengan balasan berupa event</text>
        <rect x="60" y="70" width="240" height="80" rx="10" class="u-hl"/>
        <text x="180" y="103" class="u-title" text-anchor="middle">Parent — memegang state</text>
        <text x="180" y="128" class="u-lbl" text-anchor="middle">title, items, disabled</text>
        <rect x="460" y="70" width="240" height="80" rx="10" class="u-box"/>
        <text x="580" y="103" class="u-title" text-anchor="middle">Child — membaca & memberi tahu</text>
        <text x="580" y="128" class="u-lbl" text-anchor="middle">props masuk · emit keluar</text>
        <line x1="304" y1="95" x2="454" y2="95" class="u-line" marker-end="url(#u-arrow)"/>
        <text x="379" y="86" class="u-lbl" text-anchor="middle">props</text>
        <line x1="456" y1="135" x2="310" y2="135" class="u-line" marker-end="url(#u-arrow)"/>
        <text x="379" y="156" class="u-lbl" text-anchor="middle">emit('update', …)</text>
        <text x="380" y="205" class="u-lbl" text-anchor="middle">Induk menerima event → mengubah state → nilai baru turun lagi</text>
        <text x="380" y="230" class="u-lbl" text-anchor="middle">Satu sumber kebenaran tetap di induk</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 10.1</b> — Props mengalir ke bawah, event mengalir ke atas; tidak ada dua pihak yang mengubah data yang sama.</figcaption></figure>`
    },
    {
      type: 'example',
      title: 'Salah: mengubah props. Benar: meminta lewat event',
      lang: 'html',
      output: false,
      code: `<!-- ❌ Salah: melewati kontrak dan memicu peringatan -->
<script setup>
const props = defineProps(['title']);
function ubahJudul() {
  props.title = 'Judul baru'; // [Vue warn] Setters pada prop "title" tidak didukung
}
</script>

<!-- ✅ Benar: anak menyatakan keinginan, induk yang memutuskan -->
<!-- Child: SearchBox.vue -->
<script setup>
defineProps({ modelValue: String });
const emit = defineEmits(['update:modelValue']);

function onInput(e) {
  emit('update:modelValue', e.target.value); // hanya memberi tahu
}
</script>

<template>
  <input :value="modelValue" @input="onInput" placeholder="Cari…" />
</template>

<!-- Parent: memegang kebenaran -->
<script setup>
import { ref } from 'vue';
import SearchBox from './SearchBox.vue';
const keyword = ref('');
</script>

<template>
  <SearchBox v-model="keyword" />
  <p>Kata kunci: {{ keyword || '(kosong)' }}</p>
</template>`,
      explain: [
        'Pola <code>modelValue</code> + <code>update:modelValue</code> adalah anatomi di balik <code>v-model</code> pada komponen — dibahas tuntas di pelajaran emits.',
        'Induk tetap satu-satunya pemilik <code>keyword</code>, sehingga komponen lain (tombol reset, label hasil) bisa membaca nilai yang sama tanpa menyimpan salinan.',
        'Kalau anak butuh nilai turunan dari props (misal kapitalisasi), hitung dengan <code>computed</code> di dalam anak — itu membaca, bukan mengubah.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: props turun, event naik',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 14px; background: #f1f5f9; color: #0f172a; }
  .wrap { display: flex; gap: 14px; max-width: 760px; margin: 0 auto; }
  .box { flex: 1; background: #fff; border: 1px solid #e2e8f0; border-radius: 10px; padding: 12px; }
  h5 { margin: 0 0 8px; font-size: 13px; text-transform: uppercase; letter-spacing: .05em; color: #64748b; }
  .props { background: #eef2ff; border: 1px dashed #6366f1; border-radius: 8px; padding: 8px;
           font-family: ui-monospace, monospace; font-size: 12px; white-space: pre-wrap; min-height: 66px; }
  .child { background: #f0fdf4; border: 1px solid #86efac; border-radius: 8px; padding: 10px; }
  .child b { display: block; margin-bottom: 4px; }
  .row { display: flex; gap: 6px; margin-top: 8px; align-items: center; }
  input[type=text] { flex: 1; padding: 7px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 13px; }
  button { padding: 7px 11px; border: none; border-radius: 6px; background: #2563eb; color: #fff;
           cursor: pointer; font-size: 12.5px; font-weight: 600; }
  .log { margin-top: 10px; font-size: 12px; color: #475569; min-height: 46px;
         background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 8px; }
  .warn { margin-top: 8px; font-size: 12px; color: #b91c1c; background: #fef2f2;
          border: 1px solid #fecaca; border-radius: 6px; padding: 7px; display: none; }
  .ok { color: #15803d; }
</style>
</head>
<body>
<div class="wrap">
  <div class="box">
    <h5>Parent — memegang state</h5>
    <div class="props" id="state">title: "Produk"
disabled: false</div>
    <div class="row">
      <button id="btnToggle">Ubah disabled</button>
      <button id="btnReset">Reset</button>
    </div>
    <div class="warn" id="warn">⚠ Anak mencoba mengubah props → peringatan Vue muncul.</div>
  </div>

  <div class="box">
    <h5>Child — menerima props, mengirim event</h5>
    <div class="child">
      <b id="childTitle">Produk</b>
      <span id="childState">Tombol aktif</span>
      <div class="row">
        <input type="text" id="rename" placeholder="Ketik judul baru lalu Enter" />
        <button id="btnAnak">Kirim event</button>
        <button id="btnSalah" style="background:#dc2626">Ubah props langsung</button>
      </div>
    </div>
    <div class="log" id="log">Belum ada event.</div>
  </div>
</div>

<script>
  var state = { title: 'Produk', disabled: false };
  var log = document.getElementById('log');

  function render() {
    document.getElementById('state').textContent =
      'title: "' + state.title + '"\\ndisabled: ' + state.disabled;
    document.getElementById('childTitle').textContent = state.title;
    document.getElementById('childState').textContent =
      state.disabled ? 'Tombol nonaktif (disabled)' : 'Tombol aktif';
    document.getElementById('childState').className = state.disabled ? '' : 'ok';
  }

  function catat(t) { log.innerHTML = t; }

  document.getElementById('btnToggle').onclick = function () {
    state.disabled = !state.disabled;
    render();
    catat('Parent: state.disabled → <b>' + state.disabled + '</b>, lalu props diperbarui turun.');
  };

  document.getElementById('btnAnak').onclick = function () {
    var v = document.getElementById('rename').value.trim() || 'Tanpa Judul';
    catat('Child: emit("update:title", "' + v + '") → parent menerima dan mengubah state.');
    state.title = v; render();
    document.getElementById('rename').value = '';
  };

  document.getElementById('rename').onkeydown = function (e) {
    if (e.key === 'Enter') document.getElementById('btnAnak').click();
  };

  document.getElementById('btnSalah').onclick = function () {
    document.getElementById('warn').style.display = 'block';
    catat('Child: props.title = "x" → <b>ditolak</b> Vue. Nilai induk tidak berubah: "' +
          state.title + '" tetap.');
    setTimeout(function () { document.getElementById('warn').style.display = 'none'; }, 2600);
  };

  document.getElementById('btnReset').onclick = function () {
    state = { title: 'Produk', disabled: false }; render();
    catat('Parent: state dikembalikan ke nilai awal.');
  };

  render();
</script>
</body>
</html>`,
      hint: 'Klik "Ubah props langsung" untuk melihat pola yang dilarang, lalu kirim judul baru lewat event — hanya jalur kedua yang benar-benar memperbarui state induk.'
    },
    {
      type: 'text',
      html: '<h3>Nama, tipe, dan perilaku: membaca komponen orang lain</h3><p>Selain props, ada tiga hal yang menentukan kualitas komponen: <b>nama</b> yang mudah ditebak, <b>ukuran</b> yang masih bisa dipahami dalam satu layar, dan <b>satu tanggung jawab</b>. Komponen yang menerima <code>title</code>, <code>items</code>, <code>mode</code>, <code>theme</code>, dan <code>onSubmit</code> sekaligus hampir pasti sebenarnya terdiri dari dua atau tiga komponen yang belum dipisah.</p><p>Perhatikan juga bahwa <code>disabled</code> bertipe <code>Boolean</code> punya perilaku khusus: menulis <code><Btn disabled></code> tanpa nilai sudah menghasilkan <code>true</code> — sama seperti HTML aslinya.</p>'
    },
    {
      type: 'tip',
      title: 'Empat kebiasaan menulis komponen yang sehat',
      text: '<ol><li><b>Mulai dari pemakaian, bukan dari definisi.</b> Tulis dulu <code><ProductCard :product="p" @buy="…" /></code> di halaman, baru implementasikan — API-nya langsung terasa wajar.</li><li><b>Default yang membuat komponen tetap berguna</b> saat props kosong: sediakan <code>default</code> untuk hal yang opsional, <code>required</code> untuk hal yang membuat komponen tak berarti.</li><li><b>Kumpulkan props jadi satu objek</b> (tipe <code>Object</code>/<code>Array</code>) bila jumlahnya lebih dari empat — misal <code>:product="product"</code> alih-alih <code>:name :price :stock :image</code>.</li><li><b>Uji dengan data contoh</b> di komponennya sendiri sebelum menyambungkannya ke aplikasi.</li></ol>'
    },
    {
      type: 'warn',
      title: 'Empat jebakan props untuk pemula',
      text: '<ul><li><b>Mengubah props dari dalam anak</b> — memicu peringatan dan membuat dua sumber kebenaran. Kirim event sebagai gantinya.</li><li><b>Default objek ditulis sebagai literal</b> (<code>default: []</code>) — seluruh instansi memakai array yang sama. Gunakan <code>default: () => []</code>.</li><li><b>Nama props diawali <code>data-</code>, <code>key</code>, atau <code>ref</code></b> — nama itu bermakna khusus di DOM dan sebagian diblokir Vue.</li><li><b>Menghapus props karena berubah</b> lalu menambahnya kembali tanpa mengecek pemakaian — gunakan Devtools untuk melihat komponen mana yang menerima props apa.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['Component', 'Unit UI yang berdiri sendiri: template, logika, dan gaya tersendiri dengan batas interaksi yang jelas.'],
        ['<code>defineProps</code>', 'Compiler macro untuk mendeklarasikan props di <code><script setup></code>; tidak perlu diimpor.'],
        ['Props', 'Input satu arah dari induk ke anak; anak hanya membaca, induk yang memilikinya.'],
        ['One-way data flow', 'Prinsip data hanya mengalir turun lewat props; perubahan hanya boleh terjadi di pemilik data.'],
        ['Default value', 'Nilai bawaan ketika props tidak dikirim; untuk objek/array harus berupa fungsi pengembalik.'],
        ['Validator', 'Fungsi pada deklarasi props yang mengecek nilai yang diterima dan memberi peringatan saat tidak valid.'],
        ['<code>required</code>', 'Penanda bahwa props wajib diisi; di console development akan muncul peringatan bila kosong.'],
        ['Fallthrough attributes', 'Atribut yang tidak dideklarasikan sebagai props (mis. <code>class</code>, <code>id</code>) dan jatuh ke elemen akar.'],
        ['PascalCase', 'Konvensi penamaan komponen: <code>BaseButton</code>, <code>ProductCard</code> — dipakai saat import dan di template.'],
        ['Reusable', 'Sifat komponen yang berguna di banyak tempat karena tidak terikat data atau struktur halaman tertentu.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat komponen <code>Avatar.vue</code> yang menerima <code>name</code>, <code>size</code>, dan <code>src</code> (defaultnya kosong), lalu menampilkan inisial ketika <code>src</code> tidak ada. Pakai di tiga halaman berbeda dengan ukuran berbeda.</li><li>Praktikkan "tulis pemakaian dulu": tetapkan API <code><ModalConfirm :open="…" @confirm="…" @cancel="…"></code> sebelum membuka file komponennya, lalu implementasikan.</li><li>Tambahkan <code>validator</code> pada props <code>size</code> yang hanya mengizinkan <code>sm</code>/<code>md</code>/<code>lg</code>, lalu sengaja kirim nilai salah dan baca peringatan di console.</li><li><b>Checkpoint:</b> kamu mampu membuat komponen baru beserta props bertipe dan default, menjelaskan mengapa props tidak boleh diubah, serta memutuskan kapan satu komponen layak dipecah.</li></ol>'
    }
  ],
  recap: [
    'Komponen memotong UI menjadi <b>batas yang bisa diandalkan</b>: interaksi terbatas lewat props (masuk) dan event (keluar), sehingga perubahan aman dan kode bisa diuji per bagian.',
    '<code>defineProps</code> mendeklarasikan kontrak data — lengkap dengan tipe, <code>required</code>, default (fungsi untuk objek/array), dan <code>validator</code>.',
    'Props bersifat <b>one-way data flow</b>: anak tidak pernah mengubahnya; ia meminta lewat event, induk mengubah state, lalu nilai baru turun kembali.',
    'Komponen sehat punya nama yang mudah ditebak, satu tanggung jawab, dan default yang tetap membuatnya berguna saat data kosong.'
  ]
});
