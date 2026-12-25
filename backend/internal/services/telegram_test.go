package services_test

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"school-company-profile/backend/internal/services"
)

func TestTelegramNotifier(t *testing.T) {
	t.Run("disabled when bot token or chat id is empty", func(t *testing.T) {
		n1 := services.NewTelegramNotifier("", "12345")
		if n1.Enabled() {
			t.Fatalf("expected disabled when bot token empty")
		}
		if err := n1.SendMessage(context.Background(), "hello"); err == nil {
			t.Fatalf("expected error when calling SendMessage on disabled notifier")
		}

		n2 := services.NewTelegramNotifier("bot-token", "")
		if n2.Enabled() {
			t.Fatalf("expected disabled when chat id empty")
		}
	})

	t.Run("posts HTML message to Telegram Bot API and succeeds on ok=true", func(t *testing.T) {
		var gotPath string
		var gotPayload map[string]interface{}

		srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			gotPath = r.URL.Path
			_ = json.NewDecoder(r.Body).Decode(&gotPayload)
			w.Header().Set("Content-Type", "application/json")
			_, _ = w.Write([]byte(`{"ok":true,"result":{"message_id":42}}`))
		}))
		defer srv.Close()

		notifier := services.NewTelegramNotifier("123456:TEST_TOKEN", "-100999888")
		notifier.SetBaseURL(srv.URL)
		if !notifier.Enabled() {
			t.Fatalf("expected notifier to be enabled")
		}

		if err := notifier.SendMessage(context.Background(), "<b>Ping OK</b>"); err != nil {
			t.Fatalf("expected SendMessage success, got error: %v", err)
		}
		if gotPath != "/bot123456:TEST_TOKEN/sendMessage" {
			t.Fatalf("unexpected Telegram API path: %s", gotPath)
		}
		if gotPayload["chat_id"] != "-100999888" || gotPayload["text"] != "<b>Ping OK</b>" || gotPayload["parse_mode"] != "HTML" {
			t.Fatalf("unexpected payload sent to Telegram: %+v", gotPayload)
		}
	})

	t.Run("returns safe error without leaking bot token when Telegram API rejects or fails", func(t *testing.T) {
		srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			w.WriteHeader(http.StatusUnauthorized)
			_, _ = w.Write([]byte(`{"ok":false,"description":"Unauthorized"}`))
		}))
		defer srv.Close()

		secretToken := "999999:SUPER_SECRET_TOKEN"
		notifier := services.NewTelegramNotifier(secretToken, "12345")
		notifier.SetBaseURL(srv.URL)

		err := notifier.SendMessage(context.Background(), "ping")
		if err == nil {
			t.Fatalf("expected error on 401 from Telegram API")
		}
		if strings.Contains(err.Error(), secretToken) {
			t.Fatalf("error message must never leak bot token: %v", err)
		}
	})
}
