package models

import (
	"database/sql/driver"
	"encoding/json"
	"fmt"
	"time"
)

// --- Portable JSON field types (compatible with PostgreSQL & SQLite) ---

type StringList []string

func (s StringList) Value() (driver.Value, error) {
	if s == nil {
		return "[]", nil
	}
	b, err := json.Marshal(s)
	return string(b), err
}

func (s *StringList) Scan(value interface{}) error {
	if value == nil {
		*s = StringList{}
		return nil
	}
	var bytes []byte
	switch v := value.(type) {
	case string:
		bytes = []byte(v)
	case []byte:
		bytes = v
	default:
		return fmt.Errorf("failed to scan StringList: %T", value)
	}
	if len(bytes) == 0 {
		*s = StringList{}
		return nil
	}
	return json.Unmarshal(bytes, s)
}

type PPDBTimelineItem struct {
	Step        string `json:"step"`
	DateRange   string `json:"date_range"`
	Description string `json:"description"`
}

type PPDBTimelines []PPDBTimelineItem

func (p PPDBTimelines) Value() (driver.Value, error) {
	if p == nil {
		return "[]", nil
	}
	b, err := json.Marshal(p)
	return string(b), err
}

func (p *PPDBTimelines) Scan(value interface{}) error {
	if value == nil {
		*p = PPDBTimelines{}
		return nil
	}
	var bytes []byte
	switch v := value.(type) {
	case string:
		bytes = []byte(v)
	case []byte:
		bytes = v
	default:
		return fmt.Errorf("failed to scan PPDBTimelines: %T", value)
	}
	if len(bytes) == 0 {
		*p = PPDBTimelines{}
		return nil
	}
	return json.Unmarshal(bytes, p)
}

type PPDBPathItem struct {
	Name        string `json:"name"`
	Quota       string `json:"quota"`
	Description string `json:"description"`
}

type PPDBPaths []PPDBPathItem

func (p PPDBPaths) Value() (driver.Value, error) {
	if p == nil {
		return "[]", nil
	}
	b, err := json.Marshal(p)
	return string(b), err
}

func (p *PPDBPaths) Scan(value interface{}) error {
	if value == nil {
		*p = PPDBPaths{}
		return nil
	}
	var bytes []byte
	switch v := value.(type) {
	case string:
		bytes = []byte(v)
	case []byte:
		bytes = v
	default:
		return fmt.Errorf("failed to scan PPDBPaths: %T", value)
	}
	if len(bytes) == 0 {
		*p = PPDBPaths{}
		return nil
	}
	return json.Unmarshal(bytes, p)
}

type PPDBFaqItem struct {
	Question string `json:"question"`
	Answer   string `json:"answer"`
}

type PPDBFaqs []PPDBFaqItem

func (p PPDBFaqs) Value() (driver.Value, error) {
	if p == nil {
		return "[]", nil
	}
	b, err := json.Marshal(p)
	return string(b), err
}

func (p *PPDBFaqs) Scan(value interface{}) error {
	if value == nil {
		*p = PPDBFaqs{}
		return nil
	}
	var bytes []byte
	switch v := value.(type) {
	case string:
		bytes = []byte(v)
	case []byte:
		bytes = v
	default:
		return fmt.Errorf("failed to scan PPDBFaqs: %T", value)
	}
	if len(bytes) == 0 {
		*p = PPDBFaqs{}
		return nil
	}
	return json.Unmarshal(bytes, p)
}

// --- Core Entities ---

type User struct {
	ID           uint      `gorm:"primaryKey" json:"id"`
	Name         string    `gorm:"size:120;not null" json:"name"`
	Email        string    `gorm:"size:160;uniqueIndex;not null" json:"email"`
	PasswordHash string    `gorm:"size:255;not null" json:"-"`
	Role         string    `gorm:"size:32;not null;default:editor" json:"role"` // super_admin | editor
	IsActive     bool      `gorm:"not null;default:true" json:"is_active"`
	AvatarURL    string    `gorm:"size:500" json:"avatar_url"`
	CreatedAt    time.Time `json:"created_at"`
	UpdatedAt    time.Time `json:"updated_at"`
}

type SchoolSetting struct {
	ID                uint       `gorm:"primaryKey" json:"id"`
	SchoolName        string     `gorm:"size:180;not null" json:"school_name"`
	ShortName         string     `gorm:"size:60" json:"short_name"`
	Tagline           string     `gorm:"size:255" json:"tagline"`
	LogoURL           string     `gorm:"size:500" json:"logo_url"`
	Accreditation     string     `gorm:"size:60" json:"accreditation"`
	FoundedYear       int        `json:"founded_year"`
	PrincipalName     string     `gorm:"size:140" json:"principal_name"`
	PrincipalTitle    string     `gorm:"size:140" json:"principal_title"`
	PrincipalPhotoURL string     `gorm:"size:500" json:"principal_photo_url"`
	PrincipalMessage  string     `gorm:"type:text" json:"principal_message"`
	AboutHistory      string     `gorm:"type:text" json:"about_history"`
	Vision            string     `gorm:"type:text" json:"vision"`
	Missions          StringList `gorm:"type:text" json:"missions"`
	CoreValues        StringList `gorm:"type:text" json:"core_values"`
	Address           string     `gorm:"type:text" json:"address"`
	Phone             string     `gorm:"size:60" json:"phone"`
	Whatsapp          string     `gorm:"size:60" json:"whatsapp"`
	Email             string     `gorm:"size:140" json:"email"`
	OperationalHours  string     `gorm:"size:160" json:"operational_hours"`
	MapsEmbedURL      string     `gorm:"type:text" json:"maps_embed_url"`
	InstagramURL      string     `gorm:"size:255" json:"instagram_url"`
	YoutubeURL        string     `gorm:"size:255" json:"youtube_url"`
	FacebookURL       string     `gorm:"size:255" json:"facebook_url"`
	TiktokURL         string     `gorm:"size:255" json:"tiktok_url"`
	StatsStudents     int        `json:"stats_students"`
	StatsTeachers     int        `json:"stats_teachers"`
	StatsAlumni       int        `json:"stats_alumni"`
	StatsAchievements int        `json:"stats_achievements"`
	UpdatedAt         time.Time  `json:"updated_at"`
}

type HeroSlider struct {
	ID                 uint      `gorm:"primaryKey" json:"id"`
	Badge              string    `gorm:"size:100" json:"badge"`
	Title              string    `gorm:"size:220;not null" json:"title"`
	Subtitle           string    `gorm:"type:text" json:"subtitle"`
	ImageURL           string    `gorm:"size:500;not null" json:"image_url"`
	CtaLabel           string    `gorm:"size:80" json:"cta_label"`
	CtaLink            string    `gorm:"size:255" json:"cta_link"`
	SecondaryCtaLabel  string    `gorm:"size:80" json:"secondary_cta_label"`
	SecondaryCtaLink   string    `gorm:"size:255" json:"secondary_cta_link"`
	SortOrder          int       `gorm:"default:0" json:"sort_order"`
	IsActive           bool      `gorm:"default:true" json:"is_active"`
	CreatedAt          time.Time `json:"created_at"`
	UpdatedAt          time.Time `json:"updated_at"`
}

type OrgMember struct {
	ID           uint      `gorm:"primaryKey" json:"id"`
	Name         string    `gorm:"size:150;not null" json:"name"`
	Position     string    `gorm:"size:150;not null" json:"position"`
	Division     string    `gorm:"size:100;not null" json:"division"`
	NIP          string    `gorm:"size:60" json:"nip"`
	Bio          string    `gorm:"type:text" json:"bio"`
	PhotoURL     string    `gorm:"size:500" json:"photo_url"`
	ParentID     *uint     `gorm:"index" json:"parent_id"`
	IsLeadership bool      `gorm:"default:false" json:"is_leadership"`
	SortOrder    int       `gorm:"default:0" json:"sort_order"`
	IsActive     bool      `gorm:"default:true" json:"is_active"`
	CreatedAt    time.Time `json:"created_at"`
	UpdatedAt    time.Time `json:"updated_at"`
}

type NewsPost struct {
	ID          uint       `gorm:"primaryKey" json:"id"`
	Title       string     `gorm:"size:255;not null" json:"title"`
	Slug        string     `gorm:"size:280;uniqueIndex;not null" json:"slug"`
	Excerpt     string     `gorm:"type:text" json:"excerpt"`
	Content     string     `gorm:"type:text;not null" json:"content"`
	CoverURL    string     `gorm:"size:500" json:"cover_url"`
	Category    string     `gorm:"size:80;not null;default:Berita Sekolah" json:"category"`
	Tags        StringList `gorm:"type:text" json:"tags"`
	Status      string     `gorm:"size:24;not null;default:draft;index" json:"status"` // draft | published
	IsFeatured  bool       `gorm:"default:false" json:"is_featured"`
	Views       int        `gorm:"default:0" json:"views"`
	AuthorID    uint       `json:"author_id"`
	AuthorName  string     `gorm:"size:120" json:"author_name"`
	PublishedAt *time.Time `json:"published_at"`
	CreatedAt   time.Time  `json:"created_at"`
	UpdatedAt   time.Time  `json:"updated_at"`
}

type Announcement struct {
	ID            uint       `gorm:"primaryKey" json:"id"`
	Title         string     `gorm:"size:255;not null" json:"title"`
	Type          string     `gorm:"size:32;not null;default:pengumuman;index" json:"type"` // pengumuman | agenda
	Summary       string     `gorm:"type:text" json:"summary"`
	Content       string     `gorm:"type:text" json:"content"`
	EventDate     *time.Time `json:"event_date"`
	EventEndDate  *time.Time `json:"event_end_date"`
	Location      string     `gorm:"size:200" json:"location"`
	AttachmentURL string     `gorm:"size:500" json:"attachment_url"`
	IsPinned      bool       `gorm:"default:false" json:"is_pinned"`
	Status        string     `gorm:"size:24;not null;default:published;index" json:"status"` // draft | published
	CreatedAt     time.Time  `json:"created_at"`
	UpdatedAt     time.Time  `json:"updated_at"`
}

type Achievement struct {
	ID          uint      `gorm:"primaryKey" json:"id"`
	Title       string    `gorm:"size:255;not null" json:"title"`
	StudentName string    `gorm:"size:200;not null" json:"student_name"`
	Category    string    `gorm:"size:80;not null" json:"category"` // Akademik, Sains & Teknologi, Olahraga, Seni & Budaya, Keagamaan
	Level       string    `gorm:"size:60;not null" json:"level"`    // Kabupaten/Kota, Provinsi, Nasional, Internasional
	Rank        string    `gorm:"size:80;not null" json:"rank"`     // Juara 1, Medali Emas, dll.
	Year        int       `gorm:"not null;index" json:"year"`
	Description string    `gorm:"type:text" json:"description"`
	ImageURL    string    `gorm:"size:500" json:"image_url"`
	IsFeatured  bool      `gorm:"default:false" json:"is_featured"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`
}

type Extracurricular struct {
	ID          uint      `gorm:"primaryKey" json:"id"`
	Name        string    `gorm:"size:160;not null" json:"name"`
	Category    string    `gorm:"size:80;not null" json:"category"`
	CoachName   string    `gorm:"size:140" json:"coach_name"`
	Schedule    string    `gorm:"size:160" json:"schedule"`
	Location    string    `gorm:"size:160" json:"location"`
	Description string    `gorm:"type:text" json:"description"`
	ImageURL    string    `gorm:"size:500" json:"image_url"`
	IsActive    bool      `gorm:"default:true" json:"is_active"`
	SortOrder   int       `gorm:"default:0" json:"sort_order"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`
}

type GalleryItem struct {
	ID          uint       `gorm:"primaryKey" json:"id"`
	Title       string     `gorm:"size:200;not null" json:"title"`
	Category    string     `gorm:"size:80;not null" json:"category"`
	Description string     `gorm:"type:text" json:"description"`
	ImageURL    string     `gorm:"size:500;not null" json:"image_url"`
	EventDate   *time.Time `json:"event_date"`
	IsFeatured  bool       `gorm:"default:false" json:"is_featured"`
	SortOrder   int        `gorm:"default:0" json:"sort_order"`
	CreatedAt   time.Time  `json:"created_at"`
	UpdatedAt   time.Time  `json:"updated_at"`
}

type Facility struct {
	ID          uint       `gorm:"primaryKey" json:"id"`
	Name        string     `gorm:"size:180;not null" json:"name"`
	Type        string     `gorm:"size:40;not null;default:fasilitas;index" json:"type"` // fasilitas | program_akademik
	Summary     string     `gorm:"type:text" json:"summary"`
	Description string     `gorm:"type:text" json:"description"`
	Highlights  StringList `gorm:"type:text" json:"highlights"`
	ImageURL    string     `gorm:"size:500" json:"image_url"`
	SortOrder   int        `gorm:"default:0" json:"sort_order"`
	IsActive    bool       `gorm:"default:true" json:"is_active"`
	CreatedAt   time.Time  `json:"created_at"`
	UpdatedAt   time.Time  `json:"updated_at"`
}

type PPDBInfo struct {
	ID              uint          `gorm:"primaryKey" json:"id"`
	AcademicYear    string        `gorm:"size:40;not null" json:"academic_year"`
	IsOpen          bool          `gorm:"default:true" json:"is_open"`
	HeroTitle       string        `gorm:"size:220" json:"hero_title"`
	HeroSubtitle    string        `gorm:"type:text" json:"hero_subtitle"`
	Quota           string        `gorm:"size:100" json:"quota"`
	RegistrationURL string        `gorm:"size:500" json:"registration_url"`
	WhatsappNumber  string        `gorm:"size:60" json:"whatsapp_number"`
	BrochureURL     string        `gorm:"size:500" json:"brochure_url"`
	Requirements    StringList    `gorm:"type:text" json:"requirements"`
	Timelines       PPDBTimelines `gorm:"type:text" json:"timelines"`
	Paths           PPDBPaths     `gorm:"type:text" json:"paths"`
	Faqs            PPDBFaqs      `gorm:"type:text" json:"faqs"`
	UpdatedAt       time.Time     `json:"updated_at"`
}

type ContactMessage struct {
	ID        uint      `gorm:"primaryKey" json:"id"`
	Name      string    `gorm:"size:140;not null" json:"name"`
	Email     string    `gorm:"size:160;not null" json:"email"`
	Phone     string    `gorm:"size:40" json:"phone"`
	Subject   string    `gorm:"size:200;not null" json:"subject"`
	Message   string    `gorm:"type:text;not null" json:"message"`
	Status    string    `gorm:"size:24;not null;default:unread;index" json:"status"` // unread | read | replied
	AdminNote string    `gorm:"type:text" json:"admin_note"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}
