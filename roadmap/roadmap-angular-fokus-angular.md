# Roadmap Belajar Angular dari 0 sampai Mahir
> Asumsi: sudah memahami JavaScript dan TypeScript. Roadmap ini **fokus pada Angular**, tanpa mengulang materi fundamental TypeScript.

## Prinsip belajar
- Gunakan Angular modern: Standalone Components, Signals, modern template control flow, functional APIs.
- TypeScript dipakai secukupnya saat mengimplementasikan Angular, bukan menjadi materi belajar tersendiri.
- Setiap level harus menghasilkan latihan atau mini-project.
- Fokus pada praktik membangun aplikasi, bukan menghafal API.

## Learning Path
1. Setup & Angular CLI
2. Angular Fundamentals dan struktur aplikasi
3. Components & Templates
4. Data Binding dan Event
5. Signals & Reactivity
6. Component Communication
7. Services & Dependency Injection
8. Routing & Navigation
9. Forms & Validation
10. HTTP & API Integration
11. RxJS dalam Angular
12. Authentication & Authorization
13. State Management
14. Directives, Pipes, Content Projection
15. Advanced Angular
16. Testing
17. Architecture, Performance & Security
18. Build, Deployment & Capstone

---

# Level 0 — Setup Angular Environment

## Materi
- [ ] Install Node.js LTS dan npm
- [ ] Install Angular CLI
- [ ] Memahami Angular CLI dan command dasar
- [ ] Setup editor dan Angular DevTools
- [ ] Membuat project baru
- [ ] Menjalankan development server
- [ ] Memahami struktur project hasil CLI
- [ ] Mengenali `angular.json`, `package.json`, `tsconfig.json`
- [ ] Memahami entry point aplikasi
- [ ] Menjalankan build

## Praktik
```bash
npm install -g @angular/cli
ng version
ng new angular-learning
cd angular-learning
ng serve
```

## Target
- [ ] Bisa membuat project Angular dari awal
- [ ] Bisa menjalankan, generate, dan build aplikasi
- [ ] Mengenali struktur project tanpa bergantung pada tutorial

---

# Level 1 — Angular Fundamentals

## Materi
- [ ] Konsep Angular dan framework architecture
- [ ] Bootstrap aplikasi
- [ ] Standalone application
- [ ] Component
- [ ] Template dan stylesheet component
- [ ] Selector
- [ ] Angular CLI generate
- [ ] Konfigurasi aplikasi (`app.config.ts`)
- [ ] Global stylesheet
- [ ] Component stylesheet
- [ ] Environment dan konfigurasi build (pengantar)

## Angular CLI
```bash
ng serve
ng build
ng test
ng generate component pages/home
ng generate service services/user
ng generate directive directives/highlight
ng generate pipe pipes/capitalize
```

## Praktik
- [ ] Buat halaman landing sederhana
- [ ] Buat navbar, footer, dan beberapa section sebagai component
- [ ] Atur stylesheet global dan component

## Mini-project: Personal Dashboard
- Header, sidebar, content, footer
- Komponen terpisah
- Layout responsive sederhana

---

# Level 2 — Components & Templates

## Components
- [ ] Component decorator dan metadata
- [ ] Selector
- [ ] Template inline dan file template
- [ ] Styles inline dan file styles
- [ ] Standalone components
- [ ] Reusable components
- [ ] Component composition
- [ ] Component lifecycle (konsep dan kapan dipakai)

## Template
- [ ] Interpolation `{{ }}`
- [ ] Property binding `[property]`
- [ ] Attribute binding `[attr.*]`
- [ ] Class binding `[class.*]`
- [ ] Style binding `[style.*]`
- [ ] Event binding `(event)`
- [ ] Template reference variables `#ref`
- [ ] Template expressions

## Modern Control Flow
- [ ] `@if` / `@else`
- [ ] `@for` dan `track`
- [ ] `@switch`
- [ ] `@empty`
- [ ] Memahami kapan conditional/looping digunakan di template

## Praktik
- [ ] Buat reusable card
- [ ] Buat list dan detail item
- [ ] Kondisikan tampilan berdasarkan data
- [ ] Tampilkan empty state

## Mini-project: Product Catalog UI
- Daftar produk
- Product card
- Kategori
- Empty state
- Layout responsive

---

# Level 3 — Data Binding & Event Handling

## Materi
- [ ] Interpolation
- [ ] Property binding
- [ ] Event binding
- [ ] Two-way binding dengan `[(ngModel)]`
- [ ] `FormsModule`
- [ ] Menangani input, click, submit, change
- [ ] Event object dan `$event`
- [ ] Template reference untuk membaca input
- [ ] Binding ke class/style
- [ ] Membuat UI state sederhana

## Praktik
- [ ] Search input
- [ ] Toggle
- [ ] Tabs
- [ ] Dropdown sederhana
- [ ] Counter
- [ ] Filter data dari input

## Mini-project: Interactive Todo
- Tambah, edit, hapus todo
- Tandai selesai
- Filter status
- Search
- Simpan sementara ke localStorage (pengantar browser storage)

---

# Level 4 — Signals & Angular Reactivity

> Signals adalah salah satu konsep utama Angular modern. Kuasai sebelum membuat state bersama yang lebih kompleks.

## Materi
- [ ] Reactive state dan alasan dibutuhkan
- [ ] `signal()`
- [ ] Membaca signal
- [ ] `set()` dan `update()`
- [ ] `asReadonly()`
- [ ] `computed()`
- [ ] `effect()` dan use case yang tepat
- [ ] Signal di template
- [ ] Signals di service
- [ ] Derived state
- [ ] Menghindari state duplikat
- [ ] Signals dan change detection
- [ ] Pengenalan RxJS interop (`toSignal`, `toObservable`)

## Praktik
- [ ] Counter dengan signal
- [ ] Search/filter menggunakan signal
- [ ] Total harga dengan computed
- [ ] Loading/error state

## Mini-project: Shopping Cart
- Tambah/hapus item
- Ubah quantity
- Subtotal dan total dengan computed
- Cart state menggunakan signals

---

# Level 5 — Component Communication

## Materi
- [ ] Parent-child relationship
- [ ] `input()` modern
- [ ] `output()` modern
- [ ] `model()` untuk two-way component binding
- [ ] Input/output binding di template
- [ ] Event propagation (konsep)
- [ ] Component contract
- [ ] Content projection dengan `ng-content`
- [ ] Single-slot projection
- [ ] Multi-slot projection
- [ ] Reusable component composition
- [ ] View/content queries: pengantar `viewChild`, `contentChild`

## Praktik
- [ ] Parent mengirim data ke child
- [ ] Child mengirim event ke parent
- [ ] Buat modal reusable
- [ ] Buat reusable button dan card

## Mini-project: Component Library Mini
- Button
- Card
- Modal
- Alert
- Tabs
- Input wrapper

---

# Level 6 — Services & Dependency Injection

## Materi
- [ ] Mengapa service diperlukan
- [ ] Generate service
- [ ] Inject service
- [ ] `inject()` function
- [ ] Constructor injection (mengenali)
- [ ] `providedIn: 'root'`
- [ ] Provider configuration
- [ ] Provider scope
- [ ] Hierarchical DI (konsep)
- [ ] InjectionToken (use case)
- [ ] Memisahkan UI logic dan business logic
- [ ] Service untuk data dan state
- [ ] Service lifecycle dan singleton behavior

## Praktik
- [ ] Pindahkan data/logic dari component ke service
- [ ] Buat service untuk produk
- [ ] Buat service untuk cart
- [ ] Gunakan service bersama antar-component

## Mini-project: Contact Management
- CRUD kontak
- Data service
- Shared state sederhana
- Component terpisah untuk list, form, detail

---

# Level 7 — Routing & Navigation

## Materi
- [ ] Angular Router
- [ ] `Routes`
- [ ] `RouterOutlet`
- [ ] `RouterLink`
- [ ] `RouterLinkActive`
- [ ] Navigasi programmatic dengan Router
- [ ] Route parameters
- [ ] Query parameters
- [ ] Snapshot dan reactive route data
- [ ] Nested routes
- [ ] Child routes
- [ ] Redirect
- [ ] Wildcard / 404
- [ ] Route title dan metadata
- [ ] Lazy loading dengan `loadComponent` / `loadChildren`
- [ ] Route-level providers (pengantar)

## Guards
- [ ] Functional guard
- [ ] `CanActivate`
- [ ] `CanActivateChild`
- [ ] `CanDeactivate`
- [ ] `CanMatch`
- [ ] Guard untuk login
- [ ] Guard untuk role/permission (konsep)

## Praktik
- [ ] Aplikasi multi-page
- [ ] Detail menggunakan route parameter
- [ ] Search/filter state melalui query parameter
- [ ] Lazy-load feature routes

## Mini-project: Admin Dashboard
Routes:
- `/dashboard`
- `/users`
- `/users/:id`
- `/products`
- `/settings`
- `/login`
- Not found

---

# Level 8 — Forms & Validation

## Template-driven Forms
- [ ] `FormsModule`
- [ ] `ngModel`
- [ ] Form binding
- [ ] Form status
- [ ] Basic validation
- [ ] Error message

## Reactive Forms (prioritas)
- [ ] `ReactiveFormsModule`
- [ ] `FormControl`
- [ ] `FormGroup`
- [ ] `FormArray`
- [ ] `FormBuilder`
- [ ] Typed reactive forms (gunakan, tanpa belajar TypeScript dari nol)
- [ ] Built-in validators
- [ ] Custom validator
- [ ] Cross-field validation
- [ ] Async validator
- [ ] Dynamic forms
- [ ] Reset dan patch/set value
- [ ] Form state: touched, dirty, pristine, valid, invalid, pending
- [ ] Submit state dan error state

## Praktik
- [ ] Login form
- [ ] Register form
- [ ] Password confirmation
- [ ] Dynamic rows menggunakan FormArray
- [ ] Validasi API async

## Mini-project: Employee Form
- Create/edit employee
- Validasi field
- Dynamic contact/skill rows
- Error messages yang jelas
- Submit/loading state

---

# Level 9 — HTTP & REST API Integration

## Materi
- [ ] Setup `provideHttpClient`
- [ ] `HttpClient`
- [ ] GET, POST, PUT, PATCH, DELETE
- [ ] Request body
- [ ] Headers
- [ ] Query parameters
- [ ] Response typing (gunakan tipe yang tersedia)
- [ ] Loading, success, empty, error state
- [ ] HTTP error handling
- [ ] Timeout dan retry (use case)
- [ ] Cancel request melalui reactive flow
- [ ] API service pattern
- [ ] Pagination API
- [ ] Search API
- [ ] Upload file dan multipart request
- [ ] Download file

## Interceptors
- [ ] Functional interceptor
- [ ] Menambahkan header
- [ ] Authorization
- [ ] Global error handling
- [ ] Logging (development)
- [ ] Loading indicator
- [ ] Retry yang aman

## Praktik
- [ ] Integrasikan REST API
- [ ] CRUD
- [ ] Server pagination
- [ ] Search dengan debounce
- [ ] Upload/download

## Mini-project: Employee Management API
- List employee
- Detail
- Create/update/delete
- Search dan filter
- Pagination
- Loading/error state
- Interceptor

---

# Level 10 — RxJS untuk Angular

> Pelajari RxJS berdasarkan kebutuhan aplikasi Angular. Tidak perlu mempelajari seluruh operator sekaligus.

## Fundamental
- [ ] Observable
- [ ] Observer
- [ ] Subscription
- [ ] Cold vs hot observable (konsep)
- [ ] Subject
- [ ] BehaviorSubject
- [ ] ReplaySubject
- [ ] Async pipe
- [ ] Unsubscription dan lifecycle

## Operator penting
- [ ] `map`
- [ ] `filter`
- [ ] `tap`
- [ ] `switchMap`
- [ ] `mergeMap`
- [ ] `concatMap`
- [ ] `exhaustMap`
- [ ] `catchError`
- [ ] `finalize`
- [ ] `debounceTime`
- [ ] `distinctUntilChanged`
- [ ] `combineLatest`
- [ ] `forkJoin`
- [ ] `takeUntilDestroyed`

## Use case
- [ ] Search autocomplete
- [ ] Request berurutan
- [ ] Request paralel
- [ ] Menghindari request berulang
- [ ] Cancel request lama saat search berubah
- [ ] Mengelola error stream
- [ ] Menggabungkan data dari beberapa endpoint

## Mini-project
- Search user dari API dengan debounce
- Detail user mengambil beberapa endpoint
- Loading/error state berbasis Observable
- Cleanup subscription

---

# Level 11 — Authentication & Authorization

## Materi
- [ ] Login flow
- [ ] Logout
- [ ] Auth service
- [ ] Auth state (Signals atau Observable)
- [ ] Route guard
- [ ] HTTP interceptor
- [ ] Access token dan refresh flow (konsep)
- [ ] HttpOnly cookie approach (konsep integrasi backend)
- [ ] Session expiration
- [ ] Unauthorized response
- [ ] Role-based UI
- [ ] Permission-based route
- [ ] Jangan mengandalkan frontend sebagai satu-satunya pengaman API

## Praktik
- [ ] Login page
- [ ] Protected routes
- [ ] Logout
- [ ] Menangani session expired
- [ ] Menu berdasarkan role
- [ ] Redirect setelah login

## Mini-project
Implementasikan authentication pada Admin Dashboard dengan API backend.

---

# Level 12 — State Management

## Dasar
- [ ] Local component state
- [ ] Shared state
- [ ] Global state
- [ ] UI state
- [ ] Server state
- [ ] Derived state
- [ ] Memilih state yang tepat
- [ ] Menghindari state duplikat

## Signal-based state
- [ ] Shared state menggunakan service
- [ ] Private writable signal dan public readonly signal
- [ ] Computed state
- [ ] Update state immutably
- [ ] Memisahkan state per feature
- [ ] Facade/service store pattern

## RxJS state
- [ ] Observable state
- [ ] Subject/BehaviorSubject
- [ ] Transform state stream
- [ ] Shared streams
- [ ] Error dan loading state

## NgRx (opsional/lanjutan)
- [ ] NgRx Store
- [ ] Actions
- [ ] Reducers
- [ ] Selectors
- [ ] Effects
- [ ] Entity
- [ ] DevTools
- [ ] Feature state
- [ ] NgRx Signal Store

## Mini-project: E-commerce
- Product state
- Cart
- Wishlist
- Auth state
- Checkout state
- Derived totals
- Persistence bila dibutuhkan

---

# Level 13 — Directives, Pipes & Content Projection

## Directives
- [ ] Built-in directives (kenali legacy `*ngIf`, `*ngFor`, `*ngSwitch`)
- [ ] Attribute directive
- [ ] Custom directive
- [ ] Host element
- [ ] Host binding/listener
- [ ] Directive composition
- [ ] Standalone directive
- [ ] Use case directive untuk behavior reusable

## Pipes
- [ ] Built-in pipes
- [ ] DatePipe
- [ ] CurrencyPipe
- [ ] DecimalPipe
- [ ] PercentPipe
- [ ] AsyncPipe
- [ ] Custom pipe
- [ ] Pure vs impure pipe
- [ ] Kapan transform sebaiknya dilakukan di component/state

## Content projection
- [ ] `ng-content`
- [ ] Single-slot
- [ ] Multi-slot
- [ ] Selective projection
- [ ] Reusable layout component

## Queries
- [ ] `viewChild()`
- [ ] `viewChildren()`
- [ ] `contentChild()`
- [ ] `contentChildren()`
- [ ] Kapan query dibutuhkan

## Mini-project
Bangun reusable UI kit sederhana: tooltip directive, capitalize pipe, modal dengan content projection, tabs, dan card.

---

# Level 14 — Advanced Angular

## Lifecycle & rendering
- [ ] Lifecycle hooks
- [ ] `ngOnInit`
- [ ] `ngOnChanges`
- [ ] `ngOnDestroy`
- [ ] `ngAfterViewInit`
- [ ] `ngAfterContentInit`
- [ ] Lifecycle timing
- [ ] Cleanup resource
- [ ] Render lifecycle APIs (pelajari sesuai kebutuhan versi Angular)

## Dynamic components
- [ ] Dynamic component rendering
- [ ] Component reference
- [ ] `ViewContainerRef` (konsep dan use case)
- [ ] Dynamic modal
- [ ] Dynamic widget

## Deferrable views
- [ ] `@defer`
- [ ] `@placeholder`
- [ ] `@loading`
- [ ] `@error`
- [ ] Trigger `on idle`
- [ ] Trigger `on viewport`
- [ ] Trigger `on interaction`
- [ ] Lazy loading bagian UI

## Change detection
- [ ] Change detection strategy
- [ ] `OnPush`
- [ ] Signals dan change detection
- [ ] Immutability
- [ ] Zoneless Angular (konsep dan migrasi)
- [ ] Zone.js (konsep)

## Advanced routing
- [ ] Route data
- [ ] Resolver
- [ ] Route-level providers
- [ ] Lazy loading strategies
- [ ] Preloading (use case)

## Mini-project
Dashboard modular dengan widget dinamis, lazy feature, deferred chart, reusable modal, dan routing nested.

---

# Level 15 — Testing Angular

## Unit testing
- [ ] Dasar testing
- [ ] Arrange, Act, Assert
- [ ] Component test
- [ ] Service test
- [ ] Pipe test
- [ ] Directive test
- [ ] Mock dependency
- [ ] Spy
- [ ] Test signal behavior
- [ ] Test form validation

## Angular testing utilities
- [ ] TestBed
- [ ] ComponentFixture (bila menggunakan setup yang memerlukannya)
- [ ] Dependency injection dalam test
- [ ] Testing template
- [ ] Testing events
- [ ] Testing async behavior
- [ ] Testing router

## HTTP testing
- [ ] Mock HTTP
- [ ] `HttpTestingController` (sesuai setup Angular)
- [ ] Assert request
- [ ] Mock response
- [ ] Mock error
- [ ] Test interceptor

## E2E
Pilih Playwright atau Cypress:
- [ ] Login
- [ ] Navigation
- [ ] CRUD
- [ ] Form validation
- [ ] Error scenarios
- [ ] User workflow

## Mini-project
Tambahkan test pada Employee Management: service, form, component, interceptor, route dan alur E2E.

---

# Level 16 — Architecture, Performance & Security

## Architecture
- [ ] Feature-based folder structure
- [ ] Core/shared/features separation (gunakan sesuai kebutuhan, bukan dogma)
- [ ] UI dan business logic separation
- [ ] API/data access layer
- [ ] Facade pattern
- [ ] Reusable component boundaries
- [ ] Dependency direction
- [ ] SOLID secara praktis
- [ ] Modular application
- [ ] Monorepo/Nx (opsional)

## Performance
- [ ] Lazy loading routes
- [ ] `@defer`
- [ ] OnPush
- [ ] Signals
- [ ] `track` pada `@for`
- [ ] Menghindari rendering berlebihan
- [ ] Bundle analysis
- [ ] Tree shaking
- [ ] Image optimization
- [ ] Virtual scrolling (untuk list besar)
- [ ] Profiling Angular DevTools
- [ ] Caching (sesuai kebutuhan)

## Security
- [ ] XSS
- [ ] Angular sanitization
- [ ] DOM security
- [ ] CSRF
- [ ] Authentication dan authorization
- [ ] Token/session handling
- [ ] HttpOnly cookie
- [ ] Content Security Policy (konsep)
- [ ] Jangan menaruh secret di frontend
- [ ] Validasi backend tetap wajib

## UI ecosystem
Pilih satu library untuk dipraktikkan:
- [ ] Angular Material
- [ ] PrimeNG
- [ ] NG-ZORRO
- [ ] Tailwind CSS

Pelajari theme, responsive, accessibility, custom component, dan design system.

---

# Level 17 — Build, Deployment & CI/CD

## Build
- [ ] `ng build`
- [ ] Development vs production
- [ ] Build configuration
- [ ] Output files
- [ ] Environment/configuration
- [ ] Bundle size
- [ ] Source maps
- [ ] Runtime config (bila diperlukan)

## Deployment
- [ ] Static hosting
- [ ] Nginx
- [ ] Apache
- [ ] Docker
- [ ] Podman
- [ ] VPS/cloud
- [ ] SPA fallback routing
- [ ] Reverse proxy API
- [ ] HTTPS
- [ ] Compression
- [ ] Cache headers

## CI/CD
- [ ] Git workflow
- [ ] GitHub Actions atau GitLab CI
- [ ] Install dependencies
- [ ] Lint/check
- [ ] Test
- [ ] Build
- [ ] Artifact
- [ ] Deploy
- [ ] Rollback dasar

---

# Level 18 — Capstone Project: Enterprise Employee Management

Buat aplikasi end-to-end yang menyatukan seluruh materi Angular.

## Features
- [ ] Authentication
- [ ] Dashboard
- [ ] Employee CRUD
- [ ] Department CRUD
- [ ] Position CRUD
- [ ] Search, filter, sorting
- [ ] Pagination
- [ ] Form validation
- [ ] Upload file
- [ ] Profile
- [ ] Role-based UI
- [ ] Protected routes
- [ ] API integration
- [ ] Interceptors
- [ ] Shared state
- [ ] Loading/empty/error state
- [ ] Notification
- [ ] Responsive layout
- [ ] Unit test
- [ ] E2E test
- [ ] Production build
- [ ] Deployment

## Contoh struktur
```text
src/app/
├── core/
│   ├── auth/
│   ├── guards/
│   ├── interceptors/
│   └── services/
├── shared/
│   ├── components/
│   ├── directives/
│   └── pipes/
├── features/
│   ├── dashboard/
│   ├── employees/
│   ├── departments/
│   ├── attendance/
│   └── settings/
├── app.config.ts
└── app.routes.ts
```

---

# Timeline Rekomendasi (18 Minggu)

| Minggu | Fokus | Hasil |
|---|---|---|
| 1 | Setup & Angular fundamentals | Project & layout |
| 2 | Components & templates | UI modular |
| 3 | Binding & event | Interactive UI |
| 4 | Signals | Reactive mini-app |
| 5 | Component communication | Reusable components |
| 6 | Services & DI | Pemisahan logic |
| 7 | Routing | Multi-page app |
| 8 | Forms | Form validasi |
| 9–10 | HTTP & API | CRUD API |
| 11 | RxJS | Reactive request |
| 12 | Auth | Login & protected routes |
| 13 | State management | Shared state |
| 14 | Directives, pipes, projection | UI reusable |
| 15 | Advanced Angular | Dynamic/defer/lifecycle |
| 16 | Testing | Unit & E2E |
| 17 | Architecture, performance, security | Refactor |
| 18 | Deployment & capstone | Production-ready project |

Timeline fleksibel; jika belajar 1–2 jam per hari, setiap fase bisa diperpanjang agar praktik lebih matang.

---

# Checklist Kompetensi Akhir

## Angular Core
- [ ] Bisa membuat aplikasi Angular dari nol
- [ ] Memahami component dan template
- [ ] Bisa mengelola binding dan event
- [ ] Memahami signals dan reactive state
- [ ] Bisa membangun reusable components

## Application Development
- [ ] Bisa membuat services dan DI
- [ ] Bisa mengelola routing
- [ ] Bisa membuat reactive forms kompleks
- [ ] Bisa integrasi REST API
- [ ] Memahami RxJS untuk kebutuhan umum
- [ ] Bisa menerapkan authentication

## Advanced
- [ ] Bisa memilih pendekatan state management
- [ ] Bisa membuat directive dan pipe
- [ ] Memahami lifecycle dan queries
- [ ] Bisa menggunakan lazy loading dan `@defer`
- [ ] Bisa menulis unit dan E2E test
- [ ] Memahami architecture, performance, dan security

## Production
- [ ] Bisa production build
- [ ] Bisa deploy ke web server/container
- [ ] Bisa mengatur SPA routing dan reverse proxy
- [ ] Bisa membuat pipeline CI/CD dasar

---

## Referensi resmi
- Angular: https://angular.dev/
- Tutorials: https://angular.dev/tutorials
- Components: https://angular.dev/guide/components
- Signals: https://angular.dev/guide/signals
- Routing: https://angular.dev/guide/routing
- Forms: https://angular.dev/guide/forms
- HTTP: https://angular.dev/guide/http
- RxJS: https://rxjs.dev/
- NgRx: https://ngrx.io/

## Saran belajar
Urutan paling penting untuk dikuasai: **Components & Templates → Binding → Signals → Component Communication → Services & DI → Routing → Reactive Forms → HTTP → RxJS → Authentication → State Management**. Setelah itu, pelajari advanced topics sambil membangun capstone. Jangan berhenti di tutorial—implementasikan ulang setiap konsep dalam project sendiri.
