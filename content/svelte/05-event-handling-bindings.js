/* ============================================================
   Pelajaran Svelte — Tahap 4: Event Handling & Bindings
   ============================================================ */
'use strict';

window.SVELTE_LESSONS = window.SVELTE_LESSONS || [];

window.SVELTE_LESSONS.push({
  id: 'event-handling-bindings',
  title: 'Event Handling Modern & Bindings Dua Arah',
  chapter: 'Interaksi & Form',
  duration: '18 menit',
  intro: [
    'Salah satu perubahan paling menyegarkan di Svelte 5 adalah cara menangani event DOM. Jika Svelte 4 memakai directive khusus <code>on:click|preventDefault</code>, Svelte 5 kembali ke atribut DOM standar seperti <code>onclick</code>, <code>oninput</code>, dan <code>onkeydown</code>. Keuntungannya langsung terasa: event handler kini hanyalah prop biasa yang bisa di-spread dengan <code>{...rest}</code> dan mudah diberi tipe TypeScript.',
    'Selain event, Svelte terkenal dengan direktif <code>bind:</code> yang menyinkronkan nilai elemen atau komponen langsung ke variabel state tanpa boilerplate berulang. Mulai dari <code>bind:value</code>, <code>bind:checked</code>, <code>bind:group</code>, hingga <code>bind:this</code> dan binding dimensi elemen, semuanya tersedia secara native.',
    'Di pelajaran ini kamu akan mempelajari event handling Svelte 5, event object & bubbling, event delegation konseptual, seluruh variasi <code>bind:</code> (termasuk function binding baru di Svelte 5), serta membangun mini-project form interaktif dengan preview data langsung.'
  ],
  objectives: [
    'Menggunakan event attributes Svelte 5 (onclick, oninput, onsubmit) baik inline maupun function',
    'Mengelola event bubbling, stopPropagation, dan preventDefault di dalam handler',
    'Membedakan sintaks event Svelte 5 dengan sintaks legacy on:',
    'Menerapkan bind:value, bind:checked, bind:group, bind:this, serta binding ukuran/scroll',
    'Memahami batasan bind: dan cara menggunakan $bindable() maupun function binding'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Event Attributes Svelte 5 vs Legacy <code>on:</code></h3><p>Di Svelte 5, event ditulis dengan nama huruf kecil semua seperti HTML standar: <code>onclick={handler}</code>, <code>oninput={handler}</code>, <code>onkeydown={handler}</code>. Modifier lama seperti <code>|preventDefault</code> atau <code>|stopPropagation</code> dihapus agar perilaku JavaScript eksplisit: cukup panggil <code>e.preventDefault()</code> atau <code>e.stopPropagation()</code> di dalam fungsi handler.</p><p>Menariknya lagi, compiler Svelte 5 otomatis menerapkan <b>event delegation</b> untuk event umum seperti <code>click</code> dan <code>input</code>: ia memasang satu listener di root aplikasi alih-alih ribuan listener di setiap elemen daftar, sehingga penggunaan memori tetap hemat.</p>'
    },
    {
      type: 'example',
      title: 'Event handler, bubbling, preventDefault, dan stopPropagation',
      lang: 'html',
      output: false,
      code: `<script>
  let catatan = $state('');

  function handleKlikKartu() {
    console.log('Kartu diklik (event bubbling)');
  }

  function handleKlikFavorit(e) {
    // Mencegah klik tombol memicu handleKlikKartu pada parent
    e.stopPropagation();
    console.log('Favorit ditandai:', e.currentTarget.dataset.id);
  }

  function handleSubmit(e) {
    e.preventDefault();
    console.log('Kirim:', catatan);
  }
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div class="kartu" onclick={handleKlikKartu}>
  <p>Klik kartu atau tombol di dalamnya:</p>
  <button data-id="p-01" onclick={handleKlikFavorit}>Favorit</button>
</div>

<form onsubmit={handleSubmit}>
  <input bind:value={catatan} placeholder="Tulis catatan..." />
  <button type="submit">Simpan</button>
</form>`,
      explain: [
        '<code>e.currentTarget</code> menunjuk elemen tempat handler terpasang (<code>&lt;button&gt;</code>), sedangkan <code>e.target</code> menunjuk elemen paling dalam yang diklik.',
        'Pada Svelte 4, kode serupa ditulis <code>on:click|stopPropagation={...}</code> dan <code>on:submit|preventDefault={...}</code>. Mengenali keduanya membantu saat membaca proyek lama.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Bindings: <code>bind:value</code>, <code>bind:checked</code>, <code>bind:group</code>, dan <code>bind:this</code></h3><p>Secara default, prop mengalir satu arah dari state ke DOM. Dengan direktif <code>bind:</code>, perubahan dari DOM (ketikan pengguna, centang checkbox, ukuran elemen) otomatis ditulis balik ke <code>$state</code>:</p><ul><li><code>bind:value</code> — bekerja pada <code>&lt;input&gt;</code>, <code>&lt;textarea&gt;</code>, dan <code>&lt;select&gt;</code>. Khusus <code>type="number"</code> dan <code>type="range"</code>, Svelte otomatis mengonversi nilainya menjadi <code>number</code>, bukan string!</li><li><code>bind:checked</code> — mengikat boolean ke kotak centang tunggal.</li><li><code>bind:group</code> — mengelompokkan beberapa radio button (nilai tunggal) atau beberapa checkbox (array nilai terpilih).</li><li><code>bind:this</code> — menyimpan referensi langsung ke elemen DOM atau instance komponen setelah terpasang.</li><li><code>bind:clientWidth</code> / <code>bind:clientHeight</code> / <code>bind:scrollY</code> — membaca ukuran elemen atau posisi scroll pada <code>&lt;svelte:window&gt;</code>.</li></ul>'
    },
    {
      type: 'example',
      title: 'Berbagai binding: input, checkbox, group, dimensi, dan bind:this',
      lang: 'html',
      output: false,
      code: `<script>
  let nama = $state('');
  let setuju = $state(false);
  let paket = $state('pro');
  let minat = $state(['svelte']);
  let lebarKotak = $state(0);
  let inputRef = $state();
  let scrollY = $state(0);
</script>

<svelte:window bind:scrollY />

<input bind:this={inputRef} bind:value={nama} placeholder="Nama lengkap" />
<button onclick={() => inputRef?.focus()}>Fokus ke Input</button>

<label><input type="checkbox" bind:checked={setuju} /> Setuju S&amp;K</label>

<div>
  <label><input type="radio" bind:group={paket} value="free" /> Free</label>
  <label><input type="radio" bind:group={paket} value="pro" /> Pro</label>
</div>

<div>
  <label><input type="checkbox" bind:group={minat} value="svelte" /> Svelte</label>
  <label><input type="checkbox" bind:group={minat} value="ts" /> TypeScript</label>
</div>

<div class="ukur" bind:clientWidth={lebarKotak}>
  Lebar elemen ini: {lebarKotak}px · Scroll halaman: {scrollY}px
</div>`,
      explain: [
        '<code>bind:this={inputRef}</code> baru terisi setelah komponen di-mount; gunakan optional chaining <code>inputRef?.focus()</code> agar aman.',
        '<code>&lt;svelte:window bind:scrollY /&gt;</code> adalah elemen spesial Svelte untuk mengikat event atau properti objek <code>window</code> secara deklaratif.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Binding Component Props &amp; Function Bindings</h3><p>Untuk melakukan <code>bind:nilai={stateInduk}</code> pada komponen buatan sendiri, komponen anak harus menandai prop tersebut dengan <code>$bindable()</code>. Selain itu, Svelte 5 juga memperkenalkan <b>function binding</b> (<code>bind:value={get, set}</code>) yang sangat berguna bila kamu ingin melakukan validasi atau transformasi (misalnya mengubah huruf menjadi kapital) saat nilai diikat.</p>'
    },
    {
      type: 'example',
      title: '$bindable() dan function binding (get, set)',
      lang: 'html',
      output: false,
      code: `<!-- Child: SearchBox.svelte -->
<script>
  let { query = $bindable('') } = $props();
</script>
<input bind:value={query} placeholder="Cari..." />

<!-- Parent: membatasi/menormalisasi input lewat function binding -->
<!--
<script>
  let kode = $state('SVELTE');
</script>
<input
  bind:value={
    () => kode,
    (v) => (kode = v.toUpperCase().trim())
  }
/>
-->`,
      explain: [
        'Jika induk tidak memakai <code>bind:query</code> dan hanya mengirim <code>query="abc"</code>, komponen anak tetap bekerja dengan baik.',
        'Jangan mengikat <code>bind:</code> ke nilai <code>$derived</code> read-only karena Svelte akan menolak menulis ke konstanta turunan (kecuali memakai function binding yang mengarahkan write ke state sumbernya).'
      ]
    },
    {
      type: 'tip',
      title: 'Kapan Pakai oninput vs bind:value?',
      text: 'Untuk input biasa yang langsung disimpan apa adanya, <code>bind:value</code> adalah yang paling bersih. Jika kamu butuh memfilter karakter, mem-format mata uang, atau memicu debounce API setiap kali mengetik, gunakan kombinasi <code>value={teks}</code> + <code>oninput</code> atau function binding.'
    },
    {
      type: 'text',
      html: '<h3>Mini-Project Tahap 4: Form Interaktif dengan Preview Langsung</h3><p>Buat kartu profil/tiket acara interaktif yang memiliki input teks nama peserta, angka jumlah tiket (<code>type="number"</code>), radio pilihan kelas (Reguler/VIP), beberapa checkbox fasilitas tambahan (<code>bind:group</code>), serta checkbox persetujuan. Di sebelah kanan, tampilkan ringkasan kartu tiket secara langsung yang otomatis berubah seiring interaksi pengguna.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Event attribute', 'Penulisan handler event di Svelte 5 dengan atribut DOM standar (onclick, oninput, onsubmit).'],
        ['Event delegation', 'Optimasi Svelte 5 yang memasang listener terpusat di root aplikasi alih-alih di tiap elemen anak.'],
        ['bind:value', 'Binding dua arah untuk nilai input, textarea, dan select (otomatis angka untuk input number/range).'],
        ['bind:group', 'Binding dua arah untuk mengelompokkan radio button atau multi-checkbox ke satu state/array.'],
        ['bind:this', 'Menyimpan referensi ke node DOM atau instance komponen setelah dirender.'],
        ['Function binding', 'Sintaks bind:value={getter, setter} di Svelte 5 untuk mencegat pembacaan/penulisan nilai binding.']
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: Form Tiket dengan Live Preview',
      lang: 'html',
      hint: 'Coba ubah input, radio, dan checkbox di sebelah kiri untuk melihat preview kartu di kanan diperbarui secara real-time.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <title>Preview Tiket Interaktif</title>
  <style>
    body { font-family: system-ui, sans-serif; margin: 0; padding: 16px; background: #f8fafc; }
    .wrap { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; max-width: 680px; margin: 0 auto; }
    .panel { background: #fff; border: 1px solid #e2e8f0; border-radius: 10px; padding: 14px; }
    label { display: block; font-size: 13px; margin-bottom: 8px; }
    input[type="text"], input[type="number"] { width: 100%; padding: 6px 8px; border: 1px solid #cbd5e1; border-radius: 6px; margin-top: 4px; box-sizing: border-box; }
    .ticket { background: linear-gradient(135deg, #fff7ed, #ffffff); border: 2px dashed #ff3e00; }
    .tag { display: inline-block; background: #ff3e00; color: #fff; font-size: 11px; padding: 2px 8px; border-radius: 999px; font-weight: 700; }
  </style>
</head>
<body>
  <div class="wrap">
    <div class="panel">
      <label>Nama Peserta <input type="text" id="nama" value="Rina Wijaya"></label>
      <label>Jumlah Tiket <input type="number" id="qty" value="1" min="1" max="5"></label>
      <div style="margin:8px 0;font-size:13px">
        <strong>Kelas:</strong>
        <label style="display:inline;margin-left:6px"><input type="radio" name="kls" value="Reguler" checked> Reguler</label>
        <label style="display:inline;margin-left:6px"><input type="radio" name="kls" value="VIP"> VIP</label>
      </div>
      <div style="font-size:13px">
        <strong>Tambahan:</strong>
        <label><input type="checkbox" class="addon" value="Makan Siang"> Makan Siang</label>
        <label><input type="checkbox" class="addon" value="Sertifikat Cetak"> Sertifikat Cetak</label>
      </div>
    </div>
    <div class="panel ticket" id="preview"></div>
  </div>
  <script>
    function sync() {
      const nama = document.getElementById('nama').value || 'Tanpa Nama';
      const qty = Number(document.getElementById('qty').value) || 1;
      const kls = document.querySelector('input[name="kls"]:checked').value;
      const addons = [...document.querySelectorAll('.addon:checked')].map(el => el.value);
      document.getElementById('preview').innerHTML =
        '<span class="tag">' + kls + '</span>' +
        '<h3 style="margin:10px 0 4px">' + nama + '</h3>' +
        '<p style="margin:4px 0">Tiket: <strong>' + qty + 'x</strong></p>' +
        '<p style="margin:4px 0;font-size:13px;color:#475569">Fasilitas: ' + (addons.length ? addons.join(', ') : 'Standar') + '</p>';
    }
    document.querySelectorAll('input').forEach(el => el.addEventListener('input', sync));
    sync();
  <\/script>
</body>
</html>`
    }
  ],
  recap: [
    'Svelte 5 memakai event attributes standar (onclick, oninput, onsubmit) tanpa modifier pipe |preventDefault.',
    'Panggil e.preventDefault() dan e.stopPropagation() langsung di dalam fungsi handler.',
    'Direktif bind: memudahkan sinkronisasi value, checked, group, referensi elemen (bind:this), dan ukuran.',
    'Gunakan $bindable() pada props komponen anak jika memang ingin mengizinkan two-way binding dari induk.'
  ]
});
