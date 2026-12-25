# Portal & Company Profile Sekolah + CMS (SMA / MA)

Website Company Profile Sekolah bergaya **Modern Academic (Navy & Gold)** lengkap dengan **CMS Admin Panel** terintegrasi, dibangun dengan:

- **Frontend Publik**: React 18 + Vite + TypeScript + **Tailwind CSS** (ringan & responsif)
- **CMS Admin Panel (`/admin`)**: **Ant Design v5** (*lazy-loaded*, tidak membebani pengunjung publik) + **TipTap Rich Text Editor**
- **Backend REST API**: **Golang** (Gin + GORM + JWT Auth + bcrypt)
- **Database & Media Storage**: **Supabase** (PostgreSQL + Supabase Storage) — dilengkapi **fallback lokal otomatis** (SQLite pure-Go + folder `./uploads`) agar bisa langsung dicoba di lokal sebelum mengisi kredensial Supabase!

---

## Fitur Utama

### Website Publik (`/`)
- **Beranda (`/`)**: Hero Slider interaktif (autoplay, navigasi, dual CTA), Statistik Sekolah, Sambutan Kepala Sekolah, Highlight Program & Fasilitas, Berita Terbaru, Papan Pengumuman & Agenda, Prestasi Unggulan, Preview Galeri, & Banner CTA PPDB.
- **Tentang Sekolah (`/tentang`)**: Sejarah, Nilai-Nilai Inti, Fakta & Akreditasi, Visi & Misi, Sambutan Kepala Sekolah.
- **Struktur Organisasi (`/struktur-organisasi`)**: Model **Hybrid** — Bagan Hierarki Visual Pimpinan (berdasarkan relasi atasan `parent_id`) + Direktori Lengkap Guru & Staf dengan filter divisi dan pencarian.
- **Fasilitas & Program Akademik (`/fasilitas`)**: Kurikulum Merdeka, program unggulan, dan fasilitas kampus.
- **Berita Sekolah (`/berita` & `/berita/:slug`)**: Artikel rich-text, kategori, pencarian, pagination, hitungan views, dan berita terkait.
- **Pengumuman & Agenda (`/pengumuman`)**: Pengumuman resmi & jadwal kegiatan, fitur pin penting, dan lampiran PDF.
- **Prestasi (`/prestasi`)**: Filter kategori (Akademik, Sains, Olahraga, Seni, Keagamaan) & tingkat (Kota s.d. Internasional).
- **Ekstrakurikuler (`/ekstrakurikuler`)**: Daftar ekskul dengan pembina, jadwal, dan lokasi latihan.
- **Galeri Kegiatan (`/galeri`)**: Filter kategori & **Lightbox interaktif**.
- **Info PPDB Dinamis (`/ppdb`)**: Status buka/tutup, daya tampung, jalur pendaftaran, timeline jadwal, persyaratan, unduh brosur, FAQ accordion, dan CTA pendaftaran/WhatsApp.
- **Kontak (`/kontak`)**: Info kontak resmi, Google Maps embed, tombol WhatsApp, dan formulir pesan yang langsung masuk ke Kotak Masuk CMS.

### CMS Admin Panel (`/admin`)
Mendukung **2 Role**:
- **Super Admin** (Akses penuh semua menu termasuk Pengaturan Sekolah, Hero Slider, Struktur Organisasi, PPDB, Fasilitas, Ekskul, Kotak Masuk Pesan, & Manajemen Pengguna CMS)
- **Editor / Humas** (Kelola Berita dengan Draft/Published & Rich Text Editor, Pengumuman & Agenda, Prestasi, Galeri)

**Akun Demo Default (otomatis dibuat oleh Seeder saat DB kosong):**
- Super Admin: `admin@smanusantara.sch.id` / `admin123`
- Editor / Humas: `editor@smanusantara.sch.id` / `editor123`

> **Penting:** Segera ganti password akun default melalui menu pojok kanan atas (**Ganti Password**) saat masuk ke production!

---

## Cara Menjalankan di Lokal (Tanpa Setup Supabase Dulu)

### 1. Jalankan Backend Golang
```powershell
cd backend
Copy-Item .env.example .env
go run ./cmd/server
```
Backend akan berjalan di `http://localhost:8080`. Jika `DATABASE_URL` di `.env` masih kosong, server otomatis membuat `local.db` (SQLite) dan mengisi data contoh *SMA Nusantara Mandiri*.

### 2. Jalankan Frontend React
Buka terminal baru:
```powershell
cd frontend
Copy-Item .env.example .env
npm install
npm run dev
```
Frontend berjalan di `http://localhost:5173`.
- Website Publik: `http://localhost:5173`
- Portal CMS Admin: `http://localhost:5173/admin`

---

## Panduan Setup Supabase (Gratis)

1. Buat akun & proyek baru di [supabase.com](https://supabase.com) (pilih region **Southeast Asia / Singapore** agar cepat dari Indonesia).
2. **Ambil `DATABASE_URL`**:
   - Masuk ke **Project Settings → Database → Connection string** (atau klik tombol **Connect** di top bar).
   - Pilih tab **Transaction pooler** (port `6543`) atau **Session pooler** (port `5432`) dengan format URI:
     ```env
     DATABASE_URL=postgresql://postgres.[PROJECT-REF]:[PASSWORD]@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres?sslmode=require
     ```
   - Backend Go sudah mengaktifkan `PreferSimpleProtocol: true` sehingga kompatibel 100% dengan Transaction Pooler Supabase.
3. **Buat Bucket Storage untuk Foto & Brosur**:
   - Masuk ke menu **Storage → New bucket**.
   - Beri nama bucket: `school-media`.
   - Centang **Public bucket** → klik **Create bucket**.
4. **Ambil API Key untuk Upload**:
   - Masuk ke **Project Settings → API**.
   - Salin **Project URL** ke `SUPABASE_URL`.
   - Salin **service_role secret** ke `SUPABASE_SERVICE_ROLE_KEY` *(hanya disimpan di backend `.env` / environment server, JANGAN pernah ditaruh di frontend!)*.
5. Restart backend Go — seluruh tabel akan otomatis di-migrate (`AutoMigrate`) dan diisi data contoh awal jika masih kosong.

---

## Panduan Deployment Gratis (100% Free Tier)

### 1. Deploy Backend Golang ke Render (Free Web Service — Docker)
Push repo ini ke GitHub, lalu:

1. Login ke [dashboard.render.com](https://dashboard.render.com) → **New + → Web Service** → pilih repo GitHub.
2. Atur konfigurasi service:
   - **Region**: `Singapore` (paling cepat untuk Indonesia)
   - **Branch**: `master`
   - **Root Directory**: `backend`
   - **Runtime**: `Docker` (otomatis memakai `backend/Dockerfile`)
   - **Instance Type**: `Free`
   - **Health Check Path** (Advanced): `/health`
3. Tambahkan **Environment Variables**:
   - `APP_ENV=production`
   - `PORT=8080`
   - `JWT_SECRET=<string-acak-min-32-karakter>`
   - `DATABASE_URL=<URI Supabase Transaction Pooler port 6543 — wajib pakai host *.pooler.supabase.com agar kompatibel IPv4 di Render!>`
   - `SUPABASE_URL=https://<project-ref>.supabase.co`
   - `SUPABASE_SERVICE_ROLE_KEY=<service-role-key-supabase>`
   - `SUPABASE_STORAGE_BUCKET=school-media`
   - `CORS_ORIGINS=https://company-profile-sekolah.vercel.app`
   - `ENABLE_SEED=true`
   - `RECAPTCHA_SECRET_KEY=<Secret Key Google reCAPTCHA v3>` *(opsional saat lokal, disarankan di production)*
   - `RECAPTCHA_MIN_SCORE=0.5` *(ambang skor minimum reCAPTCHA v3, default `0.5`)*
4. Klik **Deploy Web Service** dan catat URL backend (misal `https://company-profile-sekolah-api.onrender.com`). Cek `https://<url-render>/health` harus mengembalikan `{"status":"ok"}`.

> **Penting (IPv4 Render ↔ Supabase):** Jangan memakai *Direct Connection* (`db.<project-ref>.supabase.co:5432`) karena hanya mendukung IPv6. Wajib gunakan **Transaction Pooler** (`aws-0-<region>.pooler.supabase.com:6543`) dengan username `postgres.<project-ref>` dan `?sslmode=require`.

### 2. Deploy Frontend React ke Vercel (Gratis)
1. Login ke [vercel.com](https://vercel.com) → **Add New Project** → pilih repo GitHub.
2. Atur:
   - **Root Directory**: `frontend`
   - **Framework Preset**: `Vite`
   - **Production Branch**: `master`
3. Tambahkan **Environment Variable**:
   - `VITE_API_URL=https://company-profile-sekolah-api.onrender.com` *(URL backend Render Anda tanpa slash di akhir)*
   - `VITE_RECAPTCHA_SITE_KEY=<Site Key Google reCAPTCHA v3>` *(wajib berpasangan dengan `RECAPTCHA_SECRET_KEY` di Render)*
4. Klik **Deploy**. (`frontend/vercel.json` sudah disiapkan agar SPA routing `/berita`, `/admin`, dll. tidak 404 saat di-refresh.)
5. Setelah dapat URL Vercel (misal `https://company-profile-sekolah.vercel.app`), pastikan nilai `CORS_ORIGINS` di backend **Render** sudah berisi URL Vercel tersebut lalu klik **Save, rebuild, and deploy**.

### 3. Setup Google reCAPTCHA v3 (Anti-Bot Form Login CMS & Form Kontak)
1. Buka [google.com/recaptcha/admin/create](https://www.google.com/recaptcha/admin/create).
2. Pilih tipe **Score based (v3)** *(berjalan otomatis di latar belakang tanpa checkbox)*.
3. Daftarkan domain: `company-profile-sekolah.vercel.app` dan `localhost`.
4. Salin **Site Key** ke `VITE_RECAPTCHA_SITE_KEY` (Vercel / `frontend/.env`) dan **Secret Key** ke `RECAPTCHA_SECRET_KEY` (Render / `backend/.env`, plus opsional `RECAPTCHA_MIN_SCORE=0.5`).
5. Saat dev lokal tanpa key (env kosong), reCAPTCHA v3 otomatis tidak mewajibkan token sehingga pengujian lokal tetap berjalan lancar.

### 4. Ping Otomatis Render & Supabase Agar Tidak Sleep (Gratis 24/7)
Render Free Web Service akan *spin down* setelah **15 menit** tanpa request masuk. Endpoint `/health` sudah mendukung **`GET` dan `HEAD`**, memakai `Cache-Control: no-store`, dan melakukan ping ringan ke database agar **Render maupun Supabase Free Tier** tetap aktif tanpa memakan kuota GitHub Actions repo private.

#### Opsi A: cron-job.org (Direkomendasikan, 100% Gratis)
1. Daftar / login di [cron-job.org](https://cron-job.org) (gratis, tanpa kartu kredit).
2. Klik **CREATE CRONJOB** dan isi:
   - **Title**: `Keep Render Alive - Company Profile Sekolah`
   - **URL**: `https://<nama-service-render>.onrender.com/health`
   - **Execution schedule**: pilih **Every `10` minutes** *(atau `14` minutes; tetap di bawah batas 15 menit Render)*.
   - **Advanced → Request method**: `GET` atau `HEAD`, **Request timeout**: `30` detik.
3. Aktifkan toggle **Enabled** lalu klik **CREATE**.

#### Opsi B: UptimeRobot (Gratis Setiap 5 Menit + Notifikasi Email Down)
1. Daftar / login di [uptimerobot.com](https://uptimerobot.com).
2. Klik **+ Add New Monitor** dan isi:
   - **Monitor Type**: `HTTP(s)`
   - **Friendly Name**: `Company Profile Sekolah API`
   - **URL**: `https://<nama-service-render>.onrender.com/health`
   - **Monitoring Interval**: `5 minutes`
3. Simpan monitor — UptimeRobot akan mengirim request `HEAD /health` otomatis tiap 5 menit dan mengirim email jika server bermasalah.

> **Catatan Kuota Render Free Tier:** Setiap akun Render mendapatkan **750 jam/bulan** gratis. Satu web service yang menyala 24/7 membutuhkan maksimal `31 × 24 = 744 jam/bulan` (masih masuk kuota gratis). Jika Anda memiliki lebih dari satu Free Web Service di akun Render yang sama, batasi jadwal ping pada jam aktif saja (misalnya `09:00–18:00 WIB`).

#### Notifikasi Status Ping ke Telegram (Opsional)
Agar setiap ping dari `cron-job.org` juga mengirim laporan status (`OK` / `DEGRADED`, latensi DB, dan waktu WIB) langsung ke Telegram:
1. Buat bot baru lewat **@BotFather** di Telegram (`/newbot`) lalu salin **Bot Token** -> isi ke env Render `TELEGRAM_BOT_TOKEN`.
2. Buka bot yang baru dibuat dan klik **Start**, lalu ambil **Chat ID** Anda (misalnya via **@userinfobot**) -> isi ke env Render `TELEGRAM_CHAT_ID`.
3. *(Disarankan)* Tambahkan env Render `HEALTH_NOTIFY_KEY=<kunci-rahasia-bebas>` agar orang lain tidak bisa memicu spam notifikasi.
4. Ubah URL di `cron-job.org` menjadi:
   - Kirim laporan setiap ping: `https://<nama-service-render>.onrender.com/health?notify=telegram&key=<HEALTH_NOTIFY_KEY>`
   - Kirim hanya jika DB bermasalah: `https://<nama-service-render>.onrender.com/health?notify=error&key=<HEALTH_NOTIFY_KEY>`
   *(Jika `HEALTH_NOTIFY_KEY` dikosongkan, cukup pakai `?notify=telegram`. Endpoint `/health` biasa tanpa `?notify` tidak akan mengirim pesan Telegram.)*

---

## Struktur Direktori

```text
company-profile/
├── backend/
│   ├── cmd/server/main.go          # Entrypoint Gin router & CORS
│   ├── internal/
│   │   ├── config/config.go        # Environment loader
│   │   ├── database/
│   │   │   ├── database.go         # Koneksi Supabase Postgres / fallback SQLite + AutoMigrate
│   │   │   └── seeder.go           # Data contoh realistis SMA Nusantara Mandiri
│   │   ├── handlers/
│   │   │   ├── auth.go             # Login, /me, ganti password
│   │   │   ├── public.go           # API publik website sekolah + submit kontak
│   │   │   └── admin.go            # API CRUD seluruh modul CMS + upload + users
│   │   ├── middleware/auth.go      # JWT Auth & RBAC (super_admin / editor)
│   │   ├── models/models.go        # Model GORM (portabel Postgres & SQLite)
│   │   └── services/storage.go     # Upload ke Supabase Storage / fallback lokal
│   ├── Dockerfile                  # Multi-stage Alpine Go image (Render)
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── public/             # Layout publik, PageHeader, HeroSlider (Tailwind)
    │   │   └── admin/              # Layout CMS, ImageUploadInput, RichTextEditor (Ant Design)
    │   ├── context/                # AuthContext & SettingsContext
    │   ├── pages/
    │   │   ├── public/             # 12 halaman publik website sekolah
    │   │   └── admin/              # 14 halaman/modul CMS Admin (lazy-loaded)
    │   ├── services/api.ts         # Axios client + JWT interceptor + upload helper
    │   └── types/index.ts          # Definisi TypeScript API
    ├── vercel.json                 # SPA rewrites untuk Vercel
    └── .env.example
```
