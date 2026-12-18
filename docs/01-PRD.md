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

Behind the public pages sits an admin portal where the Culture Team collates nominations, exports them to a spreadsheet, maintains the staff list, configures the finalist ballot and opens or closes voting. Admin access requires an allowlisted address and the server-side temporary password.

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
4. **Controlled finalist voting.** The ballot is invisible until an admin publishes it, each person votes once from an address they have proven, and voting can be closed again.
5. **Respectful by design.** Nominators must confirm the nomination is appreciative rather than mocking; self-nominations are rejected; current community nominations are not anonymous and record the submitter's name and proven work email.

## 3. Non-goals (as of this version)

- No live link to HR. An admin uploads the staff file HR's directory exports, and only names, work emails and departments are kept. A personal email is typed in by an admin for the few who need one. The awards are explicitly separate from appraisals, promotions or salary.
- No staff accounts or passwords. People prove their work email with one emailed code and stay signed in on that device for 30 days (see §7).
- Only two kinds of email: that code, and one that tells a nominee which award they were picked for (F19). No announcements, reminders or receipts.
- No public results page. Winners are announced at the end-of-year party, not on the portal.
- No multi-tenant or multi-year support. One ballot, one awards cycle, one organisation.

## 4. Target users

| Persona | Needs | Where they go |
|---|---|---|
| **Staff member** | Understand the awards, nominate colleagues, vote on finalists | `/`, `/about`, `/nominate`, `/voting`, `/finalists` |
| **Department manager** | Submit LEGACY Champion nominations with full evaluations | `/voting` (LEGACY track, gated by roster role `manager`) |
| **Culture Team admin** | Collate nominations, export CSV, manage roster, build and publish the ballot, read vote totals | `/admin`, `/admin/staff`, `/admin/ballot` |
| **Senior management** | Review the collated LEGACY nominations and choose the Champion | Off-platform, using the CSV export |

## 5. Core features and current status

| # | Feature | Status | Notes |
|---|---|---|---|
| F1 | Landing page: write a name onto an award, the 14 awards, the LEGACY letters, the house rules | ✅ Built | `/` |
| F2 | How it works: how to take part, the pillars, choosing the Champion, guidelines | ✅ Built | `/about`, one page with a side index |
| F3 | Awards overview page listing both tracks and all 14 categories | ✅ Built | `/nominate` |
| F4 | Company email only (`@r4cglobal.org` pattern) for nominating and voting | ✅ Built | Client and server both validate the pattern |
| F4b | Sign in with a personal email such as Gmail, when an admin has linked it to the person | ✅ Built | Asked for on 2026-12-17, for people who can't open their work inbox. They still count as their work email. Linked on `/admin/staff` |
| F4a | A 6-digit code emailed to the address, once for each device, then signed in for 30 days | ✅ Built | Since 2026-12-17 it covers nominating as well as voting, because the staff list must not be public. Sign out is on both pages for shared devices. Sent from the HR platform's mailbox ([02 §5.5](02-TRD.md#55-production-culture-on-the-hr-platforms-host)) |
| F5 | Community nomination form for all categories, reasons, clique members and rules acknowledgement | ✅ Built | `/voting`; everything is sent together, and anonymous or self-nominations are not accepted |
| F5a | Skip any award where you don't know who to nominate | ✅ Built | Asked for by staff, 2026-12-17. At least one award is needed |
| F5b | Suggest colleagues after two letters, and fill in their department | ✅ Built | From the uploaded staff list, on both nomination forms. A name that is not on the list can still be typed |
| F5c | Ready-made reasons to tap for every award except Best Catchphrase | ✅ Built | `src/lib/reasons.ts`. They go into the reason box, where they can be edited |
| F5d | Award cards: flick right to nominate, left to skip, or use the two buttons | ✅ Built | `AwardDeck`. The form opens for awards someone says yes to |
| F6 | LEGACY nomination form for multiple nominees with departments and evidence-based responses, manager-only | ✅ Built | Server checks roster role `manager` and active |
| F7 | Nominations, ballots and unsaved ballot edits kept on the device | ✅ Built | 14 days, survives closing the browser; see [03 §4](03-App-Flow.md#4-saving-and-recovery) |
| F7a | A submission is delivered once however poor the connection | ✅ Built | Re-sent automatically with the same id; the server records it once |
| F8 | One community set and one LEGACY set of nominations per email | ✅ Built | Decided 2026-12-17. A second set is refused with 409. The unique index on voter, track, category and nominee stays as a second guard |
| F9 | Admin sign-in with an allowlisted email and temporary shared password | ✅ Built | Server-side password; HttpOnly cookie, 8-hour database session |
| F10 | Admin collation: who is leading each award, full ranking per award, searchable table, inspection dialog | ✅ Built | Accessible dialog shows nomination metadata and available LEGACY responses |
| F11 | CSV export of all nominations, spreadsheet-safe | ✅ Built | UTF-8 BOM, formula-injection guard |
| F12 | Staff list: upload HR's directory file, add or correct one person, make someone a manager, turn someone off | ✅ Built | `/admin/staff`, for any of the admins. The file is read in the admin's browser, so phone numbers and staff numbers never reach the server |
| F13 | Finalist ballot editor: title, instructions, categories, finalists with photo URL, enable or disable | ✅ Built | Locked while the ballot is live; suggests the most nominated people for each award |
| F14 | Publish or close the finalist ballot with readiness check | ✅ Built | Every enabled category needs 2+ active finalists |
| F14a | Closing dates for nominating and voting, set by an admin and shown to staff until the day is over | ✅ Built | Information only: nothing opens or closes by itself |
| F15 | Public finalist voting, one choice per enabled category, one ballot per address | ✅ Built | Database unique index; polls live status every 15 s |
| F16 | Admin view of finalist vote totals | ✅ Built | Shown inline in the ballot editor |
| F17 | Production container deployment (Postgres + app) | ✅ Built | `docker-compose.production.yml` |
| F17a | Served under a path of another site (`/culture`) with setup, deploy, rollback and backup scripts | ✅ Live since 2026-12-17 | [02-TRD §5.5](02-TRD.md#55-production-culture-on-the-hr-platforms-host) |
| F18 | Automated tests and CI | ✅ Built | API integration tests and unit tests for rate limits, saving, retrying and tallies (`npm test`) against a disposable Postgres schema; GitHub Actions runs lint, type-check, build and tests |
| F19 | "You've got mail": a daily email to nominees, and a page where it opens as a sealed letter | ✅ Built | `/mail`, switched on at `/admin/ballot`. Off until an admin starts it |
| F19a | Campaign posters: pick an award, sign your name, change the line, add a photo, share on WhatsApp | ✅ Built | `/poster`. Drawn on the person's own device; nothing is uploaded or recorded, so nobody's nomination is made public |
| F19c | Admin menu and overview: tabs for Overview, Nominations, Ballot and Staff list; headline numbers, a next-steps checklist, and charts of nominations by day, by award and by department | ✅ Built | `/admin` is the overview, the list moved to `/admin/nominations`. Live since 2026-12-18 (PR #34) |
| F19b | A title, a line and a picture under links shared on WhatsApp, and "Call your people on WhatsApp" after nominating | ✅ Built | `public/share.jpg`, `src/app/layout.tsx` |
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
- As a staff member, I type two letters of a colleague's name, pick them, and their department is filled in.
- As a staff member, I can tap a ready-made reason instead of writing one.
- As a staff member, I flick past awards I have nobody for, and can bring the last one back.
- As a nominee, I get one email that tells me which award somebody picked me for, and I can open it as a letter on the site. It never tells me who, or why.
- As an admin, I decide when those emails start and can stop them at any moment.
- As a staff member who can't open my work inbox, I get the code at my Gmail once the Culture Team has linked it, and nominate as myself.
- As someone who wants an award, I make a poster in a minute and put it on my WhatsApp status.
- As a staff member, I confirm one code sent to my work email, so nobody can nominate or vote in my name, and I am not asked again on my phone for 30 days.
- As someone on a shared computer, I can sign out, the next person never sees my nominations or my ballot, and my unsent nominations are there when I sign in again.
- As a staff member, if that confirmation runs out before my nominations or ballot arrive, I confirm again and the same thing is sent.

**Manager**

- As a department manager on the roster, I can nominate at least two colleagues across approved departments with evidence for each nominee.
- As a manager who is not on the roster, I am told clearly that only eligible managers can submit LEGACY nominations.

**Culture Team admin**

- As an admin, I sign in using an email on the configured allowlist and stay signed in for the working day.
- As an admin, I open the admin pages on an overview that shows how many have nominated, which awards and departments need a push, and the next thing to do, with a menu to every admin page.
- As an admin, I see totals, the top nominee and a leaderboard, and can filter submissions by track, category, nominee or free text.
- As an admin, I can download every nomination as a CSV that opens cleanly in Excel or Google Sheets.
- As an admin, I can upload the file HR exports instead of typing everyone in, and I am told which lines could not be used.
- As an admin, I can make someone on the list a manager so they can submit LEGACY nominations, and turn off anyone who leaves, which also signs them out.
- As an admin, I can build the finalist ballot from the collated nominations, publish it when ready, watch vote totals, and close it.
- As an admin, I can move a closing date at any time, including while voting is open.
- As an admin, I cannot accidentally edit finalists while voting is live; I must close the ballot first.

## 7. Functional rules the system enforces

| Rule | Enforced where |
|---|---|
| Staff addresses must match `^[a-z0-9._-]{1,64}@r4cglobal\.org$` (case-insensitive). No `+` or `%`: mail for `ada+1@` reaches `ada@`, and some servers pass `ada%example.com@` on to `ada@example.com`, so one person could have many votes | Client (`StaffEmailGate`) and every public API |
| A code goes to a personal address only when an admin linked it to somebody on the staff list, and it signs in that person's work email. An address belongs to one person at most. One that is not linked gets the same reply and no code. Unlinking or changing it signs out whoever used it | `POST /api/finalists/code`, `src/lib/voteProof.ts`, `PATCH /api/admin/roster` |
| A campaign poster says one of our own lines. People choose the award, their name and a photo, and cannot write anything else on it | `src/lib/campaign.ts` |
| The staff list and the finalist ballot are shown to, and nominations and votes accepted from, only a browser that entered the code sent to the address. They are recorded for that address, never for one in the request | `GET /api/staff`, `POST /api/nominations`, `GET /api/finalists`, `POST /api/finalists/vote` → 401 |
| Colleagues see names and departments only, never email addresses | `GET /api/staff` |
| A nominee is told which award, once for each award, and never who nominated them, why, how many did, or when | `src/lib/nomineeMail.ts`, `GET /api/staff/mail` |
| That email only covers nominations sent before 4 pm that day, so its timing points to nobody. At most 10 people every 10 minutes | `src/lib/nomineeNotices.ts` |
| It goes only to people on the staff list who are turned on, never for LEGACY, and only while an admin has it on. It starts off | `src/lib/nomineeNotices.ts` |
| A nominee on the staff list is linked to their record and stored as HR spells them. If two people share a name, the department decides; if that does not settle it, nobody is linked | `POST /api/nominations`, `src/lib/people.ts` |
| Someone on the staff list signs with the name on it | `POST /api/nominations` |
| A code has 6 digits, works for 10 minutes, for 5 tries, once, and only in the browser that asked for it. At most 5 codes an hour and 20 a day for each inbox. Entering it signs that browser in for 30 days, until the person signs out or an admin turns them off | `src/lib/voteProof.ts` |
| One community set and one LEGACY set of nominations per email | `POST /api/nominations` → 409 |
| Nominee name ≤ 200 chars; reason ≤ 5000 chars; nominator name ≤ 160 chars | `POST /api/nominations` |
| An award with nothing written for it is skipped. One that is started must be finished or cleared, so it is never left out by accident | Client |
| Self-nominations are rejected: by staff record when the nominee is on the list, otherwise by name. A colleague who shares the name has to be picked from the list | Client and API |
| An address that is turned off in the staff list cannot sign in, even while its mailbox still works | `POST /api/finalists/code/verify` → 403 |
| Rules acknowledgement checkbox is mandatory | Client and API |
| LEGACY track: at least two nominees, each with a name, approved department and evidence-based response; submitter must be an **active manager** in `staff_roster` | API (403 if not a manager) |
| Community track: at least one of the 14 categories, and at most one nomination in each; "Best Friendship Clique" requires at least two members with names and departments | API |
| One nomination per (voter email, track, category, nominee name), case- and whitespace-insensitive | Database unique index → 409 |
| Community nominations cannot be anonymous; current submissions record the nominator's name and proven work email | API |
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

1. **A code proves a mailbox, not a person.**
   - **No undo for a sent set.** There is no admin tool to remove a set of nominations: it takes a database change by the maintainer.
   - **A signed-in device is trusted for 30 days.** Whoever picks up an unlocked phone, or a shared computer nobody signed out of, can read that person's unsent choices and send them. Both pages name who is signed in and offer to sign out.
   - **A quiet day says something.** Nominees hear about the day before. If only one or two people nominated that day and everybody knows it, the email narrows it down. LEGACY nominees are never told for the same reason: so few people can nominate them.
   - **The staff list is only as fresh as the last upload.** A new starter is missing, and someone who left is still suggested, until an admin uploads again or turns them off.
   - **A mailbox is a vote.** A shared mailbox such as a team address can vote once too, and the portal cannot tell it from a person's. Compare the addresses in `finalist_votes` with the staff list if a result is close.
   - **Codes can be used up.** Asking five times for a colleague's address blocks new codes for it for up to an hour. Nothing is lost: the newest code still works in the browser that asked, and the address is free again afterwards.
2. **Hard-coded stage copy.** The admin dashboard's "Current Stage: Collation Phase" card is static text, not derived from ballot state.
3. **Finalist copy mentions HR.** `/finalists` says "HR will unlock the ballot", while the rest of the product attributes that to the Culture Team.
4. **Rate limits are per address and in-process.** An office NAT counts as one client, counters reset on restart, and a multi-instance deployment would need a shared store. See [02-TRD §7](02-TRD.md#7-security-posture).
5. **Selection method is decided off-platform.** The About page says management picks either staff-wide voting or direct selection by nomination count. The portal supports both (export for direct selection; ballot for voting) but does not record which was chosen.
