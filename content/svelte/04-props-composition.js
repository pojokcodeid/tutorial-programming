/* ============================================================
   Pelajaran Svelte — Tahap 3: Props, Data Flow & Component Composition
   ============================================================ */
'use strict';

window.SVELTE_LESSONS = window.SVELTE_LESSONS || [];

window.SVELTE_LESSONS.push({
  id: 'props-composition',
  title: 'Props, Aliran Data, dan Snippets Composition',
  chapter: 'Komponen & Aliran Data',
  duration: '20 menit',
  intro: [
    'Aplikasi yang baik tidak ditulis dalam satu file <code>App.svelte</code> raksasa, melainkan dipecah menjadi komponen-komponen kecil yang bisa dipakai ulang seperti <code>Button</code>, <code>Card</code>, <code>Badge</code>, dan <code>Modal</code>. Untuk membuat komponen saling berbicara dengan rapi, kita perlu memahami aturan main aliran data.',
    'Svelte 5 mengubah cara komponen menerima properti dan konten anak secara besar-besaran: <code>export let</code> digantikan oleh rune <code>$props()</code>, komunikasi child-ke-parent disederhanakan memakai <b>callback props</b>, dan sistem <code>&lt;slot&gt;</code> lama digantikan oleh <b>Snippets</b> (<code>{#snippet}</code> + <code>{@render}</code>) yang jauh lebih fleksibel dan mudah di-type dengan TypeScript.',
    'Di pelajaran ini kamu akan mempelajari cara kerja <code>$props()</code>, jebakan destructuring pada props reaktif, callback props vs <code>bind:</code>, komposisi lewat <code>children</code> dan snippets berparameter, serta membangun mini-library komponen UI.'
  ],
  objectives: [
    'Mendeklarasikan props beserta nilai default dan rest props menggunakan $props()',
    'Memahami reaktivitas props saat destructuring dan meneruskannya ke state/derived',
    'Mengirim data dari parent ke child dan sebaliknya melalui callback props maupun bind:',
    'Menggunakan children snippet dan {#snippet} berparameter dengan {@render}',
    'Memilih pola komunikasi yang tepat antara props, callback, binding, dan snippet'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3><code>$props()</code>, Nilai Default, dan Rest Props</h3><p>Di Svelte 5, semua atribut yang dikirim komponen induk diterima lewat satu rune: <code>$props()</code>. Kamu bisa langsung melakukan destructuring sekaligus memberi nilai default JavaScript standar, menampung sisa atribut HTML (seperti <code>class</code>, <code>disabled</code>, <code>aria-label</code>) dengan <code>...rest</code>, atau mengganti nama prop yang bentrok dengan kata kunci JS (seperti <code>class: className</code>).</p>'
    },
    {
      type: 'example',
      title: 'Komponen Button.svelte dengan $props(), default value, dan rest props',
      lang: 'html',
      output: false,
      code: `<!-- src/lib/Button.svelte -->
<script>
  let {
    variant = 'primary',
    size = 'md',
    class: extraClass = '',
    children,
    ...rest
  } = $props();
</script>

<button class="btn {variant} {size} {extraClass}" {...rest}>
  {@render children?.()}
</button>

<style>
  .btn { border: 0; border-radius: 8px; cursor: pointer; font-weight: 600; }
  .primary { background: #ff3e00; color: #fff; }
  .secondary { background: #e2e8f0; color: #0f172a; }
  .md { padding: 8px 14px; font-size: 14px; }
  .lg { padding: 12px 18px; font-size: 16px; }
</style>`,
      explain: [
        'Memakai <code>...rest</code> dan <code>{...rest}</code> pada <code>&lt;button&gt;</code> membuat komponenmu otomatis mendukung <code>onclick</code>, <code>disabled</code>, <code>type="submit"</code>, dan atribut aksesibilitas tanpa harus mendeklarasikannya satu per satu.',
        '<code>{@render children?.()}</code> merender konten apa pun yang diselipkan di antara tag pembuka dan penutup <code>&lt;Button&gt;...&lt;/Button&gt;</code> secara aman (tidak error jika kosong karena memakai <code>?.()</code>).'
      ]
    },
    {
      type: 'warn',
      title: 'Jebakan Reaktivitas Saat Destructuring Props',
      text: 'Di Svelte 5, hasil destructuring <code>let { nilai } = $props()</code> <b>tetap reaktif</b> saat dibaca langsung di template atau di dalam <code>$derived(() =&gt; nilai * 2)</code> karena compiler mengubahnya menjadi akses getter. Namun jika kamu menulis <code>let salinan = nilai;</code> atau <code>let lokal = $state(nilai);</code>, link reaktif ke induk terputus dan hanya mengambil nilai awal saja! Gunakan <code>$derived</code> bila ingin turunan yang selalu ikut berubah.'
    },
    {
      type: 'text',
      html: '<h3>Aliran Data: Parent -> Child dan Child -> Parent</h3><p>Aliran data default di Svelte adalah <b>satu arah ke bawah</b> (<i>one-way data flow</i>): induk mengirim data lewat props, anak memberitahu induk saat ada aksi lewat <b>callback props</b> (misalnya <code>onHapus(id)</code>). Jika anak memang bertugas menyunting state milik induk secara dua arah (seperti komponen <code>Input</code> kustom), barulah pakai <code>$bindable()</code> di anak dan <code>bind:value</code> di induk.</p>'
    },
    {
      type: 'example',
      title: 'Callback props (child -> parent) vs $bindable()',
      lang: 'html',
      output: false,
      code: `<!-- src/lib/ItemRow.svelte (pola callback props) -->
<script>
  let { item, onToggle, onHapus } = $props();
</script>

<li>
  <label>
    <input type="checkbox" checked={item.selesai} onchange={() => onToggle(item.id)} />
    <span>{item.nama}</span>
  </label>
  <button onclick={() => onHapus(item.id)}>Hapus</button>
</li>

<!-- Pemakaian di Parent.svelte -->
<!-- <ItemRow {item} onToggle={toggleItem} onHapus={hapusItem} /> -->`,
      explain: [
        'Di Svelte 5, tidak perlu lagi <code>createEventDispatcher()</code> seperti di Svelte 4; cukup kirim function biasa lewat props (<code>onToggle</code>, <code>onHapus</code>).',
        'Dengan callback props, komponen induk memegang kendali penuh atas kapan dan bagaimana state miliknya berubah.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Snippets: <code>{#snippet}</code> dan <code>{@render}</code></h3><p>Pada Svelte 4, konten yang disisipkan dari induk memakai <code>&lt;slot&gt;</code> dan <code>let:item</code>. Svelte 5 menggantinya dengan <b>Snippets</b> — potongan markup yang bisa didefinisikan di mana saja, menerima parameter seperti fungsi, dan dikirim sebagai props ke komponen lain!</p><ul><li>Markup yang ditulis langsung di dalam tag komponen otomatis menjadi prop bernama <code>children</code>.</li><li>Snippet bernama yang didefinisikan di dalam tag komponen otomatis diteruskan sebagai prop dengan nama yang sama (misalnya <code>{#snippet header()}...{/snippet}</code> menjadi prop <code>header</code>).</li></ul>'
    },
    {
      type: 'example',
      title: 'Komponen DataTable.svelte dengan snippet berparameter',
      lang: 'html',
      output: false,
      code: `<!-- src/lib/DataTable.svelte -->
<script>
  let { items, row, empty } = $props();
</script>

<table class="tabel">
  <tbody>
    {#each items as item, idx (item.id)}
      <tr>
        {@render row(item, idx)}
      </tr>
    {:else}
      <tr>
        <td colspan="3">
          {#if empty}
            {@render empty()}
          {:else}
            Data kosong.
          {/if}
        </td>
      </tr>
    {/each}
  </tbody>
</table>

<!-- Pemakaian di App.svelte -->
<!--
<DataTable items={pengguna}>
  {#snippet row(user, index)}
    <td>{index + 1}</td>
    <td>{user.nama}</td>
    <td><span class="badge">{user.peran}</span></td>
  {/snippet}
</DataTable>
-->`,
      explain: [
        '<code>{#snippet row(user, index)}</code> di dalam <code>&lt;DataTable&gt;</code> otomatis menjadi prop <code>row</code> milik <code>DataTable</code>.',
        'Induk memegang kendali penuh atas tampilan tiap sel tabel, sementara <code>DataTable</code> mengurus perulangan, key, dan kondisi kosong.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Memilih Props, Callback, Binding, atau Snippet?</h3><table class="vocab"><tr><th>Kebutuhan</th><th>Pola Terbaik</th><th>Contoh</th></tr><tr><td>Mengirim data/konfigurasi ke anak</td><td>Props biasa</td><td><code>&lt;Badge warna="hijau" /&gt;</code></td></tr><tr><td>Anak melapor aksi/perubahan ke induk</td><td>Callback props</td><td><code>&lt;Modal onClose={tutup} /&gt;</code></td></tr><tr><td>Sinkronisasi nilai input kustom</td><td><code>$bindable()</code> + <code>bind:</code></td><td><code>&lt;TextInput bind:value={nama} /&gt;</code></td></tr><tr><td>Mengustomisasi struktur markup anak</td><td><code>children</code> / <code>{#snippet}</code></td><td><code>&lt;Card&gt;{#snippet footer()}...{/snippet}&lt;/Card&gt;</code></td></tr></table><h3>Mini-Project Tahap 3: UI Component Mini-Library</h3><p>Buat folder <code>src/lib/ui/</code> yang berisi enam komponen reusable: <code>Button.svelte</code>, <code>Input.svelte</code> (dengan <code>$bindable()</code>), <code>Card.svelte</code> (dengan snippet <code>header</code>, <code>children</code>, <code>footer</code>), <code>Badge.svelte</code>, <code>Alert.svelte</code>, dan <code>Modal.svelte</code> (dengan prop <code>open</code> dan <code>onClose</code>). Lalu tampilkan seluruh komponen tersebut dalam satu halaman demo di <code>App.svelte</code>.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['$props()', 'Rune Svelte 5 untuk membaca seluruh properti yang diteruskan dari komponen induk.'],
        ['Rest props (...rest)', 'Mengumpulkan sisa props yang tidak di-destructure agar bisa di-spread ke elemen HTML dalam.'],
        ['Callback prop', 'Fungsi yang dikirim lewat props agar komponen anak dapat memicu aksi di komponen induk.'],
        ['$bindable()', 'Rune pada default prop agar prop tersebut boleh diikat dua arah memakai bind: dari induk.'],
        ['{#snippet}', 'Blok template reusable yang bisa menerima parameter dan diteruskan sebagai prop.'],
        ['{@render}', 'Tag template untuk mengeksekusi dan menampilkan sebuah snippet (atau children).'],
        ['<slot> (legacy)', 'Mekanisme komposisi lama Svelte 3/4 yang kini digantikan oleh children & snippets.']
      ]
    }
  ],
  recap: [
    'Gunakan $props() untuk menerima props, memberi nilai default, dan meneruskan ...rest props ke elemen HTML.',
    'Hindari menyalin prop ke variabel biasa atau $state jika ingin nilainya tetap mengikuti perubahan dari induk.',
    'Utamakan one-way data flow (props + callback props); pakai $bindable() hanya bila two-way binding benar-benar memudahkan.',
    'Snippets ({#snippet} & {@render}) membuat component composition fleksibel dan mampu menerima parameter dari anak.'
  ]
});
