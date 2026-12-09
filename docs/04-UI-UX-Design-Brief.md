# 04 · UI/UX Design Brief

**Product:** Culture Team Portal — Reach All Hub Limited End-of-Year Awards
**Verified against:** `main` @ `a3975d6`, 2026-12-09
**Companion docs:** [01-PRD](01-PRD.md) · [02-TRD](02-TRD.md) · [03-App-Flow](03-App-Flow.md) · [05-Backend-Schema](05-Backend-Schema.md) · [06-Implementation-Plan](06-Implementation-Plan.md)

> This brief records the design system **as implemented**. Recommendations are marked **Proposed**.

---

## 1. Design direction

**"Crisp White, Midnight Navy and Electric Lime."** An editorial, high-contrast corporate look: white and near-white canvases, deep navy blocks for emphasis, a single electric-lime accent for calls to action and badges, serif display type against a modern sans, and full-bleed photography of Black African corporate teams. Motion is confident but short, and used for entrance, depth and feedback rather than decoration.

Tone of voice in copy: warm, formal-leaning, "Celebrate leadership. Celebrate community." Eyebrow labels are uppercase and widely tracked; headings are serif; body text is quiet slate grey.

## 2. Colour

### 2.1 Tokens declared in `src/app/globals.css` (`@theme`)

| Token | Hex | Role |
|---|---|---|
| `--color-navy-950` | `#050B12` | Deepest background (declared, lightly used) |
| `--color-navy-900` | `#091420` | **Ink and brand navy.** Headings, primary buttons, dark sections, footer, scrollbar thumb |
| `--color-navy-800` | `#122238` | Gradient end, hover on primary buttons, dark dropdown surface |
| `--color-navy-700` | `#1E2D42` | Borders on dark surfaces, gradient mid, scrollbar hover |
| `--color-navy-600` | `#2C3E55` | Declared, unused |
| `--color-lime-500` | `#D2F844` | **Accent.** Primary CTA fill, badges, focus rings, progress-bar end, icon highlights on navy |
| `--color-lime-400` / `-300` | `#DEFA66` / `#E7FC8C` | Declared, unused (hover uses literal `#C2E834`) |
| `--color-slate-50` | `#F8FAFC` | **Canvas.** `<body>` background and most page backgrounds |
| `--color-slate-100` | `#F1F5F9` | Scrollbar track, segmented control background, muted chips |
| `--color-slate-200` | `#E2E8F0` | **Default border** on cards, inputs, dividers |
| `--color-slate-300` | `#CBD5E1` | Input borders |
| `--color-slate-400` | `#94A3B8` | Icons in inputs, footer text |
| `--color-slate-500` | `#64748B` | Eyebrow labels, helper text |
| `--color-slate-600` | `#475569` | Body copy on light surfaces |
| `--color-slate-700..900` | `#334155` → `#0F172A` | Darker text, rarely used |

### 2.2 Semantic colours taken from Tailwind defaults

| Meaning | Classes used |
|---|---|
| Success | `emerald-50` bg, `emerald-200` border, `emerald-700/800/900/950` text; `emerald-600` check icon |
| Error | `rose-50` bg, `rose-200` border, `rose-600/700` text; destructive buttons `bg-rose-700` |
| Warning | `amber-50` bg, `amber-200` border, `amber-900` text (draft-storage notice) |
| Overlay | `bg-black/60` + `backdrop-blur-xs` behind the admin modal |

### 2.3 How colour is applied in practice

Most components use **literal hex arbitrary values** (`bg-[#091420]`, `text-[#D2F844]`, `bg-[#F8FAFC]`) rather than the `@theme` tokens, so `bg-navy-900` and `bg-[#091420]` both exist and mean the same thing. **Proposed:** migrate to token classes (`bg-navy-900`, `text-lime-500`, `bg-slate-50`) so a palette change is one edit.

Contrast notes: navy on white and white on navy are far above AA. Lime is only ever used as a **background** with navy text, or as **icon/eyebrow text on navy**, both of which pass. Lime text on white does not appear and should stay that way.

## 3. Typography

| Role | Face | Loaded as | Typical classes |
|---|---|---|---|
| Body and UI | **Plus Jakarta Sans** (Google, latin) | `--font-sans` via `next/font` | `font-sans text-sm text-slate-600 leading-relaxed` |
| Display and headings | **Cormorant Garamond** 500/600/700 | `--font-serif` via `next/font` | `font-serif font-bold text-[#091420]` |
| Numerals and step tags | System monospace | `font-mono` | `font-mono text-[10px] font-bold` on lime chips |

Scale in use:

- Hero `h1`: `text-3xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-serif font-black tracking-[-0.03em]`
- Page `h1`: `text-3xl sm:text-5xl font-serif font-bold`
- Section `h2`: `text-xl` to `text-4xl font-serif font-bold`
- Eyebrow: `text-xs uppercase tracking-[0.24em] font-bold text-slate-500` (lime on navy sections)
- Body: `text-sm` or `text-base`, `text-slate-600`; dense admin tables use `text-xs`
- Italic serif accents (`font-serif italic font-light`) for editorial lockups such as "Celebrating"

## 4. Layout conventions

| Convention | Value |
|---|---|
| Content widths | `max-w-7xl` navbar, footer, admin dashboard · `max-w-6xl` ballot editor, About grids · `max-w-5xl` forms, landing purpose section · `max-w-4xl` hero copy, About accordion · `max-w-2xl` / `max-w-xl` gates and status cards |
| Horizontal padding | `px-4 sm:px-6 lg:px-8` (navbar tightens to `px-3` on mobile) |
| Vertical rhythm | Sections `py-8` to `py-24` stepping up with breakpoint |
| Cards | `bg-white border border-slate-200 rounded-2xl` (`rounded-3xl` for large panels) with `shadow-sm` or `shadow-2xs`; hover `shadow-md` |
| Form shell | White `rounded-3xl` card with a **1.5px lime top bar** (`h-1.5 bg-[#D2F844]`), inner padding `p-5 sm:p-8 md:p-10` |
| Dark emphasis block | `bg-[#091420] text-white rounded-2xl/3xl` with a lime eyebrow and `text-slate-300` body |
| Grids | 2-up on mobile for compact About cards, 1→2→3 columns for category and leaderboard grids, 1→2→4 for admin stat cards |
| Sticky header | `sticky top-0 z-50`, `bg-white/95 backdrop-blur-md`, `min-h-16 sm:min-h-20`; `scroll-padding-top: 5.5rem` on `html` so anchors clear it |
| Radius scale | `rounded-lg` chips · `rounded-xl` inputs and buttons · `rounded-2xl` cards · `rounded-3xl` panels · `rounded-full` pills and nav links |

## 5. Component inventory

### 5.1 Shared components (`src/components/`)

| Component | Behaviour |
|---|---|
| `Navbar` | Logo + "Culture Team Portal", pill links (Home, About, Vote), lime CTA "End-of-Year Awards", native `<details>` mobile menu with five links, and a 2.5px spring-driven scroll progress bar (`useScroll` + `useSpring`, stiffness 120, damping 30) in a navy→lime gradient |
| `Footer` | Navy band with logo on a white chip, three links, copyright, "Empowering culture through observable action" |
| `Dropdown` | Fully custom listbox: `aria-haspopup`, `aria-expanded`, `aria-controls`, `role="listbox"/"option"`, `aria-selected`; keyboard Arrow/Home/End/Enter/Space/Escape and type-ahead; closes on outside pointer or focus; `dark` variant for navy surfaces |
| `StaffEmailGate` | White card with shield icon, single email input (`sr-only` label), "Continue" button, inline `role="alert"` error |

### 5.2 Motion components (`src/components/motion/`)

| Component | Used by | What it does |
|---|---|---|
| `LegacyShowcase` | `/` | Full-screen six-pillar showcase with per-letter photography, `whileInView` reveals, `layoutId` shared-element transitions, scroll parallax, spring 350/30 |
| `WordRotator` | `/` | Cycles six words (Integrity, Leadership, Accountability, Empathy, Can-Do Spirit, Consistency) with `AnimatePresence` |
| `ScatteredChampionBg` | `/nominate` | Draggable "CHAMPION" letters with `drag`, `whileHover`, `whileTap`, spring 350/22, and a constellation line |

`TiltCard`, `ValuesBento`, `CitationStack`, `HeroVisual` and `ProcessDraw` were unused and were deleted on 2026-12-09 (branch `chore/hardening`).

### 5.3 Primitive patterns (no shared component yet)

| Pattern | Classes |
|---|---|
| Primary button | `inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#091420] text-white text-sm font-bold`, hover `bg-[#122238]`, lime arrow icon, `disabled:opacity-60` |
| Accent button | `bg-[#D2F844] hover:bg-[#C2E834] text-[#091420] font-bold rounded-xl`, lift `hover:-translate-y-0.5`, optional lime glow shadow |
| Secondary button | `border border-slate-200/300 bg-white text-[#091420] font-semibold rounded-xl`, hover border navy |
| Destructive | `bg-rose-700 text-white` (close voting) or `text-rose-700` text buttons |
| Input / textarea | `w-full px-4 py-3 rounded-xl border border-slate-300 text-sm`, focus `ring-2 ring-[#091420]` on admin inputs |
| Segmented control | `grid grid-cols-2 p-1.5 rounded-2xl bg-slate-100 border`, active segment `bg-[#091420] text-white` |
| Selectable tile | Pillars and finalists: `rounded-xl/2xl border`, selected `bg-[#091420] border-[#091420] text-white`, finalists carry `aria-pressed` |
| Pill / badge | `rounded-full px-2.5 py-0.5 text-xs font-bold`, white-on-border or `bg-[#091420] text-[#D2F844]` |
| Stat card | `p-6 rounded-2xl bg-white border` with uppercase label, icon, serif `text-3xl` value, helper line |
| Modal (`NominationInspectionDialog`) | `fixed inset-0 bg-black/60 backdrop-blur-xs`, panel `rounded-3xl max-w-3xl max-h-[92vh]` with `role="dialog"`, `aria-modal`, `aria-labelledby`/`aria-describedby`; gradient navy header, light body listing metadata, pillars, reason and the 12 numbered LEGACY responses; footer Close button. Focus is trapped, Escape and backdrop click close, focus returns to the opener |
| Accordion | Native `<details>/<summary>` with rotating chevron (`group-open:rotate-180`) |

**Proposed:** extract Button, Input, Card and Banner primitives so the hex literals and padding live in one place.

## 6. Motion system

| Purpose | Implementation |
|---|---|
| Entrance | `initial={{ y: 18–36 }}` (sometimes `scale: 0.985`) → `opacity: 1, y: 0`, `duration 0.65–0.7`, easing `[0.16, 1, 0.3, 1]` (expo-out), staggered `delay` 0.08 / 0.18 / 0.28 for card rows |
| Scroll reveal | `whileInView` with `viewport={{ once: true, margin: "-60px" }}` |
| Depth | Hero image parallax `useTransform(scrollY, [0, 700], ["0%", "16%"])` on a `scale-105` wrapper |
| Progress | Navbar reading bar: `useSpring(scrollYProgress, { stiffness: 120, damping: 30 })` |
| Hover | Cards lift `y: -5` over 0.25 s; CTAs `-translate-y-0.5`; images `group-hover:scale-105` over 700 ms |
| Play | Draggable letters on `/nominate`; shared-element `layoutId` in the LEGACY showcase |
| Reduced motion | `globals.css` zeroes all CSS animation and transition durations under `prefers-reduced-motion: reduce` and disables smooth scrolling; `/voting` checks the media query before `scrollIntoView`. Framer Motion animations do **not** check `useReducedMotion`, so JS-driven motion still plays. **Proposed:** wrap the app in `MotionConfig reducedMotion="user"` |

Rule of thumb already followed in the code: one entrance per block, hover feedback on anything clickable, no looping decoration except the word rotator.

## 7. Accessibility

**Present**

- `sr-only` labels on the email gate and mobile menu toggle; `aria-hidden` on decorative icons (13 uses).
- `role="alert"` on error text, `role="status"` on the draft-restore message, `aria-live="polite"` on the finalist lock card.
- `aria-pressed` on finalist choice tiles; complete listbox semantics on `Dropdown`.
- `focus-visible:ring-2 focus-visible:ring-[#D2F844] focus-visible:ring-offset-2` on the newer buttons and links (12 uses).
- Native `<details>` for the mobile menu and About accordions, so they work without JavaScript.
- `lang="en"`, semantic `<header>`, `<main>`, `<footer>`, `<section>`, `<article>`, `<table>` with `<thead>`.

**Gaps (Proposed fixes)**

1. On `/voting`, the nominee name, department, clique, reason and nominator inputs have `<label>` elements without `htmlFor`, and the nominator fields rely on placeholders as labels. Add `id`/`htmlFor` pairs.
2. The admin sign-in labels are likewise unassociated.
3. Leaderboard cards on `/admin` are clickable `<div>`s with no keyboard access or role. Make them `<button>`s.
4. ~~The inspection modal has no `role="dialog"`, `aria-modal`, focus trap or Escape handling.~~ Resolved 2026-12-09 by `NominationInspectionDialog`.
5. Older buttons use `focus:outline-none` with a ring only on some; audit all interactive elements for a visible focus state.
6. The submissions table has no `<caption>` and header cells lack `scope`.
7. Light theme only. There is no dark mode and no `color-scheme` declaration; the design does not need one, but say so in the metadata.

## 8. Responsiveness

- Breakpoints follow Tailwind defaults (`sm` 640, `md` 768, `lg` 1024, `xl` 1280).
- Navbar collapses to a `<details>` menu below `md`; brand text shortens to "Culture Portal" below `sm`.
- Hero uses `min-h-[calc(100svh-4rem)]` so mobile browser chrome does not cause overflow.
- Admin table scrolls horizontally inside `overflow-x-auto` with a mobile hint bar; row count shown.
- Forms stack to one column below `sm`; the ballot editor's roster form goes 1→2→5 columns.
- Inputs use `text-base sm:text-sm` on admin pages to avoid iOS zoom-on-focus.

## 9. Imagery and brand assets

| Asset | Use |
|---|---|
| `/logo-official.png` | Navbar and footer (on a white chip in the footer) |
| `/logo.png` | Favicon via `metadata.icons` |
| `/images/hero-african-team.jpg` | Hero background (both CSS `background-image` and an `<Image fill unoptimized>`) with a 55% navy scrim and vertical gradient |
| `/images/legacy-{l,e,g,a,c,y}-*.jpg` | One photograph per LEGACY pillar in the showcase |
| `/images/team-recognition-celebration.jpg`, `culture-champion-spotlight.jpg`, `culture-values-excellence.jpg`, `legacy-mentorship.jpg` | Feature and CTA backgrounds |

All `<Image>` uses are `unoptimized`, so files are served as committed. **Proposed:** drop `unoptimized` or pre-compress the JPEGs; the hero alone is the largest payload on the site.

## 10. State design per screen

See [03-App-Flow §5](03-App-Flow.md#5-error-and-edge-states-by-screen) for the full matrix. Visual rules:

- Success: emerald banner with `CheckCircle2`, title + one-line body.
- Error: rose box, `text-xs` or `text-sm`, server message verbatim.
- Locked or empty: centered white card, grey icon chip, uppercase eyebrow, serif heading, one-line explanation, optional retry button.
- Loading: plain centered text ("Restoring your nomination draft...", "Checking admin access...", "Loading submissions..."); buttons switch label to "...ing" and `disabled:opacity-60`.

## 11. Toolchain alignment

- **Animation:** Framer Motion 14 is the only motion library; keep it that way (no GSAP or Anime.js alongside).
- **Components:** no shadcn/ui or Radix; everything is hand-rolled Tailwind. Introducing shadcn would be a deliberate decision, not a drop-in, because the current primitives are inline classes.
- **Tokens:** Tailwind v4 `@theme` tokens exist and should become the single source for colour (see §2.3).
- **Research references:** none recorded. If the portal is redesigned, capture reference screens here before building.
