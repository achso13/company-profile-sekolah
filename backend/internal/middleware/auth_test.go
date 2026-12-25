package middleware

import (
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/gin-gonic/gin"

	"school-company-profile/backend/internal/config"
	"school-company-profile/backend/internal/models"
)

func TestJWTAuthAndRoleGuard(t *testing.T) {
	gin.SetMode(gin.TestMode)
	cfg := &config.Config{
		JWTSecret:      "test-secret-key-for-unit-testing-32bytes",
		JWTExpireHours: 2,
	}

	adminUser := &models.User{ID: 1, Name: "Admin", Email: "admin@test.sch.id", Role: "super_admin"}
	editorUser := &models.User{ID: 2, Name: "Editor", Email: "editor@test.sch.id", Role: "editor"}

	adminToken, err := GenerateToken(cfg, adminUser)
	if err != nil {
		t.Fatalf("failed generating admin token: %v", err)
	}
	editorToken, err := GenerateToken(cfg, editorUser)
	if err != nil {
		t.Fatalf("failed generating editor token: %v", err)
	}

	r := gin.New()
	r.GET("/editor-route", AuthRequired(cfg), RequireRoles("super_admin", "editor"), func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{"role": c.GetString("user_role")})
	})
	r.GET("/super-only", AuthRequired(cfg), RequireRoles("super_admin"), func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{"ok": true})
	})

	cases := []struct {
		name       string
		path       string
		authHeader string
		wantStatus int
	}{
		{"missing token", "/editor-route", "", http.StatusUnauthorized},
		{"invalid token", "/editor-route", "Bearer invalid.jwt.token", http.StatusUnauthorized},
		{"editor allowed on editor route", "/editor-route", "Bearer " + editorToken, http.StatusOK},
		{"admin allowed on editor route", "/editor-route", "Bearer " + adminToken, http.StatusOK},
		{"editor forbidden on super route", "/super-only", "Bearer " + editorToken, http.StatusForbidden},
		{"admin allowed on super route", "/super-only", "Bearer " + adminToken, http.StatusOK},
	}

	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			req := httptest.NewRequest(http.MethodGet, tc.path, nil)
			if tc.authHeader != "" {
				req.Header.Set("Authorization", tc.authHeader)
			}
			w := httptest.NewRecorder()
			r.ServeHTTP(w, req)

			if w.Code != tc.wantStatus {
				t.Fatalf("got status %d, want %d (body=%s)", w.Code, tc.wantStatus, w.Body.String())
			}
		})
	}
}
