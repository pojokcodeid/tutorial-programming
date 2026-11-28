/* ============================================================
   Pelajaran Svelte — Tahap 1: Svelte Component & Template Syntax
   ============================================================ */
'use strict';

window.SVELTE_LESSONS = window.SVELTE_LESSONS || [];

window.SVELTE_LESSONS.push({
  id: 'component-template-syntax',
  title: 'Component & Template Syntax Svelte',
  chapter: 'Fondasi',
  duration: '18 menit',
  intro: [
    'Jika HTML statis hanya menampilkan teks apa adanya, template syntax Svelte memungkinkan HTML-mu bereaksi terhadap data: menyisipkan ekspresi JavaScript dengan kurung kurawal <code>{...}</code>, menyusun kondisi dengan <code>{#if}</code>, mengulang array dengan <code>{#each}</code>, hingga mendeklarasikan konstanta lokal di tengah markup.',
    'Svelte juga memiliki kekuatan CSS bawaan yang jarang disadari pemula: setiap aturan di dalam <code>&lt;style&gt;</code> otomatis terisolasi (<i>scoped</i>) agar tidak merusak halaman lain, namun tetap menyediakan pintu keluar terkontrol lewat <code>:global(...)</code> saat kamu perlu menata elemen anak atau konten HTML dinamis.',
    'Di pelajaran ini kamu akan menguasai anatomi markup Svelte, ekspresi atribut dan shorthand, class directive, scoped vs global CSS, blok kontrol alur (<code>#if</code>, <code>#each</code> ber-key, <code>#key</code>), <code>@const</code>, risiko keamanan <code>@html</code>, lalu menyusun mini-project daftar produk.'
  ],
  objectives: [
    'Menampilkan nilai dan ekspresi JavaScript di markup maupun atribut dengan sintaks shorthand',
    'Mengatur styling dinamis memakai class directive, class expression, scoped CSS, dan :global()',
    'Menggunakan blok {#if}/{:else if}/{:else} dan {#each} dengan key unik serta blok {:else}',
    'Memanfaatkan {#key} dan {@const} di tempat yang tepat pada template',
    'Memahami bahaya XSS pada {@html} dan membuat daftar card produk sederhana'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Ekspresi <code>{...}</code>, Atribut, dan Shorthand</h3><p>Di dalam markup HTML Svelte, segala sesuatu di dalam kurung kurawal tunggal <code>{ekspresi}</code> dievaluasi sebagai ekspresi JavaScript. Ini berlaku baik untuk isi teks elemen maupun nilai atribut HTML.</p><p>Ketika nama atribut sama persis dengan nama variabel JavaScript-nya — misalnya <code>src={src}</code> atau <code>disabled={disabled}</code> — Svelte menyediakan <b>shorthand attribute</b> yang cukup ditulis <code>{src}</code> atau <code>{disabled}</code>.</p>'
    },
    {
      type: 'example',
      title: 'Ekspresi, atribut dinamis, dan shorthand attribute',
      lang: 'html',
      output: false,
      code: `<script>
  let namaProduk = 'Keyboard Mekanik';
  let harga = 750000;
  let diskon = 0.1;
  let src = '/img/keyboard.webp';
  let disabled = false;
</script>

<article class="kartu">
  <!-- Shorthand {src} sama dengan src={src} -->
  <img {src} alt={namaProduk} />

  <h3>{namaProduk.toUpperCase()}</h3>
  <p>Harga akhir: Rp {(harga * (1 - diskon)).toLocaleString('id-ID')}</p>

  <!-- Shorthand untuk boolean attribute -->
  <button {disabled}>Beli Sekarang</button>
</article>`,
      explain: [
        'Kamu bisa menaruh ekspresi valid JavaScript apa pun di dalam <code>{...}</code>, seperti pemanggilan method atau operator ternary.',
        'Atribut boolean seperti <code>disabled={false}</code> otomatis dihapus dari DOM oleh Svelte, bukan ditulis <code>disabled="false"</code>.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Class Directive, Class Expression, Scoped CSS, dan <code>:global()</code></h3><p>Untuk menyalakan kelas CSS berdasarkan kondisi boolean, Svelte punya directive <code>class:namaKelas={kondisi}</code> (dan shorthand <code>class:active</code> bila variabelnya juga bernama <code>active</code>). Mulai <b>Svelte 5.16+</b>, atribut <code>class</code> juga mendukung array/object ala pustaka <code>clsx</code> secara native, misalnya <code>class={[\'btn\', aktif && \'btn-aktif\']}</code>.</p><p>Sementara itu, CSS di dalam <code>&lt;style&gt;</code> otomatis di-scope oleh compiler ke komponen tersebut. Jika kamu butuh menata elemen dari library pihak ketiga atau HTML dari <code>{@html}</code> di dalam komponen, bungkus selektornya dengan <code>:global(...)</code>.</p>'
    },
    {
      type: 'example',
      title: 'Class directive, scoped CSS, dan :global()',
      lang: 'html',
      output: false,
      code: `<script>
  let aktif = $state(true);
  let ukuran = $state('besar');
</script>

<!-- Class directive + ekspresi -->
<button
  class="tombol"
  class:aktif
  class:besar={ukuran === 'besar'}
  onclick={() => (aktif = !aktif)}
>
  Status: {aktif ? 'Aktif' : 'Nonaktif'}
</button>

<div class="konten-artikel">
  {@html '<p>Paragraf dari CMS <strong>eksternal</strong>.</p>'}
</div>

<style>
  /* Scoped: hanya berlaku pada .tombol di komponen ini */
  .tombol { padding: 8px 14px; border: 1px solid #cbd5e1; border-radius: 8px; }
  .tombol.aktif { background: #16a34a; color: white; border-color: #16a34a; }
  .tombol.besar { font-size: 16px; }

  /* :global(): menarget elemen <p> dan <strong> yang disisipkan @html */
  .konten-artikel :global(p) { line-height: 1.7; color: #334155; }
  .konten-artikel :global(strong) { color: #ff3e00; }
</style>`,
      explain: [
        'Svelte memberi peringatan compiler bila ada aturan CSS di <code>&lt;style&gt;</code> yang tidak dipakai oleh markup mana pun di komponen tersebut — sangat membantu membuang CSS mati.',
        'Membatasi <code>:global(...)</code> di dalam parent lokal (<code>.konten-artikel :global(p)</code>) jauh lebih aman daripada menaruhnya bebas di root.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Conditional Rendering: <code>{#if}</code>, <code>{:else if}</code>, <code>{:else}</code></h3><p>Template HTML tidak memiliki pernyataan <code>if</code>, jadi Svelte menyediakan blok logika dengan awalan <code>#</code> untuk membuka blok, <code>:</code> untuk melanjutkan cabang, dan <code>/</code> untuk menutup blok.</p><h3>List Rendering: <code>{#each}</code>, Keyed Each, dan <code>{:else}</code></h3><p>Untuk mengulang array atau iterable, gunakan <code>{#each daftar as item, index (item.id)}</code>. Bagian <code>(item.id)</code> di akhir adalah <b>key</b> yang wajib unik. Key memberi tahu Svelte identitas setiap item sehingga saat item ditambah, dihapus, atau diurutkan ulang, Svelte memindahkan elemen DOM yang tepat alih-alih menimpa isi elemen berdasarkan posisi indeks. Cabang <code>{:else}</code> di dalam <code>{#each}</code> otomatis tampil jika array kosong!</p>'
    },
    {
      type: 'example',
      title: 'Kondisional {#if} dan list {#each} dengan key + fallback {:else}',
      lang: 'html',
      output: false,
      code: `<script>
  let tugas = $state([
    { id: 't1', judul: 'Pelajari {#if}', selesai: true },
    { id: 't2', judul: 'Pahami keyed {#each}', selesai: false }
  ]);
</script>

{#if tugas.length > 5}
  <p class="badge">Daftar sedang padat ({tugas.length} item)</p>
{:else if tugas.length > 0}
  <p class="badge">Ada {tugas.length} tugas aktif</p>
{:else}
  <p class="badge">Semua bersih!</p>
{/if}

<ul>
  {#each tugas as item, i (item.id)}
    <li class:selesai={item.selesai}>
      <span>{i + 1}. {item.judul}</span>
    </li>
  {:else}
    <li class="kosong">Belum ada tugas. Tambahkan satu tugas baru!</li>
  {/each}
</ul>`,
      explain: [
        'Tanda <code>(item.id)</code> adalah kunci unik per baris; hindari memakai indeks <code>(i)</code> jika daftar bisa di-filter, diurutkan ulang, atau dihapus dari tengah.',
        'Blok <code>{:else}</code> di dalam <code>{#each}</code> menggantikan kebutuhan menulis <code>{#if tugas.length === 0}</code> secara terpisah.'
      ]
    },
    {
      type: 'text',
      html: '<h3><code>{#key}</code>, <code>{@const}</code>, dan <code>{@html}</code></h3><ul><li><b><code>{#key ekspresi}...{/key}</code></b> — menghancurkan dan membuat ulang seluruh isi di dalamnya setiap kali nilai <code>ekspresi</code> berubah. Berguna untuk memicu ulang animasi CSS/transisi saat nilai berubah atau me-reset state komponen anak secara total.</li><li><b><code>{@const nama = nilai}</code></b> — mendeklarasikan konstanta lokal hanya di dalam cakupan blok terdekat (seperti di dalam <code>{#each}</code> atau <code>{#if}</code>), sehingga kalkulasi tidak perlu diulang berkali-kali di markup.</li><li><b><code>{@html stringHtml}</code></b> — merender string mentah sebagai node HTML sungguhan (bukan teks biasa).</li></ul>'
    },
    {
      type: 'example',
      title: 'Menggunakan {#key} dan {@const} di template',
      lang: 'html',
      output: false,
      code: `<script>
  let keranjang = $state([
    { id: 1, nama: 'Mouse', harga: 150000, qty: 2 },
    { id: 2, nama: 'Mousepad', harga: 50000, qty: 1 }
  ]);
  let versiBanner = $state(1);
</script>

<!-- Setiap versiBanner berubah, elemen di dalam #key dibuat ulang dari nol -->
{#key versiBanner}
  <div class="banner-muncul">Versi pengumuman #{versiBanner}</div>
{/key}

{#each keranjang as item (item.id)}
  {@const subtotal = item.harga * item.qty}
  <div class="baris">
    <span>{item.nama} × {item.qty}</span>
    <strong>Rp {subtotal.toLocaleString('id-ID')}</strong>
  </div>
{/each}`,
      explain: [
        '<code>{@const subtotal = ...}</code> harus menjadi anak langsung dari blok (<code>{#each}</code>, <code>{#if}</code>, <code>{#snippet}</code>, atau komponen), bukan di root dokumen.',
        '<code>{#key}</code> tidak me-render elemen pembungkus tambahan ke DOM — hanya isinya yang di-remount saat ekspresi kuncinya berubah.'
      ]
    },
    {
      type: 'warn',
      title: 'Risiko XSS pada {@html}',
      text: '<code>{@html ...}</code> TIDAK melakukan escaping/sanitasi otomatis. Jika string berasal dari input pengguna atau API yang tidak tepercaya, penyerang dapat menyisipkan tag seperti <code>&lt;img src=x onerror="..."&gt;</code> dan menjalankan skrip berbahaya (XSS). Selalu sanitasi dengan pustaka seperti <b>DOMPurify</b> sebelum memasukkannya ke <code>{@html}</code>.'
    },
    {
      type: 'text',
      html: '<h3>Mini-Project Tahap 1: Daftar Produk Sederhana</h3><p>Bangun halaman katalog mini berisi array produk (masing-masing punya <code>id</code>, <code>nama</code>, <code>kategori</code>, <code>harga</code>, <code>stok</code>, dan <code>diskon</code>). Tampilkan tiap produk dalam bentuk card memakai keyed <code>{#each}</code>, hitung harga diskon dengan <code>{@const}</code>, tampilkan badge berbeda untuk kondisi stok (<i>Tersedia</i>, <i>Hampir Habis</i>, <i>Habis</i>) lewat <code>{#if}/{:else if}/{:else}</code>, dan tambahkan tombol filter kategori.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Expression {...}', 'Kurung kurawal tunggal di markup/atribut untuk menyisipkan nilai atau ekspresi JavaScript.'],
        ['Shorthand attribute', 'Penulisan ringkas {namaProp} sebagai pengganti namaProp={namaProp}.'],
        ['class: directive', 'Sintaks class:nama={kondisi} untuk menambah atau menghapus kelas CSS secara dinamis.'],
        [':global()', 'Modifier CSS di dalam <style> agar selektor dapat menembus batas scope komponen.'],
        ['Keyed each', 'Menyertakan identitas unik (item.id) di akhir {#each} agar Svelte melacak node DOM dengan akurat.'],
        ['{#key}', 'Blok template yang merobohkan dan membangun ulang isinya saat nilai ekspresi kunci berubah.'],
        ['{@const}', 'Deklarasi variabel lokal read-only di dalam sebuah blok template.'],
        ['{@html}', 'Tag khusus untuk menyuntikkan HTML mentah ke DOM; wajib disanitasi jika berasal dari input luar.']
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: Katalog Produk dengan Kategori & Kondisi Stok',
      lang: 'html',
      hint: 'Ubah data produk atau aturan tampilan badge stok di bawah untuk melatih logika card produk sebelum memindahkannya ke sintaks {#each} dan {#if} di Svelte.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <title>Katalog Produk</title>
  <style>
    body { font-family: system-ui, sans-serif; margin: 0; padding: 18px; background: #f8fafc; }
    .filters { display: flex; gap: 8px; margin-bottom: 14px; flex-wrap: wrap; }
    .filters button { padding: 6px 12px; border-radius: 999px; border: 1px solid #cbd5e1; background: #fff; cursor: pointer; }
    .filters button.active { background: #ff3e00; color: #fff; border-color: #ff3e00; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 12px; }
    .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 10px; padding: 12px; }
    .kat { font-size: 11px; color: #64748b; text-transform: uppercase; letter-spacing: .04em; }
    .badge { display: inline-block; font-size: 11px; padding: 2px 8px; border-radius: 999px; margin-top: 8px; font-weight: 600; }
    .ok { background: #dcfce7; color: #166534; }
    .low { background: #fef3c7; color: #92400e; }
    .out { background: #fee2e2; color: #991b1b; }
  </style>
</head>
<body>
  <div class="filters" id="filters"></div>
  <div class="grid" id="grid"></div>
  <script>
    const produk = [
      { id: 1, nama: 'Keyboard Mekanik', kat: 'Aksesori', harga: 750000, stok: 8 },
      { id: 2, nama: 'Monitor 24 Inch', kat: 'Layar', harga: 2100000, stok: 2 },
      { id: 3, nama: 'Mouse Wireless', kat: 'Aksesori', harga: 290000, stok: 0 },
      { id: 4, nama: 'Laptop Stand', kat: 'Meja', harga: 180000, stok: 12 }
    ];
    let kategoriAktif = 'Semua';
    const daftarKat = ['Semua', 'Aksesori', 'Layar', 'Meja'];

    function render() {
      document.getElementById('filters').innerHTML = daftarKat.map(k =>
        '<button class="' + (k === kategoriAktif ? 'active' : '') + '" data-k="' + k + '">' + k + '</button>'
      ).join('');
      const tampil = kategoriAktif === 'Semua' ? produk : produk.filter(p => p.kat === kategoriAktif);
      document.getElementById('grid').innerHTML = tampil.map(p => {
        const cls = p.stok === 0 ? 'out' : p.stok <= 3 ? 'low' : 'ok';
        const lbl = p.stok === 0 ? 'Stok Habis' : p.stok <= 3 ? 'Sisa ' + p.stok : 'Tersedia (' + p.stok + ')';
        return '<div class="card"><div class="kat">' + p.kat + '</div>' +
          '<strong>' + p.nama + '</strong><div>Rp ' + p.harga.toLocaleString('id-ID') + '</div>' +
          '<span class="badge ' + cls + '">' + lbl + '</span></div>';
      }).join('');
      document.querySelectorAll('#filters button').forEach(b => {
        b.onclick = () => { kategoriAktif = b.dataset.k; render(); };
      });
    }
    render();
  <\/script>
</body>
</html>`
    }
  ],
  recap: [
    'Ekspresi {...} dan shorthand attribute {src} menjaga template tetap ringkas dan dekat dengan HTML.',
    'CSS dalam <style> otomatis scoped ke komponen; gunakan :global() seperlunya untuk elemen luar.',
    'Gunakan {#if}/{:else if}/{:else} untuk percabangan dan {#each ... (item.id)} dengan {:else} untuk list.',
    '{#key} me-remount blok saat kuncinya berubah, {@const} membuat nilai lokal dalam blok, dan {@html} wajib disanitasi terhadap XSS.'
  ]
});
