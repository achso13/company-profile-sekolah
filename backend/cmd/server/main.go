package main

import (
	"log"
	"time"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"

	"school-company-profile/backend/internal/config"
	"school-company-profile/backend/internal/database"
	"school-company-profile/backend/internal/handlers"
	"school-company-profile/backend/internal/middleware"
	"school-company-profile/backend/internal/services"
)

func main() {
	cfg := config.Load()

	if cfg.AppEnv == "production" {
		gin.SetMode(gin.ReleaseMode)
	}

	db := database.Connect(cfg)
	if cfg.EnableSeed {
		database.SeedIfEmpty(db)
	}

	storage := services.NewStorageService(cfg)
	recaptcha := services.NewRecaptchaVerifier(cfg.RecaptchaSecretKey, cfg.RecaptchaMinScore)
	telegramNotifier := services.NewTelegramNotifier(cfg.TelegramBotToken, cfg.TelegramChatID)
	authHandler := handlers.NewAuthHandler(db, cfg, recaptcha)
	publicHandler := handlers.NewPublicHandler(db, recaptcha)
	adminHandler := handlers.NewAdminHandler(db, storage)
	healthHandler := handlers.NewHealthHandler(db, telegramNotifier, cfg.HealthNotifyKey)

	r := gin.Default()
	r.MaxMultipartMemory = 10 << 20 // 10MB

	// CORS
	r.Use(cors.New(cors.Config{
		AllowOrigins:     cfg.CORSOrigins,
		AllowMethods:     []string{"GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Accept", "Authorization"},
		ExposeHeaders:    []string{"Content-Length"},
		AllowCredentials: true,
		MaxAge:           12 * time.Hour,
	}))

	// Serve local uploads folder when Supabase Storage is not configured
	r.Static("/uploads", "./uploads")

	// Health check (for Render / cron-job.org / UptimeRobot — supports GET & HEAD)
	r.GET("/health", healthHandler.Check)
	r.HEAD("/health", healthHandler.Check)

	// Tiered per-IP rate limiters (health check remains unthrottled)
	loginLimiter := middleware.NewRateLimiter(10, 5)
	contactLimiter := middleware.NewRateLimiter(5, 3)
	publicReadLimiter := middleware.NewRateLimiter(120, 40)
	adminLimiter := middleware.NewRateLimiter(90, 30)

	api := r.Group("/api")
	{
		// Auth
		auth := api.Group("/auth")
		{
			auth.POST("/login", loginLimiter.Middleware(), authHandler.Login)
			auth.GET("/me", adminLimiter.Middleware(), middleware.AuthRequired(cfg), authHandler.Me)
			auth.PUT("/change-password", adminLimiter.Middleware(), middleware.AuthRequired(cfg), authHandler.ChangePassword)
		}

		// Public endpoints
		pub := api.Group("/public")
		{
			pubRead := pub.Group("", publicReadLimiter.Middleware())
			{
				pubRead.GET("/home", publicHandler.GetHome)
				pubRead.GET("/settings", publicHandler.GetSettings)
				pubRead.GET("/sliders", publicHandler.GetSliders)
				pubRead.GET("/org-members", publicHandler.GetOrgMembers)
				pubRead.GET("/news", publicHandler.GetNews)
				pubRead.GET("/news/:slug", publicHandler.GetNewsBySlug)
				pubRead.GET("/announcements", publicHandler.GetAnnouncements)
				pubRead.GET("/achievements", publicHandler.GetAchievements)
				pubRead.GET("/extracurriculars", publicHandler.GetExtracurriculars)
				pubRead.GET("/gallery", publicHandler.GetGallery)
				pubRead.GET("/facilities", publicHandler.GetFacilities)
				pubRead.GET("/ppdb", publicHandler.GetPPDB)
			}
			pub.POST("/contact", contactLimiter.Middleware(), publicHandler.SubmitContact)
		}

		// Protected Admin CMS endpoints
		admin := api.Group("/admin", adminLimiter.Middleware(), middleware.AuthRequired(cfg))
		{
			// Accessible by both super_admin and editor
			editorAllowed := admin.Group("", middleware.RequireRoles("super_admin", "editor"))
			{
				editorAllowed.GET("/dashboard", adminHandler.GetDashboard)
				editorAllowed.POST("/upload", adminHandler.UploadFile)

				editorAllowed.GET("/news", adminHandler.ListNews)
				editorAllowed.POST("/news", adminHandler.CreateNews)
				editorAllowed.PUT("/news/:id", adminHandler.UpdateNews)
				editorAllowed.DELETE("/news/:id", adminHandler.DeleteNews)

				editorAllowed.GET("/announcements", adminHandler.ListAnnouncements)
				editorAllowed.POST("/announcements", adminHandler.CreateAnnouncement)
				editorAllowed.PUT("/announcements/:id", adminHandler.UpdateAnnouncement)
				editorAllowed.DELETE("/announcements/:id", adminHandler.DeleteAnnouncement)

				editorAllowed.GET("/achievements", adminHandler.ListAchievements)
				editorAllowed.POST("/achievements", adminHandler.CreateAchievement)
				editorAllowed.PUT("/achievements/:id", adminHandler.UpdateAchievement)
				editorAllowed.DELETE("/achievements/:id", adminHandler.DeleteAchievement)

				editorAllowed.GET("/gallery", adminHandler.ListGallery)
				editorAllowed.POST("/gallery", adminHandler.CreateGallery)
				editorAllowed.PUT("/gallery/:id", adminHandler.UpdateGallery)
				editorAllowed.DELETE("/gallery/:id", adminHandler.DeleteGallery)
			}

			// Super Admin only
			superOnly := admin.Group("", middleware.RequireRoles("super_admin"))
			{
				superOnly.GET("/settings", adminHandler.GetSettings)
				superOnly.PUT("/settings", adminHandler.UpdateSettings)

				superOnly.GET("/sliders", adminHandler.ListSliders)
				superOnly.POST("/sliders", adminHandler.CreateSlider)
				superOnly.PUT("/sliders/:id", adminHandler.UpdateSlider)
				superOnly.DELETE("/sliders/:id", adminHandler.DeleteSlider)

				superOnly.GET("/org-members", adminHandler.ListOrgMembers)
				superOnly.POST("/org-members", adminHandler.CreateOrgMember)
				superOnly.PUT("/org-members/:id", adminHandler.UpdateOrgMember)
				superOnly.DELETE("/org-members/:id", adminHandler.DeleteOrgMember)

				superOnly.GET("/extracurriculars", adminHandler.ListExtracurriculars)
				superOnly.POST("/extracurriculars", adminHandler.CreateExtracurricular)
				superOnly.PUT("/extracurriculars/:id", adminHandler.UpdateExtracurricular)
				superOnly.DELETE("/extracurriculars/:id", adminHandler.DeleteExtracurricular)

				superOnly.GET("/facilities", adminHandler.ListFacilities)
				superOnly.POST("/facilities", adminHandler.CreateFacility)
				superOnly.PUT("/facilities/:id", adminHandler.UpdateFacility)
				superOnly.DELETE("/facilities/:id", adminHandler.DeleteFacility)

				superOnly.GET("/ppdb", adminHandler.GetPPDB)
				superOnly.PUT("/ppdb", adminHandler.UpdatePPDB)

				superOnly.GET("/messages", adminHandler.ListMessages)
				superOnly.PUT("/messages/:id", adminHandler.UpdateMessage)
				superOnly.DELETE("/messages/:id", adminHandler.DeleteMessage)

				superOnly.GET("/users", adminHandler.ListUsers)
				superOnly.POST("/users", adminHandler.CreateUser)
				superOnly.PUT("/users/:id", adminHandler.UpdateUser)
				superOnly.DELETE("/users/:id", adminHandler.DeleteUser)
			}
		}
	}

	addr := ":" + cfg.Port
	log.Printf("[SERVER] School Company Profile API running on http://localhost%s (env=%s)", addr, cfg.AppEnv)
	if err := r.Run(addr); err != nil {
		log.Fatalf("[SERVER] Failed to start: %v", err)
	}
}
