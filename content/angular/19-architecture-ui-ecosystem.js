/* ============================================================
   Pelajaran Angular — 19: Architecture & UI Ecosystem
   (Roadmap Level 16 bagian 1 — bab Testing & Architecture)
   ============================================================ */
'use strict';

window.ANGULAR_LESSONS = window.ANGULAR_LESSONS || [];

window.ANGULAR_LESSONS.push({
  id: 'architecture-ui-ecosystem',
  title: 'Architecture & UI Ecosystem',
  chapter: 'Testing & Architecture',
  duration: '22 menit',
  intro: [
    'Menulis fitur pertama di Angular terasa mudah; menjaganya tetap rapi saat proyek berkembang menjadi 40 halaman dan dikerjakan oleh banyak developer membutuhkan <b>arsitektur yang disiplin</b>. Pendekatan terbaik di Angular modern adalah <b>feature-based folder structure</b> yang memisahkan <code>core/</code>, <code>shared/</code>, dan <code>features/</code> secara pragmatis — bukan sekadar dogma kaku.',
    'Di pelajaran ini kita membedah batas tanggung jawab antar-lapisan: memisahkan komponen presentasional (UI) dari container/smart component serta business logic, menaruh akses API di data access layer, membungkus state kompleks dengan <b>Facade Pattern</b>, menjaga arah ketergantungan (<i>dependency direction</i>), serta menerapkan prinsip <b>SOLID</b> secara praktis di Angular.',
    'Kita juga membahas kapan monorepo/Nx mulai masuk akal serta membandingkan ekosistem UI populer Angular — <b>Angular Material</b>, <b>PrimeNG</b>, <b>NG-ZORRO</b>, dan <b>Tailwind CSS</b> — berikut tema, responsivitas, aksesibilitas, dan perancangan design system.'
  ],
  objectives: [
    'Merancang struktur folder feature-based (core/, shared/, features/) dengan batas ketergantungan yang jelas',
    'Memisahkan UI component, Facade, dan API/data access layer menggunakan prinsip SOLID secara praktis',
    'Mengenal peran modular application dan kapan mempertimbangkan Monorepo/Nx',
    'Memilih dan mengintegrasikan library UI ecosystem (Angular Material, PrimeNG, NG-ZORRO, Tailwind CSS) dengan memperhatikan aksesibilitas & tema'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Feature-Based Architecture &amp; Arah Ketergantungan</h3><p>Aturan emas arsitektur Angular: <b>dependency hanya mengalir satu arah</b> — dari <code>features/</code> ke <code>shared/</code> dan <code>core/</code>. Folder <code>shared/</code> dan <code>core/</code> <b>tidak boleh</b> mengimpor balik kode dari <code>features/</code> agar tidak tercipta ketergantungan melingkar (<i>circular dependency</i>).</p><figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 210" width="760" role="img" aria-label="Diagram arah ketergantungan arsitektur core, shared, dan features Angular">
        <rect x="20" y="20" width="215" height="90" rx="8" class="u-hl"/>
        <text x="127" y="48" class="u-title">features/employees/</text>
        <text x="127" y="68" class="u-lbl" text-anchor="middle">Pages (Smart) + Facade</text>
        <text x="127" y="86" class="u-lbl" text-anchor="middle">+ Data Access + Feature UI</text>

        <rect x="272" y="20" width="215" height="90" rx="8" class="u-hl"/>
        <text x="379" y="48" class="u-title">features/departments/</text>
        <text x="379" y="68" class="u-lbl" text-anchor="middle">Terisolasi per domain</text>
        <text x="379" y="86" class="u-lbl" text-anchor="middle">Lazy-loaded via routes</text>

        <rect x="524" y="20" width="216" height="90" rx="8" class="u-hl"/>
        <text x="632" y="48" class="u-title">features/dashboard/</text>
        <text x="632" y="68" class="u-lbl" text-anchor="middle">Widget &amp; ringkasan</text>
        <text x="632" y="86" class="u-lbl" text-anchor="middle">Komunikasi lewat Facade/Events</text>

        <line x1="127" y1="110" x2="230" y2="142" class="u-line" marker-end="url(#u-arrow)"/>
        <line x1="379" y1="110" x2="300" y2="142" class="u-line" marker-end="url(#u-arrow)"/>
        <line x1="379" y1="110" x2="500" y2="142" class="u-line" marker-end="url(#u-arrow)"/>
        <line x1="632" y1="110" x2="540" y2="142" class="u-line" marker-end="url(#u-arrow)"/>

        <rect x="60" y="148" width="290" height="46" rx="8" class="u-hd"/>
        <text x="205" y="176" class="u-title">shared/ (UI Kit, Directives, Pipes)</text>

        <rect x="410" y="148" width="290" height="46" rx="8" class="u-box"/>
        <text x="555" y="176" class="u-title">core/ (Auth, Guards, Interceptors)</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 19.1</b> — Setiap fitur berdiri mandiri dan boleh bergantung pada <code>shared/</code> maupun <code>core/</code>, namun tidak saling mengimpor internal fitur lain secara sembarangan.</figcaption></figure>`
    },
    {
      type: 'example',
      title: 'Memisahkan API Layer, Facade Store, dan Smart/Dumb Component (SOLID Praktis)',
      lang: 'typescript',
      output: false,
      code: `// 1. Data Access Layer — hanya bertugas komunikasi HTTP mentah
// src/app/features/employees/data/employee-api.service.ts
@Injectable({ providedIn: 'root' })
export class EmployeeApiService {
  private http = inject(HttpClient);
  fetchAll() { return this.http.get<Employee[]>('/api/employees'); }
}

// 2. Facade Layer — menyatukan API + State + Business Rules
// src/app/features/employees/state/employees.facade.ts
@Injectable({ providedIn: 'root' })
export class EmployeesFacade {
  private api = inject(EmployeeApiService);
  private _list = signal<Employee[]>([]);
  private _loading = signal(false);

  readonly employees = this._list.asReadonly();
  readonly loading = this._loading.asReadonly();

  load(): void {
    this._loading.set(true);
    this.api.fetchAll().subscribe({
      next: data => { this._list.set(data); this._loading.set(false); },
      error: () => this._loading.set(false)
    });
  }
}

// 3. Presentational UI Component (Dumb/Reusable Boundary) — bebas dari HttpClient maupun Facade!
@Component({
  selector: 'app-employee-table',
  template: '@for (e of rows(); track e.id) { <tr (click)="selected.emit(e.id)"><td>{{ e.name }}</td></tr> }'
})
export class EmployeeTableComponent {
  rows = input.required<Employee[]>();
  selected = output<number>();
}`,
      explain: [
        '<b>Single Responsibility (SOLID)</b>: <code>EmployeeApiService</code> cuma mengurus HTTP, <code>EmployeesFacade</code> mengurus state &amp; orkestrasi, dan <code>EmployeeTableComponent</code> cuma merender baris tabel.',
        'Memakai <i>Dependency Inversion</i> via DI membuat <code>EmployeesFacade</code> mudah diuji dengan memalsukan <code>EmployeeApiService</code>.',
        'Karena <code>EmployeeTableComponent</code> hanya menerima <code>input()</code> dan mengirim <code>output()</code>, komponen tersebut mudah dipindah ke <code>shared/</code> jika dibutuhkan fitur lain.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Memilih UI Ecosystem Angular &amp; Kapan Memakai Monorepo/Nx</h3><p>Angular tidak memaksa satu pustaka komponen visual tertentu. Pilihannya bergantung pada karakter desain proyek dan tim:</p><table><thead><tr><th>UI Library</th><th>Gaya Desain &amp; Keunggulan</th><th>Cocok untuk</th></tr></thead><tbody><tr><td><b>Angular Material + CDK</b></td><td>Resmi dari tim Angular, aksesibilitas (a11y/ARIA) terbaik, Material 3 theming</td><td>Aplikasi korporat, proyek yang butuh Angular CDK (Virtual Scroll, Overlay)</td></tr><tr><td><b>PrimeNG</b></td><td>Koleksi komponen enterprise super lengkap (DataTable canggih, Tree, Chart)</td><td>Dashboard admin &amp; sistem back-office padat data</td></tr><tr><td><b>NG-ZORRO</b></td><td>Adaptasi resmi Ant Design untuk Angular, konsisten untuk aplikasi bisnis Asia</td><td>Aplikasi ERP, HRIS, dan portal operasional internal</td></tr><tr><td><b>Tailwind CSS</b></td><td>Utility-first tanpa opini visual baku; kebebasan penuh membangun design system kustom</td><td>Produk publik dengan desain brand unik (dapat dipadukan dengan Angular CDK!)</td></tr></tbody></table><p>Untuk aplikasi yang tumbuh menjadi beberapa portal terpisah (misal Portal Karyawan + Portal Admin + Library UI Internal), pertimbangkan alat monorepo seperti <b>Nx</b> agar tim bisa berbagi paket <code>libs/ui</code> dan menerapkan aturan batas modul (<i>module boundaries</i>) secara otomatis.</p>'
    },
    {
      type: 'example',
      title: 'Integrasi Angular Material / Tailwind CSS & Aksesibilitas Dasar di Komponen',
      lang: 'typescript',
      output: false,
      code: `// Contoh komponen tombol & kartu yang menggabungkan Tailwind + atribut aksesibilitas (a11y)
// atau komponen Angular Material (MatButtonModule, MatCardModule)
import { Component, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';

@Component({
  selector: 'app-summary-card',
  imports: [MatButtonModule, MatCardModule],
  template:
    '<mat-card class="p-4 rounded-xl shadow-sm">' +
      '<mat-card-header>' +
        '<mat-card-title>{{ heading() }}</mat-card-title>' +
      '</mat-card-header>' +
      '<mat-card-content>' +
        '<p class="text-slate-600">{{ value() }}</p>' +
      '</mat-card-content>' +
      '<mat-card-actions>' +
        '<button mat-flat-button color="primary" type="button" [attr.aria-label]="\'Buka \' + heading()" (click)="open.emit()">' +
          'Lihat Detail' +
        '</button>' +
      '</mat-card-actions>' +
    '</mat-card>'
})
export class SummaryCardComponent {
  heading = input.required<string>();
  value = input.required<string>();
  open = output<void>();
}`,
      explain: [
        'Menggabungkan <b>Angular Material</b> (atau PrimeNG/NG-ZORRO) dengan utility class Tailwind CSS memberi kecepatan tata letak sekaligus komponen kompleks yang sudah teruji aksesibilitasnya.',
        'Selalu pertahankan elemen semantik HTML (<code>&lt;button&gt;</code> untuk aksi, <code>&lt;a&gt;</code> untuk navigasi) serta <code>aria-label</code> agar navigasi keyboard dan screen reader bekerja baik.',
        'Tema warna (light/dark mode) sebaiknya disimpan sebagai CSS Variables di <code>styles.css</code> agar seluruh library UI tetap seragam.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: Explorer Arsitektur Core/Shared/Features & Pemilihan UI Ecosystem',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 10px; background: #f8fafc; color: #0f172a; }
  .tabs { display: flex; gap: 6px; margin-bottom: 8px; flex-wrap: wrap; }
  button { padding: 5px 10px; border: 1px solid #cbd5e1; background: #fff; border-radius: 6px; cursor: pointer; font-weight: 600; font-size: 12px; }
  button.on { background: #dd0031; color: #fff; border-color: #dd0031; }
  .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px; }
  .ok { color: #15803d; font-weight: 700; }
  .bad { color: #b91c1c; font-weight: 700; }
</style>
</head>
<body>
<div class="tabs" id="t">
  <button class="on" data-k="core">core/</button>
  <button data-k="shared">shared/</button>
  <button data-k="features">features/</button>
  <button data-k="ui">Rekomendasi UI Library</button>
</div>
<div class="card" id="box"></div>
<script>
  var info = {
    core: '<b>Folder src/app/core/</b><p>Berisi singleton global aplikasi: <code>AuthService</code>, <code>authGuard</code>, <code>authInterceptor</code>, <code>LoadingService</code>.</p><p class="ok">✓ Boleh di-inject oleh features/</p><p class="bad">✗ Dilarang mengimpor komponen atau facade dari features/</p>',
    shared: '<b>Folder src/app/shared/</b><p>Berisi UI reusable tanpa domain bisnis: <code>UiButton</code>, <code>UiModal</code>, <code>TooltipDirective</code>, <code>CapitalizePipe</code>.</p><p class="ok">✓ Hanya bergantung pada input()/output() &amp; ng-content</p><p class="bad">✗ Tidak boleh tahu tentang EmployeeService atau API endpoint</p>',
    features: '<b>Folder src/app/features/&lt;domain&gt;/</b><p>Misal <code>employees/</code> berisi rute, halaman (smart), data-access API, facade state, dan komponen khusus domain tersebut.</p><p class="ok">✓ Di-lazy-load via loadChildren() agar bundel utama ramping</p>',
    ui: '<b>Pilih UI Library Sesuai Kebutuhan:</b><ul><li><b>Angular Material + CDK:</b> Aksesibilitas &amp; CDK terbaik</li><li><b>PrimeNG / NG-ZORRO:</b> Tabel &amp; form enterprise siap pakai</li><li><b>Tailwind CSS:</b> Design system kustom penuh</li></ul>'
  };
  function show(k) {
    document.getElementById('box').innerHTML = info[k];
    var bs = document.querySelectorAll('#t button');
    for (var i = 0; i < bs.length; i++) bs[i].className = bs[i].getAttribute('data-k') === k ? 'on' : '';
  }
  var bs = document.querySelectorAll('#t button');
  for (var i = 0; i < bs.length; i++) bs[i].onclick = function () { show(this.getAttribute('data-k')); };
  show('core');
</script>
</body>
</html>`,
      hint: 'Klik tiap tab folder (core, shared, features) untuk melihat batas arsitektur serta tab rekomendasi UI Library.'
    },
    {
      type: 'tip',
      title: 'Terapkan aturan folder secara pragmatis, bukan sebagai dogma kaku',
      text: '<p>Jangan membuat 5 subfolder kosong di awal proyek kecil. Mulailah dengan struktur datar di dalam tiap fitur, lalu pecah ke <code>data/</code>, <code>state/</code>, dan <code>ui/</code> ketika file mulai bertambah banyak atau mulai dipakai bersama tim.</p>'
    },
    {
      type: 'warn',
      title: 'Hindari komponen reusable di shared/ yang diam-diam meng-inject service fitur',
      text: '<p>Jika <code>UiTableComponent</code> di folder <code>shared/</code> meng-inject <code>EmployeeService</code>, komponen tersebut tidak lagi reusable dan langsung menciptakan ketergantungan terbalik ke <code>features/</code>. Teruskan data lewat <code>input()</code> dan aksi lewat <code>output()</code>.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Feature-based Structure', 'Pengorganisasian kode berdasarkan domain fitur (employees, departments, dashboard) bukan sekadar jenis file teknis.'],
        ['core/ vs shared/', '<code>core/</code> menampung layanan global tunggal aplikasi; <code>shared/</code> menampung UI/pipe/directive reusable tanpa logika bisnis.'],
        ['Facade Pattern', 'Service penyederhana di tingkat fitur yang menyatukan panggilan API, state signal, dan aturan bisnis bagi komponen halaman.'],
        ['Dependency Direction', 'Aturan arah impor satu arah agar <code>shared/</code> dan <code>core/</code> tetap mandiri dan bebas circular dependency.'],
        ['Presentational Component', 'Komponen UI murni yang hanya menerima <code>input()</code> dan memancarkan <code>output()</code> tanpa akses HTTP/store langsung.'],
        ['Angular CDK', 'Component Dev Kit resmi berisi primitif perilaku UI (Overlay, Virtual Scroll, Drag &amp; Drop, A11y) tanpa opini tampilan.'],
        ['Monorepo / Nx', 'Alat manajemen beberapa aplikasi dan shared library dalam satu repositori dengan penegakan batas dependensi.'],
        ['Accessibility (a11y)', 'Praktik merancang UI agar dapat dipakai semua pengguna termasuk navigasi keyboard dan pembaca layar (ARIA).']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Atur ulang folder proyek latihanmu menjadi struktur <code>core/</code>, <code>shared/</code>, dan <code>features/</code> serta pastikan arah impor hanya mengalir dari <code>features/</code> ke <code>shared/</code>/<code>core/</code>.</li><li>Refactor satu halaman fitur agar memakai pasangan <b>Data Access Service → Facade → Presentational Component</b>.</li><li>Pasang salah satu ekosistem UI (misalnya <b>Tailwind CSS</b> atau <b>Angular Material</b>) lalu buat komponen kartu statistik yang responsif dan ramah keyboard (<code>aria-label</code>, kontras warna).</li><li><b>Checkpoint:</b> kamu memahami batas komponen reusable, arah ketergantungan arsitektur feature-based, facade pattern, serta cara memilih UI ecosystem Angular.</li></ol>'
    }
  ],
  recap: [
    'Struktur <b>feature-based</b> membagi aplikasi menjadi <code>core/</code> (singleton), <code>shared/</code> (UI reusable), dan <code>features/</code> (domain bisnis mandiri).',
    'Memisahkan API Data Access, <b>Facade</b>, dan Presentational Component menerapkan prinsip SOLID secara praktis tanpa membuat arsitektur berbelit.',
    'Arah ketergantungan wajib satu arah: <code>shared/</code> tidak boleh mengimpor modul dari <code>features/</code>.',
    'Pilih UI ecosystem (Angular Material, PrimeNG, NG-ZORRO, atau Tailwind CSS) sesuai kebutuhan komponen data, tema, dan kebebasan desain tim.'
  ]
});
