/* ============================================================
   Pelajaran Vue.js — 14: Composables — Meremas Logic Menjadi Reusable
   (Roadmap Level 6 — bab Composition API)
   ============================================================ */
'use strict';

window.VUE_LESSONS = window.VUE_LESSONS || [];

window.VUE_LESSONS.push({
  id: 'composables',
  title: 'Composables: Meremas Logic Menjadi Reusable',
  chapter: 'Composition API',
  duration: '17 menit',
  intro: [
    'Begitu dua komponen butuh hal yang sama — menghitung sisa waktu, membaca localStorage, menunda pencarian — kamu punya tiga pilihan: menyalin kode (lalu dua versi mulai berbeda), memakai mixin (nama bisa bertabrakan dan asal-usulnya tidak jelas), atau membuat <b>composable</b>: fungsi biasa yang di dalamnya memakai API Composition dan mengembalikan state reaktif.',
    'Composable adalah jawaban Vue terhadap pertanyaan yang sama dengan <i>hook</i> di React: bagaimana mengemas perilaku yang bisa dipakai ulang tanpa mewarisi komponen apa pun. Bedanya, di Vue tidak ada aturan khusus — cukup fungsi, kontrak yang jelas, dan disiplin penamaan <code>useXxx</code>.',
    'Pelajaran ini membangun <b>Composable Toolkit</b> yang benar-benar akan kamu pakai berulang: <code>useCounter</code>, <code>useToggle</code>, <code>useDebounce</code>, <code>useLocalStorage</code>, <code>usePagination</code>, dan <code>useFormValidation</code>, lengkap dengan aturan menjaga state per instance, membersihkan efek samping, dan kapan sebuah logika sebaiknya tetap di komponen.'
  ],
  objectives: [
    'Menjelaskan kontrak sebuah composable: state reaktif keluar, bukan nilai beku',
    'Membedakan state per instance dengan state module scope serta mengetahui dampaknya',
    'Menulis composable yang punya efek samping (timer, listener, storage) lengkap dengan pembersihannya',
    'Menyusun toolkit composable yang bisa langsung dipakai di proyek nyata'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Kontrak composable: keluarkan ref, bukan angka</h3><p>Satu aturan menentukan apakah composable berguna atau tidak: <b>yang dikembalikan harus tetap reaktif</b>. Bila kamu menulis <code>return { count: counter.value }</code>, pemanggil menerima angka beku pada saat itu — komponen tidak akan pernah tahu saat nilainya berubah. Kembalikan ref-nya: <code>return { count }</code>.</p><table><thead><tr><th>Kontrak</th><th>Benar</th><th>Salah</th></tr></thead><tbody><tr><td><b>Hasil</b></td><td><code>return { count }</code> (ref)</td><td><code>return { count: count.value }</code></td></tr><tr><td><b>Nama</b></td><td><code>useToggle()</code>, <code>useDebounce()</code></td><td><code>toggleLogic()</code>, <code>helper.js</code></td></tr><tr><td><b>Input</b></td><td>Argumen atau ref yang diberikan dari luar</td><td>Membaca <code>document</code>/global secara diam-diam</td></tr><tr><td><b>Membersihkan</b></td><td><code>onScopeDispose</code>/<code>watchEffect</code> berhenti sendiri</td><td>Timer yang hidup setelah komponen lepas</td></tr></tbody></table><p>Composable juga <b>tidak punya template</b>. Kalau logikamu sulit dijelaskan tanpa DOM, itu tandanya ia sebenarnya adalah komponen, bukan composable.</p>'
    },
    {
      type: 'example',
      title: 'Dua composable termudah: useCounter dan useToggle',
      lang: 'typescript',
      output: false,
      code: `// src/composables/useCounter.js
import { computed, ref } from 'vue';

export function useCounter(initial = 0, step = 1) {
  const count = ref(initial);

  const doubled = computed(() => count.value * 2);
  const isZero = computed(() => count.value === 0);

  function increment() { count.value += step; }
  function decrement() { count.value -= step; }
  function reset() { count.value = initial; }

  return { count, doubled, isZero, increment, decrement, reset };
}

// src/composables/useToggle.js
import { ref } from 'vue';

export function useToggle(initial = false) {
  const state = ref(initial);
  const on = computed(() => state.value);
  const toggle = (value) => {
    state.value = value === undefined ? !state.value : !!value;
  };
  return { state, on, toggle };
}

// Dipakai di komponen mana pun
// const { count, increment, doubled } = useCounter(10, 5);
// const { state: dark, toggle } = useToggle();`,
      explain: [
        'Composable mengembalikan <b>ref</b> (<code>count</code>), sehingga template menampilkan angka yang selalu hidup, bukan salinan angka.',
        'Argumen <code>initial</code> dan <code>step</code> membuat satu perangkat bisa dipakai berulang dengan konfigurasi berbeda tanpa mengubah kode sumber.',
        'Setiap pemanggilan membuat closure baru — dua komponen memanggil <code>useCounter()</code> akan mempunyai hitungan masing-masing.'
      ]
    },
    {
      type: 'text',
      html: '<h3>State per instance vs state module scope</h3><p>Ini perbedaan yang paling sering membuat bingung. Variabel yang dideklarasikan <b>di dalam</b> fungsi composable dibuat baru setiap kali dipanggil → tiap komponen punya salinan sendiri. Variabel yang dideklarasikan <b>di luar</b> fungsi (module scope) hanya dibuat sekali → seluruh pemanggil berbagi satu nilai yang sama.</p><p>Keduanya sah, asal disengaja: daftar toko bersama memang harus satu, sedangkan isi form harus per komponen. Yang berbahaya adalah tidak menyadari bahwa kamu sedang membagikan state ke seluruh aplikasi.</p>'
    },
    {
      type: 'example',
      title: 'Kapan satu, kapan bersama',
      lang: 'javascript',
      output: false,
      code: `// ❌ Tidak disengaja: semua komponen memakai hitungan yang sama
const count = ref(0);
export function useCounter() {
  function increment() { count.value++; }
  return { count, increment };   // dua komponen = satu counter
}

// ✅ Disengaja: state dibuat per pemanggil
export function useCounter(initial = 0) {
  const count = ref(initial);    // closure baru tiap panggilan
  function increment() { count.value++; }
  return { count, increment };
}

// ✅ Disengaja: state bersama untuk satu topik global (di dalam module)
const theme = ref('light');      // dibuat sekali, dipakai seluruh aplikasi
export function useTheme() {
  function toggle() { theme.value = theme.value === 'light' ? 'dark' : 'light'; }
  return { theme, toggle };
}`,
      explain: [
        'Pola di baris terakhir adalah versi manual dari theme store — begitu kebutuhannya bertambah (persist, media query, banyak konsumen), Pinia adalah langkah berikutnya.',
        'Aturan praktis: <b>state yang mewakili data pengguna atau tampilan per halaman → per instance; state yang benar-benar global → store.</b>',
        'Bila ragu, buat per instance dulu; menggabungkan lebih mudah daripada memecah state yang diam-diam sudah bocor ke mana-mana.'
      ]
    },
    {
      type: 'example',
      title: 'useDebounce: efek samping yang harus dibersihkan',
      lang: 'javascript',
      output: false,
      code: `// src/composables/useDebounce.js
import { onScopeDispose, ref, watch } from 'vue';

export function useDebounce(source, delay = 300) {
  const debounced = ref(source.value);

  const timer = watch(source, (nilai) => {
    clearTimeout(timerId);
    timerId = setTimeout(() => { debounced.value = nilai; }, delay);
  });

  let timerId;

  // Dibersihkan otomatis ketika scope pemanggil (biasanya komponen) dihancurkan
  onScopeDispose(() => {
    clearTimeout(timerId);
    timer.stop?.();          // berhenti mengawasi sumber
  });

  return debounced;
}

// Pemakaian di komponen — pencarian tidak memanggil API tiap ketukan keyboard
// const keyword = ref('');
// const cari = useDebounce(keyword, 400);
// watch(cari, (v) => cariProduk(v));`,
      explain: [
        'Tanpa debounce, pencarian mengirim request setiap karakter; dengan debounce, hanya ketikan terakhir yang diproses — lebih sedikit beban server dan tidak ada hasil lama menimpa yang baru.',
        '<code>onScopeDispose</code> adalah teman composable yang punya efek samping: ia berjalan ketika pemanggil dilepas, sehingga timer tidak bocor setelah pengguna pindah halaman.',
        'Kembalikan <code>debounced</code> (ref) agar pemanggil tinggal memasang <code>watch</code> sendiri — composable tidak memutuskan apa yang harus dilakukan dengan hasilnya.'
      ]
    },
    {
      type: 'example',
      title: 'useLocalStorage dan usePagination: dua pola paling sering dipakai',
      lang: 'javascript',
      output: false,
      code: `// src/composables/useLocalStorage.js
import { ref, watch } from 'vue';

export function useLocalStorage(key, initial) {
  let saved;
  try { saved = JSON.parse(localStorage.getItem(key)); } catch { saved = null; }

  const data = ref(saved ?? initial);

  watch(data, (v) => {
    try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* storage penuh/diblokir */ }
  }, { deep: true });

  function reset() { data.value = initial; }
  return { data, reset };
}

// src/composables/usePagination.js
import { computed, ref, watch } from 'vue';

export function usePagination(items, perPage = 10) {
  const page = ref(1);

  const totalPages = computed(() => Math.max(1, Math.ceil(items.value.length / perPage)));
  const pageItems = computed(() => {
    const start = (page.value - 1) * perPage;
    return items.value.slice(start, start + perPage);
  });

  // Jangan sampai halaman aktif melewati data yang tersisa
  watch(totalPages, (n) => { if (page.value > n) page.value = n; });

  const next = () => { if (page.value < totalPages.value) page.value++; };
  const prev = () => { if (page.value > 1) page.value--; };

  return { page, totalPages, pageItems, next, prev };
}`,
      explain: [
        '<code>try/catch</code> pada membaca maupun menulis storage membuat composable tetap hidup ketika browser memblokir localStorage (misal mode <code>file://</code>).',
        'Penjaga <code>watch(totalPages, …)</code> mencegah halaman aktif menunjuk ke halaman yang sudah tidak ada setelah item terakhir dihapus.',
        'Keduanya menerima <b>ref</b> (<code>items</code>), bukan array statis — sehingga halaman ikut berubah saat data diambil dari API.'
      ]
    },
    {
      type: 'example',
      title: 'useFormValidation: aturan validasi yang tidak terikat komponen',
      lang: 'javascript',
      output: false,
      code: `// src/composables/useFormValidation.js
import { computed, reactive, ref } from 'vue';

export function useFormValidation(initial = {}) {
  const values = reactive({ ...initial });
  const errors = reactive({});
  const submitted = ref(false);

  const rules = {
    required: (v) => (String(v ?? '').trim() ? '' : 'Wajib diisi.'),
    email: (v) => (/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(v) ? '' : 'Format email tidak valid.'),
    min: (v, n) => (String(v).length >= n ? '' : 'Minimal ' + n + ' karakter.')
  };

  function validateField(name, ruleList = []) {
    for (const r of ruleList) {
      const [nama, arg] = Array.isArray(r) ? r : [r];
      const pesan = rules[nama](values[name], arg);
      if (pesan) { errors[name] = pesan; return false; }
    }
    delete errors[name];
    return true;
  }

  function validate(schema) {
    submitted.value = true;
    return Object.entries(schema).map(([k, r]) => validateField(k, r)).every(Boolean);
  }

  const isValid = computed(() => Object.keys(errors).length === 0);
  const touch = () => { submitted.value = true; };

  return { values, errors, submitted, isValid, validate, validateField, touch };
}

// Dipakai:
// const { values, errors, isValid, validate } = useFormValidation({ email: '', pass: '' });
// function kirim() { if (validate({ email: ['required', 'email'], pass: ['required', 'min'] })) {...} }`,
      explain: [
        'Fungsi validasi tidak mengetahui HTML apa pun — ia menerima nilai dan aturan, sehingga bisa dipakai di form modal, form wizard, maupun form halaman.',
        'Kembalikan <code>values</code> (reactive) agar <code>v-model="values.email"</code> langsung bisa dipasang di template.',
        'Aturan disimpan sebagai objek fungsi sehingga mudah ditambah (mis. <code>passwordMatch</code>) tanpa menyentuh pemanggil.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: state per instance vs state bersama',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 14px; background: #f1f5f9; color: #0f172a; }
  .wrap { max-width: 720px; margin: 0 auto; }
  .row { display: flex; gap: 10px; margin-bottom: 10px; }
  .card { flex: 1; background: #fff; border: 1px solid #e2e8f0; border-radius: 10px; padding: 12px; text-align: center; }
  .card h5 { margin: 0 0 6px; font-size: 13px; color: #475569; }
  .big { font-size: 30px; font-weight: 800; color: #2563eb; margin: 4px 0 8px; }
  .btns { display: flex; gap: 6px; justify-content: center; }
  button { padding: 6px 11px; border: 1px solid #cbd5e1; background: #fff; border-radius: 6px;
           cursor: pointer; font-size: 12.5px; font-weight: 600; }
  .toggle { width: 46px; border-radius: 999px; }
  .toggle.on { background: #2563eb; color: #fff; border-color: #2563eb; }
  .modes { display: flex; gap: 6px; margin-bottom: 10px; }
  .modes button { flex: 1; }
  .modes button.on { background: #2563eb; color: #fff; border-color: #2563eb; }
  .log { background: #0f172a; color: #93c5fd; font-family: ui-monospace, monospace; font-size: 11.5px;
         border-radius: 8px; padding: 9px; min-height: 54px; margin-top: 8px; white-space: pre-wrap; }
  .note { font-size: 12.5px; color: #475569; background: #fff; border-left: 3px solid #2563eb;
          padding: 8px 10px; border-radius: 6px; margin-top: 8px; }
</style>
</head>
<body>
<div class="wrap">
  <div class="modes" id="modes">
    <button data-m="instance" class="on">useCounter() — state per instance</button>
    <button data-m="shared">useCounterShared() — state module scope</button>
  </div>

  <div class="row">
    <div class="card">
      <h5>Komponen A</h5>
      <div class="big" id="a">0</div>
      <div class="btns"><button id="aUp">+1</button><button id="aReset">reset</button></div>
    </div>
    <div class="card">
      <h5>Komponen B</h5>
      <div class="big" id="b">0</div>
      <div class="btns"><button id="bUp">+1</button><button id="bReset">reset</button></div>
    </div>
  </div>

  <div class="log" id="log"></div>
  <div class="note" id="note"></div>
</div>

<script>
  var mode = 'instance';
  var a = 0, b = 0;      // closure masing-masing pemanggil
  var shared = 0;        // module scope — dibuat sekali

  var notes = {
    instance: 'Setiap pemanggilan useCounter() membuat ref baru: tombol +1 di A hanya mengubah A. Inilah perilaku default yang kamu inginkan untuk form, counter, dan toggle.',
    shared: 'Variabel diletakkan di luar fungsi: seluruh pemanggil membaca dan menulis ref yang sama. Reset A ikut mengubah B — bergila bila memang state global, jebakan bila tidak disengaja.'
  };

  function render() {
    var val = mode === 'instance' ? [a, b] : [shared, shared];
    document.getElementById('a').textContent = val[0];
    document.getElementById('b').textContent = val[1];
    document.getElementById('note').textContent = notes[mode];
  }

  function catat(t) {
    document.getElementById('log').textContent += t + "\\n";
    var el = document.getElementById('log');
    el.scrollTop = el.scrollHeight;
  }

  document.getElementById('modes').onclick = function (e) {
    if (e.target.tagName !== 'BUTTON') return;
    mode = e.target.getAttribute('data-m');
    [].forEach.call(this.children, function (x) {
      x.className = x.getAttribute('data-m') === mode ? 'on' : '';
    });
    a = b = shared = 0;
    document.getElementById('log').textContent = '';
    catat('mode → ' + mode);
    render();
  };

  document.getElementById('aUp').onclick = function () {
    if (mode === 'instance') { a++; catat('A: count.value++  →  A=' + a + ', B=' + b); }
    else { shared++; catat('shared.value++     →  A=' + shared + ', B=' + shared); }
    render();
  };
  document.getElementById('bUp').onclick = function () {
    if (mode === 'instance') { b++; catat('B: count.value++  →  A=' + a + ', B=' + b); }
    else { shared++; catat('shared.value++     →  A=' + shared + ', B=' + shared); }
    render();
  };
  document.getElementById('aReset').onclick = function () {
    if (mode === 'instance') { a = 0; catat('A: reset()         →  A=0, B=' + b); }
    else { shared = 0; catat('shared = 0         →  A=0, B=0 (B ikut berubah!)'); }
    render();
  };
  document.getElementById('bReset').onclick = function () {
    if (mode === 'instance') { b = 0; catat('B: reset()         →  A=' + a + ', B=0'); }
    else { shared = 0; catat('shared = 0         →  A=0, B=0 (A ikut berubah!)'); }
    render();
  };

  render();
</script>
</body>
</html>`,
      hint: 'Tekan +1 di A lalu perhatikan B: pada mode pertama B diam, pada mode kedua B ikut naik — itulah bedanya closure per instance dengan variabel module scope.'
    },
    {
      type: 'text',
      html: '<h3>Kapan composable, kapan helper, kapan komponen</h3><p>Tiga pilihan itu punya batas yang tegas. Pakai <b>helper biasa</b> untuk fungsi murni yang tidak menyentuh reaktivitas — memformat tanggal, menghitung diskon, memvalidasi format email murni. Pakai <b>composable</b> ketika logika butuh <code>ref</code>, <code>watch</code>, <code>onMounted</code>, atau timer. Pakai <b>komponen</b> ketika logika tidak bisa dipisahkan dari tampilan — seperti "tombol yang menghitung berapa kali diklik".</p><p>Tanda bahwa composable sudah terlalu besar: ia mulai menerima callback UI (<code>onSuccess</code>, <code>renderItem</code>) atau mengembalikan struktur yang hanya bermakna di template. Saat itu tiba, pecah menjadi dua composable, atau ubah bagian tampilannya menjadi komponen yang memakai composable itu.</p>'
    },
    {
      type: 'tip',
      title: 'Lima kebiasaan menulis composable yang tahan lama',
      text: '<ol><li><b>Kembalikan ref dan fungsi</b> — jangan pernah membekukan nilai dengan <code>.value</code> di dalam return.</li><li><b>Sebutkan kontrak di komentar fungsi</b>: apa masukannya, apa yang keluar, kapan dibersihkan. Baris ini menyelamatkan pengguna berikutnya (termasuk dirimu enam bulan lagi).</li><li><b>Bersihkan efek samping</b> dengan <code>onScopeDispose</code>: timer, listener <code>window</code>, subscription, dan watcher internal.</li><li><b>Beri argumen default</b> supaya composable tetap bisa dipakai tanpa konfigurasi, lalu biarkan pemanggil menimpanya bila perlu.</li><li><b>Pindahkan ke file sendiri</b> di <code>composables/</code> begitu komponen kedua membutuhkannya — jangan tunggu sampai keenam.</li></ol>'
    },
    {
      type: 'warn',
      title: 'Empat kesalahan composable yang paling sering muncul',
      text: '<ul><li><b>Mengembalikan <code>count.value</code></b> — pemanggil menerima angka mati; UI tidak pernah ikut berubah.</li><li><b>Menyimpan state di module scope tanpa disadari</b> — dua form berbeda tiba-tiba berbagi data. Baca ulang fungsimu: variabel di luar fungsi = satu untuk semua.</li><li><b>Lupa membersihkan timer/listener</b> — setelah meninggalkan halaman, interval tetap berjalan dan memperbarui state komponen yang sudah dilepas.</li><li><b>Menjadikan composable tempat segala sesuatu</b> — menggabungkan fetch, toast, dan analytics dalam satu fungsi membuatnya mustahil diuji dan dipakai sebagian. Pecah.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['Composable', 'Fungsi biasa yang memakai API Composition Vue dan mengembalikan state/fungsi reaktif untuk dipakai ulang.'],
        ['Konvensi <code>use</code>', 'Penamaan composable diawali <code>use</code> (<code>useFetch</code>) agar mudah dikenali di template dan linter.'],
        ['Closure per instance', 'Variabel di dalam fungsi yang dibuat baru setiap pemanggilan — dasar state per komponen.'],
        ['Module scope', 'Variabel di luar fungsi, dibuat sekali per file — dipakai bersama seluruh pemanggil.'],
        ['<code>onScopeDispose</code>', 'Hook pembersih yang berjalan ketika scope pemanggil dihancurkan; tempat mematikan timer dan listener.'],
        ['Debounce', 'Menunda pemrosesan sampai aktivitas berhenti sejenak; klasik dipakai untuk pencarian langsung (live search).'],
        ['Returning refs', 'Mengembalikan ref alih-alih nilai akhir agar pemanggil tetap mendapatkan nilai reaktif.'],
        ['Aturan <code>.value</code>', 'Di dalam script, ref dibaca/ditulis dengan <code>.value</code>; di template cukup namanya saja.'],
        ['Helper murni', 'Fungsi tanpa reaktivitas (format, hitung, validasi format) — tetap sebagai fungsi biasa, bukan composable.'],
        ['Efek samping (side effect)', 'Kode di luar logika murni: timer, request, akses storage — selalu butuh rencana pembersihan.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat <code>useWindowSize()</code> yang mengembalikan <code>width</code>/<code>height</code> reaktif dari <code>resize</code> listener, lengkap dengan pembersihannya, lalu pakai untuk menyembunyikan sidebar di bawah 768px.</li><li>Tulis ulang <code>useDebounce</code> menjadi <code>useThrottle</code> dan bandingkan perilakunya pada input yang diketik sangat cepat.</li><li>Cari dua komponen di proyekmu yang menyalin logika yang sama, ekstrak ke satu composable, lalu ukur berapa baris kode yang terbuang.</li><li><b>Checkpoint:</b> kamu mampu menulis composable yang mengembalikan ref reaktif, membedakan state per instance dengan module scope, membersihkan efek samping, dan memutuskan kapan logika tetap di komponen.</li></ol>'
    }
  ],
  recap: [
    '<b>Kontrak composable</b>: kembalikan ref dan fungsi — bukan nilai beku — supaya pemanggil tetap mendapatkan reaktivitas.',
    'Variabel <b>di dalam fungsi</b> berarti state per instance; <b>di luar fungsi</code> berarti satu nilai untuk seluruh pemanggil — keduanya sah bila disengaja.',
    'Composable yang punya efek samping (timer, listener, storage) wajib membersihkan dirinya dengan <code>onScopeDispose</code>.',
    'Toolkit yang berguna untuk hampir semua proyek: <code>useCounter</code>, <code>useToggle</code>, <code>useDebounce</code>, <code>useLocalStorage</code>, <code>usePagination</code>, dan <code>useFormValidation</code>.'
  ]
});
