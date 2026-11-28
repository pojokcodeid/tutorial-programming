/* ============================================================
   Pelajaran Svelte — Tahap 12: Accessibility & Performance
   ============================================================ */
'use strict';

window.SVELTE_LESSONS = window.SVELTE_LESSONS || [];

window.SVELTE_LESSONS.push({
  id: 'accessibility-performance',
  title: 'Accessibility (A11y) Compiler Warnings & Optimasi Performa',
  chapter: 'Kualitas & Produksi',
  duration: '20 menit',
  intro: [
    'Salah satu ciri khas Svelte dibanding framework lain adalah memiliki <b>pemeriksa aksesibilitas (a11y) bawaan langsung di dalam compiler</b>. Bila kamu menaruh <code>onclick</code> di atas <code>&lt;div&gt;</code> tanpa dukungan keyboard, atau membuat <code>&lt;img&gt;</code> tanpa <code>alt</code>, Svelte langsung mengingatkanmu saat build maupun di editor.',
    'Di sisi lain, performa Svelte memang sudah sangat cepat karena tanpa Virtual DOM, tetapi pola penggunaan state yang kurang tepat tetap bisa memperlambat aplikasi — seperti memakai indeks array sebagai key pada list besar yang sering di-filter, membungkus puluhan ribu baris dengan deep Proxy <code>$state</code> padahal cukup <code>$state.raw</code>, atau menumpuk <code>$effect</code> yang memicu render berantai.',
    'Di pelajaran ini kamu akan mempelajari cara memperbaiki peringatan a11y Svelte secara benar, navigasi keyboard &amp; focus management, ARIA yang tepat guna, dukungan <code>prefers-reduced-motion</code>, teknik optimasi list &amp; reactivity, serta praktik profiling sebelum optimasi.'
  ],
  objectives: [
    'Memahami dan memperbaiki peringatan a11y bawaan compiler Svelte tanpa asal memakai svelte-ignore',
    'Menerapkan semantic HTML, navigasi keyboard, manajemen fokus, dan ARIA yang tepat guna',
    'Mendukung preferensi prefers-reduced-motion pada CSS maupun Svelte transition/animate',
    'Mengoptimasi rendering list besar dan menghindari $state/$effect yang berlebihan',
    'Melakukan profiling dengan DevTools sebelum mengambil keputusan optimasi'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Compiler A11y Warnings &amp; Semantic HTML</h3><p>Aturan emas pertama aksesibilitas web (dan alasan di balik mayoritas peringatan Svelte) adalah: <b>gunakan elemen HTML semantik bawaan sebelum menambahkan atribut ARIA</b>. Sebuah <code>&lt;button&gt;</code> sudah otomatis bisa difokuskan dengan <code>Tab</code>, ditekan dengan <code>Enter</code> maupun <code>Space</code>, dan dikenali screen reader — jauh lebih baik daripada <code>&lt;div onclick={...} role="button" tabindex="0"&gt;</code>.</p><table class="vocab"><tr><th>Peringatan Svelte</th><th>Penyebab Umum</th><th>Perbaikan Tepat</th></tr><tr><td><code>a11y_click_events_have_key_events</code></td><td><code>onclick</code> dipasang pada <code>&lt;div&gt;</code>/<code>&lt;span&gt;</code></td><td>Ganti elemennya menjadi <code>&lt;button type="button"&gt;</code> atau <code>&lt;a href&gt;</code></td></tr><tr><td><code>a11y_label_has_associated_control</code></td><td><code>&lt;label&gt;</code> tidak terhubung ke input</td><td>Pasangkan <code>for="id"</code> dengan <code>id</code> input atau bungkus input di dalam <code>&lt;label&gt;</code></td></tr><tr><td><code>a11y_missing_attribute</code></td><td><code>&lt;img&gt;</code> tanpa <code>alt</code></td><td>Isi deskripsi bermakna, atau <code>alt=""</code> bila murni dekoratif</td></tr><tr><td><code>a11y_autofocus</code></td><td>Memakai atribut HTML <code>autofocus</code></td><td>Hindari mencuri fokus paksa saat load; pakai fokus terarah pada aksi user (mis. buka modal)</td></tr></table>'
    },
    {
      type: 'text',
      html: '<h3>Keyboard Navigation, ARIA Secukupnya, &amp; Reduced Motion</h3><p>Komponen interaktif seperti <b>Tabs</b>, <b>Dropdown</b>, dan <b>Modal</b> wajib dapat dioperasikan 100% tanpa mouse:</p><ul><li><b>Dropdown / Accordion</b> — Tombol pemicu memakai <code>aria-expanded={open}</code> dan <code>aria-controls={panelId}</code>, menutup saat <code>Escape</code>.</li><li><b>Tabs</b> — Gunakan <code>role="tablist"</code>, <code>role="tab"</code> dengan <code>aria-selected</code>, <code>role="tabpanel"</code>, serta navigasi panah kiri/kanan (<code>ArrowLeft</code>/<code>ArrowRight</code>).</li><li><b>Live Announcements</b> — Gunakan <code>aria-live="polite"</code> pada wadah toast atau status filter agar screen reader membacakan pembaruan secara sopan.</li><li><b>Reduced Motion</b> — Sebagian pengguna mengalami pusing akibat animasi meluncur/zoom. Hormati preferensi sistem <code>prefers-reduced-motion: reduce</code> dengan mematikan animasi CSS dan mengatur durasi transisi Svelte menjadi <code>0</code>.</li></ul>'
    },
    {
      type: 'example',
      title: 'Helper prefersReducedMotion & Tabs keyboard-accessible',
      lang: 'html',
      output: false,
      code: `<script>
  import { MediaQuery } from 'svelte/reactivity';
  import { fly } from 'svelte/transition';

  // Svelte 5 menyediakan MediaQuery reaktif di svelte/reactivity!
  const reducedMotion = new MediaQuery('(prefers-reduced-motion: reduce)');

  const tabs = ['Ringkasan', 'Aktivitas', 'Pengaturan'];
  let active = $state(0);

  function onTabKeydown(e, index) {
    if (e.key === 'ArrowRight') active = (index + 1) % tabs.length;
    if (e.key === 'ArrowLeft') active = (index - 1 + tabs.length) % tabs.length;
  }
</script>

<div role="tablist" aria-label="Menu Profil">
  {#each tabs as label, i (label)}
    <button
      role="tab"
      aria-selected={active === i}
      tabindex={active === i ? 0 : -1}
      onclick={() => (active = i)}
      onkeydown={(e) => onTabKeydown(e, i)}
    >
      {label}
    </button>
  {/each}
</div>

{#key active}
  <div
    role="tabpanel"
    in:fly={{ y: reducedMotion.current ? 0 : 12, duration: reducedMotion.current ? 0 : 180 }}
  >
    Konten tab: {tabs[active]}
  </div>
{/key}`,
      explain: [
        '<code>MediaQuery</code> dari <code>svelte/reactivity</code> (Svelte 5.7+) otomatis memantau media query browser tanpa perlu menulis listener <code>matchMedia</code> manual.',
        'Pola <i>roving tabindex</i> (<code>tabindex={active === i ? 0 : -1}</code>) membuat pengguna cukup menekan <code>Tab</code> sekali untuk masuk ke tablist lalu berpindah antar tab dengan tombol panah.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Performa Svelte 5: List Besar, Key Tepat, &amp; Profiling</h3><p>Jangan menebak bagian mana yang lambat — selalu ukur dulu memakai tab <b>Performance</b> di Chrome DevTools (rekam interaksi, cari <i>Long Tasks</i> &gt; 50ms) dan ekstensi <b>Svelte DevTools</b>. Saat masalah performa nyata ditemukan pada UI Svelte, cek empat titik berikut:</p><ol><li><b>Key pada <code>{#each}</code></b> — Selalu gunakan ID unik yang stabil <code>(item.id)</code>, bukan indeks <code>(i)</code>, agar Svelte memindahkan node alih-alih menghancurkan/mengisi ulang ribuan baris.</li><li><b><code>$state.raw</code> untuk data besar read-only</b> — Jika memuat 10.000 baris log atau titik koordinat peta yang hanya diganti seluruhnya saat fetch baru, <code>$state.raw</code> menghilangkan overhead pembungkusan Proxy rekursif.</li><li><b>Hindari state dan <code>$effect</code> yang tidak perlu</b> — Setiap <code>$effect</code> berjalan setelah DOM update dan dapat memicu re-render kedua bila mengubah state lagi.</li><li><b>Virtualisasi / Paginasi</b> — Browser tetap melambat jika merender 20.000 node DOM sekaligus berapa pun cepat framework-nya; gunakan paginasi atau <i>virtual list</i> (hanya merender item yang terlihat di viewport).</li></ol>'
    },
    {
      type: 'warn',
      title: 'Jangan Asal Menambah svelte-ignore untuk Membungkam Peringatan A11y',
      text: 'Komentar <code>&lt;!-- svelte-ignore a11y_... --&gt;</code> hanya boleh dipakai bila kamu sudah mengimplementasikan penanganan keyboard dan ARIA alternatif secara sadar (misalnya backdrop modal yang memang hanya pelengkap tombol Tutup). Mengabaikan semua warning membuat aplikasi tidak bisa diakses pengguna keyboard dan pembaca layar.'
    },
    {
      type: 'text',
      html: '<h3>Mini-Project Tahap 12: Audit &amp; Refactor Dashboard Accessible</h3><p>Buka kembali Dashboard UI dari Tahap 8. Lakukan audit menggunakan keyboard saja (cabut atau jangan sentuh mouse selama 2 menit!): pastikan seluruh menu, tabs, dropdown, modal, dan form bisa dioperasikan dengan <code>Tab</code>, <code>Enter</code>, <code>Space</code>, <code>Escape</code>, dan panah; perbaiki seluruh warning <code>svelte-check</code>; tambahkan dukungan <code>prefers-reduced-motion</code>; dan uji performa render daftar 2.000 item memakai <code>$state.raw</code> + paginasi/filtering.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Semantic HTML', 'Menggunakan tag HTML sesuai maknanya (<button>, <nav>, <main>) sehingga aksesibilitas dan keyboard bekerja bawaan.'],
        ['Roving tabindex', 'Teknik mengatur fokus grup kontrol (mis. tablist) agar hanya item aktif yang tabindex="0" dan sisanya "-1".'],
        ['aria-live', 'Atribut ARIA (polite/assertive) agar screen reader mengumumkan perubahan teks dinamis seperti toast atau hasil filter.'],
        ['prefers-reduced-motion', 'Media query sistem operasi yang menandakan pengguna memilih antarmuka minim animasi gerak.'],
        ['MediaQuery (svelte/reactivity)', 'Class reaktif bawaan Svelte 5 untuk memantau kondisi CSS media query via .current.'],
        ['Virtual list', 'Teknik hanya merender baris yang tampak di layar saat menangani ribuan hingga puluhan ribu item daftar.']
      ]
    }
  ],
  recap: [
    'Perbaiki a11y warnings dari compiler Svelte dengan semantic HTML (<button>, <label for>, <img alt>) terlebih dahulu.',
    'Pastikan komponen interaktif (Tabs, Modal, Dropdown) mendukung keyboard penuh dan mengembalikan fokus dengan rapi.',
    'Hormati prefers-reduced-motion lewat MediaQuery dari svelte/reactivity atau CSS media query.',
    'Optimasi list besar menggunakan key stabil (item.id), $state.raw, paginasi/virtualisasi, dan ukur bottleneck lewat DevTools sebelum optimasi.'
  ]
});
