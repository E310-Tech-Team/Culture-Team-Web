# 05 · Backend Schema and API Surface

**Product:** Culture Team Portal — Reach All Hub Limited End-of-Year Awards
**Verified against:** current hardening branch · schema from `db/migrations/001_awards.sql` as modified by `002`–`008`
**Companion docs:** [01-PRD](01-PRD.md) · [02-TRD](02-TRD.md) · [03-App-Flow](03-App-Flow.md) · [04-UI-UX-Design-Brief](04-UI-UX-Design-Brief.md) · [06-Implementation-Plan](06-Implementation-Plan.md)

---

## 1. Database overview

One PostgreSQL database (`culture_awards` by default) with nine tables. UUID primary keys come from `gen_random_uuid()` (extension `pgcrypto`). All timestamps are `TIMESTAMPTZ` defaulting to `now()`.

```mermaid
erDiagram
  users ||--o{ auth_sessions : "has"
  ballot_categories ||--o{ finalists : "contains"
  ballot_categories ||--o{ finalist_votes : "receives"
  finalists ||--o{ finalist_votes : "receives"
  ballot_settings ||..|| ballot_categories : "singleton governs"
  staff_roster ||..o{ nominations : "voter_email matched by value"

  users {
    uuid id PK
    text email UK
    text role "CHECK IN ('admin')"
    text display_name
    boolean active
    timestamptz created_at
  }
  auth_sessions {
    text token_hash PK "sha256 of cookie token"
    uuid user_id FK "ON DELETE CASCADE"
    timestamptz expires_at
    timestamptz created_at
  }
  staff_roster {
    text email PK
    text display_name
    text department
    text role "CHECK IN ('staff','manager')"
    boolean active
    timestamptz created_at
  }
  nominations {
    uuid id PK
    text source_id UK "submission receipt or legacy id, nullable"
    text award_track "CHECK IN ('legacy','community')"
    text award_category
    text nominee_name
    text nominee_department
    text nomination_reason
    text friendship_clique_members
    jsonb selected_legacy_pillars
    text nominator_role
    text nominator_name
    text nominator_email
    text nominator_department
    boolean is_anonymous
    text voter_email "nullable; kept even when anonymous"
    jsonb legacy_responses
    timestamptz created_at
  }
  ballot_settings {
    boolean singleton PK "CHECK (singleton) → exactly one row"
    text title
    text instructions
    boolean is_live
    date nominations_close_on
    date voting_closes_on
    timestamptz updated_at
  }
  ballot_categories {
    uuid id PK
    text category_key UK
    text title
    text description
    boolean is_enabled
    int sort_order
    timestamptz updated_at
  }
  finalists {
    uuid id PK
    uuid category_id FK "ON DELETE CASCADE"
    text display_name
    text department
    text details
    text photo_url
    boolean is_active
    int sort_order
    timestamptz updated_at
  }
  finalist_votes {
    uuid id PK
    text voter_email
    uuid category_id FK "ON DELETE CASCADE"
    uuid finalist_id FK "ON DELETE CASCADE"
    timestamptz created_at
  }
  vote_email_proofs {
    text token_hash PK "sha256 of the browser's token"
    text email
    text code_hash "sha256 of token and code"
    int attempts
    timestamptz created_at
    timestamptz code_expires_at
    timestamptz proven_until "null until the code is entered"
  }
```

There is deliberately **no foreign key** from `nominations.voter_email` or `finalist_votes.voter_email` to `staff_roster`: nominators are identified by the address they type, voters by the address they proved, and only LEGACY nominations consult the roster.

## 2. Tables

### 2.1 `users` — admin accounts

| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | UUID | PK, default `gen_random_uuid()` | |
| `email` | TEXT | NOT NULL, UNIQUE | Stored lower-cased by the login route |
| `role` | TEXT | NOT NULL, `CHECK (role IN ('admin'))` | Only one role exists |
| `display_name` | TEXT | NOT NULL | Set to the local part of the allowlisted email when the row is first created |
| `active` | BOOLEAN | NOT NULL, default TRUE | Inactive users cannot sign in or hold a session |
| `created_at` | TIMESTAMPTZ | NOT NULL, default `now()` | |

Rows are created or reused after successful sign-in with an address in `ADMIN_EMAILS` and the server-side `ADMIN_ACCESS_PASSWORD`. The allowlist is an environment variable, not a database seed; there is no admin-management UI.

### 2.2 `auth_sessions` — admin sessions

| Column | Type | Constraints |
|---|---|---|
| `token_hash` | TEXT | PK (SHA-256 hex of the 48-byte cookie token) |
| `user_id` | UUID | NOT NULL, FK → `users.id` ON DELETE CASCADE |
| `expires_at` | TIMESTAMPTZ | NOT NULL (now + 8 h) |
| `created_at` | TIMESTAMPTZ | NOT NULL, default `now()` |

Indexes: `auth_sessions_user_id_idx (user_id)`, `auth_sessions_expiry_idx (expires_at)`. Expired rows are never purged automatically. **Proposed:** `DELETE FROM auth_sessions WHERE expires_at < now()` as a periodic job.

### 2.3 `staff_roster` — manager eligibility list

| Column | Type | Constraints | Notes |
|---|---|---|---|
| `email` | TEXT | PK | Lower-cased on write; must match the company domain |
| `display_name` | TEXT | NOT NULL | |
| `department` | TEXT | NOT NULL, default `''` | |
| `role` | TEXT | NOT NULL, `CHECK (role IN ('staff','manager'))` | Only `manager` unlocks LEGACY nominations |
| `active` | BOOLEAN | NOT NULL, default TRUE | Deactivated managers lose LEGACY access |
| `created_at` | TIMESTAMPTZ | NOT NULL, default `now()` | |

### 2.4 `nominations`

| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | UUID | PK | |
| `source_id` | TEXT | UNIQUE, nullable | `web:<submissionId>:<index>` for a submission from the website, which is what stops a re-sent batch being stored twice. Original id for rows from the legacy JSON import. `NULL` when no `submissionId` was sent |
| `award_track` | TEXT | NOT NULL, `CHECK IN ('legacy','community')` | |
| `award_category` | TEXT | NOT NULL | `LEGACY Culture Champion` or one of the 14 community titles |
| `nominee_name` | TEXT | NOT NULL | ≤ 200 chars enforced by API |
| `nominee_department` | TEXT | NOT NULL, default `''` | |
| `nomination_reason` | TEXT | NOT NULL, default `''` | Community reason, or the "Why Champion" answer for LEGACY |
| `friendship_clique_members` | TEXT | NOT NULL, default `''` | Only for Best Friendship Clique |
| `selected_legacy_pillars` | JSONB | NOT NULL, default `'[]'` | Array of pillar strings from `LEGACY_PILLARS` |
| `nominator_role` | TEXT | NOT NULL, default `'staff'` | `'manager'` when the roster says so |
| `nominator_name` | TEXT | NOT NULL, default `''` | Required for current community submissions; historical rows may be blank |
| `nominator_email` | TEXT | NOT NULL, default `''` | Current community submissions store the entered work email |
| `nominator_department` | TEXT | NOT NULL, default `''` | |
| `is_anonymous` | BOOLEAN | NOT NULL, default FALSE | Current community API rejects anonymous submissions; retained for historical records |
| `voter_email` | TEXT | nullable | Drives duplicate prevention; the API does not expose it directly |
| `legacy_responses` | JSONB | NOT NULL, default `'{}'` | Current LEGACY submissions store `guidingQuestionResponse`; imported historical rows may contain the older response keys |
| `created_at` | TIMESTAMPTZ | NOT NULL, default `now()` | |

Indexes:

| Name | Definition | Purpose |
|---|---|---|
| `nominations_no_duplicate_by_voter_department` | UNIQUE `(lower(trim(voter_email)), award_track, award_category, lower(trim(nominee_name)), CASE legacy department)` | One nomination per voter, nominee and category; LEGACY duplicates are scoped by nominee department → API 409 |
| `nominations_category_idx` | `(award_track, award_category)` | Admin filtering |
| `nominations_voter_idx` | `(lower(trim(voter_email)))` | Participation queries |

### 2.5 `ballot_settings` — single row

| Column | Type | Constraints | Default |
|---|---|---|---|
| `singleton` | BOOLEAN | PK, `CHECK (singleton)` | TRUE (the row is inserted by `001`) |
| `title` | TEXT | NOT NULL | `'End-of-Year Finalists'` |
| `instructions` | TEXT | NOT NULL | `'Choose one finalist in each category.'` |
| `is_live` | BOOLEAN | NOT NULL | FALSE |
| `nominations_close_on` | DATE | Added by `008`. Last day to nominate, shown to staff only | NULL |
| `voting_closes_on` | DATE | Added by `008`. Last day to vote, shown to staff only | NULL |
| `updated_at` | TIMESTAMPTZ | NOT NULL | `now()` |

### 2.6 `ballot_categories`

| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | UUID | PK | |
| `category_key` | TEXT | NOT NULL, UNIQUE | Slug, `^[a-z0-9-]{1,80}$`; the 15 seeds are `best-dressed-male` … `foodie`; admin-added ones are `custom-<timestamp>` |
| `title` | TEXT | NOT NULL | ≤ 120 chars |
| `description` | TEXT | NOT NULL, default `''` | ≤ 500 chars |
| `is_enabled` | BOOLEAN | NOT NULL, default TRUE | Disabled categories are hidden from voters and excluded from the vote-completeness check |
| `sort_order` | INTEGER | NOT NULL, default 0 | Position in the editor and ballot |
| `updated_at` | TIMESTAMPTZ | NOT NULL, default `now()` | |

Categories are never deleted by the application; removing one in the editor disables it.

### 2.7 `finalists`

| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | UUID | PK | |
| `category_id` | UUID | NOT NULL, FK → `ballot_categories.id` ON DELETE CASCADE | |
| `display_name` | TEXT | NOT NULL | ≤ 160 chars; `UNIQUE (category_id, display_name)` |
| `department` | TEXT | NOT NULL, default `''` | ≤ 160 |
| `details` | TEXT | NOT NULL, default `''` | ≤ 1000, shown to voters |
| `photo_url` | TEXT | NOT NULL, default `''` | ≤ 1000; must start `https://` or `/`. A `/` address means a file of the portal's own and is shown under the base path |
| `is_active` | BOOLEAN | NOT NULL, default TRUE | Removing a finalist in the editor sets this FALSE so existing votes are preserved |
| `sort_order` | INTEGER | NOT NULL, default 0 | |
| `updated_at` | TIMESTAMPTZ | NOT NULL, default `now()` | |

### 2.8 `finalist_votes`

| Column | Type | Constraints |
|---|---|---|
| `id` | UUID | PK |
| `voter_email` | TEXT | NOT NULL |
| `category_id` | UUID | NOT NULL, FK → `ballot_categories.id` ON DELETE CASCADE |
| `finalist_id` | UUID | NOT NULL, FK → `finalists.id` ON DELETE CASCADE |
| `created_at` | TIMESTAMPTZ | NOT NULL, default `now()` |

Indexes: UNIQUE `finalist_votes_one_per_category (lower(trim(voter_email)), category_id)` → API 409; `finalist_votes_category_idx (category_id)`.

### 2.9 `vote_email_proofs` — a voter's code, then the proof

One row for each code sent. Entering the code turns the same row into the proof.

| Column | Type | Constraints | Notes |
|---|---|---|---|
| `token_hash` | TEXT | PK | SHA-256 of the random token in that browser's cookie. Replaced when the code is accepted |
| `email` | TEXT | NOT NULL | The address the code went to, lower-cased |
| `code_hash` | TEXT | NOT NULL | SHA-256 of the token and code together; emptied once used |
| `attempts` | INTEGER | NOT NULL, default 0 | Counted before comparing; 5 at most |
| `created_at` | TIMESTAMPTZ | NOT NULL, default `now()` | At most 5 rows an hour for each address |
| `code_expires_at` | TIMESTAMPTZ | NOT NULL | 10 minutes after sending |
| `proven_until` | TIMESTAMPTZ | nullable | 60 minutes after the code was entered |

Index: `vote_email_proofs_email_idx (email, created_at)`. Rows older than two hours are deleted whenever a code is asked for. To let someone blocked by the hourly limit try again at once: `DELETE FROM vote_email_proofs WHERE email = '<address>'`.

### 2.10 Dropped tables

`001_awards.sql` still creates `staff_email_otp_challenges` and `staff_email_sessions`; `003_remove_staff_email_otp.sql` drops them in the same migration run. They do not exist in a migrated database and nothing references them. Because this happens on every deploy, a new table must never take either name. **Proposed:** remove them from `001` once every environment has run `003`.

## 3. Migration runner

`npm run db:migrate` (local, reads `.env.local`) or `npm run db:migrate:deploy` (env already set) runs `scripts/migrate.mjs`:

1. Execute `001_awards.sql` (every statement is `IF NOT EXISTS` / `ON CONFLICT DO NOTHING`).
2. Seed the 14 community categories with keys, titles, descriptions and sort order (`ON CONFLICT (category_key) DO NOTHING`).
3. If `data/nominations.json` exists, import each record into `nominations` keyed by `source_id` (`ON CONFLICT DO NOTHING`). The file is absent in this repository.
4. Execute `002` (delete known demo rows by `source_id`) and `003` (drop retired OTP tables).
5. Execute `004` (department-aware LEGACY duplicate key), `005` (drop admin password hashes), `006` (disable the retired award and update its description), and `007` (voters' codes and proofs).

Safe to run on every deploy. The community list contains 14 categories.

## 4. API surface

All handlers live under `src/app/api/**/route.ts` and return JSON in one envelope:

```json
{ "success": true,  ...payload }
{ "success": false, "error": "Human-readable message" }
```

Authentication column: **Public** = no cookie needed, but the body or query must carry a valid `@r4cglobal.org` address where noted. **Proof** = the browser has entered a code in the last 60 minutes; otherwise **401** with `codeNeeded: true`. **Admin** = `requireAdmin()` must find a live `culture_session` cookie whose user is active, role `admin`, and still in `ADMIN_EMAILS`; otherwise **401**.

The cookie `culture_session` holds both tokens, as `<admin>.<vote>`; either part can be empty. It is one cookie because the server's nginx passes on no other.

Rate limits (`src/lib/rateLimit.ts`) apply per client address to the five public `POST` handlers and are checked before the body is read. An exhausted client gets `429 { success: false, error }` with a `Retry-After` header in seconds.

### 4.1 Auth

| Method & path | Auth | Request | Success | Errors |
|---|---|---|---|---|
| `POST /api/auth/login` | Public | `{ email, password }` | `200 { success, role }` + `Set-Cookie: culture_session` when the email is allowlisted and the shared password is correct | `429` more than 10 attempts per client in 15 min · `400` malformed input · `401` invalid credentials · `503` missing admin configuration · `500` database failure |
| `POST /api/auth/logout` | Public (acts on cookie) | — | `200 { success }`; deletes the session row and clears the admin part of the cookie | `500` |
| `GET /api/auth/me` | Public | — | `200 { success, user: { id, email, role, displayName } \| null }` | `500` |

The login route requires both an allowlisted email and the server-side `ADMIN_ACCESS_PASSWORD`. It creates or reuses the active admin row and issues the normal 8-hour HttpOnly session. Admin email addresses are not seeded into the database manually. The shared password should be random and rotated when temporary access is no longer needed.

### 4.2 Nominations

| Method & path | Auth | Request | Success | Errors |
|---|---|---|---|---|
| `GET /api/nominations` | Admin | — | `200 { nominations: [...], stats: { totalSubmissions, uniqueNominees, legacySubmissions, communitySubmissions } }`; historical anonymous rows have nominator fields blanked; `legacy_responses` keys are spread onto each item | `401` · `500` |
| `POST /api/nominations` | Public (company email) | Community: `{ awardTrack, voterEmail, nominatorName, nominatorDepartment, acceptedRules, confirmedNoSelfNominations, nominations: [1 to 14 entries, each category at most once] }`; LEGACY: `{ awardTrack, awardCategory, voterEmail, acceptedRules, nominations: [{ nomineeName, nomineeDepartment, response }, ...] }` | `201 { success, submittedCount }`; community and LEGACY batches are inserted transactionally | `429` more than 30 per address per minute · `400` validation (see PRD §7) · `403` LEGACY by non-manager · `409` this address already sent a set for that track, or a duplicate · `503` database failure |
| `GET /api/nominations/export` | Admin | — | `200 text/csv; charset=utf-8`, attachment `Reach_All_Hub_Culture_Champion_Nominations_YYYY-MM-DD.csv`, 26 columns, UTF-8 BOM, CRLF rows | `401` · `500` |

`uniqueNominees` counts distinct `track:category:lower(nominee)` keys, so the same person nominated in two categories counts twice.

### 4.3 Admin roster

| Method & path | Auth | Request | Success | Errors |
|---|---|---|---|---|
| `GET /api/admin/roster` | Admin | — | `200 { staff: [{ email, displayName, department, role, active }] }` ordered by name | `401` · `500` |
| `POST /api/admin/roster` | Admin | `{ email, displayName, department?, role: "staff"\|"manager" }` | `200 { staff }` (upsert by email, sets `active = true`) | `400` bad email/name/role · `401` · `500` |
| `PATCH /api/admin/roster` | Admin | `{ email, active: boolean }` | `200 { success }` | `400` · `404` unknown email · `401` · `500` |

### 4.4 Admin ballot

| Method & path | Auth | Request | Success | Errors |
|---|---|---|---|---|
| `GET /api/admin/ballot` | Admin | — | `200 { settings: { title, instructions, isLive, nominationsCloseOn, votingClosesOn }, categories: [{ id, categoryKey, title, description, isEnabled, sortOrder, finalists: [{ id, displayName, department, details, photoUrl, isActive, sortOrder, votes }] }] }` | `401` · `500` |
| `PUT /api/admin/ballot` | Admin | `{ title?, instructions?, categories: [{ categoryKey, title, description, isEnabled?, finalists: [{ displayName, department, details, photoUrl, isActive? }] }] }` | `200 { success }`; one transaction: upsert categories by key, upsert finalists by `(category, name)`, deactivate finalists not listed, disable categories not listed, update settings | `400` limits/shape · `409` ballot is live · `401` · `500` |
| `PATCH /api/admin/ballot` | Admin | `{ isLive: boolean }` | `200 { isLive }` | `400` readiness check fails when opening · `401` · `500` |
| `PUT /api/admin/dates` | Admin | `{ nominationsCloseOn, votingClosesOn }`, each `YYYY-MM-DD` or `null` | `200 { nominationsCloseOn, votingClosesOn }`; allowed while voting is open | `400` not a real day · `401` · `500` |

### 4.5 Public finalists

| Method & path | Auth | Request | Success | Errors |
|---|---|---|---|---|
| `GET /api/finalists/status` | Public | — | `200 { isLive, nominationsCloseOn, votingClosesOn }`; the days are `YYYY-MM-DD` or `null` | `500` |
| `POST /api/finalists/code` | Public (company email) | `{ email }` | `200 { success }` + `Set-Cookie`, the same whether or not the mailbox exists. `alreadySent: true` when this browser got one for the address less than a minute ago; nothing is sent then | `400` bad email, or not sent as JSON · `429` more than 5 codes an hour for the address, or 100 requests per client in 10 min · `503` the mail server did not take it; that code does not count |
| `POST /api/finalists/code/verify` | The cookie from the request above | `{ code }`, spaces allowed | `200 { success, email }` + `Set-Cookie` with a fresh token | `400` wrong, used, expired, tried 5 times, or another browser's; the reply does not say which · `429` more than 100 tries per client in 10 min |
| `GET /api/finalists` | Proof | — | `200 { isLive: false, ballot: null }` or `200 { isLive: true, ballot: { title, instructions, categories: [{ id, title, description, finalists: [{ id, displayName, department, details, photoUrl }] }] } }` (enabled categories, active finalists only) | `401` `codeNeeded` · `500` |
| `POST /api/finalists/vote` | Proof | `{ email?, votes: [{ categoryId, finalistId }] }`. The vote counts for the proven address; `email` only says who filled the ballot in | `200 { success }` after a single transaction | `401` `codeNeeded`, also when `email` is not the proven address · `429` more than 20 per client per minute · `400` shape, duplicate category, incomplete coverage, inactive finalist · `403` ballot not live · `409` already voted · `500` |

**Re-sent submissions.** `POST /api/nominations` and `POST /api/finalists/vote` accept an optional `submissionId` (a UUID made by the browser; anything else is ignored). When the same id arrives again from the same email address, nothing is written and the reply is `200 { success: true, alreadySaved: true }`, even if voting has closed since. It compares ids, not content: edits made after the first copy arrived are not applied. A ballot refused with `401` was not looked at, so the browser keeps it and sends it again, with the same id, after a new code. An id used with a different address gets the normal `409`, and no reply ever says what was chosen. The rules are in `src/lib/submissionReceipt.ts`, and no migration was needed.

## 5. Business rules: database versus application

| Rule | Database | Application |
|---|---|---|
| One nomination per voter/nominee/category | UNIQUE index | Maps 23505 → 409 |
| One set of nominations per voter and track | — | Checked under an advisory lock inside the insert transaction → 409 |
| One vote per voter/category | UNIQUE index | Maps 23505 → 409 |
| A voter owns the address | — | Code by email; `getProvenEmail()` in the two handlers |
| Five codes an hour per address, five tries per code | — | Advisory lock around the count; one `UPDATE` counts and checks a try |
| A re-sent submission is stored once | `nominations.source_id` UNIQUE; `finalist_votes.id` is derived from the submission and category | `alreadySaved: true` for the same id and address |
| Exactly one ballot settings row | `CHECK (singleton)` PK | — |
| Role vocabularies | `CHECK` on `users.role`, `staff_roster.role`, `nominations.award_track` | Validates before insert |
| Manager-only LEGACY | — | Roster lookup in `POST /api/nominations` |
| Company domain | — | `isCompanyEmail` regex |
| Readiness to go live | — | Aggregate query in `PATCH /api/admin/ballot` |
| No edits while live | — | `FOR UPDATE` on settings inside `PUT` |
| Vote covers all enabled categories | — | Set comparison inside the vote transaction |
| Length caps and URL schemes | — | Handlers |

## 6. Identity model in one table

| Actor | Identified by | Stored where | Verified? |
|---|---|---|---|
| Admin | Email in `ADMIN_EMAILS` plus `ADMIN_ACCESS_PASSWORD` | `users`, `auth_sessions` | Shared password plus the server-side allowlist; the email address itself is not verified |
| Manager | `staff_roster.email` with `role = 'manager'`, `active` | `staff_roster` | Membership yes; the person typing it, no |
| Nominator | Typed `@r4cglobal.org` address | `nominations.voter_email` | Pattern only |
| Finalist voter | Address a code was sent to | `vote_email_proofs` for up to two hours, then `finalist_votes.voter_email` | Yes: they could read the mailbox |
