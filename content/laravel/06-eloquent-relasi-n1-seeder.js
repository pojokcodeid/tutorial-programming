/* ============================================================
   Pelajaran Laravel — 06: Relasi Eloquent, Eager Loading (N+1) & Seeder
   (Tahap 4 Bagian 2: Relasi, N+1, Factory, Seeder, Pagination)
   ============================================================ */
'use strict';

window.LARAVEL_LESSONS = window.LARAVEL_LESSONS || [];

window.LARAVEL_LESSONS.push({
  id: 'eloquent-relasi-n1-seeder',
  title: 'Relasi Eloquent, Eager Loading (N+1) & Seeder',
  chapter: 'Database & Eloquent ORM',
  duration: '20 menit',
  intro: [
    'Data dunia nyata hampir selalu saling terhubung: seorang <code>User</code> memiliki banyak <code>Task</code>, satu <code>Task</code> memiliki banyak <code>Tag</code>, dan sebuah <code>Comment</code> bisa menempel pada <code>Task</code> maupun <code>Ticket</code>. Eloquent memodelkan hubungan ini secara deklaratif lewat method relasi langsung di kelas Model.',
    'Namun penggunaan relasi tanpa sadar sering memicu jebakan performa paling terkenal di ORM: <b>Masalah N+1 Query</b>—ketika menampilkan 50 tugas beserta nama pemiliknya justru mengeksekusi 51 query SQL terpisah akibat <i>lazy loading</i> di dalam perulangan.',
    'Di pelajaran ini kita mempelajari empat jenis relasi utama (<code>hasOne</code>, <code>hasMany</code>/<code>belongsTo</code>, <code>belongsToMany</code>, dan <code>morphMany</code>), memperbaiki N+1 dengan <b>Eager Loading</b> (<code>with()</code>), menyusun pencarian/filter/pagination, serta mengisi data uji menggunakan <b>Factory</b> dan <b>Seeder</b>.'
  ],
  objectives: [
    'Mendefinisikan relasi One-to-One, One-to-Many, Many-to-Many (pivot), dan Polymorphic di Eloquent',
    'Mendeteksi dan mengatasi masalah N+1 query menggunakan Eager Loading with() dan load()',
    'Membangun query pencarian, filter kondisional (when), sorting, dan pagination dengan withQueryString()',
    'Membuat data dummy realistis yang terhubung antar-relasi memakai Model Factory dan Seeder'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Mengenal Masalah N+1 Query vs Eager Loading (<code>with()</code>)</h3><p>Jika Anda mengambil 20 baris tugas dengan <code>Task::all()</code> (<b>1 query</b>) lalu di Blade memanggil <code>{{ $task-&gt;user-&gt;name }}</code> untuk tiap baris, Eloquent mengeksekusi <b>20 query tambahan</b> (<code>SELECT * FROM users WHERE id = ?</code>)—total <b>21 query</b>. Dengan <code>Task::with(\'user\')-&gt;get()</code>, Eloquent mengumpulkan semua <code>user_id</code> lalu mengambil seluruh pemilik sekaligus dalam <b>1 query</b> memakai klausa <code>WHERE id IN (...)</code> (total hanya <b>2 query</b>).</p><figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 205" width="760" role="img" aria-label="Perbandingan Lazy Loading N+1 (1 + 20 query) dengan Eager Loading with() (2 query)">
        <rect x="16" y="20" width="348" height="165" rx="8" class="u-box"/>
        <text x="190" y="46" class="u-title">Lazy Loading (Masalah N+1)</text>
        <text x="190" y="72" class="u-lbl" text-anchor="middle">Query 1: SELECT * FROM tasks LIMIT 20</text>
        <text x="190" y="94" class="u-lbl" text-anchor="middle">Loop #1: SELECT * FROM users WHERE id=1</text>
        <text x="190" y="112" class="u-lbl" text-anchor="middle">Loop #2: SELECT * FROM users WHERE id=2</text>
        <text x="190" y="130" class="u-lbl" text-anchor="middle">... hingga Loop #20</text>
        <text x="190" y="162" class="u-sub" text-anchor="middle">Total: 21 Query SQL (Melambat drastis!)</text>

        <rect x="396" y="20" width="348" height="165" rx="8" class="u-hl"/>
        <text x="570" y="46" class="u-title">Eager Loading — with('user')</text>
        <text x="570" y="76" class="u-lbl" text-anchor="middle">Query 1: SELECT * FROM tasks LIMIT 20</text>
        <text x="570" y="102" class="u-lbl" text-anchor="middle">Query 2: SELECT * FROM users</text>
        <text x="570" y="120" class="u-lbl" text-anchor="middle">         WHERE id IN (1, 2, 5, ...)</text>
        <text x="570" y="162" class="u-sub" text-anchor="middle">Total: Konstan 2 Query SQL</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 6.1</b> — Eager loading menjaga jumlah query tetap konstan berapa pun jumlah baris pada halaman.</figcaption></figure>`
    },
    {
      type: 'example',
      title: 'Empat Jenis Relasi Eloquent (1-1, 1-N, M-N, Polymorphic) & Query Filter',
      lang: 'php',
      output: false,
      code: `<?php
// app/Models/Task.php
public function user(): BelongsTo
{
    return $this->belongsTo(User::class); // Inverse One-to-Many
}

public function tags(): BelongsToMany
{
    return $this->belongsToMany(Tag::class)->withTimestamps(); // Many-to-Many (pivot task_tag)
}

public function comments(): MorphMany
{
    return $this->morphMany(Comment::class, 'commentable'); // Polymorphic
}

// app/Models/User.php
public function profile(): HasOne
{
    return $this->hasOne(Profile::class); // One-to-One
}

// Query Eager Loading + Filter + Search + Sorting + Pagination
$tasks = Task::query()
    ->with(['user:id,name', 'category:id,name', 'tags:id,name'])
    ->when($request->filled('search'), function ($q) use ($request) {
        $q->where('title', 'like', '%' . $request->string('search') . '%');
    })
    ->when($request->filled('status'), fn ($q) => $q->where('status', $request->string('status')))
    ->orderByDesc('is_pinned')
    ->latest()
    ->paginate(15)
    ->withQueryString();`,
      explain: [
        'Menyebutkan kolom tertentu di <code>with([\'user:id,name\'])</code> menghemat memori karena tidak menarik kolom besar atau sensitif seperti <code>password</code>; wajib menyertakan <code>id</code> agar Eloquent dapat mencocokkan kunci relasi.',
        'Pada relasi Polymorphic <code>morphMany</code>, tabel <code>comments</code> menyimpan sepasang kolom <code>commentable_id</code> dan <code>commentable_type</code> sehingga bisa dipakai oleh <code>Task</code> maupun <code>Ticket</code> sekaligus.',
        '<code>withQueryString()</code> mempertahankan parameter <code>?search=...&amp;status=...</code> saat pengguna berpindah ke halaman pagination berikutnya.'
      ]
    },
    {
      type: 'example',
      title: 'Factory & Seeder untuk Data Relasional Terstruktur',
      lang: 'php',
      output: false,
      code: `<?php
// database/factories/TaskFactory.php
public function definition(): array
{
    return [
        'user_id' => User::factory(),
        'category_id' => Category::factory(),
        'title' => fake()->sentence(4),
        'description' => fake()->paragraph(),
        'priority' => fake()->randomElement(['low', 'medium', 'high']),
        'status' => fake()->randomElement(['todo', 'in_progress', 'done']),
    ];
}

// database/seeders/DatabaseSeeder.php
public function run(): void
{
    $categories = Category::factory(4)->create();
    $tags = Tag::factory(6)->create();

    User::factory(5)->create()->each(function (User $user) use ($categories, $tags) {
        $tasks = Task::factory(4)
            ->recycle($categories)
            ->for($user)
            ->create();

        $tasks->each(fn (Task $task) => $task->tags()->attach($tags->random(2)));
    });
}`,
      explain: [
        'Helper <code>->recycle($categories)</code> mencegah Factory membuat ratusan kategori baru secara tidak perlu—ia memakai ulang koleksi kategori yang sudah dibuat sebelumnya.',
        '<code>->for($user)</code> secara otomatis mengisi foreign key <code>user_id</code> pada setiap tugas yang dibuat, sedangkan <code>attach()</code> mengisi tabel pivot <code>task_tag</code>.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: Detektor Query N+1 vs Eager Loading',
      lang: 'html',
      hint: 'Ubah jumlah baris tugas dan alihkan mode Lazy vs Eager Loading untuk mengamati lonjakan query SQL yang dihasilkan.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; margin: 14px; background: #f8fafc; color: #0f172a; font-size: 13px; }
  .bar { display: flex; gap: 10px; flex-wrap: wrap; align-items: center; margin-bottom: 10px; background: #fff; padding: 10px; border: 1px solid #e2e8f0; border-radius: 8px; }
  .metrics { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-bottom: 10px; }
  .m { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; text-align: center; }
  .m b { font-size: 20px; display: block; }
  .bad { color: #dc2626; }
  .ok { color: #16a34a; }
  pre { background: #0f172a; color: #e2e8f0; padding: 10px; border-radius: 6px; font-size: 11.5px; max-height: 165px; overflow: auto; margin: 0; }
</style>
</head>
<body>
  <div class="bar">
    <label>Jumlah Task: <b id="cntLbl">15</b> <input id="cnt" type="range" min="5" max="50" value="15"></label>
    <label><input id="eager" type="checkbox"> Aktifkan <code>with(['user', 'category'])</code></label>
  </div>
  <div class="metrics">
    <div class="m"><span>Total Query SQL</span><b id="qTotal"></b></div>
    <div class="m"><span>Estimasi Waktu DB</span><b id="qTime"></b></div>
    <div class="m"><span>Status Performa</span><b id="qStat"></b></div>
  </div>
  <pre id="sqlLog"></pre>
  <script>
    var cnt = document.getElementById('cnt');
    var eager = document.getElementById('eager');
    function update() {
      var n = parseInt(cnt.value, 10);
      var isEager = eager.checked;
      document.getElementById('cntLbl').textContent = n;
      var total = isEager ? 3 : (1 + n * 2);
      var qTotal = document.getElementById('qTotal');
      qTotal.textContent = total + ' queries';
      qTotal.className = isEager ? 'ok' : 'bad';
      document.getElementById('qTime').textContent = (total * 1.4).toFixed(1) + ' ms';
      var qStat = document.getElementById('qStat');
      qStat.textContent = isEager ? 'Optimal (Konstan)' : 'Bottleneck N+1!';
      qStat.className = isEager ? 'ok' : 'bad';
      var lines = ['1. SELECT * FROM tasks LIMIT ' + n + ';'];
      if (isEager) {
        lines.push('2. SELECT id, name FROM users WHERE id IN (1, 2, 3, ...);');
        lines.push('3. SELECT id, name FROM categories WHERE id IN (1, 2);');
      } else {
        for (var i = 1; i <= Math.min(n, 6); i++) {
          lines.push((i * 2) + '. SELECT * FROM users WHERE id = ' + ((i % 4) + 1) + ';');
          lines.push((i * 2 + 1) + '. SELECT * FROM categories WHERE id = ' + ((i % 2) + 1) + ';');
        }
        if (n > 6) lines.push('... (+ ' + ((n - 6) * 2) + ' query berulang lainnya)');
      }
      document.getElementById('sqlLog').textContent = lines.join('\\n');
    }
    cnt.oninput = eager.onchange = update;
    update();
  </script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Aktifkan Model::preventLazyLoading() Saat Local Development',
      text: '<p>Letakkan <code>Model::preventLazyLoading(! app()-&gt;isProduction());</code> di <code>AppServiceProvider::boot()</code>. Begitu ada kode view/resource yang mengakses relasi tanpa <code>with()</code>, Laravel langsung melempar <code>LazyLoadingViolationException</code> sehingga N+1 tertangkap sebelum rilis.</p>'
    },
    {
      type: 'warn',
      title: 'Hati-Hati Menggunakan paginate() Tanpa Indeks atau Kolom Seleksi Saat Data Besar',
      text: '<p>Memfilter <code>WHERE status = ?</code> dan mengurutkan <code>ORDER BY created_at DESC</code> pada jutaan baris tanpa indeks gabungan akan memaksa full table scan. Pastikan kolom yang sering muncul di klausa <code>where</code> atau <code>orderBy</code> memiliki <code>->index()</code> di migration.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Eager Loading (with)', 'Memuat relasi di muka menggunakan query IN() sehingga jumlah query SQL tetap konstan.'],
        ['Lazy Loading', 'Memuat relasi hanya saat properti relasi diakses di loop—penyebab utama masalah N+1 query.'],
        ['N+1 Problem', 'Antipattern performa ketika 1 query daftar induk memicu N query anak tambahan di dalam perulangan.'],
        ['Pivot Table', 'Tabel perantara (misal task_tag) yang menghubungkan dua model dalam relasi Many-to-Many.'],
        ['Polymorphic Relation', 'Relasi (morphTo / morphMany) tempat satu model anak bisa dimiliki oleh beberapa tipe model induk berbeda.'],
        ['Model Factory', 'Blueprint generator data palsu berbasis Faker untuk seeding dan automated testing.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat relasi <code>User hasMany Task</code>, <code>Task belongsTo Category</code>, dan <code>Task belongsToMany Tag</code> beserta migration tabel pivot <code>task_tag</code>.</li><li>Buat <code>TaskFactory</code> dan jalankan <code>DatabaseSeeder</code> di container Podman dengan <code>podman compose exec app php artisan db:seed</code>.</li><li>Aktifkan <code>Model::preventLazyLoading()</code> sementara, buka halaman daftar tugas, dan perbaiki semua N+1 memakai <code>with()</code>.</li><li><b>Checkpoint:</b> Anda mampu memodelkan seluruh relasi Eloquent, mencegah N+1, membangun filter + pagination, serta membuat Seeder dan Factory.</li></ol>'
    }
  ],
  recap: [
    'Pilih tipe relasi Eloquent yang sesuai: <code>hasOne</code>, <code>hasMany</code>/<code>belongsTo</code>, <code>belongsToMany</code>, atau <code>morphMany</code>.',
    'Selalu pakai <code>with()</code> untuk relasi yang dirender di daftar agar terhindar dari bottleneck N+1 query.',
    'Gunakan <code>Model::preventLazyLoading()</code> di lingkungan local sebagai penjaga otomatis terhadap N+1.',
    'Kombinasikan <code>Factory</code> dan <code>Seeder</code> agar data uji konsisten di seluruh lingkungan tim.'
  ]
});
