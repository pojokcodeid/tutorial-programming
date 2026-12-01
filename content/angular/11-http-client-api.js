/* ============================================================
   Pelajaran Angular — 11: HTTP & REST API Integration
   (Roadmap Level 9 bagian 1 — bab Forms & API)
   ============================================================ */
'use strict';

window.ANGULAR_LESSONS = window.ANGULAR_LESSONS || [];

window.ANGULAR_LESSONS.push({
  id: 'http-client-api',
  title: 'HTTP & REST API Integration',
  chapter: 'Forms & API',
  duration: '24 menit',
  intro: [
    'Hampir setiap aplikasi Angular nyata berkomunikasi dengan server backend melalui REST API. Angular menyediakan <b>HttpClient</b> bawaan yang kuat — bukan sekadar pembungkus <code>fetch()</code> biasa, melainkan klien HTTP berbasis Observable dengan <i>response typing</i> otomatis, serialisasi parameter query yang aman, pembatalan request otomatis, serta dukungan interceptor.',
    'Untuk mengaktifkannya di aplikasi standalone modern, kita cukup memanggil <code>provideHttpClient()</code> di <code>app.config.ts</code>. Setelah itu, seluruh komunikasi jaringan sebaiknya dirapikan ke dalam kelas <b>API Service</b> (<i>API service pattern</i>) agar komponen tidak pernah menyentuh URL endpoint maupun struktur mentah request secara langsung.',
    'Di pelajaran ini kita mempraktikkan method <code>GET</code>, <code>POST</code>, <code>PUT</code>, <code>PATCH</code>, dan <code>DELETE</code>, pengaturan <code>HttpHeaders</code> &amp; <code>HttpParams</code>, pengelolaan empat status UI (loading, success, empty, error), penanganan error termasuk timeout/retry, pagination &amp; search API, hingga upload multipart (<code>FormData</code>) dan download file.'
  ],
  objectives: [
    'Mengaktifkan provideHttpClient() di app.config.ts dan menyuntikkan HttpClient ke dalam API Service',
    'Melakukan operasi GET, POST, PUT, PATCH, DELETE dengan typed response, HttpHeaders, dan HttpParams',
    'Mengelola state loading, success, empty, dan error serta menangani timeout, retry, dan pembatalan request',
    'Mengimplementasikan pagination API, search API, upload FormData, dan download file Blob'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Anatomi HttpClient &amp; Empat State UI</h3><p>Setiap panggilan HTTP tidak langsung selesai dalam sekejap: ia melewati kondisi menunggu, berhasil dengan data, berhasil tetapi kosong, atau gagal karena jaringan/server. Karena itu komponen yang memanggil API wajib memodelkan empat state berikut:</p><table><thead><tr><th>State UI</th><th>Kondisi</th><th>Tampilan ke Pengguna</th></tr></thead><tbody><tr><td><b>Loading</b></td><td>Request sedang berlangsung</td><td>Skeleton / spinner, tombol submit disabled</td></tr><tr><td><b>Success</b></td><td>Respons 2xx tiba dan ada item</td><td>Tabel atau daftar kartu data</td></tr><tr><td><b>Empty</b></td><td>Respons 2xx tiba dengan array <code>[]</code></td><td>Ilustrasi kosong + ajakan tambah data / reset filter</td></tr><tr><td><b>Error</b></td><td>Jaringan putus, timeout, atau status 4xx/5xx</td><td>Pesan ramah + tombol "Coba Lagi"</td></tr></tbody></table><p>Dengan memakai <code>HttpClient</code>, jika sebuah stream Observable dibatalkan (misalnya lewat <code>switchMap</code> saat kata kunci pencarian berubah atau ketika komponen dihancurkan dengan <code>takeUntilDestroyed</code>), Angular otomatis membatalkan request jaringan yang masih menggantung di browser.</p>'
    },
    {
      type: 'example',
      title: 'Setup provideHttpClient dan API Service CRUD lengkap dengan HttpParams & HttpHeaders',
      lang: 'typescript',
      output: false,
      code: `// src/app/app.config.ts
import { ApplicationConfig } from '@angular/core';
import { provideHttpClient, withFetch } from '@angular/common/http';

export const appConfig: ApplicationConfig = {
  providers: [
    provideHttpClient(withFetch())
  ]
};

// src/app/core/services/employee-api.service.ts
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, retry, throwError, timeout } from 'rxjs';

export interface Employee {
  id: number;
  name: string;
  department: string;
}

export interface PagedResponse<T> {
  data: T[];
  total: number;
  page: number;
}

@Injectable({ providedIn: 'root' })
export class EmployeeApiService {
  private http = inject(HttpClient);
  private readonly baseUrl = '/api/employees';

  list(page = 1, search = ''): Observable<PagedResponse<Employee>> {
    let params = new HttpParams().set('page', page).set('limit', 10);
    if (search.trim()) {
      params = params.set('q', search.trim());
    }
    return this.http.get<PagedResponse<Employee>>(this.baseUrl, { params }).pipe(
      timeout(8000),
      retry(1),
      catchError(err => throwError(() => new Error('Gagal memuat karyawan: ' + err.status)))
    );
  }

  create(payload: Omit<Employee, 'id'>): Observable<Employee> {
    const headers = new HttpHeaders({ 'X-Client-Source': 'angular-admin' });
    return this.http.post<Employee>(this.baseUrl, payload, { headers });
  }

  updatePut(id: number, payload: Omit<Employee, 'id'>): Observable<Employee> {
    return this.http.put<Employee>(this.baseUrl + '/' + id, payload);
  }

  updatePatch(id: number, partial: Partial<Employee>): Observable<Employee> {
    return this.http.patch<Employee>(this.baseUrl + '/' + id, partial);
  }

  remove(id: number): Observable<void> {
    return this.http.delete<void>(this.baseUrl + '/' + id);
  }
}`,
      explain: [
        '<code>withFetch()</code> mengonfigurasi <code>HttpClient</code> memakai Fetch API modern di balik layar (wajib untuk performa optimal dan kompatibilitas SSR).',
        '<code>HttpParams</code> bersifat immutable (setiap <code>.set()</code> mengembalikan instance baru), otomatis melakukan URL-encoding aman untuk karakter spasi atau simbol pada parameter pencarian.',
        'Operasi <code>timeout(8000)</code> dan <code>retry(1)</code> aman dipasang pada request <code>GET</code> yang bersifat idempoten, tetapi jangan asal dipasang pada <code>POST</code> agar data tidak tercatat ganda.'
      ]
    },
    {
      type: 'example',
      title: 'Upload Multipart File (FormData), Download File (Blob), & State di Komponen',
      lang: 'typescript',
      output: false,
      code: `// Tambahan metode upload & download pada EmployeeApiService
import { HttpEvent } from '@angular/common/http';

// Upload multipart/form-data dengan pelacakan progress
uploadAvatar(employeeId: number, file: File): Observable<HttpEvent<{ url: string }>> {
  const formData = new FormData();
  formData.append('avatar', file, file.name);
  return this.http.post<{ url: string }>(
    this.baseUrl + '/' + employeeId + '/avatar',
    formData,
    { reportProgress: true, observe: 'events' }
  );
}

// Download file biner (PDF / Excel) memakai responseType: 'blob'
exportCsv(): Observable<Blob> {
  return this.http.get(this.baseUrl + '/export', { responseType: 'blob' });
}

// Pemakaian di komponen dengan Signal state (loading, empty, error)
import { Component, inject, signal, OnInit } from '@angular/core';

@Component({
  selector: 'app-employee-page',
  template:
    '@if (loading()) { <p>Memuat data...</p> }' +
    '@else if (error()) { <p class="err">{{ error() }} <button (click)="load()">Ulangi</button></p> }' +
    '@else if (rows().length === 0) { <p>Data karyawan masih kosong.</p> }' +
    '@else { @for (r of rows(); track r.id) { <div>{{ r.name }}</div> } }'
})
export class EmployeePageComponent implements OnInit {
  private api = inject(EmployeeApiService);
  rows = signal<Employee[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.api.list(1).subscribe({
      next: res => {
        this.rows.set(res.data);
        this.loading.set(false);
      },
      error: err => {
        this.error.set(err.message);
        this.loading.set(false);
      }
    });
  }
}`,
      explain: [
        'Saat mengirim <code>FormData</code>, <b>jangan</b> mengatur header <code>Content-Type: multipart/form-data</code> secara manual — browser yang harus mengisinya otomatis beserta string <code>boundary</code>-nya.',
        'Menambahkan <code>{ reportProgress: true, observe: \'events\' }</code> memungkinkan kita membaca persentase progres unggahan file secara real-time.',
        'Untuk mengunduh file PDF/CSV, gunakan <code>responseType: \'blob\'</code> lalu buat tautan objek sementara memakai <code>URL.createObjectURL(blob)</code>.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: Siklus Request HttpClient (Loading, Success, Empty, Error & Pagination)',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 10px; background: #f8fafc; color: #0f172a; }
  .bar { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 8px; }
  input, button, select { padding: 5px 9px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 12px; background: #fff; }
  button { cursor: pointer; font-weight: 600; }
  button.primary { background: #dd0031; color: #fff; border-color: #dd0031; }
  .box { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px; min-height: 115px; }
  .meta { font-size: 11.5px; color: #475569; margin-top: 8px; }
</style>
</head>
<body>
<div class="bar">
  <input id="q" placeholder="Search API (?q=...)"/>
  <select id="simMode">
    <option value="ok">Server 200 OK</option>
    <option value="empty">Server 200 Empty []</option>
    <option value="err">Server 500 Error</option>
  </select>
  <button class="primary" id="fetchBtn">GET /api/employees</button>
</div>
<div class="box" id="box">Klik tombol GET untuk menjalankan simulasi HttpClient.</div>
<div class="meta" id="meta">Page: 1 · Query: -</div>
<script>
  var db = [
    { id: 1, name: 'Rina Wijaya', dept: 'Engineering' },
    { id: 2, name: 'Budi Santoso', dept: 'Product' },
    { id: 3, name: 'Sari Lestari', dept: 'Finance' },
    { id: 4, name: 'Andi Pratama', dept: 'Engineering' }
  ];
  var page = 1;
  var activeTimer = null;
  function load() {
    if (activeTimer) clearTimeout(activeTimer);
    var box = document.getElementById('box');
    var mode = document.getElementById('simMode').value;
    var q = document.getElementById('q').value.trim().toLowerCase();
    box.innerHTML = '<i>loading() === true: Mengambil /api/employees?page=' + page + (q ? '&q=' + q : '') + '...</i>';
    document.getElementById('meta').textContent = 'Request aktif... (request lama otomatis dibatalkan jika dipicu ulang)';
    activeTimer = setTimeout(function () {
      if (mode === 'err') {
        box.innerHTML = '<b style="color:#dc2626">error(): 500 Internal Server Error</b><p>Gagal memuat data. <button id="retryBtn">Coba Lagi</button></p>';
        document.getElementById('retryBtn').onclick = load;
        document.getElementById('meta').textContent = 'Status: error';
        return;
      }
      var res = mode === 'empty' ? [] : db.filter(function (e) { return e.name.toLowerCase().indexOf(q) !== -1; });
      if (res.length === 0) {
        box.innerHTML = '<b>Empty State:</b> Tidak ada data karyawan yang sesuai.';
      } else {
        var slice = res.slice((page - 1) * 2, page * 2);
        box.innerHTML = '<ul>' + slice.map(function (e) { return '<li><b>' + e.name + '</b> — ' + e.dept + '</li>'; }).join('') + '</ul>' +
          '<button id="p1">Hal 1</button> <button id="p2">Hal 2</button>';
        document.getElementById('p1').onclick = function () { page = 1; load(); };
        document.getElementById('p2').onclick = function () { page = 2; load(); };
      }
      document.getElementById('meta').textContent = 'Status: success · Total cocok: ' + res.length + ' · Page: ' + page;
    }, 450);
  }
  document.getElementById('fetchBtn').onclick = load;
  document.getElementById('q').oninput = function () { page = 1; load(); };
</script>
</body>
</html>`,
      hint: 'Ubah dropdown Server ke 200 OK, Empty [], dan 500 Error, lalu coba ketik kata kunci pencarian untuk melihat simulasi cancellation dan state UI.'
    },
    {
      type: 'tip',
      title: 'Gunakan .subscribe() atau toSignal() karena HttpClient bersifat cold Observable',
      text: '<p>Request dari <code>this.http.get(...)</code> <b>tidak akan pernah dikirim</b> ke jaringan sebelum ada yang men-subscribe-nya (baik lewat <code>.subscribe()</code>, <code>async</code> pipe, atau <code>toSignal()</code>). Jika melihat tab Network kosong saat memanggil service, cek apakah Observable hasil HTTP sudah di-subscribe.</p>'
    },
    {
      type: 'warn',
      title: 'Jangan menaruh logika HTTP mentah langsung di dalam komponen UI',
      text: '<p>Menulis URL endpoint, header otorisasi, atau mapping error langsung di komponen menyulitkan pengujian dan membuat perubahan URL backend harus mengedit puluhan file. Selalu bungkus panggilan HTTP ke dalam API Service khusus per domain (<code>EmployeeApiService</code>, <code>DepartmentApiService</code>).</p>'
    },
    {
      type: 'vocab',
      items: [
        ['provideHttpClient()', 'Provider functional modern untuk mengaktifkan layanan <code>HttpClient</code> di <code>app.config.ts</code>.'],
        ['HttpClient', 'Service resmi Angular untuk melakukan request REST API (GET, POST, PUT, PATCH, DELETE) berbasis Observable.'],
        ['HttpParams', 'Kelas pembantu immutable untuk menyusun query string URL secara aman dan ter-encode otomatis.'],
        ['HttpHeaders', 'Kelas immutable untuk mengatur header HTTP kustom pada request keluar.'],
        ['API Service Pattern', 'Pemisahan seluruh komunikasi jaringan ke service khusus agar komponen tidak terikat detail endpoint.'],
        ['FormData', 'Objek web standar untuk mengirim unggahan file beserta field teks sebagai <code>multipart/form-data</code>.'],
        ['Blob Response', 'Format biner hasil download file (PDF, Excel, gambar) dengan opsi <code>responseType: \'blob\'</code>.'],
        ['Request Cancellation', 'Pembatalan otomatis koneksi HTTP yang belum selesai ketika subscription dibatalkan.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Tambahkan <code>provideHttpClient(withFetch())</code> ke <code>src/app/app.config.ts</code>.</li><li>Buat <code>EmployeeApiService</code> dengan metode lengkap: <code>list(page, search)</code>, <code>getById(id)</code>, <code>create</code>, <code>update</code>, <code>remove</code>, serta <code>uploadAvatar</code> dan <code>exportCsv</code>.</li><li>Buat komponen halaman yang mengonsumsi service tersebut dan menampilkan empat kondisi tampilan secara jelas: <code>loading</code>, <code>success</code>, <code>empty</code>, dan <code>error</code> dengan tombol retry.</li><li><b>Checkpoint:</b> kamu mampu mengintegrasikan seluruh operasi CRUD REST API, pagination, search, upload/download file, serta mengelola state jaringan dengan bersih.</li></ol>'
    }
  ],
  recap: [
    '<code>provideHttpClient(withFetch())</code> mengaktifkan <code>HttpClient</code> secara global di aplikasi standalone Angular.',
    'API Service Pattern merangkum endpoint, <code>HttpParams</code>, <code>HttpHeaders</code>, dan typed response di satu lapisan yang mudah diuji.',
    'Komponen UI harus memodelkan empat state jaringan (loading, success, empty, error) dan menangani pembatalan request saat stream berubah.',
    'Unggahan file memakai <code>FormData</code> tanpa set Content-Type manual, sedangkan unduhan file memakai <code>responseType: \'blob\'</code>.'
  ]
});
