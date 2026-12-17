# Culture Team Portal — Reach All Hub Limited

Official web portal and peer nomination system for the **Reach All Hub Limited Culture Awards: Culture Champion ("Lead by Example")**.

Built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, and **Framer Motion**, featuring a modern, high-contrast **Crisp White, Midnight Navy & Electric Lime** design system with authentic Black African corporate photography.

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

### 1. Interactive Landing Page (`/`)
- **Editorial Hero Typography**: Sophisticated typographic lockup featuring *"Culture Champion of the Month"* with refined italic styling, delicate hairline dividers, and tracking accents.
- **Dynamic African Corporate Imagery**: High-definition, authentic corporate photography capturing collaboration, leadership, and team synergy.
- **Interactive L-E-G-A-C-Y Framework**:
  - Implements the 6 leadership pillars: **L**ead, **E**quip, **G**uide, **A**ctivate, **C**oach, and **Y**ield.
  - Bespoke photography per letter with kinetic hover expansion, ambient shadow glow, and scroll-driven watermark parallax.
- **3-Phase Operational Roadmap**: Visual progression tracking:
  1. *Phase 1*: Nominations Open (All Staff)
  2. *Phase 2*: Collation, Vetting & Shortlisting (Culture Team Committee)
  3. *Phase 3*: Final Company-wide Voting
- **Cultural Pillars & Core Tenets**: Bento grid highlighting Integrity, Consistency, Work Ethic, Ownership, and Mutual Respect.
- **Kinetic Physics & Micro-Animations**: Viewport-aware scroll reveals (`whileInView`), subtle parallax depth, and spring-damped interactions.

### 2. Official Culture Charter (`/about`)
- **Executive Summary & Operational Vision**: Detailed overview of the Reach All Hub culture recognition mission.
- **Strategic Objectives**: Building an inspiring, meritocratic workplace where exemplary behavior is recognized and rewarded.
- **Core Values & Selection Matrix**: Clear evaluation rubrics for team members assessing peer contributions.
- **SOP Timeline**: Monthly schedule covering nomination windows, vetting cycles, voting stages, and monthly award presentations.
- **Reward Package**: Comprehensive outline of tangible rewards, company-wide spotlights, executive dinners, and certificates of distinction.

### 3. Staff Nominations (`/voting`)
- Staff enter their `@r4cglobal.org` address to continue; no email code, staff password, or account is required.
- Community nominations use a 14-step flow: staff nominate in every category, then submit the full batch at the final step. Each category displays its recognition criteria during nominations and finalist voting. Best Friendship Clique is a group nomination: staff enter each member's full name and department plus one reason, without a separate nominee or group name. Best Catchphrase requires the exact phrase, the colleague who says it, and their department. The batch is stored in one database transaction, and draft progress is restored after a refresh in the same browser tab.
- Community nominations and duplicate checks are stored in PostgreSQL. New submissions record the nominator's name and entered work email; the email is not independently verified. Existing anonymous records retain their original status.
- LEGACY Champion nominations are a separate flow for active managers and management members with manager access in the admin-maintained roster. The form asks the PDF's single guiding question, requires at least two nominee entries with a department selected from the approved list and an evidence-based response for each, and submits the group in one transaction. Managers can submit nominees across departments, including the same nominee in different departments, but may list a nominee only once per department. Management evaluates each nominee across all LEGACY pillars; nominators do not select a single pillar.

### 4. Culture Team Collation & Admin Portal (`/admin`)
- **Server-side admin access**: Admins sign in with an email from the three-address allowlist; sessions use an HttpOnly cookie.
- **Live Participation Analytics**: Summary metric cards tracking total submissions, unique candidates nominated, and completion rates.
- **Candidate Leaderboard**: Automatic nomination tally per colleague, allowing rapid shortlisting for Phase 2 voting.
- **Accessible Submission Inspector**: A keyboard-accessible dialog showing nomination details, nominator identity, the LEGACY guiding-question responses, and the submission timestamp.
- **One-Click CSV Export**: Instant download of all nomination records formatted with UTF-8 BOM encoding for seamless out-of-the-box compatibility with **Microsoft Excel** and **Google Sheets**.
- **Responsive Table Layout**: Swipeable table viewport with mobile indicator for seamless review on smartphones and tablets.

### 5. Finalist Voting (`/finalists`, `/admin/ballot`)
- The finalist ballot remains closed until an admin publishes it. Admins edit finalist categories, descriptions, names, departments, details, and optional photo URLs.
- Staff enter their `@r4cglobal.org` address to view the live ballot and submit one choice per enabled category. PostgreSQL enforces one ballot per normalised address and category; as with nominations, the address is not independently verified.
- Admins can view finalist vote totals, close the ballot, and maintain the manager eligibility roster.

### 6. Global Navigation & Layout
- **Glassmorphic Sticky Navbar**: Includes brand logo, quick links, and a top-edge spring-damped reading progress bar (`useScroll` + `useSpring`).
- **Responsive Mobile Drawer**: Optimized touch navigation drawer for mobile devices.
- **Brand Footer**: Links, legal copyright, social channels, and Culture Team attribution.

---

## 🎨 Color Theme & Design Tokens

| Token | Hex Value | Application |
|---|---|---|
| **Canvas / Background** | `#FFFFFF` | Crisp, modern pure white background across all main sections |
| **Secondary Canvas** | `#F8FAFC` (`slate-50`) | Soft contrast backgrounds for bento cards and form panels |
| **Brand Midnight Navy** | `#091420` | High-contrast editorial typography, primary buttons, and dark accents |
| **Brand Electric Lime** | `#D2F844` | High-energy kinetic badges, focus rings, active steps, and primary CTA accents |
| **Muted Slate Typography** | `#64748B` / `#475569` | Secondary descriptions, labels, and helper text |
| **Subtle Borders** | `#E2E8F0` (`slate-200`) | Clean 1px architectural divider lines and card borders |
| **Success Emerald** | `#10B981` | Completed form steps, status pills, and verified badges |

### Typography & Asset Guidelines
- **Primary Typography**: Modern, crisp sans-serif UI typography (Plus Jakarta Sans / Inter).
- **Display Typography**: Editorial italic serifs utilized strategically for sophisticated typographic contrast (e.g. *"of the"*).
- **Strict Visual Inclusivity**: All photographic imagery across the portal exclusively features high-resolution, professional Black African corporate executives and team members.

---

## 💻 Tech Stack

- **Framework**: [Next.js 16](https://nextjs.org/) (App Router, Turbopack)
- **Library**: [React 19](https://react.dev/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Animation & Physics**: [Framer Motion 14](https://www.framer.com/motion/)
- **Icons**: [Lucide React](https://lucide.dev/)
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

Copy `.env.example` to `.env.local`, configure `ADMIN_EMAILS` with the three permitted admin addresses, and set `ADMIN_ACCESS_PASSWORD` to a random secret of at least 32 bytes. Generate it with `openssl rand -base64 32`; keep it in environment variables or a password manager, never in source code. Admins enter an allowlisted email and this shared temporary password. Admin user rows are created automatically after a successful login. Staff can continue by entering an address at `@r4cglobal.org`; staff nomination identities are not independently verified.

```bash
cp .env.example .env.local
docker compose up -d postgres
npm run db:migrate
```

For production, configure `DATABASE_URL`, the comma-separated `ADMIN_EMAILS` allowlist, and `ADMIN_ACCESS_PASSWORD` as server-side environment variables or secrets. If the database provider requires a custom CA, set `DATABASE_SSL_CA` to its PEM certificate; certificate verification remains enabled. The shared admin password should be random, at least 32 bytes, and changed after temporary access is no longer needed. Never commit production credentials, admin addresses, or database URLs. Production cookies are marked secure automatically.

On Vercel, add these values under **Project Settings → Environment Variables** for each environment you deploy (Preview and Production are separate). `ADMIN_EMAILS` is not a database setting and must contain exactly three unique email addresses. Point `DATABASE_URL` at a persistent external PostgreSQL service's pooled connection endpoint and set `DATABASE_POOL_MAX` low (typically `1` or `2`) for serverless instances. Apply migrations with `npm run db:migrate:deploy` before switching traffic. Login does not require an email or SMS provider. Vercel's serverless instances do not share in-memory rate-limit state, so use a high-entropy password and rotate it after temporary access ends.

The local migration command reads `.env.local`. For a deployed/self-hosted environment that already provides `DATABASE_URL`, run `npm run db:migrate:deploy` before starting the application. The script is idempotent and safe to rerun: it applies `db/migrations/001_awards.sql`, seeds the 14 community categories, removes early demo nominations (`002`) and retired email-code tables (`003`), and applies updates `004`–`006`. If a `data/nominations.json` export from the pre-database version is placed next to the script it is imported once; the repository does not ship one. The sample Docker password is for local development only.

Community nominations are not controlled by the finalist ballot's open/closed setting. If a submission returns a server error, verify the production PostgreSQL service and `DATABASE_URL`, then ensure migrations have been applied; that error does not mean nominations are closed.

Production is set up for `https://ethree10hr.com/culture`, next to the HR platform (not deployed yet, see the [plan](docs/06-Implementation-Plan.md)). It uses the scripts in `deploy/vps/`: see [02-TRD §5.5](docs/02-TRD.md#55-production-culture-on-the-hr-platforms-host) for setup, updates and rollback. The path is set at build time with `NEXT_PUBLIC_BASE_PATH=/culture`; leave it unset to serve the app at the root, as in development. Next.js prefixes `<Link>` only, so wrap any other address (`fetch`, images, plain links) in `withBasePath()`.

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

Staff never sign in. The nomination and finalist pages ask for an `@r4cglobal.org` address, check its shape in the browser and again in the API, and use it to prevent duplicate submissions. No code or link is sent, so the address is asserted rather than verified; see [PRD §9](docs/01-PRD.md#9-known-gaps-and-open-questions) for the accepted risk. Only admins have accounts and sessions (HttpOnly cookie, 8 hours).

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
3. It builds the app (skip with `SKIP_BUILD=1` when a fresh build exists), starts the standalone server on `TEST_PORT` (default `3177`) with a test-only admin allowlist, and runs every `*.test.mts` file with Node's test runner.

The suite covers the rules in [PRD §7](docs/01-PRD.md#7-functional-rules-the-system-enforces): the company-email gate, manager-only LEGACY nominations, duplicate nominations and votes, ballot publish readiness, edit locking while live, vote completeness, admin 401s and the rate limits. Type-check with `npx tsc --noEmit` and lint with `npm run lint`.

Every push to `main` and every pull request runs lint, type-check, build and the tests in GitHub Actions against a `postgres:17-alpine` service.

---

## 📁 Project Structure

```
Culture-Team-Web/
├── .github/workflows/ci.yml         # Lint, type-check, build and tests on push and PR
├── db/migrations/
│   ├── 001_awards.sql               # Schema (idempotent)
│   ├── 002_remove_demo_nominations.sql
│   └── 003_remove_staff_email_otp.sql
├── deploy/production.env.example    # Template for .env.production (Docker Compose)
├── deploy/vps/                      # Production setup, deploy, nginx, service and backup files
├── docs/                            # The six core documents (see top of this file)
├── public/
│   ├── images/                      # Hero and L-E-G-A-C-Y photography
│   └── logo*.png                    # Reach All Hub logo variants
├── scripts/
│   ├── migrate.mjs                  # Applies migrations and seeds the 14 categories
│   └── test.mjs                     # Integration test runner (schema, migrate, build, serve, test)
├── src/
│   ├── app/
│   │   ├── layout.tsx               # Root layout, metadata and fonts
│   │   ├── globals.css              # Tailwind v4 tokens and global styles
│   │   ├── page.tsx                 # Landing page with the L-E-G-A-C-Y showcase
│   │   ├── about/page.tsx           # Culture charter
│   │   ├── nominate/page.tsx        # Awards overview
│   │   ├── voting/page.tsx          # Staff nomination form (company-email gate)
│   │   ├── finalists/page.tsx       # Public finalist ballot
│   │   ├── admin/
│   │   │   ├── page.tsx             # Sign-in, nominations dashboard, inspector, CSV export
│   │   │   └── ballot/page.tsx      # Ballot editor, publish/close, manager roster
│   │   └── api/
│   │       ├── auth/{login,logout,me}/route.ts
│   │       ├── nominations/route.ts          # GET (admin) and POST (staff)
│   │       ├── nominations/export/route.ts   # CSV export (admin)
│   │       ├── admin/ballot/route.ts         # GET, PUT, PATCH (admin)
│   │       ├── admin/roster/route.ts         # GET, POST, PATCH (admin)
│   │       └── finalists/{route,status/route,vote/route}.ts
│   ├── components/
│   │   ├── Navbar.tsx, Footer.tsx, Dropdown.tsx, StaffEmailGate.tsx
│   │   └── motion/                  # LegacyShowcase, WordRotator, ScatteredChampionBg
│   └── lib/
│       ├── auth.ts                  # Admin sessions (HttpOnly cookie, 8 h)
│       ├── companyEmail.ts          # The @r4cglobal.org pattern
│       ├── db.ts                    # pg Pool singleton
│       ├── rateLimit.ts             # In-memory limits for login, nominations and votes
│       ├── rateLimitCore.ts         # Client identification and bounded fixed-window buckets
│       ├── security.ts              # opaque tokens and admin allowlist checks
│       └── types.ts                 # Categories, LEGACY pillars and submission type
├── tests/api/                       # API integration and rate-limit unit tests (*.test.mts) and helpers
├── Dockerfile                       # Two-stage standalone image
├── docker-compose.yml               # Local PostgreSQL only
├── docker-compose.production.yml    # PostgreSQL + app for a single VM
├── eslint.config.mjs, next.config.ts, postcss.config.mjs, tsconfig.json
└── package.json
```

---

## 🔒 Security & Data Privacy

- **Nominator identity**: New nominations record the submitter's name and entered work email.
- **Admin Authentication**: Admins must verify a single-use link sent to an address in the server-side allowlist. Nomination, roster, ballot configuration, and export APIs require an active session.
- **Staff email domain gate**: Nomination and finalist forms require an address at `@r4cglobal.org`. Because no verification code is sent, the address is not proven to belong to the person entering it; duplicate-vote limits apply to the supplied address.
- **Sanitized Export**: Form exports strip insecure characters and include UTF-8 BOM encoding to protect spreadsheet formulas and ensure universal character compatibility.
- **Rate limiting**: `POST /api/auth/login` allows 10 attempts per client address per 15 minutes; `POST /api/nominations` 30 and `POST /api/finalists/vote` 20 per minute. Admin email sends also have a shared per-address database cooldown. IP counters are in-process and are not shared between replicas; the client address is read from `X-Forwarded-For` (`RATE_LIMIT_TRUSTED_PROXIES` hops from the right, default 1) or `X-Real-IP`.

---

## 👥 Culture Team & Leadership

Developed for the **Reach All Hub Limited Culture Team**.

For technical inquiries or culture initiative suggestions, reach out to the **Culture Team Committee**.
