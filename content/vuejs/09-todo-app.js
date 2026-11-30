/* ============================================================
   Pelajaran Vue.js — 09: Mini Project: Todo App Lengkap
   (Roadmap Level 3 — bab Reactivity & Interaksi)
   ============================================================ */
'use strict';

window.VUE_LESSONS = window.VUE_LESSONS || [];

window.VUE_LESSONS.push({
  id: 'todo-app',
  title: 'Mini Project: Todo App Lengkap',
  chapter: 'Reactivity & Interaksi',
  duration: '16 menit',
  intro: [
    'Todo App terlihat sederhana sampai kamu menambahkan edit inline, tiga pilihan filter, hitungan sisa tugas, dan validasi input. <b>Mini project ini adalah bab akhir Level 3</b> yang merangkum seluruh materi sebelumnya: <code>ref</code>/<code>reactive</code>, <code>computed</code>, event handling beserta modifier, <code>v-model</code> beserta modifiers, conditional rendering, list rendering dengan <code>key</code>, dan pembagian tanggung jawab komponen.',
    'Prinsip utama yang dilatih di sini bukan menulis banyak fungsi, melainkan <b>menyusun state di satu tempat</b> lalu membiarkan turunan (filter, hitungan) dihitung otomatis. Setiap kali kamu tergoda menambahkan variabel baru seperti <code>remainingCount</code> atau <code>visibleTodos</code> ke dalam state, berhenti sejenak — kemungkinan besar keduanya adalah nilai turunan yang seharusnya <code>computed()</code>.',
    'Pelajaran ini menyusun aplikasi dari nol: merancang bentuk data, membangun penambahan beserta validasi, edit inline, hapus dan toggle, filter all/active/completed, sisa tugas, opsi persist ke <code>localStorage</code>, sampai latihan mandiri yang menuntut kamu menyusun ulang sendiri.'
  ],
  objectives: [
    'Merancang bentuk data dan struktur state satu aplikasi sebelum menulis kode komponennya',
    'Membangun operasi tambah (dengan validasi), edit inline, toggle selesai, dan hapus pada daftar todo',
    'Membuat filter all/active/completed serta hitungan sisa tugas dengan <code>computed()</code> tanpa menyimpannya sebagai state',
    'Menyusun Mini Project Todo App utuh berikut pengujian manual per fungsi dan langkah pengembangan selanjutnya'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Merancang dulu: bentuk data dan batas state</h3><p>Setiap aplikasi daftar dimulai dari satu keputusan kecil yang menentukan segalanya: <b>apa satu baris itu</b>. Untuk todo, satu baris berarti satu objek dengan id unik, teks, status selesai, dan waktu pembuatan. Id dibuat sekali saat data dibuat — jangan pernah memakai indeks array sebagai identitas, karena indeks berubah ketika item dihapus atau diurutkan dan akan membuat tombol edit menunjuk ke baris yang salah.</p><table><thead><tr><th>Disimpan sebagai state</th><th>Dihitung dengan <code>computed</code></th><th>Tidak usah ada</th></tr></thead><tbody><tr><td><code>todos</code> (array objek)</td><td>Daftar yang lolos filter</td><td><code>visibleTodos</code> sebagai ref</td></tr><tr><td><code>text</code> (isi input)</td><td>Jumlah sisa tugas</td><td><code>remainingCount</code> sebagai ref</td></tr><tr><td><code>filter</code> (all/active/completed)</td><td>Apakah ada yang belum selesai</td><td>Salinan array untuk tiap filter</td></tr><tr><td><code>editingId</code> + <code>draftText</code></td><td>Apakah input kosong (untuk error)</td><td>Status error terpisah per field</td></tr></tbody></table><p>Batas inilah yang membuat aplikasi tetap mudah dikembangkan: <b>state adalah fakta, computed adalah turunan, dan metode adalah aksi.</b></p>'
    },
    {
      type: 'example',
      title: 'Kerangka state: satu tempat untuk seluruh fakta aplikasi',
      lang: 'html',
      output: false,
      code: `<!-- src/components/TodoApp.vue -->
<template>
  <section class="todo">
    <h2>Daftar Tugas</h2>

    <!-- 1) Input tambah: v-model + modifier + validasi -->
    <form class="add" @submit.prevent="tambahTodo">
      <input
        v-model.trim="text"
        type="text"
        placeholder="Apa yang harus dikerjakan?"
        aria-label="Tugas baru"
      />
      <button type="submit" :disabled="!text">Tambah</button>
    </form>
    <p v-if="error" class="error" role="alert">{{ error }}</p>

    <!-- 2) Filter -->
    <nav class="filters">
      <button
        v-for="f in pilihanFilter"
        :key="f.value"
        :class="{ active: filter === f.value }"
        @click="filter = f.value"
      >{{ f.label }}</button>
    </nav>

    <!-- 3) Daftar -->
    <ul class="list">
      <li v-for="todo in todosTampil" :key="todo.id" :class="{ done: todo.done }">
        <template v-if="editingId === todo.id">
          <input v-model.trim="draftText" @keyup.esc="batalEdit" @keyup.enter="simpanEdit" />
          <button @click="simpanEdit">Simpan</button>
        </template>
        <template v-else>
          <input type="checkbox" v-model="todo.done" />
          <span @dblclick="mulaiEdit(todo)">{{ todo.text }}</span>
          <button @click="hapusTodo(todo.id)">✕</button>
        </template>
      </li>
    </ul>

    <footer>
      <span>{{ sisaTugas }} tugas tersisa</span>
      <button @click="hapusSelesai" :disabled="!adaSelesai">Bersihkan yang selesai</button>
    </footer>
  </section>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue';

const text = ref('');
const error = ref('');
const filter = ref('all');
const editingId = ref(null);
const draftText = ref('');

const todos = reactive([
  { id: 1, text: 'Belajar ref dan reactive', done: true },
  { id: 2, text: 'Menyusun computed untuk filter', done: false },
  { id: 3, text: 'Merapikan edit inline', done: false }
]);

const nextId = ref(4);
</script>`,
      explain: [
        'Seluruh fakta aplikasi — <code>todos</code>, input, filter, dan penanda edit — berada di satu tempat sehingga mudah dilacak saat ada bug.',
        '<code>v-model.trim</code> memangkas spasi di kedua ujung saat mengetik, sementara <code>:disabled="!text"</code> mencegah form dikirim ketika isinya kosong sehingga error jarang muncul.',
        '<code>v-if</code>/<code>v-else</code> memilih antara mode edit dan mode tampilan untuk baris yang sama, sehingga hanya satu baris yang diedit pada satu waktu.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Menambah todo: validasi yang adil ke pengguna</h3><p>Pengguna akan menekan Enter berkali-kali, menempel teks berisi spasi, dan mengirim form dalam keadaan kosong. Tiga kejadian itu ditangani oleh kombinasi <code>v-model.trim</code>, guard di awal fungsi, dan <code>@submit.prevent</code>. Guard lebih baik daripada pesan error yang selalu tampil — <b>tampilkan error hanya ketika pengguna benar-benar melakukan kesalahan</b>, lalu bersihkan begitu ia memperbaikinya.</p><p>Perhatikan juga urutan operasi: id dibuat, objek baru dipush, lalu input dikosongkan dan fokus dikembalikan. Urutan kecil ini membuat aplikasi terasa responsif tanpa harus menunggu apa pun.</p>'
    },
    {
      type: 'example',
      title: 'Tambah todo beserta validasi dan reset input',
      lang: 'html',
      output: false,
      code: `function tambahTodo() {
  const teks = text.value.trim();
  if (!teks) {
    error.value = 'Tugas tidak boleh kosong.';
    return;
  }

  todos.push({ id: nextId.value++, text: teks, done: false });
  text.value = '';
  error.value = '';
}

// Bersihkan pesan begitu pengguna mulai mengetik lagi
watch(text, (v) => { if (v) error.value = ''; });

// Editor inline
function mulaiEdit(todo) {
  editingId.value = todo.id;
  draftText.value = todo.text;
}

function simpanEdit() {
  const teks = draftText.value.trim();
  const target = todos.find((t) => t.id === editingId.value);
  if (target && teks) target.text = teks;
  batalEdit();
}

function batalEdit() {
  editingId.value = null;
  draftText.value = '';
}

function hapusTodo(id) {
  const i = todos.findIndex((t) => t.id === id);
  if (i !== -1) todos.splice(i, 1);
}

function hapusSelesai() {
  for (let i = todos.length - 1; i >= 0; i--) {
    if (todos[i].done) todos.splice(i, 1);
  }
}`,
      explain: [
        'Guard <code>if (!teks)</code> mengembalikan kontrol ke pengguna dengan pesan tunggal; tidak ada state error per-field yang harus dijaga sinkron.',
        'Edit memakai <b>salinan terpisah</b> (<code>draftText</code>) — teks asli baru diganti setelah Simpan ditekan, sehingga tombol Batal benar-benar membatalkan.',
        'Menghapus dari belakang dengan <code>splice(i, 1)</code> menghindari pergeseran indeks yang membuat item salah terhapus.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Filter dan hitungan: turunan, bukan state</h3><p>Filter all/active/completed hanya memindai ulang array yang sama, dan sisa tugas hanyalah jumlah yang belum selesai. Keduanya adalah <b>nilai turunan</b>: bila kamu menyimpannya sebagai <code>ref</code>, kamu wajib mengingat untuk meng-updatenya di lima tempat (tambah, hapus, toggle, edit, hapus selesai) — dan hanya satu yang akan terlupa. <code>computed()</code> menghapus seluruh pekerjaan itu sekaligus memberi cache: ia dihitung ulang hanya ketika <code>todos</code> atau <code>filter</code> berubah.</p><table><thead><tr><th>Butuh</th><th>Pakai</th><th>Alasan</th></tr></thead><tbody><tr><td>Daftar yang tampil</td><td><code>computed</code> yang menyaring array</td><td>Selalu sinkron dengan data asli</td></tr><tr><td>Jumlah sisa</td><td><code>computed</code> berbasis <code>reduce</code>/<code>filter</code></td><td>Tidak perlu di-update manual</td></tr><tr><td>Apakah tombol "bersihkan" aktif</td><td><code>computed</code> boolean</td><td>Satu sumber kebenaran untuk disabled</td></tr><tr><td>Urutan tampil (sort)</td><td><code>computed</code> yang mengembalikan salinan</td><td>Menghindari mengubah urutan data asli</td></tr></tbody></table>'
    },
    {
      type: 'example',
      title: 'Tiga computed yang menggantikan lima variabel state',
      lang: 'html',
      output: false,
      code: `const pilihanFilter = [
  { value: 'all', label: 'Semua' },
  { value: 'active', label: 'Aktif' },
  { value: 'completed', label: 'Selesai' }
];

const todosTampil = computed(() => {
  if (filter.value === 'active') return todos.filter((t) => !t.done);
  if (filter.value === 'completed') return todos.filter((t) => t.done);
  return todos; // 'all' — kembalikan array asli, aman untuk v-for
});

const sisaTugas = computed(() => todos.filter((t) => !t.done).length);
const adaSelesai = computed(() => todos.some((t) => t.done));

// Turunan untuk layout kosong
const kosong = computed(() => todosTampil.value.length === 0);`,
      explain: [
        'Tiga <code>computed</code> ini cukup untuk menampilkan daftar, footer, dan tombol — tanpa satu pun <code>ref</code> tambahan yang harus disinkronkan.',
        'Ketika <code>filter</code> berubah, Vue menghitung ulang <code>todosTampil</code>; ketika satu <code>todo.done</code> diubah lewat checkbox, sisa tugas ikut berubah otomatis.',
        'Untuk <code>all</code>, array asli dikembalikan apa adanya karena <code>v-for</code> hanya membaca — bila suatu saat perlu diurutkan, kembalikan salinan <code>[...todos]</code>.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: Todo App dengan filter, edit, dan sisa tugas',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; background: #f1f5f9; color: #0f172a;
         font-size: 13px; margin: 14px; }
  .app { max-width: 430px; margin: 0 auto; background: #fff; border: 1px solid #e2e8f0;
         border-radius: 10px; padding: 14px; }
  h4 { margin: 0 0 10px; font-size: 15px; }
  form { display: flex; gap: 6px; }
  input[type=text] { flex: 1; padding: 8px; border: 1px solid #cbd5e1; border-radius: 6px;
         font-size: 13px; }
  button { padding: 8px 12px; border: 1px solid #2563eb; background: #2563eb; color: #fff;
         border-radius: 6px; cursor: pointer; font-size: 12.5px; font-weight: 600; }
  button:disabled { background: #cbd5e1; border-color: #cbd5e1; cursor: not-allowed; }
  .filters { display: flex; gap: 6px; margin: 10px 0; }
  .filters button { background: #fff; color: #334155; border-color: #cbd5e1; }
  .filters button.on { background: #2563eb; border-color: #2563eb; color: #fff; }
  ul { list-style: none; padding: 0; margin: 0; }
  li { display: flex; align-items: center; gap: 8px; padding: 8px; border-bottom: 1px solid #e2e8f0; }
  li.done span { text-decoration: line-through; color: #94a3b8; }
  span { flex: 1; cursor: pointer; }
  .mini { padding: 4px 8px; font-size: 11.5px; background: #e2e8f0; color: #334155; border: none; }
  .err { color: #dc2626; font-size: 12px; margin: 6px 0 0; }
  footer { display: flex; justify-content: space-between; align-items: center;
           margin-top: 10px; font-size: 12.5px; color: #475569; }
  .empty { text-align: center; color: #94a3b8; padding: 14px 0; font-size: 12.5px; }
  .hint { font-size: 11.5px; color: #64748b; margin-top: 8px; }
  b.hi { color: #2563eb; }
</style>
</head>
<body>
<div class="app">
  <h4>📝 Todo Mini</h4>
  <form id="f">
    <input id="inp" type="text" placeholder="Tugas baru... (klik Tambah)" />
    <button id="add" type="submit" disabled>Tambah</button>
  </form>
  <p class="err" id="err" hidden>Tugas tidak boleh kosong.</p>

  <div class="filters" id="filters">
    <button data-f="all" class="on">Semua</button>
    <button data-f="active">Aktif</button>
    <button data-f="done">Selesai</button>
  </div>

  <ul id="list"></ul>
  <div class="empty" id="empty" hidden>Tidak ada tugas pada filter ini.</div>

  <footer>
    <span id="count">0 tersisa</span>
    <button class="mini" id="clear">Bersihkan selesai</button>
  </footer>
  <p class="hint">Klik teks untuk <b>edit inline</b> — Enter simpan, Esc batal.</p>
</div>

<script>
  var todos = [
    { id: 1, text: 'Belajar ref dan reactive', done: true },
    { id: 2, text: 'Menyusun computed filter', done: false },
    { id: 3, text: 'Merapikan edit inline', done: false }
  ];
  var nextId = 4, filter = 'all', editingId = null, draft = '';

  var inp = document.getElementById('inp'),
      add = document.getElementById('add'),
      err = document.getElementById('err'),
      list = document.getElementById('list'),
      empty = document.getElementById('empty'),
      count = document.getElementById('count');

  function visible() {
    return todos.filter(function (t) {
      return filter === 'all' ? true : (filter === 'active' ? !t.done : t.done);
    });
  }

  function render() {
    var data = visible();
    list.innerHTML = '';
    data.forEach(function (t) {
      var li = document.createElement('li');
      if (t.done) li.className = 'done';

      if (editingId === t.id) {
        var box = document.createElement('input');
        box.type = 'text'; box.value = draft; box.style.flex = '1';
        box.oninput = function () { draft = box.value; };
        box.onkeydown = function (e) {
          if (e.key === 'Enter') simpan();
          if (e.key === 'Escape') { editingId = null; render(); }
        };
        var ok = document.createElement('button');
        ok.className = 'mini'; ok.textContent = 'Simpan'; ok.onclick = simpan;
        li.appendChild(box); li.appendChild(ok);
      } else {
        var cb = document.createElement('input');
        cb.type = 'checkbox'; cb.checked = t.done;
        cb.onchange = function () { t.done = cb.checked; render(); };
        var sp = document.createElement('span');
        sp.textContent = t.text;
        sp.ondblclick = function () { editingId = t.id; draft = t.text; render(); };
        var del = document.createElement('button');
        del.className = 'mini'; del.textContent = '✕';
        del.onclick = function () {
          todos = todos.filter(function (x) { return x.id !== t.id; }); render();
        };
        li.appendChild(cb); li.appendChild(sp); li.appendChild(del);
      }
      list.appendChild(li);
    });

    empty.hidden = data.length > 0;
    count.textContent = todos.filter(function (t) { return !t.done; }).length + ' tersisa';
    count.innerHTML = '<b class="hi">' + todos.filter(function (t) { return !t.done; }).length +
                      '</b> tersisa';
    document.getElementById('clear').disabled = !todos.some(function (t) { return t.done; });
  }

  function simpan() {
    var teks = draft.trim();
    var target = todos.filter(function (t) { return t.id === editingId; })[0];
    if (target && teks) target.text = teks;
    editingId = null; draft = ''; render();
  }

  inp.oninput = function () {
    add.disabled = inp.value.trim() === '';
    if (inp.value.trim()) err.hidden = true;
  };

  document.getElementById('f').onsubmit = function (e) {
    e.preventDefault();
    var teks = inp.value.trim();
    if (!teks) { err.hidden = false; return; }
    todos.push({ id: nextId++, text: teks, done: false });
    inp.value = ''; add.disabled = true; render();
  };

  document.getElementById('filters').onclick = function (e) {
    if (e.target.tagName !== 'BUTTON') return;
    filter = e.target.getAttribute('data-f');
    [].forEach.call(this.children, function (b) { b.className = ''; });
    e.target.className = 'on';
    render();
  };

  document.getElementById('clear').onclick = function () {
    todos = todos.filter(function (t) { return !t.done; }); render();
  };

  render();
</script>
</body>
</html>`,
      hint: 'Kosongkan input lalu tekan Tambah untuk melihat validasi; ganti filter dan hitung sisa tugasnya; klik teks untuk edit inline (Enter simpan, Esc batal).'
    },
    {
      type: 'text',
      html: '<h3>Persist opsional: <code>localStorage</code> tanpa mengotori logika</h3><p>Aplikasi yang enak dipakai tidak menghapus pekerjaan ketika tab ditutup. Karena daftar sudah berada di satu tempat, penambahan persistensinya pendek: baca sekali saat komponen dibuat, dan tulis setiap kali <code>todos</code> berubah. Yang penting adalah <b>rapikan fungsi baca/tulis</b> di satu blok agar logika bisnis tetap bersih.</p>'
    },
    {
      type: 'example',
      title: 'Simpan dan muat daftar dari localStorage',
      lang: 'html',
      output: false,
      code: `const KEY = 'todo-app/v1';

function muatDariStorage() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data : null;
  } catch {
    return null; // data rusak → abaikan, jangan sampai aplikasi gagal start
  }
}

const tersimpan = muatDariStorage();
const todos = reactive(tersimpan || [
  { id: 1, text: 'Belajar ref dan reactive', done: true }
]);

watch(
  todos,
  (val) => localStorage.setItem(KEY, JSON.stringify(val)),
  { deep: true }
);`,
      explain: [
        '<code>try/catch</code> saat membaca membuat aplikasi tetap hidup meski data localStorage tidak valid atau diblokir browser (misal pada mode <code>file://</code>).',
        '<code>watch</code> dengan <code>deep: true</code> diperlukan karena <code>todos</code> adalah objek reactive: perubahan <code>todo.done</code> di dalam array tidak mengganti referensinya.',
        'Konsep yang sama dipakai composable <code>useLocalStorage()</code> di Level 6 — hanya dibungkus supaya bisa dipakai ulang oleh komponen lain.'
      ]
    },
    {
      type: 'tip',
      title: 'Cara tercepat mengerjakan mini project ini',
      text: '<ol><li>Tulis dulu daftar state dan turunannya di kertas (tabel di awal pelajaran) sebelum membuka editor.</li><li>Bangun satu fungsi sekali jalan — <b>tambah</b> — lalu jalankan; jangan menumpuk lima fungsi sekaligus.</li><li>Tambahkan filter, lalu hitungan, lalu edit. Setiap lapisan diuji sendiri sebelum lanjut.</li><li>Terakhir, bunuh variabel yang tidak perlu: kalau bisa dihitung dari state lain, hapus dan ganti <code>computed</code>.</li><li>Tulis ulang satu bagian (misalnya filter) dari ingatan tanpa melihat kode — ini uji paham yang paling jujur.</li></ol>'
    },
    {
      type: 'warn',
      title: 'Empat jebakan klasik Todo App',
      text: '<ul><li><b>Menyimpan <code>visibleTodos</code> sebagai <code>ref</code></b> — daftar tampil akan basi begitu data berubah. Filter selalu <code>computed</code>.</li><li><b>Memakai indeks <code>v-for</code> sebagai <code>key</code></b> — setelah satu item dihapus, checkbox dan tombol bisa menempel ke baris yang salah. Pakai <code>todo.id</code>.</li><li><b>Edit langsung menimpa data asli</b> — tombol Batal jadi percuma. Edit lewat salinan (<code>draftText</code>) lalu commit.</li><li><b>Validasi hanya di tombol <code>disabled</code></b> — pengguna menekan Enter di input kosong dan tidak tahu kenapa tidak terjadi apa-apa. Tampilkan pesan.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['State', 'Fakta yang disimpan aplikasi: daftar todo, isi input, filter aktif. Dinyatakan dengan <code>ref</code>/<code>reactive</code>.'],
        ['Nilai turunan (derived)', 'Nilai yang selalu bisa dihitung dari state lain, seperti filter hasil dan sisa tugas — tempatnya <code>computed()</code>.'],
        ['<code>computed()</code>', 'Nilai reaktif yang dihitung dari dependensi dan di-cache sampai dependensi berubah.'],
        ['Edit inline', 'Pola mengedit data langsung di barisnya (bukan lewat modal) dengan menyalin nilai ke draft sementara.'],
        ['Guard', 'Pemeriksaan awal di fungsi (<code>if (!teks) return</code>) yang menghentikan aksi sebelum efek samping terjadi.'],
        ['<code>key</code>', 'Identitas unik per elemen <code>v-for</code> yang dipakai Vue untuk mencocokkan node lama dan baru; pakai id, bukan indeks.'],
        ['Immutability ringan', 'Kebiasaan mengembalikan salinan baru dari data turunan sehingga perubahan mudah dilacak dan tidak merusak data lain.'],
        ['Persistensi', 'Menyimpan state ke penyimpanan browser (<code>localStorage</code>) agar data bertahan setelah tab ditutup.'],
        ['<code>v-model.trim</code>', 'Modifier yang memangkas spasi berlebih pada input, berguna untuk teks yang dibandingkan nilainya.'],
        ['Empty state', 'Tampilan saat daftar kosong — pesan yang menjelaskan apa yang harus dilakukan pengguna, bukan layar kosong melompong.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Tuliskan tabel state vs turunan untuk Todo App milikmu sendiri (minimal 6 baris), lalu cocokkan dengan yang ada di pelajaran ini.</li><li>Implementasikan fitur <b>urutkan: yang paling baru dibuat di atas</b> tanpa mengubah urutan data asli, serta tombol <b>Pindah ke Aktif</b> yang memindahkan satu todo selesai ke filter aktif.</li><li>Tambahkan hitungan <b>"2 dari 5 selesai"</b> di footer hanya dengan <code>computed</code>, tanpa menyentuh <code>ref</code> baru.</li><li><b>Checkpoint:</b> kamu mampu menyusun Todo App utuh dari nol — menambah, mengedit, menghapus, memfilter, menghitung sisa, memvalidasi input, dan memilih mana yang state serta mana yang computed.</li></ol>'
    }
  ],
  recap: [
    '<b>Todo App merangkum Level 3</b>: <code>v-model</code> beserta modifiers, event dengan <code>@submit.prevent</code>/<code>@keyup.esc</code>, <code>v-for</code> dengan <code>key</code>, <code>v-if</code> untuk mode edit, dan <code>computed</code> untuk filter serta hitungan.',
    'Satu tempat untuk state: <b>state adalah fakta, computed adalah turunan, dan metode adalah aksi</b> — begitu pola ini dipegang, aplikasi bertambah fitur tanpa bertambah bug.',
    'Edit memakai <b>salinan draft</b> agar Batal benar-benar membatalkan, dan validasi ditampilkan hanya saat pengguna benar-benar salah.',
    'Pengujian manual per fungsi (tambah, edit, hapus, filter, persist) adalah bagian dari mengerjakan proyek — bukan pekerjaan setelah proyek selesai.'
  ]
});
