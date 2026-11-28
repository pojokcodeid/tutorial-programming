/* ============================================================
   Pelajaran Svelte — Tahap 9: Svelte 5 Advanced Reactivity
   ============================================================ */
'use strict';

window.SVELTE_LESSONS = window.SVELTE_LESSONS || [];

window.SVELTE_LESSONS.push({
  id: 'advanced-reactivity',
  title: 'Advanced Reactivity: Reactive Graph, Class State & Controller',
  chapter: 'Reactivity & State',
  duration: '22 menit',
  intro: [
    'Setelah memahami penggunaan dasar <code>$state</code>, <code>$derived</code>, dan <code>$effect</code>, langkah berikutnya menuju tingkat mahir adalah memahami bagaimana mesin sinyal Svelte 5 bekerja di balik layar. Mengapa membaca nilai di dalam <code>setTimeout</code> tidak dilacak? Mengapa menulis ke state di dalam <code>$effect</code> bisa memicu infinite loop? Dan bagaimana cara memisahkan logika bisnis yang kompleks keluar dari file <code>.svelte</code>?',
    'Salah satu fitur terbaik Svelte 5 adalah kemampuannya memakai <code>$state</code> dan <code>$derived</code> langsung di dalam <b>properti Class JavaScript/TypeScript</b> pada file <code>.svelte.js</code> / <code>.svelte.ts</code>. Dengan pola ini, kamu bisa membungkus state, validasi, paginasi, atau keranjang belanja menjadi controller terenkapsulasi yang bersih dan mudah diuji.',
    'Di pelajaran ini kamu akan membedah reactive graph, penggunaan <code>untrack()</code>, pencegahan reactive loop, enkapsulasi state di dalam Class (<code>$state</code> &amp; <code>$derived</code> fields), memisahkan logic dari UI tanpa over-abstraction, lalu membangun state layer lengkap untuk aplikasi katalog.'
  ],
  objectives: [
    'Memahami konsep reactive graph, lazy evaluation pada $derived, dan synchronous dependency tracking',
    'Menggunakan untrack() untuk membaca state di dalam $effect tanpa mendaftarkannya sebagai dependency',
    'Mendeteksi dan menghindari reactive loops saat bekerja dengan $effect',
    'Membangun Class controller reaktif dengan $state dan $derived fields di file .svelte.js/.svelte.ts',
    'Merancang state layer terpisah (search, filter, sort, pagination, cart) untuk aplikasi katalog'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Reactive Graph &amp; Dependency Tracking</h3><p>Sistem reaktif Svelte 5 membentuk grafik terarah (<b>reactive graph</b>) yang terdiri atas tiga simpul: <b>Source</b> (<code>$state</code>), <b>Derived</b> (<code>$derived</code>), dan <b>Reaction/Effect</b> (<code>$effect</code> serta ekspresi template).</p><figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 740 155" width="740" role="img" aria-label="Reactive Graph Svelte 5: Source ke Derived ke Effect">
        <rect x="20" y="34" width="170" height="72" rx="10" class="u-box"/>
        <text x="105" y="64" class="u-title">Source ($state)</text>
        <text x="105" y="86" class="u-lbl" text-anchor="middle">sumber kebenaran data</text>
        <line x1="196" y1="70" x2="254" y2="70" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="260" y="34" width="190" height="72" rx="10" class="u-hl"/>
        <text x="355" y="64" class="u-title">Derived ($derived)</text>
        <text x="355" y="86" class="u-lbl" text-anchor="middle">lazy, memoized, bebas efek</text>
        <line x1="456" y1="70" x2="514" y2="70" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="520" y="34" width="200" height="72" rx="10" class="u-box"/>
        <text x="620" y="64" class="u-title">Sink ($effect / DOM)</text>
        <text x="620" y="86" class="u-lbl" text-anchor="middle">hanya jalan bila ada pembaca</text>
        <text x="370" y="136" class="u-lbl" text-anchor="middle">Arah aliran satu arah: hindari $effect menulis balik ke Source yang dibacanya sendiri</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 9.1</b> — Reactive graph Svelte 5 menjamin pembaruan glitch-free karena nilai turunan dievaluasi hanya saat dibaca</figcaption></figure>`
    },
    {
      type: 'text',
      html: '<h3><code>untrack()</code> &amp; Menghindari Reactive Loops</h3><p>Di dalam <code>$effect</code> atau <code>$derived</code>, setiap sinyal yang dibaca secara sinkron otomatis dicatat sebagai ketergantungan. Terkadang kamu butuh membaca sebuah nilai state <i>tanpa</i> ingin efek ikut terpicu ulang saat nilai itu berubah — misalnya mencatat jumlah tampilan (<code>totalLog</code>) setiap kali <code>halamanAktif</code> berubah. Untuk kasus itu, bungkus pembacaannya dengan <code>untrack(() =&gt; ...)</code> dari <code>\'svelte\'</code>.</p>'
    },
    {
      type: 'example',
      title: 'Mencegah reactive loop dengan untrack()',
      lang: 'html',
      output: false,
      code: `<script>
  import { untrack } from 'svelte';

  let halaman = $state('/beranda');
  let riwayat = $state([]);

  $effect(() => {
    // Hanya 'halaman' yang dilacak sebagai dependency
    const rute = halaman;

    // Tanpa untrack, membaca riwayat di sini lalu menulis riwayat = [...]
    // akan memicu effect_update_depth_exceeded (infinite loop)!
    const sebelumnya = untrack(() => riwayat);
    riwayat = [...sebelumnya, rute];
  });
</script>`,
      explain: [
        'Tanpa <code>untrack</code>, membaca <code>riwayat</code> sekaligus mengubah <code>riwayat</code> dalam satu <code>$effect</code> akan memicu siklus tak terbatas hingga Svelte melempar error <code>effect_update_depth_exceeded</code>.',
        'Aturan aman: sebisa mungkin jangan memodifikasi <code>$state</code> di dalam <code>$effect</code>; lakukan mutasi state di event handler atau metode controller.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Class dengan <code>$state</code> dan <code>$derived</code> Fields</h3><p>Menempatkan <code>$state</code> dan <code>$derived</code> langsung di properti Class di file <code>.svelte.js</code> / <code>.svelte.ts</code> adalah pola arsitektur paling bersih di Svelte 5 untuk membungkus logika kompleks. Kamu bisa memakai private field (<code>#nilai</code>), getter <code>$derived</code>, serta method mutasi yang tervalidasi — sementara UI komponen cukup memanggil methodnya.</p>'
    },
    {
      type: 'example',
      title: 'CounterController & PaginationState dalam Class (.svelte.js)',
      lang: 'js',
      output: false,
      code: `// src/lib/state/counter.svelte.js
export class CounterController {
  #step = $state(1);
  count = $state(0);
  // $derived pada properti class!
  isEven = $derived(this.count % 2 === 0);

  constructor(initial = 0, step = 1) {
    this.count = initial;
    this.#step = step;
  }

  // Perhatian: pakai arrow function jika method akan dilepas sebagai callback (onclick={c.inc})
  inc = () => {
    this.count += this.#step;
  };

  reset = () => {
    this.count = 0;
  };
}

// src/lib/state/pagination.svelte.js
export class PaginationState {
  page = $state(1);
  pageSize = $state(10);
  totalItems = $state(0);

  totalPages = $derived(Math.max(1, Math.ceil(this.totalItems / this.pageSize)));
  offset = $derived((this.page - 1) * this.pageSize);

  setPage(next) {
    this.page = Math.min(Math.max(1, next), this.totalPages);
  }
}`,
      explain: [
        'Jika kamu meneruskan <code>onclick={counter.inc}</code> ke tombol, method biasa akan kehilangan konteks <code>this</code> kecuali ditulis sebagai arrow function (<code>inc = () =&gt; ...</code>) atau dipanggil via <code>() =&gt; counter.inc()</code>.',
        'Properti <code>#step</code> bersifat privat sehingga komponen UI tidak bisa mengubahnya sembarangan — contoh nyata <b>state encapsulation</b>.'
      ]
    },
    {
      type: 'tip',
      title: 'Hindari Over-Abstraction pada Logika Sederhana',
      text: 'Tidak semua komponen perlu dibungkus Class controller. Jika state hanya berupa satu atau dua flag UI lokal (misalnya <code>let open = $state(false)</code> pada Accordion), simpan langsung di file <code>.svelte</code>-nya. Pindahkan ke Class atau modul <code>.svelte.js</code> hanya ketika logika dipakai berulang di banyak halaman atau cukup kompleks untuk diuji secara terpisah.'
    },
    {
      type: 'text',
      html: '<h3>Mini-Project Tahap 9: State Layer Aplikasi Katalog</h3><p>Buat modul <code>src/lib/state/catalog.svelte.js</code> yang mengekspor class <code>CatalogStore</code> dan <code>CartStore</code>. Di dalam <code>CatalogStore</code>, kelola: kata kunci pencarian (<code>query</code>), filter kategori, urutan harga/nama (<code>sortBy</code>), serta paginasi (<code>page</code>, <code>pageSize</code>, <code>pagedItems</code> via <code>$derived.by</code> — pastikan <code>page</code> kembali ke 1 saat filter/search berubah!). Lalu sambungkan ke komponen katalog yang hampir bebas dari logika bisnis.</p>'
    },
    {
      type: 'example',
      title: 'Referensi inti: CatalogStore dengan search, filter, sort & pagination',
      lang: 'js',
      output: false,
      code: `// src/lib/state/catalog.svelte.js
export class CatalogStore {
  #allProducts = $state([]);
  query = $state('');
  category = $state('Semua');
  sortBy = $state('nama-asc');
  page = $state(1);
  pageSize = 6;

  constructor(initialProducts = []) {
    this.#allProducts = initialProducts;
  }

  filtered = $derived.by(() => {
    const q = this.query.trim().toLowerCase();
    let list = this.#allProducts.filter((p) => {
      const matchCat = this.category === 'Semua' || p.category === this.category;
      const matchQ = !q || p.name.toLowerCase().includes(q);
      return matchCat && matchQ;
    });

    return [...list].sort((a, b) => {
      if (this.sortBy === 'harga-asc') return a.price - b.price;
      if (this.sortBy === 'harga-desc') return b.price - a.price;
      return a.name.localeCompare(b.name);
    });
  });

  totalPages = $derived(Math.max(1, Math.ceil(this.filtered.length / this.pageSize)));
  pagedItems = $derived(
    this.filtered.slice((this.page - 1) * this.pageSize, this.page * this.pageSize)
  );

  setFilter(nextCategory) {
    this.category = nextCategory;
    this.page = 1; // reset paginasi eksplisit saat filter berubah, tanpa perlu $effect!
  }
}`,
      explain: [
        'Menyetel <code>this.page = 1</code> langsung di method <code>setFilter</code> jauh lebih bersih dan deterministik daripada memakai <code>$effect</code> untuk mereset halaman.',
        'Perhatikan <code>[...list].sort(...)</code> menyalin array hasil filter terlebih dahulu karena <code>Array.prototype.sort()</code> memutasi array di tempat.'
      ]
    },
    {
      type: 'vocab',
      items: [
        ['Reactive graph', 'Jaringan ketergantungan terarah dari Source ($state) -> Derived ($derived) -> Effect ($effect/DOM).'],
        ['untrack()', 'Helper svelte untuk membaca nilai state secara sinkron tanpa mendaftarkannya sebagai dependency.'],
        ['Reactive loop', 'Kondisi error ketika $effect mengubah state yang juga dibacanya secara sinkron berulang tanpa henti.'],
        ['State encapsulation', 'Menyembunyikan struktur internal state (mis. #private field) dan hanya mengekspos getter/method terkontrol.'],
        ['Controller class', 'Class di file .svelte.js/.svelte.ts yang menggabungkan $state, $derived, dan method bisnis terpisah dari UI.']
      ]
    }
  ],
  recap: [
    'Reactive graph Svelte 5 melacak dependency secara sinkron dan mengevaluasi $derived secara lazy serta glitch-free.',
    'Gunakan untrack() jika perlu membaca nilai state di dalam $effect tanpa menjadikannya pemicu ulang.',
    'Menulis $state dan $derived sebagai properti Class di .svelte.js/.svelte.ts menghasilkan state controller yang terenkapsulasi dan mudah dites.',
    'Ubah state terkait (seperti reset page ke 1 saat filter berubah) langsung di event/method controller, bukan lewat $effect.'
  ]
});
