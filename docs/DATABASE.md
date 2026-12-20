# Database Design & ERD

## Entity Relationship Diagram

```mermaid
erDiagram
    CATEGORIES ||--o{ PHOTOS : classifies
    CATEGORIES {
        int id PK
        string slug UK "portrait | wedding | editorials"
        string name
        string tagline
        string description
        int sort_order
        string created_at
    }
    PHOTOS {
        int id PK
        int category_id FK
        string title
        string caption
        string image_url
        string alt_text
        string camera_spec
        string location
        int year
        string aspect_ratio "4/5 | 3/4 | 1/1 | 16/10 | 2/3"
        int featured "0 or 1"
        int sort_order
        string created_at
        string updated_at
    }
    REVIEWS {
        int id PK
        string client_name
        string client_role
        string category_slug
        string quote
        int rating "1..5"
        string project_title
        int published "0 or 1"
        int sort_order
        string created_at
    }
    BOOKINGS {
        int id PK
        string client_name
        string client_email
        string client_phone
        string category_slug
        string preferred_date
        string location
        string budget_tier
        string message
        string status "new | reviewing | confirmed | archived"
        string created_at
        string updated_at
    }
    ADMIN_USERS {
        int id PK
        string email UK
        string password_hash "salt:scrypt_hex"
        string role
        string created_at
        string last_login_at
    }
```

## Normalization & Constraints

- **3NF Separation**: `categories` holds canonical series metadata (`portrait`, `wedding`, `editorials`), referenced by `photos.category_id` with `ON DELETE RESTRICT` to prevent orphaned series records.
- **Indexes**: Composite indexes on `photos(category_id, sort_order, created_at DESC)`, `photos(featured, sort_order)`, `reviews(published, sort_order, created_at DESC)`, and `bookings(status, created_at DESC)` keep mobile page loads instant.
- **SQL Injection Prevention**: Every query in `src/services/*` uses bound SQLite parameters (`?`).

## Migration Strategy

- `src/db/schema.ts` holds an ordered list of numbered migrations. The applied version is stored in SQLite's `PRAGMA user_version`; each pending migration runs in its own `BEGIN IMMEDIATE` transaction and is followed by a foreign-key check. They run automatically on first server boot and anytime via `npm run db:migrate`.
- To change the schema, **append** a new `{ version, sql }` entry. Never edit a released one.
- v1 is the original schema. v2 drops the hard-coded category-slug `CHECK` constraints (slugs are validated by Zod and live in config), so adding a category no longer needs a table rebuild.
- The connection sets `busy_timeout = 5000` so concurrent build workers wait for the write lock instead of failing with "database is locked".
- Timestamps are stored as UTC `datetime('now')` text and returned by the API as ISO-8601 with a trailing `Z`.

## Example Parameterized Queries

```sql
-- Fetch featured plates for the 3D Darkroom Deck
SELECT p.id, p.title, p.image_url, c.slug AS category_slug
FROM photos p
INNER JOIN categories c ON c.id = p.category_id
WHERE p.featured = 1
ORDER BY p.sort_order ASC, p.created_at DESC;

-- Update booking triage status
UPDATE bookings
SET status = ?, updated_at = datetime('now')
WHERE id = ?;
```
