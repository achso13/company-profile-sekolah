package services

import (
	"bytes"
	"mime/multipart"
	"net/http/httptest"
	"os"
	"strings"
	"testing"

	"school-company-profile/backend/internal/config"
)

func createTestFileHeader(t *testing.T, filename string, content []byte) *multipart.FileHeader {
	t.Helper()
	var body bytes.Buffer
	writer := multipart.NewWriter(&body)
	part, err := writer.CreateFormFile("file", filename)
	if err != nil {
		t.Fatalf("create form file: %v", err)
	}
	if _, err := part.Write(content); err != nil {
		t.Fatalf("write form file: %v", err)
	}
	writer.Close()

	req := httptest.NewRequest("POST", "/upload", &body)
	req.Header.Set("Content-Type", writer.FormDataContentType())
	if err := req.ParseMultipartForm(10 << 20); err != nil {
		t.Fatalf("parse multipart: %v", err)
	}
	_, fh, err := req.FormFile("file")
	if err != nil {
		t.Fatalf("form file: %v", err)
	}
	return fh
}

func TestStorageService_UploadLocalAndValidation(t *testing.T) {
	// Run inside temp dir so local uploads do not pollute repo
	origDir, err := os.Getwd()
	if err != nil {
		t.Fatal(err)
	}
	tmpDir := t.TempDir()
	if err := os.Chdir(tmpDir); err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() {
		_ = os.Chdir(origDir)
	})

	cfg := &config.Config{
		PublicBaseURL: "http://localhost:8080",
	}
	svc := NewStorageService(cfg)

	if svc.IsSupabaseEnabled() {
		t.Fatal("expected Supabase to be disabled when env is empty")
	}

	t.Run("rejects unsupported extension", func(t *testing.T) {
		fh := createTestFileHeader(t, "malware.exe", []byte("MZ"))
		if _, err := svc.UploadFile(fh, "news"); err == nil {
			t.Fatal("expected error for .exe file, got nil")
		}
	})

	t.Run("uploads valid png to local fallback", func(t *testing.T) {
		fh := createTestFileHeader(t, "banner.png", []byte{0x89, 0x50, 0x4E, 0x47})
		url, err := svc.UploadFile(fh, "Sliders Banner!")
		if err != nil {
			t.Fatalf("unexpected upload error: %v", err)
		}
		if !strings.HasPrefix(url, "http://localhost:8080/uploads/sliders-banner-/") {
			t.Fatalf("unexpected local upload url: %s", url)
		}
		if !strings.HasSuffix(url, ".png") {
			t.Fatalf("expected .png suffix, got: %s", url)
		}
	})
}
