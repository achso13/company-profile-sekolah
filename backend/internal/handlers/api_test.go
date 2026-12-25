package handlers_test

import (
	"bytes"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/gin-gonic/gin"
	"github.com/glebarez/sqlite"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"

	"school-company-profile/backend/internal/config"
	"school-company-profile/backend/internal/database"
	"school-company-profile/backend/internal/handlers"
	"school-company-profile/backend/internal/middleware"
	"school-company-profile/backend/internal/models"
	"school-company-profile/backend/internal/services"
)

func setupTestRouter(t *testing.T) (*gin.Engine, *gorm.DB) {
	t.Helper()
	gin.SetMode(gin.TestMode)

	db, err := gorm.Open(sqlite.Open(":memory:"), &gorm.Config{
		Logger: logger.Default.LogMode(logger.Silent),
	})
	if err != nil {
		t.Fatalf("open in-memory sqlite: %v", err)
	}
	if err := db.AutoMigrate(
		&models.User{},
		&models.SchoolSetting{},
		&models.HeroSlider{},
		&models.OrgMember{},
		&models.NewsPost{},
		&models.Announcement{},
		&models.Achievement{},
		&models.Extracurricular{},
		&models.GalleryItem{},
		&models.Facility{},
		&models.PPDBInfo{},
		&models.ContactMessage{},
	); err != nil {
		t.Fatalf("automigrate: %v", err)
	}
	database.SeedIfEmpty(db)

	cfg := &config.Config{
		JWTSecret:      "unit-test-jwt-secret-key-min-32-chars",
		JWTExpireHours: 24,
		PublicBaseURL:  "http://localhost:8080",
	}
	storage := services.NewStorageService(cfg)
	authHandler := handlers.NewAuthHandler(db, cfg, nil)
	publicHandler := handlers.NewPublicHandler(db, nil)
	adminHandler := handlers.NewAdminHandler(db, storage)
	healthHandler := handlers.NewHealthHandler(db, nil, "")

	r := gin.New()
	r.GET("/health", healthHandler.Check)
	r.HEAD("/health", healthHandler.Check)
	api := r.Group("/api")
	{
		auth := api.Group("/auth")
		auth.POST("/login", authHandler.Login)
		auth.GET("/me", middleware.AuthRequired(cfg), authHandler.Me)

		pub := api.Group("/public")
		pub.GET("/home", publicHandler.GetHome)
		pub.GET("/org-members", publicHandler.GetOrgMembers)
		pub.GET("/news", publicHandler.GetNews)
		pub.GET("/news/:slug", publicHandler.GetNewsBySlug)
		pub.POST("/contact", publicHandler.SubmitContact)

		admin := api.Group("/admin", middleware.AuthRequired(cfg))
		editorAllowed := admin.Group("", middleware.RequireRoles("super_admin", "editor"))
		editorAllowed.GET("/dashboard", adminHandler.GetDashboard)
		editorAllowed.GET("/news", adminHandler.ListNews)
		editorAllowed.POST("/news", adminHandler.CreateNews)
		editorAllowed.DELETE("/news/:id", adminHandler.DeleteNews)

		superOnly := admin.Group("", middleware.RequireRoles("super_admin"))
		superOnly.GET("/settings", adminHandler.GetSettings)
		superOnly.GET("/users", adminHandler.ListUsers)
		superOnly.GET("/messages", adminHandler.ListMessages)
	}

	return r, db
}

func performJSON(r *gin.Engine, method, path string, body interface{}, token string) *httptest.ResponseRecorder {
	var buf bytes.Buffer
	if body != nil {
		_ = json.NewEncoder(&buf).Encode(body)
	}
	req := httptest.NewRequest(method, path, &buf)
	req.Header.Set("Content-Type", "application/json")
	if token != "" {
		req.Header.Set("Authorization", "Bearer "+token)
	}
	w := httptest.NewRecorder()
	r.ServeHTTP(w, req)
	return w
}

func loginAs(t *testing.T, r *gin.Engine, email, password string) string {
	t.Helper()
	w := performJSON(r, http.MethodPost, "/api/auth/login", map[string]string{
		"email":    email,
		"password": password,
	}, "")
	if w.Code != http.StatusOK {
		t.Fatalf("login failed (%d): %s", w.Code, w.Body.String())
	}
	var resp struct {
		Token string `json:"token"`
	}
	if err := json.Unmarshal(w.Body.Bytes(), &resp); err != nil || resp.Token == "" {
		t.Fatalf("missing token in login response: %s", w.Body.String())
	}
	return resp.Token
}

func TestPublicEndpoints(t *testing.T) {
	r, _ := setupTestRouter(t)

	t.Run("GET /api/public/home returns seeded data", func(t *testing.T) {
		w := performJSON(r, http.MethodGet, "/api/public/home", nil, "")
		if w.Code != http.StatusOK {
			t.Fatalf("got %d, want 200", w.Code)
		}
		var body struct {
			Settings   models.SchoolSetting `json:"settings"`
			Sliders    []models.HeroSlider  `json:"sliders"`
			LatestNews []models.NewsPost    `json:"latest_news"`
		}
		if err := json.Unmarshal(w.Body.Bytes(), &body); err != nil {
			t.Fatal(err)
		}
		if body.Settings.SchoolName != "SMA Nusantara Mandiri" {
			t.Fatalf("unexpected school_name: %s", body.Settings.SchoolName)
		}
		if len(body.Sliders) == 0 || len(body.LatestNews) == 0 {
			t.Fatalf("expected seeded sliders and news")
		}
	})

	t.Run("GET /api/public/news/:slug increments views", func(t *testing.T) {
		slug := "tim-riset-sma-nusantara-raih-medali-emas-osn-2026"
		w1 := performJSON(r, http.MethodGet, "/api/public/news/"+slug, nil, "")
		if w1.Code != http.StatusOK {
			t.Fatalf("got %d, want 200", w1.Code)
		}
		var res1 struct {
			Post models.NewsPost `json:"post"`
		}
		_ = json.Unmarshal(w1.Body.Bytes(), &res1)

		w2 := performJSON(r, http.MethodGet, "/api/public/news/"+slug, nil, "")
		var res2 struct {
			Post models.NewsPost `json:"post"`
		}
		_ = json.Unmarshal(w2.Body.Bytes(), &res2)

		if res2.Post.Views != res1.Post.Views+1 {
			t.Fatalf("expected views to increment from %d to %d, got %d", res1.Post.Views, res1.Post.Views+1, res2.Post.Views)
		}
	})

	t.Run("POST /api/public/contact validates and persists message", func(t *testing.T) {
		bad := performJSON(r, http.MethodPost, "/api/public/contact", map[string]string{
			"name": "A", "email": "not-an-email", "subject": "Hi", "message": "short",
		}, "")
		if bad.Code != http.StatusBadRequest {
			t.Fatalf("expected 400 for invalid contact, got %d", bad.Code)
		}

		good := performJSON(r, http.MethodPost, "/api/public/contact", map[string]string{
			"name":    "Budi Santoso",
			"email":   "budi@example.com",
			"phone":   "081234567890",
			"subject": "Pertanyaan PPDB",
			"message": "Halo, apakah jalur prestasi masih dibuka minggu depan?",
		}, "")
		if good.Code != http.StatusCreated {
			t.Fatalf("expected 201, got %d: %s", good.Code, good.Body.String())
		}
	})

	t.Run("POST /api/public/contact enforces reCAPTCHA v3 when verifier is enabled", func(t *testing.T) {
		srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, req *http.Request) {
			_ = req.ParseForm()
			w.Header().Set("Content-Type", "application/json")
			switch req.FormValue("response") {
			case "good-contact-captcha":
				_, _ = w.Write([]byte(`{"success": true, "score": 0.9, "action": "contact"}`))
			case "low-score-captcha":
				_, _ = w.Write([]byte(`{"success": true, "score": 0.1, "action": "contact"}`))
			default:
				_, _ = w.Write([]byte(`{"success": false}`))
			}
		}))
		defer srv.Close()

		_, db := setupTestRouter(t)
		verifier := services.NewRecaptchaVerifier("secret-key", 0.5)
		verifier.SetVerifyURL(srv.URL)
		pub := handlers.NewPublicHandler(db, verifier)

		router := gin.New()
		router.POST("/api/public/contact", pub.SubmitContact)

		basePayload := map[string]string{
			"name":    "Dewi Anggraini",
			"email":   "dewi@example.com",
			"phone":   "081234567890",
			"subject": "Pertanyaan Pendaftaran",
			"message": "Halo panitia, apakah ada jadwal kunjungan kampus minggu ini?",
		}

		// Missing token -> 400
		wMissing := performJSON(router, http.MethodPost, "/api/public/contact", basePayload, "")
		if wMissing.Code != http.StatusBadRequest {
			t.Fatalf("expected 400 when recaptcha_token missing, got %d", wMissing.Code)
		}

		// Low score -> 400
		basePayload["recaptcha_token"] = "low-score-captcha"
		wLow := performJSON(router, http.MethodPost, "/api/public/contact", basePayload, "")
		if wLow.Code != http.StatusBadRequest {
			t.Fatalf("expected 400 when recaptcha score is too low, got %d", wLow.Code)
		}

		// Valid v3 token -> 201
		basePayload["recaptcha_token"] = "good-contact-captcha"
		wValid := performJSON(router, http.MethodPost, "/api/public/contact", basePayload, "")
		if wValid.Code != http.StatusCreated {
			t.Fatalf("expected 201 when recaptcha_token valid, got %d: %s", wValid.Code, wValid.Body.String())
		}
	})

	t.Run("POST /api/auth/login enforces reCAPTCHA v3 when verifier is enabled", func(t *testing.T) {
		srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, req *http.Request) {
			_ = req.ParseForm()
			w.Header().Set("Content-Type", "application/json")
			if req.FormValue("response") == "good-login-captcha" {
				_, _ = w.Write([]byte(`{"success": true, "score": 0.9, "action": "login"}`))
			} else {
				_, _ = w.Write([]byte(`{"success": true, "score": 0.2, "action": "login"}`))
			}
		}))
		defer srv.Close()

		_, db := setupTestRouter(t)
		cfg := &config.Config{JWTSecret: "unit-test-jwt-secret-key-min-32-chars", JWTExpireHours: 24}
		verifier := services.NewRecaptchaVerifier("secret-key", 0.5)
		verifier.SetVerifyURL(srv.URL)
		authH := handlers.NewAuthHandler(db, cfg, verifier)

		router := gin.New()
		router.POST("/api/auth/login", authH.Login)

		// Missing token -> 400
		wMissing := performJSON(router, http.MethodPost, "/api/auth/login", map[string]string{
			"email": "admin@smanusantara.sch.id", "password": "admin123",
		}, "")
		if wMissing.Code != http.StatusBadRequest {
			t.Fatalf("expected 400 when login recaptcha_token missing, got %d", wMissing.Code)
		}

		// Low score token -> 400
		wLow := performJSON(router, http.MethodPost, "/api/auth/login", map[string]string{
			"email": "admin@smanusantara.sch.id", "password": "admin123", "recaptcha_token": "bot-token",
		}, "")
		if wLow.Code != http.StatusBadRequest {
			t.Fatalf("expected 400 when login recaptcha score low, got %d", wLow.Code)
		}

		// Valid v3 token -> 200
		wOk := performJSON(router, http.MethodPost, "/api/auth/login", map[string]string{
			"email": "admin@smanusantara.sch.id", "password": "admin123", "recaptcha_token": "good-login-captcha",
		}, "")
		if wOk.Code != http.StatusOK {
			t.Fatalf("expected 200 when login recaptcha_token valid, got %d: %s", wOk.Code, wOk.Body.String())
		}
	})
}

func TestAuthAndAdminRBAC(t *testing.T) {
	r, _ := setupTestRouter(t)

	t.Run("rejects wrong password", func(t *testing.T) {
		w := performJSON(r, http.MethodPost, "/api/auth/login", map[string]string{
			"email":    "admin@smanusantara.sch.id",
			"password": "wrongpassword",
		}, "")
		if w.Code != http.StatusUnauthorized {
			t.Fatalf("expected 401, got %d", w.Code)
		}
	})

	adminToken := loginAs(t, r, "admin@smanusantara.sch.id", "admin123")
	editorToken := loginAs(t, r, "editor@smanusantara.sch.id", "editor123")

	t.Run("editor can create news with auto-generated unique slug", func(t *testing.T) {
		payload := map[string]interface{}{
			"title":    "Berita Uji Coba Unit Test",
			"excerpt":  "Ringkasan uji coba",
			"content":  "<p>Konten berita uji coba unit test.</p>",
			"category": "Berita Sekolah",
			"status":   "published",
		}
		w1 := performJSON(r, http.MethodPost, "/api/admin/news", payload, editorToken)
		if w1.Code != http.StatusCreated {
			t.Fatalf("expected 201, got %d: %s", w1.Code, w1.Body.String())
		}
		var created1 models.NewsPost
		_ = json.Unmarshal(w1.Body.Bytes(), &created1)
		if created1.Slug != "berita-uji-coba-unit-test" {
			t.Fatalf("unexpected slug: %s", created1.Slug)
		}

		// Second post with same title should get suffixed slug
		w2 := performJSON(r, http.MethodPost, "/api/admin/news", payload, editorToken)
		if w2.Code != http.StatusCreated {
			t.Fatalf("expected 201 on duplicate title, got %d", w2.Code)
		}
		var created2 models.NewsPost
		_ = json.Unmarshal(w2.Body.Bytes(), &created2)
		if created2.Slug != "berita-uji-coba-unit-test-1" {
			t.Fatalf("expected unique slug suffix, got: %s", created2.Slug)
		}
	})

	t.Run("editor is forbidden from super_admin routes", func(t *testing.T) {
		w := performJSON(r, http.MethodGet, "/api/admin/users", nil, editorToken)
		if w.Code != http.StatusForbidden {
			t.Fatalf("expected 403 for editor on /admin/users, got %d", w.Code)
		}
		wSettings := performJSON(r, http.MethodGet, "/api/admin/settings", nil, editorToken)
		if wSettings.Code != http.StatusForbidden {
			t.Fatalf("expected 403 for editor on /admin/settings, got %d", wSettings.Code)
		}
	})

	t.Run("super_admin can access users and dashboard", func(t *testing.T) {
		wUsers := performJSON(r, http.MethodGet, "/api/admin/users", nil, adminToken)
		if wUsers.Code != http.StatusOK {
			t.Fatalf("expected 200 for super_admin on /admin/users, got %d", wUsers.Code)
		}
		wDash := performJSON(r, http.MethodGet, "/api/admin/dashboard", nil, adminToken)
		if wDash.Code != http.StatusOK {
			t.Fatalf("expected 200 for dashboard, got %d", wDash.Code)
		}
	})
}

func TestHealthEndpoint(t *testing.T) {
	r, db := setupTestRouter(t)

	t.Run("GET /health returns 200 OK with database ok and no-store header", func(t *testing.T) {
		w := performJSON(r, http.MethodGet, "/health", nil, "")
		if w.Code != http.StatusOK {
			t.Fatalf("expected 200, got %d: %s", w.Code, w.Body.String())
		}
		if got := w.Header().Get("Cache-Control"); got != "no-store" {
			t.Fatalf("expected Cache-Control no-store, got %q", got)
		}
		var body struct {
			Status   string `json:"status"`
			Database string `json:"database"`
			Service  string `json:"service"`
		}
		if err := json.Unmarshal(w.Body.Bytes(), &body); err != nil {
			t.Fatal(err)
		}
		if body.Status != "ok" || body.Database != "ok" || body.Service != "school-company-profile-api" {
			t.Fatalf("unexpected health body: %+v", body)
		}
	})

	t.Run("HEAD /health returns 200 OK with empty body for UptimeRobot and cron-job.org", func(t *testing.T) {
		w := performJSON(r, http.MethodHead, "/health", nil, "")
		if w.Code != http.StatusOK {
			t.Fatalf("expected 200, got %d", w.Code)
		}
		if w.Body.Len() != 0 {
			t.Fatalf("expected empty body for HEAD /health, got %q", w.Body.String())
		}
		if got := w.Header().Get("Cache-Control"); got != "no-store" {
			t.Fatalf("expected Cache-Control no-store, got %q", got)
		}
	})

	t.Run("GET /health returns 503 degraded when database connection is closed", func(t *testing.T) {
		sqlDB, err := db.DB()
		if err != nil {
			t.Fatal(err)
		}
		_ = sqlDB.Close()

		w := performJSON(r, http.MethodGet, "/health", nil, "")
		if w.Code != http.StatusServiceUnavailable {
			t.Fatalf("expected 503 when DB closed, got %d: %s", w.Code, w.Body.String())
		}
		var body struct {
			Status   string `json:"status"`
			Database string `json:"database"`
		}
		if err := json.Unmarshal(w.Body.Bytes(), &body); err != nil {
			t.Fatal(err)
		}
		if body.Status != "degraded" || body.Database != "error" {
			t.Fatalf("unexpected degraded health body: %+v", body)
		}
	})

	t.Run("GET and HEAD /health with ?notify=telegram sends Telegram notification and enforces notify key", func(t *testing.T) {
		var sentMessages []string
		tgSrv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			var payload struct {
				Text string `json:"text"`
			}
			_ = json.NewDecoder(r.Body).Decode(&payload)
			sentMessages = append(sentMessages, payload.Text)
			w.Header().Set("Content-Type", "application/json")
			_, _ = w.Write([]byte(`{"ok":true}`))
		}))
		defer tgSrv.Close()

		_, freshDB := setupTestRouter(t)
		notifier := services.NewTelegramNotifier("123:TOKEN", "987654")
		notifier.SetBaseURL(tgSrv.URL)

		healthH := handlers.NewHealthHandler(freshDB, notifier, "my-secret-key")
		router := gin.New()
		router.GET("/health", healthH.Check)
		router.HEAD("/health", healthH.Check)

		// Plain /health (no ?notify) should NOT send Telegram
		wPlain := performJSON(router, http.MethodGet, "/health", nil, "")
		if wPlain.Code != http.StatusOK {
			t.Fatalf("expected 200 on plain /health, got %d", wPlain.Code)
		}
		if len(sentMessages) != 0 {
			t.Fatalf("expected 0 telegram messages on plain /health, got %d", len(sentMessages))
		}

		// ?notify=telegram without key -> unauthorized, still returns 200 OK
		wUnauth := performJSON(router, http.MethodGet, "/health?notify=telegram", nil, "")
		if wUnauth.Code != http.StatusOK {
			t.Fatalf("expected 200, got %d", wUnauth.Code)
		}
		var unauthBody map[string]interface{}
		_ = json.Unmarshal(wUnauth.Body.Bytes(), &unauthBody)
		if unauthBody["telegram"] != "unauthorized" || len(sentMessages) != 0 {
			t.Fatalf("expected telegram=unauthorized and 0 messages, got %+v (%d msgs)", unauthBody, len(sentMessages))
		}

		// ?notify=telegram&key=my-secret-key -> sent
		wSent := performJSON(router, http.MethodGet, "/health?notify=telegram&key=my-secret-key", nil, "")
		if wSent.Code != http.StatusOK {
			t.Fatalf("expected 200, got %d", wSent.Code)
		}
		var sentBody map[string]interface{}
		_ = json.Unmarshal(wSent.Body.Bytes(), &sentBody)
		if sentBody["telegram"] != "sent" || len(sentMessages) != 1 {
			t.Fatalf("expected telegram=sent and 1 message, got %+v (%d msgs)", sentBody, len(sentMessages))
		}
		if !strings.Contains(sentMessages[0], "Ping Render Berhasil") || !strings.Contains(sentMessages[0], "WIB") {
			t.Fatalf("unexpected telegram message content: %s", sentMessages[0])
		}

		// HEAD /health?notify=telegram with header X-Health-Notify-Key -> also sends Telegram
		reqHead := httptest.NewRequest(http.MethodHead, "/health?notify=telegram", nil)
		reqHead.Header.Set("X-Health-Notify-Key", "my-secret-key")
		wHead := httptest.NewRecorder()
		router.ServeHTTP(wHead, reqHead)
		if wHead.Code != http.StatusOK || wHead.Body.Len() != 0 || len(sentMessages) != 2 {
			t.Fatalf("expected HEAD 200 empty body and 2 messages, got code=%d body=%d msgs=%d", wHead.Code, wHead.Body.Len(), len(sentMessages))
		}

		// ?notify=error when healthy -> skipped
		wSkip := performJSON(router, http.MethodGet, "/health?notify=error&key=my-secret-key", nil, "")
		var skipBody map[string]interface{}
		_ = json.Unmarshal(wSkip.Body.Bytes(), &skipBody)
		if skipBody["telegram"] != "skipped" || len(sentMessages) != 2 {
			t.Fatalf("expected telegram=skipped when healthy, got %+v (%d msgs)", skipBody, len(sentMessages))
		}

		// ?notify=error when DB closed -> sends degraded alert
		sqlDB, _ := freshDB.DB()
		_ = sqlDB.Close()
		wAlert := performJSON(router, http.MethodGet, "/health?notify=error&key=my-secret-key", nil, "")
		if wAlert.Code != http.StatusServiceUnavailable {
			t.Fatalf("expected 503 when DB closed, got %d", wAlert.Code)
		}
		var alertBody map[string]interface{}
		_ = json.Unmarshal(wAlert.Body.Bytes(), &alertBody)
		if alertBody["telegram"] != "sent" || len(sentMessages) != 3 {
			t.Fatalf("expected telegram=sent on degraded alert, got %+v (%d msgs)", alertBody, len(sentMessages))
		}
		if !strings.Contains(sentMessages[2], "Ping Render Bermasalah") {
			t.Fatalf("expected degraded alert text, got: %s", sentMessages[2])
		}
	})
}
