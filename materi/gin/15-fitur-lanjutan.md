# Pelajaran 15 — Fitur Gin Lanjutan

> **Durasi:** ± 14 menit
> **Prasyarat:** Pelajaran 5–6 (middleware, context), Pelajaran 8 (response)

---

## Tujuan belajar

Setelah pelajaran ini kamu bisa:

- Mengirim data real-time dengan **Server-Sent Events (SSE)**.
- Melakukan **streaming response** (chunked).
- Membuat **custom rendering** (XML, YAML, HTML, Protobuf).
- Menjalankan server dengan **graceful shutdown**.
- Mengaktifkan **TLS/HTTPS**.
- Memahami kapan memakai fitur lanjutan vs yang sederhana.

---

## Server-Sent Events (SSE)

Server mengirim stream event **satu arah** (server → client) lewat `Content-Type: text/event-stream`:

```go
func (h *FeedHandler) Stream(c *gin.Context) {
	c.Writer.Header().Set("Content-Type", "text/event-stream")
	c.Writer.Header().Set("Cache-Control", "no-cache")
	c.Writer.Header().Set("Connection", "keep-alive")
	c.Writer.Flush() // paksa header terkirim segera

	ticker := time.NewTicker(2 * time.Second)
	defer ticker.Stop()

	for {
		select {
		case <-c.Request.Context().Done():
			return // client memutus koneksi -> berhenti
		case t := <-ticker.C:
			// Bentuk SSE: "data: <json>\n\n"
			fmt.Fprintf(c.Writer, "data: {\"time\":%q}\n\n", t.Format(time.RFC3339))
			c.Writer.Flush() // kirim chunk sekarang juga
		}
	}
}
```

**Client (JavaScript):**

```js
const es = new EventSource("http://localhost:8080/api/v1/feed");
es.onmessage = (e) => console.log(JSON.parse(e.data));
```

> ⚠️ **Selalu** periksa `c.Request.Context().Done()` — saat client menutup tab, context dibatalkan dan goroutine harus berhenti (kalau tidak, goroutine bocor).

| | SSE | WebSocket |
|---|-----|-----------|
| Arah | Server → client | Dua arah |
| Protokol | HTTP biasa | Upgrade protokol |
| Kompleksitas | Rendah | Tinggi |
| Cocok untuk | Notifikasi, live update, ticker | Chat, game, kolaborasi |

---

## Streaming response (chunked)

Kirim data **sedikit demi sedikit** tanpa menunggu seluruh response selesai — cocok untuk export besar atau proses panjang:

```go
func (h *ExportHandler) CSV(c *gin.Context) {
	c.Header("Content-Type", "text/csv")
	c.Header("Content-Disposition", `attachment; filename="produk.csv"`)

	w := csv.NewWriter(c.Writer)
	_ = w.Write([]string{"id", "name", "price"})

	rows, _ := h.products.All(c.Request.Context())
	for _, p := range rows {
		if err := w.Write([]string{
			strconv.FormatInt(p.ID, 10), p.Name, strconv.FormatInt(p.Price, 10),
		}); err != nil {
			return // client mungkin sudah putus
		}
		if err := w.Flush(); err != nil {
			return
		}
	}
}
```

`c.Writer` adalah `http.ResponseWriter` — menulis langsung ke sana memicu **chunked transfer encoding** otomatis.

---

## Custom rendering

Gin mendukung banyak format lewat `c.Render(code, r)`:

```go
import "github.com/gin-gonic/gin/binding"

// XML
c.Render(200, binding.XML{Data: gin.H{"name": "Laptop"}})

// YAML
c.Render(200, binding.YAML{Data: gin.H{"name": "Laptop"}})

// HTML (butuh template)
r.LoadHTMLGlob("templates/*")
c.HTML(200, "index.html", gin.H{"title": "Halo"})

// Protobuf (butuh codegen)
c.Render(200, binding.ProtoBuf{Message: msg})
```

> 💡 Untuk API JSON tetap pakai `c.JSON` — `Render` berguna saat kamu melayani banyak format (mis. `Accept: application/xml`) dari endpoint yang sama.

---

## Graceful shutdown

Saat deploy, server tidak boleh **memutus** request yang sedang berjalan. `signal.NotifyContext` menangkap `SIGINT`/`SIGTERM` lalu memberi waktu menyelesaikan request:

```go
func Run(engine http.Handler, addr string) error {
	srv := &http.Server{
		Addr:    addr,
		Handler: engine,
		ReadHeaderTimeout: 5 * time.Second, // cegah slowloris
	}

	// Channel error server di background
	errCh := make(chan error, 1)
	go func() {
		if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			errCh <- err
		}
	}()

	// Tunggu sinyal shutdown (Ctrl+C / SIGTERM)
	ctx, stop := signal.NotifyContext(context.Background(), syscall.SIGINT, syscall.SIGTERM)
	defer stop()
	<-ctx.Done()

	// Beri waktu 10 detik untuk request yang masih berjalan
	shutdownCtx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	if err := srv.Shutdown(shutdownCtx); err != nil {
		return fmt.Errorf("shutdown: %w", err)
	}
	return <-errCh // pastikan tidak ada error lain
}
```

| Fungsi | Efek |
|--------|------|
| `srv.Shutdown(ctx)` | Berhenti menerima koneksi baru, tunggu request aktif selesai |
| `srv.Close()` | **Paksa** tutup — request aktif diputus |
| `ReadHeaderTimeout` | Batas waktu baca header (pengaman slowloris) |

> 📌 `Shutdown` **tidak** menunggu request tanpa batas — ada timeout. Setelahnya, `Close` dipanggil otomatis untuk yang tersisa.

---

## TLS/HTTPS

```go
// 1) Sertifikat dari Let's Encrypt / sertifikat sendiri
go func() {
	if err := srv.ListenAndServeTLS("fullchain.pem", "privkey.pem"); err != nil && err != http.ErrServerClosed {
		log.Fatal(err)
	}
}()
```

Di balik **reverse proxy** (Nginx — Pelajaran 16), TLS biasanya diurus proxy, dan Gin cukup melayani HTTP di jaringan internal:

```text
Client ──HTTPS──▶ Nginx (TLS) ──HTTP──▶ Gin :8080
```

> ⚠️ Bila Gin berada di belakang proxy, set `TRUST_PROXY=true` agar `c.ClientIP()` membaca `X-Forwarded-For` dengan benar (lihat Pelajaran 16).

---

## Kapan memakai fitur ini?

| Fitur | Pakai saat | Hindari saat |
|-------|-----------|--------------|
| SSE | Update real-time satu arah | Perlu balasan client |
| Streaming | Export besar, proses panjang | Response kecil (< 100 KB) |
| Custom render | Melayani banyak format | Hanya JSON |
| Graceful shutdown | Selalu di produksi | — (development pun aman) |
| TLS di Gin | Tanpa reverse proxy | Sudah ada proxy TLS |

---

## Lab

```bash
cd examples/gin-api
podman compose up --build -d db api seed

# 1) Health check — pastikan siap
curl -s http://localhost:8080/health

# 2) Graceful shutdown — lihat log saat Ctrl+C / stop container
podman stop gin-api_api_1
podman logs gin-api_api_1 2>&1 | tail -5
podman start gin-api_api_1

# 3) Streaming export (bila endpoint CSV tersedia)
# curl -N http://localhost:8080/api/v1/products.csv

# 4) Uji koneksi terputus di tengah — pastikan tidak ada goroutine bocor
#    (aktifkan pprof di Pelajaran 17 untuk memantau jumlah goroutine)
```

**Ekspektasi:** `podman stop` menghasilkan log shutdown yang rapi (bukan paksa mati), dan server kembali sehat setelah `start`.

---

## Kesalahan umum

- Loop SSE tanpa `c.Request.Context().Done()` → goroutine bocor setelah client pergi.
- Lupa `c.Writer.Flush()` → data menumpuk di buffer, client tidak menerima real-time.
- `srv.Close()` alih-alih `srv.Shutdown()` di produksi → request terputus di tengah jalan.
- Memasang TLS di Gin padahal sudah ada proxy → duplikasi konfigurasi.
- Tidak menangani error `ListenAndServe` (diabaikan) → server gagal start tanpa jejak.

---

## Rangkuman

- **SSE** mengirim stream satu arah; selalu cek `ctx.Done()` dan `Flush`.
- **Streaming response** menulis langsung ke `c.Writer` → chunked encoding.
- **Custom rendering** (`c.Render`) melayani XML/YAML/HTML/Protobuf.
- **Graceful shutdown** = `signal.NotifyContext` + `srv.Shutdown(ctx)` + timeout.
- **TLS** bisa di Gin langsung atau di reverse proxy (disarankan di belakang proxy).
- Fitur lanjutan dipakai **saat dibutuhkan** — jangan menambah kompleksitas percuma.

---

## Latihan

1. Jelaskan perbedaan SSE dan WebSocket dengan satu kalimat.
2. Kenapa loop SSE wajib memeriksa `c.Request.Context().Done()`?
3. Apa yang dilakukan `srv.Shutdown(ctx)` dibanding `srv.Close()`?
4. Kapan `ReadHeaderTimeout` berguna dan serangan apa yang dicegahnya?
5. Mengapa TLS sebaiknya diurus reverse proxy, bukan di Gin?

---

## Istilah baru

| Istilah | Arti singkat |
|---------|--------------|
| **SSE** | Server-Sent Events — stream HTTP satu arah. |
| **Chunked encoding** | Mengirim response per potongan tanpa panjang total. |
| **Graceful shutdown** | Berhenti dengan menyelesaikan request yang berjalan. |
| **TLS/HTTPS** | HTTP di atas enkripsi TLS. |
| **Slowloris** | Serangan lambat mempertahankan koneksi terbuka. |
| **Rendering** | Mengubah data menjadi format response (JSON/XML/HTML). |

**Lanjut ke [Pelajaran 16 — Security & Production Readiness →](16-security-production.md)**
