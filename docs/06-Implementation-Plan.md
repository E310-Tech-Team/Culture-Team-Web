# 06 · Implementation Plan

**Product:** Culture Team Portal — Reach All Hub Limited End-of-Year Awards
**Verified against:** `main` @ `9153b2e`, 2026-12-16
**Companion docs:** [01-PRD](01-PRD.md) · [02-TRD](02-TRD.md) · [03-App-Flow](03-App-Flow.md) · [04-UI-UX-Design-Brief](04-UI-UX-Design-Brief.md) · [05-Backend-Schema](05-Backend-Schema.md)

> Status legend: ✅ Done (merged to `main`) · 🟡 In progress · ⬜ Pending · ⚪ Deferred / out of scope
> Update this file in the same change that lands a phase.

---

## 1. Phase summary

| Phase | Scope | Status | Landed in |
|---|---|---|---|
| 0 | Static portal: landing, charter, awards overview, design system, motion components | ✅ | Pre-PR history through `fdd53e5` (README) |
| 1 | Secure awards portal: PostgreSQL schema, nominations API, admin auth, CSV export, roster, finalist ballot, OTP gate | ✅ | PR #2 `39b7be9` |
| 2 | Production Docker Compose deployment | ✅ | PR #3 `bb34bca` |
| 3 | Nomination and voting flow improvements: OTP removed, draft autosave, custom Dropdown, status polling, accessibility passes | ✅ | PR #4 `106bcd4` |
| 4 | Run locally and document the system (this `docs/` set) | ✅ | Docs are included in PR #6 |
| 5 | Deploy to a server behind TLS | ⬜ | Awaiting choice of server |
| 6 | Hardening: tests, CI, rate limiting, dead-code removal, README refresh, UX gaps | 🟡 | 6.1–6.6 are under review in PR #6; 6.7–6.12 open |
| 7 | Awards-cycle operations: roster load, ballot build, open/close voting, results export | ⬜ | Runbook below; executed by the Culture Team |
| 8 | Post-cycle: archive data, reset for next year | ⚪ | Not designed |

```mermaid
gantt
  title Delivery order and dependencies
  dateFormat YYYY-MM-DD
  axisFormat %b %d
  section Done
  P0 Static portal            :done, p0, 2026-10-01, 2026-10-20
  P1 Secure portal + DB       :done, p1, after p0, 10d
  P2 Docker production        :done, p2, after p1, 3d
  P3 Flow improvements        :done, p3, after p2, 7d
  section Now
  P4 Local run + core docs    :active, p4, 2026-12-09, 1d
  section Next
  P5 Server deploy            :p5, after p4, 2d
  P6 Hardening                :p6, after p4, 7d
  P7 Awards-cycle operations  :p7, after p5, 14d
```

Dates for completed phases are approximate; git history carries the real timestamps.

## 2. Phase detail

### Phase 0 — Static portal ✅

- Landing page with parallax hero, word rotator, LEGACY showcase, purpose cards and CTA.
- `/about` charter with pillars, process, categories, stages and guidelines.
- `/nominate` overview with draggable CHAMPION letters.
- Tailwind v4 tokens, Plus Jakarta Sans + Cormorant Garamond, Framer Motion patterns.
- Nominations originally persisted to `data/nominations.json` via `src/lib/dataStore.ts` (now unused).

### Phase 1 — Secure awards portal ✅ (`39b7be9`)

- `db/migrations/001_awards.sql` and `scripts/migrate.mjs`.
- Admin access uses the server-side `ADMIN_EMAILS` allowlist and temporary shared `ADMIN_ACCESS_PASSWORD`; admin rows are created after successful sign-in.
- `POST/GET /api/nominations`, CSV export, roster API, ballot API, public finalist API.
- `/admin`, `/admin/ballot`, `/voting`, `/finalists` pages.
- Staff email OTP tables and flow (later removed).

### Phase 2 — Production deployment ✅ (`bb34bca`)

- Two-stage `Dockerfile` on `node:22-alpine`, standalone output, non-root user.
- `docker-compose.production.yml` with private Postgres, named volume, health check, env-required secrets.
- `deploy/production.env.example`, `.dockerignore`.

### Phase 3 — Flow improvements ✅ (`106bcd4`)

- Migration `003` drops the OTP tables; `StaffEmailGate` replaces the code entry.
- `/voting` draft autosave in `sessionStorage` with shape validation.
- Accessible custom `Dropdown` replaces native selects.
- `/finalists` polls `GET /api/finalists/status` every 15 s and resets when voting closes.
- Focus-visible rings, `aria-pressed`, `role="alert"` additions.

### Phase 4 — Local run and documentation 🟡

| Task | Status |
|---|---|
| Clone to `~/Documents/WebApp Projects/Culture-Team-Web`, install, `.env.local`, local Postgres `culture_awards`, migrate, run on `:3000` | ✅ 2026-12-09 |
| Verify every page and API responds; auth paths return 401/403 correctly | ✅ |
| Temporary shared-password sign-in for allowlisted admins | ✅ No external email/SMS service required |
| Write `docs/01`–`06` | ✅ This branch |
| Link the docs from `README.md` | ✅ This branch |
| Merge `docs/core-docs` to `main` | ⬜ |

### Phase 5 — Server deployment ⬜

Depends on: Phase 2 (done), a chosen host, a production database, and admin configuration.

1. Choose the server and confirm Docker and Compose are installed.
2. Clone `main`, `cp deploy/production.env.example .env.production`, set `POSTGRES_PASSWORD`, `ADMIN_EMAILS`, a random `ADMIN_ACCESS_PASSWORD`, and `APP_PORT`.
3. `build app` → `run --rm app npm run db:migrate:deploy` → `up -d` (commands in [02-TRD §5.2](02-TRD.md#52-production-procedure-compose)).
4. Reverse proxy with TLS (Caddy or Nginx + certbot) forwarding to `APP_PORT`; confirm the admin cookie is set over HTTPS.
5. Sign in with an address on the `ADMIN_EMAILS` allowlist and the temporary password; confirm `/admin/ballot` shows the enabled categories.
6. Add a nightly `pg_dump` of the `db` service to off-box storage. **Not yet defined anywhere.**
7. Record the host, URL, proxy config location and backup location in this file.

Acceptance: `https://<host>/` renders; `/api/finalists/status` returns `{ "success": true, "isLive": false }`; admin can sign in; a test community nomination appears in the dashboard and in the CSV.

### Phase 7 — Vercel now, organization VPS later ⬜

1. Configure Vercel Preview and Production environment variables for the external Postgres service, the exact three-address `ADMIN_EMAILS` allowlist, and a high-entropy `ADMIN_ACCESS_PASSWORD`. These are server-side environment variables, not database seeds or client code.
2. Run `npm run db:migrate:deploy` against the selected database before routing production traffic. Verify valid allowlisted credentials create a session and invalid credentials do not.
3. Before VPS cutover, back up Postgres, restore into the organization's VPS Postgres, apply/check migrations, and configure the same app environment plus HTTPS domain/proxy.
4. Smoke-test nominations, finalist ballot, admin sign-in and export on the VPS host before DNS cutover; keep the prior host/database available for rollback until verification is complete.

Acceptance: Vercel and VPS run the same application contract, admin access requires the server-side password and an allowlisted email, and switching hosts does not require embedding or reseeding email addresses in code/database.

### Phase 6 — Hardening 🟡

Independent of Phase 5; can run in parallel. Ordered by value. Items 6.1–6.6 are committed on `chore/hardening` and under review in PR #6; the rest are open.

| # | Status | Task | Why | Touches |
|---|---|---|---|---|
| 6.1 | ✅ | Rate-limit `POST /api/auth/login`, `POST /api/nominations`, `POST /api/finalists/vote` | No brute-force or flood protection | `src/lib/rateLimit.ts`: fixed-window, in-memory, per client address (10 / 15 min, 30 / min, 20 / min); `429` + `Retry-After`. Counters are per process, so a multi-instance deploy still needs a shared store |
| 6.2 | ✅ | Integration tests for the API rules in [PRD §7](01-PRD.md#7-functional-rules-the-system-enforces) against a disposable Postgres | Zero tests; every rule was manually verified | `tests/api/*.test.mts` + `scripts/test.mjs` (requires an explicit disposable test URL, recreates only `culture_test`, runs migrations and starts the standalone server); `npm test` |
| 6.3 | ✅ | GitHub Actions: lint, type-check, build, tests | No CI | `.github/workflows/ci.yml` with a `postgres:17-alpine` service; also ignores `.next-dev/` in ESLint, which had been producing 717 lint errors |
| 6.4 | ✅ | Rewrite `README.md` sections that still described OTP, 4-hour staff sessions and `data/`; refresh the structure tree | Misled new contributors | `README.md` (also documents `npm test`, CI and the rate limits) |
| 6.5 | ✅ | Remove dead code: `src/lib/dataStore.ts`, `CitationStack`, `HeroVisual`, `ProcessDraw`, `ValuesBento`, `TiltCard`, `canvas-confetti` dependency | Smaller surface | Files and dependency removed. **Still open:** strip the OTP tables from `001` once every environment has run `003` (`db/migrations/001_awards.sql`) |
| 6.6 | ✅ | Admin inspection dialog: show available LEGACY responses and add accessible dialog behavior | Reviewers needed the CSV to read full evaluations | Extracted to `src/components/NominationInspectionDialog.tsx`: dialog semantics, focus trap, Escape and backdrop close, focus returned to the opener |
| 6.7 | ⬜ | Form accessibility: associate every label, make leaderboard cards buttons, table caption and `scope` | [Design Brief §7](04-UI-UX-Design-Brief.md#7-accessibility) gaps | `/voting`, `/admin` |
| 6.8 | ⬜ | Replace hex literals with `@theme` token classes; add `MotionConfig reducedMotion="user"` | One-edit palette changes; honour reduced-motion for JS animation | All pages, `layout.tsx` |
| 6.9 | ⬜ | Derive the admin "Current Stage" card from ballot state; fix "HR will unlock" copy | Static or inconsistent copy | `/admin`, `/finalists` |
| 6.10 | ⬜ | Security headers (CSP, HSTS, frame-ancestors) and a `GET /api/health` endpoint | Proxy hardening and container health check | `next.config.ts` or proxy config; new route |
| 6.11 | ⬜ | Purge expired `auth_sessions` on login or via a scheduled job | Table grows forever | `src/lib/auth.ts` or `scripts/` |
| 6.12 | ⬜ | Decide on staff identity verification (magic link via a mail provider) or formally accept the risk in the PRD | [PRD §9.2](01-PRD.md#9-known-gaps-and-open-questions) | New provider integration if adopted |

### Phase 7 — Awards-cycle operations runbook ⬜

Executed by the Culture Team once Phase 5 is live. The software already supports every step.

1. **Roster.** On `/admin/ballot`, add every department manager with role `manager`. Only they can submit LEGACY nominations.
2. **Brief staff** with the `/about` link and the nomination window dates (the portal has no date gating; nominations are open whenever the site is up).
3. **Collate.** Watch `/admin` during the window; export the CSV at close. Hand the LEGACY rows to senior management.
4. **Build the ballot.** For each of the 14 community categories, add the shortlisted finalists (name, department, details, optional `https://` photo). Disable any category with fewer than two finalists or leave it with 2+.
5. **Publish.** Click "Publish ballot". `/finalists` unlocks within 15 s. Announce the voting window.
6. **Monitor** vote totals on `/admin/ballot`. Editing is locked while live.
7. **Close** with "Close public voting". Totals remain visible to admins. There is no vote export yet. **Proposed:** add `GET /api/admin/ballot/export` if a spreadsheet of results is needed.
8. **Announce** at the end-of-year party. The portal has no results page.

### Phase 8 — Post-cycle ⚪

Not designed. Options: a `cycle` column on `nominations`, `finalist_votes` and `ballot_settings` to keep history, or a documented `TRUNCATE` runbook plus archived CSVs. Decide before the next cycle opens.

## 3. Dependencies between phases

```mermaid
flowchart LR
  P2[P2 Docker deployment ✅] --> P5[P5 Server deploy]
  P4[P4 Local run + docs 🟡] --> P5
  P4 --> P6[P6 Hardening]
  P5 --> P7[P7 Awards-cycle ops]
  P6 -. ideally before .-> P7
  P7 --> P8[P8 Post-cycle]
```

## 4. Repository state snapshot (2026-12-16)

| Item | State |
|---|---|
| `main` | `9153b2e` |
| Hardening | `chore/hardening`, submitted as PR #6; merge and CI status are tracked on the PR |
| Local database and deployment | Managed outside this repository; this document does not assert their live state |
| Testing | Integration tests require an explicit disposable `TEST_DATABASE_URL`; the runner never falls back to the app database URL |
