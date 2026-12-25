package services

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestRecaptchaVerifierV3(t *testing.T) {
	t.Run("disabled when secret key is empty", func(t *testing.T) {
		v := NewRecaptchaVerifier("", 0.5)
		if v.IsEnabled() {
			t.Fatal("expected IsEnabled() == false when secret key is empty")
		}
		if err := v.Verify("", "127.0.0.1", "login"); err != nil {
			t.Fatalf("expected nil error when disabled, got %v", err)
		}
	})

	t.Run("rejects empty token when enabled", func(t *testing.T) {
		v := NewRecaptchaVerifier("test-secret", 0.5)
		if !v.IsEnabled() {
			t.Fatal("expected IsEnabled() == true")
		}
		if err := v.Verify("   ", "127.0.0.1", "contact"); err == nil {
			t.Fatal("expected error for blank token, got nil")
		}
	})

	t.Run("validates v3 score and expected action against siteverify endpoint", func(t *testing.T) {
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
			switch r.FormValue("response") {
			case "valid-login-token":
				_, _ = w.Write([]byte(`{"success": true, "score": 0.9, "action": "login"}`))
			case "low-score-token":
				_, _ = w.Write([]byte(`{"success": true, "score": 0.2, "action": "login"}`))
			case "wrong-action-token":
				_, _ = w.Write([]byte(`{"success": true, "score": 0.9, "action": "contact"}`))
			default:
				_, _ = w.Write([]byte(`{"success": false, "error-codes": ["invalid-input-response"]}`))
			}
		}))
		defer srv.Close()

		v := NewRecaptchaVerifier("test-secret", 0.5)
		v.SetVerifyURL(srv.URL)

		if err := v.Verify("valid-login-token", "10.0.0.1", "login"); err != nil {
			t.Fatalf("expected valid v3 login token to pass, got %v", err)
		}
		if err := v.Verify("low-score-token", "10.0.0.1", "login"); err == nil {
			t.Fatal("expected low score token (<0.5) to fail, got nil")
		}
		if err := v.Verify("wrong-action-token", "10.0.0.1", "login"); err == nil {
			t.Fatal("expected mismatched action token to fail, got nil")
		}
		if err := v.Verify("bad-token", "10.0.0.1", "login"); err == nil {
			t.Fatal("expected invalid token to fail, got nil")
		}
	})
}
