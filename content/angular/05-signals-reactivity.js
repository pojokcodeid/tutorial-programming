/* ============================================================
   Pelajaran Angular — 05: Signals & Angular Reactivity
   (Roadmap Level 4 — bab Components & Reactivity)
   ============================================================ */
'use strict';

window.ANGULAR_LESSONS = window.ANGULAR_LESSONS || [];

window.ANGULAR_LESSONS.push({
  id: 'signals-reactivity',
  title: 'Signals & Angular Reactivity',
  chapter: 'Components & Reactivity',
  duration: '24 menit',
  intro: [
    '<b>Signals</b> adalah fondasi reaktivitas Angular modern. Sebelum ada Signals, Angular mengandalkan <code>Zone.js</code> yang memeriksa pohon komponen secara luas setiap kali ada event asinkron — kadang mengevaluasi bagian tampilan yang datanya sebenarnya tidak berubah. Signal mengubah cara kerja itu menjadi <i>fine-grained reactivity</i>: Angular tahu persis bagian template mana yang membaca nilai tertentu.',
    'Sebuah signal adalah pembungkus nilai yang memberi tahu siapa saja pembacanya ketika nilai di dalamnya berubah. Kita hanya perlu mengenal tiga primitif utama: <code>signal()</code> untuk state yang bisa diubah, <code>computed()</code> untuk state turunan otomatis (derived state) yang tersimpan dalam cache, dan <code>effect()</code> untuk menjalankan side-effect seperti sinkronisasi ke <code>localStorage</code> atau logging.',
    'Di pelajaran ini kita menguasai cara membaca signal di template dan service, mengekspos state secara aman lewat <code>asReadonly()</code>, menghindari state duplikat, mengenal sekilas RxJS interop (<code>toSignal</code>, <code>toObservable</code>), serta membangun mini-project <b>Shopping Cart</b> berbasis Signals.'
  ],
  objectives: [
    'Mendeklarasikan, membaca, dan memperbarui reactive state dengan signal(), set(), update(), serta asReadonly()',
    'Membuat derived state efisien dengan computed() untuk menghindari penyimpanan state duplikat',
    'Memahami use case yang tepat untuk effect() serta hubungannya dengan change detection Angular',
    'Membangun mini-project Shopping Cart (qty, subtotal, total, persistence) menggunakan Signals di service'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Mengapa Signals Dibutuhkan &amp; Tiga Primitif Intinya</h3><p>Dengan properti kelas biasa, Angular tidak tahu kapan properti itu berubah tanpa bantuan pemindaian Zone.js. Dengan <b>Signal</b>, setiap pembacaan <code>count()</code> di template atau di dalam <code>computed()</code> otomatis mendaftarkan ketergantungan (<i>dependency tracking</i>).</p><figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 200" width="760" role="img" aria-label="Grafik reaktivitas Signal, Computed, dan Effect">
        <rect x="20" y="64" width="175" height="72" rx="8" class="u-hd"/>
        <text x="107" y="92" class="u-title">signal(items)</text>
        <text x="107" y="112" class="u-lbl" text-anchor="middle">.set() / .update()</text>

        <line x1="201" y1="88" x2="274" y2="56" class="u-line" marker-end="url(#u-arrow)"/>
        <line x1="201" y1="112" x2="274" y2="144" class="u-line" marker-end="url(#u-arrow)"/>

        <rect x="280" y="20" width="210" height="68" rx="8" class="u-hl"/>
        <text x="385" y="48" class="u-title">computed(total)</text>
        <text x="385" y="68" class="u-lbl" text-anchor="middle">Lazy &amp; memoized (tanpa duplikasi)</text>

        <rect x="280" y="112" width="210" height="68" rx="8" class="u-box"/>
        <text x="385" y="140" class="u-title">effect(saveStorage)</text>
        <text x="385" y="160" class="u-lbl" text-anchor="middle">Side-effect saat dependency berubah</text>

        <line x1="496" y1="54" x2="554" y2="54" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="560" y="20" width="180" height="68" rx="8" class="u-box"/>
        <text x="650" y="48" class="u-title">Template {{ total() }}</text>
        <text x="650" y="68" class="u-lbl" text-anchor="middle">Update DOM presisi</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 5.1</b> — Aliran reaktivitas Signals: sumber kebenaran di <code>signal()</code> menurunkan nilai via <code>computed()</code> dan memicu pembaruan template secara presisi.</figcaption></figure><table><thead><tr><th>API</th><th>Sifat</th><th>Kapan Dipakai</th></tr></thead><tbody><tr><td><code>signal(awal)</code></td><td>Writable state</td><td>Menyimpan data dasar (list produk, loading, error, query)</td></tr><tr><td><code>computed(() =&gt; ...)</code></td><td>Read-only, lazy, memoized</td><td>Derived state (total harga, jumlah item, hasil filter)</td></tr><tr><td><code>effect(() =&gt; ...)</code></td><td>Asinkron side-effect</td><td>Simpan ke <code>localStorage</code>, sinkronisasi DOM eksternal, logging</td></tr><tr><td><code>s.asReadonly()</code></td><td>Read-only view</td><td>Diekspos oleh service agar komponen hanya bisa membaca, bukan menimpa</td></tr></tbody></table>`
    },
    {
      type: 'example',
      title: 'Counter, Filter Pencarian, dan Loading/Error State dengan Signals',
      lang: 'typescript',
      output: false,
      code: `// src/app/pages/signal-demo/signal-demo.component.ts
import { Component, computed, effect, signal } from '@angular/core';

@Component({
  selector: 'app-signal-demo',
  template:
    '<div>' +
      '<button (click)="decrement()">-</button>' +
      '<span>{{ count() }} (Ganda: {{ doubled() }})</span>' +
      '<button (click)="increment()">+</button>' +
      '<input [value]="query()" (input)="onQuery($event)" placeholder="Cari item..." />' +
      '<p>Hasil cocok: {{ filteredItems().join(", ") }}</p>' +
    '</div>'
})
export class SignalDemoComponent {
  count = signal(0);
  query = signal('');
  isLoading = signal(false);
  errorMessage = signal<string | null>(null);
  private catalog = signal(['Angular', 'Signals', 'TypeScript', 'RxJS']);

  // Derived state: otomatis dihitung ulang hanya bila count atau catalog/query berubah
  doubled = computed(() => this.count() * 2);
  filteredItems = computed(() => {
    const q = this.query().trim().toLowerCase();
    return this.catalog().filter(item => item.toLowerCase().includes(q));
  });

  constructor() {
    effect(() => {
      // Hanya cocok untuk side-effect (bukan untuk mengubah signal lain!)
      console.log('Nilai count sekarang:', this.count());
    });
  }

  increment(): void {
    this.count.update(n => n + 1);
  }

  decrement(): void {
    this.count.update(n => Math.max(0, n - 1));
  }

  onQuery(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }
}`,
      explain: [
        'Membaca signal di TypeScript maupun template selalu dipanggil sebagai fungsi: <code>this.count()</code> atau <code>{{ count() }}</code>.',
        'Gunakan <code>set(nilaiBaru)</code> untuk mengganti nilai secara langsung, dan <code>update(prev =&gt; ...)</code> saat nilai baru bergantung pada nilai sebelumnya.',
        '<code>computed()</code> bersifat <b>memoized</b>: jika <code>query()</code> berubah tetapi <code>count()</code> tidak, fungsi <code>doubled()</code> tidak dihitung ulang.'
      ]
    },
    {
      type: 'example',
      title: 'Mini-project Shopping Cart: Signals di Service dengan asReadonly() dan computed()',
      lang: 'typescript',
      output: false,
      code: `// src/app/services/cart.service.ts
import { Injectable, computed, effect, signal } from '@angular/core';

export interface CartItem {
  id: number;
  name: string;
  price: number;
  qty: number;
}

@Injectable({ providedIn: 'root' })
export class CartService {
  // State privat writable — hanya service ini yang boleh memodifikasi
  private readonly _items = signal<CartItem[]>([
    { id: 1, name: 'Buku Angular Modern', price: 150000, qty: 1 },
    { id: 2, name: 'Sticker Pack Dev', price: 35000, qty: 2 }
  ]);

  // Diekspos ke komponen sebagai readonly
  readonly items = this._items.asReadonly();

  // Derived state: tidak pernah disimpan terpisah agar bebas dari state duplikat!
  readonly totalQty = computed(() =>
    this._items().reduce((sum, item) => sum + item.qty, 0)
  );

  readonly subtotal = computed(() =>
    this._items().reduce((sum, item) => sum + item.price * item.qty, 0)
  );

  readonly tax = computed(() => Math.round(this.subtotal() * 0.11));
  readonly grandTotal = computed(() => this.subtotal() + this.tax());

  constructor() {
    effect(() => {
      localStorage.setItem('cart_v1', JSON.stringify(this._items()));
    });
  }

  addItem(product: Omit<CartItem, 'qty'>): void {
    this._items.update(list => {
      const existing = list.find(i => i.id === product.id);
      if (existing) {
        return list.map(i => (i.id === product.id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...list, { ...product, qty: 1 }];
    });
  }

  updateQty(id: number, delta: number): void {
    this._items.update(list =>
      list
        .map(i => (i.id === id ? { ...i, qty: i.qty + delta } : i))
        .filter(i => i.qty > 0)
    );
  }

  removeItem(id: number): void {
    this._items.update(list => list.filter(i => i.id !== id));
  }
}`,
      explain: [
        'Membuat <code>_items</code> privat dan mengekspos <code>this._items.asReadonly()</code> mencegah komponen mengubah isi keranjang sembarangan dari luar service.',
        '<code>totalQty</code>, <code>subtotal</code>, <code>tax</code>, dan <code>grandTotal</code> semuanya memakai <code>computed()</code> sehingga dijamin selalu sinkron dengan <code>_items</code>.',
        'Update array di dalam <code>update()</code> selalu mengembalikan array baru (immutability) agar Signal mendeteksi perubahan referensi.'
      ]
    },
    {
      type: 'example',
      title: 'Pengantar RxJS Interop: toSignal() dan toObservable()',
      lang: 'typescript',
      output: false,
      code: `// Menghubungkan dunia RxJS (Observable) dan Signals
import { Component, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { HttpClient } from '@angular/common/http';
import { debounceTime, switchMap } from 'rxjs';

@Component({
  selector: 'app-user-search',
  template: '<p>Ditemukan: {{ users().length }} pengguna</p>'
})
export class UserSearchComponent {
  private http = inject(HttpClient);
  search = signal('');

  // 1. Ubah signal menjadi Observable agar bisa memakai operator RxJS (debounceTime, switchMap)
  private search$ = toObservable(this.search).pipe(
    debounceTime(300),
    switchMap(q => this.http.get<unknown[]>('/api/users?q=' + encodeURIComponent(q)))
  );

  // 2. Ubah kembali hasil Observable menjadi Signal untuk template (otomatis unsubscribe!)
  users = toSignal(this.search$, { initialValue: [] });
}`,
      explain: [
        '<code>toSignal(obs$, { initialValue })</code> otomatis melakukan subscribe saat komponen dibuat dan unsubscribe saat komponen dihancurkan.',
        '<code>toObservable(mySignal)</code> berguna ketika kita butuh operator waktu RxJS seperti <code>debounceTime</code> atau <code>switchMap</code> dari perubahan signal.',
        'Kedua fungsi interop ini hanya boleh dipanggil di dalam <i>injection context</i> (seperti deklarasi properti kelas atau constructor).'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: Shopping Cart Reaktif Berbasis Signals & Computed',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  .item { display: flex; justify-content: space-between; align-items: center; background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 8px 10px; margin-bottom: 6px; }
  .btns { display: flex; align-items: center; gap: 6px; }
  button { padding: 4px 9px; border: 1px solid #cbd5e1; background: #fff; border-radius: 5px; cursor: pointer; font-weight: 700; }
  button.add { background: #dd0031; color: #fff; border-color: #dd0031; margin-bottom: 10px; }
  .summary { background: #0f172a; color: #f8fafc; border-radius: 8px; padding: 10px 12px; margin-top: 10px; }
  .row { display: flex; justify-content: space-between; margin: 3px 0; font-size: 12.5px; }
  .row.total { border-top: 1px solid #334155; padding-top: 6px; margin-top: 6px; font-weight: 700; font-size: 14px; color: #38bdf8; }
</style>
</head>
<body>
<button class="add" id="addBtn">+ Tambah Item Promo (Rp 75.000)</button>
<div id="cart"></div>
<div class="summary" id="sum"></div>
<script>
  var items = [
    { id: 1, name: 'Buku Angular Modern', price: 150000, qty: 1 },
    { id: 2, name: 'Sticker Pack Dev', price: 35000, qty: 2 }
  ];
  function rp(n) { return 'Rp ' + n.toLocaleString('id-ID'); }
  function render() {
    var html = items.map(function (i) {
      return '<div class="item"><div><b>' + i.name + '</b><br><small>' + rp(i.price) + '</small></div>' +
        '<div class="btns">' +
          '<button data-d="-1" data-id="' + i.id + '">-</button>' +
          '<b>' + i.qty + '</b>' +
          '<button data-d="1" data-id="' + i.id + '">+</button>' +
        '</div></div>';
    }).join('');
    document.getElementById('cart').innerHTML = html || '<p>Keranjang kosong.</p>';

    // Derived values (seperti computed() di Angular Signals)
    var totalQty = items.reduce(function (s, i) { return s + i.qty; }, 0);
    var sub = items.reduce(function (s, i) { return s + i.price * i.qty; }, 0);
    var tax = Math.round(sub * 0.11);
    var grand = sub + tax;
    document.getElementById('sum').innerHTML =
      '<div class="row"><span>computed totalQty()</span><span>' + totalQty + ' item</span></div>' +
      '<div class="row"><span>computed subtotal()</span><span>' + rp(sub) + '</span></div>' +
      '<div class="row"><span>computed tax() (11%)</span><span>' + rp(tax) + '</span></div>' +
      '<div class="row total"><span>computed grandTotal()</span><span>' + rp(grand) + '</span></div>';
  }
  document.getElementById('cart').onclick = function (e) {
    var id = Number(e.target.getAttribute('data-id'));
    var d = Number(e.target.getAttribute('data-d'));
    if (!id) return;
    items = items.map(function (i) { return i.id === id ? { id: i.id, name: i.name, price: i.price, qty: i.qty + d } : i; })
                 .filter(function (i) { return i.qty > 0; });
    render();
  };
  document.getElementById('addBtn').onclick = function () {
    var ex = items.filter(function (i) { return i.id === 3; })[0];
    if (ex) ex.qty += 1;
    else items.push({ id: 3, name: 'Mousepad Angular', price: 75000, qty: 1 });
    render();
  };
  render();
</script>
</body>
</html>`,
      hint: 'Ubah jumlah item (+) dan (-) atau tambah item baru untuk melihat seluruh nilai turunan computed() otomatis diperbarui tanpa state duplikat.'
    },
    {
      type: 'tip',
      title: 'Pilih computed() daripada effect() untuk menghitung nilai turunan',
      text: '<p>Aturan emas Signals: jika nilai B selalu bisa dihitung dari nilai A, <b>jangan</b> membuat signal baru untuk B lalu meng-update-nya di dalam <code>effect()</code>. Gunakan <code>const b = computed(() =&gt; ...)</code> agar terhindar dari loop tak terhingga dan memastikan perhitungan hanya jalan saat B benar-benar dibaca.</p>'
    },
    {
      type: 'warn',
      title: 'Jangan memodifikasi array atau objek secara in-place di dalam Signal',
      text: '<p>Menulis <code>this.items().push(baru)</code> memutasi array yang sama di memori tanpa mengubah referensinya, sehingga Signal menganggap nilainya tidak berubah. Selalu buat salinan baru lewat <code>update(list =&gt; [...list, baru])</code> atau objek baru <code>{ ...user, name }</code>.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Signal', 'Primitif reaktif pembungkus nilai yang melacak siapa pembacanya dan memberi notifikasi tepat sasaran saat nilai berubah.'],
        ['signal()', 'Fungsi pembuat writable signal yang dapat dibaca lewat pemanggilan <code>s()</code> dan diubah via <code>set()</code> atau <code>update()</code>.'],
        ['computed()', 'Signal read-only turunan yang otomatis menghitung ulang nilainya secara lazy dan ter-cache ketika dependency berubah.'],
        ['effect()', 'Fungsi reaktif untuk menjalankan side-effect (seperti <code>localStorage</code> atau logging) setiap kali signal di dalamnya berubah.'],
        ['asReadonly()', 'Metode pada writable signal untuk menghasilkan tampilan hanya-baca agar state aman dibagikan dari service.'],
        ['Derived State', 'State yang nilainya diturunkan dari state lain tanpa disimpan sebagai salinan terpisah.'],
        ['toSignal()', 'Helper RxJS interop untuk mengubah Observable menjadi Signal beserta pembersihan subscription otomatis.'],
        ['toObservable()', 'Helper RxJS interop untuk mengubah Signal menjadi Observable agar bisa diproses operator RxJS.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat komponen Counter dan Search filter yang seluruh state dan hasil filternya memakai <code>signal()</code> dan <code>computed()</code>.</li><li>Implementasikan <code>CartService</code> dari mini-project <b>Shopping Cart</b> lengkap dengan <code>_items</code> privat, <code>asReadonly()</code>, <code>subtotal</code>, <code>tax</code>, dan <code>grandTotal</code> berbasis <code>computed()</code>.</li><li>Tambahkan <code>effect()</code> di <code>CartService</code> untuk menyinkronkan isi keranjang ke <code>localStorage</code> setiap kali berubah.</li><li><b>Checkpoint:</b> kamu memahami perbedaan <code>signal</code>, <code>computed</code>, dan <code>effect</code>, tahu kapan memakai <code>asReadonly()</code>, dan tidak lagi menyimpan state duplikat.</li></ol>'
    }
  ],
  recap: [
    '<b>Signals</b> membawa reaktivitas presisi ke Angular melalui <code>signal()</code> (state dasar), <code>computed()</code> (nilai turunan), dan <code>effect()</code> (side-effect).',
    'Di service, jaga writable signal tetap privat dan ekspos <code>asReadonly()</code> agar alur perubahan state terkendali.',
    'Selalu lakukan pembaruan secara immutable di dalam <code>set()</code> dan <code>update()</code> serta hindari menyimpan state duplikat.',
    '<code>toSignal()</code> dan <code>toObservable()</code> menjembatani integrasi mulus antara Angular Signals dan stream RxJS.'
  ]
});
