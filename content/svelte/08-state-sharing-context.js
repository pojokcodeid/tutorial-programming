/* ============================================================
   Pelajaran Svelte — Tahap 7: State Sharing & Context
   ============================================================ */
'use strict';

window.SVELTE_LESSONS = window.SVELTE_LESSONS || [];

window.SVELTE_LESSONS.push({
  id: 'state-sharing-context',
  title: 'State Sharing: Context API vs State Module (.svelte.js)',
  chapter: 'State Management',
  duration: '18 menit',
  intro: [
    'Ketika aplikasi membesar, komponen seperti <code>Header</code>, <code>Sidebar</code>, dan <code>ProductCard</code> sering membutuhkan data yang sama — misalnya tema gelap/terang, status login pengguna, atau jumlah item di keranjang. Meneruskan props melewati lima lapis komponen perantara yang tidak memakainya disebut <b>prop drilling</b> dan membuat kode kaku.',
    'Svelte menawarkan dua mekanisme bawaan untuk berbagi state tanpa prop drilling: <b>Context API</b> (<code>setContext</code>, <code>getContext</code>, <code>hasContext</code>) yang mengisolasi state di dalam sebuah sub-pohon komponen, dan <b>State Module</b> (file <code>.svelte.js</code> / <code>.svelte.ts</code>) yang memakai <code>$state</code> lintas file.',
    'Di pelajaran ini kamu akan mempelajari cara menggabungkan Context API dengan Svelte 5 <code>$state</code> agar tetap reaktif, pola Provider dengan key <code>Symbol()</code>, membuat state module, memahami bahaya kebocoran state global di SSR, serta membangun mini-project Dashboard dengan Theme Context.'
  ],
  objectives: [
    'Mengatasi masalah prop drilling dengan setContext, getContext, dan hasContext',
    'Menyimpan dan membaca object/class berbasis $state di dalam Context agar tetap reaktif',
    'Membuat shared state module menggunakan ekstensi .svelte.js atau .svelte.ts',
    'Membedakan kapan memilih local $state, Context API, atau state module global',
    'Membangun dashboard mini dengan Theme, Sidebar, Header, dan Auth UI state'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Context API: Terisolasi di Sub-Pohon Komponen</h3><p>Context bekerja seperti jalur pipa privat dari komponen leluhur (<i>provider</i>) ke keturunan mana pun di bawahnya tanpa melewati komponen tengah. Tiga fungsi utamanya diimpor dari <code>'svelte'</code>: <code>setContext(key, value)</code>, <code>getContext(key)</code>, dan <code>hasContext(key)</code>. Ketiganya <b>wajib dipanggil secara sinkron saat inisialisasi komponen</b> (di level atas <code>&lt;script&gt;</code>, bukan di dalam <code>onMount</code> atau <code>onclick</code>).</p><figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 740 175" width="740" role="img" aria-label="Perbandingan Prop Drilling vs Context API">
        <rect x="16" y="16" width="335" height="145" rx="10" class="u-box"/>
        <text x="183" y="40" class="u-title">Prop Drilling (Tanpa Context)</text>
        <rect x="44" y="56" width="84" height="32" rx="6" class="u-hd"/><text x="86" y="76" class="u-sub" text-anchor="middle">App</text>
        <line x1="128" y1="72" x2="146" y2="72" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="150" y="56" width="84" height="32" rx="6" class="u-box"/><text x="192" y="76" class="u-lbl" text-anchor="middle">Layout</text>
        <line x1="234" y1="72" x2="252" y2="72" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="256" y="56" width="76" height="32" rx="6" class="u-box"/><text x="294" y="76" class="u-lbl" text-anchor="middle">Header</text>
        <text x="183" y="122" class="u-lbl" text-anchor="middle">Layout harus ikut menerima &amp; meneruskan props</text>
        <text x="183" y="140" class="u-lbl" text-anchor="middle">meski Layout tidak membutuhkannya</text>

        <rect x="380" y="16" width="344" height="145" rx="10" class="u-hl"/>
        <text x="552" y="40" class="u-title">Context API (setContext / getContext)</text>
        <rect x="404" y="56" width="90" height="32" rx="6" class="u-box"/><text x="449" y="76" class="u-sub" text-anchor="middle">Provider</text>
        <rect x="514" y="56" width="76" height="32" rx="6" class="u-box"/><text x="552" y="76" class="u-lbl" text-anchor="middle">Layout</text>
        <rect x="610" y="56" width="90" height="32" rx="6" class="u-box"/><text x="655" y="76" class="u-sub" text-anchor="middle">Header</text>
        <path d="M 449 88 Q 552 132 655 88" class="u-line" marker-end="url(#u-arrow)"/>
        <text x="552" y="138" class="u-lbl" text-anchor="middle">Header langsung getContext(); tiap instance terisolasi</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 7.1</b> — Context API memotong jalur prop drilling dan mengisolasi state hanya pada turunan Provider</figcaption></figure>`
    },
    {
      type: 'example',
      title: 'Theme Context dengan Symbol key dan $state reaktif',
      lang: 'js',
      output: false,
      code: `// src/lib/theme-context.svelte.js
import { getContext, hasContext, setContext } from 'svelte';

// Pakai Symbol() agar kunci context tidak pernah bentrok antar library
const THEME_KEY = Symbol('theme');

export function createThemeContext(awal = 'light') {
  let mode = $state(awal);

  const api = {
    // Getter menjaga reaktivitas saat properti dibaca di komponen penerima!
    get mode() { return mode; },
    toggle() {
      mode = mode === 'light' ? 'dark' : 'light';
    }
  };

  setContext(THEME_KEY, api);
  return api;
}

export function useTheme() {
  if (!hasContext(THEME_KEY)) {
    throw new Error('useTheme() harus dipanggil di dalam komponen yang memiliki createThemeContext().');
  }
  return getContext(THEME_KEY);
}`,
      explain: [
        'Bila kamu meletakkan primitif <code>setContext(KEY, mode)</code> secara langsung, nilai yang dikirim hanyalah string statis <code>\'light\'</code> dan tidak akan reaktif saat berubah. Membungkusnya dengan getter (<code>get mode()</code>) atau object/class <code>$state</code> membuat setiap pembaca ikut reaktif!',
        'Memeriksa <code>hasContext(THEME_KEY)</code> membantu memberi pesan error yang jelas saat developer lupa memasang Provider di induk.'
      ]
    },
    {
      type: 'text',
      html: '<h3>State Module (<code>.svelte.js</code> / <code>.svelte.ts</code>)</h3><p>Di Svelte 5, runes seperti <code>$state</code> dan <code>$derived</code> tidak lagi terkunci di file <code>.svelte</code> saja. Kamu bisa menuliskannya di file JavaScript/TypeScript biasa asalkan nama filenya berakhiran <code>.svelte.js</code> atau <code>.svelte.ts</code>. Semua komponen yang mengimpor state module tersebut akan langsung berbagi sumber data yang sama.</p>'
    },
    {
      type: 'example',
      title: 'State module untuk keranjang belanja bersama',
      lang: 'js',
      output: false,
      code: `// src/lib/cart.svelte.js
let items = $state([]);

export const cart = {
  get items() { return items; },
  get count() {
    return items.reduce((sum, item) => sum + item.qty, 0);
  },
  add(produk) {
    const ada = items.find((i) => i.id === produk.id);
    if (ada) ada.qty += 1;
    else items.push({ ...produk, qty: 1 });
  },
  clear() {
    items = [];
  }
};

// Di Header.svelte atau ProductCard.svelte:
// import { cart } from '$lib/cart.svelte.js';
// <button onclick={() => cart.add(p)}>Tambah ({cart.count})</button>`,
      explain: [
        'Di Svelte 5, compiler melarang mengekspor variabel <code>export let count = $state(0)</code> yang langsung di-reassign dari luar. Selalu bungkus dalam object dengan getter/method atau class instance.',
        'Perhatikan bahwa state module bersifat <b>singleton per proses</b> (satu memori dipakai bersama).'
      ]
    },
    {
      type: 'warn',
      title: 'Waspada State Module Global pada Aplikasi SSR!',
      text: 'Pada aplikasi client-only (SPA Vite), state module global aman karena setiap tab browser milik satu pengguna. Namun pada aplikasi SSR (seperti SvelteKit), server Node.js melayani banyak pengguna secara bersamaan dalam satu proses! Menyimpan data pengguna/sesi di variabel global level modul bisa menyebabkan data User A bocor ke User B. Untuk data per-request/per-pengguna pada SSR, selalu gunakan <b>Context API</b> yang diinisialisasi di komponen akar.'
    },
    {
      type: 'text',
      html: '<h3>Memilih Local State, Context, atau State Module</h3><table class="vocab"><tr><th>Kebutuhan</th><th>Pilihan Tepat</th><th>Alasan</th></tr><tr><td>State hanya dipakai satu komponen/anak langsung</td><td>Local <code>$state</code> + props</td><td>Paling sederhana, nol coupling eksternal</td></tr><tr><td>State dibagikan ke subtree/instance komponen (mis. Tabs, Theme, SSR user)</td><td>Context API + <code>$state</code></td><td>Terisolasi per instance Provider, aman di SSR</td></tr><tr><td>State global aplikasi client-only (mis. Audio player, Toast SPA)</td><td>Module <code>.svelte.js</code></td><td>Praktis diimpor di mana saja tanpa Provider</td></tr></table><h3>Mini-Project Tahap 7: Dashboard Mini Multi-Komponen</h3><p>Buat aplikasi dashboard mini yang terdiri dari <code>App.svelte</code> (sebagai penyedia Theme Context &amp; simulasi Auth Context), <code>Header.svelte</code> (tombol toggle theme, info user login, badge keranjang), <code>Sidebar.svelte</code> (navigasi &amp; ringkasan peran user), dan <code>DashboardContent.svelte</code> (konten yang berubah tampilan mengikuti theme context dan tombol login/logout simulasi). Pastikan dua instance widget dengan context berbeda tidak saling menimpa state-nya.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Prop drilling', 'Meneruskan props melewati banyak komponen perantara yang sebenarnya tidak membutuhkan data tersebut.'],
        ['setContext / getContext', 'Fungsi Svelte untuk menaruh dan mengambil nilai di lingkup pohon komponen anak secara privat.'],
        ['hasContext', 'Fungsi pengecekan apakah key context tertentu sudah disediakan oleh komponen leluhur.'],
        ['State module (.svelte.js)', 'File JS/TS berakhiran .svelte.js/.svelte.ts yang diizinkan compiler memakai Runes ($state, $derived).'],
        ['Isolasi instance', 'Keunggulan Context di mana dua komponen induk yang sama memiliki salinan state context masing-masing.']
      ]
    }
  ],
  recap: [
    'Context API (setContext/getContext/hasContext) menghilangkan prop drilling dan menjaga state tetap terisolasi per subtree.',
    'Agar nilai Context reaktif di Svelte 5, bagikan object ber-getter atau instance class yang memanfaatkan $state.',
    'State module (.svelte.js/.svelte.ts) memudahkan shared state pada aplikasi client-only, tetapi berisiko bocor lintas-user di SSR.',
    'Selalu panggil setContext dan getContext secara sinkron di level atas <script>.'
  ]
});
