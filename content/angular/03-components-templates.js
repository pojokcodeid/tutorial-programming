/* ============================================================
   Pelajaran Angular — 03: Components, Templates & Modern Control Flow
   (Roadmap Level 2 — bab Components & Reactivity)
   ============================================================ */
'use strict';

window.ANGULAR_LESSONS = window.ANGULAR_LESSONS || [];

window.ANGULAR_LESSONS.push({
  id: 'components-templates',
  title: 'Components, Templates & Modern Control Flow',
  chapter: 'Components & Reactivity',
  duration: '22 menit',
  intro: [
    'Komponen adalah blok bangunan utama setiap tampilan di Angular. Di balik setiap komponen ada dekorator <code>@Component</code> yang menghubungkan kelas TypeScript (data &amp; logika) dengan template HTML dan stylesheet CSS, baik dalam file terpisah maupun ditulis inline untuk komponen kecil.',
    'Template Angular bukan sekadar HTML biasa: ia dilengkapi sintaks binding deklaratif (<code>{{ }}</code>, <code>[property]</code>, <code>[attr.*]</code>, <code>[class.*]</code>, <code>[style.*]</code>, <code>#ref</code>) dan fitur terbaru <b>Modern Built-in Control Flow</b> (<code>@if</code>, <code>@for</code>, <code>@switch</code>, <code>@empty</code>) yang menggantikan <code>*ngIf</code> dan <code>*ngFor</code> tanpa perlu mengimpor <code>CommonModule</code>.',
    'Di pelajaran ini kita juga mengenali konsep lifecycle komponen secara ringkas, menerapkan komposisi komponen reusable, dan membangun mini-project <b>Product Catalog UI</b> lengkap dengan kartu produk, kategori, serta empty state.'
  ],
  objectives: [
    'Mengonfigurasi dekorator @Component (selector, template/templateUrl, styles/styleUrl, imports)',
    'Menggunakan interpolation, property/attribute/class/style binding, dan template reference variable #ref',
    'Menerapkan built-in control flow @if/@else, @for + track, @empty, dan @switch di template',
    'Merakit mini-project Product Catalog UI dengan komponen ProductCard yang reusable dan responsif'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Anatomi Dekorator @Component &amp; Lifecycle Singkat</h3><p>Setiap komponen Angular memiliki tiga bagian inti yang dideklarasikan lewat metadata <code>@Component</code>: <code>selector</code> (nama tag), <code>templateUrl</code> / <code>template</code> (tampilan), dan <code>styleUrl</code> / <code>styles</code> (gaya). Untuk komponen kecil (&lt;15 baris), template inline bisa dipilih; untuk komponen halaman atau fitur, file terpisah lebih nyaman dibaca.</p><table><thead><tr><th>Binding Template</th><th>Sintaks</th><th>Kegunaan</th></tr></thead><tbody><tr><td><b>Interpolation</b></td><td><code>{{ product.name }}</code></td><td>Menampilkan nilai teks di dalam elemen HTML</td></tr><tr><td><b>Property binding</b></td><td><code>[disabled]="isOutOfStock"</code></td><td>Mengikat nilai ke properti DOM / input komponen</td></tr><tr><td><b>Attribute binding</b></td><td><code>[attr.aria-label]="label"</code></td><td>Mengatur atribut HTML murni (<code>aria-*</code>, <code>colspan</code>)</td></tr><tr><td><b>Class &amp; Style binding</b></td><td><code>[class.active]="isSelected"</code>, <code>[style.width.%]="pct"</code></td><td>Menambah/menghapus class CSS atau inline style dinamis</td></tr><tr><td><b>Template reference</b></td><td><code>&lt;input #searchBox /&gt;</code></td><td>Mengakses referensi elemen DOM langsung di template</td></tr></tbody></table><p>Secara singkat, komponen juga punya <b>lifecycle hooks</b> seperti <code>ngOnInit()</code> (saat komponen siap diinisialisasi setelah input terpasang) dan <code>ngOnDestroy()</code> (untuk membersihkan timer/subscription sebelum komponen dilepas).</p>'
    },
    {
      type: 'example',
      title: 'Komponen Reusable ProductCard dengan property, class, dan attribute binding',
      lang: 'typescript',
      output: false,
      code: `// src/app/components/product-card/product-card.component.ts
import { Component, input } from '@angular/core';

export interface Product {
  id: number;
  name: string;
  category: 'Elektronik' | 'Fashion' | 'Buku';
  price: number;
  stock: number;
}

@Component({
  selector: 'app-product-card',
  template:
    '<article class="card" [class.sold-out]="product().stock === 0">' +
      '<span class="badge">{{ product().category }}</span>' +
      '<h3>{{ product().name }}</h3>' +
      '<p class="price">Rp {{ product().price.toLocaleString("id-ID") }}</p>' +
      '<button [disabled]="product().stock === 0" [attr.aria-label]="\'Beli \' + product().name">' +
        '{{ product().stock > 0 ? "Tambah ke Keranjang" : "Stok Habis" }}' +
      '</button>' +
    '</article>',
  styleUrl: './product-card.component.css'
})
export class ProductCardComponent {
  product = input.required<Product>();
}`,
      explain: [
        '<code>[class.sold-out]</code> otomatis menambah class <code>sold-out</code> saat stok bernilai 0 tanpa perlu menyusun string class manual.',
        '<code>[disabled]</code> mengikat properti boolean DOM secara langsung (berbeda dari atribut HTML biasa yang tetap aktif jika ditulis <code>disabled="false"</code>).',
        '<code>[attr.aria-label]</code> memakai awalan <code>attr.</code> karena <code>aria-label</code> adalah atribut HTML untuk aksesibilitas, bukan properti objek DOM.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Modern Built-in Control Flow: @if, @for, @empty &amp; @switch</h3><p>Mulai Angular 17+, logika kondisional dan perulangan ditulis langsung dengan sintaks blok <code>@if</code>, <code>@for</code>, dan <code>@switch</code>. Sintaks ini lebih cepat di runtime, lebih mudah dibaca, dan tidak lagi memerlukan <code>CommonModule</code>.</p><ul><li><code>@if (kondisi) { ... } @else if (...) { ... } @else { ... }</code> — merender atau menghapus blok DOM secara kondisional.</li><li><code>@for (item of items; track item.id) { ... } @empty { ... }</code> — melakukan iterasi daftar; klausa <code>track</code> wajib ada untuk membantu Angular mengenali elemen mana yang berubah tanpa me-render ulang seluruh list.</li><li><code>@empty</code> — otomatis tampil ketika array bernilai kosong sehingga membuat empty state jadi sangat bersih.</li><li><code>@switch (nilai) { @case (\'A\') { ... } @default { ... } }</code> — menggantikan <code>*ngSwitch</code> dengan pemeriksaan tipe yang lebih ketat.</li></ul>'
    },
    {
      type: 'example',
      title: 'Template Product Catalog UI memakai @if, @for + track, @empty, dan @switch',
      lang: 'html',
      output: false,
      code: `<!-- src/app/pages/catalog/catalog.component.html -->
<section class="catalog-header">
  <h2>Katalog Produk</h2>
  <input #keywordInput type="text" placeholder="Cari produk..."
         (input)="selectedKeyword = keywordInput.value" />
</section>

@switch (viewMode) {
  @case ('grid') {
    <div class="product-grid">
      @for (item of filteredProducts(); track item.id) {
        <app-product-card [product]="item" />
      } @empty {
        <div class="empty-state">
          <p>Tidak ada produk yang cocok dengan pencarian "{{ selectedKeyword }}".</p>
        </div>
      }
    </div>
  }
  @case ('compact') {
    <ul class="compact-list">
      @for (item of filteredProducts(); track item.id; let idx = $index) {
        <li>#{{ idx + 1 }} — {{ item.name }} (Stok: {{ item.stock }})</li>
      } @empty {
        <li>Daftar kosong.</li>
      }
    </ul>
  }
}

@if (isLoading) {
  <p class="loading-info">Memuat katalog terbaru...</p>
}`,
      explain: [
        '<code>track item.id</code> sangat krusial di <code>@for</code>: ketika satu item berubah atau dihapus, Angular hanya memperbarui simpul DOM dengan <code>id</code> tersebut.',
        'Blok <code>@empty</code> meniadakan kebutuhan menulis <code>@if (list.length === 0)</code> secara terpisah.',
        'Variabel kontekstual seperti <code>$index</code>, <code>$first</code>, <code>$last</code>, dan <code>$count</code> tersedia otomatis di dalam blok <code>@for</code>.'
      ]
    },
    {
      type: 'example',
      title: 'Komposisi komponen CatalogComponent dengan template reference dan CSS Grid responsif',
      lang: 'typescript',
      output: false,
      code: `// src/app/pages/catalog/catalog.component.ts
import { Component } from '@angular/core';
import { Product, ProductCardComponent } from '../../components/product-card/product-card.component';

@Component({
  selector: 'app-catalog',
  imports: [ProductCardComponent],
  templateUrl: './catalog.component.html',
  styles: [
    '.product-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 16px; }',
    '.empty-state { grid-column: 1 / -1; padding: 24px; text-align: center; background: #f8fafc; border-radius: 8px; }'
  ]
})
export class CatalogComponent {
  viewMode: 'grid' | 'compact' = 'grid';
  selectedKeyword = '';
  isLoading = false;

  products: Product[] = [
    { id: 1, name: 'Keyboard Mekanikal', category: 'Elektronik', price: 750000, stock: 5 },
    { id: 2, name: 'Jaket Windbreaker', category: 'Fashion', price: 320000, stock: 0 },
    { id: 3, name: 'Buku Clean Architecture', category: 'Buku', price: 185000, stock: 12 }
  ];

  filteredProducts(): Product[] {
    const q = this.selectedKeyword.trim().toLowerCase();
    return this.products.filter(p => p.name.toLowerCase().includes(q));
  }
}`,
      explain: [
        '<code>CatalogComponent</code> mengimpor <code>ProductCardComponent</code> untuk menerapkan komposisi komponen parent-child.',
        '<code>styles: [...]</code> menunjukkan pemakaian inline stylesheet untuk aturan tata letak yang ringkas.',
        '<code>grid-template-columns: repeat(auto-fill, minmax(220px, 1fr))</code> membuat Product Catalog otomatis responsif di berbagai ukuran layar.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: Product Catalog UI dengan Control Flow (@for / @empty / @switch)',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  .top { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 10px; align-items: center; }
  select, input, button { padding: 6px 10px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 12.5px; background: #fff; }
  button.on { background: #0f172a; color: #fff; border-color: #0f172a; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 10px; }
  .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; }
  .card.out { opacity: .65; background: #f1f5f9; }
  .badge { display: inline-block; font-size: 10.5px; background: #e0e7ff; color: #3730a3; padding: 2px 6px; border-radius: 4px; font-weight: 700; }
  .price { font-weight: 700; color: #be123c; margin: 6px 0; }
  .empty { padding: 20px; text-align: center; background: #fff; border: 1px dashed #cbd5e1; border-radius: 8px; color: #64748b; }
</style>
</head>
<body>
<div class="top">
  <select id="cat">
    <option value="Semua">Semua Kategori</option>
    <option value="Elektronik">Elektronik</option>
    <option value="Buku">Buku</option>
    <option value="Olahraga">Olahraga (Kosong)</option>
  </select>
  <button id="mGrid" class="on">@case ('grid')</button>
  <button id="mList">@case ('compact')</button>
</div>
<div id="catalog"></div>
<script>
  var data = [
    { id: 1, name: 'Monitor 24"', cat: 'Elektronik', price: 'Rp 1.850.000', stock: 4 },
    { id: 2, name: 'Mouse Wireless', cat: 'Elektronik', price: 'Rp 240.000', stock: 0 },
    { id: 3, name: 'Panduan Angular', cat: 'Buku', price: 'Rp 145.000', stock: 9 }
  ];
  var mode = 'grid';
  function render() {
    var cat = document.getElementById('cat').value;
    var list = data.filter(function (p) { return cat === 'Semua' || p.cat === cat; });
    var host = document.getElementById('catalog');
    if (list.length === 0) {
      host.innerHTML = '<div class="empty">@empty aktif: Tidak ada produk di kategori <b>' + cat + '</b>.</div>';
      return;
    }
    if (mode === 'grid') {
      host.innerHTML = '<div class="grid">' + list.map(function (p) {
        return '<div class="card ' + (p.stock === 0 ? 'out' : '') + '">' +
          '<span class="badge">' + p.cat + '</span>' +
          '<div style="font-weight:700;margin-top:6px">' + p.name + '</div>' +
          '<div class="price">' + p.price + '</div>' +
          '<small>' + (p.stock > 0 ? 'Stok: ' + p.stock : '[class.sold-out] Stok Habis') + '</small></div>';
      }).join('') + '</div>';
    } else {
      host.innerHTML = '<ul>' + list.map(function (p, i) {
        return '<li>#' + (i + 1) + ' <b>' + p.name + '</b> (' + p.cat + ') — ' + p.price + '</li>';
      }).join('') + '</ul>';
    }
  }
  document.getElementById('cat').onchange = render;
  document.getElementById('mGrid').onclick = function () { mode = 'grid'; this.className = 'on'; document.getElementById('mList').className = ''; render(); };
  document.getElementById('mList').onclick = function () { mode = 'compact'; this.className = 'on'; document.getElementById('mGrid').className = ''; render(); };
  render();
</script>
</body>
</html>`,
      hint: 'Pilih kategori "Olahraga (Kosong)" untuk memicu blok @empty, dan ganti mode Grid/Compact untuk mensimulasikan @switch.'
    },
    {
      type: 'tip',
      title: 'Selalu gunakan kunci unik (seperti item.id) pada klausa track di @for',
      text: '<p>Menulis <code>track $index</code> memang dibolehkan untuk daftar statis yang tidak pernah berubah urutan, tetapi untuk daftar yang bisa disaring, diurutkan, atau ditambah/dihapus, selalu gunakan pengenal unik seperti <code>track item.id</code> agar Angular tidak membuang dan membuat ulang elemen DOM secara sia-sia.</p>'
    },
    {
      type: 'warn',
      title: 'Jangan menaruh ekspresi berat atau side-effect di dalam {{ }} dan @if',
      text: '<p>Ekspresi di dalam template seperti <code>{{ getData() }}</code> dapat dipanggil berulang kali setiap siklus change detection. Hindari memodifikasi state atau melakukan operasi mahal di dalam ekspresi template — gunakan getter ringan atau <code>computed()</code> signal yang akan kita pelajari di Level 4.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['@Component', 'Dekorator TypeScript yang menandai sebuah kelas sebagai komponen Angular lengkap dengan selector, template, dan style.'],
        ['Interpolation ({{ }})', 'Sintaks template untuk menampilkan hasil ekspresi TypeScript sebagai teks di dalam HTML.'],
        ['Property Binding ([prop])', 'Pengikatan satu arah dari kelas komponen ke properti DOM atau input komponen anak.'],
        ['Attribute Binding ([attr.*])', 'Pengikatan khusus ke atribut HTML asli seperti <code>aria-label</code> atau <code>colspan</code> yang tidak punya padanan properti DOM.'],
        ['Template Reference (#ref)', 'Variabel lokal di template untuk mengakses elemen DOM atau instance komponen secara langsung.'],
        ['@if / @else', 'Blok control flow modern untuk menampilkan atau menghapus bagian template secara kondisional.'],
        ['@for / track', 'Blok control flow modern untuk mengulang daftar data dengan pelacakan identitas item yang wajib diisi.'],
        ['@empty', 'Cabang opsional di bawah <code>@for</code> yang otomatis dirender saat daftar data kosong.'],
        ['@switch / @case', 'Blok control flow untuk memilih satu di antara banyak cabang tampilan berdasarkan nilai ekspresi.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat komponen <code>ProductCardComponent</code> dengan <code>ng g c components/product-card</code> dan terapkan class binding <code>[class.sold-out]</code> serta attribute binding <code>[attr.aria-label]</code>.</li><li>Buat <code>CatalogComponent</code> yang menampilkan daftar produk dengan <code>@for (...; track product.id)</code> lengkap dengan blok <code>@empty</code> jika hasil filter kosong.</li><li>Tambahkan tombol switch tampilan Grid vs List memakai <code>@switch</code> dan tata kartu produk dengan CSS Grid agar responsif di layar kecil.</li><li><b>Checkpoint:</b> kamu menguasai seluruh jenis binding dasar template dan dapat menggantikan pola legacy <code>*ngIf</code>/<code>*ngFor</code> sepenuhnya dengan <code>@if</code>, <code>@for</code>, <code>@empty</code>, dan <code>@switch</code>.</li></ol>'
    }
  ],
  recap: [
    'Dekorator <code>@Component</code> menyatukan selector, template, stylesheet, dan dependensi <code>imports</code> dalam komponen standalone yang modular.',
    'Gunakan <code>{{ }}</code> untuk teks, <code>[prop]</code> untuk properti DOM, <code>[attr.*]</code> untuk atribut HTML, serta <code>[class.*]</code> / <code>[style.*]</code> untuk tampilan dinamis.',
    'Modern Control Flow (<code>@if</code>, <code>@for</code> dengan <code>track</code>, <code>@empty</code>, <code>@switch</code>) lebih cepat, aman tipe, dan tidak butuh impor modul tambahan.',
    'Kombinasi komponen reusable (<code>ProductCardComponent</code>) dan CSS Grid menghasilkan Product Catalog UI yang rapi dan mudah diperluas.'
  ]
});
