/* ============================================================
   Pelajaran Angular — 07: Services & Dependency Injection
   (Roadmap Level 6 — bab Services & Routing)
   ============================================================ */
'use strict';

window.ANGULAR_LESSONS = window.ANGULAR_LESSONS || [];

window.ANGULAR_LESSONS.push({
  id: 'services-dependency-injection',
  title: 'Services & Dependency Injection',
  chapter: 'Services & Routing',
  duration: '22 menit',
  intro: [
    'Komponen seharusnya fokus mengurus tampilan dan interaksi UI — bukan menyimpan logika bisnis, aturan validasi berat, atau panggilan API. Untuk itulah Angular menyediakan <b>Service</b>: kelas TypeScript yang menampung logika data, state bersama, dan komunikasi eksternal agar dapat dipakai ulang oleh banyak komponen sekaligus.',
    'Cara Angular menyalurkan service ke komponen atau service lain disebut <b>Dependency Injection (DI)</b>. Alih-alih membuat instance manual dengan <code>new UserService()</code> (yang memutus keterbagian state dan menyulitkan testing), kita meminta dependensi melalui fungsi modern <code>inject()</code> (atau lewat constructor pada codebase lama) dan membiarkan sistem DI Angular mengelola siklus hidupnya.',
    'Di pelajaran ini kita mempelajari konfigurasi <code>providedIn: \'root\'</code> sebagai singleton global, cakupan provider (<i>hierarchical DI</i> di level root, route, dan komponen), penggunaan <code>InjectionToken</code> untuk konfigurasi non-kelas, serta membangun mini-project <b>Contact Management</b> dengan komponen list, form, dan detail yang berbagi state lewat service.'
  ],
  objectives: [
    'Memisahkan UI logic di komponen dari business logic dan state data ke dalam Service Angular',
    'Menggunakan fungsi modern inject() serta mengenali pola constructor injection klasik',
    'Memahami providedIn: "root", singleton behavior, hierarchical DI, dan InjectionToken',
    'Membangun mini-project Contact Management (CRUD kontak dengan list, form, dan detail terpisah)'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Hierarchical Dependency Injection &amp; Provider Scope</h3><p>Angular memiliki pohon injector bertingkat yang sejajar dengan pohon komponen dan rute. Ketika sebuah komponen memanggil <code>inject(ContactService)</code>, Angular mencari provider mulai dari injector komponen itu sendiri, naik ke induknya, lalu ke environment/root injector.</p><figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 225" width="760" role="img" aria-label="Diagram Hierarchical Dependency Injection di Angular">
        <rect x="240" y="16" width="280" height="58" rx="8" class="u-hl"/>
        <text x="380" y="40" class="u-title">Root Injector (providedIn: &apos;root&apos;)</text>
        <text x="380" y="58" class="u-lbl" text-anchor="middle">Singleton global · AuthService, ContactService, API_URL</text>

        <line x1="380" y1="74" x2="380" y2="100" class="u-line"/>
        <line x1="170" y1="100" x2="590" y2="100" class="u-line"/>
        <line x1="170" y1="100" x2="170" y2="116" class="u-line" marker-end="url(#u-arrow)"/>
        <line x1="590" y1="100" x2="590" y2="116" class="u-line" marker-end="url(#u-arrow)"/>

        <rect x="40" y="122" width="260" height="78" rx="8" class="u-box"/>
        <text x="170" y="148" class="u-title">Component A (tanpa providers)</text>
        <text x="170" y="168" class="u-lbl" text-anchor="middle">inject(ContactService)</text>
        <text x="170" y="186" class="u-lbl" text-anchor="middle">Memakai instance tunggal dari Root</text>

        <rect x="460" y="122" width="260" height="78" rx="8" class="u-hd"/>
        <text x="590" y="148" class="u-title">Component B (providers: [LocalDraft])</text>
        <text x="590" y="168" class="u-lbl" text-anchor="middle">Instance baru per komponen</text>
        <text x="590" y="186" class="u-lbl" text-anchor="middle">Dihancurkan saat Component B destroy</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 7.1</b> — Injector bertingkat memungkinkan service hidup sebagai singleton global (<code>root</code>) atau terisolasi per cabang komponen/rute.</figcaption></figure><table><thead><tr><th>Cakupan Provider</th><th>Cara Deklarasi</th><th>Umur Instance</th></tr></thead><tbody><tr><td><b>Root (Singleton)</b></td><td><code>@Injectable({ providedIn: 'root' })</code></td><td>Satu instance sepanjang aplikasi berjalan; ikut tree-shaking jika tak dipakai</td></tr><tr><td><b>Route-level</b></td><td><code>providers: [FeatureService]</code> di definisi Route</td><td>Hidup selama pengguna berada di rute tersebut dan anak-anaknya</td></tr><tr><td><b>Component-level</b></td><td><code>providers: [FormDraftService]</code> di <code>@Component</code></td><td>Instance baru tiap komponen dibuat, dihancurkan saat komponen unmount</td></tr></tbody></table>`
    },
    {
      type: 'example',
      title: 'inject() modern vs Constructor Injection & InjectionToken untuk konfigurasi',
      lang: 'typescript',
      output: false,
      code: `// 1. Mendefinisikan InjectionToken untuk nilai primitif / objek config
import { InjectionToken, Injectable, inject } from '@angular/core';

export interface AppSettings {
  apiBaseUrl: string;
  pageSize: number;
}

export const APP_SETTINGS = new InjectionToken<AppSettings>('APP_SETTINGS', {
  providedIn: 'root',
  factory: () => ({ apiBaseUrl: 'https://api.contoh.test/v1', pageSize: 20 })
});

// 2. Cara modern memakai fungsi inject() (rekomendasi Angular 14+)
@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly settings = inject(APP_SETTINGS);

  getEndpoint(): string {
    return this.settings.apiBaseUrl + '/products';
  }
}

// 3. Constructor injection klasik (tetap valid, sering ditemui di codebase lama)
@Injectable({ providedIn: 'root' })
export class LegacyStyleService {
  constructor(private readonly productService: ProductService) {}
}`,
      explain: [
        '<code>InjectionToken&lt;T&gt;</code> diperlukan karena interface atau nilai string/object TypeScript hilang setelah dikompilasi ke JavaScript — token menyediakan pengenal unik di runtime.',
        'Fungsi <code>inject()</code> lebih ringkas daripada constructor injection, mempertahankan inferensi tipe otomatis, dan bisa dipanggil di fungsi standalone seperti guard atau composable helper.',
        'Sama seperti <code>toSignal()</code>, <code>inject()</code> harus dipanggil di dalam <i>injection context</i> (inisialisasi properti kelas, constructor, atau fungsi factory DI).'
      ]
    },
    {
      type: 'example',
      title: 'Mini-project Contact Management: ContactService dengan CRUD & Shared Signal State',
      lang: 'typescript',
      output: false,
      code: `// src/app/services/contact.service.ts
import { Injectable, computed, signal } from '@angular/core';

export interface Contact {
  id: number;
  name: string;
  email: string;
  phone: string;
}

@Injectable({ providedIn: 'root' })
export class ContactService {
  private readonly _contacts = signal<Contact[]>([
    { id: 1, name: 'Rina Wijaya', email: 'rina@contoh.id', phone: '0812-3456-7890' },
    { id: 2, name: 'Budi Santoso', email: 'budi@contoh.id', phone: '0813-9876-5432' }
  ]);
  private readonly _selectedId = signal<number | null>(1);

  readonly contacts = this._contacts.asReadonly();
  readonly selectedContact = computed(() =>
    this._contacts().find(c => c.id === this._selectedId()) ?? null
  );

  selectContact(id: number | null): void {
    this._selectedId.set(id);
  }

  saveContact(payload: Omit<Contact, 'id'>, editId: number | null): void {
    if (editId !== null) {
      this._contacts.update(list =>
        list.map(c => (c.id === editId ? { id: editId, ...payload } : c))
      );
      this._selectedId.set(editId);
      return;
    }
    const created: Contact = { id: Date.now(), ...payload };
    this._contacts.update(list => [created, ...list]);
    this._selectedId.set(created.id);
  }

  deleteContact(id: number): void {
    this._contacts.update(list => list.filter(c => c.id !== id));
    if (this._selectedId() === id) {
      this._selectedId.set(null);
    }
  }
}`,
      explain: [
        '<code>ng generate service services/contact</code> menghasilkan kerangka service dengan <code>providedIn: \'root\'</code> sehingga langsung bersifat singleton.',
        'Seluruh operasi CRUD dan pilihan kontak aktif (<code>selectedContact</code>) terpusat di service, bukan tersebar di tiga komponen berbeda.',
        'Komponen List, Form, dan Detail nantinya tinggal meng-<code>inject(ContactService)</code> untuk membaca dan memicu aksi.'
      ]
    },
    {
      type: 'example',
      title: 'Tiga komponen terpisah (List, Detail, Form) berbagi ContactService',
      lang: 'typescript',
      output: false,
      code: `// src/app/features/contacts/contact-list.component.ts
import { Component, inject } from '@angular/core';
import { ContactService } from '../../services/contact.service';

@Component({
  selector: 'app-contact-list',
  template:
    '<ul>' +
      '@for (c of contactService.contacts(); track c.id) {' +
        '<li (click)="contactService.selectContact(c.id)">' +
          '<strong>{{ c.name }}</strong> — {{ c.phone }}' +
          '<button (click)="$event.stopPropagation(); contactService.deleteContact(c.id)">Hapus</button>' +
        '</li>' +
      '} @empty { <li>Belum ada kontak.</li> }' +
    '</ul>'
})
export class ContactListComponent {
  readonly contactService = inject(ContactService);
}

// src/app/features/contacts/contact-detail.component.ts
@Component({
  selector: 'app-contact-detail',
  template:
    '@if (contactService.selectedContact(); as c) {' +
      '<div class="detail"><h3>{{ c.name }}</h3><p>{{ c.email }}</p><p>{{ c.phone }}</p></div>' +
    '} @else {' +
      '<p>Pilih kontak untuk melihat detail.</p>' +
    '}'
})
export class ContactDetailComponent {
  readonly contactService = inject(ContactService);
}`,
      explain: [
        'Perhatikan betapa tipisnya komponen: <code>ContactListComponent</code> dan <code>ContactDetailComponent</code> tidak menyimpan salinan array kontak masing-masing.',
        'Ketika <code>ContactFormComponent</code> memanggil <code>saveContact()</code>, daftar di <code>ContactListComponent</code> dan panel di <code>ContactDetailComponent</code> otomatis ikut terbarui karena keduanya membaca singleton yang sama.',
        'Pola <code>@if (contactService.selectedContact(); as c)</code> mengamankan tipe non-null di dalam blok template.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: Contact Management (List, Detail & Form berbagi Service Singleton)',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 10px; background: #f8fafc; color: #0f172a; }
  .layout { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .box { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; }
  .box h4 { margin: 0 0 8px; font-size: 13px; color: #be123c; }
  ul { list-style: none; padding: 0; margin: 0; }
  li { display: flex; justify-content: space-between; align-items: center; padding: 6px 8px; border-radius: 6px; cursor: pointer; margin-bottom: 4px; border: 1px solid #f1f5f9; }
  li.sel { background: #fff1f2; border-color: #fda4af; font-weight: 700; }
  input { width: 100%; box-sizing: border-box; padding: 5px 8px; margin-bottom: 6px; border: 1px solid #cbd5e1; border-radius: 5px; font-size: 12px; }
  button { padding: 5px 9px; border: 1px solid #cbd5e1; background: #fff; border-radius: 5px; cursor: pointer; font-weight: 600; font-size: 11.5px; }
  button.primary { background: #dd0031; color: #fff; border-color: #dd0031; }
</style>
</head>
<body>
<div class="layout">
  <div class="box">
    <h4>ContactListComponent</h4>
    <ul id="list"></ul>
  </div>
  <div class="box">
    <h4>ContactDetailComponent</h4>
    <div id="detail"></div>
    <hr style="border:0;border-top:1px solid #e2e8f0;margin:10px 0">
    <h4>ContactFormComponent (Tambah Baru)</h4>
    <form id="cf">
      <input id="fn" placeholder="Nama lengkap" required />
      <input id="fe" placeholder="Email" required />
      <input id="fp" placeholder="No. HP" required />
      <button class="primary" type="submit">Simpan ke ContactService</button>
    </form>
  </div>
</div>
<script>
  var contacts = [
    { id: 1, name: 'Rina Wijaya', email: 'rina@contoh.id', phone: '0812-3456-7890' },
    { id: 2, name: 'Budi Santoso', email: 'budi@contoh.id', phone: '0813-9876-5432' }
  ];
  var selId = 1;
  function render() {
    document.getElementById('list').innerHTML = contacts.map(function (c) {
      return '<li class="' + (c.id === selId ? 'sel' : '') + '" data-s="' + c.id + '">' +
        '<span>' + c.name + '</span>' +
        '<button data-d="' + c.id + '">Hapus</button></li>';
    }).join('') || '<li>Daftar kontak kosong</li>';

    var cur = contacts.filter(function (c) { return c.id === selId; })[0];
    document.getElementById('detail').innerHTML = cur
      ? '<b>' + cur.name + '</b><br><small>' + cur.email + ' · ' + cur.phone + '</small>'
      : '<small style="color:#64748b">Pilih salah satu kontak di kiri.</small>';
  }
  document.getElementById('list').onclick = function (e) {
    var d = e.target.getAttribute('data-d');
    if (d) {
      contacts = contacts.filter(function (c) { return String(c.id) !== d; });
      if (String(selId) === d) selId = null;
      render();
      return;
    }
    var li = e.target.closest('li');
    if (li && li.getAttribute('data-s')) {
      selId = Number(li.getAttribute('data-s'));
      render();
    }
  };
  document.getElementById('cf').onsubmit = function (e) {
    e.preventDefault();
    var item = {
      id: Date.now(),
      name: document.getElementById('fn').value.trim(),
      email: document.getElementById('fe').value.trim(),
      phone: document.getElementById('fp').value.trim()
    };
    contacts.unshift(item);
    selId = item.id;
    e.target.reset();
    render();
  };
  render();
</script>
</body>
</html>`,
      hint: 'Klik kontak di kiri untuk melihat detail, tambah kontak baru dari form di kanan bawah, atau hapus kontak untuk melihat semua panel tersinkron.'
    },
    {
      type: 'tip',
      title: 'Gunakan providedIn: "root" secara default agar tree-shaking tetap bekerja',
      text: '<p>Mendaftarkan service lewat <code>@Injectable({ providedIn: \'root\' })</code> bukan hanya menjamin singleton di seluruh aplikasi, melainkan juga membuat bundler bisa membuang service tersebut dari hasil build jika ternyata tidak ada komponen yang meng-inject-nya.</p>'
    },
    {
      type: 'warn',
      title: 'Hati-hati mendaftarkan service di providers komponen kalau tujuannya berbagi state',
      text: '<p>Jika kamu menulis <code>providers: [ContactService]</code> di dekorator <code>@Component</code> milik List dan Form secara terpisah, masing-masing komponen akan mendapatkan <b>instance yang berbeda</b> sehingga data yang ditambah di Form tidak akan muncul di List! Hanya taruh di komponen jika memang butuh state terisolasi per instance.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Service', 'Kelas TypeScript berdekorator <code>@Injectable</code> yang memisahkan business logic, akses API, dan shared state dari komponen UI.'],
        ['Dependency Injection (DI)', 'Pola desain di mana kerangka kerja menyediakan dependensi yang dibutuhkan suatu kelas secara otomatis tanpa instansiasi manual.'],
        ['inject()', 'Fungsi modern Angular untuk meminta dependensi di dalam injection context dengan inferensi tipe otomatis.'],
        ['providedIn: "root"', 'Konfigurasi agar service terdaftar di root injector sebagai singleton dan mendukung tree-shaking.'],
        ['Singleton Behavior', 'Perilaku di mana hanya ada satu instance service yang dibagikan ke seluruh komponen pemakai pada injector yang sama.'],
        ['Hierarchical DI', 'Sistem pohon injector bertingkat (root → route → component) yang memungkinkan override atau isolasi provider per cakupan.'],
        ['InjectionToken', 'Pengenal unik berbasis tipe untuk meng-inject konfigurasi non-kelas (string, objek settings, fungsi) ke sistem DI.'],
        ['Injection Context', 'Konteks eksekusi aktif (constructor, field initializer, factory provider) tempat pemanggilan <code>inject()</code> diizinkan.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat <code>ContactService</code> dengan <code>ng g s services/contact</code> beserta state sinyal privat dan metode CRUD lengkap.</li><li>Buat tiga komponen terpisah: <code>ContactListComponent</code>, <code>ContactFormComponent</code> (mendukung mode tambah dan edit), dan <code>ContactDetailComponent</code>, lalu hubungkan ketiganya ke <code>ContactService</code> via <code>inject()</code>.</li><li>Tambahkan sebuah <code>InjectionToken</code> bernama <code>APP_TITLE</code> di <code>app.config.ts</code> dan baca nilainya di salah satu komponen atau service.</li><li><b>Checkpoint:</b> kamu mampu memisahkan logika bisnis dari komponen ke service, memahami scope singleton vs component-level provider, dan merakit CRUD Contact Management.</li></ol>'
    }
  ],
  recap: [
    'Service menjaga komponen tetap ramping dan fokus pada UI, sementara logika bisnis serta shared state dipusatkan di kelas <code>@Injectable</code>.',
    'Fungsi <code>inject()</code> adalah cara modern untuk mengambil dependensi di komponen, service, guard, dan interceptor.',
    '<code>providedIn: \'root\'</code> menciptakan singleton global yang ramah tree-shaking; provider di level route atau komponen membatasi masa hidup instance.',
    '<code>InjectionToken</code> memungkinkan penyuntikan konfigurasi dan interface TypeScript dengan aman ke dalam sistem DI Angular.'
  ]
});
