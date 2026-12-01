/* ============================================================
   Pelajaran Angular — 06: Component Communication & Content Projection
   (Roadmap Level 5 — bab Components & Reactivity)
   ============================================================ */
'use strict';

window.ANGULAR_LESSONS = window.ANGULAR_LESSONS || [];

window.ANGULAR_LESSONS.push({
  id: 'component-communication',
  title: 'Component Communication & Content Projection',
  chapter: 'Components & Reactivity',
  duration: '24 menit',
  intro: [
    'Aplikasi Angular yang rapi tersusun dari banyak komponen kecil yang saling bekerja sama: komponen induk (<i>parent</i>) mengirim konfigurasi dan data ke bawah, sedangkan komponen anak (<i>child</i>) mengirim sinyal kejadian ke atas. Di Angular modern, komunikasi tersebut tidak lagi memakai dekorator <code>@Input()</code> / <code>@Output()</code> klasik, melainkan fungsi berbasis Signal: <code>input()</code>, <code>output()</code>, dan <code>model()</code>.',
    'Selain lewat properti dan event, komponen reusable seperti Card, Modal, atau Tabs sering kali membutuhkan <b>Content Projection</b> lewat <code>&lt;ng-content&gt;</code> agar pemanggil bebas menyisipkan markup HTML apa pun ke slot header, body, atau footer tanpa menambah puluhan parameter input.',
    'Di pelajaran ini kita juga mengenali pengantar <code>viewChild()</code> dan <code>contentChild()</code> berbasis signal, konsep component contract serta event propagation, lalu merakitnya dalam mini-project <b>Component Library Mini</b> (Button, Card, Modal, Alert, Tabs, Input Wrapper).'
  ],
  objectives: [
    'Menggunakan API modern input(), output(), dan model() untuk komunikasi parent-child dua arah maupun satu arah',
    'Merancang component contract yang jelas dan memahami konsep event propagation di Angular',
    'Menerapkan single-slot dan multi-slot content projection memakai <ng-content> dan atribut select',
    'Membangun Component Library Mini (Button, Card, Modal, Alert, Tabs, Input Wrapper) beserta pengantar viewChild()'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Kontrak Komunikasi Parent-Child Modern</h3><p>Angular menyediakan tiga fungsi deklaratif untuk mendefinisikan <i>component contract</i> (antarmuka resmi sebuah komponen terhadap dunia luar):</p><figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 205" width="760" role="img" aria-label="Diagram komunikasi Parent dan Child memakai input, output, model, dan ng-content">
        <rect x="20" y="24" width="230" height="156" rx="10" class="u-hd"/>
        <text x="135" y="54" class="u-title">Parent Component</text>
        <text x="135" y="80" class="u-text" text-anchor="middle">[title]="modalTitle"</text>
        <text x="135" y="102" class="u-text" text-anchor="middle">(closed)="onClose()"</text>
        <text x="135" y="124" class="u-text" text-anchor="middle">[(open)]="isModalOpen"</text>
        <text x="135" y="148" class="u-lbl" text-anchor="middle">Menyisipkan isi ke slot</text>

        <line x1="256" y1="68" x2="464" y2="68" class="u-line" marker-end="url(#u-arrow)"/>
        <text x="360" y="60" class="u-lbl" text-anchor="middle">input() — Data turun</text>

        <line x1="464" y1="104" x2="256" y2="104" class="u-line" marker-end="url(#u-arrow)"/>
        <text x="360" y="96" class="u-lbl" text-anchor="middle">output() — Event naik</text>

        <line x1="256" y1="140" x2="464" y2="140" class="u-dash" marker-end="url(#u-arrow)"/>
        <text x="360" y="132" class="u-lbl" text-anchor="middle">model() — Two-way &lt;ng-content&gt;</text>

        <rect x="470" y="24" width="270" height="156" rx="10" class="u-hl"/>
        <text x="605" y="54" class="u-title">Child Component (Reusable)</text>
        <text x="605" y="82" class="u-text" text-anchor="middle">title = input.required&lt;string&gt;()</text>
        <text x="605" y="104" class="u-text" text-anchor="middle">closed = output&lt;void&gt;()</text>
        <text x="605" y="126" class="u-text" text-anchor="middle">open = model(false)</text>
        <text x="605" y="150" class="u-lbl" text-anchor="middle">&lt;ng-content select="[slot=footer]" /&gt;</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 6.1</b> — Kontrak komunikasi komponen Angular modern: data turun lewat <code>input()</code>, event naik lewat <code>output()</code>, sinkron dua arah lewat <code>model()</code>.</figcaption></figure><p>Penting dipahami: berbeda dari event DOM native (seperti <code>click</code>) yang melakukan <i>bubbling</i> ke atas pohon DOM, event kustom dari <code>output()</code> Angular <b>tidak melakukan bubbling</b> otomatis — hanya induk langsung yang mendengarkannya.</p>`
    },
    {
      type: 'example',
      title: 'Reusable Button, Alert, dan Input Wrapper dengan input(), output(), dan model()',
      lang: 'typescript',
      output: false,
      code: `// 1. Reusable Button Component (input & output)
import { Component, input, output } from '@angular/core';

@Component({
  selector: 'ui-button',
  template:
    '<button [class]="\'btn-\' + variant()" [disabled]="disabled()" (click)="pressed.emit()">' +
      '<ng-content />' +
    '</button>'
})
export class UiButtonComponent {
  variant = input<'primary' | 'secondary' | 'danger'>('primary');
  disabled = input(false);
  pressed = output<void>();
}

// 2. Reusable Input Wrapper dengan model() untuk two-way binding [(value)]
import { Component, input, model } from '@angular/core';

@Component({
  selector: 'ui-input',
  template:
    '<label class="field">' +
      '<span>{{ label() }}</span>' +
      '<input [value]="value()" (input)="onInput($event)" [placeholder]="placeholder()" />' +
    '</label>'
})
export class UiInputComponent {
  label = input.required<string>();
  placeholder = input('');
  value = model(''); // otomatis mendukung [(value)]="parentSignal"

  onInput(event: Event): void {
    this.value.set((event.target as HTMLInputElement).value);
  }
}`,
      explain: [
        '<code>input(\'primary\')</code> mengembalikan Signal read-only sehingga bisa dibaca di template dengan <code>variant()</code> atau dipakai di dalam <code>computed()</code>.',
        '<code>output&lt;void&gt;()</code> lebih ringan daripada <code>EventEmitter</code> lama dan tidak lagi bergantung pada RxJS.',
        '<code>model(\'\')</code> menciptakan signal yang sekaligus menjadi input dan output (<code>value</code> + <code>valueChange</code>) sehingga parent cukup menulis <code>&lt;ui-input label="Nama" [(value)]="nama" /&gt;</code>.'
      ]
    },
    {
      type: 'example',
      title: 'Multi-slot Content Projection untuk Reusable Card & Modal',
      lang: 'typescript',
      output: false,
      code: `// src/app/shared/ui/modal/modal.component.ts
import { Component, input, model } from '@angular/core';

@Component({
  selector: 'ui-modal',
  template:
    '@if (open()) {' +
      '<div class="backdrop" (click)="close()">' +
        '<section class="modal-box" (click)="$event.stopPropagation()">' +
          '<header class="modal-head">' +
            '<h3>{{ title() }}</h3>' +
            '<button (click)="close()">×</button>' +
          '</header>' +
          '<div class="modal-body">' +
            '<ng-content />' +
          '</div>' +
          '<footer class="modal-foot">' +
            '<ng-content select="[modal-footer]" />' +
          '</footer>' +
        '</section>' +
      '</div>' +
    '}'
})
export class UiModalComponent {
  title = input('Konfirmasi');
  open = model(false);

  close(): void {
    this.open.set(false);
  }
}

// Pemakaian di ParentComponent:
// <ui-modal title="Hapus Data" [(open)]="showDeleteModal">
//   <p>Apakah Anda yakin ingin menghapus item ini?</p>
//   <div modal-footer>
//     <ui-button variant="danger" (pressed)="confirmDelete()">Ya, Hapus</ui-button>
//   </div>
// </ui-modal>`,
      explain: [
        '<code>&lt;ng-content select="[modal-footer]" /&gt;</code> menangkap elemen anak mana saja yang memiliki atribut <code>modal-footer</code> dan menaruhnya di bagian footer modal.',
        '<code>&lt;ng-content /&gt;</code> tanpa atribut <code>select</code> berperan sebagai slot default untuk menampung sisa konten di badan modal.',
        'Pemanggilan <code>$event.stopPropagation()</code> di <code>.modal-box</code> menghentikan propagasi event klik DOM supaya klik di dalam kotak modal tidak menutup modal.'
      ]
    },
    {
      type: 'example',
      title: 'Pengantar viewChild() & contentChild() untuk mengakses elemen/komponen anak',
      lang: 'typescript',
      output: false,
      code: `// Mengakses input fokus atau komponen anak secara reaktif dengan viewChild()
import { Component, ElementRef, afterNextRender, viewChild } from '@angular/core';
import { UiAlertComponent } from '../alert/alert.component';

@Component({
  selector: 'app-tabs-container',
  template:
    '<input #searchField placeholder="Otomatis fokus saat dibuka" />' +
    '<ui-alert #banner type="info">Selamat datang di UI Kit!</ui-alert>'
})
export class TabsContainerComponent {
  // Query mengembalikan Signal: Signal<ElementRef<HTMLInputElement> | undefined>
  searchField = viewChild<ElementRef<HTMLInputElement>>('searchField');
  banner = viewChild(UiAlertComponent);

  constructor() {
    afterNextRender(() => {
      this.searchField()?.nativeElement.focus();
    });
  }
}`,
      explain: [
        '<code>viewChild()</code> modern mengembalikan Signal sehingga aman diakses tanpa khawatir timing <code>ngAfterViewInit</code> manual.',
        '<code>viewChild</code> mencari elemen/komponen yang ditulis di template komponen sendiri, sedangkan <code>contentChild</code> mencari elemen yang diproyeksikan dari parent ke dalam <code>&lt;ng-content&gt;</code>.',
        '<code>afterNextRender</code> memastikan operasi DOM seperti <code>.focus()</code> baru berjalan setelah browser selesai merender elemen.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: Component Library Mini (Card, Alert, Tabs, Modal & Two-way Model)',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  .tabs { display: flex; gap: 6px; margin-bottom: 10px; }
  .tabs button { padding: 6px 10px; border: 1px solid #cbd5e1; background: #fff; border-radius: 6px; cursor: pointer; font-weight: 600; }
  .tabs button.on { background: #4f46e5; color: #fff; border-color: #4f46e5; }
  .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px; }
  .alert { padding: 8px 10px; border-radius: 6px; margin: 8px 0; font-size: 12.5px; }
  .alert.info { background: #eff6ff; border: 1px solid #bfdbfe; color: #1e40af; }
  .alert.warn { background: #fffbeb; border: 1px solid #fde68a; color: #92400e; }
  .btn { padding: 6px 12px; border: 0; border-radius: 6px; cursor: pointer; font-weight: 700; color: #fff; background: #dd0031; }
  .backdrop { position: fixed; inset: 0; background: rgba(15,23,42,.45); display: none; place-items: center; }
  .backdrop.open { display: grid; }
  .modal { background: #fff; border-radius: 10px; width: 280px; padding: 14px; box-shadow: 0 10px 25px rgba(0,0,0,.2); }
  input { width: 100%; box-sizing: border-box; padding: 6px 8px; border: 1px solid #cbd5e1; border-radius: 6px; margin-top: 4px; }
</style>
</head>
<body>
<div class="tabs">
  <button class="on" data-t="alert">Alert &amp; Input</button>
  <button data-t="modal">Modal &amp; Slot</button>
</div>
<div class="card" id="panel"></div>
<div class="backdrop" id="bd">
  <div class="modal" id="mbox">
    <b>&lt;ui-modal [(open)]="isOpen"&gt;</b>
    <p style="margin:8px 0">Isi ini masuk lewat <code>&lt;ng-content /&gt;</code> dan tombol bawah lewat slot <code>[modal-footer]</code>.</p>
    <div style="text-align:right"><button class="btn" id="closeM">Tutup Modal</button></div>
  </div>
</div>
<script>
  var userName = 'Asep';
  function renderTab(t) {
    var p = document.getElementById('panel');
    if (t === 'alert') {
      p.innerHTML =
        '<div class="alert info"><b>ui-alert [type="info"]:</b> Halo <span id="prev">' + userName + '</span>!</div>' +
        '<label><b>ui-input [(value)]="userName":</b><input id="uIn" value="' + userName + '"/></label>';
      document.getElementById('uIn').oninput = function () {
        userName = this.value;
        document.getElementById('prev').textContent = userName || '(kosong)';
      };
    } else {
      p.innerHTML =
        '<div class="alert warn">Klik tombol di bawah untuk menguji <b>model()</b> two-way open state pada Modal.</div>' +
        '<button class="btn" id="openM">Buka Reusable Modal</button>';
      document.getElementById('openM').onclick = function () { document.getElementById('bd').className = 'backdrop open'; };
    }
  }
  var tbs = document.querySelectorAll('.tabs button');
  for (var i = 0; i < tbs.length; i++) {
    tbs[i].onclick = function () {
      for (var j = 0; j < tbs.length; j++) tbs[j].className = '';
      this.className = 'on';
      renderTab(this.getAttribute('data-t'));
    };
  }
  document.getElementById('closeM').onclick = function () { document.getElementById('bd').className = 'backdrop'; };
  document.getElementById('bd').onclick = function () { document.getElementById('bd').className = 'backdrop'; };
  document.getElementById('mbox').onclick = function (e) { e.stopPropagation(); };
  renderTab('alert');
</script>
</body>
</html>`,
      hint: 'Ubah isi input pada tab Alert & Input untuk melihat sinkronisasi model(), lalu buka tab Modal & Slot untuk menguji modal & stopPropagation.'
    },
    {
      type: 'tip',
      title: 'Pilih model() hanya saat komponen anak memang perlu mengubah nilai milik parent',
      text: '<p>Jangan jadikan semua input sebagai <code>model()</code>. Untuk komponen presentasional biasa (seperti <code>ProductCard</code> atau <code>Alert</code>), tetap pakai aliran satu arah <code>input()</code> + <code>output()</code> agar perubahan state mudah dilacak. Pakai <code>model()</code> khusus untuk komponen kontrol UI seperti <code>UiInput</code>, <code>UiModal [(open)]</code>, atau <code>UiTabs [(activeTab)]</code>.</p>'
    },
    {
      type: 'warn',
      title: 'Hindari mengubah nilai input() secara langsung di komponen anak',
      text: '<p>Berbeda dari <code>model()</code>, properti yang dideklarasikan dengan <code>input()</code> bersifat read-only. Jika komponen anak butuh state lokal yang nilai awalnya diambil dari input parent, turunkan lewat <code>computed()</code> atau <code>linkedSignal()</code> — bukan memaksakan mutasi input.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['input()', 'Fungsi modern berbasis Signal untuk mendeklarasikan properti yang menerima data dari komponen induk.'],
        ['output()', 'Fungsi modern untuk mendeklarasikan event kustom yang dipancarkan komponen anak ke komponen induk.'],
        ['model()', 'Input-output dua arah berbasis Signal yang memungkinkan sintaks <code>[(prop)]</code> pada komponen kustom.'],
        ['Component Contract', 'Kesepakatan jelas mengenai data apa yang diterima dan event apa yang dipancarkan oleh suatu komponen reusable.'],
        ['ng-content', 'Elemen khusus Angular untuk melakukan content projection (menyisipkan template dari parent ke dalam child).'],
        ['Multi-slot Projection', 'Pembagian proyeksi konten ke beberapa area spesifik memakai atribut <code>select="..."</code> pada <code>&lt;ng-content&gt;</code>.'],
        ['viewChild()', 'Query berbasis Signal untuk mengakses elemen DOM atau instance komponen anak di dalam template komponen sendiri.'],
        ['contentChild()', 'Query berbasis Signal untuk mengakses komponen atau elemen yang diproyeksikan melalui <code>&lt;ng-content&gt;</code>.'],
        ['Event Propagation', 'Perambatan event DOM dari elemen terdalam ke induk; event <code>output()</code> Angular tidak melakukan bubbling otomatis.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat folder <code>src/app/shared/ui/</code> dan bangun mini-project <b>Component Library Mini</b> berisi 6 komponen: <code>UiButton</code>, <code>UiCard</code>, <code>UiModal</code>, <code>UiAlert</code>, <code>UiTabs</code>, dan <code>UiInput</code>.</li><li>Terapkan multi-slot <code>&lt;ng-content&gt;</code> pada <code>UiCard</code> (slot header, body, footer) dan <code>UiModal</code>.</li><li>Gunakan <code>model()</code> pada <code>UiModal</code> (<code>[(open)]</code>) dan <code>UiInput</code> (<code>[(value)]</code>), lalu pasang semuanya di halaman demo untuk menguji interaksi parent-child.</li><li><b>Checkpoint:</b> kamu menguasai <code>input()</code>, <code>output()</code>, <code>model()</code>, <code>&lt;ng-content&gt;</code> multi-slot, serta <code>viewChild()</code>/<code>contentChild()</code> untuk membangun komponen library reusable.</li></ol>'
    }
  ],
  recap: [
    'Komunikasi komponen Angular modern bertumpu pada <code>input()</code> (data masuk), <code>output()</code> (event keluar), dan <code>model()</code> (sinkronisasi dua arah).',
    'Content projection dengan <code>&lt;ng-content&gt;</code> dan <code>select</code> menjadikan komponen pembungkus (Card, Modal, Tabs) sangat fleksibel tanpa membengkakkan daftar input.',
    '<code>viewChild()</code> dan <code>contentChild()</code> memberi akses reaktif berbasis Signal terhadap elemen tampilan sendiri maupun konten yang diproyeksikan.',
    'Merancang component contract yang rapi memisahkan tanggung jawab komponen UI reusable dari logika halaman.'
  ]
});
