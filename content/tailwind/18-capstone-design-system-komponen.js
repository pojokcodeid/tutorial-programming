/* ============================================================
   Pelajaran Tailwind CSS — 18: Capstone: Design System Multi-Tema & Komponen Reusability
   (Latihan Praktik Khusus Tailwind 2 & 3 + Checklist Mahir)
   ============================================================ */
'use strict';

window.TAILWIND_LESSONS = window.TAILWIND_LESSONS || [];

window.TAILWIND_LESSONS.push({
  id: 'capstone-design-system-komponen',
  title: 'Capstone: Design System Multi-Tema & Komponen Reusability',
  chapter: 'Latihan Praktik & Capstone',
  duration: '25 menit',
  intro: [
    'Selamat tiba di proyek puncak (<i>Capstone</i>) jalur belajar Tailwind CSS! Di sini kita menyatukan seluruh materi dari Fase 1 hingga Fase 6 untuk merakit sebuah <b>Halaman Katalog Design System UI</b> yang memuat komponen <b>Button</b>, <b>Card</b>, <b>Badge</b>, <b>Alert</b>, dan <b>Modal</b> dengan dukungan penuh <i>Light Mode</i>, <i>Dark Mode</i>, dan warna tema kustom dari <code>@theme</code>.',
    'Selain itu, kita juga mempraktikkan standar produksi arsitektur komponen reusable (React/Vue): membangun komponen <code>&lt;Button variant="primary" size="lg" /&gt;</code> dengan kombinasi <code>clsx</code>, <code>tailwind-merge</code>, dan <code>CVA</code> agar seluruh kelas bawaan komponen dapat di-<i>override</i> dengan aman dari luar tanpa konflik CSS.',
    'Di akhir pelajaran ini Anda juga mendapatkan daftar periksa kompetensi (<i>Checklist Mahir</i>) sebagai panduan referensi saat membangun proyek nyata di dunia kerja.'
  ],
  objectives: [
    'Merancang konfigurasi CSS-First @theme lengkap yang mendukung Light Mode, Dark Mode (.dark), dan tema warna kustom',
    'Menyusun lima komponen UI inti (Button, Card, Badge, Alert, Modal) dalam satu halaman Design System yang harmonis dan aksesibel',
    'Mengimplementasikan komponen <Button variant="primary" size="lg" /> dengan clsx, tailwind-merge, dan CVA yang aman di-override',
    'Mengaudit kualitas kode Tailwind produksi menggunakan checklist arsitektur, aksesibilitas, responsivitas, dan performa'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Arsitektur Capstone: Dari Token Tema ke Lima Komponen UI</h3><p>Proyek Design System ini menggabungkan dua lapisan penting:</p><ul><li><b>Lapisan Token (<code>app.css</code>):</b> Mendefinisikan token semantik (<code>--color-surface</code>, <code>--color-ink</code>, <code>--color-brand</code>) lewat <code>@theme inline</code>, mendukung pergantian tema instan dan sakelar <code>.dark</code>.</li><li><b>Lapisan Komponen (<code>Button.tsx</code>, <code>Badge.tsx</code>, <code>Card.tsx</code>, <code>Alert.tsx</code>, <code>Modal.tsx</code>):</b> Menggunakan CVA + <code>cn()</code>, spacing konsisten (<code>p-5</code>, <code>gap-4</code>), kontras tinggi di dua mode, dan interaksi halus (<code>transition</code>, <code>focus-visible:ring-2</code>).</li></ul>`
    },
    {
      type: 'example',
      title: 'Fondasi CSS-First @theme untuk Design System Multi-Tema & Dark Mode',
      lang: 'css',
      output: false,
      code: `/* src/styles/design-system.css (Tailwind CSS v4) */
@import "tailwindcss";
@custom-variant dark (&:where(.dark, .dark *));

:root {
  --ds-bg: #f8fafc;
  --ds-surface: #ffffff;
  --ds-border: #e2e8f0;
  --ds-ink: #0f172a;
  --ds-muted: #475569;
  --ds-brand: #0284c7;
  --ds-brand-hover: #0369a1;
}

.dark {
  --ds-bg: #020617;
  --ds-surface: #0f172a;
  --ds-border: #1e293b;
  --ds-ink: #f8fafc;
  --ds-muted: #94a3b8;
}

[data-theme="emerald"] {
  --ds-brand: #059669;
  --ds-brand-hover: #047857;
}

@theme inline {
  --color-canvas: var(--ds-bg);
  --color-surface: var(--ds-surface);
  --color-line: var(--ds-border);
  --color-ink: var(--ds-ink);
  --color-muted: var(--ds-muted);
  --color-brand: var(--ds-brand);
  --color-brand-hover: var(--ds-brand-hover);
}`,
      explain: [
        'Seluruh lima komponen UI merujuk pada token semantik <code>bg-surface</code>, <code>border-line</code>, <code>text-ink</code>, dan <code>bg-brand</code> sehingga tidak perlu menulis ulang warna tema pada setiap file komponen.',
        'Atribut <code>[data-theme="emerald"]</code> mengubah warna aksen primer tanpa memengaruhi mode terang/gelap yang sedang aktif.'
      ]
    },
    {
      type: 'example',
      title: 'Komponen Reusable <Button /> dengan CVA + cn() + Override Aman',
      lang: 'tsx',
      output: false,
      code: `import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../lib/utils';

export const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        primary: 'bg-brand text-white hover:bg-brand-hover shadow-sm',
        secondary: 'border border-line bg-surface text-ink hover:bg-canvas',
        ghost: 'text-ink hover:bg-canvas',
        danger: 'bg-rose-600 text-white hover:bg-rose-700',
      },
      size: {
        sm: 'h-8 px-3 text-xs',
        md: 'h-10 px-4 text-sm',
        lg: 'h-12 px-6 text-base',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  }
);

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants>;

export function Button({ variant, size, className, ...props }: ButtonProps) {
  return (
    <button className={cn(buttonVariants({ variant, size }), className)} {...props} />
  );
}

// Contoh pemakaian & override aman:
// <Button variant="primary" size="lg" className="w-full rounded-full">Lanjutkan</Button>`,
      explain: [
        '<code>active:scale-[0.98]</code> memakai arbitrary value halus untuk memberi umpan balik klik taktil tanpa terasa berlebihan.',
        'Saat pemanggil mengoper <code>className="w-full rounded-full"</code>, <code>cn()</code> menggabungkan <code>rounded-full</code> menggantikan <code>rounded-lg</code> bawaan tanpa konflik.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: Halaman Design System (Button, Card, Badge, Alert, Modal) Multi-Tema',
      lang: 'html',
      hint: 'Uji sakelar Light/Dark Mode, ganti tema warna kustom (Sky/Emerald/Violet), klik tombol varian CVA, dan buka komponen Modal!',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  :root {
    --bg: #f1f5f9; --surface: #ffffff; --line: #cbd5e1; --ink: #0f172a; --muted: #475569;
    --brand: #0284c7; --brand-h: #0369a1; --badge-bg: #e0f2fe; --badge-tx: #0369a1;
  }
  [data-dark="1"] {
    --bg: #020617; --surface: #0f172a; --line: #334155; --ink: #f8fafc; --muted: #94a3b8;
    --badge-bg: rgba(56,189,248,0.16); --badge-tx: #7dd3fc;
  }
  [data-accent="emerald"] { --brand: #059669; --brand-h: #047857; --badge-bg: #d1fae5; --badge-tx: #047857; }
  [data-dark="1"][data-accent="emerald"] { --badge-bg: rgba(16,185,129,0.18); --badge-tx: #6ee7b7; }
  [data-accent="violet"] { --brand: #7c3aed; --brand-h: #6d28d9; --badge-bg: #ede9fe; --badge-tx: #6d28d9; }
  [data-dark="1"][data-accent="violet"] { --badge-bg: rgba(139,92,246,0.2); --badge-tx: #c4b5fd; }

  body { font-family: system-ui, sans-serif; margin: 0; padding: 14px; background: var(--bg); color: var(--ink); font-size: 13px; transition: all 0.2s; }
  .top { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; justify-content: space-between; background: var(--surface); border: 1px solid var(--line); border-radius: 10px; padding: 10px 12px; margin-bottom: 12px; }
  .btn { border: 1px solid var(--line); background: var(--surface); color: var(--ink); padding: 6px 12px; border-radius: 8px; font-weight: 700; font-size: 12px; cursor: pointer; transition: all 0.15s; }
  .btn:active { transform: scale(0.97); }
  .btn.pri { background: var(--brand); border-color: var(--brand); color: #fff; }
  .btn.pri:hover { background: var(--brand-h); }
  .btn.lg { padding: 10px 18px; font-size: 13.5px; }
  .btn.sm { padding: 4px 9px; font-size: 11px; }
  .grid { display: grid; grid-template-columns: 1.2fr 1fr; gap: 12px; }
  .card { background: var(--surface); border: 1px solid var(--line); border-radius: 12px; padding: 14px; }
  .badge { display: inline-block; padding: 2px 9px; border-radius: 9999px; font-size: 11px; font-weight: 700; background: var(--badge-bg); color: var(--badge-tx); }
  .alert { margin-top: 10px; padding: 10px 12px; border-radius: 8px; border: 1px solid rgba(14,165,233,0.35); background: rgba(14,165,233,0.1); font-size: 12px; }
  .modal-bg { position: fixed; inset: 0; background: rgba(2,6,23,0.65); display: none; align-items: center; justify-content: center; padding: 16px; z-index: 50; }
  .modal-bg.open { display: flex; }
  .modal { width: 100%; max-width: 360px; background: var(--surface); border: 1px solid var(--line); border-radius: 14px; padding: 18px; box-shadow: 0 25px 50px -12px rgba(0,0,0,0.4); }
</style>
</head>
<body data-dark="0" data-accent="sky">
  <div class="top">
    <div style="font-weight:800;">UI Design System</div>
    <div style="display:flex;gap:6px;flex-wrap:wrap;">
      <button class="btn sm" onclick="togDark()">🌙 Toggle Dark</button>
      <button class="btn sm" onclick="setAcc('sky')">Sky</button>
      <button class="btn sm" onclick="setAcc('emerald')">Emerald</button>
      <button class="btn sm" onclick="setAcc('violet')">Violet</button>
    </div>
  </div>
  <div class="grid">
    <div class="card">
      <span class="badge">Button (CVA) + Badge + Alert</span>
      <h4 style="margin:10px 0 8px;">Varian Komponen &amp; Ukuran</h4>
      <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
        <button class="btn pri lg" onclick="openMod()">Primary lg (Buka Modal)</button>
        <button class="btn">Secondary md</button>
        <button class="btn sm">Ghost sm</button>
      </div>
      <div class="alert"><b>Alert Info:</b> Seluruh warna otomatis menyesuaikan Light/Dark Mode dan aksen <code>@theme</code>.</div>
    </div>
    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <span style="font-weight:700;">Komponen Card</span>
        <span class="badge">Siap Produksi</span>
      </div>
      <p style="color:var(--muted);line-height:1.5;margin:8px 0 12px;">Dibangun memakai token semantik <code>bg-surface</code>, <code>border-line</code>, dan helper <code>cn()</code> agar override aman.</p>
      <button class="btn pri" style="width:100%;" onclick="openMod()">Pratinjau Dialog Modal</button>
    </div>
  </div>
  <div id="mod" class="modal-bg" onclick="if(event.target===this) closeMod()">
    <div class="modal">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <b>Komponen Modal (fixed inset-0 z-50)</b>
        <button class="btn sm" onclick="closeMod()">✕</button>
      </div>
      <p style="color:var(--muted);line-height:1.5;">Modal mewarisi variabel tema aktif secara otomatis di mode terang maupun gelap.</p>
      <div style="display:flex;justify-content:flex-end;gap:8px;">
        <button class="btn" onclick="closeMod()">Tutup</button>
        <button class="btn pri" onclick="closeMod()">Konfirmasi</button>
      </div>
    </div>
  </div>
  <script>
    function togDark() {
      var b = document.body;
      b.setAttribute('data-dark', b.getAttribute('data-dark') === '1' ? '0' : '1');
    }
    function setAcc(a) { document.body.setAttribute('data-accent', a); }
    function openMod() { document.getElementById('mod').classList.add('open'); }
    function closeMod() { document.getElementById('mod').classList.remove('open'); }
  </script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Checklist Kompetensi Mahir Tailwind CSS Sebelum Rilis Produksi',
      text: '<p>Pastikan 6 hal berikut sudah terpenuhi di proyek Anda: (1) Konfigurasi token terpusat di <code>@theme</code>; (2) Tidak ada string kelas dinamis terpotong; (3) Plugin <code>prettier-plugin-tailwindcss</code> aktif; (4) Navigasi keyboard <code>focus-visible:</code> &amp; <code>motion-reduce:</code> teruji; (5) Dukungan <code>dark:</code> atau tema semantik kontras memenuhi standar WCAG; (6) Komponen UI berulang memakai helper <code>cn()</code> + CVA.</p>'
    },
    {
      type: 'warn',
      title: 'Jangan Melupakan Aksesibilitas Modal & Dialog di Dunia Nyata',
      text: '<p>Di simulasi statis di atas, modal dibuka-tutup memakai CSS kelas sederhana. Pada aplikasi produksi, pastikan modal memakai elemen HTML native <code>&lt;dialog&gt;</code> (yang punya backdrop bawaan &amp; tombol <code>Esc</code>) atau library Headless UI seperti Radix Dialog untuk memastikan <i>focus trap</i> dan ARIA <i>screen reader</i> sempurna.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Design System', 'Kumpulan standar token desain dan komponen UI reusable yang menjaga konsistensi seluruh produk digital.'],
        ['Semantic Color Token', 'Nama token warna yang mencerminkan peran antarmuka (canvas, surface, line, ink, brand) dibanding kode warna fisik.'],
        ['Button Reusability', 'Pola merancang satu komponen <Button /> dengan varian terkontrol (CVA) yang tetap aman menerima override className via cn().'],
        ['WCAG Contrast', 'Standar rasio kecerahan minimum antara teks dan latar (minimal 4.5:1 untuk teks normal) di mode terang maupun gelap.'],
        ['Focus Trap', 'Mekanisme agar tombol Tab saat modal terbuka tetap berputar di dalam modal dan tidak kabur ke elemen di belakang overlay.'],
        ['Production Checklist', 'Daftar audit kualitas akhir (purge aman, Prettier sorting, responsivitas, dark mode, aksesibilitas) sebelum deploy.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Bangun satu halaman UI Kit lokal yang berisi komponen <b>Button</b>, <b>Card</b>, <b>Badge</b>, <b>Alert</b>, dan <b>Modal</b> menggunakan token <code>@theme inline</code> untuk Light Mode, Dark Mode, dan minimal dua tema aksen kustom.</li><li>Implementasikan komponen <code>&lt;Button variant="primary" size="lg" /&gt;</code> di proyek React atau Vue memakai <code>clsx</code>, <code>tailwind-merge</code>, dan <code>CVA</code>, lalu uji meng-override padding serta radiusnya dari luar komponen.</li><li>Jalankan <code>npx prettier --check .</code> dan <code>npm run build</code> untuk memverifikasi seluruh kelas terurut rapi dan bundle CSS produksi sudah ter-tree-shake optimal.</li><li><b>Checkpoint:</b> Anda telah menuntaskan seluruh roadmap Tailwind CSS dari 0 sampai Mahir dan siap membangun antarmuka web modern berskala produksi!</li></ol>'
    }
  ],
  recap: [
    'Token semantik di <code>@theme inline</code> memungkinkan <b>Light Mode</b>, <b>Dark Mode</b>, dan tema warna kustom bekerja serempak pada seluruh komponen UI.',
    'Komponen reusable (<b>Button, Card, Badge, Alert, Modal</b>) paling efektif dibangun dengan <code>CVA</code> + helper <code>cn()</code> (<code>clsx</code> + <code>tailwind-merge</code>).',
    'Pastikan komponen interaktif seperti Modal memperhatikan aksesibilitas (<code>&lt;dialog&gt;</code> / Headless UI, <code>focus-visible:</code>, dan rasio kontras).',
    'Dengan menguasai arsitektur Oxide v4, layout responsif, relational variants, dan ekosistem produksi, Anda siap menggunakan Tailwind CSS di proyek skala apa pun.'
  ]
});
