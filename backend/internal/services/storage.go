package services

import (
	"bytes"
	"fmt"
	"io"
	"mime/multipart"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"time"

	"github.com/google/uuid"

	"school-company-profile/backend/internal/config"
)

type StorageService struct {
	cfg        *config.Config
	httpClient *http.Client
}

func NewStorageService(cfg *config.Config) *StorageService {
	return &StorageService{
		cfg: cfg,
		httpClient: &http.Client{
			Timeout: 30 * time.Second,
		},
	}
}

func (s *StorageService) IsSupabaseEnabled() bool {
	return s.cfg.SupabaseURL != "" && s.cfg.SupabaseServiceRoleKey != ""
}

var allowedExt = map[string]string{
	".jpg":  "image/jpeg",
	".jpeg": "image/jpeg",
	".png":  "image/png",
	".webp": "image/webp",
	".gif":  "image/gif",
	".svg":  "image/svg+xml",
	".pdf":  "application/pdf",
}

func (s *StorageService) UploadFile(fileHeader *multipart.FileHeader, folder string) (string, error) {
	if fileHeader.Size > 8*1024*1024 {
		return "", fmt.Errorf("ukuran file melebihi batas maksimal 8MB")
	}

	ext := strings.ToLower(filepath.Ext(fileHeader.Filename))
	contentType, ok := allowedExt[ext]
	if !ok {
		return "", fmt.Errorf("format file tidak didukung (gunakan JPG, PNG, WEBP, GIF, SVG, atau PDF)")
	}

	folder = strings.Trim(strings.ToLower(folder), "/ ")
	if folder == "" {
		folder = "general"
	}

	// Sanitize folder name to alphanumeric and dashes
	safeFolder := strings.Map(func(r rune) rune {
		if (r >= 'a' && r <= 'z') || (r >= '0' && r <= '9') || r == '-' || r == '_' {
			return r
		}
		return '-'
	}, folder)

	filename := fmt.Sprintf("%d-%s%s", time.Now().Unix(), uuid.NewString()[:8], ext)
	objectPath := fmt.Sprintf("%s/%s", safeFolder, filename)

	src, err := fileHeader.Open()
	if err != nil {
		return "", fmt.Errorf("gagal membuka file upload: %w", err)
	}
	defer src.Close()

	data, err := io.ReadAll(src)
	if err != nil {
		return "", fmt.Errorf("gagal membaca file upload: %w", err)
	}

	if s.IsSupabaseEnabled() {
		return s.uploadToSupabase(objectPath, contentType, data)
	}
	return s.uploadToLocal(objectPath, data)
}

func (s *StorageService) uploadToSupabase(objectPath, contentType string, data []byte) (string, error) {
	uploadURL := fmt.Sprintf("%s/storage/v1/object/%s/%s", s.cfg.SupabaseURL, s.cfg.SupabaseStorageBucket, objectPath)

	req, err := http.NewRequest(http.MethodPost, uploadURL, bytes.NewReader(data))
	if err != nil {
		return "", err
	}
	req.Header.Set("Authorization", "Bearer "+s.cfg.SupabaseServiceRoleKey)
	req.Header.Set("apikey", s.cfg.SupabaseServiceRoleKey)
	req.Header.Set("Content-Type", contentType)
	req.Header.Set("x-upsert", "true")

	resp, err := s.httpClient.Do(req)
	if err != nil {
		return "", fmt.Errorf("gagal menghubungi Supabase Storage: %w", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		body, _ := io.ReadAll(resp.Body)
		return "", fmt.Errorf("Supabase Storage error (%d): %s", resp.StatusCode, string(body))
	}

	publicURL := fmt.Sprintf("%s/storage/v1/object/public/%s/%s", s.cfg.SupabaseURL, s.cfg.SupabaseStorageBucket, objectPath)
	return publicURL, nil
}

func (s *StorageService) uploadToLocal(objectPath string, data []byte) (string, error) {
	fullPath := filepath.Join("uploads", filepath.FromSlash(objectPath))
	if err := os.MkdirAll(filepath.Dir(fullPath), 0755); err != nil {
		return "", fmt.Errorf("gagal membuat direktori uploads: %w", err)
	}
	if err := os.WriteFile(fullPath, data, 0644); err != nil {
		return "", fmt.Errorf("gagal menyimpan file lokal: %w", err)
	}
	return fmt.Sprintf("%s/uploads/%s", s.cfg.PublicBaseURL, objectPath), nil
}
