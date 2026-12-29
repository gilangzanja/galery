# Implementation Tasks: Poster Gallery & Private Archive

## Task 1: Hardening single-admin authentication

**Description:** Disable public registration while retaining the existing
Fortify login, reset-password, session, logout, and login throttling behavior.
Seed the single admin account through the existing seeder convention and update
auth tests to assert the intended boundary.

**Acceptance criteria:**

- [ ] `/login` works for the seeded admin and login attempts remain throttled.
- [x] Registration endpoints and registration UI are unavailable.
- [x] Protected dashboard routes redirect guests to `/login`.

**Verification:**

- [ ] `php artisan test --compact tests/Feature/Auth tests/Feature/DashboardTest.php`
- [x] Inspect route list to confirm registration routes are absent.

**Dependencies:** None

**Files likely touched:**

- `config/fortify.php`
- `database/seeders/DatabaseSeeder.php`
- `tests/Feature/Auth/RegistrationTest.php`
- `tests/Feature/Auth/AuthenticationTest.php`

**Estimated scope:** Small

## Task 2: Creating poster domain schema and models

**Description:** Add migrations, Eloquent models, relationships, casts, scopes,
factories, and any enums needed for posters, categories, tags, tools, pivot
relations, and creator profile data. Include indexes required by public listing,
visibility, slug, category, and PostgreSQL search.

**Acceptance criteria:**

- [x] Fresh migrations create all PRD P0 tables and constraints.
- [x] Poster relationships and public/search/category/tag scopes are reusable.
- [x] Factories can create public/private posters with taxonomy for feature tests.

**Verification:**

- [x] `php artisan migrate:fresh --env=testing`
- [x] Run focused model/scope tests and `php artisan test --compact`.

**Dependencies:** Task 1

**Files likely touched:**

- `database/migrations/*poster*.php`
- `app/Models/Poster.php`
- `app/Models/Category.php`
- `app/Models/Tag.php`
- `app/Models/Tool.php`
- `app/Models/CreatorProfile.php`
- `database/factories/*Factory.php`

**Estimated scope:** Medium

## Task 3: Defining atomic image processing and storage flow

**Description:** Implement image validation, dimension extraction, randomized
master storage, WebP display generation, DTOs, service contracts, and the
create/replace/delete actions. Ensure DB and filesystem failures clean up
partially written files and never expose master paths.

**Acceptance criteria:**

- [ ] Valid raster uploads produce a public display file and private original master.
- [ ] Width, height, MIME, size, and original filename are persisted correctly.
- [ ] Invalid files, DB failures, and replacement failures clean up all new files.
- [ ] Slugs are generated from titles and collisions receive deterministic suffixes.

**Verification:**

- [ ] Unit tests mock the processor/storage contracts and cover slug collisions.
- [ ] Feature tests use `Storage::fake` for create, replace, delete, and rollback.

**Dependencies:** Task 2

**Files likely touched:**

- `app/Actions/Poster/*`
- `app/Contracts/Services/*`
- `app/Services/Image/*`
- `app/Services/Storage/*`
- `app/DTOs/PosterData.php`
- `app/Observers/PosterObserver.php`
- `tests/Unit/*Poster*Test.php`

**Estimated scope:** Large; split processor/storage and action work if implementation exceeds one focused session.

## Checkpoint: After Tasks 1-3

- [ ] Auth boundary, migrations, factories, and storage contracts are stable.
- [ ] Focused tests pass before adding controllers or UI.

## Task 4: Implementing admin poster CRUD and protected download

**Description:** Add thin admin controllers, Form Requests, Policy, Resources,
Wayfinder routes, and endpoints for create/update/delete, taxonomy assignment,
visibility changes, and streamed master download.

**Acceptance criteria:**

- [x] Authenticated admin can create/edit/delete posters and manage category/tag/tool metadata.
- [ ] Private posters are excluded from public responses and private detail routes return 404.
- [ ] Master download streams from the private disk with the original filename only to authenticated users.

**Verification:**

- [ ] `php artisan test --compact tests/Feature/Poster`
- [ ] Assert guest redirect, private 404, successful download, and no master path in public props.

**Dependencies:** Task 3

**Files likely touched:**

- `app/Http/Controllers/Admin/*`
- `app/Http/Requests/Admin/*`
- `app/Http/Resources/*Poster*Resource.php`
- `app/Policies/PosterPolicy.php`
- `routes/web.php`
- `routes/*`

**Estimated scope:** Large; keep public controllers in Task 7.

## Task 5: Building dashboard listing and visibility controls

**Description:** Add the authenticated dashboard data contract for all posters,
search/status filters, pagination, quick visibility toggle with published
timestamp semantics, and P1 statistics if the existing schema supports it
without expanding the MVP model unnecessarily.

**Acceptance criteria:**

- [ ] Dashboard lists public and private posters with status, thumbnail, metadata, and pagination.
- [ ] Visibility toggle updates `is_public` and sets `published_at` only on first publication.
- [ ] Failed toggle responses can be rolled back by the client.

**Verification:**

- [ ] Feature tests cover filters, pagination, publish timestamp, and authorization.
- [ ] Frontend tests cover optimistic success and rollback failure paths.

**Dependencies:** Task 4

**Files likely touched:**

- `app/Http/Controllers/Admin/DashboardController.php`
- `app/Actions/Poster/TogglePosterVisibilityAction.php`
- `resources/js/pages/dashboard.tsx`
- `resources/js/components/organisms/*`
- `tests/Feature/DashboardTest.php`

**Estimated scope:** Medium

## Task 6: Adding admin poster management UI

**Description:** Build the admin create/edit forms, file uploader with client
validation/progress, taxonomy controls, delete confirmation, dashboard table,
and protected download actions using existing UI components and Wayfinder.

**Acceptance criteria:**

- [ ] Admin can submit create/edit forms and see validation errors without losing valid state.
- [ ] Upload UI communicates progress and accepted type/size constraints.
- [ ] Delete requires confirmation; download action never renders a master URL in public components.

**Verification:**

- [ ] `npm run check`
- [ ] `npm run types:check`
- [ ] Browser/manual check of create, edit, delete, visibility, and download flows.

**Dependencies:** Task 4, Task 5

**Files likely touched:**

- `resources/js/pages/dashboard/posters/*`
- `resources/js/components/atoms/*`
- `resources/js/components/molecules/*`
- `resources/js/components/organisms/*`
- `resources/js/hooks/useImageUpload.*`

**Estimated scope:** Large; split form and table UI if necessary.

## Checkpoint: After Tasks 4-6

- [ ] Admin can complete the upload-to-download lifecycle.
- [ ] Feature and frontend checks pass with no public master leakage.

## Task 7: Implementing public gallery queries and presenters

**Description:** Add public gallery/show controllers, query filters, pagination,
Inertia resources/presenters, creator profile props, and canonical slug lookup.
Use case-insensitive title search and preserve filter state in query strings.

**Acceptance criteria:**

- [ ] Gallery returns only public posters with category/tag filters and debounced-search-compatible query parameters.
- [x] Public gallery uses numbered pagination and retains active filters in page links.
- [ ] Public resources contain display data only and omit all master fields.

**Verification:**

- [ ] Feature tests cover public-only results, filters, empty results, pagination, and private slug 404.
- [ ] Test production PostgreSQL `ILIKE` behavior where the environment supports it.

**Dependencies:** Task 4

**Files likely touched:**

- `app/Http/Controllers/Public/*`
- `app/DTOs/PosterFilterData.php`
- `app/Http/Resources/Poster*Resource.php`
- `routes/web.php`
- `tests/Feature/PublicGalleryTest.php`

**Estimated scope:** Medium

## Task 8: Building responsive public gallery UI

**Description:** Replace the placeholder welcome page with the editorial
quiet-luxury gallery header, filter bar, responsive masonry grid, aspect-ratio
reservation, lazy loading, skeletons, fade-in states, empty state, and creator
profile preview according to DESIGN tokens.

**Acceptance criteria:**

- [ ] Portrait, landscape, and square posters preserve their original ratio without cropping.
- [ ] Search/filter state updates through Inertia without full reload and remains shareable.
- [ ] Skeletons render before image readiness and motion respects reduced-motion preferences.
- [ ] Layout follows the specified warm alabaster/charcoal/olive editorial system.

**Verification:**

- [ ] `npm run check`
- [ ] `npm run types:check`
- [ ] Browser check at mobile/tablet/desktop widths with CLS observation.

**Dependencies:** Task 7

**Files likely touched:**

- `resources/js/pages/gallery/index.tsx`
- `resources/js/components/atoms/*`
- `resources/js/components/molecules/*`
- `resources/js/components/organisms/*`
- `resources/css/app.css`

**Estimated scope:** Large; split visual shell and gallery interaction if necessary.

## Task 9: Implementing public poster detail and sharing metadata

**Description:** Add the detail page with poster information, concept, category,
tags, tools, made date, creator profile, canonical URL, SEO title/description,
Open Graph display image, and copy-link molecule.

**Acceptance criteria:**

- [x] Public detail is reachable by unique slug and private/nonexistent slugs return 404.
- [x] Detail panel is beside the image on desktop and below it on mobile.
- [x] Copy Link writes the canonical URL and shows success/error feedback.
- [x] Head metadata uses the poster display image and contains no master path.
- [x] Public creator profile displays biography and allowlisted HTTPS social links, editable by the admin.

**Verification:**

- [x] Feature tests assert canonical props and private 404 behavior.
- [ ] Browser/manual check of responsive layout and clipboard feedback.

**Dependencies:** Task 7, Task 8

**Files likely touched:**

- `app/Http/Controllers/Public/PosterShowController.php`
- `resources/js/pages/gallery/show.tsx`
- `resources/js/components/molecules/copy-link-button.tsx`
- `resources/js/components/organisms/poster-info-panel.tsx`
- `resources/js/typedefs/*`

**Estimated scope:** Medium

## Checkpoint: After Tasks 7-9

- [ ] Public gallery, filtering, detail, and canonical sharing flow work end-to-end.
- [ ] Responsive and no-cropping acceptance criteria are manually checked.

## Task 10: Adding accessible lightbox and zoom interactions

**Description:** Add full-screen poster lightbox with keyboard/backdrop close,
focus management, zoom in/out, pan, optional previous/next navigation, and
Framer Motion transitions with reduced-motion fallback.

**Acceptance criteria:**

- [ ] Lightbox opens from a poster, closes via Escape/backdrop/close control, and traps focus.
- [ ] Zoom and pan work with controls and pointer/touch-friendly interactions.
- [ ] Reduced-motion users receive a non-animated equivalent.

**Verification:**

- [ ] Component tests cover open/close, keyboard behavior, and zoom state boundaries.
- [ ] Browser/manual check with keyboard and reduced-motion emulation.

**Dependencies:** Task 8, Task 9

**Files likely touched:**

- `resources/js/components/organisms/poster-lightbox.tsx`
- `resources/js/components/molecules/zoom-controls.tsx`
- `resources/js/hooks/useLightbox.*`
- `resources/js/motion/*`
- `tests/frontend/*`

**Estimated scope:** Medium

## Task 11: Hardening security, performance, SEO, and release checks

**Description:** Add security headers/input hardening as appropriate, sitemap and
error states, observability for processing failures, database/query indexes,
critical regression tests, CI-aligned lint/type/build checks, and manual
Lighthouse/mobile verification.

**Acceptance criteria:**

- [ ] Critical auth, visibility, master download, upload rollback, and file cleanup paths have regression tests.
- [ ] No master file path or private metadata appears in public props, HTML, or URLs.
- [ ] Lint, type checks, production build, and focused tests pass.
- [ ] Performance checks target LCP < 2.5s, CLS < 0.1, and Lighthouse thresholds from the PRD.

**Verification:**

- [ ] `npm run check`
- [ ] `npm run types:check`
- [ ] `npm run build`
- [ ] `php artisan test --compact`
- [ ] `vendor/bin/pint --dirty --format agent`
- [ ] Lighthouse and browser security/manual checks recorded for mobile and desktop.

**Dependencies:** Task 10

**Files likely touched:**

- `app/Http/Middleware/*`
- `app/Exceptions/*`
- `routes/web.php`
- `tests/Feature/*`
- `.github/workflows/tests.yml`

**Estimated scope:** Large; split deployment/observability from test hardening when implementation begins.

## Final Checkpoint

- [ ] All task acceptance criteria are met.
- [ ] All automated verification commands pass.
- [ ] Open product questions are resolved or explicitly deferred.
- [ ] Human review completed before implementation is considered ready for release.
