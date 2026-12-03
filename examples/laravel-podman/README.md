# 🐘 Laravel Task & Helpdesk Stack (Podman)

Proyek contoh nyata untuk materi **Laravel dari 0 sampai Mahir** ([roadmap-belajar-laravel.md](../../roadmap/roadmap-belajar-laravel.md)) yang dijalankan sepenuhnya dengan **Podman** + **podman compose** tanpa perlu menginstal PHP, Composer, MariaDB, atau Redis langsung di mesin host.

> ⚠️ **Catatan Keamanan Lab:** `.env.example` memakai credential lokal (`root-local`) dan `APP_DEBUG=true` untuk keperluan belajar. Jangan gunakan nilai ini langsung di server production.

## Arsitektur Container

| Service | Image / Build | Port Host | Peran |
|---|---|---|---|
| `web` | `nginx:1.27-alpine` | `8085` | Web server & reverse proxy FastCGI ke `app:9000` (`root /var/www/html/public`) |
| `app` | `Dockerfile` (PHP 8.4 FPM Alpine) | internal `9000` | Menjalankan aplikasi Laravel, Artisan, dan bootstrap awal proyek |
| `db` | `mariadb:11.4` | `3307` | Database utama aplikasi (`laravel_app`) + healthcheck |
| `redis` | `redis:7.4-alpine` | `6379` | Cache store, session driver, rate limiter, dan queue backend |
| `worker` | `Dockerfile` | — | Queue worker (`php artisan queue:work redis --tries=3 --backoff=10`) |
| `scheduler` | `Dockerfile` | — | Task scheduler (`php artisan schedule:work`) |

## Struktur Folder Proyek

```
laravel-podman/
├── compose.yaml                 # Orkestrasi web + app + db + redis + worker + scheduler
├── Dockerfile                   # PHP 8.4 FPM Alpine + ekstensi Laravel + Composer
├── .env.example                 # Konfigurasi environment siap Podman
├── nginx/
│   └── default.conf             # Virtual host Nginx -> public/index.php (FastCGI)
├── php/
│   └── local.ini                # Batas upload, memory_limit, dan OPcache
├── scripts/
│   └── entrypoint.sh            # Bootstrap Laravel otomatis + wait DB + migrate/seed
└── src/                         # Kode aplikasi Laravel (Proyek 1–4 roadmap)
    ├── app/
    │   ├── Events/              # TicketCreated
    │   ├── Http/
    │   │   ├── Controllers/     # TaskController, TicketApiController, AuthTokenController
    │   │   ├── Requests/        # StoreTaskRequest, StoreTicketRequest
    │   │   └── Resources/       # TicketResource
    │   ├── Jobs/                # SendTicketDigestJob
    │   ├── Listeners/           # QueueTicketNotification
    │   ├── Models/              # User, Category, Task, Ticket
    │   ├── Notifications/       # TicketStatusNotification
    │   └── Policies/            # TaskPolicy, TicketPolicy
    ├── database/
    │   ├── migrations/          # Skema categories, tasks, tickets
    │   └── seeders/             # DemoSeeder (admin & user + sample data)
    ├── resources/views/         # Layout & halaman Blade Task Manager
    ├── routes/
    │   ├── web.php              # Route web Task Manager
    │   ├── api.php              # Route REST API Sanctum (/api/v1/tickets)
    │   └── console.php          # Task scheduling harian
    └── tests/Feature/           # Automated test CRUD, Policy, dan API
```

## Cara Menjalankan dengan Podman

### 1. Siapkan file `.env` dan jalankan seluruh stack

```bash
cd examples/laravel-podman
cp .env.example .env

# Build image PHP-FPM dan jalankan db, redis, app, web, worker, scheduler
podman compose up --build -d

# Pantau proses bootstrap & migrasi awal pada container app
podman compose logs -f app
```

Saat dijalankan pertama kali, skrip `scripts/entrypoint.sh` otomatis mengunduh kerangka Laravel via Composer ke volume kerja, menyalin seluruh kode contoh dari `src/`, menghasilkan `APP_KEY`, membuat `storage:link`, serta menjalankan `migrate --force` dan `db:seed`.

### 2. Verifikasi Aplikasi

```bash
# Cek seluruh container sehat
podman compose ps

# Cek halaman web Task Manager (Nginx -> PHP-FPM)
curl -I http://localhost:8085/tasks

# Cek health endpoint Laravel
curl -s http://localhost:8085/up

# Login untuk mendapat token Sanctum API
curl -s -X POST http://localhost:8085/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{"email":"admin@laravel.local","password":"password123"}'
```

### 3. Perintah Harian Artisan & Testing di Dalam Container

```bash
# Cek daftar route
podman compose exec app php artisan route:list

# Jalankan automated test
podman compose exec app php artisan test

# Masuk ke Tinker
podman compose exec app php artisan tinker

# Lihat antrean atau job gagal
podman compose exec app php artisan queue:failed

# Hentikan stack (data MariaDB & volume app tetap aman)
podman compose down
```
