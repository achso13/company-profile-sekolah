package database

import (
	"log"
	"time"

	"github.com/glebarez/sqlite"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"

	"school-company-profile/backend/internal/config"
	"school-company-profile/backend/internal/models"
)

func Connect(cfg *config.Config) *gorm.DB {
	var db *gorm.DB
	var err error

	gormCfg := &gorm.Config{
		Logger: logger.Default.LogMode(logger.Warn),
	}

	if cfg.DatabaseURL != "" {
		log.Println("[DB] Connecting to PostgreSQL (Supabase)...")
		db, err = gorm.Open(postgres.New(postgres.Config{
			DSN:                  cfg.DatabaseURL,
			PreferSimpleProtocol: true, // Compatible with Supabase Transaction Pooler (port 6543)
		}), gormCfg)
		if err != nil {
			log.Fatalf("[DB] Failed to connect to PostgreSQL: %v", err)
		}

		sqlDB, err := db.DB()
		if err == nil {
			sqlDB.SetMaxIdleConns(5)
			sqlDB.SetMaxOpenConns(15)
			sqlDB.SetConnMaxLifetime(30 * time.Minute)
		}
	} else {
		log.Println("[DB] DATABASE_URL kosong — memakai local SQLite fallback (local.db) untuk dev lokal.")
		db, err = gorm.Open(sqlite.Open("local.db"), gormCfg)
		if err != nil {
			log.Fatalf("[DB] Failed to open local SQLite: %v", err)
		}
	}

	if err := db.AutoMigrate(
		&models.User{},
		&models.SchoolSetting{},
		&models.HeroSlider{},
		&models.OrgMember{},
		&models.NewsPost{},
		&models.Announcement{},
		&models.Achievement{},
		&models.Extracurricular{},
		&models.GalleryItem{},
		&models.Facility{},
		&models.PPDBInfo{},
		&models.ContactMessage{},
	); err != nil {
		log.Fatalf("[DB] AutoMigrate failed: %v", err)
	}

	log.Println("[DB] Migration completed successfully.")
	return db
}
