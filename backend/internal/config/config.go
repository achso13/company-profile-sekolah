package config

import (
	"os"
	"strconv"
	"strings"

	"github.com/joho/godotenv"
)

type Config struct {
	Port                   string
	AppEnv                 string
	CORSOrigins            []string
	JWTSecret              string
	JWTExpireHours         int
	DatabaseURL            string
	SupabaseURL            string
	SupabaseServiceRoleKey string
	SupabaseStorageBucket  string
	PublicBaseURL          string
	EnableSeed             bool
	RecaptchaSecretKey     string
	RecaptchaMinScore      float64
	TelegramBotToken       string
	TelegramChatID         string
	HealthNotifyKey        string
}

func Load() *Config {
	_ = godotenv.Load()

	expireHours, err := strconv.Atoi(getEnv("JWT_EXPIRE_HOURS", "72"))
	if err != nil || expireHours <= 0 {
		expireHours = 72
	}

	rawOrigins := getEnv("CORS_ORIGINS", "http://localhost:5173")
	var origins []string
	for _, o := range strings.Split(rawOrigins, ",") {
		trimmed := strings.TrimSpace(o)
		if trimmed != "" {
			origins = append(origins, trimmed)
		}
	}

	enableSeed := strings.ToLower(getEnv("ENABLE_SEED", "true")) != "false"

	recaptchaMinScore, err := strconv.ParseFloat(getEnv("RECAPTCHA_MIN_SCORE", "0.5"), 64)
	if err != nil || recaptchaMinScore <= 0 || recaptchaMinScore > 1 {
		recaptchaMinScore = 0.5
	}

	return &Config{
		Port:                   getEnv("PORT", "8080"),
		AppEnv:                 getEnv("APP_ENV", "development"),
		CORSOrigins:            origins,
		JWTSecret:              getEnv("JWT_SECRET", "dev-only-secret-change-in-production-32chars"),
		JWTExpireHours:         expireHours,
		DatabaseURL:            strings.TrimSpace(os.Getenv("DATABASE_URL")),
		SupabaseURL:            strings.TrimRight(strings.TrimSpace(os.Getenv("SUPABASE_URL")), "/"),
		SupabaseServiceRoleKey: strings.TrimSpace(os.Getenv("SUPABASE_SERVICE_ROLE_KEY")),
		SupabaseStorageBucket:  getEnv("SUPABASE_STORAGE_BUCKET", "school-media"),
		PublicBaseURL:          strings.TrimRight(getEnv("PUBLIC_BASE_URL", "http://localhost:8080"), "/"),
		EnableSeed:             enableSeed,
		RecaptchaSecretKey:     strings.TrimSpace(os.Getenv("RECAPTCHA_SECRET_KEY")),
		RecaptchaMinScore:      recaptchaMinScore,
		TelegramBotToken:       strings.TrimSpace(os.Getenv("TELEGRAM_BOT_TOKEN")),
		TelegramChatID:         strings.TrimSpace(os.Getenv("TELEGRAM_CHAT_ID")),
		HealthNotifyKey:        strings.TrimSpace(os.Getenv("HEALTH_NOTIFY_KEY")),
	}
}

func getEnv(key, fallback string) string {
	if val := strings.TrimSpace(os.Getenv(key)); val != "" {
		return val
	}
	return fallback
}
