# SAFFY — Monochrome Picture Portfolio & Studio Atelier

High-fashion, mobile-first monochrome photography portfolio featuring **Portrait**, **Wedding**, **Editorials**, client **Review**, an interactive **Booking** desk, and a protected **Admin Studio** for managing photographs, inquiries, and testimonials.

## Quick Start

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure environment variables**

   Copy `.env.example` to `.env.local` and set strong values:

   ```bash
   cp .env.example .env.local
   ```

   | Variable | Required | Description |
   |---|---|---|
   | `SESSION_SECRET` | Yes (prod) | 32+ char random string used to sign HS256 studio session cookies |
   | `ADMIN_EMAIL` | Yes | Admin Studio sign-in email |
   | `ADMIN_PASSWORD` | Yes | Admin Studio password, **12+ characters, no built-in default**. Hashed with `scrypt`. Changing it and restarting updates the stored password and signs out existing sessions |
   | `BOOKING_WEBHOOK_URL` | No | Slack/Discord/Zapier-style webhook that is pinged for every new booking inquiry |
   | `DATABASE_PATH` | No | Path to SQLite database file (default `./data/saffy.db`) |
   | `NEXT_PUBLIC_SITE_URL` | No | Canonical site URL |
   | `NEXT_PUBLIC_STUDIO_LOCATION` | No | Displayed studio location string |

3. **Run development server**

   The database automatically runs migrations and seeds initial Portrait, Wedding, Editorial plates, Reviews, and the Admin Studio user on boot. You can also run migrations manually:

   ```bash
   npm run db:migrate   # applies versioned schema migrations (tracked in schema_migrations)
   npm run test         # unit tests (auth, rate limiting, validation, upload sanitizing)
   npm run dev
   ```

   - Public portfolio: `http://localhost:3000`
   - Protected Admin Studio: `http://localhost:3000/admin`

4. **Verify build & types**

   ```bash
   npm run typecheck
   npm run build
   ```

## Folder Structure

- `src/app/` — Next.js App Router pages (`/`, `/admin`) and REST API route handlers (`/api/*`)
- `src/components/portfolio/` — Hero, 3D Perspective Deck, Monochrome Gallery, Lightbox, Reviews, and Booking UI
- `src/components/admin/` — Protected Admin Studio login and plate/booking/review management dashboard
- `src/components/motion/` — Exponential ease-out motion primitives (`MotionConfig`, `ShutterReveal`, `KineticLine`)
- `src/components/layout/` — Header, mobile thumb dock, and footer
- `src/db/` — libSQL client wrapper (`db.ts`), versioned migrations (`schema.ts`), admin sync (`admin.ts`), connection singleton (`index.ts`), and seed data
- `src/services/` — Parameterized database data-access services (`photo`, `booking`, `review`)
- `src/lib/` — Password hashing & JWT cookies (`auth.ts`), Zod schemas & sanitization (`validation.ts`), binary upload validation (`storage.ts`), JSON response envelopes (`api-response.ts`)
- `src/config/` — Site branding constants and category definitions
- `docs/` — [Architecture](docs/ARCHITECTURE.md), [Database & ERD](docs/DATABASE.md), and [REST API](docs/API.md)

## Git Workflow Conventions

- **Branches**: `main` (production), `feat/<scope>` (features), `fix/<scope>` (fixes)
- **Commits**: Conventional Commits (`feat(gallery): add 3d perspective deck`, `fix(auth): enforce same-origin check`)
- **Pull Requests**: Require passing `npm run typecheck`, `npm run lint`, and `npm run build`

## Deployment Guide

- **Self-hosted / VPS / Docker (Node 24+)**: Persists SQLite (`./data/saffy.db`) and uploaded media (`./public/uploads`) on a mounted volume. Run `npm run build && npm run start`.
- **Vercel**: the database is Turso (libSQL) and uploaded photos go to Vercel Blob; both are already wired in. Set these in *Project Settings -> Environment Variables*, then redeploy:

  | Variable | Value |
  | --- | --- |
  | `TURSO_DATABASE_URL` | `libsql://...` from `turso db show <name> --url` |
  | `TURSO_AUTH_TOKEN` | from `turso db tokens create <name>` |
  | `BLOB_READ_WRITE_TOKEN` | added automatically when you create a Blob store under the project's *Storage* tab |
  | `SESSION_SECRET` | 32+ random bytes (`openssl rand -hex 32`) |
  | `ADMIN_EMAIL`, `ADMIN_PASSWORD` | the studio login (password 12+ characters) |
  | `NEXT_PUBLIC_SITE_URL` | your live address, e.g. `https://your-site.vercel.app` |

  Migrations, starter content and the admin login are created automatically on the first request. Without `TURSO_DATABASE_URL` the app uses the local SQLite file, so `npm run dev` keeps working unchanged. Note the login rate limiter is held in memory, so on serverless it applies per instance rather than globally.
