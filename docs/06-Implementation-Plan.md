# 06 · Implementation Plan

**Product:** Culture Team Portal — Reach All Hub Limited End-of-Year Awards
**Verified against:** `main` @ `c3a3732`, 2026-12-17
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
| 5 | Deploy to the organisation's server at `https://ethree10hr.com/culture` | ✅ | Live since 2026-12-17. Off-site backups (5.6) are still open |
| 6 | Hardening: tests, CI, rate limiting, dead-code removal, README refresh, UX gaps | 🟡 | 6.1–6.6 merged in PR #6; 6.7–6.9 done in Phase 6b; 6.10 partly done with Phase 5; 6.11 open; 6.12 merged in Phase 6c |
| 6b | Redesign led by the logo, and saving that survives bad connections | ✅ | PR #19 `c3a3732`; live since 2026-12-17 |
| 6c | Voters prove their address with an emailed code; one set of nominations per email; phone fixes | ✅ | PR #21 `7675060`, with skipping awards and the shared mailbox in PR #23 `da53abb`; live since 2026-12-17, and a real code has arrived |
| 6d | Purple `#450f67` for buttons, links, names, choices and bands ([04 §3](04-UI-UX-Design-Brief.md#3-colour)) | ✅ | PR #22 `578fe87`; live since 2026-12-17 |
| 6e | Guidance for people taking part: what to do, what is final, and by when | ✅ | PR #24 `6e28d8c`, live since 2026-12-17 |
| 6f | Names from HR's staff list, one code per device, ready-made reasons | ✅ | PR #26 `349a6d6`; live since 2026-12-17 |
| 6g | Making it fun: cards to flick and a note to nominees, then posters and sharing, then casting and the party reveal | 🟡 | First part and the cruise wording are live since 2026-12-17 (PR #29 `df9bf96`, PR #30 `096783a`). Posters and sharing are live since 2026-12-18 (PR #32 `f848a3e`). The last part is agreed in outline |
| 6h | Signing in with a Gmail an admin linked, for people who can't open their work inbox | ✅ | PR #32 `f848a3e`; live since 2026-12-18. A real code to a real Gmail is still to be tried |
| 6i | Admin menu and overview: headline numbers, next steps, and charts by day, award and department | ✅ | PR #34 `0444eb9`; live since 2026-12-18. Search, filters and voting results come later (see below) |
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

### Phase 4 — Local run and documentation ✅

| Task | Status |
|---|---|
| Clone to `~/Documents/WebApp Projects/Culture-Team-Web`, install, `.env.local`, local Postgres `culture_awards`, migrate, run on `:3000` | ✅ 2026-12-09 |
| Verify every page and API responds; auth paths return 401/403 correctly | ✅ |
| Temporary shared-password sign-in for allowlisted admins | ✅ No external email/SMS service required |
| Write `docs/01`–`06` | ✅ This branch |
| Link the docs from `README.md` | ✅ This branch |
| Merge `docs/core-docs` to `main` | ✅ with PR #6 |

### Phase 5 — Server deployment ✅

**Decided 2026-12-17:** the portal goes on the server that runs the HR platform, at `https://ethree10hr.com/culture`, with a new, empty database. How it fits together, every command, the rollback and the checks are in [02-TRD §5.5](02-TRD.md#55-production-culture-on-the-hr-platforms-host).

| # | Step | Status |
|---|---|---|
| 5.1 | Let the app run under a path: `basePath`, `withBasePath()`, session cookie path, CI for both the root and `/culture` | ✅ PR #16 |
| 5.2 | `deploy/vps/`: setup, deploy with automatic rollback, nginx snippet, systemd unit, nightly backup | ✅ PRs #16 and #17. Rehearsed on 2026-12-17 in throwaway Ubuntu 24.04 machines: setup, update, failed updates, rollback, restore, reboot |
| 5.3 | Merge to `main` | ✅ 2026-12-17 |
| 5.4 | Run `setup.sh --check`, then `setup.sh`, on the server | ✅ 2026-12-17, release `20261217-085829-13659be` |
| 5.5 | Go through "Checks after going live" in 02-TRD §5.5 from outside, then record the date here | 🟡 2026-12-17: pages, files, API, access rules, headers, closed ports and the HR platform checked. Admin sign-in confirmed the same day. Left: a test nomination and the first nightly backup |
| 5.6 | Copy the backups off the server | ⬜ Destination not chosen |
| 5.7 | Decide whether the per-address limits (30 nominations and 20 votes a minute) suit a whole office voting from one connection. Codes allow 100 requests and 100 tries per 10 minutes for the same reason | ✅ Decided 2026-12-17: they stay. Fewer than 100 people will vote |

Acceptance: `https://ethree10hr.com/culture` renders; `/culture/api/finalists/status` returns `{ "success": true, "isLive": false }`; an admin can sign in; a test community nomination appears in the dashboard and in the CSV; the HR platform still works.

### Vercel copy ⚪

PRs #14 and #15 made the app ready for Vercel with an external PostgreSQL service (variables in [02-TRD §4](02-TRD.md#4-configuration)). On 2026-12-17 the maintainer confirmed it holds no real nominations, so there is nothing to move. Once the server copy is live, take the Vercel one down or close it: the two do not share a database, so a nomination sent to the wrong one would be missed.

### Phase 6 — Hardening 🟡

Independent of Phase 5; can run in parallel. Ordered by value. Items 6.1–6.6 were merged in PR #6 on 2026-12-16; the rest are open.

| # | Status | Task | Why | Touches |
|---|---|---|---|---|
| 6.1 | ✅ | Rate-limit `POST /api/auth/login`, `POST /api/nominations`, `POST /api/finalists/vote` | No brute-force or flood protection | `src/lib/rateLimit.ts`: fixed-window, in-memory, per client address (10 / 15 min, 30 / min, 20 / min); `429` + `Retry-After`. Counters are per process, so a multi-instance deploy still needs a shared store |
| 6.2 | ✅ | Integration tests for the API rules in [PRD §7](01-PRD.md#7-functional-rules-the-system-enforces) against a disposable Postgres | Zero tests; every rule was manually verified | `tests/api/*.test.mts` + `scripts/test.mjs` (requires an explicit disposable test URL, recreates only `culture_test`, runs migrations and starts the standalone server); `npm test` |
| 6.3 | ✅ | GitHub Actions: lint, type-check, build, tests | No CI | `.github/workflows/ci.yml` with a `postgres:17-alpine` service; also ignores `.next-dev/` in ESLint, which had been producing 717 lint errors |
| 6.4 | ✅ | Rewrite `README.md` sections that still described OTP, 4-hour staff sessions and `data/`; refresh the structure tree | Misled new contributors | `README.md` (also documents `npm test`, CI and the rate limits) |
| 6.5 | ✅ | Remove dead code: `src/lib/dataStore.ts`, `CitationStack`, `HeroVisual`, `ProcessDraw`, `ValuesBento`, `TiltCard`, `canvas-confetti` dependency | Smaller surface | Files and dependency removed. **Still open:** strip the OTP tables from `001` once every environment has run `003` (`db/migrations/001_awards.sql`) |
| 6.6 | ✅ | Admin inspection dialog: show available LEGACY responses and add accessible dialog behavior | Reviewers needed the CSV to read full evaluations | Extracted to `src/components/NominationInspectionDialog.tsx`: dialog semantics, focus trap, Escape and backdrop close, focus returned to the opener |
| 6.7 | ✅ | Form accessibility: associate every label, make leaderboard cards buttons, table caption and `scope` | Done in Phase 6b. See [Design Brief §9](04-UI-UX-Design-Brief.md#9-accessibility) | `/voting`, `/admin` |
| 6.8 | ✅ | Replace hex literals with `@theme` tokens; honour reduced motion everywhere | Done in Phase 6b: Tailwind's own palette is switched off and all motion is CSS | All pages, `layout.tsx` |
| 6.9 | ✅ | Remove the fixed "Current Stage" card; show the real voting state | Done in Phase 6b | `/admin`, `/finalists` |
| 6.10 | 🟡 | Security headers (CSP, HSTS, frame-ancestors) and a `GET /api/health` endpoint | Proxy hardening and container health check | Headers: `deploy/vps/nginx-culture-portal.conf`, production only. Deploys check `/api/finalists/status`, so a separate health route has not been needed |
| 6.11 | ⬜ | Purge expired `auth_sessions` on login or via a scheduled job | Table grows forever | `src/lib/auth.ts` or `scripts/` |
| 6.12 | 🟡 | Decide on staff identity verification (magic link via a mail provider) or formally accept the risk in the PRD | Decided 2026-12-17: a code by email for the finalist vote; accepted for nominations ([PRD §9.1](01-PRD.md#9-known-gaps-and-open-questions)) | Phase 6c |

### Phase 6b — Redesign and saving ✅

Asked for on 2026-12-17: a look led by the Reach All Hub logo and its colours, no generic AI patterns, and no lost work on a poor connection.

| Part | State |
|---|---|
| Design system, all public pages, forms and admin pages ([04](04-UI-UX-Design-Brief.md)) | Built |
| Drafts, automatic re-sending and the server's receipt ([03 §4](03-App-Flow.md#4-saving-and-recovery)) | Built, with tests |
| Removed: 11 generated photographs (about 8.7 MB), `framer-motion`, `lucide-react`, the custom dropdown and the old motion components | Done; recoverable from git history |
| Merge, then run the server update ([02-TRD §5.5](02-TRD.md#55-production-culture-on-the-hr-platforms-host)) | Done 2026-12-17: PR #19, release `20261217-100343-c3a3732`. Pages, files, fonts, access rules and a saved draft checked on the live site |
| A name left on the home page without pressing its button is kept too ([03 §4](03-App-Flow.md#4-saving-and-recovery)) | Built, with a test; PR #20, live since 2026-12-17 |

No database migration and no new environment variables. The previous version can be put back with the rollback step in 02-TRD §5.5.

### Phase 6c — Codes before voting ✅

Asked for on 2026-12-17, to be ready before finalist voting opens.

| Decision | Choice |
|---|---|
| Who needs a code | Finalist voters only. Nominations keep the typed address |
| Who sends it | The organisation's own mail server, through the mailbox the HR platform already uses |
| One per email | One ballot (as before), one community set and one LEGACY set of nominations |
| Awards a person has no nominee for | Can be skipped, after a staff review. At least one is needed, and skipped ones can't be added later |

| Part | State |
|---|---|
| Migration `007`, the two code endpoints, votes counted for the proven address ([05](05-Backend-Schema.md)) | Built, with tests at the root and under `/culture` |
| The code step, and a waiting ballot that survives the proof running out ([03 §3.3](03-App-Flow.md#33-finalist-voting-staff)) | Built, checked by hand in a browser |
| One set of nominations per email | Built, with tests |
| `setup.sh --mail` ([02 §5.5](02-TRD.md#55-production-culture-on-the-hr-platforms-host)) | Built, rehearsed on Ubuntu 24.04 against a throwaway mail server; not yet run against the real one |
| `setup.sh --mail-from`, which copies the HR platform's mailbox | Built, rehearsed the same way |
| Skipping awards ([03 §3.1](03-App-Flow.md)) | Built, with tests |
| Phones: cut-off award switch, touch areas, headings that broke mid-word | Fixed, measured on every page from 320 px |
| Merge | Codes, one set per email and phone fixes: PR #21, 2026-12-17. Skipping and the shared mailbox: PR #23, 2026-12-17 |
| On the server: `git pull`, then `setup.sh --mail-from`, then `deploy.sh` | Done 2026-12-17. Pages, skipping and access rules checked on the live site; the code step can't be seen there until voting opens |
| Send yourself a real code ([02 §5.5](02-TRD.md#55-production-culture-on-the-hr-platforms-host) has the command) and find it in the inbox, not the junk folder | Done 2026-12-17: it arrived |

### Phase 6e — Guidance for people taking part ✅

Asked for on 2026-12-17. On the same day the rule changed after a staff review: nominations may leave awards out, and the guidance says so.

| Part | State |
|---|---|
| "How to take part" on `/about`, written for staff; the organisers' steps are in Phase 7 below | Built |
| Closing dates set on `/admin/ballot`, shown on the home page, `/about`, `/voting` and `/finalists` (migration `008`) | Built, with tests |
| Home page leads to the ballot while finalist voting is open | Built |
| Three steps above the email box on `/voting` and `/finalists` | Built |
| "Check your choices" before a ballot is cast | Built, checked by hand in a browser |
| Merge | PR #24, 2026-12-17 |
| `git pull` and `deploy.sh` on the server, which also runs migration `008` | Pending. It can go out together with Phase 6f |
| Two or three colleagues try it on their own phones, without help, before it is announced | Pending |

### Phase 6f — Names from HR, one code per device, ready-made reasons ✅

Asked for on 2026-12-17: names should come from HR instead of being typed, and taking part should be easy for everyone. Linking a nomination to a real person also has to come before nominees can be told about it (6g).

| Decision | Choice |
|---|---|
| Where the names come from | The file HR's directory already exports, uploaded by an admin. No connection to the HR database, which also holds bank and identity numbers |
| Who can see them | Only someone who has proven a company email, because the site is public. So nominating needs the code too |
| How often a code is needed | Once for each device, then 30 days |
| Someone who is not on the list | Can still be nominated by typing their name |

| Part | State |
|---|---|
| Upload, staff list, and linking nominees (migration `009`) ([05](05-Backend-Schema.md)) | Built, with tests |
| One sign-in for nominating and voting, with sign-out ([03 §3](03-App-Flow.md#3-key-user-flows)) | Built, with tests |
| Suggestions while typing, department filled in, ready-made reasons | Built, with tests; walked through in a browser at phone and desktop size |
| Merged and live, checked from outside and in a browser | Done 2026-12-17 |
| Upload HR's file on the live site, and mark the managers | Pending, before nominations are announced |
| Two or three colleagues try it on their own phones, without help | Pending |

### Phase 6g — Making it fun 🟡

Asked for on 2026-12-17: voting should be fun, with interactive animation, and people should know when they are nominated but not by whom.

| Part | State |
|---|---|
| Award cards to flick, and names that sign themselves ([04 §7](04-UI-UX-Design-Brief.md#7-motion)) | Built; walked through in a browser from 320 to 1280 px |
| "You've got mail": the daily email, the letter page and the admin switch (migration `010`) ([03](03-App-Flow.md), [05](05-Backend-Schema.md)) | Built, with tests. Off until an admin starts it |
| Cruise and vibes in the wording: "Small gist before you start" on `/voting` and `/nominate`, and a lighter word in the places around it ([04 §1](04-UI-UX-Design-Brief.md)) | Live since 2026-12-17 (PR #30) |
| Campaign posters on `/poster`, WhatsApp buttons, and a title and picture under shared links ([03](03-App-Flow.md), [04 §6](04-UI-UX-Design-Brief.md#6-components)) | Live since 2026-12-18 (PR #32), checked from outside |
| The poster page in iOS Safari, on a simulated iPhone 17: letters, a 48-megapixel sideways photo, the share menu | Done 2026-12-17. Safari ignored the wide letters at first; fixed |
| A poster sent through WhatsApp from a real iPhone and a real Android phone, and a link seen there | Pending, once live |
| One real email opened in HR's mail program and on an iPhone | Pending, when the switch is first turned on |
| Campaign wall, a race between nominees, teasers. These would show who was nominated, so they need their own decision | ⬜ Not started |
| Voting and the party: casting, a sticker, a guessing game, the reveal | ⬜ Not started |

### Phase 6h — A Gmail for people without their work inbox ✅

Asked for on 2026-12-17.

| Decision | What was chosen |
|---|---|
| Which personal emails work | Only one an admin linked to a person on the staff list. Any Gmail at all would let one person vote ten times |
| Who they count as | Their work email. It is still one set of nominations and one ballot each |
| How the admin knows the Gmail is theirs | By asking them, face to face or on a call. The page says why |

| Part | State |
|---|---|
| Migration `011`, the link on `/admin/staff`, the code to the Gmail ([05](05-Backend-Schema.md)) | Built, with tests, and reviewed for security. Migration rehearsed on sample staff data, twice, and with the old version afterwards |
| Merge, then `git pull` and `deploy.sh` on the server, which also runs `011` | Done 2026-12-18 (PR #32) |
| One real code received at a real Gmail | Pending: link a Gmail with "Link Gmail" on the person's row of the staff list, not the add form. Gmail is stricter than our own mail server about who it accepts mail from |

### Phase 6i — Admin menu and overview ✅

Asked for on 2026-12-18: an admin menu, a dashboard and charts, so the Culture Team can see how the awards are going without the spreadsheet. See [03](03-App-Flow.md) and [04 §6](04-UI-UX-Design-Brief.md#6-components).

| Part | State |
|---|---|
| A menu on every admin page: Overview, Nominations, Ballot, Staff list, Sign out | Live (PR #34) |
| `/admin` becomes the overview; the nominations list moves to `/admin/nominations` | Live (PR #34) |
| Figures, the next-steps checklist, and charts by day, award and department, from the endpoints the admin already uses (`src/lib/overview.ts`, unit-tested) | Live (PR #34), with tests; walked through in a browser with made-up data. Checked from outside on 2026-12-18; not yet seen with the real staff list and nominations |
| Search and a department filter on the nominations list; one award's spreadsheet | ⬜ Next |
| During voting: turnout over time, results per award and a results spreadsheet, for admins only | ⬜ Later |

### Phase 7 — Awards-cycle operations runbook ⬜

Executed by the Culture Team once Phase 5 is live. The software already supports every step.

1. **Staff list.** In E310HR, open the Directory, tick everyone on each page, and choose Export CSV. In the portal, sign in at `/admin`, open the "Staff list" tab and upload that file (any of the admins can), read what it left out, and save. Then open the list and choose "Make manager" for every department manager: only they can submit LEGACY nominations. Upload again if HR adds people, and turn off anyone who leaves. For someone who can't open their work inbox, choose "Link Gmail" next to their name, after asking them for the address yourself. Delete the exported file from your computer afterwards, because it holds phone numbers.
2. **Set the dates and tell staff.** On `/admin/ballot`, set the last day to nominate under "Dates staff see", then send the first message below. The date is information only: nominations stay open whenever the site is up. To let nominees know, choose "Start the emails" under "Tell people they were nominated": the first ones go out from 4 pm. Wait until a good number of people have nominated, because a quiet day narrows down who it was.
3. **Collate.** Watch the overview at `/admin` during the window: it shows who is taking part and which awards need a push. Export the CSV from the Nominations tab at close. Hand the LEGACY rows to senior management.
4. **Build the ballot.** For each of the 14 community categories, add the shortlisted finalists: the most nominated people are offered as one-click suggestions (name, department, details, optional `https://` photo). Disable any category with fewer than two finalists or leave it with 2+.
5. **Publish.** First send yourself a voting code and see it arrive ([02 §5.5](02-TRD.md#55-production-culture-on-the-hr-platforms-host)). Then click "Open voting"; the page says what is missing if it is not ready. `/finalists` unlocks within 15 s. Set the last day to vote and send the third message below.
6. **Monitor** vote totals on `/admin/ballot`. Editing is locked while live.
7. **Close** with "Close voting". Totals remain visible to admins. There is no vote export yet. **Proposed:** add `GET /api/admin/ballot/export` if a spreadsheet of results is needed.
8. **Announce** at the end-of-year party. The portal has no results page.

**Messages to send.** Fill in the brackets.

> **When nominations open**
>
> Nominations for the Reach All Hub End-of-Year Awards are open.
>
> There are 14 awards. Start typing a colleague's name, pick them, and tap why. If you don't know who to choose for an award, skip it. You don't have to finish in one go: stop whenever you like and carry on later on the same phone or computer.
>
> Send them when you're done. Each email can send one set, so an award you skipped can't be added later.
>
> Nominate here: https://ethree10hr.com/culture
> Use your @r4cglobal.org email. We'll send it a code once, so have your inbox open. Can't open it? Give [name, number] your Gmail and we'll link it to your name. Last day: [day and date].
>
> Want to be nominated? Make your campaign poster and drop it on your status: https://ethree10hr.com/culture/poster
>
> You can't nominate yourself, and please keep it kind. This has nothing to do with appraisals. Stuck? Ask [name, number].

> **Two days before nominations close**
>
> Two days left to nominate for the End-of-Year Awards. If you have started, open the link on the same phone or computer and your answers are still there.
>
> Nothing counts until you send them and see "Your nominations are in." You can skip any award where you don't know who to choose.
>
> https://ethree10hr.com/culture/voting
> Last day: [day and date]. Stuck? Ask [name, number].

> **When finalist voting opens**
>
> The finalists are in. Choose one in every category and cast your ballot:
> https://ethree10hr.com/culture/finalists
>
> If it asks for your @r4cglobal.org email, we'll send a code there, so have your inbox open.
> You get one ballot and it can't be changed, so check your choices first.
>
> Last day: [day and date]. Please keep your choices to yourself until the winners are announced. Stuck? Ask [name, number].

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

## 4. Repository state snapshot (2026-12-17)

| Item | State |
|---|---|
| `production` | What the server runs. Made from `main` on 2026-12-17, with PRs #27 and #28 (the old look, and a list of managers) taken back |
| `main` | `564939f`, made identical to `production` on 2026-12-17 (PR #31). Not deployed |
| Production | Live at `https://ethree10hr.com/culture` since 2026-12-17 |
| Testing | Integration tests require an explicit disposable `TEST_DATABASE_URL`; the runner never falls back to the app database URL |
