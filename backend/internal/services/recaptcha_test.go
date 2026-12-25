package services

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestRecaptchaVerifier(t *testing.T) {
	t.Run("disabled when secret key is empty", func(t *testing.T) {
		v := NewRecaptchaVerifier("")
		if v.IsEnabled() {
			t.Fatal("expected IsEnabled() == false when secret key is empty")
		}
		if err := v.Verify("", "127.0.0.1"); err != nil {
			t.Fatalf("expected nil error when disabled, got %v", err)
		}
	})

	t.Run("rejects empty token when enabled", func(t *testing.T) {
		v := NewRecaptchaVerifier("test-secret")
		if !v.IsEnabled() {
			t.Fatal("expected IsEnabled() == true")
		}
		if err := v.Verify("   ", "127.0.0.1"); err == nil {
			t.Fatal("expected error for blank token, got nil")
		}
	})

	t.Run("verifies token against siteverify endpoint", func(t *testing.T) {
		srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			if err := r.ParseForm(); err != nil {
				w.WriteHeader(http.StatusBadRequest)
				return
			}
			if r.FormValue("secret") != "test-secret" {
				w.WriteHeader(http.StatusUnauthorized)
				return
			}
			w.Header().Set("Content-Type", "application/json")
			if r.FormValue("response") == "valid-token" {
				_, _ = w.Write([]byte(`{"success": true}`))
			} else {
				_, _ = w.Write([]byte(`{"success": false, "error-codes": ["invalid-input-response"]}`))
			}
		}))
		defer srv.Close()

		v := NewRecaptchaVerifier("test-secret")
		v.SetVerifyURL(srv.URL)

		if err := v.Verify("valid-token", "10.0.0.1"); err != nil {
			t.Fatalf("expected valid token to pass, got %v", err)
		}
		if err := v.Verify("bad-token", "10.0.0.1"); err == nil {
			t.Fatal("expected invalid token to fail, got nil")
		}
	})
}
