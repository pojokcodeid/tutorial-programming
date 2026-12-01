/* ============================================================
   Pelajaran Angular — 12: Functional HTTP Interceptors
   (Roadmap Level 9 bagian 2 — bab Forms & API)
   ============================================================ */
'use strict';

window.ANGULAR_LESSONS = window.ANGULAR_LESSONS || [];

window.ANGULAR_LESSONS.push({
  id: 'http-interceptors',
  title: 'Functional HTTP Interceptors',
  chapter: 'Forms & API',
  duration: '22 menit',
  intro: [
    'Bayangkan kamu memiliki 30 endpoint di berbagai API Service dan semuanya butuh header <code>Authorization: Bearer &lt;token&gt;</code>, pelacakan loading bar global, pencatatan log request saat development, serta penanganan error <code>401/500</code> secara seragam. Menyalin kode itu di 30 tempat jelas mustahil dirawat — itulah tugas <b>HTTP Interceptor</b>.',
    'Di Angular modern, interceptor ditulis sebagai fungsi sederhana bertipe <code>HttpInterceptorFn</code> dan didaftarkan lewat <code>withInterceptors([...])</code> di dalam <code>provideHttpClient()</code>. Setiap request yang keluar dan response yang kembali otomatis melewati rantai interceptor secara berurutan.',
    'Di pelajaran ini kita membangun rangkaian functional interceptors untuk menyisipkan header &amp; token, menampilkan indikator loading global, melakukan logging development, menangani error global serta retry aman untuk request idempoten, lalu menyatukannya dalam mini-project <b>Employee Management API</b>.'
  ],
  objectives: [
    'Memahami alur eksekusi pipeline HttpInterceptorFn dan pendaftaran via withInterceptors()',
    'Membuat interceptor untuk header Authorization, global loading indicator, dan logging development',
    'Menerapkan global error handling serta aturan retry yang aman pada request GET',
    'Merangkai seluruh materi HTTP + Interceptor ke dalam mini-project Employee Management API'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Alur Pipeline Functional HTTP Interceptor</h3><p>Interceptor bekerja seperti gerbang dua arah: saat request meluncur keluar menuju server, ia memodifikasi salinan request (karena <code>HttpRequest</code> bersifat <b>immutable</b> dan wajib di-<code>clone()</code>); lalu saat response kembali, operator RxJS pada <code>next(clonedReq).pipe(...)</code> mencegat hasil sukses maupun error.</p><figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 195" width="760" role="img" aria-label="Pipeline HttpInterceptorFn dari HttpClient menuju Server dan kembali">
        <rect x="20" y="62" width="135" height="72" rx="8" class="u-box"/>
        <text x="87" y="92" class="u-title">API Service</text>
        <text x="87" y="112" class="u-lbl" text-anchor="middle">http.get(&apos;/employees&apos;)</text>

        <line x1="160" y1="86" x2="205" y2="86" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="210" y="34" width="150" height="128" rx="8" class="u-hd"/>
        <text x="285" y="62" class="u-title">1. authInterceptor</text>
        <text x="285" y="84" class="u-lbl" text-anchor="middle">req.clone(Bearer)</text>
        <text x="285" y="116" class="u-title">2. loadingInterceptor</text>
        <text x="285" y="138" class="u-lbl" text-anchor="middle">show() -&gt; finalize hide()</text>

        <line x1="366" y1="86" x2="412" y2="86" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="418" y="34" width="145" height="128" rx="8" class="u-hl"/>
        <text x="490" y="68" class="u-title">3. errorInterceptor</text>
        <text x="490" y="90" class="u-lbl" text-anchor="middle">retry GET aman</text>
        <text x="490" y="112" class="u-lbl" text-anchor="middle">tangani 401 / 500</text>

        <line x1="569" y1="86" x2="615" y2="86" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="620" y="62" width="120" height="72" rx="8" class="u-box"/>
        <text x="680" y="92" class="u-title">Backend API</text>
        <text x="680" y="112" class="u-lbl" text-anchor="middle">JSON Response</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 12.1</b> — Urutan pendaftaran di <code>withInterceptors([a, b, c])</code> menentukan urutan request keluar (<code>a → b → c</code>) dan response kembali (<code>c → b → a</code>).</figcaption></figure>`
    },
    {
      type: 'example',
      title: 'Menulis authInterceptor, loadingInterceptor, loggingInterceptor, dan errorInterceptor',
      lang: 'typescript',
      output: false,
      code: `// src/app/core/interceptors/app.interceptors.ts
import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject, isDevMode } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, finalize, retry, tap, throwError, timer } from 'rxjs';
import { LoadingService } from '../services/loading.service';
import { AuthService } from '../services/auth.service';

// 1. Tambah header standar & Authorization Bearer token
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(AuthService).accessToken();
  const cloned = req.clone({
    setHeaders: {
      'X-App-Client': 'angular-hris',
      ...(token ? { Authorization: 'Bearer ' + token } : {})
    }
  });
  return next(cloned);
};

// 2. Indikator loading global (pakai counter agar aman untuk request paralel)
export const loadingInterceptor: HttpInterceptorFn = (req, next) => {
  const loader = inject(LoadingService);
  loader.start();
  return next(req).pipe(finalize(() => loader.stop()));
};

// 3. Logging khusus mode development
export const loggingInterceptor: HttpInterceptorFn = (req, next) => {
  if (!isDevMode()) return next(req);
  const started = Date.now();
  return next(req).pipe(
    tap(() => console.log('[HTTP]', req.method, req.url, Date.now() - started + 'ms'))
  );
};

// 4. Retry aman (hanya GET & bukan 4xx) + Global error handling
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  return next(req).pipe(
    retry({
      count: req.method === 'GET' ? 2 : 0,
      delay: (err: HttpErrorResponse) => {
        if (err.status >= 400 && err.status < 500) return throwError(() => err);
        return timer(600);
      }
    }),
    catchError((err: HttpErrorResponse) => {
      if (err.status === 401) router.navigate(['/login']);
      return throwError(() => err);
    })
  );
};`,
      explain: [
        'Objek <code>req</code> tidak boleh dimutasi langsung; gunakan <code>req.clone({ setHeaders: ... })</code> untuk membuat salinan baru dengan header tambahan.',
        'Operator <code>finalize()</code> di <code>loadingInterceptor</code> dijamin selalu berjalan baik saat request sukses, error, maupun dibatalkan oleh user.',
        'Retry hanya diaktifkan pada method <code>GET</code> dan kesalahan server/jaringan (bukan error 4xx seperti validasi 400 atau 401) supaya tidak memicu duplikasi <code>POST</code>.'
      ]
    },
    {
      type: 'example',
      title: 'Mendaftarkan interceptors di app.config.ts & LoadingService berbasis counter Signal',
      lang: 'typescript',
      output: false,
      code: `// src/app/core/services/loading.service.ts
import { Injectable, computed, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class LoadingService {
  private activeCount = signal(0);
  readonly isLoading = computed(() => this.activeCount() > 0);

  start(): void {
    this.activeCount.update(c => c + 1);
  }

  stop(): void {
    this.activeCount.update(c => Math.max(0, c - 1));
  }
}

// src/app/app.config.ts — Mendaftarkan seluruh functional interceptors
import { ApplicationConfig } from '@angular/core';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import {
  authInterceptor,
  loadingInterceptor,
  loggingInterceptor,
  errorInterceptor
} from './core/interceptors/app.interceptors';

export const appConfig: ApplicationConfig = {
  providers: [
    provideHttpClient(
      withFetch(),
      withInterceptors([authInterceptor, loadingInterceptor, loggingInterceptor, errorInterceptor])
    )
  ]
};`,
      explain: [
        'Memakai penghitung angka (<code>activeCount</code>) di <code>LoadingService</code> sangat penting: jika ada 3 request paralel lalu request pertama selesai duluan, loading bar tetap menyala sampai ketiganya selesai.',
        'Urutan array di <code>withInterceptors([...])</code> berarti request masuk ke <code>authInterceptor</code> dulu, lalu <code>loadingInterceptor</code>, <code>loggingInterceptor</code>, dan <code>errorInterceptor</code>.',
        'Fungsi <code>isDevMode()</code> memastikan log request otomatis tidak membanjiri console saat aplikasi di-build untuk produksi.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: Rantai Eksekusi HTTP Interceptors (Auth, Loading Counter, Retry & Error)',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 10px; background: #f8fafc; color: #0f172a; }
  .bar { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 8px; align-items: center; }
  button { padding: 6px 10px; border: 1px solid #cbd5e1; background: #fff; border-radius: 6px; cursor: pointer; font-weight: 600; font-size: 12px; }
  button.primary { background: #dd0031; color: #fff; border-color: #dd0031; }
  .loader { height: 5px; background: #e2e8f0; border-radius: 99px; overflow: hidden; margin-bottom: 8px; }
  .loader > div { height: 100%; width: 0; background: #dd0031; transition: width .2s; }
  .loader.on > div { width: 100%; }
  .log { background: #0f172a; color: #e2e8f0; font-family: monospace; font-size: 11.5px; padding: 10px; border-radius: 8px; min-height: 120px; white-space: pre-wrap; line-height: 1.5; }
</style>
</head>
<body>
<div class="bar">
  <button class="primary" id="bGet">GET /employees (200 OK)</button>
  <button id="bPost">POST /employees (No Retry)</button>
  <button id="b401">GET /secret (401 Unauth)</button>
  <button id="b503">GET /flaky (503 Retry 2x)</button>
</div>
<div class="loader" id="bar"><div></div></div>
<div class="log" id="log">Klik salah satu tombol request untuk melacak perjalanan interceptor...</div>
<script>
  var active = 0;
  function log(msg) {
    var el = document.getElementById('log');
    el.textContent += '\\n' + msg;
  }
  function setLoad(d) {
    active = Math.max(0, active + d);
    document.getElementById('bar').className = 'loader' + (active > 0 ? ' on' : '');
  }
  function send(method, url, status) {
    document.getElementById('log').textContent = '>>> Mulai ' + method + ' ' + url;
    log('1. authInterceptor: req.clone({ Authorization: "Bearer eyJ..." })');
    setLoad(1);
    log('2. loadingInterceptor: activeRequests = ' + active);
    var tries = 0;
    function attempt() {
      tries++;
      setTimeout(function () {
        if (status === 503 && tries <= 2) {
          log('3. errorInterceptor: status 503 pada GET -> retry ke-' + tries);
          attempt();
          return;
        }
        if (status === 401) {
          log('3. errorInterceptor: 401 Unauthorized -> redirect ke /login');
        } else {
          log('3. loggingInterceptor: [' + method + '] ' + url + ' -> status ' + status);
        }
        setLoad(-1);
        log('4. loadingInterceptor (finalize): activeRequests = ' + active);
      }, 350);
    }
    attempt();
  }
  document.getElementById('bGet').onclick = function () { send('GET', '/employees', 200); };
  document.getElementById('bPost').onclick = function () { send('POST', '/employees', 201); };
  document.getElementById('b401').onclick = function () { send('GET', '/secret', 401); };
  document.getElementById('b503').onclick = function () { send('GET', '/flaky', 503); };
</script>
</body>
</html>`,
      hint: 'Uji keempat jenis request di atas untuk mengamati urutan penambahan token, progress bar loading, retry pada GET 503, dan redirect 401.'
    },
    {
      type: 'tip',
      title: 'Gunakan HttpContext untuk mengecualikan request tertentu dari interceptor global',
      text: '<p>Adakalanya satu endpoint (misalnya polling latar belakang) tidak boleh memicu loading bar global. Angular menyediakan <code>HttpContextToken</code> sehingga kita bisa menandai request dengan <code>context: new HttpContext().set(SKIP_LOADER, true)</code> lalu mengeceknya di dalam <code>loadingInterceptor</code>.</p>'
    },
    {
      type: 'warn',
      title: 'Jangan melakukan retry pada request mutasi (POST/PUT/DELETE) secara membabi buta',
      text: '<p>Mengulang otomatis request <code>POST /orders</code> saat respons lambat bisa menyebabkan pesanan tercatat dua kali di database server! Selalu batasi retry otomatis hanya untuk method baca (<code>GET</code>) atau gunakan header <code>Idempotency-Key</code> bila didukung backend.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['HttpInterceptorFn', 'Fungsi modern Angular yang mencegat dan memodifikasi request HTTP keluar serta response/error yang kembali.'],
        ['withInterceptors()', 'Fungsi konfigurasi di dalam <code>provideHttpClient()</code> untuk mendaftarkan daftar functional interceptors secara berurutan.'],
        ['req.clone()', 'Metode untuk membuat salinan objek <code>HttpRequest</code> yang immutable saat menambah header atau mengubah URL.'],
        ['finalize()', 'Operator RxJS yang menjamin kode pembersihan (seperti mematikan loading) selalu dieksekusi di akhir stream.'],
        ['HttpContextToken', 'Token metadata per-request untuk memberi instruksi khusus ke interceptor (misalnya skip loading atau skip auth).'],
        ['Idempotent Retry', 'Pengulangan otomatis yang hanya aman diterapkan pada operasi baca (<code>GET</code>) atau operasi yang hasilnya identik bila diulang.'],
        ['Global Error Handling', 'Penanganan status error seragam (seperti 401/403/500) di satu titik interceptor.'],
        ['isDevMode()', 'Fungsi inti Angular untuk mendeteksi apakah aplikasi berjalan di mode pengembangan agar logging tidak bocor ke produksi.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat <code>authInterceptor</code>, <code>loadingInterceptor</code>, <code>loggingInterceptor</code>, dan <code>errorInterceptor</code> lalu daftarkan lewat <code>withInterceptors()</code> di <code>app.config.ts</code>.</li><li>Buat komponen bar loading tipis di paling atas halaman yang membaca <code>LoadingService.isLoading()</code>.</li><li>Gabungkan dengan <code>EmployeeApiService</code> dari pelajaran sebelumnya untuk menyelesaikan mini-project <b>Employee Management API</b> (list, detail, CRUD, search, filter, pagination, loading/error state, dan interceptor).</li><li><b>Checkpoint:</b> kamu mampu menyusun rantai functional HTTP interceptors tanpa duplikasi kode di komponen atau API service.</li></ol>'
    }
  ],
  recap: [
    '<b>Functional HTTP Interceptors</b> (<code>HttpInterceptorFn</code>) memusatkan lintas-kepentingan jaringan seperti token otorisasi, loading global, logging, dan error handling.',
    'Karena <code>HttpRequest</code> bersifat immutable, penambahan header atau modifikasi URL selalu dilakukan melalui <code>req.clone()</code>.',
    'Gunakan penghitung request aktif bersama operator <code>finalize()</code> pada <code>LoadingService</code> agar indikator loading akurat untuk request paralel.',
    'Terapkan retry hanya pada request yang aman (<code>GET</code> dengan error non-4xx) untuk menghindari efek samping ganda di backend.'
  ]
});
