package handlers

import (
	"net/http"
	"strconv"
	"strings"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"

	"school-company-profile/backend/internal/models"
	"school-company-profile/backend/internal/services"
)

type PublicHandler struct {
	db        *gorm.DB
	recaptcha *services.RecaptchaVerifier
}

func NewPublicHandler(db *gorm.DB, recaptcha *services.RecaptchaVerifier) *PublicHandler {
	return &PublicHandler{db: db, recaptcha: recaptcha}
}

func (h *PublicHandler) GetHome(c *gin.Context) {
	var settings models.SchoolSetting
	h.db.First(&settings)

	var sliders []models.HeroSlider
	h.db.Where("is_active = ?", true).Order("sort_order ASC, id ASC").Find(&sliders)

	var latestNews []models.NewsPost
	h.db.Where("status = ?", "published").Order("is_featured DESC, published_at DESC, created_at DESC").Limit(4).Find(&latestNews)

	var announcements []models.Announcement
	h.db.Where("status = ?", "published").Order("is_pinned DESC, event_date ASC, created_at DESC").Limit(4).Find(&announcements)

	var achievements []models.Achievement
	h.db.Order("is_featured DESC, year DESC, id DESC").Limit(3).Find(&achievements)

	var facilities []models.Facility
	h.db.Where("is_active = ?", true).Order("sort_order ASC, id ASC").Limit(6).Find(&facilities)

	var gallery []models.GalleryItem
	h.db.Order("is_featured DESC, sort_order ASC, id DESC").Limit(6).Find(&gallery)

	var ppdb models.PPDBInfo
	h.db.First(&ppdb)

	c.JSON(http.StatusOK, gin.H{
		"settings":      settings,
		"sliders":       sliders,
		"latest_news":   latestNews,
		"announcements": announcements,
		"achievements":  achievements,
		"facilities":    facilities,
		"gallery":       gallery,
		"ppdb":          ppdb,
	})
}

func (h *PublicHandler) GetSettings(c *gin.Context) {
	var settings models.SchoolSetting
	if err := h.db.First(&settings).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Pengaturan sekolah belum tersedia"})
		return
	}
	c.JSON(http.StatusOK, settings)
}

func (h *PublicHandler) GetSliders(c *gin.Context) {
	var sliders []models.HeroSlider
	h.db.Where("is_active = ?", true).Order("sort_order ASC, id ASC").Find(&sliders)
	c.JSON(http.StatusOK, sliders)
}

func (h *PublicHandler) GetOrgMembers(c *gin.Context) {
	var members []models.OrgMember
	h.db.Where("is_active = ?", true).Order("sort_order ASC, id ASC").Find(&members)
	c.JSON(http.StatusOK, members)
}

func (h *PublicHandler) GetNews(c *gin.Context) {
	category := strings.TrimSpace(c.Query("category"))
	search := strings.TrimSpace(c.Query("search"))
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "9"))
	if page < 1 {
		page = 1
	}
	if limit < 1 || limit > 50 {
		limit = 9
	}

	query := h.db.Model(&models.NewsPost{}).Where("status = ?", "published")
	if category != "" && category != "Semua" {
		query = query.Where("category = ?", category)
	}
	if search != "" {
		like := "%" + strings.ToLower(search) + "%"
		query = query.Where("LOWER(title) LIKE ? OR LOWER(excerpt) LIKE ?", like, like)
	}

	var total int64
	query.Count(&total)

	var posts []models.NewsPost
	query.Order("published_at DESC, created_at DESC").Offset((page - 1) * limit).Limit(limit).Find(&posts)

	// Categories list
	var categories []string
	h.db.Model(&models.NewsPost{}).Where("status = ?", "published").Distinct().Pluck("category", &categories)

	c.JSON(http.StatusOK, gin.H{
		"items":      posts,
		"total":      total,
		"page":       page,
		"limit":      limit,
		"categories": categories,
	})
}

func (h *PublicHandler) GetNewsBySlug(c *gin.Context) {
	slug := c.Param("slug")
	var post models.NewsPost
	if err := h.db.Where("slug = ? AND status = ?", slug, "published").First(&post).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Artikel berita tidak ditemukan"})
		return
	}

	h.db.Model(&post).UpdateColumn("views", gorm.Expr("views + ?", 1))
	post.Views++

	var related []models.NewsPost
	h.db.Where("status = ? AND id <> ?", "published", post.ID).
		Order("published_at DESC, created_at DESC").
		Limit(3).
		Find(&related)

	c.JSON(http.StatusOK, gin.H{
		"post":    post,
		"related": related,
	})
}

func (h *PublicHandler) GetAnnouncements(c *gin.Context) {
	itemType := strings.TrimSpace(c.Query("type"))
	query := h.db.Where("status = ?", "published")
	if itemType == "pengumuman" || itemType == "agenda" {
		query = query.Where("type = ?", itemType)
	}
	var items []models.Announcement
	query.Order("is_pinned DESC, event_date DESC, created_at DESC").Find(&items)
	c.JSON(http.StatusOK, items)
}

func (h *PublicHandler) GetAchievements(c *gin.Context) {
	category := strings.TrimSpace(c.Query("category"))
	level := strings.TrimSpace(c.Query("level"))
	query := h.db.Model(&models.Achievement{})
	if category != "" && category != "Semua" {
		query = query.Where("category = ?", category)
	}
	if level != "" && level != "Semua" {
		query = query.Where("level = ?", level)
	}
	var items []models.Achievement
	query.Order("year DESC, is_featured DESC, id DESC").Find(&items)
	c.JSON(http.StatusOK, items)
}

func (h *PublicHandler) GetExtracurriculars(c *gin.Context) {
	var items []models.Extracurricular
	h.db.Where("is_active = ?", true).Order("sort_order ASC, id ASC").Find(&items)
	c.JSON(http.StatusOK, items)
}

func (h *PublicHandler) GetGallery(c *gin.Context) {
	category := strings.TrimSpace(c.Query("category"))
	query := h.db.Model(&models.GalleryItem{})
	if category != "" && category != "Semua" {
		query = query.Where("category = ?", category)
	}
	var items []models.GalleryItem
	query.Order("sort_order ASC, event_date DESC, id DESC").Find(&items)
	c.JSON(http.StatusOK, items)
}

func (h *PublicHandler) GetFacilities(c *gin.Context) {
	itemType := strings.TrimSpace(c.Query("type"))
	query := h.db.Where("is_active = ?", true)
	if itemType == "fasilitas" || itemType == "program_akademik" {
		query = query.Where("type = ?", itemType)
	}
	var items []models.Facility
	query.Order("sort_order ASC, id ASC").Find(&items)
	c.JSON(http.StatusOK, items)
}

func (h *PublicHandler) GetPPDB(c *gin.Context) {
	var ppdb models.PPDBInfo
	if err := h.db.First(&ppdb).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Informasi PPDB belum tersedia"})
		return
	}
	c.JSON(http.StatusOK, ppdb)
}

type contactRequest struct {
	Name           string `json:"name" binding:"required,min=2,max=140"`
	Email          string `json:"email" binding:"required,email"`
	Phone          string `json:"phone" binding:"max=40"`
	Subject        string `json:"subject" binding:"required,min=3,max=200"`
	Message        string `json:"message" binding:"required,min=10"`
	RecaptchaToken string `json:"recaptcha_token"`
}

func (h *PublicHandler) SubmitContact(c *gin.Context) {
	var req contactRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Mohon lengkapi nama, email valid, subjek, dan isi pesan (minimal 10 karakter)"})
		return
	}

	if h.recaptcha != nil && h.recaptcha.IsEnabled() {
		if err := h.recaptcha.Verify(req.RecaptchaToken, c.ClientIP(), "contact"); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}
	}

	msg := models.ContactMessage{
		Name:    strings.TrimSpace(req.Name),
		Email:   strings.TrimSpace(req.Email),
		Phone:   strings.TrimSpace(req.Phone),
		Subject: strings.TrimSpace(req.Subject),
		Message: strings.TrimSpace(req.Message),
		Status:  "unread",
	}

	if err := h.db.Create(&msg).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal mengirim pesan, silakan coba kembali"})
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"message": "Terima kasih! Pesan Anda telah kami terima dan akan segera ditindaklanjuti.",
		"data":    msg,
	})
}
