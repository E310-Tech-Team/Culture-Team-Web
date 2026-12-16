# 02 · Technical Requirements Document

**Product:** Culture Team Portal — Reach All Hub Limited End-of-Year Awards
**Verified against:** `main` @ `9153b2e`, 2026-12-16
**Companion docs:** [01-PRD](01-PRD.md) · [03-App-Flow](03-App-Flow.md) · [04-UI-UX-Design-Brief](04-UI-UX-Design-Brief.md) · [05-Backend-Schema](05-Backend-Schema.md) · [06-Implementation-Plan](06-Implementation-Plan.md)

---

## 1. Architecture in one paragraph

A single Next.js 16 App Router application serves both the public pages and the admin portal. Every page is a client component (`"use client"`) that talks to Next.js Route Handlers under `src/app/api/**`. Route handlers use the `pg` driver directly against one PostgreSQL database; there is no ORM, no separate API service and no background jobs. Admin authentication is a server-side session stored in Postgres and carried by an HttpOnly cookie. Staff never authenticate; public endpoints accept any address matching the company domain pattern.

```mermaid
flowchart LR
  Browser[Browser<br/>React 19 client pages] -->|fetch JSON| RH[Next.js Route Handlers<br/>src/app/api/**]
  RH -->|pg Pool| PG[(PostgreSQL 17<br/>culture_awards)]
  RH -->|cookies()| Cookie[culture_session<br/>HttpOnly cookie]
  Admin[Admin browser] --> Browser
  subgraph Container
    RH
  end
```

## 2. Tech stack

| Layer | Choice | Version (package.json) | Notes |
|---|---|---|---|
| Framework | Next.js, App Router, Turbopack | `16.5.1` | `output: "standalone"`; dev `distDir` is `.next-dev`, production is `.next` |
| UI runtime | React / React DOM | `19.3.0` | All pages are client components |
| Language | TypeScript | `^5` | `strict: true`, path alias `@/* → src/*` |
| Styling | Tailwind CSS v4 via `@tailwindcss/postcss` and `@tailwindcss/turbopack` | `^4` | Tokens declared in `src/app/globals.css` `@theme` |
| Fonts | `next/font/google`: Plus Jakarta Sans (sans), Cormorant Garamond (serif) | — | Exposed as `--font-sans` / `--font-serif` |
| Motion | Framer Motion | `^14.5.0` | `motion`, `useScroll`, `useSpring`, `useTransform`, `AnimatePresence`, `drag` |
| Icons | lucide-react | `^1.60.0` | |
| Database driver | `pg` | `^8.23.1` | Single `Pool`, max 10 connections, 30 s idle, 5 s connect timeout |
| Database | PostgreSQL | 17-alpine in Compose; Homebrew 15 works locally | Requires `pgcrypto` for `gen_random_uuid()` |
| Lint | ESLint 9 flat config with `eslint-config-next` core-web-vitals + typescript | `^9` | `npm run lint` |
| Node runtime | Node 22 (Alpine) in the Dockerfile; README asks for 20.9+ | — | |
| Tests | Node's built-in test runner (`node --test`) over HTTP against the standalone build and a disposable Postgres schema | — | `npm test` → `scripts/test.mjs`; specs in `tests/api/*.test.mts`; needs Node 22.18+ for type stripping |
| CI | GitHub Actions | — | `.github/workflows/ci.yml`: lint, `tsc --noEmit`, build, tests with a `postgres:17-alpine` service |

## 3. Repository layout

```
Culture-Team-Web/
├── db/migrations/
│   ├── 001_awards.sql                  # full schema, idempotent
│   ├── 002_remove_demo_nominations.sql # deletes seven legacy demo rows by source_id
│   ├── 003_remove_staff_email_otp.sql  # drops the two OTP tables created in 001
│   ├── 004_legacy_department_duplicates.sql
│   ├── 005_remove_admin_passwords.sql
│   └── 006_remove_ultimate_team_player.sql
├── deploy/production.env.example       # template for .env.production on the VM
├── .github/workflows/ci.yml            # lint, type-check, build, tests on push to main and PRs
├── scripts/
│   ├── migrate.mjs                     # runs migrations 001–007, seeds 14 categories and optional JSON import
│   └── test.mjs                        # requires a disposable test DB; resets schema, migrates, builds and tests
├── public/                             # logos, hero and LEGACY photography
├── src/
│   ├── app/
│   │   ├── layout.tsx                  # fonts, metadata, body classes
│   │   ├── globals.css                 # Tailwind import, @theme tokens, scrollbar, reduced motion
│   │   ├── page.tsx                    # landing
│   │   ├── about/page.tsx              # awards charter
│   │   ├── nominate/page.tsx           # awards overview
│   │   ├── voting/page.tsx             # nomination form
│   │   ├── finalists/page.tsx          # finalist ballot
│   │   ├── admin/page.tsx              # sign-in + collation
│   │   ├── admin/ballot/page.tsx       # ballot editor + roster
│   │   └── api/
│   │           ├── auth/{login,logout,me}/route.ts
│   │       ├── nominations/route.ts, nominations/export/route.ts
│   │       ├── admin/{roster,ballot}/route.ts
│   │       └── finalists/route.ts, finalists/status/route.ts, finalists/vote/route.ts
│   ├── components/
│   │   ├── Navbar.tsx, Footer.tsx, Dropdown.tsx, StaffEmailGate.tsx
│   │   ├── NominationInspectionDialog.tsx  # accessible modal used by /admin
│   │   └── motion/                     # LegacyShowcase, WordRotator, ScatteredChampionBg
│   └── lib/
│       ├── db.ts            # getPool()
│       ├── auth.ts          # createSession, destroySession, getCurrentUser, requireAdmin
│       ├── security.ts      # opaque tokens, admin allowlist and password checks
│       ├── companyEmail.ts  # isCompanyEmail regex (shared client/server)
│       ├── rateLimit.ts     # HTTP response adapter for the public POST limits
│       ├── rateLimitCore.ts # client identification and bounded fixed-window buckets
│       └── types.ts         # NominationSubmission, categories, pillars and LEGACY guiding question
├── tests/api/                          # API specs and rate-limit unit tests
├── Dockerfile                          # two-stage node:22-alpine, standalone output
├── docker-compose.yml                  # local Postgres only
├── docker-compose.production.yml       # db + app
├── next.config.ts, tsconfig.json, eslint.config.mjs, postcss.config.mjs
└── .env.example
```

## 4. Configuration

All configuration is by environment variable. Nothing is read from files at runtime except the migration SQL.

| Variable | Required | Used by | Meaning |
|---|---|---|---|
| `DATABASE_URL` | Yes | `getPool()`, `migrate.mjs` | Postgres connection string. The app throws at first query if missing. |
| `DATABASE_SSL` | No | same | `"true"` enables TLS with `rejectUnauthorized: true`; anything else disables it |
| `DATABASE_SSL_CA` | No | `getPool()` | PEM root CA certificate. When set, the app verifies the database TLS certificate against this CA and ignores `sslmode` from the URL to avoid driver-mode ambiguity. |
| `DATABASE_POOL_MAX` | No (default `10`) | `getPool()` | Maximum pool connections per app instance (`1`–`100`); use a low value with a serverless pooled DB endpoint |
| `ADMIN_EMAILS` | Yes for admin | `isAdminEmail` | Comma-separated allowlist, compared lower-cased |
| `ADMIN_ACCESS_PASSWORD` | Yes for admin | `security.ts` | Shared temporary password; set a random value of at least 32 bytes and keep it server-side |
| `SESSION_COOKIE_SECURE` | No | `createSession` | `"true"` forces the Secure flag; it is also forced when `NODE_ENV=production` |
| `RATE_LIMIT_TRUSTED_PROXIES` | No (default `1`) | `clientIdentifier` | How many reverse proxies append to `X-Forwarded-For`; the client is that many addresses from the right. Passed through by `docker-compose.production.yml` |
| `TEST_DATABASE_URL` | Required for tests | `scripts/test.mjs` | Explicit disposable database; the runner drops and recreates only its `culture_test` schema and never falls back to `DATABASE_URL` |
| `ALLOW_REMOTE_TEST_DATABASE` | Tests only | `scripts/test.mjs` | Must be `1` to allow a remote test database; use only with a dedicated disposable database |
| `TEST_PORT`, `SKIP_BUILD` | Tests only | `scripts/test.mjs` | Test server port (default `3177`) and `1` to reuse an existing build |
| `NODE_ENV`, `PORT`, `HOSTNAME` | Set by Docker | Next standalone server | `production`, `3000`, `0.0.0.0` in the image |
| `NEXT_TELEMETRY_DISABLED` | Set by Docker | Next | `1` |

Local development reads `.env.local` (Next.js loads it; `npm run db:migrate` passes it via `node --env-file`). `.env*` is git-ignored except `.env.example`.

### next.config.ts specifics

- `distDir` switches to `.next-dev` in development so a dev server and a production build can coexist.
- `output: "standalone"` is what the Dockerfile copies.
- `allowedDevOrigins` hard-codes two LAN IPs (`192.168.1.169`, `192.168.20.113`) for testing from other devices on the author's network. Harmless in production; adjust or remove for other environments.
- `experimental.agentUpgrade: "security"` opts into Next's agent upgrade reminders (see `AGENTS.md`).
- A Turbopack rule routes `*.css` through `@tailwindcss/turbopack`.

## 5. Hosting and deployment

### 5.1 Supported targets

| Target | Status | How |
|---|---|---|
| **Single VM with Docker Compose** | ✅ Shipped | `docker-compose.production.yml`: `db` (postgres:17-alpine, private network, named volume) + `app` (built from `Dockerfile`, port `${APP_PORT:-3000}`) |
| **Self-hosted Node process** | ✅ Supported | `npm run db:migrate:deploy && npm run build && npm start` with env already loaded |
| **Local development** | ✅ Running on the maintainer's Mac | Homebrew Postgres 15, `.env.local`, `npm run dev` on port 3000 |
| Vercel or other PaaS | ⚪ Compatible, deployment settings required | Use persistent external Postgres and configure all server-side env vars; run migrations before production traffic |

### 5.2 Production procedure (Compose)

```bash
cp deploy/production.env.example .env.production
# edit .env.production: POSTGRES_PASSWORD, ADMIN_EMAILS, ADMIN_ACCESS_PASSWORD, APP_PORT
docker compose -f docker-compose.production.yml --env-file .env.production build app
docker compose -f docker-compose.production.yml --env-file .env.production run --rm app npm run db:migrate:deploy
docker compose -f docker-compose.production.yml --env-file .env.production up -d
```

Then put a TLS-terminating reverse proxy (Nginx, Caddy or Traefik) in front of `APP_PORT`. The container does not terminate TLS, and `SESSION_COOKIE_SECURE=true` means the admin cookie will not be sent over plain HTTP.

### 5.3 Build pipeline

The Dockerfile is two-stage: `npm ci` + `npm run build` in a builder, then only `.next/standalone`, `.next/static`, `public/`, `scripts/` and `db/migrations/` are copied into the runner, which starts `node server.js` as the unprivileged `node` user. The migration script and SQL are shipped in the image precisely so the `run --rm app npm run db:migrate:deploy` step works.

### 5.4 Migration strategy

`scripts/migrate.mjs` is a single idempotent script, not a versioned migration tool. Every run executes `001_awards.sql`, seeds the 14 community categories, optionally imports `data/nominations.json`, then applies migrations `002`–`006` for demo cleanup, retired OTP tables, LEGACY duplicate rules, admin password removal, and the retired community award. It is safe to run on every deploy.

## 6. Integrations

| Integration | Status |
|---|---|
| PostgreSQL | The only external dependency |
| Analytics, error tracking | None configured |
| Identity provider / SSO | No SSO; admin sign-in uses a shared temporary password plus the server-side email allowlist. Staff are gated by email pattern only |

## 7. Security posture

**In place**

- Admin sign-in requires an address on `ADMIN_EMAILS` and the server-side `ADMIN_ACCESS_PASSWORD`. The allowlist is configuration, not a database seed; admin rows are created after successful authentication.
- The temporary password is shared by the allowlisted admins. Use a high-entropy random value, share it privately, and rotate it after the short-term need ends.
- Session tokens are 48 random bytes (base64url); only their SHA-256 hash is stored. Cookie is HttpOnly, SameSite=Lax, path `/`, Secure in production.
- `requireAdmin()` re-checks the allowlist on every request, so removing an address from `ADMIN_EMAILS` revokes access immediately even with a live session.
- All SQL is parameterised. Ballot writes run in explicit transactions with `FOR UPDATE` / `FOR SHARE` on the settings row.
- CSV export prefixes cells starting with `= + - @ \t \r` with `'` to defeat spreadsheet formula injection, escapes quotes and adds a UTF-8 BOM.
- Finalist photo URLs are restricted to `https://` or root-relative paths.
- Length caps on every free-text field; category and pillar values are validated against fixed lists.
- Secrets are never committed: `.env*` is ignored by git and by `.dockerignore`.
- Rate limiting on sign-in requests (10 per 15 min), nominations (30 per min) and votes (20 per min) per client address, enforced before the body is read; excess requests get `429` with `Retry-After`. IP buckets remain in-process and are not shared across instances. The limiter identifies clients from `X-Forwarded-For` / `X-Real-IP`, so the reverse proxy must set one of them or every client shares one bucket.

**Not in place (Proposed hardening)**

- No per-account lockout on sign-in (limits are per address only) and no shared rate-limit store for multi-instance deployments.
- No CSRF token. Mitigated partly by SameSite=Lax and JSON bodies, but state-changing admin routes rely on that alone.
- No audit log of admin actions (publish/close, roster changes).
- No security headers configured (CSP, HSTS, X-Frame-Options). Add at the reverse proxy or in `next.config.ts`.
- Staff identity is unverified (see PRD §9.2).

## 8. Non-functional requirements

| Area | Requirement | Current state |
|---|---|---|
| Performance | Pages interactive in under 2 s on office Wi-Fi | Hero images are served `unoptimized` (full-size JPEGs); no measurement yet |
| Availability | Available through the nomination and voting windows | Single container, `restart: unless-stopped`; no health endpoint for the app (Postgres has `pg_isready`) |
| Data durability | No loss of nominations or votes | Named Docker volume; **no backup job defined** — add `pg_dump` cron on the VM |
| Privacy | New community nominations require a named submitter | Anonymous submissions are rejected; historical rows marked anonymous still have nominator fields blanked when read |
| Accessibility | Keyboard-operable forms, visible focus, reduced-motion respect | Partially met; see [04-UI-UX-Design-Brief](04-UI-UX-Design-Brief.md) §7 |
| Browser support | Current Chrome, Edge, Safari, Firefox; mobile Safari and Chrome | Responsive layouts; native `<details>` used for menus |
| Observability | Errors visible to operators | `console.error` only; read with `docker compose logs app` |

## 9. Development workflow

```bash
npm ci                       # install
cp .env.example .env.local   # then set ADMIN_EMAILS
docker compose up -d postgres  # or use a local Postgres and point DATABASE_URL at it
npm run db:migrate           # reads .env.local
npm run dev                  # http://localhost:3000, Turbopack, distDir .next-dev
npm run lint                 # ESLint
npx tsc --noEmit             # type-check (includes tests/)
npm run build && npm start   # production build check
# Set TEST_DATABASE_URL to a disposable local PostgreSQL database before running tests
npm test                     # builds, then serves the build against its culture_test schema
SKIP_BUILD=1 npm test        # reuse the last build (what CI does after its build step)
```

CI (`.github/workflows/ci.yml`) runs the same four gates on every push to `main` and every pull request.

## 10. Constraints and technical debt

1. **Tests cover the API only.** The integration tests exercise API rules in PRD §7 over HTTP, but there are no component or browser tests for the pages.
2. **In-memory rate limiter.** Counters are per process; a second replica or a restart resets them (see §7).
3. **OTP tables still created by `001`.** Migration `003` drops them in the same run; remove them from `001` once every environment has run `003`.
4. **Hard-coded colours:** pages use literal hex classes (`bg-[#091420]`, `text-[#D2F844]`) rather than the `@theme` tokens that `globals.css` defines.
5. **Client-only pages:** every route is a client component, so there is no server rendering of content and no `generateMetadata` per page.
6. **Single admin role:** `users.role` only allows `'admin'`; there is no read-only reviewer role.
