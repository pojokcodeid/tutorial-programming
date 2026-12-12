/*
============================================================

	Package middleware — Logging: mencatat method, path, status,
	durasi tiap request. Berguna untuk melacak latensi checkout
	dan melihat endpoint mana yang paling sering dipanggil.
	============================================================
*/
package middleware

import (
	"log"
	"time"

	"github.com/gin-gonic/gin"
)

// Logging mencatat setiap request yang masuk beserta durasinya.
// /healthz dikecualikan: healthcheck container dipanggil tiap
// beberapa detik dan akan memenuhi log tanpa informasi berguna.
func Logging() gin.HandlerFunc {
	return func(c *gin.Context) {
		if c.Request.URL.Path == "/healthz" {
			c.Next()
			return
		}

		start := time.Now()
		path := c.Request.URL.Path
		raw := c.Request.URL.RawQuery

		c.Next() // jalankan sisa rantai (middleware lain + handler)

		if raw != "" {
			path = path + "?" + raw
		}
		log.Printf("[request] %s %s %d %s",
			c.Request.Method, path, c.Writer.Status(),
			time.Since(start).Round(time.Millisecond),
		)
	}
}
