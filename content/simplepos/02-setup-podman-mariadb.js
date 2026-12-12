/* ============================================================
   Pelajaran Contoh Project Fullstack SimplePOS — Bab 2: Setup Podman & MariaDB
   ============================================================ */
'use strict';

window.SIMPLEPOS_LESSONS = window.SIMPLEPOS_LESSONS || [];

window.SIMPLEPOS_LESSONS.push({
  id: 'sp-podman',
  title: 'Setup Podman & MariaDB',
  chapter: 'Fondasi',
  duration: '13 menit',
  intro: [
    'Sebelum menulis kode satu baris pun, seluruh stack SimplePOS — MariaDB, backend Go, dan frontend React — harus bisa dinyalakan dengan satu perintah. Bab ini menyiapkan <b>Podman</b> sebagai container runtime di seluruh materi, lalu membaca berkas <code>compose.yaml</code> yang menjadi jantung pengembangan sepanjang 12 bab.',
    'Kita akan memasang Podman beserta mesin virtualnya di ketiga sistem operasi, memahami tiga perbedaan Podman dari Docker yang relevan, menganatomi tiga service <code>mariadb</code>, <code>api</code>, dan <code>web</code> baris demi baris, serta memahami mengapa urutan start diatur oleh <b>healthcheck</b> — bukan sekadar urutan perintah.',
    'Di akhir bab kamu punya dua mode kerja siap pakai: stack penuh dalam container, atau mode hybrid untuk mengembangkan frontend dengan hot-reload — lengkap dengan perintah sehari-hari untuk memantau dan mematikan stack <b>tanpa kehilangan data latihan</b>.'
  ],
  objectives: [
    'Memasang Podman dan podman machine di Linux, macOS, serta Windows',
    'Menjelaskan tiga perbedaan Podman dari Docker: rootless tanpa daemon, tanpa socket docker, dan penyedia compose',
    'Membaca anatomi compose.yaml SimplePOS: tiap service, environment, volume, dan healthcheck-nya',
    'Membedakan depends_on biasa dengan condition: service_healthy beserta alasannya',
    'Menjalankan, memantau, dan mematikan stack dengan perintah sehari-hari Podman'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Memasang Podman</h3><p>Podman (Pod Manager) adalah manajer container rootless dari Red Hat: tidak ada daemon yang berjalan sebagai root, dan tiap container adalah proses biasa milik akunmu. Pemasangannya ringkas di ketiga sistem operasi — tetapi <b>container tetaplah proses Linux</b>. Di Linux itu berarti langsung cocok dengan kernel; di macOS dan Windows berarti Podman menjalankan sebuah VM Linux tipis (podman machine) yang wajib dinyalakan dulu.</p>'
    },
    {
      type: 'example',
      title: 'Memasang dan memverifikasi Podman',
      lang: 'text',
      output: false,
      code: `# --- pemasangan per sistem operasi ---
brew install podman              # macOS (Homebrew)
sudo apt-get install -y podman   # Linux (Debian/Ubuntu)
winget install RedHat.Podman     # Windows (memakai WSL2 di latar belakang)

# --- khusus macOS & Windows: mesin virtual Linux ---
podman machine init              # buat mesin (sekali saja)
podman machine start             # nyalakan mesin
podman machine list              # pastikan status "Currently running"

# --- verifikasi ---
podman -v                        # versi CLI terpasang
podman info                      # CLI <-> mesin terhubung, storage driver, root dir
podman compose version           # penyedia compose terdeteksi?`,
      explain: [
        'Linux tidak memerlukan <code>podman machine</code> — container langsung berjalan di kernel host. macOS dan Windows membutuhkannya karena container adalah proses Linux; VM tipis itulah yang menjalankannya.',
        'Konsekuensi pentingnya adalah <b>bind mount</b>: berkas yang dibaca container dari folder host harus berada di folder yang <b>dibagikan ke VM</b>. Bila proyek ada di folder yang tidak dibagikan, <code>compose up</code> gagal sebelum service sempat start. Karena itu SimplePOS membakar <code>migrations/</code> ke image MariaDB, bukan memasangnya sebagai mount — <code>podman build</code> tidak terkena batasan folder sama sekali.',
        '<code>podman info</code> adalah pemeriksaan kesehatan paling lengkap: bila mesin belum <code>start</code>, perintah ini langsung menyebutnya — lebih informatif daripada galat misterius di tengah <code>compose up</code>.',
        '<code>podman compose version</code> memastikan penyedia compose (podman-compose atau docker-compose) sudah terpasang; tanpa penyedia, perintah <code>podman compose</code> tidak akan berjalan sama sekali.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Tiga Perbedaan Podman dari Docker</h3><p>Kamu yang terbiasa Docker akan langsung betah: <code>run</code>, <code>build</code>, <code>ps</code>, <code>exec</code>, <code>logs</code> berpindah dengan nama sama. Namun tiga perbedaan berikut memengaruhi cara kamu menulis dan menjalankan <code>compose.yaml</code> SimplePOS, jadi layak dipahami sejak awal.</p>'
    },
    {
      type: 'example',
      title: 'Perbandingan Podman vs Docker (yang relevan untuk SimplePOS)',
      lang: 'text',
      output: false,
      code: `ASPEK            DOCKER                      PODMAN
──────────────────────────────────────────────────────────────
1. DAEMON &      dockerd berjalan sebagai    Tidak ada daemon. Tiap
   ROOTLESS      root; semua container       container proses mandiri
                 lewat satu proses itu       milik user-mu (rootless
                 (titik gagal tunggal)       bawaan, tanpa sudo)

2. SOCKET API    /var/run/docker.sock        API berjalan per-user di
                 global — siapa pun yang     socket folder user-mu;
                 bisa membacanya menguasai   tidak ada socket global
                 seluruh host                yang bisa disalahkan

3. COMPOSE       docker compose bawaan       podman compose mendelegasikan
                                               ke penyedia: podman-compose
                                               atau docker-compose`,
      explain: [
        'Tanpa daemon, <code>podman ps</code> di host menampilkan proses nyata yang bisa diperiksa dengan <code>ps</code> biasa — debugging stack SimplePOS jadi jauh lebih telanjang.',
        'Ketiadaan socket docker global adalah alasan keamanan utama: di Docker, satu proses yang boleh membaca <code>/var/run/docker.sock praktis punya kendali penuh atas host. Podman memecahnya jadi socket per-user.',
        'Konsekuensi praktisnya: <code>podman compose</code> butuh penyedia terpasang. Inilah yang dicek <code>podman compose version</code> pada contoh sebelumnya — bukan sekadar formalitas.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Anatomi compose.yaml SimplePOS</h3><p>Berkas <code>examples/simplepos/compose.yaml</code> menyusun tiga service dalam satu berkas deklaratif: <b>mariadb</b> (database), <b>api</b> (backend Go berlapis Handler → Service → Repository), dan <b>web</b> (frontend React yang dilayani nginx). Baca cuplikan berikut bersama penjelasannya — seluruh bab berikutnya bekerja di atas berkas ini.</p>'
    },
    {
      type: 'example',
      title: 'Cuplikan compose.yaml SimplePOS (beberapa baris diringkas)',
      lang: 'yaml',
      output: false,
      code: `name: simplepos

services:
  mariadb:
    # Dibangun sendiri agar migrations/ ikut masuk ke image —
    # bukan bind mount, lihat penjelasan di bawah cuplikan ini.
    build:
      context: .
      dockerfile: mariadb/Dockerfile
    image: localhost/simplepos-mariadb:11.4
    environment:
      MARIADB_ROOT_PASSWORD: root-local
      MARIADB_DATABASE: simplepos
    volumes:
      - db-data:/var/lib/mysql
    healthcheck:
      test: ["CMD", "healthcheck.sh", "--connect", "--innodb_initialized"]
      interval: 10s
      timeout: 5s
      retries: 12
    ports:
      - "3306:3306"

  api:
    build:
      context: ./backend
    environment:
      PORT: "8081"
      DB_DSN: "simplepos:simplepos-local@tcp(mariadb:3306)/simplepos?parseTime=true&charset=utf8mb4&loc=UTC"
      JWT_SECRET: "ganti-dengan-string-acak-panjang-di-produksi"
    depends_on:
      mariadb: { condition: service_healthy }
    healthcheck:
      test: ["CMD", "wget", "-qO-", "http://localhost:8081/healthz"]
    ports:
      - "8081:8081"

  web:
    build:
      context: ./frontend
    depends_on:
      api: { condition: service_healthy }
    ports:
      - "8080:80"

volumes:
  db-data:`,
      explain: [
        '<code>mariadb</code> tidak memakai image resmi secara langsung, melainkan <b>image kecil buatan sendiri</b> dari <code>mariadb/Dockerfile</code>: satu baris <code>FROM mariadb:11.4</code> plus <code>COPY migrations/ /docker-entrypoint-initdb.d/</code>. Berkas migrasi karena itu hidup <b>di dalam image</b> — volume <code>db-data</code> hanya menampung <code>/var/lib/mysql</code> agar data bertahan.',
        'Mengapa tidak <code>./migrations:/docker-entrypoint-initdb.d:ro</code>? Bind mount membaca berkas dari host lewat virtiofs milik podman machine, dan hanya folder tertentu (<code>/Users</code>, <code>/private</code>, <code>/var/folders</code>, ditambah folder saat <code>podman machine init -v</code>) yang dibagikan ke VM. Proyek di luar daftar itu membuat compose gagal dengan galat khas <code>statfs ... no such file or directory</code>. Build image tidak punya masalah itu karena konteks build dikirim ke engine lewat API sebagai arsip.',
        'Environment disuntikkan langsung oleh compose: <code>MARIADB_ROOT_PASSWORD</code> dan <code>MARIADB_DATABASE</code> untuk database, lalu <code>PORT</code>, <code>DB_DSN</code>, dan <code>JWT_SECRET</code> untuk backend — inilah penerapan prinsip 12-factor: aplikasi tidak membaca berkas konfigurasi sendiri.',
        'Perhatikan host di <code>DB_DSN</code>: <code>tcp(mariadb:3306)</code> memakai <b>nama service</b> sebagai hostname, bukan <code>localhost</code> — kedua container berada di container berbeda, jadi <code>localhost</code> di sana menunjuk dirinya sendiri.',
        'Chain kesiapan berjalan berantai: <code>mariadb</code> harus <code>service_healthy</code> baru <code>api</code> dinyalakan; <code>api</code> harus sehat (menjawab <code>/healthz</code>) baru <code>web</code> dinyalakan — port <code>8080:80</code> berarti container nginx tetap di :80, host memakai :8080.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Mengapa condition: service_healthy, Bukan depends_on Biasa?</h3><p><code>depends_on: mariadb</code> (tanpa kondisi) hanya menjamin <b>urutan perintah start</b>: container mariadb dimulai dulu, lalu api. Tetapi "proses dimulai" bukan berarti "siap melayani". MariaDB yang baru boot masih sibuk membuat datadir, menjalankan migrasi <code>001_schema.sql</code> dan <code>002_seed.sql</code> dari folder init, serta menginisialisasi InnoDB — bisa belasan detik. Tanpa kondisi, backend Go langsung mencoba menyambung dan menembakkan log koneksi gagal berulang saat startup.</p><p>Dengan <code>condition: service_healthy</code>, compose menahan <code>api</code> sampai healthcheck MariaDB benar-benar lulus. Backend tetap punya <b>retry <code>waitDB</code></b> saat menyambung database — tetapi peran itu sebagai <b>jaring pengaman</b>, bukan penolong utama: ia menutupi kegagalan sesekali, bukan menggantikan urutan yang benar.</p>'
    },
    {
      type: 'text',
      html: '<h3>Mengapa Healthcheck MariaDB Pakai --connect --innodb_initialized?</h3><p>Secara default, healthcheck banyak image database hanya memeriksa bahwa <b>prosesnya hidup</b> — dan proses hidup tidak menjamin server siap. MariaDB bisa menjawab <code>ping</code> sementara fase inisialisasi belum selesai, atau sudah menerima koneksi TCP tetapi engine InnoDB belum siap memproses transaksi. Healthcheck di compose.yaml SimplePOS memakai <code>healthcheck.sh --connect --innodb_initialized</code>: yang pertama benar-benar <b>mencoba koneksi</b> sungguhan, yang kedua memastikan <b>engine sudah siap transaksi</b> (<code>BEGIN ... COMMIT</code> benar-benar jalan). Backend baru diizinkan start ketika keduanya terpenuhi — persis syarat yang dibutuhkan aplikasi kasir yang langsung menulis transaksi.</p>'
    },
    {
      type: 'text',
      html: '<h3>Port Rootless: Kenapa 8080, 8081, dan 3306?</h3><p>Podman rootless <b>tidak boleh membuka port host di bawah 1024</b> — angka ajaib milik proses ber-privilege. Bila kamu menulis <code>80:80</code> di <code>ports</code>, proses container (yang berjalan sebagai user biasa) akan ditolak kernel dengan galat <i>permission denied</i> saat bind. Karena itu seluruh pemetaan di compose.yaml memakai angka aman: <code>3306</code> (port bawaan MariaDB, sehingga klien database lokal cukup menunjuk <code>localhost:3306</code> tanpa konfigurasi), <code>8081</code> untuk API Go, dan <code>8080</code> untuk web — container nginx-nya sendiri tetap berada di port <code>80</code> di dalam container, hanya sisi host yang digeser.</p>'
    },
    {
      type: 'text',
      html: '<h3>Siklus Hidup & Perintah Sehari-hari</h3><p>Sebagian besar waktumu di materi ini dihabiskan untuk enam perintah berikut. Perhatikan perbedaan penting antara <code>down</code> dan <code>down -v</code> — yang satu menghapus container, yang lain menghapus <b>data latihanmu</b>.</p>'
    },
    {
      type: 'example',
      title: 'Perintah sehari-hari stack SimplePOS',
      lang: 'text',
      output: false,
      code: `# --- nyalakan seluruh stack (build image dari Dockerfile) ---
podman compose up --build

# --- pemantauan ---
podman ps                       # container yang sedang berjalan
podman logs -f api              # ikuti log backend (Ctrl+C berhenti)
podman stats                    # CPU & memori per container (live)

# --- matikan stack ---
podman compose down             # container HILANG, volume db-data TETAP
podman compose down -v          # HAPUS VOLUME — data latihan ikut hilang!

# --- perbaiki satu service tanpa menyentuh yang lain ---
podman compose restart mariadb`,
      explain: [
        'Flag <code>--build</code> memaksa build ulang image dari Dockerfile tiap service; tanpa itu, perubahan kode Go maupun React tidak akan terbawa ke container yang sudah ada.',
        '<code>podman compose down</code> menghapus container tetapi <b>menyimpan volume <code>db-data</code></b> — boot berikutnya langsung menyambung data lama. Inilah perintah harianmu.',
        '<code>down -v</code> menghapus volume bernama beserta isinya: seluruh produk, transaksi, dan pengguna latihan ikut hilang, dan migrasi baru dijalankan ulang dari nol saat boot berikutnya.',
        '<code>podman logs -f api</code> mengikuti satu service saja — jauh lebih terbaca daripada seluruh log sekaligus, dan <code>podman stats</code> menjawab "kenapa komputermu berat?" tanpa membuka tool tambahan.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Menjalankan MariaDB Saja untuk Pengembangan Database</h3><p>Di bab 3 kamu akan fokus menyusun skema dan seeder — backend dan frontend tidak diperlukan. Karena compose menamai container sesuai nama service, kamu bisa menaikkan hanya database:</p>'
    },
    {
      type: 'example',
      title: 'Mode database-saja (untuk mengerjakan bab 3)',
      lang: 'text',
      output: false,
      code: `# Naikkan HANYA database; api & web tetap mati
podman compose up -d mariadb

# Periksa statusnya
podman ps

# Masuk sebagai root (password root-local ada di compose.yaml)
podman exec -it mariadb mariadb -uroot -proot-local

# Di dalam mariadb client:
#   SHOW DATABASES;          -- harus muncul: simplepos
#   USE simplepos;
#   SHOW TABLES;             -- users, categories, products, ...
#   EXIT;`,
      explain: [
        'Nama pada <code>exec mariadb</code> adalah <b>nama service</b> di compose.yaml — compose menamai container mengikuti service, jadi kamu tidak perlu menghafal ID container.',
        'Flag <code>-it</code> membuka sesi interaktif di dalam container: semua yang kamu ketik berjalan di dalam container MariaDB, bukan di host.',
        'Karena <code>mariadb</code> dinaikkan sendirian, seluruh proses migrasi berjalan saat boot pertama tanpa menunggu build image Go maupun React — jauh lebih cepat saat iterasi skema.',
        'Data hasil seeder tersimpan di volume <code>db-data</code>, sehingga kamu bisa <code>down</code> dan <code>up -d mariadb</code> berkali-kali tanpa kehilangan hasil kerjamu.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Dua Mode Pengembangan</h3><p>SimplePOS bisa dijalankan penuh dalam container, atau dengan frontend di luar container. Keduanya memakai <code>compose.yaml</code> yang sama — pilihanmu menentukan seberapa cepat perubahan React terlihat di browser.</p>'
    },
    {
      type: 'example',
      title: 'Mode A (penuh container) vs Mode B (hybrid)',
      lang: 'text',
      output: false,
      code: `# ===== MODE A — penuh container, persis seperti produksi =====
podman compose up --build
# buka http://localhost:8080
#   nginx (web) menyajikan build React, mem-proxy /api ke api:8081

# ===== MODE B — hybrid: DB + API container, frontend lokal =====
podman compose up -d mariadb api
cd frontend
npm install
npm run dev
# buka http://localhost:5173
#   Vite dev server + hot reload, proxy /api -> localhost:8081

# --- berhenti (kedua mode) ---
podman compose down`,
      explain: [
        'Mode A adalah yang paling jujur meniru produksi: satu perintah, nginx melayani SPA sekaligus mem-proxy <code>/api</code> ke container <code>api</code> — cocok untuk menguji perilaku penuh sebelum rilis.',
        'Mode B memberi hot-reload Vite di :5173; proxy <code>/api</code> mengarah ke <code>localhost:8081</code> karena container <code>api</code> memaparkan port 8081 ke host lewat blok <code>ports</code>.',
        'Database dan backend tetap di container pada mode B agar perilaku SQL, migrasi, dan lingkungan identik dengan mode A — kamu hanya mengeluarkan frontend dari container.',
        'Untuk mengerjakan bab 3 cukup <code>podman compose up -d mariadb</code> saja; api dan web baru dinaikkan saat bab 4 dan bab 10.'
      ]
    },
    {
      type: 'tip',
      title: 'Simpan Log Saat Pertama Kali Gagal',
      text: 'Stack yang tidak menyala hampir selalu meninggalkan bukti di log. Segera jalankan <code>podman compose logs mariadb api web</code> (atau <code>podman logs -f &lt;nama&gt;</code>) dan simpan hasilnya sebelum mencoba-coba perbaikan. Tiga penyebab paling umum di SimplePOS: podman machine belum <code>start</code>, port sudah dipakai container lama (periksa dengan <code>podman ps -a</code>), dan healthcheck MariaDB belum lulus sehingga <code>api</code> menunggu — lihat kolom STATUS di <code>podman ps</code> untuk membedakannya.'
    },
    {
      type: 'warn',
      title: 'Image Tanpa Tag & Flag -v yang Menghapus Data',
      text: 'Selalu pakai image dengan tag versi penuh seperti <code>docker.io/library/mariadb:11.4</code>, bukan <code>mariadb</code> saja — tag kosong menunjuk <code>latest</code> yang isinya berubah tanpa pemberitahuan, dan hasil belajarmu bisa tidak terulang besok. Di sisi lain, <b>jangan jalankan <code>podman compose down -v</code> bila tidak ingin kehilangan data latihan</b>: flag itu menghapus volume <code>db-data</code> beserta seluruh produk dan transaksi di dalamnya. Gunakan hanya saat kamu sengaja ingin memulai dari nol.'
    },
    {
      type: 'vocab',
      items: [
        ['Container', 'Keadaan berjalan yang lahir dari image, lengkap dengan proses, lapisan tulis sementara, dan network stack sendiri.'],
        ['Image', 'Cetak biru hanya-baca berisi sistem berkas dan metadata; di SimplePOS contohnya docker.io/library/mariadb:11.4.'],
        ['Rootless', 'Mode bawaan Podman di mana container berjalan dengan hak akses user biasa — tanpa daemon, tanpa sudo.'],
        ['Podman machine', 'Mesin virtual Linux tipis yang menampung container di macOS dan Windows; wajib start sebelum memakai Podman di kedua sistem itu.'],
        ['Volume', 'Penyimpanan persisten di luar container; SimplePOS memakai db-data agar /var/lib/mysql tetap ada setelah container dihapus.'],
        ['Healthcheck', 'Perintah uji berkala di dalam container yang menentukan apakah service dianggap sehat (status (healthy) di podman ps).'],
        ['depends_on condition', 'Syarat urutan compose: service_healthy berarti service berikutnya hanya start setelah healthcheck pendahulunya lulus.'],
        ['Compose', 'Berkas deklaratif compose.yaml yang mendeskripsikan banyak service sekaligus; di Podman dieksekusi lewat penyedia podman-compose/docker-compose.'],
        ['Bind mount', 'Pemetaan berkas/direktori host ke dalam container; di macOS/Windows hanya berfungsi bila folder sumbernya dibagikan ke VM. Karena itu SimplePOS membakar migrations/ ke image MariaDB lewat mariadb/Dockerfile.']
      ]
    }
  ],
  recap: [
    'Podman rootless tidak butuh daemon; di macOS/Windows container berjalan di dalam podman machine yang harus <code>start</code>, dan bind mount hanya berfungsi pada folder yang dibagikan ke VM.',
    'Tiga perbedaan Podman dari Docker: tanpa daemon (rootless), tanpa socket docker global, dan <code>podman compose</code> yang mendelegasikan ke penyedia compose.',
    'compose.yaml SimplePOS menyusun tiga service — mariadb (build image ber-migrasi + volume db-data), api (build backend, DSN ke nama service), dan web (8080:80) — yang berantai lewat <code>condition: service_healthy</code>.',
    'Healthcheck MariaDB memakai <code>--connect --innodb_initialized</code> karena proses hidup ≠ siap menerima koneksi dan transaksi; retry <code>waitDB</code> di backend hanyalah jaring pengaman.',
    'Port host dipilih ≥ 1024 (8080/8081/3306) karena rootless tidak boleh membuka port < 1024; <code>down</code> menyimpan data, <code>down -v</code> menghapusnya.'
  ]
});
