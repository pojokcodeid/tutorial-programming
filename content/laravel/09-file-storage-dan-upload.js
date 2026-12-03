/* ============================================================
   Pelajaran Laravel — 09: File Storage, Upload Aman & Private Download
   (Tahap 7: File, Storage, dan Upload)
   ============================================================ */
'use strict';

window.LARAVEL_LESSONS = window.LARAVEL_LESSONS || [];

window.LARAVEL_LESSONS.push({
  id: 'file-storage-dan-upload',
  title: 'File Storage, Upload Aman & Private Download',
  chapter: 'Validasi, Auth & Storage',
  duration: '17 menit',
  intro: [
    'Mengelola file unggahan pengguna secara langsung memakai fungsi PHP mentah (<code>move_uploaded_file</code>) mengikat kode Anda ke jalur disk lokal. Jika suatu hari aplikasi berpindah dari satu server ke multi-container Podman atau Object Storage seperti <b>Amazon S3 / MinIO</b>, seluruh logika file harus ditulis ulang.',
    'Laravel mengatasi masalah ini lewat lapisan abstraksi <b>Filesystem</b> (dibangun di atas Flysystem) dan facade <code>Storage</code>. Anda cukup berganti nama <i>disk</i> di konfigurasi (<code>local</code>, <code>public</code>, atau <code>s3</code>) tanpa mengubah kode upload atau penghapusan file di controller.',
    'Di pelajaran ini kita membedakan disk <code>local</code> (privat) vs <code>public</code>, membuat symbolic link lewat <code>php artisan storage:link</code>, menyimpan path aman ke database, melayani unduhan file privat yang terotorisasi, serta membersihkan file yatim saat record dihapus.'
  ],
  objectives: [
    'Membedakan disk local (storage/app/private) dan public (storage/app/public + symlink) di config/filesystems.php',
    'Mengunggah, membaca, memindahkan, dan menghapus file secara portabel menggunakan facade Storage',
    'Membuat endpoint download file privat yang dilindungi Policy dan tidak langsung terekspos di folder public/',
    'Menghapus file lampiran secara aman saat record di database diperbarui atau dihapus'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Perbandingan Disk <code>local</code>, <code>public</code>, dan <code>s3</code></h3><p>Aturan emas manajemen file: <b>simpan hanya path relatif file di kolom database</b> (misal <code>attachments/abc123.pdf</code>), bukan isi biner file (BLOB) dan bukan URL domain yang hardcode.</p><table><thead><tr><th>Disk</th><th>Lokasi Penyimpanan</th><th>Akses HTTP Langsung?</th><th>Cocok Untuk</th></tr></thead><tbody><tr><td><code>local</code></td><td><code>storage/app/private</code></td><td><b>Tidak</b> (terlindung dari web server)</td><td>Invoice, dokumen KTP, lampiran tiket rahasia</td></tr><tr><td><code>public</code></td><td><code>storage/app/public</code></td><td><b>Ya</b> (lewat <code>public/storage</code> symlink)</td><td>Avatar profil, gambar katalog produk publik</td></tr><tr><td><code>s3</code></td><td>Bucket S3 / MinIO / R2</td><td>Sesuai visibilitas bucket / Temporary URL</td><td>Aplikasi skala produksi &amp; multi-container stateless</td></tr></tbody></table>`
    },
    {
      type: 'example',
      title: 'Upload Aman, Ganti File Lama, dan Hapus File Saat Record Dihapus',
      lang: 'php',
      output: false,
      code: `<?php
// app/Http/Controllers/TaskAttachmentController.php
use App\Models\Task;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

public function updateAttachment(Request $request, Task $task): RedirectResponse
{
    Gate::authorize('update', $task);

    $request->validate([
        'attachment' => ['required', 'file', 'mimes:pdf,png,jpg', 'max:2048'],
    ]);

    // Hapus file lama terlebih dahulu bila ada
    if ($task->attachment_path && Storage::disk('local')->exists($task->attachment_path)) {
        Storage::disk('local')->delete($task->attachment_path);
    }

    // store() otomatis menghasilkan nama acak unik (hash) agar tidak tabrakan / path traversal
    $path = $request->file('attachment')->store("tasks/{$task->id}", 'local');
    $task->update(['attachment_path' => $path]);

    return back()->with('status', 'Lampiran berhasil diperbarui.');
}

public function download(Task $task): StreamedResponse
{
    Gate::authorize('view', $task);
    abort_unless($task->attachment_path && Storage::disk('local')->exists($task->attachment_path), 404);

    return Storage::disk('local')->download($task->attachment_path, "lampiran-task-{$task->id}.pdf");
}`,
      explain: [
        'Method <code>->store(\'folder\', \'local\')</code> secara otomatis menamai file dengan hash acak aman (misal <code>tasks/5/k9X2a...pdf</code>) sehingga nama asli dari user seperti <code>../../.env</code> tidak pernah dipakai langsung di filesystem.',
        'Karena file disimpan di disk <code>local</code>, pengguna lain tidak bisa menebak URL untuk mengunduhnya—satu-satunya akses adalah melalui controller <code>download()</code> yang dilindungi <code>Gate::authorize(\'view\', $task)</code>.'
      ]
    },
    {
      type: 'example',
      title: 'Membuat Symlink Storage Publik & Konfigurasi Disk S3/MinIO di Podman',
      lang: 'bash',
      output: false,
      code: `# Membuat symbolic link public/storage -> storage/app/public di container Podman
podman compose exec app php artisan storage:link

# Contoh cek isi direktori public setelah symlink dibuat
podman compose exec app ls -la public/`,
      explain: [
        'Setelah <code>storage:link</code> dijalankan, file yang disimpan ke disk <code>public</code> lewat <code>Storage::disk(\'public\')->put(...)</code> otomatis dapat diakses browser melalui <code>asset(\'storage/\' . $path)</code>.',
        'Jika memakai container Podman dengan lebih dari satu replika worker/app, simpan file upload di volume bersama (<code>volumes: uploads</code>) atau langsung arahkan <code>FILESYSTEM_DISK=s3</code> ke object storage seperti MinIO/S3.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: Pemilihan Disk Storage & Akses Download Terotorisasi',
      lang: 'html',
      hint: 'Pilih jenis dokumen dan ubah status otorisasi pengguna untuk melihat perbedaan jalur disk public vs local privat.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; margin: 14px; background: #f8fafc; color: #0f172a; font-size: 13px; }
  .bar { display: flex; gap: 10px; flex-wrap: wrap; background: #fff; padding: 10px; border: 1px solid #e2e8f0; border-radius: 8px; margin-bottom: 10px; }
  select { padding: 6px 8px; border: 1px solid #cbd5e1; border-radius: 6px; }
  pre { background: #0f172a; color: #e2e8f0; padding: 12px; border-radius: 8px; font-size: 12px; margin: 0; overflow-x: auto; }
</style>
</head>
<body>
  <div class="bar">
    <label>Jenis File:
      <select id="kind">
        <option value="avatar">Foto Profil Publik (disk: public)</option>
        <option value="invoice">Invoice / Lampiran Tiket Privat (disk: local)</option>
      </select>
    </label>
    <label>Pengakses:
      <select id="actor">
        <option value="owner">Pemilik Data (Lolos Policy)</option>
        <option value="stranger">Orang Asing (Ditolak Policy)</option>
      </select>
    </label>
  </div>
  <pre id="out"></pre>
  <script>
    var kSel = document.getElementById('kind');
    var aSel = document.getElementById('actor');
    function update() {
      var k = kSel.value, a = aSel.value;
      if (k === 'avatar') {
        document.getElementById('out').textContent =
          'Disk: public (storage/app/public/avatars/u1_hash.jpg)\\n' +
          'DB kolom avatar_path: "avatars/u1_hash.jpg"\\n' +
          'URL Browser: /storage/avatars/u1_hash.jpg (melalui symlink public/storage)\\n' +
          'Hasil untuk ' + a + ': 200 OK — File publik dilayani langsung oleh Nginx tanpa melewati PHP.';
      } else {
        document.getElementById('out').textContent =
          'Disk: local (storage/app/private/tickets/t12_hash.pdf)\\n' +
          'DB kolom attachment_path: "tickets/t12_hash.pdf"\\n' +
          'Akses URL langsung /storage/... -> 404 Not Found (terisolasi dari Nginx!)\\n' +
          'Akses via Controller GET /tickets/12/attachment:\\n' +
          (a === 'owner'
            ? '  Gate::authorize("view", $ticket) -> LOLOS -> Storage::disk("local")->download(...)'
            : '  Gate::authorize("view", $ticket) -> GAGAL -> HTTP 403 Forbidden!');
      }
    }
    kSel.onchange = aSel.onchange = update;
    update();
  </script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Gunakan Storage::temporaryUrl() untuk File Privat di Cloud Object Storage (S3)',
      text: '<p>Ketika aplikasi memakai disk <code>s3</code>, Anda tidak perlu memaksa PHP mengalirkan file besar melalui server aplikasi. Panggil <code>Storage::disk(\'s3\')-&gt;temporaryUrl($path, now()-&gt;addMinutes(5))</code> untuk memberi tautan unduhan bertanda tangan yang kedaluwarsa otomatis dalam 5 menit.</p>'
    },
    {
      type: 'warn',
      title: 'Jangan Pernah Menggunakan Nama File Asli User Tanpa Sanitasi',
      text: '<p>Memanggil <code>storeAs(\'uploads\', $file-&gt;getClientOriginalName())</code> rentan menimpa file milik user lain yang kebetulan bernama sama (<code>laporan.pdf</code>) atau mengandung karakter aneh. Selalu biarkan <code>store()</code> membuat nama hash unik, dan simpan nama asli hanya sebagai metadata di database untuk header unduhan.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Filesystem Disk', 'Konfigurasi target penyimpanan di config/filesystems.php (local, public, s3) yang diakses seragam lewat Storage.'],
        ['Facade Storage', 'Antarmuka seragam Laravel untuk operasi put, get, exists, move, copy, delete, dan download file.'],
        ['Symbolic Link (storage:link)', 'Tautan pintas OS dari public/storage ke storage/app/public agar file publik bisa dilayani web server.'],
        ['Private Download', 'Pola menyajikan file dari disk terproteksi melalui route/controller setelah melewati pengecekan Policy.'],
        ['Object Storage (S3)', 'Layanan penyimpanan objek eksternal (AWS S3, MinIO, Cloudflare R2) yang ideal untuk arsitektur stateless container.'],
        ['Temporary URL', 'Tautan bertanda tangan kriptografis berbatas waktu untuk mengakses objek S3 privat tanpa melewati PHP.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Tambahkan kolom <code>attachment_path</code> pada tabel <code>tasks</code> dan form upload dengan validasi <code>mimes:pdf,png,jpg|max:2048</code>.</li><li>Simpan file ke disk <code>local</code> dan buat route download <code>GET /tasks/{task}/attachment</code> yang dilindungi <code>TaskPolicy::view</code>.</li><li>Pastikan saat tugas dihapus permanen (atau lampiran diganti), file lama ikut dihapus via <code>Storage::disk(\'local\')-&gt;delete()</code>.</li><li><b>Checkpoint:</b> Anda mampu mengelola upload publik maupun file privat secara aman dan portabel tanpa mengikat kode ke path disk lokal.</li></ol>'
    }
  ],
  recap: [
    'Simpan hanya <b>path relatif</b> di database; biarkan file fisik berada di disk <code>Storage</code>.',
    'Gunakan disk <code>public</code> + <code>php artisan storage:link</code> untuk aset publik, dan disk <code>local</code> untuk dokumen privat.',
    'Selalu gunakan <code>->store()</code> agar nama file di-hash acak dan terhindar dari tabrakan maupun path traversal.',
    'Sajikan unduhan file privat melalui Controller yang memeriksa <code>Gate::authorize()</code>.'
  ]
});
