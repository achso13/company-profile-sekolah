package middleware

import (
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"github.com/gin-gonic/gin"
)

func TestRateLimiterMiddleware(t *testing.T) {
	gin.SetMode(gin.TestMode)

	now := time.Date(2026, 12, 25, 12, 0, 0, 0, time.UTC)
	limiter := NewRateLimiter(60, 2) // 1 req/sec, burst 2
	limiter.nowFunc = func() time.Time { return now }

	r := gin.New()
	r.GET("/ping", limiter.Middleware(), func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{"ok": true})
	})

	doReq := func(remoteAddr string) *httptest.ResponseRecorder {
		req := httptest.NewRequest(http.MethodGet, "/ping", nil)
		req.RemoteAddr = remoteAddr
		w := httptest.NewRecorder()
		r.ServeHTTP(w, req)
		return w
	}

	t.Run("allows requests up to burst and blocks excess with 429", func(t *testing.T) {
		w1 := doReq("10.0.0.1:1234")
		if w1.Code != http.StatusOK {
			t.Fatalf("req 1: got %d, want 200", w1.Code)
		}
		if w1.Header().Get("X-RateLimit-Limit") != "60" {
			t.Fatalf("missing X-RateLimit-Limit header")
		}

		w2 := doReq("10.0.0.1:1234")
		if w2.Code != http.StatusOK {
			t.Fatalf("req 2: got %d, want 200", w2.Code)
		}

		w3 := doReq("10.0.0.1:1234")
		if w3.Code != http.StatusTooManyRequests {
			t.Fatalf("req 3: got %d, want 429", w3.Code)
		}
		if w3.Header().Get("Retry-After") == "" {
			t.Fatalf("expected Retry-After header on 429")
		}
	})

	t.Run("isolates buckets per IP address", func(t *testing.T) {
		wOther := doReq("10.0.0.2:5555")
		if wOther.Code != http.StatusOK {
			t.Fatalf("other IP got %d, want 200", wOther.Code)
		}
	})

	t.Run("refills tokens after time elapses and cleans stale IPs", func(t *testing.T) {
		now = now.Add(2 * time.Second)
		wRefilled := doReq("10.0.0.1:1234")
		if wRefilled.Code != http.StatusOK {
			t.Fatalf("expected refilled request to succeed, got %d", wRefilled.Code)
		}

		// Advance past staleAfter so 10.0.0.2 is evicted on next request
		now = now.Add(15 * time.Minute)
		_ = doReq("10.0.0.3:9999")
		limiter.mu.Lock()
		_, staleExists := limiter.clients["10.0.0.2"]
		limiter.mu.Unlock()
		if staleExists {
			t.Fatalf("expected stale IP bucket 10.0.0.2 to be evicted")
		}
	})
}
