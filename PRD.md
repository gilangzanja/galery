# PRD — Galeri Poster & Arsip Pribadi

| Item               | Detail                                                                                                 |
| ------------------ | ------------------------------------------------------------------------------------------------------ |
| **Nama Produk**    | Poster Gallery & Archive (nama final menyusul)                                                         |
| **Versi Dokumen**  | 1.0                                                                                                    |
| **Status**         | Draft untuk implementasi                                                                               |
| **Pemilik Produk** | Kreator tunggal (admin)                                                                                |
| **Tech Stack**     | Laravel + Inertia.js + React (JavaScript / JSX), Tailwind CSS v4, shadcn/ui, Framer Motion, PostgreSQL |

---

## 1. Ringkasan Produk

Aplikasi web portofolio poster dengan dua sisi:

1. **Galeri Publik** — pengunjung menjelajahi karya dalam tata letak masonry yang menjaga rasio asli poster, mencari/menyaring karya, melihat detail dengan zoom, dan membagikan tautan unik per karya.
2. **Dasbor Arsip (Admin)** — satu-satunya pengguna (kreator) mengunggah karya, mengelola metadata, mengatur visibilitas (publik/privat), dan mengunduh kembali file master resolusi penuh secara aman.

Poster yang diunggah diproses otomatis menjadi **dua versi**: versi _display_ (WebP terkompresi, publik) dan versi _master_ (file asli lossless, privat).

## 2. Tujuan & Non-Tujuan

### 2.1 Tujuan

- Menampilkan poster **tanpa cropping**, cepat, dan stabil secara layout (tanpa layout shift).
- Memberi kreator tempat penyimpanan **arsip pribadi** yang aman untuk file resolusi tinggi.
- Memudahkan berbagi karya via **URL unik (slug)**.
- Basis kode **modular, reusable, bersih**, mengikuti **Atomic Design** (frontend) dan **Clean Architecture** (backend).

### 2.2 Non-Tujuan (Out of Scope v1)

- Registrasi publik, multi-user, atau sistem role kompleks.
- Komentar, like, atau fitur sosial pengunjung.
- E-commerce / penjualan poster / pembayaran.
- Dukungan format PSD/AI/RAW (v1 hanya format raster umum).
- Aplikasi mobile native.

## 3. Persona

| Persona                | Deskripsi                                                  | Kebutuhan Utama                                                                                         |
| ---------------------- | ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| **Pengunjung / Klien** | Orang yang menerima tautan portofolio atau menemukan situs | Melihat karya dengan cepat, mencari berdasarkan kategori/tag/judul, melihat detail, menghubungi kreator |
| **Admin (Kreator)**    | Pemilik situs, satu-satunya akun                           | Upload cepat, kontrol visibilitas, akses file master dari perangkat mana pun, kelola metadata           |

---

## 4. Peta Halaman & Hak Akses

| Rute                             | Akses  | Fungsi Utama                                                                           |
| -------------------------------- | ------ | -------------------------------------------------------------------------------------- |
| `/`                              | Publik | Masonry grid poster `is_public = true`, pencarian, filter kategori/tag, profil singkat |
| `/karya/{slug}`                  | Publik | Detail karya: zoom/lightbox, konsep, tools, tanggal, tombol Copy Link                  |
| `/login`                         | Tamu   | Login admin                                                                            |
| `/dashboard`                     | Admin  | Statistik, daftar semua poster (Public & Private), saklar visibilitas, unduh master    |
| `/dashboard/posters/create`      | Admin  | Form unggah poster baru                                                                |
| `/dashboard/posters/{id}/edit`   | Admin  | Form edit, ganti gambar, hapus karya                                                   |
| `/dashboard/posters/{id}/master` | Admin  | Unduh file master (terproteksi middleware auth)                                        |
| `/dashboard/profile`             | Admin  | Edit profil kreator & tautan sosial                                                    |

> Rute registrasi bawaan Breeze **dihapus**. Akun admin dibuat via seeder/artisan command.

---

## 5. Kebutuhan Fungsional

Prioritas: **P0** = wajib MVP, **P1** = penting, **P2** = nice-to-have.

### 5.1 Galeri Publik

#### FR-PUB-01 — Masonry Grid & Lazy Loading (P0)

- Grid masonry responsif (mis. 1 kolom mobile, 2 tablet, 3–4 desktop).
- Rasio aspek asli dipertahankan; **`width` dan `height` disimpan di DB** sehingga frontend dapat memakai `aspect-ratio` CSS untuk mereservasi ruang sebelum gambar dimuat.
- Gambar dimuat bertahap (`loading="lazy"` + `IntersectionObserver` bila perlu).
- Skeleton placeholder animasi selama gambar dimuat; transisi _fade-in_ saat selesai (Framer Motion).
- Pemuatan data bertahap (pagination/infinite scroll via Inertia) agar halaman awal ringan.

**Kriteria Penerimaan**

- Tidak ada poster yang terpotong pada rasio portrait, landscape, maupun persegi.
- CLS (Cumulative Layout Shift) < 0.1 pada halaman beranda.
- Skeleton tampil sebelum gambar, hilang tepat saat gambar siap.

#### FR-PUB-02 — Filter Kategori, Tag & Pencarian Instan (P0)

- Filter kategori (single select), tag (multi select), dan kata kunci judul.
- Pencarian _debounced_ (~300 ms), tanpa reload penuh halaman (Inertia `router.get` dengan `preserveState`, `preserveScroll`, `only`).
- Backend: kueri **case-insensitive `ILIKE`** pada PostgreSQL untuk judul.
- Status filter tercermin di query string (`/?q=typo&category=event&tags[]=neon`) sehingga dapat dibagikan/di-bookmark.
- Empty state yang jelas jika tidak ada hasil.

**Kriteria Penerimaan**

- Hasil tampil < 500 ms pada dataset ≤ 1.000 poster.
- Hanya poster `is_public = true` yang pernah muncul di hasil publik.

#### FR-PUB-03 — Lightbox & Zoom (P0)

- Klik poster membuka overlay layar penuh.
- Zoom in/out (scroll/pinch/tombol +/−), pan saat zoom, tutup via `Esc`/klik backdrop/tombol close.
- Navigasi prev/next antar karya pada hasil yang sedang ditampilkan (P1).
- Fokus dikelola (focus trap) dan aksesibel keyboard.
- Animasi buka/tutup memakai Framer Motion (`layoutId` shared element transition — P1).

#### FR-PUB-04 — URL Unik per Karya / Slug (P0)

- Setiap poster punya `slug` unik, dihasilkan otomatis dari judul (mis. `poster-konser-2026`), dapat diedit admin, collision ditangani dengan sufiks angka.
- Halaman `/karya/{slug}` hanya dapat diakses jika `is_public = true`; selain itu **404** (bukan 403, agar keberadaan arsip privat tidak bocor).
- Tombol **Copy Link** menyalin URL kanonis ke clipboard dengan feedback toast.
- Meta SEO & Open Graph (judul, deskripsi, `og:image` = versi display) agar pratinjau rapi di media sosial.

#### FR-PUB-05 — Panel Informasi Karya & Profil Kreator (P0)

- Informasi: judul, konsep/cerita desain, kategori, tag, software/tools, tanggal pembuatan.
- Profil singkat kreator: nama, bio, avatar (opsional), tautan kontak/media sosial.
- Tata letak panel: di samping gambar (desktop) atau di bawah (mobile).

### 5.2 Dasbor Admin

#### FR-ADM-01 — Autentikasi Tunggal (P0)

- Laravel Breeze (stack Inertia + React, tanpa opsi `--typescript` sehingga berupa JSX); **tanpa registrasi publik**.
- Rate limiting login, session aman, logout.
- Semua rute `/dashboard/*` dilindungi middleware `auth`.

#### FR-ADM-02 — Smart Upload / Dual-Version Processing (P0)

Saat satu file diunggah:

| Versi       | Lokasi                                               | Format                                                          | Akses                          |
| ----------- | ---------------------------------------------------- | --------------------------------------------------------------- | ------------------------------ |
| **Display** | `storage/app/public/posters/display/`                | WebP terkompresi (sisi terpanjang maks. ±2400 px, kualitas ±82) | Publik via `storage:link`      |
| **Master**  | `storage/app/private/posters/master/` (disk `local`) | File asli tanpa modifikasi (lossless)                           | **Hanya** via rute terproteksi |

- Nama file di-_randomize_ (UUID/ULID) — nama asli disimpan hanya sebagai metadata (`master_original_name`).
- Ekstrak dan simpan `width` & `height` dari file asli.
- Validasi: tipe `jpg, jpeg, png, webp, tiff`; ukuran maks. dikonfigurasi (default 50 MB); validasi dimensi minimum.
- Pemrosesan atomik: jika penyimpanan DB gagal, file yang sudah ditulis **dibersihkan** (rollback).
- Indikator progres upload di UI.
- _(P2)_ Thumbnail derivatif (±600 px) untuk grid agar lebih hemat bandwidth.

#### FR-ADM-03 — Saklar Visibilitas (P0)

- Kolom `is_public` (boolean) pada tabel `posters`.
- Toggle satu klik di daftar dasbor (optimistic UI + rollback saat gagal).
- Set `published_at` saat pertama kali dipublikasikan.
- Karya privat hanya tampak di dasbor.

#### FR-ADM-04 — Protected Download File Master (P0)

- Rute `GET /dashboard/posters/{poster}/master` di balik middleware `auth`.
- Respons berupa _streamed download_ dari disk privat dengan nama asli file.
- Path master **tidak pernah** diekspos ke frontend/props publik.
- Pengguna tidak login → redirect ke `/login`.

#### FR-ADM-05 — CRUD Karya, Kategori & Tag (P0)

- **Create/Update**: judul, slug, deskripsi/konsep, kategori, tag (buat tag baru secara dinamis — combobox _creatable_), tools, tanggal pembuatan, visibilitas, file gambar.
- **Replace image**: file lama (display & master) dihapus setelah penggantian sukses.
- **Delete**: konfirmasi dialog; menghapus record **dan** semua file terkait di storage (tidak ada file yatim).
- **Kategori**: CRUD sederhana (nama, slug, urutan).
- Daftar dasbor: pencarian, filter status (All/Public/Private), pagination, thumbnail, aksi cepat.

#### FR-ADM-06 — Statistik Dasbor (P1)

- Total karya, jumlah Public vs Private, total ukuran storage master, karya terbaru.

#### FR-ADM-07 — Pengaturan Profil Kreator (P1)

- Edit nama, bio, avatar, daftar tautan sosial (label + URL + ikon).

---

## 6. Kebutuhan Non-Fungsional

| Kategori            | Persyaratan                                                                                                                                                                                                   |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Performa**        | LCP < 2.5 s (4G), CLS < 0.1; eager-load relasi (tanpa N+1); indeks DB sesuai pola kueri                                                                                                                       |
| **Keamanan**        | File master di disk privat; CSRF; validasi via Form Request; rate-limit login; header keamanan; sanitasi input; tidak ada path file master di respons publik; validasi MIME sebenarnya (bukan hanya ekstensi) |
| **Aksesibilitas**   | Semantik HTML, alt text (dari judul), navigasi keyboard di lightbox, kontras memadai, hormati `prefers-reduced-motion`                                                                                        |
| **SEO**             | Meta title/description, Open Graph, canonical URL, sitemap.xml (P1)                                                                                                                                           |
| **Responsif**       | Mobile-first; breakpoint Tailwind standar                                                                                                                                                                     |
| **Maintainability** | Atomic Design, Clean Architecture, JSDoc + PropTypes untuk dokumentasi/validasi props, linter/formatter, test otomatis                                                                                        |
| **Observabilitas**  | Log kesalahan upload/pemrosesan; halaman error ramah                                                                                                                                                          |
| **Kompatibilitas**  | Browser modern (2 versi mayor terakhir Chrome, Firefox, Safari, Edge)                                                                                                                                         |

---

## 7. Arsitektur Sistem

### 7.1 Gambaran Umum

```
Browser (React + Inertia)
        │  Inertia visit / XHR
        ▼
Laravel (Routes → Middleware → Controller)
        │
        ▼
Application Layer (Actions / Services, DTO)
        │
        ▼
Domain Layer (Models, Enums, Contracts/Interfaces)
        │
        ▼
Infrastructure (Eloquent Repositories, Storage, Image Processor)
        │
        ▼
PostgreSQL  +  Filesystem (public / private disk)
```

### 7.2 Prinsip Clean Architecture (Backend)

- **Controller tipis** — hanya menerima request tervalidasi, memanggil Action/Service, mengembalikan `Inertia::render` / redirect.
- **Form Request** untuk validasi & otorisasi input.
- **Action class** satu tanggung jawab (Single Responsibility), mis. `CreatePosterAction`, `TogglePosterVisibilityAction`.
- **DTO** (Data Transfer Object) memisahkan data request dari model.
- **Repository interface** (`PosterRepositoryInterface`) di-bind ke implementasi Eloquent via Service Provider → mudah di-mock saat testing.
- **Service infrastruktur** terabstraksi lewat interface: `ImageProcessorInterface` (Intervention Image/Imagick), `PosterFileStorageInterface`.
- **API Resource / Presenter** untuk membentuk props Inertia (jangan kirim model mentah).
- **Policy** untuk otorisasi (`PosterPolicy`), meski hanya satu admin.
- **Enum** untuk nilai tetap (mis. `PosterVisibility`, `ImageDisk`).
- **Observer/Event** untuk pembersihan file saat model dihapus.

### 7.3 Struktur Direktori Backend (Usulan)

```
app/
├── Actions/
│   └── Poster/
│       ├── CreatePosterAction.php
│       ├── UpdatePosterAction.php
│       ├── DeletePosterAction.php
│       ├── ReplacePosterImageAction.php
│       └── TogglePosterVisibilityAction.php
├── DTOs/
│   ├── PosterData.php
│   └── PosterFilterData.php
├── Contracts/
│   ├── Repositories/
│   │   ├── PosterRepositoryInterface.php
│   │   ├── CategoryRepositoryInterface.php
│   │   └── TagRepositoryInterface.php
│   └── Services/
│       ├── ImageProcessorInterface.php
│       └── PosterFileStorageInterface.php
├── Repositories/
│   └── Eloquent/
│       ├── EloquentPosterRepository.php
│       └── ...
├── Services/
│   ├── Image/InterventionImageProcessor.php
│   └── Storage/PosterFileStorage.php
├── Http/
│   ├── Controllers/
│   │   ├── Public/{GalleryController, PosterShowController}.php
│   │   └── Admin/{DashboardController, PosterController, PosterMasterDownloadController, CategoryController, ProfileController}.php
│   ├── Requests/Admin/{StorePosterRequest, UpdatePosterRequest}.php
│   ├── Resources/{PosterResource, PosterCardResource, CategoryResource, TagResource}.php
│   └── Middleware/HandleInertiaRequests.php
├── Models/ (Poster, Category, Tag, Tool, CreatorProfile)
├── Enums/
├── Observers/PosterObserver.php
├── Policies/PosterPolicy.php
└── Providers/RepositoryServiceProvider.php
```

### 7.4 Prinsip Atomic Design (Frontend)

Hierarki komponen React dipisah berdasarkan kompleksitas:

| Level         | Definisi                                | Contoh di Proyek                                                                                                                                  |
| ------------- | --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Atoms**     | Elemen UI terkecil, tanpa logika bisnis | `Button`, `Input`, `Badge`, `Skeleton`, `Icon`, `Toggle`, `Text`, `Image` (wrapper lazy)                                                          |
| **Molecules** | Gabungan atom dengan fungsi tunggal     | `SearchInput`, `TagBadgeList`, `CopyLinkButton`, `VisibilitySwitch`, `FormField`, `ZoomControls`, `StatCard`                                      |
| **Organisms** | Bagian UI kompleks & mandiri            | `MasonryGrid`, `PosterCard`, `FilterBar`, `PosterLightbox`, `PosterInfoPanel`, `CreatorProfileCard`, `PosterForm`, `PosterTable`, `ImageUploader` |
| **Templates** | Kerangka layout tanpa data nyata        | `PublicLayout`, `DashboardLayout`, `GalleryTemplate`, `PosterDetailTemplate`                                                                      |
| **Pages**     | Template + data dari Inertia            | `Gallery/Index`, `Gallery/Show`, `Dashboard/Index`, `Dashboard/Posters/Create`, `Dashboard/Posters/Edit`                                          |

**Aturan:**

- Atom tidak boleh mengimpor molecule/organism (aliran dependensi satu arah ke bawah).
- Logika stateful/fetching dipisahkan ke **custom hooks** (`useDebouncedSearch`, `usePosterFilters`, `useLightbox`, `useCopyToClipboard`, `useImageUpload`).
- Komponen shadcn/ui ditempatkan di `components/ui` dan **dibungkus/di-extend** ke atoms/molecules sesuai kebutuhan, bukan dipakai langsung berserakan di pages.
- Props divalidasi dengan **PropTypes** dan didokumentasikan dengan **JSDoc** (`@typedef`) untuk bentuk data domain; gunakan _default props_/default parameter secara eksplisit.
- Komponen ditulis sebagai _function component_ berekstensi `.jsx`; hook berekstensi `.js`.
- Variasi gaya dengan `cva` (class-variance-authority) + utilitas `cn()`.

### 7.5 Struktur Direktori Frontend (Usulan)

```
resources/js/
├── app.jsx
├── components/
│   ├── ui/                  # shadcn/ui (generated)
│   ├── atoms/
│   ├── molecules/
│   ├── organisms/
│   └── templates/
├── pages/
│   ├── Gallery/{Index, Show}.jsx
│   ├── Auth/Login.jsx
│   └── Dashboard/
│       ├── Index.jsx
│       └── Posters/{Create, Edit}.jsx
├── hooks/
├── lib/                     # utils, cn(), formatters, constants
├── typedefs/                # JSDoc @typedef domain (Poster, Category, Tag, PageProps)
└── motion/                  # preset & variants Framer Motion reusable
resources/css/app.css        # Tailwind v4 (@import "tailwindcss"; @theme { ... })
```

### 7.6 Styling & Animasi

- **Tailwind CSS v4**: konfigurasi CSS-first (`@theme`), plugin `@tailwindcss/vite`; design token (warna, radius, font) didefinisikan sebagai CSS variables.
- **shadcn/ui** (mode JavaScript: `"tsx": false` pada `components.json`, alias path via `jsconfig.json`): `Button`, `Dialog`, `Input`, `Select`, `Combobox/Command`, `Switch`, `Sonner/Toast`, `AlertDialog`, `Table`, `DropdownMenu`, `Skeleton`, `Form`.
- **Framer Motion**: preset reusable di `motion/` — `fadeIn`, `staggerContainer`, `scaleIn`, transisi lightbox, animasi masuk kartu masonry. Wajib menghormati `prefers-reduced-motion`.
- Dark mode (P1) via class strategy.

---

## 8. Model Data (PostgreSQL)

### 8.1 Diagram Relasi (Ringkas)

```
categories 1 ──< posters >──< tags        (pivot: poster_tag)
                    │
                    └──< tools            (pivot: poster_tool)

users (admin tunggal)        creator_profiles (1 baris)
```

### 8.2 Tabel

**`posters`**

| Kolom                      | Tipe            | Catatan                           |
| -------------------------- | --------------- | --------------------------------- |
| `id`                       | bigint PK       |                                   |
| `category_id`              | FK → categories | nullable, `nullOnDelete`          |
| `title`                    | varchar(160)    | indeks trigram untuk `ILIKE`      |
| `slug`                     | varchar(180)    | **unique**                        |
| `description`              | text            | konsep/cerita desain              |
| `display_path`             | varchar         | path disk `public`                |
| `master_path`              | varchar         | path disk privat (tidak diekspos) |
| `master_original_name`     | varchar         | nama file asli                    |
| `master_mime`              | varchar(60)     |                                   |
| `master_size`              | bigint          | byte                              |
| `width`                    | unsigned int    | piksel master                     |
| `height`                   | unsigned int    | piksel master                     |
| `is_public`                | boolean         | default `false`, **indeks**       |
| `made_at`                  | date            | tanggal pembuatan karya           |
| `published_at`             | timestamp       | nullable                          |
| `created_at`, `updated_at` | timestamp       |                                   |

**`categories`**: `id`, `name`, `slug` (unique), `sort_order`, timestamps.
**`tags`**: `id`, `name`, `slug` (unique), timestamps. **`poster_tag`**: `poster_id`, `tag_id` (PK komposit).
**`tools`**: `id`, `name`, `slug` (unique). **`poster_tool`**: `poster_id`, `tool_id`.
**`creator_profiles`**: `id`, `name`, `headline`, `bio`, `avatar_path`, `links` (jsonb: `[{label, url, icon}]`), timestamps.
**`users`**: bawaan Laravel (admin tunggal).

### 8.3 Indeks & Performa

- `posters(is_public, published_at DESC)` — listing publik.
- `posters(category_id)`, unique `posters(slug)`.
- Ekstensi **`pg_trgm`** + indeks **GIN** pada `posters.title` (`gin_trgm_ops`) untuk mempercepat `ILIKE '%kata%'`.
- Query scope Eloquent: `scopePublic()`, `scopeSearch()`, `scopeInCategory()`, `scopeWithTags()`.

---

## 9. Alur Utama

### 9.1 Upload Poster

1. Admin mengisi form + memilih file → validasi klien (tipe/ukuran).
2. `StorePosterRequest` memvalidasi di server → membentuk `PosterData` (DTO).
3. `CreatePosterAction` dalam transaksi DB:
    - `ImageProcessor` membaca dimensi, membuat versi WebP.
    - `PosterFileStorage` menyimpan display → disk `public`, master → disk privat.
    - Simpan record poster, sinkronisasi tag/tools, buat slug unik.
4. Jika gagal → rollback DB dan hapus file yang sudah tertulis.
5. Redirect ke dasbor dengan flash message sukses.

### 9.2 Penghapusan & Pembersihan File

- `DeletePosterAction` → hapus record → `PosterObserver@deleted` menghapus file display & master.
- Penggantian gambar menghapus pasangan file lama **setelah** file baru berhasil tersimpan.
- _(P2)_ Artisan command terjadwal untuk mendeteksi file yatim.

### 9.3 Unduh Master

Login → klik "Unduh Master" → `PosterMasterDownloadController` (middleware `auth`) → `Storage::disk('local')->download(...)`.

---

## 10. Kontrak Data Inertia (Props)

Bentuk data didokumentasikan dengan JSDoc `@typedef` (di `resources/js/typedefs/`) dan divalidasi di komponen dengan PropTypes.

**`Gallery/Index`**

```js
/**
 * @typedef {Object} GalleryIndexProps
 * @property {{ data: PosterCard[], next_page_url: string|null }} posters
 * @property {{ q?: string, category?: string, tags?: string[] }} filters
 * @property {Category[]} categories
 * @property {Tag[]} tags
 * @property {CreatorProfile} creator
 */
```

**`PosterCard`**

```js
/**
 * @typedef {Object} PosterCard
 * @property {number} id
 * @property {string} title
 * @property {string} slug
 * @property {string} display_url
 * @property {number} width
 * @property {number} height
 * @property {Category} [category]
 */
```

**`Gallery/Show`**

```js
/**
 * @typedef {Object} PosterDetail
 * @extends PosterCard
 * @property {string} description
 * @property {string} made_at
 * @property {Tag[]} tags
 * @property {Tool[]} tools
 * @property {string} canonical_url
 *
 * @typedef {Object} GalleryShowProps
 * @property {PosterDetail} poster
 * @property {CreatorProfile} creator
 */
```

> Props publik **tidak** boleh memuat `master_path`, `master_*`, atau `is_public`.

---

## 11. Strategi Pengujian

| Level             | Alat                                                                                                    | Cakupan                                                                                                                                                   |
| ----------------- | ------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Unit (PHP)**    | Pest/PHPUnit                                                                                            | Actions, DTO, slug generator, image processor (mock)                                                                                                      |
| **Feature (PHP)** | Pest + RefreshDatabase                                                                                  | Auth, visibilitas (404 untuk privat), filter/ILIKE, upload dual-version, **download master hanya saat login**, cleanup file saat delete (`Storage::fake`) |
| **Frontend**      | Vitest + React Testing Library                                                                          | Atoms/molecules/organisms, custom hooks                                                                                                                   |
| **E2E (P1)**      | Playwright                                                                                              | Alur: login → upload → publish → lihat di galeri → buka lightbox → copy link                                                                              |
| **Kualitas Kode** | Laravel Pint, ESLint (plugin `react`, `react-hooks`, `jsx-a11y`), Prettier, (opsional) PHPStan/Larastan | Dijalankan di CI                                                                                                                                          |

---

## 12. Rencana Rilis (Milestone)

| Fase                          | Cakupan                                                                                                                                                      | Output                  |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------- |
| **M0 — Setup**                | Laravel + Breeze (stack Inertia + React, JSX), Tailwind v4, shadcn/ui, Framer Motion, PostgreSQL, hapus registrasi, seeder admin, struktur folder, linter/CI | Skeleton siap pakai     |
| **M1 — Fondasi Data & Admin** | Migrasi, model, repository, upload dual-version, CRUD poster/kategori/tag, toggle visibilitas, download master                                               | Dasbor fungsional       |
| **M2 — Galeri Publik**        | Masonry + lazy + skeleton, filter/pencarian ILIKE, halaman detail slug, panel info & profil                                                                  | Galeri publik MVP       |
| **M3 — Lightbox & Polish**    | Zoom/pan, animasi Framer Motion, Copy Link, SEO/OG, aksesibilitas                                                                                            | Pengalaman visual final |
| **M4 — Hardening & Rilis**    | Pengujian, optimasi performa, keamanan, deployment, backup                                                                                                   | Rilis v1.0              |

---

## 13. Metrik Keberhasilan

- Lighthouse (mobile) Performance ≥ 85, Accessibility ≥ 95, SEO ≥ 95.
- CLS < 0.1; LCP < 2.5 s.
- 0 kebocoran file master melalui URL publik (diverifikasi test otomatis).
- Waktu unggah → tampil di galeri (publik) < 10 detik untuk file ≤ 30 MB.
- Cakupan test fitur kritis (auth, visibilitas, download master, cleanup) = 100%.

---

## 14. Risiko & Mitigasi

| Risiko                                        | Dampak              | Mitigasi                                                                                     |
| --------------------------------------------- | ------------------- | -------------------------------------------------------------------------------------------- |
| File master besar memperlambat request upload | Timeout / UX buruk  | Naikkan batas PHP/Nginx; progres upload; opsi pemrosesan via queue (P1)                      |
| Storage penuh oleh file master                | Server error        | Statistik ukuran storage di dasbor; pembersihan file yatim; opsi disk S3-compatible (privat) |
| Kebocoran URL master                          | Karya asli tersebar | Disk privat, nama file acak, unduhan hanya via auth, tanpa path di props                     |
| Layout shift pada masonry                     | UX buruk            | Simpan `width`/`height`, pakai `aspect-ratio`, skeleton                                      |
| `ILIKE '%…%'` lambat saat data besar          | Pencarian lambat    | Indeks `pg_trgm` GIN                                                                         |
| Memori Imagick/GD saat memproses gambar besar | Crash proses        | Batasi dimensi, gunakan Imagick, resource limit, queue                                       |

---

## 15. Asumsi & Pertanyaan Terbuka

1. Apakah perlu thumbnail derivatif ±600 px untuk grid (disarankan, P2), selain versi display?
2. Lokasi deployment (VPS, shared hosting, container)? Menentukan opsi queue & storage.
3. Perlu bahasa ganda (ID/EN) atau cukup Bahasa Indonesia?
4. Apakah watermark pada versi display diinginkan?
5. Apakah `tools` cukup berupa tag bebas atau tabel master terkelola (usulan: tabel master)?
6. Perlu fitur _drag-and-drop reorder_ / pin karya unggulan di beranda?

---

## 16. Definition of Done (per Fitur)

- [ ] Memenuhi kriteria penerimaan pada PRD ini.
- [ ] Mengikuti struktur Atomic Design (FE) & Clean Architecture (BE).
- [ ] Tidak ada logika bisnis di controller / komponen presentasional.
- [ ] Test (unit/feature/komponen) lulus; lint & format bersih.
- [ ] Responsif, aksesibel, dan menghormati `prefers-reduced-motion`.
- [ ] Review kode & uji manual pada mobile + desktop.
