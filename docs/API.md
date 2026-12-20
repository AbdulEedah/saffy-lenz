# REST API Reference

All endpoints return a consistent JSON envelope:

- **Success**: `{ "ok": true, "data": { ... } }`
- **Error**: `{ "ok": false, "error": { "code": "...", "message": "...", "details"?: { ... } } }`

Mutating routes (`POST`, `PATCH`, `DELETE`) verify same-origin to mitigate CSRF: `Sec-Fetch-Site` first, then `Origin` / `Referer` against the request host, `X-Forwarded-Host` and `NEXT_PUBLIC_SITE_URL`. A request carrying none of these is rejected.

Rate limits (in-memory, per process; return `429` with `Retry-After`): login is limited to 10 attempts per IP and 5 per email per 15 minutes, and public booking inquiries to 5 per IP per hour. The booking form also carries a hidden `website` honeypot field; filled requests get a normal-looking `201` but are not stored.

Sessions are bound to the admin's password: changing `ADMIN_PASSWORD` or deleting the admin invalidates existing cookies. Uploaded images are re-encoded to strip EXIF/GPS metadata, and uploads over 8 MB are rejected with `413` before parsing. Admin routes require a valid `HttpOnly` session cookie (`saffy_studio_session`).

## Authentication

### `POST /api/auth/login`
- **Body**: `{ "email": "studio@saffy.photo", "password": "..." }`
- **200 OK**: Sets `HttpOnly; SameSite=Lax` JWT cookie and returns `{ "user": { "id": 1, "email": "...", "role": "admin" } }`
- **400**: Validation error
- **401**: Invalid credentials

### `POST /api/auth/logout`
- **200 OK**: Clears session cookie (`maxAge: 0`)

### `GET /api/auth/session`
- **200 OK**: `{ "authenticated": true | false, "user": ... }`

## Portfolio Photographs

### `GET /api/photos?category=portrait&featured=true`
- **Public**. Returns `{ "categories": [...], "photos": [...] }`.
- **400**: Invalid category filter.

### `POST /api/photos` (Admin Only)
- **Content-Type**: `multipart/form-data`
- **Fields**: `file` (JPEG/PNG/WebP/AVIF <= 8MB, magic-byte verified), `categorySlug`, `title`, `altText`, `caption`, `cameraSpec`, `location`, `year`, `aspectRatio`, `featured`, `sortOrder`
- **201 Created**: `{ "photo": { ... } }`
- **401**: Unauthorized | **400**: Validation or invalid image file

### `PATCH /api/photos/:id` (Admin Only)
- **Body**: Partial JSON of `categorySlug`, `title`, `caption`, `altText`, `cameraSpec`, `location`, `year`, `aspectRatio`, `featured`, `sortOrder`
- **200 OK**: `{ "photo": { ... } }` | **404**: Not found

### `DELETE /api/photos/:id` (Admin Only)
- **200 OK**: `{ "deletedId": 12 }` | **404**: Not found

### `GET /api/media/:filename`
- **Public**. Streams uploaded binary image safely with `X-Content-Type-Options: nosniff` and immutable cache headers.

## Bookings

### `POST /api/bookings` (Public)
- **Body**:
  ```json
  {
    "clientName": "Adaeze Okafor",
    "clientEmail": "adaeze@example.com",
    "clientPhone": "+2348000000000",
    "categorySlug": "wedding",
    "preferredDate": "2026-11-14",
    "location": "Lagos",
    "budgetTier": "Full-Day Wedding Monograph",
    "message": "Monochrome documentary coverage for an intimate ceremony."
  }
  ```
- **201 Created**: `{ "booking": { "id": 1, "clientName": "...", "categorySlug": "wedding", "status": "new", "createdAt": "..." } }`
- **400**: Validation details per field

### `GET /api/bookings?status=new` (Admin Only)
- **200 OK**: `{ "bookings": [...] }` | **401**: Unauthorized

### `PATCH /api/bookings/:id` (Admin Only)
- **Body**: `{ "status": "confirmed" }` (`new | reviewing | confirmed | archived`)
- **200 OK**: `{ "booking": { ... } }` | **404**: Not found

### `DELETE /api/bookings/:id` (Admin Only)
- **200 OK**: `{ "deletedId": 1 }`

## Reviews

### `GET /api/reviews`
- **Public**: Returns published reviews. Pass `?all=true` with admin session for unpublished entries.

### `POST /api/reviews` (Admin Only)
- **Body**: `{ "clientName", "clientRole", "categorySlug", "quote", "rating", "projectTitle", "published" }`
- **201 Created**: `{ "review": { ... } }`

### `PATCH /api/reviews/:id` & `DELETE /api/reviews/:id` (Admin Only)
- Toggle `published`, update `quote` / `sortOrder`, or delete review.

## Health

### `GET /api/health`
- **200 OK**: `{ "status": "healthy", "timestamp": "..." }` | **503**: DB unavailable
