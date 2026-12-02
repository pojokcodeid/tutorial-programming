/* ============================================================
   Pelajaran HTMX — 03: hx-target, hx-swap, dan DOM Lifecycle
   (Fase 2: Mekanisme Inti HTMX)
   ============================================================ */
'use strict';

window.HTMX_LESSONS = window.HTMX_LESSONS || [];

window.HTMX_LESSONS.push({
  id: 'target-swap-lifecycle',
  title: 'hx-target, hx-swap, dan DOM Lifecycle',
  chapter: 'Mekanisme Inti HTMX',
  duration: '22 menit',
  intro: [
    'Mengirim request hanyalah separuh cerita. Bagian yang membuat HTMX terasa ajaib adalah bagaimana fragmen HTML balasan dari server ditempatkan secara presisi ke dalam halaman tanpa mengacak-acak bagian lain. Secara bawaan, HTMX menukar isi di dalam elemen pemicu itu sendiri (<code>this</code>), namun dalam praktik nyata kita hampir selalu ingin memperbarui elemen lain — seperti daftar hasil, baris tabel, atau kartu ringkasan.',
    'Dengan kombinasi <code>hx-target</code> dan <code>hx-swap</code>, Anda dapat menentukan elemen mana yang diperbarui dan bagaimana posisi penyisipannya (mengganti isi dalam, mengganti seluruh elemen, menyisipkan di awal/akhir, hingga menghapus elemen). Lebih jauh lagi, fitur <b>Out-of-Band Swaps (<code>hx-swap-oob</code>)</b> memungkinkan satu respons server memperbarui banyak bagian halaman yang berjauhan secara bersamaan.',
    'Di pelajaran ini kita juga membedah <b>DOM Lifecycle HTMX</b> (Request, Response, Swap, dan Settle) beserta modifier <code>hx-swap</code> seperti scroll, transisi CSS, dan penundaan waktu agar perubahan antarmuka berlangsung mulus.'
  ],
  objectives: [
    'Menentukan target pembaruan DOM memakai CSS selector dan selector relatif (this, closest, find, next, previous)',
    'Memilih strategi hx-swap yang tepat (innerHTML, outerHTML, beforebegin, afterbegin, beforeend, afterend, delete, none)',
    'Menggunakan modifier hx-swap untuk scroll, View Transitions, serta jeda swap dan settle',
    'Menerapkan hx-swap-oob untuk memperbarui beberapa bagian halaman sekaligus serta memahami siklus Request-Response-Swap-Settle'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Menentukan Target dengan <code>hx-target</code> dan Selector Relatif</h3><p>Secara default, jika <code>hx-target</code> tidak ditulis, targetnya adalah elemen pemicu itu sendiri. Anda bisa menggunakan CSS selector standar seperti <code>#daftar-tugas</code> atau <code>.panel-isi</code>, tetapi HTMX juga menyediakan <b>selector relatif</b> yang sangat berguna di dalam komponen berulang (misalnya baris tabel atau kartu produk yang tidak memiliki ID unik pada setiap tombol):</p><table><thead><tr><th>Selector Relatif</th><th>Elemen yang Dipilih</th><th>Contoh Penggunaan</th></tr></thead><tbody><tr><td><code>this</code></td><td>Elemen yang memicu request itu sendiri</td><td>Tombol yang berubah menjadi badge setelah diklik</td></tr><tr><td><code>closest &lt;sel&gt;</code></td><td>Leluhur terdekat (termasuk dirinya) yang cocok</td><td><code>hx-target="closest tr"</code> untuk mengganti satu baris tabel</td></tr><tr><td><code>find &lt;sel&gt;</code></td><td>Elemen anak pertama di dalam pemicu yang cocok</td><td><code>hx-target="find .isi-kartu"</code> pada kartu yang diklik</td></tr><tr><td><code>next &lt;sel&gt;</code> / <code>next</code></td><td>Elemen saudara berikutnya di DOM</td><td><code>hx-target="next .error-msg"</code> di bawah input</td></tr><tr><td><code>previous &lt;sel&gt;</code> / <code>previous</code></td><td>Elemen saudara sebelumnya di DOM</td><td>Memperbarui label tepat di atas tombol</td></tr></tbody></table>'
    },
    {
      type: 'text',
      html: `<h3>Strategi <code>hx-swap</code> dan Siklus Hidup DOM HTMX</h3><p>Setelah target ditemukan, atribut <code>hx-swap</code> menentukan bagaimana HTML dari server dimasukkan. Ada delapan strategi inti yang wajib dikuasai: <code>innerHTML</code> (bawaan), <code>outerHTML</code>, <code>beforebegin</code>, <code>afterbegin</code>, <code>beforeend</code>, <code>afterend</code>, <code>delete</code>, dan <code>none</code>.</p><figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 245" width="760" role="img" aria-label="Posisi penyisipan hx-swap dan siklus hidup DOM HTMX">
        <rect x="16" y="16" width="350" height="214" rx="10" class="u-box"/>
        <text x="191" y="42" class="u-title">Posisi Penyisipan hx-swap</text>
        <rect x="44" y="58" width="294" height="28" rx="6" class="u-hd"/>
        <text x="191" y="76" class="u-sub" text-anchor="middle">beforebegin (tepat sebelum target)</text>
        <rect x="44" y="94" width="294" height="94" rx="8" class="u-hl"/>
        <text x="191" y="112" class="u-lbl" text-anchor="middle">&lt;div id="target"&gt; (outerHTML ganti semua ini)</text>
        <rect x="64" y="120" width="254" height="22" rx="4" class="u-box"/>
        <text x="191" y="135" class="u-lbl" text-anchor="middle">afterbegin (anak paling atas)</text>
        <text x="191" y="156" class="u-lbl" text-anchor="middle">innerHTML mengganti seluruh isi di sini</text>
        <rect x="64" y="160" width="254" height="22" rx="4" class="u-box"/>
        <text x="191" y="175" class="u-lbl" text-anchor="middle">beforeend (anak paling bawah)</text>
        <rect x="44" y="196" width="294" height="28" rx="6" class="u-hd"/>
        <text x="191" y="214" class="u-sub" text-anchor="middle">afterend (tepat sesudah target)</text>

        <rect x="386" y="16" width="358" height="214" rx="10" class="u-box"/>
        <text x="565" y="42" class="u-title">DOM Lifecycle HTMX</text>
        <rect x="414" y="58" width="302" height="32" rx="6" class="u-hd"/>
        <text x="565" y="78" class="u-sub" text-anchor="middle">1. Request (+ class .htmx-request)</text>
        <line x1="565" y1="92" x2="565" y2="104" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="414" y="106" width="302" height="32" rx="6" class="u-hd"/>
        <text x="565" y="126" class="u-sub" text-anchor="middle">2. Response (+ .htmx-swapping)</text>
        <line x1="565" y1="140" x2="565" y2="152" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="414" y="154" width="302" height="32" rx="6" class="u-hl"/>
        <text x="565" y="174" class="u-sub" text-anchor="middle">3. Swap (DOM masuk + .htmx-added)</text>
        <line x1="565" y1="188" x2="565" y2="196" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="414" y="198" width="302" height="26" rx="6" class="u-box"/>
        <text x="565" y="215" class="u-lbl" text-anchor="middle">4. Settle (.htmx-settling dihapus -&gt; transisi CSS)</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 3.1</b> — Kiri: letak penyisipan enam strategi swap di sekitar target. Kanan: empat fase DOM Lifecycle yang menggerakkan kelas CSS otomatis.</figcaption></figure><p>Selain keenam posisi di gambar, terdapat <code>delete</code> (menghapus elemen target dari DOM tanpa memedulikan isi respons) dan <code>none</code> (tidak mengubah target utama sama sekali — sangat berguna saat server hanya memicu header <code>HX-Trigger</code> atau mengirim fragment <code>hx-swap-oob</code>).</p>`
    },
    {
      type: 'example',
      title: 'Berbagai strategi hx-target relatif dan modifier hx-swap',
      lang: 'html',
      output: false,
      code: `<!-- 1. Tambah item baru ke bagian paling bawah daftar -->
<form hx-post="/todos"
      hx-target="#todo-list"
      hx-swap="beforeend scroll:bottom">
  <input type="text" name="title" required>
  <button type="submit">Tambah</button>
</form>
<ul id="todo-list"></ul>

<!-- 2. Hapus baris dengan animasi fade-out 300ms sebelum dihapus dari DOM -->
<tr id="row-9">
  <td>Laporan Bulanan</td>
  <td>
    <button hx-delete="/reports/9"
            hx-target="closest tr"
            hx-swap="outerHTML swap:300ms">
      Hapus
    </button>
  </td>
</tr>

<!-- 3. Memakai View Transitions API dan scroll ke atas target -->
<button hx-get="/articles/page/2"
        hx-target="#article-container"
        hx-swap="innerHTML transition:true show:top settle:200ms">
  Halaman Berikutnya
</button>`,
      explain: [
        'Modifier <code>swap:300ms</code> memberi jeda 300 milidetik saat kelas <code>.htmx-swapping</code> terpasang di elemen lama, sehingga CSS seperti <code>tr.htmx-swapping { opacity: 0; transition: opacity 300ms; }</code> sempat memudar mulus sebelum elemen dihapus.',
        'Modifier <code>settle:200ms</code> menahan kelas <code>.htmx-settling</code> sesudah DOM baru masuk untuk animasi fade-in, sedangkan <code>transition:true</code> mengaktifkan Browser View Transitions API.',
        '<code>scroll:top</code> menggulir container target ke atas, sementara <code>show:top</code> memastikan bagian atas elemen target terlihat di viewport browser.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Out-of-Band Swaps (<code>hx-swap-oob</code>): Update Banyak Area Sekaligus</h3><p>Sering kali satu aksi menghasilkan dua perubahan di bagian halaman yang terpisah. Misalnya, saat pengguna menambahkan item ke keranjang belanja, server perlu memperbarui daftar item di <code>#cart-items</code> sekaligus memperbarui angka badge notifikasi keranjang di navbar (<code>#cart-badge</code>).</p><p>Anda tidak perlu melakukan dua HTTP request terpisah. Cukup kembalikan fragment utama diikuti elemen tambahan yang diberi atribut <code>hx-swap-oob="true"</code> (atau metode swap spesifik seperti <code>hx-swap-oob="innerHTML"</code>) dan <code>id</code> yang sama persis dengan elemen yang ada di halaman.</p>'
    },
    {
      type: 'example',
      title: 'Respons server dengan hx-swap-oob dan animasi CSS lifecycle',
      lang: 'html',
      output: false,
      code: `<!-- Respons HTML dari POST /cart/add -->
<!-- 1. Fragment utama: masuk ke hx-target="#cart-items" (mis. beforeend) -->
<li id="cart-item-7" class="fade-in">
  Buku HTMX Praktis — Rp 95.000
</li>

<!-- 2. Out-of-Band Swap: otomatis mengganti #cart-badge di navbar -->
<span id="cart-badge" hx-swap-oob="true">4 Item</span>

<!-- 3. OOB Swap tambahan: mengupdate total harga dengan strategi innerHTML -->
<strong id="cart-total" hx-swap-oob="innerHTML">Rp 340.000</strong>

<style>
  /* Efek masuk mulus memanfaatkan siklus Swap -> Settle */
  .fade-in.htmx-added { opacity: 0; transform: translateY(-6px); }
  .fade-in { opacity: 1; transition: opacity 250ms ease, transform 250ms ease; }
</style>`,
      explain: [
        'HTMX memindai elemen tingkat atas pada respons HTML: elemen yang memiliki <code>hx-swap-oob</code> dicabut dari respons utama lalu diswap langsung ke elemen DOM ber-ID sama.',
        'Elemen utama (<code>&lt;li id="cart-item-7"&gt;</code>) tetap diproses sesuai <code>hx-target</code> dan <code>hx-swap</code> milik pemicu.',
        'Pada fase Swap, HTMX menyisipkan elemen dengan kelas <code>.htmx-added</code> (opacity 0), lalu pada jeda Settle menghapus kelas itu sehingga CSS <code>transition</code> berjalan mulus.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: uji semua strategi hx-swap dan hx-swap-oob',
      lang: 'html',
      hint: 'Pilih strategi hx-swap yang berbeda dan amati di mana blok baru muncul serta bagaimana badge navbar ikut berubah lewat OOB swap.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  .nav { display: flex; justify-content: space-between; align-items: center; background: #0f172a; color: #fff; padding: 8px 12px; border-radius: 8px; margin-bottom: 10px; }
  .badge { background: #38bdf8; color: #0f172a; padding: 2px 8px; border-radius: 9999px; font-weight: 700; font-size: 12px; }
  .controls { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 10px; }
  button { border: 1px solid #cbd5e1; background: #fff; padding: 6px 10px; border-radius: 6px; cursor: pointer; font-size: 12px; font-weight: 600; }
  button.primary { background: #2563eb; border-color: #2563eb; color: #fff; }
  .wrap { border: 2px dashed #94a3b8; padding: 10px; border-radius: 8px; background: #fff; }
  #target-box { border: 2px solid #2563eb; border-radius: 6px; padding: 8px; background: #eff6ff; }
  .new-node { background: #dcfce7; border: 1px solid #86efac; padding: 5px 8px; border-radius: 4px; margin: 4px 0; font-size: 12px; }
  .log { margin-top: 8px; font-size: 12px; color: #334155; }
</style>
</head>
<body>
<div class="nav">
  <span>Navbar Aplikasi</span>
  <span>Notifikasi OOB: <span class="badge" id="oob-count">0</span></span>
</div>
<div class="controls">
  <button class="primary" data-s="innerHTML">innerHTML</button>
  <button data-s="afterbegin">afterbegin</button>
  <button data-s="beforeend">beforeend</button>
  <button data-s="beforebegin">beforebegin</button>
  <button data-s="afterend">afterend</button>
  <button data-s="outerHTML">outerHTML</button>
  <button data-s="delete">delete</button>
  <button id="reset">Reset DOM</button>
</div>
<div class="wrap" id="playground">
  <div id="target-box">
    <b>#target-box</b> (elemen target awal)
  </div>
</div>
<div class="log" id="log">Klik salah satu strategi hx-swap untuk melihat posisi penyisipan + efek hx-swap-oob.</div>
<script>
  var count = 0;
  var initialHtml = '<div id="target-box"><b>#target-box</b> (elemen target awal)</div>';
  function runSwap(mode) {
    var target = document.getElementById('target-box');
    if (!target) {
      document.getElementById('log').textContent = 'Elemen #target-box sudah diganti/dihapus. Tekan Reset DOM terlebih dahulu.';
      return;
    }
    count++;
    document.getElementById('oob-count').textContent = count;
    var nodeHtml = '<div class="new-node">Node #' + count + ' via <b>' + mode + '</b></div>';
    if (mode === 'innerHTML') target.innerHTML = nodeHtml;
    else if (mode === 'afterbegin') target.insertAdjacentHTML('afterbegin', nodeHtml);
    else if (mode === 'beforeend') target.insertAdjacentHTML('beforeend', nodeHtml);
    else if (mode === 'beforebegin') target.insertAdjacentHTML('beforebegin', nodeHtml);
    else if (mode === 'afterend') target.insertAdjacentHTML('afterend', nodeHtml);
    else if (mode === 'outerHTML') target.outerHTML = '<div id="target-box" class="new-node">Seluruh #target-box diganti via outerHTML (#' + count + ')</div>';
    else if (mode === 'delete') target.remove();
    document.getElementById('log').textContent = 'Swap "' + mode + '" dijalankan. Counter #oob-count ikut naik menjadi ' + count + ' lewat simulasi hx-swap-oob="true".';
  }
  var bs = document.querySelectorAll('.controls button[data-s]');
  for (var i = 0; i < bs.length; i++) {
    bs[i].onclick = function () { runSwap(this.getAttribute('data-s')); };
  }
  document.getElementById('reset').onclick = function () {
    document.getElementById('playground').innerHTML = initialHtml;
    count = 0;
    document.getElementById('oob-count').textContent = '0';
    document.getElementById('log').textContent = 'DOM di-reset ke kondisi awal.';
  };
</script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Mempertahankan ID Saat Memakai outerHTML',
      text: '<p>Jika Anda memakai <code>hx-swap="outerHTML"</code> pada elemen seperti <code>&lt;tr id="user-5"&gt;</code>, pastikan HTML yang dikembalikan oleh server juga tetap menyertakan <code>id="user-5"</code> pada tag terluarnya. Jika ID tersebut hilang, pembaruan berikutnya atau <code>hx-swap-oob</code> yang merujuk ID itu tidak akan menemukannya lagi.</p>'
    },
    {
      type: 'warn',
      title: 'Jebakan Umum hx-swap-oob dengan Tag Tabel (tr / td)',
      text: '<p>Browser secara otomatis membuang tag <code>&lt;tr&gt;</code> atau <code>&lt;td&gt;</code> yang berdiri sendiri di luar elemen <code>&lt;table&gt;</code> atau <code>&lt;tbody&gt;</code> saat HTMX mem-parsing fragmen OOB di versi lama atau tanpa kontainer yang sesuai. Pastikan menggunakan HTMX 2.x (yang sudah menangani konteks tag tabel dengan lebih baik) dan selalu uji swap OOB pada elemen tabel langsung di browser.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['hx-target', 'Atribut untuk menunjuk elemen DOM mana yang akan menerima hasil respons HTML dari server.'],
        ['Selector Relatif', 'Pencarian target relatif terhadap elemen pemicu, seperti this, closest, find, next, dan previous.'],
        ['hx-swap', 'Atribut yang menentukan cara dan posisi penyisipan HTML baru terhadap elemen target.'],
        ['innerHTML / outerHTML', 'Strategi swap yang mengganti hanya isi dalam target (inner) atau mengganti seluruh elemen target beserta tag-nya (outer).'],
        ['beforeend / afterbegin', 'Menyisipkan fragmen di urutan anak paling bawah atau paling atas di dalam elemen target.'],
        ['hx-swap-oob', 'Out-of-Band Swap; memperbarui elemen lain di luar target utama dalam satu respons HTTP yang sama.'],
        ['Swap Phase', 'Tahap ketika elemen lama dikeluarkan dan fragmen HTML baru disisipkan ke DOM (kelas .htmx-swapping & .htmx-added).'],
        ['Settle Phase', 'Tahap sesudah Swap untuk memicu transisi CSS dan inisialisasi elemen baru sebelum siklus selesai.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat daftar item yang mendukung penambahan item baru dengan <code>hx-swap="beforeend"</code> dan penghapusan item dengan <code>hx-target="closest li"</code> + <code>hx-swap="outerHTML swap:250ms"</code>.</li><li>Tambahkan aturan CSS untuk kelas <code>.htmx-swapping</code> agar item memudar sebelum hilang dari DOM.</li><li>Ubah respons endpoint tambah item agar sekaligus mengirim elemen penghitung total dengan <code>hx-swap-oob="true"</code> yang memperbarui badge jumlah item di header halaman.</li><li><b>Checkpoint:</b> pembaca memahami perbedaan delapan strategi <code>hx-swap</code>, mampu memakai selector relatif tanpa ID unik, menyisipkan animasi lewat fase Swap &amp; Settle, serta memperbarui banyak bagian UI lewat <code>hx-swap-oob</code>.</li></ol>'
    }
  ],
  recap: [
    '<code>hx-target</code> mendukung CSS selector standar maupun selector relatif (<code>this</code>, <code>closest</code>, <code>find</code>, <code>next</code>, <code>previous</code>).',
    '<code>hx-swap</code> mengontrol posisi penyisipan DOM (<code>innerHTML</code>, <code>outerHTML</code>, <code>beforebegin</code>, <code>afterbegin</code>, <code>beforeend</code>, <code>afterend</code>, <code>delete</code>, <code>none</code>) beserta modifier scroll dan timing.',
    '<code>hx-swap-oob</code> memungkinkan satu respons server memperbarui banyak elemen berbeda secara serentak tanpa request tambahan.',
    'Memahami siklus <b>Request &rarr; Response &rarr; Swap &rarr; Settle</b> adalah kunci membangun transisi CSS halus tanpa JavaScript manual.'
  ]
});
