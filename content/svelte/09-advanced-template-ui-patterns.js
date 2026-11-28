/* ============================================================
   Pelajaran Svelte — Tahap 8: Advanced Template & UI Patterns
   ============================================================ */
'use strict';

window.SVELTE_LESSONS = window.SVELTE_LESSONS || [];

window.SVELTE_LESSONS.push({
  id: 'advanced-template-ui-patterns',
  title: 'Advanced Template, Dynamic Component, Transitions & Motion',
  chapter: 'UI Patterns & Animasi',
  duration: '22 menit',
  intro: [
    'Antarmuka web yang terasa halus tidak hanya benar secara logika, tetapi juga memberi umpan balik visual yang jelas: tab yang berganti mulus, toast notification yang meluncur masuk, item daftar yang bergeser halus saat diurutkan ulang (FLIP), hingga indikator progres yang bergerak elastis.',
    'Svelte memiliki paket bawaan untuk transisi (<code>svelte/transition</code>), animasi susunan daftar (<code>svelte/animate</code>), dan gerakan fisika/tween (<code>svelte/motion</code>) tanpa perlu menarik library animasi besar. Di Svelte 5, fitur-fitur ini juga mendapat pembaruan penting: komponen dinamis tidak lagi membutuhkan <code>&lt;svelte:component&gt;</code>, dan class <code>Tween</code> / <code>Spring</code> kini terintegrasi langsung dengan Runes.',
    'Di pelajaran ini kamu akan mempelajari komponen dinamis gaya Svelte 5, built-in &amp; custom transition, <code>animate:flip</code>, <code>Tween</code> &amp; <code>Spring</code>, styling via CSS custom properties di komponen, UI state machine sederhana, lalu merakitnya dalam Dashboard UI interaktif.'
  ],
  objectives: [
    'Merender komponen dan elemen HTML secara dinamis sesuai sintaks Svelte 5',
    'Menerapkan transition:, in:, out:, transisi kondisional, dan custom transition function',
    'Menggunakan animate:flip pada keyed {#each} untuk animasi pengurutan daftar',
    'Menggunakan class Tween dan Spring dari svelte/motion berbasis runes',
    'Mengirim CSS custom properties ke komponen dan menyusun UI state machine sederhana'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Dynamic Component &amp; <code>&lt;svelte:element&gt;</code></h3><p>Di Svelte 4, merender komponen dari variabel membutuhkan <code>&lt;svelte:component this={KomponenAktif} /&gt;</code>. Di <b>Svelte 5</b>, tag JSX-like yang diawali huruf kapital atau properti objek langsung bersifat dinamis! Cukup tulis <code>&lt;KomponenAktif /&gt;</code> atau <code>&lt;tabs[aktif].component /&gt;</code> — jauh lebih ringkas, dan <code>&lt;svelte:component&gt;</code> kini berstatus deprecated. Untuk tag HTML dinamis (seperti memilih <code>h1</code>, <code>h2</code>, atau <code>p</code>), gunakan <code>&lt;svelte:element this={tag}&gt;</code>.</p>'
    },
    {
      type: 'example',
      title: 'Dynamic component Svelte 5 & svelte:element',
      lang: 'html',
      output: false,
      code: `<script>
  import TabRingkasan from './TabRingkasan.svelte';
  import TabAnalitik from './TabAnalitik.svelte';

  const tabs = {
    ringkasan: TabRingkasan,
    analitik: TabAnalitik
  };

  let aktif = $state('ringkasan');
  let levelJudul = $state('h2');

  // Variabel huruf kapital langsung bisa dirender sebagai komponen dinamis di Svelte 5!
  const ActiveView = $derived(tabs[aktif]);
</script>

<svelte:element this={levelJudul} class="judul">Dashboard</svelte:element>

<nav>
  <button onclick={() => (aktif = 'ringkasan')}>Ringkasan</button>
  <button onclick={() => (aktif = 'analitik')}>Analitik</button>
</nav>

<ActiveView />`,
      explain: [
        'Setiap kali <code>aktif</code> berubah, Svelte menghancurkan komponen lama dan me-mount komponen baru secara otomatis.',
        '<code>&lt;svelte:element this={tag}&gt;</code> berguna saat membuat komponen <code>Heading</code> atau <code>Text</code> yang tag HTML-nya bisa dipilih lewat prop.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Transitions (<code>transition:</code>, <code>in:</code>, <code>out:</code>) &amp; Custom Transition</h3><p>Transisi berjalan ketika sebuah elemen masuk atau keluar dari DOM (misalnya di dalam <code>{#if}</code> atau <code>{#each}</code>):</p><ul><li><code>transition:fade</code> — efek yang sama untuk masuk dan keluar.</li><li><code>in:fly={{ y: 16, duration: 220 }}</code> dan <code>out:fade={{ duration: 150 }}</code> — animasi masuk dan keluar yang berbeda.</li><li><b>Transisi lokal vs global</b> — Di Svelte 5, seluruh transisi bersifat <i>local by default</i> (hanya berjalan saat blok langsungnya berubah, bukan ketika induk di atasnya ikut di-mount). Tambahkan modifier <code>|global</code> jika ingin transisi ikut berjalan saat blok induk muncul.</li><li><b>Custom transition</b> — Fungsi yang mengembalikan objek <code>{ duration, css: (t, u) =&gt; ... }</code> di mana <code>t</code> bergerak dari <code>0 -> 1</code> saat masuk (dan <code>u = 1 - t</code>).</li></ul>'
    },
    {
      type: 'example',
      title: 'Built-in transition, custom transition, dan animate:flip',
      lang: 'html',
      output: false,
      code: `<script>
  import { fade, fly } from 'svelte/transition';
  import { flip } from 'svelte/animate';

  let toasts = $state([]);
  let tampilToast = $state(true);

  function customZoom(node, { duration = 200 }) {
    return {
      duration,
      css: (t) => 'transform: scale(' + (0.9 + 0.1 * t) + '); opacity: ' + t + ';'
    };
  }
</script>

{#if tampilToast}
  <div in:fly={{ y: 20, duration: 220 }} out:fade={{ duration: 150 }}>
    Perubahan tersimpan!
  </div>
{/if}

<ul>
  {#each toasts as toast (toast.id)}
    <li animate:flip={{ duration: 240 }} transition:customZoom={{ duration: 180 }}>
      {toast.pesan}
    </li>
  {/each}
</ul>`,
      explain: [
        '<code>animate:flip</code> (<i>First, Last, Invert, Play</i>) wajib dipasang pada elemen anak langsung dari <b>keyed <code>{#each}</code></b> agar Svelte tahu item mana berpindah ke posisi mana.',
        'Untuk menonaktifkan transisi berdasarkan kondisi (misal preferensi user), cukup lewatkan <code>{ duration: 0 }</code> pada parameter transisi.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Motion (<code>Tween</code> &amp; <code>Spring</code>), CSS Custom Properties, dan UI State Machine</h3><p>Di Svelte 5, <code>svelte/motion</code> mengekspor class <code>Tween</code> dan <code>Spring</code> berbasis runes (menggantikan fungsi store lama <code>tweened</code>/<code>spring</code>). Kamu cukup mengubah properti <code>.target</code> dan membaca <code>.current</code> untuk mendapatkan nilai animasi angka yang halus.</p><p>Untuk memberi variasi warna per pemakaian tanpa membongkar scoped CSS komponen anak, Svelte mengizinkan pengiriman CSS custom properties langsung sebagai atribut komponen: <code>&lt;Card --aksen="#0ea5e9" /&gt;</code>. Sementara untuk alur komponen kompleks (seperti fetch atau multi-step dropdown), gunakan pola <b>UI state machine</b> (state <code>status</code> dengan transisi event yang jelas) agar tidak muncul kondisi mustahil.</p>'
    },
    {
      type: 'example',
      title: 'Class Tween/Spring Svelte 5 & CSS Custom Properties pada komponen',
      lang: 'html',
      output: false,
      code: `<script>
  import { Tween, Spring } from 'svelte/motion';
  import { cubicOut } from 'svelte/easing';

  const progress = new Tween(0, { duration: 400, easing: cubicOut });
  const skala = new Spring(1, { stiffness: 0.2, damping: 0.4 });

  // UI State Machine sederhana untuk widget data
  let status = $state('idle'); // 'idle' | 'loading' | 'success' | 'error'
</script>

<progress value={progress.current} max="100"></progress>
<button onclick={() => (progress.target = 85)}>Naikkan ke 85%</button>

<button
  style="transform: scale({skala.current})"
  onmouseenter={() => (skala.target = 1.08)}
  onmouseleave={() => (skala.target = 1)}
>
  Hover Spring
</button>

<!-- Mengirim CSS custom property langsung ke komponen Card -->
<!-- <Card --card-accent="#16a34a">Isi kartu</Card> -->`,
      explain: [
        '<code>Tween</code> cocok untuk transisi berdurasi pasti (progress bar, counter angka), sedangkan <code>Spring</code> cocok untuk interaksi berbasis fisika yang bisa diinterupsi kapan saja (hover, drag).',
        'Atribut <code>--card-accent="#16a34a"</code> otomatis dibungkus Svelte dengan elemen <code>&lt;svelte-css-wrapper style="display: contents; --card-accent: ..."&gt;</code> sehingga CSS di dalam <code>Card.svelte</code> dapat membacanya via <code>var(--card-accent)</code>.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Mini-Project Tahap 8: Dashboard UI Kompleks</h3><p>Bangun mini Dashboard UI yang menggabungkan: komponen <b>Tabs</b> dinamis, <b>Accordion</b> dengan <code>transition:slide</code>, <b>Dropdown</b> menu, <b>Toast Notification</b> queue dengan <code>animate:flip</code> dan tombol tutup otomatis, <b>Animated List</b> yang bisa diurutkan ulang/diacak, serta <b>Skeleton Loading UI</b> yang berubah menjadi data menggunakan UI state machine.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Dynamic component', 'Merender variabel komponen berhuruf kapital secara langsung (<ActiveView />) di Svelte 5.'],
        ['svelte/transition', 'Modul bawaan yang menyediakan fade, fly, slide, scale, blur, dan draw untuk efek masuk/keluar DOM.'],
        ['animate:flip', 'Direktif animasi untuk memuluskan pergeseran posisi item saat keyed {#each} diurutkan ulang.'],
        ['Tween & Spring', 'Class motion berbasis runes di Svelte 5 yang menganimasikan nilai numerik via .target dan .current.'],
        ['CSS Custom Properties', 'Passing --nama-var langsung sebagai prop komponen untuk kustomisasi tema tanpa merusak scoping.'],
        ['UI State Machine', 'Pemodelan status UI ke state diskret (idle, loading, success, error) untuk mencegah kombinasi state yang mustahil.']
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: Tabs, Accordion, dan Toast Queue',
      lang: 'html',
      hint: 'Coba ganti tab, buka-tutup accordion, dan tambahkan toast notification untuk memahami pola perilaku UI sebelum mengimplementasikannya dengan Svelte transition & flip.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <title>UI Patterns Demo</title>
  <style>
    body { font-family: system-ui, sans-serif; margin: 0; padding: 16px; background: #f8fafc; color: #0f172a; }
    .tabs { display: flex; gap: 6px; margin-bottom: 12px; }
    .tabs button { padding: 7px 14px; border: 1px solid #cbd5e1; background: #fff; border-radius: 8px; cursor: pointer; }
    .tabs button.active { background: #ff3e00; color: #fff; border-color: #ff3e00; }
    .panel { background: #fff; border: 1px solid #e2e8f0; border-radius: 10px; padding: 14px; }
    .acc-btn { width: 100%; text-align: left; padding: 10px; background: #f1f5f9; border: 0; border-radius: 8px; font-weight: 600; cursor: pointer; margin-top: 8px; }
    .acc-body { padding: 8px 10px; font-size: 14px; color: #475569; }
    .toasts { position: fixed; right: 14px; bottom: 14px; display: flex; flex-direction: column; gap: 8px; }
    .toast { background: #0f172a; color: #fff; padding: 10px 14px; border-radius: 8px; font-size: 13px; box-shadow: 0 4px 12px rgba(0,0,0,.15); }
  </style>
</head>
<body>
  <div class="tabs">
    <button class="active" data-tab="acc">Accordion</button>
    <button data-tab="toast">Toast Demo</button>
  </div>
  <div class="panel" id="panel"></div>
  <div class="toasts" id="toasts"></div>
  <script>
    let tab = 'acc', openAcc = 0, n = 0;
    function showToast(msg) {
      const el = document.createElement('div');
      el.className = 'toast'; el.textContent = msg;
      document.getElementById('toasts').appendChild(el);
      setTimeout(() => el.remove(), 2200);
    }
    function render() {
      document.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
      const p = document.getElementById('panel');
      if (tab === 'acc') {
        const faqs = [
          ['Kenapa pakai key di #each?', 'Agar animate:flip dan state item DOM tidak tertukar saat list berubah.'],
          ['Apa beda Tween dan Spring?', 'Tween memakai durasi & easing tetap; Spring memakai fisika pegas yang mulus saat diinterupsi.']
        ];
        p.innerHTML = faqs.map((f, i) =>
          '<button class="acc-btn" data-i="' + i + '">' + f[0] + '</button>' +
          (openAcc === i ? '<div class="acc-body">' + f[1] + '</div>' : '')
        ).join('');
        p.querySelectorAll('.acc-btn').forEach(b => b.onclick = () => {
          const i = Number(b.dataset.i); openAcc = openAcc === i ? -1 : i; render();
        });
      } else {
        p.innerHTML = '<button id="add-toast" style="padding:8px 14px;background:#ff3e00;color:#fff;border:0;border-radius:8px;cursor:pointer">Kirim Toast Notification</button>';
        document.getElementById('add-toast').onclick = () => showToast('Notifikasi #' + (++n) + ' berhasil dikirim!');
      }
    }
    document.querySelectorAll('.tabs button').forEach(b => b.onclick = () => { tab = b.dataset.tab; render(); });
    render();
  <\/script>
</body>
</html>`
    }
  ],
  recap: [
    'Di Svelte 5, komponen dinamis dirender langsung lewat variabel berhuruf kapital (<ActiveTab />) tanpa <svelte:component>.',
    'Gunakan transition:, in:, dan out: untuk animasi masuk/keluar DOM, dan animate:flip pada keyed {#each}.',
    'Class Tween dan Spring di svelte/motion bekerja langsung dengan runes melalui .target dan .current.',
    'CSS custom properties (--var) memungkinkan kustomisasi styling komponen tanpa merusak isolasi CSS.'
  ]
});
