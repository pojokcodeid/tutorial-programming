/* ============================================================
   Pelajaran Svelte — Tahap 10: TypeScript dengan Svelte
   ============================================================ */
'use strict';

window.SVELTE_LESSONS = window.SVELTE_LESSONS || [];

window.SVELTE_LESSONS.push({
  id: 'typescript-svelte',
  title: 'TypeScript dengan Svelte: Props, Snippets, Generics & Context',
  chapter: 'TypeScript & Kualitas',
  duration: '20 menit',
  intro: [
    'Saat proyek Svelte bertumbuh melibatkan puluhan komponen, kesalahan paling mahal sering kali bukan logika rumit, melainkan salah ketik nama prop, mengirim <code>undefined</code> ke komponen yang mewajibkan string, atau lupa parameter saat memanggil snippet. <b>TypeScript</b> menangkap seluruh kesalahan ini langsung di editor sebelum kode sempat dijalankan.',
    'Svelte 5 dirancang sejak awal bersama TypeScript: tidak ada lagi boilerplate rumit untuk <code>$$Props</code> atau <code>$$Slots</code> seperti di Svelte 4. Tipe props cukup ditulis dengan <code>interface Props</code> pada <code>$props()</code>, konten snippet memiliki tipe bawaan <code>Snippet&lt;[Param]&gt;</code>, dan komponen generik cukup menambahkan atribut <code>generics="T"</code> pada tag <code>&lt;script&gt;</code>.',
    'Di pelajaran ini kamu akan mempelajari <code>&lt;script lang="ts"&gt;</code>, typing <code>$state</code>, <code>$derived</code>, <code>$props()</code>, callback &amp; DOM events, <code>Snippet</code>, Context API type-safe, komponen generik, type narrowing di template, lalu me-refactor mini-library ke TypeScript.'
  ],
  objectives: [
    'Mengaktifkan <script lang="ts"> dan memberi tipe eksplisit pada $state serta $derived',
    'Mendefinisikan tipe props, callback props, dan DOM event attributes dengan $props()',
    'Menulis tipe parameter untuk children dan named Snippet<[...]>',
    'Membuat helper Context API dan Class state .svelte.ts yang type-safe tanpa any',
    'Membangun generic component (<script lang="ts" generics="T">) dan memanfaatkan type narrowing di template'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3><code>&lt;script lang="ts"&gt;</code>, Typing <code>$state</code>, <code>$derived</code>, dan <code>$props()</code></h3><p>Tambahkan atribut <code>lang="ts"</code> pada tag <code>&lt;script&gt;</code> di file <code>.svelte</code>, dan gunakan ekstensi <code>.svelte.ts</code> untuk modul runes. TypeScript otomatis menyimpulkan tipe primitif seperti <code>let count = $state(0)</code> (<code>number</code>), namun untuk nilai yang awalnya kosong atau union (<code>User | null</code>), beri tipe generik eksplisit: <code>$state&lt;User | null&gt;(null)</code>.</p><p>Untuk elemen HTML pembungkus, manfaatkan tipe standar dari paket <code>svelte/elements</code> (seperti <code>HTMLButtonAttributes</code> atau <code>HTMLInputAttributes</code>) agar <code>...rest</code> tetap autocomplete lengkap!</p>'
    },
    {
      type: 'example',
      title: 'Button.svelte dan Input.svelte dengan TypeScript lengkap',
      lang: 'html',
      output: false,
      code: `<!-- src/lib/ui/Button.svelte -->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { HTMLButtonAttributes } from 'svelte/elements';

  interface Props extends HTMLButtonAttributes {
    variant?: 'primary' | 'secondary' | 'danger';
    loading?: boolean;
    children: Snippet;
  }

  let {
    variant = 'primary',
    loading = false,
    disabled,
    children,
    ...rest
  }: Props = $props();

  const isDisabled: boolean = $derived(Boolean(disabled || loading));
</script>

<button class="btn {variant}" disabled={isDisabled} {...rest}>
  {#if loading}Memuat...{:else}{@render children()}{/if}
</button>`,
      explain: [
        'Mewarisi <code>HTMLButtonAttributes</code> otomatis memberi dukungan penuh tipe untuk <code>onclick</code>, <code>type</code>, <code>aria-*</code>, dan atribut HTML tombol lainnya.',
        '<code>Snippet</code> diimpor dari <code>\'svelte\'</code>; jika snippet opsional, tulis <code>children?: Snippet</code> dan panggil dengan <code>{@render children?.()}</code>.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Typing Event Handler, Snippet Berparameter, dan Context</h3><ul><li><b>Event handler</b> — Di Svelte 5, prop event memiliki tipe persis seperti DOM, misalnya <code>onclick?: (e: MouseEvent) =&gt; void</code> atau <code>onSave?: (item: Item) =&gt; void</code> untuk callback bisnis.</li><li><b>Snippet berparameter</b> — Gunakan tuple di dalam <code>Snippet&lt;[TipeArg1, TipeArg2]&gt;</code>. Misalnya <code>row: Snippet&lt;[T, number]&gt;</code> berarti snippet <code>row</code> menerima item bertipe <code>T</code> dan index bertipe <code>number</code>.</li><li><b>Typing Context</b> — Bungkus <code>setContext</code>/<code>getContext</code> dengan tipe <code>InjectionKey</code> atau helper fungsi terpisah agar pemanggil langsung memperoleh return type yang akurat tanpa cast manual.</li></ul>'
    },
    {
      type: 'example',
      title: 'Generic Component DataList.svelte & Type Narrowing di Template',
      lang: 'html',
      output: false,
      code: `<!-- src/lib/ui/DataList.svelte -->
<script lang="ts" generics="T extends { id: string | number }">
  import type { Snippet } from 'svelte';

  interface Props {
    items: T[];
    selected: T | null;
    onSelect: (item: T) => void;
    itemView: Snippet<[T, boolean]>;
  }

  let { items, selected, onSelect, itemView }: Props = $props();
</script>

<ul>
  {#each items as item (item.id)}
    {@const active = selected?.id === item.id}
    <li>
      <button type="button" onclick={() => onSelect(item)}>
        {@render itemView(item, active)}
      </button>
    </li>
  {/each}
</ul>

<!-- Type narrowing otomatis di template -->
{#if selected}
  <!-- Di dalam blok #if ini, TypeScript tahu 'selected' pasti bertipe T (bukan null) -->
  <p>Terpilih ID: {selected.id}</p>
{:else}
  <p>Belum ada item terpilih.</p>
{/if}`,
      explain: [
        'Atribut <code>generics="T extends { id: string | number }"</code> membuat komponen <code>DataList</code> bisa dipakai untuk tipe data apa pun (<code>User</code>, <code>Product</code>, <code>Task</code>) sambil tetap menjamin setiap item memiliki <code>id</code>.',
        'Pada saat digunakan di parent, parameter di <code>{#snippet itemView(produk, aktif)}</code> otomatis terdeteksi sebagai tipe <code>Product</code> dan <code>boolean</code> tanpa perlu anotasi manual!'
      ]
    },
    {
      type: 'example',
      title: 'Helper Context yang type-safe (context.ts)',
      lang: 'ts',
      output: false,
      code: `// src/lib/context/create-typed-context.ts
import { getContext, hasContext, setContext } from 'svelte';

export function createTypedContext<T>(name: string) {
  const key = Symbol(name);

  return {
    provide(value: T): T {
      setContext(key, value);
      return value;
    },
    consume(): T {
      if (!hasContext(key)) {
        throw new Error('Context "' + name + '" belum disediakan oleh parent.');
      }
      return getContext<T>(key);
    }
  };
}`,
      explain: [
        'Helper kecil ini menghilangkan kebutuhan menulis <code>Symbol</code> berulang kali dan menjamin pemanggil <code>consume()</code> mendapat tipe <code>T</code> persis seperti yang diberikan saat <code>provide()</code>.'
      ]
    },
    {
      type: 'tip',
      title: 'Jalankan svelte-check secara Rutin di Terminal & CI',
      text: 'Menjalankan <code>npx tsc --noEmit</code> saja tidak memeriksa markup di dalam file <code>.svelte</code>. Gunakan <code>npx svelte-check --tsconfig ./tsconfig.json</code> untuk memvalidasi TypeScript di dalam script sekaligus seluruh ekspresi, props, dan snippet di template HTML!'
    },
    {
      type: 'text',
      html: '<h3>Mini-Project Tahap 10: Typed UI Component Library</h3><p>Refactor komponen mini-library dari Tahap 3 ke TypeScript (<code>&lt;script lang="ts"&gt;</code>): buat <code>Button.svelte</code>, <code>Input.svelte</code> (dengan tipe <code>value</code> yang jelas, misal mendukung generic atau string/number union), <code>Table.svelte</code> generik (<code>generics="T extends Record&lt;string, unknown&gt;"</code>) dengan kolom &amp; row snippet bertipe aman, serta <code>Modal.svelte</code>. Verifikasi nol error dengan <code>npx svelte-check</code>.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['svelte-check', 'CLI resmi Svelte untuk memeriksa error TypeScript dan warning aksesibilitas di dalam file .svelte.'],
        ['Snippet<[...]>', 'Tipe generik bawaan dari svelte untuk mendeklarasikan parameter yang diterima sebuah snippet.'],
        ['HTMLAttributes', 'Tipe dari svelte/elements agar komponen wrapper mewarisi seluruh atribut HTML standar elemen terkait.'],
        ['generics="T"', 'Atribut pada <script lang="ts"> untuk membuat komponen Svelte yang menerima tipe generik dari data yang dikirim.'],
        ['Type narrowing', 'Penyempitan tipe otomatis oleh TypeScript di dalam cabang {#if user} sehingga properti bisa diakses aman.']
      ]
    }
  ],
  recap: [
    'Gunakan <script lang="ts"> pada komponen dan ekstensi .svelte.ts pada modul runes.',
    'Manfaatkan interface Props bersama $props() serta tipe bawaan Snippet<[...]> dan svelte/elements.',
    'Atribut generics="T" memungkinkan pembuatan Table<T> atau List<T> yang type-safe untuk berbagai model data.',
    'Selalu jalankan npx svelte-check untuk memastikan tipe di script maupun markup HTML bebas dari any dan error.'
  ]
});
