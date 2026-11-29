/* ============================================================
   Pelajaran Vue.js — 21: Integrasi API: CRUD, Search, Pagination & Auth
   (Level 10 — API Integration)
   ============================================================ */
'use strict';

window.VUE_LESSONS = window.VUE_LESSONS || [];

window.VUE_LESSONS.push({
  id: 'api-lanjutan',
  title: 'Integrasi API: CRUD, Search, Pagination & Auth',
  chapter: 'API Integration',
  duration: '17 menit',
  intro: [
    'Pelajaran sebelumnya membuat daftar tampil dengan empat state UI. Langkah berikutnya adalah <b>menulis data kembali</b>: menambah, mengubah, dan menghapus baris lewat POST, PUT/PATCH, dan DELETE. Bagian ini bukan sekadar hafalan verb HTTP — yang menentukan mutu aplikasi adalah <b>urutan setelah respons datang</b>: apakah daftar diperbarui ulang, apakah perubahan dibatalkan bila server menolak, dan apakah pengguna tahu aksinya berhasil.',
    'Ada dua strategi yang berlawanan: <b>pessimistic update</b> (tunggu server, baru ubah layar) dan <b>optimistic update</b> (ubah layar dulu, mundurkan bila gagal). Keduanya dibahas berdampingan karena keduanya punya tempat masing-masing — optimistic terasa instan tetapi wajib punya rencana rollback. Setelah itu kita masuk ke <b>pagination & filter server-side</b>, di mana UI hanya meminta sebagian data dan URL menjadi sumber kebenaran.',
    'Bagian akhir menyangkut hal yang paling sering salah di produksi: <b>autentikasi dan error terpusat</b>. Kita membandingkan penyimpanan token di memori, <code>localStorage</code>, dan cookie <code>httpOnly</code>, membahas alur 401/403 beserta logout paksa, interceptor Axios sebagai tempat pemasang token, kapan layak menulis retry, lalu menutup dengan <b>Mini Project User Management</b> — list, detail, create, edit, delete, search, pagination, dan validasi form dalam satu kerangka.'
  ],
  objectives: [
    'Menulis siklus CRUD lengkap (POST, PUT, PATCH, DELETE) beserta pembaruan daftar setelah respons',
    'Memilih antara optimistic dan pessimistic update, termasuk menulis rollback yang rapi',
    'Membangun pagination dan filter server-side yang tercermin pada URL serta memakai interceptor Axios',
    'Menangani 401/403 dengan logout paksa dan menyusun Mini Project User Management lengkap dengan validasi'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Empat verb HTTP dan apa yang kembali dari masing-masing</h3><p>CRUD bukan empat fungsi acak, melainkan peta langsung dari operasi data. Yang sering terlupa adalah <b>isi respons</b>: beberapa endpoint mengembalikan baris hasil, sebagian lain hanya status tanpa body — dan keputusan cara memperbarui daftar berangkat dari sana.</p><table><thead><tr><th>Aksi</th><th>Verb & endpoint</th><th>Body kirim</th><th>Respons umum</th><th>Sesudahnya</th></tr></thead><tbody><tr><td>Buat</td><td><code>POST /api/users</code></td><td>Objek baru</td><td><code>201</code> + baris dibuat (ber-id)</td><td><code>unshift</code> ke daftar</td></tr><tr><td>Ganti seluruh</td><td><code>PUT /api/users/:id</code></td><td>Objek lengkap</td><td><code>200</code> + baris hasil</td><td>ganti baris di daftar</td></tr><tr><td>Ganti sebagian</td><td><code>PATCH /api/users/:id</code></td><td>Sebagian field</td><td><code>200</code> + baris hasil</td><td>ganti baris di daftar</td></tr><tr><td>Hapus</td><td><code>DELETE /api/users/:id</code></td><td>—</td><td><code>204</code> tanpa body</td><td>buang baris dari daftar</td></tr></tbody></table><p>Dua kebiasaan baik sejak awal: <b>selalu periksa <code>res.ok</code></b> (respons 4xx/5xx tetap resolve pada <code>fetch</code>), dan <b>simpan status HTTP terakhir</b> di satu tempat — misal <code>lastStatus</code> — agar penanganan 401 di pelajaran ini bisa menyimpulkan "sesi habis" tanpa memeriksa ulang tiap komponen. Untuk latihan tanpa backend, jsonplaceholder mendukung seluruh empat aksi meski tidak benar-benar menyimpan perubahan.</p>'
    },
    {
      type: 'example',
      title: 'CRUD lengkap dengan pembaruan daftar dan rollback',
      lang: 'javascript',
      output: false,
      code: `// src/composables/useUsers.js — empat aksi + status
import { ref } from 'vue'

const API = '/api/users'

export function useUsers() {
  const users = ref([])
  const pending = ref(null)          // 'create' | 'update' | 'delete' | null

  async function request(url, options) {
    const res = await fetch(url, options)
    if (!res.ok) throw new Error('HTTP ' + res.status)   // 4xx/5xx tetap masuk sini
    return res.status === 204 ? null : res.json()
  }

  const list = async () => { users.value = await request(API) }

  async function create(payload) {
    pending.value = 'create'
    const created = await request(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
    users.value.unshift(created)      // optimistis: tampil dulu berdasar respons
    return created
  }

  async function update(id, payload, { partial = false } = {}) {
    const url = API + '/' + id
    const before = users.value.find((u) => u.id === id)   // cadangan untuk rollback
    const updated = await request(url, {
      method: partial ? 'PATCH' : 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
    users.value = users.value.map((u) => (u.id === id ? updated : u))
    return before                    // pemanggil boleh menyimpannya untuk undo
  }

  async function remove(id) {
    const index = users.value.findIndex((u) => u.id === id)
    const [removed] = users.value.splice(index, 1)        // buang dulu (optimistic)
    try {
      await request(API + '/' + id, { method: 'DELETE' })
    } catch (e) {
      users.value.splice(index, 0, removed)              // ROLLBACK: kembalikan baris
      throw e
    } finally {
      pending.value = null
    }
  }

  return { users, pending, list, create, update, remove }
}`,
      explain: [
        'Fungsi <code>request()</code> terpusat memegang dua aturan yang sama untuk semua verb: memeriksa <code>ok</code> dan memperlakukan <code>204</code> (DELETE sukses) sebagai <code>null</code> sehingga tidak ada <code>res.json()</code> yang meledak pada respons tanpa body.',
        'Pada <code>remove()</code>, baris dihapus dari array <i>sebelum</i> server menjawab — tampilan terasa instan; blok <code>catch</code> menyisipkan kembali tepat di indeks lamanya sehingga kegagalan tidak pernah meninggalkan daftar yang berbeda dari data server.',
        'Blok <code>update()</code> menyimpan baris lama ke <code>before</code> lalu mengembalikannya, sehingga komponen yang membutuhkan undo (misal tombol "Batalkan" setelah save) bisa memakainya tanpa menghitung ulang snapshot sendiri.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Optimistic vs pessimistic, dan kapan layak menulis retry</h3><p>Perbedaannya hanya satu pertanyaan: <b>kapan UI diizinkan berubah?</b> Keduanya sama-sama benar; yang menentukan adalah seberapa mahal kesalahan.</p><table><thead><tr><th>Aspek</th><th>Pessimistic (tunggu server)</th><th>Optimistic (ubah dulu)</th></tr></thead><tbody><tr><td>Kapan layar berubah</td><td>Setelah <code>res.ok</code></td><td>Sebelum request berjalan</td></tr><tr><td>Rasa pengguna</td><td>Ada jeda; tombol biasanya disabled</td><td>Instan seperti aplikasi native</td></tr><tr><td>Kegagalan</td><td>Tidak ada yang perlu dibatalkan</td><td><b>Wajib rollback</b> + pesan ke pengguna</td></tr><tr><td>Cocok untuk</td><td>Transfer dulu, pembayaran, data besar</td><td>Like, hapus baris, reorder, optimistis mengetik</td></tr></tbody></table><p><b>Retry</b> layak ditulis hanya untuk kegagalan yang <i>transien</i> dan <i>aman diulang</i>: timeout, 502/503, atau gagal jaringan pada <code>GET</code>. Gunakan backoff bertahap (misal 300ms → 900ms → 2,7s) dan batasi maksimal 3 kali. Jangan pernah retry otomatis pada <code>POST</code> transfer atau saat muncul 401/403/422 — mengulang permintaan yang sama hanya menggandakan kesalahan atau mengirim data yang memang ditolak validasinya.</p>'
    },
    {
      type: 'example',
      title: 'Pagination & filter server-side lewat query string',
      lang: 'html',
      output: false,
      code: `<!-- src/views/UserList.vue -->
<template>
  <input v-model="q" placeholder="Cari nama…" />
  <select v-model="role">
    <option value="">Semua peran</option>
    <option value="admin">Admin</option>
    <option value="editor">Editor</option>
  </select>

  <table>
    <tbody>
      <tr v-for="u in users" :key="u.id"><td>{{ u.name }}</td></tr>
      <tr v-if="loading"><td colspan="3">Memuat halaman {{ page }}…</td></tr>
    </tbody>
  </table>

  <button :disabled="page <= 1" @click="page--">Sebelumnya</button>
  <span>Halaman {{ page }} dari {{ totalPages }}</span>
  <button :disabled="page >= totalPages" @click="page++">Berikutnya</button>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute(); const router = useRouter()
const users = ref([]); const loading = ref(false)
const meta = ref({ total: 0, perPage: 10 })

// halaman & filter dibaca dari URL, bukan dari ref tersembunyi
const page = computed({
  get: () => Number(route.query.page) || 1,
  set: (v) => router.replace({ query: { ...route.query, page: v } })
})
const q = ref(String(route.query.q || ''))
const role = ref(String(route.query.role || ''))
const totalPages = computed(() => Math.max(1, Math.ceil(meta.value.total / meta.value.perPage)))

async function load() {
  loading.value = true
  try {
    const params = new URLSearchParams({ page: page.value, perPage: 10, q: q.value, role: role.value })
    const res = await fetch('/api/users?' + params)
    if (!res.ok) throw new Error('HTTP ' + res.status)
    const json = await res.json()
    users.value = json.items            // hanya 10 baris, bukan seluruh database
    meta.value = json.meta              // { total: 137, perPage: 10 }
  } finally {
    loading.value = false
  }
}

watch([page, q, role], () => { page.value = 1; load() }, { immediate: true })
</script>`,
      explain: [
        'Server yang mengirim <code>{ items, meta: { total, perPage } }</code> membuat UI tidak perlu mengunduh seluruh tabel; dengan 137 baris data, aplikasi hanya memindahkan 10 baris per request dan menyisanya di server.',
        '<code>page</code> dibuat sebagai <code>computed</code> get/set di atas query URL, sehingga tombol halaman, tombol back browser, dan tautan yang dibagikan semuanya bekerja tanpa state tambahan — URL adalah satu-satunya sumber kebenaran.',
        'Satu <code>watch([page, q, role])</code> menyatukan tiga pemicu berbeda ke satu jalur muat; reset <code>page = 1</code> ketika filter berubah mencegah pengguna terjebak di halaman 8 yang sudah tidak ada setelah pencarian disempitkan.'
      ]
    },
    {
      type: 'example',
      title: 'Axios: interceptor request untuk token dan response untuk 401',
      lang: 'javascript',
      output: false,
      code: `// src/services/api.js — npm i axios
import axios from 'axios'
import { useAuthStore } from '@/stores/auth'
import router from '@/router'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 10000
})

// 1) interceptor REQUEST: setiap request otomatis memakai token terbaru
api.interceptors.request.use((config) => {
  const auth = useAuthStore()
  if (auth.token) config.headers.Authorization = 'Bearer ' + auth.token
  return config
})

// 2) interceptor RESPONSE: satu tempat untuk semua kegagalan
api.interceptors.response.use(
  (res) => res,
  (error) => {
    const status = error.response?.status
    if (status === 401) {
      useAuthStore().logoutForced()   // sesi habis: bersihkan token, ke /login
      router.replace({ path: '/login', query: { expired: 1 } })
    } else if (status === 403) {
      useAuthStore().notify('Akun ini tidak punya akses ke halaman tersebut.')
    } else if (!error.response) {
      useAuthStore().notify('Tidak ada koneksi ke server. Coba lagi nanti.')
    }
    return Promise.reject(error)
  }
)

// pemakaian di komponen — tanpa menulis header sama sekali
// const { data } = await api.get('/users', { params: { page, q } })`,
      explain: [
        'Token dipasang di interceptor request, bukan di setiap pemanggilan; mengganti token (misal hasil refresh) otomatis terpakai di request berikutnya karena interceptor membaca store setiap saat, bukan menyalin nilai saat modul dimuat.',
        'Satu cabang <code>401</code> di interceptor menangani seluruh aplikasi: logout paksa, penghapusan token, dan pengalihan ke halaman login dengan penanda <code>expired</code> — jauh lebih andal daripada mengingat tiap komponen untuk melakukan hal yang sama.',
        'Baris <code>return Promise.reject(error)</code> pada akhir error handler sangat penting: tanpanya, pemanggil mengira request sukses dan <code>try/catch</code> di komponen tidak pernah berjalan.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Alur autentikasi: di mana token disimpan</h3><p>Setiap aplikasi terautentikasi menjawab pertanyaan yang sama: <i>setelah login, di mana bukti sesi disimpan, dan bagaimana ia ikut dalam request?</i> Tidak ada jawaban tunggal — ada pertukaran antara kemudahan dan ketahanan terhadap pencurian token lewat skrip pihak ketiga (XSS).</p><table><thead><tr><th>Penyimpanan</th><th>Cara ikut request</th><th>Kelebihan</th><th>Risiko / catatan</th></tr></thead><tbody><tr><td>Memori (<code>ref</code> Pinia)</td><td>Dipasang manual / interceptor</td><td>Paling sulit dicuri; hilang saat tab ditutup</td><td>Harus login ulang tiap muat ulang; perlu refresh token</td></tr><tr><td><code>localStorage</code></td><td>Interceptor Axios / <code>fetch</code></td><td>Bertahan setelah reload; sederhana</td><td>Dibaca skrip apa pun (XSS); paling sering dipakai di tutorial</td></tr><tr><td>Cookie <code>httpOnly</code> + <code>SameSite</code></td><td>Otomatis oleh browser (<code>credentials: "include"</code>)</td><td>Tidak bisa dibaca JS; cocok CSRF protection</td><td>Butuh backend yang siap; <code>fetch</code> perlu opsi <code>credentials</code></td></tr></tbody></table><p><b>401 vs 403 dibedakan tegas:</b> 401 berarti <i>identitas tidak valid/habis</i> → hentikan sesi (logout paksa, alihkan ke login); 403 berarti <i>identitas sah tetapi tidak berhak</i> → tetap login, tampilkan penolakan akses. Salah menangani keduanya membuat pengguna dilempar keluar padahal sesinya masih hidup, atau sebaliknya dibiarkan masuk ke halaman yang tidak berhak ia akses. Untuk error terpusat, cukup satu composable <code>useApi()</code> yang mengembalikan <code>{ data, error, send }</code> — seluruh komponen memanggil <code>send()</code> dan hanya membaca hasilnya, tanpa menulis ulang <code>try/catch</code>.</p>'
    },
    {
      type: 'example',
      title: 'useApi: error terpusat untuk fetch maupun Axios',
      lang: 'javascript',
      output: false,
      code: `// src/composables/useApi.js
import { ref } from 'vue'

const notify = ref(null)          // satu channel pesan global
export function useApi() {
  const data = ref(null)
  const error = ref(null)
  const loading = ref(false)

  async function send(fn, { onSuccess, silent = false } = {}) {
    loading.value = true
    error.value = null
    try {
      data.value = await fn()      // fn: () => api.get('/users') atau fetch(...)
      onSuccess?.(data.value)
      return data.value
    } catch (e) {
      const status = e.response?.status ?? e.status
      error.value = pesanUntuk(status, e)
      if (!silent) notify.value = error.value   // toast global
      console.error('[api]', e)
      return null
    } finally {
      loading.value = false
    }
  }
  return { data, error, loading, send, notify }
}

function pesanUntuk(status, e) {
  if (!status) return 'Koneksi terputus. Periksa internet lalu coba lagi.'
  if (status === 401) return 'Sesi kamu berakhir. Silakan masuk kembali.'
  if (status === 403) return 'Kamu tidak punya akses untuk ini.'
  if (status === 404) return 'Data yang dicari tidak ditemukan.'
  if (status === 422) return 'Data belum valid — periksa isian form.'
  if (status >= 500) return 'Server sedang bermasalah. Coba lagi beberapa saat lagi.'
  return 'Terjadi kesalahan (' + status + ').'
}`,
      explain: [
        'Satu fungsi <code>pesanUntuk()</code> adalah tabel terjemahan status HTTP ke bahasa manusiawi; ketika tim menambah endpoint baru, pesannya konsisten karena hanya ada satu tempat penulisan.',
        'Opsi <code>silent</code> memungkinkan komponen menampilkan error inline (misal di bawah form) tanpa memicu toast global — mekanisme laporan tetap terpusat, keputusan tampilannya yang lokal.',
        'Composable ini tidak tahu isi request: pemanggil hanya meneruskan fungsi (<code>fn</code>), sehingga bentuk yang sama dipakai untuk Axios maupun <code>fetch</code> tanpa mengubah kontraknya.'
      ]
    },
    {
      type: 'example',
      title: 'Mini Project User Management: kerangka halaman utama',
      lang: 'html',
      output: false,
      code: `<!-- src/views/UsersPage.vue -->
<template>
  <header>
    <input v-model="q" placeholder="Cari pengguna…" />
    <button :disabled="saving" @click="openForm(null)">+ Pengguna baru</button>
  </header>

  <p v-if="loading">Memuat…</p>
  <div v-else-if="error" class="state-error">{{ error }} <button @click="load">Coba lagi</button></div>
  <p v-else-if="!users.length" class="state-empty">Tidak ada pengguna untuk "{{ q }}".</p>

  <table v-else>
    <tr v-for="u in users" :key="u.id">
      <td>{{ u.name }}</td><td>{{ u.email }}</td>
      <td><button @click="openForm(u)">Edit</button><button @click="hapus(u)">Hapus</button></td>
    </tr>
  </table>

  <Pagination v-model:page="page" :total="meta.total" :per-page="meta.perPage" />

  <Teleport to="body">
    <UserForm v-if="editing" :initial="editing" @save="simpan" @close="editing = null" />
  </Teleport>
</template>

<script setup>
import { ref, watch } from 'vue'
import { useUsers } from '@/composables/useUsers'
import { useApi } from '@/composables/useApi'
import UserForm from './UserForm.vue'
import Pagination from './Pagination.vue'

const { users, list, create, update, remove } = useUsers()
const { error, loading, send } = useApi()
const q = ref(''); const page = ref(1); const meta = ref({ total: 0, perPage: 10 })
const editing = ref(null); const saving = ref(false)

const load = () => send(async () => {
  const r = await fetch('/api/users?q=' + q.value + '&page=' + page.value)
  if (!r.ok) throw Object.assign(new Error('HTTP ' + r.status), { status: r.status })
  const json = await r.json()
  users.value = json.items; meta.value = json.meta
})

function openForm(user) { editing.value = user ?? { name: '', email: '', role: '' } }

async function simpan(form) {
  const valid = validate(form)                 // { name: 'Wajib diisi', ... }
  if (Object.keys(valid).length) return valid  // error melekat di bawah input
  saving.value = true
  try {
    if (form.id) await update(form.id, form, { partial: true })
    else await create(form)
    editing.value = null
    await load()
  } finally {
    saving.value = false
  }
}

const hapus = async (u) => { if (confirm('Hapus ' + u.name + '?')) await remove(u.id) }
watch(q, () => { page.value = 1; load() })
load()
</script>`,
      explain: [
        'Enam kebutuhan mini project bertemu di satu halaman: daftar (list + table), pencarian dengan reset halaman, form create/edit lewat <code>Teleport</code>, validasi yang mengembalikan objek error per bidang, serta pagination dengan <code>v-model:page</code> dua arah.',
        'Validasi dijalankan <i>sebelum</i> request dan hasilnya dipakai ulang sebagai pengembalian fungsi — tombol simpan tidak pernah memicu panggilan jaringan untuk data yang sudah pasti ditolak server (status 422).',
        'Status loading, error, dan empty berasal dari composable <code>useApi</code>, sehingga halaman detail dan halaman lain di proyek yang sama tidak perlu menulis ulang tiga state itu; hanya tabel komponen yang berbeda.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: User Management dengan CRUD, search, dan pagination',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  h3 { margin: 0 0 8px; font-size: 14px; }
  .bar { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; margin-bottom: 10px; }
  input, select { padding: 6px 8px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 12.5px; }
  input { min-width: 170px; }
  .btn { border: 0; border-radius: 6px; padding: 6px 10px; font-size: 12px; font-weight: 700; cursor: pointer;
         background: #2563eb; color: #fff; }
  .btn.ghost { background: #fff; border: 1px solid #cbd5e1; color: #334155; }
  .btn.danger { background: #fee2e2; color: #b91c1c; }
  .btn:disabled { opacity: .45; cursor: not-allowed; }
  table { width: 100%; border-collapse: collapse; background: #fff; border: 1px solid #e2e8f0;
          border-radius: 8px; overflow: hidden; }
  td, th { padding: 7px 9px; text-align: left; font-size: 12.5px; border-bottom: 1px solid #f1f5f9; }
  th { background: #f8fafc; font-size: 11px; text-transform: uppercase; color: #64748b; letter-spacing: .04em; }
  .skeleton td { color: transparent; }
  .skeleton span { display: block; height: 11px; border-radius: 4px; width: 70%;
                   background: linear-gradient(90deg, #e2e8f0, #f8fafc, #e2e8f0); background-size: 200% 100%;
                   animation: sh 1.1s infinite; }
  @keyframes sh { to { background-position: -200% 0; } }
  .msg { padding: 14px; text-align: center; font-size: 12.5px; border: 1px dashed #cbd5e1; border-radius: 8px;
         color: #64748b; }
  .msg.err { color: #b91c1c; background: #fef2f2; border-color: #fecaca; }
  .pagi { display: flex; gap: 6px; align-items: center; justify-content: flex-end; margin-top: 8px; }
  .chip { font-size: 11px; font-weight: 800; padding: 2px 8px; border-radius: 999px; background: #e2e8f0;
          color: #334155; }
  .chip.ok { background: #dcfce7; color: #15803d; }
  .err { color: #b91c1c; font-size: 11.5px; min-height: 14px; display: block; }
  .modal { position: fixed; inset: 0; background: rgba(15, 23, 42, .45); display: flex; align-items: center;
           justify-content: center; }
  .dialog { background: #fff; border-radius: 10px; padding: 14px; width: 280px; }
  .dialog h4 { margin: 0 0 8px; }
  .dialog label { display: block; font-size: 11.5px; color: #64748b; margin-top: 8px; }
  .dialog input { width: 100%; box-sizing: border-box; }
  .foot { margin-top: 10px; font-size: 12px; background: #0f172a; color: #94a3b8; padding: 8px 10px;
          border-radius: 6px; }
  .foot b { color: #38bdf8; }
  .prog { height: 6px; background: #1e293b; border-radius: 999px; margin-top: 6px; overflow: hidden; }
  .prog i { display: block; height: 100%; width: 0; background: linear-gradient(90deg, #22c55e, #4ade80);
            transition: width .3s; }
</style>
</head>
<body>
<h3>User Management — list, search, pagination, create, edit, delete</h3>
<div class="bar">
  <input id="q" placeholder="Cari nama atau email…" />
  <select id="role">
    <option value="">Semua peran</option>
    <option value="admin">Admin</option>
    <option value="editor">Editor</option>
    <option value="viewer">Viewer</option>
  </select>
  <button class="btn" id="btnNew">+ Pengguna baru</button>
  <button class="btn ghost" id="btnFail">Simulasikan error 500</button>
  <span class="chip" id="status">idle</span>
</div>
<table>
  <thead><tr><th>Nama</th><th>Email</th><th>Peran</th><th></th></tr></thead>
  <tbody id="tbody"></tbody>
</table>
<div class="pagi">
  <button class="btn ghost" id="prev">‹ Sebelumnya</button>
  <span id="pageInfo">Halaman 1</span>
  <button class="btn ghost" id="next">Berikutnya ›</button>
</div>
<div class="foot" id="foot">Belum ada yang dicoba — mulai dari <b>search</b>.</div>
<div class="prog"><i id="progBar"></i></div>
<div class="modal" id="modal" style="display:none">
  <div class="dialog">
    <h4 id="dlgTitle">Pengguna baru</h4>
    <label>Nama</label><input id="fName" placeholder="Wajib diisi" />
    <span class="err" id="eName"></span>
    <label>Email</label><input id="fEmail" placeholder="nama@contoh.id" />
    <span class="err" id="eEmail"></span>
    <label>Peran</label>
    <select id="fRole"><option>admin</option><option>editor</option><option>viewer</option></select>
    <div class="bar" style="margin-top:12px">
      <button class="btn" id="btnSave">Simpan</button>
      <button class="btn ghost" id="btnCancel">Batal</button>
    </div>
  </div>
</div>
<script>
  var tried = {};
  var LABELS = ['search', 'pagination', 'create + validasi', 'edit', 'delete', 'loading & empty', 'error 500'];
  function mark(k, note) {
    tried[k] = true;
    var done = [];
    for (var i = 0; i < LABELS.length; i++) if (tried['k' + i]) done.push(LABELS[i]);
    document.getElementById('foot').innerHTML = (note || '') +
      '  ·  Sudah dicoba: <b>' + done.length + ' dari ' + LABELS.length + '</b> (' + done.join(', ') + ')';
    document.getElementById('progBar').style.width = (done.length / LABELS.length * 100) + '%';
  }
  var $ = (id) => document.getElementById(id);
  var ROLES = ['admin', 'editor', 'viewer'];
  var rows = [];
  for (var i = 1; i <= 23; i++) rows.push({
    id: i, name: 'Pengguna ' + i, email: 'user' + i + '@contoh.id', role: ROLES[i % 3]
  });

  var state = { q: '', role: '', page: 1, per: 5, mode: 'data', editing: 0 };

  function filtered() {
    return rows.filter(function (r) {
      var okQ = !state.q || (r.name + ' ' + r.email).toLowerCase().indexOf(state.q.toLowerCase()) > -1;
      return okQ && (!state.role || r.role === state.role);
    });
  }

  function render() {
    var tb = $('tbody');
    tb.innerHTML = '';
    if (state.mode === 'loading') {
      $('status').textContent = 'loading'; $('status').className = 'chip';
      for (var s = 0; s < 3; s++) {
        var sk = document.createElement('tr');
        sk.className = 'skeleton';
        sk.innerHTML = '<td colspan="4"><span></span></td>';
        tb.appendChild(sk);
      }
      return;
    }
    if (state.mode === 'error') {
      $('status').textContent = 'error'; $('status').className = 'chip';
      var er = document.createElement('tr');
      er.innerHTML = '<td colspan="4"><div class="msg err">Server menjawab 500. Data tidak bisa dimuat. ' +
        '<button class="btn ghost" id="retry">Coba lagi</button></div></td>';
      tb.appendChild(er);
      $('retry').onclick = function () { load('data'); };
      return;
    }
    var data = filtered();
    var pages = Math.max(1, Math.ceil(data.length / state.per));
    if (state.page > pages) state.page = pages;
    var slice = data.slice((state.page - 1) * state.per, state.page * state.per);
    if (!slice.length) {
      $('status').textContent = 'empty'; $('status').className = 'chip';
      var em = document.createElement('tr');
      em.innerHTML = '<td colspan="4"><div class="msg">Tidak ada pengguna yang cocok. Ubah kata kunci atau ' +
        'tambah pengguna baru.</div></td>';
      tb.appendChild(em);
    } else {
      $('status').textContent = 'data (' + data.length + ')'; $('status').className = 'chip ok';
      slice.forEach(function (r) {
        var tr = document.createElement('tr');
        tr.innerHTML = '<td>' + r.name + '</td><td>' + r.email + '</td><td>' + r.role + '</td>' +
          '<td><button class="btn ghost" data-a="edit">Edit</button> ' +
          '<button class="btn danger" data-a="del">Hapus</button></td>';
        tr.querySelectorAll('button').forEach(function (b) {
          b.onclick = function () {
            if (b.dataset.a === 'edit') openForm(r);
            else hapus(r);
          };
        });
        tb.appendChild(tr);
      });
    }
    $('pageInfo').textContent = 'Halaman ' + state.page + ' dari ' + pages +
      ' · ' + data.length + ' data';
    $('prev').disabled = state.page <= 1;
    $('next').disabled = state.page >= pages;
  }

  function load(mode, note, key) {
    state.mode = 'loading'; render();
    setTimeout(function () {
      state.mode = mode; render();
      if (key) mark(key, note);
    }, 700);
  }

  var t = null;
  $('q').oninput = function () {
    var v = this.value;
    clearTimeout(t);
    t = setTimeout(function () {
      state.q = v; state.page = 1;
      load('data', 'Debounce 300ms → satu request untuk pencarian penuh (q=' + (v || 'kosong') + ').', 'k0');
    }, 300);
  };
  $('role').onchange = function () {
    state.role = this.value; state.page = 1;
    load('data', 'Filter dikirim sebagai query string ke server, bukan disaring di sisi klien.', 'k0');
  };
  $('btnFail').onclick = function () {
    load('error', 'Status 500 diterjemahkan menjadi pesan + tombol Coba lagi.', 'k6');
  };

  $('prev').onclick = function () { state.page--; load('data', 'Halaman sebelumnya → request baru dengan page=' + state.page + '.', 'k1'); };
  $('next').onclick = function () { state.page++; load('data', 'Halaman berikutnya → URL/page berubah, daftar diganti 5 baris.', 'k1'); };

  function openForm(r) {
    state.editing = r ? r.id : 0;
    $('dlgTitle').textContent = r ? 'Edit: ' + r.name : 'Pengguna baru';
    $('fName').value = r ? r.name : '';
    $('fEmail').value = r ? r.email : '';
    $('fRole').value = r ? r.role : 'viewer';
    $('eName').textContent = ''; $('eEmail').textContent = '';
    $('modal').style.display = 'flex';
  }
  $('btnNew').onclick = function () { openForm(null); };
  $('btnCancel').onclick = function () { $('modal').style.display = 'none'; };

  $('btnSave').onclick = function () {
    var name = $('fName').value.trim();
    var email = $('fEmail').value.trim();
    var ok = true;
    $('eName').textContent = ''; $('eEmail').textContent = '';
    if (!name) { $('eName').textContent = 'Nama wajib diisi.'; ok = false; }
    if (!/^[^@]+@[^@]+\\.[a-z]{2,}$/i.test(email)) { $('eEmail').textContent = 'Format email belum benar.'; ok = false; }
    if (!ok) return;                      // validasi lokal sebelum request (hindari 422)
    if (state.editing) {
      rows.forEach(function (r) {
        if (r.id === state.editing) { r.name = name; r.email = email; r.role = $('fRole').value; }
      });
      $('modal').style.display = 'none';
      load('data', 'PATCH /api/users/' + state.editing + ' → baris diganti di daftar.', 'k3');
    } else {
      rows.unshift({ id: Date.now(), name: name, email: email, role: $('fRole').value });
      $('modal').style.display = 'none';
      load('data', 'POST /api/users sukses → baris baru masuk ke urutan teratas.', 'k2');
    }
  };

  function hapus(r) {
    var idx = rows.indexOf(r);
    rows.splice(idx, 1);                  // optimistis: hilang lebih dulu
    load('data', 'DELETE /api/users/' + r.id + ' → baris dibuang dari state.', 'k5');
  }

  load('data', null, null);
</script>
</body>
</html>`,
      hint: 'Coba urutan search → halaman berikutnya → tambah (perhatikan validasi menahan request) → edit → hapus, lalu tekan tombol error 500; targetnya ketujuh penanda "sudah dicoba" terisi.'
    },
    {
      type: 'tip',
      title: 'Merancang kontrak API sebelum menulis komponen',
      text: '<ol><li><b>Tulis bentuk respons dulu</b> — <code>{ items, meta: { total, perPage } }</code> untuk daftar, baris utuh untuk create/update, <code>204</code> untuk delete — lalu bangun composable mengikutinya; mengubah kontrak setelah UI selesai jauh lebih mahal.</li><li><b>Simpan status HTTP terakhir</b> di satu tempat agar keputusan 401/403 tidak perlu dihitung ulang di tiap komponen.</li><li><b>Uji tiga kegagalan secara berkala:</b> server mati (jaringan), 401 (sesi habis), 422 (validasi) — ketiganya adalah sumber pesan error yang paling sering terlihat pengguna.</li><li><b>Batasi retry hanya untuk GET yang transien</b> dengan backoff; payload tulis (POST/PUT) dibiarkan gagal dan dilaporkan, bukan dikirim ulang diam-diam.</li></ol>'
    },
    {
      type: 'warn',
      title: 'Jebakan CRUD, pagination, dan autentikasi',
      text: '<ul><li><b>Memanggil <code>res.json()</code> pada respons 204.</b> DELETE yang sukses sering mengembalikan body kosong; <code>fetch</code> tetap dianggap sukses sehingga membaca JSON-nya melempar error palsu.</li><li><b>Optimistic tanpa rollback.</b> Baris hilang lalu server menjawab 500 — pengguna mengira terhapus padahal data masih ada; selalu simpan cadangan dan kembalikan di <code>catch</code>.</li><li><b>401 dan 403 disamakan.</b> 401 berarti sesi habis → logout paksa dan alihkan ke login; 403 berarti sah tetapi tidak berhak → tetap login dan tampilkan penolakan. Menyamakan keduanya mengeluarkan pengguna tanpa sebab.</li><li><b>Token disalin ke variabel saat modul dimuat</b> (misal <code>const token = store.token</code> di luar fungsi) — nilai itu basi begitu sesi diperbarui; baca store di dalam interceptor setiap request.</li><li><b>Filter hanya di sisi klien.</b> Menyaring array yang sudah dimuat membuat pagination bohong: halaman "2 dari 3" dihitung dari 10 baris yang tampil, bukan dari total sebenarnya di server.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['CRUD', 'Empat operasi data dasar: Create (POST), Read (GET), Update (PUT/PATCH), Delete (DELETE) yang dipetakan langsung ke endpoint REST.'],
        ['PUT vs PATCH', 'PUT mengganti seluruh objek dengan payload lengkap; PATCH hanya mengirim field yang berubah — pilih PATCH bila form hanya memuat sebagian kolom.'],
        ['Optimistic update', 'Perubahan tampilan dilakukan sebelum server menjawab; wajib disertai rollback bila request akhirnya gagal.'],
        ['Pessimistic update', 'Tampilan baru diperbarui hanya setelah <code>res.ok</code>; sederhana dan aman, dengan konsekuensi jeda yang terasa pengguna.'],
        ['Pagination server-side', 'Server hanya mengirim satu halaman data lengkap dengan <code>meta.total</code>; UI menghitung jumlah halaman dari meta tersebut.'],
        ['Query string', 'Bagian URL seperti <code>?q=ina&page=2</code> yang menjadi sumber kebenaran filter dan halaman sehingga bisa dibagikan serta didukung tombol back.'],
        ['Interceptor Axios', 'Hook pada instance Axios: <code>request</code> untuk memasang token otomatis, <code>response</code> untuk menangani 401/403 dan error jaringan di satu tempat.'],
        ['<code>httpOnly cookie</code>', 'Cookie yang tidak bisa dibaca JavaScript sehingga token terlindungi dari XSS; browser mengirimkannya otomatis bila <code>credentials</code> diizinkan.'],
        ['Logout paksa', 'Pembersihan sesi yang dipicu server (401): hapus token, reset store, alihkan ke halaman login dengan penanda kadaluarsa.'],
        ['Retry dengan backoff', 'Mengulang request yang gagal dengan jeda bertambah (300ms → 900ms → 2,7s), hanya untuk kegagalan transien dan permintaan yang aman diulang.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Sambungkan halaman daftar ke jsonplaceholder (<code>/posts</code>): buat fungsi create, update, dan delete dengan <code>fetch</code>, lalu perbarui array lokal setelah respons — pastikan respons 204 tidak memicu <code>res.json()</code>.</li><li>Tulis dua versi tombol hapus: pessimistic (tunggu server lalu hapus baris) dan optimistic dengan rollback; catat perbedaan rasa di pengujud dengan mematikan jaringan lewat DevTools.</li><li>Implementasikan pagination server-side pada 60 data dummy: buat URL mencerminkan <code>?page=</code> dan <code>?q=</code>, lengkapi tombol Sebelumnya/Berikutnya, dan pastikan filter selalu mengembalikan halaman ke 1.</li><li><b>Checkpoint:</b> kamu bisa menjelaskan kontrak CRUD beserta status HTTP-nya, memilih optimistic atau pessimistic dengan alasan, menangani 401 dengan logout paksa berbeda dari 403, serta menyusun halaman User Management yang lengkap dengan validasi, loading, error, dan empty state.</li></ol>'
    }
  ],
  recap: [
    'CRUD dipetakan ke <b>POST / PUT / PATCH / DELETE</b>; semua melewati satu fungsi request yang memeriksa <code>res.ok</code> dan memperlakukan <code>204</code> sebagai <code>null</code>.',
    '<b>Optimistic</b> mengubah layar lebih dulu dan wajib punya rollback; <b>pessimistic</b> menunggu server — pilih menurut biaya kesalahan, bukan selera.',
    'Pagination dan filter diserahkan ke <b>server</b> lewat query string yang juga menjadi sumber kebenaran URL; Axios memasang token dan menangani 401/403 lewat <b>interceptor</b>.',
    'Penyimpanan token (memori vs <code>localStorage</code> vs cookie <code>httpOnly</code>) adalah pertukaran kemudahan dan keamanan; <b>401 → logout paksa</b>, <b>403 → tetap login</b>, dan seluruh pesan error diterjemahkan di satu composable <code>useApi</code>.'
  ]
});
