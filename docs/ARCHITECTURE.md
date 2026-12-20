# Architecture & Engineering Rationale

## 1. What We Are Building

**SAFFY** is a mobile-first, black-and-white photography portfolio and studio management platform covering **Portrait**, **Wedding**, **Editorials**, **Client Reviews**, a **Booking Inquiry Desk**, and a **Protected Admin Studio** (`/admin`) for uploading and curating photographs without public user accounts.

## 2. Why We Built It This Way

- **98% Mobile Audience**: Every layout, navigation affordance (bottom thumb dock, swipeable 3D coverflow deck, swipeable full-screen lightbox), and animation primitive uses GPU-composited properties (`transform`, `opacity`, `clip-path`) rather than layout reflows or heavy WebGL meshes that drain phone batteries and drop frames.
- **Zero-Friction Studio Security**: Public visitors never create accounts. Only the studio owner signs in via `/admin` using `scrypt`-hashed credentials and `HttpOnly` signed JWT cookies, protecting upload, delete, and booking-triage endpoints.
- **Clean Layer Separation**: API routes handle HTTP + auth + Zod validation; `src/services/*` owns parameterized SQL queries; `src/lib/*` isolates auth, storage, and sanitization; UI components stay declarative.

## 3. Overall Architecture

```text
Browser (98% Mobile / Desktop)
  ├── Public Exhibition (/)  ──SSR──▶ Next.js Server Component ──▶ SQLite Services
  ├── Client Interactions    ──REST─▶ /api/bookings, /api/photos, /api/reviews
  └── Admin Studio (/admin)  ──Auth─▶ /api/auth/* + Protected CRUD + Multipart Upload
                                          │
                                          ├──▶ libSQL: Turso in production, ./data/saffy.db locally
                                          └──▶ Media Store (./public/uploads via /api/media/*)
```

## 4. Technologies Involved

- **Next.js 16 (App Router) + React 19 + TypeScript**: Hybrid SSR for fast initial paint + image optimization (`avif`/`webp` `srcset`) + unified full-stack API routes.
- **Tailwind CSS v4 + OKLCH Color System**: Stark darkroom obsidian (`oklch(0.11 0.005 75)`) and archival paper (`oklch(0.96 0.004 80)`) tokens.
- **Motion (`motion/react`)**: Scroll-linked parallax, 3D perspective deck, interactive plate tilt, curtain reveals, and shared-layout category tabs respecting `prefers-reduced-motion`.
- **libSQL (`@libsql/client`)**: One async client for Turso in production and a plain SQLite file in development, with parameterized queries and atomic batches. Uploaded photos live in Vercel Blob in production and `public/uploads` locally.
- **Zod + Jose + Node Crypto (`scrypt`)**: Runtime schema validation, input sanitization, HMAC-SHA256 JWT cookies, and binary magic-byte upload checks.

## 5. Pros, Cons & Better Alternatives

| Choice | Pros | Cons | Better Alternative at Scale |
|---|---|---|---|
| **Built-in SQLite (`node:sqlite`)** | Zero external DB setup, zero native C++ build issues on Windows, fast local reads | Single-node disk storage; does not replicate across ephemeral serverless functions | **Turso (libSQL)** or **PostgreSQL (Neon / Supabase)** when deploying to multi-region serverless |
| **Local Disk Media + `/api/media/[filename]`** | Immediate uploads in `next dev` & `next start` with magic-byte validation | Bound to host filesystem capacity | **Cloudflare R2** or **Cloudinary** via a storage adapter swap in `src/lib/storage.ts` |
| **GPU CSS 3D + Motion** | 60fps on mobile phones, tiny JS payload, accessible `prefers-reduced-motion` | Not suited for arbitrary 3D mesh scenes | **React Three Fiber** only if true 3D room walkthroughs become a requirement |
