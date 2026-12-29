# DESIGN.md — Editorial Quiet Luxury & Lifestyle Web Design

Dokumen ini mendefinisikan sistem desain, arah visual (_art direction_), dan spesifikasi komponen antarmuka berdasarkan referensi desain yang diberikan. Konsep utama desain ini memadukan estetika **Quiet Luxury**, **Editorial Minimalism**, dan kehangatan komunitas eksklusif modern.

---

## 1. Filosofi & Karakter Desain (Visual Identity)

- **Vibe & Suasana:** Eksklusif namun ramah, tenang (_unhurried_), berkelas (_refined_), dan autentik. Menghindari kesan korporat yang kaku maupun kemewahan yang mencolok.
- **Pendekatan Visual:** Menggabungkan tipografi editorial klasik dengan tata letak modern yang lapang (_generous whitespace_) serta galeri foto bergaya kolase kasual (_candid scrapbook_) untuk menonjolkan sisi humanis.
- **Prinsip Utama:**
    1. **Restraint (Pengendalian):** Menggunakan sedikit elemen di layar agar setiap teks dan foto memiliki ruang bernapas.
    2. **Warmth (Kehangatan):** Menggunakan palet warna krem alami dan fotografi pencahayaan natural alih-alih warna putih steril (`#FFFFFF`) dan hitam pekat (`#000000`).
    3. **Editorial Contrast:** Memadukan huruf _serif_ berkarakter dengan _sans-serif_ geometris yang bersih.

---

## 2. Palet Warna (Color System)

Palet warna terinspirasi dari nuansa alam lapangan golf klasik—krem linen, hijau zaitun (_olive_), dan arang gelap (_charcoal_).

| Token                | Nama Warna                 | Kode Hex  | Penggunaan                                                              |
| :------------------- | :------------------------- | :-------- | :---------------------------------------------------------------------- |
| `--bg-canvas`        | **Warm Alabaster / Cream** | `#F3F2EA` | Warna latar belakang utama halaman (_page canvas_).                     |
| `--text-primary`     | **Deep Charcoal Ink**      | `#1C1C1A` | Teks judul utama (_headline_) dan label tombol utama.                   |
| `--text-secondary`   | **Muted Taupe Gray**       | `#4A4A45` | Teks paragraf pendukung (_subheadline_) dan _eyebrow text_.             |
| `--accent-olive`     | **Heritage Olive Gold**    | `#73712A` | Teks penekanan (_italic emphasis_) pada judul utama.                    |
| `--accent-highlight` | **Soft Sage Tint**         | `#E7E6D4` | Latar belakang blok sorotan (_highlight_) di belakang teks aksen judul. |
| `--surface-elevated` | **Pure Crisp White**       | `#FFFFFF` | Latar belakang tombol aksi (_CTA Button_).                              |

---

## 3. Tipografi (Typography)

Sistem tipografi mengandalkan kontras antara gaya **Editorial Serif** untuk pernyataan emosional dan **Clean Sans-Serif** untuk keterbacaan fungsional.

### Rekomendasi Font Family

- **Display / Heading (Serif):** _Newsreader_, _Playfair Display_, _Instrument Serif_, atau _Cormorant Garamond_.
- **UI / Body / Overline (Sans-Serif):** _Inter_, _Plus Jakarta Sans_, atau _Helvetica Neue_.

### Skala & Hirarki Teks

1. **Eyebrow / Overline (`MEMBERSHIP`)**
    - **Font:** Sans-Serif, Medium (`500`)
    - **Ukuran:** `11px` – `12px` (`0.75rem`)
    - **Transformasi:** `UPPERCASE`
    - **Letter Spacing:** `0.15em` (lebar/renggang)
    - **Warna:** `#4A4A45`

2. **Main Headline (`Membership in the 16th hole is not transactional.`)**
    - **Font:** Serif, Regular (`400`)
    - **Ukuran:** `40px` – `52px` (`2.5rem` – `3.25rem` pada desktop)
    - **Line Height:** `1.15`
    - **Letter Spacing:** `-0.02em`
    - **Warna:** `#1C1C1A`

3. **Headline Accent (`It is considered over time.`)**
    - **Font:** Serif, Italic (`400i`)
    - **Warna Teks:** `#73712A`
    - **Styling Khusus:** Diberi latar belakang blok _highlight_ warna `#E7E6D4` dengan sedikit _padding_ horizontal (`4px 10px`) untuk menciptakan efek stabilo editorial yang halus.

4. **Subheadline / Body Copy**
    - **Font:** Sans-Serif, Regular (`400`)
    - **Ukuran:** `15px` – `16px` (`0.95rem` – `1rem`)
    - **Line Height:** `1.6`
    - **Max Width:** `460px` – `520px` (dibatasi maksimal 2–3 baris agar tetap simetris di tengah).
    - **Warna:** `#4A4A45`

5. **Button Label (`Apply`)**
    - **Font:** Sans-Serif, Medium (`500`)
    - **Ukuran:** `14px` (`0.875rem`)
    - **Warna:** `#1C1C1A`

---

## 4. Tata Letak & Spasi (Layout & Spacing)

- **Perataan (Alignment):** Rata tengah (_Center-aligned_) untuk seluruh blok teks dan tombol di bagian atas (_Hero / Section Header_).
- **Whitespace (Ruang Kosong):**
    - Jarak atas dari tepi layar ke _Eyebrow_: `80px` – `100px`.
    - Jarak antar elemen teks (`Eyebrow` $\rightarrow$ `Headline` $\rightarrow$ `Subheadline` $\rightarrow$ `Button`): `16px` – `24px`.
    - Jarak dari tombol CTA ke galeri foto di bawahnya: `56px` – `72px`.
- **Full-Bleed Gallery:** Baris galeri foto di bagian bawah membentang penuh selebar _viewport_ (`100vw`) dengan kartu foto paling kiri dan paling kanan terpotong sebagian oleh tepi layar (_edge-bleed_) untuk memberi kesan ruang yang luas dan berkesinambungan.

---

## 5. Komponen UI & Elemen Visual

### A. Tombol Aksi Utama (Primary CTA Button)

- **Bentuk:** Persegi panjang dengan sudut membulat lembut (_Rounded Rectangle_, `border-radius: 8px`).
- **Ukuran & Padding:** `padding: 12px 28px`.
- **Warna:** Latar `#FFFFFF`, teks `#1C1C1A`.
- **Efek:** Bayangan sangat halus (`box-shadow: 0 2px 8px rgba(28, 28, 26, 0.04)`). Pada kondisi _hover_, berikan transisi elevasi ringan (`transform: translateY(-2px)`) atau perubahan latar ke `#FAF9F5`.

### B. Galeri Foto Kolase Miring (Tilted Staggered Photo Cards)

Komponen ciri khas pada desain ini adalah deretan 5 kartu foto bergaya _editorial lookbook_ yang disusun secara organik:

- **Bentuk Kartu:** Rasio aspek vertikal/potret (`3:4` atau `4:5`) dengan sudut membulat (`border-radius: 14px`).
- **Rotasi & Posisi Vertikal (Staggered Rhythm):**
    - **Kartu 1 (Kiri - terpotong tepi):** Rotasi `-6deg`, posisi vertikal sedikit turun (`translateY(24px)`).
    - **Kartu 2 (Kiri-Tengah):** Rotasi `-2deg`, posisi vertikal paling tinggi (`translateY(-16px)`).
    - **Kartu 3 (Tengah):** Rotasi `1.5deg`, posisi vertikal netral (`translateY(12px)`).
    - **Kartu 4 (Kanan-Tengah):** Rotasi `-2.5deg`, posisi vertikal naik (`translateY(-10px)`).
    - **Kartu 5 (Kanan - terpotong tepi):** Rotasi `6.5deg`, posisi vertikal turun (`translateY(28px)`).
- **Interaksi (Opsional):** Saat kursor diarahkan (_hover_), kartu dapat meluruskan rotasinya perlahan (`rotate(0deg) scale(1.03)`) dengan transisi halus (`cubic-bezier(0.22, 1, 0.36, 1)`).

---

## 6. Arahan Fotografi (Art Direction)

Agar tampilan web konsisten dengan referensi, aset foto harus mengikuti kriteria berikut:

- **Gaya Pengambilan Gambar:** _Candid_, dokumenter gaya hidup (_lifestyle editorial_), dan natural. Hindari foto stok yang berpose kaku menghadap kamera.
- **Subjek & Cerita:** Menampilkan keakraban, interaksi antaranggota, momen santai di lapangan, serta gaya busana _modern golf apparel_ (kasual, rapi, warna netral/bumi).
- **Pencahayaan & Tone Warna:** Cahaya matahari alami (_golden hour_ atau siang yang lembut) dengan _color grading_ hangat, kontras lembut, dan saturasi warna hijau yang natural (tidak terlalu neon).

---

## 7. Token CSS Siap Pakai (Developer Reference)

```css
:root {
    /* Colors */
    --bg-canvas: #f3f2ea;
    --text-primary: #1c1c1a;
    --text-secondary: #4a4a45;
    --accent-olive: #73712a;
    --accent-highlight: #e7e6d4;
    --surface-button: #ffffff;

    /* Typography */
    --font-serif: 'Newsreader', 'Playfair Display', Georgia, serif;
    --font-sans: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;

    /* Radii */
    --radius-button: 8px;
    --radius-card: 14px;

    /* Transitions */
    --transition-smooth: all 0.4s cubic-bezier(0.22, 1, 0.36, 1);
}
```
