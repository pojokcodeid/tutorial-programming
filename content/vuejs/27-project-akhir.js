/* ============================================================
   Pelajaran Vue.js — 27: Final Project — Membangun Aplikasi Vue dari Awal
   (Roadmap Level 15 — bab Project)
   ============================================================ */
'use strict';

window.VUE_LESSONS = window.VUE_LESSONS || [];

window.VUE_LESSONS.push({
  id: 'project-akhir',
  title: 'Final Project: Membangun Aplikasi Vue dari Awal',
  chapter: 'Project',
  duration: '20 menit',
  intro: [
    'Seluruh 26 pelajaran sebelumnya memberimu alat. Pelajaran terakhir ini menyusunnya menjadi satu alur kerja nyata: <b>memulai sebuah proyek dari kebutuhan, bukan dari kode</b>. Kita akan membangun aplikasi <i>Manajemen Tugas Tim</i> — daftar tugas, filter, form validasi, detail tugas dengan komentar, state bersama lewat Pinia, routing dinamis, transisi halaman, dan error handling — dari struktur folder sampai checklist deploy.',
    'Proyek ini sengaja memakai hampir semua materi yang sudah dipelajari: SFC, reaktivitas, computed, event handling, lifecycle, komponen dengan props/emit, slot, Composition API, composable, Pinia, Vue Router, transisi, dan performa. Bila ada bagian yang terasa asing, kembali ke pelajarannya — <b>gap yang muncul justru bagian paling berharga dari latihan ini</b>.',
    'Akhir pelajaran berisi checklist kualitas, proses debug yang terstruktur, cara melanjutkan proyek (pintasan ke skala besar), serta proyek lanjutan sebagai ide latihan mandiri. Setelah ini, kamu bukan lagi "sedang belajar Vue" — kamu membangun dengan Vue.'
  ],
  objectives: [
    'Merancang struktur folder dan kontrak data proyek sebelum menulis komponen',
    'Menyusun aplikasi Vue utuh: reaktivitas, komponen, form, API tiruan, state bersama, dan routing',
    'Menerapkan error handling dan loading state agar aplikasi tidak pernah menampilkan layar kosong',
    'Menjalankan checklist kualitas dan proses debug terstruktur sebelum menganggap proyek selesai'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Langkah 0 — rancang sebelum menulis</h3><p>Tiga keputusan awal menghemat berjam-jam: <b>apa data satu entitas</b>, <b>siapa yang memiliki data apa</b>, dan <b>bagaimana folder disusun</b>. Tanpa ini, komponen mulai saling menuntut props dan state berpindah-pindah tempat.</p><table><thead><tr><th>Entitas</th><th>Bentuk data</th><th>Pemilik</th></tr></thead><tbody><tr><td><code>tugas</code></td><td><code>{ id, judul, status, prioritas, penerima, tenggat, komentar: [] }</code></td><td>Pinia <code>useTugasStore</code></td></tr><tr><td><code>anggota</code></td><td><code>{ id, nama, peran, avatar }</code></td><td>Pinia (diimpor dari JSON)</td></tr><tr><td><code>filter</code></td><td><code>{ status, prioritas, pencarian }</code></td><td>Pinia (opsional) / lokal di halaman daftar</td></tr><tr><td><code>komentar</code></td><td><code>{ id, tugasId, teks, penulis, waktu }</code></td><td>Store tugas (bagian dari <code>tugas.komentar</code>)</td></tr></tbody></table><pre class="mini"><code>src/
├── assets/            logo, gaya global
├── components/
│   ├── TheNavbar.vue      navigasi (slot: aksi)
│   ├── TugasForm.vue      form tambah/edit (emit: save, cancel)
│   ├── TugasItem.vue      satu baris (props: tugas; emit: toggle, hapus)
│   ├── TugasFilter.vue    filter & pencarian (v-model)
│   └── StatusBadge.vue    badge prioritas (props: nilai)
├── composables/
│   ├── useDebounce.js     jeda pencarian
│   └── useTugasApi.js     fetch + loading + error
├── stores/tugas.js        state bersama
├── router/index.js        rute dinamis
├── views/
│   ├── HomeView.vue       ringkasan
│   ├── DaftarTugas.vue    daftar + filter
│   └── DetailTugas.vue    satu tugas + komentar
└── App.vue                layout + <RouterView> + transisi</code></pre>`
    },
    {
      type: 'example',
      title: 'Store: satu sumber kebenaran untuk seluruh tugas',
      lang: 'javascript',
      output: false,
      code: `// src/stores/tugas.js
import { defineStore } from 'pinia';
import { computed, ref } from 'vue';

export const useTugasStore = defineStore('tugas', () => {
  // ——— state
  const daftar = ref([
    { id: 1, judul: 'Rancang skema database', status: 'selesai', prioritas: 'tinggi',
      penerima: 1, tenggat: '2026-12-03', komentar: [] },
    { id: 2, judul: 'Integrasi API pembayaran', status: 'proses', prioritas: 'sedang',
      penerima: 2, tenggat: '2026-12-08', komentar: [] },
    { id: 3, judul: 'Tulis dokumentasi rilis', status: 'belum', prioritas: 'rendah',
      penerima: 1, tenggat: '2026-12-12', komentar: [] }
  ]);
  const loading = ref(false);
  const error = ref('');
  const filter = ref({ status: 'semua', prioritas: 'semua', q: '' });
  const nextId = ref(4);

  // ——— getters
  const terfilter = computed(() => daftar.value.filter((t) => {
    const f = filter.value;
    const cocokStatus = f.status === 'semua' || t.status === f.status;
    const cocokPrioritas = f.prioritas === 'semua' || t.prioritas === f.prioritas;
    const cocokQ = t.judul.toLowerCase().includes(f.q.toLowerCase());
    return cocokStatus && cocokPrioritas && cocokQ;
  }));

  const ringkasan = computed(() => ({
    total: daftar.value.length,
    selesai: daftar.value.filter((t) => t.status === 'selesai').length,
    terlambat: daftar.value.filter((t) => t.status !== 'selesai' && t.tenggat < '2026-12-01').length
  }));

  const perId = (id) => daftar.value.find((t) => t.id === Number(id));

  // ——— actions
  function tambah(data) {
    daftar.value.push({ id: nextId.value++, status: 'belum', komentar: [], ...data });
  }
  function ubahStatus(id, status) {
    const t = perId(id); if (t) t.status = status;
  }
  function hapus(id) {
    daftar.value = daftar.value.filter((t) => t.id !== id);
  }
  function tambahKomentar(id, teks) {
    const t = perId(id);
    if (t) t.komentar.push({ id: Date.now(), teks, penulis: 'Kamu', waktu: new Date().toISOString() });
  }

  return { daftar, loading, error, filter, terfilter, ringkasan,
           tambah, ubahStatus, hapus, tambahKomentar };
});`,
      explain: [
        'Getter <code>terfilter</code> adalah computed — mengganti <code>filter</code> langsung memperbarui daftar tampil tanpa satu pun <code>watch</code> manual.',
        'Status loading dan error berada di store sehingga halaman daftar maupun halaman detail menampilkan status yang sama.',
        'Semua aksi memiliki nama (<code>tambah</code>, <code>hapus</code>) — Devtools bisa menunjukkan siapa mengubah apa, dan logika bisnis tetap berada di satu tempat.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Langkah 2 — komponen yang berbicara lewat kanal resmi</h3><p>Setiap komponen menerima props dan membalas lewat emit; ia tidak pernah tahu data datang dari store atau API. Pola ini membuat komponen bisa dipindahkan ke proyek lain tanpa perubahan.</p>'
    },
    {
      type: 'example',
      title: 'TugasForm dan TugasItem: dua komponen inti',
      lang: 'html',
      output: false,
      code: `<!-- components/TugasForm.vue — dipakai untuk tambah & edit -->
<template>
  <form class="tugas-form" @submit.prevent="kirim">
    <label>Judul
      <input v-model.trim="form.judul" type="text" placeholder="Apa yang harus dikerjakan?" />
    </label>
    <p v-if="galat.judul" class="galat" role="alert">{{ galat.judul }}</p>

    <div class="baris">
      <label>Prioritas
        <select v-model="form.prioritas">
          <option value="rendah">Rendah</option>
          <option value="sedang">Sedang</option>
          <option value="tinggi">Tinggi</option>
        </select>
      </label>
      <label>Tenggat <input v-model="form.tenggat" type="date" /></label>
    </div>

    <div class="aksi">
      <button type="submit" :disabled="sedangKirim">{{ sedangKirim ? 'Menyimpan…' : 'Simpan' }}</button>
      <button type="button" @click="$emit('batal')">Batal</button>
    </div>
  </form>
</template>

<script setup>
import { reactive, ref, watch } from 'vue';

const props = defineProps({
  nilaiAwal: { type: Object, default: () => ({ judul: '', prioritas: 'sedang', tenggat: '' }) },
  sedangKirim: { type: Boolean, default: false }
});
const emit = defineEmits(['simpan', 'batal']);

const form = reactive({ ...props.nilaiAwal });
const galat = reactive({ judul: '' });

// Edit: isi form ikut berubah ketika nilaiAwal diganti
watch(() => props.nilaiAwal, (v) => Object.assign(form, v));

function kirim() {
  galat.judul = form.judul.length < 3 ? 'Judul minimal 3 karakter.' : '';
  if (galat.judul) return;
  emit('simpan', { ...form });
}
</script>

<!-- components/TugasItem.vue — satu baris -->
<template>
  <li class="tugas-item" :class="tugas.status">
    <input
      type="checkbox"
      :checked="tugas.status === 'selesai'"
      @change="toggle"
      :aria-label="'Tandai ' + tugas.judul"
    />
    <RouterLink class="judul" :to="{ name: 'detail', params: { id: tugas.id } }">
      {{ tugas.judul }}
    </RouterLink>
    <StatusBadge :nilai="tugas.prioritas" />
    <time :datetime="tugas.tenggat">{{ formatTanggal(tugas.tenggat) }}</time>
    <button class="hapus" @click="$emit('hapus', tugas.id)" aria-label="Hapus tugas">✕</button>
  </li>
</template>

<script setup>
import StatusBadge from './StatusBadge.vue';

const props = defineProps({ tugas: { type: Object, required: true } });
const emit = defineEmits(['toggle', 'hapus']);

function toggle() {
  emit('toggle', props.tugas.id);
}
function formatTanggal(iso) {
  return new Date(iso).toLocaleDateString('id-ID', { day: '2-digit', month: 'short' });
}
</script>`,
      explain: [
        '<code>TugasForm</code> menerima <code>nilaiAwal</code> sehingga satu komponen melayani mode tambah dan edit — tidak ada duplikasi.',
        'Validasi dijalankan saat submit dan pesan muncul hanya ketika ada kesalahan; tombol dinonaktifkan selama pengiriman agar tidak terjadi dobel.',
        '<code>TugasItem</code> hanya tahu props dan emit: menggantinya dengan data dari sumber lain tidak memerlukan perubahan satu baris pun di komponen ini.'
      ]
    },
    {
      type: 'example',
      title: 'Menyusun halaman daftar: filter + form + daftar + ringkasan',
      lang: 'html',
      output: false,
      code: `<!-- views/DaftarTugas.vue -->
<template>
  <section>
    <header class="kepala">
      <h1>Tugas Tim</h1>
      <p>{{ store.ringkasan.selesai }} dari {{ store.ringkasan.total }} selesai</p>
    </header>

    <TugasFilter v-model:status="store.filter.status"
                 v-model:q="store.filter.q" />

    <TugasForm @simpan="simpanBaru" />

    <p v-if="store.loading" class="status">Memuat tugas…</p>
    <p v-else-if="store.error" class="galat" role="alert">
      {{ store.error }} <button @click="muat">Coba lagi</button>
    </p>

    <ul v-else-if="store.terfilter.length" class="daftar" >
      <TransitionGroup name="geser">
        <TugasItem
          v-for="t in store.terfilter"
          :key="t.id"
          :tugas="t"
          @toggle="(id) => store.ubahStatus(id, t.status === 'selesai' ? 'belum' : 'selesai')"
          @hapus="store.hapus"
        />
      </TransitionGroup>
    </ul>

    <p v-else class="kosong">Tidak ada tugas yang cocok. Ubah filter atau tambah yang baru.</p>
  </section>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import TugasForm from '@/components/TugasForm.vue';
import TugasFilter from '@/components/TugasFilter.vue';
import TugasItem from '@/components/TugasItem.vue';
import { useTugasStore } from '@/stores/tugas';

const store = useTugasStore();
const menampilkanForm = ref(false);

function simpanBaru(data) {
  store.tambah(data);
}

onMounted(() => muat());
async function muat() {
  store.loading = true;
  store.error = '';
  try {
    // contoh: await api.getTugas() → simpan ke store
  } catch (e) {
    store.error = 'Gagal memuat tugas. Periksa koneksi.';
  } finally {
    store.loading = false;
  }
}
</script>`,
      explain: [
        'Empat kondisi tampilan (loading, error, kosong, terisi) ditangani berurutan dengan <code>v-if</code>/<code>v-else</code> — pengguna tidak pernah melihat layar kosong tanpa penjelasan.',
        '<code>TransitionGroup</code> memberi umpan balik visual saat tugas ditambah atau dihapus, membuat perubahan data terasa nyata.',
        'Filter mengikat langsung ke <code>store.filter</code> lewat <code>v-model</code> — perubahan filter langsung memperbarui daftar tanpa handler tambahan.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Langkah 4 — routing, transisi, dan detail tugas</h3><p>Halaman detail membutuhkan <b>param yang berubah</b> (<code>/tugas/1</code> → <code>/tugas/2</code>) padahal komponennya sama. Kuncinya adalah <code>watch</code> terhadap <code>route.params.id</code> atau memakai <code>:key</code> pada <code>RouterView</code> agar komponen dibuat ulang. Berikut juga aturan transisi antar halaman dan penanganan rute yang tidak ditemukan.</p>'
    },
    {
      type: 'example',
      title: 'Router lengkap dengan guard, transisi, dan 404',
      lang: 'html',
      output: false,
      code: `// src/router/index.js
import { createRouter, createWebHistory } from 'vue-router';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/',            name: 'beranda',  component: () => import('@/views/HomeView.vue') },
    { path: '/tugas',       name: 'daftar',   component: () => import('@/views/DaftarTugas.vue') },
    { path: '/tugas/:id',    name: 'detail',   component: () => import('@/views/DetailTugas.vue'),
      props: true },   // param :id langsung jadi props
    { path: '/:pathMatch(.*)*', name: 'tidak-ada', component: () => import('@/views/NotFound.vue') }
  ],
  scrollBehavior() { return { top: 0 }; }   // scroll ke atas tiap pindah halaman
});

router.beforeEach((to) => {
  const butuhAuth = to.meta.requiresAuth;
  if (butuhAuth && !localStorage.getItem('token')) {
    return { name: 'beranda', query: { perlu: 'login' } };
  }
});

export default router;

<!-- App.vue — layout + transisi antar halaman -->
<template>
  <TheNavbar />
  <main class="konten">
    <RouterView v-slot="{ Component, route }">
      <Transition name="halaman" mode="out-in">
        <component :is="Component" :key="route.path" />
      </Transition>
    </RouterView>
  </main>
</template>

<style>
.halaman-enter-active, .halaman-leave-active { transition: opacity .18s ease, transform .18s ease; }
.halaman-enter-from { opacity: 0; transform: translateY(8px); }
.halaman-leave-to   { opacity: 0; transform: translateY(-8px); }
</style>

<!-- views/DetailTugas.vue — reaktif terhadap perubahan :id -->
<script setup>
import { computed, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useTugasStore } from '@/stores/tugas';

const props = defineProps({ id: String });
const route = useRoute();
const router = useRouter();
const store = useTugasStore();

const tugas = computed(() => store.perId(props.id || route.params.id));

watch(() => route.params.id, () => {
  if (!tugas.value) router.replace({ name: 'tidak-ada' });  // id tidak ditemukan
});
</script>`,
      explain: [
        '<code>props: true</code> meneruskan <code>:id</code> menjadi props — komponen tidak perlu mengimpor <code>useRoute</code> untuk membaca param.',
        'Penanganan rute wildcard (<code>pathMatch(.*)</code>) memastikan URL yang salah tidak menampilkan layar kosong.',
        'Kombinasi <code>RouterView v-slot</code> + <code>Transition</code> + <code>mode="out-in"</code> memberi transisi rapi tanpa komponen tumpang tindih.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: aplikasi Manajemen Tugas Tim yang berjalan penuh',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 14px; background: #f1f5f9; color: #0f172a; }
  .app { max-width: 720px; margin: 0 auto; }
  .nav { display: flex; gap: 6px; margin-bottom: 10px; align-items: center; }
  .nav button { padding: 7px 13px; border: 1px solid #cbd5e1; background: #fff; color: #334155;
                border-radius: 7px; cursor: pointer; font-weight: 700; font-size: 12.5px; }
  .nav button.on { background: #2563eb; border-color: #2563eb; color: #fff; }
  .grow { flex: 1; }
  .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 10px; padding: 14px; }
  h4 { margin: 0 0 4px; font-size: 15px; }
  .sub { color: #64748b; font-size: 12.5px; margin: 0 0 10px; }
  form { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 10px; }
  input[type=text] { flex: 1; min-width: 160px; padding: 8px; border: 1px solid #cbd5e1;
                     border-radius: 6px; font-size: 13px; box-sizing: border-box; }
  select { padding: 8px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 13px; background: #fff; }
  button.pri { padding: 8px 14px; border: none; background: #2563eb; color: #fff; border-radius: 6px;
               cursor: pointer; font-size: 12.5px; font-weight: 700; }
  button.pri:disabled { background: #cbd5e1; cursor: not-allowed; }
  .galat { color: #dc2626; font-size: 12px; margin: -6px 0 8px; }
  .filters { display: flex; gap: 6px; margin-bottom: 10px; flex-wrap: wrap; }
  ul { list-style: none; padding: 0; margin: 0; }
  li { display: flex; align-items: center; gap: 8px; padding: 8px; border-bottom: 1px solid #e2e8f0; }
  li .judul { flex: 1; cursor: pointer; }
  li.selesai .judul { text-decoration: line-through; color: #94a3b8; }
  .badge { border-radius: 999px; padding: 2px 8px; font-size: 11px; font-weight: 700; }
  .tinggi { background: #fee2e2; color: #b91c1c; }
  .sedang { background: #fef3c7; color: #92400e; }
  .rendah { background: #dcfce7; color: #166534; }
  .empty { text-align: center; color: #94a3b8; padding: 16px 0; }
  .kosong-lagi { background: #f8fafc; border-left: 3px solid #2563eb; padding: 8px 10px;
                 border-radius: 6px; color: #475569; font-size: 12.5px; margin-top: 8px; }
  .ring { display: flex; gap: 8px; margin-bottom: 10px; }
  .ring div { flex: 1; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px;
              padding: 8px; text-align: center; }
  .ring b { display: block; font-size: 18px; color: #2563eb; }
  .ring span { font-size: 11px; color: #64748b; }
  .komentar { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px;
              padding: 9px; margin-top: 8px; font-size: 12.5px; }
  .komentar .w { color: #94a3b8; font-size: 11px; }
  .back { margin-top: 10px; background: #fff; color: #2563eb; border: 1px solid #2563eb; }
</style>
</head>
<body>
<div class="app">
  <div class="nav">
    <button data-v="daftar" class="on">Daftar Tugas</button>
    <button data-v="detail">Detail</button>
    <span class="grow"></span>
    <span style="font-size:11.5px;color:#64748b" id="mode">store: tugas</span>
  </div>

  <div class="card" id="main"></div>
</div>

<script>
  var store = {
    daftar: [
      { id: 1, judul: 'Rancang skema database', status: 'selesai', prioritas: 'tinggi', tenggat: '2026-12-03', komentar: [] },
      { id: 2, judul: 'Integrasi API pembayaran', status: 'proses', prioritas: 'sedang', tenggat: '2026-12-08', komentar: [] },
      { id: 3, judul: 'Tulis dokumentasi rilis', status: 'belum', prioritas: 'rendah', tenggat: '2026-12-12', komentar: [] }
    ],
    filter: { status: 'semua', q: '' },
    nextId: 4,
    view: 'daftar',
    detailId: 1
  };

  function esc(s) { return s.replace(/[&<>"]/g, function (c) {
    return ({ '&':'&','<':'<','>':'>','"':'"' })[c]; }); }

  function terfilter() {
    return store.daftar.filter(function (t) {
      var okS = store.filter.status === 'semua' || t.status === store.filter.status;
      var okQ = t.judul.toLowerCase().indexOf(store.filter.q.toLowerCase()) !== -1;
      return okS && okQ;
    });
  }

  function ringkasan() {
    return {
      total: store.daftar.length,
      selesai: store.daftar.filter(function (t) { return t.status === 'selesai'; }).length,
      proses: store.daftar.filter(function (t) { return t.status === 'proses'; }).length
    };
  }

  function render() {
    var el = document.getElementById('main');
    [].forEach.call(document.querySelectorAll('.nav button'), function (b) {
      b.className = b.getAttribute('data-v') === store.view ? 'on' : '';
    });

    if (store.view === 'daftar') {
      var r = ringkasan(), list = terfilter();
      var h = '<div class="ring">' +
        '<div><b>' + r.total + '</b><span>total</span></div>' +
        '<div><b>' + r.proses + '</b><span>proses</span></div>' +
        '<div><b>' + r.selesai + '</b><span>selesai</span></div></div>';

      h += '<form id="f"><input id="judul" type="text" placeholder="Tugas baru (min 3 karakter)" />' +
           '<select id="pr"><option value="rendah">Rendah</option>' +
           '<option value="sedang" selected>Sedang</option>' +
           '<option value="tinggi">Tinggi</option></select>' +
           '<button class="pri" id="add" type="submit" disabled>Tambah</button></form>' +
           '<div class="galat" id="galat" hidden>Judul minimal 3 karakter.</div>';

      h += '<div class="filters">' +
           ['semua','belum','proses','selesai'].map(function (s) {
             return '<button class="pri" data-s="' + s + '" style="background:' +
               (store.filter.status === s ? '#2563eb' : '#fff') + ';color:' +
               (store.filter.status === s ? '#fff' : '#334155') +
               ';border:1px solid #cbd5e1">' + s + '</button>'; }).join('') +
           '</div>';

      h += '<ul>' + list.map(function (t) {
        return '<li class="' + t.status + '">' +
          '<input type="checkbox" data-tg="' + t.id + '"' + (t.status === 'selesai' ? ' checked' : '') + '>' +
          '<span class="judul" data-open="' + t.id + '">' + esc(t.judul) + '</span>' +
          '<span class="badge ' + t.prioritas + '">' + t.prioritas + '</span>' +
          '<button class="pri" data-del="' + t.id + '" style="background:#dc2626">✕</button></li>';
      }).join('') + '</ul>';

      if (!list.length) h += '<div class="empty">Tidak ada tugas yang cocok.</div>';
      if (!store.daftar.length) h += '<div class="kosong-lagi">Belum ada tugas sama sekali — mulai dari form di atas.</div>';
      el.innerHTML = h;

      var judul = document.getElementById('judul');
      judul.oninput = function () {
        document.getElementById('add').disabled = judul.value.trim().length < 3;
        document.getElementById('galat').hidden = true;
      };
      document.getElementById('f').onsubmit = function (e) {
        e.preventDefault();
        var v = judul.value.trim();
        if (v.length < 3) { document.getElementById('galat').hidden = false; return; }
        store.daftar.push({ id: store.nextId++, judul: v, status: 'belum',
          prioritas: document.getElementById('pr').value, tenggat: '2026-12-20', komentar: [] });
        render();
      };
      el.querySelector('.filters').onclick = function (e) {
        if (e.target.hasAttribute('data-s')) { store.filter.status = e.target.getAttribute('data-s'); render(); }
      };
      el.querySelectorAll('[data-tg]').forEach(function (cb) {
        cb.onchange = function () {
          var id = Number(cb.getAttribute('data-tg'));
          var t = store.daftar.filter(function (x) { return x.id === id; })[0];
          t.status = cb.checked ? 'selesai' : 'belum';
          render();
        };
      });
      el.querySelectorAll('[data-open]').forEach(function (s) {
        s.onclick = function () { store.detailId = Number(s.getAttribute('data-open')); store.view = 'detail'; render(); };
      });
      el.querySelectorAll('[data-del]').forEach(function (b) {
        b.onclick = function () {
          var id = Number(b.getAttribute('data-del'));
          store.daftar = store.daftar.filter(function (x) { return x.id !== id; });
          render();
        };
      });
    } else {
      var t = store.daftar.filter(function (x) { return x.id === store.detailId; })[0];
      if (!t) { store.view = 'daftar'; render(); return; }
      var h2 = '<h4>' + esc(t.judul) + '</h4>' +
        '<p class="sub">Status: ' + t.status + ' · Prioritas: ' + t.prioritas + ' · Tenggat: ' + t.tenggat + '</p>';
      h2 += '<div class="filters">' +
        '<button class="pri" data-set="belum">Tandai belum</button>' +
        '<button class="pri" data-set="proses" style="background:#f59e0b">Tandai proses</button>' +
        '<button class="pri" data-set="selesai" style="background:#16a34a">Tandai selesai</button></div>';
      h2 += '<form id="kf"><input id="kmt" type="text" placeholder="Tulis komentar..." />' +
            '<button class="pri" type="submit">Kirim</button></form>';
      h2 += t.komentar.map(function (k) {
        return '<div class="komentar">' + esc(k.teks) + '<div class="w">' + k.penulis + ' · ' +
          new Date(k.waktu).toLocaleString('id-ID') + '</div></div>';
      }).join('');
      if (!t.komentar.length) h2 += '<div class="kosong-lagi">Belum ada komentar.</div>';
      h2 += '<button class="pri back" id="back">← Kembali ke daftar</button>';
      el.innerHTML = h2;

      el.querySelectorAll('[data-set]').forEach(function (b) {
        b.onclick = function () { t.status = b.getAttribute('data-set'); render(); };
      });
      document.getElementById('kf').onsubmit = function (e) {
        e.preventDefault();
        var v = document.getElementById('kmt').value.trim();
        if (!v) return;
        t.komentar.push({ id: Date.now(), teks: v, penulis: 'Kamu', waktu: new Date().toISOString() });
        render();
      };
      document.getElementById('back').onclick = function () { store.view = 'daftar'; render(); };
    }
  }

  document.querySelector('.nav').onclick = function (e) {
    if (e.target.hasAttribute('data-v')) { store.view = e.target.getAttribute('data-v'); render(); }
  };

  render();
</script>
</body>
</html>`,
      hint: 'Tambahkan tugas (cek validasi < 3 karakter), filter daftar, buka satu tugas, ubah statusnya, dan tulis komentar — seluruh state tersimpan di "store" virtual yang sama.'
    },
    {
      type: 'text',
      html: '<h3>Langkah 6 — debug yang terstruktur</h3><p>Saat proyek mulai berjalan, masalah akan muncul. Yang membedakan pengembang berpengalaman adalah <b>urutan</b> mereka mencari, bukan kecepatan menebak. Alur debug Vue yang paling efektif: (1) baca pesan error lengkap di console — Vue hampir selalu menyebut file dan penyebabnya; (2) periksa tab Components di Devtools dan lihat isi props/state pada komponen bermasalah; (3) telusuri arah data: apakah berubah di store tapi tidak di UI, atau tidak berubah sama sekali?; (4) kecilkan — matikan bagian lain sampai masalah hilang.</p><table><thead><tr><th>Gejala</th><th>Kemungkinan penyebab</th><th>Periksa</th></tr></thead><tbody><tr><td>UI tidak berubah</td><td>Lupa <code>.value</code>, atau destrukturisasi store tanpa <code>storeToRefs</code></td><td>Devtools → state komponen</td></tr><tr><td>Peringatan props</td><td>Nama salah tulis atau tipe tidak cocok</td><td>Panel Components → Props</td></tr><tr><td>404 setelah deploy</td><td>Base path / SPA fallback belum diatur</td><td>Tab Network → URL yang diminta</td></tr><tr><td>Komponen tidak muncul</td><td>Impor belum terdaftar, atau <code>v-if</code> bernilai false</td><td>Panel Components → hierarki</td></tr><tr><td>Performa menurun</td><td>Watcher <code>deep</code>, daftar besar, render ulang berlebihan</td><td>Profiler → total render time</td></tr></tbody></table>'
    },
    {
      type: 'example',
      title: 'Checklist kualitas sebelum menyebut proyek "selesai"',
      lang: 'text',
      output: false,
      code: `FUNCTIONAL
[ ] Semua alur utama berfungsi: tambah, edit, hapus, filter, detail
[ ] Setiap kondisi memiliki tampilan: loading, error, kosong, terisi
[ ] Form menampilkan validasi dan tidak mengirim data tidak valid
[ ] Rute bisa di-refresh langsung (tanpa 404) di lingkungan target deploy
[ ] Navigasi mundur/maju browser berperilaku wajar

CODE QUALITY
[ ] Tidak ada state yang bisa dihitung ulang tetapi disimpan manual
[ ] Semua interaksi antar komponen lewat props/emit (tanpa akses global acak)
[ ] Tidak ada console warning/error dari Vue saat digunakan
[ ] Composable membersihkan listener/timer yang dipasangnya
[ ] Nama fungsi mencerminkan aksi bisnis (tambahTugas, bukan proses1)

USER EXPERIENCE
[ ] Tombol menampilkan status saat proses berlangsung (disabled/loading)
[ ] Pesan error dapat ditindaklanjuti — ada tombol "coba lagi" atau petunjuk
[ ] Dapat digunakan dengan keyboard (fokus, Enter, Escape berfungsi)
[ ] Teks kosong (empty state) menjelaskan langkah berikutnya

PERFORMANCE (build produksi)
[ ] Halaman utama < 200 KB gzip (tanpa gambar)
[ ] Tidak ada komponen yang render ulang tanpa perubahan data
[ ] Daftar > 500 item memakai pagination/windowing
[ ] Devtools ditutup saat mengukur — angkanya berbeda jauh

DEPLOY
[ ] npm run build && npm run preview berjalan tanpa error
[ ] Environment variable per mode sudah diatur (dev/staging/prod)
[ ] Tidak ada rahasia yang ikut masuk ke bundel
[ ] Rollback tersedia bila deploy gagal`,
      explain: [
        'Checklist dipakai sebagai gerbang — proyek tidak dianggap selesai sebelum seluruh kotak terisi, termasuk bagian yang tidak terlihat pengguna.',
        'Bagian performa wajib diukur pada build produksi; angka development jauh lebih lambat karena compiler dev dan Devtools masih aktif.',
        'Bagian UX adalah yang paling sering terlewat padahal paling langsung terasa oleh pengguna: tombol loading, pesan error yang bisa ditindaklanjuti, dan empty state.'
      ]
    },
    {
      type: 'tip',
      title: 'Dari proyek pertama menuju skala besar',
      text: '<ol><li><b>Tambahkan fitur satu per satu dengan commit terpisah</b> — bila ada masalah, kamu tahu persis perubahan mana yang memicunya.</li><li><b>Satukan yang berulang:</b> begitu dua komponen menulis logika yang sama, pindahkan ke composable; begitu dua tempat butuh data yang sama, naikkan ke store.</li><li><b>Tulis tes untuk bagian paling rapuh</b> — logika computed dan action store adalah kandidat terbaik; mulailah dari Vitest.</li><li><b>Pasang ESLint + Prettier sejak awal</b> — jauh lebih mudah daripada membersihkan ratusan file di akhir.</li><li><b>Beri tugas ke tim:</b> memecah proyek menjadi issue yang jelas adalah keterampilan yang sama pentingnya dengan menulis kode.</li><li><b>Baca kode orang lain</b> di GitHub (cari proyek Vue 3 + <code>script setup</code> + Pinia) — bandingkan keputusanmu dengan milik mereka.</li></ol>'
    },
    {
      type: 'warn',
      title: 'Empat kekeliruan yang membuat proyek pertama macet',
      text: '<ul><li><b>Mencoba semua teknologi sekaligus</b> — TypeScript, testing framework, dan pustaka UI sekaligus dalam satu proyek membuat setiap error berasal dari mana pun. Tambah satu per satu.</li><li><b>Menempelkan state ke komponen yang salah</b> — bila dua halaman butuh data yang sama, itu milik store, bukan milik salah satu halaman.</li><li><b>Berhenti di 80%</b> — bagian terakhir (error handling, empty state, deploy) adalah yang membedakan demo dari aplikasi yang benar-benar bisa dipakai.</li><li><b>Tidak mencatat keputusan</b> — tulis satu file <code>README</code> berisi cara menjalankan, struktur, dan alasan pemilihan arsitektur; enam bulan lagi kamu akan berterima kasih.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['Struktur folder feature-based', 'Susunan berkas berdasarkan fungsi (components, stores, views) agar mudah ditemukan dan di-scale.'],
        ['Contract (kontrak)', 'Perjanjian bentuk data antar komponen lewat props, emit, dan tipe — jelas sejak awal mencegah miskomunikasi.'],
        ['Single source of truth', 'Satu tempat menyimpan setiap fakta; di proyek ini ada di Pinia store.'],
        ['Empty state', 'Tampilan saat tidak ada data, yang menjelaskan langkah berikutnya kepada pengguna.'],
        ['Loading & error state', 'Kondisi wajib setiap operasi async agar pengguna selalu tahu apa yang terjadi.'],
        ['Guard (router)', 'Fungsi pemeriksa sebelum rute dibuka — tempat cek login dan hak akses.'],
        ['SPA fallback', 'Aturan server yang mengarahkan rute tak dikenal ke <code>index.html</code>.'],
        ['Code review', 'Memeriksa kode orang lain (atau milik sendiri setelah jeda) untuk menemukan masalah yang tidak terlihat saat menulis.'],
        ['Definition of done', 'Daftar syarat yang harus terpenuhi agar sebuah pekerjaan dianggap selesai — dipakai sebagai checklist.'],
        ['Iterasi', 'Siklus kecil: rancang → bangun → uji → perbaiki → ulangi, alih-alih menulis seluruh proyek sekaligus.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Jalankan seluruh simulasi di pelajaran ini, lalu tulis ulang satu bagiannya (form atau daftar) dari ingatan di proyek Vue milikmu sendiri.</li><li>Tambahkan fitur <b>edit tugas</b> memakai kembali <code>TugasForm</code> dengan <code>nilaiAwal</code> dari store — tanpa menyalin kode form.</li><li>Implementasikan <b>persistensi ke <code>localStorage</code></b> lewat composable <code>useLocalStorage</code> yang sudah kamu buat di pelajaran Composables.</li><li><b>Checkpoint:</b> kamu mampu membangun aplikasi Vue utuh dari rancangan data sampai checklist deploy, menangani kondisi loading/error/kosong, serta mendiagnosis bug dengan urutan debug yang terstruktur.</li></ol>'
    }
  ],
  recap: [
    '<b>Rancang dulu</b>: tentukan bentuk data entitas, siapa pemilik tiap state, dan struktur folder sebelum menulis komponen pertama.',
    'Komponen berbicara lewat <b>props dan emit</b>; state bersama berada di Pinia; setiap kondisi asinkron selalu punya tampilan loading, error, dan kosong.',
    'Routing membutuhkan penanganan khusus: <code>props: true</code>, rute wildcard 404, dan transisi <code>RouterView</code> dengan <code>mode="out-in"</code>.',
    '<b>Definition of done</b> — checklist fungsional, kualitas kode, UX, performa, dan deploy — yang menentukan kapan sebuah proyek benar-benar selesai, bukan sekadar "berjalan".'
  ]
});
