/* ============================================================
   Pelajaran Next.js — 12: Data Mutation: Form, Validasi & Redirect
   (Roadmap Tahap 3.6 — bab Data Fetching & Mutation)
   ============================================================ */
'use strict';

window.NEXTJS_LESSONS = window.NEXTJS_LESSONS || [];

window.NEXTJS_LESSONS.push({
  id: 'mutasi-data',
  title: 'Data Mutation: Form, Validasi & Redirect',
  chapter: 'Data Fetching & Mutation',
  duration: '14 menit',
  intro: [
    `Bayangkan kamu mengganti pesanan di warung: pelayan tidak langsung meneruskan ke dapur, tapi memastikan dulu jumlahnya masuk akal dan menunya ada, baru mencatatnya, memberi tahu kasir bahwa papan menu perlu diperbarui, lalu mengantarmu ke meja baru. <b>Begitu pula mutasi data di Next.js</b>: menerima input dari form, memvalidasinya di server, menyimpannya, menyegarkan cache yang terpengaruh, dan terakhir memindahkan pengguna lewat <code>redirect()</code>.`,
    `Di App Router, pekerjaan itu ditulis sebagai <b>Server Action</b> — fungsi async ber-<code>'use server'</code> yang dipanggil langsung dari <code>&lt;form action&gt;</code>, lengkap dengan <code>FormData</code> sebagai masukannya. Form client memakai <code>useActionState</code> sehingga kamu mendapatkan state <i>pending</i> (tombol nonaktif saat mengirim), pesan error dari server, dan pesan sukses tanpa menulis satu pun fetch manual.`,
    `Pelajaran ini juga menegaskan dua aturan yang sering dilupakan: <b>validasi tidak pernah cukup di client</b> (input bisa dikirim ulang lewat curl), dan <b>redirect hanya setelah mutasi sukses</b> — kalau validasi gagal, kamu mengembalikan state error supaya form menampilkan pesannya di tempat. Semua contoh memakai App Router Next.js 15/16.`
  ],
  objectives: [
    'Menangani pengiriman form lewat Server Action dengan <code>\'use server\'</code> dan membaca <code>FormData</code>',
    'Memvalidasi input di server dan mengembalikan state error yang tampil kembali pada form',
    'Memakai <code>useActionState</code> untuk pending state, error state, dan pesan sukses',
    'Menyimpan mutasi lalu menyegarkan data dengan <code>revalidatePath</code>/<code>revalidateTag</code> sebelum <code>redirect()</code>'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Form submission: dari API route manual ke Server Action</h3><p>Sebelum ada App Router, alurnya selalu berputar: tulis <code>fetch('/api/...')</code> di client, buat Route Handler yang menerima POST, validasi lagi di server, lalu panggil <code>router.refresh()</code> agar data tampil. Next.js 15/16 memendekkan rantai itu menjadi satu fungsi server yang dipanggil langsung oleh elemen form.</p><table><thead><tr><th>Langkah</th><th>Pola client fetch + API route</th><th>Pola Server Action</th></tr></thead><tbody><tr><td>Titik masuk</td><td><code>fetch('/api/employees', { method: \'POST\' })</code></td><td><code>&lt;form action={createEmployee}&gt;</code></td></tr><tr><td>Membaca input</td><td><code>req.json()</code> atau <code>req.formData()</code></td><td><code>formData.get(\'name\')</code></td></tr><tr><td>Validasi</td><td>Dipastikan sendiri di dua tempat</td><td>Di server, satu tempat saja</td></tr><tr><td>Status mengirim</td><td><code>useState</code> + tombol manual</td><td><code>useActionState</code> memberi <code>pending</code></td></tr><tr><td>Menyegarkan data</td><td><code>router.refresh()</code></td><td><code>revalidatePath</code> / <code>revalidateTag</code></td></tr></tbody></table><p>Prinsip keamanannya tetap sama meski kodenya lebih singkat: <b>anggap semua datanya berbahaya</b>. Client-side validation hanya untuk kenyamanan; server-lah yang menentukan lolos atau tidak. Untuk proteksi origin/CSRF dan pembatasan aksi per peran, pelajaran Server Actions Lengkap &amp; Keamanan membahasnya secara khusus.</p>`
    },
    {
      type: 'example',
      title: 'Server Action dasar: baca FormData, validasi, simpan, redirect',
      lang: 'tsx',
      output: false,
      code: `// app/actions/karyawan.ts
'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { simpanKaryawan } from '@/lib/karyawan';

export async function createKaryawan(prevState: State, formData: FormData) {
  const nama = String(formData.get('nama') ?? '').trim();
  const email = String(formData.get('email') ?? '').trim();
  const departemen = String(formData.get('departemen') ?? '');

  if (nama.length < 3) return { error: 'Nama minimal 3 karakter.' };
  if (!email.includes('@')) return { error: 'Email tidak valid.' };
  if (!departemen) return { error: 'Departemen wajib dipilih.' };

  let id: string;
  try {
    id = await simpanKaryawan({ nama, email, departemen });
  } catch {
    return { error: 'Gagal menyimpan ke database. Coba lagi.' };
  }

  revalidatePath('/karyawan');
  redirect('/karyawan/' + id);
}`,
      explain: [
        'Baris pertama <code>\'use server\'</code> menandai seluruh modul berisi Server Actions; fungsi di dalamnya dieksekusi di server meski dipanggil dari komponen client.',
        'Setiap cabang error <b>mengembalikan objek state</b> alih-alih melempar — return membuat action selesai dengan normal dan pesan tampil kembali pada form.',
        '<code>revalidatePath</code> dipanggil <b>sebelum</b> redirect agar pengunjung berikutnya tidak menyajikan daftar karyawan lama dari Full Route Cache.',
        '<code>redirect</code> bekerja dengan melempar penanda redirect, jadi ia tidak boleh berdiri di dalam blok <code>try/catch</code> yang menelannya; letakkan sebagai perintah terakhir.'
      ]
    },
    {
      type: 'example',
      title: 'Form client dengan useActionState: pending, error, sukses',
      lang: 'tsx',
      output: false,
      code: `'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { createKaryawan } from '@/app/actions/karyawan';

function TombolKirim() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending}>
      {pending ? 'Mengirim...' : 'Simpan karyawan'}
    </button>
  );
}

export default function FormKaryawan() {
  const [state, formAction] = useActionState(createKaryawan, {
    error: null as string | null,
    success: null as string | null
  });

  return (
    <form action={formAction}>
      <label htmlFor="nama">Nama</label>
      <input id="nama" name="nama" placeholder="Sari Wijaya" />

      <label htmlFor="email">Email</label>
      <input id="email" name="email" type="email" />

      <label htmlFor="departemen">Departemen</label>
      <select id="departemen" name="departemen" defaultValue="">
        <option value="" disabled>Pilih departemen</option>
        <option value="Operasional">Operasional</option>
        <option value="Keuangan">Keuangan</option>
      </select>

      {state.error && <p role="alert">{state.error}</p>}
      {state.success && <p role="status">{state.success}</p>}

      <TombolKirim />
    </form>
  );
}`,
      explain: [
        '<code>useActionState(action, initialState)</code> mengembalikan [state terbaru, formAction]; state inilah yang membawa pesan error dari Server Action ke layar pengguna.',
        '<code>useFormStatus</code> hanya bisa dipakai di komponen yang berada <b>di dalam</b> form — dipakai untuk menonaktifkan tombol sehingga submit ganda (double submit) tidak mungkin terjadi.',
        'Nama atribut tiap input (<code>name="nama"</code>) harus sama persis dengan kunci yang dibaca lewat <code>formData.get(...)</code> di server; nama yang salah membuat nilainya kosong tanpa error apa pun.',
        'Karena action dipanggil melalui posting form, pengguna tetap mendapat perilaku browser yang wajar: tombol kembali bisa berfungsi dan halaman tetap bisa di-refresh.'
      ]
    },
    {
      type: 'example',
      title: 'Validasi bertingkat: kumpulkan semua error sekaligus',
      lang: 'typescript',
      output: false,
      code: `type FieldErrors = Partial<Record<'nama' | 'email' | 'gaji', string>>;

export function validasiKaryawan(input: FormData): FieldErrors {
  const errors: FieldErrors = {};

  const nama = String(input.get('nama') ?? '').trim();
  const email = String(input.get('email') ?? '').trim();
  const gaji = Number(input.get('gaji') ?? 0);

  if (nama.length < 3) errors.nama = 'Nama minimal 3 karakter.';
  if (email.length > 0 && !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) {
    errors.email = 'Format email tidak valid.';
  }
  if (!Number.isFinite(gaji) || gaji < 0) errors.gaji = 'Gaji harus angka positif.';

  return errors;
}

// pemakaian di dalam action
const errors = validasiKaryawan(formData);
if (Object.keys(errors).length > 0) {
  return { status: 'error' as const, errors, values: ambilNilai(formData) };
}
// hanya lanjut ke simpan bila tidak ada satu pun error`,
      explain: [
        'Mengumpulkan semua error sekaligus membuat pengguna memperbaiki form dalam satu kali kirim, bukan berulang kali menebak field mana yang ditolak.',
        'Fungsi validasi murni tanpa side effect mudah diuji unit test-nya; action hanya bertugas menghubungkan validasi, penyimpanan, dan penyegaran cache.',
        'Regexp email dibaca sebagai pemeriksaan format ringan — validasi akhir (apakah email sudah terdaftar) tetap urusan database di server.',
        'Mengembalikan <code>values</code> bersama error membuat field tetap terisi setelah submit gagal; tanpa itu pengguna harus mengetik ulang seluruh form.'
      ]
    },
    {
      type: 'text',
      html: `<figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 340" width="760" role="img" aria-label="Alur form submission: form client mengirim Server Action, server memvalidasi FormData, validasi gagal mengembalikan state error ke form, validasi lolos menulis database lalu revalidatePath dan redirect menuju halaman dengan data segar">
        <text x="380" y="30" class="u-title" text-anchor="middle">Alur satu submit form di App Router</text>
        <rect x="16" y="50" width="160" height="64" rx="8" class="u-hd"/>
        <text x="96" y="76" class="u-lbl" text-anchor="middle">Form di client</text>
        <text x="96" y="98" class="u-lbl" text-anchor="middle">submit → action</text>
        <line x1="182" y1="82" x2="216" y2="82" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="222" y="50" width="160" height="64" rx="8" class="u-box"/>
        <text x="302" y="76" class="u-lbl" text-anchor="middle">Server Action</text>
        <text x="302" y="98" class="u-lbl" text-anchor="middle">'use server'</text>
        <line x1="388" y1="82" x2="422" y2="82" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="428" y="50" width="150" height="64" rx="8" class="u-box"/>
        <text x="503" y="76" class="u-lbl" text-anchor="middle">Validasi</text>
        <text x="503" y="98" class="u-lbl" text-anchor="middle">FormData server-side</text>
        <line x1="584" y1="82" x2="618" y2="82" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="624" y="50" width="120" height="64" rx="8" class="u-hd"/>
        <text x="684" y="76" class="u-lbl" text-anchor="middle">Simpan</text>
        <text x="684" y="98" class="u-lbl" text-anchor="middle">database</text>
        <line x1="503" y1="114" x2="503" y2="146" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="428" y="150" width="150" height="60" rx="8" class="u-hl"/>
        <text x="503" y="176" class="u-lbl" text-anchor="middle">gagal validasi</text>
        <text x="503" y="198" class="u-lbl" text-anchor="middle">return { error }</text>
        <text x="503" y="232" class="u-lbl" text-anchor="middle">pesan tampil di bawah field, tanpa redirect</text>
        <line x1="684" y1="114" x2="684" y2="146" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="624" y="150" width="120" height="60" rx="8" class="u-hd"/>
        <text x="684" y="176" class="u-lbl" text-anchor="middle">revalidate</text>
        <text x="684" y="198" class="u-lbl" text-anchor="middle">redirect()</text>
        <line x1="684" y1="210" x2="684" y2="246" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="428" y="250" width="316" height="52" rx="8" class="u-box"/>
        <text x="586" y="272" class="u-lbl" text-anchor="middle">halaman baru tampil dengan data segar</text>
        <text x="586" y="292" class="u-lbl" text-anchor="middle">status 303 → GET /karyawan/&lt;id&gt;</text>
        <text x="222" y="276" class="u-lbl" text-anchor="middle">pending: tombol nonaktif</text>
        <text x="222" y="296" class="u-lbl" text-anchor="middle">selama action berjalan</text>
        <text x="380" y="330" class="u-lbl" text-anchor="middle">redirect() adalah perintah terakhir — hanya setelah mutasi benar-benar sukses</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 12.1</b> — Satu cabang error mengembalikan state ke form, satu cabang sukses menyegarkan cache lalu memindahkan pengguna dengan redirect</figcaption></figure>`
    },
    {
      type: 'text',
      html: `<h3>Kapan return, kapan redirect</h3><p>Kebingungan paling umum di bab ini adalah mencampur dua perintah itu. Keduanya mengakhiri action, tetapi untuk situasi yang berlawanan:</p><table><thead><tr><th>Situasi</th><th>Perintah</th><th>Yang terjadi</th></tr></thead><tbody><tr><td>Validasi gagal / data tidak lolos bisnis</td><td><code>return { error, errors, values }</code></td><td>Form tetap di layar, pesan tampil, isian tidak hilang</td></tr><tr><td>Kesalahan server (database down)</td><td><code>return { error }</code> atau lempar ke <code>error.tsx</code></td><td>Pengguna bisa menekan tombol coba lagi</td></tr><tr><td>Mutasi sukses</td><td><code>revalidatePath(...)</code> lalu <code>redirect(...)</code></td><td>URL berubah, halaman baru membawa data terbaru</td></tr></tbody></table><p>Ada satu jebakan sintaks: <code>redirect()</code> bekerja dengan melempar, jadi bila kamu meletakkannya di dalam <code>try/catch</code>, ia tertangkap dan fungsi seolah jalan terus. Keluarkan blok try sebelum redirect. Selain itu, lindungi action dari pemanggilan ganda dengan <code>pending</code> — satu klik dua kali berarti dua baris di database.</p>`
    },
    {
      type: 'live',
      title: 'Simulasi: Submit, Validasi, Simpan & Redirect',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; }
  h3 { margin: 0 0 8px; font-size: 14px; }
  .wrap { display: flex; gap: 12px; align-items: flex-start; }
  .card { flex: 1; background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px; }
  label { display: block; font-size: 11px; font-weight: 700; color: #475569; margin: 8px 0 4px; }
  input, select { width: 100%; padding: 8px; border: 1px solid #cbd5e1; border-radius: 6px;
                  font-size: 13px; box-sizing: border-box; background: #fff; }
  input.bad, select.bad { border-color: #ef4444; background: #fef2f2; }
  .err { color: #b91c1c; font-size: 11px; min-height: 14px; }
  .btns { display: flex; gap: 8px; margin-top: 12px; }
  button { padding: 9px 12px; border: 0; border-radius: 6px; font-weight: 700; cursor: pointer; }
  #btnSubmit { flex: 1; background: #6366f1; color: #fff; }
  #btnSubmit:disabled { opacity: .55; cursor: not-allowed; }
  #btnReset { background: #e2e8f0; color: #334155; }
  .switch { display: flex; align-items: center; gap: 6px; font-size: 12px; color: #475569; margin-top: 10px; }
  .banner { padding: 8px 10px; border-radius: 6px; font-size: 12px; margin-top: 10px; display: none; }
  .banner.ok { display: block; background: #ecfdf5; border: 1px solid #6ee7b7; color: #065f46; }
  .banner.bad { display: block; background: #fef2f2; border: 1px solid #fca5a5; color: #991b1b; }
  table { width: 100%; border-collapse: collapse; font-size: 12px; margin-top: 8px; }
  th, td { text-align: left; padding: 5px 6px; border-bottom: 1px solid #e2e8f0; }
  th { color: #64748b; font-size: 10px; text-transform: uppercase; }
  .empty { color: #94a3b8; font-size: 12px; margin-top: 8px; }
  .state { font-family: monospace; font-size: 11px; background: #0f172a; color: #94a3b8;
           padding: 8px; border-radius: 6px; min-height: 70px; margin-top: 10px; line-height: 1.6; }
  .state b { color: #4ade80; }
  .state i { color: #facc15; font-style: normal; }
  .hint { font-size: 11px; color: #64748b; margin-top: 8px; }
</style>
</head>
<body>
<h3>Simulasi: Form → Server Action → Validasi → Simpan → Redirect</h3>
<div class="wrap">
  <div class="card">
    <b>Tambah karyawan</b>
    <label for="fName">Nama lengkap</label>
    <input id="fName" placeholder="minimal 3 karakter">
    <div class="err" id="eName"></div>
    <label for="fMail">Email</label>
    <input id="fMail" placeholder="nama@domain.com">
    <div class="err" id="eMail"></div>
    <label for="fDept">Departemen</label>
    <select id="fDept">
      <option value="">— pilih —</option>
      <option value="Operasional">Operasional</option>
      <option value="Keuangan">Keuangan</option>
      <option value="Teknik">Teknik</option>
    </select>
    <div class="err" id="eDept"></div>
    <div class="btns">
      <button id="btnSubmit">▶ Jalankan Server Action</button>
      <button id="btnReset">Reset</button>
    </div>
    <label class="switch"><input type="checkbox" id="failMode"> Simulasikan server error 500</label>
    <div class="banner" id="banner"></div>
    <div class="state" id="state">state: <i>idle</i> — tekan tombol untuk memulai action.</div>
    <div class="hint">Isi form kosong dulu untuk melihat validasi server menolak; centang kotak merah untuk mode gagal.</div>
  </div>
  <div class="card">
    <b>Database → revalidatePath('/karyawan')</b>
    <table id="tbl">
      <thead><tr><th>Nama</th><th>Email</th><th>Departemen</th></tr></thead>
      <tbody id="tbody"></tbody>
    </table>
    <div class="empty" id="empty">Belum ada data. Submit form untuk menulis baris baru.</div>
  </div>
</div>
<script>
  var busy = false;

  function el(id) { return document.getElementById(id); }
  function delay(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function setState(html) { el('state').innerHTML = html; }
  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  function bacaForm() {
    return {
      name: el('fName').value.trim(),
      mail: el('fMail').value.trim(),
      dept: el('fDept').value
    };
  }

  function validasi(v) {
    var errs = {};
    var at = v.mail.indexOf('@');
    var dot = v.mail.lastIndexOf('.');
    if (v.name.length < 3) errs.name = 'Nama minimal 3 karakter.';
    if (at < 1 || dot < at + 2 || v.mail.length - dot < 3) errs.mail = 'Format email tidak valid.';
    if (!v.dept) errs.dept = 'Departemen wajib dipilih.';
    return errs;
  }

  function paintErrors(errs) {
    var pairs = [['name', 'eName', 'fName'], ['mail', 'eMail', 'fMail'], ['dept', 'eDept', 'fDept']];
    pairs.forEach(function (p) {
      el(p[1]).textContent = errs[p[0]] || '';
      el(p[2]).className = errs[p[0]] ? 'bad' : '';
    });
  }

  el('btnSubmit').onclick = async function () {
    if (busy) return;
    busy = true;
    var btn = this;
    btn.disabled = true;
    btn.textContent = '⏳ pending: action berjalan...';
    el('banner').className = 'banner';
    setState('state: idle → <b>pending</b><br>action dibuka di server, FormData dibaca...');
    await delay(500);

    var v = bacaForm();
    var errs = validasi(v);
    paintErrors(errs);

    if (Object.keys(errs).length > 0) {
      setState('state: <b>pending</b> → <i>return { error, errors, values }</i><br>validasi menolak — TANPA redirect, form tetap di layar.');
      el('banner').className = 'banner bad';
      el('banner').innerHTML = '✖ Action selesai dengan error — redirect tidak dijalankan, isian tidak hilang.';
      finish();
      return;
    }

    setState('state: <b>pending</b> → validasi lolos → simpan ke database...');
    await delay(500);

    if (el('failMode').checked) {
      setState('state: <b>pending</b> → <i>catch → return { error }</i><br>database menolak (500) — pengguna bisa menekan coba lagi.');
      el('banner').className = 'banner bad';
      el('banner').innerHTML = '✖ Gagal menyimpan ke database. Data tidak berubah, coba lagi.';
      finish();
      return;
    }

    var row = document.createElement('tr');
    row.innerHTML = '<td>' + esc(v.name) + '</td><td>' + esc(v.mail) + '</td><td>' + esc(v.dept) + '</td>';
    el('tbody').appendChild(row);
    el('empty').style.display = 'none';

    setState('state: <b>pending</b> → tersimpan → <i>revalidatePath(\'/karyawan\')</i> → <b>redirect()</b><br>browser berpindah ke /karyawan dengan data segar.');
    el('banner').className = 'banner ok';
    el('banner').innerHTML = '✔ Sukses: baris ditulis, cache disegarkan, lalu redirect ke /karyawan/' + el('tbody').children.length;
    finish();
  };

  function finish() {
    var btn = el('btnSubmit');
    btn.disabled = false;
    btn.textContent = '▶ Jalankan Server Action';
    busy = false;
  }

  el('btnReset').onclick = function () {
    el('fName').value = '';
    el('fMail').value = '';
    el('fDept').value = '';
    paintErrors({});
    el('banner').className = 'banner';
    el('tbody').innerHTML = '';
    el('empty').style.display = 'block';
    setState('state: <i>idle</i> — tekan tombol untuk memulai action.');
  };
</script>
</body>
</html>`,
      hint: 'Tekan tombol dengan form kosong untuk melihat validasi mengembalikan error tanpa redirect, lalu isi form dengan benar dan rasakan pending state plus pesan sukses.'
    },
    {
      type: 'tip',
      title: 'Menulis action yang enak dipakai ulang',
      text: `<p>Pisahkan tiga kepedulian ke dalam tiga fungsi: <b>validasi</b> yang murni dan bisa diuji, <b>penyimpanan</b> yang hanya dipanggil bila validasi lolos, dan <b>koordinasi</b> (invalidasi cache + redirect) yang berdiri paling akhir. Selalu kembalikan <code>values</code> bersama error supaya form tidak kosong saat gagal, tambahkan pesan sukses lewat <code>state.success</code> untuk kasus tanpa perpindahan halaman, dan tandai setiap field dengan atribut <code>name</code> yang dipakai bersama oleh HTML, <code>FormData</code>, maupun unit test-mu.</p>`
    },
    {
      type: 'warn',
      title: 'Jebakan umum mutasi data',
      text: `<ul><li><b>Hanya memvalidasi di client.</b> Siapa pun bisa mengirim POST langsung ke server-mu; validasi ringan di browser hanya untuk kenyamanan, keputusan tetap di server.</li><li><b>redirect() di dalam try/catch.</b> Karena redirect bekerja dengan melempar, blok <code>try</code> yang menelannya membuat alur seolah sukses padahal belum berpindah halaman.</li><li><b>Lupa revalidate setelah menyimpan.</b> Pengguna dikirim ke halaman yang masih menampilkan Data Cache lama sehingga data barunya &quot;tidak muncul&quot;.</li><li><b>Membiarkan tombol tetap aktif selama pending.</b> Dua klik berarti dua baris data; serahkan ini pada <code>useFormStatus</code>.</li><li><b>Menyimpan nilai mentah apa adanya.</b> Pangkas spasi, paksa tipe angka, dan simpan juga nilai asli bila validasi gagal — jangan pernah percaya input hanya karena browser-nya punya tombol.</li></ul>`
    },
    {
      type: 'vocab',
      items: [
        ['Mutation', 'Operasi menulis data (create, update, delete) yang mengubah keadaan di server, berbeda dari fetch yang hanya membaca.'],
        ['Server Action', 'Fungsi async ber-<code>\'use server\'</code> yang dieksekusi di server dan bisa dipanggil langsung dari form atau client component.'],
        ['FormData', 'Objek berisi pasangan nama–nilai dari form HTML; dibaca di action melalui <code>formData.get(\'nama\')</code>.'],
        ['useActionState', 'Hook React yang menghubungkan action dengan state hasilnya, memberi pesan error/sukses terbaru kepada form.'],
        ['Pending state', 'Status saat action sedang berjalan; dipakai untuk menonaktifkan tombol dan menampilkan indikator kirim.'],
        ['Validasi server-side', 'Pemeriksaan input yang dilakukan di server setelah data diterima; satu-satunya validasi yang bisa dipercaya.'],
        ['redirect()', 'Fungsi Next.js yang mengakhiri action dengan memindahkan pengguna ke route lain — hanya untuk jalur sukses.'],
        ['Revalidation setelah mutasi', 'Penyegaran cache (revalidatePath/revalidateTag) yang dijalankan setelah data berubah agar tampilan ikut berubah.']
      ]
    },
    {
      type: 'text',
      html: `<h3>Latihan</h3><ol><li>Buat form tambah data yang action-nya hanya memvalidasi (belum menyimpan), buktikan bahwa mengirim form kosong mengembalikan error tanpa memindahkan halaman.</li><li>Tambahkan penyimpanan ke database sungguhan, lalu amati apa yang terjadi bila kamu lupa <code>revalidatePath</code> — bandingkan URL yang sama sebelum dan sesudah invalidasi ditambahkan.</li><li>Uji double submit: tekan tombol berkali-kali sangat cepat pada versi tanpa <code>useFormStatus</code>, lalu ulangi dengan tombol yang <code>disabled</code> saat pending dan hitung baris yang masuk.</li><li><b>Checkpoint:</b> kamu mampu menulis Server Action yang menerima <code>FormData</code>, memvalidasi di server, mengembalikan error pada tempat yang tepat, menyegarkan cache setelah mutasi, serta memanggil <code>redirect()</code> hanya pada jalur sukses.</li></ol>`
    }
  ],
  recap: [
    '<b>Server Action</b> (<code>\'use server\'</code>) menerima <code>FormData</code> langsung dari <code>&lt;form action&gt;</code> — validasi, simpan, dan penyegaran berlangsung di satu tempat.',
    '<b>Validasi wajib di server</b>; versi client hanya untuk kenyamanan. Gagal validasi berarti <code>return { error, errors, values }</code>, bukan redirect.',
    '<b>useActionState + useFormStatus</b> menyediakan pending state, pesan error/sukses, dan tombol nonaktif sehingga submit ganda tidak terjadi.',
    'Urutan jalur sukses: <b>simpan → revalidatePath/revalidateTag → redirect</b>; <code>redirect()</code> adalah perintah terakhir dan tidak boleh berada di dalam try/catch.'
  ]
});
