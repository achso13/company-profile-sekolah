package handlers

import (
	"fmt"
	"net/http"
	"regexp"
	"strconv"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"golang.org/x/crypto/bcrypt"
	"gorm.io/gorm"

	"school-company-profile/backend/internal/models"
	"school-company-profile/backend/internal/services"
)

type AdminHandler struct {
	db      *gorm.DB
	storage *services.StorageService
}

func NewAdminHandler(db *gorm.DB, storage *services.StorageService) *AdminHandler {
	return &AdminHandler{db: db, storage: storage}
}

var nonAlnumRegex = regexp.MustCompile(`[^a-z0-9]+`)

func slugify(input string) string {
	s := strings.ToLower(strings.TrimSpace(input))
	s = nonAlnumRegex.ReplaceAllString(s, "-")
	s = strings.Trim(s, "-")
	if s == "" {
		return fmt.Sprintf("artikel-%d", time.Now().Unix())
	}
	return s
}

func (h *AdminHandler) uniqueNewsSlug(base string, excludeID uint) string {
	slug := slugify(base)
	candidate := slug
	for i := 1; i <= 100; i++ {
		var count int64
		q := h.db.Model(&models.NewsPost{}).Where("slug = ?", candidate)
		if excludeID > 0 {
			q = q.Where("id <> ?", excludeID)
		}
		q.Count(&count)
		if count == 0 {
			return candidate
		}
		candidate = fmt.Sprintf("%s-%d", slug, i)
	}
	return fmt.Sprintf("%s-%d", slug, time.Now().Unix())
}

// --- Dashboard ---

func (h *AdminHandler) GetDashboard(c *gin.Context) {
	var newsCount, publishedNewsCount, announcementsCount, achievementsCount int64
	var galleryCount, orgCount, unreadMessagesCount, usersCount int64

	h.db.Model(&models.NewsPost{}).Count(&newsCount)
	h.db.Model(&models.NewsPost{}).Where("status = ?", "published").Count(&publishedNewsCount)
	h.db.Model(&models.Announcement{}).Count(&announcementsCount)
	h.db.Model(&models.Achievement{}).Count(&achievementsCount)
	h.db.Model(&models.GalleryItem{}).Count(&galleryCount)
	h.db.Model(&models.OrgMember{}).Count(&orgCount)
	h.db.Model(&models.ContactMessage{}).Where("status = ?", "unread").Count(&unreadMessagesCount)
	h.db.Model(&models.User{}).Count(&usersCount)

	var recentNews []models.NewsPost
	h.db.Order("created_at DESC").Limit(5).Find(&recentNews)

	var recentMessages []models.ContactMessage
	h.db.Order("created_at DESC").Limit(5).Find(&recentMessages)

	storageMode := "local"
	if h.storage.IsSupabaseEnabled() {
		storageMode = "supabase"
	}

	c.JSON(http.StatusOK, gin.H{
		"stats": gin.H{
			"news_total":      newsCount,
			"news_published":  publishedNewsCount,
			"announcements":   announcementsCount,
			"achievements":    achievementsCount,
			"gallery":         galleryCount,
			"org_members":     orgCount,
			"unread_messages": unreadMessagesCount,
			"users":           usersCount,
		},
		"recent_news":     recentNews,
		"recent_messages": recentMessages,
		"storage_mode":    storageMode,
	})
}

// --- File Upload ---

func (h *AdminHandler) UploadFile(c *gin.Context) {
	file, err := c.FormFile("file")
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "File tidak ditemukan pada request upload"})
		return
	}
	folder := c.DefaultPostForm("folder", "general")
	url, err := h.storage.UploadFile(file, folder)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"url": url})
}

// --- Settings (Super Admin) ---

func (h *AdminHandler) GetSettings(c *gin.Context) {
	var setting models.SchoolSetting
	h.db.First(&setting)
	c.JSON(http.StatusOK, setting)
}

func (h *AdminHandler) UpdateSettings(c *gin.Context) {
	var setting models.SchoolSetting
	if err := h.db.First(&setting).Error; err != nil {
		setting = models.SchoolSetting{}
	}

	var payload models.SchoolSetting
	if err := c.ShouldBindJSON(&payload); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Data pengaturan sekolah tidak valid"})
		return
	}

	payload.ID = setting.ID
	if payload.ID == 0 {
		h.db.Create(&payload)
	} else {
		h.db.Save(&payload)
	}
	c.JSON(http.StatusOK, payload)
}

// --- Hero Sliders (Super Admin) ---

func (h *AdminHandler) ListSliders(c *gin.Context) {
	var items []models.HeroSlider
	h.db.Order("sort_order ASC, id ASC").Find(&items)
	c.JSON(http.StatusOK, items)
}

func (h *AdminHandler) CreateSlider(c *gin.Context) {
	var item models.HeroSlider
	if err := c.ShouldBindJSON(&item); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Data slider tidak valid"})
		return
	}
	if strings.TrimSpace(item.Title) == "" || strings.TrimSpace(item.ImageURL) == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Judul dan gambar slider wajib diisi"})
		return
	}
	h.db.Create(&item)
	c.JSON(http.StatusCreated, item)
}

func (h *AdminHandler) UpdateSlider(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ID tidak valid"})
		return
	}
	var existing models.HeroSlider
	if err := h.db.First(&existing, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Slider tidak ditemukan"})
		return
	}
	var payload models.HeroSlider
	if err := c.ShouldBindJSON(&payload); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Data slider tidak valid"})
		return
	}
	payload.ID = existing.ID
	payload.CreatedAt = existing.CreatedAt
	h.db.Save(&payload)
	c.JSON(http.StatusOK, payload)
}

func (h *AdminHandler) DeleteSlider(c *gin.Context) {
	if err := h.db.Delete(&models.HeroSlider{}, c.Param("id")).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal menghapus slider"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Slider dihapus"})
}

// --- Org Members (Super Admin) ---

func (h *AdminHandler) ListOrgMembers(c *gin.Context) {
	var items []models.OrgMember
	h.db.Order("is_leadership DESC, sort_order ASC, id ASC").Find(&items)
	c.JSON(http.StatusOK, items)
}

func (h *AdminHandler) CreateOrgMember(c *gin.Context) {
	var item models.OrgMember
	if err := c.ShouldBindJSON(&item); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Data anggota struktur organisasi tidak valid"})
		return
	}
	if strings.TrimSpace(item.Name) == "" || strings.TrimSpace(item.Position) == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Nama dan jabatan wajib diisi"})
		return
	}
	h.db.Create(&item)
	c.JSON(http.StatusCreated, item)
}

func (h *AdminHandler) UpdateOrgMember(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ID tidak valid"})
		return
	}
	var existing models.OrgMember
	if err := h.db.First(&existing, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Data tidak ditemukan"})
		return
	}
	var payload models.OrgMember
	if err := c.ShouldBindJSON(&payload); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Data tidak valid"})
		return
	}
	if payload.ParentID != nil && *payload.ParentID == existing.ID {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Atasan tidak boleh merujuk pada diri sendiri"})
		return
	}
	payload.ID = existing.ID
	payload.CreatedAt = existing.CreatedAt
	h.db.Save(&payload)
	c.JSON(http.StatusOK, payload)
}

func (h *AdminHandler) DeleteOrgMember(c *gin.Context) {
	id := c.Param("id")
	// Detach children before deleting
	h.db.Model(&models.OrgMember{}).Where("parent_id = ?", id).Update("parent_id", nil)
	if err := h.db.Delete(&models.OrgMember{}, id).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal menghapus data"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Anggota dihapus"})
}

// --- News Posts (Super Admin & Editor) ---

func (h *AdminHandler) ListNews(c *gin.Context) {
	var items []models.NewsPost
	h.db.Order("created_at DESC").Find(&items)
	c.JSON(http.StatusOK, items)
}

func (h *AdminHandler) CreateNews(c *gin.Context) {
	var item models.NewsPost
	if err := c.ShouldBindJSON(&item); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Data berita tidak valid"})
		return
	}
	if strings.TrimSpace(item.Title) == "" || strings.TrimSpace(item.Content) == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Judul dan isi berita wajib diisi"})
		return
	}
	if item.Status != "published" {
		item.Status = "draft"
	}
	slugBase := item.Slug
	if strings.TrimSpace(slugBase) == "" {
		slugBase = item.Title
	}
	item.Slug = h.uniqueNewsSlug(slugBase, 0)
	item.AuthorID = c.GetUint("user_id")
	if authorName, ok := c.Get("user_name"); ok {
		item.AuthorName, _ = authorName.(string)
	}
	if item.Status == "published" && item.PublishedAt == nil {
		now := time.Now()
		item.PublishedAt = &now
	}
	h.db.Create(&item)
	c.JSON(http.StatusCreated, item)
}

func (h *AdminHandler) UpdateNews(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ID tidak valid"})
		return
	}
	var existing models.NewsPost
	if err := h.db.First(&existing, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Berita tidak ditemukan"})
		return
	}
	var payload models.NewsPost
	if err := c.ShouldBindJSON(&payload); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Data berita tidak valid"})
		return
	}
	slugBase := payload.Slug
	if strings.TrimSpace(slugBase) == "" {
		slugBase = payload.Title
	}
	payload.Slug = h.uniqueNewsSlug(slugBase, existing.ID)
	payload.ID = existing.ID
	payload.Views = existing.Views
	payload.AuthorID = existing.AuthorID
	if payload.AuthorName == "" {
		payload.AuthorName = existing.AuthorName
	}
	payload.CreatedAt = existing.CreatedAt
	if payload.Status == "published" && existing.PublishedAt == nil {
		now := time.Now()
		payload.PublishedAt = &now
	} else if payload.PublishedAt == nil {
		payload.PublishedAt = existing.PublishedAt
	}
	h.db.Save(&payload)
	c.JSON(http.StatusOK, payload)
}

func (h *AdminHandler) DeleteNews(c *gin.Context) {
	h.db.Delete(&models.NewsPost{}, c.Param("id"))
	c.JSON(http.StatusOK, gin.H{"message": "Berita dihapus"})
}

// --- Announcements & Agenda (Super Admin & Editor) ---

func (h *AdminHandler) ListAnnouncements(c *gin.Context) {
	var items []models.Announcement
	h.db.Order("is_pinned DESC, created_at DESC").Find(&items)
	c.JSON(http.StatusOK, items)
}

func (h *AdminHandler) CreateAnnouncement(c *gin.Context) {
	var item models.Announcement
	if err := c.ShouldBindJSON(&item); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Data pengumuman tidak valid"})
		return
	}
	if strings.TrimSpace(item.Title) == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Judul pengumuman wajib diisi"})
		return
	}
	if item.Type != "agenda" {
		item.Type = "pengumuman"
	}
	if item.Status != "draft" {
		item.Status = "published"
	}
	h.db.Create(&item)
	c.JSON(http.StatusCreated, item)
}

func (h *AdminHandler) UpdateAnnouncement(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ID tidak valid"})
		return
	}
	var existing models.Announcement
	if err := h.db.First(&existing, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Pengumuman tidak ditemukan"})
		return
	}
	var payload models.Announcement
	if err := c.ShouldBindJSON(&payload); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Data tidak valid"})
		return
	}
	payload.ID = existing.ID
	payload.CreatedAt = existing.CreatedAt
	h.db.Save(&payload)
	c.JSON(http.StatusOK, payload)
}

func (h *AdminHandler) DeleteAnnouncement(c *gin.Context) {
	h.db.Delete(&models.Announcement{}, c.Param("id"))
	c.JSON(http.StatusOK, gin.H{"message": "Pengumuman dihapus"})
}

// --- Achievements (Super Admin & Editor) ---

func (h *AdminHandler) ListAchievements(c *gin.Context) {
	var items []models.Achievement
	h.db.Order("year DESC, id DESC").Find(&items)
	c.JSON(http.StatusOK, items)
}

func (h *AdminHandler) CreateAchievement(c *gin.Context) {
	var item models.Achievement
	if err := c.ShouldBindJSON(&item); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Data prestasi tidak valid"})
		return
	}
	if strings.TrimSpace(item.Title) == "" || strings.TrimSpace(item.StudentName) == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Nama kejuaraan dan nama siswa/tim wajib diisi"})
		return
	}
	h.db.Create(&item)
	c.JSON(http.StatusCreated, item)
}

func (h *AdminHandler) UpdateAchievement(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ID tidak valid"})
		return
	}
	var existing models.Achievement
	if err := h.db.First(&existing, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Prestasi tidak ditemukan"})
		return
	}
	var payload models.Achievement
	if err := c.ShouldBindJSON(&payload); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Data tidak valid"})
		return
	}
	payload.ID = existing.ID
	payload.CreatedAt = existing.CreatedAt
	h.db.Save(&payload)
	c.JSON(http.StatusOK, payload)
}

func (h *AdminHandler) DeleteAchievement(c *gin.Context) {
	h.db.Delete(&models.Achievement{}, c.Param("id"))
	c.JSON(http.StatusOK, gin.H{"message": "Prestasi dihapus"})
}

// --- Extracurriculars (Super Admin) ---

func (h *AdminHandler) ListExtracurriculars(c *gin.Context) {
	var items []models.Extracurricular
	h.db.Order("sort_order ASC, id ASC").Find(&items)
	c.JSON(http.StatusOK, items)
}

func (h *AdminHandler) CreateExtracurricular(c *gin.Context) {
	var item models.Extracurricular
	if err := c.ShouldBindJSON(&item); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Data ekstrakurikuler tidak valid"})
		return
	}
	h.db.Create(&item)
	c.JSON(http.StatusCreated, item)
}

func (h *AdminHandler) UpdateExtracurricular(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ID tidak valid"})
		return
	}
	var existing models.Extracurricular
	if err := h.db.First(&existing, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Ekstrakurikuler tidak ditemukan"})
		return
	}
	var payload models.Extracurricular
	if err := c.ShouldBindJSON(&payload); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Data tidak valid"})
		return
	}
	payload.ID = existing.ID
	payload.CreatedAt = existing.CreatedAt
	h.db.Save(&payload)
	c.JSON(http.StatusOK, payload)
}

func (h *AdminHandler) DeleteExtracurricular(c *gin.Context) {
	h.db.Delete(&models.Extracurricular{}, c.Param("id"))
	c.JSON(http.StatusOK, gin.H{"message": "Ekstrakurikuler dihapus"})
}

// --- Gallery (Super Admin & Editor) ---

func (h *AdminHandler) ListGallery(c *gin.Context) {
	var items []models.GalleryItem
	h.db.Order("sort_order ASC, created_at DESC").Find(&items)
	c.JSON(http.StatusOK, items)
}

func (h *AdminHandler) CreateGallery(c *gin.Context) {
	var item models.GalleryItem
	if err := c.ShouldBindJSON(&item); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Data galeri tidak valid"})
		return
	}
	if strings.TrimSpace(item.Title) == "" || strings.TrimSpace(item.ImageURL) == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Judul dan foto galeri wajib diisi"})
		return
	}
	h.db.Create(&item)
	c.JSON(http.StatusCreated, item)
}

func (h *AdminHandler) UpdateGallery(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ID tidak valid"})
		return
	}
	var existing models.GalleryItem
	if err := h.db.First(&existing, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Item galeri tidak ditemukan"})
		return
	}
	var payload models.GalleryItem
	if err := c.ShouldBindJSON(&payload); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Data tidak valid"})
		return
	}
	payload.ID = existing.ID
	payload.CreatedAt = existing.CreatedAt
	h.db.Save(&payload)
	c.JSON(http.StatusOK, payload)
}

func (h *AdminHandler) DeleteGallery(c *gin.Context) {
	h.db.Delete(&models.GalleryItem{}, c.Param("id"))
	c.JSON(http.StatusOK, gin.H{"message": "Item galeri dihapus"})
}

// --- Facilities & Academic Programs (Super Admin) ---

func (h *AdminHandler) ListFacilities(c *gin.Context) {
	var items []models.Facility
	h.db.Order("type ASC, sort_order ASC, id ASC").Find(&items)
	c.JSON(http.StatusOK, items)
}

func (h *AdminHandler) CreateFacility(c *gin.Context) {
	var item models.Facility
	if err := c.ShouldBindJSON(&item); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Data fasilitas/program tidak valid"})
		return
	}
	h.db.Create(&item)
	c.JSON(http.StatusCreated, item)
}

func (h *AdminHandler) UpdateFacility(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ID tidak valid"})
		return
	}
	var existing models.Facility
	if err := h.db.First(&existing, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Fasilitas/program tidak ditemukan"})
		return
	}
	var payload models.Facility
	if err := c.ShouldBindJSON(&payload); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Data tidak valid"})
		return
	}
	payload.ID = existing.ID
	payload.CreatedAt = existing.CreatedAt
	h.db.Save(&payload)
	c.JSON(http.StatusOK, payload)
}

func (h *AdminHandler) DeleteFacility(c *gin.Context) {
	h.db.Delete(&models.Facility{}, c.Param("id"))
	c.JSON(http.StatusOK, gin.H{"message": "Data dihapus"})
}

// --- PPDB (Super Admin) ---

func (h *AdminHandler) GetPPDB(c *gin.Context) {
	var ppdb models.PPDBInfo
	h.db.First(&ppdb)
	c.JSON(http.StatusOK, ppdb)
}

func (h *AdminHandler) UpdatePPDB(c *gin.Context) {
	var existing models.PPDBInfo
	if err := h.db.First(&existing).Error; err != nil {
		existing = models.PPDBInfo{}
	}
	var payload models.PPDBInfo
	if err := c.ShouldBindJSON(&payload); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Data PPDB tidak valid"})
		return
	}
	payload.ID = existing.ID
	if payload.ID == 0 {
		h.db.Create(&payload)
	} else {
		h.db.Save(&payload)
	}
	c.JSON(http.StatusOK, payload)
}

// --- Contact Messages Inbox (Super Admin) ---

func (h *AdminHandler) ListMessages(c *gin.Context) {
	var items []models.ContactMessage
	h.db.Order("created_at DESC").Find(&items)
	c.JSON(http.StatusOK, items)
}

type updateMessageRequest struct {
	Status    string `json:"status"`
	AdminNote string `json:"admin_note"`
}

func (h *AdminHandler) UpdateMessage(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ID tidak valid"})
		return
	}
	var existing models.ContactMessage
	if err := h.db.First(&existing, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Pesan tidak ditemukan"})
		return
	}
	var req updateMessageRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Data tidak valid"})
		return
	}
	if req.Status == "unread" || req.Status == "read" || req.Status == "replied" {
		existing.Status = req.Status
	}
	existing.AdminNote = req.AdminNote
	h.db.Save(&existing)
	c.JSON(http.StatusOK, existing)
}

func (h *AdminHandler) DeleteMessage(c *gin.Context) {
	h.db.Delete(&models.ContactMessage{}, c.Param("id"))
	c.JSON(http.StatusOK, gin.H{"message": "Pesan dihapus"})
}

// --- Users Management (Super Admin) ---

func (h *AdminHandler) ListUsers(c *gin.Context) {
	var users []models.User
	h.db.Order("id ASC").Find(&users)
	c.JSON(http.StatusOK, users)
}

type createUserRequest struct {
	Name     string `json:"name" binding:"required"`
	Email    string `json:"email" binding:"required,email"`
	Password string `json:"password" binding:"required,min=6"`
	Role     string `json:"role" binding:"required"`
	IsActive *bool  `json:"is_active"`
}

func (h *AdminHandler) CreateUser(c *gin.Context) {
	var req createUserRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Nama, email valid, password (min 6 karakter), dan role wajib diisi"})
		return
	}
	if req.Role != "super_admin" && req.Role != "editor" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Role harus super_admin atau editor"})
		return
	}

	email := strings.ToLower(strings.TrimSpace(req.Email))
	var count int64
	h.db.Model(&models.User{}).Where("LOWER(email) = ?", email).Count(&count)
	if count > 0 {
		c.JSON(http.StatusConflict, gin.H{"error": "Email sudah terdaftar"})
		return
	}

	hash, err := bcrypt.GenerateFromPassword([]byte(req.Password), bcrypt.DefaultCost)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal memproses password"})
		return
	}

	isActive := true
	if req.IsActive != nil {
		isActive = *req.IsActive
	}

	user := models.User{
		Name:         strings.TrimSpace(req.Name),
		Email:        email,
		PasswordHash: string(hash),
		Role:         req.Role,
		IsActive:     isActive,
	}
	h.db.Create(&user)
	c.JSON(http.StatusCreated, user)
}

type updateUserRequest struct {
	Name     string `json:"name"`
	Email    string `json:"email"`
	Password string `json:"password"`
	Role     string `json:"role"`
	IsActive *bool  `json:"is_active"`
}

func (h *AdminHandler) UpdateUser(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ID tidak valid"})
		return
	}
	var user models.User
	if err := h.db.First(&user, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Pengguna tidak ditemukan"})
		return
	}
	var req updateUserRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Data tidak valid"})
		return
	}

	if strings.TrimSpace(req.Name) != "" {
		user.Name = strings.TrimSpace(req.Name)
	}
	if strings.TrimSpace(req.Email) != "" {
		user.Email = strings.ToLower(strings.TrimSpace(req.Email))
	}
	if req.Role == "super_admin" || req.Role == "editor" {
		user.Role = req.Role
	}
	if req.IsActive != nil {
		if uint(id) == c.GetUint("user_id") && !*req.IsActive {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Tidak dapat menonaktifkan akun sendiri"})
			return
		}
		user.IsActive = *req.IsActive
	}
	if strings.TrimSpace(req.Password) != "" {
		if len(req.Password) < 6 {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Password minimal 6 karakter"})
			return
		}
		hash, _ := bcrypt.GenerateFromPassword([]byte(req.Password), bcrypt.DefaultCost)
		user.PasswordHash = string(hash)
	}

	h.db.Save(&user)
	c.JSON(http.StatusOK, user)
}

func (h *AdminHandler) DeleteUser(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ID tidak valid"})
		return
	}
	if uint(id) == c.GetUint("user_id") {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Tidak dapat menghapus akun yang sedang login"})
		return
	}
	h.db.Delete(&models.User{}, id)
	c.JSON(http.StatusOK, gin.H{"message": "Pengguna dihapus"})
}
