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
	verifyURL  string
	httpClient *http.Client
}

type recaptchaSiteVerifyResponse struct {
	Success    bool     `json:"success"`
	ErrorCodes []string `json:"error-codes"`
}

func NewRecaptchaVerifier(secretKey string) *RecaptchaVerifier {
	return &RecaptchaVerifier{
		secretKey: strings.TrimSpace(secretKey),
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

func (v *RecaptchaVerifier) Verify(token, remoteIP string) error {
	if !v.IsEnabled() {
		return nil
	}

	token = strings.TrimSpace(token)
	if token == "" {
		return errors.New("verifikasi reCAPTCHA wajib diselesaikan terlebih dahulu")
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
		return errors.New("verifikasi reCAPTCHA tidak valid atau kedaluwarsa, silakan centang ulang")
	}

	return nil
}
