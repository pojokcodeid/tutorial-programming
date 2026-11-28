/* ============================================================
   Pelajaran Svelte — Tahap 6: Lifecycle, DOM, dan Actions
   ============================================================ */
'use strict';

window.SVELTE_LESSONS = window.SVELTE_LESSONS || [];

window.SVELTE_LESSONS.push({
  id: 'lifecycle-dom-actions',
  title: 'Lifecycle Component, Manipulasi DOM, tick(), dan Actions',
  chapter: 'Lifecycle & DOM',
  duration: '18 menit',
  intro: [
    'Komponen Svelte lahir (<i>mount</i>), memperbarui tampilannya saat state berubah, lalu dihancurkan (<i>destroy</i>) ketika tidak lagi dirender. Mengetahui kapan kode berjalan — terutama perbedaan antara eksekusi di server (SSR) dan di browser — mencegah error klasik seperti <code>window is not defined</code> atau kebocoran memori akibat listener yang lupa dibersihkan.',
    'Di Svelte 5, siklus hidup menjadi jauh lebih sederhana karena sebagian besar kebutuhan pasca-render ditangani oleh <code>$effect</code>. Namun fungsi klasik seperti <code>onMount</code>, <code>onDestroy</code>, <code>tick()</code>, serta <b>Svelte Actions</b> (<code>use:action</code>) tetap menjadi alat penting saat berintegrasi dengan DOM nyata atau library non-Svelte.',
    'Di pelajaran ini kamu akan memahami hubungan <code>onMount</code>/<code>onDestroy</code> dengan <code>$effect</code>, penggunaan <code>tick()</code>, keamanan <code>bind:this</code>, membuat reusable action seperti <code>clickOutside</code> dan tooltip lengkap dengan cleanup, serta membangun mini-project Modal Dialog dengan focus & keyboard handling.'
  ],
  objectives: [
    'Memahami fase lifecycle komponen Svelte 5 serta kapan kode hanya berjalan di browser',
    'Menggunakan onMount, onDestroy, $effect, dan tick() sesuai kasusnya',
    'Menggunakan bind:this dengan aman tanpa menyalahi pola deklaratif Svelte',
    'Membuat Svelte Action (use:nama) lengkap dengan update parameter dan cleanup destroy()',
    'Mencegah memory leak pada event listener dan timer serta membangun modal dialog accessible'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Lifecycle Komponen di Svelte 5</h3><p>Saat sebuah komponen dibuat, kode di dalam <code>&lt;script&gt;</code> dijalankan sekali. Svelte 5 tidak lagi memiliki hook <code>beforeUpdate</code> dan <code>afterUpdate</code> dari versi lama; sebagai gantinya, pembaruan DOM reaktif dilacak oleh <code>$effect.pre</code> (sebelum DOM berubah) dan <code>$effect</code> (sesudah DOM berubah).</p><ul><li><b><code>onMount(fn)</code></b> — berjalan sekali setelah komponen menempel di DOM browser. <b>Tidak pernah berjalan di server (SSR)</b>. Bila <code>fn</code> mengembalikan fungsi sinkron, fungsi itu dijalankan saat komponen unmount.</li><li><b><code>onDestroy(fn)</code></b> — berjalan tepat sebelum komponen dihancurkan (satu-satunya hook lifecycle yang juga bisa berjalan saat pembersihan SSR).</li><li><b><code>tick()</code></b> — mengembalikan Promise yang selesai setelah semua perubahan state tertunda selesai diterapkan ke DOM.</li></ul>'
    },
    {
      type: 'example',
      title: 'onMount, tick(), dan hubungan dengan $effect',
      lang: 'html',
      output: false,
      code: `<script>
  import { onMount, onDestroy, tick } from 'svelte';

  let modeEdit = $state(false);
  let inputEdit = $state();
  let pesan = $state('Memuat...');

  // onMount hanya berjalan di browser setelah DOM pertama siap
  onMount(() => {
    const onResize = () => console.log('Lebar:', window.innerWidth);
    window.addEventListener('resize', onResize);

    // Return cleanup sinkron (hati-hati: async onMount tidak menjalankan return cleanup!)
    return () => window.removeEventListener('resize', onResize);
  });

  onDestroy(() => {
    console.log('Komponen dibersihkan');
  });

  async function bukaEdit() {
    modeEdit = true;
    // Sebelum tick(), inputEdit masih undefined karena {#if modeEdit} belum masuk DOM
    await tick();
    inputEdit?.focus();
  }
</script>

<button onclick={bukaEdit}>Edit Judul</button>
{#if modeEdit}
  <input bind:this={inputEdit} value="Judul awal" />
{/if}`,
      explain: [
        'Menghindari <code>async () =&gt; { ... return cleanup; }</code> di <code>onMount</code> sangat penting: fungsi <code>async</code> mengembalikan <code>Promise</code>, bukan fungsi cleanup, sehingga cleanup tidak akan pernah dipanggil!',
        '<code>await tick()</code> menjamin Svelte sudah selesai menyisipkan <code>&lt;input&gt;</code> ke DOM sebelum <code>inputEdit.focus()</code> dipanggil.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Kapan Manipulasi DOM Perlu dan Kapan Dihindari?</h3><p>Jangan memakai <code>document.querySelector</code> atau memanipulasi teks/kelas elemen secara manual untuk hal yang sudah ditangani template Svelte (<code>{#if}</code>, <code>class:</code>, <code>{teks}</code>). Manipulasi DOM langsung via <code>bind:this</code> atau Action hanya diperlukan untuk:</p><ul><li>Memindahkan fokus keyboard (<code>.focus()</code>) dan mengukur posisi/dimensi DOM.</li><li>Mengintegrasikan library imperatif (Chart.js, peta Leaflet, editor kode, IntersectionObserver).</li><li>Memasang listener global seperti klik di luar elemen (<i>click outside</i>) atau tombol <code>Escape</code>.</li></ul><h3>Svelte Actions (<code>use:</code>) dan Pola Cleanup</h3><p><b>Action</b> adalah fungsi biasa yang dijalankan ketika sebuah elemen HTML dibuat di DOM. Ia menerima <code>(node, param)</code> dan dapat mengembalikan objek <code>{ update(newParam), destroy() }</code>. Pola ini sangat kuat untuk membungkus perilaku DOM reusable seperti <code>use:clickOutside</code> atau <code>use:tooltip</code> (di Svelte 5.29+, tersedia juga <code>{@attach ...}</code> yang terintegrasi dengan rune, namun <code>use:</code> masih didukung luas dan wajib dipahami).</p>'
    },
    {
      type: 'example',
      title: 'Action clickOutside dan tooltip dengan cleanup yang aman',
      lang: 'html',
      output: false,
      code: `<script>
  let menuTerbuka = $state(false);

  // Action reusable: menerima node DOM dan callback
  function clickOutside(node, callback) {
    function handlePointerDown(event) {
      if (!node.contains(event.target)) {
        callback?.();
      }
    }

    // Pakai capture=true agar tetap tertangkap walau anak memanggil stopPropagation
    document.addEventListener('pointerdown', handlePointerDown, true);

    return {
      update(newCallback) {
        callback = newCallback;
      },
      destroy() {
        document.removeEventListener('pointerdown', handlePointerDown, true);
      }
    };
  }
</script>

<button onclick={() => (menuTerbuka = !menuTerbuka)}>Toggle Menu</button>

{#if menuTerbuka}
  <div class="dropdown" use:clickOutside={() => (menuTerbuka = false)}>
    <p>Klik di luar kotak ini untuk menutup.</p>
  </div>
{/if}`,
      explain: [
        'Begitu <code>menuTerbuka</code> menjadi <code>false</code>, Svelte melepas elemen <code>&lt;div&gt;</code> dan otomatis memanggil <code>destroy()</code> sehingga listener di <code>document</code> ikut terhapus.',
        'Metode <code>update(newParam)</code> memastikan action tetap memakai parameter terbaru jika ekspresi di <code>use:action={param}</code> berubah.'
      ]
    },
    {
      type: 'warn',
      title: 'Cek Lingkungan Browser Sebelum Menyentuh window atau document',
      text: 'Kode di level atas <code>&lt;script&gt;</code> dapat dieksekusi di server jika nanti kamu memakai SSR/SvelteKit. Selalu letakkan akses <code>window</code>, <code>document</code>, atau <code>localStorage</code> di dalam <code>onMount</code>, <code>$effect</code>, event handler, atau di dalam action — semuanya dijamin hanya berjalan di browser.'
    },
    {
      type: 'text',
      html: '<h3>Mini-Project Tahap 6: Modal Dialog dengan Fokus, Keyboard, dan Cleanup</h3><p>Buat komponen <code>Modal.svelte</code> yang menerima <code>open</code> dan <code>onClose</code>. Saat <code>open</code> berubah menjadi <code>true</code>: simpan elemen yang sebelumnya fokus, pindahkan fokus ke dalam dialog memakai <code>tick()</code>, pasang listener tombol <code>Escape</code> dan aksi <code>use:clickOutside</code> pada kotak modal, lalu saat ditutup kembalikan fokus ke tombol pemicu awal dan pastikan seluruh listener bersih tanpa kebocoran.</p>'
    },
    {
      type: 'example',
      title: 'Referensi Mini-Project: Modal.svelte',
      lang: 'html',
      output: false,
      code: `<script>
  import { tick } from 'svelte';

  let { open = false, title = 'Dialog', onClose, children } = $props();
  let dialogEl = $state();

  $effect(() => {
    if (!open) return;

    const fokusSebelumnya = document.activeElement;
    tick().then(() => dialogEl?.focus());

    function onKeydown(e) {
      if (e.key === 'Escape') onClose?.();
    }
    window.addEventListener('keydown', onKeydown);

    return () => {
      window.removeEventListener('keydown', onKeydown);
      if (fokusSebelumnya instanceof HTMLElement) fokusSebelumnya.focus();
    };
  });
</script>

{#if open}
  <div class="backdrop" role="presentation" onclick={() => onClose?.()}>
    <!-- svelte-ignore a11y_click_events_have_key_events -->
    <div
      bind:this={dialogEl}
      class="modal"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      tabindex="-1"
      onclick={(e) => e.stopPropagation()}
    >
      <header>
        <h2>{title}</h2>
        <button onclick={() => onClose?.()} aria-label="Tutup modal">✕</button>
      </header>
      {@render children?.()}
    </div>
  </div>
{/if}`,
      explain: [
        'Menggunakan <code>$effect</code> dengan cleanup membuat manajemen fokus dan listener <code>Escape</code> otomatis aktif saat <code>open</code> bernilai <code>true</code> dan bersih saat <code>open</code> kembali <code>false</code>.',
        '<code>tabindex="-1"</code> memungkinkan elemen <code>&lt;div role="dialog"&gt;</code> menerima fokus programatik tanpa masuk ke urutan Tab normal.'
      ]
    },
    {
      type: 'vocab',
      items: [
        ['onMount', 'Hook yang berjalan sekali setelah komponen masuk ke DOM browser; aman untuk API browser.'],
        ['onDestroy', 'Hook yang dijalankan tepat sebelum komponen dihancurkan untuk membersihkan resource.'],
        ['tick()', 'Fungsi async yang menunggu seluruh perubahan DOM tertunda selesai diterapkan Svelte.'],
        ['Svelte Action (use:)', 'Fungsi yang menempel pada elemen DOM saat dibuat, mendukung update parameter dan destroy cleanup.'],
        ['Memory leak', 'Kebocoran memori akibat timer atau event listener yang tidak dilepas saat komponen unmount.'],
        ['Restore focus', 'Praktik mengembalikan fokus keyboard ke elemen pemicu awal setelah dialog/modal ditutup.']
      ]
    }
  ],
  recap: [
    'onMount dan $effect hanya berjalan di browser; gunakan untuk integrasi DOM, timer, dan listener eksternal.',
    'Selalu kembalikan fungsi cleanup sinkron (jangan async onMount) untuk melepas timer dan event listener.',
    'Gunakan await tick() ketika harus membaca atau memfokuskan elemen DOM tepat setelah state yang menampilkannya berubah.',
    'Svelte Actions (use:action) membungkus logika DOM seperti clickOutside atau tooltip dengan siklus update() dan destroy().'
  ]
});
