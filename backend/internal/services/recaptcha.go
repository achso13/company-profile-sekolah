package services

import (
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"net/url"
	"strings"
	"time"
)

const defaultRecaptchaVerifyURL = "https://www.google.com/recaptcha/api/siteverify"

type RecaptchaVerifier struct {
	secretKey  string
	minScore   float64
	verifyURL  string
	httpClient *http.Client
}

type recaptchaSiteVerifyResponse struct {
	Success    bool     `json:"success"`
	Score      float64  `json:"score"`
	Action     string   `json:"action"`
	ErrorCodes []string `json:"error-codes"`
}

func NewRecaptchaVerifier(secretKey string, minScore float64) *RecaptchaVerifier {
	if minScore <= 0 || minScore > 1 {
		minScore = 0.5
	}
	return &RecaptchaVerifier{
		secretKey: strings.TrimSpace(secretKey),
		minScore:  minScore,
		verifyURL: defaultRecaptchaVerifyURL,
		httpClient: &http.Client{
			Timeout: 10 * time.Second,
		},
	}
}

func (v *RecaptchaVerifier) SetVerifyURL(u string) {
	if strings.TrimSpace(u) != "" {
		v.verifyURL = u
	}
}

func (v *RecaptchaVerifier) IsEnabled() bool {
	return v != nil && v.secretKey != ""
}

// Verify checks a Google reCAPTCHA v3 token, validating success, action match, and minimum score.
func (v *RecaptchaVerifier) Verify(token, remoteIP, expectedAction string) error {
	if !v.IsEnabled() {
		return nil
	}

	token = strings.TrimSpace(token)
	if token == "" {
		return errors.New("token verifikasi keamanan reCAPTCHA tidak ditemukan. Silakan muat ulang halaman dan coba lagi")
	}

	form := url.Values{}
	form.Set("secret", v.secretKey)
	form.Set("response", token)
	if strings.TrimSpace(remoteIP) != "" {
		form.Set("remoteip", remoteIP)
	}

	resp, err := v.httpClient.PostForm(v.verifyURL, form)
	if err != nil {
		return fmt.Errorf("gagal menghubungi layanan verifikasi reCAPTCHA: %w", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return fmt.Errorf("layanan verifikasi reCAPTCHA mengembalikan status %d", resp.StatusCode)
	}

	var parsed recaptchaSiteVerifyResponse
	if err := json.NewDecoder(resp.Body).Decode(&parsed); err != nil {
		return fmt.Errorf("gagal membaca respons verifikasi reCAPTCHA: %w", err)
	}

	if !parsed.Success {
		return errors.New("verifikasi reCAPTCHA v3 tidak valid atau kedaluwarsa, silakan coba lagi")
	}

	if expectedAction != "" && parsed.Action != expectedAction {
		return errors.New("aksi verifikasi reCAPTCHA tidak sesuai dengan permintaan")
	}

	if parsed.Score < v.minScore {
		return errors.New("permintaan terdeteksi mencurigakan oleh sistem keamanan (reCAPTCHA). Silakan coba kembali")
	}

	return nil
}
