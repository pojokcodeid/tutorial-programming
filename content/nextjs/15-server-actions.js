/* ============================================================
   Pelajaran Next.js — 15: Server Actions Lengkap & Keamanannya
   ============================================================ */
'use strict';

window.NEXTJS_LESSONS = window.NEXTJS_LESSONS || [];

window.NEXTJS_LESSONS.push({
  id: 'server-actions',
  title: 'Server Actions Lengkap & Keamanannya',
  chapter: 'Backend',
  duration: '16 menit',
  intro: [
    'Bayangkan kamu memesan katering. Cara lama: telpon ke nomor khusus (endpoint), sebutkan pesanan, lalu menunggu orang di ujung sana mengangkat. <b>Server Action menghapus nomor itu</b> — kamu menulis fungsi biasa di server, lalu memanggilnya langsung dari form atau tombol di halaman, seolah-olah kamu memanggil fungsi di dalam aplikasi sendiri.',
    'Rahasianya sederhana: beri tanda <code>"use server"</code> di atas file action, lalu pasang fungsi itu sebagai <code>action</code> pada elemen <code>&lt;form&gt;</code> atau lewat hook <code>useActionState</code>. Next.js mengubahnya menjadi panggilan internal lewat POST yang sudah dilindungi pemeriksaan origin, jadi kamu mendapat otomatisasi sekaligus pertahanan CSRF tanpa menulisnya sendiri.',
    'Di pelajaran ini kamu akan menulis action lengkap: membaca <code>FormData</code>, memvalidasi dengan Zod, menangani error dan state pending, menjalankan <code>redirect</code> serta revalidation, membandingkan Server Action dengan Route Handler, dan yang paling penting — mengamankannya dengan otorisasi, pemeriksaan origin, dan asumsi bahwa semua input dari client adalah musuh.'
  ],
  objectives: [
    'Menulis Server Action dengan <code>"use server"</code>, membaca <code>FormData</code>, lalu menghubungkannya ke form dan <code>useActionState</code> beserta state pending-nya',
    'Membandingkan Server Action dengan Route Handler serta memilih yang paling tepat untuk tiap kebutuhan',
    'Menambahkan validasi Zod, penanganan error, <code>redirect</code>, dan revalidation setelah mutasi berhasil',
    'Mengamankan action lewat otorisasi di server, pemeriksaan origin terhadap CSRF, dan asumsi seluruh input client tidak tepercaya'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Anatomi satu Server Action</h3><p>Server Action adalah fungsi asinkron yang berjalan di server namun boleh dipanggil dari client. Tanda <code>"use server"</code> menandai bahwa seluruh ekspor file itu adalah action. Setiap kali kamu memanggilnya dari browser, Next.js mengirim POST internal berisi identifier action plus argumennya, lalu mengirim balik hasil yang serializable ke <code>useActionState</code>.</p><table><thead><tr><th>Tahap</th><th>Yang terjadi</th><th>Yang kamu lihat di UI</th></tr></thead><tbody><tr><td>1. Panggilan</td><td>Form disubmit atau tombol diklik, action dipanggil</td><td>Tombol langsung nonaktif</td></tr><tr><td>2. Pending</td><td>Request menuju server sedang berjalan</td><td><code>pending = true</code>, label berubah &quot;Menyimpan...&quot;</td></tr><tr><td>3. Server</td><td>Baca FormData, validasi, otorisasi, mutasi database</td><td>Tetap menunggu, tidak ada request tambahan</td></tr><tr><td>4. Response</td><td>State baru dikembalikan atau error dilempar</td><td>Pesan error, lalu redirect, atau masuk <code>error.tsx</code></td></tr></tbody></table><p>Sejak Next.js 14 Server Action sudah stabil tanpa flag experimental, dan di Next.js 15/16 menjadi cara baku untuk mutasi data dari UI. Sebelum ada action, kamu menulis Route Handler hanya untuk mengubah satu baris database — sekarang cukup satu fungsi.</p>'
    },
    {
      type: 'example',
      title: 'Server Action: validasi, simpan, revalidate, redirect',
      lang: 'typescript',
      output: false,
      code: `// app/actions/product.ts — baris pertama wajib "use server"
'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';

const CreateSchema = z.object({
  name: z.string().min(2, 'Nama minimal 2 karakter'),
  price: z.coerce.number().positive('Harga harus lebih dari 0')
});

export type CreateState =
  | { error: string; fieldErrors?: Record<string, string[]> }
  | { ok: true; id: string }
  | null;

export async function createProduct(
  _prev: CreateState,
  formData: FormData
): Promise<CreateState> {
  const parsed = CreateSchema.safeParse({
    name: formData.get('name'),
    price: formData.get('price')
  });

  if (!parsed.success) {
    return {
      error: 'VALIDATION_ERROR',
      fieldErrors: parsed.error.flatten().fieldErrors
    };
  }

  const product = await prisma.product.create({ data: parsed.data });

  revalidatePath('/products');          // buang cache daftar produk
  redirect('/products/' + product.id);  // pindah halaman setelah sukses
}`,
      explain: [
        '<code>"use server"</code> berada di baris pertama file sehingga semua fungsi ekspor di dalamnya menjadi action — cukup satu deklarasi untuk banyak aksi sekaligus.',
        'Fungsi menerima <code>prev</code> dan <code>formData</code>, lalu mengembalikan state serializable; bentuk inilah yang diterima <code>useActionState</code> di client.',
        '<code>safeParse</code> dipakai alih-alih <code>parse</code> supaya kegagalan validasi berupa data yang bisa ditampilkan per field, bukan exception yang menghancurkan UI.',
        '<code>redirect</code> bekerja dengan melempar error khusus, jadi jangan pernah menaruhnya di dalam blok <code>try/catch</code> — tangkapannya akan menelannya diam-diam.'
      ]
    },
    {
      type: 'example',
      title: 'Client: useActionState, pending, dan error per field',
      lang: 'tsx',
      output: false,
      code: `// app/products/new/page.tsx
'use client';

import { useActionState } from 'react';
import { createProduct, type CreateState } from '@/app/actions/product';

const initialState: CreateState = null;

export default function NewProductPage() {
  const [state, formAction, pending] = useActionState(
    createProduct,
    initialState
  );

  return (
    <form action={formAction}>
      <label>
        Nama produk
        <input name="name" defaultValue="Laptop Gaming" />
      </label>
      {state && state.error === 'VALIDATION_ERROR' && state.fieldErrors?.name && (
        <p role="alert">{state.fieldErrors.name[0]}</p>
      )}

      <label>
        Harga
        <input name="price" inputMode="decimal" />
      </label>

      <button type="submit" disabled={pending}>
        {pending ? 'Menyimpan...' : 'Simpan produk'}
      </button>
    </form>
  );
}`,
      explain: [
        '<code>useActionState</code> mengembalikan tiga nilai: state hasil dari action, <code>formAction</code> yang dipasang ke form, dan <code>pending</code> yang menandai request masih berjalan.',
        'Karena komponen ini butuh state, ia wajib Client Component dengan <code>"use client"</code> — tetapi logika bisnisnya tetap hidup di server melalui action yang dipanggil.',
        'Pesan error ditampilkan tepat di bawah input bermasalah memakai <code>role="alert"</code>, sehingga pembaca layar ikut mengumumkannya.',
        'Saat <code>pending</code> true, tombol dinonaktifkan; inilah pertahanan pertama dari submit ganda yang bisa membuat data kembar.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Server Action vs Route Handler: kapan pakai mana</h3><p>Keduanya berjalan di server dan boleh menyentuh database, tetapi melayani kebutuhan berbeda. Server Action adalah jalur privat antara UI aplikasimu sendiri dengan server; Route Handler adalah jalur publik berupa HTTP eksplisit yang bisa dipanggil siapa saja.</p><table><thead><tr><th>Aspek</th><th>Server Action</th><th>Route Handler</th></tr></thead><tbody><tr><td>Penulisan</td><td>Fungsi dengan <code>"use server"</code></td><td><code>route.ts</code> dengan ekspor <code>GET</code>/<code>POST</code></td></tr><tr><td>Pemanggilan</td><td><code>&lt;form action&gt;</code>, <code>useActionState</code>, pemanggilan langsung</td><td><code>fetch</code>, axios, curl, webhook</td></tr><tr><td>Transport</td><td>RPC internal Next.js (POST tersembunyi)</td><td>HTTP eksplisit dengan URL dan method</td></tr><tr><td>Cocok untuk</td><td>Mutasi dari UI aplikasi sendiri</td><td>API publik, webhook, integrasi pihak ketiga</td></tr><tr><td>Hasil</td><td>State serializable ke client</td><td><code>Response</code> (status, headers, body)</td></tr><tr><td>Proteksi CSRF</td><td>Pemeriksaan origin bawaan Next.js</td><td>Tanggung jawab kamu</td></tr><tr><td>Cache</td><td>Selalu dinamis</td><td><code>GET</code> boleh di-cache</td></tr></tbody></table><p>Aturan praktisnya: kalau pemanggilnya adalah halamanmu sendiri, pakai Server Action; kalau ada pihak lain yang harus memanggil (aplikasi mobile, Zapier, pembayaran), pakai Route Handler.</p>'
    },
    {
      type: 'example',
      title: 'Mengamankan action: otorisasi, origin, dan input client',
      lang: 'typescript',
      output: false,
      code: `// app/actions/admin.ts — tiga lapis pertahanan sebelum menyentuh data
'use server';

import { headers } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function deleteProduct(formData: FormData) {
  // 1) otorisasi: siapa yang berhak memanggil action ini?
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') {
    throw new Error('FORBIDDEN');
  }

  // 2) CSRF: pastikan request berasal dari origin kita sendiri
  const h = await headers();
  const origin = h.get('origin');
  const host = h.get('host');
  if (origin && new URL(origin).host !== host) {
    throw new Error('BAD_ORIGIN');
  }

  // 3) jangan percaya input client: cek dulu ke database
  const id = String(formData.get('id') ?? '');
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) {
    throw new Error('NOT_FOUND');
  }

  await prisma.product.delete({ where: { id } });
  revalidatePath('/products');
}`,
      explain: [
        'Otorisasi selalu pertama: meski action disembunyikan dari client, endpoint-nya tetap bisa dipanggil manual, jadi server wajib memeriksa sesi dan role sendiri.',
        'Pemeriksaan origin menutup CSRF; Next.js juga melakukan pemeriksaan serupa secara bawaan untuk Server Action, tetapi menambah sendiri membuat kebijakanmu eksplisit.',
        'Input client dipakai sebagai petunjuk, bukan kebenaran — id dibaca ulang dari database sebelum dihapus, sehingga id palsu tidak pernah menyentuh perintah hapus.',
        'Error yang dilempar di sini ditangkap <code>error.tsx</code>; jangan menampilkan pesan teknis mentah ke pengguna, cukup tulis detailnya ke log server.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Komposisi, concurrent mutations, dan revalidation</h3><p>Action boleh dipakai ulang: satu <code>createProduct</code> dapat melayani form tambah produk maupun dialog cepat di dashboard, selama keduanya membaca field dengan nama yang sama. Untuk mutasi beruntun (misal menambah tiga item ke keranjang), kumpulkan perubahan dalam satu action atau satu transaksi — jangan membiarkan beberapa request saling menimpa state yang sama.</p><p>Setelah mutasi, UI harus diperbarui. <code>revalidatePath</code> membuang cache rute tertentu, <code>revalidateTag</code> membuang cache berdasarkan tag, dan <code>redirect</code> memindahkan pengguna ke halaman yang sudah menampilkan data baru. Urutan yang lazim: <b>validasi → otorisasi → simpan → revalidate → redirect</b>.</p>'
    },
    {
      type: 'text',
      html: `<figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 360" width="760" role="img" aria-label="Siklus Server Action: client mengirim form action lalu fungsi use server membaca FormData memvalidasi dengan Zod dan otorisasi lalu mengubah database dan mengirim revalidate atau redirect, respons berupa state serializable kembali ke useActionState pada client">
        <text x="380" y="30" class="u-title" text-anchor="middle">Siklus satu Server Action: pending, server, response</text>
        <rect x="30" y="70" width="200" height="160" rx="10" class="u-hd"/>
        <text x="130" y="100" class="u-title" text-anchor="middle">Client</text>
        <text x="130" y="130" class="u-lbl" text-anchor="middle">form action={fn}</text>
        <text x="130" y="158" class="u-lbl" text-anchor="middle">useActionState</text>
        <text x="130" y="186" class="u-lbl" text-anchor="middle">pending · state</text>
        <text x="130" y="214" class="u-lbl" text-anchor="middle">tombol nonaktif</text>
        <line x1="236" y1="140" x2="278" y2="140" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="284" y="50" width="240" height="250" rx="10" class="u-box"/>
        <text x="404" y="80" class="u-title" text-anchor="middle">Fungsi use server</text>
        <rect x="300" y="100" width="208" height="40" rx="6" class="u-hd"/>
        <text x="404" y="125" class="u-lbl" text-anchor="middle">baca FormData</text>
        <rect x="300" y="150" width="208" height="40" rx="6" class="u-hd"/>
        <text x="404" y="175" class="u-lbl" text-anchor="middle">validasi Zod + otorisasi</text>
        <rect x="300" y="200" width="208" height="40" rx="6" class="u-hd"/>
        <text x="404" y="225" class="u-lbl" text-anchor="middle">mutasi database</text>
        <rect x="300" y="250" width="208" height="40" rx="6" class="u-hl"/>
        <text x="404" y="275" class="u-lbl" text-anchor="middle">revalidatePath · redirect</text>
        <line x1="530" y1="120" x2="572" y2="120" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="578" y="70" width="160" height="110" rx="8" class="u-hl"/>
        <text x="658" y="100" class="u-title" text-anchor="middle">Response</text>
        <text x="658" y="128" class="u-lbl" text-anchor="middle">state serializable</text>
        <text x="658" y="154" class="u-lbl" text-anchor="middle">ok · error · redirect</text>
        <polyline points="658,186 658,258 130,258 130,238" fill="none" class="u-line" marker-end="url(#u-arrow)"/>
        <text x="394" y="330" class="u-lbl" text-anchor="middle">state kembali ke useActionState — tombol aktif lagi setelah response</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 15.1</b> — Satu pemanggilan action menempuh siklus pending di client, eksekusi di server, lalu state baru kembali ke hook yang sama.</figcaption></figure>`
    },
    {
      type: 'live',
      title: 'Simulasi: siklus pending, server, response pada satu action',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  h3 { margin: 0 0 8px; font-size: 14px; }
  .row { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; margin-bottom: 8px; }
  .lbl { font-size: 11px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: .04em; min-width: 74px; }
  .chip { border: 1px solid #cbd5e1; background: #fff; border-radius: 6px; padding: 6px 10px; font-size: 12px; font-weight: 700; cursor: pointer; color: #334155; }
  .chip.on { background: #2563eb; border-color: #2563eb; color: #fff; }
  input[type=text] { padding: 6px 8px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 12px; width: 160px; }
  .send { padding: 8px 16px; border: 0; border-radius: 6px; background: #16a34a; color: #fff; font-weight: 700; cursor: pointer; }
  .send:disabled { background: #94a3b8; cursor: not-allowed; }
  .grid { display: flex; gap: 10px; }
  .pane { flex: 1; background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; min-height: 170px; }
  .pane h4 { margin: 0 0 6px; font-size: 11px; color: #64748b; text-transform: uppercase; letter-spacing: .05em; }
  .step { display: flex; gap: 8px; align-items: flex-start; padding: 6px 9px; border: 1px solid #e2e8f0; border-radius: 6px; background: #fff; margin-bottom: 5px; font-size: 12px; }
  .step .num { flex: 0 0 18px; height: 18px; border-radius: 50%; background: #cbd5e1; color: #fff; font-size: 11px; font-weight: 700; text-align: center; line-height: 18px; }
  .step.ok .num { background: #16a34a; }
  .step.info .num { background: #2563eb; }
  .step.stop .num { background: #ef4444; }
  .step b { color: #0f172a; }
  pre { margin: 0; font-family: monospace; font-size: 12px; white-space: pre-wrap; line-height: 1.5; }
  .badge { display: inline-block; padding: 2px 10px; border-radius: 9999px; font-size: 12px; font-weight: 700; color: #fff; background: #94a3b8; margin-bottom: 6px; }
  .badge.on { background: #f59e0b; }
  .badge.done { background: #16a34a; }
  .badge.err { background: #ef4444; }
  .note { margin-top: 8px; font-size: 12px; background: #0f172a; color: #94a3b8; border-radius: 6px; padding: 8px 10px; font-family: monospace; min-height: 30px; }
  .note b { color: #4ade80; }
</style>
</head>
<body>
<h3>Siklus Server Action: pending, server, response</h3>
<div class="row"><span class="lbl">Skenario</span><span id="scens"></span></div>
<div class="row"><span class="lbl">Form</span>
  <input type="text" id="judul" placeholder="nama produk" value="Laptop Gaming">
  <input type="text" id="harga" placeholder="harga" value="18999000">
  <button class="send" id="send">Simpan produk</button>
  <span class="badge" id="pend">pending: false</span>
</div>
<div class="grid">
  <div class="pane"><h4>Langkah di dalam action</h4><div id="steps">Tekan Simpan produk untuk memulai.</div></div>
  <div class="pane"><h4>State useActionState</h4><pre id="state">null</pre></div>
</div>
<div class="note" id="note">Pilih skenario lalu tekan tombol — perhatikan pending menyala selama request berjalan.</div>
<script>
  var SCENS = ['valid', 'validasi gagal', 'server error'];
  var state = { scen: 'valid' };
  var timers = [];
  var running = false;

  var FLOW = {
    'valid': [
      ['info', 'Klik Simpan', 'form action memanggil createProduct di server'],
      ['ok', 'pending = true', 'tombol dinonaktifkan, label berubah menjadi Menyimpan'],
      ['ok', 'Baca FormData', 'name dan harga diambil dari input'],
      ['ok', 'Validasi Zod lolos', 'safeParse mengembalikan data bersih'],
      ['ok', 'Otorisasi session', 'role ADMIN diizinkan menyimpan'],
      ['ok', 'Simpan ke database', 'prisma.product.create mengembalikan id p-003'],
      ['ok', 'revalidatePath /products', 'cache daftar produk dibuang'],
      ['info', 'redirect /products/p-003', 'redirect melempar error khusus lalu navigasi berpindah'],
      ['ok', 'Response selesai', 'pending kembali false di halaman tujuan']
    ],
    'validasi gagal': [
      ['info', 'Klik Simpan', 'form action memanggil createProduct di server'],
      ['ok', 'pending = true', 'tombol dinonaktifkan selama request berjalan'],
      ['ok', 'Baca FormData', 'name dan harga dibaca apa adanya dari client'],
      ['stop', 'Validasi Zod gagal', 'nama terlalu pendek atau harga tidak positif'],
      ['ok', 'Action mengembalikan state baru', 'fieldErrors dikirim balik ke useActionState'],
      ['ok', 'pending = false', 'tombol aktif lagi, error tampil di bawah input'],
      ['stop', 'Database tidak disentuh', 'tidak ada satu query pun yang dijalankan']
    ],
    'server error': [
      ['info', 'Klik Simpan', 'form action memanggil createProduct di server'],
      ['ok', 'pending = true', 'tombol dinonaktifkan'],
      ['ok', 'Validasi lolos', 'data bersih diteruskan ke proses simpan'],
      ['stop', 'Prisma melempar error', 'koneksi database terputus saat insert'],
      ['stop', 'Error menggelegar ke atas', 'action tidak menangkap, error boundary aktif'],
      ['stop', 'error.tsx menampilkan UI', 'pesan aman untuk user, stack trace ke log server']
    ]
  };

  function renderChips() {
    var box = document.getElementById('scens');
    box.innerHTML = '';
    SCENS.forEach(function (s) {
      var b = document.createElement('button');
      b.className = 'chip' + (state.scen === s ? ' on' : '');
      b.textContent = s;
      b.onclick = function () { if (!running) { state.scen = s; renderChips(); } };
      box.appendChild(b);
    });
  }

  function stepHtml(n, cls, title, note) {
    return '<div class="step ' + cls + '"><span class="num">' + n + '</span>' +
           '<span><b>' + title + '</b><br>' + note + '</span></div>';
  }

  function finish() {
    running = false;
    var btn = document.getElementById('send');
    btn.disabled = false;
    var pend = document.getElementById('pend');
    pend.textContent = 'pending: false';
    var s = state.scen;
    if (s === 'valid') {
      pend.className = 'badge done';
      document.getElementById('state').textContent =
        '{ "status": "redirect", "to": "/products/p-003" }';
      document.getElementById('note').innerHTML =
        'Action sukses: state dikembalikan, lalu <b>redirect</b> memindahkan halaman dan cache daftar dibuang oleh revalidatePath.';
    } else if (s === 'validasi gagal') {
      pend.className = 'badge err';
      document.getElementById('state').textContent =
        '{ "error": "VALIDATION_ERROR", "fieldErrors": { "name": ["Nama minimal 2 karakter"] } }';
      document.getElementById('note').innerHTML =
        'Kegagalan validasi menghasilkan <b>state baru, bukan exception</b> — UI tetap hidup dan error muncul tepat di bawah input.';
    } else {
      pend.className = 'badge err';
      document.getElementById('state').textContent = 'null  // state tidak pernah sampai ke client';
      document.getElementById('note').innerHTML =
        'Error tak tertangkap membuat halaman pindah ke <b>error.tsx</b>; stack trace hanya ditulis ke log server, tidak ke browser.';
    }
  }

  function run() {
    if (running) return;
    running = true;
    timers.forEach(function (t) { clearTimeout(t); });
    timers = [];

    var btn = document.getElementById('send');
    btn.disabled = true;
    var pend = document.getElementById('pend');
    pend.className = 'badge on';
    pend.textContent = 'pending: true';
    document.getElementById('state').textContent = '...menunggu response...';
    document.getElementById('note').textContent = 'Action berjalan di server...';
    document.getElementById('steps').innerHTML = '';

    var judul = document.getElementById('judul').value;
    var harga = document.getElementById('harga').value;
    var flow = FLOW[state.scen].map(function (f, i) {
      if (i === 0) {
        return [f[0], f[1], f[2] + ' (' + judul + ' seharga ' + harga + ')'];
      }
      return f;
    });

    var box = document.getElementById('steps');
    flow.forEach(function (f, i) {
      var t = setTimeout(function () {
        box.insertAdjacentHTML('beforeend', stepHtml(i + 1, f[0], f[1], f[2]));
        if (i === flow.length - 1) finish();
      }, 420 * (i + 1));
      timers.push(t);
    });
  }

  document.getElementById('send').onclick = run;
  renderChips();
</script>
</body>
</html>`,
      hint: 'Jalankan skenario valid dan perhatikan badge pending menyala lalu padam; pindah ke validasi gagal untuk melihat state error mengembalikan fieldErrors; lalu coba server error untuk melihat halaman berpindah ke error.tsx.'
    },
    {
      type: 'tip',
      title: 'Praktik Server Action yang rapi dan aman',
      text: '<ol><li><b>Satu action untuk satu niat</b> — <code>createProduct</code>, <code>updateProduct</code>, <code>deleteProduct</code> dipisah fungsi agar mudah diuji dan tidak satu fungsi menangani lima jenis submit.</li><li><b>Validasi dua kali tapi satu skema</b> — validasi penuh di server wajib; validasi serupa di client hanya untuk kenyamanan, bukan keamanan.</li><li><b>Selalu nonaktifkan tombol saat <code>pending</code></b> — satu baris <code>disabled={pending}</code> menghapus seluruh masalah submit ganda.</li><li><b>Uji action seperti kamu menguji Route Handler</b> — panggil fungsi langsung di unit test dengan mock <code>FormData</code>, lalu tambahkan satu integrasi test untuk jalur sukses dan gagal.</li></ol>'
    },
    {
      type: 'warn',
      title: 'Jebakan Server Action yang sering membuat data bermasalah',
      text: '<ul><li><b>Menganggap action aman karena tidak terlihat di Network</b> — siapa pun bisa memanggil action lewat POST manual; otorisasi wajib di dalam fungsi, bukan di komponen.</li><li><b>Mempercaya argumen client</b> — harga, role, dan id yang dikirim client adalah klaim, bukan fakta; baca ulang dari session dan database.</li><li><b>Menaruh <code>redirect</code> di dalam <code>try/catch</code></b> — error navigasi ikut tertangkap lalu ditelan, sehingga pengguna diam di halaman lama tanpa pesan.</li><li><b>Lupa revalidation setelah mutasi</b> — data tersimpan tetapi halaman masih menampilkan daftar lama karena cache rute belum dibuang.</li><li><b>Menjalankan beberapa mutasi saling tumpang tindih</b> — dua submit paralel bisa menghasilkan baris kembar; gabungkan dalam satu transaksi atau kunci optimistic UI-mu.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['Server Action', 'Fungsi asinkron ber-<code>"use server"</code> yang berjalan di server tetapi dipanggil langsung dari client lewat form atau hook.'],
        ['useActionState', 'Hook React 19 yang mengembalikan state hasil action, <code>formAction</code>, dan status <code>pending</code> untuk satu pemanggilan action.'],
        ['Pending state', 'Kondisi ketika request action masih berjalan; dipakai untuk menonaktifkan tombol dan menampilkan umpan balik proses.'],
        ['FormData', 'Objek berisi pasangan nama-nilai dari form, termasuk file, yang dibaca di server dengan <code>formData.get()</code>.'],
        ['CSRF', 'Serangan yang memaksa browser korban mengirim permintaan sah ke situsmu; dilawan dengan pemeriksaan origin pada request action.'],
        ['Origin check', 'Perbandingan header <code>origin</code> request dengan host server untuk memastikan request berasal dari aplikasimu sendiri.'],
        ['Revalidation', 'Pembuangan cache setelah mutasi lewat <code>revalidatePath</code> atau <code>revalidateTag</code> agar tampilan menampilkan data baru.'],
        ['Action state', 'Nilai serializable yang dikembalikan action dan diterima kembali di <code>useActionState</code>, misalnya error atau data hasil.'],
        ['Concurrent mutation', 'Beberapa perubahan data berjalan bersamaan; tanpa transaksi atau penguncian, hasilnya bisa saling menimpa.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat action <code>createProduct</code> dengan validasi Zod, sambungkan ke form memakai <code>useActionState</code>, lalu buktikan pending state muncul dengan menambahkan jeda buatan di server.</li><li>Tambahkan action <code>deleteProduct</code> yang memeriksa session dan role ADMIN sebelum menghapus; uji dengan memanggilnya tanpa cookie dan pastikan tetap ditolak.</li><li>Bandingkan jalur yang sama lewat Route Handler: tulis <code>DELETE /api/products/[id]</code>, catat perbedaan proteksi CSRF, bentuk respons, dan siapa yang boleh memanggilnya.</li><li><b>Checkpoint:</b> kamu bisa menulis Server Action lengkap dengan validasi, error handling, revalidation, dan redirect; menjelaskan kapan action lebih tepat daripada Route Handler; serta mengamankan action dengan otorisasi, origin check, dan asumsi input client tidak tepercaya.</li></ol>'
    }
  ],
  recap: [
    '<b>Server Action adalah fungsi server</b> yang dipanggil dari client lewat form atau <code>useActionState</code>; tanda <code>"use server"</code> menandai seluruh ekspor file sebagai action.',
    '<b><code>useActionState</code></b> memberi tiga hal sekaligus: state hasil (error atau sukses), <code>formAction</code> untuk dipasang ke form, dan <code>pending</code> untuk menonaktifkan tombol.',
    'Urutan mutasi yang benar: <b>validasi → otorisasi → simpan → revalidatePath → redirect</b>; karena <code>redirect</code> melempar error khusus, jangan taruh di dalam try/catch.',
    'Keamanan action bertumpuk tiga: <b>otorisasi session, pemeriksaan origin terhadap CSRF, dan validasi input</b> — input client tidak pernah dipercaya apa adanya.'
  ]
});
