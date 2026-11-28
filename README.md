# Belajar Koding — Aplikasi Web Tutorial Interaktif

Aplikasi tutorial pemrograman interaktif berbahasa Indonesia. Topik pertama: **HTML**.
Berbasis **web statis** — semua library tersimpan lokal, tanpa server backend.

## Fitur (sesuai info.md)

<<<<<<< HEAD
<<<<<<< HEAD
- ✅ Materi multiple tutorial: **HTML (13 pelajaran)**, **CSS (18 pelajaran)**, **JavaScript (21 pelajaran)**, **TypeScript (26 pelajaran)**, **HTTP (19 pelajaran)**, **Dasar RESTful API (15 pelajaran)**, **Git & GitHub (15 pelajaran)**, **SQL (16 pelajaran)**, **React JS (19 pelajaran)**, **Contoh Project React JS (8 pelajaran)**, **React Native (20 pelajaran)**, **Next.js (25 pelajaran)**, **Go / Golang (43 pelajaran)**, **Go Web Examples (13 pelajaran)**, **Go REST API (10 pelajaran)**, **Contoh Project Go GUI (10 pelajaran)**, **Docker (12 pelajaran)**, **Lucee CFML (20 pelajaran)**, **Framework MVC Lucee CFML (6 pelajaran)**, **Kubernetes dengan Podman (14 pelajaran)**, **Jenkins (16 pelajaran)**, **RabbitMQ (20 pelajaran)**, **Apache Kafka (25 pelajaran)**, **Grafana k6 (17 pelajaran)**, **Microservices dengan Go (16 pelajaran)**, **Redis (16 pelajaran)**, **Contoh Fullstack Microservices (12 pelajaran)**, **Micro-Frontend React (20 pelajaran)**, **GraphQL (14 pelajaran)**, **Contoh Project GraphQL Go (6 pelajaran)**, dan **HAProxy (13 pelajaran)**, dan **Elasticsearch (14 pelajaran)**, dan **Vue.js (27 pelajaran)**
=======
- ✅ Materi multiple tutorial: **HTML (13 pelajaran)**, **CSS (18 pelajaran)**, **JavaScript (21 pelajaran)**, **TypeScript (26 pelajaran)**, **HTTP (19 pelajaran)**, **Git & GitHub (15 pelajaran)**, **SQL (16 pelajaran)**, **React JS (19 pelajaran)**, **Contoh Project React JS (8 pelajaran)**, **Go / Golang (43 pelajaran)**, **Go Web Examples (13 pelajaran)**, **Go REST API (10 pelajaran)**, **Contoh Project Go GUI (10 pelajaran)**, **Docker (12 pelajaran)**, **Lucee CFML (20 pelajaran)**, **Framework MVC Lucee CFML (6 pelajaran)**, **Kubernetes dengan Podman (14 pelajaran)**, **Jenkins (16 pelajaran)**, **RabbitMQ (20 pelajaran)**, **Grafana k6 (17 pelajaran)**, **Microservices dengan Go (16 pelajaran)**, **Redis (16 pelajaran)**, **Contoh Fullstack Microservices (12 pelajaran)**, **Micro-Frontend React (20 pelajaran)**, **Next.js (32 pelajaran)**, dan **Svelte (15 pelajaran)**
>>>>>>> origin/main
=======
- ✅ Materi multiple tutorial: **HTML (13 pelajaran)**, **CSS (18 pelajaran)**, **JavaScript (21 pelajaran)**, **TypeScript (26 pelajaran)**, **HTTP (19 pelajaran)**, **Dasar RESTful API (15 pelajaran)**, **Git & GitHub (15 pelajaran)**, **SQL (16 pelajaran)**, **React JS (19 pelajaran)**, **Contoh Project React JS (8 pelajaran)**, **React Native (20 pelajaran)**, **Next.js (25 pelajaran)**, **Go / Golang (43 pelajaran)**, **Go Web Examples (13 pelajaran)**, **Go REST API (10 pelajaran)**, **Contoh Project Go GUI (10 pelajaran)**, **Docker (12 pelajaran)**, **Lucee CFML (20 pelajaran)**, **Framework MVC Lucee CFML (6 pelajaran)**, **Kubernetes dengan Podman (14 pelajaran)**, **Jenkins (16 pelajaran)**, **RabbitMQ (20 pelajaran)**, **Apache Kafka (25 pelajaran)**, **Grafana k6 (17 pelajaran)**, **Microservices dengan Go (16 pelajaran)**, **Redis (16 pelajaran)**, **Contoh Fullstack Microservices (12 pelajaran)**, **Micro-Frontend React (20 pelajaran)**, **GraphQL (14 pelajaran)**, **Contoh Project GraphQL Go (6 pelajaran)**, dan **HAProxy (13 pelajaran)**, dan **Elasticsearch (14 pelajaran)**, dan **Vue.js (27 pelajaran)**
>>>>>>> d84cfff (feat: add comprehensive Next.js and Vue.js tutorials and roadmaps)
- ✅ **Laboratorium HTTP lokal** tanpa dependensi (`examples/http-lab/`) untuk mencoba method, status code, header, cookie, cache, CORS, rate limit, HTTPS, dan reverse proxy
- ✅ Subjudul/pelajaran di sidebar per materi
- ✅ Penjelasan Bahasa Indonesia yang sederhana
- ✅ Contoh kode dengan pewarnaan syntax (highlight.js, termasuk grammar khusus **CFML** buatan sendiri di `js/hljs-cfml.js`)
- ✅ **Pratinjau hasil langsung** untuk setiap contoh + editor latihan interaktif
- ✅ Contoh CSS bisa menampilkan **hanya kode CSS** di panel, sementara pratinjau memakai dokumen HTML lengkap (penanda `__CODE__`)
- ✅ Playground untuk bereksperimen bebas (HTML / HTML+CSS / HTML+CSS+JS)
- ✅ Autocomplete di playground & editor "Coba sendiri" (tag HTML, atribut, properti CSS, keyword & cuplikan JS)
- ✅ Auto-close tag, kurung, dan tanda kutip
- ✅ Auto-indent: Enter membuka blok (tag/kurung) dan meneruskan indentasi
- ✅ Tab / Shift+Tab di editor: indentasi & unindentasi baris atau blok yang dipilih (playground & "Coba sendiri")
- ✅ Playground & editor "Coba sendiri": pewarnaan kode, nomor baris, garis bantu indentasi, dan mode layar penuh (⛶, Esc untuk keluar)
- ✅ Kuis di akhir materi — soal & urutan jawaban **berubah setiap hari**, soal yang masih salah **muncul lagi** di ujian berikutnya
- ✅ Login & riwayat belajar tersimpan (akun lokal di SQLite)
- ✅ Materi bertahap: pelajaran terbuka setelah pelajaran sebelumnya selesai
- ✅ Bisa dijalankan langsung sebagai web statis (GitHub Pages) atau dengan server lokal

## Cara menjalankan

### Cara 1 — Paling mudah (tanpa server)
Buka file `index.html` di browser mana pun (Chrome/Firefox/Edge/Safari terbaru), atau di macOS cukup **double-click** `start.command`.

### Cara 2 — Server lokal (opsional)
```bash
node server.js
# lalu buka http://localhost:8123
```
Di macOS, double-click `start-server.command`. Butuh Node.js versi apa pun (16+).

## Struktur folder

```
├── index.html            # aplikasi utama
├── css/                  # gaya + tema highlight.js
├── js/                   # logika aplikasi (db, auth, kuis, router, dll)
├── content/html/         # materi tutorial HTML (Bahasa Indonesia)
├── content/css/          # materi tutorial CSS (Bahasa Indonesia)
├── content/js/           # materi tutorial JavaScript (Bahasa Indonesia)
├── content/typescript/   # materi tutorial TypeScript (Bahasa Indonesia)
├── content/http/         # materi tutorial HTTP (Bahasa Indonesia)
├── content/restfulapi/   # materi tutorial Dasar RESTful API (Bahasa Indonesia)
├── examples/http-lab/    # laboratorium HTTP lokal: server, proxy, tes, dan kumpulan request
├── content/git/          # materi tutorial Git & GitHub (Bahasa Indonesia)
├── content/sql/          # materi tutorial SQL (Bahasa Indonesia)
├── content/react/        # materi tutorial React JS (Bahasa Indonesia)
├── content/reactproject/ # materi tutorial Contoh Project React JS (Bahasa Indonesia)
<<<<<<< HEAD
├── content/react-native/ # materi tutorial React Native + proyek Kantong (20 pelajaran)
├── content/nextjs/      # materi tutorial Next.js dari 0 sampai Mahir (Bahasa Indonesia)
├── content/vuejs/       # materi tutorial Vue.js dari 0 sampai Mahir (Bahasa Indonesia)
<<<<<<< HEAD
=======
├── content/nextjs/       # materi tutorial Next.js App Router — 0 sampai mahir (Bahasa Indonesia)
├── content/svelte/       # materi tutorial Svelte 5 — 0 sampai mahir (Bahasa Indonesia)
>>>>>>> origin/main
=======
>>>>>>> d84cfff (feat: add comprehensive Next.js and Vue.js tutorials and roadmaps)
├── content/go/           # materi tutorial Go / Golang (Bahasa Indonesia)
├── content/goweb/        # materi tutorial Go Web Examples (Bahasa Indonesia)
├── content/gorestapi/    # materi tutorial Go REST API (Bahasa Indonesia)
├── examples/go-restapi/  # contoh proyek Go REST API nyata (dari materi gorestapi)
├── content/gogui/        # materi tutorial Contoh Project Go GUI (Bahasa Indonesia)
├── examples/go-todo-app/ # contoh proyek desktop Go + Fyne + database bebas (dari materi gogui)
├── content/gographql/    # materi tutorial Contoh Project GraphQL Go (Bahasa Indonesia)
├── examples/react-project/ # contoh proyek React nyata (dari materi reactproject)
├── examples/cfml-mvc-framework/  # contoh proyek framework MVC (dari materi luceemvc)
├── examples/graphql-go-blog/ # contoh proyek nyata server GraphQL + Go: GQLGen + GORM + MariaDB (dari materi gographql)
├── content/docker/       # materi tutorial Docker (Bahasa Indonesia)
├── content/kubernetes/   # materi tutorial Kubernetes dengan Podman (Bahasa Indonesia)
├── content/jenkins/      # materi tutorial Jenkins CI/CD (Bahasa Indonesia)
├── content/rabbitmq/     # materi tutorial RabbitMQ Message Broker (Bahasa Indonesia)
├── content/apache-kafka/ # materi tutorial Apache Kafka Event Streaming (Bahasa Indonesia)
├── content/nginx/       # materi tutorial Nginx Web Server & Gateway (Bahasa Indonesia)
├── content/apache/      # materi tutorial Apache HTTP Server dari 0 sampai Mahir (Bahasa Indonesia)
├── content/haproxy/     # materi tutorial HAProxy Load Balancing & High Availability (Bahasa Indonesia)
├── content/elasticsearch/ # materi tutorial Elasticsearch dari 0 sampai Mahir (Bahasa Indonesia)
├── content/k6/           # materi tutorial Grafana k6 Performance Testing (Bahasa Indonesia)
├── content/microservice/ # materi tutorial Microservices dengan Go (Bahasa Indonesia)
├── content/fullstack/    # materi tutorial Contoh Fullstack Microservices (Bahasa Indonesia)
├── examples/fullstack-microservice/ # contoh proyek nyata TokoKita: MariaDB + 3 service Go + Redis + RabbitMQ + React/AntD (dari materi fullstack)
├── content/micro-frontend/ # materi tutorial Micro-Frontend React + TypeScript (20 pelajaran)
├── examples/micro-frontend-react/ # contoh utama TokoMicro React 18 + TypeScript: shell + 4 remote + manifest dinamis + CDN berversi (dari materi micro-frontend)
├── examples/micro-frontend/ # pembanding konsep tanpa bundler: shell + 3 remote + shared bus/store (lampiran materi micro-frontend)
├── examples/micro-frontend-techniques/ # lab iframe, Web Component, dan import map
├── examples/micro-frontend-webpack/ # lab Webpack 5 + varian Rspack
├── examples/micro-frontend-ssr/ # lab CSR vs SSR + hydration
├── content/lucee/        # materi tutorial Lucee CFML (Bahasa Indonesia)
├── content/luceemvc/     # materi tutorial Framework MVC Lucee CFML (Bahasa Indonesia)
├── content/graphql/      # materi tutorial GraphQL: Apollo Server + Prisma + MariaDB + Apollo Client (14 pelajaran)
├── assets/               # gambar & audio contoh, termasuk logo resmi tiap bahasa di assets/logos/
├── lib/                  # sql.js (SQLite/WASM) & highlight.js — lokal
├── server.js             # server lokal opsional (tanpa dependensi)
└── start*.command        # peluncur macOS
```

## Database (SQLite)

- Database memakai **SQLite** via `sql.js` (WebAssembly), tersimpan di IndexedDB browser.
- Preferensi & sesi login memakai `localStorage`/`sessionStorage`, dengan *fallback* ke memori
  bila browser memblokir storage pada `file://` — aplikasi tetap berfungsi di lingkungan mana pun.
- Di halaman **Profil** kamu bisa:
  - **Ekspor** database → mengunduh file `belajarkoding.sqlite` asli
  - **Impor** database → memulihkan progres di komputer lain
  - **Reset** → menghapus semua data
- Akun dibuat lokal di komputermu (tanpa server, privasi terjaga).

## Menambah tutorial baru (CSS, JavaScript, dst.)

1. Buat file pelajaran: `content/<nama>/<bagian>.js` dengan pola seperti `content/html/basics.js`
   (setiap pelajaran di-push ke `window.HTML_LESSONS`).
2. Buat soal kuis: set `window.HTML_QUIZ_POOL` (lihat `content/html/quiz-questions.js`).
3. Daftarkan di `js/content.js` (isi `lessons`, `quizPool`, opsional `refs`).
4. Tambahkan `<script>`-nya di `index.html` sebelum `js/content.js`.

### Contoh CSS dengan pratinjau

Bila kode contoh hanya berisi CSS, tulis `lang: 'css'` + `doc` (dokumen HTML lengkap
yang memuat penanda `__CODE__` di dalam `<style>`). Aplikasi menyuntikkan kode CSS
ke penanda itu untuk pratinjau — panel kode tetap menampilkan CSS saja:

```js
{
  type: 'example',
  title: 'Contoh flexbox',
  lang: 'css',
  output: true,
  code: `.row { display: flex; gap: 12px; }`,
  doc: `<!DOCTYPE html>
<html lang="id"><head><meta charset="UTF-8"><title>Flexbox</title>
<style>
__CODE__
</style></head>
<body><div class="row"><div>A</div><div>B</div></div></body></html>`,
  explain: ['…']
}
```

## Laboratorium HTTP

Materi HTTP dilengkapi laboratorium lokal tanpa dependensi. Jalankan dari folder utama proyek:

```bash
node examples/http-lab/server.js
# buka http://localhost:8787/
```

Perintah `curl` di setiap pelajaran bisa langsung dicoba. Untuk latihan proxy:

```bash
node examples/http-lab/proxy.js
curl -i http://localhost:8788/health
```

Jalankan pengujian laboratorium dengan:

```bash
node --test examples/http-lab/lab.test.js
```

Panduan lengkap endpoint, akun demo, HTTPS lokal, dan alur latihan ada di `examples/http-lab/README.md`. Laboratorium ini hanya untuk belajar di komputer sendiri dan **bukan** konfigurasi produksi.

## Referensi materi

- **HTML** — https://developer.mozilla.org/en-US/docs/Web/HTML · https://www.w3schools.com/Html/ · https://web.dev/learn/html/welcome
- **CSS** — https://developer.mozilla.org/en-US/docs/Web/CSS · https://www.w3schools.com/css/ · https://web.dev/learn/css/welcome
- **JavaScript** — https://javascript.info/ · https://developer.mozilla.org/en-US/docs/Web/JavaScript · https://www.javascripttutorial.net/ · https://www.w3schools.com/js/
- **HTTP** — https://developer.mozilla.org/en-US/docs/Web/HTTP · https://www.rfc-editor.org/rfc/rfc9110 · https://www.rfc-editor.org/rfc/rfc9111 · https://curl.se/docs/
- **Git & GitHub** — https://git-scm.com/book/id/v2 · https://www.w3schools.com/git/
- **SQL** — https://www.w3schools.com/sql/default.asp · https://www.sqltutorial.org/
- **React JS** — https://react.dev/learn · https://www.w3schools.com/react/default.asp · https://www.javascripttutorial.net/react-tutorial/
- **Contoh Project React JS** — https://react.dev/learn · https://ant.design/ · https://reactrouter.com/ · https://axios-http.com/docs/intro · https://github.com/typicode/json-server
<<<<<<< HEAD
- **React Native** — https://reactnative.dev/docs/getting-started · https://docs.expo.dev/ · https://docs.expo.dev/router/introduction/ · https://tanstack.com/query/latest · https://docs.swmansion.com/react-native-reanimated/ · https://maestro.mobile.dev/ · https://docs.expo.dev/build/introduction/
- **Next.js** — https://nextjs.org/docs · https://nextjs.org/learn · https://react.dev/ · https://github.com/vercel/next.js · https://vercel.com/docs
- **Vue.js** — https://vuejs.org/ · https://vuejs.org/tutorial/ · https://router.vuejs.org/ · https://pinia.vuejs.org/ · https://vite.dev/guide/ · https://test-utils.vuejs.org/
<<<<<<< HEAD
=======
- **Next.js** — https://nextjs.org/docs · https://nextjs.org/learn · https://react.dev/ · https://nextjs.org/docs/app/api-reference
- **Svelte** — https://svelte.dev/docs · https://svelte.dev/tutorial · https://svelte.dev/playground · https://svelte.dev/docs/svelte/what-are-runes
>>>>>>> origin/main
=======
>>>>>>> d84cfff (feat: add comprehensive Next.js and Vue.js tutorials and roadmaps)
- **Go / Golang** — https://www.gotutorial.org/ · https://go.dev/doc/tutorial/ · https://www.w3schools.com/go/index.php
- **Go Web Examples** — https://gowebexamples.com/
- **Go REST API** — https://pkg.go.dev/net/http · https://github.com/golang-jwt/jwt · https://github.com/go-sql-driver/mysql · https://mariadb.com/kb/en/documentation/
- **Contoh Project Go GUI** — https://fyne.io/ · https://docs.fyne.io/started/ · https://pkg.go.dev/fyne.io/fyne/v2
- **Docker** — https://www.freecodecamp.org/news/the-docker-handbook/ · https://docs.docker.com/get-started/ · https://docs.docker.com/reference/
- **Kubernetes** — https://kubernetes.io/docs/home/ · https://kubernetes.io/docs/tutorials/ · https://helm.sh/docs/
- **Jenkins** — https://www.jenkins.io/doc/ · https://www.jenkins.io/learn/tutorials/ · https://www.jenkins.io/doc/pipeline/reference/ · https://www.jenkins.io/projects/jcasc/
- **RabbitMQ** — https://www.rabbitmq.com/docs · https://www.rabbitmq.com/tutorials · https://www.rabbitmq.com/docs/management · https://www.rabbitmq.com/docs/clustering
- **Apache Kafka** — https://kafka.apache.org/documentation/ · https://kafka.apache.org/quickstart/ · https://kafka.apache.org/documentation/streams/ · https://hub.docker.com/r/apache/kafka
- **HAProxy** — https://www.haproxy.org/ · https://docs.haproxy.org/ · https://github.com/haproxy/haproxy · https://hub.docker.com/_/haproxy · https://www.keepalived.org/
- **Elasticsearch** — https://www.elastic.co/guide/en/elasticsearch/reference/current/index.html · https://www.elastic.co/docs/api/doc/elasticsearch · https://www.elastic.co/guide/en/elasticsearch/reference/current/query-dsl.html · https://www.elastic.co/guide/en/elasticsearch/reference/current/docker.html · https://docs.podman.io/
- **Grafana k6** — https://grafana.com/docs/k6/latest/ · https://grafana.com/docs/k6/latest/get-started/ · https://grafana.com/docs/k6/latest/javascript-api/ · https://grafana.com/docs/k6/latest/using-k6/scenarios/ · https://grafana.com/docs/grafana-cloud/testing/k6/
- **Microservices dengan Go** — https://martinfowler.com/articles/microservices.html · https://learn.microsoft.com/en-us/azure/architecture/guide/architecture-styles/microservices · https://12factor.net/ · https://go.dev/doc/ · https://opentelemetry.io/docs/
- **Contoh Fullstack Microservices** — https://martinfowler.com/articles/microservices.html · https://12factor.net/ · https://podman.io/docs · https://mariadb.com/kb/en/documentation/ · https://go.dev/doc/ · https://redis.io/docs/latest/ · https://www.rabbitmq.com/docs · https://react.dev/ · https://ant.design/docs/react/introduce · https://vite.dev/guide/
- **Lucee CFML** — https://docs.lucee.org/index.html · https://rorylaitila.gitbooks.io/lucee/content/ · https://commandbox.ortusbooks.com/
- **Framework MVC (Lucee CFML)** — https://github.com/pojokcodeid/cfml-mvc-framework · https://commandbox.ortusbooks.com/ · https://docs.lucee.org/index.html
- **GraphQL** — https://graphql.org/ · https://www.apollographql.com/docs/ · https://www.prisma.io/docs/ · https://odyssey.apollographql.com/ · https://the-guild.dev/graphql/codegen
- **Contoh Project GraphQL Go** — https://gqlgen.com/ · https://gorm.io/docs/ · https://graphql.org/ · https://mariadb.com/kb/en/documentation/

(Rujukan lengkap juga tampil di halaman tiap tutorial, di bagian "📖 Rujukan".)

## Lisensi library
- [sql.js](https://sql.js.org) — MIT
- [highlight.js](https://highlightjs.org) — BSD-3-Clause