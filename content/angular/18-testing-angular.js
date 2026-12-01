/* ============================================================
   Pelajaran Angular — 18: Testing Angular (Unit, HTTP & E2E)
   (Roadmap Level 15 — bab Testing & Architecture)
   ============================================================ */
'use strict';

window.ANGULAR_LESSONS = window.ANGULAR_LESSONS || [];

window.ANGULAR_LESSONS.push({
  id: 'testing-angular',
  title: 'Testing Angular: Unit, HTTP & E2E',
  chapter: 'Testing & Architecture',
  duration: '26 menit',
  intro: [
    'Kode tanpa pengujian otomatis ibarat berjalan di atas es tipis: setiap refactor kecil berisiko merusak fitur lain tanpa ketahuan sampai sampai ke tangan pengguna. Angular menyediakan ekosistem pengujian lengkap sejak dari perintah <code>ng test</code> menggunakan <code>TestBed</code>, <code>ComponentFixture</code>, serta <code>HttpTestingController</code>.',
    'Di pelajaran ini kita menerapkan pola <b>Arrange, Act, Assert (AAA)</b> untuk menguji setiap lapisan Angular: unit test murni untuk Pipe dan Signal Service, component test (template, event klik, form validation, input/output), router testing dengan <code>RouterTestingHarness</code>, hingga HTTP &amp; interceptor testing memakai <code>provideHttpClientTesting()</code> tanpa menyentuh server sungguhan.',
    'Di bagian akhir kita melengkapi piramida testing dengan pengujian <b>End-to-End (E2E)</b> memakai Playwright (atau Cypress) untuk memverifikasi alur nyata pengguna — login, navigasi, CRUD, validasi form, dan skenario error — pada mini-project <b>Test Suite Employee Management</b>.'
  ],
  objectives: [
    'Menulis unit test (AAA) untuk Pipe, Directive, Signal Service, dan Form Validation dengan TestBed & spy/mock',
    'Menguji rendering template, event klik, input/output, dan perilaku asinkron dengan ComponentFixture & RouterTestingHarness',
    'Menguji API Service dan HTTP Interceptor memakai provideHttpClientTesting() serta HttpTestingController',
    'Merancang skenario E2E testing (Playwright/Cypress) untuk alur login, navigasi, CRUD, dan error'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Piramida Pengujian Aplikasi Angular</h3><p>Semakin ke bawah piramida, pengujian berjalan jauh lebih cepat (milidetik) dan terisolasi; semakin ke atas, pengujian memverifikasi integrasi nyata antar-lapisan di browser sungguhan:</p><table><thead><tr><th>Jenis Test</th><th>Target yang Diuji</th><th>Utilitas Utama</th></tr></thead><tbody><tr><td><b>Pure / Pipe / Service Test</b></td><td>Transformasi pipe, logika <code>signal()</code>/<code>computed()</code>, service</td><td><code>TestBed.inject()</code> atau instansiasi langsung, Spy/Mock</td></tr><tr><td><b>Component Test</b></td><td>Template, DOM event, <code>input()</code>/<code>output()</code>, validasi Reactive Form</td><td><code>TestBed.createComponent()</code>, <code>ComponentFixture</code></td></tr><tr><td><b>HTTP &amp; Interceptor Test</b></td><td>URL, method, header Authorization, mock response &amp; error 401/500</td><td><code>provideHttpClient()</code> + <code>provideHttpClientTesting()</code> + <code>HttpTestingController</code></td></tr><tr><td><b>Router Test</b></td><td>Guard redirect, parameter rute, navigasi antarkomponen</td><td><code>provideRouter()</code> + <code>RouterTestingHarness</code></td></tr><tr><td><b>E2E Test</b></td><td>Alur browser utuh: login, CRUD Employee, validasi, skenario error</td><td><b>Playwright</b> atau <b>Cypress</b></td></tr></tbody></table>'
    },
    {
      type: 'example',
      title: 'Unit Test Pipe, Signal Service & Component dengan TestBed dan Spy',
      lang: 'typescript',
      output: false,
      code: `// 1. Unit Test Pure Pipe & Signal Service (Arrange - Act - Assert)
import { TestBed } from '@angular/core/testing';
import { CapitalizePipe } from '../shared/pipes/capitalize.pipe';
import { CartService } from '../services/cart.service';

describe('CapitalizePipe & CartService', () => {
  it('CapitalizePipe memformat tiap kata menjadi kapital awal', () => {
    const pipe = new CapitalizePipe();
    expect(pipe.transform('angular signals')).toBe('Angular Signals');
  });

  it('CartService memperbarui totalQty dan subtotal computed signal', () => {
    const service = TestBed.inject(CartService);
    const beforeQty = service.totalQty();
    service.addItem({ id: 99, name: 'Kabel USB-C', price: 50000 });
    expect(service.totalQty()).toBe(beforeQty + 1);
  });
});

// 2. Component Test: Template, Event Klik, Input & Mock Service
import { ComponentFixture } from '@angular/core/testing';
import { signal } from '@angular/core';
import { ContactListComponent } from './contact-list.component';
import { ContactService } from '../../services/contact.service';

describe('ContactListComponent', () => {
  let fixture: ComponentFixture<ContactListComponent>;
  const mockContacts = signal([{ id: 1, name: 'Rina', email: 'r@a.id', phone: '081' }]);
  const mockService = {
    contacts: mockContacts.asReadonly(),
    selectContact: jasmine.createSpy('selectContact'),
    deleteContact: jasmine.createSpy('deleteContact')
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ContactListComponent],
      providers: [{ provide: ContactService, useValue: mockService }]
    }).compileComponents();

    fixture = TestBed.createComponent(ContactListComponent);
    fixture.detectChanges();
  });

  it('merender nama kontak & memanggil selectContact saat item diklik', () => {
    const li: HTMLElement = fixture.nativeElement.querySelector('li');
    expect(li.textContent).toContain('Rina');
    li.click();
    expect(mockService.selectContact).toHaveBeenCalledWith(1);
  });
});`,
      explain: [
        'Pure pipe tidak butuh <code>TestBed</code> sama sekali: cukup buat dengan <code>new CapitalizePipe()</code> dan langsung uji input/output-nya.',
        'Memakai <code>{ provide: ContactService, useValue: mockService }</code> mengisolasi pengujian komponen UI dari implementasi service asli maupun jaringan.',
        'Memanggil <code>fixture.detectChanges()</code> (atau <code>await fixture.whenStable()</code>) memicu Angular menyinkronkan perubahan data ke DOM test.'
      ]
    },
    {
      type: 'example',
      title: 'HTTP Testing dengan HttpTestingController (Assert Request, Mock Error & Test Interceptor)',
      lang: 'typescript',
      output: false,
      code: `// src/app/core/services/employee-api.service.spec.ts
import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { EmployeeApiService } from './employee-api.service';
import { authInterceptor } from '../interceptors/app.interceptors';
import { AuthService } from '../auth/auth.service';

describe('EmployeeApiService & authInterceptor', () => {
  let service: EmployeeApiService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        { provide: AuthService, useValue: { accessToken: () => 'token-uji-123' } }
      ]
    });
    service = TestBed.inject(EmployeeApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify(); // Pastikan tidak ada request tak terduga yang menggantung
  });

  it('mengirim GET beserta query params & header Bearer dari interceptor', () => {
    let actualTotal = 0;
    service.list(2, 'rina').subscribe(res => (actualTotal = res.total));

    const req = httpMock.expectOne('/api/employees?page=2&limit=10&q=rina');
    expect(req.request.method).toBe('GET');
    expect(req.request.headers.get('Authorization')).toBe('Bearer token-uji-123');

    req.flush({ data: [{ id: 1, name: 'Rina', department: 'HR' }], total: 1, page: 2 });
    expect(actualTotal).toBe(1);
  });

  it('menangani respons error 500 dari server', () => {
    let errMsg = '';
    service.create({ name: 'Budi', department: 'IT' }).subscribe({
      error: err => (errMsg = err.statusText)
    });
    const req = httpMock.expectOne('/api/employees');
    req.flush('Server error', { status: 500, statusText: 'Internal Server Error' });
    expect(errMsg).toBe('Internal Server Error');
  });
});`,
      explain: [
        'Pasangan <code>provideHttpClient()</code> + <code>provideHttpClientTesting()</code> mencegah <code>HttpClient</code> menembak server sungguhan dan menyalurkannya ke <code>HttpTestingController</code>.',
        '<code>req.flush(...)</code> mensimulasikan respons JSON sukses maupun respons gagal (status 4xx/5xx) secara sinkron dan deterministik.',
        '<code>httpMock.verify()</code> di dalam <code>afterEach</code> wajib ada untuk memastikan tidak ada request HTTP liar yang lupa di-assert.'
      ]
    },
    {
      type: 'example',
      title: 'Pengujian E2E dengan Playwright untuk alur Login, CRUD & Validasi Form',
      lang: 'typescript',
      output: false,
      code: `// e2e/employee-flow.spec.ts (Playwright)
import { test, expect } from '@playwright/test';

test.describe('Alur Employee Management', () => {
  test('Login admin -> validasi form -> tambah karyawan baru', async ({ page }) => {
    // 1. Kunjungi rute terproteksi, pastikan diarahkan ke /login
    await page.goto('http://localhost:4200/employees');
    await expect(page).toHaveURL(/\\/login/);

    // 2. Isi form login dan masuk
    await page.getByLabel('Email').fill('admin@kantor.id');
    await page.getByLabel('Password').fill('rahasia123');
    await page.getByRole('button', { name: 'Masuk' }).click();
    await expect(page).toHaveURL(/\\/employees/);

    // 3. Uji validasi form kosong lalu submit data valid
    await page.getByRole('button', { name: 'Tambah Karyawan' }).click();
    await page.getByRole('button', { name: 'Simpan' }).click();
    await expect(page.getByText('Nama wajib diisi.')).toBeVisible();

    await page.getByLabel('Nama Lengkap').fill('Sari Lestari');
    await page.getByRole('button', { name: 'Simpan' }).click();
    await expect(page.getByText('Sari Lestari')).toBeVisible();
  });
});`,
      explain: [
        'Selector berbasis aksesibilitas (<code>getByRole</code>, <code>getByLabel</code>, <code>getByText</code>) membuat tes E2E tidak rapuh meski class CSS berubah.',
        'Tes E2E memverifikasi integrasi nyata antara routing guard, interceptor, validasi form, dan rendering DOM di browser Chromium/Firefox/WebKit.',
        'Skenario negatif seperti kegagalan jaringan bisa diuji di Playwright menggunakan <code>page.route(\'**/api/**\', route =&gt; route.abort())</code>.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: Test Runner (AAA Unit Test, HttpTestingController & E2E Flow)',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 10px; background: #f8fafc; color: #0f172a; }
  .bar { display: flex; gap: 6px; margin-bottom: 8px; flex-wrap: wrap; }
  button { padding: 6px 10px; border: 1px solid #cbd5e1; background: #fff; border-radius: 6px; cursor: pointer; font-weight: 600; font-size: 12px; }
  button.primary { background: #16a34a; color: #fff; border-color: #16a34a; }
  .suite { background: #0f172a; color: #e2e8f0; border-radius: 8px; padding: 10px; font-family: monospace; font-size: 11.5px; min-height: 130px; line-height: 1.55; white-space: pre-wrap; }
  .ok { color: #4ade80; }
  .fail { color: #f87171; }
</style>
</head>
<body>
<div class="bar">
  <button class="primary" id="runAll">▶ Jalankan Semua Test Suite</button>
  <button id="runHttp">Test HttpTestingController</button>
  <button id="runBug">Simulasi Assertion Gagal</button>
</div>
<div class="suite" id="out">Tekan "Jalankan Semua Test Suite" untuk mensimulasikan ng test &amp; Playwright E2E.</div>
<script>
  function run(tests) {
    var out = document.getElementById('out');
    out.innerHTML = 'Menjalankan test runner...\\n';
    var idx = 0;
    function step() {
      if (idx >= tests.length) {
        var passed = tests.filter(function (t) { return t.ok; }).length;
        out.innerHTML += '\\nRingkasan: ' + passed + '/' + tests.length + ' specs selesai.';
        return;
      }
      var t = tests[idx++];
      setTimeout(function () {
        var cls = t.ok ? 'ok' : 'fail';
        var mark = t.ok ? '✓ PASS' : '✗ FAIL';
        out.innerHTML += '<span class="' + cls + '">' + mark + '</span> ' + t.name + '\\n';
        step();
      }, 220);
    }
    step();
  }
  document.getElementById('runAll').onclick = function () {
    run([
      { ok: true, name: '[Unit] CapitalizePipe.transform("angular") === "Angular"' },
      { ok: true, name: '[Service] CartService computed subtotal() akurat' },
      { ok: true, name: '[Component] EmployeeForm menampilkan error saat invalid & touched' },
      { ok: true, name: '[HTTP] authInterceptor menyisipkan Authorization Bearer & httpMock.verify() lulus' },
      { ok: true, name: '[E2E Playwright] Login -> /employees -> Tambah Data sukses' }
    ]);
  };
  document.getElementById('runHttp').onclick = function () {
    run([
      { ok: true, name: '[HttpTestingController] expectOne GET /api/employees?page=1' },
      { ok: true, name: '[HttpTestingController] req.flush(500) memicu error state komponen' },
      { ok: true, name: '[HttpTestingController] afterEach -> httpMock.verify() tidak ada pending req' }
    ]);
  };
  document.getElementById('runBug').onclick = function () {
    run([
      { ok: true, name: '[Unit] CapitalizePipe lulus' },
      { ok: false, name: '[HTTP] Expected request to "/api/users" with Authorization header, got null (authInterceptor belum didaftarkan!)' }
    ]);
  };
</script>
</body>
</html>`,
      hint: 'Jalankan seluruh test suite maupun simulasi assertion gagal untuk melihat bagaimana TestBed dan HttpTestingController menangkap bug sebelum rilis.'
    },
    {
      type: 'tip',
      title: 'Terapkan pola Arrange, Act, Assert (AAA) agar tiap blok it() mudah dibaca',
      text: '<p>Pisahkan setiap test case menjadi tiga bagian jelas: <b>Arrange</b> (siapkan mock dan render komponen), <b>Act</b> (klik tombol, ketik input, atau flush HTTP), lalu <b>Assert</b> (periksa teks DOM atau pemanggilan spy). Test yang terstruktur seperti ini langsung menjelaskan spesifikasi fitur.</p>'
    },
    {
      type: 'warn',
      title: 'Jangan menembak API jaringan asli di dalam Unit/Component Test',
      text: '<p>Unit test harus cepat, dapat diulang tanpa internet, dan deterministik. Selalu gunakan <code>provideHttpClientTesting()</code> atau mock service di <code>TestBed</code> agar kegagalan backend staging tidak membuat build CI frontend gagal acak.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Arrange-Act-Assert (AAA)', 'Pola penulisan test menjadi tiga tahap: persiapan kondisi, eksekusi aksi, dan verifikasi hasil.'],
        ['TestBed', 'Utilitas pengujian inti Angular untuk membuat modul/komponen uji terisolasi beserta provider mock-nya.'],
        ['ComponentFixture', 'Pembungkus instance komponen uji yang memberi akses ke <code>componentInstance</code>, <code>nativeElement</code>, dan <code>detectChanges()</code>.'],
        ['Spy / Mock', 'Objek pengganti dependensi asli untuk mengontrol nilai kembalian dan memverifikasi apakah metode dipanggil.'],
        ['HttpTestingController', 'Pengendali mock jaringan di test Angular untuk memeriksa request keluar dan mengirim respons tiruan lewat <code>flush()</code>.'],
        ['RouterTestingHarness', 'Utilitas resmi Angular untuk menguji navigasi rute, parameter, dan guard tanpa browser penuh.'],
        ['E2E Testing', 'Pengujian ujung-ke-ujung di browser nyata (Playwright/Cypress) yang mensimulasikan alur lengkap pengguna.'],
        ['httpMock.verify()', 'Verifikasi di akhir tiap test HTTP bahwa seluruh request yang diharapkan sudah terpenuhi tanpa sisa menggantung.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Tambahkan unit test untuk <code>CapitalizePipe</code>, <code>TooltipDirective</code>, dan sebuah Signal Store (<code>CartService</code> atau <code>ShopStore</code>) lalu jalankan <code>ng test</code>.</li><li>Tulis component test untuk <code>EmployeeFormComponent</code> guna memverifikasi validasi field required, error message tampil setelah <code>touched</code>, dan <code>FormArray</code> bertambah saat tombol diklik.</li><li>Tulis HTTP test dengan <code>HttpTestingController</code> untuk menguji <code>EmployeeApiService</code>, error 500, serta header dari <code>authInterceptor</code>, lalu buat 1 skenario E2E Playwright untuk alur login → CRUD Employee.</li><li><b>Checkpoint:</b> kamu mampu menguji service, pipe, directive, component, form, interceptor, router, hingga alur E2E aplikasi Angular.</li></ol>'
    }
  ],
  recap: [
    'Pola <b>Arrange-Act-Assert</b> menjaga test Angular tetap terstruktur, cepat, dan mudah dipelihara.',
    '<code>TestBed</code> dan <code>ComponentFixture</code> menguji komponen, signal, template, event, dan validasi form secara terisolasi menggunakan mock/spy.',
    '<code>provideHttpClientTesting()</code> dan <code>HttpTestingController</code> memverifikasi request, header interceptor, respons sukses, dan skenario error tanpa menyentuh server nyata.',
    'Pengujian E2E dengan Playwright atau Cypress melengkapi unit test dengan memastikan alur login, navigasi, dan CRUD berjalan mulus di browser sesungguhnya.'
  ]
});
