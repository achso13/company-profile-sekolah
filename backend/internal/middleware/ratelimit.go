package middleware

import (
	"math"
	"net/http"
	"strconv"
	"sync"
	"time"

	"github.com/gin-gonic/gin"
)

type clientBucket struct {
	tokens   float64
	lastSeen time.Time
}

// RateLimiter implements a thread-safe per-IP token bucket limiter
// with periodic stale-entry cleanup to keep memory bounded.
type RateLimiter struct {
	ratePerSec  float64
	burst       float64
	limitPerMin int
	staleAfter  time.Duration
	mu          sync.Mutex
	clients     map[string]*clientBucket
	lastCleanup time.Time
	nowFunc     func() time.Time
}

func NewRateLimiter(requestsPerMinute, burst int) *RateLimiter {
	if requestsPerMinute <= 0 {
		requestsPerMinute = 60
	}
	if burst <= 0 {
		burst = 1
	}
	now := time.Now()
	return &RateLimiter{
		ratePerSec:  float64(requestsPerMinute) / 60.0,
		burst:       float64(burst),
		limitPerMin: requestsPerMinute,
		staleAfter:  10 * time.Minute,
		clients:     make(map[string]*clientBucket),
		lastCleanup: now,
		nowFunc:     time.Now,
	}
}

func (l *RateLimiter) allow(ip string) (allowed bool, remaining int, retryAfterSec int) {
	l.mu.Lock()
	defer l.mu.Unlock()

	now := l.nowFunc()

	// Lazy periodic eviction of idle IP entries
	if now.Sub(l.lastCleanup) >= l.staleAfter {
		for k, b := range l.clients {
			if now.Sub(b.lastSeen) >= l.staleAfter {
				delete(l.clients, k)
			}
		}
		l.lastCleanup = now
	}

	b, exists := l.clients[ip]
	if !exists {
		b = &clientBucket{
			tokens:   l.burst,
			lastSeen: now,
		}
		l.clients[ip] = b
	} else {
		elapsed := now.Sub(b.lastSeen).Seconds()
		if elapsed > 0 {
			b.tokens = math.Min(l.burst, b.tokens+elapsed*l.ratePerSec)
		}
		b.lastSeen = now
	}

	if b.tokens >= 1.0 {
		b.tokens -= 1.0
		return true, int(math.Floor(b.tokens)), 0
	}

	needed := 1.0 - b.tokens
	waitSec := int(math.Ceil(needed / l.ratePerSec))
	if waitSec < 1 {
		waitSec = 1
	}
	return false, 0, waitSec
}

func (l *RateLimiter) Middleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		ip := c.ClientIP()
		allowed, remaining, retryAfter := l.allow(ip)

		c.Header("X-RateLimit-Limit", strconv.Itoa(l.limitPerMin))
		c.Header("X-RateLimit-Remaining", strconv.Itoa(remaining))

		if !allowed {
			c.Header("Retry-After", strconv.Itoa(retryAfter))
			c.AbortWithStatusJSON(http.StatusTooManyRequests, gin.H{
				"error":               "Terlalu banyak permintaan. Silakan tunggu sebentar sebelum mencoba lagi.",
				"retry_after_seconds": retryAfter,
			})
			return
		}

		c.Next()
	}
}
