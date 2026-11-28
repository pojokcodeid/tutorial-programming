/* ============================================================
   Pelajaran Svelte — Tahap 5: Forms & Validasi
   ============================================================ */
'use strict';

window.SVELTE_LESSONS = window.SVELTE_LESSONS || [];

window.SVELTE_LESSONS.push({
  id: 'forms-validasi',
  title: 'Membangun Form Reaktif, Validasi, dan Aksesibilitas',
  chapter: 'Interaksi & Form',
  duration: '20 menit',
  intro: [
    'Hampir setiap aplikasi web nyata bertumpu pada form: login, registrasi, pencarian berfilter, hingga tambah/edit data CRUD. Form yang asal jalan mudah membuat pengguna frustrasi: pesan error muncul sebelum pengguna selesai mengetik, tombol kirim bisa diklik ganda saat loading, atau form tidak ramah pembaca layar.',
    'Dengan menggabungkan object state <code>$state</code>, perhitungan error memakai <code>$derived</code>, dan komponen field reusable berbasis <code>$bindable()</code>, kamu bisa membangun form di Svelte 5 yang sangat bersih tanpa perlu langsung menginstal library form berat.',
    'Di pelajaran ini kamu akan mempelajari pengelolaan seluruh kontrol form HTML (<code>input</code>, <code>select</code>, <code>textarea</code>, <code>checkbox</code>, <code>radio</code>) terikat ke object state, validasi per field saat input berubah maupun saat submit, mengelola status loading/success/error, reset form, aksesibilitas label & ARIA, lalu membangun mini-project form CRUD.'
  ],
  objectives: [
    'Mengikat berbagai kontrol form HTML ke satu object $state terstruktur',
    'Menerapkan validasi per field dan validasi kombinasi antar-field (seperti konfirmasi password)',
    'Mengelola state touched, loading, success, error, serta reset form dengan rapi',
    'Membuat komponen FormField reusable dengan label, hint, dan error yang accessible',
    'Membangun mini-project Form CRUD sederhana dengan validasi dan preview hasil'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Mengikat Form ke Object State &amp; Nilai Default</h3><p>Menyimpan tiap field form ke 10 variabel <code>$state</code> terpisah cepat membuat kode berantakan. Cara yang lebih rapi adalah menyimpannya dalam satu object <code>$state</code> dengan fungsi pabrik <code>buatNilaiAwal()</code> agar form mudah di-reset kapan saja.</p>'
    },
    {
      type: 'example',
      title: 'Object state form, select, textarea, dan reset bersih',
      lang: 'html',
      output: false,
      code: `<script>
  const nilaiAwal = () => ({
    nama: '',
    email: '',
    peran: 'editor',
    catatan: '',
    aktif: true
  });

  let form = $state(nilaiAwal());

  function resetForm() {
    form = nilaiAwal();
  }
</script>

<form onsubmit={(e) => { e.preventDefault(); console.log($state.snapshot(form)); }}>
  <input bind:value={form.nama} placeholder="Nama" />
  <input type="email" bind:value={form.email} placeholder="Email" />

  <select bind:value={form.peran}>
    <option value="viewer">Viewer</option>
    <option value="editor">Editor</option>
    <option value="admin">Admin</option>
  </select>

  <textarea bind:value={form.catatan} rows="3"></textarea>
  <label><input type="checkbox" bind:checked={form.aktif} /> Akun aktif</label>

  <button type="button" onclick={resetForm}>Reset</button>
  <button type="submit">Simpan</button>
</form>`,
      explain: [
        'Memakai fungsi <code>nilaiAwal()</code> memastikan setiap pemanggilan <code>resetForm()</code> menghasilkan objek segar tanpa risiko referensi lama ikut termutasi.',
        '<code>$state.snapshot(form)</code> dipakai saat mengirim data ke API agar object bebas dari Proxy Svelte.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Validasi Manual, <code>touched</code>, dan Status Submit</h3><p>Pengalaman pengguna terbaik muncul ketika error baru ditampilkan setelah pengguna menyentuh field tersebut (<i>on blur</i> / <code>touched</code>) atau setelah user mencoba menekan Submit (<code>sudahSubmit = true</code>). Semua aturan validasi — termasuk aturan kombinasi seperti <code>password === konfirmasiPassword</code> — paling bersih diletakkan dalam satu <code>$derived.by()</code>.</p><p>Untuk status pengiriman, gunakan state tunggal bernilai <code>\'idle\' | \'submitting\' | \'success\' | \'error\'</code> agar tidak pernah terjadi dua status aktif bersamaan (misalnya loading dan sukses sekaligus).</p>'
    },
    {
      type: 'example',
      title: 'Validasi registrasi, error per field, dan status submit',
      lang: 'html',
      output: false,
      code: `<script>
  let form = $state({ email: '', password: '', konfirmasi: '' });
  let touched = $state({ email: false, password: false, konfirmasi: false });
  let pernahSubmit = $state(false);
  let status = $state('idle'); // 'idle' | 'submitting' | 'success' | 'error'
  let pesanServer = $state('');

  const errors = $derived.by(() => {
    const err = {};
    if (!form.email.includes('@')) err.email = 'Format email tidak valid.';
    if (form.password.length < 8) err.password = 'Password minimal 8 karakter.';
    if (form.konfirmasi !== form.password) err.konfirmasi = 'Konfirmasi password tidak cocok.';
    return err;
  });

  const valid = $derived(Object.keys(errors).length === 0);

  function tampilError(field) {
    return (pernahSubmit || touched[field]) ? errors[field] : '';
  }

  async function handleSubmit(e) {
    e.preventDefault();
    pernahSubmit = true;
    if (!valid || status === 'submitting') return;

    status = 'submitting';
    pesanServer = '';
    try {
      await new Promise((r) => setTimeout(r, 600)); // simulasi request API
      status = 'success';
      pesanServer = 'Registrasi berhasil!';
    } catch {
      status = 'error';
      pesanServer = 'Gagal menghubungi server.';
    }
  }
</script>

<form onsubmit={handleSubmit} novalidate>
  <div>
    <label for="reg-email">Email</label>
    <input
      id="reg-email"
      type="email"
      bind:value={form.email}
      onblur={() => (touched.email = true)}
      aria-invalid={Boolean(tampilError('email'))}
      aria-describedby="err-email"
    />
    {#if tampilError('email')}
      <p id="err-email" class="err">{tampilError('email')}</p>
    {/if}
  </div>

  <div>
    <label for="reg-pass">Password</label>
    <input id="reg-pass" type="password" bind:value={form.password} onblur={() => (touched.password = true)} />
    {#if tampilError('password')}<p class="err">{tampilError('password')}</p>{/if}
  </div>

  <div>
    <label for="reg-konf">Ulangi Password</label>
    <input id="reg-konf" type="password" bind:value={form.konfirmasi} onblur={() => (touched.konfirmasi = true)} />
    {#if tampilError('konfirmasi')}<p class="err">{tampilError('konfirmasi')}</p>{/if}
  </div>

  <button type="submit" disabled={status === 'submitting'}>
    {status === 'submitting' ? 'Memproses...' : 'Daftar'}
  </button>

  {#if status === 'success'}<p class="ok">{pesanServer}</p>{/if}
  {#if status === 'error'}<p class="err">{pesanServer}</p>{/if}
</form>`,
      explain: [
        'Atribut <code>novalidate</code> pada <code>&lt;form&gt;</code> menonaktifkan balon error bawaan browser yang tidak konsisten agar pesan error kustom kita tampil rapi.',
        '<code>aria-invalid</code> dan <code>aria-describedby</code> memastikan pembaca layar membacakan pesan error terkait saat pengguna memfokuskan input.'
      ]
    },
    {
      type: 'example',
      title: 'Komponen FormField.svelte yang reusable & accessible',
      lang: 'html',
      output: false,
      code: `<!-- src/lib/FormField.svelte -->
<script>
  let {
    id,
    label,
    value = $bindable(''),
    type = 'text',
    error = '',
    ...rest
  } = $props();

  const errorId = $derived(id + '-error');
</script>

<div class="field">
  <label for={id}>{label}</label>
  <input
    {id}
    {type}
    bind:value
    aria-invalid={Boolean(error)}
    aria-describedby={error ? errorId : undefined}
    {...rest}
  />
  {#if error}
    <small id={errorId} class="error-msg" role="alert">{error}</small>
  {/if}
</div>`,
      explain: [
        'Membungkus pola label + input + <code>aria-invalid</code> + error message ke satu komponen mencegah duplikasi dan menjaga konsistensi aksesibilitas di seluruh aplikasi.',
        'Atribut <code>{...rest}</code> mengizinkan induk menambahkan <code>placeholder</code>, <code>required</code>, <code>onblur</code>, atau <code>autocomplete</code> secara langsung.'
      ]
    },
    {
      type: 'tip',
      title: 'Cegah Double Submit dengan Menonaktifkan Tombol Saat Submitting',
      text: 'Selalu cek <code>if (status === \'submitting\') return;</code> di awal fungsi submit dan pasang <code>disabled={status === \'submitting\'}</code> pada tombol kirim. Ini mencegah transaksi ganda saat koneksi lambat.'
    },
    {
      type: 'text',
      html: '<h3>Mini-Project Tahap 5: Form CRUD Sederhana</h3><p>Bangun aplikasi pencatat kontak/tugas CRUD lokal dalam satu halaman: memiliki form Tambah/Edit (satu form yang sama, beralih mode saat tombol <b>Edit</b> pada daftar diklik), validasi nama wajib minimal 3 karakter dan email/kategori valid, tombol <b>Batal Edit</b> untuk mereset form, status feedback setelah simpan, serta daftar hasil di bawahnya lengkap dengan aksi Edit dan Hapus.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['novalidate', 'Atribut HTML pada <form> untuk menyerahkan validasi visual sepenuhnya ke logika Svelte.'],
        ['Touched state', 'Penanda apakah pengguna sudah berinteraksi/meninggalkan suatu field (onblur) sebelum menampilkan error.'],
        ['aria-invalid', 'Atribut ARIA boolean yang menandakan nilai input saat ini tidak lolos validasi.'],
        ['aria-describedby', 'Menghubungkan elemen input dengan ID elemen teks error/petunjuk untuk screen reader.'],
        ['Double submit guard', 'Pencegahan pengiriman form berulang kali saat request sebelumnya masih berlangsung.']
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: Form CRUD dengan Validasi & Mode Edit',
      lang: 'html',
      hint: 'Uji tambah, edit, validasi, dan reset form CRUD di sandbox ini sebagai prototipe untuk versi Svelte 5-mu.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <title>CRUD Form Validasi</title>
  <style>
    body { font-family: system-ui, sans-serif; margin: 0; padding: 16px; background: #f8fafc; }
    .card { max-width: 520px; margin: 0 auto 14px; background: #fff; border: 1px solid #e2e8f0; border-radius: 10px; padding: 14px; }
    label { display: block; font-size: 13px; margin-bottom: 10px; }
    input { width: 100%; padding: 7px 9px; border: 1px solid #cbd5e1; border-radius: 6px; margin-top: 4px; box-sizing: border-box; }
    .err { color: #dc2626; font-size: 12px; margin-top: 3px; }
    button { padding: 7px 12px; border-radius: 6px; border: 1px solid #cbd5e1; background: #fff; cursor: pointer; }
    button.primary { background: #ff3e00; color: #fff; border-color: #ff3e00; }
    .item { display: flex; justify-content: space-between; align-items: center; padding: 8px 0; border-bottom: 1px solid #f1f5f9; }
  </style>
</head>
<body>
  <form class="card" id="f" novalidate>
    <h3 id="f-title" style="margin-top:0">Tambah Catatan</h3>
    <label>Judul <input id="judul" type="text" placeholder="Min. 3 karakter"><div id="e-judul" class="err"></div></label>
    <label>Kategori <input id="kat" type="text" placeholder="Mis. Pekerjaan"><div id="e-kat" class="err"></div></label>
    <button type="submit" class="primary" id="btn-save">Simpan</button>
    <button type="button" id="btn-cancel" style="display:none">Batal Edit</button>
  </form>
  <div class="card" id="list"></div>
  <script>
    let items = [{ id: 1, judul: 'Belajar Form Svelte', kat: 'Belajar' }];
    let editId = null;
    const judulEl = document.getElementById('judul');
    const katEl = document.getElementById('kat');
    function render() {
      document.getElementById('f-title').textContent = editId ? 'Edit Catatan' : 'Tambah Catatan';
      document.getElementById('btn-cancel').style.display = editId ? 'inline-block' : 'none';
      document.getElementById('list').innerHTML = items.map(it =>
        '<div class="item"><div><strong>' + it.judul + '</strong> <small>(' + it.kat + ')</small></div>' +
        '<div><button data-edit="' + it.id + '">Edit</button> <button data-del="' + it.id + '">Hapus</button></div></div>'
      ).join('') || '<p>Belum ada catatan.</p>';
      document.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => {
        const it = items.find(x => x.id === Number(b.dataset.edit));
        editId = it.id; judulEl.value = it.judul; katEl.value = it.kat; render();
      });
      document.querySelectorAll('[data-del]').forEach(b => b.onclick = () => {
        items = items.filter(x => x.id !== Number(b.dataset.del));
        if (editId === Number(b.dataset.del)) { editId = null; judulEl.value = ''; katEl.value = ''; }
        render();
      });
    }
    document.getElementById('btn-cancel').onclick = () => { editId = null; judulEl.value = ''; katEl.value = ''; render(); };
    document.getElementById('f').onsubmit = (e) => {
      e.preventDefault();
      const j = judulEl.value.trim(), k = katEl.value.trim();
      document.getElementById('e-judul').textContent = j.length < 3 ? 'Judul minimal 3 karakter.' : '';
      document.getElementById('e-kat').textContent = !k ? 'Kategori wajib diisi.' : '';
      if (j.length < 3 || !k) return;
      if (editId) items = items.map(x => x.id === editId ? { ...x, judul: j, kat: k } : x);
      else items.push({ id: Date.now(), judul: j, kat: k });
      editId = null; judulEl.value = ''; katEl.value = ''; render();
    };
    render();
  <\/script>
</body>
</html>`
    }
  ],
  recap: [
    'Satukan field form ke satu object $state dengan fungsi pembuat nilai awal agar mudah di-reset.',
    'Hitung error validasi lewat $derived.by dan kombinasikan dengan state touched agar pesan error tidak muncul terlalu dini.',
    'Gunakan status tunggal (idle/submitting/success/error) untuk mencegah double submit.',
    'Selalu pasangkan <label for>, aria-invalid, dan aria-describedby agar form ramah screen reader.'
  ]
});
