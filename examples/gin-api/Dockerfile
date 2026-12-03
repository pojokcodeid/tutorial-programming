# ============================================================
# Dockerfile Gin API — multi-stage build.
# Tahap build memakai image Go lengkap, tahap akhir hanya berisi
# biner + sertifikat sehingga image akhir kecil (±20 MB).
#
# Build:  podman build -t gin-api .
# ============================================================
FROM docker.io/library/golang:1.27-alpine AS build

WORKDIR /src

# Salin berkas modul dulu agar lapisan cache tetap terpakai
# selama go.sum tidak berubah (build ulang jadi jauh lebih cepat).
COPY go.mod go.sum ./
RUN go mod download

COPY . .

RUN CGO_ENABLED=0 GOOS=linux go build -trimpath \
    -ldflags="-s -w" \
    -o /out/api ./cmd/api \
    && CGO_ENABLED=0 GOOS=linux go build -trimpath \
    -ldflags="-s -w" \
    -o /out/seed ./cmd/seed

# ---------- tahap runtime ----------
FROM docker.io/library/alpine:3.20

RUN apk add --no-cache ca-certificates tzdata \
    && adduser -D -u 10001 app \
    && mkdir -p /app/uploads && chown -R app:app /app

WORKDIR /app
USER app

COPY --from=build /out/api  /usr/local/bin/api
COPY --from=build /out/seed /usr/local/bin/seed

EXPOSE 8080
ENTRYPOINT ["/usr/local/bin/api"]
