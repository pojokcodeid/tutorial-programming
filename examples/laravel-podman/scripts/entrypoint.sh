#!/usr/bin/env bash
set -euo pipefail

ROLE="${CONTAINER_ROLE:-app}"
APP_DIR="/var/www/html"
SRC_OVERLAY="/opt/laravel-src"

if [ "$ROLE" = "app" ]; then
  if [ ! -f "$APP_DIR/artisan" ]; then
    echo "[entrypoint] Menginisialisasi proyek Laravel baru via Composer..."
    composer create-project laravel/laravel /tmp/laravel-base --no-interaction --prefer-dist
    cp -a /tmp/laravel-base/. "$APP_DIR/"
    rm -rf /tmp/laravel-base
    cd "$APP_DIR"
    composer require laravel/sanctum --no-interaction
    php artisan install:api --no-interaction || true
  fi

  if [ -d "$SRC_OVERLAY" ]; then
    echo "[entrypoint] Menyinkronkan kode aplikasi dari src/..."
    cp -a "$SRC_OVERLAY/." "$APP_DIR/"
  fi

  cd "$APP_DIR"

  if [ ! -f "$APP_DIR/.env" ]; then
    cp "$APP_DIR/.env.example" "$APP_DIR/.env"
  fi

  if ! grep -q '^APP_KEY=base64:' "$APP_DIR/.env"; then
    php artisan key:generate --force
  fi

  chown -R www-data:www-data "$APP_DIR/storage" "$APP_DIR/bootstrap/cache"
  chmod -R ug+rwx "$APP_DIR/storage" "$APP_DIR/bootstrap/cache"

  echo "[entrypoint] Menunggu database siap & menjalankan migrasi..."
  php artisan migrate --force
  php artisan db:seed --class=DemoSeeder --force || true
  php artisan storage:link || true
else
  echo "[entrypoint:$ROLE] Menunggu aplikasi utama selesai bootstrap..."
  until [ -f "$APP_DIR/artisan" ] && [ -f "$APP_DIR/.env" ]; do
    sleep 2
  done
  cd "$APP_DIR"
fi

exec "$@"
