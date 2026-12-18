# 02 · Technical Requirements Document

**Product:** Culture Team Portal — Reach All Hub Limited End-of-Year Awards
**Verified against:** `main` @ `13659be`, 2026-12-17
**Companion docs:** [01-PRD](01-PRD.md) · [03-App-Flow](03-App-Flow.md) · [04-UI-UX-Design-Brief](04-UI-UX-Design-Brief.md) · [05-Backend-Schema](05-Backend-Schema.md) · [06-Implementation-Plan](06-Implementation-Plan.md)

---

## 1. Architecture in one paragraph

A single Next.js 16 App Router application serves both the public pages and the admin portal. The home, about and awards pages are static; the forms and admin pages are client components that talk to Next.js Route Handlers under `src/app/api/**`. Route handlers use the `pg` driver directly against one PostgreSQL database; there is no ORM, no separate API service and no background jobs. Admin authentication is a server-side session stored in Postgres and carried by an HttpOnly cookie. Staff never authenticate; public endpoints accept any address matching the company domain pattern.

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
| UI runtime | React / React DOM | `19.3.0` | Static pages are server components; forms and admin are client components |
| Language | TypeScript | `^5` | `strict: true`, path alias `@/* → src/*` |
| Styling | Tailwind CSS v4 via `@tailwindcss/postcss` and `@tailwindcss/turbopack` | `^4` | Tokens declared in `src/app/globals.css` `@theme` |
| Fonts | Archivo via `next/font/google`; Oooh Baby via `next/font/local` | — | The build downloads Archivo from Google. Oooh Baby is in `src/app/fonts/` with its licence, see [04 §4](04-UI-UX-Design-Brief.md#4-typography) |
| Motion | CSS keyframes in `globals.css` | — | No animation or icon library; `framer-motion` and `lucide-react` were removed on 2026-12-17 |
| Saving and resubmitting | `localStorage` and a submission id | — | `savedDraft.ts`, `useReliableSubmit.ts`, `sendOnce.ts` in the browser, `submissionReceipt.ts` on the server |
| Database driver | `pg` | `^8.23.1` | Single `Pool`, max 10 connections, 30 s idle, 5 s connect timeout |
| Database | PostgreSQL | 17-alpine in Compose; Homebrew 15 works locally | Requires `pgcrypto` for `gen_random_uuid()` |
| Lint | ESLint 9 flat config with `eslint-config-next` core-web-vitals + typescript | `^9` | `npm run lint` |
| Node runtime | Node 22 (Alpine) in the Dockerfile, Node 22 on the server; README asks for 20.9+ | — | |
| Tests | Node's built-in test runner (`node --test`) over HTTP against the standalone build and a disposable Postgres schema | — | `npm test` → `scripts/test.mjs`; specs in `tests/api/*.test.mts`; needs Node 22.18+ for type stripping |
| CI | GitHub Actions | — | `.github/workflows/ci.yml`: lint, `tsc --noEmit`, build, tests with a `postgres:17-alpine` service, once at the root and once under `/culture` |

## 3. Repository layout

```
Culture-Team-Web/
├── db/migrations/
│   ├── 001_awards.sql                  # full schema, idempotent
│   ├── 002_remove_demo_nominations.sql # deletes seven legacy demo rows by source_id
│   ├── 003_remove_staff_email_otp.sql  # drops the two OTP tables created in 001
│   ├── 004_legacy_department_duplicates.sql
│   ├── 005_remove_admin_passwords.sql
│   ├── 006_remove_ultimate_team_player.sql
│   ├── 008_closing_dates.sql
│   ├── 009_nominee_emails.sql
│   ├── 010_nominee_notices.sql
│   └── 011_personal_emails.sql
├── deploy/
│   ├── production.env.example          # template for .env.production (Docker Compose)
│   └── vps/                            # production: setup.sh, deploy.sh, nginx snippet, systemd unit, backup cron (§5.5)
├── .github/workflows/ci.yml            # lint, type-check, build, tests on push to main and PRs
├── scripts/
│   ├── migrate.mjs                     # runs migrations 001–011, seeds 14 categories and optional JSON import
│   └── test.mjs                        # requires a disposable test DB; resets schema, migrates, builds and tests
├── public/                             # logos
├── src/
│   ├── app/
│   │   ├── layout.tsx                  # fonts, metadata
│   │   ├── globals.css                 # the design system: tokens, utilities, components, motion
│   │   ├── page.tsx                    # landing
│   │   ├── about/page.tsx              # awards charter
│   │   ├── nominate/page.tsx           # awards overview
│   │   ├── voting/page.tsx             # nomination form
│   │   ├── finalists/page.tsx          # finalist ballot
│   │   ├── mail/page.tsx               # letters to nominees
│   │   ├── poster/page.tsx             # campaign posters
│   │   ├── admin/page.tsx              # sign-in + collation
│   │   ├── admin/staff/page.tsx        # staff list and the upload from HR
│   │   ├── admin/ballot/page.tsx       # ballot editor
│   │   └── api/
│   │           ├── auth/{login,logout,me}/route.ts
│   │       ├── nominations/route.ts, nominations/export/route.ts
│   │       ├── admin/{roster,ballot}/route.ts, admin/roster/import/route.ts  # import: HR's staff file
│   │       ├── staff/route.ts, staff/sign-out/route.ts, staff/mail/route.ts  # who is signed in, colleagues to pick from, their letters
│   │       ├── admin/notices/route.ts  # starts and stops the messages to nominees
│   │       ├── finalists/route.ts, finalists/status/route.ts, finalists/vote/route.ts
│   │       └── finalists/code/route.ts, finalists/code/verify/route.ts  # the emailed code that signs staff in
│   ├── components/
│   │   ├── Navbar.tsx, Footer.tsx, StaffEmailGate.tsx, StaffCodeStep.tsx, Delivery.tsx, FinalistStatus.tsx, ClosingDays.tsx, Steps.tsx, SignOut.tsx, Envelope.tsx, PosterMaker.tsx
│   │   ├── AwardCitation.tsx, LegacyLetters.tsx  # home page
│   │   ├── NominationInspectionDialog.tsx  # native dialog used by /admin/nominations
│   │   ├── nominate/                   # CommunityForm, LegacyForm, AwardDeck (cards to flick), NameLine (the name picker)
│   │   └── admin/                      # AdminMenu, AdminSignIn, NextSteps, OverviewCharts, AwardStandings, NominationRecords, BallotCategoryEditor, ManagerRoster, StaffUpload, NomineeNotices
│   └── lib/
│       ├── basePath.ts      # BASE_PATH and withBasePath() for addresses Next.js does not prefix
│       ├── db.ts            # getPool()
│       ├── auth.ts          # createSession, destroySession, getCurrentUser, requireAdmin
│       ├── sessionCookie.ts # the one cookie: the admin session and the staff sign-in
│       ├── voteProof.ts     # issues and checks the code that proves an address, and signs out
│       ├── people.ts, staffFile.ts, staffList.ts  # finding a colleague, reading HR's file, the active list
│       ├── reasons.ts       # ready-made reasons for each award
│       ├── overview.ts      # the admin overview's numbers: by day, by award, by department, days left, next steps
│       ├── campaign.ts, poster.ts, fitWords.ts  # what posters and WhatsApp messages say, drawing a poster, fitting words into it
│       ├── mailer.ts        # the one connection to the mail server
│       ├── voteMail.ts, nomineeMail.ts  # what the two kinds of email say
│       ├── nomineeNotices.ts  # who is told about a nomination, and when
│       ├── flick.ts         # whether a card let go was thrown, and which way
│       ├── codeNeeded.ts    # the 401 that asks for a code
│       ├── readJsonBody.ts  # reads a JSON request, and ignores a form posted by another website
│       ├── security.ts      # opaque tokens, codes, admin allowlist and password checks
│       ├── submissionReceipt.ts  # recognises a re-sent submission
│       ├── savedDraft.ts, nominationDraft.ts  # drafts on the device, and the nomination form's rules
│       ├── sendOnce.ts, useReliableSubmit.ts  # one delivery however poor the connection
│       ├── requestJson.ts, tally.ts, awardsContent.ts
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
| `DATABASE_URL` | Required unless `POSTGRES_URL` is set | `getPool()`, `migrate.mjs` | Preferred Postgres connection string. |
| `POSTGRES_URL` | No | `getPool()`, `migrate.mjs` | Pooled Postgres connection URL; used by the app when `DATABASE_URL` is absent. |
| `POSTGRES_URL_NON_POOLING` | No | `migrate.mjs` | Direct Postgres URL used for migrations when `DATABASE_URL` is absent; preferred over `POSTGRES_URL`. |
| `DATABASE_SSL` | No | `getPool()`, `migrate.mjs` | `"true"` enables TLS with `rejectUnauthorized: true`; anything else disables it |
| `DATABASE_SSL_CA` | No | `getPool()`, `migrate.mjs` | PEM root CA certificate. When set, the app verifies the database TLS certificate against this CA and ignores `sslmode` from the URL to avoid driver-mode ambiguity. |
| `DATABASE_POOL_MAX` | No (default `10`) | `getPool()` | Maximum pool connections per app instance (`1`–`100`); use a low value with a serverless pooled DB endpoint |
| `ADMIN_EMAILS` | Yes for admin | `isAdminEmail` | Comma-separated allowlist, compared lower-cased |
| `ADMIN_ACCESS_PASSWORD` | Yes for admin | `security.ts` | Shared temporary password; set a random value of at least 32 bytes and keep it server-side |
| `SESSION_COOKIE_SECURE` | No | `createSession` | `"true"` forces the Secure flag; it is also forced when `NODE_ENV=production` |
| `RATE_LIMIT_TRUSTED_PROXIES` | No (default `1`) | `clientIdentifier` | How many reverse proxies append to `X-Forwarded-For`; the client is that many addresses from the right. Passed through by `docker-compose.production.yml` |
| `SMTP_HOST`, `SMTP_PORT` (default `587`) | Yes for nominating and voting | `mailer.ts` | Mail server that sends the codes and the messages to nominees. Use the name on its certificate. `587` uses STARTTLS and `465` TLS from the start; without encryption nothing is sent, unless the host is this machine's loopback address |
| `SMTP_USER`, `SMTP_PASSWORD` | Yes for nominating and voting | same | The mailbox's sign-in. Both are needed: without them no code is sent |
| `SMTP_FROM` | Yes for nominating and voting | same | Address the codes come from |
| `NOTICE_HOUR` | No (default `16`) | `nomineeNotices.ts` | Hour in Lagos from which nominees are told each day. The tests use `0`; the admin page says 4 pm |
| `TEST_DATABASE_URL` | Required for tests | `scripts/test.mjs` | Explicit disposable database; the runner drops and recreates only its `culture_test` schema and never falls back to `DATABASE_URL` |
| `ALLOW_REMOTE_TEST_DATABASE` | Tests only | `scripts/test.mjs` | Must be `1` to allow a remote test database; use only with a dedicated disposable database |
| `TEST_PORT`, `SKIP_BUILD` | Tests only | `scripts/test.mjs` | Test server port (default `3177`; the fake mail server takes the next one) and `1` to reuse an existing build |
| `NEXT_PUBLIC_BASE_PATH` | No (default empty) | `next.config.ts`, `basePath.ts`, the session cookie's path, `scripts/test.mjs` | Path the app is served under, e.g. `/culture`. **Build time only:** it is compiled into the browser code, so changing it needs a rebuild |
| `NODE_ENV`, `PORT`, `HOSTNAME` | Set by Docker or the systemd unit | Next standalone server | `production`, `3000`, `0.0.0.0` in the image; `production`, `3200`, `127.0.0.1` on the server |
| `NEXT_TELEMETRY_DISABLED` | Set by Docker | Next | `1` |

Local development reads `.env.local` (Next.js loads it; `npm run db:migrate` passes it via `node --env-file`). `.env*` is git-ignored except `.env.example`.

### next.config.ts specifics

- `distDir` switches to `.next-dev` in development so a dev server and a production build can coexist.
- `output: "standalone"` is what the Dockerfile copies.
- `basePath` comes from `NEXT_PUBLIC_BASE_PATH`. Next.js applies it to `<Link>` only; every `fetch()`, image source, plain `<a>` and CSS `url()` goes through `withBasePath()`. `tests/api/base-path.test.mts` fails when one does not.
- `allowedDevOrigins` hard-codes two LAN IPs (`192.168.1.169`, `192.168.20.113`) for testing from other devices on the author's network. Harmless in production; adjust or remove for other environments.
- `experimental.agentUpgrade: "security"` opts into Next's agent upgrade reminders (see `AGENTS.md`).
- A Turbopack rule routes `*.css` through `@tailwindcss/turbopack`.

## 5. Hosting and deployment

### 5.1 Supported targets

| Target | Status | How |
|---|---|---|
| **`https://ethree10hr.com/culture`** (production) | ✅ Live since 2026-12-17 | `deploy/vps/`: a systemd service with its own Node and PostgreSQL database, behind the nginx site that already serves the HR platform (§5.5) |
| **Single VM with Docker Compose** | ✅ Supported | `docker-compose.production.yml`: `db` (postgres:17-alpine, private network, named volume) + `app` (built from `Dockerfile`, port `${APP_PORT:-3000}` on loopback only) |
| **Self-hosted Node process** | ✅ Supported | `npm run db:migrate:deploy && npm run build && npm start` with env already loaded |
| **Local development** | ✅ Running on the maintainer's Mac | Homebrew Postgres 15, `.env.local`, `npm run dev` on port 3000 |
| Vercel or other PaaS | ⚪ Compatible, deployment settings required | Use persistent external Postgres and configure all server-side env vars; run migrations before production traffic |

### 5.2 Production procedure (Compose)

```bash
cp deploy/production.env.example .env.production
# edit .env.production: POSTGRES_PASSWORD, ADMIN_EMAILS, ADMIN_ACCESS_PASSWORD, APP_PORT and the SMTP_ settings
docker compose -f docker-compose.production.yml --env-file .env.production build app
docker compose -f docker-compose.production.yml --env-file .env.production run --rm app npm run db:migrate:deploy
docker compose -f docker-compose.production.yml --env-file .env.production up -d
```

Then put a TLS-terminating reverse proxy (Nginx, Caddy or Traefik) in front of `APP_PORT`. The container does not terminate TLS, and `SESSION_COOKIE_SECURE=true` means the admin cookie will not be sent over plain HTTP.

### 5.3 Build pipeline

The Dockerfile is two-stage: `npm ci` + `npm run build` in a builder, then only `.next/standalone`, `.next/static`, `public/`, `scripts/` and `db/migrations/` are copied into the runner, which starts `node server.js` as the unprivileged `node` user. The migration script and SQL are shipped in the image precisely so the `run --rm app npm run db:migrate:deploy` step works.

### 5.4 Migration strategy

`scripts/migrate.mjs` is a single idempotent script, not a versioned migration tool. Every run executes `001_awards.sql`, seeds the 14 community categories, optionally imports `data/nominations.json`, then applies migrations `002`–`010` for demo cleanup, retired OTP tables, LEGACY duplicate rules, admin password removal, the retired community award, the emailed codes, the closing dates, who was nominated, and who was told. The files are listed by name in the script, so a new one has to be added there. Names and addresses of staff never go into a migration: the repository is public, and because each one runs on every update it would undo what an admin has changed. It is safe to run on every deploy.

Because every migration runs every time, `001` recreates the retired OTP tables and `003` drops them again on each deploy. A new table must never reuse their names; `vote_email_proofs` does not, and a test replays the migrations to prove codes survive a deploy.

### 5.5 Production: `/culture` on the HR platform's host

Decided 2026-12-17: the portal shares the HR platform's address instead of having its own subdomain, and starts with an empty database. It therefore needs **no DNS record and no certificate**; it uses the host's.

```mermaid
flowchart LR
  B[Browser] -->|HTTPS| N[nginx, existing HR site]
  N -->|/culture and /culture/*| P[culture-portal.service<br/>127.0.0.1:3200]
  N -->|everything else| H[HR platform, unchanged]
  P --> D[(PostgreSQL on localhost<br/>database culture_awards)]
```

A systemd service rather than Docker: it needs nothing on the shared server beyond PostgreSQL and its own copy of Node, and it avoids Docker's published ports, which bypass `ufw`. The Compose file stays for other hosts.

| Item | Where |
|---|---|
| Source clone (owned by root) | `/opt/culture-portal/repo` |
| Releases, newest 5 kept | `/opt/culture-portal/releases/<UTC time>-<commit>`, with a `current` link |
| Node 22, for this app only | `/opt/culture-portal/node` |
| Settings | `/etc/culture-portal/env` (`root:culture`, `640`): `DATABASE_URL`, `ADMIN_EMAILS`, `ADMIN_ACCESS_PASSWORD` and the `SMTP_` settings |
| Service | `culture-portal.service`, runs as the `culture` system user |
| nginx | `/etc/nginx/snippets/culture-portal.conf`, pulled in by `include snippets/culture-portal*.conf;` in the host's server block |
| Backups | `/var/backups/culture-portal`: nightly at 02:45 UTC (14 days) and before each deploy (newest 10) |

**First time**

```bash
sudo git clone --branch production https://github.com/E310-Tech-Team/Culture-Team-Web.git /opt/culture-portal/repo
sudo bash /opt/culture-portal/repo/deploy/vps/setup.sh --check
sudo bash /opt/culture-portal/repo/deploy/vps/setup.sh
```

`--check` changes nothing. The setup asks for the three admin addresses, the shared password and the mailbox for voting codes, builds and starts the portal, and only then shows the one line it adds to the host's nginx site and asks before adding it. It saves a copy of that file first, and puts it back if the HR platform's home page stops answering as before, the portal does not answer, or the setup is interrupted. After any stop, fix the cause and run it again: finished steps are skipped.

**The server follows the `production` branch, not `main`.** Only what is merged into `production` can go live, so work on `main` never reaches the site by surprise. Changes for the site go to `production` by pull request.

**Each update** (a few minutes; the live release keeps serving until the new one is built)

```bash
sudo git -C /opt/culture-portal/repo pull --ff-only
sudo bash /opt/culture-portal/repo/deploy/vps/deploy.sh
```

It dumps the database, runs the migrations, switches and checks `/culture/api/finalists/status`, which reads the database. If that fails, the previous release goes back by itself.

**The mailbox that sends the codes** (needed before nominations open)

```bash
sudo bash /opt/culture-portal/repo/deploy/vps/setup.sh --mail-from /path/to/the/hr/platform/.env
```

Decided 2026-12-17: the codes come from the mailbox the HR platform already sends from. This copies the `MAIL_` settings out of that file, signs in once to check them, saves them and restarts the portal. It never shows the password, sends no mail, and changes nothing in that file or on the mail server. If the file cannot be used, it says why; `setup.sh --mail` asks for the same settings instead.

**Run it again whenever the HR platform's mail password changes**, or codes stop. Check two things on the mail server first:

- **How many messages an hour it lets one mailbox send.** The HR platform's own mail counts too, and when nominations or voting are announced, most of the staff may ask for a code within the hour. Reaching the limit would hold up both.
- **That it has no catch-all mailbox for the domain.** Whoever reads one could vote as any made-up address.

`deploy.sh` ends with a reminder while the settings are missing: the site works without them, but nobody can get a code.

Then have one real code sent to yourself. From a terminal:

```bash
curl -s https://ethree10hr.com/culture/api/finalists/code -H 'Content-Type: application/json' -d '{"email":"you@r4cglobal.org"}'
```

`{"success":true}` means the mail server took it. Check that it reached the inbox and not the junk folder.

**Undo**

| To | Run |
|---|---|
| Go back one release | `sudo bash /opt/culture-portal/repo/deploy/vps/deploy.sh --rollback` |
| Take the portal offline; nothing else changes | `sudo rm /etc/nginx/snippets/culture-portal.conf && sudo systemctl reload nginx` |
| Put back the data from before a deploy | `sudo systemctl stop culture-portal`, then `sudo -u postgres pg_restore --clean --if-exists -d culture_awards <dump>`, then `sudo systemctl start culture-portal` |

Migrations only move forward, so a rollback does not touch the database. A release from before the codes ignores them and accepts typed addresses again, so do not go back past it while nominations or voting are open. To change an admin setting, edit `/etc/culture-portal/env` and run `sudo systemctl restart culture-portal`.

**Checks after going live**

| Check | Expect |
|---|---|
| `/culture`, `/culture/about`, `/culture/voting`, `/culture/finalists`, `/culture/admin` | Pages with images and fonts, no errors in the browser console |
| `/culture/api/finalists/status` | `{"success":true,"isLive":false}` |
| Sign in at `/culture/admin`, then look at the cookie | `culture_session` with path `/culture`, `Secure`, `HttpOnly` |
| Ask for a voting code at `/culture/finalists` while a test ballot is open | It arrives within a minute, not in the junk folder |
| Port 3200 from another machine | Refused or times out |
| The HR platform's sign-in page | Still works |
| `/var/backups/culture-portal` the next morning | A `nightly-<date>.dump` |

## 6. Integrations

| Integration | Status |
|---|---|
| PostgreSQL | Required for everything |
| Analytics, error tracking | None configured |
| SMTP mailbox | Sends voting codes, over an encrypted connection (`nodemailer`). Decided 2026-12-17: the HR platform's mailbox on the organisation's own mail server, so no new provider sees staff addresses |
| Identity provider / SSO | No SSO; admin sign-in uses a shared temporary password plus the server-side email allowlist. Nominators and voters prove their address with a code |

## 7. Security posture

**In place**

- Admin sign-in requires an address on `ADMIN_EMAILS` and the server-side `ADMIN_ACCESS_PASSWORD`. The allowlist is configuration, not a database seed; admin rows are created after successful authentication.
- The temporary password is shared by the allowlisted admins. Use a high-entropy random value, share it privately, and rotate it after the short-term need ends.
- Session tokens are 48 random bytes (base64url); only their SHA-256 hash is stored. Cookie is HttpOnly, SameSite=Lax, Secure in production, and its path is the base path, so another app on the same host never receives it.
- **Nominators and voters prove their address.** A 6-digit code goes to the mailbox, and nominations and votes are recorded for the address it was sent to, never for one in the request.
  - The browser gets a random token in the cookie at the same time. The database keeps SHA-256 of the token, and of the token and code together, so a copy of the database reveals no code and a code is useless in any other browser.
  - 10 minutes, 5 tries, one use. Tries are counted before comparing, so parallel guesses gain nothing. Five codes an hour and 20 a day for each inbox allow at most 100 guesses in a million each day, and each code is also an email its owner sees. The price: someone can use up a colleague's codes for the day. People already signed in are not affected.
  - **A personal email** (Gmail and the like) works only after an admin links it to one person, and it signs in their work email, so nobody counts twice. The link is checked when the code is asked for and again when it is entered. For an address linked to nobody, the reply is the same and takes as long, nothing is sent, and no code is kept that could be guessed. If the mail to a linked one fails, the page does not say so, because that would give the link away; it is in the server's log. Each inbox has its own limit, so using up a colleague's codes at work does not lock them out of their Gmail. That makes 200 guesses in a million a day for someone with two. What this rests on is the admin: whoever opens the linked inbox votes as that person.
  - The token is replaced when the code is accepted, and that sign-in ends after 30 days, when the person signs out, or when an admin turns them off in the staff list. A turned-off address is refused even with the right code. It was 60 minutes until the staff list needed it on every visit; the longer life is the price of one code per phone, and it gives no access beyond that person's own nominations, ballot and colleagues' names.
  - The cookie now lives 30 days as well. An admin session in it still ends after 8 hours, because its expiry is in the database.
  - The reply is the same, and takes at least a second, whether or not the mailbox exists.
  - The admin session and the staff sign-in share the cookie `culture_session` as `<admin>.<vote>`, because nginx passes on that cookie only. Each half is looked up in its own table, so neither can stand in for the other.
- **The staff list is not public.** `GET /api/staff` needs a proven address and returns names and departments only. HR's file is read in the admin's browser (`src/lib/staffFile.ts`), so phone numbers, staff numbers and positions are never sent, and the import keeps only three fields whatever it is sent. The portal has no access to the HR database.
- **Nominees are told which award, never who or why.**
  - `src/instrumentation.ts` starts a check every 10 minutes inside the server process, so nothing has to be set up on the host. It runs in production only, and not while building.
  - From 4 pm in Lagos it writes to people nominated before 4 pm that day. A nomination sent later waits for the next day even if the server was down, so no email follows a nomination closely.
  - The award is written to `nominee_notices` in one statement before the email goes out, so two servers cannot both write to someone. If the mail server says "not now", the row is removed and tried again later. An address it refuses for good counts as told.
  - At most 60 messages an hour, because the mailbox is shared with the codes and the HR platform.
- `requireAdmin()` re-checks the allowlist on every request, so removing an address from `ADMIN_EMAILS` revokes access immediately even with a live session.
- All SQL is parameterised. Ballot writes run in explicit transactions with `FOR UPDATE` / `FOR SHARE` on the settings row.
- CSV export prefixes cells starting with `= + - @ \t \r` with `'` to defeat spreadsheet formula injection, escapes quotes and adds a UTF-8 BOM.
- Finalist photo URLs are restricted to `https://` or root-relative paths.
- Length caps on every free-text field; category and pillar values are validated against fixed lists.
- Secrets are never committed: `.env*` is ignored by git and by `.dockerignore`.
- Rate limiting on sign-in requests (10 per 15 min), nominations (30 per min), votes (20 per min), and code requests and code checks (100 each per 10 min) per client address, enforced before the body is read; excess requests get `429` with `Retry-After`. IP buckets remain in-process and are not shared across instances. The limiter identifies clients from `X-Forwarded-For` / `X-Real-IP`, so the reverse proxy must set one of them or every client shares one bucket.

- In production the portal shares a browser origin with the HR platform. The nginx snippet passes on only the `culture_session` cookie, sets a Content-Security-Policy that limits scripts, requests and form posts to `/culture`, and turns off camera, microphone and location for portal pages. It also sends HSTS, `nosniff`, `X-Frame-Options: DENY` and a referrer policy. Pictures may come from `https:` and `data:` addresses but not `blob:` ones, which is why posters are shown as `data:`. **Do not add raw-HTML rendering or third-party scripts here without reviewing that policy:** on a shared origin a script injection would not stop at the portal.

**Not in place (Proposed hardening)**

- No per-account lockout on sign-in (limits are per address only) and no shared rate-limit store for multi-instance deployments.
- No CSRF token. The three voting routes ignore anything not sent as `application/json`, which another website cannot send. Sign-in, nominations and the admin routes rely on SameSite=Lax and JSON bodies alone.
- Any IPv6 address counts as a client of its own, and the limiter refuses new clients once it tracks 10,000. Counting IPv6 by its /64 block would close both.
- No audit log of admin actions (publish/close, roster changes).
- Security headers come from the production nginx snippet only. Vercel and Compose deployments send none. The policy allows inline scripts, which Next.js needs for its static pages.
- Nominators are unverified, which was accepted on 2026-12-17 (see PRD §9.1).

## 8. Non-functional requirements

| Area | Requirement | Current state |
|---|---|---|
| Performance | Pages interactive in under 2 s on office Wi-Fi | No photographs or animation library; no measurement yet |
| Availability | Available through the nomination and voting windows | Single process, restarted by systemd (or Docker); deploys check `/api/finalists/status`. No uptime monitor yet |
| Poor connections | No answer is lost and nothing is counted twice | Drafts and unsent submissions are kept on the device; see [03 §4](03-App-Flow.md#4-saving-and-recovery) |
| Data durability | No loss of nominations or votes | Nightly and pre-deploy `pg_dump` on the server (§5.5). **No off-site copy yet.** The Compose setup has no backup job |
| Privacy | New community nominations require a named submitter | Anonymous submissions are rejected; historical rows marked anonymous still have nominator fields blanked when read |
| Phones | Every page usable from 320 px wide, with touch areas of 44 px | Measured on every page at 320, 360, 375, 414, 768 and 820 px on 2026-12-17; no automated check |
| Accessibility | Keyboard-operable forms, visible focus, reduced-motion respect | Met in code and checked by hand; no automated check or staff screen-reader test yet, see [04-UI-UX-Design-Brief](04-UI-UX-Design-Brief.md) §9 |
| Browser support | Current Chrome, Edge, Safari, Firefox; mobile Safari and Chrome | Responsive layouts; native `<details>` used for menus |
| Observability | Errors visible to operators | `console.error` only; read with `journalctl -u culture-portal` (or `docker compose logs app`) |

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

CI (`.github/workflows/ci.yml`) runs the same four gates on every push to `main` or `production` and every pull request.

## 10. Constraints and technical debt

1. **No browser tests.** The tests cover the API rules in PRD §7 over HTTP and the browser-side saving, retry and tally logic as plain functions. The pages themselves are checked by hand.
2. **In-memory rate limiter.** Counters are per process; a second replica or a restart resets them (see §7).
3. **OTP tables still created by `001`.** Migration `003` drops them in the same run; remove them from `001` once every environment has run `003`.
4. **No per-page titles.** Every page shares the title in `layout.tsx`.
5. **Single admin role:** `users.role` only allows `'admin'`; there is no read-only reviewer role.
