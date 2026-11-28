/* ============================================================
   Pelajaran Next.js — Bab 30: Docker, Self-Hosting, dan Nginx
   ============================================================ */
'use strict';

window.NEXTJS_LESSONS = window.NEXTJS_LESSONS || [];

window.NEXTJS_LESSONS.push({
  id: 'docker-selfhost',
  title: 'Docker, Self-Hosting, dan Nginx',
  chapter: 'Produksi',
  duration: '13–17 menit',
  intro: [
    'Pernah pindahan rumah, lalu sampai di tempat baru dan mendapati meja tidak muat di pintu? Docker menyelesaikan masalah serupa untuk aplikasi: <b>image</b> adalah kardus bersegel yang berisi kode, dependensi, versi Node, sampai perintah build — sehingga aplikasi yang diuji di laptop developer benar-benar identik dengan yang berjalan di server. Setelah image jadi, <b>container</b> adalah kardus itu yang dibuka dan dijalankan sebagai proses hidup; bisa ada puluhan container dari satu image, semuanya konsisten.',
    'Masalah nyata yang muncul tanpa ini klasik dan menyakitkan: "di laptop saya jalan" — di VPS aplikasi gagal karena versi Node berbeda, environment variable tidak di-set, atau port masih tertutup firewall. Belum lagi self-hosting menuntut kamu menjadi sekaligus tim operasional: memasang Nginx, memperoleh sertifikat SSL, mengatur DNS, memantau health, menyiapkan rollback, dan menjaga beberapa instance tetap sinkron. Semua itu bisa dipelajari berurutan, asal punya peta.',
    'Bab ini menyusun peta itu: menulis Dockerfile multi-stage dengan <code>output: "standalone"</code>, menjalankan aplikasi lewat image, container, dan Docker Compose lengkap dengan health check; mengonfigurasi Nginx sebagai reverse proxy beserta HTTPS, DNS, dan CDN; sampai menyusun pipeline CI/CD GitHub Actions, strategi horizontal scaling, pemisahan environment, dan rollback. Prasyarat: kamu sudah bisa <code>npm run build</code> dan memahami Route Handler dari Bab 29.'
  ],
  objectives: [
    'Menulis Dockerfile multi-stage dengan output standalone untuk Next.js',
    'Menjalankan aplikasi lewat image, container, dan Docker Compose lengkap dengan health check',
    'Mengonfigurasi Nginx sebagai reverse proxy dengan HTTPS, DNS, dan CDN',
    'Menyusun pipeline CI/CD GitHub Actions beserta strategi rollback',
    'Menentukan mode self-hosting dan strategi deployment untuk beberapa instance'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Dari "Di Laptop Saya Jalan" ke Server Produksi</h3><p><b>Image</b> adalah cetakan read-only berisi seluruh isi yang dibutuhkan aplikasi; <b>container</b> adalah proses yang lahir dari image tersebut. Bedanya seperti resep masakan dan masakan yang sedang dimasak: resepnya bisa disalin ke mana pun tanpa berubah, masakannya bisa berjumlah banyak dan bisa dimatikan satu per satu. Dockerfile adalah resep itu — berkas instruksi langkah demi langkah yang membuat image dapat dibangun ulang kapan saja dengan hasil sama persis.</p><p>Ada tiga keuntungan praktis yang langsung terasa. <b>Pertama, reproducibility</b>: tidak ada lagi "Node saya versi lain". <b>Kedua, isolasi</b>: aplikasi dan dependensinya tidak bercampur dengan isi server. <b>Ketiga, kemudahan skala</b>: satu image bisa dijalankan menjadi dua, lima, atau sepuluh container hanya dengan mengubah angka. Istilah kunci yang akan dipakai sepanjang bab ini:</p><table class="vocab"><tr><th>Istilah</th><th>Definisi</th></tr><tr><td><b>Dockerfile</b></td><td>Berkas instruksi pembangunan image: basis image, salinan kode, dependensi, dan perintah akhir.</td></tr><tr><td><b>Image</b></td><td>Cetakan read-only hasil build; bisa ditandai (tag) dan didorong ke registry.</td></tr><tr><td><b>Container</b></td><td>Proses hidup yang lahir dari image; punya port, log, dan siklus hidup sendiri.</td></tr><tr><td><b>Multi-stage build</b></td><td>Pola memakai beberapa tahap dalam satu Dockerfile agar toolchain berat tidak ikut ke produksi.</td></tr><tr><td><b>Standalone output</b></td><td>Hasil build Next.js berupa folder mandiri dengan <code>server.js</code> kecil tanpa seluruh <code>node_modules</code>.</td></tr><tr><td><b>Volume</b></td><td>Penyimpanan persisten di luar container agar data database tidak hilang saat container diganti.</td></tr></table>'
    },
    {
      type: 'text',
      html: `<figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 300" width="760" role="img" aria-label="Arsitektur self-hosting: Internet menuju Nginx lalu Next.js dan ke PostgreSQL, Redis, serta API eksternal">
        <rect x="20" y="60" width="130" height="70" rx="10" class="u-box"/>
        <text x="85" y="88" class="u-title" text-anchor="middle">Internet</text>
        <text x="85" y="112" class="u-lbl" text-anchor="middle">browser pengguna</text>
        <line x1="158" y1="95" x2="206" y2="95" class="u-line" marker-end="url(#u-arrow)"/>
        <text x="182" y="82" class="u-lbl" text-anchor="middle">HTTPS :443</text>
        <rect x="210" y="60" width="150" height="70" rx="10" class="u-hl"/>
        <text x="285" y="88" class="u-title" text-anchor="middle">Nginx</text>
        <text x="285" y="112" class="u-lbl" text-anchor="middle">reverse proxy + TLS</text>
        <line x1="368" y1="95" x2="416" y2="95" class="u-line" marker-end="url(#u-arrow)"/>
        <text x="392" y="82" class="u-lbl" text-anchor="middle">proxy_pass</text>
        <rect x="420" y="60" width="170" height="70" rx="10" class="u-hl"/>
        <text x="505" y="88" class="u-title" text-anchor="middle">Next.js</text>
        <text x="505" y="112" class="u-lbl" text-anchor="middle">container :3000</text>
        <path d="M 505 130 L 505 175 L 455 175 L 455 205" class="u-line" fill="none" marker-end="url(#u-arrow)"/>
        <text x="455" y="196" class="u-lbl" text-anchor="middle">query</text>
        <path d="M 505 130 L 505 175 L 595 175 L 595 205" class="u-line" fill="none" marker-end="url(#u-arrow)"/>
        <text x="595" y="196" class="u-lbl" text-anchor="middle">cache</text>
        <path d="M 505 130 L 505 175 L 707 175 L 707 205" class="u-line" fill="none" marker-end="url(#u-arrow)"/>
        <text x="707" y="196" class="u-lbl" text-anchor="middle">HTTP</text>
        <rect x="380" y="210" width="150" height="60" rx="10" class="u-box"/>
        <text x="455" y="235" class="u-title" text-anchor="middle">PostgreSQL</text>
        <text x="455" y="257" class="u-lbl" text-anchor="middle">sumber kebenaran</text>
        <rect x="545" y="210" width="100" height="60" rx="10" class="u-box"/>
        <text x="595" y="235" class="u-title" text-anchor="middle">Redis</text>
        <text x="595" y="257" class="u-lbl" text-anchor="middle">cache + sesi</text>
        <rect x="660" y="210" width="95" height="60" rx="10" class="u-box"/>
        <text x="707" y="235" class="u-title" text-anchor="middle">External API</text>
        <text x="707" y="257" class="u-lbl" text-anchor="middle">pembayaran</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 30.1</b> — Arsitektur self-hosting yang dibangun di bab ini: Internet → Nginx → Next.js → PostgreSQL/Redis/External API</figcaption></figure>`
    },
    {
      type: 'example',
      title: 'Dockerfile multi-stage untuk Next.js standalone',
      lang: 'dockerfile',
      output: false,
      code: `FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
FROM node:22-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build
FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
RUN addgroup -S nodejs && adduser -S nextjs -G nodejs
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
USER nextjs
EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
CMD ["node", "server.js"]`,
      explain: [
        'Tahap <code>builder</code> menyimpan seluruh toolchain dan source code, tetapi hanya <b>folder standalone, static, dan public</b> yang disalin ke tahap <code>runner</code>. Hasilnya image turun dari ratusan MB menjadi puluhan MB dan tidak membawa kode sumber yang tidak perlu berjalan.',
        'Agar folder <code>.next/standalone</code> benar-benar dibuat, <code>next.config.ts</code> harus memuat <code>output: "standalone"</code> sebelum build. Tanpa konfigurasi itu, perintah <code>COPY .next/standalone</code> gagal di tengah build — bukan di awal, sehingga memakan waktu.'
      ]
    },
    {
      type: 'example',
      title: 'Docker Compose: aplikasi, database, cache, dan health check',
      lang: 'yaml',
      output: false,
      code: `services:
  app:
    build: .
    image: ems-web:1.4.2
    restart: unless-stopped
    ports:
      - "127.0.0.1:3000:3000"        # hanya Nginx di mesin ini yang boleh menjangkau
    environment:
      NODE_ENV: production
      DATABASE_URL: postgresql://ems:rahasia@db:5432/ems
      REDIS_URL: redis://cache:6379
      SESSION_SECRET: \${SESSION_SECRET}   # diisi dari .env server, bukan ditulis di berkas
    depends_on:
      db:
        condition: service_healthy
    healthcheck:
      test: ["CMD", "wget", "-qO-", "http://localhost:3000/api/health"]
      interval: 30s
      timeout: 5s
      retries: 3

  db:
    image: postgres:16-alpine
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ems"]
      interval: 10s
      timeout: 5s
      retries: 5

  cache:
    image: redis:7-alpine

volumes:
  pgdata:`,
      explain: [
        '<code>healthcheck</code> membuat Docker tahu apakah container benar-benar sehat, bukan sekadar prosesnya hidup. Tanpa ini, <code>depends_on</code> hanya menunggu container <i>dimulai</i>, dan aplikasi bisa mencoba koneksi ke database yang belum siap menerima kueri.',
        'Endpoint <code>/api/health</code> cukup dibuat sebagai Route Handler sederhana yang memeriksa koneksi database dan mengembalikan status 200. Port aplikasi diikat ke <code>127.0.0.1</code> supaya hanya Nginx yang menjangkaunya — aplikasi tidak pernah terekspos langsung ke Internet.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Reverse Proxy, HTTPS, dan Jaringan di Depan Aplikasi</h3><p><b>Reverse proxy</b> adalah server perantara yang menerima permintaan dari Internet lalu meneruskannya ke aplikasi di belakangnya. Nginx dipilih karena tiga alasan sekaligus: ia memegang satu-satunya port yang terekspos (443), ia menangani sertifikat SSL sehingga aplikasi Next.js tidak perlu tahu apa-apa soal TLS, dan ia bisa melayani aset statis jauh lebih hemat daripada Node.js.</p><p>Rantainya: kamu membeli <b>domain</b> lalu menambahkan record <b>DNS</b> (misalnya <code>A</code> menuju IP VPS) sehingga <code>ems.example.com</code> menunjuk mesinmu. Sertifikat SSL diperoleh gratis lewat Let\'s Encrypt dan diperbarui otomatis oleh certbot. Setelah itu <b>CDN</b> bisa dipasang di depan Nginx untuk meng-cache aset dan halaman statis di ratusan titik dunia, sehingga pengguna jauh tidak menunggu bolak-balik ke VPS.</p>'
    },
    {
      type: 'example',
      title: 'Konfigurasi Nginx sebagai reverse proxy Next.js',
      lang: 'ini',
      output: false,
      code: `# /etc/nginx/sites-available/ems.conf
server {
    listen 443 ssl http2;
    server_name ems.example.com;

    ssl_certificate     /etc/letsencrypt/live/ems.example.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/ems.example.com/privkey.pem;

    # aset ber-hash: aman diberi cache panjang karena URL berubah tiap build
    location /_next/static/ {
        proxy_pass http://127.0.0.1:3000;
        add_header Cache-Control "public, max-age=31536000, immutable";
    }

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}

server {
    listen 80;
    server_name ems.example.com;
    return 301 https://$host$request_uri;
}`,
      explain: [
        'Header <code>X-Forwarded-Proto</code> wajib diteruskan agar Next.js tahu request aslinya HTTPS — tanpa ini, cookie <code>secure</code> dan redirect bawaan framework bisa salah menganggap request sebagai HTTP.',
        'Blok <code>location /_next/static/</code> memberi cache immutable satu tahun. File di folder itu sudah ber-<i>hash</i>, jadi aman; sedangkan halaman yang datanya berubah tetap melewati jalur <code>location /</code> biasa.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Load Balancing, Pemisahan Environment, dan Rilis yang Bisa Ditarik</h3><p>Satu VPS bisa menjalankan beberapa container Next.js dari image yang sama. Nginx menyebarnya lewat blok <code>upstream</code>, dan inilah inti <b>horizontal scaling</b>: kapasitas ditambah dengan menambah instance, bukan membesarkan satu mesin. Karena aplikasi harus <b>stateless</b> — sesi disimpan di Redis atau cookie, bukan di memori proses — instance mana pun boleh melayani permintaan mana pun.</p><p>Paralelnya, <b>pemisahan environment</b> menjaga agar pengembangan tidak pernah menyentuh data produksi: <code>dev.example.com</code>, <code>staging.example.com</code>, dan <code>ems.example.com</code> punya database, secret, dan isi database yang berbeda. Rilisnya dijalankan pipeline <b>CI/CD</b> — di bab ini memakai GitHub Actions — dan setiap rilis harus punya jalan kembali:</p><table><thead><tr><th>Strategi</th><th>Cara kerja</th><th>Downtime</th><th>Kapan dipakai</th></tr></thead><tbody><tr><td><b>Recreate</b></td><td>Container lama dimatikan, baru dinyalakan</td><td>Ada</td><td>VPS kecil, aplikasi internal</td></tr><tr><td><b>Rolling</b></td><td>Ganti instance satu per satu selama sehat</td><td>Tidak ada</td><td>Produksi dengan beberapa instance</td></tr><tr><td><b>Blue-green</b></td><td>Dua salinan penuh, trafik dialihkan seketika</td><td>Tidak ada</td><td>Rilis besar yang butuh rollback cepat</td></tr><tr><td><b>Canary</b></td><td>Versi baru melayani sebagian kecil trafik dulu</td><td>Tidak ada</td><td>Risiko tinggi, perlu pengamatan metrik</td></tr></tbody></table>'
    },
    {
      type: 'example',
      title: 'GitHub Actions: build, deploy, uji health check, rollback otomatis',
      lang: 'yaml',
      output: false,
      code: `name: rilis
on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm run lint
      - run: npm run build

      - name: Build dan dorong image
        run: |
          docker build -t ghcr.io/aksara/ems-web:\${{ github.sha }} .
          docker push ghcr.io/aksara/ems-web:\${{ github.sha }}

      - name: Deploy ke VPS lalu uji health check
        uses: appleboy/ssh-action@v1
        with:
          host: \${{ secrets.VPS_HOST }}
          username: deploy
          key: \${{ secrets.VPS_SSH_KEY }}
          script: |
            set -e
            cd /srv/ems
            docker pull ghcr.io/aksara/ems-web:\${{ github.sha }}
            docker tag ems-web:current ems-web:previous || true
            docker tag ghcr.io/aksara/ems-web:\${{ github.sha }} ems-web:current
            docker compose up -d app
            sleep 12
            if curl -fsS http://127.0.0.1:3000/api/health > /dev/null; then
              echo "rilis sehat"
            else
              docker tag ems-web:previous ems-web:current
              docker compose up -d app
              echo "health check gagal - rollback ke versi sebelumnya"
              exit 1
            fi`,
      explain: [
        'Tag <code>current</code> dan <code>previous</code> membuat rollback menjadi sekadar menukar tag dan menjalankan ulang compose — tidak perlu build ulang, tidak perlu menunggu. Inilah alasan image disimpan per versi di registry, bukan ditimpa.',
        'Urutan <code>lint → build → push → deploy → health check</code> adalah bentuk paling sederhana dari CD: gagal di mana pun, rilis berhenti dan produksi tetap memakai versi terakhir yang terbukti sehat. Tambahkan pengujian otomatis sebelum build bila sudah ada.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Self-Hosting: Tiga Mode dan Koordinasi Cache Antar Instance</h3><p>Ada tiga mode self-hosting yang perlu kamu pahami perbedaannya. <b>Node.js server</b> (<code>next start</code> atau folder standalone) menjalankan SSR penuh: cocok untuk aplikasi yang butuh rendering per request dan API internal. <b>Docker deployment</b> membungkus mode tersebut agar identik di mana pun. <b>Static export</b> (<code>output: "export"</code>) menghasilkan berkas HTML/CSS/JS murni yang dilayani CDN atau Nginx tanpa proses Node sama sekali — murah dan cepat, tetapi kehilangan SSR, ISR, Route Handlers, dan Server Actions.</p><p>Tantangan khas self-hosting adalah <b>koordinasi cache</b> ketika ada beberapa instance. Full Route Cache dan ISR tersimpan di sistem berkas tiap container, sehingga <code>revalidatePath</code> pada satu instance tidak menyentuh instance lain. Solusinya bertahap: (1) jalankan build yang sama di semua instance agar aset ber-hash identik, (2) arahkan invalidasi lewat lapisan data bersama seperti Redis untuk cache yang benar-benar harus seragam, (3) bila cache halaman masih bermasalah, kurangi kepercayaan pada full route cache dan andalkan revalidation berbasis waktu plus CDN. Prasyarat mutlaknya tetap sama: <b>semua instance stateless dan dibangun dari satu image</b>.</p>'
    },
    {
      type: 'tip',
      title: 'Mulai dari Satu VPS, Bukan Orkestrasi Besar',
      text: 'Untuk aplikasi bisnis kecil-menengah, satu VPS + Docker Compose + Nginx + certbot sudah menyelesaikan 90% kebutuhan produksi dan bisa kamu pahami seluruhnya. Kubernetes, service mesh, dan cluster multi-region baru masuk akal ketika satu mesin benar-benar tidak sanggup — dan keputusan itu sebaiknya lahir dari pengukuran, bukan dari keinginan terlihat canggih.'
    },
    {
      type: 'warn',
      title: 'Rahasia Bukan Urusan Dockerfile',
      text: 'Jangan pernah menulis password database, API key, atau SESSION_SECRET ke dalam Dockerfile atau docker-compose.yml yang di-commit — nilai itu ikut tertanam di layer image dan tersimpan selamanya di registry. Masukkan lewat environment variable saat runtime, simpan di berkas <code>.env</code> di server yang masuk <code>.gitignore</code>, dan bila secret sudah pernah bocor, anggap secret itu sudah mati: ganti, bukan sekadar sembunyikan.'
    },
    {
      type: 'vocab',
      items: [
        ['Docker Compose', 'Alat untuk mendefinisikan dan menjalankan beberapa service (app, db, cache) dalam satu berkas konfigurasi.'],
        ['Health check', 'Pemeriksaan berkala terhadap endpoint aplikasi agar Docker dan Nginx tahu container benar-benar sehat.'],
        ['Reverse proxy', 'Server perantara yang menerima permintaan Internet lalu meneruskannya ke aplikasi di belakangnya.'],
        ['Nginx', 'Web server populer yang berperan sebagai reverse proxy, TLS terminator, dan pengatur trafik.'],
        ['HTTPS / SSL', 'Koneksi terenkripsi lewat sertifikat; wajib untuk login, cookie, dan kepercayaan pengguna.'],
        ['DNS', 'Sistem penerjemah nama domain menjadi alamat IP server tempat aplikasi berada.'],
        ['CDN', 'Jaringan server tersebar yang meng-cache konten dekat dengan pengguna untuk mempercepat akses.'],
        ['Load balancing', 'Pembagian permintaan ke beberapa instance aplikasi agar beban dan ketersediaan merata.'],
        ['Horizontal scaling', 'Menambah jumlah instance untuk menambah kapasitas, bukan membesarkan satu mesin.'],
        ['Environment separation', 'Pemisahan dev, staging, dan produksi agar perubahan percobaan tidak menyentuh data nyata.'],
        ['Rollback', 'Mengembalikan produksi ke versi sebelumnya setelah rilis baru terbukti bermasalah.'],
        ['Static export', 'Mode output: export yang menghasilkan berkas statis tanpa server Node; kehilangan SSR dan API routes.']
      ]
    }
  ],
  recap: [
    'Docker mengubah "di laptop saya jalan" menjadi jaminan: image dibangun sekali dan dijalankan identik di mana pun.',
    'Multi-stage build plus output standalone menghasilkan image kecil yang hanya membawa apa yang benar-benar diperlukan untuk berjalan.',
    'Docker Compose menyatukan aplikasi, database, dan cache dengan depends_on, healthcheck, dan environment variable dari luar berkas.',
    'Nginx memegang port 443, menangani TLS lewat DNS dan certbot, serta meneruskan request ke container Next.js lewat proxy_pass.',
    'Skala ditambah lewat horizontal scaling: beberapa instance stateless di balik upstream Nginx, dengan strategi rolling, blue-green, atau canary.',
    'CI/CD GitHub Actions menutup rantai: build, push, deploy, health check, dan rollback otomatis bila rilis baru terbukti tidak sehat.'
  ]
});
