/* ============================================================
   Pelajaran Tailwind CSS — 15: Component-Driven UI: clsx, tailwind-merge, CVA & Headless UI
   (Fase 6: Skala Produksi & Ekosistem Modern)
   ============================================================ */
'use strict';

window.TAILWIND_LESSONS = window.TAILWIND_LESSONS || [];

window.TAILWIND_LESSONS.push({
  id: 'komponen-clsx-tailwind-merge-cva',
  title: 'Component-Driven UI: clsx, tailwind-merge, CVA & Headless UI',
  chapter: 'Skala Produksi & Ekosistem Modern',
  duration: '20 menit',
  intro: [
    'Ketika proyek berkembang bersama React, Vue, Next.js, atau Svelte, menyalin-tempel 12 kelas Tailwind yang sama untuk setiap tombol atau badge akan cepat menyulitkan pemeliharaan. Namun alih-alih membungkus kelas tersebut ke CSS memakai <code>@apply</code>, praktik terbaik di framework modern adalah <b>memecah pengulangan menjadi komponen UI</b> (<code>&lt;Button /&gt;</code>, <code>&lt;Badge /&gt;</code>, <code>&lt;Card /&gt;</code>).',
    'Masalah baru muncul saat komponen mulai menerima prop <code>className</code> dari luar: jika komponen tombol sudah punya <code>bg-sky-600 px-4</code> lalu pemanggil mengirim <code>className="bg-rose-600 px-8"</code>, penggabungan string biasa menghasilkan konflik CSS karena urutan kelas di stylesheet, bukan urutan di HTML! Solusi standarnya adalah menggabungkan <b><code>clsx</code></b> dan <b><code>tailwind-merge</code></b> dalam fungsi helper <code>cn()</code>.',
    'Untuk komponen dengan banyak kombinasi ukuran dan warna, kita memakai <b>CVA (Class Variance Authority)</b> atau <b>Tailwind Variants</b>, serta memadukannya dengan ekosistem komponen tanpa gaya (<i>Headless UI</i>) seperti <b>Shadcn UI</b>, <b>Radix UI</b>, dan <b>Headless UI</b>.'
  ],
  objectives: [
    'Menerapkan pola component-driven di React/Vue/Next.js daripada abstraksi @apply di CSS',
    'Menggabungkan clsx dan tailwind-merge menjadi fungsi cn() untuk menangani kelas kondisional dan override prop className secara aman',
    'Membangun sistem varian komponen bertipe aman (variant, size, compoundVariants) menggunakan CVA',
    'Mengenal ekosistem Headless UI (Shadcn UI, Radix UI, Headless UI) yang memisahkan aksesibilitas perilaku dari styling Tailwind'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Mengapa <code>clsx</code> + <code>tailwind-merge</code> (Helper <code>cn</code>) Wajib di Produksi?</h3><p>Dua pustaka kecil ini memiliki peran yang saling melengkapi:</p><table><thead><tr><th>Library</th><th>Tugas Utama</th><th>Contoh Masalah yang Diselesaikan</th></tr></thead><tbody><tr><td><code>clsx</code></td><td>Menyusun string kelas secara kondisional dan mengabaikan nilai <code>false</code>, <code>null</code>, <code>undefined</code></td><td><code>clsx("btn", isLoading &amp;&amp; "opacity-50", { "ring-2": hasError })</code></td></tr><tr><td><code>tailwind-merge</code> (<code>twMerge</code>)</td><td>Menghapus kelas Tailwind yang saling bertentangan dan hanya menyisakan kelas terakhir</td><td><code>twMerge("px-4 bg-sky-600", "px-8 bg-rose-600")</code> → <code>"px-8 bg-rose-600"</code></td></tr><tr><td><b><code>cn()</code></b></td><td>Gabungan keduanya: <code>twMerge(clsx(inputs))</code></td><td>Standar industri (dipakai di Shadcn UI) agar <code>className</code> luar selalu menang bersih</td></tr></tbody></table>`
    },
    {
      type: 'example',
      title: 'Membuat helper cn() (clsx + tailwind-merge) dan menerapkannya pada komponen React',
      lang: 'tsx',
      output: false,
      code: `// src/lib/utils.ts (npm install clsx tailwind-merge)
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// src/components/Alert.tsx
interface AlertProps {
  tone?: 'info' | 'danger';
  className?: string;
  children: React.ReactNode;
}

export function Alert({ tone = 'info', className, children }: AlertProps) {
  return (
    <div
      className={cn(
        'rounded-xl border p-4 text-sm',
        tone === 'info' && 'border-sky-200 bg-sky-50 text-sky-900',
        tone === 'danger' && 'border-rose-200 bg-rose-50 text-rose-900',
        className // override dari luar pasti menang atas p-4 atau bg-* bawaan
      )}
    >
      {children}
    </div>
  );
}`,
      explain: [
        'Tanpa <code>twMerge</code>, mengirim <code>&lt;Alert className="p-8 bg-amber-50" /&gt;</code> berisiko tetap memakai <code>p-4</code> jika posisi <code>p-4</code> berada di bawah <code>p-8</code> dalam file CSS hasil build.',
        '<code>cn()</code> memastikan konflik pada grup properti yang sama (misal <code>p-4</code> vs <code>p-8</code>, atau <code>bg-sky-50</code> vs <code>bg-amber-50</code>) diselesaikan secara semantik, bukan acak.'
      ]
    },
    {
      type: 'example',
      title: 'Membangun varian terstruktur dengan Class Variance Authority (CVA)',
      lang: 'tsx',
      output: false,
      code: `// npm install class-variance-authority
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../lib/utils';

const buttonVariants = cva(
  // Kelas dasar yang selalu menempel di semua varian tombol
  'inline-flex items-center justify-center rounded-lg font-semibold transition focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50',
  {
    variants: {
      variant: {
        primary: 'bg-sky-600 text-white hover:bg-sky-700 focus-visible:ring-sky-500',
        outline: 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-50',
        danger:  'bg-rose-600 text-white hover:bg-rose-700 focus-visible:ring-rose-500',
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

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof buttonVariants>;

export function Button({ variant, size, className, ...props }: ButtonProps) {
  return <button className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}`,
      explain: [
        '<b>CVA</b> memberi tipe TypeScript otomatis (<code>VariantProps</code>) sehingga IDE memvalidasi nilai <code>variant="primary"</code> atau <code>size="lg"</code> langsung saat mengetik.',
        'Memanggil <code>cn(buttonVariants({ variant, size }), className)</code> merupakan pola resmi <b>Shadcn UI</b>: varian dikelola CVA, lalu pengesampingan khusus dari prop <code>className</code> dirapikan oleh <code>tailwind-merge</code>.'
      ]
    },
    {
      type: 'text',
      html: `<h3>Ekosistem Headless UI + Tailwind CSS</h3><p>Komponen interaktif seperti <i>Dialog/Modal</i>, <i>Dropdown Menu</i>, <i>Combobox</i>, dan <i>Popover</i> membutuhkan perilaku aksesibilitas yang sangat rumit: <i>focus trapping</i>, navigasi panah keyboard, <code>aria-expanded</code>, dan tombol <code>Esc</code>. Menulisnya dari nol rawan bug. Karena itu lahir ekosistem <b>Headless UI</b> yang menyediakan logika + aksesibilitas tanpa memaksakan tampilan visual apa pun, sehingga 100% bebas Anda hias memakai Tailwind:</p><ul><li><b>Radix UI / Headless UI / AriaKit:</b> library primitif tanpa styling (un-styled primitives) untuk React atau Vue.</li><li><b>Shadcn UI:</b> bukan library npm tradisional, melainkan kumpulan resep komponen berbasis Radix UI + Tailwind + CVA + <code>cn()</code> yang disalin langsung ke folder kode proyek Anda agar kendali penuh tetap di tangan tim.</li></ul>`
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: Cara Kerja cn() (clsx + tailwind-merge) Mengatasi Konflik Kelas',
      lang: 'html',
      hint: 'Pilih varian CVA tombol dan masukkan kelas override (misal bg-emerald-600 px-8 rounded-full) untuk melihat perbedaan string mentah vs hasil tailwind-merge.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; margin: 14px; background: #f8fafc; color: #0f172a; font-size: 13px; }
  .panel { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; background: #fff; border: 1px solid #e2e8f0; border-radius: 10px; padding: 12px; margin-bottom: 12px; }
  label { display: block; font-size: 11px; font-weight: 700; margin-bottom: 4px; color: #475569; }
  select, input { width: 100%; box-sizing: border-box; padding: 6px 8px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 12px; }
  .stage { background: #fff; border: 1px solid #e2e8f0; border-radius: 10px; padding: 16px; display: flex; align-items: center; justify-content: space-between; gap: 12px; }
  .btn-demo { border: 0; font-weight: 700; cursor: pointer; transition: all 0.15s; }
  .log { margin-top: 10px; background: #0f172a; color: #e2e8f0; padding: 10px 12px; border-radius: 8px; font-family: ui-monospace, monospace; font-size: 11.5px; line-height: 1.6; }
  .bad { color: #fda4af; }
  .good { color: #6ee7b7; }
</style>
</head>
<body>
  <div class="panel">
    <div>
      <label>variant (CVA)</label>
      <select id="vr">
        <option value="primary">primary (bg-sky-600)</option>
        <option value="outline">outline (bg-white)</option>
        <option value="danger">danger (bg-rose-600)</option>
      </select>
    </div>
    <div>
      <label>size (CVA)</label>
      <select id="sz">
        <option value="sm">sm (px-3 h-8)</option>
        <option value="md" selected>md (px-4 h-10)</option>
        <option value="lg">lg (px-6 h-12)</option>
      </select>
    </div>
    <div>
      <label>Override prop className</label>
      <input id="ov" value="bg-emerald-600 px-8 rounded-full">
    </div>
  </div>
  <div class="stage">
    <div>Pratinjau <code>&lt;Button /&gt;</code> dengan <code>cn()</code>:</div>
    <button id="preview" class="btn-demo">Simpan Data</button>
  </div>
  <div class="log" id="log"></div>
  <script>
    var base = ['inline-flex', 'items-center', 'rounded-lg', 'font-semibold'];
    var vMap = {
      primary: ['bg-sky-600', 'text-white'],
      outline: ['border', 'border-slate-300', 'bg-white', 'text-slate-800'],
      danger: ['bg-rose-600', 'text-white']
    };
    var sMap = {
      sm: ['h-8', 'px-3', 'text-xs'],
      md: ['h-10', 'px-4', 'text-sm'],
      lg: ['h-12', 'px-6', 'text-base']
    };
    function groupOf(cls) {
      if (/^bg-/.test(cls)) return 'bg';
      if (/^text-(white|slate)/.test(cls)) return 'text-clr';
      if (/^text-(xs|sm|base|lg|xl)/.test(cls)) return 'text-sz';
      if (/^px-/.test(cls)) return 'px';
      if (/^h-/.test(cls)) return 'h';
      if (/^rounded/.test(cls)) return 'rounded';
      return cls;
    }
    function simpleMerge(arr) {
      var seen = {}, res = [];
      for (var i = arr.length - 1; i >= 0; i--) {
        var c = arr[i].trim();
        if (!c) continue;
        var g = groupOf(c);
        if (!seen[g]) { seen[g] = true; res.unshift(c); }
      }
      return res;
    }
    var vr = document.getElementById('vr'), sz = document.getElementById('sz'), ov = document.getElementById('ov');
    function update() {
      var ovList = ov.value.trim().split(/\s+/).filter(Boolean);
      var raw = base.concat(vMap[vr.value], sMap[sz.value], ovList);
      var merged = simpleMerge(raw);
      var btn = document.getElementById('preview');
      var bg = '#0284c7', clr = '#fff', px = '16px', h = '40px', rad = '8px', brd = 'none';
      merged.forEach(function (c) {
        if (c === 'bg-white') { bg = '#ffffff'; brd = '1px solid #cbd5e1'; }
        if (c === 'bg-rose-600') bg = '#e11d48';
        if (c === 'bg-emerald-600') bg = '#059669';
        if (c === 'bg-sky-600') bg = '#0284c7';
        if (c === 'text-slate-800') clr = '#1e293b';
        if (c === 'text-white') clr = '#ffffff';
        if (c === 'px-3') px = '12px';
        if (c === 'px-4') px = '16px';
        if (c === 'px-6') px = '24px';
        if (c === 'px-8') px = '32px';
        if (c === 'h-8') h = '32px';
        if (c === 'h-10') h = '40px';
        if (c === 'h-12') h = '48px';
        if (c === 'rounded-full') rad = '9999px';
      });
      btn.style.background = bg; btn.style.color = clr; btn.style.padding = '0 ' + px;
      btn.style.height = h; btn.style.borderRadius = rad; btn.style.border = brd;
      document.getElementById('log').innerHTML =
        '<div class="bad">Tanpa tailwind-merge (konflik): ' + raw.join(' ') + '</div>' +
        '<div class="good">Dengan cn() / tailwind-merge: ' + merged.join(' ') + '</div>';
    }
    vr.onchange = sz.onchange = ov.oninput = update;
    update();
  </script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Aktifkan Dukungan tailwind-merge untuk Token Kustom',
      text: '<p>Jika Anda mendefinisikan token kustom dengan prefiks tidak standar di <code>@theme</code> (misalnya ukuran teks kustom <code>text-display</code>), beri tahu <code>extendTailwindMerge</code> agar <code>tailwind-merge</code> tidak mengira <code>text-display</code> bentrok dengan <code>text-white</code> (warna teks).</p>'
    },
    {
      type: 'warn',
      title: 'Jangan Menyembunyikan Semua Prop Komponen Di Balik className Bebas',
      text: '<p>Untuk komponen yang dipakai seluruh tim (Design System), sediakan prop semantik yang terstruktur (<code>variant="primary"</code>, <code>size="lg"</code>) lewat CVA, dan jadikan <code>className</code> hanya sebagai pintu darurat untuk penyesuaian margin atau lebar eksternal (misal <code>mt-4 w-full</code>), bukan untuk mengganti-ganti desain komponen seenaknya.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Component-Driven', 'Pola menghindari duplikasi kelas Tailwind dengan membungkus markup menjadi komponen JS/Framework (React/Vue/Svelte).'],
        ['clsx', 'Library mungil untuk menggabungkan nama kelas secara kondisional dari string, array, atau objek boolean.'],
        ['tailwind-merge', 'Library yang menyelesaikan bentrokan antar-utility class Tailwind sehingga kelas override terakhir selalu menang.'],
        ['cn()', 'Fungsi utilitas gabungan twMerge(clsx(...)) yang menjadi konvensi umum pada proyek Tailwind modern.'],
        ['CVA', 'Class Variance Authority — library untuk mendefinisikan varian komponen (variant, size) secara terstruktur dan type-safe.'],
        ['Headless UI', 'Pola komponen yang menyediakan logika aksesibilitas & keyboard lengkap tanpa styling visual sehingga bebas ditata Tailwind.'],
        ['Shadcn UI', 'Koleksi komponen siap salin berbasis Radix UI, Tailwind CSS, CVA, dan cn() yang dimiliki penuh oleh proyek Anda.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat file utilitas <code>cn.ts</code> yang menggabungkan <code>clsx</code> dan <code>twMerge</code>, lalu uji di console: <code>cn("p-4 bg-sky-500", false &amp;&amp; "hidden", "p-8 bg-rose-500")</code>.</li><li>Bangun komponen <code>&lt;Badge /&gt;</code> memakai CVA dengan 4 varian (<code>neutral</code>, <code>success</code>, <code>warning</code>, <code>danger</code>) dan 2 ukuran (<code>sm</code>, <code>md</code>).</li><li>Uji pemanggilan <code>&lt;Badge variant="success" className="rounded-md px-4"&gt;Aktif&lt;/Badge&gt;</code> dan pastikan <code>rounded-md</code> mengalahkan <code>rounded-full</code> bawaan badge.</li><li><b>Checkpoint:</b> Anda memahami pola <i>component-driven</i>, mampu mengimplementasikan <code>cn()</code>, membangun sistem varian dengan CVA, dan memahami posisi ekosistem Headless UI / Shadcn UI.</li></ol>'
    }
  ],
  recap: [
    'Pecah pengulangan kelas Tailwind menjadi komponen framework (React/Vue/Svelte), bukan menumpuk <code>@apply</code> di CSS.',
    'Gabungkan <code>clsx</code> + <code>tailwind-merge</code> menjadi helper <code>cn()</code> agar kelas kondisional dan <code>className</code> override bebas konflik.',
    'Gunakan <b>CVA (Class Variance Authority)</b> untuk menyusun varian <code>variant</code> dan <code>size</code> yang konsisten serta aman secara tipe.',
    'Ekosistem <b>Headless UI</b> (Radix UI, Headless UI, Shadcn UI) menangani aksesibilitas dan perilaku kompleks agar Tailwind fokus ke tampilan.'
  ]
});
