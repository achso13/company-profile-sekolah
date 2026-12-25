package database

import (
	"log"
	"time"

	"golang.org/x/crypto/bcrypt"
	"gorm.io/gorm"

	"school-company-profile/backend/internal/models"
)

func SeedIfEmpty(db *gorm.DB) {
	seedUsers(db)
	seedSettings(db)
	seedSliders(db)
	seedOrgMembers(db)
	seedNews(db)
	seedAnnouncements(db)
	seedAchievements(db)
	seedExtracurriculars(db)
	seedGallery(db)
	seedFacilities(db)
	seedPPDB(db)
	seedMessages(db)
}

func seedUsers(db *gorm.DB) {
	var count int64
	db.Model(&models.User{}).Count(&count)
	if count > 0 {
		return
	}

	adminHash, _ := bcrypt.GenerateFromPassword([]byte("admin123"), bcrypt.DefaultCost)
	editorHash, _ := bcrypt.GenerateFromPassword([]byte("editor123"), bcrypt.DefaultCost)

	users := []models.User{
		{
			Name:         "Administrator Sekolah",
			Email:        "admin@smanusantara.sch.id",
			PasswordHash: string(adminHash),
			Role:         "super_admin",
			IsActive:     true,
		},
		{
			Name:         "Tim Humas & Redaksi",
			Email:        "editor@smanusantara.sch.id",
			PasswordHash: string(editorHash),
			Role:         "editor",
			IsActive:     true,
		},
	}
	db.Create(&users)
	log.Println("[SEED] Created default users: admin@smanusantara.sch.id / admin123 & editor@smanusantara.sch.id / editor123")
}

func seedSettings(db *gorm.DB) {
	var count int64
	db.Model(&models.SchoolSetting{}).Count(&count)
	if count > 0 {
		return
	}

	setting := models.SchoolSetting{
		SchoolName:        "SMA Nusantara Mandiri",
		ShortName:         "SMA Nusantara",
		Tagline:           "Unggul dalam Prestasi, Mulia dalam Karakter, Siap Menuju Masa Depan Global",
		LogoURL:           "",
		Accreditation:     "Akreditasi A (Unggul)",
		FoundedYear:       1988,
		PrincipalName:     "Dr. H. Ahmad Fauzi, M.Pd.",
		PrincipalTitle:    "Kepala Sekolah SMA Nusantara Mandiri",
		PrincipalPhotoURL: "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=800&q=80",
		PrincipalMessage: "Assalamu'alaikum warahmatullahi wabarakatuh dan salam sejahtera bagi kita semua.\n\nSelamat datang di portal resmi SMA Nusantara Mandiri. Selama lebih dari tiga dekade, kami berkomitmen membangun ekosistem pendidikan menengah atas yang memadukan keunggulan akademik, penguasaan teknologi, serta pembinaan akhlak dan kepemimpinan.\n\nKami percaya setiap peserta didik memiliki potensi unik. Melalui Kurikulum Merdeka yang adaptif, bimbingan pendidik profesional, dan lingkungan belajar modern, kami mendampingi siswa tumbuh menjadi generasi kritis, kolaboratif, dan berdaya saing nasional maupun internasional.",
		AboutHistory: "Didirikan pada tahun 1988, SMA Nusantara Mandiri berawal dari semangat para pendidik untuk menghadirkan sekolah menengah atas unggulan yang berorientasi pada kualitas riset, literasi, dan pembentukan karakter.\n\nKini, SMA Nusantara Mandiri telah meluluskan lebih dari 8.500 alumni yang tersebar di berbagai perguruan tinggi ternama dalam dan luar negeri, serta meraih predikat Akreditasi A (Unggul) secara berturut-turut dari BAN-S/M.",
		Vision: "Menjadi Sekolah Menengah Atas unggulan bertaraf nasional yang melahirkan insan cendekia, berakhlak mulia, berwawasan global, dan peduli lingkungan.",
		Missions: models.StringList{
			"Menyelenggarakan pembelajaran inovatif berbasis Kurikulum Merdeka yang menumbuhkan nalar kritis dan kreativitas.",
			"Membina karakter religius, disiplin, integritas, dan kepedulian sosial melalui budaya sekolah yang positif.",
			"Mengembangkan potensi akademik, riset ilmiah, seni, dan olahraga melalui pembinaan intensif dan ekstrakurikuler.",
			"Mengintegrasikan teknologi informasi dalam proses belajar mengajar dan tata kelola sekolah yang transparan.",
			"Menjalin kemitraan strategis dengan orang tua, alumni, perguruan tinggi, dan komunitas global.",
		},
		CoreValues: models.StringList{
			"Integritas & Akhlak Mulia",
			"Keunggulan Akademik & Riset",
			"Inovasi & Literasi Digital",
			"Kolaborasi & Kepemimpinan",
		},
		Address:          "Jl. Pendidikan Raya No. 45, Kebayoran Baru, Jakarta Selatan, DKI Jakarta 12160",
		Phone:            "(021) 720-4589",
		Whatsapp:         "6281234567890",
		Email:            "info@smanusantara.sch.id",
		OperationalHours: "Senin – Jumat: 07.00 – 15.30 WIB | Sabtu: 08.00 – 12.00 WIB",
		MapsEmbedURL:     "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3966.203978488022!2d106.7972683!3d-6.2368356!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e69f1404a4f30e7%3A0x1d1c0c9883a6d7c4!2sKebayoran%20Baru%2C%20South%20Jakarta%20City%2C%20Jakarta!5e0!3m2!1sen!2sid!4v1700000000000",
		InstagramURL:     "https://instagram.com/smanusantara",
		YoutubeURL:       "https://youtube.com/@smanusantara",
		FacebookURL:      "https://facebook.com/smanusantara",
		TiktokURL:        "https://tiktok.com/@smanusantara",
		StatsStudents:    1120,
		StatsTeachers:    78,
		StatsAlumni:      8500,
		StatsAchievements: 245,
	}
	db.Create(&setting)
}

func seedSliders(db *gorm.DB) {
	var count int64
	db.Model(&models.HeroSlider{}).Count(&count)
	if count > 0 {
		return
	}

	sliders := []models.HeroSlider{
		{
			Badge:             "Akreditasi A • Sekolah Penggerak",
			Title:             "Mencetak Generasi Cendekia, Berkarakter & Berdaya Saing Global",
			Subtitle:          "Lingkungan belajar modern dengan Kurikulum Merdeka, fasilitas laboratorium terpadu, dan pembinaan prestasi tingkat nasional hingga internasional.",
			ImageURL:          "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1600&q=85",
			CtaLabel:          "Info PPDB 2026/2027",
			CtaLink:           "/ppdb",
			SecondaryCtaLabel: "Profil Sekolah",
			SecondaryCtaLink:  "/tentang",
			SortOrder:         1,
			IsActive:          true,
		},
		{
			Badge:             "Inovasi & Riset Pelajar",
			Title:             "Ekosistem Sains, Teknologi, dan Literasi Modern",
			Subtitle:          "Didukung laboratorium STEM, perpustakaan digital, serta bimbingan olimpiade sains dan karya ilmiah remaja oleh mentor berpengalaman.",
			ImageURL:          "https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1600&q=85",
			CtaLabel:          "Fasilitas & Akademik",
			CtaLink:           "/fasilitas",
			SecondaryCtaLabel: "Lihat Prestasi",
			SecondaryCtaLink:  "/prestasi",
			SortOrder:         2,
			IsActive:          true,
		},
		{
			Badge:             "Ekstrakurikuler & Kepemimpinan",
			Title:             "Tumbuh Aktif Melalui 20+ Ekstrakurikuler Pilihan",
			Subtitle:          "Dari robotika, debat bahasa Inggris, paskibra, hingga seni dan olahraga—ruang berkarya bagi setiap bakat peserta didik.",
			ImageURL:          "https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=1600&q=85",
			CtaLabel:          "Jelajahi Ekskul",
			CtaLink:           "/ekstrakurikuler",
			SecondaryCtaLabel: "Galeri Kegiatan",
			SecondaryCtaLink:  "/galeri",
			SortOrder:         3,
			IsActive:          true,
		},
	}
	db.Create(&sliders)
}

func seedOrgMembers(db *gorm.DB) {
	var count int64
	db.Model(&models.OrgMember{}).Count(&count)
	if count > 0 {
		return
	}

	// Level 1: Kepala Sekolah
	kepsek := models.OrgMember{
		Name:         "Dr. H. Ahmad Fauzi, M.Pd.",
		Position:     "Kepala Sekolah",
		Division:     "Pimpinan",
		NIP:          "19720514 199802 1 001",
		Bio:          "Memimpin transformasi kurikulum dan penguatan budaya mutu akademik sejak 2021.",
		PhotoURL:     "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=500&q=80",
		IsLeadership: true,
		SortOrder:    1,
		IsActive:     true,
	}
	db.Create(&kepsek)

	// Level 2: Wakil Kepala Sekolah & Kepala TU (children of Kepala Sekolah)
	wakasekKur := models.OrgMember{
		Name:         "Dra. Siti Rahmawati, M.Si.",
		Position:     "Wakasek Bidang Kurikulum",
		Division:     "Pimpinan",
		NIP:          "19760821 200112 2 003",
		Bio:          "Mengkoordinasikan implementasi Kurikulum Merdeka, asesmen, dan program kelas unggulan.",
		PhotoURL:     "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=500&q=80",
		ParentID:     &kepsek.ID,
		IsLeadership: true,
		SortOrder:    1,
		IsActive:     true,
	}
	wakasekKes := models.OrgMember{
		Name:         "Budi Santoso, S.Pd., M.M.",
		Position:     "Wakasek Bidang Kesiswaan",
		Division:     "Pimpinan",
		NIP:          "19791103 200501 1 007",
		Bio:          "Membina OSIS, MPK, ekstrakurikuler, karakter, serta delegasi lomba siswa.",
		PhotoURL:     "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=500&q=80",
		ParentID:     &kepsek.ID,
		IsLeadership: true,
		SortOrder:    2,
		IsActive:     true,
	}
	wakasekSar := models.OrgMember{
		Name:         "Ir. Hendra Wijaya, M.T.",
		Position:     "Wakasek Sarana & Prasarana",
		Division:     "Pimpinan",
		NIP:          "19780412 200604 1 004",
		Bio:          "Mengelola fasilitas laboratorium, ruang belajar pintar, dan infrastruktur kampus.",
		PhotoURL:     "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=500&q=80",
		ParentID:     &kepsek.ID,
		IsLeadership: true,
		SortOrder:    3,
		IsActive:     true,
	}
	wakasekHum := models.OrgMember{
		Name:         "Nadia Kusuma, S.S., M.Hum.",
		Position:     "Wakasek Bidang Humas & Kerjasama",
		Division:     "Pimpinan",
		NIP:          "19830918 200902 2 005",
		Bio:          "Menghubungkan sekolah dengan orang tua, alumni, universitas, dan mitra industri.",
		PhotoURL:     "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=500&q=80",
		ParentID:     &kepsek.ID,
		IsLeadership: true,
		SortOrder:    4,
		IsActive:     true,
	}
	db.Create(&wakasekKur)
	db.Create(&wakasekKes)
	db.Create(&wakasekSar)
	db.Create(&wakasekHum)

	// Level 3: Koordinator / Unit in Org Chart
	koord := []models.OrgMember{
		{
			Name:         "Rizky Pratama, M.Pd.",
			Position:     "Koordinator Riset & Olimpiade",
			Division:     "Guru MIPA",
			NIP:          "19880210 201403 1 002",
			PhotoURL:     "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=500&q=80",
			ParentID:     &wakasekKur.ID,
			IsLeadership: true,
			SortOrder:    1,
			IsActive:     true,
		},
		{
			Name:         "Dewi Lestari, S.Psi., M.Pd.",
			Position:     "Koordinator Bimbingan Konseling",
			Division:     "Bimbingan Konseling",
			NIP:          "19850615 201101 2 008",
			PhotoURL:     "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=500&q=80",
			ParentID:     &wakasekKes.ID,
			IsLeadership: true,
			SortOrder:    2,
			IsActive:     true,
		},
		{
			Name:         "Agus Setiawan, S.Kom.",
			Position:     "Kepala Lab Komputer & IT",
			Division:     "Tata Usaha & IT",
			NIP:          "19870720 201502 1 001",
			PhotoURL:     "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=500&q=80",
			ParentID:     &wakasekSar.ID,
			IsLeadership: true,
			SortOrder:    3,
			IsActive:     true,
		},
	}
	db.Create(&koord)

	// Directory Staff & Teachers (non-leadership cards)
	staff := []models.OrgMember{
		{
			Name:         "Drs. Bambang Suryono",
			Position:     "Guru Matematika Lanjut",
			Division:     "Guru MIPA",
			NIP:          "19740112 200003 1 003",
			Bio:          "Pembina Tim Olimpiade Matematika Nasional selama 12 tahun.",
			PhotoURL:     "https://images.unsplash.com/photo-1556157382-97eda2d62296?auto=format&fit=crop&w=500&q=80",
			IsLeadership: false,
			SortOrder:    10,
			IsActive:     true,
		},
		{
			Name:         "Ratna Puspitasari, S.Pd.",
			Position:     "Guru Bahasa Inggris & Debat",
			Division:     "Guru Bahasa & Seni",
			NIP:          "19890324 201504 2 004",
			Bio:          "Pembina English Debating Club dan program pertukaran pelajar.",
			PhotoURL:     "https://images.unsplash.com/photo-1598550874175-4d0ef436c909?auto=format&fit=crop&w=500&q=80",
			IsLeadership: false,
			SortOrder:    11,
			IsActive:     true,
		},
		{
			Name:         "Fajar Nugroho, S.E., M.Pd.",
			Position:     "Guru Ekonomi & Kewirausahaan",
			Division:     "Guru IPS",
			NIP:          "19861005 201212 1 002",
			Bio:          "Mentor proyek kewirausahaan sosial dan literasi finansial pelajar.",
			PhotoURL:     "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=500&q=80",
			IsLeadership: false,
			SortOrder:    12,
			IsActive:     true,
		},
		{
			Name:         "Sinta Wulandari, S.Pd.",
			Position:     "Guru Fisika & Pembina Robotika",
			Division:     "Guru MIPA",
			NIP:          "19910519 201708 2 001",
			Bio:          "Fokus pada pembelajaran STEM eksperimental dan kompetisi robotika.",
			PhotoURL:     "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=500&q=80",
			IsLeadership: false,
			SortOrder:    13,
			IsActive:     true,
		},
		{
			Name:         "H. Yusuf Hidayat, S.Ag., M.Pd.I.",
			Position:     "Guru Pendidikan Agama & Karakter",
			Division:     "Guru Agama & PPKn",
			NIP:          "19770909 200501 1 006",
			Bio:          "Pembina kerohanian siswa dan program pembiasaan karakter harian.",
			PhotoURL:     "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=500&q=80",
			IsLeadership: false,
			SortOrder:    14,
			IsActive:     true,
		},
		{
			Name:         "Lina Marlina, S.A.P.",
			Position:     "Kepala Tata Usaha",
			Division:     "Tata Usaha & IT",
			NIP:          "19820417 200801 2 009",
			Bio:          "Bertanggung jawab atas layanan administrasi akademik, kearsipan, dan data dapodik.",
			PhotoURL:     "https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=500&q=80",
			IsLeadership: false,
			SortOrder:    15,
			IsActive:     true,
		},
	}
	db.Create(&staff)
}

func seedNews(db *gorm.DB) {
	var count int64
	db.Model(&models.NewsPost{}).Count(&count)
	if count > 0 {
		return
	}

	now := time.Now()
	d1 := now.AddDate(0, 0, -2)
	d2 := now.AddDate(0, 0, -6)
	d3 := now.AddDate(0, 0, -12)
	d4 := now.AddDate(0, 0, -18)

	posts := []models.NewsPost{
		{
			Title:      "Tim Riset SMA Nusantara Raih Medali Emas Olimpiade Sains Nasional 2026",
			Slug:       "tim-riset-sma-nusantara-raih-medali-emas-osn-2026",
			Excerpt:    "Tiga siswa kelas XI berhasil membawa pulang medali emas pada ajang Olimpiade Sains Nasional bidang Fisika dan Informatika setelah bersaing dengan ratusan finalis se-Indonesia.",
			Content:    "<p>Prestasi membanggakan kembali ditorehkan oleh peserta didik <strong>SMA Nusantara Mandiri</strong>. Pada puncak penyelenggaraan Olimpiade Sains Nasional (OSN) 2026, delegasi sekolah berhasil meraih <strong>1 Medali Emas bidang Informatika</strong> dan <strong>1 Medali Perak bidang Fisika</strong>.</p><h3>Persiapan Intensif Berbasis Riset</h3><p>Keberhasilan ini merupakan buah dari program pembinaan klub olimpiade rutin yang didampingi langsung oleh guru pembina dan alumni peraih medali. Selama enam bulan terakhir, para siswa mengikuti simulasi praktikum, bedah soal tingkat lanjut, serta pelatihan manajemen waktu.</p><blockquote>\"Kami tidak hanya melatih penguasaan rumus, tetapi juga ketangguhan mental dan rasa ingin tahu ilmiah siswa,\" ujar Dr. H. Ahmad Fauzi, M.Pd., Kepala SMA Nusantara Mandiri.</blockquote><p>Sekolah memberikan apresiasi berupa beasiswa prestasi akademik penuh bagi para pemenang sekaligus memotivasi seluruh siswa untuk berani berkompetisi di kancah nasional maupun internasional.</p>",
			CoverURL:   "https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=1200&q=80",
			Category:   "Prestasi",
			Tags:       models.StringList{"OSN", "Sains", "Medali Emas", "Akademik"},
			Status:     "published",
			IsFeatured: true,
			Views:      342,
			AuthorID:   1,
			AuthorName: "Tim Humas & Redaksi",
			PublishedAt: &d1,
		},
		{
			Title:      "Penerimaan Peserta Didik Baru (PPDB) Tahun Ajaran 2026/2027 Resmi Dibuka",
			Slug:       "ppdb-tahun-ajaran-2026-2027-resmi-dibuka",
			Excerpt:    "SMA Nusantara Mandiri membuka pendaftaran siswa baru melalui jalur Prestasi, Akademik, dan Afirmasi dengan kuota 360 kursi untuk 10 rombongan belajar.",
			Content:    "<p>SMA Nusantara Mandiri dengan bangga mengumumkan pembukaan <strong>Penerimaan Peserta Didik Baru (PPDB) Tahun Ajaran 2026/2027</strong>. Tahun ini sekolah menyediakan kuota sebanyak 360 peserta didik baru yang terbagi ke dalam 10 rombongan belajar.</p><h3>Jalur Pendaftaran yang Tersedia</h3><ul><li><strong>Jalur Prestasi Akademik & Non-Akademik (30%)</strong>: Diperuntukkan bagi calon siswa dengan prestasi lomba minimal tingkat kota/kabupaten atau nilai rapor unggul.</li><li><strong>Jalur Tes Potensi Akademik (50%)</strong>: Seleksi berbasis literasi, numerasi, dan wawancara minat bakat.</li><li><strong>Jalur Afirmasi & Beasiswa (20%)</strong>: Kesempatan khusus bagi siswa berprestasi dari keluarga prasejahtera.</li></ul><p>Calon orang tua dan siswa dapat mengakses informasi syarat, jadwal lengkap, serta mengunduh brosur resmi melalui halaman <strong>PPDB</strong> pada website ini.</p>",
			CoverURL:   "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1200&q=80",
			Category:   "PPDB",
			Tags:       models.StringList{"PPDB", "Pendaftaran", "Beasiswa"},
			Status:     "published",
			IsFeatured: false,
			Views:      518,
			AuthorID:   1,
			AuthorName: "Administrator Sekolah",
			PublishedAt: &d2,
		},
		{
			Title:      "Peresmian Smart Library & Creative Learning Hub SMA Nusantara",
			Slug:       "peresmian-smart-library-creative-learning-hub",
			Excerpt:    "Fasilitas perpustakaan modern berkonsep co-working space dengan koleksi 18.000 judul buku cetak dan akses jurnal digital resmi mulai beroperasi.",
			Content:    "<p>Sebagai bagian dari komitmen penguatan budaya literasi, SMA Nusantara Mandiri meresmikan <strong>Smart Library & Creative Learning Hub</strong> di lantai dua Gedung Utama.</p><p>Ruangan ini dirancang dengan pencahayaan alami yang nyaman, ruang diskusi kedap suara, pojok podcast pelajar, serta terminal akses e-book dan jurnal ilmiah yang dapat digunakan seluruh siswa dengan kartu pelajar digital.</p><p>Kehadiran ruang belajar kolaboratif ini diharapkan memperkaya implementasi Projek Penguatan Profil Pelajar Pancasila (P5) dan riset mandiri siswa.</p>",
			CoverURL:   "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=1200&q=80",
			Category:   "Fasilitas",
			Tags:       models.StringList{"Perpustakaan", "Literasi", "Kampus"},
			Status:     "published",
			IsFeatured: false,
			Views:      214,
			AuthorID:   2,
			AuthorName: "Tim Humas & Redaksi",
			PublishedAt: &d3,
		},
		{
			Title:      "Expo Kewirausahaan & Pentas Seni Nusantara 2026 Berlangsung Meriah",
			Slug:       "expo-kewirausahaan-pentas-seni-nusantara-2026",
			Excerpt:    "Lebih dari 30 stan karya inovasi siswa, pameran seni rupa, dan pertunjukan budaya ditampilkan dalam rangkaian P5 bertema Kearifan Lokal.",
			Content:    "<p>Halaman utama SMA Nusantara Mandiri dipenuhi semangat kreativitas saat penyelenggaraan <strong>Expo Kewirausahaan & Pentas Seni Nusantara 2026</strong>. Kegiatan tahunan ini menjadi puncak gelar karya Projek Penguatan Profil Pelajar Pancasila (P5).</p><p>Para siswa kelas X dan XI memamerkan produk ramah lingkungan, kuliner khas daerah yang dikemas modern, hingga aplikasi digital karya klub pemrograman. Acara ditutup dengan kolaborasi tari tradisional dan paduan suara sekolah yang mendapat sambutan hangat dari orang tua dan tamu undangan.</p>",
			CoverURL:   "https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=1200&q=80",
			Category:   "Kegiatan",
			Tags:       models.StringList{"P5", "Pentas Seni", "Kewirausahaan"},
			Status:     "published",
			IsFeatured: false,
			Views:      189,
			AuthorID:   2,
			AuthorName: "Tim Humas & Redaksi",
			PublishedAt: &d4,
		},
	}
	db.Create(&posts)
}

func seedAnnouncements(db *gorm.DB) {
	var count int64
	db.Model(&models.Announcement{}).Count(&count)
	if count > 0 {
		return
	}

	now := time.Now()
	ev1 := now.AddDate(0, 0, 5)
	ev2 := now.AddDate(0, 0, 14)
	ev3 := now.AddDate(0, 0, 21)
	ev4 := now.AddDate(0, 0, 30)

	items := []models.Announcement{
		{
			Title:     "Jadwal Pengambilan Rapor Semester Ganjil & Konsultasi Wali Kelas",
			Type:      "pengumuman",
			Summary:   "Pengambilan rapor dilakukan oleh orang tua/wali murid sesuai jadwal sesi per tingkat kelas.",
			Content:   "Diberitahukan kepada seluruh orang tua/wali murid kelas X, XI, dan XII bahwa pengambilan rapor hasil belajar Semester Ganjil akan dilaksanakan secara langsung di ruang kelas masing-masing mulai pukul 08.00 s.d. 12.00 WIB. Mohon hadir tepat waktu untuk sesi konsultasi perkembangan belajar bersama wali kelas.",
			EventDate: &ev1,
			Location:  "Ruang Kelas Masing-Masing, SMA Nusantara Mandiri",
			IsPinned:  true,
			Status:    "published",
		},
		{
			Title:     "Open House & Campus Tour Calon Siswa PPDB 2026/2027",
			Type:      "agenda",
			Summary:   "Kesempatan mengenal lingkungan sekolah, mencoba kelas demo STEM, dan berkonsultasi langsung dengan panitia PPDB.",
			Content:   "SMA Nusantara Mandiri mengundang calon siswa SMP/MTs kelas IX beserta orang tua untuk menghadiri Open House & Campus Tour. Rangkaian acara meliputi tur fasilitas laboratorium, pameran ekstrakurikuler, serta sesi tanya jawab jalur beasiswa PPDB.",
			EventDate: &ev2,
			Location:  "Auditorium Utama & Kampus SMA Nusantara",
			IsPinned:  true,
			Status:    "published",
		},
		{
			Title:     "Try Out SNBT & Seminar Pemilihan Jurusan PTN bagi Kelas XII",
			Type:      "agenda",
			Summary:   "Simulasi UTBK-SNBT berbasis komputer bersama konselor pendidikan dan alumni PTN.",
			Content:   "Seluruh siswa kelas XII wajib mengikuti Try Out SNBT seri ke-3 yang akan dilanjutkan dengan seminar strategi pemilihan program studi dan sesi sharing bersama alumni dari UI, ITB, UGM, dan ITS.",
			EventDate: &ev3,
			Location:  "Lab Komputer 1–3 & Aula Serbaguna",
			IsPinned:  false,
			Status:    "published",
		},
		{
			Title:     "Edaran Tata Tertib Penggunaan Perangkat Digital di Lingkungan Sekolah",
			Type:      "pengumuman",
			Summary:   "Pembaruan pedoman pemanfaatan laptop dan ponsel pintar untuk mendukung pembelajaran yang fokus dan sehat.",
			Content:   "Dalam rangka meningkatkan konsentrasi belajar di kelas, seluruh peserta didik diharapkan menyimpan ponsel di loker kelas selama jam pelajaran berlangsung kecuali atas instruksi guru mata pelajaran untuk kebutuhan pembelajaran digital.",
			EventDate: &ev4,
			Location:  "Seluruh Lingkungan Sekolah",
			IsPinned:  false,
			Status:    "published",
		},
	}
	db.Create(&items)
}

func seedAchievements(db *gorm.DB) {
	var count int64
	db.Model(&models.Achievement{}).Count(&count)
	if count > 0 {
		return
	}

	items := []models.Achievement{
		{
			Title:       "Olimpiade Sains Nasional (OSN) Bidang Informatika",
			StudentName: "Farhan Ramadhan (XI MIPA 1)",
			Category:    "Sains & Teknologi",
			Level:       "Nasional",
			Rank:        "Medali Emas",
			Year:        2026,
			Description: "Meraih peringkat tertinggi nasional pada kategori pemrograman kompetitif tingkat SMA.",
			ImageURL:    "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=900&q=80",
			IsFeatured:  true,
		},
		{
			Title:       "ASEAN Youth Robotics Championship",
			StudentName: "Tim Nusantara Bot (Alya, Rafi, Dimas)",
			Category:    "Sains & Teknologi",
			Level:       "Internasional",
			Rank:        "Juara 2",
			Year:        2026,
			Description: "Mengembangkan prototipe robot pemilah sampah pintar berbasis sensor AI.",
			ImageURL:    "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=900&q=80",
			IsFeatured:  true,
		},
		{
			Title:       "National Schools Debating Championship (NSDC)",
			StudentName: "Clarissa Putri & Tim Debat Bahasa Inggris",
			Category:    "Akademik",
			Level:       "Nasional",
			Rank:        "Best Speaker & Juara 1",
			Year:        2025,
			Description: "Menjadi delegasi terbaik DKI Jakarta dan meraih gelar Best Speaker nasional.",
			ImageURL:    "https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=900&q=80",
			IsFeatured:  true,
		},
		{
			Title:       "Festival dan Lomba Seni Siswa Nasional (FLS2N) — Paduan Suara",
			StudentName: "Gita Nusantara Choir",
			Category:    "Seni & Budaya",
			Level:       "Provinsi",
			Rank:        "Juara 1",
			Year:        2025,
			Description: "Membawakan aransemen lagu daerah Nusantara dengan harmonisasi vokal memukau.",
			ImageURL:    "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=900&q=80",
			IsFeatured:  false,
		},
		{
			Title:       "Kejuaraan Bola Basket Pelajar DBL Regional",
			StudentName: "Tim Basket Putra SMA Nusantara",
			Category:    "Olahraga",
			Level:       "Provinsi",
			Rank:        "Juara 1",
			Year:        2025,
			Description: "Menutup musim kompetisi dengan rekor tak terkalahkan dan penghargaan Sportivitas Terbaik.",
			ImageURL:    "https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=900&q=80",
			IsFeatured:  false,
		},
		{
			Title:       "Musabaqah Tilawatil Qur'an (MTQ) Pelajar Tingkat Kota",
			StudentName: "Muhammad Zaki Al-Hafidz (XII IPS 2)",
			Category:    "Keagamaan",
			Level:       "Kabupaten/Kota",
			Rank:        "Juara 1",
			Year:        2026,
			Description: "Meraih nilai tertinggi cabang Musabaqah Hifdzil Qur'an 10 Juz tingkat pelajar SMA.",
			ImageURL:    "https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?auto=format&fit=crop&w=900&q=80",
			IsFeatured:  false,
		},
	}
	db.Create(&items)
}

func seedExtracurriculars(db *gorm.DB) {
	var count int64
	db.Model(&models.Extracurricular{}).Count(&count)
	if count > 0 {
		return
	}

	items := []models.Extracurricular{
		{
			Name:        "Klub Robotika & Pemrograman (Nusantara Tech)",
			Category:    "Sains & Teknologi",
			CoachName:   "Sinta Wulandari, S.Pd.",
			Schedule:    "Rabu & Jumat, 15.30 – 17.30 WIB",
			Location:    "Laboratorium Komputer & Makerspace",
			Description: "Mempelajari mikrokontroler, IoT, pemrograman Python/C++, dan persiapan kompetisi robotika nasional.",
			ImageURL:    "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=900&q=80",
			IsActive:    true,
			SortOrder:   1,
		},
		{
			Name:        "English Debating & Model United Nations",
			Category:    "Akademik & Bahasa",
			CoachName:   "Ratna Puspitasari, S.Pd.",
			Schedule:    "Selasa & Kamis, 15.30 – 17.00 WIB",
			Location:    "Ruang Bahasa & Smart Library",
			Description: "Melatih kemampuan berpikir kritis, public speaking bahasa Inggris, diplomasi, dan debat parlementer.",
			ImageURL:    "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=900&q=80",
			IsActive:    true,
			SortOrder:   2,
		},
		{
			Name:        "Karya Ilmiah Remaja (KIR)",
			Category:    "Sains & Teknologi",
			CoachName:   "Rizky Pratama, M.Pd.",
			Schedule:    "Kamis, 15.30 – 17.30 WIB",
			Location:    "Laboratorium IPA Terpadu",
			Description: "Wadah penelitian ilmiah pelajar di bidang bioteknologi, energi terbarukan, dan sosial humaniora.",
			ImageURL:    "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&w=900&q=80",
			IsActive:    true,
			SortOrder:   3,
		},
		{
			Name:        "Paskibra & Pramuka Penegak",
			Category:    "Kepemimpinan",
			CoachName:   "Budi Santoso, S.Pd., M.M.",
			Schedule:    "Sabtu, 08.00 – 11.30 WIB",
			Location:    "Lapangan Upacara Utama",
			Description: "Membentuk kedisiplinan, kepemimpinan, ketangkasan baris-berbaris, dan jiwa kebangsaan.",
			ImageURL:    "https://images.unsplash.com/photo-1529390079861-591de354faf5?auto=format&fit=crop&w=900&q=80",
			IsActive:    true,
			SortOrder:   4,
		},
		{
			Name:        "Basket & Futsal SMA Nusantara",
			Category:    "Olahraga",
			CoachName:   "Coach Dimas Prakoso",
			Schedule:    "Senin, Rabu & Sabtu, 16.00 – 18.00 WIB",
			Location:    "GOR Indoor & Lapangan Basket",
			Description: "Pembinaan fisik, taktik permainan tim, dan keikutsertaan rutin pada liga pelajar regional.",
			ImageURL:    "https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=900&q=80",
			IsActive:    true,
			SortOrder:   5,
		},
		{
			Name:        "Paduan Suara & Seni Tari Tradisional",
			Category:    "Seni & Budaya",
			CoachName:   "Nadia Kusuma, M.Hum.",
			Schedule:    "Jumat, 15.00 – 17.00 WIB",
			Location:    "Studio Seni & Auditorium",
			Description: "Mengasah musikalitas, olah vokal, dan pelestarian seni tari Nusantara untuk pementasan & festival.",
			ImageURL:    "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=900&q=80",
			IsActive:    true,
			SortOrder:   6,
		},
	}
	db.Create(&items)
}

func seedGallery(db *gorm.DB) {
	var count int64
	db.Model(&models.GalleryItem{}).Count(&count)
	if count > 0 {
		return
	}

	d1 := time.Now().AddDate(0, -1, 0)
	d2 := time.Now().AddDate(0, -2, 0)

	items := []models.GalleryItem{
		{
			Title:       "Upacara Bendera & Pengukuhan Pengurus OSIS",
			Category:    "Kegiatan Sekolah",
			Description: "Suasana khidmat upacara pelantikan pengurus OSIS/MPK masa bakti 2026/2027.",
			ImageURL:    "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1000&q=80",
			EventDate:   &d1,
			IsFeatured:  true,
			SortOrder:   1,
		},
		{
			Title:       "Praktikum Kimia & Bioteknologi di Lab Terpadu",
			Category:    "Akademik",
			Description: "Siswa kelas XI melakukan uji eksperimen kualitas air dalam proyek STEM.",
			ImageURL:    "https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=1000&q=80",
			EventDate:   &d1,
			IsFeatured:  true,
			SortOrder:   2,
		},
		{
			Title:       "Diskusi Kelompok di Smart Library",
			Category:    "Fasilitas",
			Description: "Kolaborasi riset siswa memanfaatkan koleksi buku dan ruang baca modern.",
			ImageURL:    "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=1000&q=80",
			EventDate:   &d1,
			IsFeatured:  true,
			SortOrder:   3,
		},
		{
			Title:       "Wisuda & Pelepasan Angkatan ke-35",
			Category:    "Kegiatan Sekolah",
			Description: "Momen haru dan bangga pelepasan lulusan yang 92% diterima di perguruan tinggi favorit.",
			ImageURL:    "https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=1000&q=80",
			EventDate:   &d2,
			IsFeatured:  true,
			SortOrder:   4,
		},
		{
			Title:       "Workshop Robotika & Coding Pelajar",
			Category:    "Ekstrakurikuler",
			Description: "Pelatihan perakitan robot otonom bersama praktisi teknologi.",
			ImageURL:    "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1000&q=80",
			EventDate:   &d2,
			IsFeatured:  false,
			SortOrder:   5,
		},
		{
			Title:       "Pertandingan Final Basket Antar-SMA",
			Category:    "Olahraga",
			Description: "Dukungan meriah suporter SMA Nusantara pada laga final kejuaraan pelajar.",
			ImageURL:    "https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=1000&q=80",
			EventDate:   &d2,
			IsFeatured:  false,
			SortOrder:   6,
		},
	}
	db.Create(&items)
}

func seedFacilities(db *gorm.DB) {
	var count int64
	db.Model(&models.Facility{}).Count(&count)
	if count > 0 {
		return
	}

	items := []models.Facility{
		// Program Akademik
		{
			Name:        "Kurikulum Merdeka & Peminatan Fleksibel",
			Type:        "program_akademik",
			Summary:     "Pembelajaran terdiferensiasi dengan pemilihan mata pelajaran pilihan sesuai minat karier & jurusan kuliah.",
			Description: "Siswa kelas XI dan XII dapat merancang kombinasi mata pelajaran pilihan (STEM/MIPA, Ekonomi & Bisnis, Ilmu Sosial, hingga Bahasa & Seni) dengan pendampingan wali kelas dan konselor karier.",
			Highlights:  models.StringList{"Asesmen diagnostik minat bakat", "Projek Penguatan Profil Pelajar Pancasila (P5)", "Konseling studi lanjut & persiapan SNBT"},
			ImageURL:    "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1000&q=80",
			SortOrder:   1,
			IsActive:    true,
		},
		{
			Name:        "Program Kelas Riset & Olimpiade (STEM)",
			Type:        "program_akademik",
			Summary:     "Pembinaan terstruktur untuk riset ilmiah pelajar, olimpiade sains (OSN), dan inovasi teknologi.",
			Description: "Ditujukan bagi siswa dengan minat kuat pada penelitian dan kompetisi akademik. Siswa mendapatkan jadwal klinik soal, bimbingan karya tulis ilmiah, dan akses penuh laboratorium.",
			Highlights:  models.StringList{"Pembinaan OSN 9 bidang studi", "Mentoring peneliti & alumni PTN", "Publikasi majalah ilmiah siswa"},
			ImageURL:    "https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=1000&q=80",
			SortOrder:   2,
			IsActive:    true,
		},
		{
			Name:        "Program Literasi Bahasa Asing & Global Exposure",
			Type:        "program_akademik",
			Summary:     "Penguatan kompetensi Bahasa Inggris aktif (IELTS/TOEFL preparation) serta jejaring internasional.",
			Description: "Membekali siswa kemampuan komunikasi global melalui English Day, kelas percakapan intensif, serta kesempatan mengikuti konferensi pelajar internasional.",
			Highlights:  models.StringList{"Persiapan sertifikasi IELTS/TOEFL", "Sister school & pertukaran budaya", "Model United Nations (MUN) training"},
			ImageURL:    "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1000&q=80",
			SortOrder:   3,
			IsActive:    true,
		},
		// Fasilitas Kampus
		{
			Name:        "Laboratorium Sains Terpadu (Fisika, Kimia, Biologi)",
			Type:        "fasilitas",
			Summary:     "Tiga laboratorium terpisah berstandar nasional lengkap dengan peralatan praktikum modern dan standar K3.",
			Description: "Menunjang eksperimen ilmiah siswa dengan mikroskop digital, sensor ukur fisika, lemari asam standar keselamatan, dan ruang preparasi khusus.",
			Highlights:  models.StringList{"Kapasitas 36 siswa per lab", "Peralatan eksperimen modern", "Standar keselamatan laboratorium lengkap"},
			ImageURL:    "https://images.unsplash.com/photo-1582719471384-894fbb16e074?auto=format&fit=crop&w=1000&q=80",
			SortOrder:   4,
			IsActive:    true,
		},
		{
			Name:        "Smart Library & Creative Learning Hub",
			Type:        "fasilitas",
			Summary:     "Perpustakaan digital & fisik ber-AC dengan 18.000+ koleksi buku, ruang diskusi, dan akses e-journal.",
			Description: "Dirancang menyerupai perpustakaan universitas modern untuk menumbuhkan kenyamanan membaca, diskusi kelompok, dan pengerjaan tugas berbasis proyek.",
			Highlights:  models.StringList{"18.000+ buku fisik & e-book", "Ruang diskusi & pojok podcast", "Wi-Fi fiber berkecepatan tinggi"},
			ImageURL:    "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=1000&q=80",
			SortOrder:   5,
			IsActive:    true,
		},
		{
			Name:        "Laboratorium Komputer, Multimedia & Makerspace",
			Type:        "fasilitas",
			Summary:     "Tiga ruang lab komputer berspesifikasi tinggi untuk pemrograman, desain grafis, CBT, dan robotika.",
			Description: "Dilengkapi 120 unit komputer modern, koneksi internet terkelola, printer 3D untuk prototyping robotika, serta ruang produksi konten multimedia.",
			Highlights:  models.StringList{"120 workstation modern", "3D Printer & kit robotika", "Siap ujian berbasis komputer (CBT)"},
			ImageURL:    "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1000&q=80",
			SortOrder:   6,
			IsActive:    true,
		},
		{
			Name:        "GOR Indoor, Lapangan Olahraga & Masjid Sekolah",
			Type:        "fasilitas",
			Summary:     "Sarana pembinaan jasmani dan rohani terpadu yang nyaman di dalam kawasan kampus hijau.",
			Description: "Mencakup gelanggang olahraga indoor untuk basket, bulu tangkis, dan futsal, serta masjid kampus berkapasitas 700 jamaah untuk pembinaan karakter spiritual.",
			Highlights:  models.StringList{"Lapangan basket & futsal standar", "Masjid kampus dua lantai", "Kantin sehat & taman belajar hijau"},
			ImageURL:    "https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1000&q=80",
			SortOrder:   7,
			IsActive:    true,
		},
	}
	db.Create(&items)
}

func seedPPDB(db *gorm.DB) {
	var count int64
	db.Model(&models.PPDBInfo{}).Count(&count)
	if count > 0 {
		return
	}

	ppdb := models.PPDBInfo{
		AcademicYear:    "2026/2027",
		IsOpen:          true,
		HeroTitle:       "Penerimaan Peserta Didik Baru (PPDB) Tahun Ajaran 2026/2027",
		HeroSubtitle:    "Bergabunglah bersama komunitas pembelajar unggul SMA Nusantara Mandiri. Pendaftaran dibuka melalui Jalur Prestasi, Akademik, dan Beasiswa Afirmasi.",
		Quota:           "360 Siswa (10 Rombongan Belajar)",
		RegistrationURL: "https://forms.gle/contoh-ppdb-smanusantara",
		WhatsappNumber:  "6281234567890",
		BrochureURL:     "",
		Requirements: models.StringList{
			"Lulusan SMP/MTs atau sederajat pada tahun berjalan atau maksimal 1 tahun sebelumnya.",
			"Berusia maksimal 21 tahun pada tanggal 1 Juli tahun ajaran berjalan.",
			"Menyiapkan scan/fotokopi rapor SMP/MTs semester 1 sampai dengan semester 5.",
			"Menyiapkan fotokopi Akta Kelahiran, Kartu Keluarga (KK), dan pas foto berwarna 3×4 (2 lembar).",
			"Melampirkan sertifikat/piagam kejuaraan (khusus pendaftar Jalur Prestasi).",
			"Melampirkan KIP/SKTM yang sah (khusus pendaftar Jalur Afirmasi & Beasiswa).",
		},
		Timelines: models.PPDBTimelines{
			{
				Step:        "1. Pendaftaran & Pengumpulan Berkas",
				DateRange:   "1 Mei – 10 Juni 2026",
				Description: "Calon siswa mengisi formulir pendaftaran online dan mengunggah dokumen persyaratan.",
			},
			{
				Step:        "2. Verifikasi Berkas & Wawancara Minat",
				DateRange:   "12 – 16 Juni 2026",
				Description: "Tim panitia memverifikasi kelengkapan berkas serta menjadwalkan asesmen potensi akademik.",
			},
			{
				Step:        "3. Pengumuman Hasil Seleksi",
				DateRange:   "20 Juni 2026",
				Description: "Hasil seleksi diumumkan secara transparan melalui portal sekolah dan pesan WhatsApp resmi.",
			},
			{
				Step:        "4. Daftar Ulang & Pengukuran Seragam",
				DateRange:   "22 – 27 Juni 2026",
				Description: "Peserta didik yang dinyatakan diterima melakukan konfirmasi daftar ulang di kampus sekolah.",
			},
			{
				Step:        "5. Masa Pengenalan Lingkungan Sekolah (MPLS)",
				DateRange:   "13 – 15 Juli 2026",
				Description: "Orientasi siswa baru, pengenalan kurikulum, organisasi siswa, dan tur fasilitas kampus.",
			},
		},
		Paths: models.PPDBPaths{
			{
				Name:        "Jalur Prestasi",
				Quota:       "30% Kuota",
				Description: "Bagi calon siswa peraih kejuaraan akademik/non-akademik minimal tingkat Kota/Kabupaten atau peringkat rapor 10 besar.",
			},
			{
				Name:        "Jalur Tes Akademik",
				Quota:       "50% Kuota",
				Description: "Seleksi terbuka melalui uji literasi, numerasi, bahasa Inggris dasar, dan wawancara minat bakat.",
			},
			{
				Name:        "Jalur Afirmasi & Beasiswa",
				Quota:       "20% Kuota",
				Description: "Kesempatan pendidikan berkualitas dengan keringanan hingga bebas biaya bagi siswa berprestasi dari keluarga prasejahtera.",
			},
		},
		Faqs: models.PPDBFaqs{
			{
				Question: "Apakah pendaftaran PPDB bisa dilakukan dari luar kota?",
				Answer:   "Ya, SMA Nusantara Mandiri menerima calon peserta didik dari seluruh wilayah Indonesia. Verifikasi awal dilakukan secara daring.",
			},
			{
				Question: "Apakah tersedia program beasiswa untuk siswa berprestasi?",
				Answer:   "Tersedia. Peraih medali OSN/O2SN/FLS2N tingkat provinsi atau nasional berhak mendapatkan potongan hingga 100% biaya pengembangan pendidikan.",
			},
			{
				Question: "Bagaimana sistem peminatan kelas X di Kurikulum Merdeka?",
				Answer:   "Pada kelas X seluruh siswa mengikuti mata pelajaran umum untuk eksplorasi potensi. Pemilihan mata pelajaran peminatan dimulai pada kelas XI sesuai rencana studi lanjut.",
			},
			{
				Question: "Bagaimana cara berkonsultasi langsung dengan panitia PPDB?",
				Answer:   "Orang tua atau calon siswa dapat menghubungi layanan WhatsApp Panitia PPDB pada jam kerja atau hadir langsung saat jadwal Open House.",
			},
		},
	}
	db.Create(&ppdb)
}

func seedMessages(db *gorm.DB) {
	var count int64
	db.Model(&models.ContactMessage{}).Count(&count)
	if count > 0 {
		return
	}

	msgs := []models.ContactMessage{
		{
			Name:    "Ibu Rina Kartika",
			Email:   "rina.kartika@example.com",
			Phone:   "081298765432",
			Subject: "Pertanyaan Jadwal Open House PPDB",
			Message: "Selamat pagi, saya orang tua dari calon siswa kelas IX. Apakah untuk menghadiri Open House PPDB perlu mendaftar terlebih dahulu?",
			Status:  "unread",
		},
		{
			Name:      "Bapak Andi Prasetyo",
			Email:     "andi.prasetyo@example.com",
			Phone:     "081344556677",
			Subject:   "Kerjasama Seminar Literasi Digital",
			Message:   "Halo tim Humas SMA Nusantara, kami dari komunitas edukasi teknologi ingin mengajukan kerjasama workshop gratis bagi siswa kelas XI.",
			Status:    "read",
			AdminNote: "Sudah diteruskan ke Wakasek Humas untuk penjadwalan.",
		},
	}
	db.Create(&msgs)
}
