/* ============================================================
   Pelajaran Tailwind CSS — 10: Relational Variants: group, peer & has-*
   (Fase 4: Variants, Modifiers & Interaktivitas)
   ============================================================ */
'use strict';

window.TAILWIND_LESSONS = window.TAILWIND_LESSONS || [];

window.TAILWIND_LESSONS.push({
  id: 'relational-variants-group-peer-has',
  title: 'Relational Variants: group, peer & has-*',
  chapter: 'Variants, Modifiers & Interaktivitas',
  duration: '19 menit',
  intro: [
    'Pada antarmuka nyata, sering kali interaksi pada <b>satu elemen</b> harus mengubah tampilan <b>elemen lain</b>. Misalnya: saat kursor diarahkan ke seluruh kartu, hanya ikon panah di sudut kanan yang bergeser; saat sebuah checkbox dicentang, teks label di sebelahnya dicoret; atau saat salah satu radio button di dalam kartu dipilih, seluruh bingkai kartu berubah biru.',
    'Tailwind CSS memecahkan tiga arah relasi DOM ini secara murni deklaratif tanpa satu baris pun JavaScript melalui tiga relational variants: <b><code>group</code></b> (induk memengaruhi anak), <b><code>peer</code></b> (saudara sebelumnya memengaruhi saudara berikutnya), dan <b><code>has-*</code></b> (anak memengaruhi induk).',
    'Di pelajaran ini kita menguasai ketiga pola relasi tersebut, termasuk fitur canggih <b>Named Groups</b> (<code>group/card</code>) dan <b>Named Peers</b> (<code>peer/email</code>) untuk komponen bersarang agar tidak saling bertabrakan.'
  ],
  objectives: [
    'Menggunakan group dan group-hover: / group-focus: untuk menata elemen anak berdasarkan state induknya',
    'Memisahkan komponen bersarang memakai named groups (group/card, group-hover/card:) dan named peers (peer/email)',
    'Menggunakan peer dan peer-checked: / peer-invalid: / peer-focus: untuk menata elemen saudara berikutnya',
    'Menerapkan variant has-* (seperti has-checked: atau has-[:invalid]:) untuk menata induk berdasarkan kondisi anaknya'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Tiga Arah Relasi DOM: <code>group</code>, <code>peer</code>, dan <code>has-*</code></h3><p>Agar tidak tertukar dalam memilih mana yang paling tepat, pahami arah aliran pengaruh antar-elemen pada pohon HTML:</p><figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 205" width="760" role="img" aria-label="Perbandingan arah relasi group, peer, dan has-* di Tailwind CSS">
        <rect x="16" y="18" width="230" height="170" rx="10" class="u-box"/>
        <text x="131" y="44" class="u-title">1. group (Induk -&gt; Anak)</text>
        <rect x="38" y="62" width="186" height="40" rx="6" class="u-hl"/>
        <text x="131" y="86" class="u-sub" text-anchor="middle">Induk: class="group"</text>
        <line x1="131" y1="104" x2="131" y2="128" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="38" y="132" width="186" height="40" rx="6" class="u-hd"/>
        <text x="131" y="156" class="u-lbl" text-anchor="middle">Anak: group-hover:translate-x-1</text>

        <rect x="265" y="18" width="230" height="170" rx="10" class="u-box"/>
        <text x="380" y="44" class="u-title">2. peer (Kakak -&gt; Adik)</text>
        <rect x="287" y="62" width="186" height="40" rx="6" class="u-hl"/>
        <text x="380" y="86" class="u-sub" text-anchor="middle">Saudara 1: class="peer"</text>
        <line x1="380" y1="104" x2="380" y2="128" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="287" y="132" width="186" height="40" rx="6" class="u-hd"/>
        <text x="380" y="156" class="u-lbl" text-anchor="middle">Saudara 2: peer-checked:line-through</text>

        <rect x="514" y="18" width="230" height="170" rx="10" class="u-box"/>
        <text x="629" y="44" class="u-title">3. has-* (Anak -&gt; Induk)</text>
        <rect x="536" y="62" width="186" height="40" rx="6" class="u-hd"/>
        <text x="629" y="86" class="u-lbl" text-anchor="middle">Induk: has-checked:bg-sky-50</text>
        <line x1="629" y1="130" x2="629" y2="106" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="536" y="132" width="186" height="40" rx="6" class="u-hl"/>
        <text x="629" y="156" class="u-sub" text-anchor="middle">Anak: &lt;input type="checkbox"&gt;</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 10.1</b> — <code>group</code> mengalir turun ke anak, <code>peer</code> mengalir ke saudara berikutnya, sedangkan <code>has-*</code> mengamati kondisi anak dari level induk.</figcaption></figure>`
    },
    {
      type: 'example',
      title: 'Named Groups (group/card & group/btn) agar state bersarang tidak bocor',
      lang: 'html',
      output: false,
      code: `<!-- Kartu diberi nama group/card -->
<a href="#detail" class="group/card block rounded-xl border border-slate-200 bg-white p-5 hover:border-sky-400">
  <h3 class="font-bold text-slate-900 group-hover/card:text-sky-600">
    Panduan Desain Sistem
  </h3>
  <p class="mt-1 text-sm text-slate-600">Klik kartu untuk membaca modul lengkap.</p>

  <!-- Tombol di dalam kartu punya group/btn sendiri yang independen -->
  <span class="group/btn mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-sky-600">
    <span>Baca Selengkapnya</span>
    <span class="transition-transform group-hover/card:translate-x-1 group-hover/btn:scale-125">→</span>
  </span>
</a>`,
      explain: [
        'Tanpa nama khusus (<code>/card</code> dan <code>/btn</code>), kelas <code>group-hover:</code> selalu terikat ke leluhur <code>.group</code> terdekat dan sulit dibedakan bila ada dua level group bersarang.',
        'Dengan <code>group/card</code> dan <code>group-hover/card:translate-x-1</code>, panah bergeser setiap kali kartu di-hover, sementara pembesaran <code>group-hover/btn:scale-125</code> hanya aktif saat kursor menyentuh teks tombol.'
      ]
    },
    {
      type: 'example',
      title: 'Named Peer (peer/email) untuk pesan validasi & has-checked: pada kartu pilihan',
      lang: 'html',
      output: false,
      code: `<!-- 1. Peer + Named Peer: pesan error muncul otomatis jika input email tidak valid -->
<div>
  <label class="block text-sm font-medium text-slate-700">Alamat Email</label>
  <input type="email" placeholder="contoh@domain.com"
    class="peer/email mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm invalid:border-rose-500">
  <p class="mt-1 hidden text-xs text-rose-600 peer-invalid/email:block">
    Format email belum valid.
  </p>
</div>

<!-- 2. has-*: induk berubah warna latar & border saat radio di dalamnya dicentang -->
<label class="mt-4 flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 p-4 has-checked:border-sky-600 has-checked:bg-sky-50">
  <span class="text-sm font-semibold text-slate-800">Pembayaran Instan (QRIS)</span>
  <input type="radio" name="pay" class="size-4 accent-sky-600">
</label>`,
      explain: [
        'Pada bagian pertama, elemen <code>&lt;p&gt;</code> disembunyikan dengan <code>hidden</code> dan berubah menjadi <code>block</code> lewat <code>peer-invalid/email:block</code> ketika saudaranya (<code>.peer/email</code>) berada dalam kondisi tidak valid.',
        'Pada bagian kedua, di Tailwind v4 Anda bisa menulis <code>has-checked:</code> secara langsung (atau <code>has-[:checked]:</code> pada v3.4+) sehingga seluruh <code>&lt;label&gt;</code> pembungkus menyorotkan bingkai biru saat radio di dalamnya dipilih — tanpa JavaScript sama sekali!'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: Uji group, peer, dan has-* Tanpa JavaScript',
      lang: 'html',
      hint: 'Arahkan kursor ke kartu group, centang checkbox peer untuk mencoret tugas, dan pilih paket pembayaran untuk memicu gaya has-checked pada induk.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; margin: 14px; background: #f8fafc; color: #0f172a; font-size: 13px; }
  .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
  .box { background: #fff; border: 1px solid #e2e8f0; border-radius: 10px; padding: 12px; }
  /* 1. Simulasi group */
  .grp-card { display: block; border: 1px solid #cbd5e1; border-radius: 8px; padding: 12px; text-decoration: none; color: inherit; transition: border-color 0.2s; }
  .grp-card:hover { border-color: #0284c7; }
  .grp-title { font-weight: 700; transition: color 0.2s; }
  .grp-card:hover .grp-title { color: #0284c7; }
  .grp-arrow { display: inline-block; transition: transform 0.2s; font-weight: 700; color: #0284c7; }
  .grp-card:hover .grp-arrow { transform: translateX(6px); }
  /* 2. Simulasi peer */
  .todo-row { display: flex; align-items: center; gap: 8px; padding: 8px; border-radius: 6px; background: #f8fafc; margin-top: 8px; cursor: pointer; }
  .peer-chk:checked ~ .peer-txt { text-decoration: line-through; color: #94a3b8; }
  /* 3. Simulasi has-* */
  .opt-card { display: flex; align-items: center; justify-content: space-between; border: 1.5px solid #cbd5e1; border-radius: 8px; padding: 9px 10px; margin-top: 8px; cursor: pointer; transition: all 0.15s; }
  .opt-card:has(:checked) { border-color: #0284c7; background: #f0f9ff; box-shadow: 0 0 0 2px rgba(14,165,233,0.18); }
</style>
</head>
<body>
  <div class="grid">
    <div class="box">
      <div style="font-weight:700;margin-bottom:8px;">1. group (Hover kartu)</div>
      <a href="#0" class="grp-card" onclick="return false">
        <div class="grp-title">Kartu Interaktif</div>
        <div style="font-size:12px;color:#64748b;margin:4px 0;">Hover kartu ini untuk menggerakkan panah.</div>
        <span class="grp-arrow">Lanjut →</span>
      </a>
    </div>
    <div class="box">
      <div style="font-weight:700;">2. peer (Centang tugas)</div>
      <label class="todo-row">
        <input type="checkbox" class="peer-chk">
        <span class="peer-txt">Pelajari peer-checked:</span>
      </label>
      <label class="todo-row">
        <input type="checkbox" class="peer-chk" checked>
        <span class="peer-txt">Tugas selesai dicoret CSS</span>
      </label>
    </div>
    <div class="box">
      <div style="font-weight:700;">3. has-* (Pilih metode)</div>
      <label class="opt-card">
        <span style="font-weight:600;">Transfer Bank</span>
        <input type="radio" name="pm" checked>
      </label>
      <label class="opt-card">
        <span style="font-weight:600;">Dompet Digital</span>
        <input type="radio" name="pm">
      </label>
    </div>
  </div>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Gunakan has-* untuk Menggantikan Pola peer yang Memerlukan Urutan Terbalik',
      text: '<p>Karena CSS sibling combinator (<code>~</code>) hanya bisa melihat saudara <i>setelahnya</i>, sebelumnya label tidak bisa bereaksi terhadap input yang berada di belakangnya. Dengan <code>has-*</code> pada elemen induk (misalnya <code>&lt;div class="has-[input:focus]:border-sky-500"&gt;</code>), posisi <code>&lt;label&gt;</code> dan <code>&lt;input&gt;</code> bebas diletakkan di urutan mana saja!</p>'
    },
    {
      type: 'warn',
      title: 'Aturan Emas peer: Elemen peer Wajib Datang Sebelum Targetnya',
      text: '<p>Variant <code>peer-*</code> bekerja menggunakan CSS general sibling selector (<code>.peer:state ~ ...</code>). Artinya, elemen yang diberi kelas <code>peer</code> <b>harus merupakan saudara kandung yang posisinya lebih dulu di HTML</b> daripada elemen yang memakai <code>peer-checked:</code> atau <code>peer-invalid:</code>. Jika ditaruh di parent berbeda atau setelahnya, <code>peer-*</code> tidak akan bekerja.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['group', 'Kelas penanda pada elemen induk agar elemen anak dapat merespons state induk memakai group-hover:, group-focus:, dll.'],
        ['Named Group', 'Penamaan group dengan garis miring (group/card dan group-hover/card:) untuk membedakan beberapa group bersarang.'],
        ['peer', 'Kelas penanda pada elemen saudara sebelumnya agar elemen saudara berikutnya bisa bereaksi dengan peer-*.'],
        ['Named Peer', 'Penamaan peer (peer/email dan peer-invalid/email:) ketika terdapat beberapa kontrol peer di wadah yang sama.'],
        ['has-*', 'Variant berbasis CSS :has() yang menata elemen induk berdasarkan state atau keberadaan elemen anak tertentu.'],
        ['has-checked:', 'Shorthand Tailwind v4 untuk menata induk saat input radio/checkbox di dalamnya sedang dicentang.'],
        ['General Sibling (~)', 'Selektor CSS di balik peer yang hanya mampu menargetkan elemen saudara setelahnya dalam induk yang sama.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat kartu fitur dengan <code>group/card</code> di pembungkus luar sehingga saat di-hover, foto di dalamnya membesar sedikit (<code>group-hover/card:scale-105</code>) dan judul berubah warna (<code>group-hover/card:text-sky-600</code>).</li><li>Buat daftar centang (checklist) dengan <code>&lt;input type="checkbox" class="peer"&gt;</code> dan <code>&lt;span class="peer-checked:line-through peer-checked:text-slate-400"&gt;</code> di sebelahnya.</li><li>Buat 3 kartu paket berlangganan yang membungkus <code>&lt;input type="radio" name="plan"&gt;</code>, lalu soroti seluruh kartu yang terpilih memakai <code>has-checked:border-indigo-600 has-checked:bg-indigo-50</code>.</li><li><b>Checkpoint:</b> Anda memahami arah kerja <code>group</code> (induk ke anak), <code>peer</code> (saudara ke saudara berikutnya), <code>has-*</code> (anak ke induk), serta kapan memakai named modifiers (<code>/nama</code>).</li></ol>'
    }
  ],
  recap: [
    '<code>group</code> menata elemen anak berdasarkan state induk; pakai <code>group/nama</code> untuk menghindari konflik pada komponen bersarang.',
    '<code>peer</code> menata saudara <i>setelahnya</i> dalam induk yang sama; gunakan <code>peer/nama</code> jika ada banyak peer sejajar.',
    '<code>has-*</code> (misal <code>has-checked:</code>, <code>has-[:invalid]:</code>) menata elemen induk berdasarkan kondisi anak di dalamnya.',
    'Menggabungkan <code>group</code>, <code>peer</code>, dan <code>has-*</code> memungkinkan banyak komponen interaktif dibangun tanpa JavaScript.'
  ]
});
