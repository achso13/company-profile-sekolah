package services

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"strings"
	"time"
)

const defaultTelegramAPIBase = "https://api.telegram.org"

type TelegramNotifier struct {
	botToken   string
	chatID     string
	apiBaseURL string
	httpClient *http.Client
}

func NewTelegramNotifier(botToken, chatID string) *TelegramNotifier {
	return &TelegramNotifier{
		botToken:   strings.TrimSpace(botToken),
		chatID:     strings.TrimSpace(chatID),
		apiBaseURL: defaultTelegramAPIBase,
		httpClient: &http.Client{Timeout: 5 * time.Second},
	}
}

func (n *TelegramNotifier) Enabled() bool {
	return n != nil && n.botToken != "" && n.chatID != ""
}

// SetBaseURL overrides the Telegram API base URL (used in unit tests).
func (n *TelegramNotifier) SetBaseURL(rawURL string) {
	if trimmed := strings.TrimRight(strings.TrimSpace(rawURL), "/"); trimmed != "" {
		n.apiBaseURL = trimmed
	}
}

func (n *TelegramNotifier) SendMessage(ctx context.Context, text string) error {
	if !n.Enabled() {
		return errors.New("telegram notifier is disabled")
	}

	payload := map[string]interface{}{
		"chat_id":                  n.chatID,
		"text":                     text,
		"parse_mode":               "HTML",
		"disable_web_page_preview": true,
	}
	bodyBytes, err := json.Marshal(payload)
	if err != nil {
		return errors.New("failed to encode telegram payload")
	}

	endpoint := fmt.Sprintf("%s/bot%s/sendMessage", n.apiBaseURL, n.botToken)
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, endpoint, bytes.NewReader(bodyBytes))
	if err != nil {
		return errors.New("failed to build telegram request")
	}
	req.Header.Set("Content-Type", "application/json")

	resp, err := n.httpClient.Do(req)
	if err != nil {
		// Never return raw client error because it contains the endpoint URL with botToken.
		return errors.New("failed to reach telegram bot api")
	}
	defer resp.Body.Close()

	var apiResp struct {
		OK          bool   `json:"ok"`
		Description string `json:"description"`
	}
	_ = json.NewDecoder(resp.Body).Decode(&apiResp)

	if resp.StatusCode < 200 || resp.StatusCode >= 300 || !apiResp.OK {
		if apiResp.Description != "" {
			return fmt.Errorf("telegram api rejected message (%d): %s", resp.StatusCode, apiResp.Description)
		}
		return fmt.Errorf("telegram api returned status %d", resp.StatusCode)
	}

	return nil
}
