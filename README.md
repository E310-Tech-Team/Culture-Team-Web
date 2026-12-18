# Culture Team Portal — Reach All Hub Limited

Official web portal and peer nomination system for the **Reach All Hub Limited Culture Awards: Culture Champion ("Lead by Example")**.

Built with **Next.js 16 (App Router)**, **React 19**, **TypeScript** and **Tailwind CSS v4**. The design follows the Reach All Hub logo: black type on white paper and one purple (`#450f67`), with handwriting for people's names.

---

## 📚 Project documentation

The `docs/` folder holds the six core documents, each verified against the code. Where this README and those docs disagree, the docs are current.

1. [Product Requirements](docs/01-PRD.md) — goals, users, features and the rules the system enforces
2. [Technical Requirements](docs/02-TRD.md) — stack, configuration, deployment, security posture, known debt
3. [App Flow](docs/03-App-Flow.md) — every screen, navigation map and the key user flows
4. [UI/UX Design Brief](docs/04-UI-UX-Design-Brief.md) — colour, type, layout, components, motion, accessibility
5. [Backend Schema and API](docs/05-Backend-Schema.md) — tables, indexes, ER diagram and every endpoint
6. [Implementation Plan](docs/06-Implementation-Plan.md) — phases, status, and the awards-cycle runbook

---

## 🌟 Key Features & Architecture

### 1. Home (`/`)
- Opens on an award title, "goes to", and a line to write a colleague's name on. The name carries over into the form.
- The 14 community awards as links, the six LEGACY pillars, the house rules, and whether finalist voting is open.

### 2. Awards (`/nominate`) and How it works (`/about`)
- What each award recognises, how to take part, how the LEGACY Champion is chosen, and the guidelines.

### 3. Staff Nominations (`/voting`)
- Staff enter their `@r4cglobal.org` address and the 6-digit code emailed to it, once for each device. They then stay signed in for 30 days, or until they sign out. There is no password or account. Someone who can't open their work inbox can use a personal email, such as Gmail, once an admin has linked it to their name; they still count as their work email.
- Typing two letters of a colleague's name suggests people from the staff list and fills in their department. Anyone who is not on the list can still be typed in. Each award except Best Catchphrase offers ready-made reasons to tap.
- Community nominations use a 14-step flow: staff nominate someone for an award or skip it, then send everything together at the final step. At least one award is needed. Each category displays its recognition criteria during nominations and finalist voting. Best Friendship Clique is a group nomination: staff enter each member's full name and department plus one reason, without a separate nominee or group name. Best Catchphrase requires the exact phrase, the colleague who says it, and their department. The batch is stored in one database transaction, and answers are kept on the device for 14 days, even if the browser is closed.
- Each email can send one set of community nominations and one set of LEGACY nominations.
- Community nominations and duplicate checks are stored in PostgreSQL. New submissions record the nominator's name and proven work email, and link nominees to their staff record. Existing anonymous records retain their original status.
- LEGACY Champion nominations are a separate flow for active managers and management members with manager access in the admin-maintained roster. The form asks the PDF's single guiding question, requires at least two nominee entries with a department selected from the approved list and an evidence-based response for each, and submits the group in one transaction. Managers can submit nominees across departments, including the same nominee in different departments, but may list a nominee only once per department. Management evaluates each nominee across all LEGACY pillars; nominators do not select a single pillar.
- Each award starts as a card: flick it right to nominate someone or left to skip, or use the two buttons.
- Once an admin turns it on, people who were nominated for a community award get one email a day naming the award, never who chose them or why. `/mail` shows the same as sealed letters to open.
- `/poster` makes a campaign poster on the person's own device, to share on WhatsApp. Nothing is uploaded.

### 4. Culture Team Collation & Admin Portal (`/admin`)
- **Overview**: The admin pages open on headline numbers, the next step to take, and charts of nominations by day, by award and by department. A menu joins Overview, Nominations, Ballot and Staff list.
- **Server-side admin access**: Admins sign in with an email from the three-address allowlist; sessions use an HttpOnly cookie.
- **Who is leading**: The front-runner for each award, and the full ranking when you choose one. The same tally offers one-click finalists in the ballot editor.
- **Accessible Submission Inspector**: A keyboard-accessible dialog showing nomination details, nominator identity, the LEGACY guiding-question responses, and the submission timestamp.
- **One-Click CSV Export**: Instant download of all nomination records formatted with UTF-8 BOM encoding for seamless out-of-the-box compatibility with **Microsoft Excel** and **Google Sheets**.

### 5. Finalist Voting (`/finalists`, `/admin/ballot`)
- The finalist ballot remains closed until an admin publishes it. Admins edit finalist categories, descriptions, names, departments, details, and optional photo URLs.
- Staff who are signed in go straight to the ballot; others enter their `@r4cglobal.org` address and the code emailed to it. They submit one choice per enabled category. The vote counts for the address that received the code, and PostgreSQL enforces one ballot per address and category.
- Admins can view finalist vote totals, close the ballot, and maintain the staff list by uploading the file HR's directory exports. Only names, work emails and departments leave the admin's browser.

### 6. Poor connections
- Nominations, ballot choices and unsaved ballot edits are kept on the device as people type.
- A submission is re-sent until the server answers, even if the page was closed, and is never counted twice. Details are in [App Flow §4](docs/03-App-Flow.md#4-saving-and-recovery).

---

## 🎨 Design

Colours, typefaces, components and the rules behind them are in the [UI/UX Design Brief](docs/04-UI-UX-Design-Brief.md). The tokens are in `src/app/globals.css`. Use the logo files exactly as supplied.

---

## 💻 Tech Stack

- **Framework**: [Next.js 16](https://nextjs.org/) (App Router, Turbopack)
- **Library**: [React 19](https://react.dev/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Language**: [TypeScript 5](https://www.typescriptlang.org/)
- **Database**: [PostgreSQL](https://www.postgresql.org/) 15+ via [`pg`](https://node-postgres.com/)
- **Tests**: Node's built-in test runner against a disposable PostgreSQL schema (`npm test`)
- **CI**: GitHub Actions (`.github/workflows/ci.yml`)

---

## 🚀 Running Locally

### Prerequisites
- Node.js 22.18 or newer (the test runner relies on Node's built-in TypeScript type stripping)
- npm (the lockfile is `package-lock.json`)
- PostgreSQL 15 or newer, local or via `docker compose up -d postgres`

### Installation

```bash
# Clone the repository
git clone https://github.com/E310-Tech-Team/Culture-Team-Web.git

# Navigate into the project directory
cd Culture-Team-Web

# Install dependencies
npm install
```

### Database Setup

Copy `.env.example` to `.env.local`, configure `ADMIN_EMAILS` with the three permitted admin addresses, and set `ADMIN_ACCESS_PASSWORD` to a random secret of at least 32 bytes. Generate it with `openssl rand -base64 32`; keep it in environment variables or a password manager, never in source code. Admins enter an allowlisted email and this shared temporary password. Admin user rows are created automatically after a successful login. Staff can continue by entering an address at `@r4cglobal.org`; nominators are not verified, finalist voters are. To send voting codes, fill in the `SMTP_` settings; everything else works without them.

```bash
cp .env.example .env.local
docker compose up -d postgres
npm run db:migrate
```

For production, configure `DATABASE_URL` (or `POSTGRES_URL` when using the Vercel Supabase integration), the comma-separated `ADMIN_EMAILS` allowlist, and `ADMIN_ACCESS_PASSWORD` as server-side environment variables or secrets. If the database provider requires a custom CA, set `DATABASE_SSL_CA` to its PEM certificate; certificate verification remains enabled. The shared admin password should be random, at least 32 bytes, and changed after temporary access is no longer needed. Never commit production credentials, admin addresses, or database URLs. Production cookies are marked secure automatically.

On Vercel, add these values under **Project Settings → Environment Variables** for each environment you deploy (Preview and Production are separate). `ADMIN_EMAILS` is not a database setting and must contain exactly three unique email addresses. Use the pooled `POSTGRES_URL` provided by the Supabase integration for app requests, or configure `DATABASE_URL` with a pooled connection endpoint, and set `DATABASE_POOL_MAX` low (typically `1` or `2`) for serverless instances. The migration script uses `POSTGRES_URL_NON_POOLING` when `DATABASE_URL` is absent. Apply migrations with `npm run db:migrate:deploy` before switching traffic. Admin sign-in does not need a mail server, but finalist voting does: set the `SMTP_` variables too. Vercel's serverless instances do not share in-memory rate-limit state, so use a high-entropy password and rotate it after temporary access ends.

The local migration command reads `.env.local`. For a deployed/self-hosted environment that already provides `DATABASE_URL` or the supported Vercel Postgres URL variables, run `npm run db:migrate:deploy` before starting the application. The script is idempotent and safe to rerun: it applies `db/migrations/001_awards.sql`, seeds the 14 community categories, removes early demo nominations (`002`) and retired email-code tables (`003`), and applies updates `004`–`009`. Managers are marked on `/admin/ballot`, never in a migration: the repository is public, and a migration would undo an admin's changes on every update. If a `data/nominations.json` export from the pre-database version is placed next to the script it is imported once; the repository does not ship one. The sample Docker password is for local development only.

Community nominations are not controlled by the finalist ballot's open/closed setting. If a submission returns a server error, verify the production PostgreSQL service and `DATABASE_URL`, then ensure migrations have been applied; that error does not mean nominations are closed.

Production is live at `https://ethree10hr.com/culture`, next to the HR platform, since 2026-12-17. It uses the scripts in `deploy/vps/`: see [02-TRD §5.5](docs/02-TRD.md#55-production-culture-on-the-hr-platforms-host) for setup, updates and rollback. The path is set at build time with `NEXT_PUBLIC_BASE_PATH=/culture`; leave it unset to serve the app at the root, as in development. Next.js prefixes `<Link>` only, so wrap any other address (`fetch`, images, plain links) in `withBasePath()`.

For Docker Compose on another VM, prepare the ignored production environment file and set all required values directly on the server:

```bash
cp deploy/production.env.example .env.production
```

Generate a URL-safe database password with `openssl rand -hex 32`, then edit `.env.production` on the VM. Keep this file private; `.env*` files are excluded from Git and Docker build contexts. Deploy and migrate with:

```bash
docker compose -f docker-compose.production.yml --env-file .env.production build app
docker compose -f docker-compose.production.yml --env-file .env.production run --rm app npm run db:migrate:deploy
docker compose -f docker-compose.production.yml --env-file .env.production up -d
```

The production Compose file keeps PostgreSQL private to the Compose network and stores its data in a persistent volume. Put a TLS-terminating reverse proxy in front of the app. For a self-hosted Node process instead, run the migration, then build and start with the production environment already loaded:

```bash
npm run db:migrate:deploy
npm run build
npm start
```

Do not copy `.env.local` or production database credentials into the repository.

Staff never sign in. The nomination and finalist pages ask for an `@r4cglobal.org` address, check its shape in the browser and again in the API, and use it to prevent duplicate submissions. Before a finalist vote, a one-time code sent to the address proves it is theirs. Nominations ask for no code, so there the address is asserted rather than verified; see [PRD §9](docs/01-PRD.md#9-known-gaps-and-open-questions) for the accepted risk. Only admins have accounts and sessions (HttpOnly cookie, 8 hours).

### Development Server

```bash
# Start Next.js development server with Turbopack
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to view the application.

### Production Build

```bash
# Compile and optimize for production
npm run build

# Start production server
npm run start
```

---

## ✅ Testing

```bash
npm test
```

`npm test` runs the API integration tests in `tests/api/` against a real PostgreSQL database and the real production build:

1. Set `TEST_DATABASE_URL` to a disposable local PostgreSQL database. The runner refuses remote hosts unless `ALLOW_REMOTE_TEST_DATABASE=1` is explicitly set, and drops/recreates only the `culture_test` schema. It never falls back to the app's `DATABASE_URL`.
2. It runs `scripts/migrate.mjs` against that schema, so the tests see exactly the tables, indexes and seed data production gets.
3. It builds the app (skip with `SKIP_BUILD=1` when a fresh build exists), starts a small fake mail server and the standalone server on `TEST_PORT` (default `3177`; the mail server takes the next port) with a test-only admin allowlist, and runs every `*.test.mts` file with Node's test runner.

The suite covers the rules in [PRD §7](docs/01-PRD.md#7-functional-rules-the-system-enforces): the company-email gate, manager-only LEGACY nominations, duplicate nominations and votes, ballot publish readiness, edit locking while live, vote completeness, the codes that prove an address, who can read the staff list, admin 401s and the rate limits. Type-check with `npx tsc --noEmit` and lint with `npm run lint`.

The live site follows the `production` branch, so send changes for it there. Every push to `main` or `production` and every pull request runs lint, type-check, build and the tests in GitHub Actions against a `postgres:17-alpine` service.

---

## 📁 Project Structure

```
Culture-Team-Web/
├── .github/workflows/ci.yml         # Lint, type-check, build and tests on push and PR
├── db/migrations/
│   ├── 001_awards.sql               # Schema (idempotent)
│   ├── 002 to 006                   # Later changes, each safe to run again
│   └── 007_vote_email_proofs.sql    # Voters' codes
├── deploy/production.env.example    # Template for .env.production (Docker Compose)
├── deploy/vps/                      # Production setup, deploy, nginx, service and backup files
├── docs/                            # The six core documents (see top of this file)
├── public/
│   ├── logo*.png                    # Reach All Hub logo variants
│   └── share.jpg                    # The picture under links shared on WhatsApp
├── scripts/
│   ├── migrate.mjs                  # Applies migrations and seeds the 14 categories
│   ├── test.mjs                     # Integration test runner (schema, migrate, build, serve, test)
│   └── testMailServer.mjs           # Fake mail server the tests read codes from
├── src/
│   ├── app/
│   │   ├── layout.tsx               # Root layout, metadata and fonts
│   │   ├── globals.css              # Tailwind v4 tokens and global styles
│   │   ├── page.tsx                 # Landing page: sign a name onto an award
│   │   ├── about/page.tsx           # Culture charter
│   │   ├── nominate/page.tsx        # Awards overview
│   │   ├── voting/page.tsx          # Staff nomination form
│   │   ├── finalists/page.tsx       # Public finalist ballot
│   │   ├── mail/page.tsx            # Letters to people who were nominated
│   │   ├── poster/page.tsx          # Campaign posters
│   │   ├── admin/
│   │   │   ├── page.tsx             # Sign-in, nominations dashboard, inspector, CSV export
│   │   │   ├── staff/page.tsx       # Staff list and the upload from HR
│   │   │   └── ballot/page.tsx      # Ballot editor, publish/close
│   │   └── api/
│   │       ├── auth/{login,logout,me}/route.ts
│   │       ├── nominations/route.ts          # GET (admin) and POST (staff)
│   │       ├── nominations/export/route.ts   # CSV export (admin)
│   │       ├── admin/ballot/route.ts         # GET, PUT, PATCH (admin)
│   │       ├── admin/roster/route.ts         # GET, POST, PATCH (admin)
│   │       ├── admin/roster/import/route.ts  # POST: HR's staff file (admin)
│   │       ├── admin/notices/route.ts        # PUT: start or stop the emails to nominees (admin)
│   │       ├── staff/{route,sign-out/route,mail/route}.ts  # Who is signed in, colleagues to pick from, their letters
│   │       └── finalists/{route,status/route,code/route,code/verify/route,vote/route}.ts
│   ├── components/
│   │   ├── Navbar.tsx, Footer.tsx, StaffEmailGate.tsx, StaffCodeStep.tsx, Delivery.tsx
│   │   ├── nominate/                # Community and LEGACY nomination forms
│   │   └── admin/                   # Sign-in, standings, records, ballot editor, manager list
│   └── lib/
│       ├── auth.ts                  # Admin sessions (HttpOnly cookie, 8 h)
│       ├── sessionCookie.ts         # The one cookie: admin session and staff sign-in
│       ├── voteProof.ts, voteMail.ts  # The code that proves an address, and sending it
│       ├── nomineeNotices.ts, nomineeMail.ts  # Who is told they were nominated, when, and in what words
│       ├── mailer.ts                # The one connection to the mail server
│       ├── companyEmail.ts          # Which addresses are ours, and which are personal
│       ├── campaign.ts, poster.ts   # What posters and WhatsApp messages say, and drawing a poster
│       ├── db.ts                    # pg Pool singleton
│       ├── useReliableSubmit.ts     # Keeps a submission and re-sends it until it is answered
│       ├── submissionReceipt.ts     # Server side of the same: a re-sent submission is stored once
│       ├── savedDraft.ts            # Drafts kept on the device
│       ├── rateLimit.ts             # In-memory limits for login, nominations, codes and votes
│       ├── rateLimitCore.ts         # Client identification and bounded fixed-window buckets
│       ├── security.ts              # opaque tokens and admin allowlist checks
│       └── types.ts                 # Categories, LEGACY pillars and submission type
├── tests/api/                       # API integration and unit tests (*.test.mts) and helpers
├── Dockerfile                       # Two-stage standalone image
├── docker-compose.yml               # Local PostgreSQL only
├── docker-compose.production.yml    # PostgreSQL + app for a single VM
├── eslint.config.mjs, next.config.ts, postcss.config.mjs, tsconfig.json
└── package.json
```

---

## 🔒 Security & Data Privacy

- **Nominator identity**: New nominations record the submitter's name and proven work email.
- **Admin Authentication**: Admins sign in with an address on the server-side allowlist and the shared admin password. Nomination, roster, ballot configuration, and export APIs require an active session.
- **Nominators and voters prove their address**: A one-time code is emailed to them. Only hashes are stored, codes last 10 minutes and 5 tries, and the sign-in lasts 30 days in an HttpOnly cookie. Turning someone off in the staff list signs them out.
- **The staff list is not public**: Names and departments are shown only to someone who has proven a company email. Phone numbers and other columns in HR's file are never uploaded.
- **Sanitized Export**: Form exports strip insecure characters and include UTF-8 BOM encoding to protect spreadsheet formulas and ensure universal character compatibility.
- **Rate limiting**: `POST /api/auth/login` allows 10 attempts per client address per 15 minutes; `POST /api/nominations` 30 and `POST /api/finalists/vote` 20 per minute; asking for and entering codes 100 each per 10 minutes. Each mailbox gets at most 5 codes an hour and 20 a day, counted in the database. IP counters are in-process and are not shared between replicas; the client address is read from `X-Forwarded-For` (`RATE_LIMIT_TRUSTED_PROXIES` hops from the right, default 1) or `X-Real-IP`.

---

## 👥 Culture Team & Leadership

Developed for the **Reach All Hub Limited Culture Team**.

For technical inquiries or culture initiative suggestions, reach out to the **Culture Team Committee**.
