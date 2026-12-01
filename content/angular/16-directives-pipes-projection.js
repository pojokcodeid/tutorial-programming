/* ============================================================
   Pelajaran Angular — 16: Directives, Pipes, Content Projection & Queries
   (Roadmap Level 13 — bab Directives, Pipes & Advanced)
   ============================================================ */
'use strict';

window.ANGULAR_LESSONS = window.ANGULAR_LESSONS || [];

window.ANGULAR_LESSONS.push({
  id: 'directives-pipes-projection',
  title: 'Directives, Pipes, Content Projection & Queries',
  chapter: 'Directives, Pipes & Advanced',
  duration: '25 menit',
  intro: [
    'Kadang kita ingin menambahkan perilaku reusable ke elemen HTML biasa (seperti tooltip saat hover atau menyorot teks) tanpa membuat komponen pembungkus baru — di sinilah <b>Attribute Directives</b> bersinar. Sementara untuk memformat tampilan nilai di template (tanggal, mata uang, persentase, huruf kapital) secara deklaratif, kita memakai <b>Pipes</b>.',
    'Selain mengenal legacy structural directives (<code>*ngIf</code>, <code>*ngFor</code>, <code>*ngSwitch</code>) agar tidak kaget saat membaca proyek lama, kita mendalami cara membuat standalone custom directive dengan <code>host</code> bindings/listeners serta fitur modern <b>Directive Composition API</b> (<code>hostDirectives</code>).',
    'Di bagian kedua, kita menajamkan <b>Content Projection</b> selektif dan memakai query signals (<code>viewChild</code>, <code>viewChildren</code>, <code>contentChild</code>, <code>contentChildren</code>) untuk merakit mini-project <b>Reusable UI Kit</b> berisi tooltip directive, capitalize pipe, modal, tabs, dan card.'
  ],
  objectives: [
    'Membuat standalone custom attribute directive memakai host metadata, ElementRef, serta directive composition',
    'Mengenali legacy directives (*ngIf, *ngFor, *ngSwitch) vs modern control flow',
    'Menggunakan built-in pipes (DatePipe, CurrencyPipe, DecimalPipe, PercentPipe, AsyncPipe) dan membuat custom pipe',
    'Menerapkan selective ng-content beserta viewChildren() dan contentChildren() pada Reusable UI Kit'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Directives, Pipes &amp; Queries dalam Sekilas</h3><p>Tabel berikut merangkum kapan memakai Directive, Pipe, dan Query Signals agar tidak tertukar fungsinya:</p><table><thead><tr><th>Fitur</th><th>Tugas Utama</th><th>Contoh Bawaan / Kustom</th></tr></thead><tbody><tr><td><b>Attribute Directive</b></td><td>Mengubah perilaku/tampilan elemen DOM yang ditempeli</td><td><code>[appTooltip]="\'Info\'"</code>, <code>RouterLink</code></td></tr><tr><td><b>Legacy Structural Directives</b></td><td>Mengubah struktur DOM di proyek Angular lama (&lt;v17)</td><td><code>*ngIf</code>, <code>*ngFor</code>, <code>*ngSwitch</code> (kini diganti <code>@if</code>/<code>@for</code>/<code>@switch</code>)</td></tr><tr><td><b>Built-in &amp; Custom Pipe</b></td><td>Memformat nilai ekspresi di template secara murni</td><td><code>date</code>, <code>currency</code>, <code>number</code>, <code>percent</code>, <code>async</code>, <code>capitalize</code></td></tr><tr><td><b>View &amp; Content Queries</b></td><td>Mengambil referensi anak dari template sendiri atau dari <code>ng-content</code></td><td><code>viewChild()</code>, <code>viewChildren()</code>, <code>contentChild()</code>, <code>contentChildren()</code></td></tr></tbody></table><p>Untuk <b>Pure Pipe</b> (default <code>pure: true</code>), Angular hanya menghitung ulang hasil transformasi ketika nilai input atau referensi objeknya berubah. <i>Impure Pipe</i> (<code>pure: false</code>) dievaluasi di setiap change detection sehingga berat — bila transformasi melibatkan filter/sort array kompleks, lebih efisien menaruhnya di <code>computed()</code> signal di komponen atau service.</p>'
    },
    {
      type: 'example',
      title: 'Custom Tooltip Directive (host metadata & hostDirectives) + Capitalize Pipe',
      lang: 'typescript',
      output: false,
      code: `// 1. Custom Standalone Directive dengan host metadata modern (tanpa perlu @HostListener/@HostBinding)
import { Directive, ElementRef, inject, input, signal } from '@angular/core';

@Directive({
  selector: '[appTooltip]',
  host: {
    '[attr.title]': 'appTooltip()',
    '[class.has-tooltip]': 'isHovered()',
    '(mouseenter)': 'isHovered.set(true)',
    '(mouseleave)': 'isHovered.set(false)'
  }
})
export class TooltipDirective {
  private el = inject(ElementRef<HTMLElement>);
  appTooltip = input.required<string>();
  isHovered = signal(false);
}

// 2. Directive Composition API: menempelkan directive ke komponen/directive lain secara otomatis
import { Component } from '@angular/core';

@Component({
  selector: 'ui-badge',
  hostDirectives: [{ directive: TooltipDirective, inputs: ['appTooltip: tip'] }],
  template: '<span class="badge"><ng-content /></span>'
})
export class UiBadgeComponent {}

// 3. Custom Pure Pipe: CapitalizePipe
import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'capitalize', pure: true })
export class CapitalizePipe implements PipeTransform {
  transform(value: string | null | undefined): string {
    if (!value) return '';
    return value
      .trim()
      .split(/\\s+/)
      .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
      .join(' ');
  }
}`,
      explain: [
        'Properti <code>host</code> di dekorator <code>@Directive</code> dan <code>@Component</code> adalah standar resmi Angular modern yang lebih cepat dan ringkas daripada dekorator <code>@HostBinding</code> / <code>@HostListener</code> lama.',
        '<code>hostDirectives</code> memungkinkan kita menggabungkan perilaku dari directive lain ke suatu komponen (<i>directive composition</i>) beserta pemetaan nama input-nya.',
        '<code>CapitalizePipe</code> bertipe <code>pure: true</code> sehingga hanya dieksekusi ulang apabila string input berubah.'
      ]
    },
    {
      type: 'example',
      title: 'Built-in Pipes, Selective Content Projection & contentChildren() untuk Tabs UI Kit',
      lang: 'typescript',
      output: false,
      code: `// 1. Pemakaian Built-in Pipes di template
// <p>Gaji: {{ 12500000 | currency:'IDR':'symbol':'1.0-0' }}</p>
// <p>Tanggal: {{ hiredAt | date:'dd MMM yyyy' }}</p>
// <p>Kehadiran: {{ 0.945 | percent:'1.1-1' }} | Skor: {{ 98.456 | number:'1.1-2' }}</p>
// <p>Judul: {{ 'angular modern' | capitalize }}</p>

// 2. TabPanel & TabsComponent dengan contentChildren() + Selective Projection
import { Component, contentChildren, input, signal } from '@angular/core';

@Component({
  selector: 'ui-tab-panel',
  template: '@if (active()) { <div class="panel"><ng-content /></div> }'
})
export class UiTabPanelComponent {
  title = input.required<string>();
  active = signal(false);
}

@Component({
  selector: 'ui-tabs',
  template:
    '<div class="tab-headers">' +
      '@for (tab of panels(); track tab.title(); let i = $index) {' +
        '<button [class.on]="i === selectedIndex()" (click)="select(i)">{{ tab.title() }}</button>' +
      '}' +
    '</div>' +
    '<div class="tab-content"><ng-content select="ui-tab-panel" /></div>'
})
export class UiTabsComponent {
  // Mengambil seluruh <ui-tab-panel> yang diproyeksikan oleh Parent ke dalam <ui-tabs>
  panels = contentChildren(UiTabPanelComponent);
  selectedIndex = signal(0);

  select(index: number): void {
    this.selectedIndex.set(index);
    this.panels().forEach((panel, i) => panel.active.set(i === index));
  }
}`,
      explain: [
        '<code>&lt;ng-content select="ui-tab-panel" /&gt;</code> melakukan <b>selective projection</b>: hanya elemen ber-tag <code>ui-tab-panel</code> yang diproyeksikan ke dalam area konten tab.',
        '<code>contentChildren(UiTabPanelComponent)</code> mengembalikan Signal berisi daftar seluruh instance panel yang disisipkan dari komponen pemanggil.',
        'Pola yang sama berlaku untuk <code>viewChildren()</code> saat kita ingin mengambil daftar elemen/komponen yang berada langsung di template komponen sendiri.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: Reusable UI Kit (Tooltip Directive, Pipes & Tabs Content Projection)',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 10px; background: #f8fafc; color: #0f172a; }
  .tabs { display: flex; gap: 6px; margin-bottom: 8px; }
  .tabs button { padding: 6px 10px; border: 1px solid #cbd5e1; background: #fff; border-radius: 6px; cursor: pointer; font-weight: 600; font-size: 12px; }
  .tabs button.on { background: #dd0031; color: #fff; border-color: #dd0031; }
  .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px; }
  .tip-target { display: inline-block; background: #eff6ff; border: 1px solid #bfdbfe; color: #1d4ed8; padding: 5px 10px; border-radius: 6px; cursor: help; position: relative; font-weight: 600; }
  .tip-pop { display: none; position: absolute; left: 0; top: 110%; background: #0f172a; color: #fff; font-size: 11.5px; padding: 5px 8px; border-radius: 5px; white-space: nowrap; z-index: 10; }
  .tip-target.hover .tip-pop { display: block; }
  input { padding: 5px 8px; border: 1px solid #cbd5e1; border-radius: 5px; font-size: 12.5px; width: 100%; box-sizing: border-box; margin: 6px 0; }
</style>
</head>
<body>
<div class="tabs" id="tabs">
  <button class="on" data-t="0">Pipes Playground</button>
  <button data-t="1">Tooltip Directive</button>
  <button data-t="2">Card &amp; Projection</button>
</div>
<div class="card" id="body"></div>
<script>
  function cap(s) {
    return (s || '').trim().split(/\\s+/).map(function (w) { return w ? w[0].toUpperCase() + w.slice(1).toLowerCase() : ''; }).join(' ');
  }
  var curText = 'angular modern pipes';
  var curVal = 12500000;
  function showTab(idx) {
    var bs = document.querySelectorAll('#tabs button');
    for (var i = 0; i < bs.length; i++) bs[i].className = i === idx ? 'on' : '';
    var b = document.getElementById('body');
    if (idx === 0) {
      b.innerHTML = '<b>Uji CapitalizePipe &amp; CurrencyPipe:</b>' +
        '<input id="txt" value="' + curText + '" />' +
        '<div><code>| capitalize</code> → <b id="outTxt">' + cap(curText) + '</b></div>' +
        '<div style="margin-top:6px"><code>12500000 | currency:"IDR"</code> → <b>Rp ' + curVal.toLocaleString('id-ID') + '</b></div>' +
        '<div><code>0.945 | percent:"1.1-1"</code> → <b>94.5%</b></div>';
      document.getElementById('txt').oninput = function () {
        curText = this.value;
        document.getElementById('outTxt').textContent = cap(curText);
      };
    } else if (idx === 1) {
      b.innerHTML = '<b>Arahkan kursor (mouseenter) ke elemen di bawah:</b><br><br>' +
        '<span class="tip-target" id="tt">[appTooltip]="Info Penting"<span class="tip-pop">Tooltip aktif lewat host listener!</span></span>';
      var tt = document.getElementById('tt');
      tt.onmouseenter = function () { tt.className = 'tip-target hover'; };
      tt.onmouseleave = function () { tt.className = 'tip-target'; };
    } else {
      b.innerHTML = '<b>&lt;ui-card&gt; Multi-Slot Projection</b>' +
        '<p style="margin:6px 0"><code>contentChildren(UiTabPanelComponent)</code> membaca seluruh panel anak secara reaktif dari slot proyeksi.</p>';
    }
  }
  var bs = document.querySelectorAll('#tabs button');
  for (var i = 0; i < bs.length; i++) bs[i].onclick = function () { showTab(Number(this.getAttribute('data-t'))); };
  showTab(0);
</script>
</body>
</html>`,
      hint: 'Ketik teks di tab Pipes Playground, arahkan kursor ke elemen pada tab Tooltip Directive, dan lihat struktur Tabs di tab ketiga.'
    },
    {
      type: 'tip',
      title: 'Gunakan computed() Signal daripada Impure Pipe untuk menyaring daftar array',
      text: '<p>Membuat <i>impure pipe</i> (<code>pure: false</code>) untuk memfilter atau mengurutkan array di template sering memperlambat aplikasi karena dijalankan pada setiap event mouse/keyboard. Pindahkan transformasi array ke <code>computed()</code> signal sehingga hanya berjalan ketika sumber data atau keyword filter benar-benar berubah.</p>'
    },
    {
      type: 'warn',
      title: 'Jangan menaruh logika bisnis berat di dalam Custom Directive',
      text: '<p>Attribute directive bertugas memodifikasi perilaku DOM elemen inangnya (tooltip, auto-focus, copy-to-clipboard, drag-drop). Jika directive mulai melakukan panggilan API kompleks atau menyimpan state bisnis global, pindahkan tanggung jawab itu ke Service atau Component.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Attribute Directive', 'Direktif yang mengubah tampilan atau perilaku elemen HTML tempat atributnya dipasang.'],
        ['host Metadata', 'Properti di <code>@Directive</code> / <code>@Component</code> untuk mengikat atribut, class, style, dan event listener pada elemen host.'],
        ['hostDirectives', 'Fitur Directive Composition API untuk menyusun perilaku directive secara otomatis ke komponen atau directive lain.'],
        ['Pipe', 'Fungsi transformasi tampilan di template dengan operator vertikal <code>|</code> (seperti <code>date</code>, <code>currency</code>, <code>async</code>).'],
        ['Pure vs Impure Pipe', 'Pure pipe hanya berjalan saat input/referensi berubah; impure pipe dievaluasi di tiap siklus deteksi perubahan.'],
        ['Selective Projection', 'Pemilihan elemen spesifik saat proyeksi konten melalui <code>&lt;ng-content select="..." /&gt;</code>.'],
        ['viewChildren()', 'Query Signal untuk mengambil seluruh referensi elemen/komponen anak di template sendiri.'],
        ['contentChildren()', 'Query Signal untuk mengambil seluruh elemen/komponen yang diproyeksikan ke dalam <code>&lt;ng-content&gt;</code>.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat <code>TooltipDirective</code> memakai <code>ng g d shared/directives/tooltip</code> dengan <code>host</code> bindings dan terapkan ke tombol dan badge.</li><li>Buat <code>CapitalizePipe</code> memakai <code>ng g p shared/pipes/capitalize</code> dan kombinasikan di template bersama <code>DatePipe</code>, <code>CurrencyPipe</code>, dan <code>PercentPipe</code>.</li><li>Bangun mini-project <b>Reusable UI Kit</b> yang menggabungkan tooltip directive, capitalize pipe, modal dengan selective <code>ng-content</code>, tabs berbasis <code>contentChildren()</code>, dan card.</li><li><b>Checkpoint:</b> kamu mampu membuat custom standalone directive, custom pipe, selective content projection, serta memakai view/content query signals.</li></ol>'
    }
  ],
  recap: [
    'Custom standalone directives memakai properti <code>host</code> untuk mengikat properti/event elemen inang dan dapat digabung via <code>hostDirectives</code>.',
    'Gunakan built-in pipes (<code>date</code>, <code>currency</code>, <code>decimal</code>, <code>percent</code>, <code>async</code>) serta pure custom pipes untuk format tampilan, dan serahkan filter array ke <code>computed()</code>.',
    'Content projection selektif (<code>&lt;ng-content select="..." /&gt;</code>) bersama <code>contentChildren()</code> memungkinkan pembuatan komponen Tabs dan Modal yang sangat bersih.',
    '<code>viewChild</code> / <code>viewChildren</code> membaca template sendiri, sedangkan <code>contentChild</code> / <code>contentChildren</code> membaca konten yang diproyeksikan parent.'
  ]
});
