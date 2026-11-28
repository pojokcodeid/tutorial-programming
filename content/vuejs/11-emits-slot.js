/* ============================================================
   Pelajaran Vue.js — 11: Emit, Slots, dan v-model Komponen
   (Roadmap Level 4 — bab Component)
   ============================================================ */
'use strict';

window.VUE_LESSONS = window.VUE_LESSONS || [];

window.VUE_LESSONS.push({
  id: 'emits-slot',
  title: 'Emit, Slots, dan v-model Komponen',
  chapter: 'Component',
  duration: '15 menit',
  intro: [
    'Pelajaran sebelumnya sudah memberi komponen satu pintu masuk bernama <b>props</b>. Tapi tombol yang tidak pernah bisa memberi tahu siapa pun bahwa ia ditekan hanyalah gambar mati. <b>Emit melengkapi kontrak itu</b>: anak mengirim kabar ke atas, lalu induk memutuskan apa yang harus dilakukan. Props turun, event naik — dua garis inilah tulang punggung komunikasi Vue.',
    'Ada satu kebutuhan yang tetap tidak terjawab oleh props, yaitu <b>konten</b>. Sering kali induk tidak hanya mengirim data, tapi juga ingin menentukan sendiri bagian UI di dalam komponen: judul kartu, isi modal, atau deretan tombol aksi. Di sinilah <code><slot></code> bekerja — komponen menyediakan lubang, induk mengisinya. Scoped slot bahkan membiarkan induk menulis tampilan berdasarkan data yang dimiliki anak.',
    'Pelajaran ini menutup trilogi API komponen Vue 3: <code>defineEmits</code> beserta payload dan validasinya, default/named/scoped slot lengkap dengan slot props serta <code>$attrs</code>, dan <code>v-model</code> yang ternyata hanyalah singkatan dari satu prop dan satu event — lengkap dengan <code>defineModel</code> bawaan Vue 3.4+ yang memangkas boilerplate-nya. Materi penutup adalah Mini Project <b>Reusable UI Kit</b>: Button, Input, Badge, Card, Modal, Alert, Dropdown, dan Loading.'
  ],
  objectives: [
    'Menjelaskan alur komunikasi dua arah pada komponen: props turun, emit naik, dan slot mengembalikan konten dari induk',
    'Menulis event dengan <code>defineEmits</code> beserta payload, validasi sintaks objek, serta pendeklarasian event agar listener tidak bocor ke <code>$attrs</code>',
    'Menggunakan default slot, named slot, dan scoped slot beserta slot props, lalu mengatur <code>inheritAttrs</code> dan <code>$attrs</code> pada komponen berakar ganda',
    'Membangun komponen binaan dua arah dengan <code>v-model</code> manual maupun <code>defineModel</code>, lalu merangkai Mini Project Reusable UI Kit'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Empat jalur resmi komunikasi komponen</h3><p>Sebelum menulis kode, petakan dulu apa yang boleh menyeberang antar komponen. Vue membatasi diri pada beberapa jalur resmi agar alur data selalu bisa dilacak — semakin sedikit jalur yang dipakai, semakin mudah aplikasi di-debug.</p><table><thead><tr><th>Jalur</th><th>Arah</th><th>Contoh di template</th><th>Kapan dipakai</th></tr></thead><tbody><tr><td><b>Props</b></td><td>Induk → anak</td><td><code>:produk="produk"</code></td><td>Menurunkan data dan konfigurasi</td></tr><tr><td><b>Emit event</b></td><td>Anak → induk</td><td><code>@add="masukkan"</code></td><td>Anak melaporkan peristiwa; induk memutuskan</td></tr><tr><td><b>Slot</b></td><td>Konten dari induk ke anak</td><td><code><BaseCard>...</BaseCard></code></td><td>Induk mengisi bagian UI yang tidak diketahui anak</td></tr><tr><td><b>Fallthrough attrs</b></td><td>Induk → elemen akar anak</td><td><code><MyInput class="tipis"></code></td><td>Atribut non-prop seperti <code>class</code>, <code>id</code>, <code>aria-*</code></td></tr><tr><td><b>v-model</b></td><td>Dua arah (prop + event)</td><td><code>v-model="q"</code></td><td>Input dan kontrol yang nilainya hidup di induk</td></tr></tbody></table><p>Aturan besarnya tetap satu: <b>data mengalir satu arah</b>. Anak tidak pernah mengubah milik induk — ia hanya mengirim permintaan lewat event, dan keputusan tetap di tangan induk. Pola ini disebut <i>one-way data flow</i> dan berlaku untuk seluruh API di bawah ini.</p>'
    },
    {
      type: 'example',
      title: 'defineEmits: anak mengirim kabar, induk yang memutuskan',
      lang: 'html',
      output: false,
      code: `<!-- components/AddToCart.vue -->
<script setup>
const props = defineProps({
  product: { type: Object, required: true },
  qty: { type: Number, default: 1 }
})

// daftar event beserta validator payload (dijalankan saat mode development)
const emit = defineEmits({
  add: (payload) => typeof payload.id === 'number' && payload.qty > 0,
  'out-of-stock': (payload) => typeof payload.wanted === 'number'
})

function addToCart() {
  const sisa = props.product.stock - props.qty
  if (sisa < 0) {
    emit('out-of-stock', { wanted: props.qty, stock: props.product.stock })
    return
  }
  emit('add', {
    id: props.product.id,
    qty: props.qty,
    total: props.product.price * props.qty
  })
}
</script>

<template>
  <button class="btn" @click="addToCart">
    Keranjang ({{ qty }}) · Rp{{ product.price * qty }}
  </button>
</template>

<!-- App.vue — induk mendengarkan dua event sekaligus -->
<AddToCart
  :product="produk"
  :qty="jumlah"
  @add="masukkanKeranjang"
  @out-of-stock="beritahuStok"
/>`,
      explain: [
        '<code>defineEmits</code> mengembalikan satu fungsi bernama <code>emit</code>; memanggil <code>emit(\'add\', payload)</code> berarti melaporkan peristiwa beserta datanya — bukan memerintah induk menjalankan kode tertentu.',
        'Validator payload hanya dijalankan Vue di mode development: fungsi itu mengembalikan <code>true</code>/<code>false</code>, dan Vue menuliskan peringatan di konsol ketika payload tidak sesuai kontrak.',
        'Nama event memakai kebab-case (<code>out-of-stock</code>) agar konsisten dengan penulisan di template; Vue menormalisasi camelCase dan kebab-case sehingga keduanya saling terhubung.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Kenapa event harus dideklarasikan, dan bagaimana memvalidasinya</h3><p>Mendeklarasikan event bersifat opsional, tapi hampir selalu layak dilakukan. Tiga alasan berikut menjelaskan mengapa:</p><ul><li><b>Menjadi dokumentasi hidup.</b> Daftar <code>defineEmits</code> adalah kontrak komponen: siapa pun yang membuka file langsung tahu event apa saja yang bisa didengar, tanpa membaca seluruh isi template.</li><li><b>Menjaga <code>$attrs</code> tetap bersih.</b> Listener yang <i>tidak</i> dideklarasikan ikut jatuh ke <code>$attrs</code> dan menempel di elemen akar sebagai listener DOM. Akibatnya, event komponen bisa terpicu ganda atau salah sasaran.</li><li><b>Validasi payload di dua lapis.</b> Sintaks objek memberi validasi runtime: <code>defineEmits({ submit: (payload) => payload.email.includes(\'@\') })</code> mengembalikan <code>true</code>/<code>false</code>. Di TypeScript, deklarasi tipe murni memindahkan validasi ke compile time: <code>defineEmits<{ search: [keyword: string] }>()</code> dengan sintaks <i>named tuple</i> sejak Vue 3.3.</li></ul><p>Satu batasan yang gampang keliru: sebuah komponen hanya boleh memakai <b>satu</b> gaya deklarasi — runtime <i>atau</i> tipe. Menggabungkan keduanya di <code><script setup></code> menghasilkan error kompilasi, bukan peringatan.</p>'
    },
    {
      type: 'example',
      title: 'Default slot, named slot, dan konten bawaan',
      lang: 'html',
      output: false,
      code: `<!-- components/BaseCard.vue -->
<script setup>
defineProps({
  title: { type: String, default: '' },
  loading: Boolean
})
</script>

<template>
  <section class="card">
    <header class="card-head">
      <!-- slot bernama; teks di dalamnya adalah konten bawaan -->
      <slot name="header">
        <h3>{{ title }}</h3>
      </slot>
      <span v-if="loading" class="spin">Memuat…</span>
    </header>

    <div class="card-body">
      <!-- default slot: diisi induk, punya cadangan bila kosong -->
      <slot>Belum ada isi.</slot>
    </div>

    <footer class="card-foot">
      <slot name="footer" />
    </footer>
  </section>
</template>

<!-- App.vue — induk mengisi tiga lubang sekaligus -->
<BaseCard title="Ringkasan" :loading="memuat">
  <template #header>
    <h3>Ringkasan Penjualan <small>Maret</small></h3>
  </template>

  <p>Omzet bulan ini <b>Rp48.200.000</b>, naik 12% dari bulan lalu.</p>

  <template #footer>
    <button class="link" @click="muatUlang">Muat ulang</button>
  </template>
</BaseCard>`,
      explain: [
        'Konten apa pun yang diletakkan langsung di antara tag komponen masuk ke <code><slot></code> tanpa nama; konten dalam <code><template #header></code> masuk ke slot bernama <code>header</code>.',
        'Teks di dalam tag <code><slot></code> hanya muncul ketika induk tidak mengirim konten untuk slot itu — inilah mekanisme <i>fallback content</i> yang menggantikan <code>v-if</code> berceceran.',
        'Slot kosong tanpa konten bawaan (seperti <code>#footer</code>) diam-diam merender apa pun yang dikirim induk, termasuk tidak ada apa pun — keputusan tampilan tetap di pihak induk.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Scoped slot, slot props, dan fallthrough attributes</h3><p>Sampai sini slot bersifat satu arah: induk mengirim konten, anak menaruhnya. <b>Scoped slot membalik arus data itu</b> — anak menyodorkan data dan aksanya sendiri kepada induk lewat atribut slot, sehingga induk bisa menulis tampilan per baris tanpa harus tahu seluruh isi komponen.</p><table><thead><tr><th>Istilah</th><th>Peran</th><th>Cara menulisnya</th></tr></thead><tbody><tr><td><b>Default slot</b></td><td>Konten utama dari induk</td><td><code><slot></slot></code></td></tr><tr><td><b>Named slot</b></td><td>Konten per bagian (header, footer, toolbar)</td><td><code><slot name="header"></code> dan <code><template #header></code></td></tr><tr><td><b>Scoped slot</b></td><td>Anak mengirim data + aksi ke induk</td><td><code><slot :item="item"></code> lalu <code>#default="{ item }"</code></td></tr><tr><td><b>Slot props</b></td><td>Argumen yang disodorkan scoped slot, siap dibongkar di induk</td><td><code>#row="{ item, no, select }"</code></td></tr><tr><td><b><code>$attrs</code></b></td><td>Kumpulan atribut non-prop dari induk</td><td><code>v-bind="$attrs"</code> setelah <code>inheritAttrs: false</code></td></tr></tbody></table><p>Atribut yang bukan prop — <code>id</code>, <code>class</code>, <code>style</code>, <code>data-*</code>, <code>aria-*</code> — otomatis jatuh ke <code>$attrs</code>. Secara bawaan Vue menempelkannya ke elemen akar komponen. Ketika komponen punya lebih dari satu elemen akar, atau penempatannya harus dikendalikan, set <code>inheritAttrs: false</code> lalu sebar <code>v-bind="$attrs"</code> sendiri ke elemen yang benar.</p>'
    },
    {
      type: 'example',
      title: 'Scoped slot menyodorkan data; $attrs dipasang manual',
      lang: 'html',
      output: false,
      code: `<!-- components/ProductList.vue -->
<script setup>
// atribut induk tidak lagi menempel otomatis ke elemen akar
defineOptions({ inheritAttrs: false })

defineProps({ items: { type: Array, default: () => [] } })
defineEmits(['select'])
</script>

<template>
  <ul class="list" :class="$attrs.class">
    <li v-for="(item, index) in items" :key="item.id">
      <!-- scoped slot: data dan aksi disodorkan ke induk -->
      <slot name="row" :item="item" :no="index + 1" :select="() => $emit('select', item)">
        {{ item.name }}
      </slot>
    </li>
  </ul>
</template>

<!-- App.vue — induk yang menentukan tampilan tiap baris -->
<ProductList :items="produk" class="rapat" @select="bukaDetail">
  <template #row="{ item, no, select }">
    <button class="row" @click="select">
      {{ no }}. {{ item.name }} — Rp{{ item.price }}
    </button>
  </template>
</ProductList>`,
      explain: [
        'Apa yang disodorkan lewat <code>:item :no :select</code> disebut <i>slot props</i>; induk membongkarnya dengan destrukturisasi pada <code>#row="{ item, no, select }"</code>.',
        'Karena <code>inheritAttrs: false</code>, atribut <code>class="rapat"</code> tidak otomatis menempel ke <code><ul></code>; komponen menyambungnya sendiri lewat <code>$attrs.class</code>.',
        'Data tetap milik <code>ProductList</code> — induk hanya meminjamnya untuk merender. Tidak ada props yang dimutasi, sehingga satu-way data flow tetap terjaga.'
      ]
    },
    {
      type: 'text',
      html: '<h3>v-model pada komponen: singkatan satu prop dan satu event</h3><p>Untuk komponen yang dirancang “diisi” induk, pola yang muncul selalu sama: induk mengirim nilai lewat prop <code>modelValue</code>, anak membalikkan perubahan lewat event <code>update:modelValue</code>. <code>v-model</code> hanyalah sugar untuk keduanya, dan sejak Vue 3.4 seluruh boilerplate itu bisa ditulis satu baris dengan <code>defineModel()</code>.</p><table><thead><tr><th>Aspek</th><th>Manual: props + emits</th><th>Vue 3.4+: <code>defineModel()</code></th></tr></thead><tbody><tr><td><b>Deklarasi</b></td><td><code>modelValue</code> + <code>update:modelValue</code> ditulis terpisah</td><td><code>const model = defineModel()</code></td></tr><tr><td><b>Beberapa model</b></td><td>nama prop dan event ditulis manual per model</td><td><code>defineModel(\'open\')</code> untuk <code>v-model:open</code></td></tr><tr><td><b>Modifier</b></td><td>dibaca dari <code>$attrs</code>, logika transformasi manual</td><td><code>const [v, mods] = defineModel()</code> plus opsi <code>get</code>/<code>set</code></td></tr><tr><td><b>Risiko salah ketik</b></td><td>tinggi — nama prop dan event bisa tidak sinkron</td><td>rendah — nama dijaga oleh compiler</td></tr></tbody></table><p>Ref yang dikembalikan <code>defineModel()</code> bersifat dua arah: menulis <code>model.value</code> di anak langsung memancarkan event ke induk, sedangkan perubahan dari induk terbaca sebagai perubahan nilai. Artinya, input bawaan di template bisa langsung memakai <code>v-model="model"</code> tanpa mengurus <code>:value</code> dan <code>@input</code>.</p>'
    },
    {
      type: 'example',
      title: 'v-model manual vs defineModel, termasuk dua model sekaligus',
      lang: 'html',
      output: false,
      code: `<!-- ===== GAYA 1 — manual: modelValue + update:modelValue ===== -->
<!-- components/BaseInput.vue -->
<script setup>
const props = defineProps({
  modelValue: { type: String, default: '' },
  label: { type: String, default: '' }
})
const emit = defineEmits(['update:modelValue'])
</script>

<template>
  <label class="field">
    <span>{{ label }}</span>
    <input
      :value="modelValue"
      @input="emit('update:modelValue', $event.target.value)"
    />
  </label>
</template>

<!-- ===== GAYA 2 — Vue 3.4+: defineModel ===== -->
<!-- components/BaseInput.vue -->
<script setup>
defineProps({ label: { type: String, default: '' } })
const model = defineModel({ type: String, default: '' })
</script>

<template>
  <label class="field">
    <span>{{ label }}</span>
    <input v-model="model" />
  </label>
</template>

<!-- ===== Dua model dalam satu komponen ===== -->
<!-- components/ProductFilter.vue -->
<script setup>
const category = defineModel('category', { type: String, default: 'semua' })
const maxPrice = defineModel('maxPrice', { type: Number, default: 500000 })
</script>

<template>
  <div class="filter">
    <select v-model="category">
      <option value="semua">Semua kategori</option>
      <option value="alat">Alat tulis</option>
      <option value="gadget">Gadget</option>
    </select>
    <input v-model.number="maxPrice" type="range" min="0" max="500000" step="10000" />
  </div>
</template>

<!-- App.vue — dua arah, dua model -->
<ProductFilter v-model:category="kategori" v-model:max-price="batasHarga" />`,
      explain: [
        'Elemen <code><input></code> bawaan tidak memiliki <code>v-model</code> bawaan di dunia komponen, jadi gaya manual menulis <code>:value</code> dan <code>@input</code> sendiri — itulah persis yang dihapus oleh <code>defineModel()</code>.',
        'Nama model digarisbawahi oleh compiler: <code>v-model:max-price</code> di induk otomatis cocok dengan prop <code>maxPrice</code> (di-camelize) dan event <code>update:maxPrice</code> di anak.',
        'Modifier pun bisa dibaca di anak lewat destrukturisasi tuple, misalnya <code>const [val, mods] = defineModel()</code> lalu <code>if (mods.trim)</code> — cocok untuk input yang wajib memangkas spasi.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: Reusable UI Kit — emit, slot, dan v-model bekerja bersama',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  h3 { margin: 0 0 8px; font-size: 14px; }
  h4 { margin: 0 0 6px; font-size: 11px; text-transform: uppercase; letter-spacing: .05em; color: #64748b; }
  .grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
  .demo { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 9px; min-height: 104px; }
  .demo h5 { margin: 0 0 6px; font-size: 12px; color: #1d4ed8; }
  .note { font-size: 11px; color: #94a3b8; margin-top: 6px; }
  .chips { display: flex; flex-wrap: wrap; gap: 5px; margin-bottom: 6px; }
  .chip { border: 1px solid #cbd5e1; background: #fff; border-radius: 9999px; padding: 4px 9px;
          font-size: 11px; font-weight: 700; cursor: pointer; color: #334155; }
  .chip.on { background: #2563eb; border-color: #2563eb; color: #fff; }
  .btn { border: 0; border-radius: 6px; padding: 7px 11px; font-size: 12px; font-weight: 700;
         cursor: pointer; background: #2563eb; color: #fff; }
  .btn.danger { background: #dc2626; }
  .btn.ghost { background: #fff; color: #334155; border: 1px solid #cbd5e1; }
  .btn.sm { padding: 4px 8px; font-size: 11px; }
  input[type=text] { width: 100%; box-sizing: border-box; border: 1px solid #cbd5e1;
                     border-radius: 6px; padding: 6px 8px; font-size: 12px; }
  select { width: 100%; box-sizing: border-box; font-size: 12px; padding: 5px;
           border: 1px solid #cbd5e1; border-radius: 6px; }
  .badge { display: inline-block; padding: 3px 10px; border-radius: 9999px; font-size: 11px;
           font-weight: 700; color: #fff; background: #2563eb; }
  .badge.ok { background: #16a34a; } .badge.warn { background: #d97706; } .badge.err { background: #dc2626; }
  .card { border: 1px solid #e2e8f0; border-radius: 6px; overflow: hidden; font-size: 12px; }
  .card .hd, .card .ft { background: #f8fafc; padding: 5px 8px; font-weight: 700; color: #475569; }
  .card .bd { padding: 7px 8px; }
  .alert { border-radius: 6px; padding: 6px 8px; font-size: 12px; border: 1px solid #7dd3fc;
           background: #e0f2fe; color: #075985; }
  .alert.ok { border-color: #6ee7b7; background: #ecfdf5; color: #065f46; }
  .alert.warn { border-color: #fcd34d; background: #fffbeb; color: #92400e; }
  .alert.err { border-color: #fca5a5; background: #fef2f2; color: #991b1b; }
  .spin { width: 15px; height: 15px; border: 3px solid #cbd5e1; border-top-color: #2563eb;
          border-radius: 50%; display: inline-block; animation: sp .8s linear infinite; vertical-align: -3px; }
  @keyframes sp { to { transform: rotate(360deg); } }
  .modal { position: fixed; inset: 0; background: rgba(15, 23, 42, .55); display: none;
           align-items: center; justify-content: center; }
  .modal.on { display: flex; }
  .modal .box { background: #fff; border-radius: 8px; padding: 14px; width: 250px; font-size: 12.5px; }
  .cols { display: flex; gap: 8px; margin-top: 9px; }
  .panel { flex: 1; background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 9px; min-width: 0; }
  .kv { font-size: 12px; color: #334155; line-height: 1.75; }
  .kv span { color: #1d4ed8; font-family: ui-monospace, monospace; }
  .log { font-family: ui-monospace, monospace; font-size: 11px; line-height: 1.6; background: #0f172a;
         color: #94a3b8; border-radius: 6px; padding: 7px 9px; height: 96px; overflow: auto; }
  .log .up { color: #4ade80; } .log .down { color: #38bdf8; }
  .foot { margin-top: 9px; font-size: 12px; background: #0f172a; color: #94a3b8; padding: 8px 10px; border-radius: 6px; }
  .foot b { color: #38bdf8; }
</style>
</head>
<body>
<h3>Mini Project — Reusable UI Kit (8 komponen)</h3>
<div class="grid">
  <div class="demo">
    <h5>1 · Button</h5>
    <div class="chips" id="btChips">
      <button class="chip on" data-bv="primary">primary</button>
      <button class="chip" data-bv="danger">danger</button>
      <button class="chip" data-bv="ghost">ghost</button>
    </div>
    <button class="btn" id="btnAction">Kirim (0)</button>
    <div class="note">props variant ↓ · emit click ↑</div>
  </div>
  <div class="demo">
    <h5>2 · Input</h5>
    <input type="text" id="txt" placeholder="Ketik di sini…">
    <div class="note">v-model → emit update:modelValue</div>
  </div>
  <div class="demo">
    <h5>3 · Badge</h5>
    <div class="chips" id="bgChips">
      <button class="chip on" data-bg="info">info</button>
      <button class="chip" data-bg="ok">success</button>
      <button class="chip" data-bg="warn">warning</button>
      <button class="chip" data-bg="err">error</button>
    </div>
    <span class="badge" id="badge">info</span>
    <div class="note">prop variant turun dari induk</div>
  </div>
  <div class="demo">
    <h5>4 · Card (slot)</h5>
    <div class="card">
      <div class="hd" id="cardHd">#header · Judul kustom</div>
      <div class="bd">Konten default slot.</div>
      <div class="ft" id="cardFt">#footer · aksi lanjutan</div>
    </div>
    <button class="btn sm ghost" id="slotBtn" style="margin-top:6px">Sembunyikan #footer</button>
    <div class="note">named slot dengan konten bawaan</div>
  </div>
  <div class="demo">
    <h5>5 · Modal</h5>
    <button class="btn" id="modalOpen">Buka modal</button>
    <div class="note">emit open / emit close</div>
  </div>
  <div class="demo">
    <h5>6 · Alert</h5>
    <div class="alert" id="alert">Pesan info untuk pengguna.</div>
    <div class="chips" id="alChips" style="margin-top:6px">
      <button class="chip on" data-al="info">info</button>
      <button class="chip" data-al="ok">success</button>
      <button class="chip" data-al="warn">warning</button>
      <button class="chip" data-al="err">error</button>
    </div>
    <div class="note">emit dismiss saat tombol ✕ ditekan</div>
  </div>
  <div class="demo">
    <h5>7 · Dropdown</h5>
    <select id="dd">
      <option value="">— pilih kategori —</option>
      <option>Alat tulis</option>
      <option>Gadget</option>
      <option>Perlengkapan</option>
    </select>
    <div class="note">emit select (payload: pilihan)</div>
  </div>
  <div class="demo">
    <h5>8 · Loading</h5>
    <div><span class="spin" id="spin" style="opacity:.25"></span> <span id="loadTxt">status: idle</span></div>
    <button class="btn sm" id="loadBtn" style="margin-top:6px">Aktifkan</button>
    <div class="note">v-model boolean dua arah</div>
  </div>
</div>
<div class="cols">
  <div class="panel"><h4>State induk — props yang turun ↓</h4><div class="kv" id="state"></div></div>
  <div class="panel"><h4>Log komunikasi — emit yang naik ↑</h4><div class="log" id="log">Belum ada interaksi. Mulai dari komponen <b>Button</b>.</div></div>
</div>
<div class="foot" id="foot">Komponen sudah dicoba: <b>0 dari 8</b></div>
<div class="modal" id="modal">
  <div class="box">
    <b>Modal contoh</b>
    <p>Konten ini milik slot default. Tombol di bawah mengirim emit <code>close</code> ke induk.</p>
    <button class="btn" id="modalClose">Tutup</button>
  </div>
</div>
<script>
  var state = {
    variant: 'primary', klik: 0, modelValue: '', badge: 'info',
    slotFooter: true, open: false, alert: 'info', alertOn: true,
    kategori: '', loading: false
  };
  var tried = {};
  var lines = [];

  function log(dir, text) {
    lines.unshift({ dir: dir, text: text });
    if (lines.length > 7) lines.pop();
    document.getElementById('log').innerHTML = lines.map(function (l) {
      return '<div class="' + l.dir + '">' + (l.dir === 'up' ? '↑ ' : '↓ ') + l.text + '</div>';
    }).join('');
  }

  function render() {
    document.getElementById('state').innerHTML =
      '<div>Button · variant = <span>' + state.variant + '</span>, klik = <span>' + state.klik + '</span></div>' +
      '<div>Input · modelValue = <span>"' + state.modelValue + '"</span></div>' +
      '<div>Badge · variant = <span>' + state.badge + '</span></div>' +
      '<div>Card · slot #footer = <span>' + (state.slotFooter ? 'aktif' : 'fallback') + '</span></div>' +
      '<div>Modal · open = <span>' + state.open + '</span></div>' +
      '<div>Alert · variant = <span>' + state.alert + '</span>, tampil = <span>' + state.alertOn + '</span></div>' +
      '<div>Dropdown · modelValue = <span>' + (state.kategori || '(kosong)') + '</span></div>' +
      '<div>Loading · modelValue = <span>' + state.loading + '</span></div>';
    document.getElementById('foot').innerHTML =
      'Komponen sudah dicoba: <b>' + Object.keys(tried).length + ' dari 8</b>';
  }

  function mark(name) { tried[name] = true; render(); }
  function chipAct(containerId, attr, cb) {
    var box = document.getElementById(containerId);
    box.addEventListener('click', function (e) {
      var b = e.target;
      if (!b.dataset || !b.dataset[attr]) return;
      Array.prototype.forEach.call(box.children, function (c) { c.className = 'chip'; });
      b.className = 'chip on';
      cb(b.dataset[attr]);
    });
  }

  // 1 Button
  chipAct('btChips', 'bv', function (v) {
    state.variant = v;
    log('down', 'Button ← props.variant = "' + v + '"');
    mark('Button');
  });
  document.getElementById('btnAction').onclick = function () {
    state.klik++;
    this.textContent = 'Kirim (' + state.klik + ')';
    log('up', "Button emit('click', { variant: '" + state.variant + "' })");
    mark('Button');
  };

  // 2 Input
  document.getElementById('txt').addEventListener('input', function () {
    state.modelValue = this.value;
    log('up', "Input emit('update:modelValue', '" + this.value + "')");
    mark('Input');
  });

  // 3 Badge
  chipAct('bgChips', 'bg', function (v) {
    state.badge = v;
    document.getElementById('badge').className = 'badge ' + (v === 'info' ? '' : v);
    log('down', 'Badge ← props.variant = "' + v + '"');
    mark('Badge');
  });

  // 4 Card
  document.getElementById('slotBtn').onclick = function () {
    state.slotFooter = !state.slotFooter;
    document.getElementById('cardFt').style.display = state.slotFooter ? '' : 'none';
    this.textContent = state.slotFooter ? 'Sembunyikan #footer' : 'Tampilkan #footer';
    log('down', state.slotFooter
      ? 'Card ← slot #footer diisi induk'
      : 'Card ← slot #footer kosong, memakai konten bawaan');
    mark('Card');
  };

  // 5 Modal
  document.getElementById('modalOpen').onclick = function () {
    state.open = true;
    document.getElementById('modal').className = 'modal on';
    log('up', "Modal emit('open')");
    mark('Modal');
  };
  document.getElementById('modalClose').onclick = function () {
    state.open = false;
    document.getElementById('modal').className = 'modal';
    log('up', "Modal emit('close')");
    mark('Modal');
  };

  // 6 Alert
  chipAct('alChips', 'al', function (v) {
    state.alert = v;
    state.alertOn = true;
    var a = document.getElementById('alert');
    a.className = 'alert ' + v;
    a.textContent = v === 'info' ? 'Pesan info untuk pengguna.'
      : v === 'ok' ? 'Berhasil disimpan.' : v === 'warn' ? 'Periksa kembali isian.'
      : 'Gagal menyimpan data.';
    log('down', 'Alert ← props.variant = "' + v + '"');
    mark('Alert');
  });

  // 7 Dropdown
  document.getElementById('dd').onchange = function () {
    state.kategori = this.value;
    log('up', "Dropdown emit('select', '" + this.value + "')");
    mark('Dropdown');
  };

  // 8 Loading
  document.getElementById('loadBtn').onclick = function () {
    state.loading = !state.loading;
    document.getElementById('spin').style.opacity = state.loading ? '1' : '.25';
    document.getElementById('loadText' in window ? 'loadText' : 'loadTxt').textContent =
      'status: ' + (state.loading ? 'memuat…' : 'idle');
    this.textContent = state.loading ? 'Nonaktifkan' : 'Aktifkan';
    log('up', 'Loading emit(\'update:modelValue\', ' + state.loading + ')');
    mark('Loading');
  };

  render();
</script>
</body>
</html>`,
      hint: 'Coba satu per satu kedelapan komponen; panel kiri menunjukkan props yang turun, panel kanan mencatat setiap emit yang naik — termasuk update:modelValue dari Input dan update:loading dari Loading.'
    },
    {
      type: 'tip',
      title: 'Tiga aturan memilih antara props, emit, dan slot',
      text: '<ol><li><b>Data turun lewat props, keputusan naik lewat emit.</b> Bila anak terasa perlu “menyimpan milik induk”, hampir selalu itu tanda sebuah state seharusnya dipindahkan ke induk, lalu disalurkan kembali sebagai props.</li><li><b>Slot untuk konten, props untuk data.</b> Judul, daftar tombol, dan markup bebas milik slot; nilai, flag, dan konfigurasi tetap props. Campur keduanya dan komponen kehilangan bentuknya.</li><li><b>Deklarasikan setiap event dan pakai <code>defineModel()</code> untuk input.</b> Satu baris <code>defineModel</code> menghapus dua titik salah ketik (nama prop dan nama event) sekaligus memberi tipe otomatis di TypeScript.</li></ol><p>Tambahan: beri nama event sesuai peristiwanya (<code>select</code>, <code>remove</code>, <code>confirm</code>), bukan sesuai cara kerjanya (<code>onClickYa</code>) — nama yang netral tetap benar walau tampilan anak diganti.</p>'
    },
    {
      type: 'warn',
      title: 'Empat jebakan emits, slots, dan v-model',
      text: '<ul><li><b>Mengubah props langsung dari anak</b> (misal <code>props.modelValue = x</code>) — Vue menandainya readonly dan memunculkan peringatan; kirim event, biarkan induk yang memutasi.</li><li><b>Event tidak dideklarasikan di <code>defineEmits</code></b> — listener jatuh ke <code>$attrs</code> dan menempel ke elemen akar sebagai listener DOM. Lebih parah lagi bila nama event sama dengan event native seperti <code>click</code>: listener native justru berhenti merespons.</li><li><b><code>defineModel({ default: 1 })</code> padahal induk tidak pernah mengirim nilai</b> — anak menampilkan <code>1</code>, induk tetap <code>undefined</code>, dan keduanya tidak sinkron. Beri default hanya bila induk dipastikan selalu mengirim nilai.</li><li><b>Menaruh <code>v-if</code> langsung pada <code><slot></code> tanpa nama</b> — tidak mengubah konten apa pun. Gunakan template bernama: <code><template #footer v-if="boleh"></code>.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['Emit', 'Peristiwa yang dilaporkan komponen ke induk lewat <code>defineEmits</code> dan <code>emit()</code>; tidak mengubah data induk, hanya memberi kabar.'],
        ['defineEmits', 'Compiler macro di <code><script setup></code> yang mendaftarkan event komponen dan mengembalikan fungsi <code>emit</code>.'],
        ['Payload', 'Argumen ikut dikirim bersama event, misal <code>emit(\'add\', { id, qty })</code>; bisa divalidasi dengan sintaks objek.'],
        ['Emit validator', 'Fungsi pada deklarasi event yang mengecek payload dan mengembalikan <code>true</code>/<code>false</code>; hanya dijalankan di mode development.'],
        ['Default slot', 'Lubang konten tanpa nama pada komponen; konten apa pun di antara tag anak masuk ke sana.'],
        ['Named slot', 'Slot berlabel seperti <code>header</code> atau <code>footer</code>, diisi induk dengan <code><template #header></code>.'],
        ['Scoped slot & slot props', 'Slot yang menyodorkan data/anak kepada induk lewat atribut, lalu dibongkar dengan <code>#row="{ item }"</code>.'],
        ['Fallthrough attributes', 'Atribut non-prop dari induk yang otomatis turun ke elemen akar komponen; bisa dimatikan dengan <code>inheritAttrs: false</code>.'],
        ['$attrs', 'Objek berisi seluruh atribut non-prop, <code>class</code>, <code>style</code>, dan listener yang tidak dideklarasikan; disebarkan dengan <code>v-bind="$attrs"</code>.'],
        ['v-model komponen / defineModel', 'Dua arah = prop <code>modelValue</code> + event <code>update:modelValue</code>; <code>defineModel()</code> (Vue 3.4+) merangkainya menjadi satu ref.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat komponen <code>StarRating.vue</code> yang menerima prop <code>modelValue</code> (angka 1–5) dan memancarkan <code>update:modelValue</code> saat bintang diklik; pakai <code>defineModel()</code>, lalu tulis ulang versi manualnya untuk membandingkan jumlah baris.</li><li>Tambahkan validator pada event <code>update:modelValue</code> yang menolak nilai di luar rentang 1–5, lalu uji dengan mengirim nilai <code>9</code> dan amati peringatan di konsol mode development.</li><li>Buat <code>DataPanel.vue</code> dengan slot <code>header</code>, <code>default</code>, dan <code>footer</code> plus satu scoped slot <code>row</code> yang menyodorkan <code>{ item, index }</code>; tampilkan panel berisi lima item dari <code>App.vue</code>.</li><li><b>Checkpoint:</b> kamu bisa menjelaskan alur props–emit–slot, menulis event tervalidasi, memasang <code>$attrs</code> secara manual, serta membangun komponen dengan <code>v-model</code> tunggal maupun ganda memakai <code>defineModel</code>.</li></ol>'
    }
  ],
  recap: [
    '<b>Props turun, emit naik</b>: anak tidak pernah mengubah milik induk — ia hanya melaporkan peristiwa lewat <code>defineEmits</code> dan payload, lalu induk memutuskan tindakannya.',
    '<b>Slot mengisi konten</b>: default slot untuk isi utama, named slot untuk bagian berlabel, dan scoped slot menyodorkan <i>slot props</i> agar induk ikut menentukan tampilan.',
    '<b><code>$attrs</code> menampung atribut non-prop</b>; dengan <code>inheritAttrs: false</code> komponen memasangnya sendiri ke elemen yang tepat — wajib untuk komponen berakar ganda.',
    '<b><code>v-model</code> hanyalah prop <code>modelValue</code> + event <code>update:modelValue</code></b>; sejak Vue 3.4 <code>defineModel()</code> merangkasnya menjadi satu baris, bahkan untuk beberapa model sekaligus.'
  ]
});
