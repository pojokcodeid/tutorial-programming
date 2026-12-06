/* ============================================================
   tests/smoke.js — uji asap (smoke test) logika aplikasi di Node
   Memuat file aplikasi asli dengan stub browser, lalu menjalankan
   alur: boot DB → registrasi → progres → kuis → ekspor.
   Jalankan: node tests/smoke.js
   ============================================================ */
'use strict';

const fs = require('fs');
const vm = require('vm');
const path = require('path');

const ROOT = path.join(__dirname, '..');

// ---- stub penyimpanan IndexedDB (in-memory) ----
const idbStore = new Map();
const IDBStub = {
  async get(k) { return idbStore.has(k) ? idbStore.get(k) : null; },
  async set(k, v) { idbStore.set(k, v); return true; },
  async remove(k) { idbStore.delete(k); return true; },
  async supports() { return true; }
};

const memStore = new Map(); // localStorage
const memSession = new Map(); // sessionStorage

const ctx = {
  console, TextEncoder, TextDecoder, Uint8Array, ArrayBuffer, Uint32Array, DataView,
  Math, JSON, Date, Promise, atob, btoa, setTimeout, clearTimeout,
  Event: class Event { constructor(type, opts) { this.type = type; this.bubbles = !!(opts && opts.bubbles); } },
  CustomEvent: class CustomEvent { constructor(type, opts) { this.type = type; this.bubbles = !!(opts && opts.bubbles); this.detail = opts && opts.detail; } },
  crypto: { getRandomValues: (a) => { for (let i = 0; i < a.length; i++) a[i] = Math.floor(Math.random() * 256); return a; } },
  location: { hash: '#/', href: 'http://localhost/' },
  navigator: { userAgent: 'node-smoke' },
  addEventListener: () => {},
  localStorage: {
    getItem: k => memStore.has(k) ? memStore.get(k) : null,
    setItem: (k, v) => memStore.set(k, String(v)),
    removeItem: k => memStore.delete(k)
  },
  sessionStorage: {
    getItem: k => memSession.has(k) ? memSession.get(k) : null,
    setItem: (k, v) => memSession.set(k, String(v)),
    removeItem: k => memSession.delete(k)
  },
  indexedDB: null, // tidak dipakai karena IDB di-stub terlebih dahulu
  IDB: IDBStub
};
ctx.window = ctx;
ctx.globalThis = ctx;
vm.createContext(ctx);

async function main() {
  // 1) modul sql.js
  const initSqlJs = require(path.join(ROOT, 'lib', 'sql-wasm.js'));
  ctx.initSqlJs = initSqlJs;

  // 2) muat file aplikasi sesuai urutan index.html (tanpa app.js & tanpa storage.js)
  const order = [
    'lib/sql-wasm.base64.js',
    'js/util.js',
    'js/db.js',          // memakai ctx.IDB (stub) — bukan storage.js
    'js/auth.js',
    'js/progress.js',
    'js/quiz.js',
    'js/autoindent.js',
    'content/html/quiz-questions.js',
    'content/html/basics.js',
    'content/html/text-content.js',
    'content/html/tables-forms.js',
    'content/html/semantics-media.js',
    'content/css/quiz-questions.js',
    'content/css/basics.js',
    'content/css/selectors-properties.js',
    'content/css/box-position.js',
    'content/css/flex-grid-responsive.js',
    'content/css/effects-variables.js',
    'content/css/practices.js',
    'content/js/quiz-questions.js',
    'content/js/basics.js',
    'content/js/variables.js',
    'content/js/operators.js',
    'content/js/control-flow.js',
    'content/js/data-structures.js',
    'content/js/functions.js',
    'content/js/dom-events.js',
    'content/js/dom-bom.js',
    'content/js/advanced.js',
    'content/js/oop.js',
    'content/typescript/quiz-questions.js',
    'content/typescript/basics.js',
    'content/typescript/types.js',
    'content/typescript/composite.js',
    'content/typescript/advanced-types.js',
    'content/typescript/flow.js',
    'content/typescript/data-structures.js',
    'content/typescript/functions.js',
    'content/typescript/interfaces.js',
    'content/typescript/oop.js',
    'content/typescript/generics.js',
    'content/typescript/modules.js',
    'content/typescript/decorators.js',
    'content/http/quiz-questions.js',
    'content/http/01-persiapan-laboratorium.js',
    'content/http/02-fondasi-http.js',
    'content/http/03-request-response.js',
    'content/http/04-url-query-body.js',
    'content/http/05-method-semantik.js',
    'content/http/06-status-code.js',
    'content/http/07-header-penting.js',
    'content/http/08-body-negotiation.js',
    'content/http/09-cookie-session.js',
    'content/http/10-autentikasi-otorisasi.js',
    'content/http/11-caching-conditional.js',
    'content/http/12-https-tls.js',
    'content/http/13-cors-keamanan.js',
    'content/http/14-http-versi.js',
    'content/http/15-proxy-cdn.js',
    'content/http/16-desain-api.js',
    'content/http/17-debugging-curl.js',
    'content/http/18-testing-diagnosis.js',
    'content/http/19-proyek-akhir.js',
    'content/restfulapi/quiz-questions.js',
    'content/restfulapi/01-apa-itu-api.js',
    'content/restfulapi/02-client-server-request-response.js',
    'content/restfulapi/03-url-endpoint.js',
    'content/restfulapi/04-http-method.js',
    'content/restfulapi/05-status-code.js',
    'content/restfulapi/06-json.js',
    'content/restfulapi/07-path-query-body.js',
    'content/restfulapi/08-http-headers.js',
    'content/restfulapi/09-apa-itu-rest.js',
    'content/restfulapi/10-merancang-endpoint.js',
    'content/restfulapi/11-format-response-error.js',
    'content/restfulapi/12-safe-idempotent.js',
    'content/restfulapi/13-postman-curl.js',
    'content/restfulapi/14-panggil-api-dari-kode.js',
    'content/restfulapi/15-proyek-mini-rangkuman.js',
    'content/git/quiz-questions.js',
    'content/git/pengenalan.js',
    'content/git/instalasi.js',
    'content/git/workflow-dasar.js',
    'content/git/riwayat-revisi.js',
    'content/git/cabang.js',
    'content/git/remote.js',
    'content/git/lanjutan.js',
    'content/sql/quiz-questions.js',
    'content/sql/pengenalan.js',
    'content/sql/query-dasar.js',
    'content/sql/dml-ddl.js',
    'content/sql/group-join.js',
    'content/sql/query-lanjutan.js',
    'content/sql/performa.js',
    'content/sql/transaksi.js',
    'content/react/quiz-questions.js',
    'content/react/pengenalan-setup.js',
    'content/react/jsx-components.js',
    'content/react/state-rendering.js',
    'content/react/hooks.js',
    'content/react/forms-routing.js',
    'content/react/state-management.js',
    'content/react/advanced.js',
    'content/react/ecosystem.js',
    'content/reactproject/quiz-questions.js',
    'content/reactproject/01-pengenalan-setup.js',
    'content/reactproject/02-json-server.js',
    'content/reactproject/03-custom-component.js',
    'content/reactproject/04-routing.js',
    'content/reactproject/05-context.js',
    'content/reactproject/06-axios.js',
    'content/reactproject/07-auth-authorization.js',
    'content/reactproject/08-refresh-token.js',
    'content/gorestapi/quiz-questions.js',
    'content/gorestapi/01-pengenalan-arsitektur.js',
    'content/gorestapi/02-setup-konfigurasi.js',
    'content/gorestapi/03-koneksi-mariadb.js',
    'content/gorestapi/04-model-repository.js',
    'content/gorestapi/05-handler-crud.js',
    'content/gorestapi/06-auth-jwt.js',
    'content/gorestapi/07-authorization-middleware.js',
    'content/gorestapi/08-unit-testing.js',
    'content/gorestapi/09-integration-testing.js',
    'content/gorestapi/10-proyek-scalable.js',
    'content/gogui/quiz-questions.js',
    'content/gogui/01-pengenalan-proyek.js',
    'content/gogui/02-jendela-widget.js',
    'content/gogui/03-daftar-list.js',
    'content/gogui/04-form-validasi.js',
    'content/gogui/05-database-repository.js',
    'content/gogui/06-crud-dialog.js',
    'content/gogui/07-filter-pencarian.js',
    'content/gogui/08-arsitektur-testing.js',
    'content/gogui/09-tugas-latar-tema.js',
    'content/gogui/10-build-rilis.js',
    'content/lucee/quiz-questions.js',
    'content/lucee/01-pengenalan-setup.js',
    'content/lucee/02-sintaks-dasar.js',
    'content/lucee/03-variabel-scope.js',
    'content/lucee/04-kontrol-perulangan.js',
    'content/lucee/05-struktur-data.js',
    'content/lucee/06-koneksi-database.js',
    'content/lucee/07-query-crud.js',
    'content/lucee/08-orm.js',
    'content/lucee/09-fungsi-udf.js',
    'content/lucee/10-cfc.js',
    'content/lucee/11-modularisasi.js',
    'content/lucee/12-lifecycle-appcfc.js',
    'content/lucee/13-oop.js',
    'content/lucee/14-di-wirebox.js',
    'content/lucee/15-rest-api.js',
    'content/lucee/16-json-xml-jwt.js',
    'content/lucee/17-admin-konfigurasi.js',
    'content/lucee/18-integrasi-java.js',
    'content/lucee/19-testing-quality.js',
    'content/lucee/20-devops-security.js',
    'content/luceemvc/quiz-questions.js',
    'content/luceemvc/01-mvc-fondasi.js',
    'content/luceemvc/02-env-config.js',
    'content/luceemvc/03-mvc-router.js',
    'content/luceemvc/04-mvc-controller-view.js',
    'content/luceemvc/05-mvc-model-validasi.js',
    'content/luceemvc/06-mvc-rilis.js',
    'content/jenkins/quiz-questions.js',
    'content/jenkins/01-pengantar-cicd.js',
    'content/jenkins/02-instalasi-jenkins.js',
    'content/jenkins/03-administrasi-plugin.js',
    'content/jenkins/04-keamanan-kredensial.js',
    'content/jenkins/05-freestyle-job.js',
    'content/jenkins/06-pipeline-deklaratif.js',
    'content/jenkins/07-pipeline-terprogram.js',
    'content/jenkins/08-pipeline-lanjutan.js',
    'content/jenkins/09-git-webhook-multibranch.js',
    'content/jenkins/10-validasi-pull-request.js',
    'content/jenkins/11-agent-statis.js',
    'content/jenkins/12-agent-dinamis.js',
    'content/jenkins/13-shared-library.js',
    'content/jenkins/14-hardening-jcasc.js',
    'content/jenkins/15-integrasi-ekosistem.js',
    'content/jenkins/16-praktik-proyek.js',
    'content/rabbitmq/quiz-questions.js',
    'content/rabbitmq/01-pengantar-broker.js',
    'content/rabbitmq/02-setup-podman.js',
    'content/rabbitmq/03-arsitektur-dasar.js',
    'content/rabbitmq/04-exchange-default-direct.js',
    'content/rabbitmq/05-exchange-fanout-topic.js',
    'content/rabbitmq/06-exchange-headers-routing.js',
    'content/rabbitmq/07-durability-persistence.js',
    'content/rabbitmq/08-consumer-acknowledgement.js',
    'content/rabbitmq/09-prefetch-fair-dispatch.js',
    'content/rabbitmq/10-dead-letter-exchange.js',
    'content/rabbitmq/11-ttl-priority-queue.js',
    'content/rabbitmq/12-integrasi-nodejs.js',
    'content/rabbitmq/13-integrasi-go.js',
    'content/rabbitmq/14-integrasi-java.js',
    'content/rabbitmq/15-cluster-high-availability.js',
    'content/rabbitmq/16-federation-shovel.js',
    'content/rabbitmq/17-keamanan-vhost-tls.js',
    'content/rabbitmq/18-monitoring-prometheus.js',
    'content/rabbitmq/19-tuning-production.js',
    'content/rabbitmq/20-praktik-proyek.js',
    'content/redis/quiz-questions.js',
    'content/redis/01-fondasi-redis.js',
    'content/redis/02-instalasi-cli.js',
    'content/redis/03-struktur-data.js',
    'content/redis/04-expiration-ttl-keydesign.js',
    'content/redis/05-cache-database.js',
    'content/redis/06-integrasi-go.js',
    'content/redis/07-transaksi-atomik.js',
    'content/redis/08-pubsub-streams-lock.js',
    'content/redis/09-session-ratelimit-keamanan.js',
    'content/redis/10-persistence-recovery.js',
    'content/redis/11-memory-performa.js',
    'content/redis/12-high-availability.js',
    'content/redis/13-observability-monitoring.js',
    'content/redis/14-docker-cicd.js',
    'content/redis/15-microservices.js',
    'content/redis/16-praktik-proyek.js',
    'content/fullstack/quiz-questions.js',
    'content/fullstack/01-pengenalan-arsitektur.js',
    'content/fullstack/02-setup-podman.js',
    'content/fullstack/03-database-mariadb.js',
    'content/fullstack/04-backend-go-fondasi.js',
    'content/fullstack/05-product-service-crud.js',
    'content/fullstack/06-cache-redis.js',
    'content/fullstack/07-order-service.js',
    'content/fullstack/08-rabbitmq-publisher.js',
    'content/fullstack/09-notification-service.js',
    'content/fullstack/10-frontend-react.js',
    'content/fullstack/11-integrasi-frontend.js',
    'content/fullstack/12-containerisasi-rilis.js',
    'content/micro-frontend/quiz-questions.js',
    'content/micro-frontend/01-konsep.js',
    'content/micro-frontend/02-anatomi-komposisi.js',
    'content/micro-frontend/03-persiapan-monorepo.js',
    'content/micro-frontend/04-shell-react.js',
    'content/micro-frontend/05-remote-module-federation.js',
    'content/micro-frontend/06-routing-kontrak.js',
    'content/micro-frontend/07-state-event.js',
    'content/micro-frontend/08-design-system.js',
    'content/micro-frontend/09-data-api.js',
    'content/micro-frontend/10-auth-otorisasi.js',
    'content/micro-frontend/11-manifest-flags.js',
    'content/micro-frontend/12-resilience.js',
    'content/micro-frontend/13-testing.js',
    'content/micro-frontend/14-observability.js',
    'content/micro-frontend/15-performa.js',
    'content/micro-frontend/16-rilis-rollback.js',
    'content/micro-frontend/17-cicd-tim.js',
    'content/micro-frontend/18-migrasi-legacy.js',
    'content/micro-frontend/19-governance.js',
    'content/micro-frontend/20-proyek-akhir.js',
    'content/graphql/quiz-questions.js',
    'content/graphql/01-pengenalan-graphql.js',
    'content/graphql/02-tiga-operasi-graphql.js',
    'content/graphql/03-menulis-query.js',
    'content/graphql/04-mutation-dan-variables.js',
    'content/graphql/05-schema-sdl.js',
    'content/graphql/06-resolvers.js',
    'content/graphql/07-setup-server-prisma.js',
    'content/graphql/08-pagination-dan-filtering.js',
    'content/graphql/09-apollo-client-react.js',
    'content/graphql/10-normalized-cache-codegen.js',
    'content/graphql/11-n-plus-1-dataloader.js',
    'content/graphql/12-keamanan-otorisasi.js',
    'content/graphql/13-subscriptions-realtime.js',
    'content/graphql/14-apollo-federation.js',
    'content/gographql/quiz-questions.js',
    'content/gographql/01-pengenalan-proyek.js',
    'content/gographql/02-skema-dan-model.js',
    'content/gographql/03-query-resolver-gorm.js',
    'content/gographql/04-mutation-crud.js',
    'content/gographql/05-context-otorisasi.js',
    'content/gographql/06-menjalankan-rilis.js',
    'content/nginx/quiz-questions.js',
    'content/nginx/01-apa-itu-nginx.js',
    'content/nginx/02-arsitektur-lifecycle.js',
    'content/nginx/03-struktur-konfigurasi.js',
    'content/nginx/04-mengelola-konfigurasi.js',
    'content/nginx/05-static-web-server.js',
    'content/nginx/06-file-403-404-spa.js',
    'content/nginx/07-location-matching.js',
    'content/nginx/08-rewrite-redirect-error.js',
    'content/nginx/09-virtual-host.js',
    'content/nginx/10-reverse-proxy-dasar.js',
    'content/nginx/11-reverse-proxy-lanjutan.js',
    'content/nginx/12-load-balancing.js',
    'content/nginx/13-https-tls.js',
    'content/nginx/14-caching-performance.js',
    'content/nginx/15-security-hardening.js',
    'content/nginx/16-logging-troubleshooting.js',
    'content/nginx/17-best-practices-deployment.js',
    'content/nginx/18-capstone-gateway.js',
    'content/haproxy/quiz-questions.js',
    'content/haproxy/01-persiapan-lab-podman.js',
    'content/haproxy/02-fondasi-proxy.js',
    'content/haproxy/03-instalasi-reverse-proxy.js',
    'content/haproxy/04-load-balancing.js',
    'content/haproxy/05-health-check-resilience.js',
    'content/haproxy/06-acl-routing.js',
    'content/haproxy/07-tls-https.js',
    'content/haproxy/08-monitoring-observability.js',
    'content/haproxy/09-high-availability.js',
    'content/haproxy/10-performance-tuning.js',
    'content/haproxy/11-advanced-operations.js',
    'content/haproxy/12-troubleshooting-production.js',
    'content/haproxy/13-capstone-multi-service.js',
    'content/elasticsearch/quiz-questions.js',
    'content/elasticsearch/01-fundamental-search-engine.js',
    'content/elasticsearch/02-setup-elasticsearch-podman.js',
    'content/elasticsearch/03-rest-api-crud.js',
    'content/elasticsearch/04-index-mapping.js',
    'content/elasticsearch/05-query-dsl-dasar.js',
    'content/elasticsearch/06-advanced-search-aggregation.js',
    'content/elasticsearch/07-analyzer-text-processing.js',
    'content/elasticsearch/08-cluster-sharding.js',
    'content/elasticsearch/09-performance-optimasi.js',
    'content/elasticsearch/10-pagination-skala.js',
    'content/elasticsearch/11-security-elasticsearch.js',
    'content/elasticsearch/12-backup-restore.js',
    'content/elasticsearch/13-integrasi-backend.js',
    'content/elasticsearch/14-capstone-product-search.js',
    'content/apache-kafka/quiz-questions.js',
    'content/apache-kafka/01-pengantar-event-streaming.js',
    'content/apache-kafka/02-konsep-inti-kafka.js',
    'content/apache-kafka/03-setup-environment.js',
    'content/apache-kafka/04-kraft-vs-zookeeper.js',
    'content/apache-kafka/05-kafka-cli.js',
    'content/apache-kafka/06-topic-partition.js',
    'content/apache-kafka/07-offset-dan-lag.js',
    'content/apache-kafka/08-replication-durability.js',
    'content/apache-kafka/09-producer.js',
    'content/apache-kafka/10-consumer.js',
    'content/apache-kafka/11-consumer-group-rebalance.js',
    'content/apache-kafka/12-integrasi-event-driven.js',
    'content/apache-kafka/13-desain-event.js',
    'content/apache-kafka/14-delivery-semantics.js',
    'content/apache-kafka/15-transactional-outbox.js',
    'content/apache-kafka/16-error-handling-dlt.js',
    'content/apache-kafka/17-schema-registry.js',
    'content/apache-kafka/18-kafka-connect-cdc.js',
    'content/apache-kafka/19-kafka-streams-ksqldb.js',
    'content/apache-kafka/20-security-acl.js',
    'content/apache-kafka/21-monitoring-observability.js',
    'content/apache-kafka/22-storage-retention-recovery.js',
    'content/apache-kafka/23-performance-tuning.js',
    'content/apache-kafka/24-arsitektur-lanjutan.js',
    'content/apache-kafka/25-proyek-akhir.js',
    'content/nextjs/quiz-questions.js',
    'content/nextjs/01-pengenalan-nextjs.js',
    'content/nextjs/02-instalasi-setup.js',
    'content/nextjs/03-file-based-routing.js',
    'content/nextjs/04-nested-dynamic-routes.js',
    'content/nextjs/05-navigasi-route-groups.js',
    'content/nextjs/06-parallel-intercepting-routes.js',
    'content/nextjs/07-server-client-components.js',
    'content/nextjs/08-hydration-strategi-rendering.js',
    'content/nextjs/09-suspense-streaming.js',
    'content/nextjs/10-data-fetching.js',
    'content/nextjs/11-caching-revalidation.js',
    'content/nextjs/12-mutasi-data.js',
    'content/nextjs/13-route-handlers.js',
    'content/nextjs/14-middleware-upload.js',
    'content/nextjs/15-server-actions.js',
    'content/nextjs/16-database-orm.js',
    'content/nextjs/17-authentication.js',
    'content/nextjs/18-authorization-security.js',
    'content/nextjs/19-seo-metadata.js',
    'content/nextjs/20-optimasi-media-js.js',
    'content/nextjs/21-optimistic-ui-i18n.js',
    'content/nextjs/22-performance-web-vitals.js',
    'content/nextjs/23-testing-monitoring.js',
    'content/nextjs/24-deployment-production.js',
    'content/nextjs/25-final-project-employee.js',
    'content/svelte/quiz-questions.js',
    'content/svelte/01-mengenal-svelte.js',
    'content/svelte/02-component-template-syntax.js',
    'content/svelte/03-reactivity-runes.js',
    'content/svelte/04-props-composition.js',
    'content/svelte/05-event-handling-bindings.js',
    'content/svelte/06-forms-validasi.js',
    'content/svelte/07-lifecycle-dom-actions.js',
    'content/svelte/08-state-sharing-context.js',
    'content/svelte/09-advanced-template-ui-patterns.js',
    'content/svelte/10-advanced-reactivity.js',
    'content/svelte/11-typescript-svelte.js',
    'content/svelte/12-testing-component.js',
    'content/svelte/13-accessibility-performance.js',
    'content/svelte/14-svelte-expert-patterns.js',
    'content/svelte/15-capstone-project.js',
    'content/nuxt/quiz-questions.js',
    'content/nuxt/01-pengenalan-nuxt.js',
    'content/nuxt/02-setup-project-nuxt.js',
    'content/nuxt/03-struktur-direktori.js',
    'content/nuxt/04-auto-imports.js',
    'content/nuxt/05-fondasi-vue-untuk-nuxt.js',
    'content/nuxt/06-file-based-routing.js',
    'content/nuxt/07-dynamic-nested-routes.js',
    'content/nuxt/08-navigasi-route-param.js',
    'content/nuxt/09-layouts.js',
    'content/nuxt/10-route-middleware.js',
    'content/nuxt/11-error-loading.js',
    'content/nuxt/12-data-fetching.js',
    'content/nuxt/13-mutation-form.js',
    'content/nuxt/14-state-nuxt.js',
    'content/nuxt/15-pinia-nuxt.js',
    'content/nuxt/16-rendering-modes.js',
    'content/nuxt/17-prerendering-ssg.js',
    'content/nuxt/18-seo-meta.js',
    'content/nuxt/19-server-routes.js',
    'content/nuxt/20-server-middleware.js',
    'content/nuxt/21-autentikasi-session.js',
    'content/nuxt/22-oauth-jwt.js',
    'content/nuxt/23-performance.js',
    'content/nuxt/24-testing.js',
    'content/nuxt/25-deployment.js',
    'content/nuxt/26-project-akhir.js',
    'content/angular/quiz-questions.js',
    'content/angular/01-setup-angular-cli.js',
    'content/angular/02-angular-fundamentals.js',
    'content/angular/03-components-templates.js',
    'content/angular/04-data-binding-event.js',
    'content/angular/05-signals-reactivity.js',
    'content/angular/06-component-communication.js',
    'content/angular/07-services-dependency-injection.js',
    'content/angular/08-routing-navigation.js',
    'content/angular/09-route-guards.js',
    'content/angular/10-forms-validation.js',
    'content/angular/11-http-client-api.js',
    'content/angular/12-http-interceptors.js',
    'content/angular/13-rxjs-angular.js',
    'content/angular/14-authentication-authorization.js',
    'content/angular/15-state-management-signals-rxjs.js',
    'content/angular/16-directives-pipes-projection.js',
    'content/angular/17-advanced-angular.js',
    'content/angular/18-testing-angular.js',
    'content/angular/19-architecture-ui-ecosystem.js',
    'content/angular/20-performance-security.js',
    'content/angular/21-build-deployment-cicd.js',
    'content/angular/22-capstone-employee-management.js',
    'content/htmx/quiz-questions.js',
    'content/htmx/01-dasar-paradigma-htmx.js',
    'content/htmx/02-http-request-htmx.js',
    'content/htmx/03-target-swap-lifecycle.js',
    'content/htmx/04-trigger-debounce-live-search.js',
    'content/htmx/05-form-validasi-upload.js',
    'content/htmx/06-loading-error-sync.js',
    'content/htmx/07-pola-ui-crud-modal.js',
    'content/htmx/08-hx-boost-browser-history.js',
    'content/htmx/09-event-lifecycle-integrasi-js.js',
    'content/htmx/10-keamanan-htmx.js',
    'content/htmx/11-arsitektur-backend-header.js',
    'content/htmx/12-testing-debugging-performa.js',
    'content/htmx/13-sse-websockets-polling.js',
    'content/htmx/14-capstone-task-tracker.js',
    'content/alpine/quiz-questions.js',
    'content/alpine/01-pengenalan-setup-alpine.js',
    'content/alpine/02-state-binding-data.js',
    'content/alpine/03-event-conditional-list.js',
    'content/alpine/04-form-binding-x-model.js',
    'content/alpine/05-magic-properties-reaktivitas.js',
    'content/alpine/06-lifecycle-komponen.js',
    'content/alpine/07-komponen-ui-interaktif.js',
    'content/alpine/08-transisi-animasi-alpine.js',
    'content/alpine/09-reusable-alpine-data.js',
    'content/alpine/10-global-state-alpine-store.js',
    'content/alpine/11-form-kompleks-validasi.js',
    'content/alpine/12-integrasi-api-crud.js',
    'content/alpine/13-plugin-resmi-alpine.js',
    'content/alpine/14-vite-dan-backend-template.js',
    'content/alpine/15-aksesibilitas-keamanan-testing-performa.js',
    'content/alpine/16-capstone-employee-directory.js',
    'content/tailwind/quiz-questions.js',
    'content/tailwind/01-filosofi-cara-kerja-tailwind.js',
    'content/tailwind/02-instalasi-konfigurasi-tooling.js',
    'content/tailwind/03-skala-spacing-dan-sizing.js',
    'content/tailwind/04-sistem-warna-dan-tipografi.js',
    'content/tailwind/05-efek-visual-border-shadow-gradien.js',
    'content/tailwind/06-flexbox-dan-css-grid.js',
    'content/tailwind/07-posisi-tumpukan-dan-layout.js',
    'content/tailwind/08-responsive-mobile-first-container-queries.js',
    'content/tailwind/09-state-form-dan-pseudo-variants.js',
    'content/tailwind/10-relational-variants-group-peer-has.js',
    'content/tailwind/11-transisi-transformasi-dan-animasi.js',
    'content/tailwind/12-dark-mode-dan-multi-theming.js',
    'content/tailwind/13-escape-hatches-arbitrary.js',
    'content/tailwind/14-directives-apply-utility-dan-plugin.js',
    'content/tailwind/15-komponen-clsx-tailwind-merge-cva.js',
    'content/tailwind/16-code-quality-prettier-dan-optimasi.js',
    'content/tailwind/17-praktik-interaktif-tanpa-js.js',
    'content/tailwind/18-capstone-design-system-komponen.js',
    'content/laravel/quiz-questions.js',
    'content/laravel/01-pengenalan-env-podman.js',
    'content/laravel/02-routing-dan-alur-request.js',
    'content/laravel/03-controller-request-response.js',
    'content/laravel/04-blade-template-dan-vite.js',
    'content/laravel/05-migration-model-eloquent-dasar.js',
    'content/laravel/06-eloquent-relasi-n1-seeder.js',
    'content/laravel/07-validasi-form-request-error.js',
    'content/laravel/08-authentication-dan-authorization.js',
    'content/laravel/09-file-storage-dan-upload.js',
    'content/laravel/10-rest-api-resource-sanctum.js',
    'content/laravel/11-service-container-di-provider.js',
    'content/laravel/12-events-listeners-mail-notifications.js',
    'content/laravel/13-queue-jobs-dan-worker.js',
    'content/laravel/14-cache-session-redis-optimasi.js',
    'content/laravel/15-testing-phpunit-pest-fake.js',
    'content/laravel/16-fitur-lanjut-scheduler-transaction.js',
    'content/laravel/17-security-laravel.js',
    'content/laravel/18-deployment-podman-production.js',
    'content/laravel/19-arsitektur-mahir-modular-ddd.js',
    'content/laravel/20-capstone-proyek-podman-stack.js',
    'content/rust/quiz-questions.js',
    'content/rust/01-pengenalan-rust-dan-tooling.js',
    'content/rust/02-variabel-tipe-data-dan-ekspresi.js',
    'content/rust/03-fungsi-dan-kontrol-alur.js',
    'content/rust/04-proyek-cli-fase-1.js',
    'content/rust/05-stack-heap-dan-ownership.js',
    'content/rust/06-references-dan-borrowing.js',
    'content/rust/07-slice-string-dan-array.js',
    'content/rust/08-struct-dan-enum.js',
    'content/rust/09-pattern-matching.js',
    'content/rust/10-error-handling.js',
    'content/rust/11-modul-dan-manajemen-proyek.js',
    'content/rust/12-proyek-todolist-cli.js',
    'content/rust/13-standard-collections.js',
    'content/rust/14-generics-dan-traits.js',
    'content/rust/15-lifetimes.js',
    'content/rust/16-testing.js',
    'content/rust/17-proyek-minigrep.js',
    'content/rust/18-closures-dan-function-traits.js',
    'content/rust/19-iterators.js',
    'content/rust/20-smart-pointers.js',
    'content/rust/21-concurrency.js',
    'content/rust/22-proyek-web-server-multithread.js',
    'content/rust/23-async-rust-tokio.js',
    'content/rust/24-unsafe-macros-dan-ffi.js',
    'content/rust/25-ekosistem-dan-spesialisasi.js',
    'content/axum/quiz-questions.js',
    'content/axum/01-pengenalan-axum-dan-podman.js',
    'content/axum/02-routing-dan-handler.js',
    'content/axum/03-extractor-request-axum.js',
    'content/axum/04-response-dan-into-response.js',
    'content/axum/05-state-dan-dependency-sharing.js',
    'content/axum/06-error-handling-dan-validasi.js',
    'content/axum/07-middleware-dan-ekosistem-tower.js',
    'content/axum/08-integrasi-database-sqlx.js',
    'content/axum/09-rest-api-crud-dan-transaksi.js',
    'content/axum/10-authentication-argon2-jwt.js',
    'content/axum/11-authorization-rbac-dan-keamanan-auth.js',
    'content/axum/12-testing-api-axum.js',
    'content/axum/13-dokumentasi-openapi-utoipa.js',
    'content/axum/14-arsitektur-modular-dan-shutdown.js',
    'content/axum/15-performa-keamanan-observability-podman.js',
    'content/axum/16-proyek-akhir-manajemen-perusahaan.js',
    'content/rustrestapi/quiz-questions.js',
    'content/rustrestapi/01-persiapan-environment-dan-arsitektur.js',
    'content/rustrestapi/02-async-rust-untuk-backend.js',
    'content/rustrestapi/03-http-server-dengan-axum.js',
    'content/rustrestapi/04-dto-dan-serde.js',
    'content/rustrestapi/05-koneksi-mariadb-sqlx.js',
    'content/rustrestapi/06-migration-database.js',
    'content/rustrestapi/07-crud-rest-api.js',
    'content/rustrestapi/08-arsitektur-modular.js',
    'content/rustrestapi/09-validasi-dan-error-handling.js',
    'content/rustrestapi/10-relasi-pagination-transaksi.js',
    'content/rustrestapi/11-authentication-authorization.js',
    'content/rustrestapi/12-middleware-cors-keamanan.js',
    'content/rustrestapi/13-testing-rest-api.js',
    'content/rustrestapi/14-dokumentasi-openapi.js',
    'content/rustrestapi/15-logging-observability.js',
    'content/rustrestapi/16-optimasi-performa.js',
    'content/rustrestapi/17-deployment-podman.js',
    'content/rustrestapi/18-materi-lanjutan-mahir.js',
    'content/rustrestapi/19-proyek-akhir-inventory-order.js',
    'js/content.js'
  ];
  for (const f of order) {
    const src = fs.readFileSync(path.join(ROOT, f), 'utf8');
    vm.runInContext(src, ctx, { filename: f });
  }

  const DB = vm.runInContext('DB', ctx);
  const Auth = vm.runInContext('Auth', ctx);
  const Progress = vm.runInContext('Progress', ctx);
  const Quiz = vm.runInContext('Quiz', ctx);
  const Util = vm.runInContext('Util', ctx);
  const CONTENT = vm.runInContext('CONTENT', ctx);

  /* ---- konten CSS: setiap topik di info.md wajib ada ---- */
  const TOPIK_CSS = [
    'pengenalan-cara-menambahkan-css', 'selektor-css', 'properti-dasar',
    'unit-ukuran', 'text-styling', 'box-model', 'display-dan-visibilitas',
    'position', 'z-index-dan-layering', 'flexbox-dasar', 'grid-layout',
    'media-query-responsive', 'pseudo-class-dan-pseudo-element',
    'transition-dan-animasi-dasar', 'box-shadow-dan-text-shadow',
    'css-variable', 'best-praktis-penulisan-css', 'css-reset-dan-normalize'
  ];
  const JENIS_SECTION = ['text', 'example', 'tip', 'warn', 'live', 'vocab'];

  const results = [];
  const check = (name, cond) => { results.push([name, !!cond]); console.log((cond ? '✓ ' : '✗ ') + name); };

  // 3) boot DB
  const r = await DB.init();
  check('DB.init sukses', r.ok === true && DB.isReady());

  // 4) konten terdaftar
  check('13 pelajaran HTML', CONTENT.html.lessons.length === 13);
  check('24 soal kuis', CONTENT.html.quizPool.length === 24);
  check('judul pelajaran pertama', CONTENT.html.lessons[0].title === 'Apa itu HTML?');
  const types = new Set();
  CONTENT.html.lessons.forEach(l => l.sections.forEach(s => types.add(s.type)));
  check('semua jenis section dipakai', ['text','example','tip','warn','live','vocab'].every(t => types.has(t)));

  // 4a2) konten HTTP: 19 pelajaran + 40 soal kuis + laboratorium lokal
  const httpC = CONTENT.get('http');
  check('HTTP terdaftar & status ready', !!httpC && httpC.status === 'ready');
  check('19 pelajaran HTTP', httpC.lessons.length === 19);
  const httpIds = httpC.lessons.map(l => l.id);
  check('id pelajaran HTTP unik', new Set(httpIds).size === httpIds.length);
  check('judul, durasi, bab, intro, objectives & recap HTTP terisi',
    httpC.lessons.every(l => l.title && /^[\d]+([–-][\d]+)? menit$/.test(l.duration) &&
      l.chapter && Array.isArray(l.intro) && l.intro.length === 3 &&
      Array.isArray(l.objectives) && l.objectives.length === 4 &&
      Array.isArray(l.recap) && l.recap.length === 4));
  let httpBadSection = 0, httpFig = 0;
  for (const l of httpC.lessons) {
    const typesL = new Set(l.sections.map(s => s.type));
    if (typesL.size < 3) httpBadSection++;
    if (l.sections.some(s => s.type === 'text' && /<figure class="fig">/.test(s.html || ''))) httpFig++;
    if (!l.sections.some(s => s.type === 'vocab' && Array.isArray(s.items) && s.items.length >= 5)) httpBadSection++;
    if (!l.sections.some(s => s.type === 'tip' || s.type === 'warn')) httpBadSection++;
    if (!l.sections.some(s => s.type === 'example' && s.code)) httpBadSection++;
    for (const s of l.sections) {
      if (s.type === 'example') {
        if (s.output !== false || !s.explain || s.explain.length < 2) httpBadSection++;
        if ((s.code || '').includes('`') || (s.code || '').includes('${')) httpBadSection++;
      }
      if (s.type === 'live') httpBadSection++;
    }
  }
  check('struktur section pelajaran HTTP valid', httpBadSection === 0);
  check('figur ilustrasi HTTP tersebar (>= 4 pelajaran)', httpFig >= 4);
  check('40 soal kuis HTTP lengkap (4 opsi, jawaban & penjelasan) & id unik httpNN',
    httpC.quizPool.length === 40 &&
    new Set(httpC.quizPool.map(q => q.id)).size === httpC.quizPool.length &&
    httpC.quizPool.every(q => /^http\d{2}$/.test(q.id)) &&
    !httpC.quizPool.some(q =>
      !q.id || !q.q || !Array.isArray(q.options) || q.options.length !== 4 ||
      typeof q.answer !== 'number' || q.answer < 0 || q.answer > 3 || !q.explain));
  const httpRefs = (httpC.refs || []).map(r => r.url);
  check('rujukan HTTP (MDN, RFC 9110, RFC 9111, curl)',
    ['https://developer.mozilla.org/en-US/docs/Web/HTTP',
     'https://www.rfc-editor.org/rfc/rfc9110',
     'https://www.rfc-editor.org/rfc/rfc9111',
     'https://curl.se/docs/']
      .every(u => httpRefs.includes(u)));
  check('laboratorium HTTP tersedia (server, proxy, tes, README, kumpulan request, logo)',
    fs.existsSync(path.join(ROOT, 'examples/http-lab/server.js')) &&
    fs.existsSync(path.join(ROOT, 'examples/http-lab/proxy.js')) &&
    fs.existsSync(path.join(ROOT, 'examples/http-lab/lab.test.js')) &&
    fs.existsSync(path.join(ROOT, 'examples/http-lab/README.md')) &&
    fs.existsSync(path.join(ROOT, 'examples/http-lab/requests.http')) &&
    fs.existsSync(path.join(ROOT, 'assets/logos/http.svg')));
  check('logo HTTP berformat SVG',
    fs.readFileSync(path.join(ROOT, 'assets/logos/http.svg'), 'utf8').includes('<svg'));

  // 4a2) konten Dasar RESTful API: 15 pelajaran + 40 soal kuis
  const rstC = CONTENT.get('restfulapi');
  check('Dasar RESTful API terdaftar & status ready', !!rstC && rstC.status === 'ready');
  check('15 pelajaran Dasar RESTful API', rstC.lessons.length === 15);
  const rstIds = rstC.lessons.map(l => l.id);
  check('id pelajaran Dasar RESTful API unik', new Set(rstIds).size === rstIds.length);
  check('judul, durasi, bab, intro, objectives & recap Dasar RESTful API terisi',
    rstC.lessons.every(l => l.title && /^\d+ menit$/.test(l.duration) &&
      l.chapter && l.intro && l.intro.length && l.objectives && l.objectives.length &&
      l.recap && l.recap.length));
  let rstBadSection = 0;
  for (const l of rstC.lessons) {
    if (!l.sections.some(s => s.type === 'example' && s.code && s.output === false)) rstBadSection++;
    if (!l.sections.some(s => s.type === 'vocab' && s.items.length >= 5)) rstBadSection++;
    if (!l.sections.some(s => s.type === 'tip' || s.type === 'warn')) rstBadSection++;
    for (const s of l.sections) {
      if (s.type === 'example' && (!s.explain || s.explain.length < 2)) rstBadSection++;
      if (s.type === 'live' &&
        (s.lang !== 'html' || !/<!DOCTYPE/i.test(s.initial || '') || !s.hint)) rstBadSection++;
    }
  }
  check('struktur section pelajaran Dasar RESTful API valid (contoh + vocab + tip/warn + live)',
    rstBadSection === 0);
  check('latihan interaktif (live) tersebar di semua pelajaran Dasar RESTful API',
    rstC.lessons.every(l => l.sections.some(s => s.type === 'live')));
  check('40 soal kuis Dasar RESTful API lengkap (4 opsi, jawaban & penjelasan) & id unik restfulNN',
    rstC.quizPool.length === 40 &&
    new Set(rstC.quizPool.map(q => q.id)).size === rstC.quizPool.length &&
    rstC.quizPool.every(q => /^restful\d{2}$/.test(q.id)) &&
    !rstC.quizPool.some(q =>
      !q.id || !q.q || !Array.isArray(q.options) || q.options.length !== 4 ||
      typeof q.answer !== 'number' || q.answer < 0 || q.answer > 3 || !q.explain));
  const rstRefs = (rstC.refs || []).map(r => r.url);
  check('rujukan Dasar RESTful API (restfulapi.net, MDN, JSONPlaceholder, PokéAPI, Postman)',
    ['https://restfulapi.net/',
     'https://developer.mozilla.org/en-US/docs/Web/HTTP',
     'https://jsonplaceholder.typicode.com/',
     'https://pokeapi.co/',
     'https://learning.postman.com/']
      .every(u => rstRefs.includes(u)));
  check('logo restful.svg berformat SVG',
    fs.readFileSync(path.join(ROOT, 'assets/logos/restful.svg'), 'utf8').includes('<svg'));

  // 4a3) konten Nginx: 18 pelajaran + 40 soal kuis + lab Podman
  const ngxC = CONTENT.get('nginx');
  check('Nginx terdaftar & status ready', !!ngxC && ngxC.status === 'ready');
  check('18 pelajaran Nginx', ngxC.lessons.length === 18);
  const ngxIds = ngxC.lessons.map(l => l.id);
  check('id pelajaran Nginx unik', new Set(ngxIds).size === ngxIds.length);
  check('judul, durasi, bab, intro, objectives & recap Nginx terisi',
    ngxC.lessons.every(l => l.title && /^\d+([–-]\d+)? menit$/.test(l.duration) &&
      l.chapter && Array.isArray(l.intro) && l.intro.length >= 2 &&
      Array.isArray(l.objectives) && l.objectives.length >= 4 &&
      Array.isArray(l.recap) && l.recap.length >= 4));
  let ngxBadSection = 0;
  for (const l of ngxC.lessons) {
    const typesL = new Set(l.sections.map(s => s.type));
    if (typesL.size < 3) ngxBadSection++;
    if (!l.sections.some(s => s.type === 'text')) ngxBadSection++;
    if (!l.sections.some(s => s.type === 'vocab' && Array.isArray(s.items) && s.items.length >= 5)) ngxBadSection++;
    if (!l.sections.some(s => s.type === 'tip' || s.type === 'warn')) ngxBadSection++;
    if (!l.sections.some(s => s.type === 'example' && s.code && s.output === false)) ngxBadSection++;
    for (const s of l.sections) {
      if (!['text', 'example', 'tip', 'warn', 'vocab'].includes(s.type)) ngxBadSection++;
      if (s.type === 'example') {
        if (!s.explain || s.explain.length < 2) ngxBadSection++;
        if ((s.code || '').includes('`') || (s.code || '').includes('${')) ngxBadSection++;
      }
    }
  }
  check('struktur section pelajaran Nginx valid (contoh + vocab + tip/warn + teks)',
    ngxBadSection === 0);
  check('40 soal kuis Nginx lengkap (4 opsi, jawaban & penjelasan) & id unik nginxNN',
    ngxC.quizPool.length === 40 &&
    new Set(ngxC.quizPool.map(q => q.id)).size === ngxC.quizPool.length &&
    ngxC.quizPool.every(q => /^nginx\d{2}$/.test(q.id)) &&
    !ngxC.quizPool.some(q =>
      !q.id || !q.q || !Array.isArray(q.options) || q.options.length !== 4 ||
      typeof q.answer !== 'number' || q.answer < 0 || q.answer > 3 || !q.explain));
  const ngxRefs = (ngxC.refs || []).map(r => r.url);
  check('rujukan Nginx (nginx.org docs, beginners guide, proxy, upstream, ssl)',
    ['https://nginx.org/en/docs/',
     'https://nginx.org/en/docs/beginners_guide.html',
     'https://nginx.org/en/docs/http/ngx_http_proxy_module.html',
     'https://nginx.org/en/docs/http/ngx_http_upstream_module.html',
     'https://nginx.org/en/docs/http/ngx_http_ssl_module.html']
      .every(u => ngxRefs.includes(u)));
  check('lab Nginx tersedia (compose, konfigurasi, script uji, README, logo)',
    fs.existsSync(path.join(ROOT, 'examples/nginx-lab/compose.yaml')) &&
    fs.existsSync(path.join(ROOT, 'examples/nginx-lab/nginx/nginx.conf')) &&
    fs.existsSync(path.join(ROOT, 'examples/nginx-lab/scripts/test-routing.sh')) &&
    fs.existsSync(path.join(ROOT, 'examples/nginx-lab/scripts/test-proxy.sh')) &&
    fs.existsSync(path.join(ROOT, 'examples/nginx-lab/README.md')) &&
    fs.existsSync(path.join(ROOT, 'assets/logos/nginx.svg')));
  check('logo nginx.svg berformat SVG',
    fs.readFileSync(path.join(ROOT, 'assets/logos/nginx.svg'), 'utf8').includes('<svg'));

  // 4a4) konten HAProxy: 13 pelajaran sesuai roadmap-belajar-haproxy-podman.md + 40 soal kuis
  const hpC = CONTENT.get('haproxy');
  check('HAProxy terdaftar & status ready', !!hpC && hpC.status === 'ready');
  check('13 pelajaran HAProxy', hpC.lessons.length === 13);
  const hpIds = hpC.lessons.map(l => l.id);
  check('id pelajaran HAProxy unik', new Set(hpIds).size === hpIds.length);
  check('judul, durasi, bab, intro, objectives & recap HAProxy terisi',
    hpC.lessons.every(l => l.title && /^\d+([–-]\d+)? menit$/.test(l.duration) &&
      l.chapter && Array.isArray(l.intro) && l.intro.length >= 3 &&
      Array.isArray(l.objectives) && l.objectives.length === 4 &&
      Array.isArray(l.recap) && l.recap.length === 4));
  check('12 level roadmap + capstone terwakili',
    ['Fondasi', 'Konfigurasi Dasar', 'Ketahanan', 'Routing', 'Keamanan',
     'Observabilitas', 'High Availability', 'Performa', 'Operasional', 'Capstone']
      .every(c => hpC.lessons.some(l => l.chapter === c)));
  let hpBadSection = 0, hpFig = 0;
  for (const l of hpC.lessons) {
    const types = new Set(l.sections.map(s => s.type));
    if (types.size < 4) hpBadSection++;
    if (!l.sections.some(s => s.type === 'text')) hpBadSection++;
    const figs = l.sections.filter(s => s.type === 'text' && /<figure class="fig">/.test(s.html || ''));
    if (figs.length !== 1) hpBadSection++; else hpFig++;
    if (!l.sections.some(s => s.type === 'vocab' && Array.isArray(s.items) && s.items.length >= 6)) hpBadSection++;
    if (!l.sections.some(s => s.type === 'tip')) hpBadSection++;
    if (!l.sections.some(s => s.type === 'warn')) hpBadSection++;
    const examples = l.sections.filter(s => s.type === 'example');
    if (examples.length < 3) hpBadSection++;
    if (!l.sections.some(s => s.type === 'text' && /<h3>Latihan<\/h3>/.test(s.html || ''))) hpBadSection++;
    const all = l.sections.map(s => `${s.title || ''} ${s.html || ''} ${s.text || ''}`).join(' ');
    if (!/Checkpoint/i.test(all)) hpBadSection++;
    for (const s of l.sections) {
      if (!['text', 'example', 'tip', 'warn', 'vocab'].includes(s.type)) hpBadSection++;
      if (s.type === 'example') {
        if (s.output !== false) hpBadSection++;
        if (!s.explain || s.explain.length < 3) hpBadSection++;
        if ((s.code || '').includes('`') || (s.code || '').includes('${')) hpBadSection++;
      }
    }
  }
  check('struktur section pelajaran HAProxy valid (figur + vocab + tip + warn + 3 contoh + latihan)',
    hpBadSection === 0);
  check('tiap pelajaran HAProxy memuat figur ilustrasi (13/13)', hpFig === 13);
  check('40 soal kuis HAProxy lengkap (4 opsi, jawaban & penjelasan) & id unik haproxyNN',
    hpC.quizPool.length === 40 &&
    new Set(hpC.quizPool.map(q => q.id)).size === hpC.quizPool.length &&
    hpC.quizPool.every(q => /^haproxy\d{2}$/.test(q.id)) &&
    !hpC.quizPool.some(q =>
      !q.id || !q.q || !Array.isArray(q.options) || q.options.length !== 4 ||
      typeof q.answer !== 'number' || q.answer < 0 || q.answer > 3 || !q.explain));
  check('sebaran jawaban kuis HAProxy seimbang',
    [0, 1, 2, 3].every(i => hpC.quizPool.filter(q => q.answer === i).length >= 6));
  const hpRefs = (hpC.refs || []).map(r => r.url);
  check('rujukan HAProxy (docs, situs resmi, GitHub, Docker Hub, Keepalived, Podman)',
    ['https://docs.haproxy.org/', 'https://www.haproxy.org/',
     'https://github.com/haproxy/haproxy', 'https://hub.docker.com/_/haproxy',
     'https://www.keepalived.org/', 'https://docs.podman.io/']
      .every(u => hpRefs.includes(u)));
  check('materi & logo HAProxy tersedia (13 file pelajaran + kuis + logo)',
    fs.readdirSync(path.join(ROOT, 'content', 'haproxy'))
      .filter(f => /^\d{2}-.*\.js$/.test(f)).length === 13 &&
    fs.existsSync(path.join(ROOT, 'content/haproxy/quiz-questions.js')) &&
    fs.existsSync(path.join(ROOT, 'assets/logos/haproxy.svg')));
  check('logo haproxy.svg berformat SVG',
    fs.readFileSync(path.join(ROOT, 'assets/logos/haproxy.svg'), 'utf8').includes('<svg'));

  // 4a5) konten Elasticsearch: 14 pelajaran sesuai roadmap-elasticsearch-podman.md + 40 soal kuis
  const esC = CONTENT.get('elasticsearch');
  check('Elasticsearch terdaftar & status ready', !!esC && esC.status === 'ready');
  check('14 pelajaran Elasticsearch', esC.lessons.length === 14);
  const esIds = esC.lessons.map(l => l.id);
  check('id pelajaran Elasticsearch unik', new Set(esIds).size === esIds.length);
  check('judul, durasi, bab, intro, objectives & recap Elasticsearch terisi',
    esC.lessons.every(l => l.title && /^\d+([–-]\d+)? menit$/.test(l.duration) &&
      l.chapter && Array.isArray(l.intro) && l.intro.length === 3 &&
      Array.isArray(l.objectives) && l.objectives.length === 4 &&
      Array.isArray(l.recap) && l.recap.length === 4));
  check('level roadmap 0–10 + capstone terwakili',
    ['Fondasi', 'Data & Indexing', 'Pencarian', 'Arsitektur', 'Operasional', 'Integrasi', 'Capstone']
      .every(c => esC.lessons.some(l => l.chapter === c)));
  let esBadSection = 0, esFig = 0;
  for (const l of esC.lessons) {
    const types = new Set(l.sections.map(s => s.type));
    if (types.size < 4) esBadSection++;
    if (!l.sections.some(s => s.type === 'text')) esBadSection++;
    const figs = l.sections.filter(s => s.type === 'text' && /<figure class="fig">/.test(s.html || ''));
    if (figs.length !== 1) esBadSection++; else esFig++;
    if (!l.sections.some(s => s.type === 'vocab' && Array.isArray(s.items) && s.items.length >= 6)) esBadSection++;
    if (!l.sections.some(s => s.type === 'tip')) esBadSection++;
    if (!l.sections.some(s => s.type === 'warn')) esBadSection++;
    const examples = l.sections.filter(s => s.type === 'example');
    if (examples.length < 3) esBadSection++;
    if (!l.sections.some(s => s.type === 'text' && /<h3>Latihan<\/h3>/.test(s.html || ''))) esBadSection++;
    const all = l.sections.map(s => `${s.title || ''} ${s.html || ''} ${s.text || ''}`).join(' ');
    if (!/Checkpoint/i.test(all)) esBadSection++;
    for (const s of l.sections) {
      if (!['text', 'example', 'tip', 'warn', 'vocab'].includes(s.type)) esBadSection++;
      if (s.type === 'example') {
        if (s.output !== false) esBadSection++;
        if (!s.explain || s.explain.length < 3) esBadSection++;
        if ((s.code || '').includes('`') || (s.code || '').includes('${')) esBadSection++;
      }
    }
  }
  check('struktur section pelajaran Elasticsearch valid (figur + vocab + tip + warn + 3 contoh + latihan)',
    esBadSection === 0);
  check('tiap pelajaran Elasticsearch memuat figur ilustrasi (14/14)', esFig === 14);
  check('40 soal kuis Elasticsearch lengkap (4 opsi, jawaban & penjelasan) & id unik esNN',
    esC.quizPool.length === 40 &&
    new Set(esC.quizPool.map(q => q.id)).size === esC.quizPool.length &&
    esC.quizPool.every(q => /^es\d{2}$/.test(q.id)) &&
    !esC.quizPool.some(q =>
      !q.id || !q.q || !Array.isArray(q.options) || q.options.length !== 4 ||
      typeof q.answer !== 'number' || q.answer < 0 || q.answer > 3 || !q.explain));
  check('sebaran jawaban kuis Elasticsearch seimbang',
    [0, 1, 2, 3].every(i => esC.quizPool.filter(q => q.answer === i).length >= 8));
  const esRefs = (esC.refs || []).map(r => r.url);
  check('rujukan Elasticsearch (reference, REST API, query DSL, mapping, analysis, docker, Podman)',
    ['https://www.elastic.co/guide/en/elasticsearch/reference/current/index.html',
     'https://www.elastic.co/docs/api/doc/elasticsearch',
     'https://www.elastic.co/guide/en/elasticsearch/reference/current/query-dsl.html',
     'https://www.elastic.co/guide/en/elasticsearch/reference/current/mapping.html',
     'https://www.elastic.co/guide/en/elasticsearch/reference/current/analysis.html',
     'https://www.elastic.co/guide/en/elasticsearch/reference/current/docker.html',
     'https://docs.podman.io/']
      .every(u => esRefs.includes(u)));
  check('materi & logo Elasticsearch tersedia (14 file pelajaran + kuis + logo)',
    fs.readdirSync(path.join(ROOT, 'content', 'elasticsearch'))
      .filter(f => /^\d{2}-.*\.js$/.test(f)).length === 14 &&
    fs.existsSync(path.join(ROOT, 'content/elasticsearch/quiz-questions.js')) &&
    fs.existsSync(path.join(ROOT, 'assets/logos/elasticsearch.svg')));
  check('logo elasticsearch.svg berformat SVG',
    fs.readFileSync(path.join(ROOT, 'assets/logos/elasticsearch.svg'), 'utf8').includes('<svg'));

  // 4b) konten CSS: 18 pelajaran = 18 topik di info.md, terdaftar & siap
  check('CSS status ready', CONTENT.css.status === 'ready');
  check('18 pelajaran CSS', CONTENT.css.lessons.length === 18);
  check('30 soal kuis CSS', CONTENT.css.quizPool.length === 30);
  const cssIds = CONTENT.css.lessons.map(l => l.id).sort();
  check('semua topik info.md dibahas (id unik & lengkap)',
    cssIds.length === TOPIK_CSS.length && TOPIK_CSS.slice().sort().every((id, i) => id === cssIds[i]));
  check('judul & durasi terisi', CONTENT.css.lessons.every(l => l.title && /^[\d]+ menit$/.test(l.duration)));
  check('bab pelajaran terisi', CONTENT.css.lessons.every(l => l.chapter && l.intro && l.intro.length && l.recap && l.recap.length));

  // struktur section tiap pelajaran
  let badSection = 0, badLive = 0, badExample = 0, badDoc = 0;
  for (const l of CONTENT.css.lessons) {
    const typesL = new Set(l.sections.map(s => s.type));
    if (!l.sections.some(s => JENIS_SECTION.includes(s.type))) badSection++;
    if (typesL.size < 3) badSection++;
    if (!l.sections.some(s => s.type === 'live')) badLive++;
    if (!l.sections.some(s => s.type === 'example' && s.output)) badExample++;
    for (const s of l.sections) {
      if (s.type === 'live') {
        if (s.lang !== 'html' || !/<style/i.test(s.initial) || !/<!DOCTYPE/i.test(s.initial) || !s.hint) badLive++;
      }
      if (s.type === 'example') {
        if (s.output && (!s.explain || s.explain.length < 2)) badExample++;
        if (s.doc) {
          const n = s.doc.split('__CODE__').length - 1;
          const pakaiStyle = /<style/i.test(s.doc) || /style="__CODE__"/.test(s.doc);
          if (n !== 1 || !/<!DOCTYPE/i.test(s.doc) || !pakaiStyle) badDoc++;
          if (s.lang !== 'css') badDoc++;
        }
      }
    }
  }
  check('struktur section tiap pelajaran valid', badSection === 0);
  check('tiap pelajaran ada latihan (live) & contoh berpratinjau', badLive === 0 && badExample === 0);
  check('contoh CSS+doc: penanda __CODE__ tepat 1x di <style> dokumen lengkap', badDoc === 0);

  // soal kuis CSS
  const cssBad = CONTENT.css.quizPool.filter(q =>
    !q.id || !q.q || !Array.isArray(q.options) || q.options.length !== 4 ||
    typeof q.answer !== 'number' || q.answer < 0 || q.answer > 3 || !q.explain);
  check('semua soal kuis CSS lengkap (4 opsi, jawaban & penjelasan)', cssBad.length === 0);

  // rujukan CSS sesuai info.md
  const cssRefs = (CONTENT.css.refs || []).map(r => r.url);
  check('rujukan CSS sesuai info.md (MDN, W3Schools, web.dev)',
    ['https://developer.mozilla.org/en-US/docs/Web/CSS', 'https://www.w3schools.com/css/', 'https://web.dev/learn/css/welcome']
      .every(u => cssRefs.includes(u)));

  // 4c) konten SQL: 16 pelajaran sesuai topik info.md
  check('SQL status ready', CONTENT.sql.status === 'ready');
  check('16 pelajaran SQL', CONTENT.sql.lessons.length === 16);
  check('50 soal kuis SQL', CONTENT.sql.quizPool.length === 50);
  const sqlIds = CONTENT.sql.lessons.map(l => l.id);
  check('id pelajaran SQL unik', new Set(sqlIds).size === sqlIds.length);
  check('judul & durasi pelajaran SQL terisi',
    CONTENT.sql.lessons.every(l => l.title && /^[\d]+ menit$/.test(l.duration)));
  check('bab, intro, recap pelajaran SQL terisi',
    CONTENT.sql.lessons.every(l => l.chapter && l.intro && l.intro.length && l.recap && l.recap.length));
  check('tiap pelajaran SQL punya contoh kode',
    CONTENT.sql.lessons.every(l => l.sections.some(s => s.type === 'example' && s.code)));
  const sqlBad = CONTENT.sql.quizPool.filter(q =>
    !q.id || !q.q || !Array.isArray(q.options) || q.options.length !== 4 ||
    typeof q.answer !== 'number' || q.answer < 0 || q.answer > 3 || !q.explain);
  check('semua soal kuis SQL lengkap (4 opsi, jawaban & penjelasan)', sqlBad.length === 0);
  const sqlRefs = (CONTENT.sql.refs || []).map(r => r.url);
  check('rujukan SQL sesuai info.md (W3Schools, sql tutorial)',
    ['https://www.w3schools.com/sql/default.asp', 'https://www.sqltutorial.org/']
      .every(u => sqlRefs.includes(u)));

  // 4d) konten React: 19 pelajaran sesuai topik info.md
  check('React status ready', CONTENT.react.status === 'ready');
  check('19 pelajaran React', CONTENT.react.lessons.length === 19);
  const reactIds = CONTENT.react.lessons.map(l => l.id);
  check('id pelajaran React unik', new Set(reactIds).size === reactIds.length);
  check('judul & durasi pelajaran React terisi',
    CONTENT.react.lessons.every(l => l.title && /^[\d]+ menit$/.test(l.duration)));
  check('bab, intro, recap & tujuan pelajaran React terisi',
    CONTENT.react.lessons.every(l => l.chapter && l.intro && l.intro.length &&
      l.recap && l.recap.length && l.objectives && l.objectives.length));
  check('tiap pelajaran React punya contoh kode',
    CONTENT.react.lessons.every(l => l.sections.some(s => s.type === 'example' && s.code)));
  check('soal kuis React memadai (>= 40) & lengkap',
    CONTENT.react.quizPool.length >= 40 &&
    !CONTENT.react.quizPool.some(q =>
      !q.id || !q.q || !Array.isArray(q.options) || q.options.length !== 4 ||
      typeof q.answer !== 'number' || q.answer < 0 || q.answer > 3 || !q.explain));
  const reactRefs = (CONTENT.react.refs || []).map(r => r.url);
  check('rujukan React sesuai info.md (react.dev, W3Schools, javascripttutorial)',
    ['https://react.dev/learn', 'https://www.w3schools.com/react/default.asp', 'https://www.javascripttutorial.net/react-tutorial/']
      .every(u => reactRefs.includes(u)));

  // 4d2) konten Contoh Project React JS: 8 pelajaran + kuis
  const rproj = CONTENT.get('reactproject');
  check('Contoh Project React JS terdaftar & status ready', !!rproj && rproj.status === 'ready');
  check('8 pelajaran Contoh Project React JS', rproj.lessons.length === 8);
  const rprojIds = rproj.lessons.map(l => l.id);
  check('id pelajaran Contoh Project React JS unik', new Set(rprojIds).size === rprojIds.length);
  check('judul, durasi, bab, intro, objectives & recap terisi',
    rproj.lessons.every(l => l.title && /^\d+ menit$/.test(l.duration) &&
      l.chapter && l.intro && l.intro.length && l.objectives && l.objectives.length &&
      l.recap && l.recap.length));
  check('tiap pelajaran punya contoh kode, vocab & tip/warn',
    rproj.lessons.every(l =>
      l.sections.some(s => s.type === 'example' && s.code && s.output === false) &&
      l.sections.some(s => s.type === 'vocab' && s.items.length >= 5) &&
      (l.sections.some(s => s.type === 'tip') || l.sections.some(s => s.type === 'warn'))));
  check('latihan simulasi (live) tiap pelajaran valid',
    rproj.lessons.every(l => l.sections.some(s =>
      s.type === 'live' && s.lang === 'html' && /<!DOCTYPE/i.test(s.initial || '') && s.hint)));
  check('15 soal kuis Contoh Project React JS lengkap & id unik',
    rproj.quizPool.length === 15 &&
    new Set(rproj.quizPool.map(q => q.id)).size === rproj.quizPool.length &&
    !rproj.quizPool.some(q =>
      !q.id || !q.q || !Array.isArray(q.options) || q.options.length !== 4 ||
      typeof q.answer !== 'number' || q.answer < 0 || q.answer > 3 || !q.explain));
  const rprojRefs = (rproj.refs || []).map(r => r.url);
  check('rujukan Contoh Project React JS (react.dev, ant.design, axios, json-server)',
    ['https://react.dev/learn', 'https://ant.design/', 'https://axios-http.com/docs/intro', 'https://github.com/typicode/json-server']
      .every(u => rprojRefs.includes(u)));

  // 4e) konten Go REST API: 10 pelajaran + 40 soal kuis
  const api = CONTENT.get('gorestapi');
  check('Go REST API terdaftar & status ready', !!api && api.status === 'ready');
  check('10 pelajaran Go REST API', api.lessons.length === 10);
  const apiIds = api.lessons.map(l => l.id);
  check('id pelajaran Go REST API unik', new Set(apiIds).size === apiIds.length);
  check('judul & durasi pelajaran Go REST API terisi',
    api.lessons.every(l => l.title && /^[\d]+ menit$/.test(l.duration)));
  check('bab, intro, recap & tujuan pelajaran Go REST API terisi',
    api.lessons.every(l => l.chapter && l.intro && l.intro.length &&
      l.recap && l.recap.length && l.objectives && l.objectives.length));
  check('tiap pelajaran Go REST API punya contoh kode',
    api.lessons.every(l => l.sections.some(s => s.type === 'example' && s.code)));
  check('40 soal kuis Go REST API lengkap (4 opsi, jawaban & penjelasan)',
    api.quizPool.length === 40 &&
    !api.quizPool.some(q =>
      !q.id || !q.q || !Array.isArray(q.options) || q.options.length !== 4 ||
      typeof q.answer !== 'number' || q.answer < 0 || q.answer > 3 || !q.explain));
  const apiRefs = (api.refs || []).map(r => r.url);
  check('rujukan Go REST API (net/http, jwt, mariadb)',
    ['https://pkg.go.dev/net/http', 'https://github.com/golang-jwt/jwt', 'https://mariadb.com/kb/en/documentation/']
      .every(u => apiRefs.includes(u)));

  // 4f) konten Lucee CFML: 20 pelajaran sesuai topik info.md
  const lucee = CONTENT.get('lucee');
  check('Lucee CFML terdaftar & status ready', !!lucee && lucee.status === 'ready');
  check('20 pelajaran Lucee CFML', lucee.lessons.length === 20);
  const luceeIds = lucee.lessons.map(l => l.id);
  check('id pelajaran Lucee unik', new Set(luceeIds).size === luceeIds.length);
  check('judul, durasi, bab, intro, objectives & recap Lucee terisi',
    lucee.lessons.every(l => l.title && /^\d+ menit$/.test(l.duration) &&
      l.chapter && l.intro && l.intro.length && l.objectives && l.objectives.length &&
      l.recap && l.recap.length));
  check('tiap pelajaran Lucee punya contoh kode CFML & figur ilustrasi',
    lucee.lessons.every(l =>
      l.sections.some(s => s.type === 'example' && s.code) &&
      l.sections.some(s => s.type === 'text' && /<figure class="fig">/.test(s.html || ''))));
  let luceeBadSection = 0, luceeLive = 0, luceeLiveOk = 0;
  for (const l of lucee.lessons) {
    const typesL = new Set(l.sections.map(s => s.type));
    if (typesL.size < 3) luceeBadSection++;
    if (!l.sections.some(s => s.type === 'vocab' && s.items.length >= 5)) luceeBadSection++;
    if (!l.sections.some(s => s.type === 'example' && s.lang === 'cfml')) luceeBadSection++;
    if (!l.sections.some(s => s.type === 'tip' || s.type === 'warn')) luceeBadSection++;
    for (const s of l.sections) {
      if (s.type === 'example') {
        if (s.output !== false) luceeBadSection++;       // CFML hanya jalan di server
        if (!s.explain || s.explain.length < 2) luceeBadSection++;
      }
      if (s.type === 'live') {
        if (s.lang !== 'html' || !/<!DOCTYPE/i.test(s.initial || '') || !s.hint) luceeLive++;
        else luceeLiveOk++;
      }
    }
  }
  check('struktur section pelajaran Lucee valid', luceeBadSection === 0);
  check('latihan simulasi (live) Lucee valid', luceeLive === 0 && luceeLiveOk === 2);
  const luceeBad = lucee.quizPool.filter(q =>
    !q.id || !q.q || !Array.isArray(q.options) || q.options.length !== 4 ||
    typeof q.answer !== 'number' || q.answer < 0 || q.answer > 3 || !q.explain);
  check('soal kuis Lucee memadai (>= 45) & lengkap',
    lucee.quizPool.length >= 45 && luceeBad.length === 0);
  check('id soal kuis Lucee unik',
    new Set(lucee.quizPool.map(q => q.id)).size === lucee.quizPool.length);
  const luceeRefs = (lucee.refs || []).map(r => r.url);
  check('rujukan Lucee sesuai info.md (docs.lucee.org & GitBook)',
    ['https://docs.lucee.org/index.html', 'https://rorylaitila.gitbooks.io/lucee/content/']
      .every(u => luceeRefs.includes(u)));
  check('soal kuis Lucee berhenti di lq66 (soal Framework MVC pindah materi)',
    lucee.quizPool.every(q => /^lq\d+$/.test(q.id) && parseInt(q.id.slice(2), 10) <= 66));

  // 4g) konten Framework MVC (Lucee CFML): 6 pelajaran + 15 soal kuis, materi terpisah dari Lucee CFML
  const mvc = CONTENT.get('luceemvc');
  check('Framework MVC (Lucee CFML) terdaftar & status ready', !!mvc && mvc.status === 'ready');
  check('6 pelajaran Framework MVC', mvc.lessons.length === 6);
  const mvcIds = mvc.lessons.map(l => l.id);
  check('id pelajaran Framework MVC unik', new Set(mvcIds).size === mvcIds.length);
  check('judul, durasi, bab, intro, objectives & recap Framework MVC terisi',
    mvc.lessons.every(l => l.title && /^\d+ menit$/.test(l.duration) &&
      l.chapter && l.intro && l.intro.length && l.objectives && l.objectives.length &&
      l.recap && l.recap.length));
  let mvcBadSection = 0, mvcCfml = 0, mvcFig = 0;
  for (const l of mvc.lessons) {
    const typesL = new Set(l.sections.map(s => s.type));
    if (typesL.size < 3) mvcBadSection++;
    if (!l.sections.some(s => s.type === 'vocab' && s.items.length >= 5)) mvcBadSection++;
    if (!l.sections.some(s => s.type === 'example' && s.code)) mvcBadSection++;
    if (!l.sections.some(s => s.type === 'tip' || s.type === 'warn')) mvcBadSection++;
    if (l.sections.some(s => s.type === 'example' && s.lang === 'cfml')) mvcCfml++;
    if (l.sections.some(s => s.type === 'text' && /<figure class="fig">/.test(s.html || ''))) mvcFig++;
    for (const s of l.sections) {
      if (s.type === 'example' && (s.output !== false || !s.explain || s.explain.length < 2)) mvcBadSection++;
    }
  }
  check('struktur section pelajaran Framework MVC valid', mvcBadSection === 0);
  check('pelajaran Framework MVC memuat contoh CFML & figur ilustrasi', mvcCfml >= 5 && mvcFig >= 2);
  check('15 soal kuis Framework MVC lengkap (4 opsi, jawaban & penjelasan) & id unik',
    mvc.quizPool.length === 15 &&
    new Set(mvc.quizPool.map(q => q.id)).size === mvc.quizPool.length &&
    !mvc.quizPool.some(q =>
      !q.id || !q.q || !Array.isArray(q.options) || q.options.length !== 4 ||
      typeof q.answer !== 'number' || q.answer < 0 || q.answer > 3 || !q.explain));
  const mvcRefs = (mvc.refs || []).map(r => r.url);
  check('rujukan Framework MVC (docs Lucee, CommandBox, GitHub pojokcodeid)',
    ['https://docs.lucee.org/index.html', 'https://commandbox.ortusbooks.com/', 'https://github.com/pojokcodeid/cfml-mvc-framework']
      .every(u => mvcRefs.includes(u)));

  // 4h) konten Contoh Project Go GUI: 10 pelajaran + 40 soal kuis
  const gui = CONTENT.get('gogui');
  check('Contoh Project Go GUI terdaftar & status ready', !!gui && gui.status === 'ready');
  check('10 pelajaran Contoh Project Go GUI', gui.lessons.length === 10);
  const guiIds = gui.lessons.map(l => l.id);
  check('id pelajaran Go GUI unik', new Set(guiIds).size === guiIds.length);
  check('judul, durasi, bab, intro, objectives & recap Go GUI terisi',
    gui.lessons.every(l => l.title && /^\d+ menit$/.test(l.duration) &&
      l.chapter && l.intro && l.intro.length && l.objectives && l.objectives.length &&
      l.recap && l.recap.length));
  check('tiap pelajaran Go GUI punya contoh kode, vocab & tip/warn',
    gui.lessons.every(l =>
      l.sections.some(s => s.type === 'example' && s.code && s.output === false) &&
      l.sections.some(s => s.type === 'vocab' && s.items.length >= 6) &&
      (l.sections.some(s => s.type === 'tip') || l.sections.some(s => s.type === 'warn'))));
  check('contoh kode Go bebas backtick & ${',
    gui.lessons.every(l => l.sections.every(s =>
      s.type !== 'example' || (!s.code.includes('`') && !s.code.includes('${')))));
  let guiFig = 0, guiLiveOk = 0, guiLiveBad = 0, guiBadSection = 0;
  for (const l of gui.lessons) {
    const typesL = new Set(l.sections.map(s => s.type));
    if (typesL.size < 3) guiBadSection++;
    if (l.sections.some(s => s.type === 'text' && /<figure class="fig">/.test(s.html || ''))) guiFig++;
    for (const s of l.sections) {
      if (s.type === 'live') {
        if (s.lang !== 'html' || /<!DOCTYPE/i.test(s.initial || '') !== true || !s.hint ||
            !/^<!DOCTYPE/i.test((s.initial || '').trim())) guiLiveBad++;
        else guiLiveOk++;
      }
    }
  }
  check('struktur section pelajaran Go GUI valid', guiBadSection === 0);
  check('pelajaran pilihan & pengujian memuat figur ilustrasi (>= 2)',
    gui.lessons.filter(l => ['gui-database', 'gui-testing'].includes(l.id))
      .every(l => l.sections.some(s => s.type === 'text' && /<figure class="fig">/.test(s.html || ''))));
  check('figur ilustrasi Go GUI tersebar (>= 3 pelajaran)', guiFig >= 3);
  check('latihan simulasi (live) Go GUI valid & memadai (>= 3)',
    guiLiveBad === 0 && guiLiveOk >= 3);
  check('40 soal kuis Go GUI lengkap (4 opsi, jawaban & penjelasan) & id unik guiNN',
    gui.quizPool.length === 40 &&
    new Set(gui.quizPool.map(q => q.id)).size === gui.quizPool.length &&
    gui.quizPool.every(q => /^gui\d{2}$/.test(q.id)) &&
    !gui.quizPool.some(q =>
      !q.id || !q.q || !Array.isArray(q.options) || q.options.length !== 4 ||
      typeof q.answer !== 'number' || q.answer < 0 || q.answer > 3 || !q.explain));
  const guiRefs = (gui.refs || []).map(r => r.url);
  check('rujukan Go GUI (fyne.io, docs Fyne, pkg.go.dev)',
    ['https://fyne.io/', 'https://docs.fyne.io/started/', 'https://pkg.go.dev/fyne.io/fyne/v2']
      .every(u => guiRefs.includes(u)));

  // 4i) konten Jenkins: 16 pelajaran sesuai spesifikasi jenkins.md + kuis
  const jk = CONTENT.get('jenkins');
  check('Jenkins terdaftar & status ready', !!jk && jk.status === 'ready');
  check('16 pelajaran Jenkins', jk.lessons.length === 16);
  const jkIds = jk.lessons.map(l => l.id);
  check('id pelajaran Jenkins unik', new Set(jkIds).size === jkIds.length);
  check('judul, durasi, bab, intro, objectives & recap Jenkins terisi',
    jk.lessons.every(l => l.title && /^[\d]+([–-][\d]+)? menit$/.test(l.duration) &&
      l.chapter && Array.isArray(l.intro) && l.intro.length === 3 &&
      Array.isArray(l.objectives) && l.objectives.length === 4 &&
      Array.isArray(l.recap) && l.recap.length === 4));
  let jkBadSection = 0, jkFig = 0;
  for (const l of jk.lessons) {
    const types = new Set(l.sections.map(s => s.type));
    if (types.size < 3) jkBadSection++;
    if (l.sections.some(s => s.type === 'text' && /<figure class="fig">/.test(s.html || ''))) jkFig++;
    if (!l.sections.some(s => s.type === 'vocab' && Array.isArray(s.items) && s.items.length >= 5)) jkBadSection++;
    if (!l.sections.some(s => s.type === 'tip' || s.type === 'warn')) jkBadSection++;
    if (!l.sections.some(s => s.type === 'example' && s.code)) jkBadSection++;
    for (const s of l.sections) {
      if (s.type === 'example') {
        if (s.output !== false || !s.explain || s.explain.length < 2) jkBadSection++;
        if ((s.code || '').includes('`')) jkBadSection++;      // kode bebas backtick
      }
      if (s.type === 'live') jkBadSection++;                    // bab Jenkins tanpa latihan live
    }
  }
  check('struktur section pelajaran Jenkins valid', jkBadSection === 0);
  check('tiap pelajaran Jenkins memuat figur ilustrasi (16/16)', jkFig === 16);
  check('40 soal kuis Jenkins lengkap (4 opsi, jawaban & penjelasan) & id unik jqNN',
    jk.quizPool.length === 40 &&
    new Set(jk.quizPool.map(q => q.id)).size === jk.quizPool.length &&
    jk.quizPool.every(q => /^jq\d{2}$/.test(q.id)) &&
    !jk.quizPool.some(q =>
      !q.id || !q.q || !Array.isArray(q.options) || q.options.length !== 4 ||
      typeof q.answer !== 'number' || q.answer < 0 || q.answer > 3 || !q.explain));
  const jkRefs = (jk.refs || []).map(r => r.url);
  check('rujukan Jenkins (jenkins.io doc, tutorial, pipeline reference, jcasc)',
    ['https://www.jenkins.io/doc/', 'https://www.jenkins.io/learn/tutorials/',
     'https://www.jenkins.io/doc/pipeline/reference/', 'https://www.jenkins.io/projects/jcasc/']
      .every(u => jkRefs.includes(u)));

  // 4j) konten RabbitMQ: 20 pelajaran sesuai kurikulum rabbitmq.md + 40 soal kuis
  const rq = CONTENT.get('rabbitmq');
  check('RabbitMQ terdaftar & status ready', !!rq && rq.status === 'ready');
  check('20 pelajaran RabbitMQ', rq.lessons.length === 20);
  const rqIds = rq.lessons.map(l => l.id);
  check('id pelajaran RabbitMQ unik', new Set(rqIds).size === rqIds.length);
  check('judul, durasi, bab, intro, objectives & recap RabbitMQ terisi',
    rq.lessons.every(l => l.title && /^[\d]+([–-][\d]+)? menit$/.test(l.duration) &&
      l.chapter && Array.isArray(l.intro) && l.intro.length === 3 &&
      Array.isArray(l.objectives) && l.objectives.length === 4 &&
      Array.isArray(l.recap) && l.recap.length === 4));
  let rqBadSection = 0, rqFig = 0;
  for (const l of rq.lessons) {
    const types = new Set(l.sections.map(s => s.type));
    if (types.size < 3) rqBadSection++;
    if (l.sections.some(s => s.type === 'text' && /<figure class="fig">/.test(s.html || ''))) rqFig++;
    if (!l.sections.some(s => s.type === 'vocab' && Array.isArray(s.items) && s.items.length >= 5)) rqBadSection++;
    if (!l.sections.some(s => s.type === 'tip' || s.type === 'warn')) rqBadSection++;
    if (!l.sections.some(s => s.type === 'example' && s.code)) rqBadSection++;
    for (const s of l.sections) {
      if (s.type === 'example') {
        if (s.output !== false || !s.explain || s.explain.length < 2) rqBadSection++;
      }
      if (s.type === 'live') rqBadSection++; // bab RabbitMQ tanpa latihan live
    }
  }
  check('struktur section pelajaran RabbitMQ valid', rqBadSection === 0);
  check('tiap pelajaran RabbitMQ memuat figur ilustrasi (20/20)', rqFig === 20);
  check('40 soal kuis RabbitMQ lengkap (4 opsi, jawaban & penjelasan) & id unik rqNN',
    rq.quizPool.length === 40 &&
    new Set(rq.quizPool.map(q => q.id)).size === rq.quizPool.length &&
    rq.quizPool.every(q => /^rq\d{2}$/.test(q.id)) &&
    !rq.quizPool.some(q =>
      !q.id || !q.q || !Array.isArray(q.options) || q.options.length !== 4 ||
      typeof q.answer !== 'number' || q.answer < 0 || q.answer > 3 || !q.explain));
  const rqRefs = (rq.refs || []).map(r => r.url);
  check('rujukan RabbitMQ (rabbitmq.com docs, tutorials, management, clustering)',
    ['https://www.rabbitmq.com/docs', 'https://www.rabbitmq.com/tutorials',
     'https://www.rabbitmq.com/docs/management', 'https://www.rabbitmq.com/docs/clustering']
      .every(u => rqRefs.includes(u)));

  // 4j2) konten Apache Kafka: 25 pelajaran sesuai roadmap-belajar-apache-kafka.md + 40 soal kuis
  const kf = CONTENT.get('kafka');
  check('Apache Kafka terdaftar & status ready', !!kf && kf.status === 'ready');
  check('25 pelajaran Apache Kafka', kf.lessons.length === 25);
  const kfIds = kf.lessons.map(l => l.id);
  check('id pelajaran Apache Kafka unik', new Set(kfIds).size === kfIds.length);
  check('judul, durasi, bab, intro, objectives & recap Apache Kafka terisi',
    kf.lessons.every(l => l.title && /^[\d]+([–-][\d]+)? menit$/.test(l.duration) &&
      l.chapter && Array.isArray(l.intro) && l.intro.length >= 2 &&
      Array.isArray(l.objectives) && l.objectives.length === 4 &&
      Array.isArray(l.recap) && l.recap.length === 4));
  let kfBadSection = 0, kfFig = 0;
  for (const l of kf.lessons) {
    const types = new Set(l.sections.map(s => s.type));
    if (types.size < 3) kfBadSection++;
    if (l.sections.some(s => s.type === 'text' && /<figure class="fig">/.test(s.html || ''))) kfFig++;
    if (!l.sections.some(s => s.type === 'vocab' && Array.isArray(s.items) && s.items.length >= 5)) kfBadSection++;
    if (!l.sections.some(s => s.type === 'tip' || s.type === 'warn')) kfBadSection++;
    if (!l.sections.some(s => s.type === 'example' && s.code)) kfBadSection++;
    for (const s of l.sections) {
      if (s.type === 'example') {
        if (s.output !== false || !s.explain || s.explain.length < 2) kfBadSection++;
        if ((s.code || '').includes('`') || (s.code || '').includes('${')) kfBadSection++;
      }
      if (s.type === 'live') kfBadSection++; // bab Kafka tanpa latihan live
    }
  }
  check('struktur section pelajaran Apache Kafka valid', kfBadSection === 0);
  check('tiap pelajaran Apache Kafka memuat figur ilustrasi (25/25)', kfFig === 25);
  check('40 soal kuis Apache Kafka lengkap (4 opsi, jawaban & penjelasan) & id unik kafkaNN',
    kf.quizPool.length === 40 &&
    new Set(kf.quizPool.map(q => q.id)).size === kf.quizPool.length &&
    kf.quizPool.every(q => /^kafka\d{2}$/.test(q.id)) &&
    !kf.quizPool.some(q =>
      !q.id || !q.q || !Array.isArray(q.options) || q.options.length !== 4 ||
      typeof q.answer !== 'number' || q.answer < 0 || q.answer > 3 || !q.explain));
  const kfRefs = (kf.refs || []).map(r => r.url);
  check('rujukan Apache Kafka (documentation, quickstart, streams, Docker Hub)',
    ['https://kafka.apache.org/documentation/',
     'https://kafka.apache.org/quickstart/',
     'https://kafka.apache.org/documentation/streams/',
     'https://hub.docker.com/r/apache/kafka']
      .every(u => kfRefs.includes(u)));
  check('materi Markdown Apache Kafka tersedia (README, 25 pelajaran, kuis, logo)',
    fs.existsSync(path.join(ROOT, 'materi/apache-kafka/README.md')) &&
    fs.existsSync(path.join(ROOT, 'materi/apache-kafka/kuis-40-soal.md')) &&
    fs.readdirSync(path.join(ROOT, 'materi/apache-kafka'))
      .filter(f => /^\d{2}-.*\.md$/.test(f)).length === 25 &&
    fs.existsSync(path.join(ROOT, 'assets/logos/kafka.svg')));
  check('logo kafka.svg berformat SVG',
    fs.readFileSync(path.join(ROOT, 'assets/logos/kafka.svg'), 'utf8').includes('<svg'));

  // 4k) konten Redis: 16 pelajaran sesuai kurikulum redis.md + 40 soal kuis
  const rd = CONTENT.get('redis');
  check('Redis terdaftar & status ready', !!rd && rd.status === 'ready');
  check('16 pelajaran Redis', rd.lessons.length === 16);
  const rdIds = rd.lessons.map(l => l.id);
  check('id pelajaran Redis unik', new Set(rdIds).size === rdIds.length);
  check('judul, durasi, bab, intro, objectives & recap Redis terisi',
    rd.lessons.every(l => l.title && /^[\d]+([–-][\d]+)? menit$/.test(l.duration) &&
      l.chapter && Array.isArray(l.intro) && l.intro.length === 3 &&
      Array.isArray(l.objectives) && l.objectives.length === 4 &&
      Array.isArray(l.recap) && l.recap.length === 4));
  let rdBadSection = 0, rdFig = 0;
  for (const l of rd.lessons) {
    const types = new Set(l.sections.map(s => s.type));
    if (types.size < 3) rdBadSection++;
    if (l.sections.some(s => s.type === 'text' && /<figure class="fig">/.test(s.html || ''))) rdFig++;
    if (!l.sections.some(s => s.type === 'vocab' && Array.isArray(s.items) && s.items.length >= 5)) rdBadSection++;
    if (!l.sections.some(s => s.type === 'tip' || s.type === 'warn')) rdBadSection++;
    if (!l.sections.some(s => s.type === 'example' && s.code)) rdBadSection++;
    for (const s of l.sections) {
      if (s.type === 'example') {
        if (s.output !== false || !s.explain || s.explain.length < 2) rdBadSection++;
        if ((s.code || '').includes('`')) rdBadSection++;        // kode contoh bebas backtick
      }
      if (s.type === 'live') rdBadSection++;                     // bab Redis tanpa latihan live
    }
  }
  check('struktur section pelajaran Redis valid', rdBadSection === 0);
  check('tiap pelajaran Redis memuat figur ilustrasi (16/16)', rdFig === 16);
  check('40 soal kuis Redis lengkap (4 opsi, jawaban & penjelasan) & id unik rdNN',
    rd.quizPool.length === 40 &&
    new Set(rd.quizPool.map(q => q.id)).size === rd.quizPool.length &&
    rd.quizPool.every(q => /^rd\d{2}$/.test(q.id)) &&
    !rd.quizPool.some(q =>
      !q.id || !q.q || !Array.isArray(q.options) || q.options.length !== 4 ||
      typeof q.answer !== 'number' || q.answer < 0 || q.answer > 3 || !q.explain));
  const rdRefs = (rd.refs || []).map(r => r.url);
  check('rujukan Redis (redis.io docs & commands, go-redis, docker hub)',
    ['https://redis.io/docs/latest/', 'https://redis.io/docs/latest/commands/',
     'https://github.com/redis/go-redis', 'https://hub.docker.com/_/redis']
      .every(u => rdRefs.includes(u)));

  // 4l) konten fullstack: 12 pelajaran contoh proyek TokoKita + 40 soal kuis
  const fsC = CONTENT.get('fullstack');
  check('fullstack terdaftar & status ready', !!fsC && fsC.status === 'ready');
  check('12 pelajaran fullstack', fsC.lessons.length === 12);
  const fsIds = fsC.lessons.map(l => l.id);
  check('id pelajaran fullstack unik', new Set(fsIds).size === fsIds.length);
  check('judul, durasi, bab, intro, objectives & recap fullstack terisi',
    fsC.lessons.every(l => l.title && /^[\d]+([–-][\d]+)? menit$/.test(l.duration) &&
      l.chapter && Array.isArray(l.intro) && l.intro.length === 3 &&
      Array.isArray(l.objectives) && l.objectives.length >= 4 &&
      Array.isArray(l.recap) && l.recap.length >= 4));
  let fsBadSection = 0, fsFig = 0;
  for (const l of fsC.lessons) {
    const types = new Set(l.sections.map(s => s.type));
    if (types.size < 3) fsBadSection++;
    if (l.sections.some(s => s.type === 'text' && /<figure class="fig">/.test(s.html || ''))) fsFig++;
    if (!l.sections.some(s => s.type === 'vocab' && Array.isArray(s.items) && s.items.length >= 5)) fsBadSection++;
    if (!l.sections.some(s => s.type === 'tip' || s.type === 'warn')) fsBadSection++;
    if (!l.sections.some(s => s.type === 'example' && s.code)) fsBadSection++;
    for (const s of l.sections) {
      if (s.type === 'example') {
        if (s.output !== false || !s.explain || s.explain.length < 2) fsBadSection++;
      }
      if (s.type === 'live') fsBadSection++;                     // bab fullstack tanpa latihan live
    }
  }
  check('struktur section pelajaran fullstack valid', fsBadSection === 0);
  check('tiap pelajaran fullstack memuat figur ilustrasi (12/12)', fsFig === 12);
  check('marker figur fullstack unik per pelajaran (mk-fs01..12)',
    fsC.lessons.every((l, i) => {
      const fig = l.sections.map(s => s.html || '').find(h => h.includes('<figure class="fig">')) || '';
      return fig.includes('mk-fs' + String(i + 1).padStart(2, '0') + '-1');
    }));
  check('40 soal kuis fullstack lengkap (4 opsi, jawaban & penjelasan) & id unik fsNN',
    fsC.quizPool.length === 40 &&
    new Set(fsC.quizPool.map(q => q.id)).size === fsC.quizPool.length &&
    fsC.quizPool.every(q => /^fs\d{2}$/.test(q.id)) &&
    !fsC.quizPool.some(q =>
      !q.id || !q.q || !Array.isArray(q.options) || q.options.length !== 4 ||
      typeof q.answer !== 'number' || q.answer < 0 || q.answer > 3 || !q.explain));
  const fsRefs = (fsC.refs || []).map(r => r.url);
  check('rujukan fullstack (Martin Fowler, 12factor, podman, rabbitmq, react)',
    ['https://martinfowler.com/articles/microservices.html', 'https://12factor.net/',
     'https://podman.io/docs', 'https://www.rabbitmq.com/docs', 'https://react.dev/']
      .every(u => fsRefs.includes(u)));
  check('proyek contoh examples/fullstack-microservice tersedia (compose + 3 service + frontend)',
    fs.existsSync(path.join(ROOT, 'examples/fullstack-microservice/compose.yaml')) &&
    fs.existsSync(path.join(ROOT, 'examples/fullstack-microservice/services/product/cmd/main.go')) &&
    fs.existsSync(path.join(ROOT, 'examples/fullstack-microservice/services/order/cmd/main.go')) &&
    fs.existsSync(path.join(ROOT, 'examples/fullstack-microservice/services/notification/cmd/main.go')) &&
    fs.existsSync(path.join(ROOT, 'examples/fullstack-microservice/frontend/src/App.jsx')));

  // 4m) konten micro-frontend: 20 pelajaran React + 60 soal kuis
  const mfC = CONTENT.get('microfrontend');
  check('microfrontend terdaftar & status ready', !!mfC && mfC.status === 'ready');
  check('20 pelajaran micro-frontend', mfC.lessons.length === 20);
  const mfIds = mfC.lessons.map(l => l.id);
  check('id pelajaran micro-frontend unik', new Set(mfIds).size === mfIds.length);
  check('judul, durasi, bab, intro, objectives & recap micro-frontend terisi',
    mfC.lessons.every(l => l.title && /^[\d]+([–-][\d]+)? menit$/.test(l.duration) &&
      l.chapter && Array.isArray(l.intro) && l.intro.length >= 2 &&
      Array.isArray(l.objectives) && l.objectives.length >= 4 &&
      Array.isArray(l.recap) && l.recap.length >= 4));
  let mfBadSection = 0;
  for (const l of mfC.lessons) {
    const types = new Set(l.sections.map(s => s.type));
    if (types.size < 4) mfBadSection++;
    if (!l.sections.some(s => s.type === 'vocab' && Array.isArray(s.items) && s.items.length >= 5)) mfBadSection++;
    if (!l.sections.some(s => s.type === 'tip' || s.type === 'warn')) mfBadSection++;
    if (!l.sections.some(s => s.type === 'example' && s.code)) mfBadSection++;
    const html = l.sections.map(s => `${s.title || ''} ${s.html || ''} ${s.text || ''} ${Array.isArray(s.explain) ? s.explain.join(' ') : ''}`).join(' ');
    if (!/praktik|latihan/i.test(html)) mfBadSection++;
    if (!/checkpoint|verifikasi/i.test(html)) mfBadSection++;
    for (const s of l.sections) {
      if (s.type === 'example') {
        if (s.output !== false || !s.explain || s.explain.length < 2) mfBadSection++;
      }
    }
  }
  check('struktur section pelajaran micro-frontend valid (praktik + checkpoint + vocab)', mfBadSection === 0);
  check('60 soal kuis micro-frontend lengkap (4 opsi, jawaban & penjelasan) & id unik mfNN',
    mfC.quizPool.length === 60 &&
    new Set(mfC.quizPool.map(q => q.id)).size === mfC.quizPool.length &&
    mfC.quizPool.every(q => /^mf\d{2}$/.test(q.id)) &&
    !mfC.quizPool.some(q =>
      !q.id || !q.q || !Array.isArray(q.options) || q.options.length !== 4 ||
      typeof q.answer !== 'number' || q.answer < 0 || q.answer > 3 || !q.explain));
  const mfRefs = (mfC.refs || []).map(r => r.url);
  check('rujukan micro-frontend (Fowler, Module Federation, React, Vite, Playwright, Rspack, Storybook, Web Vitals)',
    ['https://martinfowler.com/articles/micro-frontends.html',
     'https://webpack.js.org/concepts/module-federation/',
     'https://react.dev/reference/react/useSyncExternalStore',
     'https://vite.dev/guide/',
     'https://github.com/originjs/vite-plugin-federation',
     'https://playwright.dev/docs/intro',
     'https://rspack.dev/',
     'https://storybook.js.org/docs',
     'https://web.dev/articles/vitals']
      .every(u => mfRefs.includes(u)));
  check('proyek contoh React tersedia (server + shell + 4 remote + paket bersama + tes)',
    fs.existsSync(path.join(ROOT, 'examples/micro-frontend-react/server.js')) &&
    fs.existsSync(path.join(ROOT, 'examples/micro-frontend-react/apps/shell/src/App.tsx')) &&
    fs.existsSync(path.join(ROOT, 'examples/micro-frontend-react/apps/shell/src/ErrorBoundary.tsx')) &&
    fs.existsSync(path.join(ROOT, 'examples/micro-frontend-react/apps/shell/src/remoteLoader.ts')) &&
    fs.existsSync(path.join(ROOT, 'examples/micro-frontend-react/apps/shell/vite.config.ts')) &&
    fs.existsSync(path.join(ROOT, 'examples/micro-frontend-react/apps/header/src/App.tsx')) &&
    fs.existsSync(path.join(ROOT, 'examples/micro-frontend-react/apps/products/src/App.tsx')) &&
    fs.existsSync(path.join(ROOT, 'examples/micro-frontend-react/apps/cart/src/App.tsx')) &&
    fs.existsSync(path.join(ROOT, 'examples/micro-frontend-react/apps/account/src/App.tsx')) &&
    fs.existsSync(path.join(ROOT, 'examples/micro-frontend-react/packages/contracts/src/index.ts')) &&
    fs.existsSync(path.join(ROOT, 'examples/micro-frontend-react/packages/shared/src/index.ts')) &&
    fs.existsSync(path.join(ROOT, 'examples/micro-frontend-react/packages/ui-kit/src/index.ts')) &&
    fs.existsSync(path.join(ROOT, 'examples/micro-frontend-react/tests/shared.test.ts')) &&
    fs.existsSync(path.join(ROOT, 'examples/micro-frontend-react/e2e-smoke.mjs')) &&
    fs.existsSync(path.join(ROOT, 'examples/micro-frontend-react/scripts/release.mjs')) &&
    fs.existsSync(path.join(ROOT, 'examples/micro-frontend-react/cdn/manifest.json')) &&
    fs.existsSync(path.join(ROOT, 'examples/micro-frontend-react/.github/workflows/ci.yml')) &&
    fs.existsSync(path.join(ROOT, 'assets/logos/microfrontend.svg')));
  check('lab micro-frontend tersedia (teknik, webpack/rspack, ssr)',
    fs.existsSync(path.join(ROOT, 'examples/micro-frontend-techniques/README.md')) &&
    fs.existsSync(path.join(ROOT, 'examples/micro-frontend-webpack/README.md')) &&
    fs.existsSync(path.join(ROOT, 'examples/micro-frontend-ssr/README.md')));
  const shellApp = fs.readFileSync(
    path.join(ROOT, 'examples/micro-frontend-react/apps/shell/src/App.tsx'), 'utf8');
  const serverSource = fs.readFileSync(
    path.join(ROOT, 'examples/micro-frontend-react/server.js'), 'utf8');
  check('otorisasi admin tersedia (guard /akun/admin + endpoint scope=all)',
    shellApp.includes('whenPath="/akun/admin"') &&
    serverSource.includes("scope') === 'all'") &&
    serverSource.includes('user.role !== \'admin\''));
  check('proyek pembanding vanilla tersedia (server + shell + 3 remote + shared)',
    fs.existsSync(path.join(ROOT, 'examples/micro-frontend/server.js')) &&
    fs.existsSync(path.join(ROOT, 'examples/micro-frontend/shell/shell.js')) &&
    fs.existsSync(path.join(ROOT, 'examples/micro-frontend/shared/bus.js')) &&
    fs.existsSync(path.join(ROOT, 'examples/micro-frontend/shared/store.js')) &&
    fs.existsSync(path.join(ROOT, 'examples/micro-frontend/remotes/header/header.js')) &&
    fs.existsSync(path.join(ROOT, 'examples/micro-frontend/remotes/products/products.js')) &&
    fs.existsSync(path.join(ROOT, 'examples/micro-frontend/remotes/cart/cart.js')));
  check('logo microfrontend.svg berformat SVG',
    fs.readFileSync(path.join(ROOT, 'assets/logos/microfrontend.svg'), 'utf8').includes('<svg'));

  // 4n) konten GraphQL: 14 pelajaran sesuai roadmap_belajar_graphql.md + 40 soal kuis
  const gqlC = CONTENT.get('graphql');
  check('GraphQL terdaftar & status ready', !!gqlC && gqlC.status === 'ready');
  check('14 pelajaran GraphQL', gqlC.lessons.length === 14);
  const gqlIds = gqlC.lessons.map(l => l.id);
  check('id pelajaran GraphQL unik', new Set(gqlIds).size === gqlIds.length);
  check('judul, durasi, bab, intro, objectives & recap GraphQL terisi',
    gqlC.lessons.every(l => l.title && /^\d+ menit$/.test(l.duration) &&
      l.chapter && Array.isArray(l.intro) && l.intro.length >= 2 &&
      Array.isArray(l.objectives) && l.objectives.length >= 4 &&
      Array.isArray(l.recap) && l.recap.length >= 5));
  check('enam bab roadmap GraphQL terwakili',
    ['Konsep Dasar', 'Sintaksis Klien', 'Membangun GraphQL Server',
     'Frontend Integration', 'Teknik Lanjutan', 'Arsitektur Skala Besar']
      .every(c => gqlC.lessons.some(l => l.chapter === c)));
  let gqlBadSection = 0;
  for (const l of gqlC.lessons) {
    const types = new Set(l.sections.map(s => s.type));
    if (types.size < 4) gqlBadSection++;
    if (!l.sections.some(s => s.type === 'vocab' && Array.isArray(s.items) && s.items.length >= 5)) gqlBadSection++;
    if (!l.sections.some(s => s.type === 'tip' || s.type === 'warn')) gqlBadSection++;
    if (!l.sections.some(s => s.type === 'example' && s.code)) gqlBadSection++;
    for (const s of l.sections) {
      if (s.type === 'example') {
        if (s.output !== false || !s.explain || s.explain.length < 2) gqlBadSection++;
      }
      if (s.type === 'live') {
        if (s.lang !== 'html' || !/<!DOCTYPE/i.test(s.initial || '') || !s.hint) gqlBadSection++;
      }
    }
  }
  check('struktur section pelajaran GraphQL valid (contoh + vocab + tip/warn + live)',
    gqlBadSection === 0);
  check('latihan simulasi (live) tersebar di semua pelajaran GraphQL',
    gqlC.lessons.every(l => l.sections.some(s => s.type === 'live')));
  check('46 soal kuis GraphQL lengkap (4 opsi, jawaban & penjelasan) & id unik gqlNN',
    gqlC.quizPool.length === 46 &&
    new Set(gqlC.quizPool.map(q => q.id)).size === gqlC.quizPool.length &&
    gqlC.quizPool.every(q => /^gql\d{2}$/.test(q.id)) &&
    !gqlC.quizPool.some(q =>
      !q.id || !q.q || !Array.isArray(q.options) || q.options.length !== 4 ||
      typeof q.answer !== 'number' || q.answer < 0 || q.answer > 3 || !q.explain));
  const gqlRefs = (gqlC.refs || []).map(r => r.url);
  check('rujukan GraphQL (graphql.org, Apollo docs, Prisma docs, Odyssey, Codegen)',
    ['https://graphql.org/',
     'https://www.apollographql.com/docs/',
     'https://www.prisma.io/docs/',
     'https://odyssey.apollographql.com/',
     'https://the-guild.dev/graphql/codegen']
      .every(u => gqlRefs.includes(u)));
  check('contoh koneksi MariaDB memakai localhost:3306 root/rootpassword',
    gqlC.lessons.some(l => l.sections.some(s => s.type === 'example' &&
      /localhost:3306/.test(s.code || '') && /rootpassword/.test(s.code || ''))));
  check('logo graphql.svg berformat SVG',
    fs.readFileSync(path.join(ROOT, 'assets/logos/graphql.svg'), 'utf8').includes('<svg'));

  // 4n2) konten Contoh Project GraphQL Go: 6 pelajaran + 24 soal kuis
  const ggC = CONTENT.get('gographql');
  check('Contoh Project GraphQL Go terdaftar & status ready', !!ggC && ggC.status === 'ready');
  check('6 pelajaran Contoh Project GraphQL Go', ggC.lessons.length === 6);
  const ggIds = ggC.lessons.map(l => l.id);
  check('id pelajaran Contoh Project GraphQL Go unik', new Set(ggIds).size === ggIds.length);
  check('judul, durasi, bab, intro, objectives & recap Contoh Project GraphQL Go terisi',
    ggC.lessons.every(l => l.title && /^\d+ menit$/.test(l.duration) &&
      l.chapter === 'Proyek Blog GraphQL Go' &&
      Array.isArray(l.intro) && l.intro.length >= 2 &&
      Array.isArray(l.objectives) && l.objectives.length >= 4 &&
      Array.isArray(l.recap) && l.recap.length >= 5));
  let ggBadSection = 0;
  for (const l of ggC.lessons) {
    const types = new Set(l.sections.map(s => s.type));
    if (types.size < 4) ggBadSection++;
    if (!l.sections.some(s => s.type === 'vocab' && Array.isArray(s.items) && s.items.length >= 5)) ggBadSection++;
    if (!l.sections.some(s => s.type === 'tip' || s.type === 'warn')) ggBadSection++;
    if (!l.sections.some(s => s.type === 'example' && s.code)) ggBadSection++;
    for (const s of l.sections) {
      if (s.type === 'example') {
        if (s.output !== false || !s.explain || s.explain.length < 2) ggBadSection++;
      }
      if (s.type === 'live') {
        if (s.lang !== 'html' || !/<!DOCTYPE/i.test(s.initial || '') || !s.hint) ggBadSection++;
      }
    }
  }
  check('struktur section pelajaran Contoh Project GraphQL Go valid (contoh + vocab + tip/warn + live)',
    ggBadSection === 0);
  check('latihan simulasi (live) tersebar di semua pelajaran Contoh Project GraphQL Go',
    ggC.lessons.every(l => l.sections.some(s => s.type === 'live')));
  check('24 soal kuis Contoh Project GraphQL Go lengkap (4 opsi, jawaban & penjelasan) & id unik gqNN',
    ggC.quizPool.length === 24 &&
    new Set(ggC.quizPool.map(q => q.id)).size === ggC.quizPool.length &&
    ggC.quizPool.every(q => /^gq\d{2}$/.test(q.id)) &&
    !ggC.quizPool.some(q =>
      !q.id || !q.q || !Array.isArray(q.options) || q.options.length !== 4 ||
      typeof q.answer !== 'number' || q.answer < 0 || q.answer > 3 || !q.explain));
  const ggRefs = (ggC.refs || []).map(r => r.url);
  check('rujukan Contoh Project GraphQL Go (gqlgen.com, gorm.io, graphql.org, mariadb)',
    ['https://gqlgen.com/', 'https://gorm.io/docs/', 'https://graphql.org/', 'https://mariadb.com/kb/en/documentation/']
      .every(u => ggRefs.includes(u)));
  check('contoh koneksi MariaDB topik Go memakai localhost:3306 root/rootpassword',
    ggC.lessons.some(l => l.sections.some(s => s.type === 'example' &&
      /localhost:3306/.test(s.code || '') && /rootpassword/.test(s.code || ''))));
  check('contoh proyek examples/graphql-go-blog tersedia & lengkap',
    ['main.go', 'gqlgen.yml', 'graph/schema.graphqls', 'graph/schema.resolvers.go',
     'graph/model/post.go', 'graph/model/user.go', 'internal/database/database.go', 'cmd/seed/main.go']
      .every(f => fs.existsSync(path.join(ROOT, 'examples/graphql-go-blog', f))));

  // 4n3) konten Next.js: 25 pelajaran sesuai roadmap-belajar-nextjs-0-sampai-mahir.md + 40 soal kuis
  const nxC = CONTENT.get('nextjs');
  check('Next.js terdaftar & status ready', !!nxC && nxC.status === 'ready');
  check('25 pelajaran Next.js', nxC.lessons.length === 25);
  const nxIds = nxC.lessons.map(l => l.id);
  check('id pelajaran Next.js unik', new Set(nxIds).size === nxIds.length);
  check('judul, durasi, bab, intro, objectives & recap Next.js terisi',
    nxC.lessons.every(l => l.title && /^\d+([–-]\d+)? menit$/.test(l.duration) &&
      l.chapter && Array.isArray(l.intro) && l.intro.length === 3 &&
      Array.isArray(l.objectives) && l.objectives.length === 4 &&
      Array.isArray(l.recap) && l.recap.length === 4));
  check('sepuluh tahap roadmap Next.js terwakili (chapter)',
    ['Fundamental', 'Routing & Navigation', 'Rendering', 'Data Fetching & Mutation',
     'Backend', 'Database & Autentikasi', 'Advanced', 'Performa & Pengujian',
     'Deployment', 'Proyek Akhir']
      .every(c => nxC.lessons.some(l => l.chapter === c)));
  let nxBadSection = 0, nxFig = 0, nxLive = 0;
  for (const l of nxC.lessons) {
    const types = new Set(l.sections.map(s => s.type));
    if (types.size < 4) nxBadSection++;
    if (!l.sections.some(s => s.type === 'text')) nxBadSection++;
    const figs = l.sections.filter(s => s.type === 'text' && /<figure class="fig">/.test(s.html || ''));
    if (figs.length !== 1) nxBadSection++; else nxFig++;
    if (!l.sections.some(s => s.type === 'vocab' && Array.isArray(s.items) && s.items.length >= 6)) nxBadSection++;
    if (!l.sections.some(s => s.type === 'tip')) nxBadSection++;
    if (!l.sections.some(s => s.type === 'warn')) nxBadSection++;
    const examples = l.sections.filter(s => s.type === 'example');
    if (examples.length < 3) nxBadSection++;
    const all = l.sections.map(s => `${s.title || ''} ${s.html || ''} ${s.text || ''}`).join(' ');
    if (!/<h3>Latihan<\/h3>/.test(all)) nxBadSection++;
    if (!/Checkpoint/i.test(all)) nxBadSection++;
    const lives = l.sections.filter(s => s.type === 'live');
    if (lives.length !== 1) nxBadSection++;
    for (const s of l.sections) {
      if (!['text', 'example', 'tip', 'warn', 'live', 'vocab'].includes(s.type)) nxBadSection++;
      if (s.type === 'example') {
        if (s.output !== false) nxBadSection++;
        if (!s.explain || s.explain.length < 3) nxBadSection++;
        if ((s.code || '').includes('`') || (s.code || '').includes('${')) nxBadSection++;
      }
      if (s.type === 'live') {
        if (s.lang !== 'html' || !/^<!DOCTYPE/i.test((s.initial || '').trim()) || !s.hint) nxBadSection++;
        else if ((s.initial || '').includes('`') || (s.initial || '').includes('${')) nxBadSection++;
        else nxLive++;
      }
    }
  }
  check('struktur section pelajaran Next.js valid (figur + vocab + tip + warn + 3 contoh + live + latihan)',
    nxBadSection === 0);
  check('tiap pelajaran Next.js memuat figur ilustrasi (25/25)', nxFig === 25);
  check('tiap pelajaran Next.js memuat latihan simulasi (live) valid (25/25)', nxLive === 25);
  check('40 soal kuis Next.js lengkap (4 opsi, jawaban & penjelasan) & id unik nxNN',
    nxC.quizPool.length === 40 &&
    new Set(nxC.quizPool.map(q => q.id)).size === nxC.quizPool.length &&
    nxC.quizPool.every(q => /^nx\d{2}$/.test(q.id)) &&
    !nxC.quizPool.some(q =>
      !q.id || !q.q || !Array.isArray(q.options) || q.options.length !== 4 ||
      typeof q.answer !== 'number' || q.answer < 0 || q.answer > 3 || !q.explain));
  check('sebaran jawaban kuis Next.js seimbang (10 soal tiap indeks 0-3)',
    [0, 1, 2, 3].every(i => nxC.quizPool.filter(q => q.answer === i).length === 10));
  const nxRefs = (nxC.refs || []).map(r => r.url);
  check('rujukan Next.js (docs, learn, react.dev)',
    ['https://nextjs.org/docs', 'https://nextjs.org/learn', 'https://react.dev/']
      .every(u => nxRefs.includes(u)));
  check('materi & logo Next.js tersedia (25 file pelajaran + kuis + logo)',
    fs.readdirSync(path.join(ROOT, 'content', 'nextjs'))
      .filter(f => /^\d{2}-.*\.js$/.test(f)).length === 25 &&
    fs.existsSync(path.join(ROOT, 'content/nextjs/quiz-questions.js')) &&
    fs.existsSync(path.join(ROOT, 'assets/logos/nextjs.svg')));
  check('logo nextjs.svg berformat SVG',
    fs.readFileSync(path.join(ROOT, 'assets/logos/nextjs.svg'), 'utf8').includes('<svg'));

  // 4o) konten Svelte: 15 pelajaran (Tahap 0–14) + 45 soal kuis
  const svC = CONTENT.get('svelte');
  check('Svelte terdaftar & status ready', !!svC && svC.status === 'ready');
  check('15 pelajaran Svelte', svC.lessons.length === 15);
  const svIds = svC.lessons.map(l => l.id);
  check('id pelajaran Svelte unik', new Set(svIds).size === svIds.length);
  check('judul, durasi, bab, intro, objectives & recap Svelte terisi',
    svC.lessons.every(l => l.title && /^[\d]+([–-][\d]+)? menit$/.test(l.duration) &&
      l.chapter && Array.isArray(l.intro) && l.intro.length >= 3 &&
      Array.isArray(l.objectives) && l.objectives.length >= 4 &&
      Array.isArray(l.recap) && l.recap.length >= 4));
  let svBadSection = 0, svFig = 0, svLive = 0;
  for (const l of svC.lessons) {
    const types = new Set(l.sections.map(s => s.type));
    if (types.size < 3) svBadSection++;
    if (l.sections.some(s => s.type === 'text' && /<figure class="fig">/.test(s.html || ''))) svFig++;
    if (!l.sections.some(s => s.type === 'vocab' && Array.isArray(s.items) && s.items.length >= 4)) svBadSection++;
    if (!l.sections.some(s => s.type === 'example' && s.code)) svBadSection++;
    for (const s of l.sections) {
      if (s.type === 'example' && (s.output !== false || !s.explain || s.explain.length < 1)) svBadSection++;
      if (s.type === 'live') {
        if (s.lang !== 'html' || !/<!DOCTYPE/i.test(s.initial || '') || !s.hint) svBadSection++;
        else svLive++;
      }
    }
  }
  check('struktur section pelajaran Svelte valid', svBadSection === 0);
  check('figur ilustrasi & latihan live Svelte tersedia', svFig >= 4 && svLive >= 5);
  check('45 soal kuis Svelte lengkap (4 opsi, jawaban & penjelasan) & id unik svNN',
    svC.quizPool.length === 45 &&
    new Set(svC.quizPool.map(q => q.id)).size === svC.quizPool.length &&
    svC.quizPool.every(q => /^sv\d{2}$/.test(q.id)) &&
    !svC.quizPool.some(q =>
      !q.id || !q.q || !Array.isArray(q.options) || q.options.length !== 4 ||
      typeof q.answer !== 'number' || q.answer < 0 || q.answer > 3 || !q.explain));
  const svRefs = (svC.refs || []).map(r => r.url);
  check('rujukan Svelte (docs, tutorial, playground, runes)',
    ['https://svelte.dev/docs', 'https://svelte.dev/tutorial',
     'https://svelte.dev/playground', 'https://svelte.dev/docs/svelte/what-are-runes']
      .every(u => svRefs.includes(u)));
  check('logo svelte.svg berformat SVG',
    fs.readFileSync(path.join(ROOT, 'assets/logos/svelte.svg'), 'utf8').includes('<svg'));

  // 4p) konten Nuxt: 26 pelajaran (roadmap Level 1–12) + 40 soal kuis
  const nxu = CONTENT.get('nuxt');
  check('Nuxt terdaftar & status ready', !!nxu && nxu.status === 'ready');
  check('26 pelajaran Nuxt', nxu.lessons.length === 26);
  const nxuIds = nxu.lessons.map(l => l.id);
  check('id pelajaran Nuxt unik', new Set(nxuIds).size === nxuIds.length);
  check('judul, durasi, bab, intro, objectives & recap Nuxt terisi',
    nxu.lessons.every(l => l.title && /^\d+ menit$/.test(l.duration) &&
      l.chapter && Array.isArray(l.intro) && l.intro.length === 3 &&
      Array.isArray(l.objectives) && l.objectives.length === 4 &&
      Array.isArray(l.recap) && l.recap.length === 4));
  check('sembilan chapter roadmap Nuxt terwakili',
    ['Fondasi', 'Routing & Navigasi', 'Layout & Middleware', 'Data Fetching & State',
     'Rendering & SEO', 'Server & API', 'Autentikasi', 'Kualitas & Optimasi', 'Deployment & Proyek']
      .every(c => nxu.lessons.some(l => l.chapter === c)));
  let nuxBad = 0, nuxFig = 0, nuxLive = 0;
  for (const l of nxu.lessons) {
    const st = new Set(l.sections.map(s => s.type));
    if (st.size !== 6) nuxBad++;
    if (l.sections.length < 10) nuxBad++;
    if (!l.sections.some(s => s.type === 'text')) nuxBad++;
    if (!l.sections.some(s => s.type === 'tip')) nuxBad++;
    if (!l.sections.some(s => s.type === 'warn')) nuxBad++;
    if (!l.sections.some(s => s.type === 'vocab' && Array.isArray(s.items) &&
        s.items.length >= 8 && s.items.length <= 10)) nuxBad++;
    const figs = l.sections.filter(s => s.type === 'text' && /<figure class="fig">/.test(s.html || ''));
    if (figs.length > 1) nuxBad++; else if (figs.length === 1) nuxFig++;
    const exs = l.sections.filter(s => s.type === 'example');
    if (exs.length < 3) nuxBad++;
    const lives = l.sections.filter(s => s.type === 'live');
    if (lives.length !== 1) nuxBad++;
    const last = l.sections[l.sections.length - 1];
    const all = l.sections.map(s => `${s.title || ''} ${s.html || ''} ${s.text || ''}`)
      .join(' ');
    if (!last || last.type !== 'text' || !/<h3>Latihan<\/h3>/.test(last.html || '')) nuxBad++;
    if (!/Checkpoint/i.test(all)) nuxBad++;
    if (l.sections.indexOf(l.sections.find(s => s.type === 'vocab')) !== l.sections.length - 2) nuxBad++;
    for (const s of l.sections) {
      if (!['text', 'example', 'tip', 'warn', 'live', 'vocab'].includes(s.type)) nuxBad++;
      if (s.type === 'example') {
        if (s.output !== false) nuxBad++;
        if (!s.explain || s.explain.length < 3) nuxBad++;
        if (!s.lang || !s.title) nuxBad++;
        if ((s.code || '').includes('`') || (s.code || '').includes('${')) nuxBad++;
      }
      if (s.type === 'live') {
        if (s.lang !== 'html' || !/^<!DOCTYPE/i.test((s.initial || '').trim()) || !s.hint) nuxBad++;
        else if ((s.initial || '').includes('`') || (s.initial || '').includes('${')) nuxBad++;
        else if (/(<(script|link|img)[^>]*(src|href)\s*=\s*["']https?:)/i.test(s.initial || '')) nuxBad++;
        else nuxLive++;
      }
    }
  }
  check('struktur section pelajaran Nuxt valid (figur + vocab 8-10 + tip + warn + 3 contoh + live + latihan)',
    nuxBad === 0);
  check('figur ilustrasi tersebar di minimal 4 pelajaran Nuxt', nuxFig >= 4);
  check('tiap pelajaran Nuxt memuat latihan simulasi (live) valid (26/26)', nuxLive === 26);
  check('40 soal kuis Nuxt lengkap (4 opsi, jawaban & penjelasan) & id unik nuNN',
    nxu.quizPool.length === 40 &&
    new Set(nxu.quizPool.map(q => q.id)).size === nxu.quizPool.length &&
    nxu.quizPool.every((q, i) => q.id === 'nu' + String(i + 1).padStart(2, '0')) &&
    !nxu.quizPool.some(q =>
      !q.id || !q.q || !Array.isArray(q.options) || q.options.length !== 4 ||
      q.options.some(o => !o) || new Set(q.options).size !== 4 ||
      typeof q.answer !== 'number' || q.answer < 0 || q.answer > 3 || !q.explain));
  check('sebaran jawaban kuis Nuxt seimbang (10 soal tiap indeks 0-3)',
    [0, 1, 2, 3].every(i => nxu.quizPool.filter(q => q.answer === i).length === 10));
  const nxuRefs = (nxu.refs || []).map(r => r.url);
  check('rujukan Nuxt (docs, GitHub, Nitro, Vue)',
    ['https://nuxt.com/docs', 'https://github.com/nuxt/nuxt',
     'https://nitro.build/', 'https://vuejs.org/']
      .every(u => nxuRefs.includes(u)));
  check('materi & logo Nuxt tersedia (26 file pelajaran + kuis + logo)',
    fs.readdirSync(path.join(ROOT, 'content', 'nuxt'))
      .filter(f => /^\d{2}-.*\.js$/.test(f)).length === 26 &&
    fs.existsSync(path.join(ROOT, 'content/nuxt/quiz-questions.js')) &&
    fs.existsSync(path.join(ROOT, 'assets/logos/nuxt.svg')));
  check('logo nuxt.svg berformat SVG',
    fs.readFileSync(path.join(ROOT, 'assets/logos/nuxt.svg'), 'utf8').includes('<svg'));

  // 4q) konten Angular: 22 pelajaran (Level 0–18 roadmap-angular-fokus-angular.md) + 40 soal kuis
  const ngC = CONTENT.get('angular');
  check('Angular terdaftar & status ready', !!ngC && ngC.status === 'ready');
  check('22 pelajaran Angular', ngC.lessons.length === 22);
  const ngIds = ngC.lessons.map(l => l.id);
  check('id pelajaran Angular unik', new Set(ngIds).size === ngIds.length);
  check('judul, durasi, bab, intro, objectives & recap Angular terisi',
    ngC.lessons.every(l => l.title && /^\d+ menit$/.test(l.duration) &&
      l.chapter && Array.isArray(l.intro) && l.intro.length === 3 &&
      Array.isArray(l.objectives) && l.objectives.length === 4 &&
      Array.isArray(l.recap) && l.recap.length === 4));
  check('delapan chapter roadmap Angular terwakili',
    ['Fondasi & CLI', 'Components & Reactivity', 'Services & Routing', 'Forms & API',
     'Auth & State', 'Directives, Pipes & Advanced', 'Testing & Architecture', 'Build, Deploy & Capstone']
      .every(c => ngC.lessons.some(l => l.chapter === c)));
  let ngBad = 0, ngFig = 0, ngLive = 0;
  for (const l of ngC.lessons) {
    const st = new Set(l.sections.map(s => s.type));
    if (st.size !== 6) ngBad++;
    if (!l.sections.some(s => s.type === 'text')) ngBad++;
    if (!l.sections.some(s => s.type === 'tip' && s.text)) ngBad++;
    if (!l.sections.some(s => s.type === 'warn' && s.text)) ngBad++;
    if (!l.sections.some(s => s.type === 'vocab' && Array.isArray(s.items) &&
        s.items.length >= 6 && s.items.length <= 10)) ngBad++;
    const figs = l.sections.filter(s => s.type === 'text' && /<figure class="fig">/.test(s.html || ''));
    if (figs.length > 1) ngBad++; else if (figs.length === 1) ngFig++;
    const exs = l.sections.filter(s => s.type === 'example');
    if (exs.length < 2) ngBad++;
    const lives = l.sections.filter(s => s.type === 'live');
    if (lives.length !== 1) ngBad++;
    const last = l.sections[l.sections.length - 1];
    const all = l.sections.map(s => `${s.title || ''} ${s.html || ''} ${s.text || ''}`).join(' ');
    if (!last || last.type !== 'text' || !/<h3>Latihan/.test(last.html || '')) ngBad++;
    if (!/Checkpoint/i.test(all)) ngBad++;
    if (l.sections.indexOf(l.sections.find(s => s.type === 'vocab')) !== l.sections.length - 2) ngBad++;
    for (const s of l.sections) {
      if (!['text', 'example', 'tip', 'warn', 'live', 'vocab'].includes(s.type)) ngBad++;
      if (s.type === 'example') {
        if (s.output !== false) ngBad++;
        if (!s.explain || s.explain.length < 3) ngBad++;
        if (!s.lang || !s.title) ngBad++;
        if ((s.code || '').includes('`') || (s.code || '').includes('${')) ngBad++;
      }
      if (s.type === 'live') {
        if (s.lang !== 'html' || !/^<!DOCTYPE/i.test((s.initial || '').trim()) || !s.hint) ngBad++;
        else if ((s.initial || '').includes('`') || (s.initial || '').includes('${')) ngBad++;
        else if (/(<(script|link|img)[^>]*(src|href)\s*=\s*["']https?:)/i.test(s.initial || '')) ngBad++;
        else ngLive++;
      }
    }
  }
  check('struktur section pelajaran Angular valid (vocab + tip + warn + contoh + live + latihan)',
    ngBad === 0);
  check('figur ilustrasi tersebar di minimal 6 pelajaran Angular', ngFig >= 6);
  check('tiap pelajaran Angular memuat latihan simulasi (live) valid (22/22)', ngLive === 22);
  check('40 soal kuis Angular lengkap (4 opsi, jawaban & penjelasan) & id unik ngNN',
    ngC.quizPool.length === 40 &&
    new Set(ngC.quizPool.map(q => q.id)).size === ngC.quizPool.length &&
    ngC.quizPool.every((q, i) => q.id === 'ng' + String(i + 1).padStart(2, '0')) &&
    !ngC.quizPool.some(q =>
      !q.id || !q.q || !Array.isArray(q.options) || q.options.length !== 4 ||
      q.options.some(o => !o) || new Set(q.options).size !== 4 ||
      typeof q.answer !== 'number' || q.answer < 0 || q.answer > 3 || !q.explain));
  check('sebaran jawaban kuis Angular seimbang (10 soal tiap indeks 0-3)',
    [0, 1, 2, 3].every(i => ngC.quizPool.filter(q => q.answer === i).length === 10));
  const ngRefs = (ngC.refs || []).map(r => r.url);
  check('rujukan Angular (angular.dev, rxjs.dev, ngrx.io)',
    ['https://angular.dev/', 'https://angular.dev/tutorials', 'https://rxjs.dev/', 'https://ngrx.io/']
      .every(u => ngRefs.includes(u)));
  check('materi & logo Angular tersedia (22 file pelajaran + kuis + logo)',
    fs.readdirSync(path.join(ROOT, 'content', 'angular'))
      .filter(f => /^\d{2}-.*\.js$/.test(f)).length === 22 &&
    fs.existsSync(path.join(ROOT, 'content/angular/quiz-questions.js')) &&
    fs.existsSync(path.join(ROOT, 'assets/logos/angular.svg')));
  check('logo angular.svg berformat SVG',
    fs.readFileSync(path.join(ROOT, 'assets/logos/angular.svg'), 'utf8').includes('<svg'));

  // 4r) konten HTMX: 14 pelajaran (Fase 1–7 roadmap_belajar_htmx_0_mahir.md) + 40 soal kuis
  const htmxC = CONTENT.get('htmx');
  check('HTMX terdaftar & status ready', !!htmxC && htmxC.status === 'ready');
  check('14 pelajaran HTMX', htmxC.lessons.length === 14);
  const htmxIds = htmxC.lessons.map(l => l.id);
  check('id pelajaran HTMX unik', new Set(htmxIds).size === htmxIds.length);
  check('judul, durasi, bab, intro, objectives & recap HTMX terisi',
    htmxC.lessons.every(l => l.title && /^\d+ menit$/.test(l.duration) &&
      l.chapter && Array.isArray(l.intro) && l.intro.length === 3 &&
      Array.isArray(l.objectives) && l.objectives.length === 4 &&
      Array.isArray(l.recap) && l.recap.length === 4));
  check('tujuh chapter roadmap HTMX terwakili',
    ['Fondasi & Paradigma Baru', 'Mekanisme Inti HTMX', 'Interaksi Form & UX',
     'Pola UI Modern', 'Ekosistem, Keamanan & Arsitektur', 'Tingkat Mahir & Produksi', 'Capstone & Referensi']
      .every(c => htmxC.lessons.some(l => l.chapter === c)));
  let htmxBad = 0, htmxFig = 0, htmxLive = 0;
  for (const l of htmxC.lessons) {
    const st = new Set(l.sections.map(s => s.type));
    if (st.size !== 6) htmxBad++;
    if (!l.sections.some(s => s.type === 'text')) htmxBad++;
    if (!l.sections.some(s => s.type === 'tip' && s.text)) htmxBad++;
    if (!l.sections.some(s => s.type === 'warn' && s.text)) htmxBad++;
    if (!l.sections.some(s => s.type === 'vocab' && Array.isArray(s.items) &&
        s.items.length >= 6 && s.items.length <= 10)) htmxBad++;
    const figs = l.sections.filter(s => s.type === 'text' && /<figure class="fig">/.test(s.html || ''));
    if (figs.length > 1) htmxBad++; else if (figs.length === 1) htmxFig++;
    const exs = l.sections.filter(s => s.type === 'example');
    if (exs.length < 2) htmxBad++;
    const lives = l.sections.filter(s => s.type === 'live');
    if (lives.length !== 1) htmxBad++;
    const last = l.sections[l.sections.length - 1];
    const all = l.sections.map(s => `${s.title || ''} ${s.html || ''} ${s.text || ''}`).join(' ');
    if (!last || last.type !== 'text' || !/<h3>Latihan/.test(last.html || '')) htmxBad++;
    if (!/Checkpoint/i.test(all)) htmxBad++;
    if (l.sections.indexOf(l.sections.find(s => s.type === 'vocab')) !== l.sections.length - 2) htmxBad++;
    for (const s of l.sections) {
      if (!['text', 'example', 'tip', 'warn', 'live', 'vocab'].includes(s.type)) htmxBad++;
      if (s.type === 'example') {
        if (s.output !== false) htmxBad++;
        if (!s.explain || s.explain.length < 2) htmxBad++;
        if (!s.lang || !s.title) htmxBad++;
        if ((s.code || '').includes('`') || (s.code || '').includes('${')) htmxBad++;
      }
      if (s.type === 'live') {
        if (s.lang !== 'html' || !/^<!DOCTYPE/i.test((s.initial || '').trim()) || !s.hint) htmxBad++;
        else if ((s.initial || '').includes('`') || (s.initial || '').includes('${')) htmxBad++;
        else if (/(<(script|link|img)[^>]*(src|href)\s*=\s*["']https?:)/i.test(s.initial || '')) htmxBad++;
        else htmxLive++;
      }
    }
  }
  check('struktur section pelajaran HTMX valid (vocab + tip + warn + contoh + live + latihan)',
    htmxBad === 0);
  check('figur ilustrasi tersebar di minimal 6 pelajaran HTMX', htmxFig >= 6);
  check('tiap pelajaran HTMX memuat latihan simulasi (live) valid (14/14)', htmxLive === 14);
  check('40 soal kuis HTMX lengkap (4 opsi, jawaban & penjelasan) & id unik htmxNN',
    htmxC.quizPool.length === 40 &&
    new Set(htmxC.quizPool.map(q => q.id)).size === htmxC.quizPool.length &&
    htmxC.quizPool.every((q, i) => q.id === 'htmx' + String(i + 1).padStart(2, '0')) &&
    !htmxC.quizPool.some(q =>
      !q.id || !q.q || !Array.isArray(q.options) || q.options.length !== 4 ||
      q.options.some(o => !o) || new Set(q.options).size !== 4 ||
      typeof q.answer !== 'number' || q.answer < 0 || q.answer > 3 || !q.explain));
  check('sebaran jawaban kuis HTMX seimbang (10 soal tiap indeks 0-3)',
    [0, 1, 2, 3].every(i => htmxC.quizPool.filter(q => q.answer === i).length === 10));
  const htmxRefs = (htmxC.refs || []).map(r => r.url);
  check('rujukan HTMX (htmx.org, hypermedia.systems)',
    ['https://htmx.org/docs/', 'https://htmx.org/reference/', 'https://hypermedia.systems/']
      .every(u => htmxRefs.includes(u)));
  check('materi & logo HTMX tersedia (14 file pelajaran + kuis + logo)',
    fs.readdirSync(path.join(ROOT, 'content', 'htmx'))
      .filter(f => /^\d{2}-.*\.js$/.test(f)).length === 14 &&
    fs.existsSync(path.join(ROOT, 'content/htmx/quiz-questions.js')) &&
    fs.existsSync(path.join(ROOT, 'assets/logos/htmx.svg')));
  check('logo htmx.svg berformat SVG',
    fs.readFileSync(path.join(ROOT, 'assets/logos/htmx.svg'), 'utf8').includes('<svg'));

  // 4s) konten Alpine.js: 16 pelajaran (Fase 1–12 & Capstone roadmap-belajar-alpine-js.md) + 40 soal kuis
  const alpineC = CONTENT.get('alpine');
  check('Alpine.js terdaftar & status ready', !!alpineC && alpineC.status === 'ready');
  check('16 pelajaran Alpine.js', alpineC.lessons.length === 16);
  const alpineIds = alpineC.lessons.map(l => l.id);
  check('id pelajaran Alpine.js unik', new Set(alpineIds).size === alpineIds.length);
  check('judul, durasi, bab, intro, objectives & recap Alpine.js terisi',
    alpineC.lessons.every(l => l.title && /^\d+ menit$/.test(l.duration) &&
      l.chapter && Array.isArray(l.intro) && l.intro.length === 3 &&
      Array.isArray(l.objectives) && l.objectives.length === 4 &&
      Array.isArray(l.recap) && l.recap.length === 4));
  check('sembilan chapter roadmap Alpine.js terwakili',
    ['Fondasi & Setup', 'Directive Inti', 'Reaktivitas & Lifecycle',
     'UI Interaktif & Transisi', 'Reusable Component & Global State',
     'Form Kompleks & Integrasi API', 'Plugin, Bundler & Backend',
     'Aksesibilitas, Keamanan, Testing & Performa', 'Capstone & Referensi']
      .every(c => alpineC.lessons.some(l => l.chapter === c)));
  let alpineBad = 0, alpineFig = 0, alpineLive = 0;
  for (const l of alpineC.lessons) {
    const st = new Set(l.sections.map(s => s.type));
    if (st.size !== 6) alpineBad++;
    if (!l.sections.some(s => s.type === 'text')) alpineBad++;
    if (!l.sections.some(s => s.type === 'tip' && s.text)) alpineBad++;
    if (!l.sections.some(s => s.type === 'warn' && s.text)) alpineBad++;
    if (!l.sections.some(s => s.type === 'vocab' && Array.isArray(s.items) &&
        s.items.length >= 6 && s.items.length <= 10)) alpineBad++;
    const figs = l.sections.filter(s => s.type === 'text' && /<figure class="fig">/.test(s.html || ''));
    if (figs.length > 1) alpineBad++; else if (figs.length === 1) alpineFig++;
    const exs = l.sections.filter(s => s.type === 'example');
    if (exs.length < 2) alpineBad++;
    const lives = l.sections.filter(s => s.type === 'live');
    if (lives.length !== 1) alpineBad++;
    const last = l.sections[l.sections.length - 1];
    const all = l.sections.map(s => `${s.title || ''} ${s.html || ''} ${s.text || ''}`).join(' ');
    if (!last || last.type !== 'text' || !/<h3>Latihan/.test(last.html || '')) alpineBad++;
    if (!/Checkpoint/i.test(all)) alpineBad++;
    if (l.sections.indexOf(l.sections.find(s => s.type === 'vocab')) !== l.sections.length - 2) alpineBad++;
    for (const s of l.sections) {
      if (!['text', 'example', 'tip', 'warn', 'live', 'vocab'].includes(s.type)) alpineBad++;
      if (s.type === 'example') {
        if (s.output !== false) alpineBad++;
        if (!s.explain || s.explain.length < 2) alpineBad++;
        if (!s.lang || !s.title) alpineBad++;
        if ((s.code || '').includes('`') || (s.code || '').includes('${')) alpineBad++;
      }
      if (s.type === 'live') {
        if (s.lang !== 'html' || !/^<!DOCTYPE/i.test((s.initial || '').trim()) || !s.hint) alpineBad++;
        else if ((s.initial || '').includes('`') || (s.initial || '').includes('${')) alpineBad++;
        else if (/(<(script|link|img)[^>]*(src|href)\s*=\s*["']https?:)/i.test(s.initial || '')) alpineBad++;
        else alpineLive++;
      }
    }
  }
  check('struktur section pelajaran Alpine.js valid (vocab + tip + warn + contoh + live + latihan)',
    alpineBad === 0);
  check('figur ilustrasi tersebar di minimal 6 pelajaran Alpine.js', alpineFig >= 6);
  check('tiap pelajaran Alpine.js memuat latihan simulasi (live) valid (16/16)', alpineLive === 16);
  check('40 soal kuis Alpine.js lengkap (4 opsi, jawaban & penjelasan) & id unik alpNN',
    alpineC.quizPool.length === 40 &&
    new Set(alpineC.quizPool.map(q => q.id)).size === alpineC.quizPool.length &&
    alpineC.quizPool.every((q, i) => q.id === 'alp' + String(i + 1).padStart(2, '0')) &&
    !alpineC.quizPool.some(q =>
      !q.id || !q.q || !Array.isArray(q.options) || q.options.length !== 4 ||
      q.options.some(o => !o) || new Set(q.options).size !== 4 ||
      typeof q.answer !== 'number' || q.answer < 0 || q.answer > 3 || !q.explain));
  check('sebaran jawaban kuis Alpine.js seimbang (10 soal tiap indeks 0-3)',
    [0, 1, 2, 3].every(i => alpineC.quizPool.filter(q => q.answer === i).length === 10));
  const alpineRefs = (alpineC.refs || []).map(r => r.url);
  check('rujukan Alpine.js (alpinejs.dev)',
    ['https://alpinejs.dev/', 'https://alpinejs.dev/start-here', 'https://alpinejs.dev/directives', 'https://alpinejs.dev/magics']
      .every(u => alpineRefs.includes(u)));
  check('materi & logo Alpine.js tersedia (16 file pelajaran + kuis + logo)',
    fs.readdirSync(path.join(ROOT, 'content', 'alpine'))
      .filter(f => /^\d{2}-.*\.js$/.test(f)).length === 16 &&
    fs.existsSync(path.join(ROOT, 'content/alpine/quiz-questions.js')) &&
    fs.existsSync(path.join(ROOT, 'assets/logos/alpine.png')));
  check('logo alpine.png berformat PNG valid',
    fs.readFileSync(path.join(ROOT, 'assets/logos/alpine.png')).subarray(0, 4).toString('hex') === '89504e47');

  // 4t) konten Tailwind CSS: 18 pelajaran (Fase 1–6 & Latihan Praktik roadmap_belajar_tailwind_css.md) + 40 soal kuis
  const tailwindC = CONTENT.get('tailwind');
  check('Tailwind CSS terdaftar & status ready', !!tailwindC && tailwindC.status === 'ready');
  check('18 pelajaran Tailwind CSS', tailwindC.lessons.length === 18);
  const twIds = tailwindC.lessons.map(l => l.id);
  check('id pelajaran Tailwind CSS unik', new Set(twIds).size === twIds.length);
  check('judul, durasi, bab, intro, objectives & recap Tailwind CSS terisi',
    tailwindC.lessons.every(l => l.title && /^\d+ menit$/.test(l.duration) &&
      l.chapter && Array.isArray(l.intro) && l.intro.length === 3 &&
      Array.isArray(l.objectives) && l.objectives.length === 4 &&
      Array.isArray(l.recap) && l.recap.length === 4));
  check('tujuh chapter roadmap Tailwind CSS terwakili',
    ['Arsitektur, Filosofi & Setup', 'Sistem Desain & Utility Inti',
     'Layouting & Responsive System', 'Variants, Modifiers & Interaktivitas',
     'Kustomisasi & Arsitektur CSS', 'Skala Produksi & Ekosistem Modern',
     'Latihan Praktik & Capstone']
      .every(c => tailwindC.lessons.some(l => l.chapter === c)));
  let twBad = 0, twFig = 0, twLive = 0;
  for (const l of tailwindC.lessons) {
    const st = new Set(l.sections.map(s => s.type));
    if (st.size !== 6) twBad++;
    if (!l.sections.some(s => s.type === 'text')) twBad++;
    if (!l.sections.some(s => s.type === 'tip' && s.text)) twBad++;
    if (!l.sections.some(s => s.type === 'warn' && s.text)) twBad++;
    if (!l.sections.some(s => s.type === 'vocab' && Array.isArray(s.items) &&
        s.items.length >= 6 && s.items.length <= 10)) twBad++;
    const figs = l.sections.filter(s => s.type === 'text' && /<figure class="fig">/.test(s.html || ''));
    if (figs.length > 1) twBad++; else if (figs.length === 1) twFig++;
    const exs = l.sections.filter(s => s.type === 'example');
    if (exs.length < 2) twBad++;
    const lives = l.sections.filter(s => s.type === 'live');
    if (lives.length !== 1) twBad++;
    const last = l.sections[l.sections.length - 1];
    const all = l.sections.map(s => `${s.title || ''} ${s.html || ''} ${s.text || ''}`).join(' ');
    if (!last || last.type !== 'text' || !/<h3>Latihan/.test(last.html || '')) twBad++;
    if (!/Checkpoint/i.test(all)) twBad++;
    if (l.sections.indexOf(l.sections.find(s => s.type === 'vocab')) !== l.sections.length - 2) twBad++;
    for (const s of l.sections) {
      if (!['text', 'example', 'tip', 'warn', 'live', 'vocab'].includes(s.type)) twBad++;
      if (s.type === 'example') {
        if (s.output !== false) twBad++;
        if (!s.explain || s.explain.length < 2) twBad++;
        if (!s.lang || !s.title) twBad++;
        if ((s.code || '').includes('`') || (s.code || '').includes('${')) twBad++;
      }
      if (s.type === 'live') {
        if (s.lang !== 'html' || !/^<!DOCTYPE/i.test((s.initial || '').trim()) || !s.hint) twBad++;
        else if ((s.initial || '').includes('`') || (s.initial || '').includes('${')) twBad++;
        else if (/(<(script|link|img)[^>]*(src|href)\s*=\s*["']https?:)/i.test(s.initial || '')) twBad++;
        else twLive++;
      }
    }
  }
  check('struktur section pelajaran Tailwind CSS valid (vocab + tip + warn + contoh + live + latihan)',
    twBad === 0);
  check('figur ilustrasi tersebar di minimal 6 pelajaran Tailwind CSS', twFig >= 6);
  check('tiap pelajaran Tailwind CSS memuat latihan simulasi (live) valid (18/18)', twLive === 18);
  check('40 soal kuis Tailwind CSS lengkap (4 opsi, jawaban & penjelasan) & id unik twNN',
    tailwindC.quizPool.length === 40 &&
    new Set(tailwindC.quizPool.map(q => q.id)).size === tailwindC.quizPool.length &&
    tailwindC.quizPool.every((q, i) => q.id === 'tw' + String(i + 1).padStart(2, '0')) &&
    !tailwindC.quizPool.some(q =>
      !q.id || !q.q || !Array.isArray(q.options) || q.options.length !== 4 ||
      q.options.some(o => !o) || new Set(q.options).size !== 4 ||
      typeof q.answer !== 'number' || q.answer < 0 || q.answer > 3 || !q.explain));
  check('sebaran jawaban kuis Tailwind CSS seimbang (10 soal tiap indeks 0-3)',
    [0, 1, 2, 3].every(i => tailwindC.quizPool.filter(q => q.answer === i).length === 10));
  const twRefs = (tailwindC.refs || []).map(r => r.url);
  check('rujukan Tailwind CSS (tailwindcss.com)',
    ['https://tailwindcss.com/docs', 'https://tailwindcss.com/docs/installation', 'https://play.tailwindcss.com/', 'https://tailwindcss.com/docs/theme']
      .every(u => twRefs.includes(u)));
  check('materi & logo Tailwind CSS tersedia (18 file pelajaran + kuis + logo)',
    fs.readdirSync(path.join(ROOT, 'content', 'tailwind'))
      .filter(f => /^\d{2}-.*\.js$/.test(f)).length === 18 &&
    fs.existsSync(path.join(ROOT, 'content/tailwind/quiz-questions.js')) &&
    fs.existsSync(path.join(ROOT, 'assets/logos/tailwind.svg')));
  check('logo tailwind.svg berformat SVG',
    fs.readFileSync(path.join(ROOT, 'assets/logos/tailwind.svg'), 'utf8').includes('<svg'));

  // 4u) konten Laravel: 20 pelajaran (Tahap 0–17 & Capstone Podman roadmap-belajar-laravel.md) + 40 soal kuis
  const laravelC = CONTENT.get('laravel');
  check('Laravel terdaftar & status ready', !!laravelC && laravelC.status === 'ready');
  check('20 pelajaran Laravel', laravelC.lessons.length === 20);
  const lvIds = laravelC.lessons.map(l => l.id);
  check('id pelajaran Laravel unik', new Set(lvIds).size === lvIds.length);
  check('judul, durasi, bab, intro, objectives & recap Laravel terisi',
    laravelC.lessons.every(l => l.title && /^\d+ menit$/.test(l.duration) &&
      l.chapter && Array.isArray(l.intro) && l.intro.length === 3 &&
      Array.isArray(l.objectives) && l.objectives.length === 4 &&
      Array.isArray(l.recap) && l.recap.length === 4));
  check('delapan chapter roadmap Laravel terwakili',
    ['Fondasi & Setup', 'Routing, Controller & Blade', 'Database & Eloquent ORM',
     'Validasi, Auth & Storage', 'API & Arsitektur Aplikasi',
     'Asinkron, Cache & Optimasi', 'Kualitas, Fitur Lanjut & Keamanan',
     'Produksi, Arsitektur & Capstone']
      .every(c => laravelC.lessons.some(l => l.chapter === c)));
  let lvBad = 0, lvFig = 0, lvLive = 0;
  for (const l of laravelC.lessons) {
    const st = new Set(l.sections.map(s => s.type));
    if (st.size !== 6) lvBad++;
    if (!l.sections.some(s => s.type === 'text')) lvBad++;
    if (!l.sections.some(s => s.type === 'tip' && s.text)) lvBad++;
    if (!l.sections.some(s => s.type === 'warn' && s.text)) lvBad++;
    if (!l.sections.some(s => s.type === 'vocab' && Array.isArray(s.items) &&
        s.items.length >= 6 && s.items.length <= 10)) lvBad++;
    const figs = l.sections.filter(s => s.type === 'text' && /<figure class="fig">/.test(s.html || ''));
    if (figs.length > 1) lvBad++; else if (figs.length === 1) lvFig++;
    const exs = l.sections.filter(s => s.type === 'example');
    if (exs.length < 2) lvBad++;
    const lives = l.sections.filter(s => s.type === 'live');
    if (lives.length !== 1) lvBad++;
    const last = l.sections[l.sections.length - 1];
    const all = l.sections.map(s => `${s.title || ''} ${s.html || ''} ${s.text || ''}`).join(' ');
    if (!last || last.type !== 'text' || !/<h3>Latihan/.test(last.html || '')) lvBad++;
    if (!/Checkpoint/i.test(all)) lvBad++;
    if (l.sections.indexOf(l.sections.find(s => s.type === 'vocab')) !== l.sections.length - 2) lvBad++;
    for (const s of l.sections) {
      if (!['text', 'example', 'tip', 'warn', 'live', 'vocab'].includes(s.type)) lvBad++;
      if (s.type === 'example') {
        if (s.output !== false) lvBad++;
        if (!s.explain || s.explain.length < 2) lvBad++;
        if (!s.lang || !s.title) lvBad++;
        if ((s.code || '').includes('`') || (s.code || '').includes('${')) lvBad++;
      }
      if (s.type === 'live') {
        if (s.lang !== 'html' || !/^<!DOCTYPE/i.test((s.initial || '').trim()) || !s.hint) lvBad++;
        else if ((s.initial || '').includes('`') || (s.initial || '').includes('${')) lvBad++;
        else if (/(<(script|link|img)[^>]*(src|href)\s*=\s*["']https?:)/i.test(s.initial || '')) lvBad++;
        else lvLive++;
      }
    }
  }
  check('struktur section pelajaran Laravel valid (vocab + tip + warn + contoh + live + latihan)',
    lvBad === 0);
  check('figur ilustrasi tersebar di minimal 6 pelajaran Laravel', lvFig >= 6);
  check('tiap pelajaran Laravel memuat latihan simulasi (live) valid (20/20)', lvLive === 20);
  check('40 soal kuis Laravel lengkap (4 opsi, jawaban & penjelasan) & id unik lvNN',
    laravelC.quizPool.length === 40 &&
    new Set(laravelC.quizPool.map(q => q.id)).size === laravelC.quizPool.length &&
    laravelC.quizPool.every((q, i) => q.id === 'lv' + String(i + 1).padStart(2, '0')) &&
    !laravelC.quizPool.some(q =>
      !q.id || !q.q || !Array.isArray(q.options) || q.options.length !== 4 ||
      q.options.some(o => !o) || new Set(q.options).size !== 4 ||
      typeof q.answer !== 'number' || q.answer < 0 || q.answer > 3 || !q.explain));
  check('sebaran jawaban kuis Laravel seimbang (10 soal tiap indeks 0-3)',
    [0, 1, 2, 3].every(i => laravelC.quizPool.filter(q => q.answer === i).length === 10));
  const lvRefs = (laravelC.refs || []).map(r => r.url);
  check('rujukan Laravel (laravel.com & podman.io)',
    ['https://laravel.com/docs', 'https://laravel.com/docs/routing', 'https://laravel.com/docs/eloquent', 'https://docs.podman.io/']
      .every(u => lvRefs.includes(u)));
  check('materi, logo & contoh proyek Podman Laravel tersedia (20 file pelajaran + kuis + logo + compose.yaml)',
    fs.readdirSync(path.join(ROOT, 'content', 'laravel'))
      .filter(f => /^\d{2}-.*\.js$/.test(f)).length === 20 &&
    fs.existsSync(path.join(ROOT, 'content/laravel/quiz-questions.js')) &&
    fs.existsSync(path.join(ROOT, 'assets/logos/laravel.svg')) &&
    fs.existsSync(path.join(ROOT, 'examples/laravel-podman/compose.yaml')));
  check('logo laravel.svg berformat SVG',
    fs.readFileSync(path.join(ROOT, 'assets/logos/laravel.svg'), 'utf8').includes('<svg'));

  // 4u2) konten Rust: 25 pelajaran (Fase 1–6 roadmap_belajar_rust_0_sampai_mahir.md) + 40 soal kuis
  const rustC = CONTENT.get('rust');
  check('Rust terdaftar & status ready', !!rustC && rustC.status === 'ready');
  check('25 pelajaran Rust', rustC.lessons.length === 25);
  const rsIds = rustC.lessons.map(l => l.id);
  check('id pelajaran Rust unik', new Set(rsIds).size === rsIds.length);
  check('judul, durasi, bab, intro, objectives & recap Rust terisi',
    rustC.lessons.every(l => l.title && /^\d+ menit$/.test(l.duration) &&
      l.chapter && Array.isArray(l.intro) && l.intro.length >= 2 &&
      Array.isArray(l.objectives) && l.objectives.length >= 4 &&
      Array.isArray(l.recap) && l.recap.length >= 4));
  check('enam fase roadmap Rust terwakili',
    ['Fase 1 — Dasar & Tooling', 'Fase 2 — Ownership & Borrowing', 'Fase 3 — Data & Error Handling',
     'Fase 4 — Generics & Lifetimes', 'Fase 5 — Fungsional & Konkurensi', 'Fase 6 — Tingkat Mahir']
      .every(c => rustC.lessons.some(l => l.chapter === c)));
  let rsBad = 0;
  for (const l of rustC.lessons) {
    if (!l.sections.some(s => s.type === 'text')) rsBad++;
    if (!l.sections.some(s => s.type === 'tip' && s.text)) rsBad++;
    if (!l.sections.some(s => s.type === 'warn' && /<li>/.test(s.text || ''))) rsBad++;
    if (!l.sections.some(s => s.type === 'vocab' && Array.isArray(s.items) && s.items.length >= 5)) rsBad++;
    const exs = l.sections.filter(s => s.type === 'example');
    if (exs.length < 5) rsBad++;
    if (!exs.some(s => s.explain && s.explain.length)) rsBad++;
    if (!l.sections.some(s => s.type === 'text' && /<h3>Latihan/.test(s.html || ''))) rsBad++;
    if (l.sections[l.sections.length - 1].type !== 'vocab') rsBad++;
    for (const s of l.sections) {
      if (!['text', 'example', 'tip', 'warn', 'vocab'].includes(s.type)) rsBad++;
      if (s.type === 'example') {
        if (s.output !== false || !s.lang || !s.title) rsBad++;
        if ((s.code || '').includes('${')) rsBad++;
      }
    }
  }
  check('struktur section pelajaran Rust valid (vocab + tip + warn + contoh + latihan)', rsBad === 0);
  check('40 soal kuis Rust lengkap (4 opsi, jawaban & penjelasan) & id unik rustNN',
    rustC.quizPool.length === 40 &&
    rustC.quizPool.every((q, i) => q.id === 'rust' + String(i + 1).padStart(2, '0')) &&
    !rustC.quizPool.some(q =>
      !q.id || !q.q || !Array.isArray(q.options) || q.options.length !== 4 ||
      q.options.some(o => !o) || new Set(q.options).size !== 4 ||
      typeof q.answer !== 'number' || q.answer < 0 || q.answer > 3 || !q.explain));
  check('sebaran jawaban kuis Rust seimbang (10 soal tiap indeks 0-3)',
    [0, 1, 2, 3].every(i => rustC.quizPool.filter(q => q.answer === i).length === 10));
  const rsRefs = (rustC.refs || []).map(r => r.url);
  check('rujukan Rust (The Book, Rust by Example, Rustlings, Comprehensive Rust, std)',
    ['https://doc.rust-lang.org/book/',
     'https://doc.rust-lang.org/rust-by-example/',
     'https://github.com/rust-lang/rustlings',
     'https://google.github.io/comprehensive-rust/',
     'https://doc.rust-lang.org/std/']
      .every(u => rsRefs.includes(u)));
  check('materi markdown, file konten & logo Rust tersedia (25 file pelajaran + kuis + logo)',
    fs.readdirSync(path.join(ROOT, 'materi', 'rust')).filter(f => /^\d{2}-.*\.md$/.test(f)).length === 25 &&
    fs.readdirSync(path.join(ROOT, 'content', 'rust')).filter(f => /^\d{2}-.*\.js$/.test(f)).length === 25 &&
    fs.existsSync(path.join(ROOT, 'content/rust/quiz-questions.js')) &&
    fs.existsSync(path.join(ROOT, 'materi/rust/kuis-40-soal.md')) &&
    fs.existsSync(path.join(ROOT, 'assets/logos/rust.svg')));
  check('logo rust.svg berformat SVG',
    fs.readFileSync(path.join(ROOT, 'assets/logos/rust.svg'), 'utf8').includes('<svg'));

  // 4u3) konten Rust Axum: 16 pelajaran (Fase 1–12 roadmap-belajar-rust-axum.md) + 40 soal kuis + lab Podman
  const axumC = CONTENT.get('axum');
  check('Rust Axum terdaftar & status ready', !!axumC && axumC.status === 'ready');
  check('16 pelajaran Rust Axum', axumC.lessons.length === 16);
  const axIds = axumC.lessons.map(l => l.id);
  check('id pelajaran Rust Axum unik', new Set(axIds).size === axIds.length);
  check('judul, durasi, bab, intro, objectives & recap Rust Axum terisi',
    axumC.lessons.every(l => l.title && /^\d+ menit$/.test(l.duration) &&
      l.chapter && Array.isArray(l.intro) && l.intro.length === 3 &&
      Array.isArray(l.objectives) && l.objectives.length === 4 &&
      Array.isArray(l.recap) && l.recap.length === 4));
  check('delapan chapter roadmap Rust Axum terwakili',
    ['Fondasi & Routing', 'Extractor & Response', 'State, Error & Validasi',
     'Middleware & Tower', 'REST API & Database', 'Auth & Authorization',
     'Testing & Dokumentasi API', 'Arsitektur, Produksi & Proyek Akhir']
      .every(c => axumC.lessons.some(l => l.chapter === c)));
  let axBad = 0, axFig = 0, axLive = 0;
  for (const l of axumC.lessons) {
    const st = new Set(l.sections.map(s => s.type));
    if (st.size !== 6) axBad++;
    if (!l.sections.some(s => s.type === 'text')) axBad++;
    if (!l.sections.some(s => s.type === 'tip' && s.text)) axBad++;
    if (!l.sections.some(s => s.type === 'warn' && s.text)) axBad++;
    if (!l.sections.some(s => s.type === 'vocab' && Array.isArray(s.items) &&
        s.items.length >= 5 && s.items.length <= 10)) axBad++;
    const figs = l.sections.filter(s => s.type === 'text' && /<figure class="fig">/.test(s.html || ''));
    if (figs.length > 1) axBad++; else if (figs.length === 1) axFig++;
    const exs = l.sections.filter(s => s.type === 'example');
    if (exs.length < 2) axBad++;
    const lives = l.sections.filter(s => s.type === 'live');
    if (lives.length !== 1) axBad++;
    const last = l.sections[l.sections.length - 1];
    const all = l.sections.map(s => `${s.title || ''} ${s.html || ''} ${s.text || ''}`).join(' ');
    if (!last || last.type !== 'text' || !/<h3>Latihan/.test(last.html || '')) axBad++;
    if (!/Checkpoint/i.test(all)) axBad++;
    if (l.sections.indexOf(l.sections.find(s => s.type === 'vocab')) !== l.sections.length - 2) axBad++;
    for (const s of l.sections) {
      if (!['text', 'example', 'tip', 'warn', 'live', 'vocab'].includes(s.type)) axBad++;
      if (s.type === 'example') {
        if (s.output !== false) axBad++;
        if (!s.explain || s.explain.length < 2) axBad++;
        if (!s.lang || !s.title) axBad++;
        if ((s.code || '').includes('`') || (s.code || '').includes('${')) axBad++;
      }
      if (s.type === 'live') {
        if (s.lang !== 'html' || !/^<!DOCTYPE/i.test((s.initial || '').trim()) || !s.hint) axBad++;
        else if ((s.initial || '').includes('`') || (s.initial || '').includes('${')) axBad++;
        else if (/(<(script|link|img)[^>]*(src|href)\s*=\s*["']https?:)/i.test(s.initial || '')) axBad++;
        else axLive++;
      }
    }
  }
  check('struktur section pelajaran Rust Axum valid (vocab + tip + warn + contoh + live + latihan)',
    axBad === 0);
  check('figur ilustrasi tersebar di minimal 5 pelajaran Rust Axum', axFig >= 5);
  check('tiap pelajaran Rust Axum memuat latihan simulasi (live) valid (16/16)', axLive === 16);
  check('40 soal kuis Rust Axum lengkap (4 opsi, jawaban & penjelasan) & id unik axumNN',
    axumC.quizPool.length === 40 &&
    new Set(axumC.quizPool.map(q => q.id)).size === axumC.quizPool.length &&
    axumC.quizPool.every((q, i) => q.id === 'axum' + String(i + 1).padStart(2, '0')) &&
    !axumC.quizPool.some(q =>
      !q.id || !q.q || !Array.isArray(q.options) || q.options.length !== 4 ||
      q.options.some(o => !o) || new Set(q.options).size !== 4 ||
      typeof q.answer !== 'number' || q.answer < 0 || q.answer > 3 || !q.explain));
  check('sebaran jawaban kuis Rust Axum seimbang (10 soal tiap indeks 0-3)',
    [0, 1, 2, 3].every(i => axumC.quizPool.filter(q => q.answer === i).length === 10));
  const axRefs = (axumC.refs || []).map(r => r.url);
  check('rujukan Rust Axum (axum, tokio, tower, sqlx, utoipa, podman)',
    ['https://docs.rs/axum/latest/axum/',
     'https://docs.rs/tokio/latest/tokio/',
     'https://docs.rs/tower/latest/tower/',
     'https://docs.rs/sqlx/latest/sqlx/',
     'https://docs.rs/utoipa/latest/utoipa/',
     'https://docs.podman.io/']
      .every(u => axRefs.includes(u)));
  check('file konten, logo & contoh proyek Podman Rust Axum tersedia (16 file pelajaran + kuis + logo + compose.yaml)',
    fs.readdirSync(path.join(ROOT, 'content', 'axum')).filter(f => /^\d{2}-.*\.js$/.test(f)).length === 16 &&
    fs.existsSync(path.join(ROOT, 'content/axum/quiz-questions.js')) &&
    fs.existsSync(path.join(ROOT, 'assets/logos/axum.svg')) &&
    fs.existsSync(path.join(ROOT, 'examples/axum-podman/compose.yaml')) &&
    fs.existsSync(path.join(ROOT, 'examples/axum-podman/Dockerfile')));
  check('logo axum.svg berformat SVG',
    fs.readFileSync(path.join(ROOT, 'assets/logos/axum.svg'), 'utf8').includes('<svg'));

  // 4u4) konten Rust REST API + MariaDB: 19 pelajaran (18 tahap + proyek akhir
  //     roadmap/roadmap-rust-restful-api-mariadb.md) + 40 soal kuis + contoh Podman
  const rrC = CONTENT.get('rustrestapi');
  check('Rust REST API + MariaDB terdaftar & status ready', !!rrC && rrC.status === 'ready');
  check('19 pelajaran Rust REST API', rrC.lessons.length === 19);
  const rrIds = rrC.lessons.map(l => l.id);
  check('id pelajaran Rust REST API unik', new Set(rrIds).size === rrIds.length);
  check('judul, durasi, bab, intro, objectives & recap Rust REST API terisi',
    rrC.lessons.every(l => l.title && /^\d+ menit$/.test(l.duration) &&
      l.chapter && Array.isArray(l.intro) && l.intro.length >= 2 &&
      Array.isArray(l.objectives) && l.objectives.length >= 4 &&
      Array.isArray(l.recap) && l.recap.length >= 4));
  check('delapan bab roadmap Rust REST API terwakili',
    ['Fondasi & Async', 'HTTP Server & DTO', 'Database & CRUD',
     'Arsitektur, Validasi & Transaksi', 'Auth & Keamanan API',
     'Testing & Dokumentasi', 'Observabilitas & Deployment',
     'Level Mahir & Proyek Akhir']
      .every(c => rrC.lessons.some(l => l.chapter === c)));
  let rrBad = 0, rrEx = 0;
  for (const l of rrC.lessons) {
    const st = new Set(l.sections.map(s => s.type));
    if (st.size !== 5) rrBad++;
    if (!l.sections.some(s => s.type === 'text')) rrBad++;
    if (!l.sections.some(s => s.type === 'tip' && s.text)) rrBad++;
    if (!l.sections.some(s => s.type === 'warn' && /<li>/.test(s.text || ''))) rrBad++;
    if (!l.sections.some(s => s.type === 'vocab' && Array.isArray(s.items) &&
        s.items.length >= 5 && s.items.length <= 10)) rrBad++;
    if (l.sections[l.sections.length - 1].type !== 'vocab') rrBad++;
    if (!l.sections.some(s => s.type === 'text' && /<h3>Latihan/.test(s.html || ''))) rrBad++;
    const exs = l.sections.filter(s => s.type === 'example');
    if (exs.length < 5) rrBad++;
    if (!exs.some(s => s.explain && s.explain.length >= 1)) rrBad++;
    rrEx += exs.length;
    for (const s of l.sections) {
      if (!['text', 'example', 'tip', 'warn', 'vocab'].includes(s.type)) rrBad++;
      if (s.type === 'example') {
        if (s.output !== false) rrBad++;
        if (!s.explain || !s.lang || !s.title) rrBad++;
        if ((s.code || '').includes('`') || (s.code || '').includes('${')) rrBad++;
      }
    }
  }
  check('struktur section pelajaran Rust REST API valid (vocab + tip + warn + contoh + latihan)', rrBad === 0);
  check('total contoh kode Rust REST API mencukupi (>= 100 contoh)', rrEx >= 100);
  check('40 soal kuis Rust REST API lengkap (4 opsi, jawaban & penjelasan) & id unik rustrestapiNN',
    rrC.quizPool.length === 40 &&
    new Set(rrC.quizPool.map(q => q.id)).size === rrC.quizPool.length &&
    rrC.quizPool.every((q, i) => q.id === 'rustrestapi' + String(i + 1).padStart(2, '0')) &&
    !rrC.quizPool.some(q =>
      !q.id || !q.q || !Array.isArray(q.options) || q.options.length !== 4 ||
      q.options.some(o => !o) || new Set(q.options).size !== 4 ||
      typeof q.answer !== 'number' || q.answer < 0 || q.answer > 3 || !q.explain));
  check('sebaran jawaban kuis Rust REST API seimbang (10 soal tiap indeks 0-3)',
    [0, 1, 2, 3].every(i => rrC.quizPool.filter(q => q.answer === i).length === 10));
  const rrRefs = (rrC.refs || []).map(r => r.url);
  check('rujukan Rust REST API (axum, sqlx, serde, tokio, utoipa, mariadb, podman, argon2)',
    ['https://docs.rs/axum/latest/axum/',
     'https://docs.rs/sqlx/latest/sqlx/',
     'https://serde.rs/',
     'https://docs.rs/tokio/latest/tokio/',
     'https://docs.rs/utoipa/latest/utoipa/',
     'https://mariadb.com/kb/en/documentation/',
     'https://docs.podman.io/',
     'https://www.rfc-editor.org/rfc/rfc9106']
      .every(u => rrRefs.includes(u)));
  check('file materi, konten, logo & contoh proyek Podman Rust REST API tersedia (19 pelajaran + kuis + logo + compose.yaml)',
    fs.readdirSync(path.join(ROOT, 'materi', 'rustrestapi')).filter(f => /^\d{2}-.*\.md$/.test(f)).length === 19 &&
    fs.readdirSync(path.join(ROOT, 'content', 'rustrestapi')).filter(f => /^\d{2}-.*\.js$/.test(f)).length === 19 &&
    fs.existsSync(path.join(ROOT, 'content/rustrestapi/quiz-questions.js')) &&
    fs.existsSync(path.join(ROOT, 'materi/rustrestapi/kuis-40-soal.md')) &&
    fs.existsSync(path.join(ROOT, 'assets/logos/rustrestapi.svg')) &&
    fs.existsSync(path.join(ROOT, 'examples/rust-restapi-podman/compose.yaml')) &&
    fs.existsSync(path.join(ROOT, 'examples/rust-restapi-podman/Dockerfile')) &&
    fs.existsSync(path.join(ROOT, 'examples/rust-restapi-podman/migrations/0001_create_users.sql')));
  check('logo rustrestapi.svg berformat SVG',
    fs.readFileSync(path.join(ROOT, 'assets/logos/rustrestapi.svg'), 'utf8').includes('<svg'));

  // utilitas sisip kode pratinjau
  check('Util.injectCode menyuntik kode ke penanda __CODE__',
    Util.injectCode('<style>\n__CODE__\n</style>', 'a{color:red}') === '<style>\na{color:red}\n</style>');
  check('Util.injectCode tanpa penanda mengembalikan dokumen apa adanya',
    Util.injectCode('<p>x</p>', 'a{}') === '<p>x</p>');

  // 5) auth
  let ar = await Auth.register('budi', 'rahasia123');
  check('registrasi sukses', ar.ok === true);
  check('sesi tersimpan', Auth.isLoggedIn());
  check('username benar', Auth.current().username === 'budi');
  ar = await Auth.login('budi', 'salah');
  check('login password salah ditolak', ar.ok === false);
  ar = await Auth.login('budi', 'rahasia123');
  check('login benar', ar.ok === true);

  // 6) progres
  await Progress.refresh();
  check('pelajaran 1 terbuka', Progress.isUnlocked('html', 0) === true);
  check('pelajaran 2 terkunci', Progress.isUnlocked('html', 1) === false);
  await Progress.markCompleted('html', 'pengenalan');
  check('pelajaran 2 terbuka setelah L1 selesai', Progress.isUnlocked('html', 1) === true);
  check('progres 1/13', Progress.lessonsDone('html') === 1);

  // 7) kuis
  const set = Quiz.buildSet('html', 10);
  check('kuis ambil 10 soal', set.length === 10);
  check('soal kuis unik', new Set(set.map(q => q.id)).size === 10);
  const view = Quiz.buildQuestionView(set[0], Date.now());
  check('opsi teracak 4 pilihan', view.options.length === 4 && view.correctIdx >= 0);
  check('jawaban benar ikut teracak & tetap valid',
    view.options[view.correctIdx] === set[0].options[set[0].answer]);
  Quiz.record('html', view.id, false);
  const wrong = Quiz.wrongIds('html');
  check('soal salah tercatat', wrong.includes(view.id));
  const set2 = Quiz.buildSet('html', 10);
  check('soal yang salah muncul lagi', set2.some(q => q.id === view.id));

  // 7b) editor: Tab / Shift+Tab indentasi & unindent (kedua editor)
  const PgAutoIndent = vm.runInContext('PgAutoIndent', ctx);
  const fakeTA = (value, s, en) => ({
    value, selectionStart: s, selectionEnd: en == null ? s : en, events: [],
    setSelectionRange(a, b) { this.selectionStart = a; this.selectionEnd = b; },
    dispatchEvent(ev) { this.events.push(ev.type); return true; }
  });
  const key = (k, opt) => Object.assign({
    key: k, shiftKey: false, metaKey: false, ctrlKey: false, altKey: false,
    defaultPrevented: false, preventDefault() { this.defaultPrevented = true; }
  }, opt || {});

  let ta = fakeTA('<p>Halo', 0);
  let ev = key('Tab');
  check('Tab: indent baris & cegah fokus pindah',
    PgAutoIndent.keydown(ev, ta) === true && ev.defaultPrevented &&
    ta.value === '  <p>Halo' && ta.selectionStart === 2 && ta.events[0] === 'input');

  const src = '<ul>\n<li>a</li>\n<li>b</li>\n</ul>';
  ta = fakeTA(src, 5, 26);
  PgAutoIndent.keydown(key('Tab'), ta);
  check('Tab: seleksi multi-baris ikut ter-indentasi & seleksi ikut bergeser',
    ta.value === '<ul>\n  <li>a</li>\n  <li>b</li>\n</ul>' &&
    ta.value[ta.selectionStart] === '<' &&                              // tak menelan spasi indentasi baru
    ta.value.slice(ta.selectionStart, ta.selectionEnd).replace(/\n {2}/g, '\n') === src.slice(5, 26));

  ta = fakeTA('a\nb\nc', 0, 2);           // seleksi "a\n", berakhir di awal baris "b"
  PgAutoIndent.keydown(key('Tab'), ta);
  check('Tab: baris sesudah seleksi tidak ikut', ta.value === '  a\nb\nc');

  ta = fakeTA('  <b>x</b>', 11);
  ev = key('Tab', { shiftKey: true });
  check('Shift+Tab: unindent spasi',
    PgAutoIndent.keydown(ev, ta) === true && ev.defaultPrevented &&
    ta.value === '<b>x</b>' && ta.selectionStart === 9 && ta.events[0] === 'input');

  ta = fakeTA('\t<b>y</b>', 8);
  PgAutoIndent.keydown(key('Tab', { shiftKey: true }), ta);
  check('Shift+Tab: unindent satu tab', ta.value === '<b>y</b>');

  ta = fakeTA('tanpa indentasi', 5);
  ev = key('Tab', { shiftKey: true });
  check('Shift+Tab: baris polos tak berubah, tombol tetap dikonsumsi',
    PgAutoIndent.keydown(ev, ta) === true && ev.defaultPrevented && ta.value === 'tanpa indentasi');

  ta = fakeTA('', 0);
  check('Tab di dokumen kosong tetap mengindentasi',
    PgAutoIndent.keydown(key('Tab'), ta) === true && ta.value === '  ' && ta.selectionStart === 2);

  ta = fakeTA('x', 1);
  check('Ctrl+Tab tidak ditangkap (diteruskan ke browser)',
    PgAutoIndent.keydown(key('Tab', { ctrlKey: true }), ta) === false && ta.value === 'x');

  ta = fakeTA('  <div></div>', 7);
  check('regresi: Enter tetap auto-indent',
    PgAutoIndent.keydown(key('Enter'), ta) === true && ta.value === '  <div>\n    \n  </div>');

  // 8) simpan ke IndexedDB-stub (mutasi → tunggu debounce persist 600ms)
  DB.run("INSERT INTO quiz_attempts (user_id, tutorial, question_id, correct) VALUES (1,'html','zz-debug',1)");
  await new Promise(r => setTimeout(r, 800));
  const saved = idbStore.get('sqlite-db');
  check('database tersimpan ke IndexedDB', saved && saved.length > 0);

  const bytes = DB.exportBytes();
  check('ekspor byte sqlite', bytes && bytes.length > 0);

  await DB.resetAll();
  await Auth.init();
  await Progress.refresh();
  check('reset: akun terhapus', Auth.isLoggedIn() === false);

  const fails = results.filter(([, ok]) => !ok);
  console.log('\n────────────────────────────');
  console.log(fails.length === 0 ? 'SEMUA UJI LULUS ✅' : `${fails.length} uji gagal ❌`);
  process.exit(fails.length === 0 ? 0 : 1);
}

main().catch((e) => { console.error('HARNESS ERROR:', e); process.exit(1); });