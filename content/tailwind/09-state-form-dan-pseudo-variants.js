/* ============================================================
   Pelajaran Tailwind CSS — 09: State Interaksi, Form & Pseudo-Element Variants
   (Fase 4: Variants, Modifiers & Interaktivitas)
   ============================================================ */
'use strict';

window.TAILWIND_LESSONS = window.TAILWIND_LESSONS || [];

window.TAILWIND_LESSONS.push({
  id: 'state-form-dan-pseudo-variants',
  title: 'State Interaksi, Form & Pseudo-Element Variants',
  chapter: 'Variants, Modifiers & Interaktivitas',
  duration: '18 menit',
  intro: [
    'Salah satu kekuatan paling ekspresif di Tailwind CSS adalah <b>Variants</b> — prefiks yang dapat disusun bertumpuk (<i>composable</i>) di depan utility class mana pun untuk merespons interaksi pengguna, kondisi validasi formulir, posisi elemen di dalam daftar, hingga pseudo-element CSS.',
    'Alih-alih menulis aturan terpisah untuk <code>button:hover</code>, <code>input:invalid</code>, <code>tr:nth-child(even)</code>, atau <code>li::marker</code>, Anda cukup menambahkan prefiks seperti <code>hover:</code>, <code>focus-visible:</code>, <code>focus-within:</code>, <code>disabled:</code>, <code>invalid:</code>, <code>odd:</code>, <code>before:</code>, dan <code>selection:</code>.',
    'Di pelajaran ini kita mempelajari tiga kelompok variant utama: variant interaksi pengguna, variant state formulir, serta variant struktural dan pseudo-element.'
  ],
  objectives: [
    'Menerapkan variant interaksi (hover:, focus:, focus-visible:, focus-within:, active:) secara tepat dan aksesibel',
    'Menata status formulir secara deklaratif dengan disabled:, checked:, indeterminate:, invalid:, required:, dan placeholder-shown:',
    'Menggunakan variant struktural daftar/tabel (first:, last:, odd:, even:) untuk menghilangkan border berlebih dan membuat zebra striping',
    'Memanfaatkan pseudo-element variants (before:, after:, selection:, marker:) langsung dari markup HTML'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Tiga Kelompok Variant Utama di Tailwind CSS</h3><p>Variant dapat ditumpuk dengan breakpoint atau dark mode, misalnya <code>md:hover:bg-sky-700</code>. Berikut ringkasan tiga kategori variant yang paling sering digunakan dalam aplikasi nyata:</p><table><thead><tr><th>Kategori</th><th>Variant Penting</th><th>Fungsi di Antarmuka</th></tr></thead><tbody><tr><td><b>Interaksi Pengguna</b></td><td><code>hover:</code>, <code>focus:</code>, <code>focus-visible:</code>, <code>focus-within:</code>, <code>active:</code></td><td>Umpan balik kursor, navigasi keyboard, sorotan pembungkus saat input di dalamnya aktif, dan efek tekan tombol</td></tr><tr><td><b>State Form</b></td><td><code>disabled:</code>, <code>checked:</code>, <code>indeterminate:</code>, <code>invalid:</code>, <code>required:</code>, <code>placeholder-shown:</code></td><td>Menyusun validasi visual HTML5 murni, checkbox/radio kustom, dan menonaktifkan tombol submit</td></tr><tr><td><b>Struktural &amp; Pseudo</b></td><td><code>first:</code>, <code>last:</code>, <code>odd:</code>, <code>even:</code>, <code>before:</code>, <code>after:</code>, <code>selection:</code>, <code>marker:</code></td><td>Zebra-stripe baris tabel, menghapus padding item awal/akhir, warna sorotan teks, dan warna peluru list</td></tr></tbody></table>`
    },
    {
      type: 'example',
      title: 'Interaksi pengguna (focus-within, active) dan state form (invalid, disabled, checked)',
      lang: 'html',
      output: false,
      code: `<form class="space-y-4">
  <!-- focus-within menyalakan border pembungkus ketika input di dalamnya mendapat fokus -->
  <div class="rounded-lg border border-slate-300 p-2 focus-within:border-sky-500 focus-within:ring-2 focus-within:ring-sky-500/20">
    <label class="block text-xs font-semibold text-slate-600">Email Kerja</label>
    <input type="email" required placeholder="nama@perusahaan.com"
      class="mt-1 w-full text-sm outline-none invalid:text-rose-600 placeholder-shown:italic">
  </div>

  <!-- Checkbox dengan accent-color dan styling label saat checked -->
  <label class="inline-flex items-center gap-2 text-sm text-slate-700">
    <input type="checkbox" class="size-4 accent-sky-600 indeterminate:bg-amber-400">
    <span>Saya menyetujui syarat &amp; ketentuan</span>
  </label>

  <!-- active:scale-95 memberi rasa klik taktil; disabled: meredupkan tombol -->
  <button type="submit" disabled
    class="rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50">
    Kirim Formulir
  </button>
</form>`,
      explain: [
        '<code>focus-within:</code> sangat berguna untuk komponen gabungan (misal kotak pencarian berisi input + ikon + tombol) agar seluruh bingkai ikut menyala saat pengguna mengetik.',
        '<code>placeholder-shown:</code> hanya aktif ketika input masih kosong dan menampilkan placeholder; dikombinasikan dengan <code>invalid:</code> Anda bisa memberi gaya berbeda sebelum dan sesudah user mengisi.',
        '<code>disabled:cursor-not-allowed disabled:opacity-50</code> secara otomatis aktif ketika atribut HTML <code>disabled</code> terpasang.'
      ]
    },
    {
      type: 'example',
      title: 'Variant struktural (odd:, even:, last:) dan pseudo-element (before:, marker:, selection:)',
      lang: 'html',
      output: false,
      code: `<!-- selection: mewarnai teks yang diblok kursor, marker: mewarnai bullet list -->
<article class="selection:bg-amber-200 selection:text-slate-900">
  <h3 class="relative pl-4 text-lg font-bold before:absolute before:top-1 before:left-0 before:h-5 before:w-1 before:rounded-full before:bg-sky-500">
    Fitur Unggulan
  </h3>

  <ul class="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-700 marker:text-sky-500">
    <li class="first:font-semibold last:text-slate-400">Kompilasi cepat tanpa config rumit</li>
    <li class="first:font-semibold last:text-slate-400">Skala desain konsisten</li>
    <li class="first:font-semibold last:text-slate-400">Ukuran bundle minimal di produksi</li>
  </ul>

  <!-- Tabel zebra striping memakai even:bg-slate-50 -->
  <table class="mt-4 w-full text-left text-sm">
    <tr class="odd:bg-white even:bg-slate-50"><td class="p-2">Baris 1 (odd)</td></tr>
    <tr class="odd:bg-white even:bg-slate-50"><td class="p-2">Baris 2 (even)</td></tr>
    <tr class="odd:bg-white even:bg-slate-50"><td class="p-2">Baris 3 (odd)</td></tr>
  </table>
</article>`,
      explain: [
        'Saat memakai <code>before:</code> atau <code>after:</code>, Tailwind secara otomatis menyuntikkan <code>content: ""</code> ke pseudo-element sehingga Anda tidak wajib menulis <code>before:content-[""]</code> lagi kecuali ingin mengisi teks tertentu.',
        '<code>marker:text-sky-500</code> langsung mengubah warna titik peluru (bullet) atau angka pada <code>&lt;ul&gt;</code>/<code>&lt;ol&gt;</code> tanpa membungkus teks dengan tag ekstra.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: Uji Form State, Focus-Within, Active & Zebra Table',
      lang: 'html',
      hint: 'Ketik email tidak valid vs valid di kotak input, blok teks artikel dengan kursor, dan uji klik/disable tombol.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; margin: 14px; background: #f8fafc; color: #0f172a; font-size: 13px; }
  .wrap { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
  .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 10px; padding: 14px; }
  .field { border: 1.5px solid #cbd5e1; border-radius: 8px; padding: 8px 10px; transition: all 0.15s; }
  .field:focus-within { border-color: #0284c7; box-shadow: 0 0 0 3px rgba(14,165,233,0.2); }
  .field input { width: 100%; border: 0; outline: none; font-size: 13px; margin-top: 3px; }
  .field input:placeholder-shown { font-style: italic; }
  .field input:not(:placeholder-shown):invalid { color: #e11d48; font-weight: 600; }
  .field input:not(:placeholder-shown):valid { color: #059669; font-weight: 600; }
  .btn { margin-top: 10px; border: 0; background: #0284c7; color: #fff; padding: 8px 14px; border-radius: 8px; font-weight: 700; cursor: pointer; transition: transform 0.1s, opacity 0.15s; }
  .btn:hover:not(:disabled) { background: #0369a1; }
  .btn:active:not(:disabled) { transform: scale(0.95); }
  .btn:disabled { opacity: 0.45; cursor: not-allowed; }
  .sel-box::selection { background: #fde68a; color: #0f172a; }
  ul.mk { padding-left: 18px; margin: 8px 0; }
  ul.mk li::marker { color: #0284c7; font-size: 1.2em; }
  table { width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 12px; }
  tr:nth-child(odd) { background: #ffffff; }
  tr:nth-child(even) { background: #f1f5f9; }
  td { padding: 6px 8px; border-bottom: 1px solid #e2e8f0; }
</style>
</head>
<body>
  <div class="wrap">
    <div class="card">
      <div style="font-weight:700;margin-bottom:8px;">Form Variants (focus-within, invalid, disabled)</div>
      <div class="field">
        <div style="font-size:11px;font-weight:700;color:#475569;">Email (ketik format salah vs benar)</div>
        <input id="em" type="email" required placeholder="ketik email di sini...">
      </div>
      <label style="display:flex;align-items:center;gap:6px;margin-top:10px;font-size:12px;">
        <input id="chk" type="checkbox" onchange="document.getElementById('sub').disabled = !this.checked">
        Aktifkan tombol (uji state disabled:)
      </label>
      <button id="sub" class="btn" disabled>Simpan (active:scale-95)</button>
    </div>
    <div class="card">
      <div style="font-weight:700;">Pseudo &amp; Struktural (selection:, marker:, even:)</div>
      <p class="sel-box" style="margin:6px 0;color:#475569;">Blok teks ini dengan mouse untuk melihat <code>selection:bg-amber-200</code> bekerja.</p>
      <ul class="mk">
        <li>Peluru biru memakai <code>marker:text-sky-600</code></li>
        <li>Tidak butuh ikon span tambahan</li>
      </ul>
      <table>
        <tr><td>Baris 1 (odd:bg-white)</td></tr>
        <tr><td>Baris 2 (even:bg-slate-100)</td></tr>
        <tr><td>Baris 3 (odd:bg-white)</td></tr>
      </table>
    </div>
  </div>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Gunakan user-invalid: atau Combine dengan not-placeholder-shown:',
      text: '<p>Memasang <code>invalid:border-rose-500</code> langsung pada input <code>required</code> menyebabkan input langsung merah sejak halaman baru dibuka sebelum pengguna sempat mengetik apa pun! Gunakan kombinasi <code>user-invalid:border-rose-500</code> (atau di Tailwind <code>[&:not(:placeholder-shown):invalid]:border-rose-500</code>) agar error baru tampil setelah interaksi.</p>'
    },
    {
      type: 'warn',
      title: 'Efek hover: di Perangkat Layar Sentuh (Touch Devices)',
      text: '<p>Di Tailwind v4, variant <code>hover:</code> secara bawaan sudah dibungkus dalam <code>@media (hover: hover)</code> sehingga tidak "nyangkut" ketika tombol diketuk di ponsel layar sentuh. Meski begitu, jangan pernah menyembunyikan informasi krusial hanya di dalam <code>hover:</code> karena pengguna mobile tidak memiliki kursor hover.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Variant', 'Prefiks di depan utility class (misal hover:, focus:, odd:) yang membatasi kapan aturan CSS tersebut aktif.'],
        ['focus-within:', 'Variant yang aktif pada elemen induk ketika elemen itu sendiri atau salah satu anaknya sedang fokus.'],
        ['focus-visible:', 'Variant fokus yang hanya aktif saat pengguna bernavigasi memakai keyboard (bukan klik mouse).'],
        ['placeholder-shown:', 'Variant input yang aktif selama teks placeholder masih tampil (kolom masih kosong).'],
        ['odd: / even:', 'Variant struktural (:nth-child(odd/even)) untuk membuat zebra striping pada daftar atau tabel.'],
        ['before: / after:', 'Variant pseudo-element ::before dan ::after untuk dekorasi visual tanpa tag HTML tambahan.'],
        ['marker:', 'Variant untuk menata tampilan bullet atau nomor urut pada elemen daftar <li>.'],
        ['selection:', 'Variant untuk mengatur warna latar dan teks saat pengguna memblok teks di halaman.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat komponen input pencarian yang pembungkusnya memiliki <code>focus-within:ring-2 focus-within:ring-sky-500</code> beserta tombol submit di ujung kanan yang memiliki efek tekan <code>active:scale-95</code>.</li><li>Bangun tabel data 5 baris dengan kelas <code>odd:bg-white even:bg-slate-50 hover:bg-sky-50</code> pada tiap elemen <code>&lt;tr&gt;</code>.</li><li>Buat daftar poin menggunakan <code>&lt;ul class="list-disc pl-5 marker:text-indigo-500"&gt;</code> dan beri sorotan teks global <code>selection:bg-indigo-600 selection:text-white</code> pada elemen artikel.</li><li><b>Checkpoint:</b> Anda menguasai pemakaian variant interaksi, validasi form HTML5, variant struktural tabel/list, serta pseudo-element <code>before:</code>, <code>after:</code>, <code>marker:</code>, dan <code>selection:</code>.</li></ol>'
    }
  ],
  recap: [
    'Variant seperti <code>hover:</code>, <code>focus-visible:</code>, <code>focus-within:</code>, dan <code>active:</code> menangani seluruh state interaksi langsung di markup.',
    'Variant form (<code>disabled:</code>, <code>checked:</code>, <code>invalid:</code>, <code>placeholder-shown:</code>) memungkinkan umpan balik validasi tanpa JS tambahan.',
    '<code>first:</code>, <code>last:</code>, <code>odd:</code>, dan <code>even:</code> merapikan daftar berulang dan zebra-striping tabel.',
    '<code>before:</code>, <code>after:</code>, <code>marker:</code>, dan <code>selection:</code> menata pseudo-element CSS secara ringkas.'
  ]
});
