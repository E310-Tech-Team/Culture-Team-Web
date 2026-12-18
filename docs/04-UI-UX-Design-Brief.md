# 04 · UI/UX Design Brief

**Product:** Culture Team Portal — Reach All Hub Limited End-of-Year Awards
**Verified against:** the redesign of 2026-12-17 with the purple added the same day (branch `feat/brand-purple`), and the cards and letters (branch `feat/flick-cards`)
**Companion docs:** [01-PRD](01-PRD.md) · [02-TRD](02-TRD.md) · [03-App-Flow](03-App-Flow.md) · [05-Backend-Schema](05-Backend-Schema.md) · [06-Implementation-Plan](06-Implementation-Plan.md)

> This brief records the design system **as implemented**. Recommendations are marked **Proposed**.

---

## 1. Design direction

**The logo is a signature, so the site is black type on white paper, and you sign your colleagues' names onto the awards in purple ink.**

The Reach All Hub logo is a handwritten signature in pure black over a widely spaced LIMITED. Everything follows from that:

- **Colour** is the logo's own `#000000` and `#ffffff`, plus one purple, `#450f67`, chosen by the maintainer. Purple means something: **what you can press, what you picked and what you wrote.** Headings, rules and the logo stay black. Navy and lime belong to the separate HR product and are not used here.
- **Handwriting means a person.** The script face is used only for people's names and choices (and the closing "thank you"). It never decorates a heading.
- **Wide, heavy type** carries everything else, after the LIMITED in the logo.
- **Purple bands** mark the moments that matter: the LEGACY award, the guiding question, a submission in flight, a finished submission.

The home page shows the idea at once: an award title, "goes to", and a ruled line to write a name on. The name carries over into the nomination form.

**Not used, on purpose:** generated or stock photographs, gradients, glows, blur, shadows, rounded cards, pills, icon chips, small spaced-out labels above headings, decorative counters. Do not bring them back.

Tone of voice, for staff: cruise and vibes, in the everyday English of a Nigerian office ("No wahala", "abeg", "no dulling"). Asked for on 2026-12-17. Three rules keep it clear:

- **The joke goes first or last, the fact stays plain.** Someone who misses the joke still learns what the code is for. The questions people ask before they start are `SMALL_GIST` in `src/lib/awardsContent.ts`, so they can be changed in one place.
- **No jokes where a mistake costs something:** error messages, the final check, the two confirmations, the LEGACY award and the admin pages stay plain. So do the emails.
- **Never at anyone's expense,** and nothing about faith, tribe, looks or drink.
- **A poster speaks for the person whose name is on it.** The lines are ours, in `src/lib/campaign.ts`, because the poster carries the company's logo. None says "nominate" or "vote", so each works in both stages.

## 2. Logo

`public/logo-official.png` (header and footer) and `public/logo.png` (browser icon) are used exactly as supplied. Never recolour, redraw, crop or animate them, and always place the logo on white.

## 3. Colour

All tokens are in `@theme` in `src/app/globals.css`. Tailwind's own palette is switched off there (`--color-*: initial`), so a class such as `bg-blue-500` produces nothing.

| Token | Hex | Role |
|---|---|---|
| `ink` | `#000000` | Text, rules, field borders |
| `paper` | `#ffffff` | Page background, text on purple |
| `brand` | `#450f67` | Buttons, links, names, bands, picked rows, progress, focus (13.8:1 with white, both ways) |
| `brand-bright` | `#6a1b9a` | Button hover (9.4:1 under white) |
| `wash` | `#f5effa` | Row hover, the unsaved-changes strip |
| `line` | `#cfcfcf` | Disabled buttons, light rules |
| `muted` | `#555555` | Secondary text on white (7.4:1) |
| `faint` | `#767676` | Placeholders, award titles you are not pointing at (4.5:1) |
| `alert` | `#b3121d` | Errors only |

On purple, secondary text is `paper/80`, inactive LEGACY letters `paper/55` and rules `paper/25`.

**`inked`** fills something with purple: a band, or a row with a variant such as `aria-pressed:inked`. Buttons, links, names, focus rings and selected text all read two variables, `--pen` and `--page`, and `inked` swaps them for everything inside it. It leaves the element's own pen alone, so the focus ring of a picked row stays purple against the white page.

## 4. Typography

| Role | Face | How it is loaded |
|---|---|---|
| Everything | **Archivo** variable (weight and width axes) | `next/font/google` in `layout.tsx`, with `latin`, `latin-ext` and `vietnamese` so ẹ, ọ, ṣ, ị and ụ are real letters |
| People's names and choices | **Oooh Baby** | One self-hosted file, `src/app/fonts/oooh-baby.woff` (licence beside it). Google serves it in pieces, and then ṣ falls back to another typeface |

| Utility | Use |
|---|---|
| `wide` | Headings and award titles: weight 800, width 125 %, tight tracking |
| `hand` | A person's name or choice, in the pen colour |
| `text-display`, `text-title`, `text-lead` | The three fluid sizes; body text stays 16 px |

Test any type change with a name such as "Ṣọlá Adébáyọ̀".

## 5. Layout

- One container, `wrap`: up to 82rem, centred, with fluid side padding.
- Structure comes from black rules (2 px between sections, 1 px inside lists), not boxes. One bordered box is allowed per screen for a status that needs a decision, such as "Voting is closed" on the ballot editor.
- Corners are square everywhere (`--radius-*` and `--shadow-*` are switched off).
- Tap targets are at least 44 px high. No page scrolls sideways from 320 to 1920 px.

## 6. Components

| Piece | Where | Notes |
|---|---|---|
| `.btn`, `.btn-quiet`, `.btn-small` | `globals.css` | One filled button per group; the quiet one is outlined |
| `.link`, `.label`, `.field`, `.check`, `.error` | `globals.css` | Underlined link, form label, 2 px field, checkbox, red error text |
| `.sign-here` | `globals.css` | The ruled line for a name; always paired with `hand` |
| `Navbar`, `Footer`, `StaffEmailGate` | `src/components/` | Phone menu is a native `<details>`; below 352 px "Nominate" moves into it |
| `StaffCodeStep` | `src/components/` | Second half of the email step before a vote. One field, not six boxes: it can be pasted into, read out as one, and filled in by the phone from the email |
| `AwardCitation` | Home | The "goes to" line. Saves the name to the nomination draft |
| `LegacyLetters` | Home | Six letters as tabs, with arrow, Home and End keys |
| `HoldingNotice`, `SavedNote` | `Delivery.tsx` | "Sending", "Still trying" and "You're offline"; "Saved on this device" with a way to clear |
| `CommunityForm`, `LegacyForm` | `nominate/` | One award per step with an index and a review. A skipped award is grey in the review, a half-filled one red; LEGACY nominees on one page |
| `AdminMenu` | Every admin page | Tabs in bold under the navbar; the current page has a 4 px purple underline and `aria-current`. Sign out sits at the end. On a phone the row scrolls sideways rather than wrapping |
| `NextSteps` | `/admin` | The organisers' checklist between 2 px rules: a ticked or empty square, the step, and Done, Next or To do in words, so the state never rests on colour. The next step is `inked` |
| `DayColumns`, `CountBars`, `ShareBars` | `/admin` | Plain HTML bars, no chart library. One hue, purple `#450f67`, since each chart shows one measure; a share runs on a `wash` track. Columns are at most 24 px with 2 px gaps; bar ends are square, like everything else here. Only the busiest day and today carry a number on the day chart, and a table sits under it; ranked bars carry their own number. Figures above them are `wide` at title size |
| `AwardStandings`, `NominationRecords`, `NominationInspectionDialog` | Admin | Who is leading, the searchable table, and one nomination in a native `<dialog>` |
| `BallotCategoryEditor`; `ManagerRoster`, `StaffUpload` | Admin ballot; staff list | Collapsible awards with one-click "Most nominated by staff" suggestions. The staff list shows managers; everyone else is behind a link |
| `NameLine` | `nominate/` | The ruled line a name is signed on, and a combobox once there are people to suggest: up to six, name in bold and department in grey, the highlighted one `inked`. No animation, because it changes with every letter. The cursor never leaves the line; arrow keys, Enter and Escape work, and the number found is announced |
| `AwardDeck` | `nominate/` | One award on a card, with the next two showing underneath. It follows the finger, a stamp fades in to say what letting go will do, and a copy flies off while the page moves on. **Skip** and **Nominate** below do the same without dragging |
| `Envelope` | `/mail` | A sealed letter in the brand purples, the whole of it a button. The flap lifts, the letter rises and the award writes itself. The words are not on the page until it is opened |
| `PosterMaker` | `/poster` | The form on one side and the live poster on the other; on a phone the poster comes under the form. The name is signed on the same ruled line as a nomination |
| Campaign poster | `src/lib/poster.ts` | 1080 × 1350 (4:5). The joke is the headline in black on white; below it a purple band with the name signed in white, then the award; the logo on white at the foot. With a photo, the photo fills the top in black and white and the joke sits on strips of paper across it. Words are made as big as fits and broken evenly |
| Link preview | `public/share.jpg` | 1200 × 630 and 82 KB; kept small because WhatsApp may leave out heavy ones. "Somebody in this office deserves their flowers", with "flowers" signed. Redraw it if the wording or the purple changes |
| Ready-made reasons | `CommunityForm` | Outlined buttons, `aria-pressed:inked` like the track switch. A tap adds the sentence to the box below; a second tap takes it out |
| `SignOut` | Both staff pages | "Not you? Sign out" under the person's name, and "Sharing this device? Sign out" after sending |

## 7. Motion

CSS, and the browser's own `animate()` for the three things CSS can't start by itself: a card flying off, a name being signed and a poster changing its line. There is no animation library. Nothing moves while someone types, and nobody has to wait for a movement to end.

| Name | What it does |
|---|---|
| `pen-in` | The name line is written in from the left, once, on arrival (800 ms). Also the "thank you" after sending, and the award in a letter |
| Signing | A name picked from the list writes itself on its line (650 ms). One that is typed does not |
| Cards | Thrown: 360 ms. Let go too soon: back in 320 ms. The next one comes up from the pile, and one brought back comes in from the side (320 ms) |
| Letter | Flap 420 ms, then the letter 620 ms, then the award 900 ms |
| Poster | Tilts and settles when the line is changed. Not while typing |
| `pen-tick` | A finalist's tick is drawn (320 ms) |
| `step-in` | A nomination step or LEGACY pillar settles in from the side you came from (260 ms) |
| Title roll | Award titles roll past on the home page and stop within about a second |

All of it is off under `prefers-reduced-motion: reduce`, and nothing is hidden without it.

## 8. Writing and recovery

Slow or dropped connections are normal for this audience, so the interface is designed around them:

1. **Say it is saved** next to the work, not in a pop-up.
2. **Never lose an answer.** Closing the page, a reload or a dead connection all lead back to the same answers.
3. **Never ask "did that go through?"** An unconfirmed submission keeps trying, says so, and cannot be counted twice.
4. **Point at the problem.** A blocked submit opens the award or field that needs attention and puts the cursor there.
5. **Shared computers.** "Clear and start again" sits next to every saved note, and the ballot asks for the email, and a code sent to it, before showing earlier choices.

How it works is in [03-App-Flow §4](03-App-Flow.md#4-saving-and-recovery).

## 9. Accessibility

- Every input has a real label, and errors use `role="alert"`. Status changes use `role="status"`.
- Focus is a 3 px purple outline, white inside purple bands. Radio and checkbox rows show focus on the whole row.
- Choices are shown by a tick and a filled row, never by colour alone.
- All text meets 4.5:1 (3:1 for large type). Measured on every page at 320 and 1280 px after the purple was added.
- Tables have captions and scoped headers; the dialog is native, so focus and Escape work without custom code.
- Light theme only, by design: the logo is black on white.

**Proposed:** a screen-reader pass with staff, and automated accessibility checks in CI.

## 10. References

Looked at before building. Patterns were taken, no code was copied.

- Awards as a typographic list: [Büro](https://mobbin.com/sites/sections/70c3a42f-4d7d-4142-b657-5d512360f7f5) and [Framer Awards](https://mobbin.com/sites/sections/f6c7956d-a464-4bc7-8fe8-bb87711b7215) on Mobbin
- One question per screen: [Airbnb](https://mobbin.com/screens/db54c05c-6ad4-49fb-9441-2c9b0ee32a77) and [Klaviyo](https://mobbin.com/screens/ece244bb-b561-4552-8e5c-b94fa94b7b36) on Mobbin
- A signature that writes itself: [Animated Signature](https://21st.dev/@dqnamo/components/signature) and [Handwriting Signature Footer](https://21st.dev/@kedhareswer/components/signature-pen-footer) on 21st.dev

Checked with the Hallmark design linter (no failures) and 21st.dev's design check (no errors or warnings).
