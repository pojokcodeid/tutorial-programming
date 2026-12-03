/* ============================================================
   Pelajaran Nuxt — 21: Autentikasi Berbasis Sesi
   (Roadmap Level 7 — bab Autentikasi)
   ============================================================ */
'use strict';

window.NUXT_LESSONS = window.NUXT_LESSONS || [];

window.NUXT_LESSONS.push({
  id: 'autentikasi-session',
  title: 'Autentikasi Berbasis Sesi',
  chapter: 'Autentikasi',
  duration: '24 menit',
  intro: [
    'Ketika pengguna menekan tombol masuk, sesuatu harus terjadi yang membuat kunjungan berikutnya dianggap sah tanpa perlu mengetik sandi lagi. Pendekatan tertua dan masih paling dapat dipercaya untuk ini adalah <b>sesi</b>: server mengeluarkan token acak, menyimpan bukti bahwa token itu sah, lalu mengirimnya sebagai cookie yang otomatis ikut pada setiap permintaan berikutnya.',
    '<b>Sesi berbeda mendasar dari JWT.</b> Dalam sesi, kebenaran berada di server — ia yang memutuskan apakah token masih berlaku, sehingga logout benar-benar mencabut akses. Dalam JWT, kebenaran ikut terbawa di dalam token sehingga logout hanya bisa membuang token di sisi klien. Untuk aplikasi yang membutuhkan pencabutan segera, sesi adalah pilihan yang lebih jujur.',
    'Pelajaran ini membedah alur lengkap dari verifikasi sandi hingga cookie httpOnly, endpoint masuk dan keluar, pembacaan sesi pada setiap permintaan, proteksi halaman dengan middleware, hingga pertahanan tambahan seperti masa kedaluwarsa dan pemeriksaan perangkat.'
  ],
  objectives: [
    'Menjelaskan alur login sampai cookie sesi terkirim beserta alasan tiap keputusan',
    'Membuat endpoint masuk, keluar, dan <code>/api/saya</code> dengan verifikasi yang benar',
    'Membaca sesi di server route dan middleware untuk melindungi halaman anggota',
    'Menerapkan masa kedaluwarsa, logout yang tuntas, dan pencegahan pengiriman ulang'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Alur login dari ketik sandi sampai halaman terbuka</h3><p>Setiap langkah dalam alur ini punya alasan keamanan. Memahami urutannya membuat keputusan berikutnya menjadi jelas: mengapa hash memakai garam, mengapa cookie ditandai <code>httpOnly</code>, dan mengapa token harus memiliki masa berlaku.</p><figure class="fig"><svg viewBox="0 0 640 260" width="100%" role="img" aria-label="Diagram alur autentikasi berbasis sesi dari pengguna sampai halaman terproteksi"><defs><marker id="u-arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 z" fill="#2563eb"/></marker></defs><rect x="14" y="20" width="132" height="52" rx="7" class="u-box"/><text x="80" y="42" text-anchor="middle" class="u-title">Pengguna</text><text x="80" y="59" text-anchor="middle" class="u-lbl">email + sandi</text><line x1="146" y1="46" x2="192" y2="46" class="u-line" marker-end="url(#u-arrow)"/><rect x="196" y="14" width="146" height="64" rx="7" class="u-box"/><text x="269" y="36" text-anchor="middle" class="u-title">POST /api/masuk</text><text x="269" y="54" text-anchor="middle" class="u-lbl">readBody + cari user</text><text x="269" y="70" text-anchor="middle" class="u-lbl">cocokkan hash</text><line x1="342" y1="46" x2="388" y2="46" class="u-line" marker-end="url(#u-arrow)"/><rect x="392" y="20" width="126" height="52" rx="7" class="u-hl"/><text x="455" y="42" text-anchor="middle" class="u-title">Buat token</text><text x="455" y="59" text-anchor="middle" class="u-lbl">simpan sesi DB</text><line x1="455" y1="72" x2="455" y2="110" class="u-line" marker-end="url(#u-arrow)"/><rect x="380" y="114" width="150" height="56" rx="7" class="u-box"/><text x="455" y="136" text-anchor="middle" class="u-title">setCookie</text><text x="455" y="154" text-anchor="middle" class="u-lbl">httpOnly · secure</text><line x1="380" y1="142" x2="334" y2="142" class="u-line" marker-end="url(#u-arrow)"/><rect x="188" y="114" width="140" height="56" rx="7" class="u-box"/><text x="258" y="136" text-anchor="middle" class="u-title">Respons 200</text><text x="258" y="154" text-anchor="middle" class="u-lbl">cookie terkirim</text><line x1="258" y1="170" x2="258" y2="204" class="u-line" marker-end="url(#u-arrow)"/><rect x="188" y="208" width="286" height="44" rx="7" class="u-dash"/><text x="331" y="226" text-anchor="middle" class="u-title">Permintaan berikutnya</text><text x="331" y="243" text-anchor="middle" class="u-lbl">cookie otomatis ikut → GET /api/saya</text><rect x="500" y="114" width="126" height="56" rx="7" class="u-box"/><text x="563" y="136" text-anchor="middle" class="u-title">Middleware</text><text x="563" y="154" text-anchor="middle" class="u-lbl">tolak bila kosong</text><line x1="500" y1="142" x2="470" y2="142" class="u-line" marker-end="url(#u-arrow)"/></svg><figcaption>Alur sesi: verifikasi, penerbitan token, cookie httpOnly, lalu pemeriksaan pada setiap permintaan berikutnya.</figcaption></figure>'
    },
    {
      type: 'example',
      title: 'Endpoint masuk: verifikasi, penerbitan, cookie',
      lang: 'typescript',
      output: false,
      code: `// server/api/masuk.ts
export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  if (!body?.email || !body?.sandi) {
    throw createError({ statusCode: 400, statusMessage: 'Email dan sandi wajib diisi' })
  }

  const pengguna = await db.pengguna.findUnique({ where: { email: body.email } })

  // pesan sama untuk kasus email tidak ada dan sandi salah —
  // agar penyerang tidak bisa menebak daftar email yang terdaftar
  if (!pengguna || !cocokkanSandi(body.sandi, pengguna.sandiHash)) {
    throw createError({ statusCode: 401, statusMessage: 'Email atau sandi salah' })
  }

  // token acak; hanya hash-nya yang disimpan
  const token = randomBytes(32).toString('hex')
  await db.sesi.create({
    data: {
      tokenHash: sha256(token),
      penggunaId: pengguna.id,
      kedaluwarsa: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7),
      dibuatDari: getRequestHeader(event, 'user-agent') || 'tidak diketahui',
    },
  })

  setCookie(event, 'sesi', token, {
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  })

  return { nama: pengguna.nama }
})`,
      explain: [
        'Pesan error yang sama pada dua kegagalan berbeda mencegah penyerang membangun daftar email yang terdaftar melalui perbedaan respons.',
        'Yang disimpan adalah <b>hash</b> token, bukan token itu sendiri — kebocoran basis data tidak langsung memberi akses penuh.',
        'Cookie <code>httpOnly</code> menyembunyikan token dari JavaScript sehingga satu kerentanan XSS tidak langsung mengambil alih sesi.'
      ]
    },
    {
      type: 'example',
      title: 'Membaca sesi dan melindungi halaman anggota',
      lang: 'typescript',
      output: false,
      code: `// server/utils/sesi.ts — dipakai endpoint maupun middleware
export async function dariSesi(event: any) {
  const token = getCookie(event, 'sesi')
  if (!token) return null

  const sesi = await db.sesi.findUnique({
    where: { tokenHash: sha256(token) },
    include: { pengguna: true },
  })

  if (!sesi) return null
  if (sesi.kedaluwarsa < new Date()) {
    // bersihkan agar tidak menumpuk di tabel
    await db.sesi.delete({ where: { id: sesi.id } })
    return null
  }
  return sesi.pengguna
}

// server/api/saya.ts — status sesi untuk halaman mana pun
export default defineEventHandler(async (event) => {
  const pengguna = await dariSesi(event)
  if (!pengguna) throw createError({ statusCode: 401, statusMessage: 'Belum masuk' })
  return { id: pengguna.id, nama: pengguna.nama, peran: pengguna.peran }
})

// middleware/auth.ts — penjaga halaman anggota
export default defineNuxtRouteMiddleware(async () => {
  try {
    await $fetch('/api/saya')
  } catch {
    return navigateTo({ path: '/masuk', query: { lanjut: useRoute().fullPath } })
  }
})`,
      explain: [
        'Satu fungsi <code>dariSesi</code> menjadi sumber kebenaran tunggal: endpoint dan middleware tidak perlu menulis ulang logika pemeriksaan.',
        'Sesi yang kedaluwarsa dihapus saat terbaca sehingga tabel sesi tidak perlahan tumbuh tanpa batas.',
        'Middleware yang memanggil endpoint memastikan pemeriksaan berjalan lewat jalur yang sama seperti halaman lain — tidak ada jalur khusus yang terlupa.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Mengapa sandi tidak pernah disimpan apa adanya</h3><p>Bila basis data dibocorkan, seluruh sandi pengguna ikut bocor bila disimpan apa adanya. Karena itu sandi disimpan sebagai hasil fungsi satu arah yang dilengkapi garam acak per pengguna. Fungsi ini mudah dihitung ke arah depan tetapi praktis mustahil dibalik, dan garam memastikan dua pengguna dengan sandi sama menghasilkan hash yang berbeda.</p><table><thead><tr><th>Metode</th><th>Karakteristik</th><th>Status</th></tr></thead><tbody><tr><td><code>md5</code> / <code>sha1</code></td><td>Sangat cepat, sudah punah</td><td>Jangan dipakai</td></tr><tr><td><code>bcrypt</code></td><td>Cepat, tersedia luas, memakai garam bawaan</td><td>Baik</td></tr><tr><td><code>scrypt</code></td><td>Lambat secara sengaja, bawaan Node</td><td>Baik</td></tr><tr><td><code>argon2</code></td><td>Paling tahan terhadap perangkat keras khusus</td><td>Terbaik bila tersedia</td></tr></tbody></table><p>Prinsip yang perlu dipegang: <b>sandinya harus lambat untuk ditebak, bukan cepat untuk diverifikasi</b>. Setiap milidetik yang ditambahkan ke waktu hash menambah biaya bagi penyerang yang mencoba jutaan tebakan, sementara bagi pengguna satu kali masuk, perbedaannya tidak terasa.</p>'
    },
    {
      type: 'example',
      title: 'Membandingkan penyimpanan sandi yang benar dan salah',
      lang: 'typescript',
      output: false,
      code: `// ❌ SALAH — sandi terbaca, sekali bocor langsung seluruh akun
await db.pengguna.create({
  data: { email: 'budi@contoh.com', sandi: 'rahasia123' },
})

// ❌ SALAH — hash cepat tanpa garam memungkinkan tabel rainbow
data: { sandi: sha256('rahasia123') }

// ✅ BENAR — scrypt bawaan Node, garam acak per pengguna
import { scryptSync, randomBytes, timingSafeEqual } from 'node:crypto'

export function hashSandi(sandi: string) {
  const garam = randomBytes(16).toString('hex')
  const hasil = scryptSync(sandi, garam, 64).toString('hex')
  return garam + ':' + hasil
}

export function cocokkanSandi(sandi: string, tersimpan: string) {
  const [garam, hash] = tersimpan.split(':')
  const uji = scryptSync(sandi, garam, 64)
  const asli = Buffer.from(hash, 'hex')
  // perbandingan berdurasi tetap agar waktu tidak membocorkan isi
  return uji.length === asli.length && timingSafeEqual(uji, asli)
}`,
      explain: [
        'Garam disertakan di dalam string tersimpan sehingga verifikasi bisa mengambilnya kembali tanpa kolom tambahan.',
        '<code>timingSafeEqual</code> memastikan waktu perbandingan tidak berubah walau hanya berbeda pada karakter pertama.',
        'Fungsi hash dipisah dari endpoint agar bisa diuji langsung tanpa harus melalui permintaan HTTP terlebih dahulu.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Logout yang benar-benar mencabut akses</h3><p>Logout hanya membuang cookie di klien adalah ilusi keamanan — token masih sah dan siapa pun yang sempat menyalinnya tetap bisa memakainya. Logout yang benar menghapus <b>catatan sesi di server</b>, sehingga token yang sama langsung menjadi tidak berlaku pada permintaan berikutnya, apa pun yang terjadi di sisi klien.</p><table><thead><tr><th>Tindakan</th><th>Hanya klien</th><th>Klien + server</th></tr></thead><tbody><tr><td>Cookie terhapus</td><td>Ya</td><td>Ya</td></tr><tr><td>Token tidak berlaku lagi</td><td>Tidak</td><td>Ya</td></tr><tr><td>Aman dari token yang tersalin</td><td>Tidak</td><td>Ya</td></tr><tr><td>Sesi lain ikut tercabut</td><td>Tidak</td><td>Bisa, bila diminta</td></tr></tbody></table><p>Ada dua varian logout yang layak disediakan: <b>keluar dari perangkat ini</b> yang menghapus satu sesi, dan <b>keluar dari seluruh perangkat</b> yang menghapus semua sesi pengguna. Varian kedua sangat berguna setelah pengguna mencurigai ada perangkat yang tidak dikenali pada akunnya.</p>'
    },
    {
      type: 'example',
      title: 'Logout tuntas dan pencabutan seluruh sesi',
      lang: 'typescript',
      output: false,
      code: `// server/api/keluar.ts — cabut sesi di server, bukan hanya cookie
export default defineEventHandler(async (event) => {
  const token = getCookie(event, 'sesi')
  if (token) {
    // hapus catatan sesi: token langsung menjadi tidak berlaku
    await db.sesi.deleteMany({ where: { tokenHash: sha256(token) } })
  }

  deleteCookie(event, 'sesi', { path: '/' })
  return { ok: true }
})

// server/api/keluar-semua.ts — untuk kecurigaan perangkat asing
export default defineEventHandler(async (event) => {
  const pengguna = await dariSesi(event)
  if (!pengguna) throw createError({ statusCode: 401, statusMessage: 'Belum masuk' })

  await db.sesi.deleteMany({ where: { penggunaId: pengguna.id } })
  deleteCookie(event, 'sesi', { path: '/' })

  return { ok: true, terhapus: 'seluruh sesi' }
})

// app/components/AkunSaya.vue — memakai keduanya dari halaman
<script setup lang="ts">
async function keluar() {
  await $fetch('/api/keluar', { method: 'POST' })
  clearNuxtData()
  await navigateTo('/masuk', { replace: true })
}
</script>`,
      explain: [
        'Menghapus baris sesi membuat token yang sempat tersalin kehilangan nilai seketika — perbedaan mendasar dari logout klien saja.',
        'Opsi <code>keluar-semua</code> memberi pengguna kendali saat mencurigai akses yang tidak sah pada akunnya.',
        '<code>clearNuxtData</code> membuang seluruh data yang sudah dimuat agar pengguna berikutnya tidak melihat sisa data pengguna sebelumnya.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: menelusuri status sesi di setiap langkah',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  h3 { margin: 0 0 8px; font-size: 14px; }
  .bar { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 8px; }
  .bar button { border: 1px solid #cbd5e1; background: #fff; border-radius: 6px; padding: 6px 11px; font-size: 12.5px; font-weight: 700; cursor: pointer; color: #334155; }
  .bar button.on { background: #2563eb; border-color: #2563eb; color: #fff; }
  .bar button:disabled { opacity: .45; cursor: not-allowed; }
  .panel { display: flex; gap: 10px; }
  .col { flex: 1; background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; }
  .lbl { font-size: 10.5px; font-weight: 700; text-transform: uppercase; letter-spacing: .05em; color: #64748b; margin-bottom: 6px; }
  .kv { font-family: ui-monospace, monospace; font-size: 12px; line-height: 1.8; color: #334155; }
  .kv .on { color: #16a34a; font-weight: 700; }
  .kv .off { color: #dc2626; font-weight: 700; }
  .log { font-family: ui-monospace, monospace; font-size: 11.5px; line-height: 1.7; color: #475569; min-height: 120px; }
  .log .ok { color: #16a34a; }
  .log .bad { color: #dc2626; }
  .foot { margin-top: 10px; font-size: 12px; background: #0f172a; color: #94a3b8; padding: 8px 10px; border-radius: 6px; }
  .foot b { color: #38bdf8; }
</style>
</head>
<body>
<h3>Jalankan alur sesi dan perhatikan status cookie serta pemeriksaan server</h3>
<div class="bar">
  <button id="b1">1. POST /api/masuk</button>
  <button id="b2">2. GET /api/saya</button>
  <button id="b3">3. Buka /dasbor</button>
  <button id="b4">4. POST /api/keluar</button>
  <button id="b5">5. GET /api/saya lagi</button>
</div>
<div class="panel">
  <div class="col">
    <div class="lbl">Cookie sesi (klien)</div>
    <div class="kv" id="cookie">tidak ada</div>
    <div class="lbl" style="margin-top:8px">Catatan sesi (server)</div>
    <div class="kv" id="db">0 baris</div>
  </div>
  <div class="col">
    <div class="lbl">Log permintaan</div>
    <div class="log" id="log">Belum ada permintaan.</div>
  </div>
</div>
<div class="foot" id="foot">Sudah dicoba: <b>0 dari 5 langkah</b> — jalankan berurutan, lalu ulangi langkah 2 setelah logout.</div>
<script>
  var punya = false, adaSesi = false, n = 0;
  var langkah = [
    function () {
      punya = true; adaSesi = true; n++;
      return ['ok', '200 OK · set-cookie: sesi=…; HttpOnly; Secure; SameSite=Lax'];
    },
    function () {
      if (!adaSesi) return ['bad', '401 Unauthorized — cookie tidak ada'];
      return ['ok', '200 OK · { nama: \'Budi\', peran: \'user\' }'];
    },
    function () {
      if (!adaSesi) return ['bad', 'middleware → navigateTo /masuk (belum masuk)'];
      return ['ok', 'middleware lolos → /dasbor dirender'];
    },
    function () {
      if (!adaSesi) return ['bad', '401 — tidak ada sesi untuk dicabut'];
      adaSesi = false; punya = false;
      return ['ok', '200 OK · sesi dihapus dari DB · cookie dibersihkan'];
    },
    function () {
      if (!adaSesi) return ['ok', '401 Unauthorized — token sudah tidak berlaku di server'];
      return ['ok', '200 OK · masih masuk'];
    }
  ];

  function render(i) {
    var r = langkah[i]();
    document.getElementById('cookie').innerHTML = punya
      ? 'sesi=<span class="on">a9f3…c71</span> · HttpOnly · Secure'
      : '<span class="off">tidak ada</span>';
    document.getElementById('db').innerHTML = adaSesi
      ? '<span class="on">1 baris</span> · kedaluwarsa 7 hari'
      : '<span class="off">0 baris</span>';
    var log = document.getElementById('log');
    if (log.textContent === 'Belum ada permintaan.') log.innerHTML = '';
    log.innerHTML += '<div class="' + r[0] + '">[' + (i + 1) + '] ' + r[1] + '</div>';
    n = document.querySelectorAll('.log div').length;
    document.getElementById('foot').innerHTML =
      'Sudah dicoba: <b>' + n + ' dari 5 langkah</b> — jalankan berurutan, lalu ulangi langkah 2 setelah logout.';
    var ids = ['b1','b2','b3','b4','b5'];
    for (var k = 0; k < ids.length; k++) {
      document.getElementById(ids[k]).className = (k === i ? 'on' : '');
    }
  }

  for (var i = 0; i < 5; i++) {
    (function (idx) {
      document.getElementById('b' + (idx + 1)).onclick = function () { render(idx); };
    })(i);
  }
</script>
</body>
</html>`,
      hint: 'Jalankan lima langkah berurutan, lalu ulangi langkah 2 — perhatikan bagaimana server menolak token yang sudah dicabut meski cookie-nya masih ada.'
    },
    {
      type: 'tip',
      title: 'Menguji autentikasi tanpa mengorbankan kecepatan',
      text: '<p>Autentikasi adalah area yang paling sering diuji dengan cara manual dan paling jarang diuji otomatis. Tiga pengujian yang layak ditulis lebih dulu: <b>masuk dengan sandi salah</b> harus 401, <b>halaman dasbor tanpa cookie</b> harus dialihkan, dan <b>logout lalu akses ulang</b> harus 401. Ketiganya menangkap regresi paling umum — perubahan pada middleware yang diam-diam membuka seluruh halaman anggota.</p><p>Kebiasaan yang membantu selama pengembangan: sediakan satu akun uji dan satu endpoint yang mencetak isi sesi. Melihat token, kedaluwarsa, dan peran secara langsung membuat diagnosis kegagalan jauh lebih cepat daripada menebak dari gejala.</p>'
    },
    {
      type: 'warn',
      title: 'Empat kesalahan autentikasi yang paling berbahaya',
      text: '<ul><li><b>Menyimpan sandi apa adanya atau dengan hash cepat.</b> Satu kebocoran basis data langsung membuka seluruh akun; gunakan scrypt, bcrypt, atau argon2 dengan garam per pengguna.</li><li><b>Logout hanya di sisi klien.</b> Token yang tidak dicabut dari server tetap sah siapa pun yang sempat menyalinnya, termasuk dari perangkat yang dicuri.</li><li><b>Pesan login yang membocorkan.</b> \"Email tidak terdaftar\" memberi tahu penyerang bahwa alamat itu pernah terdaftar — pesan yang sama untuk dua kasus kegagalan adalah pilihan yang benar.</li><li><b>Cookie tanpa masa kedaluwarsa.</b> Sesi yang tidak pernah habis berarti satu token yang bocor berlaku selamanya; setel <code>maxAge</code> dan kedaluwarsa pada catatan sesi.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['Sesi', 'Kondisi server yang mengenali pengguna dari token acak yang disimpan dan dikirim ulang sebagai cookie pada setiap permintaan.'],
        ['httpOnly', 'Atribut cookie yang melarang JavaScript membacanya sehingga token aman dari pencurian lewat XSS.'],
        ['SameSite', 'Atribut yang menentukan kapan browser mengirim cookie pada permintaan lintas situs; <code>lax</code> adalah pilihan umum.'],
        ['Hash sandi', 'Hasil fungsi satu arah dari sandi, dilengkapi garam acak agar identik dengan pengguna lain tidak terlihat.'],
        ['Garam', 'Nilai acak per entri yang dicampurkan ke hash sehingga dua sandi sama menghasilkan hash berbeda.'],
        ['Token sesi', 'String acak yang diubah menjadi hash sebelum disimpan; hanya hash-nya yang hidup di basis data.'],
        ['Kedaluwarsa sesi', 'Waktu batas validitas sebuah sesi; lewat dari itu token ditolak dan catatannya dihapus.'],
        ['dariSesi', 'Fungsi utilitas tunggal yang membaca cookie, memvalidasi ke basis data, dan mengembalikan pengguna atau null.'],
        ['Logout tuntas', 'Logout yang menghapus catatan sesi di server sehingga token yang tersalin langsung kehilangan nilai.'],
        ['Timing-safe comparison', 'Perbandingan yang durasinya tetap agar waktu respons tidak membocorkan isi hash yang dibandingkan.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat endpoint masuk yang menyimpan hash sandi dan menyetel cookie httpOnly; periksa di tab Application bahwa cookie tidak terbaca dari konsol.</li><li>Tulis <code>dariSesi</code> beserta endpoint <code>/api/saya</code>, lalu uji tiga kondisi: belum masuk, sudah masuk, dan sesi kedaluwarsa.</li><li>Pasang middleware yang mengalihkan ke <code>/masuk</code> dengan parameter <code>lanjut</code>, lalu buktikan pengguna kembali ke tujuan aslinya setelah berhasil masuk.</li><li>Buat logout yang menghapus sesi dari basis data; setelah itu, salin token lama dan buktikan server menolaknya.</li><li><b>Checkpoint:</b> kamu bisa menjelaskan alur sesi, menulis endpoint masuk dan keluar dengan benar, melindungi halaman lewat middleware, serta mencegah penyalahgunaan token tanpa melihat catatan.</li></ol>'
    }
  ],
  recap: [
    'Alur sesi: verifikasi sandi → bukti sesi disimpan sebagai <b>hash</b> → token acak dikirim sebagai cookie <code>httpOnly</code> → divalidasi pada setiap permintaan.',
    'Sandi disimpan dengan <b>scrypt, bcrypt, atau argon2</b> plus garam per pengguna; hash cepat tanpa garam sudah tidak layak dipakai.',
    'Satu fungsi <code>dariSesi</code> menjadi sumber kebenaran untuk endpoint dan middleware sehingga tidak ada jalur pemeriksaan yang terlupa.',
    '<b>Logout yang benar menghapus sesi di server</b>, bukan hanya cookie — inilah perbedaan mendasar antara sesi dan token yang sepenuhnya mandiri.'
  ]
});
