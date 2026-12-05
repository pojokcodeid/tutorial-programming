# ============================================================
# Multi-stage Dockerfile untuk Rust Axum REST API (Podman-ready)
# Build:  podman build -t axum-company-api .
# ============================================================
FROM docker.io/library/rust:1-slim AS builder

WORKDIR /app

RUN apt-get update \
    && apt-get install -y --no-install-recommends pkg-config libssl-dev \
    && rm -rf /var/lib/apt/lists/*

COPY Cargo.toml Cargo.lock build.rs ./
COPY migrations ./migrations

# Cache dependency layer dengan source dummy
RUN mkdir -p src \
    && printf 'pub fn placeholder() {}\n' > src/lib.rs \
    && printf 'fn main() {}\n' > src/main.rs \
    && cargo build --release --bin axum-api \
    && rm -rf src

# Build biner asli
COPY src ./src
RUN cargo build --release --bin axum-api \
    && strip target/release/axum-api

# ---------- Runtime stage ----------
FROM docker.io/library/debian:bookworm-slim

RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates tzdata curl \
    && rm -rf /var/lib/apt/lists/* \
    && groupadd --system --gid 10001 app \
    && useradd --system --uid 10001 --gid app --home-dir /app app

WORKDIR /app
USER app

COPY --from=builder /app/target/release/axum-api /usr/local/bin/axum-api

EXPOSE 8080
STOPSIGNAL SIGTERM

ENTRYPOINT ["/usr/local/bin/axum-api"]
