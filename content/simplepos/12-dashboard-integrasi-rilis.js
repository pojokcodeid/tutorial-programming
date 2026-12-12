/* ============================================================
   Pelajaran Contoh Project Fullstack SimplePOS — Bab 12: Dashboard, Integrasi & Rilis Container
   ============================================================ */
'use strict';

window.SIMPLEPOS_LESSONS = window.SIMPLEPOS_LESSONS || [];

window.SIMPLEPOS_LESSONS.push({
  id: 'sp-rilis',
  title: 'Dashboard, Integrasi & Rilis Container',
  chapter: 'Rilis',
  duration: '16 menit',
  intro: [
    'Bab penutup menyatukan semuanya. <b>Dashboard admin</b> adalah halaman yang paling sering dilihat pemilik toko: empat kartu KPI, grafik tren pendapatan, produk terlaris, tabel riwayat, dan tombol unduh laporan — semuanya membaca endpoint laporan yang sudah dibangun di bab 8 dan 9.',
    'Setelah tampilan beres, yang tersisa adalah <b>bukti bahwa seluruh potongan saling cocok</b>. Bab ini menuliskan checklist integrasi end-to-end: dari login dua peran, CRUD produk, scan barcode, pembayaran, cetak struk, sampai unduhan CSV/Excel yang benar-benar terbuka di Excel.',
    'Terakhir, aplikasi dikemas menjadi tiga image: MariaDB yang membawa migrasinya, backend Go, dan frontend berupa bundel statis di balik nginx. Sekali <code>podman compose up --build</code>, seluruh stack hidup di port 8080 — persis seperti yang akan dijalankan di server sungguhan.'
  ],
  objectives: [
    'Menyusun dashboard admin: kartu KPI dari GET /reports/summary dan dua grafik dari GET /reports/charts',
    'Menjelaskan dua sumbu Y pada grafik tren dan tiga status tampilan (memuat, ada data, kosong)',
    'Mengunduh laporan CSV/XLSX lewat responseType blob, anchor sintetis, dan revokeObjectURL',
    'Menjalankan checklist integrasi end-to-end dari login dua peran sampai cetak struk',
    'Membangun image multi-stage, nginx SPA fallback + proxy /api, dan compose dengan healthcheck'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Empat Baris Dashboard</h3><p>Halaman <code>Dashboard.tsx</code> dibagi menjadi empat baris sesuai urutan pentingnya bagi pemilik toko: (1) filter rentang tanggal dan tombol unduh, (2) kartu KPI, (3) dua grafik berdampingan, (4) tabel riwayat dengan aksi cetak struk. Empat sumber data berbeda dipakai di sini: <code>GET /reports/summary</code> untuk metrik hari ini, <code>GET /reports/charts</code> untuk grafik pada rentang terpilih, <code>GET /transactions</code> untuk tabel, dan <code>GET /reports/export</code> untuk unduhan.</p><p>Perhatikan pemisahan dua <code>useEffect</code>: ringkasan hari ini diambil <b>sekali saja</b> (dependensi kosong), sementara grafik dan tabel diambil ulang setiap kali rentang tanggal berubah. Guard peran tidak ditulis di halaman ini — cukup di <code>App.tsx</code>, karena satu penjaga di satu tempat lebih mudah diaudit daripada menyebar ke setiap halaman admin.</p>'
    },
    {
      type: 'example',
      title: 'Dashboard.tsx: kartu KPI dari /reports/summary',
      lang: 'jsx',
      output: false,
      code: `const kpi = [
  { label: 'Pendapatan Hari Ini', value: \`Rp\${formatRupiah(summary?.today_revenue ?? 0)}\`,
    ikon: '💰', warna: 'bg-emerald-50 text-emerald-700' },
  { label: 'Jumlah Transaksi', value: String(summary?.today_transactions ?? 0),
    ikon: '🧾', warna: 'bg-blue-50 text-blue-700' },
  { label: 'Rata-rata Keranjang', value: \`Rp\${formatRupiah(summary?.avg_cart ?? 0)}\`,
    ikon: '🛒', warna: 'bg-violet-50 text-violet-700' },
  { label: 'Item Terjual', value: String(summary?.today_items ?? 0),
    ikon: '📦', warna: 'bg-amber-50 text-amber-700' },
];

/* Ringkasan HARI INI tidak ikut filter tanggal → cukup sekali. */
useEffect(() => {
  api.get<Envelope<ReportSummary>>('/reports/summary')
    .then((res) => setSummary(res.data.data))
    .catch((err) => setGalat(pesanGalat(err, 'Gagal memuat ringkasan')));
}, []);

return (
  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
    {kpi.map((k) => (
      <div key={k.label} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-500">{k.label}</p>
          <span className={\`rounded-lg px-2 py-1 text-lg \${k.warna}\`} aria-hidden>{k.ikon}</span>
        </div>
        <p className="mt-1 text-2xl font-bold text-slate-900">{k.value}</p>
        <p className="text-xs text-slate-400">Hari ini</p>
      </div>
    ))}
  </div>
);`,
      explain: [
        'Ringkasan diambil dengan dependensi kosong karena angka "hari ini" tidak berubah saat filter tanggal digeser. Menggabungkannya ke dalam effect kedua berarti dua request identik dikirim setiap kali pemilik menggeser tanggal — pemborosan yang terlihat jelas di tab Network.',
        '<code>summary?.today_revenue ?? 0</code> memakai optional chaining dan nullish coalescing: selama data belum datang kartu menampilkan Rp0, bukan teks "Rpundefined" yang muncul sesaat di depan pemilik toko.',
        'KPI disusun sebagai array data lalu di-<code>map</code>, sehingga grid yang sama rata (<code>sm:grid-cols-2</code>, <code>xl:grid-cols-4</code>) lahir tanpa menulis empat blok JSX identik; menambah kartu kelima cukup menambah satu objek.',
        '<code>aria-hidden</code> pada ikon dekoratif mencegah pembaca layar mengucapkan "money bag" di antara label dan angkanya — ikon hanyalah warna, informasinya sudah tersimpan pada label.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Grafik: Dua Sumbu dan Status Kosong</h3><p>Grafik tren memuat dua seri dengan satuan berbeda — pendapatan dalam rupiah dan jumlah transaksi. Bila keduanya dipaksa ke satu sumbu Y, nilai transaksi (puluhan) tenggelam di dasar sumbu rupiah (jutaan) sehingga garisnya tampak mendatar dan tidak terbaca. Karena itu digunakan <b>dua sumbu</b>: pendapatan di kiri, transaksi di kanan.</p><p>Tiga status tampilan wajib disiapkan: <b>memuat</b>, <b>ada data</b>, dan <b>kosong</b>. Tanpa status kosong, rentang tanggal tanpa penjualan menyisakan kotak putih yang dianggap rusak oleh pengguna. Sementara itu produk terlaris memakai <code>layout="vertical"</code> — batang mendatar membuat nama produk panjang tetap terbaca alih-alih berdesakan di bawah sumbu X.</p>'
    },
    {
      type: 'example',
      title: 'Dashboard.tsx: LineChart tren dua sumbu & BarChart produk terlaris',
      lang: 'jsx',
      output: false,
      code: `{memuat ? (
  <p className="py-24 text-center text-sm text-slate-400">Memuat…</p>
) : adaGrafik ? (
  <ResponsiveContainer width="100%" height={260}>
    <LineChart data={charts?.revenue}>
      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
      <XAxis dataKey="date" tick={{ fontSize: 11 }}
        tickFormatter={(v: string) => (v.length >= 10 ? v.slice(5).replace('-', '/') : v)} />
      {/* Dua sumbu: pendapatan (kiri) dan transaksi (kanan) punya satuan
          berbeda, dipaksa satu sumbu membuat garis transaksi mendatar. */}
      <YAxis yAxisId="left" tick={{ fontSize: 11 }} />
      <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} />
      <Tooltip formatter={(value, name) =>
        name === 'Pendapatan' ? [rupiahShort(Number(value)), name] : [value, name]} />
      <Legend />
      <Line yAxisId="left" type="monotone" dataKey="revenue" name="Pendapatan"
        stroke="#059669" strokeWidth={2} dot={false} />
      <Line yAxisId="right" type="monotone" dataKey="transactions" name="Transaksi"
        stroke="#2563EB" strokeWidth={2} dot={false} />
    </LineChart>
  </ResponsiveContainer>
) : (
  <p className="py-24 text-center text-sm text-slate-400">Tidak ada penjualan pada rentang ini.</p>
)}

{/* layout="vertical" → batang mendatar: nama produk panjang lebih terbaca. */}
<BarChart data={charts?.top_products} layout="vertical" margin={{ left: 8, right: 16 }}>
  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
  <XAxis type="number" tick={{ fontSize: 11 }} />
  <YAxis type="category" dataKey="name" width={130} tick={{ fontSize: 11 }} />
  <Tooltip formatter={(value, name) => [value, name]} />
  <Bar dataKey="qty" name="Terjual" fill="#F59E0B" radius={[0, 4, 4, 0]} />
</BarChart>`,
      explain: [
        'Setiap <code>&lt;Line&gt;</code> harus menyebut <code>yAxisId</code>-nya sendiri: komponen menolak render bila seri tidak cocok dengan sumbu yang tersedia, jadi angka dua sumbu tidak bisa lupa disambungkan diam-diam.',
        '<code>tickFormatter</code> memangkas <code>YYYY-MM-DD</code> menjadi <code>MM/DD</code> agar label sumbu X tidak tumpang tindih pada rentang 30 hari — data mentah tetap utuh di <code>dataKey="date"</code>, hanya tampilannya yang dipendekkan.',
        '<code>dot={false}</code> menjaga garis tetap halus pada 30 titik data; tooltip tetap muncul saat kursor melewati garis, jadi informasi per titik tidak hilang — hanya titik-titik kecil yang memenuhi ruang.',
        'Tiga cabang tampilan (memuat / ada grafik / kosong) ditulis berdampingan sehingga tidak ada satu momen pun layar menampilkan kotak kosong tanpa keterangan. <code>width={130}</code> pada sumbu kategori memberi ruang bagi nama produk tanpa memotongnya.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Unduh Laporan: Respon Bukan JSON</h3><p>Tombol <b>Unduh CSV</b> dan <b>Unduh Excel</b> memanggil <code>GET /reports/export?format=…&amp;start_date=…&amp;end_date=…</code> yang mengirim <b>file biner</b> dengan header <code>Content-Disposition: attachment</code>. Karena itu <code>responseType: \'blob\'</code> wajib: tanpanya, axios mencoba memparse isi file sebagai JSON dan yang tiba di layar adalah tumpukan karakter rusak.</p><p>Browser tidak punya cara alami mengunduh respons AJAX, jadi halaman membuat <b>anchor sintetis</b> — elemen <code>&lt;a&gt;</code> yang tidak pernah dimasukkan ke DOM, cukup diberi <code>href</code> berupa object URL lalu <code>click()</code>. Object URL menahan blob di memori browser, sehingga wajib dicabut kembali setelah klik.</p>'
    },
    {
      type: 'example',
      title: 'Dashboard.tsx: unduh CSV/XLSX lewat blob dan anchor sintetis',
      lang: 'typescript',
      output: false,
      code: `async function unduh(format: 'csv' | 'xlsx') {
  setMengunduh(format);
  try {
    const res = await api.get('/reports/export', {
      params: { format, start_date: start, end_date: end },
      responseType: 'blob',
    });
    const url = URL.createObjectURL(new Blob([res.data as BlobPart]));
    const a = document.createElement('a');
    a.href = url;
    a.download = \`laporan-\${start}-\${end}.\${format}\`;
    a.click();
    // URL dicabut setelah klik agar memori browser tidak bocor.
    URL.revokeObjectURL(url);
  } catch (err) {
    setGalat(pesanGalat(err, 'Gagal mengunduh laporan'));
  } finally {
    setMengunduh(null);
  }
}`,
      explain: [
        '<code>responseType: \'blob\'</code> membuat axios menyerahkan <code>ArrayBuffer</code> mentah; tanpa ini, byte file CSV/XLSX dipaksa menjadi teks JSON dan hasil unduhan terbuka sebagai berkas acak di Excel.',
        'Anchor dibuat dengan <code>document.createElement</code> tanpa <code>appendChild</code>: browser modern tetap menangani <code>click()</code> pada elemen yang tidak terpasang, sehingga tidak ada elemen nyasar yang bisa menggeser tata letak halaman.',
        '<code>URL.revokeObjectURL(url)</code> membebaskan blob dari memori. Tanpa pencabutan, setiap klik tombol unduh menahan satu salinan laporan di RAM sampai tab ditutup — bocor yang baru terasa setelah puluhan kali klik.',
        '<code>setMengunduh(format)</code> di awal dan <code>finally</code> di akhir menyalakan <code>disabled</code> pada kedua tombol selama permintaan berjalan: klik ganda tidak akan menghasilkan dua berkas unduhan yang sama.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Checklist Integrasi End-to-End</h3><p>Fitur yang diuji satu per satu tidak membuktikan apa pun; yang membuktikan adalah <b>alur utuh</b> di mana data berpindah antar lapisan. Jalankan urutan berikut di stack yang sudah terbangun, dan berhentilah pada langkah pertama yang gagal — penyebabnya hampir selalu ada di lapisan sebelumnya.</p><ol><li><code>podman machine start</code> lalu <code>podman compose up --build</code>; pastikan ketiga container hijau di <code>podman ps</code> dan <code>http://localhost:8081/healthz</code> membalas <code>{"status":"ok"}</code>.</li><li>Login <code>admin/admin123</code> → mendarat di <code>/dashboard</code> dengan KPI terisi; login <code>kasir/kasir123</code> → hanya melihat menu POS dan Transaksi.</li><li>Tambah produk beserta kategori, lalu scan barcode <code>8991002143012</code> (Kopi Susu Gula Aren) lewat ketikan cepat atau kamera — produk masuk keranjang.</li><li>Bayar tunai melebihi total → kembalian dihitung sistem → struk muncul dan tercetak; stok produk berkurang satu di halaman Produk.</li><li>Geser filter tanggal, unduh CSV dan Excel → kedua berkas terbuka tanpa karakter rusak, kolom rapi, dan nama file <code>laporan-…</code>.</li><li>Cetak ulang struk dari halaman Transaksi, lalu coba membuka <code>/dashboard</code> sebagai kasir → ditolak guard dan dilempar keluar.</li></ol>'
    },
    {
      type: 'text',
      html: '<h3>Dockerfile Multi-Stage dan nginx sebagai Wajah</h3><p>Bundel React membutuhkan Node untuk dibangun, tetapi <b>tidak butuh Node untuk dijalankan</b> — hasil akhirnya hanya berkas HTML/CSS/JS statis. Inilah gunanya build bertahap: tahap pertama (<code>node:24-alpine</code>) mengompilasi ke <code>dist/</code>, tahap kedua (<code>nginx:1.27-alpine</code>) hanya menerima folder itu. Image akhir tidak membawa <code>node_modules</code> ratusan megabyte, sehingga lebih kecil dan permukaan serangannya lebih sedikit.</p><p>Urutan <code>COPY package.json package-lock.json</code> sebelum <code>COPY . .</code> bukan gaya — ia menjaga lapisan cache: selama lockfile tidak berubah, <code>npm ci</code> tidak dijalankan ulang meski kode sumber berganti. nginx kemudian bertugas ganda: menyajikan SPA dengan fallback <code>try_files</code> dan meneruskan <code>/api/</code> ke service backend di jaringan compose.</p>'
    },
    {
      type: 'example',
      title: 'frontend/Dockerfile: dua tahap, cache dependency',
      lang: 'dockerfile',
      output: false,
      code: `# Tahap 1: mengompilasi aset — tidak ikut ke image akhir.
FROM node:24-alpine AS build
WORKDIR /app

# Manifest dulu agar lapisan dependency di-cache: perubahan source
# tidak memaksa npm ci berjalan ulang selama lockfile tidak berubah.
COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

# Tahap 2: hanya menyajikan dist — tanpa node_modules.
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]`,
      explain: [
        'Nama tahap <code>AS build</code> menjadi jembatan <code>--from=build</code>: tanpa nama, perintah salin antar tahap tidak tahu harus mengambil dari tahap mana.',
        'Menyalin manifest sebelum berkas source membuat urutan lapisan logis — dependency di-cache di lapisan atas, kode sumber di bawahnya. Akibatnya rebuild setelah mengubah komponen hanya mengeksekusi <code>npm run build</code>, bukan mengunduh ulang seluruh pustaka.',
        'Tahap kedua sama sekali tidak menyebut Node: yang dipindahkan hanya <code>/app/dist</code>. Di sinilah besaran image turun drastis, dan tidak ada compiler yang bisa dieksekusi penyerang bila container berhasil ditembus.',
        '<code>CMD ["nginx", "-g", "daemon off;"]</code> memakai bentuk exec, bukan bentuk shell: nginx menjadi proses PID 1 yang menerima sinyal stop langsung, sehingga <code>podman stop</code> mematikannya dengan rapi alih-alih memicu timeout.'
      ]
    },
    {
      type: 'example',
      title: 'frontend/nginx.conf: fallback SPA dan proxy /api/',
      lang: 'nginx',
      output: false,
      code: `server {
    listen 80;
    root /usr/share/nginx/html;
    index index.html;

    # Tanpa baris ini nginx mencari /api/v1/... di disk → 404 semua.
    location /api/ {
        proxy_pass http://api:8081;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # React Router menangani rute di sisi klien: /pos atau /transactions
    # yang di-refresh harus tetap membalas index.html, bukan 404.
    location / {
        try_files $uri /index.html;
    }
}`,
      explain: [
        '<code>proxy_pass http://api:8081;</code> tanpa bagian URI membuat nginx meneruskan jalur utuh — <code>/api/v1/products</code> tiba di backend sebagai <code>/api/v1/products</code>, cocok dengan grup rute yang didaftarkan Go. Menambah akhiran garis miring pada <code>proxy_pass</code> akan membuang prefiks <code>/api/</code> dan seluruh request berbalas 404.',
        'Nama <code>api</code> pada <code>proxy_pass</code> adalah nama service di jaringan compose, bukan hostname acak: nginx dan backend berada di network yang sama sehingga resolusi nama bekerja tanpa konfigurasi DNS tambahan.',
        '<code>try_files $uri /index.html</code> mencoba berkas dulu (gambar, JS hasil build), lalu jatuh ke <code>index.html</code> — inilah yang membuat refresh di <code>/pos</code> tidak berakhir 404. Karena tanpa <code>=404</code> di akhir, berkas yang benar-benar hilang juga dibalas index.html: React Router-lah yang memutuskan halaman tidak ditemukan.',
        'Empat header <code>proxy_set_header</code> menjaga konteks asal: backend tetap tahu host sebenarnya dan IP klien asli (bukan IP container nginx), yang dipakai untuk log dan pesan galat yang berguna.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Compose: Urutan Boot yang Tidak Boleh Ditebak</h3><p>Tiga service dinyalakan <b>berdasarkan kesiapan, bukan urutan nama</b>. MariaDB punya <code>healthcheck</code> yang benar-benar mencoba koneksi (<code>healthcheck.sh --connect --innodb_initialized</code>) — cukup proses MariaDB hidup, transaksi <code>BEGIN … COMMIT</code> belum tentu bisa jalan. Backend memakai <code>depends_on: { condition: service_healthy }</code> sehingga menunggu hijau, lalu ia sendiri punya <code>GET /healthz</code> yang diuji sebelum frontend boleh start.</p><p>Semua port host berada di atas 1024 (<code>8080:80</code>, <code>8081:8081</code>, <code>3306:3306</code>) karena Podman rootless tidak boleh membuka port &lt; 1024. Sisi kiri pemetaan bisa ditimpa lewat <code>.env</code> — container tetap mendengarkan port internalnya masing-masing.</p>'
    },
    {
      type: 'example',
      title: 'compose.yaml: healthcheck, depends_on, dan volume data',
      lang: 'yaml',
      output: false,
      code: `services:
  mariadb:
    build: { context: ., dockerfile: mariadb/Dockerfile }
    image: localhost/simplepos-mariadb:11.4
    environment:
      MARIADB_ROOT_PASSWORD: root-local
      MARIADB_DATABASE: simplepos
    volumes:
      - db-data:/var/lib/mysql
    healthcheck:
      # --connect benar-benar mencoba koneksi; --innodb_initialized
      # memastikan engine siap menerima transaksi.
      test: ["CMD", "healthcheck.sh", "--connect", "--innodb_initialized"]
      interval: 10s
      timeout: 5s
      retries: 12
    ports:
      - "\${DB_PORT:-3306}:3306"

  api:
    build: { context: ./backend }
    environment:
      PORT: "8081"
      DB_DSN: "simplepos:simplepos-local@tcp(mariadb:3306)/simplepos?parseTime=true&charset=utf8mb4&loc=UTC"
      JWT_SECRET: "ganti-dengan-string-acak-panjang-di-produksi"
    depends_on:
      mariadb: { condition: service_healthy }
    healthcheck:
      test: ["CMD", "wget", "-qO-", "http://localhost:8081/healthz"]
      interval: 10s
      timeout: 3s
      retries: 12
    ports:
      - "\${API_PORT:-8081}:8081"

  web:
    build: { context: ./frontend }
    depends_on:
      api: { condition: service_healthy }
    ports:
      - "\${WEB_PORT:-8080}:80"`,
      explain: [
        'Tiga <code>depends_on</code> membentuk rantai kesiapan mariadb → api → web. Tanpa <code>condition: service_healthy</code>, compose hanya menunggu proses start — backend bisa mencoba koneksi ketika tabel belum ada dan mati sebelum sempat retry.',
        'Volume bernama <code>db-data</code> dipakai alih-alih path absolut di host: data tetap hidup saat container dibuang dan dibangun ulang, dan lokasi fisiknya menjadi urusan engine — portabel antar mesin.',
        'DSN menunjuk nama service <code>mariadb:3306</code>, bukan <code>localhost</code>: di dalam container, <code>localhost</code> menunjuk container itu sendiri sehingga koneksi gagal. <code>parseTime=true</code> wajib agar kolom <code>DATETIME</code> terbaca sebagai <code>time.Time</code> oleh driver Go.',
        'Pemetaan port menempel ke variabel berdefault — <code>\${WEB_PORT:-8080}:80</code> mempertahankan port container tetap 80 (nginx) sementara sisi host bisa berpindah saat 8080 sudah terpakai.'
      ]
    },
    {
      type: 'text',
      html: '<h3>MariaDB yang Membawa Migrasinya</h3><p>Kelihatannya sepele: cukup <code>./migrations:/docker-entrypoint-initdb.d</code>. Namun bind mount membaca berkas dari <b>host</b> lewat virtiofs milik podman machine, dan hanya folder tertentu (<code>/Users</code>, <code>/private</code>, <code>/var/folders</code>, ditambah folder saat <code>podman machine init -v</code>) yang dibagikan ke VM. Proyek di luar daftar itu membuat compose gagal sebelum MariaDB sempat start, dengan galat khas: <code>statfs /…/migrations: no such file or directory</code>.</p><p>Solusinya membangun image sendiri: <code>COPY migrations/ /docker-entrypoint-initdb.d/</code> mengirim berkas lewat API build sebagai arsip — tidak melewati berkas VM sama sekali. Mekanisme inisialisasinya identik: entrypoint mengeksekusi <code>001</code>, <code>002</code> berurutan <b>hanya pada boot pertama</b> saat datadir masih kosong. Perbaikan izin <code>chmod -R a+rX</code> juga dilakukan di dalam Dockerfile karena berkas dari host exFAT masuk image dengan mode 700, dan pembersih <code>._*.sql</code> khas macOS ikut dibuang sebagai jaring pengaman kedua.</p>'
    },
    {
      type: 'tip',
      title: 'Mode Hybrid untuk Iterasi Cepat',
      text: 'Mengubah komponen React tidak perlu membangun ulang image setiap kali. Nyalakan hanya yang dibutuhkan dengan <code>podman compose up -d mariadb api</code>, lalu jalankan <code>npm run dev</code> di folder <code>frontend/</code> — Vite menyajikan hot reload di <code>localhost:5173</code> dan proxy <code>/api</code> meneruskan ke <code>:8081</code>. Kembali ke mode penuh (<code>podman compose up --build</code>) sebelum menyerahkan hasil. Untuk perubahan SQL, ingat initdb hanya berjalan saat volume kosong: pakai <code>podman compose down -v</code> lalu <code>up --build</code>, atau <code>up --build --force-recreate</code> bila berkas migrasi saja yang berubah.'
    },
    {
      type: 'warn',
      title: 'Bind Mount Migrations yang Mematikan',
      text: 'Menambahkan <code>volumes: - ./migrations:/docker-entrypoint-initdb.d</code> ke service MariaDB terlihat praktis, tetapi justru memicu <code>statfs /…/migrations: no such file or directory</code> pada mesin yang folder proyeknya tidak dibagikan ke podman machine — dan galat itu muncul <b>sebelum</b> container database sempat start, sehingga log MariaDB tidak pernah tercetak. Serupa tapi berlawanan: <code>podman compose down -v</code> menghapus volume <code>db-data</code> beserta seluruh isinya — aman untuk data latihan, tetapi jangan dijalankan di stack berisi data nyata. Pastikan selalu <code>podman ps</code> menampilkan ketiga container hijau sebelum menyimpulkan aplikasinya rusak.'
    },
    {
      type: 'vocab',
      items: [
        ['Multi-stage build', 'Teknik memisahkan tahap kompilasi dan tahap runtime dalam satu Dockerfile; hanya artefak hasil build yang dipindahkan ke image akhir.'],
        ['Cache lapisan', 'Setiap perintah Docker menghasilkan lapisan tersimpan; perubahan pada satu lapisan memaksa ulang semua lapisan sesudahnya — itulah alasan manifest disalin sebelum berkas source.'],
        ['SPA fallback', 'Aturan <code>try_files $uri /index.html</code> yang membuat setiap jalur mengembalikan berkas entry aplikasi, sehingga routing sisi klien tetap bekerja saat halaman di-refresh.'],
        ['Reverse proxy', 'Server yang meneruskan permintaan ke backend lain — di sini nginx mengoper <code>/api/</code> ke service <code>api</code> di jaringan compose.'],
        ['Healthcheck', 'Pemeriksaan berkala yang benar-benar menguji kesehatan layanan (koneksi database, endpoint <code>/healthz</code>), bukan sekadar keberadaan proses.'],
        ['service_healthy', 'Nilai <code>depends_on.condition</code> yang menahan start service berikutnya sampai healthcheck service sebelumnya lulus.'],
        ['Object URL', 'URL sementara (<code>URL.createObjectURL</code>) yang menunjuk blob di memori browser; wajib dicabut dengan <code>revokeObjectURL</code> agar tidak bocor.'],
        ['Port rootless', 'Port host minimal 1024 pada Podman rootless — container tetap bebas mendengarkan port 80 di dalam namespace-nya sendiri.']
      ]
    }
  ],
  recap: [
    'Dashboard terdiri atas empat baris: filter tanggal + unduh, KPI dari /reports/summary (diambil sekali), dua grafik dari /reports/charts, dan tabel riwayat — guard peran cukup ditulis di App.tsx.',
    'Grafik tren memakai dua sumbu Y karena satuan berbeda (rupiah vs jumlah transaksi), produk terlaris memakai layout vertical, dan ketiga status tampilan (memuat, ada data, kosong) ditulis berdampingan.',
    'Unduhan laporan memakai responseType blob, anchor sintetis yang tidak dipasang ke DOM, revokeObjectURL setelah klik, dan tombol yang dinonaktifkan selama permintaan berjalan.',
    'Checklist E2E membuktikan integrasi: healthz hijau → login dua peran → CRUD → scan barcode → bayar + struk → stok berkurang → unduh CSV/XLSX → cetak ulang → guard menolak kasir di /dashboard.',
    'Rilis container: Dockerfile multi-stage node:24-alpine → nginx:1.27-alpine, nginx try_files + location /api/, rantai healthcheck mariadb → api → web, MariaDB membawa migrations di dalam image, lalu podman compose up --build.'
  ]
});
