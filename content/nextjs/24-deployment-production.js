/* ============================================================
   Pelajaran Next.js — 24: Deployment & Production (Vercel, Docker, VPS)
   (Roadmap Tahap 8.1–8.5 — bab Deployment)
   ============================================================ */
'use strict';

window.NEXTJS_LESSONS = window.NEXTJS_LESSONS || [];

window.NEXTJS_LESSONS.push({
  id: 'deployment-production',
  title: 'Deployment & Production (Vercel, Docker, VPS)',
  chapter: 'Deployment',
  duration: '15 menit',
  intro: [
    'Bayangkan dua dapur yang memakai resep sama: dapur rumah tempat kamu bereksperimen tanpa takut salah, dan dapur restoran yang harus melayani ratusan tamu setiap malam. Resepnya identik, tapi aturannya beda — di restoran ada prosedur baku, bahan terukur, dan cadangan bila kompor mati. Begitu pula Next.js: kode yang lancar di <code>next dev</code> belum layak tayang sebelum melewati <code>next build</code>.',
    'Di pelajaran ini kamu menyeberangi jarak itu. Kamu membedakan development dan produksi, membaca build output beserta errornya, mengelola environment variables produksi, lalu memilih satu dari tiga jalur berdiri: <b>Vercel</b>, <b>Docker di VPS dengan Nginx</b>, atau <b>static export</b> — masing-masing lengkap dengan CI/CD GitHub Actions dan rencana rollback.',
    'Deployment bukan momen panik di akhir proyek. Ia pipeline yang bisa kamu ulang kapan pun, dengan tanda sukses yang jelas: <b>health check hijau, HTTPS aktif, dan kemampuan kembali ke versi sebelumnya dalam hitungan menit.</b>'
  ],
  objectives: [
    'Membedakan mode development dan produksi, lalu menjalankan next build serta next start sambil membaca ringkasan route dan build error',
    'Mengelola environment variables produksi dengan memisahkan rahasia server dari variabel publik NEXT_PUBLIC_',
    'Membangun image Docker multi-stage dengan output standalone, lalu menyusun compose, health check, dan Nginx reverse proxy bertenaga HTTPS',
    'Menyusun CI/CD GitHub Actions dengan rollback, serta memilih di antara Vercel, VPS, dan static export'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Development vs production: dua mode dengan aturan berbeda</h3><p>Mode <b>development</b> dibuat untuk kecepatan: kompilasi per file, hot reload, source map, dan pesan error sedetail mungkin. Mode <b>production</b> dibuat untuk ketahanan: seluruh aplikasi dikompilasi ulang dalam satu build, JavaScript dipangkas, halaman yang memungkinkan diprerender, dan konfigurasi dibekukan. Kodenya sama, yang dipertimbangkan berbeda — di produksi kamu mengorbankan kecepatan iterasi demi ukuran, keamanan, dan waktu respons.</p><table><thead><tr><th>Aspek</th><th>Development</th><th>Production</th></tr></thead><tbody><tr><td><b>Perintah</b></td><td><code>next dev</code></td><td><code>next build</code> lalu <code>next start</code></td></tr><tr><td><b>Kompilasi</b></td><td>Per file, saat diminta</td><td>Seluruh aplikasi, sekali di akhir</td></tr><tr><td><b>Sumber error</b></td><td>Stack trace lengkap</td><td>Pesan ramah + jejak di log server</td></tr><tr><td><b>Halaman</b></td><td>Dirender saat diminta</td><td>Banyak diprerender saat build</td></tr><tr><td><b>Ukuran JS</b></td><td>Belum dimampatkan</td><td>Dipangkas dan di-split per route</td></tr><tr><td><b>Konfigurasi</b></td><td><code>.env.local</code></td><td><code>.env.production</code> / variabel platform</td></tr></tbody></table><p><code>next build</code> bukan sekadar mengompilasi: ia memeriksa TypeScript, menjalankan ESLint, menghitung ukuran tiap route, dan menghasilkan halaman statis yang bisa. Artinya <b>error yang muncul saat build adalah error yang belum sempat dilihat pengguna</b> — jadikan build sebagai gerbang wajib sebelum deploy. Setelah build sukses, <code>next start</code> menjalankan hasilnya; di situ tinggal masalah runtime yang seharusnya sudah ditangani <code>error.tsx</code> dan logging dari pelajaran sebelumnya.</p>'
    },
    {
      type: 'text',
      html: `<figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 372" width="760" role="img" aria-label="Alur deployment produksi: dari git push ke GitHub Actions lalu Docker image lalu registry, turun ke VPS berisi Nginx, container Next.js standalone, dan PostgreSQL, dengan panah putus-putus rollback dari VPS kembali ke pipeline">
        <text x="30" y="32" class="u-title" text-anchor="start">Alur deployment: dari git push sampai rollback</text>
        <rect x="30" y="60" width="140" height="58" rx="8" class="u-box"/>
        <text x="100" y="84" class="u-title" text-anchor="middle">Git push</text>
        <text x="100" y="105" class="u-lbl" text-anchor="middle">branch main</text>
        <line x1="174" y1="89" x2="196" y2="89" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="202" y="60" width="170" height="58" rx="8" class="u-hd"/>
        <text x="287" y="84" class="u-title" text-anchor="middle">GitHub Actions</text>
        <text x="287" y="105" class="u-lbl" text-anchor="middle">lint · test · build</text>
        <line x1="376" y1="89" x2="398" y2="89" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="404" y="60" width="150" height="58" rx="8" class="u-box"/>
        <text x="479" y="84" class="u-title" text-anchor="middle">Docker image</text>
        <text x="479" y="105" class="u-lbl" text-anchor="middle">multi-stage build</text>
        <line x1="558" y1="89" x2="580" y2="89" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="586" y="60" width="144" height="58" rx="8" class="u-hl"/>
        <text x="658" y="84" class="u-title" text-anchor="middle">Registry</text>
        <text x="658" y="105" class="u-lbl" text-anchor="middle">tag = git sha</text>
        <line x1="658" y1="122" x2="658" y2="164" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="30" y="170" width="700" height="150" rx="10" class="u-box"/>
        <text x="380" y="196" class="u-title" text-anchor="middle">VPS produksi — Nginx berdiri di depan container Next.js</text>
        <rect x="54" y="222" width="190" height="74" rx="8" class="u-hd"/>
        <text x="149" y="252" class="u-title" text-anchor="middle">Nginx</text>
        <text x="149" y="276" class="u-lbl" text-anchor="middle">HTTPS · CDN · cache statis</text>
        <line x1="248" y1="259" x2="278" y2="259" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="284" y="222" width="200" height="74" rx="8" class="u-hl"/>
        <text x="384" y="252" class="u-title" text-anchor="middle">Next.js standalone</text>
        <text x="384" y="276" class="u-lbl" text-anchor="middle">container :3000 · health check</text>
        <line x1="488" y1="259" x2="518" y2="259" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="524" y="222" width="182" height="74" rx="8" class="u-box"/>
        <text x="615" y="252" class="u-title" text-anchor="middle">PostgreSQL</text>
        <text x="615" y="276" class="u-lbl" text-anchor="middle">data persisten</text>
        <line x1="330" y1="164" x2="330" y2="124" class="u-dash" marker-end="url(#u-arrow)"/>
        <text x="344" y="148" class="u-lbl" text-anchor="start">rollback: pasang kembali tag sebelumnya</text>
        <text x="380" y="354" class="u-lbl" text-anchor="middle">tag unik per commit → health check gagal = kembali ke versi sebelumnya</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 24.1</b> — Setiap commit menghasilkan image ber-tag unik; Nginx menerima trafik publik lalu meneruskannya ke container, dan kegagalan health check mengembalikan versi sebelumnya.</figcaption></figure>`
    },
    {
      type: 'text',
      html: '<h3>Environment variables produksi: rahasia tidak boleh ikut ke browser</h3><p>Aturan paling penting di seluruh bagian deployment: <b>segala variabel yang diawali <code>NEXT_PUBLIC_</code> akan ikut ter-bundle ke JavaScript yang dikirim ke browser</b> dan bisa dibaca siapa pun lewat tab DevTools. Karena itu kredensial database, kunci API, dan rahasia sesi tidak boleh memakai awalan itu.</p><table><thead><tr><th>Variabel</th><th>Boleh di browser?</th><th>Dibaca oleh</th></tr></thead><tbody><tr><td><code>DATABASE_URL</code></td><td>Tidak</td><td>Prisma atau Drizzle di server saja</td></tr><tr><td><code>SESSION_SECRET</code></td><td>Tidak</td><td>Auth.js saat menandatangani cookie sesi</td></tr><tr><td><code>NEXT_PUBLIC_APP_URL</code></td><td>Ya</td><td>Browser dan server (untuk URL absolut)</td></tr><tr><td><code>NEXT_PUBLIC_GA_ID</code></td><td>Ya</td><td>Snippet analytics di sisi client</td></tr></tbody></table><p>Di Vercel, variabel diisi lewat dashboard per environment (Development, Preview, Production); di VPS, simpan di berkas <code>.env</code> yang tidak ikut repository atau di environment systemd. Kunci yang sudah bocor dianggap rusak: ganti dulu, barulah perbaiki cara penyimpanannya.</p>'
    },
    {
      type: 'example',
      title: 'Membaca build produksi: dari next build sampai health check',
      lang: 'bash',
      output: false,
      code: `# 1. bangun aplikasi produksi — gagal di sini berarti masalah ketemu lebih awal
npm run build

# potongan ringkasan build yang wajib kamu baca tiap kali
✓ Compiled successfully
✓ Linting and checking validity of types
✓ Generating static pages (14)
Route (app)                       Size      First Load JS
┌ ○ /                             1.2 kB    101.8 kB
├ ○ /employees                    4.6 kB    105.2 kB
├ ƒ /employees/[id]               2.3 kB    102.9 kB
└ ƒ /reports                      3.1 kB    103.7 kB

○  = dirender statis saat build
ƒ  = dirender per request di server

# 2. jalankan hasil build (bukan next dev!)
npm run start

# 3. pastikan benar-benar hidup sebelum menyalakan trafik
curl -fsS http://localhost:3000/api/health`,
      explain: [
        '<code>next build</code> menjalankan lint, type check, dan prerender sekaligus — tiga pemeriksaan yang di development berjalan pelan-pelan, di sini dijadwalkan sekali sebelum tayang.',
        'Ringkasan route adalah peta performamu: simbol <b>○</b> menandai halaman statis (murah, bisa disajikan CDN), <b>ƒ</b> menandai halaman dinamis (butuh server tiap request). First Load JS yang melonjak di satu route adalah petunjuk adanya import berat.',
        '<code>next start</code> membaca folder <code>.next</code> hasil build; menjalankan <code>next dev</code> di server produksi membuat tiap request mengompilasi ulang — lambat, boros memori, dan tidak ada jaminan konsistensi.',
        'Health check terakhir adalah kebiasaan termurah yang paling berharga: satu perintah yang membuktikan proses benar-benar melayani request sebelum kamu menyebut deploy itu selesai.'
      ]
    },
    {
      type: 'example',
      title: 'next.config.ts: standalone output dan header keamanan',
      lang: 'typescript',
      output: false,
      code: `// next.config.ts — konfigurasi yang berlaku saat build & start
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // syarat image Docker yang ringkas: build menghasilkan server.js mandiri
  output: 'standalone',
  images: {
    // hanya domain ini yang boleh dimuat lewat next/image
    remotePatterns: [{ protocol: 'https', hostname: 'cdn.example.com' }]
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' }
        ]
      }
    ];
  }
};

export default nextConfig;`,
      explain: [
        '<code>output: standalone</code> membuat folder build berisi <code>server.js</code> plus dependensi yang benar-benar dipakai — inilah yang membuat image Docker jauh kecil dan container cepat menyala.',
        '<code>remotePatterns</code> membatasi asal gambar yang boleh diproses <code>next/image</code>; tanpa ini, domain asing bisa memakai resource server-mu sebagai proxy gambar.',
        '<code>headers()</code> dipasang sekali di konfigurasi dan berlaku untuk seluruh route — lebih ringkas daripada menambah header satu per satu di Nginx maupun di tiap halaman.',
        'Catatan versi: opsi <code>headers</code>, <code>redirects</code>, dan <code>rewrites</code> berlaku saat build; perubahan konfigurasi menuntut build ulang, bukan sekadar menyimpan berkas.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Tiga jalur berdiri: Vercel, Docker di VPS, atau static export</h3><table><thead><tr><th>Jalur</th><th>Paling cocok untuk</th><th>Kelebihan</th><th>Yang kamu tanggung</th></tr></thead><tbody><tr><td><b>Vercel</b></td><td>Tim kecil, produk yang sering rilis</td><td>Zero-config, build cache, preview per pull request</td><td>Biaya di trafik tinggi; sebagian fitur terikat platform</td></tr><tr><td><b>Docker + VPS</b></td><td>Kendali penuh dan biaya tetap</td><td>Database sebelah aplikasi, bebas memilih wilayah data</td><td>Nginx, HTTPS, update, backup, dan monitoring jadi tugasmu</td></tr><tr><td><b>Static export</b></td><td>Situs yang sepenuhnya statis</td><td>Artefak HTML siap dihosting mana pun</td><td>Tanpa SSR per request, tanpa Route Handler dinamis</td></tr></tbody></table><p>Di belakang ketiganya ada dua lapis yang sama: <b>DNS</b> mengarahkan nama domain ke alamat yang tepat (record A atau CNAME), dan <b>CDN</b> menyajikan aset statis dari server terdekat kepada pengguna. HTTPS bukan pilihan lagi — Let’s Encrypt maupun platform memberi sertifikat gratis; yang penting aplikasimu tidak pernah melayani trafik polos.</p>'
    },
    {
      type: 'example',
      title: 'Dockerfile multi-stage dan docker-compose dengan health check',
      lang: 'text',
      output: false,
      code: `# Dockerfile — tiga tahap: dependensi, build, lalu runtime minimal
FROM node:24-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM node:24-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

FROM node:24-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
RUN addgroup -S nodejs && adduser -S nextjs -G nodejs
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
USER nextjs
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s CMD wget -qO- http://127.0.0.1:3000/api/health || exit 1
CMD ["node", "server.js"]

# docker-compose.yml — aplikasi menunggu database benar-benar siap
services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: postgresql://karyawan:rahasia@db:5432/karyawan
      SESSION_SECRET: ganti-dengan-string-acak-panjang
    depends_on:
      db:
        condition: service_healthy
    restart: unless-stopped
  db:
    image: postgres:17-alpine
    environment:
      POSTGRES_USER: karyawan
      POSTGRES_PASSWORD: rahasia
      POSTGRES_DB: karyawan
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U karyawan"]
      interval: 10s
      timeout: 5s
      retries: 5
volumes:
  pgdata:`,
      explain: [
        'Multi-stage build memisahkan tahap berat (npm ci, next build) dari tahap runtime: hanya <code>.next/standalone</code>, <code>public</code>, dan node_modules minimal yang ikut ke image akhir sehingga ukurannya turun drastis.',
        '<code>USER nextjs</code> menjalankan proses tanpa hak root — bila ada celah keamanan di aplikasi, dampaknya jauh lebih terbatas.',
        '<code>HEALTHCHECK</code> membuat Docker sendiri menandai container sebagai sehat atau sakit; komponen orchestrator bisa memakai tanda ini untuk menahan trafik atau me-restart proses.',
        'Di compose, <code>depends_on</code> dengan <code>service_healthy</code> menunggu <code>pg_isready</code> menjawab — tanpa ini, aplikasi sering gagal start karena database belum siap saat container pertama menyala.'
      ]
    },
    {
      type: 'example',
      title: 'CI/CD GitHub Actions: uji dulu, deploy kalau hijau, rollback kalau gagal',
      lang: 'yaml',
      output: false,
      code: `# .github/workflows/deploy.yml
name: CI/CD
on:
  push:
    branches: [main]

jobs:
  verify:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      - run: npm run lint
      - run: npm test -- --run
      - run: npm run build

  deploy:
    needs: verify
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Build & push image
        env:
          IMAGE: ghcr.io/kantor/karyawan
        run: |
          SHORT_SHA=$(echo "$GITHUB_SHA" | cut -c1-7)
          docker build -t "$IMAGE:$SHORT_SHA" .
          docker push "$IMAGE:$SHORT_SHA"
      - name: Tarik & jalankan di VPS
        env:
          IMAGE: ghcr.io/kantor/karyawan
        run: |
          ssh ops@vps "docker pull $IMAGE:$SHORT_SHA"
          ssh ops@vps "./deploy.sh $SHORT_SHA"
      - name: Health check, rollback bila gagal
        run: |
          for i in 1 2 3 4 5 6; do
            curl -fsS https://karyawan.example.com/api/health && exit 0
            sleep 5
          done
          echo "health check gagal - rollback ke versi sebelumnya"
          ssh ops@vps "./rollback.sh"
          exit 1`,
      explain: [
        'Job <code>deploy</code> memakai <code>needs: verify</code>, sehingga lint, test, dan build harus lulus lebih dulu — inilah "gerbang" yang membuat kode rusak tidak pernah sampai ke server.',
        'Setiap image ber-tag git SHA pendek, bukan hanya <code>latest</code>: rollback cukup menarik tag lama, dan kamu selalu tahu versi mana yang sedang melayani pengguna.',
        'Health check mencoba berulang selama setengah menit karena container butuh waktu menyala; bila tetap gagal, <code>rollback.sh</code> memasang kembali container sebelumnya lalu <code>exit 1</code> menandai run merah di riwayat GitHub.',
        'Rahasia (token Docker, kunci SSH) disimpan sebagai GitHub Secrets — tidak pernah muncul di log maupun di berkas workflow.'
      ]
    },
    {
      type: 'example',
      title: 'Nginx reverse proxy: HTTPS, cache aset Next.js, dan penerusan trafik',
      lang: 'text',
      output: false,
      code: `# /etc/nginx/conf.d/karyawan.conf
server {
    listen 80;
    server_name karyawan.example.com;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    server_name karyawan.example.com;

    ssl_certificate     /etc/letsencrypt/live/karyawan.example.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/karyawan.example.com/privkey.pem;

    # aset ber-hash boleh disimpan lama oleh CDN & browser
    location /_next/static/ {
        alias /var/www/karyawan/.next/static/;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    location /api/health {
        proxy_pass http://127.0.0.1:3000;
    }

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}`,
      explain: [
        'Blok pertama memaksa seluruh trafik polos naik ke HTTPS — tanpa pengalihan ini, sertifikat yang sudah dipasang sia-sia karena pengguna masih bisa terhubung lewat jalur tidak terenkripsi.',
        '<code>proxy_set_header X-Forwarded-Proto</code> memberi tahu Next.js bahwa permukaan aslinya HTTPS; tanpanya, cookie bertanda Secure dan URL kanonik bisa salah hitung.',
        'Folder <code>/_next/static</code> berisi berkas ber-hash: satu byte berubah berarti nama berkasnya berubah, sehingga <code>immutable</code> aman dan browser tidak perlu mengecek ulang selama setahun.',
        'Nginx tetap berdiri di depan walaupun aplikasi di-restart: pengguna hanya merasakan jeda singkat, bukan halaman error — inilah gunanya reverse proxy.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: pipeline deploy bertahap dengan rollback',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  h3 { margin: 0 0 8px; font-size: 14px; }
  h4 { margin: 0 0 6px; font-size: 11.5px; color: #64748b; text-transform: uppercase; letter-spacing: .04em; }
  .wrap { display: flex; gap: 10px; align-items: flex-start; }
  .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px; }
  .left { flex: 1.4; }
  .right { flex: 1; }
  .ctl { display: flex; gap: 6px; margin-bottom: 10px; flex-wrap: wrap; align-items: center; }
  .btn { padding: 8px 12px; border: 0; border-radius: 6px; background: #2563eb; color: #fff; font-weight: 700; cursor: pointer; font-size: 12px; }
  .btn:disabled { opacity: .45; cursor: not-allowed; }
  .btn.ghost { background: #fff; border: 1px solid #cbd5e1; color: #334155; }
  .ctl label { font-size: 11.5px; color: #475569; display: flex; align-items: center; gap: 5px; }
  .ctl select { font-size: 12px; padding: 5px 6px; border: 1px solid #cbd5e1; border-radius: 6px; background: #fff; }
  .stage { display: flex; align-items: center; gap: 9px; border: 1px solid #e2e8f0; border-radius: 6px;
           padding: 8px 10px; margin-bottom: 6px; background: #f8fafc; }
  .stage .no { width: 20px; height: 20px; border-radius: 50%; background: #e2e8f0; color: #475569;
               font-size: 11px; font-weight: 700; display: flex; align-items: center; justify-content: center; flex: none; }
  .stage .nm { flex: 1; font-size: 12.5px; }
  .stage .nm small { display: block; color: #64748b; font-size: 11px; }
  .stage .st { font-size: 11px; font-weight: 700; color: #64748b; }
  .stage.run { border-color: #2563eb; background: #eff6ff; }
  .stage.run .no { background: #2563eb; color: #fff; }
  .stage.ok { border-color: #22c55e; background: #f0fdf4; }
  .stage.ok .no { background: #22c55e; color: #fff; }
  .stage.ok .st { color: #15803d; }
  .stage.bad { border-color: #ef4444; background: #fef2f2; }
  .stage.bad .no { background: #ef4444; color: #fff; }
  .stage.bad .st { color: #b91c1c; }
  .stage.skip { opacity: .55; }
  .rel { display: flex; gap: 8px; margin-bottom: 8px; }
  .rel div { flex: 1; border: 1px solid #e2e8f0; border-radius: 6px; padding: 7px 8px; font-size: 11.5px; background: #f8fafc; }
  .rel div span { color: #64748b; }
  .rel b { display: block; font-size: 13px; margin-top: 2px; }
  .rel .hot { border-color: #22c55e; background: #f0fdf4; }
  .log { background: #0f172a; color: #94a3b8; border-radius: 6px; padding: 8px; min-height: 150px;
         font-family: monospace; font-size: 11.5px; max-height: 200px; overflow: auto; }
  .log div { padding: 1px 0; }
  .log b { color: #4ade80; }
  .log s { color: #f87171; text-decoration: none; }
  .log i { color: #facc15; font-style: normal; }
  .note { margin-top: 8px; font-size: 11.5px; color: #475569; background: #f1f5f9;
          border: 1px dashed #cbd5e1; border-radius: 6px; padding: 7px 8px; }
</style>
</head>
<body>
<h3>Simulasi pipeline deploy: build → test → docker → deploy → health check</h3>
<div class="wrap">
  <div class="card left">
    <div class="ctl">
      <button class="btn" id="btnNext">▶ Jalankan tahap berikutnya</button>
      <button class="btn ghost" id="btnRoll" disabled>↺ Rollback</button>
      <button class="btn ghost" id="btnReset">⟲ Reset</button>
      <label>Gagal di tahap:
        <select id="failAt">
          <option value="0">tidak ada</option>
          <option value="3">Build</option>
          <option value="4">Test</option>
          <option value="5">Docker</option>
          <option value="6">Deploy</option>
          <option value="7">Health check</option>
        </select>
      </label>
    </div>
    <div id="stages"></div>
  </div>
  <div class="card right">
    <h4>Release</h4>
    <div class="rel">
      <div class="hot" id="relLive"><span>Live di produksi</span><b id="liveVer">v1.4.3</b></div>
      <div id="relCand"><span>Kandidat (branch main)</span><b id="candVer">v1.4.4</b></div>
    </div>
    <h4>Log CI/CD</h4>
    <div class="log" id="log"></div>
    <div class="note" id="note">Pilih tahap kegagalan (atau biarkan tidak ada), lalu jalankan pipeline tahap demi tahap.</div>
  </div>
</div>
<script>
  var STAGES = [
    { n: 'Checkout & install', d: 'npm ci — dependensi terkunci' },
    { n: 'Lint & type check', d: 'eslint + tsc' },
    { n: 'Build', d: 'next build — optimasi & prerender' },
    { n: 'Test', d: 'vitest + playwright' },
    { n: 'Docker build', d: 'multi-stage → image v1.4.4' },
    { n: 'Deploy', d: 'tarik image & ganti container' },
    { n: 'Health check', d: 'GET /api/health — 6 percobaan' }
  ];
  var idx = 0, running = false, done = false, live = 'v1.4.3';
  var sts = ['wait', 'wait', 'wait', 'wait', 'wait', 'wait', 'wait'];
  var LABEL = { wait: 'menunggu', run: 'berjalan', ok: 'lulus', bad: 'GAGAL', skip: 'dilewati' };
  var logEl = document.getElementById('log');
  var noteEl = document.getElementById('note');
  var btnNext = document.getElementById('btnNext');
  var btnRoll = document.getElementById('btnRoll');

  function line(html) {
    var d = document.createElement('div');
    d.innerHTML = html;
    logEl.appendChild(d);
    logEl.scrollTop = logEl.scrollHeight;
  }
  function delay(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function note(msg) { noteEl.textContent = msg; }

  function render() {
    var box = document.getElementById('stages');
    box.innerHTML = '';
    for (var i = 0; i < STAGES.length; i++) {
      var s = STAGES[i];
      var el = document.createElement('div');
      el.className = 'stage ' + sts[i];
      el.innerHTML = '<span class="no">' + (i + 1) + '</span>' +
        '<span class="nm">' + s.n + '<small>' + s.d + '</small></span>' +
        '<span class="st">' + LABEL[sts[i]] + '</span>';
      box.appendChild(el);
    }
    document.getElementById('liveVer').textContent = live;
    document.getElementById('candVer').textContent =
      (done && live === 'v1.4.3') ? 'v1.4.4 (dibuang)' : 'v1.4.4';
    btnRoll.disabled = live !== 'v1.4.4';
    btnNext.disabled = running || done;
  }

  async function runNext() {
    if (running || done || idx >= STAGES.length) return;
    running = true;
    var i = idx;
    sts[i] = 'run';
    render();
    line('› ' + STAGES[i].n + ' ...');
    await delay(500);

    var failAt = parseInt(document.getElementById('failAt').value, 10);
    if (failAt === i + 1) {
      sts[i] = 'bad';
      if (i + 1 === 7) {
        line('<s>✗ health check gagal — container v1.4.4 tidak melayani</s>');
        line('<i>rollback otomatis: v1.4.3 dipasang kembali (8 detik)</i>');
        note('Health check menolak versi baru; produksi tetap di v1.4.3. Tag v1.4.4 disimpan untuk diperbaiki.');
      } else {
        for (var j = i + 1; j < STAGES.length; j++) sts[j] = 'skip';
        line('<s>✗ ' + STAGES[i].n + ' gagal — pipeline berhenti</s>');
        line('<i>release tetap ' + live + ' karena deploy belum pernah dijalankan</i>');
        note('Deploy dibatalkan sebelum mengganti container; pengguna tidak merasakan apa pun. Perbaiki lalu jalankan ulang.');
      }
      done = true;
      running = false;
      render();
      return;
    }

    sts[i] = 'ok';
    idx = i + 1;
    line('<b>✓ ' + STAGES[i].n + ' lulus</b> (' + (220 + i * 130) + 'ms)');
    if (idx >= STAGES.length) {
      live = 'v1.4.4';
      done = true;
      line('<b>deploy sukses — live sekarang v1.4.4</b>');
      note('Semua tahap hijau. Tekan Rollback bila ada laporan masalah dari pengguna.');
    }
    running = false;
    render();
  }

  function rollback() {
    if (live !== 'v1.4.4') return;
    live = 'v1.4.3';
    line('<i>rollback manual: container v1.4.3 dipasang kembali — selesai dalam 8 detik</i>');
    note('Versi sebelumnya kembali melayani; tag v1.4.4 tetap tersimpan agar bisa diperbaiki dan dinaikkan lagi.');
    render();
  }

  function reset() {
    idx = 0; running = false; done = false; live = 'v1.4.3';
    sts = ['wait', 'wait', 'wait', 'wait', 'wait', 'wait', 'wait'];
    logEl.innerHTML = '';
    line('<i>pipeline siap — versi live v1.4.3</i>');
    note('Pilih tahap kegagalan (atau biarkan tidak ada), lalu jalankan pipeline tahap demi tahap.');
    render();
  }

  btnNext.onclick = runNext;
  btnRoll.onclick = rollback;
  document.getElementById('btnReset').onclick = reset;
  reset();
</script>
</body>
</html>`,
      hint: 'Jalankan seluruh tahap tanpa kegagalan sampai live naik ke v1.4.4, lalu tekan Rollback. Setelah itu ulangi dengan memilih kegagalan di tahap Docker atau Health check untuk melihat bedanya pipeline berhenti sebelum deploy vs rollback otomatis.'
    },
    {
      type: 'tip',
      title: 'Urutan aman untuk deployment pertama',
      text: '<ol><li><b>Build di lokal dulu.</b> <code>npm run build</code> adalah gerbang termurah — error tipe dan lint sebaiknya ketemu di laptopmu, bukan di server.</li><li><b>Buat endpoint <code>/api/health</code> sejak awal</b> dan pakai alamat yang sama di Docker, CI, dan Nginx supaya satu definisi &quot;sehat&quot; untuk semuanya.</li><li><b>Pisahkan environment dan dokumentasikan variabelnya</b> di README; deployment baru seharusnya tidak perlu menebak-nebak.</li><li><b>Beri tag unik pada setiap build</b> (git SHA) supaya rollback cukup menunjuk versi lama.</li><li><b>Deploy pertama ke environment preview</b>, nyalakan trafik utama hanya setelah health check hijau, dan simpan langkah rollback di satu berkas — panik bukan waktu yang tepat untuk membaca dokumentasi.</li></ol>'
    },
    {
      type: 'warn',
      title: 'Kesalahan umum saat naik ke produksi',
      text: '<ul><li><b>Menjalankan <code>next dev</code> di server</b> atau lupa build ulang sehingga <code>next start</code> memakai hasil build basi — performa dan bug jadi sulit diprediksi.</li><li><b>Menaruh rahasia di variabel <code>NEXT_PUBLIC_</code></b> atau meng-commit <code>.env.local</code>. Sekali bocor di riwayat Git, kunci harus dianggap rusak dan diganti.</li><li><b>Image Docker tanpa multi-stage dan standalone</b>: seluruh node_modules serta source ikut terbawa, hasilnya ratusan MB dan setiap update menjadi lambat.</li><li><b>Deploy tanpa health check</b> — proses bisa mati diam-diam dan kamu baru tahu dari keluhan pengguna.</li><li><b>Meng-upgrade dependensi besar bersamaan dengan deploy.</b> Ubah satu hal dalam satu deploy agar penyebab kegagalan mudah ditemukan dan revert cepat.</li><li><b>CDN meng-cache HTML lama.</b> Aset di <code>/_next/static</code> boleh di-cache panjang (immutable), tetapi HTML harus selalu segar.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['Production build', 'Hasil <code>next build</code>: aplikasi yang sudah dikompilasi ulang, dioptimasi, dan siap dijalankan <code>next start</code> — bukan lagi kode mentah.'],
        ['Environment variable', 'Pasangan kunci-nilai yang dibaca lewat <code>process.env</code>; di produksi dipisah per environment dan tidak ikut repository.'],
        ['NEXT_PUBLIC_', 'Awalan yang membuat variabel ikut ter-bundle ke browser — hanya untuk hal yang memang boleh diketahui publik.'],
        ['Standalone output', 'Mode <code>output: standalone</code> yang menghasilkan folder build berisi server.js mandiri beserta dependensi yang benar-benar dipakai.'],
        ['Docker image &amp; container', 'Image adalah cetak biru hasil build; container adalah proses berjalan dari image tersebut di server.'],
        ['Reverse proxy', 'Server seperti Nginx yang menerima trafik publik lalu meneruskannya ke aplikasi di belakangnya — tempat HTTPS, cache, dan routing diatur.'],
        ['CI/CD', 'Alur otomatis: perubahan di Git memicu lint, test, build, dan deploy tanpa perintah manual.'],
        ['Rollback', 'Mengembalikan produksi ke versi sebelumnya; paling mudah bila setiap build menghasilkan tag unik yang masih tersimpan.'],
        ['Health check', 'Endpoint sederhana seperti <code>/api/health</code> yang dipanggil CI atau platform untuk memastikan aplikasi benar-benar hidup.'],
        ['CDN', 'Jaringan server terdistribusi yang menyajikan aset statis dari lokasi terdekat kepada pengguna.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Jalankan <code>npm run build</code> di proyekmu, baca ringkasan route (simbol ○ dan ƒ), lalu sengaja buat satu kesalahan tipe dan amati pesan kegagalannya sampai build kembali hijau.</li><li>Tulis daftar seluruh environment variables proyekmu dalam dua kolom — server-only dan <code>NEXT_PUBLIC_</code> — lalu pastikan tidak ada rahasia di kolom publik.</li><li>Buat Dockerfile multi-stage dengan <code>output: standalone</code>, build image-nya, jalankan container-nya, dan buktikan health check-nya menjawab 200.</li><li>Susun workflow GitHub Actions (lint → test → build → deploy) lengkap dengan langkah rollback, lalu uji alur gagalnya dengan health check yang dimatikan; <b>Checkpoint:</b> kamu bisa membawa aplikasi Next.js dari laptop ke produksi secara utuh — build bersih, rahasia aman, HTTPS aktif, dan rollback yang bisa kamu jalankan dalam hitungan menit.</li></ol>'
    }
  ],
  recap: [
    '<b>Development dan produksi berbeda aturan</b>: <code>next dev</code> untuk iterasi, <code>next build</code> + <code>next start</code> untuk tayang; build adalah gerbang yang menangkap error tipe dan lint sebelum pengguna.',
    'Environment variables dipisah: <b>rahasia hanya hidup di server</b>, sedangkan apa pun yang diawali <code>NEXT_PUBLIC_</code> ikut ke browser dan harus dianggap publik.',
    'Tiga jalur berdiri — <b>Vercel, Docker + VPS dengan Nginx, atau static export</b> — berbagi konsep yang sama: image dan container, reverse proxy, HTTPS, DNS, serta CDN.',
    '<b>CI/CD, health check, dan rollback</b> menjadikan deploy kejadian rutin yang aman: setiap build ber-tag unik, kegagalan mengembalikan versi sebelumnya.'
  ]
});
