# 03 · App Flow

**Product:** Culture Team Portal — Reach All Hub Limited End-of-Year Awards
**Verified against:** the redesign of 2026-12-17 (branch `feat/ui-redesign`)
**Companion docs:** [01-PRD](01-PRD.md) · [02-TRD](02-TRD.md) · [04-UI-UX-Design-Brief](04-UI-UX-Design-Brief.md) · [05-Backend-Schema](05-Backend-Schema.md) · [06-Implementation-Plan](06-Implementation-Plan.md)

---

## 1. Screen inventory

Routes are written from the app's root. In production everything sits under `/culture`, so `/about` is `https://ethree10hr.com/culture/about`.

| Route | File | Audience | Purpose | Data calls |
|---|---|---|---|---|
| `/` | `src/app/page.tsx` | Everyone | Landing: write a colleague's name onto an award, the 14 award titles as links, the six LEGACY letters, the house rules, what is open now and until when | `GET /api/finalists/status` |
| `/about` | `src/app/about/page.tsx` | Everyone | How it works, on one page with a side index: how to take part and the closing dates, the two awards, the LEGACY values, choosing the Champion, guidelines | `GET /api/finalists/status` |
| `/nominate` | `src/app/nominate/page.tsx` | Everyone | The 14 awards and what each means; each opens the form on that award. Then the LEGACY Champion | None |
| `/voting` | `src/app/voting/page.tsx` | Staff and managers | Email gate, then the nomination form. Community: one award per step with an index, skip and a review. LEGACY: all nominees on one page | `POST /api/nominations` |
| `/finalists` | `src/app/finalists/page.tsx` | Staff | Closed screen until the ballot is live, then email and the code sent to it, then one choice per award and a check of all the choices before the ballot is cast | `GET /api/finalists/status` (every 15 s), `POST /api/finalists/code`, `POST /api/finalists/code/verify`, `GET /api/finalists`, `POST /api/finalists/vote` |
| `/admin` | `src/app/admin/page.tsx` | Culture Team | Admin email + temporary password sign-in, then who is leading each award, one award's full ranking, a searchable table, one nomination in a dialog, CSV export, sign out | `GET /api/auth/me`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/nominations`, `GET /api/nominations/export` |
| `/admin/ballot` | `src/app/admin/ballot/page.tsx` | Culture Team | Open or close voting (with what is still missing), the dates staff see, ballot title and instructions, award and finalist editor with one-click suggestions from the nominations, manager roster | `GET /api/auth/me`, `GET/PUT/PATCH /api/admin/ballot`, `PUT /api/admin/dates`, `GET/POST/PATCH /api/admin/roster` |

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

  Home -->|"Name written on the line, or an award title"| Voting
  Home -->|"What each one means"| Nominate
  Home -->|"How the Champion is chosen"| About
  Home -->|"Finalist voting status"| Finalists
  About -->|"Nominate"| Voting
  Nominate -->|"An award title"| Voting
  Voting -->|"Go to finalist voting"| Finalists
  Voting -->|"Review award rules"| About
  Finalists -->|"Nominate instead"| Voting
  Admin -->|"Finalist ballot"| Ballot
  Ballot -->|"Nominations / Go to sign-in"| Admin

  subgraph Navbar["Navbar (all pages)"]
    direction LR
    N1["Logo → home"] ~~~ N2["Awards → /nominate"] ~~~ N3["How it works → /about"] ~~~ N4["Finalist vote → /finalists"] ~~~ N5["Nominate → /voting"]
  end
```

Links can open the form on one award: `/voting?award=3` is the third award. `/admin` has no public link and is reached by URL.

## 3. Key user flows

### 3.1 Community award nomination (any staff member)

```mermaid
sequenceDiagram
  actor Staff
  participant Page as /voting
  participant SS as This device (localStorage)
  participant API as POST /api/nominations
  participant DB as PostgreSQL

  Staff->>Page: Open /voting
  Page->>SS: Read "culture-awards:nomination-draft:v2"
  SS-->>Page: Draft or nothing (validated shape, else discarded)
  alt No valid email in draft
    Page->>Staff: StaffEmailGate
    Staff->>Page: name@r4cglobal.org
    Page->>Page: isCompanyEmail() ok → show form
  end
  loop While editing
    Page->>SS: Save draft on every change
  end
  Staff->>Page: Fill in or skip each of the 14 awards, in any order, check the review, confirm rules
  Page->>Page: Validate at least one award, none half-filled, clique members, no self-nominations
  Page->>SS: Keep the submission with its submissionId
  Page->>API: JSON body incl. submissionId, voterEmail, nominations[], acceptedRules, confirmedNoSelfNominations
  API->>API: Rate-limit, validate domain, at least one category, each at most once, lengths and rules
  API->>DB: Insert all nominations in one transaction
  alt Same submissionId already stored for this address
    API-->>Page: 200 alreadySaved
    Page->>Staff: Thank-you screen, draft cleared
  else This address already sent a set
    API-->>Page: 409 one set for each email, shown on the form
  else Inserted
    API-->>Page: 201 submittedCount
    Page->>Staff: Thank-you screen, draft cleared
  else No answer, 429 or 5xx
    Page->>Staff: "Still trying", and the same submission is sent again
  end
```

An award is skipped when nothing is written for it: "Next award" and "Skip this award" both move on. Once something is written, "Next award" asks for the rest, and the second button becomes "Clear and skip".

Each email can send one set of community nominations and one set of LEGACY nominations. The thank-you screen therefore offers no second round, and the review says that skipped awards can't be added later.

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
  EmailGate --> CodeStep: code emailed
  CodeStep --> CodeStep: wrong code, or a new one asked for
  CodeStep --> EmailGate: Use a different email
  CodeStep --> LoadingBallot: right code
  LoadingBallot --> Locked: GET /api/finalists says not live
  LoadingBallot --> Ballot: categories + finalists
  Ballot --> Ballot: choose one finalist per category
  Ballot --> Checking: Check your choices, once every category has one
  Checking --> Ballot: Change
  Checking --> Submitting: Cast your ballot
  Submitting --> Submitting: no answer, 429 or 5xx, sent again with the same id
  Submitting --> Submitted: 200
  Submitting --> Ballot: 400 / 403 / 409 shown inline
  Submitting --> ReadyToSend: 401, the proof ran out
  ReadyToSend --> Submitting: new code entered, same ballot sent
  ReadyToSend --> Ballot: Go back to the ballot
  Ballot --> Locked: status poll returns closed (access reset)
  Checking --> Locked: status poll returns closed (access reset)
```

The code proves the address for 60 minutes. Within that time, entering the email again on the same browser still asks for a code, so the next person at a shared computer cannot vote as the last one.

Server rules on submit: the browser must hold a proof, and the vote counts for the proven address; a ballot written for another address gets 401. The ballot must be live (`FOR SHARE` lock), the votes array must contain exactly one entry for every enabled category, every finalist must be active in its category, and the `(voter_email, category_id)` unique index blocks a second ballot with **409** "You have already voted in one or more categories." All inserts happen in one transaction, so a partial ballot is never stored.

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
  Page->>Admin: Who is leading each award, and every nomination
  Admin->>Page: Choose an award for its ranking, or search the table
  Admin->>Page: "Read" → dialog with the nomination, its reason and any LEGACY responses
  Admin->>Page: "Download spreadsheet"
  Page->>Nom: GET /export (cookie sent) → CSV download
  Admin->>Page: Sign out → POST /logout deletes session row and cookie
```

### 3.5 Building and publishing the ballot (admin)

```mermaid
flowchart TD
  S[Open /admin/ballot] --> A{GET /api/auth/me<br/>role admin?}
  A -- no --> L[Admin sign-in required card → /admin]
  A -- yes --> Load[GET /api/admin/ballot + /api/admin/roster]
  Load --> Edit[Edit title, instructions, awards and finalists,<br/>add the most nominated in one click.<br/>Unsaved edits are kept on the device]
  Edit --> Save[Save ballot → PUT /api/admin/ballot]
  Save --> Live1{Ballot live?}
  Live1 -- yes --> E409[409 close voting first]
  Live1 -- no --> Upsert[Transaction: upsert categories by key,<br/>upsert finalists by name,<br/>deactivate missing finalists,<br/>disable missing categories,<br/>update settings]
  Upsert --> Reload[Reload data, show vote counts]
  Reload --> Publish[Open voting, then confirm → PATCH isLive true]
  Publish --> Check{1+ enabled category AND<br/>every enabled category has<br/>2+ active finalists?}
  Check -- no --> E400[400 needs two finalists]
  Check -- yes --> LiveYes[is_live = true<br/>/finalists opens within 15 s]
  LiveYes --> Close[Close voting, then confirm → PATCH isLive false]
```

Roster management on the same page: **Add / update** does an upsert keyed by email (role `staff` or `manager`, always sets `active = true`); **Deactivate / Reactivate** flips `active`. Only `active = true` managers pass the LEGACY check in 3.2.

## 4. Saving and recovery

Connections here drop often, so work is never held only on the page.

| What | Kept as (`localStorage`) | Until |
|---|---|---|
| Nomination draft, including the email | `culture-awards:nomination-draft:v2` | Sent, cleared, or 14 days |
| Ballot choices | `culture-awards:ballot-draft:v1` | Sent, cleared, or 14 days. The email is asked for again before they are shown |
| The voter's proof | Cookie `culture_session`, beside the admin session | 60 minutes after entering the code |
| A submission with no answer yet | `culture-awards:nomination-pending:v1`, `culture-awards:ballot-pending:v1` | The server gives a definite answer |
| Unsaved ballot edits (admin) | `culture-awards:ballot-edits:v1` | Saved, discarded, or 14 days |
| Admin session | Cookie `culture_session`, limited to the base path | 8 hours |

A name written on the home page joins the nomination draft when its button is pressed, and also when someone leaves the page any other way. Leaving only fills an award with nobody in it; pressing the button replaces the name.

How a submission survives a bad connection (`src/lib/useReliableSubmit.ts`):

1. The browser gives the submission a random `submissionId` and keeps both on the device before sending.
2. Only the app's own JSON reply counts as an answer. A dropped connection, a Wi-Fi sign-in page, `429` or `5xx` leaves it unknown, so the same submission is sent again: after 5 seconds, doubling to at most 60, or as soon as the connection returns.
3. Closing the page is fine. It is sent the next time that page is opened on that device.
4. The server recognises the `submissionId` ([05 §4](05-Backend-Schema.md#4-api-surface)), so it is recorded once. The browser then shows the thank-you screen.
5. If a ballot is answered with `401` because the proof ran out, it is not dropped. The page says the ballot is ready to send, asks for a new code for the same address, and then sends the same ballot with the same `submissionId`.
6. If someone goes back, edits and sends again after the first copy had already arrived, the first copy counts and the screen says so.

Drafts stay on the device and are not stored on the server, because an email address is not proof of who is typing. The limit of this: a draft does not follow a person to another device or browser.

## 5. Error and edge states by screen

| Screen | State | What the user sees |
|---|---|---|
| `/voting` | Draft loading | "Opening your nominations" |
| `/voting`, `/finalists` | Browser blocks saving | "This browser won't save your answers. Keep this page open until you submit." |
| `/voting`, `/finalists` | Offline while filling in | "You're offline. Keep going, every answer is saved on this device." |
| `/voting`, `/finalists` | Sent, no answer yet | "Still trying" or "You're offline", with Try now and Go back and edit |
| `/voting` | Server refuses (4xx) | The server's message beside the send button, brought into view |
| `/finalists` | Closed | "Finalist voting is closed". The page opens by itself when voting opens |
| `/finalists` | Status check failed | "We can't reach the ballot" + Try again |
| `/finalists` | Code sent | "Enter the code we sent to …", with the cursor in the code box |
| `/finalists` | Wrong or expired code | "That code didn't work. Check it against the newest email, or send a new code." |
| `/finalists` | New code within a minute | "We sent a code less than a minute ago. Give it a moment to arrive." |
| `/finalists` | Sixth code in an hour | "Too many codes were requested for this address", with the minutes to wait |
| `/finalists` | Mail server down or not set up | "We can't send codes right now. Try again in a few minutes, or tell the Culture Team." |
| `/finalists` | Proof ran out while sending | "Your ballot is ready to send", with the email step |
| `/voting` | This email already sent a set | "… has already sent its community nominations. Each email can send one set" |
| `/finalists` | Incomplete ballot | "Choose a finalist for …", with the cursor moved to that award |
| `/admin` | Email not allowlisted | "Admin access is restricted." (403) |
| `/admin` | No nominations yet | "Nobody has been nominated yet." / "Nominations will appear here as staff send them." |
| `/admin/ballot` | Not signed in | "Sign in first. Any changes you made here are kept on this device." |
| `/admin/ballot` | Unsaved edits found | Bring them back or Discard them, with a warning if the ballot has been saved again since |
| `/admin/ballot` | Not ready to open | What is missing, in words; "Open voting" stays off |
| `/admin/ballot` | Save while live | "Close finalist voting before editing its categories or finalists." |
