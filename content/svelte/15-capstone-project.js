/* ============================================================
   Pelajaran Svelte — Tahap 14: Capstone Project End-to-End
   ============================================================ */
'use strict';

window.SVELTE_LESSONS = window.SVELTE_LESSONS || [];

window.SVELTE_LESSONS.push({
  id: 'capstone-project',
  title: 'Capstone Project: Aplikasi End-to-End dengan Arsitektur Svelte 5',
  chapter: 'Proyek Akhir',
  duration: '30 menit',
  intro: [
    'Selamat tiba di tahap puncak perjalanan belajar Svelte dari 0 sampai mahir! Pada tahap ini, seluruh potongan puzzle yang sudah kamu pelajari — template syntax, Svelte 5 Runes, component composition &amp; snippets, form validasi, lifecycle &amp; actions, context, transitions, class controller, TypeScript, testing, hingga accessibility &amp; error boundary — dirangkai menjadi satu aplikasi nyata yang utuh.',
    'Di roadmap ini tersedia beberapa pilihan proyek akhir: <b>Kanban Board</b>, <b>Task Management App</b>, <b>Dashboard Analytics</b>, <b>Inventory Management UI</b>, <b>Expense Tracker</b>, <b>E-Commerce Frontend</b>, atau <b>Admin Panel</b>. Pada pelajaran ini kita membedah cetak biru arsitektur end-to-end menggunakan studi kasus utama <b>Kanban Board &amp; Task Manager</b> yang bisa langsung kamu adaptasi ke topik pilihanmu.',
    'Kamu akan menyusun struktur folder produksi, merancang state store berbasis Class TypeScript, memadukan Context untuk theme dan toast, membangun UI accessible dengan animasi halus, menulis tes otomatis, dan melakukan verifikasi akhir berdasarkan kriteria mahir.'
  ],
  objectives: [
    'Merancang struktur folder dan batas tanggung jawab layer aplikasi Svelte skala menengah-besar',
    'Mengimplementasikan state management aplikasi berbasis Class .svelte.ts, Context, dan persistensi lokal',
    'Membangun fitur CRUD lengkap dengan validasi form, empty/loading/error state, serta transisi yang menghormati reduced motion',
    'Menjaga keamanan tipe TypeScript (svelte-check) dan cakupan test (Vitest + Testing Library)',
    'Memverifikasi proyek terhadap seluruh Checklist Capstone & Kriteria Mahir Svelte'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Arsitektur Proyek Capstone (Kanban Board)</h3><p>Agar aplikasi tetap rapi saat fitur bertambah, pisahkan kode ke dalam empat lapisan tegas: <b>Types</b> (kontrak data), <b>State &amp; Context</b> (logika bisnis + shared state), <b>UI Primitives</b> (design system bebas logika bisnis), dan <b>Feature Components</b> (komponen domain Kanban).</p><figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 740 175" width="740" role="img" aria-label="Arsitektur 4 Lapis Capstone Svelte">
        <rect x="20" y="25" width="150" height="110" rx="10" class="u-box"/>
        <text x="95" y="55" class="u-title">1. Types</text>
        <text x="95" y="78" class="u-lbl" text-anchor="middle">Task, ColumnId,</text>
        <text x="95" y="96" class="u-lbl" text-anchor="middle">FilterState</text>

        <line x1="176" y1="80" x2="204" y2="80" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="210" y="25" width="170" height="110" rx="10" class="u-hl"/>
        <text x="295" y="55" class="u-title">2. State &amp; Context</text>
        <text x="295" y="78" class="u-lbl" text-anchor="middle">BoardStore (.svelte.ts)</text>
        <text x="295" y="96" class="u-lbl" text-anchor="middle">Theme &amp; Toast Context</text>

        <line x1="386" y1="80" x2="414" y2="80" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="420" y="25" width="145" height="110" rx="10" class="u-box"/>
        <text x="492" y="55" class="u-title">3. UI Primitives</text>
        <text x="492" y="78" class="u-lbl" text-anchor="middle">Button, Badge, Modal,</text>
        <text x="492" y="96" class="u-lbl" text-anchor="middle">FormField</text>

        <line x1="571" y1="80" x2="599" y2="80" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="605" y="25" width="118" height="110" rx="10" class="u-box"/>
        <text x="664" y="55" class="u-title">4. Features</text>
        <text x="664" y="78" class="u-lbl" text-anchor="middle">Board, Column,</text>
        <text x="664" y="96" class="u-lbl" text-anchor="middle">TaskCard, Form</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 14.1</b> — Pemisahan layer menjaga logika bisnis di BoardStore mudah diuji terpisah dari markup komponen</figcaption></figure>`
    },
    {
      type: 'example',
      title: 'Struktur folder proyek Capstone yang bersih & maintainable',
      lang: 'text',
      output: false,
      code: `svelte-kanban-capstone/
├── src/
│   ├── main.ts
│   ├── App.svelte                   # root provider + <svelte:boundary>
│   ├── styles/tokens.css            # design tokens light & dark mode
│   └── lib/
│       ├── types/board.ts           # interface Task, Priority, ColumnId
│       ├── state/
│       │   ├── board.svelte.ts      # BoardStore class ($state, $derived, CRUD, filter)
│       │   └── board.svelte.test.ts # unit test BoardStore
│       ├── context/
│       │   ├── theme.svelte.ts      # ThemeContext (light/dark)
│       │   └── toast.svelte.ts      # ToastContext (antrean notifikasi)
│       ├── actions/
│       │   └── clickOutside.ts      # reusable DOM action + cleanup
│       └── components/
│           ├── ui/                  # Button.svelte, Modal.svelte, FormField.svelte, Badge.svelte
│           └── board/               # KanbanBoard.svelte, Column.svelte, TaskCard.svelte, TaskModal.svelte
└── tests/
    └── kanban-flow.test.ts          # component integration test (@testing-library/svelte)`,
      explain: [
        'Struktur ini memisahkan komponen UI umum (<code>ui/</code>) dari komponen domain bisnis (<code>board/</code>) sehingga primitives dapat dipakai ulang bila kelak proyek berkembang.',
        'Setiap folder memiliki peran jelas dan tidak saling mengimpor melingkar (<i>no circular dependency</i>).'
      ]
    },
    {
      type: 'example',
      title: 'State Layer utama: BoardStore (src/lib/state/board.svelte.ts)',
      lang: 'ts',
      output: false,
      code: `export type ColumnId = 'todo' | 'doing' | 'done';
export type Priority = 'low' | 'medium' | 'high';

export interface Task {
  id: string;
  title: string;
  description: string;
  column: ColumnId;
  priority: Priority;
  createdAt: number;
}

export class BoardStore {
  tasks = $state<Task[]>([]);
  search = $state('');
  priorityFilter = $state<Priority | 'all'>('all');

  filteredTasks = $derived.by(() => {
    const q = this.search.trim().toLowerCase();
    return this.tasks.filter((t) => {
      const okQ = !q || t.title.toLowerCase().includes(q);
      const okP = this.priorityFilter === 'all' || t.priority === this.priorityFilter;
      return okQ && okP;
    });
  });

  byColumn = $derived({
    todo: this.filteredTasks.filter((t) => t.column === 'todo'),
    doing: this.filteredTasks.filter((t) => t.column === 'doing'),
    done: this.filteredTasks.filter((t) => t.column === 'done')
  });

  addTask(input: Omit<Task, 'id' | 'createdAt'>) {
    this.tasks.push({
      ...input,
      id: crypto.randomUUID(),
      createdAt: Date.now()
    });
  }

  moveTask(id: string, nextColumn: ColumnId) {
    const task = this.tasks.find((t) => t.id === id);
    if (task) task.column = nextColumn;
  }

  deleteTask(id: string) {
    this.tasks = this.tasks.filter((t) => t.id !== id);
  }
}`,
      explain: [
        '<code>byColumn</code> otomatis ter-update dari <code>filteredTasks</code> yang ter-update dari <code>tasks</code>, <code>search</code>, dan <code>priorityFilter</code> — rantai reaktivitas murni tanpa satu pun <code>$effect</code> tambahan!',
        'Untuk persistensi ke <code>localStorage</code>, kamu bisa menambahkan <code>$effect</code> dengan <code>$state.snapshot(this.tasks)</code> di tempat inisialisasi store (atau di root komponen via <code>$effect.root</code>).'
      ]
    },
    {
      type: 'text',
      html: '<h3>Checklist Akhir &amp; Kriteria Sudah Mahir Svelte</h3><p>Sebelum menyatakan Capstone Project selesai, lakukan audit menyeluruh terhadap daftar berikut:</p><table class="vocab"><tr><th>Aspek</th><th>Syarat Lulus Verifikasi</th></tr><tr><td><b>Arsitektur &amp; Komponen</b></td><td>Komponen terpecah rapi, reusable, memakai <code>$props()</code>, callback props, dan snippets secara tepat.</td></tr><tr><td><b>Reactivity &amp; State</b></td><td>Memakai <code>$state</code>, <code>$derived</code>, dan <code>$effect</code> dengan benar; bebas reactive loop dan bebas <code>$effect</code> pengganti derived.</td></tr><tr><td><b>State Sharing &amp; Form</b></td><td>Theme/Toast memakai Context API; form CRUD memiliki validasi per field, error accessible, dan status loading/empty/error.</td></tr><tr><td><b>UX, A11y &amp; Motion</b></td><td>Animasi <code>transition:</code>/<code>animate:flip</code> menghormati <code>prefers-reduced-motion</code>; navigasi keyboard penuh; nol warning <code>svelte-check</code>.</td></tr><tr><td><b>TypeScript &amp; Testing</b></td><td><code>npx svelte-check</code> lolos tanpa <code>any</code>; unit test state dan component test Vitest seluruhnya hijau.</td></tr></table>'
    },
    {
      type: 'tip',
      title: 'Langkah Selanjutnya Setelah Mahir Svelte',
      text: 'Setelah menuntaskan Capstone di Svelte + Vite, kamu siap melangkah ke <b>SvelteKit</b> (framework fullstack resmi di atas Svelte untuk file-based routing, SSR, load functions, form actions, dan adapter deployment) dengan bekal komponen dan Runes yang sudah kokoh!'
    },
    {
      type: 'vocab',
      items: [
        ['Domain component', 'Komponen khusus fitur bisnis aplikasi (mis. TaskCard, KanbanColumn) yang memakai UI primitives.'],
        ['UI Primitive', 'Komponen dasar generik tanpa logika bisnis (Button, Modal, Input, Badge) yang dapat dipakai di seluruh aplikasi.'],
        ['Snapshot persistence', 'Menyimpan hasil $state.snapshot(data) ke localStorage/API agar bebas Proxy dan aman diserialisasi ke JSON.'],
        ['End-to-end architecture', 'Susunan proyek lengkap dari kontrak tipe, state layer, UI, error boundary, aksesibilitas, hingga pengujian otomatis.']
      ]
    }
  ],
  recap: [
    'Pisahkan proyek Capstone menjadi empat layer jelas: Types, State/Context, UI Primitives, dan Feature Components.',
    'Bangun state layer dengan Class .svelte.ts ($state + $derived) agar logika bisnis mudah diuji tanpa menyentuh DOM.',
    'Pastikan svelte-check, audit navigasi keyboard/a11y, reduced motion, dan test Vitest semuanya lulus sebelum rilis.',
    'Dokumentasikan arsitektur komponen dan store secara singkat di README proyek sebagai penutup Capstone.'
  ]
});
