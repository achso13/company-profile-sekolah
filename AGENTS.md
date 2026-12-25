---
description: Panduan arsitektur, fitur, tech stack, konvensi kode, serta alur Git, commit message, dan Pull Request untuk proyek Company Profile Sekolah + CMS.
---

# AGENTS.md — Project Rules & Engineering Guidelines

Dokumen ini adalah aturan kerja resmi untuk seluruh agen dan kontributor pada proyek **Company Profile Sekolah (SMA / MA) + CMS Admin Panel**. Semua perubahan kode, struktur, dan alur Git wajib mengikuti panduan ini.

---

## 1. Gambaran Umum & Alur Sistem (Application Flow)

Proyek ini berbentuk **monorepo** yang terdiri dari dua aplikasi utama:
- `frontend/` — Aplikasi SPA React (Website Publik + CMS Admin Panel `/admin`)
- `backend/` — REST API Golang (Gin + GORM)

### Alur Data End-to-End
1. **Pengunjung Publik (`/`):**
   - Browser memuat SPA React (`frontend/`, deploy di **Vercel** — `https://company-profile-sekolah.vercel.app`).
   - Halaman publik memanggil endpoint read-only `GET /api/public/*` di Backend Golang (deploy via Docker Web Service di **Render**).
   - Backend membaca data dari **Supabase PostgreSQL** (melalui **Transaction Pooler IPv4 port `6543`**, karena container Render memakai jaringan IPv4) dan mengembalikan JSON (termasuk URL publik media dari **Supabase Storage**).
   - Form Kontak mengirim pesan lewat `POST /api/public/contact` → tersimpan di tabel `contact_messages` → tampil di Kotak Masuk CMS.
2. **Pengelola / Admin & Editor (`/admin`):**
   - Login via `POST /api/auth/login` → Backend memverifikasi password (`bcrypt`) dan mengeluarkan **JWT token** berisi `user_id`, `email`, `name`, dan `role` (`super_admin` atau `editor`).
   - Setiap request ke `/api/admin/*` wajib membawa header `Authorization: Bearer <token>` dan divalidasi oleh middleware `AuthRequired` + `RequireRoles(...)`.
   - Upload foto/brosur PDF melalui `POST /api/admin/upload` → Backend memvalidasi ekstensi & ukuran (maks. 8MB) → mengunggah ke bucket publik **Supabase Storage** (`school-media`) → mengembalikan URL publik.
   - Setiap perubahan yang disimpan di CMS langsung terbaca secara real-time di website publik.
3. **Fallback Pengembangan Lokal (Zero-Setup Dev):**
   - Jika `DATABASE_URL` kosong di `backend/.env`, server otomatis memakai **SQLite pure-Go (`local.db`)** dengan skema & seeder yang sama persis.
   - Jika `SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY` kosong, upload file otomatis disimpan di `backend/uploads/` dan disajikan di `/uploads/*`.
   - Saat env Supabase diisi, backend otomatis beralih ke **Supabase PostgreSQL** (`PreferSimpleProtocol: true`, kompatibel dengan Transaction Pooler port `6543`) dan **Supabase Storage**.

---

## 2. Daftar Fitur & Hak Akses

### A. Website Publik (Tailwind CSS — Tema *Modern Academic*)
| Rute | Modul | Ringkasan Fitur |
| :--- | :--- | :--- |
| `/` | Beranda | Hero Slider interaktif (autoplay, navigasi, dual CTA), Statistik Sekolah, Sambutan Kepsek, Highlight Program & Fasilitas, Berita Terbaru, Papan Pengumuman & Agenda, Prestasi Unggulan, Preview Galeri, Banner CTA PPDB |
| `/tentang` | Tentang Sekolah | Sejarah, Nilai-Nilai Inti, Fakta & Akreditasi, Visi & Misi, Sambutan Kepala Sekolah |
| `/struktur-organisasi` | Struktur Organisasi | **Hybrid**: Bagan Hierarki Visual Pimpinan (`parent_id`) + Direktori Lengkap Guru & Staf dengan filter divisi & pencarian |
| `/fasilitas` | Fasilitas & Akademik | Tab Program Akademik (Kurikulum Merdeka, Riset/STEM, Bahasa) & Fasilitas Kampus |
| `/berita`, `/berita/:slug` | Berita Sekolah | Daftar artikel (kategori, pencarian, pagination) & detail artikel rich-text HTML, tags, views counter, berita terkait |
| `/pengumuman` | Pengumuman & Agenda | Filter Pengumuman Resmi & Agenda Sekolah, item disematkan (*pinned*), lampiran PDF |
| `/prestasi` | Prestasi Siswa | Filter kategori (Akademik, Sains, Olahraga, Seni, Keagamaan) & tingkat (Kota s.d. Internasional) |
| `/ekstrakurikuler` | Ekstrakurikuler | Filter kategori, info pembina, jadwal, dan lokasi latihan |
| `/galeri` | Galeri Kegiatan | Filter kategori + Lightbox modal interaktif dengan navigasi prev/next |
| `/ppdb` | Info PPDB Dinamis | Status buka/tutup, kuota, jalur pendaftaran, timeline jadwal, persyaratan, unduh brosur, FAQ accordion, CTA link & WhatsApp |
| `/kontak` | Kontak & Lokasi | Info kontak resmi, tombol WhatsApp, Google Maps embed, formulir pesan terhubung ke Inbox CMS |

### B. CMS Admin Panel (`/admin/*` — Ant Design v5, Lazy-Loaded)
| Role | Hak Akses Modul |
| :--- | :--- |
| **`editor`** (Editor / Humas) | Dashboard, Berita Sekolah (Rich Text + Draft/Published), Pengumuman & Agenda (Draft/Published), Prestasi Siswa, Galeri Kegiatan, Upload Media, Ganti Password sendiri |
| **`super_admin`** (Super Admin) | Semua akses `editor` **+** Hero Slider, Struktur Organisasi (`parent_id` & toggle Bagan), Ekstrakurikuler, Fasilitas & Program Akademik, Pengaturan PPDB, Pengaturan Identitas & Profil Sekolah, Kotak Masuk Pesan (Inbox), dan Manajemen Pengguna CMS |

---

## 3. Tech Stack & Konvensi Kode

### A. Frontend (`frontend/`)
- **Stack**: React 18, Vite 6, TypeScript (strict), React Router v7, Axios, Day.js (locale `id`), Lucide React, TipTap v2.
- **Pemisahan UI & Styling (WAJIB DIPATUHI)**:
  - **Website Publik (`/`)** menggunakan **Tailwind CSS** murni dengan sistem desain *Modern Academic*:
    - Warna utama: Navy (`navy-800` `#0F294A`, `navy-900` `#0A1C34`), aksen Warm Gold (`gold-500` `#C88622`), permukaan Ivory (`#FAF8F5`) & putih bersih.
    - Tipografi: `font-serif` (*Playfair Display*) untuk judul editorial, `font-sans` (*Plus Jakarta Sans*) untuk teks tubuh & UI.
  - **CMS Admin (`/admin`)** menggunakan **Ant Design v5** dan **wajib tetap lazy-loaded** melalui `src/pages/admin/AdminRoutes.tsx` agar pengunjung website publik tidak mengunduh bundle Ant Design.
  - Jangan mencampur komponen berat Ant Design ke halaman publik.
- **Struktur Folder**:
  - `src/components/public/` — Komponen layout & UI publik (Tailwind).
  - `src/components/admin/` — Komponen CMS (`AdminLayout`, `ImageUploadInput`, `RichTextEditor`).
  - `src/pages/public/` & `src/pages/admin/` — Halaman per modul.
  - `src/services/api.ts` — Satu-satunya instance Axios (auto-attach JWT + handle `401`) & helper `uploadMediaFile`.
  - `src/types/index.ts` — Sumber kebenaran tunggal (*single source of truth*) untuk seluruh interface payload API.
  - `src/utils/format.ts` — Formatter tanggal Indonesia, angka, dan URL WhatsApp.
- **Bahasa UI**: Seluruh teks antarmuka publik dan CMS menggunakan **Bahasa Indonesia** yang sopan, formal-modern, dan konsisten.

### B. Backend (`backend/`)
- **Stack**: Golang 1.24+, Gin, GORM, `gorm.io/driver/postgres`, `glebarez/sqlite` (dev fallback), `golang-jwt/jwt/v5`, `golang.org/x/crypto/bcrypt`.
- **Struktur Folder**:
  - `cmd/server/main.go` — Bootstrap config, DB, seeder, CORS, dan registrasi route.
  - `internal/models/models.go` — Model GORM + custom portable JSON types (`StringList`, `PPDBTimelines`, `PPDBPaths`, `PPDBFaqs`).
  - `internal/database/` — Koneksi DB (`database.go`) & seed data awal (`seeder.go`).
  - `internal/middleware/` — Autentikasi JWT & RBAC (`auth.go`).
  - `internal/services/` — Layanan eksternal (`storage.go` untuk Supabase Storage).
  - `internal/handlers/` — Handler HTTP terpisah (`auth.go`, `public.go`, `admin.go`).
- **Konvensi Database & Keamanan**:
  - Jangan gunakan tipe kolom khusus Postgres seperti `jsonb` langsung di struct tag GORM; gunakan custom type `Valuer`/`Scanner` (`type:text`) agar tetap kompatibel dengan Postgres maupun SQLite lokal.
  - Pertahankan `PreferSimpleProtocol: true` pada driver Postgres agar kompatibel dengan Supabase Transaction Pooler (port `6543`).
  - Endpoint `/api/admin/*` baru **wajib** ditempatkan di grup role yang tepat (`editorAllowed` atau `superOnly`).
  - **Dilarang keras** mengekspos `SUPABASE_SERVICE_ROLE_KEY`, `DATABASE_URL`, atau `JWT_SECRET` ke frontend atau file yang di-commit ke Git.

### C. Verifikasi, Unit Test & Browser Testing Sebelum Commit / PR (WAJIB)
Setiap kali selesai melakukan perubahan kode, agent **wajib** menyelesaikan seluruh tahapan verifikasi berikut sebelum melakukan commit atau membuka Pull Request:

1. **Build Check (Wajib Lulus Tanpa Error)**:
   - Backend: `cd backend; go build ./...`
   - Frontend: `cd frontend; npm.cmd run build` (di Windows PowerShell) atau `npm run build`
2. **Unit Test (Wajib Ditulis & Dijalankan)**:
   - Backend: jalankan `cd backend; go test -v ./...` — setiap handler, service, middleware, atau logika baru/yang diubah wajib memiliki unit test yang lulus.
   - Frontend: jalankan `cd frontend; npm.cmd run test` — setiap utilitas, komponen, atau alur UI baru/yang diubah wajib dilengkapi dan lolos unit test.
3. **Browser Testing (Wajib Diverifikasi Langsung di Browser)**:
   - Jalankan backend & frontend secara lokal, lalu uji langsung alur yang diubah melalui **browser** (halaman publik dan/atau CMS `/admin` sesuai cakupan perubahan).
   - Pastikan:
     - Halaman ter-render dengan benar tanpa broken layout (desktop & mobile) dan sesuai tema *Modern Academic* / Ant Design CMS.
     - Tidak ada runtime error di console browser maupun failed network request (4xx/5xx tak terduga).
     - Interaksi end-to-end (navigasi, filter, submit form, login, CRUD CMS) berfungsi sesuai ekspektasi.
   - Jangan melakukan commit atau PR jika unit test gagal atau browser testing belum lulus.

---

## 4. Alur Git, Branching, Commit Message & Pull Request

### A. Repository & Branch Production
- **Remote Origin**: `https://github.com/achso13/company-profile-sekolah.git`
- **Branch Production**: `master`
  - Branch `master` terhubung langsung ke deployment production (**Vercel** untuk frontend, **Render** untuk backend Golang Docker, dan **Supabase** untuk database & storage).
  - **DILARANG push perubahan langsung ke `master`** (kecuali inisialisasi awal repo atas permintaan user).

### B. Aturan Pembuatan Branch
Setiap ada tugas, fitur baru, perbaikan bug, atau perubahan dokumentasi:
1. Pastikan branch `master` lokal terbaru (`git checkout master; git pull origin master`).
2. Buat branch baru dari `master` dengan konvensi penamaan:
   - `feat/<deskripsi-singkat>` — fitur baru (contoh: `feat/ppdb-export-pdf`)
   - `fix/<deskripsi-singkat>` — perbaikan bug (contoh: `fix/org-chart-mobile-scroll`)
   - `refactor/<deskripsi-singkat>` — perapihan struktur kode
   - `style/<deskripsi-singkat>` — penyesuaian visual/UI tanpa ubah logika
   - `docs/<deskripsi-singkat>` — pembaruan dokumentasi/rules (contoh: `docs/add-agent-rules`)
   - `chore/<deskripsi-singkat>` — konfigurasi build, dependency, Docker, deploy

### C. Aturan Commit Message (Conventional Commits)
**Setiap perubahan WAJIB menggunakan format Conventional Commits** dan agent wajib selalu mencantumkan commit message yang jelas untuk setiap perubahan:

```text
<type>(<scope>): <ringkasan singkat dalam bentuk imperatif>

[opsional: detail perubahan dalam bullet points jika kompleks]
```

- **`<type>` yang diperbolehkan**:
  - `feat` : penambahan fitur baru
  - `fix` : perbaikan bug
  - `style` : perubahan tampilan/CSS/layout
  - `refactor` : restrukturisasi kode tanpa mengubah perilaku
  - `perf` : peningkatan performa
  - `docs` : dokumentasi (`README.md`, `AGENTS.md`, komentar)
  - `chore` : konfigurasi tooling, dependency, Docker, CI/CD
- **`<scope>` yang disarankan**: `public`, `cms`, `frontend`, `backend`, `auth`, `db`, `storage`, `deploy`, `docs`, `repo`.
- **Contoh Commit Message yang Benar**:
  - `feat(cms): add drag-and-drop sort order for hero sliders`
  - `fix(public): prevent news cover image overflow on mobile`
  - `feat(backend): add search filter to public announcements endpoint`
  - `docs(repo): add AGENTS.md project rules and git workflow`
  - `chore(deploy): update Dockerfile Go toolchain version`

### D. Aturan Pull Request ke `master` (WAJIB LANGSUNG DIBUAT)
1. Setelah **build, unit test, dan browser testing** lulus seluruhnya, commit perubahan pada branch kerja dengan format Conventional Commits.
2. Push branch ke remote: `git push -u origin <nama-branch>`.
3. **WAJIB langsung membuat Pull Request ke `master` beserta Title dan Deskripsi lengkap** (bukan hanya memberikan tautan compare):
   - **Title PR**: Gunakan format Conventional Commits yang jelas (contoh: `feat(cms): add drag-and-drop sort order for hero sliders`).
   - **Deskripsi PR** wajib memuat:
     - **Tujuan Perubahan**: alasan & ringkasan fitur/perbaikan.
     - **Ringkasan File yang Diubah**: daftar perubahan utama per file/modul.
     - **Hasil Verifikasi**: bukti lulus **Build** (`go build`, `npm run build`), **Unit Test** (`go test`, `vitest`), dan **Browser Testing** (publik & CMS).
     - **Catatan Migrasi / Env** (jika ada perubahan env Render/Vercel/Supabase).
   - **Cara pembuatan PR**: gunakan `gh pr create --base master --title "..." --body "..."` jika GitHub CLI tersedia; jika `gh` belum terpasang, **langsung buat PR melalui GitHub Web UI menggunakan browser subagent** pada `https://github.com/achso13/company-profile-sekolah/compare/master...<nama-branch>?expand=1`, lalu laporkan URL PR yang sudah berhasil dibuat ke user.
4. **Jangan merge ke `master` tanpa persetujuan user**, karena merge ke `master` langsung memicu auto-deploy ke lingkungan production (**Vercel** & **Render**).

### E. File yang Dilarang Di-commit
Pastikan file berikut tetap tercantum di `.gitignore` dan tidak pernah masuk ke commit:
- `backend/.env`, `frontend/.env`, `frontend/.env.local`
- `backend/local.db`, `backend/uploads/`, `backend/server`, `backend/server.exe`
- `node_modules/`, `frontend/dist/`
