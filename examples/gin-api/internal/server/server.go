/*
============================================================

	Package server — menjalankan HTTP server dengan graceful
	shutdown: berhenti menerima request baru, tunggu yang sedang
	berjalan selesai, lalu tutup. Juga mengatur read/write/idle
	timeout agar request nakal tidak menggantung.
	============================================================
*/
package server

import (
	"context"
	"errors"
	"log"
	"net/http"
	"os/signal"
	"syscall"
	"time"

	"github.com/gin-gonic/gin"
)

// Run menjalankan engine pada port tertentu hingga menerima sinyal
// berhenti (SIGINT/SIGTERM), lalu melakukan graceful shutdown.
func Run(engine *gin.Engine, addr string) error {
	srv := &http.Server{
		Addr:              addr,
		Handler:           engine,
		ReadHeaderTimeout: 5 * time.Second,
		ReadTimeout:       10 * time.Second,
		WriteTimeout:      15 * time.Second,
		IdleTimeout:       60 * time.Second,
	}

	// Jalankan server di goroutine agar main bisa menunggu sinyal.
	errCh := make(chan error, 1)
	go func() {
		log.Printf("server berjalan di http://localhost%s", addr)
		if err := srv.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
			errCh <- err
		}
	}()

	// Tunggu sinyal berhenti (Ctrl+C / SIGTERM dari container).
	ctx, stop := signal.NotifyContext(context.Background(), syscall.SIGINT, syscall.SIGTERM)
	defer stop()

	select {
	case err := <-errCh:
		return err
	case <-ctx.Done():
	}

	log.Println("menerima sinyal berhenti, mematikan server dengan aman...")
	shutdownCtx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	if err := srv.Shutdown(shutdownCtx); err != nil {
		return errors.Join(err, errors.New("gagal shutdown dengan bersih"))
	}
	log.Println("server berhenti")
	return nil
}
