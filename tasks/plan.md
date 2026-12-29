# Implementation Plan: Poster Gallery & Private Archive

## Overview

Membangun aplikasi portofolio poster dengan galeri publik dan arsip privat untuk
satu kreator/admin. Implementasi mengikuti Laravel 13 + Inertia v3 + React,
Tailwind v4, dan struktur Clean Architecture/Atomic Design yang diarahkan oleh
PRD dan DESIGN. Versi MVP memprioritaskan alur yang dapat dipakai end-to-end:
admin login, upload poster menjadi display/master, kelola metadata dan
visibilitas, lalu pengunjung menelusuri poster publik melalui galeri, detail
slug, dan lightbox.

Kondisi awal yang ditemukan:

- Starter kit sudah memiliki Fortify, Inertia React, Wayfinder, layout auth/app,
  dan komponen UI dasar.
- `routes/web.php` masih hanya merender welcome/dashboard placeholder.
- Database baru berisi tabel bawaan user/cache/jobs; model domain poster belum
  ada.
- `resources/js/app.tsx` masih menggunakan entry `.tsx`, walaupun PRD
  mendeskripsikan JSX. Perubahan ke JSX dilakukan hanya bila dibutuhkan oleh
  implementasi dan harus menjaga bundling yang ada.
- Storage `local` sudah menunjuk ke `storage/app/private` dan disk `public`
  sudah tersedia untuk display.

## Architecture Decisions

- **Backend layering:** controller tipis, Form Request untuk validasi, Action
  untuk use case, DTO/Resource untuk kontrak data, Policy untuk otorisasi, dan
  service contract untuk image processing/storage.
- **Storage boundary:** file master hanya di disk `local`; file display berada
  di disk `public`. Props publik tidak memuat path atau metadata master.
- **Data model:** `posters`, `categories`, `tags`, `tools`, pivot tables, dan
  `creator_profiles`; poster menyimpan dimensi asli, slug unik, visibilitas,
  tanggal publikasi, serta metadata file.
- **Frontend boundary:** pages menerima props Inertia, komponen domain
  dikelompokkan menurut Atomic Design, dan route calls memakai Wayfinder.
- **Public query contract:** filter/pencarian dipertahankan di query string dan
  listing publik selalu membatasi `is_public = true`.
- **MVP scope:** fokus pada P0. Statistik, profil kreator, SEO sitemap,
  navigasi prev/next lightbox, thumbnail derivatif, dan dark mode dikerjakan
  sebagai P1/P2 setelah jalur inti stabil.

## Dependency Graph

```text
Auth policy/config
        │
        ▼
Schema + models + factories
        │
        ├──────────────► Admin upload/storage actions
        │                         │
        │                         ▼
        │                 Admin CRUD/visibility/download
        │
        └──────────────► Public query/resources
                                  │
                                  ▼
                         Gallery/detail pages
                                  │
                                  ▼
                         Lightbox/SEO/accessibility
```

## Task List

### Phase 1: Foundation & Admin Boundary

- Task 1: Harden single-admin authentication and remove public registration.
- Task 2: Create poster domain schema, models, relationships, and test factories.
- Task 3: Define image-processing/storage contracts and atomic poster creation flow.

### Checkpoint: Foundation

- [ ] Migrations run on the configured test database.
- [ ] Admin login works and registration routes are unavailable.
- [ ] Contract/action tests cover slug collision and file cleanup failure paths.

### Phase 2: Admin Vertical Slice

- Task 4: Implement admin poster CRUD, metadata taxonomy, and protected master download.
- Task 5: Implement dashboard listing, filters, statistics baseline, and visibility toggle.
- Task 6: Add admin React forms and dashboard UI for upload/edit/delete/download.

### Checkpoint: Admin MVP

- [ ] Authenticated admin can upload, edit, publish/unpublish, delete, and download a master.
- [ ] Unauthenticated requests cannot access dashboard or master files.
- [ ] Display/master files are cleaned up on delete and replacement.

### Phase 3: Public Gallery Vertical Slice

- Task 7: Implement public gallery query, filters, pagination, and presenter contracts.
- Task 8: Implement public gallery masonry UI with reserved aspect ratio, lazy loading, and empty states.
- Task 9: Implement public slug detail page, creator information, and canonical sharing metadata.

### Checkpoint: Public MVP

- [ ] Only public posters appear in gallery/search/detail routes.
- [ ] Poster dimensions prevent layout shift and poster images are never cropped.
- [ ] Query filters are bookmarkable and detail URLs return 404 for private posters.

### Phase 4: Interaction & Release Hardening

- Task 10: Add accessible lightbox zoom/pan, copy-link feedback, and reduced-motion behavior.
- Task 11: Add security/performance/SEO hardening and critical feature regression coverage.

### Checkpoint: Complete

- [ ] Focus, keyboard, contrast, alt text, and reduced-motion requirements pass manual review.
- [ ] Critical auth, visibility, download, upload, filter, and cleanup tests pass.
- [ ] `npm run check`, `npm run types:check`, focused Pest tests, and production build pass.
- [ ] Lighthouse/performance and master-file leakage checks are recorded before release.

## Risks and Mitigations

| Risk                                                 | Impact | Mitigation                                                                                                                                            |
| ---------------------------------------------------- | ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Large image processing exhausts memory or times out  | High   | Validate file size/dimensions, isolate processor behind a contract, log failures, and leave queue processing as a P1 extension.                       |
| Master files become publicly reachable               | High   | Keep master on private disk, expose only an authenticated streamed download, and add tests asserting no master path in public props.                  |
| Image replacement leaves orphaned files              | High   | Write new files first, commit metadata transactionally, delete old pair only after success, and test rollback cleanup with `Storage::fake`.           |
| Masonry causes cumulative layout shift               | Medium | Persist original dimensions, render `aspect-ratio`, and use skeleton/fade-in states.                                                                  |
| PostgreSQL-specific search differs from SQLite tests | Medium | Keep production query semantics explicit, add database-aware feature coverage, and use portable fallback only where required by the test environment. |
| Existing starter auth still exposes registration     | Medium | Disable Fortify registration feature/routes and update related tests rather than relying on UI hiding.                                                |
| Scope grows through unresolved product choices       | Medium | Keep P0 tasks isolated; defer open decisions to explicit follow-up before implementing P1/P2 behavior.                                                |

## Open Questions

- Apakah thumbnail derivatif sekitar 600px diperlukan pada MVP?
- Deployment target-nya VPS, shared hosting, container, atau Laravel Cloud?
- Apakah UI hanya Bahasa Indonesia atau perlu ID/EN?
- Apakah display image perlu watermark?
- Apakah `tools` berupa free-form tags atau tabel master terkelola?
- Apakah perlu drag-and-drop reorder/pin karya unggulan?
- Apakah statistik dan profil kreator masuk MVP atau tetap P1?

## References

- Requirements: `PRD.md`
- Visual direction: `DESIGN.md`
- Existing auth/routing baseline: `routes/web.php`, `config/fortify.php`,
  `app/Providers/FortifyServiceProvider.php`
- Existing frontend entry/layout baseline: `resources/js/app.tsx`,
  `resources/js/pages/welcome.tsx`, `resources/css/app.css`
