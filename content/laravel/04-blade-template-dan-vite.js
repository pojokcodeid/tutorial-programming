/* ============================================================
   Pelajaran Laravel — 04: Blade Template, Component, Form & Vite
   (Tahap 3: Blade dan Tampilan Laravel)
   ============================================================ */
'use strict';

window.LARAVEL_LESSONS = window.LARAVEL_LESSONS || [];

window.LARAVEL_LESSONS.push({
  id: 'blade-template-dan-vite',
  title: 'Blade Template, Component, Form & Vite',
  chapter: 'Routing, Controller & Blade',
  duration: '18 menit',
  intro: [
    '<b>Blade</b> adalah mesin template bawaan Laravel yang dikompilasi menjadi PHP murni dan di-cache sehingga nyaris tanpa overhead performa. Tidak seperti mesin template lain yang membatasi ekspresi PHP, Blade memadukan kemudahan directive (<code>@if</code>, <code>@foreach</code>, <code>@csrf</code>) dengan komponen UI modern bergaya tag HTML (<code>&lt;x-alert&gt;</code>).',
    'Ada dua gaya membangun layout di Blade: <i>Template Inheritance</i> klasik menggunakan <code>@extends</code>, <code>@section</code>, dan <code>@yield</code>, serta <i>Component-Based Layout</i> modern menggunakan <code>&lt;x-layout&gt;</code> dan <code>{{ $slot }}</code>.',
    'Di pelajaran ini kita juga membahas penanganan form yang aman (<code>@csrf</code>, <code>@method</code>, <code>old()</code>, <code>@error</code>), aturan keamanan escaping output (<code>{{ }}</code> vs <code>{!! !!}</code>), dan bundling aset CSS/JS melalui <b>Vite</b>.'
  ],
  objectives: [
    'Membangun layout reusable menggunakan Blade Component (<x-app-layout>, slot, named slot) maupun @extends/@yield',
    'Menggunakan directive kondisional, loop (@forelse), dan @include untuk partial view yang bersih',
    'Membuat form Blade yang aman dengan @csrf, method spoofing @method, old() input, dan @error',
    'Memahami proteksi XSS lewat {{ }} vs {!! !!} serta memuat aset Tailwind/JS dengan directive @vite'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Escaping Output &amp; Kompilasi Blade + Vite</h3><p>Setiap kali Anda menulis <code>{{ $task-&gt;title }}</code>, Blade otomatis membungkus variabel tersebut dengan fungsi PHP <code>htmlspecialchars()</code> agar karakter berbahaya seperti <code>&lt;script&gt;</code> berubah menjadi entitas HTML aman dan tidak dieksekusi browser (mencegah XSS). Sebaliknya, <code>{!! $html !!}</code> mencetak mentah tanpa escaping—hanya pakai pada konten yang benar-benar sudah disanitasi.</p><figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 190" width="760" role="img" aria-label="Proses kompilasi file .blade.php menjadi PHP cache dan injeksi aset Vite">
        <rect x="16" y="38" width="175" height="106" rx="8" class="u-box"/>
        <text x="103" y="66" class="u-title">1. File Blade</text>
        <text x="103" y="88" class="u-lbl" text-anchor="middle">resources/views/*.blade.php</text>
        <text x="103" y="108" class="u-lbl" text-anchor="middle">&lt;x-button&gt;, @csrf, {{ }}</text>
        <text x="103" y="128" class="u-sub" text-anchor="middle">@vite(['resources/css/app.css'])</text>
        <line x1="195" y1="91" x2="235" y2="91" class="u-line" marker-end="url(#u-arrow)"/>

        <rect x="239" y="38" width="210" height="106" rx="8" class="u-hl"/>
        <text x="344" y="66" class="u-title">2. Blade Compiler</text>
        <text x="344" y="88" class="u-lbl" text-anchor="middle">Kompilasi ke PHP murni</text>
        <text x="344" y="108" class="u-lbl" text-anchor="middle">storage/framework/views/</text>
        <text x="344" y="128" class="u-sub" text-anchor="middle">Auto-escape htmlspecialchars</text>
        <line x1="453" y1="91" x2="493" y2="91" class="u-line" marker-end="url(#u-arrow)"/>

        <rect x="497" y="38" width="247" height="106" rx="8" class="u-box"/>
        <text x="620" y="66" class="u-title">3. HTML Output + Vite</text>
        <text x="620" y="88" class="u-lbl" text-anchor="middle">Dev: HMR Vite server</text>
        <text x="620" y="108" class="u-lbl" text-anchor="middle">Prod: public/build/manifest.json</text>
        <text x="620" y="128" class="u-sub" text-anchor="middle">Hash cache-busting otomatis</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 4.1</b> — Blade dikompilasi ke PHP tersimpan sementara Vite menangani aset CSS/JS dengan manifest ber-hash untuk produksi.</figcaption></figure>`
    },
    {
      type: 'example',
      title: 'Layout Blade Component (<x-layout> + Named Slot) dan Partial',
      lang: 'html',
      output: false,
      code: `<!-- resources/views/components/layout.blade.php -->
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <title>{{ $title ?? 'Task Manager' }}</title>
  @vite(['resources/css/app.css', 'resources/js/app.js'])
</head>
<body class="bg-slate-50 text-slate-900">
  @include('partials.navbar')
  <main class="mx-auto max-w-4xl p-6">
    @isset($header)
      <header class="mb-4 border-b pb-3">{{ $header }}</header>
    @endisset
    {{ $slot }}
  </main>
</body>
</html>

<!-- resources/views/tasks/index.blade.php -->
<x-layout title="Daftar Tugas">
  <x-slot:header>
    <h1 class="text-xl font-bold">Daftar Tugas Tim</h1>
  </x-slot:header>

  @if (session('status'))
    <x-alert type="success" :message="session('status')" />
  @endif

  @forelse ($tasks as $task)
    <div class="mb-2 rounded border bg-white p-3">{{ $task->title }}</div>
  @empty
    <p class="text-slate-500">Belum ada tugas yang tercatat.</p>
  @endforelse

  {{ $tasks->links() }}
</x-layout>`,
      explain: [
        'Anonymous Blade Component (<code>resources/views/components/layout.blade.php</code>) tidak memerlukan kelas PHP terpisah—cukup dipanggil dengan sintaks <code>&lt;x-layout&gt;</code>.',
        '<code>&lt;x-slot:header&gt;</code> mengirim potongan HTML kaya ke variabel <code>$header</code> di dalam komponen, sedangkan isi utama di luar named slot otomatis masuk ke <code>$slot</code>.',
        '<code>@forelse ... @empty ... @endforelse</code> lebih ringkas daripada menggabungkan <code>@if($tasks-&gt;isNotEmpty())</code> dengan <code>@foreach</code>.'
      ]
    },
    {
      type: 'example',
      title: 'Form Aman: @csrf, @method, old(), @error, dan Komponen Reusable',
      lang: 'html',
      output: false,
      code: `<!-- resources/views/components/alert.blade.php -->
@props(['type' => 'info', 'message'])
@php
  $tone = $type === 'success' ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-800';
@endphp
<div {{ $attributes->merge(['class' => "rounded-lg p-3 text-sm $tone"]) }}>
  {{ $message }}
</div>

<!-- resources/views/tasks/edit.blade.php -->
<form method="POST" action="{{ route('tasks.update', $task) }}">
  @csrf
  @method('PATCH')

  <label for="title">Judul Tugas</label>
  <input id="title" name="title" type="text" value="{{ old('title', $task->title) }}">
  @error('title')
    <p class="text-xs text-rose-600">{{ $message }}</p>
  @enderror

  <button type="submit">Perbarui Tugas</button>
</form>`,
      explain: [
        '<code>@csrf</code> menyisipkan input hidden <code>_token</code> agar Laravel menolak request lintas-situs palsu (status 419).',
        'Karena tag HTML <code>&lt;form&gt;</code> hanya mendukung method <code>GET</code> dan <code>POST</code>, directive <code>@method(\'PATCH\')</code> menyisipkan input hidden <code>_method=PATCH</code> sehingga router Laravel mengenalinya sebagai request PATCH.',
        '<code>old(\'title\', $task-&gt;title)</code> mengembalikan input terakhir yang diketik user ketika validasi gagal, atau memakai data database saat form baru dibuka.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: Escaping {{ }} vs {!! !!} & Form Directives',
      lang: 'html',
      hint: 'Ketik payload HTML/script di input judul untuk melihat perbedaan output {{ $title }} yang aman dengan {!! $title !!} yang rentan XSS.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; margin: 14px; background: #f8fafc; color: #0f172a; font-size: 13px; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px; }
  input { width: 100%; box-sizing: border-box; padding: 7px 9px; border: 1px solid #cbd5e1; border-radius: 6px; margin-bottom: 8px; }
  button { background: #fff; border: 1px solid #cbd5e1; border-radius: 6px; padding: 4px 8px; cursor: pointer; font-size: 11.5px; margin-right: 4px; }
  .out { background: #f1f5f9; border: 1px solid #cbd5e1; border-radius: 6px; padding: 8px; min-height: 36px; margin-top: 6px; font-family: monospace; font-size: 12px; word-break: break-all; }
  .bad { background: #fef2f2; border-color: #fecaca; color: #991b1b; }
  .ok { background: #ecfdf5; border-color: #bbf7d0; color: #166534; }
</style>
</head>
<body>
  <div class="card" style="margin-bottom:10px;">
    <div style="font-weight:700;margin-bottom:6px;">Simulasi Input User ke Template Blade</div>
    <input id="inp" value="&lt;b&gt;Tugas&lt;/b&gt; &lt;img src=x onerror=alert('XSS')&gt;">
    <button onclick="setVal('Belajar Blade Component')">Teks Normal</button>
    <button onclick="setVal('<script>alert(1)</script>')">Payload Script</button>
    <button onclick="setVal('<b>Tebal</b> <img src=x onerror=alert(1)>')">Payload Tag &amp; Event</button>
  </div>
  <div class="grid">
    <div class="card">
      <div style="font-weight:700;">Dengan <code>{{ $title }}</code> (Aman)</div>
      <div class="out ok" id="safeHtml"></div>
      <div style="margin-top:6px;font-size:11.5px;color:#475569;">Tampilan teks literal di browser (tidak dieksekusi):</div>
      <div class="out" id="safeView"></div>
    </div>
    <div class="card">
      <div style="font-weight:700;">Dengan <code>{!! $title !!}</code> (Raw HTML)</div>
      <div class="out bad" id="rawWarn"></div>
      <div style="margin-top:6px;font-size:11.5px;color:#475569;">Blade mengirim tag apa adanya ke DOM browser:</div>
      <div class="out bad" id="rawCode"></div>
    </div>
  </div>
  <script>
    function esc(s) {
      return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }
    var inp = document.getElementById('inp');
    inp.value = '<b>Tugas</b> <img src=x onerror=alert(1)>';
    window.setVal = function (v) { inp.value = v; update(); };
    function update() {
      var v = inp.value;
      document.getElementById('safeHtml').textContent = 'HTML dikirim: ' + esc(v);
      document.getElementById('safeView').textContent = v;
      var hasDanger = /<script|on\w+=/i.test(v);
      document.getElementById('rawWarn').textContent = hasDanger
        ? 'PERINGATAN XSS: Tag script/event handler akan dieksekusi browser!'
        : 'Tidak terdeteksi script berbahaya, namun tetap rawan jika input berasal dari user.';
      document.getElementById('rawCode').textContent = 'HTML dikirim: ' + v;
    }
    inp.oninput = update;
    update();
  </script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Gunakan @selected() dan @checked() untuk Mengurangi Kondisi Panjang di Form',
      text: '<p>Sejak Laravel 9+, Anda tidak perlu lagi menulis <code>{{ old(\'priority\') == \'high\' ? \'selected\' : \'\' }}</code>. Cukup tulis <code>@selected(old(\'priority\', $task-&gt;priority) === \'high\')</code> atau <code>@checked(old(\'active\', $user-&gt;active))</code> agar markup tetap bersih.</p>'
    },
    {
      type: 'warn',
      title: 'Jangan Pernah Mengisi Route Form POST Tanpa @csrf',
      text: '<p>Tanpa directive <code>@csrf</code> di dalam <code>&lt;form method="POST"&gt;</code>, middleware <code>VerifyCsrfToken</code> akan langsung memblokir request dengan kode <b>419 Page Expired</b>. Pastikan juga form edit/hapus selalu tetap memakai <code>method="POST"</code> dan menyisipkan <code>@method(\'PUT\')</code> atau <code>@method(\'DELETE\')</code>.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Blade Component', 'Unit UI reusable berbentuk tag <x-nama> yang mendukung props, atribut merge, dan slot konten.'],
        ['Slot & Named Slot', 'Penampung isi HTML yang disisipkan dari luar ke dalam komponen lewat {{ $slot }} atau <x-slot:nama>.'],
        ['@csrf', 'Directive Blade untuk menyisipkan token acak anti Cross-Site Request Forgery di dalam form.'],
        ['Method Spoofing (@method)', 'Input hidden _method agar form HTML POST dapat memanggil route PUT, PATCH, atau DELETE.'],
        ['old()', 'Helper Blade untuk mengambil input permintaan sebelumnya ketika validasi form gagal.'],
        ['XSS Escaping ({{ }})', 'Mekanisme Blade mengubah karakter HTML khusus menjadi entitas aman agar skrip berbahaya tidak berjalan.'],
        ['@vite', 'Directive Blade untuk menyuntikkan URL hot-reload saat dev atau aset manifest ber-hash saat production.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat layout utama <code>resources/views/components/layout.blade.php</code> lengkap dengan header, slot utama, dan flash alert component <code>&lt;x-alert&gt;</code>.</li><li>Bangun komponen input reusable (<code>&lt;x-input name="title" /&gt;</code>) yang otomatis menampilkan <code>old()</code> dan pesan <code>@error</code>.</li><li>Buat halaman daftar tugas memakai <code>@forelse</code> beserta tombol hapus dalam form <code>@csrf</code> + <code>@method(\'DELETE\')</code> dan <code>$tasks-&gt;links()</code>.</li><li><b>Checkpoint:</b> Anda mampu menyusun antarmuka Blade modular yang aman dari XSS/CSRF serta mengerti integrasi Vite.</li></ol>'
    }
  ],
  recap: [
    'Blade dikompilasi ke PHP murni di <code>storage/framework/views/</code> sehingga cepat dan mendukung PHP penuh bila dibutuhkan.',
    'Gunakan <code>&lt;x-component&gt;</code> dengan <code>@props</code> dan <code>$attributes-&gt;merge()</code> untuk UI yang konsisten.',
    'Selalu pakai <code>{{ }}</code> untuk output data pengguna; hindari <code>{!! !!}</code> kecuali HTML sudah disanitasi ketat.',
    'Form yang mengubah data wajib menyertakan <code>@csrf</code> dan memanfaatkan <code>old()</code> + <code>@error</code> untuk UX validasi.'
  ]
});
