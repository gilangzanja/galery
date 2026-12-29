# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Laravel 13, Inertia.js v3, React 19 with TSX, Tailwind CSS v4, PostgreSQL, Pest 4, and Wayfinder.

## Users

- **Primary user:** a single creator/admin who owns and manages the poster archive.
- **Public audience:** visitors or clients who receive portfolio links or discover the public gallery.

The public experience is primarily for browsing, finding, understanding, and sharing poster work. The admin experience is for collecting, publishing, editing, and retaining original master files.

## Product Purpose

Poster Gallery is a private archive and public portfolio for poster artwork.

It makes poster work easy to publish and share while preserving high-resolution original files that remain inaccessible to public visitors. Success means:

- public work is presented without cropping and remains layout-stable;
- visitors can find work quickly through search and taxonomy filters;
- the creator can manage public/private visibility and poster metadata;
- original master files remain private and downloadable only by the authenticated admin.

## Positioning

Poster Gallery combines an editorial public portfolio with a private, creator-only archive.

Its differentiating mechanism is the dual-version model:

- a public WebP display derivative optimized for browsing;
- a private original master retained for archive and download.

## Operating Context

- The product operates as a responsive web application for modern desktop and mobile browsers.
- The public gallery is accessible without authentication.
- All `/dashboard/*` routes require the single authenticated admin account.
- Public routes must never expose master paths or private poster metadata.
- Admin work happens in a private dashboard and uses the existing warm, editorial visual language.

## Capabilities and Constraints

### MVP capabilities

- public gallery with category, tag, and search filtering;
- public poster detail pages with unique slugs;
- creator profile page with HTTPS social links;
- zoomable poster lightbox;
- copy-link sharing;
- responsive, lazy-loaded artwork presentation;
- public gallery pagination with shareable filter state;
- single-admin login and logout;
- dashboard statistics and public/private poster listing;
- poster create, edit, delete, and visibility controls;
- admin management for categories, tags, and tools;
- admin editing for creator profile details and social links;
- private master download;
- display/master dual-file processing;
- visible image validation and upload progress/error states.

### Confirmed constraints

- public registration is disabled;
- private posters must return 404 on public detail routes;
- public props must exclude master paths and master metadata;
- uploads are raster images and currently support JPEG, PNG, and WebP;
- uploaded display derivatives are WebP and stored publicly;
- original masters are stored on the private local disk;
- public poster queries must only include `is_public = true`;
- slug collisions must receive deterministic suffixes;
- display and master files should be cleaned up when persistence or replacement fails.

### Open decisions

- sitemap and full social SEO metadata remain P1/P2 work;
- 600 px thumbnails are P2;
- TIFF support is deferred until an appropriate decoder is available;

## Brand Commitments

- Product name: Poster Gallery.
- Visual direction: quiet luxury, editorial minimalism, warm alabaster, deep charcoal, heritage olive, and soft sage.
- Typography: editorial serif for display headings and clean sans-serif for interface copy.
- Tone: restrained, warm, considered, and concise.
- Avoid: loud promotional styling, generic SaaS card grids, excessive rounding, strong gradients, and purple/indigo defaults.

## Evidence on Hand

- Product requirements: `PRD.md`
- Visual direction: `DESIGN.md`
- Implementation plan: `tasks/plan.md`
- Task list: `tasks/todo.md`
- Public homepage, gallery, detail, and admin CRUD are implemented in the current React/Inertia application.
- Automated coverage exists for authentication, dashboard CRUD, public gallery/detail, image processing/storage, poster models, and schema.

## Product Principles

- **Preserve the work:** never crop poster art or expose private masters publicly.
- **Keep the archive calm:** interface density and motion should support collection review rather than compete with the artwork.
- **Separate public and private data:** public responses are intentionally allowlisted and private operations stay authenticated.
- **Make uploads safe and reversible:** validate content, store atomically, and clean partial files on failure.
- **Prefer direct workflows:** the admin should complete collection tasks without unnecessary navigation or abstraction.
- **Finish states matter:** loading, empty, validation, success, and failure states are part of the product, not afterthoughts.

## Accessibility & Inclusion

- Use semantic HTML and accessible labels for interactive controls.
- Preserve keyboard operation and visible focus throughout forms and lightbox interactions.
- Maintain at least 4.5:1 contrast for normal text and 3:1 for large text.
- Respect `prefers-reduced-motion`.
- Reserve layout space for images before loading to reduce cumulative layout shift.
- Do not rely on color alone to communicate public/private status or validation outcomes.
