package handlers

import (
	"context"
	"crypto/subtle"
	"fmt"
	"log"
	"net/http"
	"strings"
	"sync"
	"time"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"

	"school-company-profile/backend/internal/services"
)

var wibZone = time.FixedZone("WIB", 7*3600)

type HealthHandler struct {
	db        *gorm.DB
	notifier  *services.TelegramNotifier
	notifyKey string

	mu            sync.Mutex
	notifyTokens  float64
	notifyLastRef time.Time
}

func NewHealthHandler(db *gorm.DB, notifier *services.TelegramNotifier, notifyKey string) *HealthHandler {
	return &HealthHandler{
		db:            db,
		notifier:      notifier,
		notifyKey:     strings.TrimSpace(notifyKey),
		notifyTokens:  5, // allow up to 5 quick manual TEST RUN bursts
		notifyLastRef: time.Now(),
	}
}

func (h *HealthHandler) allowTelegramNotify() bool {
	h.mu.Lock()
	defer h.mu.Unlock()

	now := time.Now()
	elapsedMin := now.Sub(h.notifyLastRef).Minutes()
	h.notifyLastRef = now

	// Refill 5 tokens per minute, capped at burst 5 (prevents flood spam while allowing rapid tests).
	h.notifyTokens += elapsedMin * 5
	if h.notifyTokens > 5 {
		h.notifyTokens = 5
	}
	if h.notifyTokens < 1 {
		return false
	}
	h.notifyTokens -= 1
	return true
}

func (h *HealthHandler) hasValidNotifyKey(c *gin.Context) bool {
	if h.notifyKey == "" {
		return true
	}
	provided := strings.TrimSpace(c.Query("key"))
	if provided == "" {
		provided = strings.TrimSpace(c.GetHeader("X-Health-Notify-Key"))
	}
	if len(provided) != len(h.notifyKey) {
		return false
	}
	return subtle.ConstantTimeCompare([]byte(provided), []byte(h.notifyKey)) == 1
}

// Check handles GET and HEAD /health requests for Render, cron-job.org, and UptimeRobot.
// Includes a lightweight database ping so both Render and Supabase stay warm.
// Pass ?notify=telegram (or ?notify=error for error-only alerts) to send ping status to Telegram.
func (h *HealthHandler) Check(c *gin.Context) {
	c.Header("Cache-Control", "no-store")

	dbStatus := "ok"
	httpStatus := http.StatusOK
	var dbLatencyMs int64

	if h.db != nil {
		start := time.Now()
		sqlDB, err := h.db.DB()
		if err != nil {
			dbStatus = "error"
			httpStatus = http.StatusServiceUnavailable
		} else {
			ctx, cancel := context.WithTimeout(c.Request.Context(), 3*time.Second)
			defer cancel()
			if err := sqlDB.PingContext(ctx); err != nil {
				dbStatus = "error"
				httpStatus = http.StatusServiceUnavailable
			}
		}
		dbLatencyMs = time.Since(start).Milliseconds()
	}

	status := "ok"
	if httpStatus != http.StatusOK {
		status = "degraded"
	}

	nowUTC := time.Now().UTC()
	telegramStatus := h.maybeNotifyTelegram(c, status, dbStatus, dbLatencyMs, nowUTC)

	if c.Request.Method == http.MethodHead {
		c.Status(httpStatus)
		return
	}

	resp := gin.H{
		"status":        status,
		"database":      dbStatus,
		"db_latency_ms": dbLatencyMs,
		"service":       "school-company-profile-api",
		"time":          nowUTC,
	}
	if telegramStatus != "" {
		resp["telegram"] = telegramStatus
	}

	c.JSON(httpStatus, resp)
}

func (h *HealthHandler) maybeNotifyTelegram(
	c *gin.Context,
	status string,
	dbStatus string,
	dbLatencyMs int64,
	nowUTC time.Time,
) string {
	notifyMode := strings.ToLower(strings.TrimSpace(c.Query("notify")))
	if notifyMode == "" {
		return ""
	}

	sendAlways := notifyMode == "telegram" || notifyMode == "1" || notifyMode == "true"
	sendOnError := notifyMode == "error"
	if !sendAlways && !sendOnError {
		return ""
	}

	if !h.notifier.Enabled() {
		return "disabled"
	}

	if !h.hasValidNotifyKey(c) {
		return "unauthorized"
	}

	if sendOnError && status == "ok" {
		return "skipped"
	}

	if !h.allowTelegramNotify() {
		return "rate_limited"
	}

	nowWIB := nowUTC.In(wibZone).Format("02 Jan 2006, 15:04:05 WIB")
	header := "✅ <b>Ping Render Berhasil</b>"
	if status != "ok" {
		header = "⚠️ <b>Ping Render Bermasalah</b>"
	}

	msg := fmt.Sprintf(
		"%s\nService: <code>school-company-profile-api</code>\nStatus: <b>%s</b>\nDatabase: <b>%s</b> (%d ms)\nWaktu: %s",
		header,
		strings.ToUpper(status),
		strings.ToUpper(dbStatus),
		dbLatencyMs,
		nowWIB,
	)

	ctx, cancel := context.WithTimeout(c.Request.Context(), 5*time.Second)
	defer cancel()
	if err := h.notifier.SendMessage(ctx, msg); err != nil {
		log.Printf("[HEALTH] Failed to send Telegram notification: %v", err)
		return "error"
	}

	return "sent"
}
