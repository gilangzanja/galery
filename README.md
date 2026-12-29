# Zanja Gallery

Zanja Gallery adalah portofolio publik sekaligus arsip pribadi untuk karya
poster. Pengunjung dapat menjelajahi dan membagikan karya yang dipublikasikan,
sementara kreator mengelola poster dan mengunduh file master melalui dashboard
yang dilindungi autentikasi.

## Fitur

- Galeri publik dengan pencarian serta filter kategori dan tag.
- Halaman detail poster dengan URL unik.
- Profil kreator dan tautan sosial.
- Dashboard admin untuk mengelola poster, kategori, tag, dan tools.
- Pengaturan status publik atau privat untuk setiap poster.
- Pemrosesan gambar menjadi versi display WebP dan penyimpanan file master asli
  secara privat.
- Unduh file master hanya melalui rute admin terautentikasi.
- Antarmuka responsif dengan dukungan dark mode.

## Teknologi

- **Backend:** PHP 8.3+, Laravel 13, Eloquent ORM, Fortify.
- **Frontend:** Inertia.js v3, React 19, TypeScript, Tailwind CSS v4.
- **Routing frontend:** Laravel Wayfinder.
- **Database bawaan konfigurasi contoh:** SQLite. Laravel juga dikonfigurasi
  untuk MySQL, MariaDB, dan PostgreSQL.
- **Pemrosesan gambar:** PHP GD dengan dukungan WebP.
- **Pengujian:** Pest 4 dan PHPStan.

## Menjalankan secara lokal

### Prasyarat

- PHP 8.3 atau lebih baru dengan ekstensi standar yang dibutuhkan Laravel,
  serta GD, Fileinfo, dan PDO untuk database yang digunakan. GD perlu mendukung
  WebP untuk pemrosesan gambar.
- Composer.
- Node.js dan npm.
- SQLite, jika menggunakan konfigurasi database bawaan.

### Instalasi

1. Pasang dependensi PHP:

   ```bash
   composer install
   ```

2. Jika file `.env` belum ada, salin konfigurasi contoh. Di PowerShell:

   ```powershell
   Copy-Item .env.example .env
   ```

   Di macOS atau Linux:

   ```bash
   cp .env.example .env
   ```

3. Pastikan file database SQLite tersedia jika memakai SQLite:

   ```bash
   php -r "file_exists('database/database.sqlite') || touch('database/database.sqlite');"
   ```

4. Buat application key:

   ```bash
   php artisan key:generate
   ```

5. Atur `SEED_USER_PASSWORD` di `.env` dengan kata sandi lokal yang kuat.
   Seeder menggunakan email admin `gilang@gmail.com`; jangan gunakan kata
   sandi lokal tersebut di lingkungan produksi.

6. Jalankan migrasi dan buat akun admin:

   ```bash
   php artisan migrate --seed
   ```

7. Buat symbolic link untuk file display publik:

   ```bash
   php artisan storage:link
   ```

8. Pasang dependensi frontend:

   ```bash
   npm install
   ```

Jangan commit `.env` atau menaruh kata sandi dan kredensial lain ke dalam
repository.

### Menjalankan aplikasi

Buka dua terminal dari root proyek.

Terminal pertama:

```bash
php artisan serve
```

Terminal kedua:

```bash
npm run dev
```

Buka URL lokal yang ditampilkan oleh `php artisan serve` di browser. Masuk ke
`/login` menggunakan akun yang dibuat oleh seeder.

## Perintah pengembangan

| Perintah | Kegunaan |
| --- | --- |
| `npm run dev` | Menjalankan Vite untuk pengembangan frontend. |
| `npm run build` | Membuat build frontend untuk produksi. |
| `npm run check` | Menjalankan pemeriksaan frontend melalui Vite Plus. |
| `npm run types:check` | Memeriksa tipe TypeScript. |
| `php artisan test` | Menjalankan tes Pest. |
| `composer test` | Menjalankan pemeriksaan format PHP, PHPStan, dan tes aplikasi. |
| `composer run lint` | Memformat kode PHP menggunakan Pint. |

## Ringkasan arsitektur

```text
Browser
  └── Inertia + React pages
        ↕ props dan navigasi Inertia
Laravel routes
  └── Controllers → Form Requests / Services → Eloquent dan Storage
```

- `routes/web.php` mendefinisikan halaman galeri publik dan rute dashboard.
- `app/Http/Controllers` menangani permintaan HTTP; validasi formulir berada di
  `app/Http/Requests`.
- `app/Services` memuat alur aplikasi seperti pengelolaan poster dan pemrosesan
  gambar.
- `app/Models` berisi model Eloquent dan relasi database.
- `resources/js/pages` berisi halaman React yang dirender melalui Inertia.
- `resources/js/components`, `hooks`, dan `layouts` berisi UI dan logika frontend
  yang digunakan ulang.
- `resources/js/routes` berisi fungsi rute yang dihasilkan Wayfinder.
- `database/migrations` dan `database/seeders` mengelola skema dan data awal.
- `tests` berisi tes fitur dan unit.

Gambar display disimpan pada disk publik Laravel dan dapat diakses melalui
`storage:link`. File master disimpan pada disk lokal privat dan hanya disajikan
melalui endpoint unduhan yang memerlukan autentikasi.

## Dokumen proyek

- [Kebutuhan produk](PRD.md)
- [Ringkasan produk](PRODUCT.md)
- [Sistem desain](DESIGN.md)
- [Rencana implementasi](tasks/plan.md)
- [Daftar tugas](tasks/todo.md)
