/* ============================================================
   Pelajaran Tailwind CSS — 04: Sistem Warna & Tipografi
   (Fase 2: Sistem Desain & Utility Inti)
   ============================================================ */
'use strict';

window.TAILWIND_LESSONS = window.TAILWIND_LESSONS || [];

window.TAILWIND_LESSONS.push({
  id: 'sistem-warna-dan-tipografi',
  title: 'Sistem Warna & Tipografi',
  chapter: 'Sistem Desain & Utility Inti',
  duration: '17 menit',
  intro: [
    'Warna dan tipografi adalah dua elemen paling dominan yang menentukan identitas serta keterbacaan sebuah antarmuka web. Tailwind CSS menyediakan palet warna yang dikurasi secara cermat dari tingkat kecerahan <b>50</b> (sangat terang) hingga <b>950</b> (sangat gelap), sehingga Anda selalu memiliki kombinasi latar, teks, dan border yang harmonis.',
    'Selain itu, Tailwind memiliki sintaks <b>opacity modifier</b> bawaan dengan tanda garis miring (<code>/</code>), misalnya <code>bg-indigo-600/75</code> atau <code>text-slate-900/50</code>, yang memudahkan pembuatan efek transparansi tanpa perlu membuat variabel RGBA terpisah.',
    'Di pelajaran ini kita menguasai palet warna Tailwind (termasuk ruang warna OKLCH yang lebih cerah di v4), aturan kontras, serta seluruh perangkat tipografi mulai dari keluarga font (<code>font-sans</code>, <code>font-serif</code>, <code>font-mono</code>), skala ukuran teks (<code>text-xs</code> sampai <code>text-9xl</code>), tinggi baris (<code>leading-*</code>), hingga jarak huruf (<code>tracking-*</code>).'
  ],
  objectives: [
    'Memanfaatkan skala kecerahan warna 50–950 untuk membangun hierarki latar, teks, dan border yang kontras',
    'Menerapkan opacity modifier (/10, /50, /75, /[0.85]) pada background, teks, dan border',
    'Memilih keluarga font (font-sans, font-serif, font-mono) dan skala ukuran teks (text-xs hingga text-9xl)',
    'Mengatur ketebalan (font-*), line-height (leading-*), letter-spacing (tracking-*), serta pemotongan teks (truncate, line-clamp-*)'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Palet Warna 50–950 &amp; Opacity Modifier</h3><p>Setiap warna bernama di Tailwind (seperti <code>slate</code>, <code>gray</code>, <code>sky</code>, <code>indigo</code>, <code>emerald</code>, <code>rose</code>, <code>amber</code>) memiliki 11 tingkat kecerahan: <code>50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950</code>. Di Tailwind v4, palet ini didefinisikan memakai ruang warna modern <b>OKLCH</b> agar warna pada layar gamut lebar (P3) terlihat jauh lebih hidup dan seragam secara perseptual.</p><table><thead><tr><th>Rentang Skala</th><th>Penggunaan Umum di UI</th><th>Contoh</th></tr></thead><tbody><tr><td><code>50 – 100</code></td><td>Latar halaman, latar badge lembut, hover row</td><td><code>bg-slate-50</code>, <code>bg-emerald-100</code></td></tr><tr><td><code>200 – 300</code></td><td>Border kartu, garis pemisah (divider), track</td><td><code>border-slate-200</code></td></tr><tr><td><code>400 – 500</code></td><td>Ikon sekunder, placeholder, aksen grafis</td><td><code>text-slate-400</code>, <code>bg-sky-500</code></td></tr><tr><td><code>600 – 700</code></td><td>Tombol primer, link aktif, teks badge terang</td><td><code>bg-indigo-600</code>, <code>text-sky-700</code></td></tr><tr><td><code>800 – 950</code></td><td>Judul utama, teks isi, permukaan dark mode</td><td><code>text-slate-900</code>, <code>bg-slate-950</code></td></tr></tbody></table><p>Untuk menambahkan transparansi pada properti warna apa pun (<code>bg-*</code>, <code>text-*</code>, <code>border-*</code>, <code>shadow-*</code>), cukup tambahkan <code>/persentase</code> di akhir kelas, misalnya <code>bg-slate-950/60</code> atau <code>border-sky-500/30</code>.</p>`
    },
    {
      type: 'example',
      title: 'Kombinasi palet warna 50–950 dan opacity modifier pada kartu artikel',
      lang: 'html',
      output: false,
      code: `<article class="rounded-2xl border border-slate-200 bg-white p-6">
  <!-- Badge memakai tingkat 100 untuk latar lembut dan 700/800 untuk teks kontras -->
  <span class="inline-block rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700">
    Desain Sistem
  </span>

  <!-- Overlay atau border transparan memakai opacity modifier /15 dan /75 -->
  <h2 class="mt-4 text-2xl font-bold tracking-tight text-slate-900">
    Membangun Skala Tipografi Modern
  </h2>
  <p class="mt-2 text-base leading-relaxed text-slate-600">
    Kontras teks antara slate-900 dan slate-600 memisahkan judul dari paragraf tanpa terasa pucat.
  </p>

  <div class="mt-5 rounded-lg border border-sky-500/25 bg-sky-500/10 p-3 text-sm text-sky-900">
    Catatan: kotak ini memakai <code>bg-sky-500/10</code> dan <code>border-sky-500/25</code>.
  </div>
</article>`,
      explain: [
        'Memakai tingkat kecerahan yang sama (misal latar <code>100</code> dan teks <code>700</code> pada keluarga warna <code>indigo</code>) menjamin badge terlihat rapi dan memenuhi kontras aksesibilitas WCAG.',
        '<code>bg-sky-500/10</code> menghasilkan warna latar biru langit dengan opasitas 10%, ideal untuk kotak info yang tetap menyatu pada mode terang maupun gelap.'
      ]
    },
    {
      type: 'example',
      title: 'Tipografi: font family, ukuran, leading, tracking, dan pemotongan teks',
      lang: 'html',
      output: false,
      code: `<header class="space-y-3">
  <!-- font-mono + tracking-widest untuk label teknis / eyebrow -->
  <p class="font-mono text-xs font-semibold uppercase tracking-widest text-sky-600">
    RILIS v4.0 · CATATAN PERUBAHAN
  </p>

  <!-- leading-tight rapat cocok untuk headline besar -->
  <h1 class="font-sans text-4xl font-extrabold leading-tight tracking-tight text-slate-900">
    Mesin Baru Lebih Cepat Sepuluh Kali Lipat
  </h1>

  <!-- font-serif + leading-relaxed nyaman untuk kutipan editorial -->
  <blockquote class="border-l-4 border-slate-300 pl-4 font-serif text-lg italic leading-relaxed text-slate-700">
    "Tipografi yang baik terasa tak terlihat; pembaca langsung menyerap maknanya."
  </blockquote>

  <!-- line-clamp-2 memotong paragraf panjang setelah 2 baris dengan elipsis -->
  <p class="line-clamp-2 text-sm leading-6 text-slate-500">
    Pembaruan ini mencakup deteksi berkas otomatis, dukungan CSS-first @theme, dan ruang warna OKLCH tanpa langkah konfigurasi rumit.
  </p>
</header>`,
      explain: [
        'Setiap kelas ukuran font (<code>text-sm</code>, <code>text-xl</code>, <code>text-4xl</code>) sudah membawa pasangan <code>line-height</code> bawaan yang proporsional, tetapi Anda tetap bisa menimpanya dengan <code>leading-tight</code>, <code>leading-relaxed</code>, atau <code>leading-7</code>.',
        '<code>tracking-tight</code> merapatkan jarak antar-huruf pada judul besar agar terasa solid, sedangkan <code>tracking-widest</code> melebarkan huruf kapital kecil pada label.',
        '<code>truncate</code> memotong 1 baris dengan <code>...</code>, sementara <code>line-clamp-2</code> memotong teks multi-baris secara otomatis.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: Studio Skala Warna, Opacity & Tipografi',
      lang: 'html',
      hint: 'Pilih warna aksen, tingkat opacity kotak catatan, ukuran judul, dan leading paragraf untuk melihat komposisi kontras yang pas.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; margin: 14px; background: #f8fafc; color: #0f172a; font-size: 13px; }
  .controls { display: flex; flex-wrap: wrap; gap: 10px; background: #fff; border: 1px solid #e2e8f0; padding: 12px; border-radius: 10px; margin-bottom: 12px; }
  .ctrl-g { flex: 1 1 140px; }
  label { display: block; font-size: 11.5px; font-weight: 700; margin-bottom: 4px; color: #334155; }
  select, input[type="range"] { width: 100%; padding: 4px 6px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 12px; }
  .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px; }
  .badge { display: inline-block; padding: 3px 10px; border-radius: 9999px; font-size: 12px; font-weight: 700; }
  .callout { margin-top: 14px; padding: 10px 12px; border-radius: 8px; font-size: 13px; border: 1px solid; }
  .cls { margin-top: 10px; background: #0f172a; color: #a5f3fc; padding: 9px 12px; border-radius: 8px; font-family: ui-monospace, monospace; font-size: 11.5px; }
</style>
</head>
<body>
  <div class="controls">
    <div class="ctrl-g">
      <label>Keluarga Warna Aksen</label>
      <select id="clr">
        <option value="sky">sky (Biru Langit)</option>
        <option value="indigo">indigo (Nila)</option>
        <option value="emerald">emerald (Hijau)</option>
        <option value="rose">rose (Merah Mawar)</option>
      </select>
    </div>
    <div class="ctrl-g">
      <label>Opacity Callout: <span id="op-lbl">15%</span></label>
      <input id="op" type="range" min="5" max="40" step="5" value="15">
    </div>
    <div class="ctrl-g">
      <label>Ukuran &amp; Leading Judul</label>
      <select id="sz">
        <option value="text-xl|20px|1.25">text-xl (20px)</option>
        <option value="text-2xl|24px|1.2" selected>text-2xl (24px)</option>
        <option value="text-3xl|30px|1.15">text-3xl (30px)</option>
      </select>
    </div>
    <div class="ctrl-g">
      <label>Font Judul</label>
      <select id="ff">
        <option value="font-sans|system-ui, sans-serif">font-sans</option>
        <option value="font-serif|Georgia, serif">font-serif</option>
        <option value="font-mono|ui-monospace, monospace">font-mono</option>
      </select>
    </div>
  </div>
  <div class="card">
    <span id="bdg" class="badge">Artikel Pilihan</span>
    <h2 id="ttl" style="margin:12px 0 6px;color:#0f172a;">Menata Hierarki Visual dengan Skala Tailwind</h2>
    <p style="margin:0;color:#475569;line-height:1.65;">Perpaduan skala warna 50 sampai 950 dan tipografi terukur memudahkan pengguna memindai informasi penting dalam hitungan detik.</p>
    <div id="cal" class="callout">Kotak info menggunakan opacity modifier pada warna aksen yang sama.</div>
  </div>
  <div class="cls" id="cls"></div>
  <script>
    var palette = {
      sky: { bg100: '#e0f2fe', t700: '#0369a1', rgb: '14, 165, 233', t900: '#0c4a6e' },
      indigo: { bg100: '#e0e7ff', t700: '#4338ca', rgb: '99, 102, 241', t900: '#312e81' },
      emerald: { bg100: '#d1fae5', t700: '#047857', rgb: '16, 185, 129', t900: '#064e3b' },
      rose: { bg100: '#ffe4e6', t700: '#be123c', rgb: '244, 63, 94', t900: '#881337' }
    };
    var clr = document.getElementById('clr'), op = document.getElementById('op');
    var sz = document.getElementById('sz'), ff = document.getElementById('ff');
    function update() {
      var p = palette[clr.value], ov = Number(op.value) / 100;
      var szParts = sz.value.split('|'), ffParts = ff.value.split('|');
      var bdg = document.getElementById('bdg');
      bdg.style.background = p.bg100; bdg.style.color = p.t700;
      var ttl = document.getElementById('ttl');
      ttl.style.fontSize = szParts[1]; ttl.style.lineHeight = szParts[2]; ttl.style.fontFamily = ffParts[1];
      var cal = document.getElementById('cal');
      cal.style.background = 'rgba(' + p.rgb + ', ' + ov + ')';
      cal.style.borderColor = 'rgba(' + p.rgb + ', ' + Math.min(1, ov + 0.25) + ')';
      cal.style.color = p.t900;
      document.getElementById('op-lbl').textContent = op.value + '%';
      document.getElementById('cls').textContent = 'Badge: bg-' + clr.value + '-100 text-' + clr.value + '-700 | Judul: ' + ffParts[0] + ' ' + szParts[0] + ' | Callout: bg-' + clr.value + '-500/' + op.value;
    }
    clr.onchange = op.oninput = sz.onchange = ff.onchange = update;
    update();
  </script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Gunakan text-balance untuk Judul Panjang',
      text: '<p>Tambahkan kelas <code>text-balance</code> pada judul (<code>&lt;h1&gt;</code>, <code>&lt;h2&gt;</code>) dan <code>text-pretty</code> pada paragraf agar browser membagi pemenggalan baris secara seimbang dan mencegah satu kata tertinggal sendirian di baris terakhir (<i>orphan word</i>).</p>'
    },
    {
      type: 'warn',
      title: 'Jangan Gunakan Kelas text-* Berdekatan yang Sama Jenisnya',
      text: '<p>Di Tailwind, <code>text-sm</code> mengatur ukuran font sedangkan <code>text-slate-600</code> mengatur warna. Itu tidak konflik. Namun menaruh <code>text-lg text-sm</code> bersamaan atau <code>text-red-500 text-blue-600</code> bersamaan adalah konflik — hanya salah satu yang menang sesuai urutan di stylesheet hasil kompilasi, bukan urutan penulisan di HTML!</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Color Scale 50–950', 'Sebelas tingkat kecerahan warna bawaan Tailwind dari sangat terang (50) hingga nyaris hitam (950).'],
        ['Opacity Modifier', 'Akhiran garis miring seperti /75 atau /50 pada kelas warna untuk mengatur tingkat transparansi alfa.'],
        ['OKLCH', 'Ruang warna modern yang dipakai palet Tailwind v4 untuk menghasilkan warna cerah dan konsisten secara visual.'],
        ['leading-*', 'Utility Tailwind untuk properti CSS line-height (jarak vertikal antar-baris teks).'],
        ['tracking-*', 'Utility Tailwind untuk properti CSS letter-spacing (kerapatan antar-huruf).'],
        ['truncate', 'Gabungan kelas untuk memaksa teks satu baris tidak turun dan diakhiri elipsis (...) saat melampaui lebar.'],
        ['line-clamp-*', 'Utility untuk membatasi tampilan teks maksimal N baris sebelum dipotong dengan elipsis.'],
        ['text-balance', 'Utility CSS modern untuk meratakan panjang baris pada judul agar seimbang secara visual.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat tiga buah badge status (Berhasil, Peringatan, Gagal) memakai kombinasi latar tingkat <code>100</code>, border tingkat <code>200</code>, dan teks tingkat <code>700</code> dari warna <code>emerald</code>, <code>amber</code>, dan <code>rose</code>.</li><li>Rancang sebuah blok artikel dengan label <code>font-mono text-xs uppercase tracking-widest</code>, judul <code>text-3xl font-bold leading-tight text-balance</code>, dan ringkasan <code>line-clamp-2 text-slate-600</code>.</li><li>Buat overlay gelap semi-transparan menggunakan <code>bg-slate-950/60</code> di atas kotak berwarna cerah dan uji keterbacaan teks putih di atasnya.</li><li><b>Checkpoint:</b> Anda memahami sistem warna 50–950, mampu menerapkan <i>opacity modifier</i> dengan tanda <code>/</code>, dan mengatur tipografi secara lengkap memakai <code>font-*</code>, <code>text-*</code>, <code>leading-*</code>, dan <code>tracking-*</code>.</li></ol>'
    }
  ],
  recap: [
    'Skala warna <code>50–950</code> memudahkan pemasangan warna harmonis (misal latar <code>100</code> dengan teks <code>700</code> atau latar putih dengan teks <code>900</code>/<code>600</code>).',
    'Tambahkan <code>/angka</code> (misal <code>bg-indigo-600/75</code>) untuk mengatur transparansi warna tanpa membuat kelas kustom.',
    'Tailwind menyediakan <code>font-sans</code>, <code>font-serif</code>, <code>font-mono</code> serta skala ukuran <code>text-xs</code> sampai <code>text-9xl</code>.',
    'Gunakan <code>leading-*</code> untuk tinggi baris, <code>tracking-*</code> untuk jarak huruf, serta <code>truncate</code> atau <code>line-clamp-*</code> untuk teks panjang.'
  ]
});
