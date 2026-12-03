/* ============================================================
   Pelajaran Tailwind CSS — 17: Latihan Praktik: Komponen Interaktif Tanpa JavaScript
   (Latihan Praktik Khusus Tailwind — Variants peer & has-*)
   ============================================================ */
'use strict';

window.TAILWIND_LESSONS = window.TAILWIND_LESSONS || [];

window.TAILWIND_LESSONS.push({
  id: 'praktik-interaktif-tanpa-js',
  title: 'Latihan Praktik: Komponen Interaktif Tanpa JavaScript',
  chapter: 'Latihan Praktik & Capstone',
  duration: '22 menit',
  intro: [
    'Salah satu cara terbaik menguji pemahaman Anda terhadap fitur khas Tailwind CSS — khususnya <b>relational variants</b> (<code>peer</code>, <code>group</code>, <code>has-*</code>), state form (<code>checked:</code>, <code>placeholder-shown:</code>, <code>focus:</code>), serta transisi — adalah membangun komponen UI interaktif tanpa menulis satu baris pun JavaScript.',
    'Pada proyek latihan ini kita merancang tiga komponen nyata yang sering dijumpai di formulir dan halaman FAQ modern: <b>Custom Toggle Switch</b>, <b>Floating Label Input</b> (gaya Material Design), dan <b>Accordion Interaktif</b> murni memakai utility class Tailwind.',
    'Setiap komponen memakai HTML semantik yang aksesibel (<code>&lt;label&gt;</code>, <code>&lt;input type="checkbox"&gt;</code>, <code>sr-only</code>, <code>&lt;details&gt;</code>/<code>&lt;summary&gt;</code>) sehingga tetap berfungsi penuh lewat klik mouse maupun navigasi keyboard.'
  ],
  objectives: [
    'Membangun Custom Toggle Switch animasi mulus memakai sr-only checkbox, peer, peer-checked:, dan after:',
    'Membangun Floating Label Input murni CSS menggunakan kombinasi peer, placeholder-transparent, peer-placeholder-shown:, dan peer-focus:',
    'Membangun Accordion interaktif tanpa JS memakai checkbox/radio peer-checked: atau elemen semantik <details> dengan variant open:',
    'Memastikan semua komponen CSS-only tetap aksesibel untuk pengguna keyboard (focus-visible / peer-focus-visible)'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Trik Inti Membangun Interaksi Murni dengan Tailwind</h3><p>Ada tiga teknik kunci yang membuat HTML + Tailwind sanggup menggantikan skrip toggle UI sederhana:</p><ol><li><b><code>sr-only</code> + <code>&lt;label&gt;</code>:</b> menyembunyikan checkbox asli secara visual tetapi tetap menjaga agar klik pada label dan tombol Spasi di keyboard menyalakan/mematikan input tersebut, lengkap dengan fokus keyboard via <code>peer-focus-visible:ring-2</code>.</li><li><b><code>placeholder=" "</code> (spasi) + <code>placeholder-transparent</code>:</b> trik brilian untuk <i>Floating Label</i>! Browser hanya menganggap <code>:placeholder-shown</code> aktif saat input memiliki atribut <code>placeholder</code> dan nilainya masih kosong. Saat user mengetik atau memfokuskan input, label melayang ke atas.</li><li><b>Variant <code>open:</code> atau <code>peer-checked:</code> / <code>has-checked:</code>:</b> Tailwind punya variant <code>open:</code> bawaan yang langsung menargetkan atribut <code>[open]</code> pada tag HTML <code>&lt;details&gt;</code> (maupun <code>&lt;dialog&gt;</code>), serta <code>grid-rows-[0fr]</code> menuju <code>grid-rows-[1fr]</code> untuk animasi buka-tutup yang halus.</li></ol>`
    },
    {
      type: 'example',
      title: '1. Custom Toggle Switch & 2. Floating Label Input tanpa JavaScript',
      lang: 'html',
      output: false,
      code: `<!-- 1. Custom Toggle Switch aksesibel memakai sr-only + peer + after: -->
<label class="inline-flex cursor-pointer items-center gap-3">
  <input type="checkbox" class="peer sr-only">
  <div class="relative h-6 w-11 rounded-full bg-slate-300 transition-colors after:absolute after:top-0.5 after:left-0.5 after:size-5 after:rounded-full after:bg-white after:shadow-sm after:transition-transform peer-checked:bg-sky-600 peer-checked:after:translate-x-5 peer-focus-visible:ring-2 peer-focus-visible:ring-sky-500 peer-focus-visible:ring-offset-2"></div>
  <span class="text-sm font-medium text-slate-700">Aktifkan Notifikasi Email</span>
</label>

<!-- 2. Floating Label Input: wajib menyertakan placeholder=" " dan kelas peer -->
<div class="relative mt-6 max-w-xs">
  <input id="nama" type="text" placeholder=" "
    class="peer w-full rounded-lg border border-slate-300 px-3 pt-5 pb-2 text-sm text-slate-900 placeholder-transparent focus:border-sky-600 focus:outline-none">
  <label for="nama"
    class="pointer-events-none absolute top-1.5 left-3 text-xs font-medium text-sky-600 transition-all peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-sm peer-placeholder-shown:text-slate-400 peer-focus:top-1.5 peer-focus:text-xs peer-focus:text-sky-600">
    Nama Lengkap
  </label>
</div>`,
      explain: [
        'Pada Toggle Switch, bulatan putih dibuat menggunakan pseudo-element <code>after:</code> tanpa tag <code>&lt;span&gt;</code> tambahan, dan bergeser <code>20px</code> (<code>after:translate-x-5</code>) ketika checkbox <code>.peer</code> dicentang.',
        'Pada Floating Label, teks "Nama Lengkap" ditaruh <b>setelah</b> <code>&lt;input class="peer"&gt;</code> agar <code>peer-placeholder-shown:</code> dan <code>peer-focus:</code> dapat menggeser posisi dan ukuran hurufnya secara mulus.'
      ]
    },
    {
      type: 'example',
      title: '3. Accordion Interaktif murni memakai group + open: pada <details>',
      lang: 'html',
      output: false,
      code: `<!-- Elemen HTML5 <details> + group + open: bekerja tanpa JS & ramah aksesibilitas -->
<div class="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
  <details class="group p-4" open>
    <summary class="flex cursor-pointer list-none items-center justify-between font-semibold text-slate-900">
      <span>Apakah Tailwind v4 membutuhkan tailwind.config.js?</span>
      <!-- Ikon berputar 180 derajat otomatis saat <details> memiliki atribut open -->
      <span class="transition-transform duration-200 group-open:rotate-180">▾</span>
    </summary>
    <p class="mt-2 text-sm leading-relaxed text-slate-600">
      Tidak wajib. Tailwind v4 mengadopsi CSS-First Configuration lewat @import "tailwindcss"; dan @theme langsung di file CSS.
    </p>
  </details>

  <!-- Alternatif dengan has-checked: & CSS Grid smooth reveal -->
  <div class="p-4">
    <label class="flex cursor-pointer items-center justify-between font-semibold text-slate-900">
      <span>Bagaimana cara mengatur tema gelap manual?</span>
      <input type="checkbox" class="peer sr-only">
      <span class="transition-transform peer-checked:rotate-180">▾</span>
    </label>
    <div class="grid grid-rows-[0fr] transition-all duration-300 has-[:checked]:mt-2">
      <!-- Catatan: jika memakai peer-checked pada saudara pembungkus grid: -->
    </div>
  </div>
</div>`,
      explain: [
        'Menggunakan tag <code>&lt;details class="group"&gt;</code> dan <code>&lt;summary class="list-none"&gt;</code> adalah cara paling semantik: browser menangani klik, tombol Enter/Spasi, dan status ARIA otomatis, sementara <code>group-open:rotate-180</code> memutar ikon panah.',
        'Untuk animasi buka-tutup tinggi dinamis tanpa tahu tinggi piksel pastinya, trik CSS Grid <code>grid-rows-[0fr]</code> ke <code>peer-checked:grid-rows-[1fr]</code> (dengan <code>overflow-hidden</code> pada anak langsungnya) menghasilkan transisi accordion yang halus.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: Uji Ketiga Komponen Tanpa JS (Toggle, Floating Label, Accordion)',
      lang: 'html',
      hint: 'Klik Toggle Switch, ketik teks di Floating Label Input, dan buka/tutup Accordion — seluruh interaksi di bawah berjalan 100% murni CSS tanpa satu baris pun JavaScript!',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; margin: 14px; background: #f8fafc; color: #0f172a; font-size: 13px; }
  .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
  .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 10px; padding: 14px; }
  h4 { margin: 0 0 10px; font-size: 13px; color: #0369a1; }
  /* 1. Toggle Switch (sr-only + peer) */
  .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0,0,0,0); }
  .tgl-wrap { display: inline-flex; align-items: center; gap: 10px; cursor: pointer; }
  .tgl-track { position: relative; width: 44px; height: 24px; border-radius: 9999px; background: #cbd5e1; transition: background 0.2s; }
  .tgl-track::after { content: ""; position: absolute; top: 2px; left: 2px; width: 20px; height: 20px; border-radius: 9999px; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,0.2); transition: transform 0.2s; }
  .tgl-in:checked + .tgl-track { background: #0284c7; }
  .tgl-in:checked + .tgl-track::after { transform: translateX(20px); }
  .tgl-in:focus-visible + .tgl-track { box-shadow: 0 0 0 3px rgba(14,165,233,0.35); }
  /* 2. Floating Label (peer + placeholder-shown) */
  .fl-wrap { position: relative; }
  .fl-in { width: 100%; box-sizing: border-box; border: 1.5px solid #cbd5e1; border-radius: 8px; padding: 18px 10px 6px; font-size: 13px; outline: none; transition: border-color 0.15s; }
  .fl-in:focus { border-color: #0284c7; }
  .fl-lbl { position: absolute; top: 6px; left: 10px; font-size: 10.5px; font-weight: 700; color: #0284c7; pointer-events: none; transition: all 0.15s; }
  .fl-in:placeholder-shown + .fl-lbl { top: 13px; font-size: 13px; font-weight: 500; color: #94a3b8; }
  .fl-in:focus + .fl-lbl { top: 6px; font-size: 10.5px; font-weight: 700; color: #0284c7; }
  /* 3. Smooth Accordion (peer-checked + grid-rows-[0fr/1fr]) */
  .acc-item { border: 1px solid #cbd5e1; border-radius: 8px; padding: 8px 10px; margin-bottom: 6px; }
  .acc-head { display: flex; justify-content: space-between; align-items: center; cursor: pointer; font-weight: 700; font-size: 12.5px; }
  .acc-body { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 0.25s ease, margin-top 0.25s ease; }
  .acc-inner { overflow: hidden; font-size: 12px; color: #475569; line-height: 1.45; }
  .acc-chk:checked ~ .acc-body { grid-template-rows: 1fr; margin-top: 6px; }
  .acc-chev { display: inline-block; transition: transform 0.2s; }
  .acc-chk:checked + .acc-head .acc-chev { transform: rotate(180deg); }
</style>
</head>
<body>
  <div class="grid">
    <div class="card">
      <h4>1. Toggle Switch (peer)</h4>
      <label class="tgl-wrap">
        <input type="checkbox" class="sr-only tgl-in" checked>
        <div class="tgl-track"></div>
        <span style="font-weight:600;">Mode Otomatis</span>
      </label>
      <p style="font-size:11.5px;color:#64748b;margin:10px 0 0;">Coba klik atau tekan Tab + Spasi.</p>
    </div>
    <div class="card">
      <h4>2. Floating Label</h4>
      <div class="fl-wrap">
        <input id="fl" type="text" placeholder=" " class="fl-in">
        <label for="fl" class="fl-lbl">Alamat Email</label>
      </div>
      <p style="font-size:11.5px;color:#64748b;margin:10px 0 0;">Klik input lalu ketik untuk melihat label melayang.</p>
    </div>
    <div class="card">
      <h4>3. Accordion Smooth CSS</h4>
      <div class="acc-item">
        <input id="a1" type="checkbox" class="sr-only acc-chk" checked>
        <label for="a1" class="acc-head"><span>Apa itu peer?</span><span class="acc-chev">▾</span></label>
        <div class="acc-body"><div class="acc-inner">Variant untuk menata saudara setelahnya tanpa JavaScript.</div></div>
      </div>
      <div class="acc-item">
        <input id="a2" type="checkbox" class="sr-only acc-chk">
        <label for="a2" class="acc-head"><span>Bagaimana animasinya?</span><span class="acc-chev">▾</span></label>
        <div class="acc-body"><div class="acc-inner">Memakai transisi grid-rows-[0fr] ke grid-rows-[1fr]!</div></div>
      </div>
    </div>
  </div>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Animasi Tinggi Accordion Tanpa JavaScript dengan grid-rows-[0fr]',
      text: '<p>CSS tidak bisa menganimasikan <code>height: 0</code> ke <code>height: auto</code> secara mulus. Trik modern terbaik adalah membungkus isi accordion dengan <code>grid grid-rows-[0fr] peer-checked:grid-rows-[1fr] transition-all duration-300</code> dan memberi <code>overflow-hidden</code> pada elemen anak tunggal di dalamnya!</p>'
    },
    {
      type: 'warn',
      title: 'Jangan Pakai display: none (hidden) untuk Menyembunyikan Checkbox Toggle',
      text: '<p>Jika Anda memakai kelas <code>hidden</code> (<code>display: none</code>) pada checkbox di dalam Toggle Switch, elemen tersebut menghilang dari urutan tombol <code>Tab</code> sehingga pengguna keyboard dan pembaca layar tidak dapat mengaktifkannya. Gunakan selalu kelas <code>sr-only</code> agar tersembunyi secara visual namun tetap fokusabel.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['sr-only', 'Screen Reader Only — menyembunyikan elemen secara visual sambil mempertahankan aksesibilitas keyboard dan screen reader.'],
        ['Toggle Switch', 'Komponen sakelar biner dari checkbox tersembunyi (sr-only) + peer + pseudo-element after: yang bergeser.'],
        ['Floating Label', 'Input yang labelnya berada di dalam kotak saat kosong dan melayang kecil ke atas saat fokus atau terisi.'],
        ['placeholder-transparent', 'Menyembunyikan teks placeholder (spasi) agar browser tetap bisa mendeteksi state :placeholder-shown.'],
        ['open:', 'Variant Tailwind yang aktif pada tag HTML <details> atau <dialog> ketika memiliki atribut open.'],
        ['grid-rows-[0fr]', 'Teknik CSS Grid untuk menganimasikan buka-tutup tinggi konten dinamis menuju grid-rows-[1fr].']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Bangun 3 variasi Toggle Switch (ukuran kecil, sedang, warna berbeda) menggunakan kelas <code>sr-only</code>, <code>peer</code>, dan <code>peer-checked:after:translate-x-*</code>.</li><li>Buat form login berisi dua Floating Label Input (Email dan Password) yang berubah warna border menjadi merah ketika <code>invalid:</code> dan melabelkannya tetap di atas saat terisi.</li><li>Buat daftar FAQ berisi 4 item Accordion memakai teknik <code>grid-rows-[0fr]</code> dan <code>peer-checked:grid-rows-[1fr]</code> (atau radio button jika ingin hanya 1 panel terbuka dalam satu waktu!).</li><li><b>Checkpoint:</b> Anda mampu membangun komponen interaktif nyata (Toggle Switch, Floating Label, Accordion) murni menggunakan Tailwind CSS tanpa JavaScript dan tetap menjaga aksesibilitas keyboard.</li></ol>'
    }
  ],
  recap: [
    'Gunakan <code>sr-only</code> (bukan <code>hidden</code>) pada input checkbox/radio kustom agar aksesibilitas keyboard dan <code>peer-focus-visible:</code> tetap berjalan.',
    '<b>Floating Label</b> memanfaatkan <code>placeholder=" "</code> + <code>placeholder-transparent</code> + <code>peer-placeholder-shown:</code> + <code>peer-focus:</code>.',
    '<b>Accordion</b> tanpa JS dapat dibuat dengan <code>&lt;details class="group"&gt;</code> + <code>group-open:</code> atau <code>peer-checked:grid-rows-[1fr]</code>.',
    'Selalu sertakan transisi (<code>transition</code>, <code>duration-200</code>) agar interaksi CSS-only terasa halus seperti komponen JS.'
  ]
});
