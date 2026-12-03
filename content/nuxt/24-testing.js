/* ============================================================
   Pelajaran Nuxt — 24: Testing: Vitest & Playwright
   (Roadmap Level 8 — bab Kualitas & Optimasi)
   ============================================================ */
'use strict';

window.NUXT_LESSONS = window.NUXT_LESSONS || [];

window.NUXT_LESSONS.push({
  id: 'testing',
  title: 'Testing: Vitest & Playwright',
  chapter: 'Kualitas & Optimasi',
  duration: '24 menit',
  intro: [
    'Refaktoris besar, peningkatan versi pustaka, dan penambahan fitur semuanya menyentuh kode yang sudah berjalan. Tanpa pengujian, satu-satunya cara mengetahui tidak ada yang rusak adalah dengan membuka seluruh halaman satu per satu — pekerjaan yang mungkin dilakukan sekali, tetapi tidak akan dilakukan dua puluh kali dengan perhatian yang sama.',
    '<b>Nuxt menyediakan dua lapis pengujian dengan peran berbeda.</b> Vitest menguji logika: utilitas, komposabel, dan komponen — cepat, berjalan ribuan kali tanpa peramban sungguhan. Playwright menguji alur: pengguna menekan tombol, berpindah halaman, dan mengirim form di peramban yang benar. Keduanya saling melengkapi; tidak ada yang menggantikan yang lain.',
    'Pelajaran ini membahas penyiapan <code>@nuxt/test-utils</code>, pengujian unit untuk utilitas dan komposabel, pengujian komponen dengan <code>mountSuspended</code>, pengujian end-to-end dengan Playwright untuk alur masuk, hingga pengukuran cakupan dan penempatan pengujian dalam alur kerja sehari-hari.'
  ],
  objectives: [
    'Menyiapkan Vitest dengan <code>@nuxt/test-utils</code> dan menulis pengujian unit pertama',
    'Menguji komponen Nuxt dengan <code>mountSuspended</code> serta mem mocking dengan <code>mockNuxtImport</code>',
    'Menulis pengujian end-to-end Playwright untuk alur masuk dan navigasi',
    'Menentukan cakupan pengujian yang wajar dan menempatkannya pada alur kerja'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Tiga lapis pengujian dan perbedaan harganya</h3><p>Setiap lapis pengujian menjawab pertanyaan yang berbeda. Lapis termurah menjawab \"apakah fungsi ini menghasilkan angka yang benar\" dalam hitungan milidetik. Lapis termahal menjawab \"apakah pengguna bisa masuk\" dalam hitungan detik dengan peramban sungguhan. Memilih lapis yang tepat untuk masalah yang tepat menjaga total waktu pengujian tetap masuk akal.</p><table><thead><tr><th>Lapis</th><th>Alat</th><th>Menjawab</th><th>Kecepatan</th></tr></thead><tbody><tr><td>Unit</td><td>Vitest</td><td>Apakah fungsi dan komposabel benar</td><td>~ms per kasus</td></tr><tr><td>Komponen</td><td>Vitest + Vue Test Utils</td><td>Apakah komponen merender dan bereaksi</td><td>~puluhan ms</td></tr><tr><td>End-to-end</td><td>Playwright</td><td>Apakah alur pengguna lengkap berfungsi</td><td>~detik per alur</td></tr></tbody></table><p>Aturan alokasi yang lazim: <b>banyak pengujian unit untuk logika yang rumit, sedikit pengujian komponen untuk bagian yang berinteraksi, dan hanya alur terpenting untuk end-to-end</b>. Menguji semuanya dengan Playwright menghasilkan pengujian yang lambat dan rapuh; menguji semuanya dengan unit menghasilkan kepercayaan yang tinggi pada fungsi tetapi nol pada alur nyata.</p>'
    },
    {
      type: 'example',
      title: 'Penyiapan Vitest untuk proyek Nuxt',
      lang: 'typescript',
      output: false,
      code: `// vitest.config.ts
import { defineVitestConfig } from '@nuxt/test-utils/config'

export default defineVitestConfig({
  test: {
    environment: 'nuxt',   // menyediakan $fetch, useRuntimeConfig, dan lainnya
    environmentOptions: {
      nuxt: {
        domEnvironment: 'happy-dom', // lebih cepat daripada jsdom
      },
    },
    coverage: {
      provider: 'v8',
      include: ['composables/**', 'utils/**', 'shared/**'],
      exclude: ['node_modules/**', '.nuxt/**'],
    },
    reporters: process.env.CI ? ['default', 'junit'] : ['default'],
    outputFile: { junit: 'hasil-uji.xml' },
  },
})

// package.json — skrip yang dipakai sehari-hari
// "test": "vitest run"
// "test:watch": "vitest"
// "test:coverage": "vitest run --coverage"

// tests/unit/hitung.test.ts — pengujian unit pertama
import { describe, it, expect } from 'vitest'
import { formatRupiah, hitungPajak } from '~/utils/moneter'

describe('formatRupiah', () => {
  it('memisahkan ribuan dengan titik', () => {
    expect(formatRupiah(1500000)).toBe('Rp1.500.000')
  })

  it('menangani nol tanpa keanehan', () => {
    expect(formatRupiah(0)).toBe('Rp0')
  })
})

describe('hitungPajak', () => {
  it('menghitung 11 persen dari total', () => {
    expect(hitungPajak(100000)).toBe(11000)
  })

  it('mengembalikan nol untuk nilai negatif', () => {
    expect(hitungPajak(-5000)).toBe(0)
  })
})`,
      explain: [
        'Lingkungan <code>nuxt</code> membuat composable bawaan tersedia di dalam pengujian tanpa mock manual yang rumit.',
        'Pengujian unit ditempatkan berdampingan dengan kode yang diuji sehingga perubahan logika dan uji berjalan pada perubahan yang sama.',
        'Skrif coverage berjalan terpisah agar pengujian harian tetap cepat, sementara cakupan diperiksa pada tahap tertentu.'
      ]
    },
    {
      type: 'example',
      title: 'Menguji komponen dengan mountSuspended',
      lang: 'typescript',
      output: false,
      code: `// tests/unit/Keranjang.test.ts
import { describe, it, expect } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import Keranjang from '~/components/Keranjang.vue'

describe('Keranjang', () => {
  it('menampilkan keadaan kosong saat tidak ada item', async () => {
    const wrapper = await mountSuspended(Keranjang, {
      props: { item: [] },
    })

    expect(wrapper.text()).toContain('Keranjang Anda kosong')
  })

  it('menampilkan jumlah total dari item yang diberikan', async () => {
    const wrapper = await mountSuspended(Keranjang, {
      props: {
        item: [
          { id: 1, nama: 'Nuxt Book', harga: 150000, jumlah: 2 },
        ],
      },
    })

    expect(wrapper.text()).toContain('Rp300.000')
  })

  it('menonaktifkan tombol kirim saat keranjang kosong', async () => {
    const wrapper = await mountSuspended(Keranjang, {
      props: { item: [] },
    })

    const tombol = wrapper.find('button[type="submit"]')
    expect(tombol.attributes('disabled')).toBeDefined()
  })
})`,
      explain: [
        '<code>mountSuspended</code> menjalankan komponen dalam konteks Nuxt sehingga composable bawaan bekerja seperti pada aplikasi asli.',
        'Pengujian berfokus pada hasil yang terlihat pengguna — teks dan status tombol — sehingga tetap valid walau struktur dalam berubah.',
        'Ketiga kasus mencakup keadaan kosong, keadaan terisi, dan aturan bisnis sederhana; kombinasi yang baik untuk satu komponen.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Mocking tanpa merusak pengujian lain</h3><p>Komponen nyata memanggil API, membaca waktu, dan menghasilkan angka acak. Mengujinya apa adanya membuat pengujian lambat dan tidak menentu. <code>mockNuxtImport</code> menyediakan cara untuk menggantikan satu impor Nuxt saja, sementara sisanya tetap berjalan sungguhan — perbedaan penting dari mock global yang bisa membocor antar berkas.</p><table><thead><tr><th>Yang diuji</th><th>Perlu di-mock</th><th>Cara</th></tr></thead><tbody><tr><td>Logika murni</td><td>Tidak</td><td>Panggil langsung dengan input buatan</td></tr><tr><td>Komponen dengan fetch</td><td>Ya, endpoint</td><td><code>mockNuxtImport(\'useFetch\')</code></td></tr><tr><td>Waktu dan tanggal</td><td>Ya, jam</td><td><code>vi.useFakeTimers()</code></td></tr><tr><td>Composable proyek</td><td>Ya, modul</td><td><code>vi.mock(\'~/composables/x\')</code></td></tr></tbody></table><p>Satu kebiasaan yang menjaga pengujian tetap sehat: <b>mock sesedikit mungkin</b>. Setiap mock adalah asumsi tentang cara kerja bagian lain, dan asumsi itu bisa berubah tanpa pemberitahuan. Bila sebuah pengujian membutuhkan banyak mock, biasanya itu pertanda logika yang diuji terlalu banyak bergantungan dan layak dipecah terlebih dahulu.</p>'
    },
    {
      type: 'example',
      title: 'Mocking fetch dan waktu dengan tepat',
      lang: 'typescript',
      output: false,
      code: `// tests/unit/daftar-produk.test.ts
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mockNuxtImport } from '@nuxt/test-utils/runtime'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import DaftarProduk from '~/components/DaftarProduk.vue'

// ganti hanya useFetch; composable lain tetap asli
const { useFetch: useFetchMock } = mockNuxtImport('useFetch')

describe('DaftarProduk', () => {
  beforeEach(() => {
    useFetchMock.mockReset()
  })

  it('menampilkan daftar dari respons', async () => {
    useFetchMock.mockResolvedValue({
      data: { value: [{ id: 1, nama: 'Sepatu Lari' }] },
      pending: { value: false },
      error: { value: null },
      refresh: vi.fn(),
    })

    const wrapper = await mountSuspended(DaftarProduk)
    expect(wrapper.text()).toContain('Sepatu Lari')
  })

  it('menampilkan pesan gagal saat endpoint error', async () => {
    useFetchMock.mockResolvedValue({
      data: { value: null },
      pending: { value: false },
      error: { value: { statusCode: 500, statusMessage: 'Server sibuk' } },
      refresh: vi.fn(),
    })

    const wrapper = await mountSuspended(DaftarProduk)
    expect(wrapper.text()).toContain('Server sibuk')
  })
})

// tests/unit/jadwal.test.ts — waktu yang bisa dikendalikan
import { berlakuPromo } from '~/utils/jadwal'

it('promo aktif pada jam yang ditentukan', () => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date('2026-11-11T10:00:00'))
  expect(berlakuPromo()).toBe(true)
  vi.useRealTimers()
})`,
      explain: [
        '<code>mockReset</code> pada <code>beforeEach</code> memastikan keadaan mock tidak bocor dari satu kasus ke kasus berikutnya.',
        'Hanya <code>useFetch</code> yang diganti; komponen lain berjalan apa adanya sehingga pengujian tetap mewakili kenyataan.',
        'Timer palsu membuat pengujian waktu deterministik — hasilnya sama di server CI maupun di laptop pengembang.'
      ]
    },
    {
      type: 'example',
      title: 'Pengujian end-to-end alur masuk dengan Playwright',
      lang: 'typescript',
      output: false,
      code: `// tests/e2e/masuk.spec.ts
import { test, expect } from '@playwright/test'

test.describe('alur masuk', () => {
  test('berhasil masuk dan sampai ke dasbor', async ({ page }) => {
    await page.goto('/masuk')

    await page.getByLabel('Email').fill('uji@contoh.com')
    await page.getByLabel('Sandi').fill('sandikuat123')
    await page.getByRole('button', { name: 'Masuk' }).click()

    // url berubah dan halaman dasbor benar-benar tampil
    await expect(page).toHaveURL(/\\/dasbor$/)
    await expect(page.getByRole('heading', { name: 'Dasbor' })).toBeVisible()
  })

  test('menolak sandi yang salah dengan pesan yang jelas', async ({ page }) => {
    await page.goto('/masuk')

    await page.getByLabel('Email').fill('uji@contoh.com')
    await page.getByLabel('Sandi').fill('salah')
    await page.getByRole('button', { name: 'Masuk' }).click()

    await expect(page.getByText('Email atau sandi salah')).toBeVisible()
    // tetap di halaman masuk, tidak dialihkan
    await expect(page).toHaveURL(/\\/masuk$/)
  })

  test('halaman dasbor mengalihkan pengunjung yang belum masuk', async ({ page }) => {
    await page.goto('/dasbor')
    await expect(page).toHaveURL(/\\/masuk\\?lanjut=/)
  })
})`,
      explain: [
        'Selektor berbasis peran (<code>getByRole</code>, <code>getByLabel</code>) membuat pengujian tetap valid meski tampilan dan kelas berubah.',
        'Pengujian ketiga memverifikasi middleware — bagian yang tidak bisa diuji oleh pengujian unit karena membutuhkan peramban sungguhan.',
        'Satu berkas per alur membuat kegagalan mudah dilacak: berkas yang gagal menunjuk langsung fitur yang rusak.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Apa yang layak diuji, dan apa yang tidak</h3><p>Waktu pengujian adalah sumber daya terbatas. Menghabiskannya untuk menguji hal yang jelas — apakah komponen merender, apakah konfigurasi yang disalin dari dokumentasi benar — mengurangi waktu untuk hal yang tidak jelas. Pemisahan berikutnya membantu menentukan prioritas.</p><table><thead><tr><th>Layak diuji</th><th>Normalnya tidak perlu</th></tr></thead><tbody><tr><td>Aturan bisnis dan kalkulasi</td><td>Framework yang sudah diuji pustakanya</td></tr><tr><td>Cabang kegagalan (401, 404, 500)</td><td>Properti tampilan yang murni dekoratif</td></tr><tr><td>Alur masuk dan keluar</td><td>Halaman statis tanpa logika</td></tr><tr><td>Validasi input</td><td>Konstanta dan tipe data</td></tr><tr><td>Middleware dan proteksi rute</td><td>Satu-satunya baris yang hanya memanggil fungsi lain</td></tr></tbody></table><p>Titik awal yang wajar: <b>fungsi murni mendekati cakupan penuh, komponen diuji pada keadaan utamanya, dan end-to-end hanya untuk tiga sampai lima alur terpenting</b>. Dari situ, tambahkan pengujian hanya ketika ada bug — dan tulis pengujian yang gagal lebih dulu sebelum memperbaikinya.</p>'
    },
    {
      type: 'text',
      html: '<h3>Menempatkan pengujian dalam alur kerja</h3><p>Pengujian yang hanya dijalankan saat orang ingat tidak melindungi apa pun. Nilainya muncul ketika kegagalan terdeteksi sebelum kode tergabung — dan untuk itu pengujian perlu berjalan pada dua titik: cepat dan lokal saat pengembangan, menyeluruh dan di server saat menggabungkan perubahan.</p><table><thead><tr><th>Tahap</th><th>Yang dijalankan</th><th>Batas waktu</th></tr></thead><tbody><tr><td>Saat menyimpan (watch)</td><td>Pengujian unit terkait berkas</td><td>&lt; 10 detik</td></tr><tr><td>Sebelum menggabung</td><td>Seluruh unit dan komponen</td><td>&lt; 2 menit</td></tr><tr><td>Di server CI</td><td>Unit, komponen, dan end-to-end</td><td>&lt; 10 menit</td></tr><tr><td>Malam hari</td><td>Cakupan dan pengujian lambat</td><td>Boleh lebih lama</td></tr></tbody></table><p>Prinsip yang paling berguna: <b>kegagalan paling murah terjadi paling dekat dengan penulis kode</b>. Menggeser pengujian dari CI ke lokal menghemat siklus tunggu, sedangkan memindahkannya dari lokal ke CI justru membuang waktu tim. Bila sebuah pengujian terlalu lambat untuk dijalankan lokal, perbaiki kecepatannya — jangan memindahkannya.</p>'
    },
    {
      type: 'example',
      title: 'Alur pengujian pada CI dengan pembagian tahap',
      lang: 'yaml',
      output: false,
      code: `# .github/workflows/uji.yml
name: uji
on:
  pull_request:
  push:
    branches: [main]

jobs:
  unit:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm run test:coverage
      - uses: actions/upload-artifact@v4
        if: always()
        with:
          name: laporan-cakupan
          path: coverage/

  e2e:
    runs-on: ubuntu-latest
    needs: unit          # hanya jalan bila unit lulus
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npx playwright install --with-deps chromium
      - run: npm run build
      - run: npm run test:e2e
      - uses: actions/upload-artifact@v4
        if: failure()
        with:
          name: bukti-kegagalan
          path: playwright-report/`,
      explain: [
        'Pengujian unit berjalan lebih dulu dan lebih murah; end-to-end hanya berjalan bila unit sudah lulus, menghemat waktu pada kegagalan awal.',
        'Bukti kegagalan berupa tangkapan layar dan video diunggah hanya saat gagal sehingga diagnosis bisa dilakukan tanpa mereproduksi lokal.',
        'Cache dependensi mempercepat pemasangan paket pada setiap eksekusi, yang biasanya merupakan bagian terlama dari CI.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: membagi kasus uji ke lapis yang tepat',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  h3 { margin: 0 0 8px; font-size: 14px; }
  .cols { display: flex; gap: 8px; }
  .col { flex: 1; background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 9px; min-height: 168px; }
  .col h4 { margin: 0 0 6px; font-size: 12px; text-transform: uppercase; letter-spacing: .04em; color: #64748b; }
  .col .drop { border: 1px dashed #cbd5e1; border-radius: 6px; padding: 6px; min-height: 118px; font-size: 12px; }
  .chip { display: inline-block; border: 1px solid #cbd5e1; background: #f8fafc; border-radius: 5px; padding: 3px 7px; margin: 3px; font-size: 11.5px; cursor: pointer; color: #334155; }
  .chip.on { background: #2563eb; border-color: #2563eb; color: #fff; }
  .chip.ok { background: #16a34a; border-color: #16a34a; color: #fff; }
  .chip.no { background: #dc2626; border-color: #dc2626; color: #fff; }
  .pool { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 9px; margin-bottom: 8px; }
  .pool h4 { margin: 0 0 6px; font-size: 12px; color: #64748b; text-transform: uppercase; letter-spacing: .04em; }
  .score { margin-top: 8px; font-size: 12.5px; background: #0f172a; color: #94a3b8; padding: 8px 10px; border-radius: 6px; }
  .score b { color: #38bdf8; }
  .foot { margin-top: 10px; font-size: 12px; background: #0f172a; color: #94a3b8; padding: 8px 10px; border-radius: 6px; }
  .foot b { color: #38bdf8; }
</style>
</head>
<body>
<h3>Klik sebuah kasus uji, lalu pilih lapis pengujian yang paling tepat</h3>
<div class="pool"><h4>Kasus uji tersedia</h4><div id="pool"></div></div>
<div class="cols">
  <div class="col"><h4>Unit (Vitest)</h4><div class="drop" id="d0"></div></div>
  <div class="col"><h4>Komponen</h4><div class="drop" id="d1"></div></div>
  <div class="col"><h4>End-to-end</h4><div class="drop" id="d2"></div></div>
</div>
<div class="score" id="score">Terpilih: <b>0 dari 7</b> · Tepat: <b>0</b></div>
<div class="foot" id="foot">Sudah dicoba: <b>0 dari 7 kasus</b> — perhatikan kasus mana yang butuh peramban sungguhan.</div>
<script>
  var kasus = [
    { t: 'hitungPajak(100000) === 11000', jwb: 0 },
    { t: 'Keranjang menampilkan total yang benar', jwb: 1 },
    { t: 'Alur masuk → dasbor berhasil', jwb: 2 },
    { t: 'Validasi form menolak email tanpa @', jwb: 0 },
    { t: 'Tombol kirim nonaktif saat keranjang kosong', jwb: 1 },
    { t: 'Halaman dasbor mengalihkan yang belum masuk', jwb: 2 },
    { t: 'formatRupiah(0) === "Rp0"', jwb: 0 }
  ];
  var lapis = ['unit', 'komponen', 'e2e'];
  var terpilih = null, jawab = {}, n = 0, benar = 0;

  function render() {
    var html = '';
    for (var i = 0; i < kasus.length; i++) {
      if (jawab[i] !== undefined) continue;
      html += '<span class="chip' + (terpilih === i ? ' on' : '') + '" data-i="' + i + '">' +
              kasus[i].t + '</span>';
    }
    document.getElementById('pool').innerHTML = html || '<i>Semua kasus sudah ditempatkan.</i>';

    for (var L = 0; L < 3; L++) {
      var isi = '';
      for (var k in jawab) {
        if (jawab[k] !== L) continue;
        var kelas = jawab[k] === kasus[k].jwb ? 'ok' : 'no';
        isi += '<span class="chip ' + kelas + '">' + kasus[k].t + '</span>';
      }
      document.getElementById('d' + L).innerHTML = isi;
    }

    document.getElementById('score').innerHTML =
      'Terpilih: <b>' + n + ' dari ' + kasus.length + '</b> · Tepat: <b>' + benar + '</b>';
    document.getElementById('foot').innerHTML =
      'Sudah dicoba: <b>' + n + ' dari ' + kasus.length + ' kasus</b> — perhatikan kasus mana yang butuh peramban sungguhan.';

    document.querySelectorAll('#pool .chip').forEach(function (el) {
      el.onclick = function () {
        terpilih = +el.getAttribute('data-i');
        render();
      };
    });
    document.querySelectorAll('.drop').forEach(function (el, L) {
      el.onclick = function () {
        if (terpilih === null) return;
        jawab[terpilih] = L;
        n++;
        if (L === kasus[terpilih].jwb) benar++;
        terpilih = null;
        render();
      };
      el.style.borderColor = (terpilih !== null ? '#2563eb' : '#cbd5e1');
    });
  }

  render();
</script>
</body>
</html>`,
      hint: 'Pilih kasus "Alur masuk" lalu klik kolom End-to-end — beberapa kasus hanya bisa dijawab dengan peramban sungguhan karena membutuhkan middleware dan cookie.'
    },
    {
      type: 'tip',
      title: 'Menjaga pengujian tetap cepat dan bisa dipercaya',
      text: '<p>Pengujian yang lambat akan mulai dilewati, dan pengujian yang sering gagal tanpa sebab akan dimatikan — dua bentuk kematian yang sama. Jaga keduanya dengan tiga kebiasaan: <b>batasi waktu</b> pengujian unit agar total di bawah satu menit, <b>hilangkan ketergantungan waktu</b> dengan timer palsu, dan <b>beri label ulang</b> setiap kegagalan yang ternyata bukan bug sungguhan segera setelah ditemukan.</p><p>Kebiasaan paling berdampak: tulis pengujian untuk bug sebelum memperbaikinya. Pengujian itu akan gagal tepat pada reproduksi, lalu lulus setelah perbaikan — dan akan tetap menjaga kejadian yang sama tidak terulang enam bulan kemudian.</p>'
    },
    {
      type: 'warn',
      title: 'Empat kesalahan pada penulisan pengujian',
      text: '<ul><li><b>Mocking berlebihan.</b> Bila separuh pengujian hanya memeriksa bahwa mock dipanggil, pengujian itu menguji dirinya sendiri, bukan aplikasinya.</li><li><b>Mengandalkan kelas CSS sebagai selektor.</b> Satu perubahan tata letak menggagalkan puluhan pengujian tanpa ada yang rusak; pakai peran dan label yang bermakna.</li><li><b>Pengujian yang bergantung urutan.</b> Pengujian yang hanya lulus bila dijalankan setelah pengujian lain akan gagal ketika dijalankan terpisah — hampir pasti terjadi pada CI.</li><li><b>End-to-end untuk semuanya.</b> Ratusan pengujian peramban berjalan puluhan menit dan gagal karena jaringan, bukan karena kode.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['Vitest', 'Pengujian berbasis Vite yang cepat dan menjadi pilihan bawaan untuk pengujian unit dan komponen pada Nuxt.'],
        ['Playwright', 'Pengujian end-to-end yang menjalankan peramban sungguhan untuk menguji alur pengguna lengkap.'],
        ['@nuxt/test-utils', 'Paket yang menyediakan lingkungan pengujian Nuxt, <code>mountSuspended</code>, dan <code>mockNuxtImport</code>.'],
        ['mountSuspended', 'Fungsi pemasangan komponen yang menjalankannya di dalam konteks Nuxt sehingga composable bekerja normal.'],
        ['mockNuxtImport', 'Fungsi untuk menggantikan satu impor Nuxt saja tanpa mempengaruhi modul lain.'],
        ['Fake timers', 'Kendali waktu buatan yang membuat pengujian tanggal dan jeda menjadi deterministik.'],
        ['Cakupan pengujian', 'Persentase baris kode yang dieksekusi selama pengujian; dipakai sebagai petunjuk, bukan target tunggal.'],
        ['Selektor peran', 'Cara memilih elemen berdasarkan peran aksesibilitas seperti tombol atau judul agar tahan terhadap perubahan tampilan.'],
        ['Pengujian regresi', 'Pengujian yang ditulis dari sebuah bug untuk memastikan kejadian yang sama tidak terulang.'],
        ['Deterministik', 'Sifat pengujian yang selalu menghasilkan hasil sama berapa pun waktu dan urutan pelaksanaannya.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Jalankan Vitest pada proyek dan tulis pengujian pertama untuk satu fungsi utilitas, lengkap dengan kasus gagalnya.</li><li>Pasang <code>@nuxt/test-utils</code>, lalu uji satu komponen dengan <code>mountSuspended</code> pada keadaan kosong dan terisi.</li><li>Ganti satu hasil fetch dengan <code>mockNuxtImport</code>, lalu buktikan pengujian tetap lulus setelah endpoint aslinya diubah.</li><li>Tulis tiga pengujian Playwright untuk alur masuk: berhasil, sandi salah, dan pengalihan halaman terproteksi.</li><li>Jalankan pengujian berulang sepuluh kali dan pastikan hasilnya selalu sama; perbaiki setiap kegagalan yang muncul.</li><li><b>Checkpoint:</b> kamu bisa menyiapkan Vitest, menguji komponen, mem-mock dengan bijak, menulis alur end-to-end, serta menentukan prioritas pengujian tanpa melihat catatan.</li></ol>'
    }
  ],
  recap: [
    'Tiga lapis pengujian dengan peran berbeda: <b>unit</b> untuk logika, <b>komponen</b> untuk tampilan yang bereaksi, <b>end-to-end</b> untuk alur pengguna.',
    '<code>@nuxt/test-utils</code> menyediakan lingkungan Nuxt, <b><code>mountSuspended</code></b> untuk komponen, dan <b><code>mockNuxtImport</code></b> untuk mengganti satu impor saja.',
    'Playwright menguji apa yang tidak bisa diuji unit: <b>middleware, cookie, pengalihan, dan perpindahan halaman</b> pada peramban sungguhan.',
    'Mock sesedikit mungkin, pilih selektor berbasis peran, dan tulis <b>pengujian untuk bug sebelum memperbaikinya</b> agar kejadian yang sama tidak terulang.'
  ]
});
