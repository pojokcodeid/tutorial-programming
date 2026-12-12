# ============================================================
# SimplePOS — image backend API (multi-stage).
#
# Tahap 1 (builder): image besar berisi toolchain Go + seluruh
# source. Semua `go mod download` dan kompilasi terjadi DI SINI.
# Tahap 2 (runtime): image kecil berisi HANYA binary hasil build.
#
# Hasilnya: image akhir tanpa compiler, tanpa source, tanpa cache
# modul — puluhan MB bukan ratusan. Selain ukuran, keamanan juga
# naik: tidak ada toolchain yang bisa dieksekusi penyerang yang
# sudah masuk ke container.
# ============================================================

# ---------- tahap 1: build ----------
FROM docker.io/library/golang:1.27 AS build
WORKDIR /src

# Salin manifest modul dulu, bukan seluruh source.
# Karena go.mod/go.sum tidak berubah tiap kali kode berubah, lapisan
# ini (termasuk unduhan modul) TIDAK dihitung ulang — build ulang
# setelah mengedit satu file .go langsung ke tahap kompilasi.
COPY go.mod go.sum ./
RUN go mod download

COPY . .

# CGO dimatikan agar binary statis: tidak bergantung pada libc
# milik image builder, sehingga bisa dijalankan di image runtime
# yang berbeda (alpine) tanpa masalah. Trimpath + -s -l membuang
# path lokal & symbol table untuk mengecilkan binary.
RUN CGO_ENABLED=0 GOOS=linux go build \
      -trimpath -ldflags="-s -w" \
      -o /out/api ./cmd/server

# ---------- tahap 2: runtime ----------
FROM docker.io/library/alpine:3.20
WORKDIR /app

# ca-certificates diperlukan bila kelak backend perlu memanggil API
# HTTPS luar (mis. gateway pembayaran). tzdata membuat zona waktu
# tersedia sehingga waktu Indonesia terbaca benar di struk & laporan.
RUN apk add --no-cache ca-certificates tzdata

COPY --from=build /out/api /app/api

# Port hanya DIDEKLARASIKAN, bukan dibuka di sini — pembukaan port
# dilakukan oleh compose. Deklarasi ini dokumentasi.
EXPOSE 8081

ENTRYPOINT ["/app/api"]
