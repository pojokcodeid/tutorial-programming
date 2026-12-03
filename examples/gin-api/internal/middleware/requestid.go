/*
============================================================

	Package middleware — RequestID: memberi identitas unik pada tiap
	request (atau meneruskan X-Request-ID dari client) lalu
	menyimpannya di context agar bisa dibaca logger & handler.
	============================================================
*/
package middleware

import (
	"crypto/rand"
	"encoding/hex"

	"github.com/gin-gonic/gin"
)

// KeyRequestID adalah kunci context untuk menyimpan request ID.
const KeyRequestID = "request_id"

// HeaderRequestID adalah nama header HTTP yang membawa request ID.
const HeaderRequestID = "X-Request-ID"

// RequestID memastikan setiap request punya identitas unik.
// Jika client sudah mengirim X-Request-ID, nilai itu dipakai
// (berguna untuk distributed tracing / correlation ID).
func RequestID() gin.HandlerFunc {
	return func(c *gin.Context) {
		rid := c.GetHeader(HeaderRequestID)
		if rid == "" {
			rid = newID()
		}
		c.Set(KeyRequestID, rid)
		c.Header(HeaderRequestID, rid) // ikut dikembalikan ke client
		c.Next()
	}
}

// GetRequestID mengambil request ID dari context ("" bila tidak ada).
func GetRequestID(c *gin.Context) string {
	return c.GetString(KeyRequestID)
}

func newID() string {
	b := make([]byte, 8)
	if _, err := rand.Read(b); err != nil {
		return "unknown"
	}
	return hex.EncodeToString(b)
}
