/* ============================================================
   Pelajaran Nuxt — 20: Server Middleware, Utils & Plugins
   (Roadmap Level 6 — bab Server & API)
   ============================================================ */
'use strict';

window.NUXT_LESSONS = window.NUXT_LESSONS || [];

window.NUXT_LESSONS.push({
  id: 'server-middleware',
  title: 'Server Middleware, Utils & Plugins',
  chapter: 'Server & API',
  duration: '22 menit',
  intro: [
    'Server route menangkap satu URL, tetapi ada pekerjaan yang harus berjalan untuk <b>seluruh</b> permintaan: mencatat setiap akses, memeriksa asal permintaan, menyetel header keamanan, dan menghubungkan koneksi basis data sebelum handler pertama memanggilnya. Menaruh pekerjaan semacam ini di setiap endpoint menghasilkan duplikasi yang pasti akan berbeda pada endpoint ke-15.',
    '<b>Nuxt membagi kebutuhan itu ke tiga tempat dengan tanggung jawab yang jelas.</b> Middleware berjalan sebelum setiap handler, plugin berjalan sekali saat server mulai, dan utilitas menyediakan fungsi bersama yang bisa dipanggil dari mana pun. Ditambah folder <code>shared/</code> yang bisa diakses sisi server maupun sisi klien, susunannya membentuk arsitektur yang rapi tanpa perlu kerangka tambahan.',
    'Pelajaran ini membahas penulisan middleware server, plugin untuk inisialisasi koneksi, utilitas pada <code>server/utils/</code>, berbagi kode melalui <code>shared/</code>, pengaturan runtime config beserta variabel lingkungan, hingga penanganan cookie dan pertimbangan keamanan terkait rahasia yang tidak boleh bocor.'
  ],
  objectives: [
    'Menulis middleware pada <code>server/middleware/</code> dan menjelaskan urutan eksekusinya',
    'Membuat plugin untuk inisialisasi serta utilitas pada <code>server/utils/</code>',
    'Mengatur <code>runtimeConfig</code> beserta variabel lingkungan <code>NUXT_</code> dengan benar',
    'Mengelola cookie dan menjaga rahasia tetap berada di sisi server'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Empat lapisan di sisi server dan urutan kerjanya</h3><p>Setiap permintaan yang masuk melewati urutan yang tetap. Plugin menyiapkan kondisi awal sekali di awal proses; middleware memeriksa permintaan sebelum sampai ke handler; handler menyelesaikan pekerjaan; lalu utilitas dipakai di mana pun diperlukan. Memahami urutan ini membuat keputusan penempatan kode menjadi jauh lebih sederhana.</p><table><thead><tr><th>Lapisan</th><th>Folder</th><th>Kapan berjalan</th><th>Cocok untuk</th></tr></thead><tbody><tr><td>Plugin</td><td><code>server/plugins/</code></td><td>Sekali saat server mulai</td><td>Koneksi DB, klien email, pendaftaran driver</td></tr><tr><td>Middleware</td><td><code>server/middleware/</code></td><td>Sebelum setiap permintaan</td><td>CORS, log, batas laju, pemeriksaan token</td></tr><tr><td>Handler</td><td><code>server/api/</code></td><td>Saat URL cocok</td><td>Membaca data, memproses form</td></tr><tr><td>Utilitas</td><td><code>server/utils/</code></td><td>Saat dipanggil</td><td>Fungsi bersama tanpa logika urutan</td></tr></tbody></table><p>Aturan penting: <b>middleware server berjalan untuk setiap permintaan yang masuk</b>, termasuk permintaan aset statis bila dikonfigurasikan demikian. Karena itu pemeriksaan yang mahal sebaiknya diletakkan di handler, sementara middleware hanya menangani pekerjaan yang benar-benar universal dan ringan.</p>'
    },
    {
      type: 'example',
      title: 'Middleware untuk CORS, log, dan batas laju',
      lang: 'typescript',
      output: false,
      code: `// server/middleware/cors.ts — berjalan sebelum seluruh handler
export default defineEventHandler((event) => {
  const asal = getRequestHeader(event, 'origin') || ''

  // daftar asal yang diizinkan, bukan tanda bintang di produksi
  const izinkan = ['https://contoh.com', 'https://app.contoh.com']
  if (izinkan.includes(asal)) {
    setResponseHeader(event, 'access-control-allow-origin', asal)
    setResponseHeader(event, 'access-control-allow-credentials', 'true')
    setResponseHeader(event, 'vary', 'origin')
  }

  // header keamanan yang berlaku untuk seluruh respons
  setResponseHeader(event, 'x-content-type-options', 'nosniff')
  setResponseHeader(event, 'x-frame-options', 'DENY')
})

// server/middleware/log.ts — satu baris per permintaan
export default defineEventHandler((event) => {
  const mulai = Date.now()
  event.context.waktuMulai = mulai

  // catat setelah respons dikirim agar tidak menunda handler
  event.node.res.on('finish', () => {
    const durasi = Date.now() - mulai
    console.log(
      event.method,
      event.path,
      event.node.res.statusCode,
      durasi + 'ms'
    )
  })
})`,
      explain: [
        'Header CORS disetel pada middleware sehingga tidak perlu diulang di setiap endpoint, termasuk endpoint yang ditambahkan nanti.',
        'Memakai daftar asal yang eksplisit menghindari konfigurasi <code>*</code> yang membuat kredensial tidak bisa dikirim sama sekali.',
        'Mencatat setelah <code>finish</code> memastikan durasi yang terukur mencakup waktu penulisan respons, bukan hanya waktu pemrosesan.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Plugin: menyiapkan satu kali untuk selamanya</h3><p>Ada kondisi yang hanya perlu disiapkan sekali: koneksi basis data, klien email, atau pembaca konfigurasi yang mahal. Menjalankan pemasangan ini di setiap handler menambah jeda yang tidak perlu; menaruhnya di plugin berarti koneksi sudah siap ketika handler pertama dipanggil, dan siap pula untuk handler ke-seribu.</p><table><thead><tr><th>Pertanyaan</th><th>Tempat yang tepat</th></tr></thead><tbody><tr><td>Apakah harus dijalankan sekali saja?</td><td><code>server/plugins/</code></td></tr><tr><td>Apakah bergantung pada isi permintaan?</td><td><code>server/middleware/</code></td></tr><tr><td>Apakah bergantung pada URL tertentu?</td><td><code>server/api/</code></td></tr><tr><td>Apakah hanya sekadar fungsi?</td><td><code>server/utils/</code></td></tr></tbody></table><p>Satu pengecualian yang perlu diingat pada mode serverless: <b>plugin bisa dijalankan ulang</b> ketika fungsi diaktifkan kembali setelah menganggur. Karena itu inisialisasi harus idempoten — memanggilnya dua kali harus menghasilkan keadaan yang sama, bukan dua koneksi yang saling bertabrakan.</p>'
    },
    {
      type: 'example',
      title: 'Plugin inisialisasi dan utilitas bersama',
      lang: 'typescript',
      output: false,
      code: `// server/utils/koneksi.ts — satu-satunya tempat koneksi disimpan
import { PrismaClient } from '@prisma/client'

let koneksi: PrismaClient | null = null

export function siapkanKoneksi(): PrismaClient {
  // idempoten: aman dipanggil ulang tanpa koneksi ganda
  if (!koneksi) koneksi = new PrismaClient()
  return koneksi
}

// server/plugins/database.ts — dijalankan sekali saat server mulai
export default defineNitroPlugin(() => {
  siapkanKoneksi()
  console.log('[db] koneksi disiapkan')
})

// server/utils/db.ts — pintu tunggal ke koneksi
export function useDb(): PrismaClient {
  if (!koneksi) throw createError({ statusCode: 500, statusMessage: 'DB belum siap' })
  return koneksi
}

// server/utils/sesi.ts — dipakai handler mana pun
import { scryptSync, randomBytes, timingSafeEqual } from 'node:crypto'

export function hashSandi(sandi: string): string {
  const garam = randomBytes(16).toString('hex')
  const hasil = scryptSync(sandi, garam, 64).toString('hex')
  return garam + ':' + hasil
}

export function cocokkanSandi(sandi: string, tersimpan: string): boolean {
  const [garam, hash] = tersimpan.split(':')
  const uji = scryptSync(sandi, garam, 64)
  const asli = Buffer.from(hash, 'hex')
  return uji.length === asli.length && timingSafeEqual(uji, asli)
}`,
      explain: [
        'Variabel tingkat modul menyimpan koneksi di luar handler sehingga tetap dipakai antar permintaan pada proses yang sama.',
        'Fungsi <code>useDb</code> menjadi satu-satunya cara mengakses koneksi; bila ada masalah, perbaikannya cukup dilakukan di satu berkas.',
        'Pencocokan sandi memakai <code>timingSafeEqual</code> agar waktu perbandingan tidak membocorkan isi hash melalui pengukuran waktu.'
      ]
    },
    {
      type: 'example',
      title: 'Runtime config dan variabel lingkungan',
      lang: 'typescript',
      output: false,
      code: `// nuxt.config.ts — bedakan nilai publik dan rahasia
export default defineNuxtConfig({
  runtimeConfig: {
    // hanya ini yang boleh terlihat klien
    public: {
      apiBase: 'https://api.contoh.com',
      versiAplikasi: '2.4.1',
    },
    // rahasia: hanya terisi dari lingkungan, tidak pernah dikirim ke klien
    dbUrl: '',
    jwtRahasia: '',
    stripeRahasia: '',
  },
})`,
      explain: [
        'Nilai pada <code>public</code> ikut terkirim ke klien sehingga hanya boleh berisi informasi yang memang tidak rahasia.',
        'Kunci lain bisa disediakan di kode dengan nilai kosong, lalu diisi oleh variabel lingkungan saat produksi berjalan.',
        'Seluruh kunci pada <code>runtimeConfig</code> bisa dibaca dari server melalui <code>useRuntimeConfig()</code> tanpa mengimpor konfigurasi secara langsung.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Aturan penamaan variabel lingkungan</h3><p>Nuxt membaca variabel lingkungan dengan pola yang tetap, dan pola inilah yang sering menimbulkan kebingungan saat deploy. Sebuah kunci bernama <code>dbUrl</code> pada <code>runtimeConfig</code> dapat diisi oleh <code>NUXT_DB_URL</code>; kunci pada <code>public.apiBase</code> oleh <code>NUXT_PUBLIC_API_BASE</code>. Polanya selalu sama: awalan <code>NUXT_</code>, lalu nama kunci dalam huruf besar dengan garis bawah sebagai pemisah.</p><table><thead><tr><th>Kunci konfigurasi</th><th>Variabel lingkungan</th><th>Terlihat klien?</th></tr></thead><tbody><tr><td><code>dbUrl</code></td><td><code>NUXT_DB_URL</code></td><td>Tidak</td></tr><tr><td><code>jwtRahasia</code></td><td><code>NUXT_JWT_RAHASIA</code></td><td>Tidak</td></tr><tr><td><code>public.apiBase</code></td><td><code>NUXT_PUBLIC_API_BASE</code></td><td>Ya</td></tr><tr><td><code>public.versiAplikasi</code></td><td><code>NUXT_PUBLIC_VERSI_APLIKASI</code></td><td>Ya</td></tr></tbody></table><p>Perhatikan kata <b>rahasia</b> pada nama kunci. Nama itu adalah pengingat sekaligus konvensi: nilai yang sama tidak boleh muncul pada <code>public</code>, tidak boleh tertulis di berkas yang ter-commit, dan tidak boleh muncul pada keluaran build. Bila ragu, uji dengan mencari nilai tersebut di folder hasil build.</p>'
    },
    {
      type: 'example',
      title: 'Membaca cookie dan menyetelnya dengan aman',
      lang: 'typescript',
      output: false,
      code: `// server/api/masuk.ts — menyetel cookie sesi setelah verifikasi
export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const pengguna = await verifikasi(body.email, body.sandi)
  if (!pengguna) {
    throw createError({ statusCode: 401, statusMessage: 'Email atau sandi salah' })
  }

  const token = await buatToken(pengguna.id)

  // httpOnly: skrip klien tidak bisa membacanya
  // sameSite: 'lax' menahan pengiriman lintas situs pada navigasi berbahaya
  // secure: wajib di produksi yang sudah memakai HTTPS
  setCookie(event, 'sesi', token, {
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  })

  return { ok: true, nama: pengguna.nama }
})

// server/api/saya.ts — membaca cookie yang sama
export default defineEventHandler(async (event) => {
  const token = getCookie(event, 'sesi')
  if (!token) throw createError({ statusCode: 401, statusMessage: 'Belum masuk' })

  const pengguna = await dariToken(token)
  if (!pengguna) throw createError({ statusCode: 401, statusMessage: 'Sesi kedaluwarsa' })

  return { id: pengguna.id, nama: pengguna.nama, peran: pengguna.peran }
})`,
      explain: [
        '<code>httpOnly</code> membuat cookie tidak terbaca oleh JavaScript sehingga kegagalan XSS tidak langsung mencuri sesi.',
        '<code>sameSite: \'lax\'</code> melindungi dari pengiriman lintas situs pada permintaan sementara tetapi tetap mengizinkan navigasi biasa.',
        'Cookie kedaluwarsa ditangani dengan memeriksa token, bukan hanya mengandalkan <code>maxAge</code> — dua lapis pemeriksaan yang saling melengkapi.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Berbagi kode antara sisi server dan sisi klien</h3><p>Ada potongan logika yang dibutuhkan kedua sisi: pemformatan mata uang, validasi format surel, atau daftar status yang sama. Folder <code>shared/</code> menyediakan tempat untuk ini — berkas di dalamnya boleh diimpor oleh server route maupun halaman tanpa takut mengirim kode server ke klien atau sebaliknya.</p><table><thead><tr><th>Folder</th><th>Boleh diakses</th><th>Contoh isi</th></tr></thead><tbody><tr><td><code>shared/utils/</code></td><td>Server dan klien</td><td>Pemformatan, validasi, konstanta</td></tr><tr><td><code>server/utils/</code></td><td>Server saja</td><td>Akses DB, hash sandi, token</td></tr><tr><td><code>composables/</code></td><td>Klien dan server render</td><td>State reaktif, pemanggilan API</td></tr><tr><td><code>utils/</code> (modul)</td><td>Klien saja</td><td>Pemformatan tampilan</td></tr></tbody></table><p>Prinsip pemisahannya sederhana: <b>bila fungsi itu membutuhkan kunci, basis data, atau akses berkas, ia milik server</b>. Bila ia hanya memproses nilai yang sudah ada di tangan, ia boleh hidup di <code>shared/</code> dan dipakai bersama — menghemat duplikasi sekaligus memastikan kedua sisi selalu setuju tentang hasilnya.</p>'
    },
    {
      type: 'text',
      html: '<h3>Batasi laju dan lindungi endpoint dari penyalahgunaan</h3><p>Semua endpoint terbuka pada prinsipnya bisa dipanggil berkali-kali dalam hitungan detik — oleh bot, oleh skrip penyalahgunaan, atau oleh pengguna yang mengklik tombol berkali-kali karena tampilan tidak merespons. Batas laju menempatkan batas wajar pada jumlah permintaan per periode, sehingga pola penyalahgunaan berhenti sebelum menimbulkan biaya yang nyata.</p><table><thead><tr><th>Pendekatan</th><th>Penyimpanan</th><th>Cocok untuk</th></tr></thead><tbody><tr><td>Per kunci pada memori</td><td>Proses berjalan</td><td>Pengembangan dan satu instance</td></tr><tr><td>Per alamat IP</td><td>Redis / basis data</td><td>Produksi multi-instance</td></tr><tr><td>Per sesi pengguna</td><td>Redis / basis data</td><td>Endpoint mahal milik pengguna masuk</td></tr><tr><td>Token bucket</td><td>Redis</td><td>API publik dengan kuota berbeda tiap paket</td></tr></tbody></table><p>Praktik yang disarankan: <b>batasi endpoint yang mahal</b> — pencarian, pembuatan data, pengiriman surel — bukan seluruh URL tanpa terkecuali. Membatasi aset statis justru menghalangi pengunjung yang sah, sementara pola penyalahgunaan hampir selalu menyasar endpoint yang memicu pekerjaan besar di server.</p>'
    },
    {
      type: 'example',
      title: 'Batas laju sederhana per alamat IP',
      lang: 'typescript',
      output: false,
      code: `// server/utils/batas.ts — peta sederhana untuk satu instance
const catatan = new Map<string, { jumlah: number; jendela: number }>()

export function periksaBatas(kunci: string, batas = 60, detik = 60): boolean {
  const sekarang = Date.now()
  const entri = catatan.get(kunci)

  if (!entri || sekarang - entri.jendela > detik * 1000) {
    catatan.set(kunci, { jumlah: 1, jendela: sekarang })
    return true
  }

  if (entri.jumlah >= batas) return false
  entri.jumlah++
  return true
}

// server/middleware/batas.ts — hanya untuk endpoint, bukan aset statis
export default defineEventHandler((event) => {
  if (!event.path.startsWith('/api/')) return

  const ip = getRequestHeader(event, 'x-forwarded-for') || 'lokal'

  if (!periksaBatas(ip, 60, 60)) {
    throw createError({
      statusCode: 429,
      statusMessage: 'Terlalu banyak permintaan, coba lagi nanti',
    })
  }

  setResponseHeader(event, 'x-ratelimit-limit', '60')
  const tersisa = 60 - (catatan.get(ip)?.jumlah || 0)
  setResponseHeader(event, 'x-ratelimit-remaining', String(tersisa))
})`,
      explain: [
        'Pencatatan per jendela waktu membuat hitungan otomatis direset tanpa timer terpisah yang harus dikelola.',
        'Status <code>429</code> adalah kode standar untuk batas laju terlampaui sehingga klien bisa menjadwalkan percobaan ulang.',
        'Header <code>x-ratelimit-*</code> memberi tahu pemanggil sisa kuota sebelum mencapai batas — perilaku yang diharapkan dari klien API profesional.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: menempatkan kode pada lapisan server yang tepat',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  h3 { margin: 0 0 8px; font-size: 14px; }
  .grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
  .card { border: 1px solid #e2e8f0; border-radius: 8px; background: #fff; padding: 9px 10px; }
  .card h4 { margin: 0 0 4px; font-size: 12.5px; color: #334155; }
  .card .desc { font-size: 12px; color: #64748b; min-height: 32px; }
  .opts { display: flex; gap: 5px; flex-wrap: wrap; margin-top: 6px; }
  .opts button { border: 1px solid #cbd5e1; background: #fff; border-radius: 5px; padding: 4px 8px; font-size: 11.5px; cursor: pointer; color: #334155; font-weight: 700; }
  .opts button.pick { background: #2563eb; border-color: #2563eb; color: #fff; }
  .opts button.benar { background: #16a34a; border-color: #16a34a; color: #fff; }
  .opts button.salah { background: #dc2626; border-color: #dc2626; color: #fff; }
  .score { margin-top: 9px; font-size: 12.5px; background: #0f172a; color: #94a3b8; padding: 8px 10px; border-radius: 6px; }
  .score b { color: #38bdf8; }
  .foot { margin-top: 10px; font-size: 12px; background: #0f172a; color: #94a3b8; padding: 8px 10px; border-radius: 6px; }
  .foot b { color: #38bdf8; }
</style>
</head>
<body>
<h3>Pilih folder yang tepat untuk tiap potongan kode</h3>
<div class="grid" id="grid"></div>
<div class="score" id="score">Terjawab: <b>0 dari 6</b> · Benar: <b>0</b></div>
<div class="foot" id="foot">Sudah dicoba: <b>0 dari 6 tugas</b> — perhatikan mana yang menyentuh rahasia.</div>
<script>
  var tugas = [
    { t: 'Menghubungkan basis data Prisma', d: 'Dijalankan sekali, membutuhkan kunci koneksi.', jwb: 'server/plugins' },
    { t: 'Memeriksa header Origin', d: 'Berjalan untuk setiap permintaan masuk.', jwb: 'server/middleware' },
    { t: 'Membuat dan membandingkan hash sandi', d: 'Fungsi murni yang dipakai endpoint masuk.', jwb: 'server/utils' },
    { t: 'Memformat rupiah untuk tampilan', d: 'Nilai sudah di tangan, tidak butuh rahasia.', jwb: 'shared/utils' },
    { t: 'Menyimpan token JWT ke cookie', d: 'Menyentuh rahasia dan mengikuti permintaan.', jwb: 'server/api' },
    { t: 'Menghitung pajak dari total belanja', d: 'Aturan yang sama untuk klien dan server.', jwb: 'shared/utils' }
  ];
  var folder = ['server/plugins', 'server/middleware', 'server/utils', 'server/api', 'shared/utils'];
  var skor = { jawab: 0, benar: 0, unik: {} };

  function render() {
    var html = '';
    for (var i = 0; i < tugas.length; i++) {
      var t = tugas[i];
      html += '<div class="card"><h4>' + t.t + '</h4><div class="desc">' + t.d + '</div><div class="opts">';
      for (var j = 0; j < folder.length; j++) {
        var kelas = 'btn';
        if (t.pilih !== undefined) {
          if (folder[j] === t.jwb) kelas = 'benar';
          else if (folder[j] === t.pilih) kelas = 'salah';
        }
        html += '<button class="' + kelas + '" data-i="' + i + '" data-j="' + j + '"' +
                (t.pilih !== undefined ? ' disabled' : '') + '>' + folder[j] + '</button>';
      }
      html += '</div></div>';
    }
    document.getElementById('grid').innerHTML = html;
    var btns = document.querySelectorAll('.opts button');
    for (var k = 0; k < btns.length; k++) btns[k].onclick = pilih;
    document.getElementById('score').innerHTML =
      'Terjawab: <b>' + skor.jawab + ' dari ' + tugas.length + '</b> · Benar: <b>' + skor.benar + '</b>';
    document.getElementById('foot').innerHTML =
      'Sudah dicoba: <b>' + skor.jawab + ' dari ' + tugas.length + ' tugas</b> — perhatikan mana yang menyentuh rahasia.';
  }

  function pilih(e) {
    var i = +e.target.getAttribute('data-i');
    var j = +e.target.getAttribute('data-j');
    if (tugas[i].pilih !== undefined) return;
    tugas[i].pilih = folder[j];
    var kunci = i;
    if (!skor.unik[kunci]) {
      skor.unik[kunci] = true;
      skor.jawab++;
      if (folder[j] === tugas[i].jwb) skor.benar++;
    }
    render();
  }

  render();
</script>
</body>
</html>`,
      hint: 'Jawab keenam tugas lalu perhatikan mana yang benar — kunci utamanya: yang menyentuh rahasia tidak boleh hidup di shared/utils.'
    },
    {
      type: 'tip',
      title: 'Menjaga lapisan server tetap terbaca',
      text: '<p>Berkas pada <code>server/</code> cenderung tumbuh cepat karena semua orang tahu di mana menaruhnya. Kebiasaan yang membantu: <b>satu berkas berisi satu keputusan</b>. Middleware hanya memeriksa, plugin hanya menyiapkan, handler hanya memproses. Bila sebuah berkas mulai melakukan ketiganya, saatnya dipecah — biaya memecah jauh lebih kecil daripada biaya menelusuri berkas yang berisi semua hal.</p><p>Satu pemeriksaan sebelum commit: pastikan tidak ada nilai rahasia yang tertulis langsung di berkas. Cari pola seperti <code>sk-*</code>, <code>password =</code>, atau string panjang acak; bila ada, pindahkan ke <code>runtimeConfig</code> dan ganti dengan variabel lingkungan.</p>'
    },
    {
      type: 'warn',
      title: 'Empat kesalahan keamanan pada lapisan server',
      text: '<ul><li><b>Menaruh rahasia pada <code>public</code>.</b> Nilai di <code>public</code> ikut terkirim ke klien dan bisa dibaca siapa pun dari berkas JavaScript; ini kesalahan paling mahal dan paling sering terjadi.</li><li><b>Middleware yang terlalu berat.</b> Pemeriksaan yang mahal pada setiap permintaan termasuk aset statis mengubah trafik biasa menjadi beban penuh pada server.</li><li><b>Cookie tanpa <code>httpOnly</code>.</b> Token yang bisa dibaca skrip langsung hilang nilainya begitu ada satu kerentanan XSS pada halaman mana pun.</li><li><b>Plugin yang tidak idempoten.</b> Pada lingkungan serverless, plugin berjalan ulang; koneksi ganda atau pendaftaran rangkap menghasilkan perilaku yang hanya muncul di produksi.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['server/middleware', 'Folder berisi middleware yang berjalan sebelum setiap permintaan server, tanpa terikat URL tertentu.'],
        ['server/plugins', 'Folder berisi kode inisialisasi yang dijalankan sekali saat server Nitro mulai bekerja.'],
        ['server/utils', 'Folder berisi fungsi bersama yang hanya boleh dipakai sisi server, seperti akses basis data dan hash sandi.'],
        ['shared/', 'Folder yang bisa diimpor baik sisi server maupun sisi klien untuk kode yang tidak membutuhkan rahasia.'],
        ['defineNitroPlugin', 'Pembungkus untuk plugin Nitro yang menerima konteks server saat proses dimulai.'],
        ['runtimeConfig', 'Konfigurasi yang bisa dibaca saat runtime, terbagi menjadi bagian <code>public</code> dan bagian rahasia.'],
        ['Variabel NUXT_', 'Aturan penamaan lingkungan: awalan <code>NUXT_</code>, lalu nama kunci dalam huruf besar dipisah garis bawah.'],
        ['httpOnly', 'Atribut cookie yang melarang JavaScript membacanya sehingga token aman dari pencurian lewat XSS.'],
        ['SameSite', 'Atribut cookie yang mengatur kapan browser mengirim cookie pada permintaan lintas situs.'],
        ['Idempoten', 'Sifat operasi yang aman dijalankan berulang tanpa mengubah hasil — syarat wajib plugin pada lingkungan serverless.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat <code>server/middleware/</code> yang mencatat metode, path, status, dan durasi tiap permintaan; lalu periksa keluarannya saat menelusuri aplikasi.</li><li>Tambahkan plugin yang menyiapkan koneksi basis data, lalu buktikan koneksi itu hanya dibuat sekali meski beberapa endpoint dipanggil.</li><li>Pindahkan fungsi hash sandi ke <code>server/utils/</code> dan panggilnya dari endpoint masuk; pastikan berkas itu tidak muncul pada bundle klien.</li><li>Isi <code>runtimeConfig</code> dengan kunci rahasia dan kunci publik, lalu uji dengan variabel lingkungan <code>NUXT_</code> yang sesuai.</li><li><b>Checkpoint:</b> kamu bisa menempatkan kode pada lapisan server yang tepat, mengatur runtime config beserta variabel lingkungan, mengelola cookie dengan atribut aman, serta menjaga rahasia tetap di sisi server tanpa melihat catatan.</li></ol>'
    }
  ],
  recap: [
    'Server dibagi empat lapisan: <b>plugin</b> sekali di awal, <b>middleware</b> tiap permintaan, <b>handler</b> per URL, dan <b>utilitas</b> kapan pun dipanggil.',
    'Kode yang tidak menyentuh rahasia boleh hidup di <b><code>shared/</code></b> sehingga server dan klien memakai aturan yang sama.',
    '<b><code>runtimeConfig</code></b> memisahkan nilai publik dari rahasia; yang rahasia diisi lewat variabel lingkungan berawalan <code>NUXT_</code>.',
    'Cookie sesi memakai <code>httpOnly</code>, <code>secure</code>, dan <code>sameSite</code> — dan pemeriksaan token tetap dilakukan di server, bukan di klien.'
  ]
});
