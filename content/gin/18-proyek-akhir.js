/* ============================================================
   Pelajaran Gin — 18: Proyek Akhir & Deployment
   ============================================================ */
'use strict';

window.GIN_LESSONS = window.GIN_LESSONS || [];

window.GIN_LESSONS.push({
  id: 'gin-proyek-akhir',
  title: 'Proyek Akhir & Deployment',
  chapter: 'Proyek Akhir',
  duration: '15 menit',
  intro: [
    'Pelajaran terakhir menyatukan seluruh bab: kamu akan menelusuri arsitektur lengkap sample project, dari <code>main.go</code> sampai container, lalu menjalankannya dengan Podman dan mengujinya dari nol sampai penuh. Setelah itu, peta jalan untuk membangun proyekmu sendiri.',
    'Bagian akhir berisi <b>checklist kesiapan produksi</b> — semua poin yang sudah dipelajari, diringkas menjadi satu daftar yang bisa kamu cetak dan ikuti di setiap proyek berikutnya.'
  ],
  objectives: [
    'Menelusuri arsitektur sample project end-to-end',
    'Menjalankan proyek dengan Podman dari nol',
    'Menjalankan uji integrasi lengkap terhadap API',
    'Membuat Dockerfile multi-stage yang efisien',
    'Menyusun checklist kesiapan produksi'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Peta sample project</h3><p>Semua pelajaran 1–17 terwakili di <code>examples/gin-api</code>. Ini peta cepatnya:</p>'
    },
    {
      type: 'example',
      title: 'Struktur dan pelajaran yang mewakilinya',
      lang: 'text',
      output: false,
      code: `examples/gin-api/
├── cmd/api/main.go           # wiring: config -> db -> deps -> server  (bab 7, 11)
├── internal/
│   ├── config/               # env-based configuration                 (bab 16)
│   ├── database/             # koneksi + connection pool               (bab 11)
│   ├── model/                # entitas domain                          (bab 7)
│   ├── dto/                  # request/response + validator kustom     (bab 3, 4)
│   ├── repository/           # query parameterized + transaksi         (bab 11, 12)
│   ├── service/              # logika bisnis + sentinel error          (bab 7, 8)
│   ├── handler/              # binding + response envelope             (bab 3, 8)
│   ├── middleware/           # request id, logging, auth, rbac, rl     (bab 5, 6, 9, 10)
│   ├── response/             # helper response terpusat                (bab 8)
│   ├── apperr/               # error domain -> status code             (bab 8)
│   └── router/               # registrasi route per group              (bab 2, 10)
├── tests/                    # integration test                       (bab 14)
├── migrations/               # skema SQL berurutan                    (bab 11)
├── Dockerfile                # multi-stage build                      (bab 18)
├── compose.yaml              # db + api + seed + proxy                 (bab 18)
└── README.md                 # endpoint table + curl + troubleshooting`,
      explain: [
        'Buka file mana pun dan cocokkan dengan pelajaran tempat konsepnya dibahas.',
        'Alur request: <b>router → middleware → handler → service → repository → database</b>.',
        'Sample project juga menyertakan reverse proxy (nginx) untuk mendemonstrasikan deployment multi-container.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Dockerfile multi-stage</h3><p>Image produksi harus kecil dan tidak membawa toolchain:</p>'
    },
    {
      type: 'example',
      title: 'Dockerfile dua tahap',
      lang: 'dockerfile',
      output: false,
      code: `# Tahap 1: build
FROM golang:1.22-alpine AS build
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download          # dependensi di-cache terpisah dari kode
COPY . .
RUN CGO_ENABLED=0 GOOS=linux go build -ldflags="-s -w" -o /out/api ./cmd/api

# Tahap 2: runtime — HANYA binary
FROM alpine:3.20
RUN apk add --no-cache ca-certificates tzdata
WORKDIR /app
COPY --from=build /out/api /app/api
EXPOSE 8080
USER nobody
ENTRYPOINT ["/app/api"]`,
      explain: [
        '<code>go mod download</code> dipisah agar perubahan kode tidak mengunduh ulang dependensi (cache layer).',
        '<code>CGO_ENABLED=0</code> menghasilkan binary statis — jalan di Alpine tanpa glibc.',
        '<code>-ldflags="-s -w"</code> membuang symbol table — binary jauh lebih kecil.',
        '<code>USER nobody</code> menjalankan proses sebagai non-root — prinsip least privilege.'
      ]
    },
    {
      type: 'text',
      html: '<h3>compose.yaml</h3>'
    },
    {
      type: 'example',
      title: 'Empat service yang saling terhubung',
      lang: 'yaml',
      output: false,
      code: `services:
  db:
    image: mariadb:11
    environment:
      MARIADB_DATABASE: ginapi_app
      MARIADB_USER: ginapi
      MARIADB_PASSWORD: ginapi
      MARIADB_ROOT_PASSWORD: rootrahasia
    volumes:
      - dbdata:/var/lib/mysql
    healthcheck:
      test: ["CMD", "healthcheck.sh", "--connect", "--innodb_initialized"]
      interval: 5s
      timeout: 5s
      retries: 20

  api:
    build: .
    depends_on:
      db:
        condition: service_healthy   # tunggu DB benar-benar siap
    environment:
      DB_HOST: db
      DB_NAME: ginapi_app
      JWT_SECRET: ganti-dengan-secret-panjang
    ports:
      - "8080:8080"

  seed:
    build: .
    command: ["/app/seed"]
    depends_on:
      db:
        condition: service_healthy
    restart: "no"                    # sekali jalan, bukan service

  proxy:
    image: nginx:alpine
    depends_on: [api]
    ports:
      - "8081:80"

volumes:
  dbdata:`,
      explain: [
        '<code>depends_on + service_healthy</code> mencegah API start sebelum DB siap — sumber error startup paling umum.',
        '<code>seed</code> berjalan sekali lalu berhenti: migrasi + data awal.',
        '<code>proxy</code> menunjukkan pola deployment nyata: aplikasi tidak diekspos langsung.',
        'Data DB pada <b>named volume</b> agar tetap hidup saat container dibuat ulang.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Menjalankan dari nol dengan Podman</h3>'
    },
    {
      type: 'example',
      title: 'Perintah lengkap dari awal sampai uji',
      lang: 'bash',
      output: false,
      code: `cd examples/gin-api

# 1) Bangun dan jalankan seluruh stack
podman compose up --build -d

# 2) Pastikan semua sehat
podman compose ps

# 3) Health check
curl -s http://localhost:8080/health

# 4) Login sebagai admin
curl -s -X POST http://localhost:8080/api/v1/auth/login \\
  -H "Content-Type: application/json" \\
  -d '{"username":"admin","password":"admin12345"}'

# 5) CRUD dengan token
TOKEN=$(curl -s -X POST http://localhost:8080/api/v1/auth/login \\
  -H "Content-Type: application/json" \\
  -d '{"username":"admin","password":"admin12345"}' \\
  | python3 -c "import sys,json;print(json.load(sys.stdin)['data']['token'])")

curl -s "http://localhost:8080/api/v1/products?limit=5" \\
  -H "Authorization: Bearer $TOKEN"

# 6) Lihat log
podman logs -f api

# 7) Berhenti (data volume tetap tersimpan)
podman compose down`,
      explain: [
        'Urutan ini adalah alur verifikasi standar: <b>up → ps → health → login → data → logs → down</b>.',
        '<code>podman compose ps</code> menampilkan status tiap service beserta health check-nya.',
        '<code>logs -f</code> mengikuti log secara langsung — berguna saat menguji request.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Troubleshooting yang sering muncul</h3>'
    },
    {
      type: 'example',
      title: 'Masalah umum dan solusinya',
      lang: 'text',
      output: false,
      code: `MASALAH                          PENYEBAB / SOLUSI
-------                          -----------------
api exit, "connection refused"   DB belum siap -> pastikan healthcheck db jalan
port 8080 sudah dipakai          ganti mapping: "80808:8080"
data hilang setelah down         pakai named volume, bukan bind mount mentah
permission denied menulis file   container jalan sebagai nobody -> pakai /tmp
perubahan kode tidak terpakai    podman compose up --build -d --force-recreate
seed jalan 2 kali                pastikan restart: "no" pada service seed`,
      explain: [
        'Masalah paling umum: API start sebelum database siap — <code>service_healthy</code> menyelesaikannya.',
        '<code>--force-recreate</code> diperlukan karena layer cache kadang menyimpan binary lama.',
        'Bila berjalan dari mesin berbagi folder (mis. mount jaringan), pastikan path dibagikan ke VM container.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Checklist kesiapan produksi</h3>'
    },
    {
      type: 'example',
      title: '30 poin sebelum rilis',
      lang: 'text',
      output: false,
      code: `KONFIGURASI & RAHASIA
[ ] 1.  Secret (JWT, DB) di environment variable, bukan kode
[ ] 2.  gin.SetMode(ReleaseMode) di produksi
[ ] 3.  .env masuk .gitignore; secret pernah bocor -> sudah dirotasi
[ ] 4.  Timeout server (read/write) diset

KEAMANAN
[ ] 5.  Password di-hash bcrypt
[ ] 6.  Endpoint admin punya RequireRole + ownership check
[ ] 7.  Query semua parameterized (tanpa string gabungan)
[ ] 8.  Rate limit di endpoint autentikasi
[ ] 9.  Batas body + batas upload terpasang
[ ] 10. Security header (nosniff, X-Frame-Options, HSTS)
[ ] 11. Error internal tidak bocor ke client
[ ] 12. govulncheck / dependensi terbaru

DATA & RELIABILITAS
[ ] 13. Connection pool disesuaikan beban
[ ] 14. Transaksi untuk operasi multi-langkah
[ ] 15. Migrasi skema berurutan & terotomasi
[ ] 16. Graceful shutdown dengan timeout
[ ] 17. Health check + readiness check terpisah

OBSERVABILITY
[ ] 18. Log JSON terstruktur + request ID
[ ] 19. Log bebas password/token/body sensitif
[ ] 20. Metrik: request count, latensi, error rate
[ ] 21. Baseline normal & alarm untuk 5xx/p95

PENGUJIAN & DEPLOY
[ ] 22. Unit test service + handler test httptest
[ ] 23. Integration test terhadap DB sungguhan
[ ] 24. go vet bersih; coverage inti tercakup
[ ] 25. Dockerfile multi-stage, jalan sebagai non-root
[ ] 26. Image di-scan untuk vulnerability
[ ] 27. Rollback plan (versi image sebelumnya diketahui)
[ ] 28. Backup database terjadwal & sudah diuji restore
[ ] 29. README berisi endpoint, konfigurasi, troubleshooting
[ ] 30. Beban awal diuji sebelum traffic naik`,
      explain: [
        'Cetak checklist ini dan tempel di repositori — setiap poin merujuk pelajaran yang sudah kamu pelajari.',
        'Bila satu poin gagal, tunda rilis: produksi bukan tempat menemukan kejutan.',
        'Jalankan ulang checklist setiap ada perubahan besar (endpoint baru, dependensi baru, perubahan skema).'
      ]
    },
    {
      type: 'text',
      html: '<h3>Peta jalan proyek berikutnya</h3><p>Semua bahan sudah ada. Urutan membangun proyek sendiri:</p><ol><li><b>Sketsa endpoint</b> dulu — method, path, siapa yang boleh akses (tabel RBAC).</li><li><b>Susun struktur folder</b> persis sample project (handler → service → repository).</li><li><b>Bangun fondasi</b>: config, database pool, response envelope, error mapping.</li><li><b>Implement per fitur</b> dari yang paling sederhana (CRUD) ke yang kompleks (auth, upload).</li><li><b>Tulis test</b> berbarengan — unit untuk logika, handler test untuk endpoint.</li><li><b>Containerize</b> dengan Dockerfile multi-stage + compose.</li><li><b>Isi checklist 30 poin</b> sebelum menaruh di depan pengguna.</li></ol>'
    },
    {
      type: 'example',
      title: 'Lab penutup: uji menyeluruh',
      lang: 'bash',
      output: false,
      code: `cd examples/gin-api
podman compose up --build -d

# A. Kesehatan stack
podman compose ps
curl -s http://localhost:8080/health

# B. Alur autentikasi penuh
TOKEN=$(curl -s -X POST http://localhost:8080/api/v1/auth/login \\
  -H "Content-Type: application/json" \\
  -d '{"username":"admin","password":"admin12345"}' \\
  | python3 -c "import sys,json;print(json.load(sys.stdin)['data']['token'])")

# C. CRUD: buat -> baca -> ubah -> hapus
curl -s -X POST http://localhost:8080/api/v1/admin/products \\
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \\
  -d '{"name":"Produk Uji","price":99000,"stock":3,"status":"active"}'
curl -s "http://localhost:8080/api/v1/products?limit=2"
curl -s -X PUT http://localhost:8080/api/v1/admin/products/1 \\
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \\
  -d '{"name":"Produk Uji v2","price":105000,"stock":4,"status":"active"}'
curl -i -X DELETE http://localhost:8080/api/v1/admin/products/1 -H "Authorization: Bearer $TOKEN"

# D. Jalankan seluruh test
go test ./... -count=1

# E. Bersihkan
podman compose down`,
      explain: [
        'Bagian B–C membuktikan seluruh rantai: binding → validasi → auth → RBAC → service → repository → response.',
        'Bagian D adalah bukti otomatisasi: semua perilaku di atas juga dijaga oleh test.',
        'Bila semua langkah hijau — kamu sudah menjalankan API Go Gin lengkap dari nol sampai produksi.'
      ]
    },
    {
      type: 'tip',
      title: 'Selamat — kamu sudah tuntas',
      text: '<p>Dari <code>net/http</code> sampai deployment: routing, binding, validasi, middleware, arsitektur berlapis, error handling, JWT, RBAC, database, CRUD, upload, testing, keamanan, observability, dan proyek akhir. Pertahankan dengan membangun sesuatu yang benar-benar kamu butuhkan — proyek nyata adalah guru terbaik.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Multi-stage build', 'Dockerfile dengan tahap build terpisah dari runtime.'],
        ['Named volume', 'Penyimpanan container yang bertahan setelah down.'],
        ['service_healthy', 'depends_on yang menunggu health check lulus.'],
        ['Graceful shutdown', 'Berhenti tanpa memutus request berjalan.'],
        ['Readiness', 'Kesiapan menerima trafik (berbeda dari liveness).'],
        ['Checklist rilis', 'Daftar pemeriksaan wajib sebelum produksi.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan penutup</h3><ol><li>Sebutkan alur satu request dari proxy sampai database beserta file yang dilewati.</li><li>Ubah sample project: tambahkan endpoint <code>PATCH /api/v1/admin/products/:id/status</code>.</li><li>Tulis Dockerfile multi-stage untuk proyekmu sendiri dan ukur perbedaan ukuran image.</li><li>Jalankan checklist 30 poin terhadap sample project — poin mana yang bisa kamu buktikan sekarang?</li><li>Rencanakan proyek berikutnya: daftar endpoint + struktur folder + test apa yang akan ditulis.</li></ol>'
    }
  ],
  recap: [
    'Sample project memadukan semua bab: <b>router → middleware → handler → service → repository → DB</b>.',
    'Jalankan dengan <code>podman compose up --build -d</code>, verifikasi dengan <code>ps</code> + health + login + CRUD.',
    'Dockerfile <b>multi-stage</b> menghasilkan image kecil; jalankan sebagai non-root.',
    'Compose memakai <code>service_healthy</code> agar API menunggu DB siap.',
    'Gunakan <b>checklist 30 poin</b> sebagai gerbang sebelum rilis produksi.',
    'Proyek berikutnya: sketsa endpoint → struktur → fondasi → fitur → test → container → checklist.'
  ]
});
