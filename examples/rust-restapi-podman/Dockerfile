# ============================================================
# Dockerfile REST API Rust — multi-stage build.
#
# Tahap build memakai image Rust lengkap (±1.5 GB) tapi tidak ikut
# dibawa ke image akhir. Tahap runtime hanya berisi biner + curl
# untuk healthcheck sehingga image akhir jauh lebih kecil.
#
# Build:  podman build -t rust-restapi .
# ============================================================
FROM docker.io/library/rust:1-slim AS build

WORKDIR /src

# sqlx, tokio, dan argon2 tidak butuh OpenSSL, tetapi pkg-config
# dibutuhkan oleh sebagian transitive dependency.
RUN apt-get update \
    && apt-get install -y --no-install-recommends pkg-config libssl-dev \
    && rm -rf /var/lib/apt/lists/*

# Salin manifest dulu. Layer ini hanya berubah bila Cargo.toml berubah,
# sehingga unduhan & kompilasi dependency tidak diulang tiap kali kode
# aplikasi berubah.
COPY Cargo.toml Cargo.lock build.rs ./
COPY migrations ./migrations

# Bangun dependency dengan sumber dummy terlebih dahulu.
RUN mkdir -p src \
    && printf 'pub fn placeholder() {}\n' > src/lib.rs \
    && printf 'fn main() {}\n' > src/main.rs \
    && cargo build --release --locked \
    && rm -rf src

# Sekarang salin kode asli — hanya krate ini yang dikompilasi ulang.
COPY src ./src
# `touch` wajib: tanpa ini cargo membandingkan mtime dan mengira file dummy
# (yang dibuat saat build dependency) lebih baru dari source asli, lalu
# melewatkan kompilasi sehingga yang terbawa biner kosong.
RUN find src -name '*.rs' -exec touch {} + \
    && cargo build --release --locked \
    && strip target/release/api

# ---------- tahap runtime ----------
FROM docker.io/library/debian:bookworm-slim

# curl dipakai oleh healthcheck container; tzdata agar log memakai zona
# waktu yang benar.
RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates tzdata curl \
    && rm -rf /var/lib/apt/lists/* \
    && groupadd --system --gid 10001 app \
    && useradd --system --uid 10001 --gid app --home-dir /app app

WORKDIR /app

# Berjalan sebagai user non-root — container tidak butuh hak istimewa.
USER app

COPY --from=build /src/target/release/api /usr/local/bin/api

EXPOSE 8080

# SIGTERM diterima oleh aplikasi untuk graceful shutdown.
STOPSIGNAL SIGTERM

ENTRYPOINT ["/usr/local/bin/api"]
