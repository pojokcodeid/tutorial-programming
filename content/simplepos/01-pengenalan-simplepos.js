/* ============================================================
   Pelajaran Contoh Project Fullstack SimplePOS — Bab 1: Pengenalan & Arsitektur
   ============================================================ */
'use strict';

window.SIMPLEPOS_LESSONS = window.SIMPLEPOS_LESSONS || [];

window.SIMPLEPOS_LESSONS.push({
  id: 'sp-pengenalan',
  title: 'Pengenalan & Arsitektur SimplePOS',
  chapter: 'Fondasi',
  duration: '14 menit',
  intro: [
    'Materi sebelumnya (Contoh Fullstack Microservices / TokoKita) sudah membahas bagaimana sebuah sistem dipecah menjadi banyak service. Kini giliran kita belajar sisi yang berlawanan: <b>mendalami satu aplikasi sampai ke akar-akarnya</b>. Aplikasi itu bernama <b>SimplePOS</b> — aplikasi kasir (Point of Sale) end-to-end untuk toko ritel dan kafe. Admin mengelola produk, kategori, dan pengguna, lalu melihat grafik penjualan serta mengunduh laporan CSV/Excel; kasir menjual lewat layar POS, memindai barcode, menerima pembayaran tunai atau QRIS, dan mencetak struk thermal 58mm/80mm. Seluruhnya berjalan di container Podman dan bisa dinyalakan dengan <b>satu perintah</b>: masuk ke folder contoh <code>examples/simplepos/</code>, jalankan <code>podman compose up --build</code>, lalu buka <code>http://localhost:8080</code>.',
    'Secara arsitektur SimplePOS adalah <b>modular monolith</b>: SATU service Go bertingkat (Handler → Service → Repository) dengan SATU database MariaDB, berbeda dari TokoKita yang sengaja dipisah menjadi tiga service. Bab ini menyiapkan cara berpikirmu sebelum menulis kode: komponen apa saja yang menyala, mengapa pemisahan layanan tidak kita pakai kali ini, bagaimana perjalanan satu transaksi kasir dari scan barcode sampai stok berkurang, dan bagaimana susunan folder proyeknya.',
    'Setelah bab ini kamu akan tahu peran tiap container, alasan pola berlapis dipilih, alur lengkap satu transaksi ACID beserta titik-titik keamanannya, bentuk envelope API yang dipakai seluruh endpoint, dan isi setiap folder di <code>examples/simplepos/</code>.'
  ],
  objectives: [
    'Menjelaskan peran masing-masing komponen SimplePOS: MariaDB :3306, API Go :8081, dan web nginx :8080→:80',
    'Membedakan modular monolith berlapis dari microservices beserta alasan SimplePOS memilih yang pertama',
    'Menelusuri alur lengkap satu transaksi kasir dari scan barcode sampai struk tercetak dan grafik admin bertambah',
    'Memahami bentuk envelope API yang konsisten serta kontrak endpoint utama pada bagian 5 dokumen perencanaan',
    'Mengenali susunan folder examples/simplepos/ dan alasan pemisahan repository, service, dan handler'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Apa yang Akan Kita Bangun?</h3><p>SimplePOS adalah aplikasi kasir yang lengkap alurnya namun tetap masuk akal untuk satu orang pelajar: seorang admin menyiapkan katalog, seorang kasir menjual, dan sistem menjaga angkanya tetap jujur. Yang membuat proyek ini menarik bukan jumlah fiturnya, melainkan <b>berapa banyak lapisan yang harus bekerja sama hanya untuk satu struk</b>:</p>'
    },
    {
      type: 'example',
      title: 'Daftar komponen SimplePOS dan tugasnya',
      lang: 'text',
      output: false,
      code: `Backend & penyimpanan
  api (Go + Gin)     :8081   REST /api/v1 — satu biner, pola Handler → Service →
                             Repository, JWT (HS256) + bcrypt, RBAC admin/cashier
  MariaDB            :3306   database "simplepos", 5 tabel (users, categories,
                             products, transactions, transaction_items)
                             + index barcode & INDEX idx_trx_created
  migrations/                001_schema.sql (DDL) · 002_seed.sql (2 user,
                             4 kategori, 12 produk ber-EAN-13 valid)

Antarmuka
  web (nginx)        host :8080 → container :80
                             menyajikan build React (SPA + fallback rute)
                             dan meneruskan /api/* ke api:8081
  React 18 + Vite    Login · POS · Produk · Kategori · Riwayat · Dashboard
                             keranjang & sesi di Zustand, HTTP lewat Axios`,
      explain: [
        'api Go adalah <b>satu-satunya</b> proses aplikasi: seluruh aturan bisnis — login, RBAC, stok, agregasi laporan — hidup di dalamnya. Ini berbeda jelas dari TokoKita yang menyebar aturan semacam itu ke tiga service berbeda.',
        'nginx menjadi pintu tunggal browser: satu origin berarti token dan rute tidak pernah bersinggungan dengan masalah CORS, dan proxy <code>/api</code> membuat frontend tidak perlu tahu sama sekali di mana backend berada.',
        'Port 8080, 8081, dan 3306 dipilih agar semuanya ≥ 1024 — syarat wajib agar stack tetap berjalan pada Podman <i>rootless</i>, tanpa hak istimewa khusus pada mesin pengembangan.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Mengapa Modular Monolith Berlapis, Bukan Microservices?</h3><p>Kamu sudah belajar memisahkan aplikasi menjadi beberapa service di materi TokoKita, jadi keputusan untuk <b>tidak</b> memisahkan di sini perlu alasan yang jelas. Jawabannya bukan karena microservices itu buruk, melainkan karena <b>fokus pembelajaran kita berbeda</b>: TokoKita mengajarkan cara layanan saling berkomunikasi, sedangkan SimplePOS mengajarkan kedalaman satu aplikasi.</p><p>Empat hal berikut hanya bisa dirasakan utuh bila semuanya berada dalam satu proses dan satu database: <b>transaksi ACID</b> yang mengunci baris stok saat kasir berjualan, <b>RBAC</b> yang menegakkan peran di middleware, <b>agregasi laporan</b> yang boleh memakai <code>JOIN</code> bebas antar lima tabel, dan <b>integrasi perangkat keras</b> (scanner barcode, printer thermal) yang menyentuh langsung alur kerja kasir. Dengan microservices, keempat hal itu terpecah oleh jaringan dan jadwal rilis.</p>'
    },
    {
      type: 'example',
      title: 'Perbandingan dua gaya: microservices (TokoKita) vs modular monolith (SimplePOS)',
      lang: 'text',
      output: false,
      code: `Microservices — TokoKita          Modular monolith — SimplePOS
  product-service    :8081         api (SATU biner Go) :8081
  order-service      :8082           ├─ handler/   HTTP + validasi body + RBAC
  notification-svc   :8083           ├─ service/   aturan bisnis + transaksi ACID
  3 database terpisah                ├─ repository/ SQL murni ke MariaDB
  saling terhubung lewat:            └─ pkg/       token, password, export
    HTTP (sinkron) + event           1 database "simplepos" (5 tabel)
    (asinkron) di RabbitMQ

Cocok bila: tim besar, rilis per        Cocok bila: belajar KEDALAMAN satu
layanan, skala tiap bagian berbeda,    aplikasi: satu transaksi ACID utuh,
kegagalan satu service harus           RBAC, agregasi laporan dengan JOIN
terisolasi.                            bebas, dan integrasi scanner/printer.

Aturan yang tetap sama di keduanya: lapisan dipisah, aturan bisnis tidak
bocor ke handler, dan akses database hanya lewat repository.`,
      explain: [
        'Perpindahan gaya murni soal <b>titik berat pembelajaran</b>: TokoKita memakai pemisahan service untuk mengajarkan batas antar layanan, sementara SimplePOS menyatukannya agar kamu bisa mengejar satu transaksi dari handler sampai <code>SELECT ... FOR UPDATE</code> tanpa berpindah proses.',
        'Pola Handler → Service → Repository pada dasarnya adalah microservice yang dipadatkan: batas antar lapisannya tetap tegas, hanya saja berkomunikasi lewat pemanggilan fungsi, bukan jaringan — jadi tidak ada timeout, retry, dan jadwal rilis yang harus dikelola.',
        'Satu database justru membuka kemewahan yang di TokoKita dilarang: laporan boleh <code>JOIN</code> produk, transaksi, item, dan pengguna bebas. Harga kemewahan itu adalah kamu yang menjamin konsistensinya lewat transaksi, bukan lewat pemisahan skema.'
      ]
    },
    {
      type: 'text',
      html: '<figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 330" width="760" role="img" aria-label="Arsitektur SimplePOS: browser React dengan halaman POS, Produk, dan Dashboard di balik nginx :8080, backend Go Gin :8081 berlapis Handler, Service, Repository, dan MariaDB :3306 dengan lima tabel"><defs><marker id="mk-sp01-1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#94a3b8"/></marker></defs><rect x="250" y="15" width="260" height="50" rx="8" class="u-hd"/><text x="380" y="38" class="u-title" text-anchor="middle">Browser — React 18 + Vite</text><text x="380" y="57" class="u-lbl" text-anchor="middle">POS · Produk · Dashboard (Zustand + Axios)</text><line x1="380" y1="65" x2="380" y2="95" class="u-line" marker-end="url(#mk-sp01-1)"/><text x="505" y="84" class="u-lbl" text-anchor="middle">HTTPS satu origin, Bearer JWT</text><rect x="250" y="100" width="260" height="44" rx="8" class="u-box"/><text x="380" y="120" class="u-title" text-anchor="middle">nginx (container web) :8080 → :80</text><text x="380" y="137" class="u-lbl" text-anchor="middle">/ → file build SPA · /api/* → proxy ke api:8081</text><line x1="380" y1="144" x2="380" y2="176" class="u-line" marker-end="url(#mk-sp01-1)"/><text x="505" y="165" class="u-lbl" text-anchor="middle">GET/POST /api/v1</text><rect x="45" y="181" width="670" height="80" rx="8" class="u-box"/><text x="380" y="201" class="u-title" text-anchor="middle">backend Go + Gin :8081 — satu service berlapis</text><rect x="75" y="211" width="180" height="38" rx="6" class="u-hl"/><text x="165" y="228" class="u-title" text-anchor="middle">handler/</text><text x="165" y="244" class="u-lbl" text-anchor="middle">HTTP · validasi · RequireRole</text><rect x="290" y="211" width="180" height="38" rx="6" class="u-hl"/><text x="380" y="228" class="u-title" text-anchor="middle">service/</text><text x="380" y="244" class="u-lbl" text-anchor="middle">aturan bisnis · transaksi ACID</text><rect x="505" y="211" width="180" height="38" rx="6" class="u-hl"/><text x="595" y="228" class="u-title" text-anchor="middle">repository/</text><text x="595" y="244" class="u-lbl" text-anchor="middle">SQL · FOR UPDATE · agregasi</text><line x1="255" y1="230" x2="286" y2="230" class="u-line" marker-end="url(#mk-sp01-1)"/><line x1="470" y1="230" x2="501" y2="230" class="u-line" marker-end="url(#mk-sp01-1)"/><line x1="380" y1="261" x2="380" y2="284" class="u-line" marker-end="url(#mk-sp01-1)"/><text x="505" y="277" class="u-lbl" text-anchor="middle">database/sql (go-sql-driver)</text><rect x="250" y="289" width="260" height="38" rx="8" class="u-hl"/><text x="380" y="306" class="u-title" text-anchor="middle">MariaDB :3306 — database simplepos</text><text x="380" y="321" class="u-lbl" text-anchor="middle">users · categories · products · transactions · items</text></svg></div><figcaption class="fig-cap"><b>Gambar 1.1</b> — Arsitektur SimplePOS: satu browser React di balik nginx, satu service Go berlapis tiga, dan satu MariaDB berisi lima tabel</figcaption></figure>'
    },
    {
      type: 'text',
      html: '<h3>Alur Lengkap Satu Transaksi Kasir</h3><p>Agar kamu membayangkan sistemnya sebagai satu kesatuan, telusuri perjalanan sebuah penjualan dari login sampai grafik admin bergerak. Perhatikan bagian mana yang terjadi di browser dan bagian mana yang <b>hanya boleh</b> dipercayai ke server.</p><ol><li>Kasir membuka halaman <code>/pos</code> setelah login; token JWT dan profil peran tersimpan di store Zustand, dan setiap panggilan API membawa header <code>Authorization: Bearer</code> lewat interceptor Axios.</li><li>Pemindai barcode menyala dalam mode HID: alat ini mengetik angka ke halaman dengan sangat cepat diikuti <code>Enter</code>, sehingga hook <code>useBarcodeScanner</code> menangkapnya secara global — kasir tidak perlu mengklik kolom pencarian dulu.</li><li>Hook mengirim <code>GET /api/v1/products/barcode/:code</code>. Bila kode tidak terdaftar, server menjawab 404 dan modal scan menolaknya; bila cocok, produk tampil seketika.</li><li>Produk masuk ke keranjang (store <code>cart</code> Zustand): kuantitas bertambah, subtotal dan total dihitung ulang di browser — <b>hanya untuk pratinjau layar</b>, belum ada satu pun angka yang dipercaya.</li><li>Kasir menekan tombol <b>Bayar</b>, memilih tunai atau QRIS, lalu frontend mengirim <code>POST /api/v1/transactions</code> berisi <code>payment_method</code>, <code>cash_received</code>, dan daftar <code>{product_id, quantity}</code>.</li><li>Di server, service membuka transaksi database: <code>BEGIN</code> → per item <code>SELECT price, stock FROM products WHERE id=? FOR UPDATE</code> → bila stok kurang maka <code>ROLLBACK</code> dan balas <b>422</b> → <code>UPDATE products SET stock=stock-qty</code> → <code>INSERT transactions</code> dengan <b>total dihitung ulang dari harga database</b> → <code>INSERT transaction_items</code> dengan <code>unit_price</code> hasil kunci tadi (snapshot) → <code>COMMIT</code>.</li><li>Server membalas <b>201</b> dengan data transaksi lengkap; komponen <code>Receipt</code> langsung menampilkannya dan <code>window.print()</code> mengirimnya ke printer thermal 58mm/80mm.</li><li>Stok di MariaDB sudah berkurang pada langkah 6. Saat admin membuka Dashboard, <code>GET /reports/charts</code> menghitung ulang dari tabel <code>transactions</code> dan <code>transaction_items</code> yang sama — grafik tidak pernah menyimpan angka penjualan kedua.</li></ol><p>Perhatikan langkah 4 dan 6: keranjang browser boleh salah hitung, server tidak. Total yang disimpan selalu hasil perhitungan ulang dari harga terkunci di database, sehingga manipulasi lewat DevTools tidak pernah mengubah uang yang tercatat.</p>'
    },
    {
      type: 'example',
      title: 'Bentuk envelope respons di seluruh endpoint',
      lang: 'json',
      output: false,
      code: `// sukses — 201 dari POST /api/v1/transactions
{
  "success": true,
  "data": {
    "transaction": {
      "id": 7,
      "invoice_number": "INV-20261020-0007",
      "total_amount": 170000,
      "payment_method": "cash",
      "cash_received": 200000,
      "change_amount": 30000,
      "items": [
        { "product_id": 3, "quantity": 2, "unit_price": 85000, "subtotal": 170000 }
      ]
    }
  },
  "message": "Transaksi tersimpan"
}

// gagal — 422, stok tidak mencukupi
{
  "success": false,
  "message": "Stok Kopi Arabika Gayo tidak mencukupi (tersisa 1)"
}`,
      explain: [
        'Envelope <code>{success, data, message}</code> diterapkan pada <b>semua</b> endpoint kecuali <code>GET /healthz</code>, sehingga interceptor Axios cukup memeriksa satu field untuk menentukan lanjut atau tampilkan pesan — tidak ada pengecualian yang harus diingat per halaman.',
        'Balasan 201 membawa objek <code>transaction</code> lengkap beserta <code>items</code> sehingga struk bisa dicetak langsung dari respons checkout, tanpa request kedua ke <code>GET /transactions/:id</code>.',
        'Saat gagal tidak ada field <code>data</code>: <code>message</code> ditulis untuk dibaca manusia, sedangkan kode status HTTP (404, 422, 401) adalah yang dipakai mesin untuk memutuskan alur — anggap keduanya satu paket, bukan dua sumber kebenaran.'
      ]
    },
    {
      type: 'example',
      title: 'Susunan folder proyek SimplePOS',
      lang: 'text',
      output: false,
      code: `examples/simplepos/
├── README.md
├── compose.yaml               # mariadb + api + web, healthcheck & depends_on
├── .env.example               # salin ke .env bila ingin menimpa nilai
├── .gitignore
├── migrations/
│   ├── 001_schema.sql         # CREATE DATABASE + 5 tabel + index
│   └── 002_seed.sql           # admin, cashier, 4 kategori, 12 produk (EAN-13 valid)
├── backend/
│   ├── Dockerfile             # multi-stage: golang:1.27-alpine → alpine
│   ├── go.mod / go.sum
│   ├── cmd/server/main.go     # wiring: config → DB → router → start
│   └── internal/
│       ├── config/config.go       # env() + waitDB retry
│       ├── database/database.go   # Open + Ping + SetMaxOpenConns
│       ├── model/model.go         # struct domain + enum
│       ├── dto/dto.go             # request/response body + validasi
│       ├── response/response.go   # envelope JSON {success,data,message}
│       ├── apperr/apperr.go       # galat berdomain -> kode status HTTP
│       ├── repository/            # user.go category.go product.go transaction.go report.go
│       ├── service/               # auth.go category.go product.go transaction.go report.go
│       ├── handler/               # auth.go category.go product.go transaction.go report.go health.go
│       ├── middleware/auth.go     # Bearer JWT + RequireRole("admin")
│       └── pkg/
│           ├── token.go           # Buat/Parse JWT
│           ├── password.go        # Hash/Compare bcrypt
│           └── export.go          # GenerateCSV / GenerateXLSX
└── frontend/
    ├── Dockerfile             # node:24-alpine build → nginx:1.27-alpine
    ├── nginx.conf             # SPA fallback + proxy /api → api:8081
    ├── package.json
    ├── vite.config.ts         # dev server proxy /api → localhost:8081
    ├── tsconfig.json / tsconfig.node.json
    ├── index.html
    └── src/
        ├── main.tsx / App.tsx         # BrowserRouter + rute + guard peran
        ├── index.css                  # @import "tailwindcss" + @media print
        ├── api/client.ts              # axios instance + interceptor token
        ├── api/types.ts              # tipe DTO bersama
        ├── store/auth.ts              # zustand: token, user, login/logout
        ├── store/cart.ts              # zustand: items, tambah/kurang/hapus, total
        ├── hooks/useBarcodeScanner.ts # listener ketikan cepat + Enter (HID)
        ├── components/
        │   ├── Layout.tsx             # sidebar + navigasi per peran
        │   ├── Receipt.tsx            # struk 58mm/80mm (hidden di layar)
        │   ├── CameraScanner.tsx      # modal html5-qrcode
        │   ├── PaymentModal.tsx       # kalkulator kembalian + metode bayar
        │   └── ProductCard.tsx
        └── pages/
            ├── Login.tsx
            ├── POS.tsx                # split-screen 65/35
            ├── Products.tsx           # tabel + form (admin)
            ├── Categories.tsx         # CRUD (admin)
            ├── Transactions.tsx       # riwayat + cetak ulang struk
            └── Dashboard.tsx          # KPI + Recharts + unduh laporan (admin)`,
      explain: [
        'Folder <code>internal/</code> memakai aturan bawaan Go: paket di dalamnya <b>tidak bisa diimpor</b> dari luar module. Batas antar lapisan karena itu dipastikan oleh kompiler, bukan sekadar kesepakatan tim yang bisa dilanggar saat tengah malam.',
        'Pemisahan <code>repository/</code> (SQL murni), <code>service/</code> (aturan bisnis: transaksi ACID, hitung ulang total, RBAC), dan <code>handler/</code> (terjemahan HTTP ↔ DTO) membuat logika inti bisa diuji tanpa HTTP dan tanpa database berjalan — dua dependensi terberat saat menulis pengujian.',
        '<code>migrations/</code> diletakkan di luar <code>backend/</code> karena dijalankan oleh container MariaDB saat boot pertama lewat mount ke <code>/docker-entrypoint-initdb.d</code>, bukan oleh aplikasi Go — skema adalah prasyarat aplikasi, bukan bagian darinya.'
      ]
    },
    {
      type: 'tip',
      title: 'Bila Proyek Ini Terasa Besar',
      text: 'Tidak apa-apa. Materi ini memang disusun bertahap: bab 2–3 menyiapkan Podman, MariaDB, skema lima tabel, dan seeder ber-EAN-13; bab 4–7 membangun backend dari wiring main.go, JWT+RBAC, CRUD produk dan lookup barcode, sampai transaksi ACID; bab 8–9 menambahkan agregasi laporan dan ekspor CSV/XLSX; bab 10–11 memasang layar POS, keranjang Zustand, scanner HID/kamera, dan cetak struk thermal; bab 12 menutup dengan dashboard Recharts, integrasi end-to-end, dan rilis seluruh stack lewat podman compose. Kamu selalu bisa berhenti di bab 7 dan tetap punya REST API kasir yang berjalan dan sudah aman dari race condition stok — frontend hanya lapisan yang menyatukannya menjadi aplikasi yang bisa dipakai kasir sungguhan.'
    },
    {
      type: 'warn',
      title: 'Dua Godaan yang Tidak Boleh Menang',
      text: 'Pertama, <b>jangan pernah menyimpan password dalam bentuk plaintext</b> — baik di tabel <code>users</code> maupun di log. Simpan saja hash bcrypt yang sudah disiapkan paket <code>pkg/password.go</code>, dan ingat bahwa password bawaan seed pun tetap lewat hash yang sama. Kedua, <b>jangan pernah mempercayai total, harga, atau kembalian yang dikirim browser</b>: keranjang hanyalah pratinjau. Total yang sah selalu dihitung ulang server dari harga yang terkunci di database pada saat transaksi — kalau server menerima apa pun yang dihitung browser, satu orang dengan DevTools bisa membeli apa pun dengan harga apa pun.'
    },
    {
      type: 'vocab',
      items: [
        ['POS (Point of Sale)', 'Sistem tempat transaksi penjualan dilakukan: layar katalog, keranjang, pembayaran, dan cetak struk menjadi satu alur kerja kasir.'],
        ['RBAC', 'Role-Based Access Control — pembatasan akses berdasarkan peran pengguna; di SimplePOS role admin boleh mengelola data dan laporan, role cashier hanya berjualan dan melihat riwayat miliknya.'],
        ['Modular monolith', 'Gaya arsitektur di mana seluruh aplikasi berada dalam SATU proses dan SATU database, tetapi kodenya dibagi menjadi modul/lapisan yang batasnya tegas seperti service terpisah.'],
        ['ACID', 'Atomicity, Consistency, Isolation, Durability — jaminan bahwa serangkaian operasi database berjalan sebagai satu kesatuan: berhasil seluruhnya atau tidak sama sekali.'],
        ['Snapshot harga', 'Menyimpan salinan harga jual pada saat transaksi (<code>unit_price</code> di transaction_items) agar riwayat penjualan tetap akurat walau harga produk berubah atau produk dihapus.'],
        ['EAN-13', 'Standar barcode 13 digit yang dipakai produk ritel global, lengkap dengan angka checksum di digit terakhir; seeder menyertakan EAN-13 valid agar fitur scan bisa langsung diuji.'],
        ['Barcode scanner HID', 'Pemindai fisik yang menyamar sebagai keyboard: ia mengetik angka barcode lalu menekan Enter, sehingga cukup ditangkap oleh listener keyboard global tanpa koneksi khusus.'],
        ['Struk thermal', 'Nota cetak pada kertas termal 58mm/80mm; di web dirender sebagai komponen sempit berfont monospace yang hanya tercetak lewat aturan <code>@media print</code>.'],
        ['Envelope API', 'Pembungkus respons JSON yang selalu berbentuk sama (<code>success</code>, <code>data</code>, <code>message</code>) sehingga klien cukup mengikuti satu konvensi untuk menangani semua endpoint.']
      ]
    }
  ],
  recap: [
    'SimplePOS adalah aplikasi kasir end-to-end yang terdiri atas MariaDB :3306 (lima tabel), API Go + Gin :8081 (Handler → Service → Repository), dan web nginx :8080→:80 yang menyajikan SPA React sekaligus memproxy /api.',
    'SimplePOS memilih modular monolith berlapis karena fokusnya adalah kedalaman satu aplikasi: transaksi ACID, RBAC, agregasi laporan dengan JOIN bebas, dan integrasi scanner/printer — pemisahan service sendiri sudah dibahas di materi TokoKita.',
    'Alur kasir: login JWT → buka POS → scan HID/kamera → GET /products/barcode/:code → keranjang Zustand → Bayar → POST /transactions (BEGIN, SELECT ... FOR UPDATE, kurangi stok, COMMIT) → struk tercetak → stok berkurang → grafik admin dihitung dari tabel yang sama.',
    'Seluruh endpoint memakai envelope konsisten {success, data, message}; balasan sukses menyimpan data lengkap untuk cetak struk, balasan gagal hanya membawa pesan manusiawi plus kode status HTTP.',
    'Susunan folder examples/simplepos/ memisahkan backend/internal (repository, service, handler, middleware, pkg) dari frontend/src (store, hooks, components, pages); folder internal menjamin batas lapisan dipertegas oleh kompiler Go.'
  ]
});
