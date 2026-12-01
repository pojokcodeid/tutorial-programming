/* ============================================================
   Soal kuis Angular — 40 soal (ng01–ng40)
   Mencakup seluruh 22 pelajaran (Level 0–18 roadmap-angular-fokus-angular.md)
   Sebaran jawaban: indeks 0, 1, 2, 3 masing-masing tepat 10 soal.
   ============================================================ */
'use strict';

window.ANGULAR_QUIZ_POOL = window.ANGULAR_QUIZ_POOL || [];

window.ANGULAR_QUIZ_POOL.push(
  {
    id: 'ng01',
    q: 'Kamu baru membuat proyek Angular modern dan ingin mengubah titik masuk JavaScript aplikasi serta mendaftarkan stylesheet global. Berkas konfigurasi utama yang mengatur kedua jalur tersebut adalah...',
    options: [
      'angular.json pada bagian architect.build.options (properti browser dan styles)',
      'tsconfig.json pada bagian compilerOptions.paths',
      'package.json pada bagian dependencies',
      'app.routes.ts pada array routes utama'
    ],
    answer: 0,
    explain: '<b>angular.json</b> mengelola konfigurasi workspace dan builder aplikasi (<code>browser: "src/main.ts"</code>, <code>index</code>, dan array <code>styles</code>). <code>tsconfig.json</code> mengatur kompiler TypeScript, <code>package.json</code> mencatat dependensi/scripts, dan <code>app.routes.ts</code> mendefinisikan rute URL.'
  },
  {
    id: 'ng02',
    q: 'Rekanmu membuat komponen baru HeaderComponent dengan selector "app-header", lalu memakainya di template AppComponent dan muncul error "not a known element". Penyebab yang paling sering terjadi pada aplikasi standalone Angular adalah...',
    options: [
      'File app.config.ts belum memanggil provideRouter()',
      'HeaderComponent belum didaftarkan di array imports milik @Component pada AppComponent',
      'Nama file CSS komponen belum diganti menjadi global styles.css',
      'Komponen harus didaftarkan di main.ts menggunakan bootstrapApplication kedua'
    ],
    answer: 1,
    explain: 'Pada arsitektur <b>Standalone Components</b>, setiap komponen mengelola sendiri dependensi template-nya melalui properti <code>imports: [HeaderComponent]</code> di dekorator <code>@Component</code>. Tanpa itu, tag <code>&lt;app-header /&gt;</code> tidak dikenali.'
  },
  {
    id: 'ng03',
    q: 'Kamu ingin membuat tombol dan service baru dengan cepat mengikuti konvensi penamaan standar Angular CLI tanpa menulis file kerangka satu per satu. Perintah CLI yang tepat adalah...',
    options: [
      'ng build component shared/button dan ng build service core/user',
      'ng serve component shared/button dan ng serve service core/user',
      'ng generate component shared/button dan ng generate service core/user',
      'ng new component shared/button dan ng new service core/user'
    ],
    answer: 2,
    explain: '<code>ng generate</code> (disingkat <code>ng g</code>) digunakan untuk menghasilkan file kerangka (component, service, directive, pipe) lengkap dengan file spec test-nya.'
  },
  {
    id: 'ng04',
    q: 'Di template Angular modern, kamu merender daftar 200 produk yang sering disortir dan difilter, lalu ingin menampilkan pesan ramah saat hasil filter kosong. Penulisan yang paling tepat adalah...',
    options: [
      'Menggunakan *ngFor tanpa trackBy lalu menulis @if terpisah',
      'Memanggil fungsi sort() langsung di dalam {{ }} setiap baris',
      'Menggunakan @switch untuk tiap indeks produk secara manual',
      'Menggunakan @for (item of products(); track item.id) { ... } @empty { ... }'
    ],
    answer: 3,
    explain: 'Modern control flow <code>@for</code> mewajibkan klausa <code>track</code> (gunakan ID unik seperti <code>item.id</code> agar pembaruan DOM efisien) dan menyediakan blok <code>@empty</code> bawaan untuk empty state.'
  },
  {
    id: 'ng05',
    q: 'Kamu ingin mengatur atribut aksesibilitas aria-label secara dinamis berdasarkan nama produk pada tombol. Karena aria-label bukan properti objek DOM melainkan atribut HTML, sintaks binding yang benar adalah...',
    options: [
      '[attr.aria-label]="\'Beli \' + product().name"',
      '{{ attr.aria-label = product().name }}',
      '(aria-label)="product().name"',
      '[(aria-label)]="product().name"'
    ],
    answer: 0,
    explain: 'Atribut HTML murni seperti <code>aria-label</code>, <code>colspan</code>, atau <code>data-*</code> diikat menggunakan awalan <code>[attr.*]</code> karena tidak memiliki properti DOM padanan.'
  },
  {
    id: 'ng06',
    q: 'Sebuah input pencarian di dalam <form> memakai two-way binding [(ngModel)]="keyword" dari FormsModule, lalu muncul error runtime tentang form control yang tidak terdaftar. Penyebab dan perbaikannya adalah...',
    options: [
      'FormsModule tidak mendukung two-way binding di dalam tag <form>',
      'Input dengan [(ngModel)] di dalam <form> wajib memiliki atribut name="..." (atau ngModelOptions standalone: true)',
      '[(ngModel)] harus diganti menjadi [ngModel] tanpa tanda kurung lengkung',
      'Harus memanggil bootstrapApplication ulang di main.ts'
    ],
    answer: 1,
    explain: 'Ketika <code>FormsModule</code> aktif pada sebuah <code>&lt;form&gt;</code>, Angular mendaftarkan setiap kontrol <code>ngModel</code> berdasarkan atribut <code>name</code>-nya sehingga wajib diisi (atau diberi <code>[ngModelOptions]="{ standalone: true }"</code>).'
  },
  {
    id: 'ng07',
    q: 'Pada komponen Todo, kamu ingin menjalankan metode saveEdit() hanya ketika pengguna menekan tombol Enter di input teks tanpa menulis if (e.key === "Enter") di TypeScript. Cara Angular yang paling ringkas adalah...',
    options: [
      '(input.enter)="saveEdit()"',
      '[keyup.enter]="saveEdit()"',
      '(keyup.enter)="saveEdit()"',
      '((enter))="saveEdit()"'
    ],
    answer: 2,
    explain: 'Angular menyediakan key event filtering langsung di event binding seperti <code>(keyup.enter)</code> atau <code>(keydown.escape)</code>.'
  },
  {
    id: 'ng08',
    q: 'Di dalam Shopping Cart Service berbasis Signals, kamu sudah memiliki _items = signal<CartItem[]>([]). Cara terbaik menyediakan totalQty dan subtotal tanpa risiko data tidak sinkron adalah...',
    options: [
      'Membuat dua signal terpisah totalQty = signal(0) lalu mengubahnya manual di setiap metode',
      'Mengubah totalQty di dalam effect() setiap kali _items() berubah',
      'Memodifikasi array _items() langsung dengan .push() agar lebih cepat',
      'Menggunakan computed(() => ...) untuk totalQty dan subtotal sebagai derived state'
    ],
    answer: 3,
    explain: '<b>computed()</b> menghasilkan derived state yang lazy, ter-cache, dan otomatis tersinkron dengan <code>_items()</code> sehingga menghindari bug state duplikat.'
  },
  {
    id: 'ng09',
    q: 'Kamu menulis effect(() => { this.doubled.set(this.count() * 2); }) hanya untuk menghitung nilai ganda dari signal count. Mengapa pola ini tidak disarankan?',
    options: [
      'Menghitung nilai turunan seharusnya memakai computed(), sedangkan effect() ditujukan untuk side-effect eksternal seperti logging atau localStorage',
      'effect() tidak pernah mendeteksi perubahan signal',
      'computed() hanya bisa dipakai di file CSS',
      'set() tidak boleh dipanggil pada signal angka'
    ],
    answer: 0,
    explain: '<code>effect()</code> berjalan secara asinkron untuk side-effect (menyimpan ke <code>localStorage</code>, memanggil API DOM eksternal). Mengubah signal lain di dalam <code>effect()</code> berisiko memicu loop dan lebih lambat daripada <code>computed()</code>.'
  },
  {
    id: 'ng10',
    q: 'Service keranjang belanja memiliki state privat private _items = signal<CartItem[]>([]). Agar komponen bisa membaca isi keranjang di template tetapi tidak dapat memanggil .set() dari luar service, yang perlu diekspos adalah...',
    options: [
      'readonly items = this._items;',
      'readonly items = this._items.asReadonly();',
      'readonly items = effect(() => this._items());',
      'public _items = toObservable(this._items);'
    ],
    answer: 1,
    explain: '<code>.asReadonly()</code> mengembalikan Signal hanya-baca tanpa metode <code>set()</code> atau <code>update()</code> sehingga enkapsulasi state service terjaga.'
  },
  {
    id: 'ng11',
    q: 'Kamu ingin membuat komponen pembungkus <ui-input label="Nama" [(value)]="userName" /> yang mendukung two-way binding di template parent menggunakan Signal API modern. Deklarasi yang tepat pada UiInputComponent adalah...',
    options: [
      'value = input("");',
      'value = output<string>();',
      'value = model("");',
      'value = viewChild<string>("input");'
    ],
    answer: 2,
    explain: '<code>model()</code> menciptakan signal dua arah (kombinasi input dan output <code>valueChange</code>) sehingga mendukung sintaks banana-in-a-box <code>[(value)]</code>.'
  },
  {
    id: 'ng12',
    q: 'Komponen <ui-modal> perlu menerima konten utama di bagian badan modal serta tombol aksi khusus di bagian footer dari komponen pemanggil. Teknik Angular yang paling tepat adalah...',
    options: [
      'Mengirim seluruh string HTML lewat input() lalu menempelkannya ke innerHTML',
      'Membuat dua komponen terpisah tanpa slot',
      'Menggunakan viewChildren() untuk menyalin DOM parent ke modal',
      'Multi-slot content projection memakai <ng-content /> untuk badan dan <ng-content select="[modal-footer]" /> untuk footer'
    ],
    answer: 3,
    explain: 'Multi-slot content projection dengan atribut <code>select</code> pada <code>&lt;ng-content&gt;</code> memungkinkan pemanggil menyisipkan markup bebas ke slot yang tepat secara deklaratif.'
  },
  {
    id: 'ng13',
    q: 'Sebuah modal berisi kotak dialog di dalam backdrop gelap. Saat pengguna mengklik isi kotak dialog, event klik merambat ke backdrop dan menutup modal. Cara menghentikan perambatan event klik DOM tersebut adalah...',
    options: [
      'Memasang (click)="$event.stopPropagation()" pada elemen kotak dialog',
      'Mengganti event menjadi (hover)',
      'Memakai output() karena event DOM otomatis berhenti',
      'Menghapus @if di sekitar modal'
    ],
    answer: 0,
    explain: 'Event DOM native seperti <code>click</code> melakukan bubbling ke elemen induknya; memanggil <code>$event.stopPropagation()</code> di kotak dialog mencegah event sampai ke listener backdrop.'
  },
  {
    id: 'ng14',
    q: 'Kamu ingin menyuntikkan objek konfigurasi { apiBaseUrl: string; pageSize: number } ke beberapa service melalui sistem Dependency Injection Angular. Mengapa perlu membuat InjectionToken?',
    options: [
      'Karena fungsi inject() hanya bisa dipanggil satu kali per aplikasi',
      'Karena interface TypeScript hilang saat dikompilasi ke JavaScript sehingga sistem DI butuh token unik sebagai pengenal runtime',
      'Karena service tidak boleh memiliki lebih dari satu dependensi',
      'Agar objek konfigurasi otomatis disimpan ke sessionStorage'
    ],
    answer: 1,
    explain: 'Interface atau tipe primitif (string/object config) tidak ada di runtime JS, sehingga <code>new InjectionToken&lt;T&gt;(...)</code> diperlukan sebagai kunci DI yang aman tipe.'
  },
  {
    id: 'ng15',
    q: 'Komponen ContactList dan ContactForm keduanya mendaftarkan providers: [ContactService] di dekorator @Component masing-masing. Akibatnya data kontak yang ditambah di Form tidak muncul di List. Solusinya adalah...',
    options: [
      'Menambah lebih banyak InjectionToken di ContactForm',
      'Memanggil ngOnDestroy() secara manual setelah menyimpan kontak',
      'Menghapus providers dari kedua komponen dan memakai @Injectable({ providedIn: "root" }) agar berbagi satu singleton',
      'Mengganti inject() menjadi constructor injection di komponen'
    ],
    answer: 2,
    explain: 'Mendaftarkan service di array <code>providers</code> komponen menciptakan instance terpisah untuk tiap komponen. Untuk state bersama, pakai <code>providedIn: \'root\'</code> (atau provider di parent/route bersama).'
  },
  {
    id: 'ng16',
    q: 'Di app.routes.ts kamu menulis { path: "**", component: NotFoundComponent } di baris pertama array routes. Dampak yang terjadi saat pengguna membuka /dashboard adalah...',
    options: [
      'Halaman /dashboard terbuka normal karena lebih spesifik',
      'Angular Router melempar error kompilasi sebelum build',
      'Aplikasi langsung me-redirect ke /login',
      'Seluruh URL termasuk /dashboard tertangkap oleh wildcard "**" sehingga selalu menampilkan NotFoundComponent'
    ],
    answer: 3,
    explain: 'Angular Router mencocokkan rute dari atas ke bawah (<i>first-match wins</i>). Rute wildcard <code>**</code> wajib selalu diletakkan di baris paling akhir.'
  },
  {
    id: 'ng17',
    q: 'Kamu mengaktifkan withComponentInputBinding() pada provideRouter() di app.config.ts dan memiliki rute path: "users/:id". Cara paling ringkas membaca nilai :id secara reaktif di UserDetailComponent adalah...',
    options: [
      'Mendeklarasikan id = input.required<string>() pada UserDetailComponent',
      'Mengakses window.location.pathname.split("/")[2]',
      'Membaca this.route.snapshot.paramMap.get("id") di constructor',
      'Memasang FormsModule di UserDetailComponent'
    ],
    answer: 0,
    explain: '<code>withComponentInputBinding()</code> otomatis mengikat parameter path, query param, dan route data langsung ke <code>input()</code> signal komponen dan ikut berubah secara reaktif.'
  },
  {
    id: 'ng18',
    q: 'Untuk rute /admin yang hanya boleh diakses oleh pengguna tertentu sekaligus mencegah browser mengunduh chunk JavaScript halaman admin bila tidak berhak, functional guard mana yang paling tepat?',
    options: [
      'CanDeactivateFn',
      'CanMatchFn',
      'CanActivateChildFn tanpa lazy loading',
      'ResolveFn'
    ],
    answer: 1,
    explain: '<code>CanMatchFn</code> dievaluasi sebelum pencocokan rute lazy loading (<code>loadComponent</code>/<code>loadChildren</code>), sehingga jika mengembalikan <code>false</code>, bundle fitur tersebut bahkan tidak diunduh.'
  },
  {
    id: 'ng19',
    q: 'Pengguna sedang mengisi form pengaturan yang panjang di /settings lalu tidak sengaja mengklik menu lain. Guard yang dipakai untuk menanyakan konfirmasi sebelum meninggalkan rute adalah...',
    options: [
      'CanActivateFn',
      'CanMatchFn',
      'CanDeactivateFn',
      'HttpInterceptorFn'
    ],
    answer: 2,
    explain: '<code>CanDeactivateFn&lt;T&gt;</code> dipanggil oleh router sebelum meninggalkan rute aktif, ideal untuk memeriksa apakah komponen masih memiliki <i>unsaved changes</i>.'
  },
  {
    id: 'ng20',
    q: 'Pada Typed Reactive Form, kamu ingin membuat daftar baris keahlian karyawan yang bisa ditambah dan dihapus secara dinamis oleh pengguna. Konstruksi Reactive Forms yang tepat adalah...',
    options: [
      'FormControl<string[]>',
      'NgModelGroup dari FormsModule',
      'Record<string, FormControl>',
      'FormArray berisi sekumpulan FormGroup untuk tiap baris skill'
    ],
    answer: 3,
    explain: '<code>FormArray</code> dirancang khusus untuk mengelola daftar kontrol atau grup kontrol dinamis dengan metode <code>.push()</code> dan <code>.removeAt(index)</code>.'
  },
  {
    id: 'ng21',
    q: 'Pada form registrasi dengan Reactive Forms, kamu harus memvalidasi bahwa field password dan confirmPassword bernilai sama. Di mana validator kustom tersebut harus dipasang?',
    options: [
      'Di level FormGroup induk yang membungkus kedua kontrol tersebut (cross-field validator)',
      'Di dalam atribut HTML placeholder kedua input',
      'Hanya pada FormControl password saja',
      'Di dalam app.config.ts sebagai provider global'
    ],
    answer: 0,
    explain: 'Cross-field validation memerlukan akses ke lebih dari satu kontrol sekaligus, sehingga <code>ValidatorFn</code> dipasang pada <code>FormGroup</code> (misal <code>this.fb.group({...}, { validators: passwordMatchValidator })</code>).'
  },
  {
    id: 'ng22',
    q: 'Saat form edit karyawan dibuka, kamu hanya ingin mengisi nilai awal untuk field fullName dan role tanpa menyentuh field lainnya di dalam FormGroup. Metode yang tepat adalah...',
    options: [
      'form.setValue({ fullName: "Rina", role: "Lead" })',
      'form.patchValue({ fullName: "Rina", role: "Lead" })',
      'form.reset({ fullName: "Rina" }) secara berulang',
      'form.markAllAsTouched()'
    ],
    answer: 1,
    explain: '<code>patchValue()</code> memperbarui sebagian field yang disertakan saja, sedangkan <code>setValue()</code> akan melempar error jika seluruh struktur field FormGroup tidak diisi lengkap.'
  },
  {
    id: 'ng23',
    q: 'Kamu memanggil this.http.get("/api/employees") di dalam sebuah method tetapi tidak melihat permintaan jaringan apa pun di tab Network browser. Penyebab yang paling mungkin adalah...',
    options: [
      'HttpClient hanya bekerja di mode production build',
      'Method GET harus diganti menjadi POST',
      'Observable hasil HttpClient bersifat cold sehingga request belum dikirim sebelum di-subscribe (atau memakai toSignal/AsyncPipe)',
      'Browser otomatis memblokir semua URL yang diawali /api'
    ],
    answer: 2,
    explain: '<code>HttpClient</code> mengembalikan <b>cold Observable</b>: panggilan HTTP baru dieksekusi saat ada subscriber melalui <code>.subscribe()</code>, <code>AsyncPipe</code>, atau <code>toSignal()</code>.'
  },
  {
    id: 'ng24',
    q: 'Kamu ingin mengirim file avatar karyawan ke backend melalui HttpClient menggunakan FormData. Kesalahan yang sering membuat server gagal mem-parsing file tersebut adalah...',
    options: [
      'Menggunakan method POST pada HttpClient',
      'Memasukkan objek File ke FormData.append()',
      'Mengaktifkan reportProgress: true untuk melacak progres unggahan',
      'Menetapkan header Content-Type: multipart/form-data secara manual sehingga boundary tidak terbentuk oleh browser'
    ],
    answer: 3,
    explain: 'Saat mengirim <code>FormData</code>, biarkan browser mengisi header <code>Content-Type</code> secara otomatis agar string <code>boundary</code> multipart disertakan dengan benar.'
  },
  {
    id: 'ng25',
    q: 'Di dalam functional interceptor (HttpInterceptorFn), kamu ingin menambahkan header Authorization: Bearer ke request keluar dan memastikan indikator loading berhenti baik saat sukses maupun error. Pola yang benar adalah...',
    options: [
      'Membuat salinan lewat req.clone({ setHeaders: ... }) lalu meneruskan next(cloned).pipe(finalize(() => loader.stop()))',
      'Mengubah langsung req.headers.set(...) tanpa clone dan mematikan loading di tap()',
      'Memanggil next(req) dua kali di dalam blok try/catch',
      'Menambahkan header di tsconfig.json'
    ],
    answer: 0,
    explain: '<code>HttpRequest</code> bersifat immutable sehingga wajib di-<code>clone()</code>, dan operator <code>finalize()</code> menjamin loading berhenti meski request berakhir error atau dibatalkan.'
  },
  {
    id: 'ng26',
    q: 'Mengapa retry otomatis pada errorInterceptor sebaiknya hanya diterapkan untuk request GET (dan tidak untuk error 4xx seperti 400/401)?',
    options: [
      'Karena HttpClient tidak mengizinkan pipe pada method POST',
      'Karena POST bersifat non-idempoten sehingga retry otomatis dapat menduplikasi data, dan error 4xx menandakan kesalahan klien yang tidak akan sembuh hanya dengan diulang',
      'Karena status 500 berasal dari browser, bukan server',
      'Karena operator retry() otomatis menghapus header Authorization'
    ],
    answer: 1,
    explain: 'Mengulang request <code>POST</code> bisa membuat transaksi/entri tercatat ganda di server, sedangkan 4xx menandakan validasi gagal atau akses ditolak yang tidak akan berubah jika diulang.'
  },
  {
    id: 'ng27',
    q: 'Pada fitur Search Autocomplete, pengguna mengetik cepat "angular" sehingga beberapa request HTTP terpancing berurutan. Operator flattening RxJS yang membatalkan request pencarian lama saat kata kunci baru masuk adalah...',
    options: [
      'mergeMap',
      'concatMap',
      'switchMap',
      'exhaustMap'
    ],
    answer: 2,
    explain: '<code>switchMap</code> membatalkan inner observable (termasuk request HTTP aktif) sebelumnya setiap kali nilai baru tiba — sangat tepat untuk search autocomplete.'
  },
  {
    id: 'ng28',
    q: 'Tombol "Bayar Sekarang" mengirim request POST /api/checkout. Untuk mencegah pengguna memicu dua transaksi sekaligus jika mengklik tombol dua kali dengan cepat, operator RxJS yang paling tepat adalah...',
    options: [
      'switchMap',
      'mergeMap',
      'forkJoin',
      'exhaustMap'
    ],
    answer: 3,
    explain: '<code>exhaustMap</code> mengabaikan event klik baru selama request POST yang sedang berjalan belum selesai — berbeda dari <code>switchMap</code> yang justru membatalkan proses di tengah jalan.'
  },
  {
    id: 'ng29',
    q: 'Halaman detail karyawan membutuhkan data profil (/users/5) dan riwayat cuti (/users/5/leaves) yang saling independen sebelum ditampilkan bersamaan. Operator kombinasi RxJS yang tepat adalah...',
    options: [
      'forkJoin({ profile: api.getProfile(5), leaves: api.getLeaves(5) })',
      'debounceTime(500)',
      'distinctUntilChanged()',
      'takeUntilDestroyed()'
    ],
    answer: 0,
    explain: '<code>forkJoin</code> menjalankan beberapa Observable secara paralel dan memancarkan satu objek hasil gabungan setelah semuanya complete.'
  },
  {
    id: 'ng30',
    q: 'Di Angular, mengapa menyimpan refresh token di HttpOnly cookie dan access token berumur pendek di memori Signal jauh lebih aman daripada menyimpan token permanen di localStorage?',
    options: [
      'Karena localStorage hanya bisa menampung tipe angka',
      'Karena HttpOnly cookie tidak dapat dibaca oleh JavaScript sehingga terhindar dari pencurian jika terjadi serangan XSS',
      'Karena browser menghapus localStorage setiap pindah rute',
      'Karena Signal otomatis mengenkripsi data di DevTools jaringan'
    ],
    answer: 1,
    explain: 'Skrip berbahaya dari serangan XSS dapat membaca seluruh isi <code>localStorage</code>, sedangkan cookie dengan flag <code>HttpOnly</code> tersembunyi dari <code>document.cookie</code>.'
  },
  {
    id: 'ng31',
    q: 'Kamu menyembunyikan menu Admin dengan @if (auth.userRole() === "admin") dan memasang roleGuard di rute /settings. Apakah itu sudah cukup untuk mengamankan endpoint /api/settings di backend?',
    options: [
      'Sudah cukup karena route guard Angular tidak bisa dilewati',
      'Sudah cukup selama production build memakai ng build',
      'Belum, frontend hanya mengatur tampilan UI; backend tetap wajib memverifikasi token dan role pada setiap request API',
      'Sudah cukup jika memakai OnPush change detection'
    ],
    answer: 2,
    explain: 'Siapa pun bisa mengirim request HTTP langsung ke endpoint API menggunakan curl atau Postman tanpa melewati UI Angular. Otorisasi backend mutlak wajib ada.'
  },
  {
    id: 'ng32',
    q: 'Aplikasi e-commerce kamu memakai Signal Service Store. Bagaimana struktur yang benar agar komponen dapat membaca state tetapi semua mutasi tetap terkontrol melalui metode store?',
    options: [
      'Menjadikan semua writable signal bersifat public tanpa metode action',
      'Menggunakan BehaviorSubject di dalam template secara langsung',
      'Menyalin state produk ke setiap komponen lewat localStorage',
      'Menyimpan writable signal sebagai private, mengekspos .asReadonly() dan computed(), serta melakukan update immutable via metode store'
    ],
    answer: 3,
    explain: 'Pola private writable signal + public <code>asReadonly()</code> + <code>computed()</code> + action methods (Facade/Store) menjaga sumber kebenaran tunggal dan alur perubahan state yang jelas.'
  },
  {
    id: 'ng33',
    q: 'Di antara pilihan berikut, kapan sebuah proyek Angular layak mempertimbangkan NgRx Store atau NgRx Signal Store dibanding Signal Service Store biasa?',
    options: [
      'Saat aplikasi berskala besar dengan banyak alur state kompleks lintas tim yang membutuhkan konvensi ketat, efek terstruktur, atau DevTools inspeksi aksi',
      'Pada setiap aplikasi baru meskipun baru memiliki satu form login',
      'Hanya jika aplikasi tidak memakai HttpClient sama sekali',
      'Saat ingin mengganti seluruh template HTML menjadi JSX'
    ],
    answer: 0,
    explain: 'Signal Service Store memadai untuk sebagian besar aplikasi. NgRx Store / NgRx Signal Store memberi nilai tambah saat koordinasi state antar-fitur sangat kompleks dan butuh tata kelola ketat.'
  },
  {
    id: 'ng34',
    q: 'Kamu ingin membuat TooltipDirective yang menambahkan class CSS dan membaca event mouseenter/mouseleave elemen tempat atributnya dipasang. Cara penulisan modern yang direkomendasikan di Angular adalah...',
    options: [
      'Memakai document.querySelectorAll di ngOnInit AppComponent',
      'Menggunakan properti host pada dekorator @Directive untuk mengikat class dan event secara deklaratif',
      'Membuat pipe impure yang memodifikasi DOM',
      'Menaruh logic DOM di app.config.ts'
    ],
    answer: 1,
    explain: 'Properti <code>host: { "(mouseenter)": "...", "[class.active]": "..." }</code> pada <code>@Directive</code> / <code>@Component</code> lebih ringkas dan disarankan tim Angular dibanding <code>@HostBinding/@HostListener</code>.'
  },
  {
    id: 'ng35',
    q: 'Komponen halaman dashboard memuat komponen grafik analitik berukuran besar yang letaknya di bagian bawah halaman (baru terlihat setelah di-scroll). Cara Angular modern menunda pengunduhan & rendering grafik tersebut adalah...',
    options: [
      'Membungkus grafik dengan @if (true)',
      'Memanggil setTimeout selama 5 detik di constructor',
      'Membungkus komponen grafik dengan @defer (on viewport) lengkap dengan @placeholder, @loading, dan @error',
      'Memindahkan komponen grafik ke folder public/'
    ],
    answer: 2,
    explain: '<code>@defer (on viewport)</code> otomatis memecah komponen grafik menjadi chunk terpisah yang baru diunduh dan dirender ketika blok <code>@placeholder</code> masuk ke layar pengguna.'
  },
  {
    id: 'ng36',
    q: 'Apa peran ChangeDetectionStrategy.OnPush yang dipadukan dengan Signals dalam mempersiapkan aplikasi menuju Zoneless Angular?',
    options: [
      'Menonaktifkan seluruh event binding di template',
      'Memaksa Angular mengecek seluruh komponen dari akar pada setiap gerakan mouse',
      'Mengubah seluruh file TypeScript menjadi file JavaScript murni',
      'Membatasi pemeriksaan hanya saat input/signal berubah atau event lokal terjadi sehingga komponen tidak bergantung pada monkey-patching Zone.js'
    ],
    answer: 3,
    explain: 'Komponen <code>OnPush</code> yang mengandalkan Signals dan <code>AsyncPipe</code> sudah memberi tahu Angular secara eksplisit kapan UI perlu diperbarui, sehingga siap berjalan tanpa <code>Zone.js</code>.'
  },
  {
    id: 'ng37',
    q: 'Saat menulis unit test untuk EmployeeApiService dengan HttpTestingController, mengapa kita selalu memanggil httpMock.verify() di dalam blok afterEach()?',
    options: [
      'Untuk memastikan tidak ada request HTTP tak terduga atau menggantung yang belum di-assert oleh test',
      'Untuk mengirim request asli ke server backend produksi',
      'Untuk menghapus file node_modules setelah test selesai',
      'Untuk menjalankan tes E2E Playwright secara otomatis'
    ],
    answer: 0,
    explain: '<code>httpMock.verify()</code> memvalidasi di akhir setiap test case bahwa seluruh panggilan HTTP yang masuk ke <code>HttpClient</code> sesuai ekspektasi dan tidak ada yang terlewat.'
  },
  {
    id: 'ng38',
    q: 'Dalam arsitektur feature-based Angular (core/, shared/, features/), manakah aturan arah ketergantungan yang benar agar aplikasi tetap modular?',
    options: [
      'Komponen UI di shared/ bebas meng-inject service bisnis dari features/employees/',
      'Folder features/ boleh mengimpor dari shared/ dan core/, namun shared/ dan core/ tidak boleh mengimpor balik dari features/',
      'Semua file harus diletakkan di satu folder components/ tanpa pemisahan',
      'core/ hanya boleh berisi file CSS dan gambar'
    ],
    answer: 1,
    explain: 'Arah ketergantungan mengalir satu arah (dari <code>features/</code> menuju <code>shared/</code> dan <code>core/</code>) agar komponen reusable tetap bebas domain dan mencegah circular dependency.'
  },
  {
    id: 'ng39',
    q: 'Kamu perlu menampilkan tabel riwayat absensi berisi 10.000 baris sekaligus menangani string bio pengguna di [innerHTML] dengan aman. Kombinasi fitur Angular yang paling tepat adalah...',
    options: [
      'Merender 10.000 elemen <div> biasa dan memanggil bypassSecurityTrustHtml() pada bio pengguna',
      'Memakai *ngFor tanpa trackBy dan menaruh bio di document.write()',
      'Memakai <cdk-virtual-scroll-viewport> dari Angular CDK untuk list besar dan membiarkan sanitasi bawaan [innerHTML] membersihkan tag berbahaya',
      'Menyimpan seluruh HTML mentah di environment.ts'
    ],
    answer: 2,
    explain: '<code>cdk-virtual-scroll-viewport</code> menjaga node DOM hanya sejumlah yang tampak di layar, sementara sanitasi bawaan <code>[innerHTML]</code> otomatis melucuti skrip XSS tanpa perlu mematikannya.'
  },
  {
    id: 'ng40',
    q: 'Setelah hasil ng build di-deploy ke Nginx, halaman utama terbuka normal tetapi menekan Refresh (F5) di rute /employees/12 memunculkan error 404 Not Found. Konfigurasi Nginx yang memperbaikinya adalah...',
    options: [
      'Menghapus seluruh file .js di folder dist/',
      'Mengganti semua rute Angular menjadi file HTML statis terpisah secara manual',
      'Menambahkan gzip off pada konfigurasi Nginx',
      'Menambahkan SPA fallback routing: try_files $uri $uri/ /index.html; pada blok location /'
    ],
    answer: 3,
    explain: 'Pada aplikasi SPA, rute seperti <code>/employees/12</code> ditangani oleh Angular Router di browser. <code>try_files $uri $uri/ /index.html;</code> mengarahkan path non-fisik kembali ke <code>index.html</code> sehingga aplikasi termuat utuh.'
  }
);
