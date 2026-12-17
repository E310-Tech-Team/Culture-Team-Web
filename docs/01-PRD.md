# 01 · Product Requirements Document

**Product:** Culture Team Portal — Reach All Hub Limited End-of-Year Awards
**Repository:** `E310-Tech-Team/Culture-Team-Web`
**Verified against:** `main` @ `9153b2e`, 2026-12-16
**Companion docs:** [02-TRD](02-TRD.md) · [03-App-Flow](03-App-Flow.md) · [04-UI-UX-Design-Brief](04-UI-UX-Design-Brief.md) · [05-Backend-Schema](05-Backend-Schema.md) · [06-Implementation-Plan](06-Implementation-Plan.md)

> Everything in this document describes what the code does today unless it is marked **Planned** or **Proposed**. Where the README disagrees with the code, the code wins (see "Known gaps").

---

## 1. Overview

The Culture Team Portal is the public website and voting system for Reach All Hub Limited's end-of-year staff awards. It replaces paper or chat-based nominations with a single place where staff can:

- read how the awards work (the LEGACY framework, 14 community categories, selection stages and conduct rules),
- submit nominations, and
- vote on the finalist ballot once the Culture Team publishes it.

Behind the public pages sits an admin portal where the Culture Team collates nominations, exports them to a spreadsheet, maintains the manager roster, configures the finalist ballot and opens or closes voting. Admin access requires an allowlisted address and the server-side temporary password.

### 1.1 The two award tracks

| Track | Who nominates | What is collected | How a winner is chosen |
|---|---|---|---|
| **LEGACY Culture Champion** | Active **managers** only (checked against the admin-maintained staff roster) | At least two nominee names, approved departments and one evidence-based response per nominee to the guiding question | Senior management reviews each nominee across the LEGACY pillars off-platform. The portal collates and exports. |
| **Staff-Voted Community Awards** (14 categories) | Any staff member with an `@r4cglobal.org` address | One nominee and reason for each award they want to nominate in, sent together; any award can be skipped. Best Friendship Clique requires at least two named members with departments | Nominations are collated, then the Culture Team publishes a finalist ballot and staff vote once per category |

The six LEGACY pillars are **L**ead by Example, **E**quipping Others, **G**uide with Wisdom, **A**ctivating Potential, **C**oaching Intentionally and **Y**ielding Results.

The 14 community categories are: Best Dressed Male, Best Dressed Female, Most Fashionable Male, Most Fashionable Female, Most Social Person, Best Friendship Clique, Most Punctual Person, Most Reserved Person, Mr./Mrs./Miss Eloquent, Rising Star, Office Celebrity, Social Media Personality, Best Catchphrase and Foodie of the Year.

## 2. Goals

1. **One source of truth for the awards.** Every staff member can read the same rules, categories and timeline.
2. **Low-friction participation.** One award at a time, no account, and nothing is lost when the page closes or the connection drops.
3. **Fair and auditable collation.** Every submission is stored with its track, category, timestamps and submitter role, exportable to CSV for the Culture Team.
4. **Controlled finalist voting.** The ballot is invisible until an admin publishes it, each person proves their address with an emailed code and votes once, and voting can be closed again.
5. **Respectful by design.** Nominators must confirm the nomination is appreciative rather than mocking; self-nominations are rejected; current community nominations are not anonymous and record the submitter's name and entered work email.

## 3. Non-goals (as of this version)

- No HR integration. The awards are explicitly separate from appraisals, promotions or salary.
- No staff accounts or passwords. Voters prove their address with a one-time code; nominators do not (see §7 and §9.1).
- No email other than that code. No announcements, reminders or receipts.
- No public results page. Winners are announced at the end-of-year party, not on the portal.
- No multi-tenant or multi-year support. One ballot, one awards cycle, one organisation.

## 4. Target users

| Persona | Needs | Where they go |
|---|---|---|
| **Staff member** | Understand the awards, nominate colleagues, vote on finalists | `/`, `/about`, `/nominate`, `/voting`, `/finalists` |
| **Department manager** | Submit LEGACY Champion nominations with full evaluations | `/voting` (LEGACY track, gated by roster role `manager`) |
| **Culture Team admin** | Collate nominations, export CSV, manage roster, build and publish the ballot, read vote totals | `/admin`, `/admin/ballot` |
| **Senior management** | Review the collated LEGACY nominations and choose the Champion | Off-platform, using the CSV export |

## 5. Core features and current status

| # | Feature | Status | Notes |
|---|---|---|---|
| F1 | Landing page: write a name onto an award, the 14 awards, the LEGACY letters, the house rules | ✅ Built | `/` |
| F2 | How it works: how to take part, the pillars, choosing the Champion, guidelines | ✅ Built | `/about`, one page with a side index |
| F3 | Awards overview page listing both tracks and all 14 categories | ✅ Built | `/nominate` |
| F4 | Staff email gate (`@r4cglobal.org` pattern) before nominating or voting | ✅ Built | Client and server both validate the pattern |
| F4a | A 6-digit code emailed to the address before a finalist vote | 🟡 Built, not live | Decided 2026-12-17: voting only. Needs a mailbox on the server ([02 §5.5](02-TRD.md#55-production-culture-on-the-hr-platforms-host)) |
| F5 | Community nomination form for all categories, reasons, clique members and rules acknowledgement | ✅ Built | `/voting`; everything is sent together, and anonymous or self-nominations are not accepted |
| F5a | Skip any award where you don't know who to nominate | 🟡 Built, not live | Asked for by staff, 2026-12-17. At least one award is needed |
| F6 | LEGACY nomination form for multiple nominees with departments and evidence-based responses, manager-only | ✅ Built | Server checks roster role `manager` and active |
| F7 | Nominations, ballots and unsaved ballot edits kept on the device | ✅ Built | 14 days, survives closing the browser; see [03 §4](03-App-Flow.md#4-saving-and-recovery) |
| F7a | A submission is delivered once however poor the connection | ✅ Built | Re-sent automatically with the same id; the server records it once |
| F8 | One community set and one LEGACY set of nominations per email | 🟡 Built, not live | Decided 2026-12-17. A second set is refused with 409. The unique index on voter, track, category and nominee stays as a second guard |
| F9 | Admin sign-in with an allowlisted email and temporary shared password | ✅ Built | Server-side password; HttpOnly cookie, 8-hour database session |
| F10 | Admin collation: who is leading each award, full ranking per award, searchable table, inspection dialog | ✅ Built | Accessible dialog shows nomination metadata and available LEGACY responses |
| F11 | CSV export of all nominations, spreadsheet-safe | ✅ Built | UTF-8 BOM, formula-injection guard |
| F12 | Staff roster management (add or update, deactivate, reactivate) | ✅ Built | `/admin/ballot` |
| F13 | Finalist ballot editor: title, instructions, categories, finalists with photo URL, enable or disable | ✅ Built | Locked while the ballot is live; suggests the most nominated people for each award |
| F14 | Publish or close the finalist ballot with readiness check | ✅ Built | Every enabled category needs 2+ active finalists |
| F14a | Closing dates for nominating and voting, set by an admin and shown to staff until the day is over | ✅ Built | Information only: nothing opens or closes by itself |
| F15 | Public finalist voting, one choice per enabled category, one ballot per address | ✅ Built | Database unique index; polls live status every 15 s |
| F16 | Admin view of finalist vote totals | ✅ Built | Shown inline in the ballot editor |
| F17 | Production container deployment (Postgres + app) | ✅ Built | `docker-compose.production.yml` |
| F17a | Served under a path of another site (`/culture`) with setup, deploy, rollback and backup scripts | ✅ Live since 2026-12-17 | [02-TRD §5.5](02-TRD.md#55-production-culture-on-the-hr-platforms-host) |
| F18 | Automated tests and CI | ✅ Built | API integration tests and unit tests for rate limits, saving, retrying and tallies (`npm test`) against a disposable Postgres schema; GitHub Actions runs lint, type-check, build and tests |
| F19 | Rate limiting on sign-in and submissions | ✅ Built | Per client address, in-memory: 10 sign-ins / 15 min, 30 nominations / min, 20 ballots / min, 100 code requests and 100 code checks / 10 min → `429` with `Retry-After` |
| F20 | Winner or results publication page | ❌ Not built | Non-goal for this cycle |

## 6. User stories

**Staff**

- As a staff member, I can read the LEGACY pillars, the 14 categories, the selection stages and the conduct rules in one place so I know how to participate.
- As a staff member, I can nominate a colleague for each community award, and skip the awards where I don't know who to choose.
- As a staff member, I am told before I start that I can skip awards, that I can send only once, and when each stage closes.
- As a staff member, I see all my finalist choices together and can change them before I cast my ballot.
- As a staff member, I can leave the page and come back without losing my half-written nomination.
- As a staff member on a poor connection, I can press send once and trust that it arrives, and is not counted twice.
- As a staff member, once voting opens I can pick one finalist in each category and submit a single ballot.
- As a staff member, if I try to vote twice I am told my ballot was already recorded.
- As a staff member, I confirm a code sent to my work email before I vote, so nobody can vote in my name.
- As a staff member, if that confirmation runs out before my ballot arrives, I confirm again and the same ballot is sent.

**Manager**

- As a department manager on the roster, I can nominate at least two colleagues across approved departments with evidence for each nominee.
- As a manager who is not on the roster, I am told clearly that only eligible managers can submit LEGACY nominations.

**Culture Team admin**

- As an admin, I sign in using an email on the configured allowlist and stay signed in for the working day.
- As an admin, I see totals, the top nominee and a leaderboard, and can filter submissions by track, category, nominee or free text.
- As an admin, I can download every nomination as a CSV that opens cleanly in Excel or Google Sheets.
- As an admin, I can add managers to the roster so they can submit LEGACY nominations, and deactivate anyone who leaves.
- As an admin, I can build the finalist ballot from the collated nominations, publish it when ready, watch vote totals, and close it.
- As an admin, I can move a closing date at any time, including while voting is open.
- As an admin, I cannot accidentally edit finalists while voting is live; I must close the ballot first.

## 7. Functional rules the system enforces

| Rule | Enforced where |
|---|---|
| Staff addresses must match `^[a-z0-9._-]{1,64}@r4cglobal\.org$` (case-insensitive). No `+` or `%`: mail for `ada+1@` reaches `ada@`, and some servers pass `ada%example.com@` on to `ada@example.com`, so one person could have many votes | Client (`StaffEmailGate`) and every public API |
| The finalist ballot is shown to, and a vote accepted from, only a browser that entered the code sent to the address. The vote is recorded for that address, never for one in the request | `GET /api/finalists`, `POST /api/finalists/vote` → 401 |
| A code has 6 digits, works for 10 minutes, for 5 tries, once, and only in the browser that asked for it. At most 5 codes an hour per address. Entering it is good for 60 minutes | `src/lib/voteProof.ts` |
| One community set and one LEGACY set of nominations per email | `POST /api/nominations` → 409 |
| Nominee name ≤ 200 chars; reason ≤ 5000 chars; nominator name ≤ 160 chars | `POST /api/nominations` |
| An award with nothing written for it is skipped. One that is started must be finished or cleared, so it is never left out by accident | Client |
| Self-nominations are rejected | Client and API |
| Rules acknowledgement checkbox is mandatory | Client and API |
| LEGACY track: at least two nominees, each with a name, approved department and evidence-based response; submitter must be an **active manager** in `staff_roster` | API (403 if not a manager) |
| Community track: at least one of the 14 categories, and at most one nomination in each; "Best Friendship Clique" requires at least two members with names and departments | API |
| One nomination per (voter email, track, category, nominee name), case- and whitespace-insensitive | Database unique index → 409 |
| Community nominations cannot be anonymous; current submissions record the nominator's name and entered work email | API |
| Admin sign-in requires an address in `ADMIN_EMAILS` and the server-side `ADMIN_ACCESS_PASSWORD`; successful sign-in creates an 8-hour session | `POST /api/auth/login` |
| Admin sessions expire after 8 hours; cookie is HttpOnly, SameSite=Lax, Secure in production | `src/lib/auth.ts` |
| Ballot can only go live when there is 1+ enabled category and every enabled category has 2+ active finalists | `PATCH /api/admin/ballot` |
| Ballot categories and finalists cannot be edited while live | `PUT /api/admin/ballot` → 409 |
| Max 30 categories, 100 finalists per category; photo URLs must be `https://` or a root-relative path | `PUT /api/admin/ballot` |
| A vote must cover every enabled category, exactly once each, with finalists that are active on the ballot | `POST /api/finalists/vote` |
| One vote per (voter email, category) | Database unique index → 409 |
| Per client address: 10 sign-in attempts per 15 min, 30 nominations and 20 ballots per minute, 100 code requests and 100 code checks per 10 min; excess → 429 with `Retry-After` | `src/lib/rateLimit.ts`, called first in the five public `POST` handlers |

## 8. Success metrics

None of these are instrumented in the code today; they are **Proposed** measures the Culture Team can read from the admin portal and CSV export.

| Metric | Proposed target | Source |
|---|---|---|
| Nomination participation | ≥ 60% of staff submit at least one community nomination | Distinct `voter_email` in `nominations` |
| LEGACY coverage | Every department has ≥ 2 LEGACY nominations | `nominations` where `award_track = 'legacy'`, grouped by `nominator_department` |
| Ballot turnout | ≥ 70% of staff submit a finalist ballot while it is live | Distinct `voter_email` in `finalist_votes` |
| Rejected submissions | < 5% of POSTs return 4xx | Server logs (no aggregation exists yet) |
| Admin time to export | Under one minute from sign-in to CSV download | Qualitative |

## 9. Known gaps and open questions

1. **Nominators are not verified (accepted 2026-12-17).** Votes need a code; nominations do not. Someone who types a colleague's address uses up that colleague's one set, and there is no admin tool to remove it: it takes a database change by the maintainer.
   - **A mailbox is a vote.** A shared mailbox such as a team address can vote once too, and the portal cannot tell it from a person's. Compare the addresses in `finalist_votes` with the staff list if a result is close.
   - **Codes can be used up.** Asking five times for a colleague's address blocks new codes for it for up to an hour. Nothing is lost: the newest code still works in the browser that asked, and the address is free again afterwards.
2. **Hard-coded stage copy.** The admin dashboard's "Current Stage: Collation Phase" card is static text, not derived from ballot state.
3. **Finalist copy mentions HR.** `/finalists` says "HR will unlock the ballot", while the rest of the product attributes that to the Culture Team.
4. **Rate limits are per address and in-process.** An office NAT counts as one client, counters reset on restart, and a multi-instance deployment would need a shared store. See [02-TRD §7](02-TRD.md#7-security-posture).
5. **Selection method is decided off-platform.** The About page says management picks either staff-wide voting or direct selection by nomination count. The portal supports both (export for direct selection; ballot for voting) but does not record which was chosen.
