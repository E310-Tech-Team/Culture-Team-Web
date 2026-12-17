# 03 · App Flow

**Product:** Culture Team Portal — Reach All Hub Limited End-of-Year Awards
**Verified against:** `main` @ `9153b2e`, 2026-12-16
**Companion docs:** [01-PRD](01-PRD.md) · [02-TRD](02-TRD.md) · [04-UI-UX-Design-Brief](04-UI-UX-Design-Brief.md) · [05-Backend-Schema](05-Backend-Schema.md) · [06-Implementation-Plan](06-Implementation-Plan.md)

---

## 1. Screen inventory

Routes are written from the app's root. In production everything sits under `/culture`, so `/about` is `https://ethree10hr.com/culture/about`.

| Route | File | Audience | Purpose | Data calls |
|---|---|---|---|---|
| `/` | `src/app/page.tsx` | Everyone | Landing: parallax hero, rotating value words, LEGACY showcase, three purpose cards, recognition feature, nomination CTA | None |
| `/about` | `src/app/about/page.tsx` | Everyone | Awards charter: two track cards, then five collapsible sections (6 pillars, LEGACY selection process, 14 categories, 6 selection stages, 7 guidelines), CTA to `/voting` | None |
| `/nominate` | `src/app/nominate/page.tsx` | Everyone | Awards overview: both tracks, numbered list of 14 categories, participation guidelines, CTAs to `/voting` and `/`. Draggable "CHAMPION" letters in the background | None |
| `/voting` | `src/app/voting/page.tsx` | Staff and managers | Email gate, then the nomination form (Community or LEGACY track) | `POST /api/nominations` |
| `/finalists` | `src/app/finalists/page.tsx` | Staff | Locked screen until the ballot is live, then email gate, then one-choice-per-category ballot | `GET /api/finalists/status` (every 15 s), `GET /api/finalists?email=`, `POST /api/finalists/vote` |
| `/admin` | `src/app/admin/page.tsx` | Culture Team | Admin email + temporary password sign-in, then collation dashboard: 4 stat cards, nominee leaderboard, filterable table, inspection modal, CSV export, link to ballot editor, sign out | `GET /api/auth/me`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/nominations`, `GET /api/nominations/export` |
| `/admin/ballot` | `src/app/admin/ballot/page.tsx` | Culture Team | Ballot title and instructions, category and finalist editor with vote counts, publish or close toggle, manager roster | `GET /api/auth/me`, `GET/PUT/PATCH /api/admin/ballot`, `GET/POST/PATCH /api/admin/roster` |

Every page renders the shared `Navbar` and `Footer`. There is no `not-found.tsx`, `loading.tsx` or `error.tsx`; Next.js defaults apply.

## 2. Navigation map

```mermaid
flowchart TD
  Home["/ Landing"]
  About["/about Charter"]
  Nominate["/nominate Awards overview"]
  Voting["/voting Nomination form"]
  Finalists["/finalists Finalist ballot"]
  Admin["/admin Sign-in + collation"]
  Ballot["/admin/ballot Ballot editor + roster"]

  Home -->|"Explore the Awards / View Awards Information"| Nominate
  Home -->|"Read About / Learn More / Review the Full Guide"| About
  About -->|"Submit a nomination"| Voting
  Nominate -->|"Submit a nomination"| Voting
  Nominate -->|"View all criteria"| About
  Nominate -->|"Back to overview / Return to Home"| Home
  Voting -->|"Go to finalist voting"| Finalists
  Voting -->|"Review award rules"| About
  Finalists -->|"Back to nominations"| Voting
  Admin -->|"Manage finalist ballot"| Ballot
  Ballot -->|"Admin portal / Go to admin sign in"| Admin

  subgraph Navbar["Navbar (all pages)"]
    direction LR
    N1[Home] ~~~ N2[About] ~~~ N3["Vote → /voting"] ~~~ N4["End-of-Year Awards → /nominate"]
  end
  subgraph MobileMenu["Mobile menu adds"]
    M1["Finalist Voting → /finalists"]
  end
```

Note: `/finalists` is reachable from the desktop navbar only indirectly (via `/voting`); the mobile menu links it directly. `/admin` has no public link and is reached by URL.

## 3. Key user flows

### 3.1 Community award nomination (any staff member)

```mermaid
sequenceDiagram
  actor Staff
  participant Page as /voting
  participant SS as sessionStorage
  participant API as POST /api/nominations
  participant DB as PostgreSQL

  Staff->>Page: Open /voting
  Page->>SS: Read "culture-awards:nomination-draft:v1"
  SS-->>Page: Draft or nothing (validated shape, else discarded)
  alt No valid email in draft
    Page->>Staff: StaffEmailGate
    Staff->>Page: name@r4cglobal.org
    Page->>Page: isCompanyEmail() ok → show form, scroll to it
  end
  loop While editing
    Page->>SS: Save draft on every change
  end
  Staff->>Page: Complete all 14 community categories, nominee details and reasons; confirm rules
  Page->>Page: Validate complete batch, clique members, and no self-nominations
  Page->>API: JSON body incl. voterEmail, nominations[], acceptedRules, confirmedNoSelfNominations
  API->>API: Rate-limit, validate domain, every category exactly once, lengths and rules
  API->>DB: Insert all nominations in one transaction
  alt Unique index hit (23505)
    DB-->>API: error
    API-->>Page: 409 duplicate nomination
  else Inserted
    API-->>Page: submittedCount
    API-->>Page: 201 success
    Page->>Staff: Green success banner, form cleared (email kept)
  end
```

### 3.2 LEGACY Culture Champion nomination (managers only)

Same shell as 3.1 with these differences:

1. The track toggle is set to **LEGACY Champion**. The server requires the submitting address to belong to an active roster member with manager access.
2. The manager submits at least two nominee entries. Each entry contains a full name, a department from the approved list, and an evidence-based response to the guiding question.
3. The server rejects duplicate nominees within the same department and prevents a manager from nominating themself.
4. The roster supplies the nominator's display name, department and role. All entries are saved in one transaction.

```mermaid
flowchart LR
  A[Submit LEGACY nominees] --> B{Email matches<br/>@r4cglobal.org?}
  B -- no --> E400[400]
  B -- yes --> C{At least two valid<br/>nominee entries?}
  C -- no --> E400
  C -- yes --> D{"staff_roster: active<br/>AND manager access?"}
  D -- no --> E403[403 manager-only]
  D -- yes --> E{Self-nomination or<br/>duplicate per department?}
  E -- yes --> E400[400]
  E -- no --> F[Insert entire batch<br/>in one transaction]
  F --> OK[201]
```

### 3.3 Finalist voting (staff)

```mermaid
stateDiagram-v2
  [*] --> CheckingStatus
  CheckingStatus --> Locked: isLive = false
  CheckingStatus --> StatusError: fetch failed
  StatusError --> CheckingStatus: Try again
  CheckingStatus --> EmailGate: isLive = true
  Locked --> EmailGate: status poll (15 s) returns live
  EmailGate --> LoadingBallot: valid company email
  LoadingBallot --> Locked: GET /api/finalists says not live
  LoadingBallot --> Ballot: categories + finalists
  Ballot --> Ballot: choose one finalist per category
  Ballot --> Submitting: Submit finalist ballot
  Submitting --> Submitted: 200
  Submitting --> Ballot: 400 / 403 / 409 shown inline
  Ballot --> Locked: status poll returns closed (access reset)
```

Server rules on submit: ballot must be live (`FOR SHARE` lock), the votes array must contain exactly one entry for every enabled category, every finalist must be active in its category, and the `(voter_email, category_id)` unique index blocks a second ballot with **409** "You have already voted in one or more categories." All inserts happen in one transaction, so a partial ballot is never stored.

### 3.4 Admin sign-in and collation

```mermaid
sequenceDiagram
  actor Admin
  participant Page as /admin
  participant Auth as /api/auth/*
  participant Nom as /api/nominations
  participant DB as PostgreSQL

  Admin->>Page: Open /admin
  Page->>Auth: GET /me
  Auth-->>Page: user null → show sign-in card
  Admin->>Page: enter allowlisted email and temporary password
  Page->>Auth: POST /login { email, password }
  Auth->>Auth: check three-address allowlist and server-side password
  Auth->>DB: insert or re-use active admin row
  Auth->>DB: INSERT auth_sessions (sha256(token), expires +8h)
  Auth-->>Page: JSON success + Set-Cookie culture_session
  Page->>Nom: GET /api/nominations
  Nom->>Nom: requireAdmin() (session + allowlist)
  Nom-->>Page: nominations + stats
  Page->>Admin: Stat cards, leaderboard, table
  Admin->>Page: Filter by track / category / search, click a leaderboard card
  Admin->>Page: "Inspect Response" → accessible dialog with metadata, reason and available LEGACY responses
  Admin->>Page: "Export CSV / Excel Sheet"
  Page->>Nom: GET /export (cookie sent) → CSV download
  Admin->>Page: Sign out → POST /logout deletes session row and cookie
```

### 3.5 Building and publishing the ballot (admin)

```mermaid
flowchart TD
  S[Open /admin/ballot] --> A{GET /api/auth/me<br/>role admin?}
  A -- no --> L[Admin sign-in required card → /admin]
  A -- yes --> Load[GET /api/admin/ballot + /api/admin/roster]
  Load --> Edit[Edit title, instructions,<br/>categories, finalists, photo URLs,<br/>enable/disable, on/off ballot]
  Edit --> Save[PUT /api/admin/ballot]
  Save --> Live1{Ballot live?}
  Live1 -- yes --> E409[409 close voting first]
  Live1 -- no --> Upsert[Transaction: upsert categories by key,<br/>upsert finalists by name,<br/>deactivate missing finalists,<br/>disable missing categories,<br/>update settings]
  Upsert --> Reload[Reload data, show vote counts]
  Reload --> Publish[Publish ballot → PATCH isLive true]
  Publish --> Check{1+ enabled category AND<br/>every enabled category has<br/>2+ active finalists?}
  Check -- no --> E400[400 needs two finalists]
  Check -- yes --> LiveYes[is_live = true<br/>/finalists opens within 15 s]
  LiveYes --> Close[Close public voting → PATCH isLive false]
```

Roster management on the same page: **Add / update** does an upsert keyed by email (role `staff` or `manager`, always sets `active = true`); **Deactivate / Reactivate** flips `active`. Only `active = true` managers pass the LEGACY check in 3.2.

## 4. Client state worth knowing

| Page | State | Persistence |
|---|---|---|
| `/voting` | Whole form draft including the gated email | `sessionStorage` key `culture-awards:nomination-draft:v1`; cleared when the tab closes; validated on read and discarded if malformed |
| `/finalists` | `isLive` polled every 15 s; email and ballot reset to the locked state if the poll says closed | Memory only |
| `/admin`, `/admin/ballot` | Signed-in state derived from `GET /api/auth/me` on load | Cookie `culture_session` (8 h), limited to the base path |

## 5. Error and edge states by screen

| Screen | State | What the user sees |
|---|---|---|
| `/voting` | Draft restore in progress | "Restoring your nomination draft..." (role=status) |
| `/voting` | sessionStorage unavailable | Amber or rose notice; form still works for the current page view |
| `/voting` | Server 4xx/5xx | Rose box with the server's `error` string |
| `/finalists` | Closed | Lock icon, "Finalist voting is closed", "HR will unlock the ballot when finalist voting opens." |
| `/finalists` | Status fetch failed | "Unable to confirm finalist voting" + Try again |
| `/finalists` | Incomplete ballot | "Choose one finalist in every category before submitting." |
| `/admin` | Email not allowlisted | "Admin access is restricted." (403) |
| `/admin` | No nominations yet | "The nominee tally will appear here after the first submission." / "No nominations have been submitted yet." |
| `/admin/ballot` | Not signed in | "Admin sign-in required" card linking to `/admin` |
| `/admin/ballot` | Save while live | "Close finalist voting before editing its categories or finalists." |
