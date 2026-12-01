/* ============================================================
   Pelajaran Angular — 13: RxJS Praktis untuk Angular
   (Roadmap Level 10 — bab Forms & API)
   ============================================================ */
'use strict';

window.ANGULAR_LESSONS = window.ANGULAR_LESSONS || [];

window.ANGULAR_LESSONS.push({
  id: 'rxjs-angular',
  title: 'RxJS Praktis untuk Angular',
  chapter: 'Forms & API',
  duration: '26 menit',
  intro: [
    'RxJS punya lebih dari seratus operator, tetapi dalam pengembangan aplikasi Angular modern kita tidak perlu menghafal semuanya. Signals sudah mengambil alih sebagian besar state sinkron UI, sementara <b>RxJS tetap menjadi raja untuk alur data asinkron berbasis waktu, event berurutan, pembatalan otomatis, dan penggabungan banyak request HTTP</b>.',
    'Di pelajaran ini kita memahami konsep inti RxJS — <code>Observable</code>, <code>Observer</code>, <code>Subscription</code>, perbedaan <i>cold</i> vs <i>hot</i> observable, serta peran <code>Subject</code>, <code>BehaviorSubject</code>, dan <code>ReplaySubject</code> — berikut cara mencegah kebocoran memori memakai <code>AsyncPipe</code>, <code>toSignal()</code>, dan <code>takeUntilDestroyed()</code>.',
    'Kita juga membedah operator RxJS paling sering dipakai di dunia nyata: <code>map</code>, <code>filter</code>, <code>tap</code>, empat operator flattening (<code>switchMap</code>, <code>mergeMap</code>, <code>concatMap</code>, <code>exhaustMap</code>), <code>debounceTime</code> + <code>distinctUntilChanged</code>, <code>combineLatest</code> + <code>forkJoin</code>, serta <code>catchError</code> + <code>finalize</code> lewat mini-project <b>Search &amp; Detail User Reactive</b>.'
  ],
  objectives: [
    'Memahami Observable, Observer, Subscription, cold vs hot observable, serta Subject/BehaviorSubject/ReplaySubject',
    'Memilih flattening operator yang tepat (switchMap, mergeMap, concatMap, exhaustMap) sesuai skenario',
    'Menggabungkan stream paralel dan berurutan dengan forkJoin, combineLatest, debounceTime, dan catchError',
    'Membersihkan subscription otomatis dengan AsyncPipe / takeUntilDestroyed() pada mini-project Search & Detail User'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Memilih Flattening Operator yang Tepat (Kunci RxJS di Angular)</h3><p>Kesalahan paling sering saat bekerja dengan API di Angular adalah menaruh <code>.subscribe()</code> di dalam <code>.subscribe()</code> lain. Sebagai gantinya, kita memakai operator perataan (<i>higher-order mapping</i>) yang masing-masing punya perilaku berbeda:</p><table><thead><tr><th>Operator</th><th>Perilaku saat Nilai Baru Datang</th><th>Use Case Utama di Angular</th></tr></thead><tbody><tr><td><code>switchMap</code></td><td><b>Batalkan</b> request lama, jalankan yang baru</td><td>Search autocomplete, memuat detail saat parameter rute <code>:id</code> berubah</td></tr><tr><td><code>mergeMap</code></td><td>Jalankan semua request <b>secara paralel</b></td><td>Menghapus banyak item terpilih sekaligus tanpa peduli urutan selesai</td></tr><tr><td><code>concatMap</code></td><td>Antrekan request <b>secara berurutan</b> satu per satu</td><td>Simpan langkah wizard atau mutasi yang urutannya wajib dijaga</td></tr><tr><td><code>exhaustMap</code></td><td><b>Abaikan</b> pemicu baru selama request aktif belum selesai</td><td>Tombol Login / Submit pembayaran agar klik ganda tidak mengirim request 2x</td></tr></tbody></table><p>Untuk <b>Subject</b>: <code>Subject</code> biasa hanya mengirim event baru ke subscriber setelah ia mendengar; <code>BehaviorSubject</code> menyimpan nilai awal/terakhir (cocok untuk state stream); <code>ReplaySubject(N)</code> memutar ulang <code>N</code> nilai terakhir ke subscriber baru.</p>'
    },
    {
      type: 'example',
      title: 'Search Autocomplete Anti-Race-Condition & Cleanup Otomatis (takeUntilDestroyed)',
      lang: 'typescript',
      output: false,
      code: `// src/app/features/users/user-search.component.ts
import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { catchError, debounceTime, distinctUntilChanged, filter, finalize, of, switchMap, tap } from 'rxjs';

interface UserSummary { id: number; name: string; }

@Component({
  selector: 'app-user-search',
  imports: [ReactiveFormsModule],
  template:
    '<input [formControl]="searchControl" placeholder="Ketik minimal 2 huruf..." />' +
    '@if (isLoading()) { <small>Mencari...</small> }' +
    '<ul>@for (u of results(); track u.id) { <li>{{ u.name }}</li> }</ul>'
})
export class UserSearchComponent implements OnInit {
  private http = inject(HttpClient);
  private destroyRef = inject(DestroyRef);

  searchControl = new FormControl('', { nonNullable: true });
  results = signal<UserSummary[]>([]);
  isLoading = signal(false);

  ngOnInit(): void {
    this.searchControl.valueChanges.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      filter(q => q.trim().length >= 2 || q.trim().length === 0),
      tap(() => this.isLoading.set(true)),
      switchMap(q => {
        if (!q.trim()) return of([]);
        return this.http.get<UserSummary[]>('/api/users?q=' + encodeURIComponent(q)).pipe(
          catchError(() => of([])) // tangkap error di inner stream agar stream search utama tidak mati!
        );
      }),
      tap(() => this.isLoading.set(false)),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(users => this.results.set(users));
  }
}`,
      explain: [
        '<code>debounceTime(300)</code> menunggu pengguna berhenti mengetik selama 300ms, dan <code>distinctUntilChanged()</code> mencegah request ulang bila teks hasilnya sama.',
        '<code>switchMap</code> otomatis membatalkan request HTTP sebelumnya apabila pengguna mengetik huruf baru sebelum respons lama tiba — menghilangkan bug <i>race condition</i>.',
        'Menaruh <code>catchError</code> di dalam <code>switchMap</code> (inner observable) sangat penting: jika satu pencarian gagal, stream <code>valueChanges</code> di luar tetap hidup untuk pencarian berikutnya.'
      ]
    },
    {
      type: 'example',
      title: 'Menggabungkan Beberapa Endpoint Paralel (forkJoin & combineLatest) + AsyncPipe',
      lang: 'typescript',
      output: false,
      code: `// src/app/features/users/user-detail-rx.component.ts
import { AsyncPipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, inject, input } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { catchError, combineLatest, finalize, forkJoin, map, of, startWith, switchMap } from 'rxjs';

@Component({
  selector: 'app-user-detail-rx',
  imports: [AsyncPipe],
  template:
    '@if (vm$ | async; as vm) {' +
      '@if (vm.loading) { <p>Memuat profil &amp; aktivitas...</p> }' +
      '@else if (vm.error) { <p>{{ vm.error }}</p> }' +
      '@else { <h3>{{ vm.profile.name }}</h3><p>Total tugas: {{ vm.tasks.length }}</p> }' +
    '}'
})
export class UserDetailRxComponent {
  private http = inject(HttpClient);
  id = input.required<string>();

  // Gabungkan dua endpoint paralel memakai forkJoin setiap kali id() berubah
  vm$ = toObservable(this.id).pipe(
    switchMap(userId =>
      forkJoin({
        profile: this.http.get<{ name: string }>('/api/users/' + userId),
        tasks: this.http.get<unknown[]>('/api/users/' + userId + '/tasks')
      }).pipe(
        map(res => ({ loading: false, error: null as string | null, ...res })),
        startWith({ loading: true, error: null as string | null, profile: { name: '' }, tasks: [] }),
        catchError(() => of({ loading: false, error: 'Gagal memuat detail user', profile: { name: '' }, tasks: [] }))
      )
    )
  );
}

// Perbedaan dengan combineLatest:
// combineLatest([filterA$, filterB$]) memancarkan nilai BARU setiap kali SALAH SATU stream berubah (cocok untuk filter UI multi-kriteria).
// forkJoin({ a$, b$ }) menunggu SEMUA Observable selesai (complete) lalu memancarkan satu objek hasil gabungan.`,
      explain: [
        '<code>forkJoin</code> sangat ideal untuk mengambil profil user dan daftar tugasnya secara paralel dalam satu waktu lalu menggabungkan hasilnya.',
        '<code>AsyncPipe</code> (<code>vm$ | async</code>) di template otomatis melakukan subscribe dan unsubscribe saat komponen dihancurkan tanpa kode cleanup tambahan.',
        '<code>combineLatest</code> berbeda dari <code>forkJoin</code>: ia terus memancarkan kombinasi terbaru setiap kali salah satu stream sumber (misalnya filter kategori atau halaman) berubah.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: Perbedaan switchMap vs exhaustMap vs forkJoin pada Request API',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 10px; background: #f8fafc; color: #0f172a; }
  .row { display: flex; gap: 6px; margin-bottom: 8px; flex-wrap: wrap; align-items: center; }
  input, button { padding: 6px 10px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 12px; background: #fff; }
  button { cursor: pointer; font-weight: 600; }
  button.primary { background: #dd0031; color: #fff; border-color: #dd0031; }
  .log { background: #0f172a; color: #e2e8f0; font-family: monospace; font-size: 11.5px; padding: 10px; border-radius: 8px; min-height: 125px; white-space: pre-wrap; line-height: 1.5; }
</style>
</head>
<body>
<div class="row">
  <input id="q" placeholder="Ketik cepat: uji debounce + switchMap..." style="flex:1" />
  <button class="primary" id="exBtn">Klik Cepat 3x (exhaustMap)</button>
  <button id="fjBtn">forkJoin (2 API Paralel)</button>
</div>
<div class="log" id="log">Uji tiga skenario RxJS di atas untuk membandingkan perilakunya.</div>
<script>
  var debTimer = null;
  var reqId = 0;
  var busyExhaust = false;
  function write(line) {
    var el = document.getElementById('log');
    el.textContent += '\\n' + line;
  }
  document.getElementById('q').oninput = function () {
    var val = this.value;
    if (debTimer) clearTimeout(debTimer);
    document.getElementById('log').textContent = '[debounceTime 300ms] Menunggu ketikan berhenti...';
    debTimer = setTimeout(function () {
      reqId++;
      var myId = reqId;
      write('[switchMap] Kirim request #' + myId + ' untuk "' + val + '" (request lama otomatis dibatalkan)');
      setTimeout(function () {
        if (myId === reqId) write('[HASIL] Request #' + myId + ' tampil: "' + val + '"');
        else write('[ABORTED] Request #' + myId + ' diabaikan karena sudah usang.');
      }, 450);
    }, 300);
  };
  document.getElementById('exBtn').onclick = function () {
    if (busyExhaust) {
      write('[exhaustMap] Klik diabaikan karena submit sebelumnya belum selesai!');
      return;
    }
    busyExhaust = true;
    document.getElementById('log').textContent = '[exhaustMap] Mengirim POST submit... (klik lagi selama 800ms akan diabaikan)';
    setTimeout(function () {
      busyExhaust = false;
      write('[exhaustMap] POST selesai! Tombol siap menerima klik lagi.');
    }, 800);
  };
  document.getElementById('fjBtn').onclick = function () {
    document.getElementById('log').textContent = '[forkJoin] Mengirim GET /profile (400ms) & GET /tasks (700ms) paralel...';
    var done = 0;
    setTimeout(function () { done++; write('- /profile selesai'); if (done === 2) write('[forkJoin] Keduanya lengkap -> emit { profile, tasks }!'); }, 400);
    setTimeout(function () { done++; write('- /tasks selesai'); if (done === 2) write('[forkJoin] Keduanya lengkap -> emit { profile, tasks }!'); }, 700);
  };
</script>
</body>
</html>`,
      hint: 'Ketik cepat di input pencarian, klik tombol exhaustMap beruntun 3 kali, lalu klik forkJoin untuk membandingkan alur waktu tiap operator.'
    },
    {
      type: 'tip',
      title: 'Gunakan takeUntilDestroyed() atau AsyncPipe/toSignal() agar bebas memory leak',
      text: '<p>Subscription yang tidak pernah ditutup (misalnya mendengarkan <code>Subject</code> atau <code>interval</code> di komponen yang sudah ditutup) akan terus berjalan di memori. Pakai <code>AsyncPipe</code> atau <code>toSignal()</code> bila hasilnya untuk tampilan, atau tambahkan operator <code>takeUntilDestroyed(this.destroyRef)</code> sebelum <code>.subscribe()</code>.</p>'
    },
    {
      type: 'warn',
      title: 'Jangan letakkan catchError di outer stream tanpa membungkus inner observable',
      text: '<p>Di RxJS, ketika sebuah Observable memancarkan error, stream tersebut langsung <b>berhenti selamanya</b>. Jika kamu menaruh <code>catchError</code> setelah <code>switchMap</code> (bukan di dalam callback <code>switchMap</code>), kegagalan satu pencarian membuat input search berhenti merespons selamanya!</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Observable', 'Aliran data (stream) malas (lazy) yang dapat memancarkan nol, satu, atau banyak nilai seiring waktu.'],
        ['Cold vs Hot Observable', 'Cold membuat sumber data baru tiap subscriber (seperti <code>HttpClient</code>); Hot berbagi satu sumber bersama (seperti <code>Subject</code> atau DOM event).'],
        ['BehaviorSubject', 'Varian <code>Subject</code> yang menyimpan nilai awal/terakhir dan langsung memberikannya ke subscriber baru.'],
        ['switchMap', 'Operator yang membatalkan inner observable sebelumnya setiap kali nilai baru datang dari stream sumber.'],
        ['exhaustMap', 'Operator yang mengabaikan nilai sumber baru selama inner observable yang aktif belum selesai.'],
        ['debounceTime', 'Operator penunda yang hanya meneruskan nilai setelah jeda hening selama durasi tertentu.'],
        ['forkJoin', 'Kombinator yang menjalankan banyak Observable secara paralel dan memancarkan hasil akhir setelah semuanya complete.'],
        ['takeUntilDestroyed()', 'Operator Angular modern untuk menghentikan subscription secara otomatis saat komponen atau service dihancurkan.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat fitur Search Autocomplete menggunakan <code>FormControl.valueChanges</code>, <code>debounceTime(300)</code>, <code>distinctUntilChanged()</code>, dan <code>switchMap()</code> lengkap dengan penanganan error di inner stream.</li><li>Buat halaman detail user yang mengambil profil user dan daftar departemen/tugas secara paralel menggunakan <code>forkJoin</code> dan merendernya memakai <code>AsyncPipe</code> atau <code>toSignal()</code>.</li><li>Pasang <code>exhaustMap</code> pada aksi submit form agar klik ganda tombol simpan tidak mengirim dua request HTTP ke server.</li><li><b>Checkpoint:</b> kamu memahami perbedaan <code>switchMap</code>, <code>mergeMap</code>, <code>concatMap</code>, dan <code>exhaustMap</code>, menguasai <code>forkJoin</code> vs <code>combineLatest</code>, serta selalu membersihkan subscription.</li></ol>'
    }
  ],
  recap: [
    'RxJS berfokus pada alur asinkron berbasis waktu dan komposisi request di Angular, sementara state UI sinkron lebih nyaman memakai Signals.',
    'Pilih flattening operator sesuai kebutuhan: <code>switchMap</code> (batal lama/search), <code>exhaustMap</code> (cegah klik ganda), <code>concatMap</code> (berurutan), dan <code>mergeMap</code> (paralel).',
    '<code>forkJoin</code> menunggu semua request selesai bersamaan, sedangkan <code>combineLatest</code> terus memancarkan kombinasi tiap salah satu stream berubah.',
    'Lindungi stream utama dengan menaruh <code>catchError</code> di inner observable dan pastikan cleanup lewat <code>AsyncPipe</code>, <code>toSignal()</code>, atau <code>takeUntilDestroyed()</code>.'
  ]
});
