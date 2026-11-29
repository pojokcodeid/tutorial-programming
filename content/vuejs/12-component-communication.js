/* ============================================================
   Pelajaran Vue.js — 12: Component Communication & Provide/Inject
   (Roadmap Level 5 — bab Component)
   ============================================================ */
'use strict';

window.VUE_LESSONS = window.VUE_LESSONS || [];

window.VUE_LESSONS.push({
  id: 'component-communication',
  title: 'Component Communication & Provide/Inject',
  chapter: 'Component',
  duration: '15 menit',
  intro: [
    'Dua pelajaran sebelumnya sudah membangun jalur resmi komunikasi Vue: <b>props turun, emit naik</b>. Tapi aplikasi nyata punya situasi yang belum terjawab — dua komponen saudara yang harus terlihat sinkron, tombol kecil yang hanya perlu membuka modal, atau nilai tema yang dipakai oleh komponen di lapis paling dalam tanpa boleh melewati sepuluh props. Pelajaran ini melengkapi peta itu.',
    'Kuncinya tetap satu: <b>state yang jelas pemiliknya</b>. Sibling tidak boleh saling kenal — mereka berkomunikasi lewat induk bersama yang menyimpan state lalu menurunkannya kembali sebagai props. State kecil seperti <code>modalOpen</code> juga hidup di induk, sehingga siapa pun bisa membuka atau menutup modal lewat satu event. Untuk input yang bernilai dua arah, <code>defineModel</code> bawaan Vue 3.4+ menyediakan banyak model sekaligus dengan <code>v-model:category</code>, <code>v-model:keyword</code>, dan seterusnya.',
    'Ketika jalur itu terasa melelahkan — data harus melewati lima tingkat hanya untuk mencapai satu tombol — Vue menyediakan <b><code>provide</code>/<code>inject</code></b>: penyedia menyiapkan nilai sekali di atas, siapa pun di bawahnya tinggal mengambil tanpa tahu siapa yang menyediakan. Pelajaran ini menimbang props vs provide vs store lewat tabel, menunjukkan kapan memakai ketiganya (tema, konteks pengguna, akses router), membahas pemisahan UI component dan logic component, lalu menutupnya dengan Mini Project <b>Product Catalog</b> berisi ProductList, ProductCard, ProductFilter, ProductDetail, dan ProductModal beserta diagram alur datanya.'
  ],
  objectives: [
    'Menjelaskan komunikasi parent lewat props, child lewat emits, serta sinkronisasi sibling lewat satu induk bersama',
    'Mengendalikan state kecil di induk seperti buka/tutup modal dan menulis <code>v-model</code> ganda dengan <code>defineModel</code> bernama',
    'Memakai <code>provide</code>/<code>inject</code> untuk konteks lintas tingkat (tema, pengguna, router) beserta nilai cadangannya',
    'Membedakan props, provide, dan store lewat tabel; menghindari props drilling; lalu merangkai Mini Project Product Catalog'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Peta jalur komunikasi antar komponen</h3><p>Sebelum memilih jalur, tentukan dulu <b>siapa pemilik state</b> dan <b>siapa yang hanya membaca</b>. Vue menyediakan enam jalur resmi; masing-masing punya kasus pakai yang tumpang tindih sedikit, sehingga pemilihannya lebih sering soal jangkauan daripada soal teknis.</p><table><thead><tr><th>Jalur</th><th>Arah</th><th>Kasus pakai</th><th>Contoh di template</th></tr></thead><tbody><tr><td><b>Props</b></td><td>Induk → anak</td><td>Data, konfigurasi, callback</td><td><code>:items="visible"</code></td></tr><tr><td><b>Emit</b></td><td>Anak → induk</td><td>Anak melaporkan peristiwa</td><td><code>@select="pilih"</code></td></tr><tr><td><b>Sibling lewat induk</b></td><td>A → induk → B</td><td>Daftar dan detail menampilkan baris yang sama</td><td><code>@select</code> lalu <code>:active-id</code></td></tr><tr><td><b>Event kecil di induk</b></td><td>Anak → induk</td><td>Buka/tutup modal, tampilkan toast</td><td><code>@add="modalOpen = true"</code></td></tr><tr><td><b>Multiple v-model</b></td><td>Dua arah, per model</td><td>Filter dengan beberapa kontrol</td><td><code>v-model:category="kat"</code></td></tr><tr><td><b>Provide / inject</b></td><td>Atas → mana pun di bawah</td><td>Tema, konteks pengguna, akses router</td><td><code>inject("theme")</code></td></tr></tbody></table><p>Aturan <i>one-way data flow</i> tetap berlaku di seluruh baris: anak tidak pernah memutasi milik induk. Yang berubah hanyalah <b>kedalaman</b> jalurnya — dan makin dalam jalur yang dipakai, makin sedikit alasan untuk memakainya.</p><p>Dua baris terakhir layak diuraikan. <b>Sibling tidak boleh saling kenal</b>: kalau <code>ProductCard</code> harus memanggil <code>ProductDetail</code> secara langsung, pohon komponen berubah bentuk begitu satu bagian dipindah. Vue menyelesaikannya dengan satu aturan — <i>naik dulu, baru turun</i> — sehingga alurnya selalu berbentuk V: <code>ProductCard</code> mengirim <code>select</code>, <code>ProductList</code> meneruskan, <code>App</code> menulis <code>activeId</code>, lalu <code>App</code> menurunkan <code>:product</code> ke <code>ProductDetail</code>. Sementara itu, <b>state kecil tetap di induk</b>: membuka dan menutup modal, menampilkan toast, atau membuka drawer tidak butuh state global — cukup satu <code>ref(false)</code> di <code>App.vue</code>, diubah oleh <code>@add="modalOpen = true"</code> dan <code>@close="modalOpen = false"</code>. Anak hanya memberi tahu; induk yang memutuskan.</p><p>Sebagai aturan praktis, semua state yang dipakai lebih dari satu komponen naik sampai <i>lowest common ancestor</i>-nya — komponen paling atas yang menjadi induk bagi semuanya, biasanya <code>App.vue</code>. Ketika lokasi itu sudah terlalu jauh, atau state memang milik banyak layar sekaligus, jalurnya berpindah ke <b>provide/inject</b> (untuk konteks) atau <b>store Pinia</b> (pelajaran berikutnya).</p>'
    },
    {
      type: 'example',
      title: 'Parent ke child lewat props, child ke parent lewat emit',
      lang: 'html',
      output: false,
      code: `<!-- components/ProductCard.vue — hanya mengenal miliknya sendiri -->
<script setup>
defineProps({
  product: { type: Object, required: true },
  active: { type: Boolean, default: false }
})
defineEmits(['select', 'add'])
</script>

<template>
  <article class="card" :class="{ on: active }" @click="$emit('select', product)">
    <h4>{{ product.name }}</h4>
    <p class="price">Rp{{ product.price.toLocaleString("id-ID") }}</p>
    <button @click.stop="$emit('add', product)">+ Keranjang</button>
  </article>
</template>

<!-- components/ProductList.vue — menengahkan event anak ke induknya -->
<script setup>
defineProps({ items: { type: Array, default: () => [] }, activeId: { type: Number, default: null } })
defineEmits(['select', 'add'])
</script>

<template>
  <div class="grid">
    <ProductCard
      v-for="p in items"
      :key="p.id"
      :product="p"
      :active="p.id === activeId"
      @select="$emit('select', $event)"
      @add="$emit('add', $event)"
    />
  </div>
</template>

<!-- App.vue — induk yang memutuskan -->
<ProductList :items="visible" :active-id="activeId" @select="pilih" @add="bukaModal" />`,
      explain: [
        '<code>ProductList</code> tidak menyimpan pilihan apa pun; ia menerima <code>items</code> dan <code>activeId</code> sebagai props, lalu meneruskan event anak ke atas dengan <code>$emit("select", $event)</code> — pola penengah ini menjaga induk tetap satu-satunya pemilik state.',
        'Modifier <code>.stop</code> pada tombol mencegah klik tombol ikut memicu <code>select</code> pada <code><article></code>; tanpanya, menambah ke keranjang sekaligus mengganti baris terpilih.',
        'Prop <code>active</code> bersifat turunan: <code>ProductList</code> menghitungnya dari <code>activeId</code> milik induk, sehingga tidak ada dua tempat menyimpan "baris mana yang terpilih".'
      ]
    },
    {
      type: 'example',
      title: 'Satu induk mengendalikan sibling, modal, dan filter v-model ganda',
      lang: 'html',
      output: false,
      code: `<!-- components/ProductFilter.vue — empat model, satu komponen -->
<script setup>
const category = defineModel("category", { type: String, default: "semua" })
const keyword = defineModel("keyword", { type: String, default: "" })
const maxPrice = defineModel("maxPrice", { type: Number, default: 500000 })
const sort = defineModel("sort", { type: String, default: "murah" })
</script>

<template>
  <div class="filter">
    <input v-model="keyword" placeholder="Cari produk…" />
    <select v-model="category">
      <option value="semua">Semua kategori</option>
      <option value="alat">Alat tulis</option>
      <option value="gadget">Gadget</option>
    </select>
    <input v-model.number="maxPrice" type="range" min="0" max="500000" step="10000" />
    <select v-model="sort">
      <option value="murah">Termurah</option>
      <option value="mahal">Termahal</option>
    </select>
  </div>
</template>

<!-- App.vue — satu-satunya pemilik state bersama -->
<script setup>
import { ref, computed } from 'vue'
import ProductFilter from './components/ProductFilter.vue'
import ProductList from './components/ProductList.vue'
import ProductDetail from './components/ProductDetail.vue'
import ProductModal from './components/ProductModal.vue'

const products = ref([/* … */])
const category = ref('semua')      // ← empat nilai filter hidup di sini
const keyword = ref('')
const maxPrice = ref(500000)
const sort = ref('murah')

const activeId = ref(null)         // state bersama ProductList & ProductDetail
const modalOpen = ref(false)       // state kecil: buka/tutup modal

const visible = computed(() => {
  const q = keyword.value.toLowerCase()
  return products.value
    .filter((p) => category.value === 'semua' || p.category === category.value)
    .filter((p) => p.price <= maxPrice.value && p.name.toLowerCase().includes(q))
    .sort((a, b) => (sort.value === 'murah' ? a.price - b.price : b.price - a.price))
})
const active = computed(() => products.value.find((p) => p.id === activeId.value) ?? null)

function pilih(product) { activeId.value = product.id }
function bukaModal() { modalOpen.value = true }
</script>

<template>
  <ProductFilter
    v-model:category="category"
    v-model:keyword="keyword"
    v-model:max-price="maxPrice"
    v-model:sort="sort"
  />
  <ProductList :items="visible" :active-id="activeId" @select="pilih" @add="bukaModal" />
  <ProductDetail :product="active" />
  <ProductModal :open="modalOpen" :product="active" @close="modalOpen = false" />
</template>`,
      explain: [
        'Empat <code>defineModel</code> bernama menghasilkan empat pasang prop dan event terpisah; <code>v-model:max-price</code> di induk otomatis dicamelize menjadi prop <code>maxPrice</code> dan event <code>update:maxPrice</code> di anak.',
        'Karena <code>visible</code> adalah <code>computed</code> yang membaca keempat ref filter, satu ketikan di input sudah cukup untuk memperbarui daftar — tidak ada event yang harus diteruskan manual dari filter ke list.',
        'Dua ref kecil <code>activeId</code> dan <code>modalOpen</code> adalah contoh state kecil yang tetap layak di induk: keduanya dipakai dua komponen berbeda, tapi tidak pernah lebih dari satu layar.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Provide/inject: satu penyedia, banyak penerima</h3><p><code>provide</code> dan <code>inject</code> dipasangkan oleh <i>key</i>, bukan oleh posisi di pohon. Komponen mana pun boleh mengambil nilai itu selama ia berada di bawah penyedia — termasuk komponen yang berjarak sepuluh tingkat dan tidak pernah tahu identitas penyedianya. Inilah obat paling langsung untuk props drilling.</p><table><thead><tr><th></th><th>Props</th><th>Provide / inject</th><th>Store (Pinia)</th></tr></thead><tbody><tr><td><b>Hubungan</b></td><td>Pasangan induk–anak langsung</td><td>Semua keturunan penyedia</td><td>Semua yang mengimpor store</td></tr><tr><td><b>Jangkauan</b></td><td>Sejajar, harus diteruskan per tingkat</td><td>Lintas tingkat instan</td><td>Aplikasi, lintas route</td></tr><tr><td><b>Alur data</b></td><td>Deklaratif, mudah dilacak di template</td><td>Implisit, tersembunyi dari template</td><td>Eksplisit: state, getter, action</td></tr><tr><td><b>Cocok untuk</b></td><td>Data dan konfigurasi komponen</td><td>Konteks jarang berubah: tema, pengguna, router</td><td>State bersama yang sering berubah dan diubah dari banyak tempat</td></tr><tr><td><b>Uji & debug</b></td><td>Props terlihat di Vue Devtools</td><td>Harus ditelusuri lewat key</td><td>Devtools Pinia khusus</td></tr></tbody></table><p>Tiga penggunaan yang paling tepat: <b>tema</b> (satu ref, dibaca seluruh layar), <b>konteks pengguna</b> (objek login yang dibaca header, guard, dan form), serta <b>akses router</b> — memang begitulah cara kerja <code>useRouter()</code>: <code>app.use(router)</code> menyediakan instance router, lalu <code>useRouter()</code> hanya <code>inject</code> terhadap key bawaan. Provide untuk konteks; bukan untuk menggantikan props komponen sehari-hari.</p>'
    },
    {
      type: 'example',
      title: 'ThemeProvider menyediakan tema dan konteks pengguna',
      lang: 'html',
      output: false,
      code: `<!-- components/theme/ThemeProvider.vue — komponen pembungkus -->
<script setup>
import { ref, provide, readonly } from 'vue'

const props = defineProps({ initial: { type: String, default: 'terang' } })

const theme = ref(props.initial)
const user = ref({ name: 'Dewi', role: 'admin' })

function setTheme(next) { theme.value = next }

provide('theme', readonly(theme))    // nilai: hanya boleh dibaca anak
provide('theme-set', setTheme)        // aksi: dipisah agar anak tetap bisa mengubah
provide('user', readonly(user))
</script>

<template>
  <slot />
</template>

<!-- components/AppHeader.vue — tiga tingkat di bawah, tanpa satu props pun -->
<script setup>
import { inject } from 'vue'

const theme = inject('theme', 'terang')      // argumen kedua = nilai cadangan
const setTheme = inject('theme-set')
const user = inject('user', null)
</script>

<template>
  <header :class="'theme-' + theme">
    <span>{{ user ? user.name : 'Tamu' }}</span>
    <button @click="setTheme(theme === 'terang' ? 'gelap' : 'terang')">
      Tema: {{ theme }}
    </button>
  </header>
</template>

<!-- main.js — pola yang sama dipakai Vue Router -->
app.use(router)          // router melakukan provide(routerKey)
// di komponen: const router = useRouter()   → hanyalah inject terhadap key itu`,
      explain: [
        '<code>readonly(theme)</code> membuat anak hanya bisa membaca; mencoba <code>theme.value = "x"</code> di komponen dalam memicu peringatan development, karena perubahan harus melalui <code>setTheme</code> yang disediakan terpisah.',
        'Argumen kedua <code>inject("theme", "terang")</code> adalah nilai cadangan yang dipakai bila tidak ada penyedia — komponen tetap aman saat di-mount sendiri, misalnya di Storybook atau unit test.',
        'Provide bersifat <b>lintas tingkat tapi tidak reaktif terhadap key yang diganti</b>: mengganti objek yang disediakan (bukan isinya) tidak diterima anak; sediakan <code>ref</code> atau <code>computed</code> agar reaktivitasnya terjaga.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Menghindari props drilling dan memisahkan UI dari logic</h3><p><b>Props drilling</b> adalah keadaan ketika sebuah prop hanya dilewatkan tanpa pernah dipakai: <code>App → ProductList → ProductCard → Badge → PriceLabel</code>, dan hanya <code>PriceLabel</code> yang benar-benar membutuhkan <code>currency</code>. Gejalanya mudah dikenali — banyak komponen yang menerima props yang tidak pernah muncul di template mereka. Solusinya berurutan: naikkan state ke induk bersama, gunakan provide/inject untuk konteks, atau pindahkan ke store bila state itu memang milik aplikasi.</p><p>Solusi struktural yang lebih tenang adalah <b>memisahkan UI component dari logic component</b>. UI component murni tampilan: menerima props dan mengirim event, tanpa fetch, tanpa perhitungan, tanpa tahu asal data. Logic component (atau composable) murni perilaku: mengurus state, filter, dan permintaan data, lalu menyodorkan hasilnya lewat scoped slot. Dua-duanya bisa diuji sendiri-sendiri.</p><table><thead><tr><th></th><th>UI component</th><th>Logic component</th></tr></thead><tbody><tr><td><b>Isi</b></td><td>Markup, styling, event</td><td>State, computed, watch, fetch</td></tr><tr><td><b>Props</b></td><td>Data siap tampil</td><td>Sumber data mentah</td></tr><tr><td><b>Hasil</b></td><td><code>$emit("select", p)</code></td><td>Scoped slot <code>#default="{ items }"</code></td></tr><tr><td><b>Uji</b></td><td>Mount dengan fixture</td><td>Uji murni tanpa DOM</td></tr></tbody></table>'
    },
    {
      type: 'example',
      title: 'Memisahkan logic component dan UI component',
      lang: 'html',
      output: false,
      code: `<!-- ProductCatalog.vue — logic component: seluruh state & perhitungan -->
<script setup>
import { reactive, ref, computed } from 'vue'

const props = defineProps({ items: { type: Array, default: () => [] } })

// objek reactive disodorkan utuh: konsumen boleh menulis propertinya
const filter = reactive({ category: 'semua', keyword: '' })
const activeId = ref(null)

const visible = computed(() => props.items.filter((p) =>
  (filter.category === 'semua' || p.category === filter.category) &&
  p.name.toLowerCase().includes(filter.keyword.toLowerCase())
))
const active = computed(() => props.items.find((p) => p.id === activeId.value) ?? null)

function select(product) { activeId.value = product.id }
</script>

<template>
  <!-- komponen induk mengisi tiap lubang sesuai kebutuhannya -->
  <slot name="filter" :filter="filter" />
  <slot :items="visible" :active-id="activeId" :select="select" />
  <slot name="detail" :product="active" />
</template>

<!-- ProductCard.vue — UI component murni: tanpa fetch, tanpa perhitungan -->
<script setup>
defineProps({ product: { type: Object, required: true }, active: { type: Boolean, default: false } })
defineEmits(['select', 'add'])
</script>

<template>
  <article class="card" :class="{ on: active }" @click="$emit('select', product)">
    <h4>{{ product.name }}</h4>
    <p>Rp{{ product.price }}</p>
    <button @click.stop="$emit('add', product)">+ Keranjang</button>
  </article>
</template>

<!-- App.vue — menyusun keduanya -->
<ProductCatalog :items="products">
  <template #filter="{ filter }">
    <ProductFilter v-model:category="filter.category" v-model:keyword="filter.keyword" />
  </template>
  <template #default="{ items, activeId, select }">
    <ProductList :items="items" :active-id="activeId" @select="select" />
  </template>
  <template #detail="{ product }">
    <ProductDetail :product="product" />
  </template>
</ProductCatalog>`,
      explain: [
        '<code>ProductCatalog</code> tidak merender markup apa pun — ia hanya menaruh state dan menyodorkannya lewat tiga slot bernama, sehingga induk bebas memilih kartu, tabel, maupun baris ringkas untuk menampilkan <code>items</code> yang sama.',
        'Slot menyodorkan objek <code>filter</code> berupa <code>reactive</code>, sehingga <code>v-model:category="filter.category"</code> benar-benar menulis ke logic component dan <code>computed visible</code> ikut menghitung ulang — mendestrukturisasi menjadi <code>{ category }</code> justru menghasilkan salinan nilai yang tidak terhubung kembali.',
        'Karena <code>ProductCard</code> tidak tahu dari mana <code>product</code> datang, komponen itu bisa diuji dengan fixture objek biasa dan dipakai ulang di halaman mana pun tanpa membawa beban logika.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Mini Project: Product Catalog — peta komponen dan alur data</h3><p>Projek ini merangkum seluruh jalur pelajaran: <code>ProductFilter</code> memegang empat <code>v-model</code>, <code>ProductList</code> meneruskan event kartu, <code>ProductDetail</code> menyinkronkan saudaranya lewat induk, dan <code>ProductModal</code> dibuka serta ditutup oleh event kecil di <code>App.vue</code>. Tema disediakan sekali lewat provide dan dibaca komponen mana pun.</p><figure class="fig"><table><thead><tr><th>Komponen</th><th>Props diterima</th><th>Event dikirim</th><th>Peran</th></tr></thead><tbody><tr><td><code>ProductFilter</code></td><td><code>category, keyword, maxPrice, sort</code></td><td><code>update:*</code> (4 model)</td><td>Menerima input, menulis kembali ke induk</td></tr><tr><td><code>ProductList</code></td><td><code>items, activeId</code></td><td><code>select, add</code></td><td>Merender kartu, meneruskan event</td></tr><tr><td><code>ProductCard</code></td><td><code>product, active</code></td><td><code>select, add</code></td><td>UI murni satu baris produk</td></tr><tr><td><code>ProductDetail</code></td><td><code>product</code></td><td><code>—</code></td><td>Sibling yang menampilkan <code>activeId</code></td></tr><tr><td><code>ProductModal</code></td><td><code>open, product</code></td><td><code>close, confirm</code></td><td>Modal dikendalikan state kecil induk</td></tr></tbody></table></figure><p>Alurnya berbentuk V: <code>Card.select → List → App (activeId) → Detail</code>, dan <code>Card.add → List → App (modalOpen) → Modal → close → App</code>. Setiap panah bawah berakhir di props, setiap panah atas diakhiri emit — tidak ada satu pun panah yang menyeberang langsung antar saudara.</p>'
    },
    {
      type: 'live',
      title: 'Simulasi: Product Catalog — props, emit, sibling, modal, dan tema',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  h3 { margin: 0 0 8px; font-size: 14px; }
  h4 { margin: 0 0 6px; font-size: 11px; text-transform: uppercase; letter-spacing: .04em; color: #64748b; }
  .bar { display: flex; flex-wrap: wrap; gap: 7px; align-items: center; background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 8px; margin-bottom: 9px; }
  .bar label { font-size: 11px; color: #64748b; }
  input[type=text] { border: 1px solid #cbd5e1; border-radius: 6px; padding: 5px 7px; font-size: 12px; width: 130px; }
  input[type=range] { width: 100px; vertical-align: middle; }
  select { font-size: 12px; padding: 4px; border: 1px solid #cbd5e1; border-radius: 6px; }
  .chip { border: 1px solid #cbd5e1; background: #fff; border-radius: 9999px; padding: 5px 10px; font-size: 11.5px; font-weight: 700; cursor: pointer; color: #334155; }
  .chip:hover { border-color: #2563eb; }
  .cols { display: flex; gap: 9px; margin-bottom: 9px; }
  .panel { flex: 1; background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 9px; min-width: 0; }
  .grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 7px; }
  .card { border: 1px solid #e2e8f0; border-radius: 7px; padding: 7px; font-size: 12px; cursor: pointer; background: #fff; }
  .card.on { border-color: #2563eb; box-shadow: 0 0 0 2px #dbeafe; }
  .card h5 { margin: 0 0 3px; font-size: 12.5px; } .card .price { margin: 0 0 6px; color: #1d4ed8; font-weight: 700; }
  .btn { border: 0; border-radius: 6px; padding: 5px 9px; font-size: 11.5px; font-weight: 700; cursor: pointer; background: #2563eb; color: #fff; }
  .btn.ghost { background: #fff; color: #334155; border: 1px solid #cbd5e1; }
  .empty { font-size: 12px; color: #94a3b8; padding: 14px 4px; text-align: center; }
  .kv { font-size: 12px; color: #334155; line-height: 1.7; } .kv span { color: #1d4ed8; font-family: ui-monospace, monospace; }
  .log { font-family: ui-monospace, monospace; font-size: 11px; line-height: 1.6; background: #0f172a; color: #94a3b8; border-radius: 6px; padding: 8px 9px; height: 118px; overflow: auto; }
  .log .up { color: #4ade80; } .log .down { color: #38bdf8; } .log .ctx { color: #fbbf24; }
  .foot { font-size: 12px; background: #0f172a; color: #94a3b8; padding: 9px 10px; border-radius: 6px; } .foot b { color: #38bdf8; }
  .modal { position: fixed; inset: 0; background: rgba(15, 23, 42, .55); display: none; align-items: center; justify-content: center; }
  .modal.on { display: flex; } .modal .box { background: #fff; border-radius: 8px; padding: 13px; width: 250px; font-size: 12.5px; }
  .dark { background: #0f172a; color: #e2e8f0; } .dark .card { background: #1e293b; border-color: #334155; } .dark .card .price { color: #7dd3fc; }
</style>
</head>
<body>
<h3>Mini Project — Product Catalog (5 komponen)</h3>
<div class="bar" id="filter">
  <b style="font-size:12px">ProductFilter</b>
  <input type="text" id="kw" placeholder="Cari produk…">
  <select id="cat">
    <option value="semua">Semua kategori</option>
    <option value="alat">Alat tulis</option>
    <option value="gadget">Gadget</option>
  </select>
  <label>maks <span id="maxLbl">500rb</span></label>
  <input type="range" id="price" min="0" max="500000" step="10000" value="500000">
  <select id="sort">
    <option value="murah">Termurah</option>
    <option value="mahal">Termahal</option>
  </select>
  <button class="chip" id="theme">provide: tema terang</button>
</div>
<div class="cols">
  <div class="panel">
    <h4>ProductList → ProductCard</h4>
    <div class="grid" id="grid"></div>
  </div>
  <div class="panel" style="max-width:230px">
    <h4>ProductDetail (sibling)</h4>
    <div id="detail" class="empty">Belum ada <b>activeId</b>. Klik salah satu kartu.</div>
  </div>
</div>
<div class="cols">
  <div class="panel"><h4>State induk App.vue — props ↓</h4><div class="kv" id="state"></div></div>
  <div class="panel"><h4>Log emit ↑</h4><div class="log" id="log">Belum ada interaksi.</div></div>
</div>
<div class="foot" id="foot">Komponen sudah dicoba: <b>0 dari 5</b></div>
<div class="modal" id="modal">
  <div class="box">
    <b>ProductModal</b>
    <p id="modalBody">…</p>
    <button class="btn" id="confirm">Konfirmasi</button>
    <button class="btn ghost" id="close">Tutup</button>
  </div>
</div>
<script>
  var PRODUCTS = [
    { id: 1, name: 'Buku Catatan', category: 'alat', price: 35000 },
    { id: 2, name: 'Pena Gel', category: 'alat', price: 12000 },
    { id: 3, name: 'Keyboard Mekanik', category: 'gadget', price: 450000 },
    { id: 4, name: 'Mouse Nirkabel', category: 'gadget', price: 180000 },
    { id: 5, name: 'Stabilo Warna', category: 'alat', price: 8000 },
    { id: 6, name: 'Lampu Meja', category: 'gadget', price: 260000 }
  ];
  var st = { category: 'semua', keyword: '', maxPrice: 500000, sort: 'murah',
             activeId: null, modalOpen: false, theme: 'terang' };
  var tried = {}, lines = [];

  function log(dir, text) {
    lines.unshift({ dir: dir, text: text });
    if (lines.length > 8) lines.pop();
    document.getElementById('log').innerHTML = lines.map(function (l) {
      return '<div class="' + l.dir + '">' + (l.dir === 'up' ? '↑ ' : l.dir === 'ctx' ? '◆ ' : '↓ ') + l.text + '</div>';
    }).join('');
  }

  function visible() {
    var q = st.keyword.toLowerCase();
    return PRODUCTS.filter(function (p) {
      return (st.category === 'semua' || p.category === st.category) &&
             p.price <= st.maxPrice && p.name.toLowerCase().indexOf(q) !== -1;
    }).sort(function (a, b) {
      return st.sort === 'murah' ? a.price - b.price : b.price - a.price;
    });
  }

  function render() {
    var list = visible(), grid = document.getElementById('grid');
    grid.innerHTML = list.length ? list.map(function (p) {
      return '<div class="card' + (p.id === st.activeId ? ' on' : '') + '" data-id="' + p.id + '">' +
             '<h5>' + p.name + '</h5><p class="price">Rp' + p.price.toLocaleString('id-ID') + '</p>' +
             '<button class="btn ghost" data-add="' + p.id + '">+ Keranjang</button></div>';
    }).join('') : '<div class="empty">Tidak ada produk yang cocok.</div>';

    var d = PRODUCTS.filter(function (p) { return p.id === st.activeId; })[0];
    document.getElementById('detail').innerHTML = d
      ? '<b>' + d.name + '</b><br>' + d.category + ' · Rp' + d.price.toLocaleString('id-ID') +
        '<br><small>terima :active-id dari App</small>'
      : 'Belum ada <b>activeId</b>. Klik salah satu kartu.';

    document.getElementById('state').innerHTML =
      '<div>ProductFilter · category=<span>' + st.category + '</span>, keyword=<span>"' + st.keyword + '"</span></div>' +
      '<div>ProductFilter · maxPrice=<span>' + st.maxPrice + '</span>, sort=<span>' + st.sort + '</span></div>' +
      '<div>App · activeId=<span>' + (st.activeId === null ? 'null' : st.activeId) + '</span>, ' +
      'modalOpen=<span>' + st.modalOpen + '</span></div>' +
      '<div>ThemeProvider · theme=<span>' + st.theme + '</span> (provide/inject)</div>' +
      '<div>ProductList · items=<span>' + list.length + ' produk</span></div>';

    document.getElementById('foot').innerHTML =
      'Komponen sudah dicoba: <b>' + Object.keys(tried).length + ' dari 5</b>';
    document.getElementById('maxLbl').textContent = Math.round(st.maxPrice / 1000) + 'rb';
  }

  function mark(name) { tried[name] = true; render(); }

  function bind(sel, key, label) {
    document.getElementById(sel).addEventListener('input', function () {
      st[key] = key === 'maxPrice' ? Number(this.value) : this.value;
      log('up', "ProductFilter emit('update:" + key + "', " + JSON.stringify(st[key]) + ')');
      log('down', 'App menerima → menurunkan ' + label + ' ke ProductList');
      mark('ProductFilter');
    });
  }
  bind('kw', 'keyword', ':keyword');
  bind('cat', 'category', ':category');
  bind('price', 'maxPrice', ':max-price');
  bind('sort', 'sort', ':sort');

  document.getElementById('grid').addEventListener('click', function (e) {
    var addBtn = e.target.closest('[data-add]');
    if (addBtn) {
      st.modalOpen = true;
      log('up', "ProductCard emit('add') → List meneruskan → App: modalOpen = true");
      document.getElementById('modal').className = 'modal on';
      document.getElementById('modalBody').textContent =
        'modalOpen = true · produk ' + addBtn.getAttribute('data-add');
      mark('ProductModal');
      return;
    }
    var card = e.target.closest('[data-id]');
    if (!card) return;
    st.activeId = Number(card.getAttribute('data-id'));
    log('up', "ProductCard emit('select') → List → App: activeId = " + st.activeId);
    log('down', 'App menurunkan :product ke ProductDetail (sinkron)');
    mark('ProductCard');
    mark('ProductList');
  });

  document.getElementById('close').onclick = function () {
    st.modalOpen = false;
    document.getElementById('modal').className = 'modal';
    log('up', "ProductModal emit('close') → App: modalOpen = false");
    mark('ProductModal');
  };
  document.getElementById('confirm').onclick = function () {
    st.modalOpen = false;
    document.getElementById('modal').className = 'modal';
    log('up', "ProductModal emit('confirm') → App menambahkan ke keranjang");
    mark('ProductModal');
  };
  document.getElementById('theme').onclick = function () {
    st.theme = st.theme === 'terang' ? 'gelap' : 'terang';
    document.getElementById('grid').className = 'grid' + (st.theme === 'gelap' ? ' dark' : '');
    this.textContent = 'provide: tema ' + st.theme;
    log('ctx', 'ThemeProvider provide("theme") → inject oleh ProductList: ' + st.theme);
  };

  render();
</script>
</body>
</html>`,
      hint: 'Ubah keempat kontrol ProductFilter untuk melihat state induk menurun ke daftar, klik kartu untuk menyinkronkan ProductDetail, lalu buka modal — setiap aksi tercatat sebagai emit yang naik ke App.vue.'
    },
    {
      type: 'tip',
      title: 'Lima aturan memilih jalur komunikasi',
      text: '<ol><li><b>Mulai dari props dan emit.</b> Dua jalur ini paling mudah dilacak di template; naikkan state ke induk bersama sebelum mempertimbangkan jalur lain.</li><li><b>Sibling tidak pernah saling mengenal.</b> Seluruh koordinasi saudara berbentuk V: naik lewat emit, disimpan di induk, turun lewat props.</li><li><b>State kecil tetap di induk.</b> <code>modalOpen</code>, <code>sidebarOpen</code>, dan toast sementara tidak layak menjadi store global; satu <code>ref</code> di <code>App.vue</code> sudah cukup.</li><li><b>Provide hanya untuk konteks.</b> Tema, konteks pengguna, dan akses router adalah nilai yang dibaca banyak tempat tapi jarang ditulis; data yang sering berubah sebaiknya tetap lewat props agar terlihat di template.</li><li><b>Pisahkan UI dari logic.</b> Komponen tampilan yang murni menerima props dan mengirim event jauh lebih mudah diuji dan dipakai ulang daripada komponen yang sekaligus mengambil data.</li></ol>'
    },
    {
      type: 'warn',
      title: 'Empat anti-pola komunikasi komponen',
      text: '<ul><li><b>Props drilling berlapis.</b> Bila sebuah prop hanya dilewatkan tanpa dipakai di komponen perantaranya, itu tanda state harus naik ke induk bersama, disediakan dengan provide, atau dipindahkan ke store.</li><li><b>Anak memutasi props induk.</b> Menulis <code>props.activeId = x</code> membuat peringatan dan merusak alur satu arah; kirim event, biarkan induk yang memutasi.</li><li><b>Saudara saling mengimpor.</b> <code>ProductCard</code> yang mengimpor <code>ProductDetail</code> menciptakan ketergantungan melingkar yang membuat komponen mustahil dipakai ulang.</li><li><b>Provide untuk state yang sering berubah.</b> Mengganti <i>objek</i> yang disediakan (bukan <code>ref</code> di dalamnya) tidak mengubah nilai di anak; dan melacak siapa yang mengubah tema jauh lebih sulit daripada melacak props.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['Props', 'Nilai yang diturunkan induk ke anak lewat <code>v-bind</code>; satu-satunya cara masuk data yang sah dan bersifat satu arah.'],
        ['Emit', 'Peristiwa yang dikirim anak ke induk lewat <code>defineEmits</code>; memberi kabar, tidak mengubah data induk.'],
        ['Sibling', 'Dua komponen yang berbagi induk yang sama; keduanya berkomunikasi lewat induk, tidak langsung.'],
        ['Lowest common ancestor', 'Komponen paling atas yang menjadi induk bagi seluruh komponen yang butuh state bersama; di situlah state itu diletakkan.'],
        ['Event kecil di parent', 'Pola state boolean di induk (misal <code>modalOpen</code>) yang diubah oleh event anak: membuka, menutup, mengonfirmasi.'],
        ['Multiple v-model', 'Beberapa pasang model terpisah pada satu komponen; ditulis <code>v-model:category</code> dan dideklarasikan dengan <code>defineModel("category")</code>.'],
        ['Provide / inject', 'Pasangan API untuk menyiapkan nilai sekali di satu komponen dan mengambilnya dari keturunan mana pun tanpa props perantara.'],
        ['Readonly ref', 'Ref yang hanya bisa dibaca; dipakai bersama provide agar anak tidak mengubah konteks secara langsung.'],
        ['Props drilling', 'Penerusan props melewati komponen yang tidak memakainya; gejala state diletakkan terlalu rendah di pohon.'],
        ['UI vs logic component', 'Pemisahan tanggung jawab: komponen tampilan murni markup dan event, komponen logika murni state dan perhitungan, disambungkan lewat slot.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Bangun rantai <code>App → ProductList → ProductCard → PriceTag</code> yang mana <code>currency</code> hanya dibutuhkan <code>PriceTag</code>; catat berapa komponen yang menerima props tanpa memakainya, lalu perbaikinya dengan provide.</li><li>Tambahkan <code>SidebarToggle.vue</code> yang mengirim <code>toggle</code> ke induk, sementara <code>App.vue</code> memegang <code>sidebarOpen</code> dan menurunkannya ke <code>Sidebar</code> serta <code>MainContent</code> agar keduanya selalu sinkron.</li><li>Ubah <code>ProductFilter</code> agar menerima enam model (tambahkan <code>stok</code> dan <code>urut</code>), lalu buktikan bahwa mengetik di satu input langsung memperbarui daftar tanpa satu pun event manual.</li><li><b>Checkpoint:</b> kamu bisa menjelaskan alur V untuk komunikasi sibling, mengendalikan modal lewat state kecil di induk, menulis <code>v-model</code> ganda, serta memilih antara props, provide/inject, dan store berdasarkan tabel perbandingannya.</li></ol>'
    }
  ],
  recap: [
    '<b>State yang dipakai lebih dari satu komponen naik ke induk bersamanya</b>: sibling berkomunikasi lewat alur V — emit naik, induk menyimpan, props turun.',
    '<b>State kecil seperti <code>modalOpen</code> tetap milik induk</b>; anak hanya mengirim event buka/tutup, sehingga komponen mana pun bisa mengendalikan modal tanpa saling kenal.',
    '<b><code>provide</code>/<code>inject</code> menembus banyak tingkat tanpa props perantara</b> dan paling cocok untuk konteks yang jarang berubah — tema, pengguna, akses router — dengan <code>readonly</code> dan nilai cadangan.',
    '<b>Pilih jalur sesuai jangkauan</b>: props untuk hubungan langsung, provide untuk konteks, store untuk state aplikasi; pisahkan UI component dari logic component agar keduanya tetap mudah diuji.'
  ]
});
