/* ============================================================
   Pelajaran Angular — 15: State Management (Signals, RxJS & NgRx)
   (Roadmap Level 12 — bab Auth & State)
   ============================================================ */
'use strict';

window.ANGULAR_LESSONS = window.ANGULAR_LESSONS || [];

window.ANGULAR_LESSONS.push({
  id: 'state-management-signals-rxjs',
  title: 'State Management: Signals, RxJS & NgRx',
  chapter: 'Auth & State',
  duration: '26 menit',
  intro: [
    'Seiring bertambahnya fitur aplikasi, pertanyaan tersulit bukan lagi "bagaimana menampilkan tombol", melainkan "di mana data ini harus disimpan?". Menyimpan seluruh data di satu wadah global membuat kode kaku, sementara menyebarkan salinan state yang sama di berbagai komponen memicu bug data tidak sinkron.',
    'Di pelajaran ini kita membedakan kategori state — <b>local component state</b>, <b>shared/feature state</b>, <b>global state</b>, <b>UI state</b>, <b>server state</b>, dan <b>derived state</b> — supaya kita memilih alat yang paling ringan dan tepat. Untuk sebagian besar aplikasi Angular modern, pola <b>Signal-based Service Store / Facade</b> sudah lebih dari cukup tanpa library tambahan.',
    'Kita juga membahas pola <b>RxJS BehaviorSubject Store</b> yang masih umum di codebase matang, mengenal ekosistem <b>NgRx</b> (Store, Actions, Reducers, Selectors, Effects, Entity, DevTools) beserta <b>NgRx Signal Store</b> untuk skala enterprise, lalu membangun mini-project <b>E-commerce State</b> (Product, Cart, Wishlist, Auth, Checkout).'
  ],
  objectives: [
    'Mengklasifikasikan local, shared, global, UI, server, dan derived state serta menghindari state duplikat',
    'Membangun Signal-based Service Store / Facade per fitur dengan private writable signal dan immutable update',
    'Memahami pola RxJS BehaviorSubject Store dan arsitektur NgRx Store serta NgRx Signal Store',
    'Merancang state manajemen E-commerce (Product, Cart, Wishlist, Auth, Checkout) yang terstruktur'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Memilih Pendekatan State yang Tepat di Angular</h3><p>Jangan memakai meriam untuk menembak nyamuk — sesuaikan arsitektur state management dengan kompleksitas domain aplikasinya:</p><table><thead><tr><th>Jenis / Cakupan State</th><th>Contoh Nyata</th><th>Pendekatan Terbaik</th></tr></thead><tbody><tr><td><b>Local UI State</b></td><td>Accordion terbuka/tutup, tab aktif, nilai input pencarian</td><td><code>signal()</code> di dalam komponen itu sendiri</td></tr><tr><td><b>Shared / Feature State</b></td><td>Cart, Wishlist, Filter Produk, Wizard Checkout</td><td><b>Signal Service Store</b> (<code>asReadonly()</code> + <code>computed()</code>)</td></tr><tr><td><b>Server / Async Stream State</b></td><td>Polling notifikasi, stream WebSocket, pencarian debounce</td><td><code>RxJS</code> + <code>BehaviorSubject</code> atau <code>toSignal()</code></td></tr><tr><td><b>Enterprise / Kompleks</b></td><td>Banyak aksi saling silang, butuh time-travel debugging &amp; audit ketat</td><td><b>NgRx Store</b> atau <b>NgRx Signal Store</b></td></tr></tbody></table><p>Aturan terpenting: <b>jangan pernah menduplikasi data</b>. Jika <code>cartItems</code> sudah menyimpan daftar item keranjang, maka <code>totalHarga</code> dan <code>jumlahItem</code> wajib berupa <i>derived state</i> (<code>computed()</code> / selector), bukan field terpisah yang harus di-update manual setiap saat.</p>'
    },
    {
      type: 'example',
      title: 'Pola Signal-based Store / Facade untuk Mini-project E-commerce (Cart & Wishlist)',
      lang: 'typescript',
      output: false,
      code: `// src/app/features/ecommerce/state/shop.store.ts
import { Injectable, computed, effect, signal } from '@angular/core';

export interface ShopProduct { id: number; name: string; price: number; category: string; }
export interface CartLine { product: ShopProduct; qty: number; }

@Injectable({ providedIn: 'root' })
export class ShopStore {
  // 1. Private writable signals (dipisah jelas per domain state)
  private readonly _products = signal<ShopProduct[]>([
    { id: 1, name: 'Headphone Studio', price: 850000, category: 'Audio' },
    { id: 2, name: 'Webcam HD 1080p', price: 420000, category: 'Aksesoris' },
    { id: 3, name: 'Laptop Stand Aluminium', price: 210000, category: 'Aksesoris' }
  ]);
  private readonly _cart = signal<CartLine[]>([]);
  private readonly _wishlistIds = signal<number[]>([]);
  private readonly _checkoutNote = signal('');

  // 2. Public readonly signals
  readonly products = this._products.asReadonly();
  readonly cart = this._cart.asReadonly();
  readonly wishlistIds = this._wishlistIds.asReadonly();

  // 3. Derived state memakai computed()
  readonly cartCount = computed(() => this._cart().reduce((s, l) => s + l.qty, 0));
  readonly cartSubtotal = computed(() => this._cart().reduce((s, l) => s + l.product.price * l.qty, 0));
  readonly wishlistProducts = computed(() =>
    this._products().filter(p => this._wishlistIds().includes(p.id))
  );

  constructor() {
    const saved = localStorage.getItem('ecom_wishlist');
    if (saved) this._wishlistIds.set(JSON.parse(saved));
    effect(() => localStorage.setItem('ecom_wishlist', JSON.stringify(this._wishlistIds())));
  }

  // 4. Actions (mutasi immutable)
  addToCart(product: ShopProduct): void {
    this._cart.update(lines => {
      const idx = lines.findIndex(l => l.product.id === product.id);
      if (idx === -1) return [...lines, { product, qty: 1 }];
      return lines.map((l, i) => (i === idx ? { ...l, qty: l.qty + 1 } : l));
    });
  }

  toggleWishlist(productId: number): void {
    this._wishlistIds.update(ids =>
      ids.includes(productId) ? ids.filter(id => id !== productId) : [...ids, productId]
    );
  }

  setCheckoutNote(note: string): void {
    this._checkoutNote.set(note);
  }
}`,
      explain: [
        'Memisahkan state per fitur (<code>ShopStore</code>, <code>AuthService</code>) mencegah terbentuknya satu objek global raksasa yang sulit dirawat.',
        '<code>wishlistProducts</code> tidak menyimpan objek produk ulang; ia cukup menyimpan array <code>_wishlistIds</code> lalu menggabungkannya dengan <code>_products</code> lewat <code>computed()</code> — bebas dari inkonsistensi bila harga produk berubah.',
        'Komponen halaman cukup memanggil <code>store.addToCart(p)</code> dan membaca <code>store.cartSubtotal()</code> tanpa tahu bagaimana data disimpan atau dipersist ke <code>localStorage</code> (Facade pattern).'
      ]
    },
    {
      type: 'example',
      title: 'RxJS BehaviorSubject Store vs NgRx Signal Store & NgRx Store Klasik',
      lang: 'typescript',
      output: false,
      code: `// A. Pola RxJS State dengan BehaviorSubject
import { Injectable } from '@angular/core';
import { BehaviorSubject, map } from 'rxjs';

interface CheckoutState { step: 1 | 2 | 3; loading: boolean; error: string | null; }

@Injectable({ providedIn: 'root' })
export class CheckoutRxStore {
  private readonly state$ = new BehaviorSubject<CheckoutState>({ step: 1, loading: false, error: null });
  readonly viewModel$ = this.state$.asObservable();
  readonly isBusy$ = this.state$.pipe(map(s => s.loading));

  setLoading(loading: boolean): void {
    this.state$.next({ ...this.state$.value, loading });
  }
}

// B. Gambaran NgRx Klasik (Redux pattern): Action -> Reducer -> Selector (+ Effect untuk API)
// export const addItem = createAction('[Cart] Add', props<{ item: Product }>());
// export const cartReducer = createReducer(initial, on(addItem, (state, { item }) => ...));
// export const selectCartTotal = createSelector(selectCartItems, items => ...);

// C. Gambaran NgRx Signal Store modern (@ngrx/signals) — jauh lebih ringkas!
// export const CartSignalStore = signalStore(
//   { providedIn: 'root' },
//   withState({ items: [] as CartLine[], loading: false }),
//   withComputed(({ items }) => ({
//     total: computed(() => items().reduce((s, i) => s + i.product.price * i.qty, 0))
//   })),
//   withMethods((store) => ({
//     clear() { patchState(store, { items: [] }); }
//   }))
// );`,
      explain: [
        'Pada pola RxJS Store, <code>BehaviorSubject</code> dipadukan dengan operator <code>map</code> untuk menurunkan stream baru bagi komponen via <code>AsyncPipe</code>.',
        '<b>NgRx Store klasik</b> memisahkan secara ketat <i>Actions</i> (kejadian), <i>Reducers</i> (fungsi murni pengubah state), <i>Selectors</i> (memoized query), <i>Effects</i> (panggilan HTTP asinkron), serta <i>Entity</i> untuk koleksi ID bernormalisasi + Redux DevTools.',
        '<b>NgRx Signal Store</b> (<code>@ngrx/signals</code>) memadukan kekuatan arsitektur NgRx dengan ergonomi Signals Angular modern melalui <code>withState</code>, <code>withComputed</code>, dan <code>withMethods</code>.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: E-commerce State Store (Product, Cart, Wishlist & Derived Checkout)',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 10px; background: #f8fafc; color: #0f172a; }
  .cols { display: grid; grid-template-columns: 1.1fr 1fr; gap: 10px; }
  .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; }
  .prod { display: flex; justify-content: space-between; align-items: center; padding: 6px 0; border-bottom: 1px solid #f1f5f9; }
  button { padding: 4px 8px; border: 1px solid #cbd5e1; background: #fff; border-radius: 5px; cursor: pointer; font-weight: 600; font-size: 11.5px; }
  button.buy { background: #dd0031; color: #fff; border-color: #dd0031; }
  button.fav.on { background: #fef08a; border-color: #eab308; }
  .box { background: #0f172a; color: #e2e8f0; border-radius: 6px; padding: 8px 10px; font-size: 12px; margin-top: 8px; }
</style>
</head>
<body>
<div class="cols">
  <div class="card">
    <b>Katalog (_products signal)</b>
    <div id="prods"></div>
  </div>
  <div class="card">
    <b>State Store Ringkasan</b>
    <div id="cartView"></div>
    <div class="box" id="derived"></div>
  </div>
</div>
<script>
  var products = [
    { id: 1, name: 'Headphone Studio', price: 850000 },
    { id: 2, name: 'Webcam 1080p', price: 420000 },
    { id: 3, name: 'Laptop Stand', price: 210000 }
  ];
  var cart = {};
  var wishlist = {};
  function rp(n) { return 'Rp ' + n.toLocaleString('id-ID'); }
  function render() {
    document.getElementById('prods').innerHTML = products.map(function (p) {
      return '<div class="prod"><div><b>' + p.name + '</b><br><small>' + rp(p.price) + '</small></div>' +
        '<div><button class="fav ' + (wishlist[p.id] ? 'on' : '') + '" data-w="' + p.id + '">★</button> ' +
        '<button class="buy" data-c="' + p.id + '">+ Cart</button></div></div>';
    }).join('');

    var qty = 0, sub = 0, lines = [];
    products.forEach(function (p) {
      if (cart[p.id]) {
        qty += cart[p.id];
        sub += p.price * cart[p.id];
        lines.push(p.name + ' x' + cart[p.id]);
      }
    });
    var wishNames = products.filter(function (p) { return wishlist[p.id]; }).map(function (p) { return p.name; });
    document.getElementById('cartView').innerHTML = '<p style="margin:6px 0"><b>Cart:</b> ' + (lines.join(', ') || '(kosong)') + '</p>' +
      '<p style="margin:6px 0"><b>Wishlist (derived IDs):</b> ' + (wishNames.join(', ') || '(kosong)') + '</p>';
    document.getElementById('derived').innerHTML =
      'computed cartCount(): <b>' + qty + '</b><br>' +
      'computed cartSubtotal(): <b>' + rp(sub) + '</b><br>' +
      'computed wishlistCount(): <b>' + wishNames.length + '</b>';
  }
  document.getElementById('prods').onclick = function (e) {
    var w = e.target.getAttribute('data-w');
    var c = e.target.getAttribute('data-c');
    if (w) wishlist[w] = !wishlist[w];
    if (c) cart[c] = (cart[c] || 0) + 1;
    render();
  };
  render();
</script>
</body>
</html>`,
      hint: 'Klik + Cart dan tombol bintang ★ Wishlist untuk mengamati bagaimana Store menurunkan cartSubtotal dan wishlistProducts secara otomatis.'
    },
    {
      type: 'tip',
      title: 'Mulai dari Signal Service Store sebelum memutuskan memasang NgRx',
      text: '<p>Banyak tim terburu-buru memasang NgRx Store di hari pertama lalu kewalahan dengan boilerplate Actions dan Reducers padahal aplikasinya baru punya 3 halaman. Mulailah dari Signal Service Store per fitur; naiklah ke <code>@ngrx/signals</code> atau NgRx Store jika aplikasi punya puluhan alur state kompleks yang butuh DevTools time-travel.</p>'
    },
    {
      type: 'warn',
      title: 'Hindari menyimpan data mentah server yang sama di dua store berbeda',
      text: '<p>Jika daftar produk disimpan di <code>ProductStore</code> dan di-copy lagi ke <code>WishlistStore</code>, pembaruan harga atau stok produk hanya akan mengubah salah satunya. Simpan hanya ID referensi di wishlist, lalu gabungkan lewat <code>computed()</code> atau selector.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Shared State', 'Data aplikasi yang diakses dan dimodifikasi bersama oleh lebih dari satu komponen atau rute.'],
        ['Server State', 'Data yang berasal dari API backend (beserta status loading, cache, dan sinkronisasi ulangnya).'],
        ['Facade Pattern', 'Lapisan pembungkus yang menyembunyikan kerumitan store/API sehingga komponen hanya memanggil metode sederhana.'],
        ['Immutable Update', 'Pembaruan state dengan membentuk objek/array salinan baru tanpa memodifikasi struktur lama di tempat.'],
        ['NgRx Store', 'Library manajemen state berbasis pola Redux (Actions, Reducers, Selectors, Effects) untuk aplikasi Angular berskala besar.'],
        ['NgRx Signal Store', 'Pendekatan modern dari tim NgRx (<code>@ngrx/signals</code>) yang memadukan state management modular langsung dengan Angular Signals.'],
        ['NgRx Entity', 'Adaptor utilitas NgRx untuk mengelola koleksi data berbasis kamus ID agar operasi CRUD cepat dan terstruktur.'],
        ['Redux DevTools', 'Ekstensi browser untuk menginspeksi riwayat setiap Action dan perubahan state di aplikasi NgRx.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat feature store <code>ShopStore</code> berbasis Signals (<code>_products</code>, <code>_cart</code>, <code>_wishlistIds</code>, <code>_checkout</code>) yang mengekspose seluruh state lewat <code>asReadonly()</code> dan derived totals lewat <code>computed()</code>.</li><li>Hubungkan dengan <code>AuthService</code> untuk menyelesaikan mini-project <b>E-commerce State</b> sehingga checkout memeriksa status login dan menyimpan wishlist di <code>localStorage</code>.</li><li>Bandingkan implementasi tersebut dengan kerangka singkat <code>BehaviorSubject</code> store atau <code>signalStore()</code> agar kamu memahami kelebihan masing-masing pendekatan.</li><li><b>Checkpoint:</b> kamu mampu membedakan local/shared/global/server/derived state, mencegah state duplikat, dan memilih arsitektur state management Angular yang proporsional.</li></ol>'
    }
  ],
  recap: [
    'Pilih cakupan state sekecil mungkin: local <code>signal()</code> untuk UI privat komponen, dan Signal Service Store / Facade untuk state bersama per fitur.',
    'Jaga writable signal tetap privat dan ekspos <code>asReadonly()</code> plus <code>computed()</code> agar data turunan tidak pernah terduplikasi.',
    'RxJS <code>BehaviorSubject</code> tetap relevan untuk stream event berkelanjutan, sementara NgRx Store &amp; NgRx Signal Store hadir untuk koordinasi state skala enterprise.',
    'Selalu lakukan pembaruan state secara immutable supaya reaktivitas Signal maupun memoization selector bekerja akurat.'
  ]
});
