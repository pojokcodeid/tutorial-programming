/* ============================================================
   Pelajaran Angular — 17: Advanced Angular (Lifecycle, @defer, Dynamic & Zoneless)
   (Roadmap Level 14 — bab Directives, Pipes & Advanced)
   ============================================================ */
'use strict';

window.ANGULAR_LESSONS = window.ANGULAR_LESSONS || [];

window.ANGULAR_LESSONS.push({
  id: 'advanced-angular',
  title: 'Advanced Angular: Lifecycle, @defer, Dynamic & Zoneless',
  chapter: 'Directives, Pipes & Advanced',
  duration: '28 menit',
  intro: [
    'Ketika aplikasi Angular berkembang menjadi dashboard modular berskala besar, performa rendering dan manajemen siklus hidup komponen menjadi penentu pengalaman pengguna. Di pelajaran ini kita membedah lapisan internal Angular: <b>Lifecycle Hooks</b> lengkap hingga render lifecycle APIs modern (<code>afterNextRender</code> / <code>afterRender</code>), perenderan komponen dinamis via <code>ViewContainerRef</code>, serta <b>Deferrable Views (<code>@defer</code>)</b>.',
    'Fitur <code>@defer</code> memungkinkan kita menunda pengunduhan dan rendering bagian UI yang berat (seperti grafik analitik atau editor kaya) hanya ketika dibutuhkan — saat browser idle (<code>on idle</code>), masuk ke layar (<code>on viewport</code>), atau saat pengguna mengklik (<code>on interaction</code>) — lengkap dengan blok <code>@placeholder</code>, <code>@loading</code>, dan <code>@error</code>.',
    'Kita juga membahas strategi <b>Change Detection</b> (<code>OnPush</code>, Signals, immutability, Zone.js vs <b>Zoneless Angular</b>) serta fitur <b>Advanced Routing</b> (route data, <code>ResolveFn</code>, preloading strategy), lalu menggabungkannya dalam mini-project <b>Modular Dashboard</b>.'
  ],
  objectives: [
    'Memahami urutan eksekusi lifecycle hooks (ngOnChanges, ngOnInit, ngAfterContentInit, ngAfterViewInit, ngOnDestroy) dan afterNextRender',
    'Merender komponen dinamis (widget/modal) pada runtime menggunakan ViewContainerRef.createComponent()',
    'Menerapkan Deferrable Views (@defer, @placeholder, @loading, @error) dengan trigger on idle, on viewport, dan on interaction',
    'Memahami Change Detection OnPush, konsep Zoneless Angular, serta Route Resolver dan Preloading'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Urutan Lifecycle, Change Detection OnPush &amp; Zoneless Angular</h3><p>Setiap komponen melewati urutan siklus hidup yang terprediksi: saat input awal terikat → <code>ngOnChanges</code> (hanya untuk <code>@Input</code> klasik; pada <code>input()</code> signal gunakan <code>computed()</code>/<code>effect()</code>) → <code>ngOnInit</code> → <code>ngAfterContentInit</code> → <code>ngAfterViewInit</code> → <code>afterNextRender</code> (aman manipulasi DOM/chart pihak ketiga &amp; kompatibel SSR) → <code>ngOnDestroy</code> (atau <code>DestroyRef.onDestroy</code>).</p><figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 205" width="760" role="img" aria-label="Perbandingan Change Detection Default Zone.js vs OnPush + Signals / Zoneless">
        <rect x="20" y="20" width="340" height="165" rx="10" class="u-box"/>
        <text x="190" y="46" class="u-title">Default (Zone.js CheckAlways)</text>
        <text x="190" y="70" class="u-lbl" text-anchor="middle">Event DOM / Timer memicu pengecekan</text>
        <text x="190" y="88" class="u-lbl" text-anchor="middle">dari Root turun ke seluruh cabang komponen</text>
        <rect x="75" y="108" width="230" height="58" rx="8" class="u-hd"/>
        <text x="190" y="134" class="u-sub" text-anchor="middle">Beban ekstra bila tree besar</text>
        <text x="190" y="152" class="u-lbl" text-anchor="middle">+ ukuran bundle Zone.js (~15KB gzip)</text>

        <rect x="400" y="20" width="340" height="165" rx="10" class="u-hl"/>
        <text x="570" y="46" class="u-title">OnPush + Signals / Zoneless</text>
        <text x="570" y="70" class="u-lbl" text-anchor="middle">Hanya menandai komponen yang signal-nya</text>
        <text x="570" y="88" class="u-lbl" text-anchor="middle">berubah atau input/event-nya terpanggil</text>
        <rect x="455" y="108" width="230" height="58" rx="8" class="u-box"/>
        <text x="570" y="134" class="u-sub" text-anchor="middle">Render presisi &amp; tanpa Zone.js</text>
        <text x="570" y="152" class="u-lbl" text-anchor="middle">provideZonelessChangeDetection()</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 17.1</b> — Menggabungkan <code>ChangeDetectionStrategy.OnPush</code> dan Signals menyiapkan komponen agar langsung kompatibel dengan <b>Zoneless Angular</b>.</figcaption></figure>`
    },
    {
      type: 'example',
      title: 'Deferrable Views (@defer) untuk Lazy-Load Chart & Widget Berat di Template',
      lang: 'html',
      output: false,
      code: `<!-- src/app/features/dashboard/modular-dashboard.component.html -->
<section class="dashboard">
  <h1>Modular Analytics Dashboard</h1>

  <!-- 1. Dimuat saat komponen masuk ke viewport layar pengguna -->
  @defer (on viewport) {
    <app-revenue-chart [data]="revenueData()" />
  } @placeholder (minimum 300ms) {
    <div class="chart-skeleton">Scroll ke sini untuk memuat grafik pendapatan...</div>
  } @loading (after 100ms; minimum 400ms) {
    <div class="spinner">Mengunduh modul grafik...</div>
  } @error {
    <div class="err-box">Gagal memuat grafik. Periksa koneksi jaringan.</div>
  }

  <!-- 2. Dimuat hanya ketika tombol/area placeholder diklik atau difokuskan -->
  @defer (on interaction) {
    <app-heavy-export-panel />
  } @placeholder {
    <button class="btn-outline">Klik untuk membuka Panel Ekspor Lanjutan</button>
  }

  <!-- 3. Dimuat di latar belakang setelah browser selesai tugas utama (idle) -->
  @defer (on idle) {
    <app-activity-feed />
  } @placeholder {
    <p>Mempersiapkan feed aktivitas...</p>
  }
</section>`,
      explain: [
        '<code>@defer</code> melakukan <b>code splitting otomatis</b> pada level komponen di template tanpa perlu mengonfigurasi rute tambahan — file JS <code>RevenueChartComponent</code> benar-benar belum diunduh sebelum trigger terpenuhi.',
        'Blok <code>@placeholder</code> wajib ada untuk <code>on viewport</code> dan <code>on interaction</code> karena elemen placeholder itulah yang diamati oleh browser.',
        'Opsi <code>(after 100ms; minimum 400ms)</code> pada <code>@loading</code> mencegah layar berkedip (flicker) saat koneksi user sangat cepat.'
      ]
    },
    {
      type: 'example',
      title: 'Dynamic Component Rendering, OnPush/Zoneless, Route Resolver & Preloading',
      lang: 'typescript',
      output: false,
      code: `// 1. Dynamic Widget Renderer dengan ViewContainerRef + ChangeDetection OnPush
import { ChangeDetectionStrategy, Component, Type, ViewContainerRef, inject, viewChild } from '@angular/core';

@Component({
  selector: 'app-widget-host',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-container #slot />'
})
export class WidgetHostComponent {
  private slot = viewChild.required('slot', { read: ViewContainerRef });

  loadWidget(widgetClass: Type<unknown>, title: string): void {
    const vcr = this.slot();
    vcr.clear();
    const compRef = vcr.createComponent(widgetClass);
    compRef.setInput('title', title);
  }
}

// 2. Functional Route Resolver & Preloading Strategy di app.routes.ts / app.config.ts
import { ResolveFn, provideRouter, withPreloading, PreloadAllModules } from '@angular/router';
import { EmployeeApiService, Employee } from '../../core/services/employee-api.service';

export const employeeDetailResolver: ResolveFn<Employee> = (route) => {
  const api = inject(EmployeeApiService);
  return api.getById(Number(route.paramMap.get('id')));
};

// Di app.config.ts (Zoneless + Preload lazy routes setelah app idle):
// provideExperimentalZonelessChangeDetection() / provideZonelessChangeDetection()
// provideRouter(routes, withPreloading(PreloadAllModules))`,
      explain: [
        '<code>ViewContainerRef.createComponent()</code> memungkinkan kita merender modal atau widget dasbor yang jenis komponennya baru diketahui saat runtime (misal dari JSON konfigurasi dashboard user).',
        '<code>compRef.setInput(\'title\', title)</code> meneruskan data ke <code>input()</code> milik komponen dinamis secara aman dan langsung memicu change detection.',
        '<code>ResolveFn</code> memuat data lebih dulu sebelum komponen rute ditampilkan, sementara <code>PreloadAllModules</code> mengunduh chunk rute lazy di latar belakang agar perpindahan halaman terasa instan.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: Deferrable Views (@defer Triggers) & Dynamic Widget Container',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 10px; background: #f8fafc; color: #0f172a; }
  .box { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; margin-bottom: 8px; }
  button { padding: 5px 9px; border: 1px solid #cbd5e1; background: #fff; border-radius: 6px; cursor: pointer; font-weight: 600; font-size: 12px; margin-right: 4px; }
  button.primary { background: #dd0031; color: #fff; border-color: #dd0031; }
  .skel { background: #f1f5f9; border: 1px dashed #cbd5e1; padding: 12px; border-radius: 6px; color: #475569; }
  .loaded { background: #ecfdf5; border: 1px solid #86efac; padding: 10px; border-radius: 6px; color: #166534; }
</style>
</head>
<body>
<div class="box">
  <b>1. @defer (on interaction) — Klik placeholder untuk unduh &amp; render:</b><br><br>
  <div id="d1" class="skel" style="cursor:pointer">@placeholder: Klik kotak ini untuk memuat HeavyExportPanel (chunk 48 KB)</div>
</div>
<div class="box">
  <b>2. Dynamic Widget (ViewContainerRef.createComponent):</b><br><br>
  <button class="primary" id="wStat">createComponent(StatsWidget)</button>
  <button id="wChart">createComponent(ChartWidget)</button>
  <button id="wClear">vcr.clear()</button>
  <div id="wHost" style="margin-top:8px" class="skel">Slot &lt;ng-container #slot /&gt; kosong</div>
</div>
<script>
  var d1Loaded = false;
  document.getElementById('d1').onclick = function () {
    if (d1Loaded) return;
    var el = this;
    el.textContent = '@loading: Mengunduh chunk export-panel.js...';
    setTimeout(function () {
      d1Loaded = true;
      el.className = 'loaded';
      el.innerHTML = '<b>&lt;app-heavy-export-panel /&gt; Aktif!</b> Chunk baru diunduh saat ada interaksi.';
    }, 500);
  };
  document.getElementById('wStat').onclick = function () {
    document.getElementById('wHost').className = 'loaded';
    document.getElementById('wHost').innerHTML = '<b>StatsWidgetComponent</b>: 142 Karyawan Aktif · setInput("title", "Statistik")';
  };
  document.getElementById('wChart').onclick = function () {
    document.getElementById('wHost').className = 'loaded';
    document.getElementById('wHost').innerHTML = '<b>ChartWidgetComponent</b>: Grafik Kehadiran Mingguan [94%, 97%, 95%]';
  };
  document.getElementById('wClear').onclick = function () {
    document.getElementById('wHost').className = 'skel';
    document.getElementById('wHost').textContent = 'Slot <ng-container #slot /> dikosongkan.';
  };
</script>
</body>
</html>`,
      hint: 'Klik kotak @placeholder untuk melihat transisi @placeholder -> @loading -> komponen aktif, lalu uji pergantian widget dinamis.'
    },
    {
      type: 'tip',
      title: 'Pakai ChangeDetectionStrategy.OnPush pada semua komponen baru sejak awal',
      text: '<p>Karena aplikasi modern kita sudah memakai Signals dan <code>AsyncPipe</code>, memasang <code>changeDetection: ChangeDetectionStrategy.OnPush</code> di komponen memangkas pengecekan pohon DOM yang tidak perlu secara drastis dan membuat kodemu langsung siap bermigrasi ke mode <b>Zoneless Angular</b>.</p>'
    },
    {
      type: 'warn',
      title: 'Pastikan komponen yang di-load di dalam @defer tidak ikut di-referensi di TypeScript komponen induk',
      text: '<p>Agar <code>@defer</code> benar-benar memecah chunk JavaScript, komponen target hanya boleh direferensikan di dalam array <code>imports</code> dan tag template blok <code>@defer</code>. Jika kamu menggunakannya di <code>viewChild(HeavyChartComponent)</code> di TypeScript, bundler terpaksa memasukkannya ke bundel utama.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Lifecycle Hooks', 'Metode khusus seperti <code>ngOnInit</code>, <code>ngOnChanges</code>, <code>ngAfterViewInit</code>, dan <code>ngOnDestroy</code> yang dipanggil Angular pada fase hidup komponen.'],
        ['afterNextRender', 'Render lifecycle API modern yang berjalan setelah render DOM berikutnya selesai (aman untuk SSR dan library DOM pihak ketiga).'],
        ['ViewContainerRef', 'Referensi kontainer di template tempat komponen dinamis dapat dibuat dan dilepas pada saat runtime.'],
        ['@defer', 'Blok template modern untuk menunda pengunduhan dan rendering bagian UI hingga kondisi trigger terpenuhi.'],
        ['on idle / on viewport / on interaction', 'Tiga pemicu utama <code>@defer</code>: saat browser senggang, saat masuk layar, atau saat pengguna berinteraksi.'],
        ['OnPush', 'Strategi change detection yang hanya memeriksa ulang komponen saat input, signal yang dibaca, atau event di dalamnya berubah.'],
        ['Zoneless Angular', 'Mode Angular modern tanpa <code>Zone.js</code> yang mengandalkan Signals dan event eksplisit untuk pembaruan DOM yang lebih cepat.'],
        ['ResolveFn', 'Fungsi route resolver untuk mengambil data sebelum rute tujuan selesai diaktifkan.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat halaman <b>Modular Dashboard</b> dengan beberapa seksi berat (grafik dan tabel log) yang dibungkus <code>@defer (on viewport)</code> dan <code>@defer (on interaction)</code> lengkap dengan <code>@placeholder</code>, <code>@loading</code>, dan <code>@error</code>.</li><li>Implementasikan <code>WidgetHostComponent</code> menggunakan <code>ViewContainerRef.createComponent()</code> untuk menyisipkan widget dinamis berdasarkan pilihan user.</li><li>Terapkan <code>ChangeDetectionStrategy.OnPush</code> pada komponen-komponen dashboard serta buat satu <code>ResolveFn</code> untuk memuat data awal detail rute.</li><li><b>Checkpoint:</b> kamu memahami lifecycle komponen, merender komponen dinamis, memecah UI berat dengan <code>@defer</code>, dan mengerti arsitektur OnPush serta Zoneless Angular.</li></ol>'
    }
  ],
  recap: [
    'Lifecycle komponen bergerak dari inisialisasi (<code>ngOnInit</code>) hingga pembersihan (<code>ngOnDestroy</code> / <code>DestroyRef</code>), sementara manipulasi DOM aman memakai <code>afterNextRender</code>.',
    '<code>ViewContainerRef.createComponent()</code> merender modal atau widget secara dinamis di runtime dengan pengiriman data lewat <code>setInput()</code>.',
    '<code>@defer</code> dengan blok <code>@placeholder</code>, <code>@loading</code>, dan <code>@error</code> memangkas ukuran bundel awal halaman dengan code-splitting tingkat template.',
    'Strategi <code>OnPush</code> berpadu dengan Signals mempercepat aplikasi sekaligus mempersiapkan migrasi mulus menuju <b>Zoneless Angular</b>.'
  ]
});
