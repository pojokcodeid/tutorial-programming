/* ============================================================
   Pelajaran Svelte — Tahap 2: Reactivity Svelte 5 (Runes)
   ============================================================ */
'use strict';

window.SVELTE_LESSONS = window.SVELTE_LESSONS || [];

window.SVELTE_LESSONS.push({
  id: 'reactivity-runes',
  title: 'Reactivity Svelte 5: $state, $derived, dan $effect',
  chapter: 'Reactivity & State',
  duration: '20 menit',
  intro: [
    'Inti dari aplikasi web interaktif adalah <b>reactivity</b>: ketika data berubah, antarmuka pengguna harus ikut diperbarui secara otomatis tanpa kamu perlu memanggil <code>document.getElementById(...).textContent = ...</code> satu per satu. Di Svelte 5, seluruh sistem reaktivitas digerakkan oleh <i>signals</i> halus yang diekspos melalui <b>Runes</b>.',
    'Menguasai tiga rune utama — <code>$state</code>, <code>$derived</code>, dan <code>$effect</code> — menentukan apakah kode Svelte-mu bersih atau penuh bug tersembunyi. Kesalahan paling umum pengembang yang pindah dari framework lain adalah menyalin nilai turunan ke dalam <code>$state</code> lalu menyinkronkannya dengan <code>$effect</code>, padahal cukup satu baris <code>$derived</code>.',
    'Di pelajaran ini kamu akan mempelajari cara kerja <code>$state</code> (termasuk deep reactivity pada object/array, <code>$state.raw</code>, dan <code>$state.snapshot</code>), menghitung turunan lewat <code>$derived</code> dan <code>$derived.by</code>, serta memahami cara kerja <code>$effect</code>, cleanup, <code>$effect.pre</code>, dan <code>$effect.root</code> sebelum menutupnya dengan mini-project shopping cart.'
  ],
  objectives: [
    'Menggunakan $state untuk nilai primitif maupun object/array bersarang (deep reactivity)',
    'Mengetahui kapan memakai $state.raw dan $state.snapshot',
    'Menghitung state turunan dengan $derived dan $derived.by tanpa state duplikat',
    'Memahami dependency tracking, cleanup, $effect.pre, dan $effect.root pada $effect',
    'Menghindari anti-pattern pemakaian $effect untuk menggantikan $derived'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>1. <code>$state</code>: Primitif dan Deep Reactivity</h3><p><code>let count = $state(0)</code> membuat variabel reaktif. Berbeda dengan React yang mewajibkan penyalinan immutably (<code>setItems([...items, baru])</code>), Svelte 5 membungkus object dan array di dalam <code>$state</code> dengan <b>Proxy</b> sehingga perubahan langsung (mutasi) pada properti atau elemen array — termasuk yang bersarang dalam (<i>deep reactivity</i>) — tetap memicu pembaruan UI secara presisi.</p>'
    },
    {
      type: 'example',
      title: 'Primitive, object, dan array state dengan mutasi langsung',
      lang: 'html',
      output: false,
      code: `<script>
  let hitung = $state(0);
  let pengguna = $state({
    nama: 'Budi',
    profil: { poin: 10 }
  });
  let daftar = $state(['Belajar $state', 'Coba mutasi array']);

  function tambahPoin() {
    // Deep reactivity: ubah properti nested langsung memicu update UI!
    pengguna.profil.poin += 5;
  }

  function tambahItem() {
    // .push() langsung reaktif di Svelte 5
    daftar.push('Item #' + (daftar.length + 1));
  }
</script>

<p>{pengguna.nama} memiliki {pengguna.profil.poin} poin (klik: {hitung})</p>
<button onclick={() => hitung++}>+1 Klik</button>
<button onclick={tambahPoin}>+5 Poin</button>
<button onclick={tambahItem}>Tambah Item</button>

<ul>
  {#each daftar as teks, i (i)}
    <li>{teks}</li>
  {/each}
</ul>`,
      explain: [
        'Memanggil <code>daftar.push(...)</code> atau mengubah <code>pengguna.profil.poin += 5</code> langsung memperbarui hanya bagian DOM yang membacanya.',
        'Hanya elemen di dalam <code>$state</code> yang dibuat menggunakan plain object (<code>{}</code>) atau array (<code>[]</code>) yang di-proxy secara mendalam; instance class bawaan seperti <code>Date</code>, <code>Map</code>, atau <code>Set</code> memiliki versi reaktif khusus di <code>svelte/reactivity</code>.'
      ]
    },
    {
      type: 'text',
      html: '<h3>2. <code>$state.raw</code> dan <code>$state.snapshot</code></h3><ul><li><b><code>$state.raw(nilai)</code></b> — membuat state yang <i>tidak</i> membungkus isinya dengan Proxy reaktif mendalam. UI hanya diperbarui jika variabelnya di-assign ulang dengan referensi baru (<code>data = [...data, baru]</code>). Sangat berguna untuk array/dataset ribuan baris hasil fetch API atau data chart agar tidak ada biaya pembuatan Proxy.</li><li><b><code>$state.snapshot(stateProxy)</code></b> — mengambil salinan plain JavaScript object/array biasa (tanpa Proxy) dari sebuah <code>$state</code>. Wajib digunakan bila ingin mengirim state ke <code>structuredClone</code>, <code>postMessage</code>, atau melihat nilai bersih di <code>console.log</code> (agar console tidak menampilkan objek <code>Proxy(...)</code>).</li></ul>'
    },
    {
      type: 'example',
      title: 'Kapan memakai $state.raw dan $state.snapshot',
      lang: 'html',
      output: false,
      code: `<script>
  // Dataset besar: cukup ganti referensi saat reload, tidak perlu mutasi per field
  let barisLog = $state.raw([]);
  let formulir = $state({ judul: 'Catatan', tag: ['svelte'] });

  function muatLogBaru() {
    // Mutasi barisLog.push(...) TIDAK akan terdeteksi pada $state.raw!
    // Harus di-reassign:
    barisLog = [...barisLog, { id: Date.now(), pesan: 'Sinkron selesai' }];
  }

  function kirimKeServer() {
    // Ambil objek polos bebas Proxy sebelum dikirim atau dikloning
    const payload = $state.snapshot(formulir);
    console.log('Siap kirim:', payload);
  }
</script>`,
      explain: [
        '<code>$state.raw</code> membuat pembacaan dataset raksasa lebih cepat dan mencegah mutasi tak sengaja di dalam komponen anak.',
        '<code>$state.snapshot</code> menghasilkan salinan statis saat itu juga; perubahan lanjutan pada <code>formulir</code> tidak memengaruhi <code>payload</code>.'
      ]
    },
    {
      type: 'text',
      html: '<h3>3. <code>$derived</code> &amp; <code>$derived.by</code>: Nilai Turunan Tanpa Duplikasi</h3><p>Jika sebuah nilai bisa dihitung dari state lain — misalnya <code>totalHarga</code> dari array keranjang, <code>namaLengkap</code> dari nama depan dan belakang, atau daftar hasil filter — <b>jangan simpan di <code>$state</code></b>. Gunakan <code>$derived(ekspresi)</code> atau <code>$derived.by(() =&gt; { ... })</code> untuk perhitungan multi-baris.</p><p>Nilai <code>$derived</code> bersifat <i>lazy</i> dan ter-cache: ia hanya dihitung ulang ketika dependensi yang dibacanya benar-benar berubah. Pada Svelte 5.25+, nilai <code>$derived</code> juga bisa dioverride sementara (misal untuk optimistic UI) jika tidak memakai <code>const</code>, namun untuk pemula biasakan mendeklarasikannya dengan <code>const</code> sebagai nilai baca-saja.</p>'
    },
    {
      type: 'example',
      title: 'Menghindari state duplikat dengan $derived dan $derived.by',
      lang: 'html',
      output: false,
      code: `<script>
  let produk = $state([
    { id: 1, nama: 'Buku Svelte', kategori: 'buku', harga: 120000, qty: 1 },
    { id: 2, nama: 'Stiker Logo', kategori: 'merch', harga: 25000, qty: 3 }
  ]);
  let kataKunci = $state('');

  // Ekspresi tunggal ringkas
  const jumlahItem = $derived(produk.reduce((acc, p) => acc + p.qty, 0));

  // Logika lebih panjang / multi-baris gunakan $derived.by
  const hasilFilter = $derived.by(() => {
    const q = kataKunci.trim().toLowerCase();
    if (!q) return produk;
    return produk.filter((p) => p.nama.toLowerCase().includes(q));
  });
</script>

<input bind:value={kataKunci} placeholder="Cari produk..." />
<p>Total unit di keranjang: {jumlahItem}</p>`,
      explain: [
        'Satu sumber kebenaran (<i>single source of truth</i>): hanya <code>produk</code> dan <code>kataKunci</code> yang berupa <code>$state</code>.',
        '<code>$derived.by</code> menerima fungsi tanpa argumen dan mengembalikan nilai hasil komputasi.'
      ]
    },
    {
      type: 'text',
      html: '<h3>4. <code>$effect</code>, Dependency Tracking, Cleanup, <code>$effect.pre</code>, dan <code>$effect.root</code></h3><p><code>$effect</code> digunakan untuk <b>efek samping (side effects)</b> ke dunia luar DOM/state Svelte: menyinkronkan ke <code>localStorage</code>, menggambar ke <code>&lt;canvas&gt;</code>, memanggil API eksternal, atau memasang timer.</p><ul><li><b>Dependency tracking otomatis</b> — Svelte hanya melacak state yang <i>benar-benar dibaca secara sinkron</i> saat fungsi <code>$effect</code> dieksekusi (nilai yang dibaca setelah <code>await</code> atau di dalam <code>setTimeout</code> tidak ikut dilacak).</li><li><b>Cleanup function</b> — Jika <code>$effect</code> mengembalikan sebuah fungsi (<code>return () =&gt; { ... }</code>), fungsi itu otomatis dijalankan sebelum efek berjalan ulang berikutnya dan saat komponen dihancurkan.</li><li><b><code>$effect.pre</code></b> — berjalan <i>tepat sebelum</i> DOM diperbarui (jarang dipakai, contohnya mengukur posisi scroll sebelum daftar bertambah).</li><li><b><code>$effect.root</code></b> — membuat ruang efek manual di luar inisialisasi komponen (misalnya untuk testing atau store berumur panjang) yang mengembalikan fungsi <code>destroy</code>.</li></ul>'
    },
    {
      type: 'example',
      title: '$effect dengan cleanup timer & $effect.pre',
      lang: 'html',
      output: false,
      code: `<script>
  let detik = $state(0);
  let jedaMs = $state(1000);
  let aktif = $state(true);

  $effect(() => {
    // Membaca 'aktif' dan 'jedaMs' secara sinkron -> otomatis jadi dependency
    if (!aktif) return;

    const id = setInterval(() => {
      detik += 1;
    }, jedaMs);

    // Cleanup: selalu bersihkan interval lama sebelum efek ulang / unmount
    return () => clearInterval(id);
  });
</script>

<p>Timer: {detik} detik</p>
<button onclick={() => (aktif = !aktif)}>{aktif ? 'Pause' : 'Lanjut'}</button>`,
      explain: [
        'Setiap kali <code>aktif</code> atau <code>jedaMs</code> berubah, fungsi cleanup <code>clearInterval(id)</code> dipanggil lebih dulu sehingga tidak pernah ada dua timer bertumpuk.',
        'Perhatikan bahwa <code>detik += 1</code> tidak memicu loop tak terbatas karena <code>detik</code> diubah secara asinkron di dalam <code>setInterval</code>, bukan dibaca langsung di badan efek.'
      ]
    },
    {
      type: 'warn',
      title: 'Jangan Pakai $effect untuk Menghitung Derived Value!',
      text: 'Hindari pola seperti <code>let total = $state(0); $effect(() =&gt; { total = a + b; });</code>. Cara itu memicu siklus render ekstra, rawan nilai tidak sinkron sementara, dan mudah menyebabkan reactive loop. Selalu gunakan <code>const total = $derived(a + b);</code>.'
    },
    {
      type: 'text',
      html: '<h3>Mini-Project Tahap 2: Shopping Cart Mini</h3><p>Buat aplikasi keranjang belanja mini dengan array item (<code>id</code>, <code>nama</code>, <code>harga</code>, <code>qty</code>), tombol <code>+</code> dan <code>-</code> untuk mengubah jumlah (hapus item jika qty jadi 0), input kode promo opsional, dan ringkasan otomatis memakai <code>$derived.by</code> (subtotal, potongan 10% jika subtotal di atas Rp 500.000, dan total akhir). Simpan ringkasan keranjang ke <code>localStorage</code> memakai <code>$effect</code> dan <code>$state.snapshot</code>.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['$state', 'Rune untuk membuat state reaktif (primitif maupun object/array deep-reactive).'],
        ['$state.raw', 'Membuat state tanpa Proxy mendalam; update hanya terpicu saat referensi diganti baru.'],
        ['$state.snapshot', 'Mengambil salinan plain JS object/array dari state Proxy untuk logging atau serialisasi.'],
        ['$derived / $derived.by', 'Rune untuk nilai turunan otomatis yang ter-cache dan hanya dihitung ulang bila dependensinya berubah.'],
        ['$effect', 'Rune untuk menjalankan side effect setelah DOM diperbarui; mendukung fungsi cleanup.'],
        ['$effect.pre', 'Varian $effect yang berjalan tepat sebelum pembaruan DOM diterapkan.'],
        ['$effect.root', 'Membuat scope efek manual yang dapat dihancurkan secara eksplisit di luar komponen.']
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: Shopping Cart Mini (konsep state -> derived)',
      lang: 'html',
      hint: 'Uji logika hitung subtotal, diskon otomatis, dan perubahan kuantitas item di bawah ini, lalu bandingkan betapa ringkasnya versi Svelte 5 dengan $state + $derived.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <title>Shopping Cart Mini</title>
  <style>
    body { font-family: system-ui, sans-serif; margin: 0; padding: 18px; background: #f8fafc; color: #0f172a; }
    .box { max-width: 480px; margin: 0 auto; background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px; }
    .row { display: flex; justify-content: space-between; align-items: center; padding: 10px 0; border-bottom: 1px solid #f1f5f9; }
    .qty { display: flex; align-items: center; gap: 8px; }
    button { border: 1px solid #cbd5e1; background: #fff; border-radius: 6px; padding: 4px 10px; cursor: pointer; }
    .summary { margin-top: 14px; background: #fff7ed; padding: 12px; border-radius: 8px; font-size: 14px; }
    .total { font-size: 17px; font-weight: 700; color: #ff3e00; margin-top: 6px; }
  </style>
</head>
<body>
  <div class="box">
    <h3 style="margin-top:0">Keranjang Belanja</h3>
    <div id="items"></div>
    <div class="summary" id="summary"></div>
  </div>
  <script>
    const cart = [
      { id: 1, nama: 'Mouse Wireless', harga: 220000, qty: 1 },
      { id: 2, nama: 'Keycaps PBT', harga: 180000, qty: 2 }
    ];
    function render() {
      document.getElementById('items').innerHTML = cart.map((it, idx) =>
        '<div class="row"><div><strong>' + it.nama + '</strong><div style="font-size:12px;color:#64748b">Rp ' +
        it.harga.toLocaleString('id-ID') + '</div></div><div class="qty">' +
        '<button data-act="dec" data-i="' + idx + '">-</button><span>' + it.qty + '</span>' +
        '<button data-act="inc" data-i="' + idx + '">+</button></div></div>'
      ).join('') || '<p>Keranjang kosong.</p>';

      const subtotal = cart.reduce((s, it) => s + it.harga * it.qty, 0);
      const diskon = subtotal >= 500000 ? Math.round(subtotal * 0.1) : 0;
      const total = subtotal - diskon;
      document.getElementById('summary').innerHTML =
        '<div>Subtotal: Rp ' + subtotal.toLocaleString('id-ID') + '</div>' +
        '<div>Diskon (10% min. 500rb): -Rp ' + diskon.toLocaleString('id-ID') + '</div>' +
        '<div class="total">Total: Rp ' + total.toLocaleString('id-ID') + '</div>';

      document.querySelectorAll('button[data-act]').forEach(b => {
        b.onclick = () => {
          const i = Number(b.dataset.i);
          if (b.dataset.act === 'inc') cart[i].qty += 1;
          else { cart[i].qty -= 1; if (cart[i].qty <= 0) cart.splice(i, 1); }
          render();
        };
      });
    }
    render();
  <\/script>
</body>
</html>`
    }
  ],
  recap: [
    '$state membungkus object/array dengan deep reactivity sehingga mutasi langsung tetap reaktif.',
    '$state.raw menghemat overhead Proxy untuk dataset besar; $state.snapshot mengekstrak plain object bebas Proxy.',
    '$derived dan $derived.by adalah cara yang benar untuk semua nilai turunan tanpa membuat state duplikat.',
    '$effect hanya dipakai untuk side effect eksternal (timer, storage, DOM/API luar) dan wajib membersihkan resource via fungsi return.'
  ]
});
