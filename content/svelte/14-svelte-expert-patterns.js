/* ============================================================
   Pelajaran Svelte — Tahap 13: Svelte Expert Patterns
   ============================================================ */
'use strict';

window.SVELTE_LESSONS = window.SVELTE_LESSONS || [];

window.SVELTE_LESSONS.push({
  id: 'svelte-expert-patterns',
  title: 'Svelte Expert Patterns: Design System, Error Boundary & Migrasi',
  chapter: 'Arsitektur & Pola Lanjut',
  duration: '22 menit',
  intro: [
    'Pada tahap mahir, fokusmu bergeser dari "bagaimana fitur ini jalan" menjadi "bagaimana arsitektur komponen dan state tetap mudah dirawat oleh tim dalam satu tahun ke depan". Ini menuntut rancangan Component API yang konsisten, batas tanggung jawab yang tegas, dan strategi menghadapi error tak terduga di runtime.',
    'Svelte 5 menyediakan senjata arsitektur tingkat lanjut: pola <b>Compound Components</b> berbasis Context + Snippets, dukungan controlled vs uncontrolled props melalui <code>$bindable()</code> atau callback, <b>Error Boundary</b> bawaan lewat <code>&lt;svelte:boundary&gt;</code>, serta jalur migrasi terstruktur dari proyek legacy Svelte 4 ke Svelte 5.',
    'Di pelajaran ini kamu akan mempelajari perancangan Component API &amp; design system tokens, compound components, <code>&lt;svelte:boundary&gt;</code>, tabel lengkap migrasi Svelte 4 -> Svelte 5 beserta compatibility mode, cara membaca source code library Svelte, lalu membangun mini Design System.'
  ],
  objectives: [
    'Merancang Component API yang konsisten dengan komposisi snippet, restProps, dan controlled/uncontrolled pattern',
    'Membangun compound components (mis. Tabs + Tab + Panel) menggunakan Context API + Snippets',
    'Menangani runtime error di pohon komponen memakai <svelte:boundary> dan snippet failed',
    'Memetakan dan memigrasikan sintaks legacy Svelte 4 ke Svelte 5 Runes',
    'Memutuskan kapan fitur bawaan Svelte sudah memadai dan kapan perlu library eksternal'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Merancang Component API: Composition-First &amp; Controlled vs Uncontrolled</h3><p>Kesalahan desain komponen yang paling sering membuat API meledak adalah <b>prop explosion</b> — misalnya menambahkan <code>leftIcon</code>, <code>rightIcon</code>, <code>subtitle</code>, <code>badgeText</code>, <code>badgeColor</code> ke komponen <code>Card</code>. Dengan pendekatan <b>composition-first</b> memakai <code>children</code> dan <code>{#snippet}</code>, komponen induk bebas menyusun bagian dalam tanpa memaksa komponen anak menampung puluhan prop konfigurasi.</p><p>Sementara itu, untuk komponen stateful (seperti <code>Accordion</code> atau <code>Select</code>), tentukan pola kontrolnya:</p><ul><li><b>Uncontrolled</b> — komponen mengelola <code>$state</code> internalnya sendiri (cukup kirim <code>defaultOpen</code>).</li><li><b>Controlled / Hybrid</b> — pakai <code>$bindable()</code> atau sepasang <code>value</code> + <code>onValueChange</code> agar induk bisa mengendalikan state dari luar kapan pun dibutuhkan.</li></ul>'
    },
    {
      type: 'example',
      title: 'Compound Components: Tabs.svelte + TabList + TabPanel lewat Context',
      lang: 'html',
      output: false,
      code: `<!-- TabsRoot.svelte -->
<script lang="ts">
  import { setContext, type Snippet } from 'svelte';

  let { value = $bindable(''), children }: { value?: string; children: Snippet } = $props();

  setContext('TABS_CTX', {
    get active() { return value; },
    select(id: string) { value = id; }
  });
</script>
<div class="tabs-root">{@render children()}</div>

<!-- TabTrigger.svelte -->
<!--
<script lang="ts">
  import { getContext, type Snippet } from 'svelte';
  let { id, children }: { id: string; children: Snippet } = $props();
  const ctx = getContext<{ readonly active: string; select: (id: string) => void }>('TABS_CTX');
</script>
<button role="tab" aria-selected={ctx.active === id} onclick={() => ctx.select(id)}>
  {@render children()}
</button>
-->`,
      explain: [
        'Compound component memisahkan struktur tata letak (<code>TabsRoot</code>, <code>TabTrigger</code>, <code>TabPanel</code>) sehingga pemakai bisa menaruh ikon, pemisah, atau layout bebas di antaranya sambil berbagi state lewat Context.',
        'Karena <code>value</code> memakai <code>$bindable</code>, pengguna bisa menggunakannya baik secara controlled (<code>bind:value={tab}</code>) maupun uncontrolled!'
      ]
    },
    {
      type: 'text',
      html: '<h3>Error Boundary di Svelte 5: <code>&lt;svelte:boundary&gt;</code></h3><p>Mulai <b>Svelte 5.3+</b>, Svelte memiliki elemen spesial <code>&lt;svelte:boundary&gt;</code> untuk menangkap error runtime yang terjadi saat rendering atau di dalam <code>$effect</code> komponen anak — tanpa merobohkan seluruh aplikasi! Kamu dapat menyediakan snippet <code>failed(error, reset)</code> sebagai tampilan cadangan beserta tombol coba ulang, dan callback <code>onerror(error, reset)</code> untuk mengirim log ke layanan monitoring seperti Sentry.</p>'
    },
    {
      type: 'example',
      title: 'Mengisolasi kegagalan widget dengan <svelte:boundary>',
      lang: 'html',
      output: false,
      code: `<script>
  import WidgetGrafik from './WidgetGrafik.svelte';

  function laporError(error, reset) {
    console.error('Widget gagal dirender:', error);
    // Bisa kirim error ke Sentry / observability
  }
</script>

<svelte:boundary onerror={laporError}>
  <WidgetGrafik />

  {#snippet failed(error, reset)}
    <div class="error-card" role="alert">
      <p>Gagal memuat grafik: {error instanceof Error ? error.message : 'Kesalahan tak dikenal'}</p>
      <button onclick={reset}>Muat Ulang Widget</button>
    </div>
  {/snippet}
</svelte:boundary>`,
      explain: [
        '<code>&lt;svelte:boundary&gt;</code> hanya menangkap error saat rendering/efek sinkron di dalam batasnya — error di dalam event handler (<code>onclick</code>) atau fungsi <code>async</code> tetap ditangani dengan <code>try/catch</code> biasa.',
        'Memanggil <code>reset()</code> akan mencoba merender ulang isi boundary dari awal.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Migrasi Legacy Svelte 4 -> Svelte 5 &amp; Compatibility Mode</h3><p>Svelte 5 mendukung <b>compatibility mode</b>: komponen lama Svelte 4 tetap dapat dijalankan berdampingan dengan komponen Svelte 5 Runes dalam satu proyek selama proses migrasi bertahap! Compiler otomatis mendeteksi apakah sebuah file memakai mode runes atau mode legacy berdasarkan keberadaan rune di file tersebut (atau dapat dipaksa per file lewat <code>&lt;svelte:options runes={true} /&gt;</code>).</p><table class="vocab"><tr><th>Konsep</th><th>Svelte 4 (Legacy)</th><th>Svelte 5 (Runes)</th></tr><tr><td>State komponen</td><td><code>let count = 0;</code></td><td><code>let count = $state(0);</code></td></tr><tr><td>Nilai turunan</td><td><code>$: double = count * 2;</code></td><td><code>const double = $derived(count * 2);</code></td></tr><tr><td>Efek reaktif</td><td><code>$: { console.log(count); }</code></td><td><code>$effect(() =&gt; { console.log(count); });</code></td></tr><tr><td>Deklarasi props</td><td><code>export let title = "Hi";</code></td><td><code>let { title = "Hi" } = $props();</code></td></tr><tr><td>Event handler</td><td><code>on:click|preventDefault={fn}</code></td><td><code>onclick={(e) =&gt; { e.preventDefault(); fn(e); }}</code></td></tr><tr><td>Event anak -> induk</td><td><code>createEventDispatcher()</code></td><td>Callback prop: <code>onSave?.(data)</code></td></tr><tr><td>Komposisi konten</td><td><code>&lt;slot name="head" /&gt;</code></td><td><code>{@render head?.()}</code></td></tr><tr><td>Komponen dinamis</td><td><code>&lt;svelte:component this={Comp} /&gt;</code></td><td><code>&lt;Comp /&gt;</code> langsung</td></tr></table>'
    },
    {
      type: 'tip',
      title: 'Gunakan Tooling Resmi npx sv migrate svelte-5',
      text: 'Saat memigrasikan proyek lama, kamu bisa menjalankan <code>npx sv migrate svelte-5</code> untuk mengonversi sebagian besar sintaks legacy secara otomatis, lalu melakukan review manual terutama pada kasus <code>$:</code> yang rumit atau penggunaan <code>&lt;slot&gt;</code> berparameter.'
    },
    {
      type: 'text',
      html: '<h3>Membaca Source Code Library &amp; Mini-Project Tahap 13</h3><p>Luangkan waktu membaca kode sumber library Svelte 5 open-source (seperti <i>Bits UI</i> atau <i>Melt UI</i>) untuk melihat bagaimana para ahli memadukan <code>$state</code> di class, context, <code>$props()</code>, dan snippets tanpa ketergantungan berat. Ingat prinsip: pakai fitur bawaan Svelte selama cukup (form sederhana, transisi, modal dasar), dan gunakan library headless bila butuh aksesibilitas rumit seperti DatePicker, Combobox multi-select, atau Rich Text Editor.</p><p><b>Mini-Project Tahap 13:</b> Bangun <b>Design System Mini</b> berisi CSS design tokens (warna, spacing, radius di <code>tokens.css</code>), primitives (<code>Button</code>, <code>Badge</code>, <code>Card</code>), form controls (<code>Field</code>, <code>Switch</code>), overlay (<code>Dialog</code>), serta compound component <code>Tabs</code> yang dibungkus <code>&lt;svelte:boundary&gt;</code>.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Compound component', 'Sekelompok komponen kecil (Root, Trigger, Panel) yang bekerja bersama lewat Context API.'],
        ['Controlled vs Uncontrolled', 'Komponen yang state-nya dikendalikan induk via props vs dikelola internal oleh komponen itu sendiri.'],
        ['<svelte:boundary>', 'Elemen spesial Svelte 5 untuk menangkap error render/efek anak dan menampilkan fallback UI.'],
        ['Compatibility mode', 'Kemampuan Svelte 5 menjalankan file sintaks Svelte 4 berdampingan dengan file Runes selama migrasi.'],
        ['Design tokens', 'Variabel CSS terpusat (--color-primary, --radius-md, --space-2) untuk menjaga konsistensi design system.']
      ]
    }
  ],
  recap: [
    'Utamakan composition-first design memakai children dan {#snippet} daripada menambah puluhan prop konfigurasi.',
    'Compound components memadukan Context API + $bindable + Snippets untuk fleksibilitas maksimal.',
    '<svelte:boundary> menjaga agar kegagalan satu widget tidak meruntuhkan seluruh aplikasi.',
    'Pahami tabel migrasi Svelte 4 -> Svelte 5 agar mampu memelihara codebase lama maupun membangun arsitektur modern.'
  ]
});
