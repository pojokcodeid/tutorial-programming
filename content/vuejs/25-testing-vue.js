/* ============================================================
   Pelajaran Vue.js — 25: Testing Vue dengan Vitest & Vue Test Utils
   (Level 13 — Performa & Pengujian)
   ============================================================ */
'use strict';

window.VUE_LESSONS = window.VUE_LESSONS || [];

window.VUE_LESSONS.push({
  id: 'testing-vue',
  title: 'Testing Vue dengan Vitest & Vue Test Utils',
  chapter: 'Performa & Pengujian',
  duration: '17 menit',
  intro: [
    'Setiap kali perubahan kecil di satu komponen diam-diam merusak form di layar lain, seseorang harus duduk berjam-jam menelusuri kenapa. <b>Pengujian otomatis adalah jaring pengaman itu</b> — bukan tanda bahwa kode sempurna, melainkan bukti bahwa perubahan berikutnya tidak merusak perilaku yang dulu sudah bekerja.',
    'Vitest dipilih karena tumbuh dari ekosistem yang sama dengan aplikasimu: ia memakai Vite, konfigurasi, dan transformasi <code>.vue</code> yang identik, sehingga tidak ada konfigurasi test kedua yang harus dijaga sinkron. Ditemani <b>jsdom</b> (DOM tiruan di dalam Node) dan <b>@vue/test-utils</b>, kita bisa memasang komponen sungguhan lalu berinteraksi dengannya persis seperti pengguna.',
    'Materi disusun dari yang paling sempit ke yang paling luas: empat lapis pengujian, konfigurasi Vitest, <code>mount</code>/<code>shallowMount</code> beserta wrapper, props-emits-slots, interaksi DOM, composable, mock API dan jam buatan, Pinia dan router, lalu coverage beserta batasnya — ditutup tips agar test tetap hidup saat aplikasi berubah.'
  ],
  objectives: [
    'Membedakan pengujian unit, component, integration, dan E2E beserta peta kapan masing-masing dipakai',
    'Mengonfigurasi Vitest dengan jsdom dan @vue/test-utils pada Vite, lalu menulis test dengan <code>mount</code>/<code>shallowMount</code>, props, emits, slots, dan template ref',
    'Menguji interaksi DOM (<code>setValue</code>/<code>trigger</code>/<code>setChecked</code>), composable, API yang dimock, timer buatan, store Pinia, dan router',
    'Membaca hasil coverage secara kritis serta menulis test yang maintainable dan bebas dari anti-pattern yang paling sering muncul'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Empat lapis pengujian: unit, component, integration, E2E</h3><p>Semua test menjawab pertanyaan yang sama — “apakah perilaku ini masih benar?” — tetapi dengan jangkauan berbeda. Makin lebar jangkauan, makin mahal dan makin lambat, sehingga jumlahnya justru harus makin sedikit.</p><table><thead><tr><th>Lapis</th><th>Yang dipasang</th><th>Alat di Vue</th><th>Cocok untuk</th></tr></thead><tbody><tr><td><b>Unit</b></td><td>Satu fungsi/composable tanpa DOM</td><td>Vitest murni</td><td><code>useDebounce</code>, getter store, formatter</td></tr><tr><td><b>Component</b></td><td>Satu komponen beserta props & emits</td><td>Vitest + @vue/test-utils</td><td><code>ConfirmDialog</code>, <code>DataTable</code>, form</td></tr><tr><td><b>Integration</b></td><td>Beberapa komponen + store + router</td><td>Vitest + jsdom penuh</td><td>alur login, keranjang checkout</td></tr><tr><td><b>E2E</b></td><td>Aplikasi di browser sungguhan</td><td>Playwright / Cypress</td><td>registrasi sampai pembayaran</td></tr></tbody></table><p>Bentuknya piramida: banyak unit yang cepat, beberapa integration yang menangkap komunikasi antar bagian, dan sedikit E2E sebagai bukti aplikasi benar-benar berjalan. Pelajaran ini berfokus pada tiga lapis pertama; E2E hanya disinggung karena membutuhkan browser dan server sungguhan.</p>'
    },
    {
      type: 'example',
      title: 'Setup: vite.config.js, jsdom, dan script test',
      lang: 'javascript',
      output: false,
      code: `// vite.config.js
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  resolve: { alias: { '@': '/src' } },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.js'],
    include: ['tests/**/*.spec.js'],
    restoreMocks: true,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      include: ['src/**/*.{js,vue}'],
      exclude: ['src/main.js', 'src/**/index.js']
    }
  }
})
// tests/setup.js — berjalan sebelum tiap file test
import { vi } from 'vitest'
window.matchMedia = window.matchMedia || ((q) => ({
  matches: false, media: q, addEventListener() {}, removeEventListener() {}
}))
// package.json
// "scripts": { "test": "vitest", "test:run": "vitest run", "coverage": "vitest run --coverage" }`,
      explain: [
        '<code>environment: "jsdom"</code> menyediakan <code>document</code> dan <code>window</code> tiruan di dalam Node; tanpanya <code>mount()</code> langsung gagal karena memang tidak ada DOM. <code>globals: true</code> membuat <code>describe</code>/<code>it</code>/<code>expect</code> tersedia tanpa impor.',
        'Blok <code>test</code> berada di <code>vite.config.js</code> sehingga plugin Vue, alias <code>@/</code>, dan transformasi yang dipakai aplikasi ikut terpakai — tidak ada konfigurasi kedua yang bisa berbeda diam-diam dari kondisi aslinya.',
        'Dua perintah punya tujuan berbeda: <code>vitest</code> berjalan mode watch untuk kerja sehari-hari, sedangkan <code>vitest run</code> sekali jalan dan keluar dengan kode status — inilah yang dipakai CI. Setup file tempat mock global (matchMedia, IntersectionObserver) dan pembersihan state bersama.'
      ]
    },
    {
      type: 'example',
      title: 'mount, shallowMount, wrapper, dan template ref',
      lang: 'javascript',
      output: false,
      code: `// tests/unit/UserBadge.spec.js
import { describe, it, expect } from 'vitest'
import { mount, shallowMount } from '@vue/test-utils'
import UserBadge from '@/components/UserBadge.vue'
import UserList from '@/components/UserList.vue'

describe('UserBadge', () => {
  it('merender props ke template', () => {
    const wrapper = mount(UserBadge, {
      props: { name: 'Dewi Anggraini', role: 'ADMIN' }
    })
    expect(wrapper.find('[data-test="name"]').text()).toBe('Dewi Anggraini')
    expect(wrapper.classes()).toContain('badge')
    expect(wrapper.attributes('data-role')).toBe('ADMIN')
    wrapper.unmount()
  })

  it('shallowMount menstub anak agar unit tetap sempit', () => {
    const wrapper = shallowMount(UserList, { props: { users: [] } })
    expect(wrapper.findComponent({ name: 'UserRow' }).exists()).toBe(true)
    expect(wrapper.html()).not.toContain('Baris karyawan')
    wrapper.unmount()
  })

  it('template ref pada wrapper menunjuk elemen yang sama', async () => {
    const wrapper = mount(UserBadge, { props: { name: 'Dewi', role: 'MANAGER' } })
    const el = wrapper.vm.$refs.badge
    await wrapper.setProps({ role: 'ADMIN' })
    expect(el.getAttribute('data-role')).toBe('ADMIN')
  })
})`,
      explain: [
        '<code>mount</code> merender seluruh subtree termasuk anak, sedangkan <code>shallowMount</code> mengganti anak dengan elemen <code><stub></code> — pilih yang kedua saat yang diuji hanya komponen ini, karena perubahan pada anak tidak boleh menggugurkan test induk.',
        '<code>wrapper</code> adalah pusat kendali: <code>find</code>/<code>findAll</code>/<code>findComponent</code>, <code>text</code>/<code>html</code>, <code>classes</code>/<code>attributes</code>, lalu perintah yang memicu pembaruan seperti <code>setProps</code>, <code>setValue</code>, dan <code>trigger</code>. Akhiri dengan <code>unmount()</code> agar listener tidak bocor ke test berikutnya.',
        'Template ref (<code>ref="badge"</code>) diakses lewat <code>wrapper.vm.$refs.badge</code>; ini elemen DOM yang sama dengan yang ada di halaman, sehingga cocok memeriksa atribut yang tak punya penanda selektor — seperti perubahan <code>data-role</code> setelah props diperbarui.'
      ]
    },
    {
      type: 'example',
      title: 'Props, emits (trigger lalu expect), dan slots',
      lang: 'javascript',
      output: false,
      code: `// tests/unit/ConfirmDialog.spec.js
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import ConfirmDialog from '@/components/ConfirmDialog.vue'

describe('ConfirmDialog', () => {
  it('menerima props dan mengisi slot default', () => {
    const wrapper = mount(ConfirmDialog, {
      props: { title: 'Hapus karyawan?', tone: 'danger' },
      slots: { default: '<b>Data tidak bisa dikembalikan.</b>' }
    })
    expect(wrapper.props('title')).toBe('Hapus karyawan?')
    expect(wrapper.find('h3').text()).toBe('Hapus karyawan?')
    expect(wrapper.find('b').text()).toBe('Data tidak bisa dikembalikan.')
    expect(wrapper.classes()).toContain('danger')
  })

  it('memancarkan confirm berisi payload setelah tombol ditekan', async () => {
    const wrapper = mount(ConfirmDialog, { props: { title: 'Hapus karyawan?' } })
    await wrapper.find('[data-test="ok"]').trigger('click')

    expect(wrapper.emitted()).toHaveProperty('confirm')
    expect(wrapper.emitted('confirm')).toHaveLength(1)
    expect(wrapper.emitted('confirm')[0]).toEqual([{ id: 7, force: false }])

    await wrapper.find('[data-test="cancel"]').trigger('click')
    expect(wrapper.emitted('confirm')).toHaveLength(1)
  })
})`,
      explain: [
        '<code>slots: { default: "..." }</code> mengisi slot tanpa membungkus komponen induk — test bisa memastikan dialog menampilkan konten yang benar walau slot itu datang dari halaman lain.',
        '<code>wrapper.emitted()</code> mencatat semua event yang dipancarkan beserta payload per pemanggilan; indeks <code>[0]</code> adalah argumen pemanggilan pertama, jadi kita memeriksa isi payload, bukan sekadar bahwa event terjadi.',
        'Percobaan kedua membuktikan tombol batal <b>tidak</b> memancarkan apa pun: perilaku negatif seperti inilah yang membuat refaktor aman, sebab menghapus listener batal tidak akan terdeteksi oleh test yang hanya mengejar jumlah event.'
      ]
    },
    {
      type: 'example',
      title: 'Interaksi DOM: setValue, trigger, checkbox, dan composable',
      lang: 'javascript',
      output: false,
      code: `// tests/unit/LoginForm.spec.js
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import LoginForm from '@/components/LoginForm.vue'

describe('LoginForm', () => {
  it('mengikuti input, validasi, dan checkbox', async () => {
    const wrapper = mount(LoginForm)
    const email = wrapper.find('input[type="email"]')
    await email.setValue('dewi@contoh.id')
    expect(wrapper.vm.email).toBe('dewi@contoh.id')

    await wrapper.find('form').trigger('submit.prevent')
    expect(wrapper.find('[data-test="error"]').text()).toContain('wajib')

    const remember = wrapper.find('input[type="checkbox"]')
    await remember.setChecked(true)
    expect(remember.element.checked).toBe(true)
  })
})
// tests/unit/useCounter.spec.js — composable yang butuh scope component
import { defineComponent } from 'vue'
import useCounter from '@/composables/useCounter'

it('composable berjalan di dalam setup() sebuah host', () => {
  const Host = defineComponent({
    template: '<button data-test="n">{{ count }}</button>',
    setup() {
      const { count, inc } = useCounter({ initial: 5 })
      inc()
      return { count }
    }
  })
  const wrapper = mount(Host)
  expect(wrapper.find('[data-test="n"]').text()).toBe('6')
})`,
      explain: [
        '<code>setValue</code> menulis nilai ke elemen dan memancarkan event input seolah diketik manusia, sehingga <code>v-model</code> benar-benar ikut bekerja; hasilnya baru bisa dibaca setelah <code>await</code> karena pembaruan Vue berjalan pada mikro-tik berikutnya.',
        '<code>trigger("submit.prevent")</code> menyimulasikan submit form lengkap dengan modifier; tersedia pula <code>setChecked</code>, <code>setValue</code> pada select, dan <code>trigger("keydown.enter")</code> untuk kasus lain.',
        'Composable yang memakai lifecycle atau scope komponen <b>harus dipanggil di dalam <code>setup()</code></b> — cara termudah memasangnya pada komponen host kecil; composable murni (hanya ref dan computed) boleh langsung dipanggil di dalam test tanpa DOM.'
      ]
    },
    {
      type: 'example',
      title: 'Mock API dengan vi.fn/fetch dan jam buatan vi.useFakeTimers',
      lang: 'javascript',
      output: false,
      code: `// tests/unit/UserList.spec.js
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import UserList from '@/components/UserList.vue'

describe('UserList', () => {
  it('memanggil API lalu menampilkan baris', async () => {
    const rows = [{ id: 1, name: 'Dewi' }]
    const spy = vi.fn().mockResolvedValue({ ok: true, json: () => Promise.resolve(rows) })
    vi.stubGlobal('fetch', spy)

    const wrapper = mount(UserList)
    expect(wrapper.find('[data-test="loading"]').exists()).toBe(true)

    await flushPromises()
    expect(spy).toHaveBeenCalledWith('/api/users?page=1', expect.anything())
    expect(wrapper.findAll('tbody tr')).toHaveLength(1)
  })

  it('menampilkan pesan error bila API menolak', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')))
    const wrapper = mount(UserList)
    await flushPromises()
    expect(wrapper.find('[data-test="error"]').text()).toContain('offline')
  })
})
// tests/unit/useDebounce.spec.js
it('menunda pemanggilan sampai jeda lewat', () => {
  vi.useFakeTimers()
  const spy = vi.fn()
  debounce(spy, 300)
  vi.advanceTimersByTime(200)
  expect(spy).not.toHaveBeenCalled()
  vi.advanceTimersByTime(100)
  expect(spy).toHaveBeenCalledTimes(1)
  vi.useRealTimers()
})`,
      explain: [
        '<code>vi.fn()</code> membuat fungsi pengintai: ia bisa mengembalikan nilai lewat <code>mockResolvedValue</code>/<code>mockRejectedValue</code> sekaligus mencatat dipanggilnya dengan argumen apa — dua kebutuhan test API dalam satu objek.',
        '<code>vi.stubGlobal("fetch", ...)</code> mengganti fetch di seluruh test tanpa menyentuh implementasi aplikasi, lalu <code>flushPromises()</code> mengosongkan antrean promise sehingga state loading, error, dan data terlihat sekaligus tanpa <code>setTimeout</code> buatan.',
        '<code>vi.useFakeTimers()</code> mengambil alih <code>setTimeout</code> sehingga <code>advanceTimersByTime(300)</code> melompat 300ms instan: test debounce tidak pernah menunggu sekaligus tidak pernah gagal karena mesin lambat. Selalu kembalikan ke <code>useRealTimers()</code>.'
      ]
    },
    {
      type: 'example',
      title: 'Testing Pinia store dan router dengan createRouter',
      lang: 'javascript',
      output: false,
      code: `// tests/unit/cart.spec.js
import { describe, it, expect, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createTestingPinia } from '@pinia/testing'
import { useCartStore } from '@/stores/cart'
import CartBadge from '@/components/CartBadge.vue'

describe('cart store', () => {
  beforeEach(() => setActivePinia(createPinia()))

  it('menghitung total dari item', () => {
    const cart = useCartStore()
    cart.items = [{ id: 1, price: 10000, qty: 2 }]
    expect(cart.totalItems).toBe(2)
    expect(cart.totalPrice).toBe(20000)
  })

  it('komponen membaca store yang sama lewat plugin', () => {
    const wrapper = mount(CartBadge, { global: { plugins: [createTestingPinia()] } })
    expect(wrapper.find('[data-test="count"]').text()).toBe('0')
  })
})
// tests/unit/guard.spec.js
import { createRouter, createMemoryHistory } from 'vue-router'

it('guard mengarahkan tamu ke halaman login', async () => {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', name: 'home', component: Dashboard },
      { path: '/login', name: 'login', component: Login }
    ]
  })
  router.beforeEach((to) => (to.name === 'home' ? '/login' : true))
  router.push('/')
  await router.isReady()
  expect(router.currentRoute.value.name).toBe('login')
})`,
      explain: [
        '<code>setActivePinia(createPinia())</code> di <code>beforeEach</code> memberi test sebuah store segar; tanpa baris ini test pertama dan kedua berbagi store sehingga kebocoran data antar test sulit ditemukan.',
        '<code>@pinia/testing</code> menyediakan <code>createTestingPinia()</code> yang otomatis mengubah action menjadi spy — kita bisa menguji apakah action dipanggil tanpa benar-benar memanggil API.',
        'Router test memakai <code>createMemoryHistory()</code> alih-alih history browser, dan <code>await router.isReady()</code> sebelum assert; tanpanya <code>currentRoute</code> masih menunjuk rute awal dan test berubah menjadi balapan yang tidak menentu.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Coverage: peta, bukan medali</h3><p>Coverage menjawab “baris mana yang tidak pernah dijalankan”, bukan “apakah aplikasi bekerja”. Angka tinggi hanya berarti test banyak menyentuh baris — belum tentu memeriksa sesuatu.</p><table><thead><tr><th>Metrik</th><th>Yang diukur</th><th>Sering menipu saat</th></tr></thead><tbody><tr><td><code>statements</code></td><td>Pernyataan yang dieksekusi</td><td>Kode dieksekusi tetapi hasilnya tidak pernah di-<code>expect</code></td></tr><tr><td><code>branches</code></td><td>Cabang <code>if</code>/<code>&&</code>/<code>?:</code> yang ditempuh</td><td>Hanya sisi “bahagia” dicoba, sisi kosong tidak</td></tr><tr><td><code>functions</code></td><td>Fungsi yang minimal sekali terpanggil</td><td>Callback yang tidak pernah dipicu pengguna</td></tr><tr><td><code>lines</code></td><td>Baris sumber yang dijalankan</td><td>Mirip statements, angkanya hampir selalu sama</td></tr></tbody></table><p>Praktik yang waras: pasang <code>coverage.thresholds</code> pada angka yang sekarang (misal 70) supaya angka tidak pernah turun, lalu naikkan bertahap. Test yang hanya mengejar persen sering berujung pada test yang menguji implementasi internal — mengganti nama variabel pun membuatnya gagal, padahal perilaku aplikasi tidak berubah sama sekali.</p>'
    },
    {
      type: 'live',
      title: 'Simulasi: vitest run dan pita coverage',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  h3 { margin: 0 0 8px; font-size: 14px; }
  h4 { margin: 0 0 6px; font-size: 11.5px; color: #64748b; text-transform: uppercase; letter-spacing: .04em; }
  .grid { display: grid; grid-template-columns: 1.1fr 1fr; gap: 10px; }
  .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; }
  .btn { padding: 7px 12px; border: 0; border-radius: 6px; background: #2563eb; color: #fff; font-weight: 700; cursor: pointer; font-size: 12px; }
  .btn.ghost { background: #fff; border: 1px solid #cbd5e1; color: #334155; }
  ul.t { list-style: none; margin: 0 0 8px; padding: 0; display: flex; flex-direction: column; gap: 4px; }
  ul.t li { display: flex; justify-content: space-between; gap: 6px; border: 1px solid #e2e8f0; border-radius: 6px; padding: 5px 7px; font-family: monospace; font-size: 11.5px; }
  ul.t b { font-family: system-ui, sans-serif; font-size: 10.5px; }
  .pass { color: #15803d; background: #f0fdf4; border-color: #bbf7d0 !important; }
  .fail { color: #b91c1c; background: #fef2f2; border-color: #fecaca !important; }
  .run { color: #1d4ed8; background: #eff6ff; border-color: #bfdbfe !important; }
  .log { font-family: monospace; font-size: 11.5px; background: #0f172a; color: #a7f3d0; border-radius: 6px; padding: 7px 8px; min-height: 46px; margin-top: 8px; white-space: pre-wrap; }
  .log i { color: #fca5a5; font-style: normal; }
  .bar { height: 12px; background: #e2e8f0; border-radius: 9999px; overflow: hidden; margin: 3px 0 7px; }
  .bar i { display: block; height: 100%; width: 0; background: linear-gradient(90deg, #2563eb, #22c55e); transition: width .35s; }
  .row { display: flex; justify-content: space-between; font-size: 12px; }
  .row b { font-family: monospace; }
  .note { display: none; margin-top: 8px; font-size: 12px; background: #fffbeb; border: 1px solid #fde68a; color: #92400e; border-radius: 6px; padding: 6px 8px; }
  .foot { margin-top: 10px; font-size: 12px; background: #0f172a; color: #94a3b8; padding: 8px 10px; border-radius: 6px; }
  .foot b { color: #38bdf8; }
</style>
</head>
<body>
<h3>Simulasi Vitest: jalankan suite, baca coverage, temukan cabang yang bolong</h3>
<div class="grid">
  <div class="card">
    <h4>Test files</h4>
    <ul class="t" id="tests"></ul>
    <button class="btn" id="run">▶ Jalankan test</button>
    <button class="btn ghost" id="reset">↻ Reset</button>
    <div class="log" id="log">Siap. Tekan <b>Jalankan test</b>…</div>
  </div>
  <div class="card">
    <h4>Coverage</h4>
    <div id="cov"></div>
    <button class="btn ghost" id="add">+ Tambah test baru</button>
    <div class="note" id="note">Angka tinggi pun menipu: cabang <b>else</b> pada form kosong belum pernah dicoba.</div>
    <div class="foot" id="foot">Belum ada yang dicoba — mulai dari <b>jalankan suite</b>.</div>
  </div>
</div>
<script>
  var tried = {};
  function mark(k, note) {
    tried[k] = 1;
    var lab = ['jalankan suite', 'test gagal', 'hijau kembali', 'tambah coverage', 'cabang bolong', 'empat lapis'];
    var d = [];
    for (var i = 0; i < lab.length; i++) if (tried['k' + i]) d.push(lab[i]);
    document.getElementById('foot').innerHTML = (note || '') +
      '  ·  Sudah dicoba: <b>' + d.length + ' dari ' + lab.length + '</b> (' + d.join(', ') + ')';
  }

  var S = [
    ['unit', 'tests/unit/useDebounce.spec.js'],
    ['unit', 'tests/unit/cart.spec.js'],
    ['component', 'tests/unit/ConfirmDialog.spec.js'],
    ['component', 'tests/unit/LoginForm.spec.js'],
    ['integration', 'tests/integration/checkout.spec.js'],
    ['e2e', 'e2e/register.spec.ts']
  ];
  var st = ['', '', '', '', '', ''], fixed = false, busy = false;
  var log = document.getElementById('log');

  function paint() {
    var ul = document.getElementById('tests');
    ul.innerHTML = '';
    for (var i = 0; i < S.length; i++) {
      var li = document.createElement('li');
      li.textContent = S[i][1];
      li.className = st[i] === 'pass' ? 'pass' : st[i] === 'fail' ? 'fail' : st[i] === 'run' ? 'run' : '';
      var b = document.createElement('b');
      b.textContent = st[i] === 'pass' ? 'PASS' : st[i] === 'fail' ? 'FAIL' : st[i] === 'run' ? '…' : 'idle';
      li.appendChild(b);
      ul.appendChild(li);
    }
  }
  paint();

  function run() {
    busy = true;
    log.innerHTML = '';
    var i = 0;
    (function step() {
      if (i >= S.length) {
        busy = false;
        if (!fixed) {
          log.innerHTML += '\\n<i>FAIL</i> tests/unit/LoginForm.spec.js — expected "wajib" got ""' +
            '\\n Test Files  <i>1 failed</i> · 5 passed (6)';
          document.getElementById('run').textContent = 'Perbaiki lalu jalankan lagi';
          mark('k1', 'Test merah adalah fitur: ia menunjuk lokasi kerusakan sebelum pengguna menemukannya.');
        } else {
          log.innerHTML += '\\n Test Files  6 passed (6) · Duration 1.42s';
          document.getElementById('run').textContent = '▶ Jalankan test';
          mark('k2', 'Suite hijau — perilaku lama masih utuh setelah perubahan.');
        }
        return;
      }
      st[i] = 'run';
      paint();
      setTimeout(function () {
        st[i] = (S[i][1].indexOf('LoginForm') > -1 && !fixed) ? 'fail' : 'pass';
        paint();
        log.innerHTML += (i ? '\\n' : '') + (st[i] === 'pass' ? '✓ ' : '<i>✗ </i>') + S[i][1];
        i++;
        step();
      }, 230);
    })();
  }

  document.getElementById('run').onclick = function () {
    if (busy) return;
    if (this.textContent.indexOf('Perbaiki') > -1) fixed = true;
    mark('k0', 'Enam file test berjalan berurutan seperti vitest run di terminal.');
    run();
  };
  document.getElementById('reset').onclick = function () {
    st = ['', '', '', '', '', ''];
    fixed = false;
    paint();
    log.innerHTML = 'Suite direset ke kondisi awal.';
  };

  var M = [['Statements', 62], ['Branches', 44], ['Functions', 58], ['Lines', 61]];
  function cov() {
    var box = document.getElementById('cov');
    box.innerHTML = '';
    for (var i = 0; i < M.length; i++) {
      var r = document.createElement('div');
      r.className = 'row';
      r.innerHTML = '<span>' + M[i][0] + '</span><b>' + M[i][1] + '%</b>';
      var bar = document.createElement('div');
      bar.className = 'bar';
      bar.innerHTML = '<i style="width:' + M[i][1] + '%"></i>';
      box.appendChild(r);
      box.appendChild(bar);
    }
    document.getElementById('note').style.display = M[1][1] >= 90 ? 'block' : 'none';
  }
  cov();

  document.getElementById('add').onclick = function () {
    for (var i = 0; i < M.length; i++) M[i][1] = Math.min(100, M[i][1] + (i === 1 ? 9 : 7));
    cov();
    mark('k3', 'Test baru menaikkan persen; cabang kini ' + M[1][1] + '%.');
    if (M[1][1] >= 90) mark('k4', 'Cabang hampir penuh — periksa apakah sisi <b>else</b> benar-benar diuji.');
    mark('k5', 'unit > component > integration > e2e: makin ke kanan makin lambat dan makin sedikit.');
  };
</script>
</body>
</html>`,
      hint: 'Jalankan suite dan amati satu test yang sengaja gagal, perbaiki lalu jalankan ulang; setelah itu dorong coverage dan perhatikan penanda bahwa bagian yang paling sering bolong adalah cabang else, bukan baris terbanyak.'
    },
    {
      type: 'tip',
      title: 'Menulis test yang tetap hidup setelah aplikasi berubah',
      text: '<ol><li><b>Uji perilaku, bukan implementasi.</b> Assert pada teks yang dilihat pengguna, event yang dipancarkan, dan hasil akhir — bukan isi variabel internal atau jumlah pemanggilan fungsi private.</li><li><b>Gunakan <code>data-test</code></b> sebagai penanda selektor. Class dipakai styling dan bisa berubah kapan saja; mengganti seluruh penulis selektor test adalah pekerjaan yang tidak menghasilkan apa pun.</li><li><b>Satu test, satu kekhawatiran.</b> Nama test harus menceritakan skenario: “menampilkan pesan error bila API menolak” lebih berguna daripada “test nomor 3”.</li><li><b>Jaga test deterministik:</b> acak, jam nyata, dan request jaringan membuat hasil berubah-ubah; gunakan jam buatan, data tetap, dan mock.</li><li><b>Mulai dari komponen paling berbahaya</b> (form, checkout, otorisasi), bukan mengejar persen coverage seluruh folder.</li></ol>'
    },
    {
      type: 'warn',
      title: 'Anti-pattern testing yang paling sering muncul',
      text: '<ul><li><b>Snapshot HTML yang besar.</b> Satu perubahan padding membuat ratusan baris snapshot gagal, lalu semua orang menekan tombol update tanpa membaca — test kehilangan fungsi pengawasnya.</li><li><b>Test yang bergantung urutan.</b> Test kedua gagal hanya karena test pertama meninggalkan store atau localStorage kotor; selalu siapkan state sendiri di <code>beforeEach</code>.</li><li><b>Mock berlebihan.</b> Memock semuanya sampai komponen tidak pernah benar-benar dirender menghasilkan test yang selalu hijau dan tidak membuktikan apa pun.</li><li><b>Menunggu dengan <code>setTimeout</code> dalam test.</b> Lambat sekaligus rapuh; gunakan <code>flushPromises()</code>, <code>nextTick</code>, atau jam buatan.</li><li><b>Test yang tidak pernah berjalan di CI.</b> Sama dengan tidak ada — pastikan <code>vitest run</code> menjadi bagian pipeline sebelum merge.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['Vitest', 'Runner test yang berbagi konfigurasi dan plugin dengan Vite, sehingga komponen <code>.vue</code> dikompilasi persis seperti saat aplikasi berjalan.'],
        ['jsdom', 'Implementasi DOM tiruan yang berjalan di Node; menyediakan <code>document</code>, <code>window</code>, dan event agar <code>mount()</code> bisa dilakukan tanpa browser.'],
        ['@vue/test-utils', 'Pustaka resmi berisi <code>mount</code>, <code>shallowMount</code>, dan objek <code>wrapper</code> untuk memasang serta menyelidiki komponen Vue.'],
        ['Wrapper', 'Objek hasil <code>mount</code> yang mewakili komponen terpasang: pintu ke <code>find</code>, <code>trigger</code>, <code>setValue</code>, <code>emitted</code>, dan <code>vm</code>.'],
        ['Stub', 'Elemen pengganti anak komponen yang dipasang <code>shallowMount</code> agar unit test tetap fokus pada satu komponen.'],
        ['<code>vi.fn()</code>', 'Fungsi spy: mencatat pemanggilan beserta argumennya sekaligus bisa mengembalikan nilai atau menolak seperti API sungguhan.'],
        ['Jam buatan', '<code>vi.useFakeTimers()</code> mengambil alih <code>setTimeout</code> sehingga jeda waktu bisa dilompati instan dengan <code>advanceTimersByTime</code>.'],
        ['<code>flushPromises()</code>', 'Utilitas yang mengosongkan antrean promise supaya state hasil <code>async</code> (loading, error, data) terlihat sebelum assert.'],
        ['createTestingPinia', 'Pinia versi test dari <code>@pinia/testing</code> yang mengubah seluruh action menjadi spy dan menyiapkan state awal dari <code>$state</code>.'],
        ['Coverage', 'Laporan persentase baris/cabang/fungsi yang pernah dijalankan; berguna sebagai peta area kosong, tetapi bukan ukuran kualitas test.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat konfigurasi Vitest pada proyek latihanmu (jsdom, globals, setup file, alias <code>@/</code>), lalu jalankan <code>npm test</code> dan <code>npm run coverage</code> untuk melihat angka awal sebelum menulis test apa pun.</li><li>Tulis test untuk satu komponen form: buktikan <code>setValue</code> mengubah state lewat <code>v-model</code>, submit kosong memunculkan error, dan checkbox benar-benar tercentang lewat <code>setChecked</code>.</li><li>Buat test untuk composable buatanmu (misal <code>useDebounce</code> atau <code>useCounter</code>) — panggil langsung bila murni ref/computed, atau bungkus dengan komponen host bila memakai lifecycle; tambahkan satu kasus dengan <code>vi.useFakeTimers()</code>.</li><li><b>Checkpoint:</b> kamu bisa memilih lapis pengujian yang tepat untuk sebuah fitur, mengonfigurasi Vitest dari nol, menguji props-emits-slots-interaksi-store-router, membaca coverage secara kritis, serta menjelaskan tiga anti-pattern yang membuat test rapuh.</li></ol>'
    }
  ],
  recap: [
    '<b>Empat lapis pengujian</b> — unit, component, integration, E2E — berbanding terbalik dengan biayanya: tulis banyak unit dan component dengan Vitest + @vue/test-utils, sedikit integration, dan hanya beberapa E2E untuk alur paling penting.',
    '<b>Objek <code>wrapper</code> adalah pusat kendali test</b>: <code>mount</code>/<code>shallowMount</code> untuk memasang, <code>find</code>/<code>findComponent</code> untuk menyasar, <code>setProps</code>/<code>setValue</code>/<code>trigger</code> untuk memicu perubahan, dan <code>emitted</code> untuk memeriksa event.',
    '<b>Test yang andal memakai mock</b>: <code>vi.fn</code> dan <code>vi.stubGlobal</code> untuk API, <code>vi.useFakeTimers</code> untuk jeda waktu, <code>flushPromises</code> untuk state asinkron, serta Pinia dan router versi test (<code>createTestingPinia</code>, <code>createMemoryHistory</code>).',
    '<b>Coverage adalah peta, bukan medali</b> — jaga angkanya tidak turun dengan threshold, tetapi kejar kualitas lewat assert perilaku, penanda <code>data-test</code>, satu skenario per test, dan test yang berjalan di CI.'
  ]
});
