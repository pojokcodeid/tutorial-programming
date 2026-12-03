/*
============================================================

	Package middleware — Logging: mencatat method, path, status,
	durasi, dan request ID tiap request. Dipasang setelah RequestID
	agar setiap baris log bisa dikorelasikan dengan client.
	============================================================
*/
package middleware

import (
	"log"
	"time"

	"github.com/gin-gonic/gin"
)

// Logging mencatat setiap request yang masuk beserta durasinya.
func Logging() gin.HandlerFunc {
	return func(c *gin.Context) {
		start := time.Now()
		path := c.Request.URL.Path
		raw := c.Request.URL.RawQuery

		c.Next() // jalankan sisa rantai (middleware lain + handler)

		if raw != "" {
			path = path + "?" + raw
		}
		log.Printf("[request] %s %s %d %s rid=%s",
			c.Request.Method, path, c.Writer.Status(),
			time.Since(start).Round(time.Millisecond),
			GetRequestID(c),
		)
	}
}
