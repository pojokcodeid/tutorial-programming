/* ============================================================
   Pelajaran Angular — 04: Data Binding & Event Handling
   (Roadmap Level 3 — bab Components & Reactivity)
   ============================================================ */
'use strict';

window.ANGULAR_LESSONS = window.ANGULAR_LESSONS || [];

window.ANGULAR_LESSONS.push({
  id: 'data-binding-event',
  title: 'Data Binding & Event Handling',
  chapter: 'Components & Reactivity',
  duration: '20 menit',
  intro: [
    'Antarmuka web yang hidup merespons tindakan pengguna secara seketika: mengetik di kotak pencarian, menekan tombol submit form, berpindah tab, atau membuka dropdown. Di Angular, aliran komunikasi antara kelas komponen dan template HTML diatur melalui <b>empat arah data binding</b>: interpolation, property binding, event binding, dan two-way binding.',
    'Dalam pelajaran ini kita mendalami penanganan event DOM menggunakan tanda kurung <code>(event)</code> seperti <code>(click)</code>, <code>(input)</code>, <code>(change)</code>, dan <code>(submit)</code>, membaca objek <code>$event</code> secara aman tipe, memanfaatkan template reference variable <code>#inputRef</code>, serta memakai <code>[(ngModel)]</code> dengan <code>FormsModule</code>.',
    'Seluruh teknik tersebut langsung kita terapkan ke pola UI state sehari-hari — counter, tabs, toggle, dropdown, dan filter pencarian — sebelum dirangkum menjadi mini-project <b>Interactive Todo</b> yang menyimpan data ke <code>localStorage</code>.'
  ],
  objectives: [
    'Membedakan empat jenis data binding Angular termasuk two-way binding [(ngModel)] dengan FormsModule',
    'Menangani event click, input, change, dan submit serta membaca objek $event dengan tipe aman',
    'Membangun UI state interaktif (tabs, toggle, dropdown, search filter, counter) memakai class/style binding',
    'Membuat mini-project Interactive Todo (CRUD, filter status, search) dengan persistensi localStorage'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Empat Arah Data Binding di Angular</h3><p>Memahami arah aliran data membuat kita langsung tahu sintaks mana yang harus dipilih di template:</p><table><thead><tr><th>Jenis Binding</th><th>Sintaks</th><th>Arah Data</th><th>Contoh Kasus</th></tr></thead><tbody><tr><td><b>Interpolation</b></td><td><code>{{ expr }}</code></td><td>Komponen → Template</td><td>Menampilkan judul, hitungan, atau status</td></tr><tr><td><b>Property Binding</b></td><td><code>[prop]="expr"</code></td><td>Komponen → Template</td><td><code>[disabled]</code>, <code>[src]</code>, <code>[class.active]</code></td></tr><tr><td><b>Event Binding</b></td><td><code>(event)="handler($event)"</code></td><td>Template → Komponen</td><td><code>(click)</code>, <code>(input)</code>, <code>(ngSubmit)</code></td></tr><tr><td><b>Two-Way Binding</b></td><td><code>[(ngModel)]="prop"</code></td><td>Komponen ↔ Template</td><td>Input pencarian, form filter, select dropdown</td></tr></tbody></table><p>Sintaks <code>[()]</code> sering disebut <i>banana in a box</i> (pisang di dalam kotak) untuk mengingat urutannya: kurung siku di luar, kurung lengkung di dalam. Di balik layar, <code>[(ngModel)]="query"</code> sebenarnya adalah singkatan dari <code>[ngModel]="query" (ngModelChange)="query = $event"</code>.</p>'
    },
    {
      type: 'example',
      title: 'Event binding (click), (input), (change), (submit), $event, dan template reference',
      lang: 'typescript',
      output: false,
      code: `// src/app/components/ui-controls/ui-controls.component.ts
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-ui-controls',
  imports: [FormsModule],
  template:
    '<div class="controls">' +
      '<!-- 1. Counter & Toggle dengan (click) dan [class.on] -->' +
      '<button (click)="increment()">Klik: {{ count }}</button>' +
      '<button [class.on]="isDark" (click)="isDark = !isDark">' +
        '{{ isDark ? "Mode Gelap" : "Mode Terang" }}' +
      '</button>' +
      '<!-- 2. Input lewat $event vs Two-way [(ngModel)] -->' +
      '<input [value]="keyword" (input)="onSearch($event)" placeholder="Cari lewat $event" />' +
      '<input [(ngModel)]="keyword" placeholder="Cari lewat ngModel" />' +
      '<!-- 3. Select dropdown dengan (change) -->' +
      '<select (change)="onCategoryChange($event)">' +
        '<option value="all">Semua</option>' +
        '<option value="work">Kerja</option>' +
        '<option value="personal">Pribadi</option>' +
      '</select>' +
      '<!-- 4. Template reference #quickInput pada form submit -->' +
      '<form (submit)="onQuickAdd($event, quickInput)">' +
        '<input #quickInput type="text" placeholder="Tambah cepat..." />' +
        '<button type="submit">Tambah</button>' +
      '</form>' +
    '</div>'
})
export class UiControlsComponent {
  count = 0;
  isDark = false;
  keyword = '';
  category = 'all';

  increment(): void {
    this.count += 1;
  }

  onSearch(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.keyword = input.value;
  }

  onCategoryChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.category = select.value;
  }

  onQuickAdd(event: Event, inputEl: HTMLInputElement): void {
    event.preventDefault();
    const text = inputEl.value.trim();
    if (text) {
      inputEl.value = '';
    }
  }
}`,
      explain: [
        '<code>FormsModule</code> wajib dimasukkan ke array <code>imports</code> komponen agar direktif <code>[(ngModel)]</code> dikenali di template.',
        'Pada <code>(input)</code>, objek <code>$event</code> bertipe <code>Event</code> standar DOM — casting <code>event.target as HTMLInputElement</code> memberi akses aman ke <code>.value</code>.',
        'Memakai <code>(submit)</code> pada form HTML biasa memerlukan <code>event.preventDefault()</code> agar browser tidak me-reload halaman.'
      ]
    },
    {
      type: 'example',
      title: 'Mini-project Interactive Todo (CRUD, filter, search, simpan ke localStorage)',
      lang: 'typescript',
      output: false,
      code: `// src/app/pages/todo/todo.component.ts
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

interface TodoItem {
  id: number;
  title: string;
  done: boolean;
}

@Component({
  selector: 'app-todo',
  imports: [FormsModule],
  templateUrl: './todo.component.html',
  styleUrl: './todo.component.css'
})
export class TodoComponent implements OnInit {
  private readonly storageKey = 'angular_todos_v1';

  todos: TodoItem[] = [];
  newTitle = '';
  searchText = '';
  statusFilter: 'all' | 'active' | 'done' = 'all';
  editingId: number | null = null;
  editingText = '';

  ngOnInit(): void {
    const raw = localStorage.getItem(this.storageKey);
    this.todos = raw ? JSON.parse(raw) : [];
  }

  private save(): void {
    localStorage.setItem(this.storageKey, JSON.stringify(this.todos));
  }

  addTodo(): void {
    const title = this.newTitle.trim();
    if (!title) return;
    this.todos = [{ id: Date.now(), title, done: false }, ...this.todos];
    this.newTitle = '';
    this.save();
  }

  toggleDone(id: number): void {
    this.todos = this.todos.map(t => (t.id === id ? { ...t, done: !t.done } : t));
    this.save();
  }

  startEdit(item: TodoItem): void {
    this.editingId = item.id;
    this.editingText = item.title;
  }

  saveEdit(id: number): void {
    const clean = this.editingText.trim();
    if (!clean) return;
    this.todos = this.todos.map(t => (t.id === id ? { ...t, title: clean } : t));
    this.editingId = null;
    this.save();
  }

  removeTodo(id: number): void {
    this.todos = this.todos.filter(t => t.id !== id);
    this.save();
  }

  filteredTodos(): TodoItem[] {
    const q = this.searchText.trim().toLowerCase();
    return this.todos.filter(t => {
      const matchSearch = t.title.toLowerCase().includes(q);
      const matchStatus =
        this.statusFilter === 'all' ||
        (this.statusFilter === 'active' && !t.done) ||
        (this.statusFilter === 'done' && t.done);
      return matchSearch && matchStatus;
    });
  }
}`,
      explain: [
        '<code>ngOnInit()</code> memuat daftar todo yang tersimpan di <code>localStorage</code> saat komponen pertama kali dibuka.',
        'Setiap mutasi (tambah, toggle, edit, hapus) memperbarui array secara immutable lalu memanggil <code>save()</code> agar data tetap bertahan meski halaman di-refresh.',
        'Filter status menggunakan pola tabs (<code>all | active | done</code>) yang dikombinasikan dengan <code>searchText</code> dari <code>[(ngModel)]</code>.'
      ]
    },
    {
      type: 'example',
      title: 'Template Interactive Todo dengan [(ngModel)], tabs filter, dan mode edit inline',
      lang: 'html',
      output: false,
      code: `<!-- src/app/pages/todo/todo.component.html -->
<section class="todo-box">
  <h2>Interactive Todo</h2>

  <!-- FormsModule otomatis mencegah reload saat memakai (ngSubmit) -->
  <form class="add-row" (ngSubmit)="addTodo()">
    <input [(ngModel)]="newTitle" name="newTitle" placeholder="Tulis tugas baru..." />
    <button type="submit">Tambah</button>
  </form>

  <div class="toolbar">
    <input [(ngModel)]="searchText" placeholder="Cari tugas..." />
    <div class="tabs">
      <button [class.active]="statusFilter === 'all'" (click)="statusFilter = 'all'">Semua</button>
      <button [class.active]="statusFilter === 'active'" (click)="statusFilter = 'active'">Aktif</button>
      <button [class.active]="statusFilter === 'done'" (click)="statusFilter = 'done'">Selesai</button>
    </div>
  </div>

  <ul>
    @for (item of filteredTodos(); track item.id) {
      <li [class.completed]="item.done">
        <input type="checkbox" [checked]="item.done" (change)="toggleDone(item.id)" />
        @if (editingId === item.id) {
          <input [(ngModel)]="editingText" (keyup.enter)="saveEdit(item.id)" />
          <button (click)="saveEdit(item.id)">Simpan</button>
        } @else {
          <span (dblclick)="startEdit(item)">{{ item.title }}</span>
          <button (click)="startEdit(item)">Edit</button>
        }
        <button (click)="removeTodo(item.id)">Hapus</button>
      </li>
    } @empty {
      <li class="empty">Belum ada tugas yang cocok.</li>
    }
  </ul>
</section>`,
      explain: [
        'Ketika <code>FormsModule</code> aktif, event <code>(ngSubmit)</code> pada elemen <code>&lt;form&gt;</code> otomatis memanggil <code>preventDefault()</code> sehingga tidak terjadi reload halaman.',
        'Event modifier Angular seperti <code>(keyup.enter)</code> sangat ringkas untuk langsung menyimpan edit saat pengguna menekan tombol Enter.',
        'Penggunaan <code>[class.active]</code> dan <code>[class.completed]</code> memindahkan seluruh logika tampilan ke CSS alih-alih manipulasi DOM manual.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: Interactive Todo (Tambah, Edit, Toggle, Filter Tabs & Search)',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  .row { display: flex; gap: 6px; margin-bottom: 8px; flex-wrap: wrap; }
  input { padding: 6px 8px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 12.5px; flex: 1; min-width: 120px; }
  button { padding: 6px 10px; border: 1px solid #cbd5e1; background: #fff; border-radius: 6px; cursor: pointer; font-weight: 600; font-size: 12px; }
  button.primary { background: #dd0031; color: #fff; border-color: #dd0031; }
  button.tab.on { background: #0f172a; color: #fff; border-color: #0f172a; }
  ul { list-style: none; padding: 0; margin: 8px 0 0; }
  li { display: flex; align-items: center; gap: 8px; background: #fff; border: 1px solid #e2e8f0; padding: 7px 10px; border-radius: 6px; margin-bottom: 6px; }
  li.done span { text-decoration: line-through; color: #94a3b8; }
  li span { flex: 1; }
</style>
</head>
<body>
<form class="row" id="f">
  <input id="newTodo" placeholder="Tambah tugas Angular..." />
  <button class="primary" type="submit">Tambah</button>
</form>
<div class="row">
  <input id="q" placeholder="Filter pencarian..." />
  <button class="tab on" data-f="all">Semua</button>
  <button class="tab" data-f="active">Aktif</button>
  <button class="tab" data-f="done">Selesai</button>
</div>
<ul id="list"></ul>
<script>
  var todos = [
    { id: 1, title: 'Pahami Event Binding ($event)', done: true },
    { id: 2, title: 'Coba Two-way [(ngModel)]', done: false }
  ];
  var filter = 'all';
  function render() {
    var q = document.getElementById('q').value.toLowerCase();
    var res = todos.filter(function (t) {
      var mQ = t.title.toLowerCase().indexOf(q) !== -1;
      var mF = filter === 'all' || (filter === 'active' && !t.done) || (filter === 'done' && t.done);
      return mQ && mF;
    });
    var ul = document.getElementById('list');
    if (res.length === 0) {
      ul.innerHTML = '<li style="justify-content:center;color:#64748b">@empty: Tidak ada tugas ditemukan</li>';
      return;
    }
    ul.innerHTML = res.map(function (t) {
      return '<li class="' + (t.done ? 'done' : '') + '">' +
        '<input type="checkbox" ' + (t.done ? 'checked' : '') + ' data-t="' + t.id + '"/>' +
        '<span>' + t.title + '</span>' +
        '<button data-e="' + t.id + '">Edit</button>' +
        '<button data-d="' + t.id + '">Hapus</button></li>';
    }).join('');
  }
  document.getElementById('f').onsubmit = function (e) {
    e.preventDefault();
    var inp = document.getElementById('newTodo');
    var v = inp.value.trim();
    if (!v) return;
    todos.unshift({ id: Date.now(), title: v, done: false });
    inp.value = '';
    render();
  };
  document.getElementById('q').oninput = render;
  var tabs = document.querySelectorAll('.tab');
  for (var i = 0; i < tabs.length; i++) {
    tabs[i].onclick = function () {
      for (var j = 0; j < tabs.length; j++) tabs[j].className = 'tab';
      this.className = 'tab on';
      filter = this.getAttribute('data-f');
      render();
    };
  }
  document.getElementById('list').onclick = function (e) {
    var tid = e.target.getAttribute('data-t');
    var eid = e.target.getAttribute('data-e');
    var did = e.target.getAttribute('data-d');
    if (tid) todos = todos.map(function (t) { return String(t.id) === tid ? { id: t.id, title: t.title, done: !t.done } : t; });
    if (did) todos = todos.filter(function (t) { return String(t.id) !== did; });
    if (eid) {
      var cur = todos.filter(function (t) { return String(t.id) === eid; })[0];
      var nxt = prompt('Edit tugas:', cur.title);
      if (nxt && nxt.trim()) todos = todos.map(function (t) { return String(t.id) === eid ? { id: t.id, title: nxt.trim(), done: t.done } : t; });
    }
    render();
  };
  render();
</script>
</body>
</html>`,
      hint: 'Tambahkan todo baru, centang checkbox, klik Edit/Hapus, lalu uji filter tab dan kotak pencarian secara bersamaan.'
    },
    {
      type: 'tip',
      title: 'Gunakan event keyboard spesifik seperti (keyup.enter) atau (keydown.escape)',
      text: '<p>Angular mendukung filter tombol langsung di nama event! Alih-alih memeriksa <code>if (event.key === "Enter")</code> di dalam TypeScript, cukup tulis <code>(keyup.enter)="submit()"</code> atau <code>(keydown.escape)="closeModal()"</code> langsung di template.</p>'
    },
    {
      type: 'warn',
      title: 'Perhatikan atribut name saat memakai [(ngModel)] di dalam <form>',
      text: '<p>Jika elemen <code>&lt;input [(ngModel)]="newTitle"&gt;</code> diletakkan di dalam tag <code>&lt;form&gt;</code> dengan <code>FormsModule</code>, Angular mengharuskan input tersebut memiliki atribut <code>name="..."</code> (atau <code>[ngModelOptions]="{ standalone: true }"</code>), jika tidak akan muncul error runtime.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Event Binding', 'Pengikatan aksi dari DOM ke metode komponen menggunakan tanda kurung <code>(namaEvent)="handler()"</code>.'],
        ['$event', 'Variabel khusus di ekspresi event binding yang membawa payload event DOM atau nilai emit dari komponen anak.'],
        ['Two-Way Binding', 'Sinkronisasi dua arah antara properti komponen dan input template menggunakan sintaks <code>[(ngModel)]</code>.'],
        ['FormsModule', 'Modul Angular yang menyediakan direktif <code>ngModel</code> dan <code>ngSubmit</code> untuk template-driven interaction.'],
        ['ngSubmit', 'Event khusus dari <code>FormsModule</code> pada elemen <code>&lt;form&gt;</code> yang otomatis mencegah reload halaman bawaan browser.'],
        ['Key Event Filtering', 'Fitur template Angular seperti <code>(keyup.enter)</code> untuk memanggil handler hanya saat tombol tertentu ditekan.'],
        ['UI State', 'Kondisi sementara antarmuka seperti tab aktif, dropdown terbuka, atau keyword pencarian.'],
        ['localStorage', 'API penyimpanan key-value persisten di browser yang bertahan meskipun halaman dimuat ulang.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat komponen kecil dengan fitur Tabs (3 tab), Dropdown kategori, dan Counter menggunakan event binding dan <code>[class.active]</code>.</li><li>Bangun mini-project <b>Interactive Todo</b> dengan fitur tambah, edit inline, tandai selesai, hapus, filter status, dan pencarian teks.</li><li>Simpan daftar todo ke <code>localStorage</code> setiap kali berubah dan muat ulang di <code>ngOnInit()</code>, lalu uji dengan menekan F5 di browser.</li><li><b>Checkpoint:</b> kamu mampu memilih antara <code>[prop]</code>, <code>(event)</code>, <code>#ref</code>, dan <code>[(ngModel)]</code> dengan tepat serta membangun antarmuka interaktif lengkap.</li></ol>'
    }
  ],
  recap: [
    'Data binding Angular terbagi menjadi satu arah ke template (<code>{{ }}</code>, <code>[prop]</code>), satu arah ke komponen (<code>(event)</code>), dan dua arah (<code>[(ngModel)]</code>).',
    '<code>$event</code> memberi akses ke detail event DOM maupun data dari komponen, sedangkan <code>#ref</code> langsung menunjuk elemen di template.',
    '<code>FormsModule</code> mengaktifkan <code>[(ngModel)]</code> dan <code>(ngSubmit)</code> yang menjaga halaman tidak ter-reload saat submit form.',
    'Menggabungkan class/event binding dengan <code>localStorage</code> sudah cukup untuk membangun aplikasi interaktif seperti Interactive Todo.'
  ]
});
