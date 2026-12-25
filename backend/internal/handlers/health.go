package handlers

import (
	"context"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

type HealthHandler struct {
	db *gorm.DB
}

func NewHealthHandler(db *gorm.DB) *HealthHandler {
	return &HealthHandler{db: db}
}

// Check handles GET and HEAD /health requests for Render, cron-job.org, and UptimeRobot.
// Includes a lightweight database ping so both Render and Supabase stay warm.
func (h *HealthHandler) Check(c *gin.Context) {
	c.Header("Cache-Control", "no-store")

	dbStatus := "ok"
	httpStatus := http.StatusOK

	if h.db != nil {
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
	}

	if c.Request.Method == http.MethodHead {
		c.Status(httpStatus)
		return
	}

	status := "ok"
	if httpStatus != http.StatusOK {
		status = "degraded"
	}

	c.JSON(httpStatus, gin.H{
		"status":   status,
		"database": dbStatus,
		"service":  "school-company-profile-api",
		"time":     time.Now().UTC(),
	})
}
