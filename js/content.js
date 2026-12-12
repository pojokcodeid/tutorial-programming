/* ============================================================
   content.js — registry semua tutorial
   Tutorial baru cukup ditambahkan di sini + file pelajarannya.
   ============================================================ */
'use strict';

const CONTENT = (() => {

  const t = {
    uml: {
      id: 'uml',
      title: 'UML',
      tagline: 'Merancang Sistem dengan Diagram',
      icon: 'assets/logos/uml.svg',
      color: '#7C3AED',
      desc: 'Belajar Unified Modeling Language dari nol hingga lanjutan: analisis & desain OO, 14 diagram UML 2.0 (struktural & perilaku), lengkap dengan contoh dan studi kasus nyata.',
      status: 'ready',
      sequential: true,
      lessons: (window.UML_LESSONS || []).slice(),
      quizPool: (window.UML_QUIZ_POOL || []).slice(),
      refs: [
        { label: 'Introduction to UML — Starter Tutorials', url: 'https://www.startertutorials.com/uml/introduction-to-uml.html' },
        { label: 'Wikipedia — Unified Modeling Language', url: 'https://en.wikipedia.org/wiki/Unified_Modeling_Language' },
        { label: 'freeCodeCamp — UML Diagrams Full Course', url: 'https://www.freecodecamp.org/news/uml-diagrams-full-course/' },
        { label: 'TutorialsPoint — UML', url: 'https://www.tutorialspoint.com/uml/index.htm' }
      ]
    },

    html: {
      id: 'html',
      title: 'HTML',
      tagline: 'Bahasa Markah untuk Web',
      icon: 'assets/logos/html.svg',
      color: '#E34F26',
      desc: 'Mulai dari nol: pahami cara menyusun struktur halaman web dengan HTML. Cocok untuk pemula total.',
      status: 'ready',
      sequential: true,
      lessons: (window.HTML_LESSONS || []).slice(),
      quizPool: (window.HTML_QUIZ_POOL || []).slice(),
      refs: [
        { label: 'MDN Web Docs — HTML', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML' },
        { label: 'W3Schools — HTML', url: 'https://www.w3schools.com/Html/' },
        { label: 'web.dev — Belajar HTML', url: 'https://web.dev/learn/html/welcome' }
      ]
    },

    css: {
      id: 'css',
      title: 'CSS',
      tagline: 'Menghias Halaman Web',
      icon: 'assets/logos/css.svg',
      color: '#1572B6',
      desc: 'Belajar mempercantik halaman HTML: warna, tata letak, dan desain responsif.',
      status: 'ready',
      sequential: true,
      lessons: (window.CSS_LESSONS || []).slice(),
      quizPool: (window.CSS_QUIZ_POOL || []).slice(),
      refs: [
        { label: 'MDN Web Docs — CSS', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS' },
        { label: 'W3Schools — CSS', url: 'https://www.w3schools.com/css/' },
        { label: 'web.dev — Belajar CSS', url: 'https://web.dev/learn/css/welcome' }
      ]
    },

    javascript: {
      id: 'javascript',
      title: 'JavaScript',
      tagline: 'Memberi Interaksi ke Halaman',
      icon: 'assets/logos/javascript.svg',
      color: '#F7DF1E',
      desc: 'Bahasa pemrograman untuk membuat halaman web menjadi hidup dan interaktif.',
      status: 'ready',
      sequential: true,
      lessons: (window.JS_LESSONS || []).slice(),
      quizPool: (window.JS_QUIZ_POOL || []).slice(),
      refs: [
        { label: 'JavaScript.info — Tutorial', url: 'https://javascript.info/' },
        { label: 'MDN Web Docs — JavaScript', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript' },
        { label: 'JavaScript Tutorial', url: 'https://www.javascripttutorial.net/' },
        { label: 'W3Schools — JavaScript', url: 'https://www.w3schools.com/js/' }
      ]
    },

    typescript: {
      id: 'typescript',
      title: 'TypeScript',
      tagline: 'JavaScript yang Lebih Aman',
      icon: 'assets/logos/typescript.svg',
      color: '#3178C6',
      desc: 'JavaScript dengan tipe data yang ketat — hemat bug saat menulis kode berskala besar.',
      status: 'ready',
      sequential: true,
      lessons: (window.TS_LESSONS || []).slice(),
      quizPool: (window.TS_QUIZ_POOL || []).slice(),
      refs: [
        { label: 'TypeScript Tutorial', url: 'https://www.typescripttutorial.net/' },
        { label: 'W3Schools — TypeScript', url: 'https://www.w3schools.com/typescript/' },
        { label: 'Dokumentasi Resmi TypeScript', url: 'https://www.typescriptlang.org/docs/' }
      ]
    },

    http: {
      id: 'http',
      title: 'HTTP',
      tagline: 'Protokol Web dari Nol sampai Mahir',
      icon: 'assets/logos/http.svg',
      color: '#0F766E',
      desc: 'Belajar HTTP dari nol hingga mahir: request-response, method, status code, header, body, cookie, autentikasi, cache, HTTPS, CORS, HTTP/2 dan HTTP/3, proxy, desain API, debugging, pengujian, hingga proyek akhir — lengkap dengan laboratorium lokal tanpa dependensi.',
      status: 'ready',
      sequential: true,
      lessons: (window.HTTP_LESSONS || []).slice(),
      quizPool: (window.HTTP_QUIZ_POOL || []).slice(),
      refs: [
        { label: 'MDN Web Docs — HTTP', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP' },
        { label: 'MDN — HTTP Messages', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Messages' },
        { label: 'RFC 9110 — HTTP Semantics', url: 'https://www.rfc-editor.org/rfc/rfc9110' },
        { label: 'RFC 9111 — HTTP Caching', url: 'https://www.rfc-editor.org/rfc/rfc9111' },
        { label: 'curl Documentation', url: 'https://curl.se/docs/' }
      ]
    },

    nginx: {
      id: 'nginx',
      title: 'Nginx',
      tagline: 'Web Server & Gateway dari Nol sampai Mahir',
      icon: 'assets/logos/nginx.svg',
      color: '#009639',
      desc: 'Belajar Nginx dari nol hingga mahir: arsitektur master/worker dan request lifecycle, struktur konfigurasi directive/context, web server statis (root, alias, try_files, 403/404 & SPA fallback), location matching, rewrite & redirect, virtual host, reverse proxy (header, timeout, WebSocket), load balancing upstream, HTTPS/TLS, caching & performa, security hardening, logging & troubleshooting, best practices modular config, hingga capstone gateway Nginx lengkap dengan lab Podman.',
      status: 'ready',
      sequential: true,
      lessons: (window.NGINX_LESSONS || []).slice(),
      quizPool: (window.NGINX_QUIZ_POOL || []).slice(),
      refs: [
        { label: 'Dokumentasi Resmi Nginx', url: 'https://nginx.org/en/docs/' },
        { label: 'Nginx Beginner’s Guide', url: 'https://nginx.org/en/docs/beginners_guide.html' },
        { label: 'Nginx Admin Guide — Reverse Proxy', url: 'https://nginx.org/en/docs/http/ngx_http_proxy_module.html' },
        { label: 'Nginx Admin Guide — Upstream', url: 'https://nginx.org/en/docs/http/ngx_http_upstream_module.html' },
        { label: 'Nginx Docs — SSL Module', url: 'https://nginx.org/en/docs/http/ngx_http_ssl_module.html' },
        { label: 'Docker Hub — nginx', url: 'https://hub.docker.com/_/nginx' }
      ]
    },

    apache: {
      id: 'apache',
      title: 'Apache HTTP Server',
      tagline: 'Web Server & Reverse Proxy dari Nol sampai Mahir',
      icon: 'assets/logos/apache.svg',
      color: '#D22128',
      desc: 'Belajar Apache HTTP Server dari nol hingga mahir dengan lab Podman: fondasi web & HTTP, arsitektur dan request lifecycle beserta MPM, instalasi serta konfigurasi dasar httpd.conf, directive/context dan konfigurasi modular, virtual host multi website, modul Apache (LoadModule & modul inti), web server statis (DocumentRoot, Alias, 403/404 & SPA fallback), URL rewrite/redirect & .htaccess, reverse proxy (ProxyPass, header, timeout, WebSocket), SSL/TLS & HTTPS termasuk HSTS dan HTTP/2, security hardening (header, akses, Basic Auth, batas request), performance (MPM, kompresi, cache, server-status), logging & troubleshooting kode AH####, load balancing balancer:// beserta failover, advanced (graceful lifecycle, unix socket, ekspresi, WAF), best practices deployment container/CDN/DNS/otomasi, hingga capstone arsitektur Apache production-like.',
      status: 'ready',
      sequential: true,
      lessons: (window.APACHE_LESSONS || []).slice(),
      quizPool: (window.APACHE_QUIZ_POOL || []).slice(),
      refs: [
        { label: 'Dokumentasi Resmi Apache HTTP Server', url: 'https://httpd.apache.org/docs/2.4/' },
        { label: 'Apache — Virtual Hosts HowTo', url: 'https://httpd.apache.org/docs/2.4/vhosts/' },
        { label: 'Apache — Module Index', url: 'https://httpd.apache.org/docs/2.4/mod/' },
        { label: 'Apache — Reverse Proxy HowTo', url: 'https://httpd.apache.org/docs/2.4/howto/reverse_proxy.html' },
        { label: 'Apache — mod_ssl', url: 'https://httpd.apache.org/docs/2.4/mod/mod_ssl.html' },
        { label: 'Docker Hub — httpd', url: 'https://hub.docker.com/_/httpd' },
        { label: 'Podman Documentation', url: 'https://docs.podman.io/' }
      ]
    },

    haproxy: {
      id: 'haproxy',
      title: 'HAProxy',
      tagline: 'Load Balancer & High Availability dari Nol sampai Mahir',
      icon: 'assets/logos/haproxy.svg',
      color: '#106E5B',
      desc: 'Belajar HAProxy dari nol hingga mahir dengan simulasi Podman: konsep reverse proxy, load balancer, L4 vs L7, struktur konfigurasi global/defaults/frontend/backend, reverse proxy pertama, algoritma load balancing (roundrobin, leastconn, source, weight), health check dan simulasi backend down, ACL routing berdasarkan host/path/header, TLS termination & HTTPS, logging/stats/observability, high availability dua HAProxy dengan Keepalived/VRRP, benchmark dan tuning, persistence/stick table/rate limit/Runtime API, graceful reload & rollback, troubleshooting produksi, hingga capstone arsitektur HAProxy multi-service.',
      status: 'ready',
      sequential: true,
      lessons: (window.HAPROXY_LESSONS || []).slice(),
      quizPool: (window.HAPROXY_QUIZ_POOL || []).slice(),
      refs: [
        { label: 'HAProxy — Situs Resmi', url: 'https://www.haproxy.org/' },
        { label: 'HAProxy Configuration Manual', url: 'https://docs.haproxy.org/' },
        { label: 'HAProxy — Repositori Resmi (GitHub)', url: 'https://github.com/haproxy/haproxy' },
        { label: 'Docker Hub — haproxy', url: 'https://hub.docker.com/_/haproxy' },
        { label: 'Keepalived Documentation', url: 'https://www.keepalived.org/' },
        { label: 'Podman Documentation', url: 'https://docs.podman.io/' }
      ]
    },

    elasticsearch: {
      id: 'elasticsearch',
      title: 'Elasticsearch',
      tagline: 'Search Engine dari Nol sampai Mahir',
      icon: 'assets/logos/elasticsearch.svg',
      color: '#005571',
      desc: 'Belajar Elasticsearch dari nol hingga mahir dengan lab Podman: konsep search engine & inverted index, menjalankan Elasticsearch + Kibana (tag 8.17.0) lewat Podman Compose, REST API & CRUD hingga Bulk API NDJSON, mapping eksplisit dan data modeling (text vs keyword, multi-field, reindex & alias), Query DSL (match, term, range, bool, sorting, pagination), advanced search (multi-match boost, fuzzy, highlight) dan aggregation/faceted search, analyzer & text processing termasuk teks Bahasa Indonesia, arsitektur terdistribusi (cluster, node roles, primary/replica shard, cluster health), performance & benchmark, pagination skalabel (search_after, PIT), security (user, role, API key, TLS), snapshot backup & restore, integrasi backend dengan timeout/retry & sinkronisasi data, hingga capstone Product Search & Discovery Platform.',
      status: 'ready',
      sequential: true,
      lessons: (window.ELASTICSEARCH_LESSONS || []).slice(),
      quizPool: (window.ELASTICSEARCH_QUIZ_POOL || []).slice(),
      refs: [
        { label: 'Elasticsearch Reference', url: 'https://www.elastic.co/guide/en/elasticsearch/reference/current/index.html' },
        { label: 'Elasticsearch REST APIs', url: 'https://www.elastic.co/docs/api/doc/elasticsearch' },
        { label: 'Query DSL', url: 'https://www.elastic.co/guide/en/elasticsearch/reference/current/query-dsl.html' },
        { label: 'Mapping', url: 'https://www.elastic.co/guide/en/elasticsearch/reference/current/mapping.html' },
        { label: 'Aggregations', url: 'https://www.elastic.co/guide/en/elasticsearch/reference/current/aggregations.html' },
        { label: 'Analysis', url: 'https://www.elastic.co/guide/en/elasticsearch/reference/current/analysis.html' },
        { label: 'Elasticsearch on Docker', url: 'https://www.elastic.co/guide/en/elasticsearch/reference/current/docker.html' },
        { label: 'Podman Documentation', url: 'https://docs.podman.io/' }
      ]
    },

    restfulapi: {
      id: 'restfulapi',
      title: 'Dasar RESTful API',
      tagline: 'Pahami API dari Nol dengan Bahasa Manusia',
      icon: 'assets/logos/restful.svg',
      color: '#1D4ED8',
      desc: 'Belajar RESTful API dari nol untuk pemula: apa itu API, anatomi request dan response, URL endpoint, method, status code, JSON, penempatan data, header, enam prinsip REST, perancangan endpoint, format response yang konsisten, safe & idempotent, hingga praktik memanggil API lewat Postman, cURL, Fetch, Axios, dan proyek mini.',
      status: 'ready',
      sequential: true,
      lessons: (window.RESTFULAPI_LESSONS || []).slice(),
      quizPool: (window.RESTFULAPI_QUIZ_POOL || []).slice(),
      refs: [
        { label: 'REST API Tutorial — restfulapi.net', url: 'https://restfulapi.net/' },
        { label: 'MDN Web Docs — HTTP', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP' },
        { label: 'JSONPlaceholder — API latihan', url: 'https://jsonplaceholder.typicode.com/' },
        { label: 'PokéAPI — API latihan', url: 'https://pokeapi.co/' },
        { label: 'Postman Learning Center', url: 'https://learning.postman.com/' }
      ]
    },

    graphql: {
      id: 'graphql',
      title: 'GraphQL',
      tagline: 'API yang Menjawab Persis yang Kamu Minta',
      icon: 'assets/logos/graphql.svg',
      color: '#E10098',
      desc: 'Belajar GraphQL dari nol hingga mahir dengan Node.js, Apollo Server, Prisma, dan MariaDB: konsep & perbandingan dengan REST, sintaksis query dan mutation, schema SDL & resolver, koneksi database MariaDB (localhost:3306), pagination & filtering, integrasi Apollo Client di React dengan normalized cache dan code generation, mengatasi N+1 dengan DataLoader, keamanan (JWT, depth & complexity limit, introspeksi), GraphQL Subscriptions real-time, hingga arsitektur microservices dengan Apollo Federation. Kelanjutannya di Go (GQLGen + GORM) dibahas pada topik "Contoh Project GraphQL Go".',
      status: 'ready',
      sequential: true,
      lessons: (window.GRAPHQL_LESSONS || []).slice(),
      quizPool: (window.GRAPHQL_QUIZ_POOL || []).slice(),
      refs: [
        { label: 'Dokumentasi Resmi GraphQL', url: 'https://graphql.org/' },
        { label: 'Apollo Server & Client Docs', url: 'https://www.apollographql.com/docs/' },
        { label: 'Prisma Docs (ORM untuk MariaDB)', url: 'https://www.prisma.io/docs/' },
        { label: 'GraphQL Yoga — alternatif Apollo', url: 'https://the-guild.dev/graphql/yoga-server' },
        { label: 'Apollo Odyssey — tutorial interaktif', url: 'https://odyssey.apollographql.com/' },
        { label: 'GraphQL Code Generator', url: 'https://the-guild.dev/graphql/codegen' }
      ]
    },

    gographql: {
      id: 'gographql',
      title: 'Contoh Project GraphQL Go',
      tagline: 'Blog GraphQL dengan GQLGen + GORM',
      icon: 'assets/logos/graphql.svg',
      color: '#00ADD8',
      desc: 'Bangun server GraphQL lengkap dengan Go pada satu proyek nyata: arsitektur lapisan (net/http → middleware → GQLGen → resolver → GORM → MariaDB), skema & model GORM dengan foreign key eksplisit, resolver Query & Mutation (filter, validasi, Preload anti N+1), context & otorisasi berlapis untuk deletePost, hingga menjalankan, menguji (Playground + cURL + DEBUG=1), dan checklist menuju produksi (JWT, graceful shutdown, migrasi ber-versi). Terhubung ke MariaDB localhost:3306 (root/rootpassword).',
      status: 'ready',
      sequential: true,
      lessons: (window.GOGRAPHQL_LESSONS || []).slice(),
      quizPool: (window.GOGRAPHQL_QUIZ_POOL || []).slice(),
      refs: [
        { label: 'Dokumentasi GQLGen', url: 'https://gqlgen.com/' },
        { label: 'Dokumentasi GORM', url: 'https://gorm.io/docs/' },
        { label: 'Dokumentasi Resmi GraphQL', url: 'https://graphql.org/' },
        { label: 'Dokumentasi MariaDB', url: 'https://mariadb.com/kb/en/documentation/' }
      ]
    },

    git: {
      id: 'git',
      title: 'Git & GitHub',
      tagline: 'Mengelola Versi Kode',
      icon: 'assets/logos/git.svg',
      color: '#F05032',
      desc: 'Menyimpan riwayat perubahan kode dan bekerja sama dalam tim.',
      status: 'ready',
      sequential: true,
      lessons: (window.GIT_LESSONS || []).slice(),
      quizPool: (window.GIT_QUIZ_POOL || []).slice(),
      refs: [
        { label: 'Pro Git — Bab Memulai (ID)', url: 'https://git-scm.com/book/id/v2/Memulai-Tentang-Version-Control' },
        { label: 'W3Schools — Git', url: 'https://www.w3schools.com/git/' },
        { label: 'Dokumentasi Resmi Git', url: 'https://git-scm.com/doc' }
      ]
    },

    sql: {
      id: 'sql',
      title: 'SQL',
      tagline: 'Berbicara dengan Database',
      icon: 'assets/logos/sql.svg',
      color: '#4479A1',
      desc: 'Membaca dan mengolah data di database menggunakan bahasa query SQL.',
      status: 'ready',
      sequential: true,
      lessons: (window.SQL_LESSONS || []).slice(),
      quizPool: (window.SQL_QUIZ_POOL || []).slice(),
      refs: [
        { label: 'W3Schools — SQL', url: 'https://www.w3schools.com/sql/default.asp' },
        { label: 'SQL Tutorial', url: 'https://www.sqltutorial.org/' }
      ]
    },

    react: {
      id: 'react',
      title: 'React JS',
      tagline: 'Antarmuka Web Berbasis Komponen',
      icon: 'assets/logos/react.svg',
      color: '#61DAFB',
      desc: 'Membangun aplikasi web modern berbasis komponen dengan React — dari JSX, Hooks, routing, hingga Next.js.',
      status: 'ready',
      sequential: true,
      lessons: (window.REACT_LESSONS || []).slice(),
      quizPool: (window.REACT_QUIZ_POOL || []).slice(),
      refs: [
        { label: 'Dokumentasi Resmi React — Learn', url: 'https://react.dev/learn' },
        { label: 'W3Schools — React', url: 'https://www.w3schools.com/react/default.asp' },
        { label: 'JavaScript Tutorial — React', url: 'https://www.javascripttutorial.net/react-tutorial/' }
      ]
    },

    reactproject: {
      id: 'reactproject',
      title: 'Contoh Project React JS',
      tagline: 'Satu Proyek Nyata: React + Ant Design + JWT',
      icon: 'assets/logos/react.svg',
      color: '#1677FF',
      desc: 'Proyek praktis membangun Dashboard Toko lengkap dengan React: custom component, routing, Context API, axios, json-server sebagai dummy backend, authentication & authorization, hingga access dan refresh token otomatis — memakai component library Ant Design.',
      status: 'ready',
      sequential: true,
      lessons: (window.REACTPROJECT_LESSONS || []).slice(),
      quizPool: (window.REACTPROJECT_QUIZ_POOL || []).slice(),
      refs: [
        { label: 'Dokumentasi Resmi React — Learn', url: 'https://react.dev/learn' },
        { label: 'Ant Design — Dokumentasi', url: 'https://ant.design/' },
        { label: 'React Router — Dokumentasi', url: 'https://reactrouter.com/' },
        { label: 'Axios — Dokumentasi', url: 'https://axios-http.com/docs/intro' },
        { label: 'json-server (GitHub typicode)', url: 'https://github.com/typicode/json-server' }
      ]
    },

    reactnative: {
      id: 'reactnative',
      title: 'React Native',
      tagline: 'Aplikasi Mobile Android & iOS',
      icon: 'assets/logos/reactnative.svg',
      color: '#61DAFB',
      desc: 'Belajar React Native dari nol sampai rilis: cara kerja New Architecture, Expo + TypeScript, core components, layout, navigasi Expo Router, API dan TanStack Query, Zustand, autentikasi aman, SQLite offline-first, form + Zod, fitur perangkat, design system, animasi Reanimated, performa, WebSocket, native module, arsitektur, testing, serta build dan deployment dengan EAS. Semua dipraktikkan lewat satu proyek: aplikasi pencatat pengeluaran Kantong.',
      status: 'ready',
      sequential: true,
      lessons: (window.REACTNATIVE_LESSONS || []).slice(),
      quizPool: (window.REACTNATIVE_QUIZ_POOL || []).slice(),
      refs: [
        { label: 'React Native Documentation', url: 'https://reactnative.dev/docs/getting-started' },
        { label: 'Expo Documentation', url: 'https://docs.expo.dev/' },
        { label: 'Expo Router', url: 'https://docs.expo.dev/router/introduction/' },
        { label: 'TanStack Query', url: 'https://tanstack.com/query/latest' },
        { label: 'Zustand', url: 'https://zustand.docs.pmnd.rs/' },
        { label: 'React Native Reanimated', url: 'https://docs.swmansion.com/react-native-reanimated/' },
        { label: 'React Native Gesture Handler', url: 'https://docs.swmansion.com/react-native-gesture-handler/' },
        { label: 'React Native Testing Library', url: 'https://testing-library.com/docs/react-native-testing-library/intro/' },
        { label: 'Maestro', url: 'https://maestro.mobile.dev/' },
        { label: 'EAS Build', url: 'https://docs.expo.dev/build/introduction/' }
      ]
    },

    nextjs: {
      id: 'nextjs',
      title: 'Next.js',
      tagline: 'Fullstack React Framework dari Nol sampai Mahir',
      icon: 'assets/logos/nextjs.svg',
      color: '#000000',
      desc: 'Belajar Next.js dari nol hingga mahir mengikuti roadmap: pengenalan framework & App Router, instalasi create-next-app beserta konfigurasi dan environment variables, file-based routing (page, layout, template, loading, error, not-found), nested & dynamic routes, navigation, route groups, parallel & intercepting routes, Server Components vs Client Components, hydration serta strategi rendering CSR/SSR/SSG/ISR, Suspense & streaming, data fetching paralel, caching & revalidation, mutasi data dengan form & Server Actions, Route Handlers untuk REST API, middleware, file upload dan arsitektur backend berlapis, database & ORM (Prisma/Drizzle), authentication (session, JWT, cookie, Auth.js/Better Auth), authorization RBAC & security (XSS, CSRF, injection, rate limiting), SEO Metadata API, optimasi image/font/JavaScript, optimistic UI & i18n, Core Web Vitals, testing (Vitest, Playwright) & monitoring, deployment Vercel/Docker/VPS/Nginx/CI-CD, hingga proyek akhir Employee Management System.',
      status: 'ready',
      sequential: true,
      lessons: (window.NEXTJS_LESSONS || []).slice(),
      quizPool: (window.NEXTJS_QUIZ_POOL || []).slice(),
      refs: [
        { label: 'Next.js Documentation', url: 'https://nextjs.org/docs' },
        { label: 'Next.js Learn — tutorial resmi', url: 'https://nextjs.org/learn' },
        { label: 'React Documentation', url: 'https://react.dev/' },
        { label: 'Next.js on GitHub', url: 'https://github.com/vercel/next.js' },
        { label: 'Vercel Documentation — deployment', url: 'https://vercel.com/docs' }
      ]
    },

    vue: {
      id: 'vue',
      title: 'Vue.js',
      tagline: 'Framework UI Reaktif dari Nol sampai Mahir',
      icon: 'assets/logos/vue.svg',
      color: '#41B883',
      desc: 'Belajar Vue.js 3 dari nol hingga mahir mengikuti roadmap: pengenalan Vue sebagai progressive framework dan setup project dengan create-vue + Vite, single file component dan template syntax (interpolation, v-bind, class/style binding, v-if/v-show, v-for + key), reaktivitas dengan ref/reactive, computed dan watch/watchEffect, event handling beserta modifier, form input dengan v-model dan validasi, hingga mini project Todo App. Dilanjutkan component fundamental (props, emits, slots, defineModel), komunikasi antar component dengan provide/inject, Composition API + <script setup>, composable toolkit, lifecycle dan cleanup side effects, routing dengan Vue Router (params, query, nested routes, guards, protected route), state management dengan Pinia (state, getters, actions, persist, per-domain store), integrasi API REST (loading/error/empty state, CRUD, search, pagination, auth), advanced Vue (dynamic & async component, Suspense, KeepAlive, Teleport, transition, custom directive), optimasi performa (v-memo, virtual list, code splitting, profiling), testing dengan Vitest + Vue Test Utils, build & deployment produksi, hingga proyek akhir Admin Dashboard Vue 3.',
      status: 'ready',
      sequential: true,
      lessons: (window.VUE_LESSONS || []).slice(),
      quizPool: (window.VUE_QUIZ_POOL || []).slice(),
      refs: [
        { label: 'Dokumentasi Resmi Vue.js', url: 'https://vuejs.org/' },
        { label: 'Vue Tutorial — Beginner to Intermediate', url: 'https://vuejs.org/tutorial/' },
        { label: 'Dokumentasi Vue Router', url: 'https://router.vuejs.org/' },
        { label: 'Dokumentasi Pinia', url: 'https://pinia.vuejs.org/' },
        { label: 'Vite Documentation', url: 'https://vite.dev/guide/' },
        { label: 'create-vue (GitHub vuejs/create-vue)', url: 'https://github.com/vuejs/create-vue' },
        { label: 'Vue Test Utils & Vitest', url: 'https://test-utils.vuejs.org/' }
      ]
    },

    nuxt: {
      id: 'nuxt',
      title: 'Nuxt.js',
      tagline: 'Fullstack Vue Framework dari Nol sampai Mahir',
      icon: 'assets/logos/nuxt.svg',
      color: '#00DC82',
      desc: 'Belajar Nuxt 4 dari nol hingga mahir mengikuti roadmap: pengenalan Nuxt sebagai fullstack Vue framework beserta mode rendering CSR/SSR/SSG/ISR, instalasi create-nuxt dan struktur folder Nuxt 4 (app/, server/, shared/), auto-import komponen serta komposabel, fondasi Vue 3 untuk Nuxt, file-based routing (dynamic route, nested route, catch-all, query, navigasi), layouts dan struktur halaman, route middleware untuk proteksi rute, error & loading handling, data fetching dengan useFetch/useAsyncData/$fetch, mutasi form dan validasi, state management useState, integrasi Pinia, universal vs client-side rendering, prerendering SSG/ISR, SEO & meta tags dengan Unhead, server routes Nitro, server middleware serta runtime config dan cookie, autentikasi berbasis sesi, OAuth/JWT/proteksi route, web workers dan optimasi performa, testing dengan Vitest & Playwright, deployment Node/static/cloud, hingga proyek akhir Katalog + Dashboard Nuxt.',
      status: 'ready',
      sequential: true,
      lessons: (window.NUXT_LESSONS || []).slice(),
      quizPool: (window.NUXT_QUIZ_POOL || []).slice(),
      refs: [
        { label: 'Dokumentasi Resmi Nuxt', url: 'https://nuxt.com/docs' },
        { label: 'Nuxt 4 — Instalasi', url: 'https://nuxt.com/docs/4.x/getting-started/installation' },
        { label: 'Nuxt on GitHub', url: 'https://github.com/nuxt/nuxt' },
        { label: 'Nitro — mesin server Nuxt', url: 'https://nitro.build/' },
        { label: 'Dokumentasi Resmi Vue.js', url: 'https://vuejs.org/' }
      ]
    },

    svelte: {
      id: 'svelte',
      title: 'Svelte',
      tagline: 'UI Compiler Cepat dengan Svelte 5 Runes',
      icon: 'assets/logos/svelte.svg',
      color: '#FF3E00',
      desc: 'Belajar Svelte 5 dari nol sampai mahir: pendekatan compiler vs Virtual DOM, template syntax & scoped CSS, Runes ($state, $derived, $effect), $props & Snippets composition, event handling & bindings, form validasi, lifecycle & Actions, Context API & state module, transitions & Motion (Tween/Spring), advanced reactivity & class controller, TypeScript & generics, testing Vitest, accessibility & performa, expert patterns (<svelte:boundary>, migrasi legacy), hingga Capstone Project end-to-end.',
      status: 'ready',
      sequential: true,
      lessons: (window.SVELTE_LESSONS || []).slice(),
      quizPool: (window.SVELTE_QUIZ_POOL || []).slice(),
      refs: [
        { label: 'Dokumentasi Resmi Svelte', url: 'https://svelte.dev/docs' },
        { label: 'Tutorial Interaktif Resmi Svelte', url: 'https://svelte.dev/tutorial' },
        { label: 'Svelte Playground', url: 'https://svelte.dev/playground' },
        { label: 'Svelte 5 Runes Reference', url: 'https://svelte.dev/docs/svelte/what-are-runes' }
      ]
    },

    angular: {
      id: 'angular',
      title: 'Angular',
      tagline: 'Framework Web Enterprise Modern dengan Signals',
      icon: 'assets/logos/angular.svg',
      color: '#DD0031',
      desc: 'Belajar Angular modern dari nol sampai mahir mengikuti roadmap: setup Angular CLI, standalone application & app.config.ts, components & modern control flow (@if/@for/@switch/@empty), data binding & [(ngModel)], Signals & reactive state (signal, computed, effect, toSignal), component communication (input, output, model, ng-content, viewChild), services & Dependency Injection (inject(), InjectionToken), routing & lazy loading + functional guards, Typed Reactive Forms & FormArray, HttpClient & functional interceptors, RxJS praktis, authentication & authorization, state management (Signal Store, RxJS, NgRx), directives/pipes/queries, advanced (@defer, dynamic components, OnPush, Zoneless), testing (TestBed, HttpTestingController, Playwright), architecture/performance/security & UI ecosystem, build/Nginx/Docker/CI-CD, hingga Capstone Enterprise Employee Management.',
      status: 'ready',
      sequential: true,
      lessons: (window.ANGULAR_LESSONS || []).slice(),
      quizPool: (window.ANGULAR_QUIZ_POOL || []).slice(),
      refs: [
        { label: 'Dokumentasi Resmi Angular', url: 'https://angular.dev/' },
        { label: 'Angular Tutorials', url: 'https://angular.dev/tutorials' },
        { label: 'Angular Guide — Components', url: 'https://angular.dev/guide/components' },
        { label: 'Angular Guide — Signals', url: 'https://angular.dev/guide/signals' },
        { label: 'Angular Guide — Routing', url: 'https://angular.dev/guide/routing' },
        { label: 'Angular Guide — Forms', url: 'https://angular.dev/guide/forms' },
        { label: 'Angular Guide — HTTP', url: 'https://angular.dev/guide/http' },
        { label: 'RxJS Documentation', url: 'https://rxjs.dev/' },
        { label: 'NgRx Documentation', url: 'https://ngrx.io/' }
      ]
    },

    htmx: {
      id: 'htmx',
      title: 'HTMX',
      tagline: 'Aplikasi Web Modern Berbasis Hypermedia dari Nol sampai Mahir',
      icon: 'assets/logos/htmx.svg',
      color: '#3D72D7',
      desc: 'Belajar HTMX dari nol sampai mahir mengikuti roadmap: paradigma Hypermedia-Driven Application (HDA) dan HATEOAS, HTTP request lengkap (hx-get, hx-post, hx-put, hx-patch, hx-delete, hx-vals, hx-include, hx-params, hx-headers, hx-confirm), hx-target & hx-swap beserta DOM Lifecycle dan hx-swap-oob, hx-trigger (debounce, throttle, revealed, Live Search), form validasi 422 & upload progress, loading state & sinkronisasi hx-sync serta error handling, pola UI CRUD/Pagination/Filter/Inline Edit/Modal, hx-boost & browser history, event lifecycle & integrasi JavaScript/Alpine.js, keamanan (CSRF, XSS hx-disable, HX-Redirect, otorisasi), arsitektur backend & Response Headers HX-*, testing/debugging/optimasi preload, Polling 286/SSE/WebSockets & ekstensi, hingga Capstone Task Tracker & Cheat Sheet.',
      status: 'ready',
      sequential: true,
      lessons: (window.HTMX_LESSONS || []).slice(),
      quizPool: (window.HTMX_QUIZ_POOL || []).slice(),
      refs: [
        { label: 'Dokumentasi Resmi HTMX', url: 'https://htmx.org/docs/' },
        { label: 'Referensi Atribut & Header HTMX', url: 'https://htmx.org/reference/' },
        { label: 'Contoh Pola UI Resmi HTMX', url: 'https://htmx.org/examples/' },
        { label: 'Hypermedia Systems (Buku Gratis)', url: 'https://hypermedia.systems/' },
        { label: 'HTMX Essays & Arsitektur HDA', url: 'https://htmx.org/essays/' }
      ]
    },

    alpine: {
      id: 'alpine',
      title: 'Alpine.js',
      tagline: 'Interaktivitas Deklaratif Ringan di Markup HTML dari Nol sampai Mahir',
      icon: 'assets/logos/alpine.png',
      color: '#77C1D2',
      desc: 'Belajar Alpine.js dari nol sampai mahir mengikuti roadmap: pengenalan filosofi progressive enhancement & setup CDN/npm/Vite, directive inti (x-data, x-init, x-text, x-html, x-bind, x-on, x-show, x-if, x-for, x-model), magic properties ($el, $refs, $root, $data, $dispatch, $watch, $nextTick, $id) & lifecycle (init, destroy), UI interaktif (dropdown, modal, tabs, accordion, tooltip, toast, drawer) & x-transition, reusable component dengan Alpine.data() & global state Alpine.store(), form kompleks multi-step & integrasi REST API (AbortController, CRUD, optimistic update, API service), sembilan plugin resmi (Persist, Collapse, Focus, Intersect, Resize, Morph, Mask, Anchor, Sort), integrasi Vite & backend template (Blade, Lucee/CFML, Go), aksesibilitas/keamanan/testing/performa & CSP, hingga Capstone Employee Directory.',
      status: 'ready',
      sequential: true,
      lessons: (window.ALPINE_LESSONS || []).slice(),
      quizPool: (window.ALPINE_QUIZ_POOL || []).slice(),
      refs: [
        { label: 'Dokumentasi Resmi Alpine.js', url: 'https://alpinejs.dev/' },
        { label: 'Alpine.js — Start Here', url: 'https://alpinejs.dev/start-here' },
        { label: 'Referensi Directives Alpine.js', url: 'https://alpinejs.dev/directives' },
        { label: 'Referensi Magic Properties Alpine.js', url: 'https://alpinejs.dev/magics' },
        { label: 'Alpine.data() — Reusable Data', url: 'https://alpinejs.dev/globals/alpine-data' },
        { label: 'Alpine.store() — Global State', url: 'https://alpinejs.dev/globals/alpine-store' },
        { label: 'Plugin Resmi Alpine.js', url: 'https://alpinejs.dev/plugins' }
      ]
    },

    tailwind: {
      id: 'tailwind',
      title: 'Tailwind CSS',
      tagline: 'Utility-First CSS Modern & Arsitektur v4 dari Nol sampai Mahir',
      icon: 'assets/logos/tailwind.svg',
      color: '#38BDF8',
      desc: 'Belajar Tailwind CSS dari nol sampai mahir mengikuti roadmap: filosofi utility-first & JIT/Oxide Engine v4, setup CLI/Vite & CSS-First Configuration (@theme), skala spacing & sizing, sistem warna 50–950 & tipografi, efek visual (shadow, ring, backdrop-blur, gradien bg-linear-to-r), Flexbox, CSS Grid & subgrid, positioning & z-index, responsive mobile-first & Container Queries (@container), state/form/pseudo variants, relational variants (group, peer, has-*), transisi/animasi & starting:, Dark Mode & multi-theming CSS Variables, escape hatches (arbitrary values/properties/variants), @layer/@apply/@utility & plugin resmi, integrasi komponen (clsx, tailwind-merge, CVA, Headless UI), Prettier sorting & purge produksi, hingga latihan interaktif tanpa JS dan Capstone Design System.',
      status: 'ready',
      sequential: true,
      lessons: (window.TAILWIND_LESSONS || []).slice(),
      quizPool: (window.TAILWIND_QUIZ_POOL || []).slice(),
      refs: [
        { label: 'Dokumentasi Resmi Tailwind CSS', url: 'https://tailwindcss.com/docs' },
        { label: 'Tailwind CSS — Instalasi & Setup', url: 'https://tailwindcss.com/docs/installation' },
        { label: 'Tailwind Play (Online Playground)', url: 'https://play.tailwindcss.com/' },
        { label: 'Theme Variables (@theme v4)', url: 'https://tailwindcss.com/docs/theme' },
        { label: 'Responsive Design & Container Queries', url: 'https://tailwindcss.com/docs/responsive-design' },
        { label: 'Dark Mode di Tailwind CSS', url: 'https://tailwindcss.com/docs/dark-mode' },
        { label: 'Class Variance Authority (CVA)', url: 'https://cva.style/docs' },
        { label: 'prettier-plugin-tailwindcss (GitHub)', url: 'https://github.com/tailwindlabs/prettier-plugin-tailwindcss' }
      ]
    },

    laravel: {
      id: 'laravel',
      title: 'Laravel',
      tagline: 'Framework PHP Modern & Lab Podman dari Nol sampai Mahir',
      icon: 'assets/logos/laravel.svg',
      color: '#FF2D20',
      desc: 'Belajar Laravel dari nol sampai mahir mengikuti roadmap: setup lingkungan dengan Podman Compose, routing & Route Model Binding, resource controller, Blade component & Vite, Migration & Eloquent ORM (relasi, N+1, factory/seeder), Form Request & error handling, Authentication, Gate & Policy, Storage upload aman, REST API Resource & Sanctum, Service Container & DI, Event/Mail/Notification, Queue & Worker, Cache & Redis, Testing (PHPUnit/Pest & Fakes), Task Scheduling & DB Transaction, Security hardening, deployment produksi Podman, Modular Monolith & Upgrade Guide, hingga proyek nyata Task & Helpdesk di examples/laravel-podman/.',
      status: 'ready',
      sequential: true,
      lessons: (window.LARAVEL_LESSONS || []).slice(),
      quizPool: (window.LARAVEL_QUIZ_POOL || []).slice(),
      refs: [
        { label: 'Dokumentasi Resmi Laravel', url: 'https://laravel.com/docs' },
        { label: 'Laravel — Routing & Controllers', url: 'https://laravel.com/docs/routing' },
        { label: 'Laravel — Eloquent ORM', url: 'https://laravel.com/docs/eloquent' },
        { label: 'Laravel Sanctum (API Tokens)', url: 'https://laravel.com/docs/sanctum' },
        { label: 'Laravel — Queues & Workers', url: 'https://laravel.com/docs/queues' },
        { label: 'Laravel — Testing & Fakes', url: 'https://laravel.com/docs/testing' },
        { label: 'Laravel — Deployment & Optimization', url: 'https://laravel.com/docs/deployment' },
        { label: 'Dokumentasi Resmi Podman', url: 'https://docs.podman.io/' }
      ]
    },

    go: {
      id: 'go',
      title: 'Go (Golang)',
      tagline: 'Bahasa Cepat untuk Backend & Cloud',
      icon: 'assets/logos/go.svg',
      color: '#00ADD8',
      desc: 'Belajar Go dari nol: dasar bahasa, struct, interface, error handling, concurrency, unit testing, logging & observability, web & REST API, microservices, hingga Docker & keamanan.',
      status: 'ready',
      sequential: true,
      lessons: (window.GO_LESSONS || []).slice(),
      quizPool: (window.GO_QUIZ_POOL || []).slice(),
      refs: [
        { label: 'Go Tutorial — gotutorial.org', url: 'https://www.gotutorial.org/' },
        { label: 'Dokumentasi & Tutorial Resmi Go', url: 'https://go.dev/doc/tutorial/' },
        { label: 'W3Schools — Go', url: 'https://www.w3schools.com/go/index.php' }
      ]
    },

    goweb: {
      id: 'goweb',
      title: 'Go Web Examples',
      tagline: 'Web Go dari Contoh Nyata',
      icon: 'assets/logos/go.svg',
      color: '#00A6C0',
      desc: 'Belajar pengembangan web di Go lewat contoh: HTTP server, routing gorilla/mux, template, form, middleware, sesi, MySQL, JSON, WebSocket, dan hashing password.',
      status: 'ready',
      sequential: true,
      lessons: (window.GOWEB_LESSONS || []).slice(),
      quizPool: (window.GOWEB_QUIZ_POOL || []).slice(),
      refs: [
        { label: 'Go Web Examples (sumber materi)', url: 'https://gowebexamples.com/' },
        { label: 'Dokumentasi Resmi net/http', url: 'https://pkg.go.dev/net/http' },
        { label: 'Dokumentasi html/template', url: 'https://pkg.go.dev/html/template' }
      ]
    },

    gorestapi: {
      id: 'gorestapi',
      title: 'Go REST API',
      tagline: 'RESTful API Produksi dengan Go',
      icon: 'assets/logos/go.svg',
      color: '#00838F',
      desc: 'Membangun RESTful API end-to-end dengan Go: arsitektur modular & scalable, database MariaDB, autentikasi JWT + otorisasi berbasis peran, unit testing, hingga integration testing.',
      status: 'ready',
      sequential: true,
      lessons: (window.GORESTAPI_LESSONS || []).slice(),
      quizPool: (window.GORESTAPI_QUIZ_POOL || []).slice(),
      refs: [
        { label: 'Dokumentasi Resmi net/http', url: 'https://pkg.go.dev/net/http' },
        { label: 'golang-jwt/jwt v5 (GitHub)', url: 'https://github.com/golang-jwt/jwt' },
        { label: 'go-sql-driver/mysql (GitHub)', url: 'https://github.com/go-sql-driver/mysql' },
        { label: 'Dokumentasi MariaDB', url: 'https://mariadb.com/kb/en/documentation/' }
      ]
    },

    gin: {
      id: 'gin',
      title: 'Go Gin Framework',
      tagline: 'REST API & Web Cepat dengan Gin',
      icon: 'assets/logos/gin.svg',
      color: '#00ACD7',
      desc: 'Belajar Gin dari nol sampai produksi: routing & binding, validasi request, middleware (logging, CORS, rate limit), arsitektur handler-service-repository, JWT + RBAC, database & CRUD, upload file, testing, keamanan, observability, hingga deployment dengan Podman.',
      status: 'ready',
      sequential: true,
      lessons: (window.GIN_LESSONS || []).slice(),
      quizPool: (window.GIN_QUIZ_POOL || []).slice(),
      refs: [
        { label: 'Dokumentasi Resmi Gin', url: 'https://gin-gonic.com/docs/' },
        { label: 'Dokumentasi net/http', url: 'https://pkg.go.dev/net/http' },
        { label: 'go-sql-driver/mysql (GitHub)', url: 'https://github.com/go-sql-driver/mysql' },
        { label: 'golang-jwt/jwt v5 (GitHub)', url: 'https://github.com/golang-jwt/jwt' }
      ]
    },

    gogui: {
      id: 'gogui',
      title: 'Contoh Project Go GUI',
      tagline: 'Todo App Desktop dengan Fyne + Database Bebas',
      icon: 'assets/logos/go.svg',
      color: '#0E7490',
      desc: 'Bangun aplikasi desktop nyata dengan Go: GUI Fyne, arsitektur repository untuk database bebas (SQLite/MySQL/in-memory), CRUD dengan validasi, pencarian & filter, background task aman, testing unit & integrasi, hingga build & rilis aplikasi.',
      status: 'ready',
      sequential: true,
      lessons: (window.GOGUI_LESSONS || []).slice(),
      quizPool: (window.GOGUI_QUIZ_POOL || []).slice(),
      refs: [
        { label: 'Situs Resmi Fyne', url: 'https://fyne.io/' },
        { label: 'Dokumentasi Fyne — Getting Started', url: 'https://docs.fyne.io/started/' },
        { label: 'Go Reference — fyne.io/fyne/v2', url: 'https://pkg.go.dev/fyne.io/fyne/v2' }
      ]
    },

    docker: {
      id: 'docker',      title: 'Docker',
      tagline: 'Containerisasi Aplikasi',
      icon: 'assets/logos/docker.png',
      color: '#2496ED',
      desc: 'Belajar Docker dari nol: konsep container, image, Dockerfile, volume, network, Docker Compose, hingga praktik multi-container.',
      status: 'ready',
      sequential: true,
      lessons: (window.DOCKER_LESSONS || []).slice(),
      quizPool: (window.DOCKER_QUIZ_POOL || []).slice(),
      refs: [
        { label: 'The Docker Handbook – freeCodeCamp', url: 'https://www.freecodecamp.org/news/the-docker-handbook/' },
        { label: 'Docker Docs – Get Started', url: 'https://docs.docker.com/get-started/' },
        { label: 'Docker Docs – Reference', url: 'https://docs.docker.com/reference/' }
      ]
    },

    kubernetes: {
      id: 'kubernetes', title: 'Kubernetes',
      tagline: 'Orkestrasi Container',
      icon: 'assets/logos/kubernetes.svg',
      color: '#326CE5',
      desc: 'Belajar Kubernetes dari nol dengan Podman: arsitektur cluster, Pod, Deployment, Service, Ingress, storage, autoscaling, RBAC, hingga Helm, GitOps, dan praktik deploy nyata.',
      status: 'ready',
      sequential: true,
      lessons: (window.KUBERNETES_LESSONS || []).slice(),
      quizPool: (window.KUBERNETES_QUIZ_POOL || []).slice(),
      refs: [
        { label: 'Dokumentasi Resmi Kubernetes', url: 'https://kubernetes.io/docs/home/' },
        { label: 'Kubernetes Tutorial – Kubernetes.io', url: 'https://kubernetes.io/docs/tutorials/' },
        { label: 'Helm Docs', url: 'https://helm.sh/docs/' },
        { label: 'Podman – generate/play kube', url: 'https://docs.podman.io/en/latest/markdown/podman-generate-kube.1.html' }
      ]
    },

    jenkins: {
      id: 'jenkins', title: 'Jenkins',
      tagline: 'CI/CD dengan Pipeline as Code',
      icon: 'assets/logos/jenkins.svg',
      color: '#D24939',
      desc: 'Belajar Jenkins dari nol secara gratis dengan Podman: konsep CI/CD, instalasi lokal, administrasi & keamanan, Freestyle, Declarative & Scripted Pipeline, webhook dan Multibranch, validasi pull request, agent statis & dinamis container, Shared Library, Configuration as Code, integrasi SonarQube/registry/ArgoCD, hingga 3 proyek praktik ujung ke ujung.',
      status: 'ready',
      sequential: true,
      lessons: (window.JENKINS_LESSONS || []).slice(),
      quizPool: (window.JENKINS_QUIZ_POOL || []).slice(),
      refs: [
        { label: 'Dokumentasi Resmi Jenkins', url: 'https://www.jenkins.io/doc/' },
        { label: 'Jenkins — Belajar (Tutorial)', url: 'https://www.jenkins.io/learn/tutorials/' },
        { label: 'Jenkinsfile Reference', url: 'https://www.jenkins.io/doc/pipeline/reference/' },
        { label: 'Jenkins Configuration as Code', url: 'https://www.jenkins.io/projects/jcasc/' }
      ]
    },

    rabbitmq: {
      id: 'rabbitmq', title: 'RabbitMQ',
      tagline: 'Message Broker & Antrean Pesan',
      icon: 'assets/logos/rabbitmq.svg',
      color: '#FF6600',
      desc: 'Belajar RabbitMQ dari nol dengan Podman: konsep message broker & AMQP, arsitektur exchange-queue-binding, pola routing (direct, fanout, topic, headers), keandalan pesan (durability, ACK, prefetch, dead letter, TTL, priority), praktik kode Node.js/Go/Java, hingga high availability, keamanan, monitoring, dan production readiness.',
      status: 'ready',
      sequential: true,
      lessons: (window.RABBITMQ_LESSONS || []).slice(),
      quizPool: (window.RABBITMQ_QUIZ_POOL || []).slice(),
      refs: [
        { label: 'Dokumentasi Resmi RabbitMQ', url: 'https://www.rabbitmq.com/docs' },
        { label: 'RabbitMQ Tutorials', url: 'https://www.rabbitmq.com/tutorials' },
        { label: 'RabbitMQ Management Plugin', url: 'https://www.rabbitmq.com/docs/management' },
        { label: 'RabbitMQ Clustering & Quorum Queues', url: 'https://www.rabbitmq.com/docs/clustering' }
      ]
    },

    k6: {
      id: 'k6', title: 'Grafana k6',
      tagline: 'Performance Testing & Observability',
      icon: 'assets/logos/k6.svg',
      color: '#FF671D',
      desc: 'Belajar performance testing dengan Grafana k6 dari nol hingga mahir: fondasi metrik & SLO, tes pertama, lifecycle & modularisasi script, checks/thresholds/custom metrics, skenario beban (executor VU & arrival rate), API testing lanjutan (autentikasi, correlation, alur multi-langkah), data uji & test suite, membaca hasil, integrasi Prometheus & Grafana, Docker dan CI/CD, hingga analisis bottleneck dan proyek akhir end-to-end.',
      status: 'ready',
      sequential: true,
      lessons: (window.K6_LESSONS || []).slice(),
      quizPool: (window.K6_QUIZ_POOL || []).slice(),
      refs: [
        { label: 'Grafana k6 Documentation', url: 'https://grafana.com/docs/k6/latest/' },
        { label: 'Get started with k6', url: 'https://grafana.com/docs/k6/latest/get-started/' },
        { label: 'k6 JavaScript API', url: 'https://grafana.com/docs/k6/latest/javascript-api/' },
        { label: 'k6 Scenarios & Executors', url: 'https://grafana.com/docs/k6/latest/using-k6/scenarios/' },
        { label: 'Grafana Cloud k6', url: 'https://grafana.com/docs/grafana-cloud/testing/k6/' }
      ]
    },

    microservice: {
      id: 'microservice', title: 'Microservices',
      tagline: 'Arsitektur Layanan Terdistribusi dengan Go',
      icon: 'assets/logos/microservices.svg',
      color: '#0EA5E9',
      desc: 'Belajar membangun microservices dari nol dengan Go: REST API & clean architecture, database per service, komunikasi antar-service (timeout, retry, circuit breaker, idempotency), saga & transactional outbox, keamanan JWT, testing, Docker Compose, observability (Prometheus, Grafana, OpenTelemetry), CI/CD, message broker, Kubernetes, hingga proyek akhir Order Management System.',
      status: 'ready',
      sequential: true,
      lessons: (window.MICROSERVICE_LESSONS || []).slice(),
      quizPool: (window.MICROSERVICE_QUIZ_POOL || []).slice(),
      refs: [
        { label: 'Microservices — Martin Fowler', url: 'https://martinfowler.com/articles/microservices.html' },
        { label: 'Microsoft — Microservices architecture guide', url: 'https://learn.microsoft.com/en-us/azure/architecture/guide/architecture-styles/microservices' },
        { label: 'The Twelve-Factor App', url: 'https://12factor.net/' },
        { label: 'Go Documentation', url: 'https://go.dev/doc/' },
        { label: 'OpenTelemetry Documentation', url: 'https://opentelemetry.io/docs/' }
      ]
    },

    redis: {
      id: 'redis',
      title: 'Redis',
      tagline: 'Database In-Memory Cepat untuk Cache & Data',
      icon: 'assets/logos/redis.svg',
      color: '#DC382D',
      desc: 'Belajar Redis dari nol hingga mahir dengan Docker dan Go: fondasi in-memory database & key-value store, redis-cli, struktur data, expiration & key design, pola cache di depan database, integrasi go-redis, transaksi & Lua scripting, pub/sub, streams & distributed locking, session store & rate limiting, persistence, manajemen memori, high availability (sentinel & cluster), monitoring Prometheus + Grafana, Docker & CI/CD, peran Redis di microservices, hingga proyek akhir API produk yang cepat.',
      status: 'ready',
      sequential: true,
      lessons: (window.REDIS_LESSONS || []).slice(),
      quizPool: (window.REDIS_QUIZ_POOL || []).slice(),
      refs: [
        { label: 'Dokumentasi Resmi Redis', url: 'https://redis.io/docs/latest/' },
        { label: 'Redis Commands Reference', url: 'https://redis.io/docs/latest/commands/' },
        { label: 'go-redis (GitHub redis/go-redis)', url: 'https://github.com/redis/go-redis' },
        { label: 'Redis on Docker Hub', url: 'https://hub.docker.com/_/redis' }
      ]
    },

    kafka: {
      id: 'kafka', title: 'Apache Kafka',
      tagline: 'Distributed Event Streaming Platform',
      icon: 'assets/logos/kafka.svg',
      color: '#231F20',
      desc: 'Belajar Apache Kafka dari nol hingga mahir dengan KRaft dan container: fondasi event streaming & EDA, konsep topic/partition/offset/replication, environment KRaft + CLI, producer & consumer + consumer group & rebalancing, desain event, delivery semantics & idempotency, transactional outbox, error handling + Dead Letter Topic, Schema Registry, Kafka Connect & CDC, Kafka Streams & ksqlDB, keamanan TLS/SASL/ACL, monitoring & observability, storage/retention/disaster recovery, performance tuning & capacity planning, arsitektur lanjutan, hingga proyek akhir sistem event-driven terintegrasi.',
      status: 'ready',
      sequential: true,
      lessons: (window.KAFKA_LESSONS || []).slice(),
      quizPool: (window.KAFKA_QUIZ_POOL || []).slice(),
      refs: [
        { label: 'Dokumentasi Resmi Apache Kafka', url: 'https://kafka.apache.org/documentation/' },
        { label: 'Apache Kafka Quickstart', url: 'https://kafka.apache.org/quickstart/' },
        { label: 'Kafka Streams Documentation', url: 'https://kafka.apache.org/documentation/streams/' },
        { label: 'Kafka on Docker Hub (apache/kafka)', url: 'https://hub.docker.com/r/apache/kafka' }
      ]
    },

    fullstack: {
      id: 'fullstack',
      title: 'Contoh Fullstack Microservices',
      tagline: 'Proyek Nyata: TokoKita dengan Go, MariaDB, Redis & RabbitMQ',
      icon: 'assets/logos/microservices.svg',
      color: '#0EA5E9',
      desc: 'Belajar membangun proyek fullstack microservices end-to-end lewat contoh nyata TokoKita: arsitektur & keputusan komunikasi, container Podman rootless, MariaDB per service, backend Go tiga service (product, order, notification), cache Redis cache-aside, RabbitMQ publisher & konsumer idempoten, frontend React + Ant Design di balik proxy nginx, integrasi polling & uji end-to-end, hingga containerisasi multi-stage dan rilis tujuh container.',
      status: 'ready',
      sequential: true,
      lessons: (window.FULLSTACK_LESSONS || []).slice(),
      quizPool: (window.FULLSTACK_QUIZ_POOL || []).slice(),
      refs: [
        { label: 'Microservices — Martin Fowler', url: 'https://martinfowler.com/articles/microservices.html' },
        { label: 'The Twelve-Factor App', url: 'https://12factor.net/' },
        { label: 'Podman Documentation', url: 'https://podman.io/docs' },
        { label: 'MariaDB Server Documentation', url: 'https://mariadb.com/kb/en/documentation/' },
        { label: 'Go Documentation', url: 'https://go.dev/doc/' },
        { label: 'Redis Documentation', url: 'https://redis.io/docs/latest/' },
        { label: 'RabbitMQ Documentation', url: 'https://www.rabbitmq.com/docs' },
        { label: 'React Documentation', url: 'https://react.dev/' },
        { label: 'Ant Design Documentation', url: 'https://ant.design/docs/react/introduce' },
        { label: 'Vite Documentation', url: 'https://vite.dev/guide/' }
      ]
    },

    simplepos: {
      id: 'simplepos',
      title: 'Contoh Project Fullstack SimplePOS',
      tagline: 'Aplikasi Kasir: Go, React, MariaDB & Podman',
      icon: 'assets/logos/simplepos.svg',
      color: '#16A34A',
      desc: 'Belajar membangun aplikasi kasir (Point of Sale) end-to-end lewat contoh nyata SimplePOS: arsitektur modular monolith berlapis Handler → Service → Repository, container Podman rootless dengan MariaDB dan healthcheck, skema lima tabel beserta index barcode dan seeder EAN-13, backend Go + Gin (config 12-factor, JWT & RBAC admin/kasir, CRUD produk-kategori, lookup barcode, transaksi kasir ACID dengan SELECT ... FOR UPDATE dan snapshot harga), laporan berbasis agregasi SQL (GROUP BY DATE) plus ekspor CSV/Excel, frontend React + TypeScript + Tailwind CSS dengan state Zustand, listener barcode global untuk scanner fisik, scan kamera html5-qrcode, cetak struk thermal 58mm/80mm lewat @media print, dashboard Recharts dengan unduhan laporan, hingga integrasi dan rilis container.',
      status: 'ready',
      sequential: true,
      lessons: (window.SIMPLEPOS_LESSONS || []).slice(),
      quizPool: (window.SIMPLEPOS_QUIZ_POOL || []).slice(),
      refs: [
        { label: 'Gin Web Framework Documentation', url: 'https://gin-gonic.com/docs/' },
        { label: 'Go Documentation', url: 'https://go.dev/doc/' },
        { label: 'MariaDB Server Documentation', url: 'https://mariadb.com/kb/en/documentation/' },
        { label: 'Podman Documentation', url: 'https://docs.podman.io/' },
        { label: 'React Documentation', url: 'https://react.dev/' },
        { label: 'Vite Documentation', url: 'https://vite.dev/guide/' },
        { label: 'Tailwind CSS Documentation', url: 'https://tailwindcss.com/docs' },
        { label: 'Zustand Documentation', url: 'https://zustand.docs.pmnd.rs/' },
        { label: 'Recharts Documentation', url: 'https://recharts.org/en-US' },
        { label: 'html5-qrcode Documentation', url: 'https://scanapp.org/html5-qrcode-docs/' },
        { label: 'golang-jwt/jwt', url: 'https://github.com/golang-jwt/jwt' },
        { label: 'excelize (Go)', url: 'https://xlsx-wiki.github.io/excelize/' }
      ]
    },

    microfrontend: {
      id: 'microfrontend',
      title: 'Micro-Frontend',
      tagline: 'Frontend Banyak Tim, Satu Aplikasi',
      icon: 'assets/logos/microfrontend.svg',
      color: '#6366F1',
      desc: 'Belajar micro-frontend dengan React 18, TypeScript, dan Vite dari nol sampai produksi: konsep dan biayanya, anatomi serta tujuh teknik komposisi, monorepo npm workspaces, shell dengan BrowserRouter dan kontrak ctx, empat remote Module Federation, state bersama dan event bus bertipe, design system serta Storybook, data/API/BFF dan validasi Zod, autentikasi sekali login dengan refresh token httpOnly, manifest dinamis, feature flag, error boundary, pengujian unit/E2E/visual, observability dan Web Vitals, performa, rilis CDN berversi, rollback, CI/CD, migrasi legacy, tata kelola, dan proyek akhir TokoMicro React yang bisa langsung dijalankan.',
      status: 'ready',
      sequential: true,
      lessons: (window.MICROFRONTEND_LESSONS || []).slice(),
      quizPool: (window.MICROFRONTEND_QUIZ_POOL || []).slice(),
      refs: [
        { label: 'Micro Frontends — Martin Fowler', url: 'https://martinfowler.com/articles/micro-frontends.html' },
        { label: 'Cam Jackson — Micro Frontends in Action (Manning)', url: 'https://www.manning.com/books/micro-frontends-in-action' },
        { label: 'Module Federation Documentation', url: 'https://webpack.js.org/concepts/module-federation/' },
        { label: 'React — useSyncExternalStore', url: 'https://react.dev/reference/react/useSyncExternalStore' },
        { label: 'Vite Documentation', url: 'https://vite.dev/guide/' },
        { label: '@originjs/vite-plugin-federation', url: 'https://github.com/originjs/vite-plugin-federation' },
        { label: 'Playwright Documentation', url: 'https://playwright.dev/docs/intro' },
        { label: 'MDN — Web Components', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Web_components' },
        { label: 'Single-spa Documentation', url: 'https://single-spa.js.org/docs/getting-started-overview/' },
        { label: 'Rspack Documentation', url: 'https://rspack.dev/' },
        { label: 'Storybook Documentation', url: 'https://storybook.js.org/docs' },
        { label: 'web.dev — Web Vitals', url: 'https://web.dev/articles/vitals' }
      ]
    },

    lucee: {
      id: 'lucee',
      title: 'Lucee CFML',
      tagline: 'Bahasa Server CFML Open Source',
      icon: 'assets/logos/cfml.svg',
      color: '#01798A',
      desc: 'Belajar Lucee CFML dari nol hingga mahir: sintaks tag & cfscript, variabel dan scope, database dengan CRUD aman, ORM, CFC & OOP, REST API, lifecycle Application.cfc, konfigurasi & cache, integrasi Java, testing, hingga Docker, deployment & keamanan. Untuk proyek praktis membangun framework MVC sendiri, lanjut ke materi Framework MVC (Lucee CFML).',
      status: 'ready',
      sequential: true,
      lessons: (window.LUCEE_LESSONS || []).slice(),
      quizPool: (window.LUCEE_QUIZ_POOL || []).slice(),
      refs: [
        { label: 'Dokumentasi Resmi Lucee', url: 'https://docs.lucee.org/index.html' },
        { label: 'Lucee GitBook — Rory Laitila', url: 'https://rorylaitila.gitbooks.io/lucee/content/' },
        { label: 'CommandBox Book — Ortus Solutions', url: 'https://commandbox.ortusbooks.com/' }
      ]
    },

    luceemvc: {
      id: 'luceemvc',
      title: 'Framework MVC (Lucee CFML)',
      tagline: 'Proyek Praktis: Framework Buatan Sendiri',
      icon: 'assets/logos/cfml.svg',
      color: '#026E7E',
      desc: 'Proyek praktis membangun framework MVC ringan dari nol dengan Lucee CFML: struktur folder & front controller, URL rewrite CommandBox, konfigurasi .env, mesin routing berparameter, controller & view dengan flash message, model dengan query aman & validasi bergaya Laravel, hingga checklist rilis produksi.',
      status: 'ready',
      sequential: true,
      lessons: (window.LUCEEMVC_LESSONS || []).slice(),
      quizPool: (window.LUCEEMVC_QUIZ_POOL || []).slice(),
      refs: [
        { label: 'Dokumentasi Resmi Lucee', url: 'https://docs.lucee.org/index.html' },
        { label: 'CommandBox Book — Ortus Solutions', url: 'https://commandbox.ortusbooks.com/' },
        { label: 'cfml-mvc-framework — GitHub (pojokcodeid)', url: 'https://github.com/pojokcodeid/cfml-mvc-framework' }
      ]
    },

    rust: {
      id: 'rust',
      title: 'Rust',
      tagline: 'Sistem Aman & Cepat Tanpa Garbage Collector',
      icon: 'assets/logos/rust.svg',
      color: '#CE422B',
      desc: 'Belajar Rust dari nol sampai mahir mengikuti roadmap 6 fase: tooling rustup & cargo, variabel dan fungsi, ownership-borrowing-lifetimes, struct/enum beserta Option dan Result, pattern matching dan error handling, modul, collections, generics & traits, testing, closures & iterators, smart pointers, fearless concurrency, membangun web server multithread dari nol, async dengan Tokio, unsafe/macros/FFI, hingga memilih jalur spesialisasi (Axum, Wasm, CLI, embedded, Bevy) — lengkap dengan 40 soal kuis.',
      status: 'ready',
      sequential: true,
      lessons: (window.RUST_LESSONS || []).slice(),
      quizPool: (window.RUST_QUIZ_POOL || []).slice(),
      refs: [
        { label: 'The Rust Programming Language ("The Book")', url: 'https://doc.rust-lang.org/book/' },
        { label: 'Rust by Example', url: 'https://doc.rust-lang.org/rust-by-example/' },
        { label: 'Rustlings — latihan interaktif', url: 'https://github.com/rust-lang/rustlings' },
        { label: 'Comprehensive Rust (Google)', url: 'https://google.github.io/comprehensive-rust/' },
        { label: 'Dokumentasi Standar Rust (std)', url: 'https://doc.rust-lang.org/std/' }
      ]
    },

    axum: {
      id: 'axum',
      title: 'Rust Axum',
      tagline: 'Web Framework Rust Modern + Podman',
      icon: 'assets/logos/axum.svg',
      color: '#EA580C',
      desc: 'Belajar framework Rust Axum dari nol sampai mahir mengikuti roadmap 12 fase: Tokio-Hyper-Tower, routing & nested router, extractor & IntoResponse, AppState & Arc, AppError & validasi JSON, middleware tower-http, integrasi SQLx & MariaDB di Podman, CRUD pagination & transaksi, Argon2 & JWT + RBAC, testing tower::ServiceExt, OpenAPI utoipa, arsitektur modular & graceful shutdown, observability & deployment Podman, hingga proyek akhir REST API Manajemen Perusahaan — lengkap dengan 40 soal kuis.',
      status: 'ready',
      sequential: true,
      lessons: (window.AXUM_LESSONS || []).slice(),
      quizPool: (window.AXUM_QUIZ_POOL || []).slice(),
      refs: [
        { label: 'Axum Documentation', url: 'https://docs.rs/axum/latest/axum/' },
        { label: 'Axum Repository (tokio-rs/axum)', url: 'https://github.com/tokio-rs/axum' },
        { label: 'Tokio Documentation', url: 'https://docs.rs/tokio/latest/tokio/' },
        { label: 'Tower Documentation', url: 'https://docs.rs/tower/latest/tower/' },
        { label: 'tower-http Documentation', url: 'https://docs.rs/tower-http/latest/tower_http/' },
        { label: 'SQLx Documentation', url: 'https://docs.rs/sqlx/latest/sqlx/' },
        { label: 'Utoipa Documentation', url: 'https://docs.rs/utoipa/latest/utoipa/' },
        { label: 'Podman Documentation', url: 'https://docs.podman.io/' }
      ]
    },

    rustrestapi: {
      id: 'rustrestapi',
      title: 'Rust REST API + MariaDB',
      tagline: 'RESTful API Production-Ready di Podman',
      icon: 'assets/logos/rustrestapi.svg',
      color: '#CE422B',
      desc: 'Belajar membangun RESTful API dengan Rust dari nol sampai mahir mengikuti roadmap 18 tahap: async Tokio, HTTP server Axum, DTO & Serde, koneksi MariaDB dengan SQLx, migration, CRUD, arsitektur modular, validasi & error handling, relasi + pagination + transaksi, authentication Argon2 & JWT, middleware CORS + rate limit, testing, dokumentasi OpenAPI utoipa, logging & observability, optimasi performa, deployment Podman, hingga proyek akhir Inventory & Order Management API di examples/rust-restapi-podman/ — lengkap dengan 40 soal kuis.',
      status: 'ready',
      sequential: true,
      lessons: (window.RUSTAPI_LESSONS || []).slice(),
      quizPool: (window.RUSTAPI_QUIZ_POOL || []).slice(),
      refs: [
        { label: 'Axum Documentation', url: 'https://docs.rs/axum/latest/axum/' },
        { label: 'SQLx Documentation', url: 'https://docs.rs/sqlx/latest/sqlx/' },
        { label: 'Serde Documentation', url: 'https://serde.rs/' },
        { label: 'Tokio Documentation', url: 'https://docs.rs/tokio/latest/tokio/' },
        { label: 'Utoipa Documentation', url: 'https://docs.rs/utoipa/latest/utoipa/' },
        { label: 'MariaDB Documentation', url: 'https://mariadb.com/kb/en/documentation/' },
        { label: 'Podman Documentation', url: 'https://docs.podman.io/' },
        { label: 'Argon2 RFC 9106', url: 'https://www.rfc-editor.org/rfc/rfc9106' }
      ]
    }
  };

  const all = Object.values(t);

  function get(id) { return t[id] || null; }

  function readyList() { return all.filter(x => x.status === 'ready'); }

  return { html: t.html, css: t.css, javascript: t.javascript, typescript: t.typescript, http: t.http, nginx: t.nginx, apache: t.apache, haproxy: t.haproxy, elasticsearch: t.elasticsearch, restfulapi: t.restfulapi, git: t.git, sql: t.sql, react: t.react, reactproject: t.reactproject, reactnative: t.reactnative, go: t.go, goweb: t.goweb, gorestapi: t.gorestapi, gin: t.gin, gogui: t.gogui, docker: t.docker, kubernetes: t.kubernetes, jenkins: t.jenkins, rabbitmq: t.rabbitmq, k6: t.k6, microservice: t.microservice, redis: t.redis, kafka: t.kafka, fullstack: t.fullstack, simplepos: t.simplepos, microfrontend: t.microfrontend, uml: t.uml, lucee: t.lucee, luceemvc: t.luceemvc, graphql: t.graphql, gographql: t.gographql, nextjs: t.nextjs, vue: t.vue, nuxt: t.nuxt, svelte: t.svelte, angular: t.angular, htmx: t.htmx, alpine: t.alpine, tailwind: t.tailwind, laravel: t.laravel, rust: t.rust, axum: t.axum, rustrestapi: t.rustrestapi, all, get, readyList };
})();