# Culture Team Portal — Reach All Hub Limited

Official web portal and peer nomination system for the **Reach All Hub Limited Culture Awards: Culture Champion ("Lead by Example")**.

Built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, and **Framer Motion**, featuring a modern, high-contrast **Crisp White, Midnight Navy & Electric Lime** design system with authentic Black African corporate photography.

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
- **Full Submission Inspector**: Interactive modal drawer displaying nomination details, LEGACY guiding-question responses, nominator identity (or anonymous flag), and submission timestamps.
- **One-Click CSV Export**: Instant download of all nomination records formatted with UTF-8 BOM encoding for seamless out-of-the-box compatibility with **Microsoft Excel** and **Google Sheets**.
- **Responsive Table Layout**: Swipeable table viewport with mobile indicator for seamless review on smartphones and tablets.

### 5. Finalist Voting (`/finalists`, `/admin/ballot`)
- The finalist ballot remains closed until an admin publishes it. Admins edit finalist categories, descriptions, names, departments, details, and optional photo URLs.
- Staff verify their company email with an OTP before viewing the live ballot and submit one choice per enabled category. PostgreSQL enforces one ballot per normalized email and category.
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
- **Celebration Effects**: [Canvas Confetti](https://www.npmjs.com/package/canvas-confetti)
- **Language**: [TypeScript 5](https://www.typescriptlang.org/)

---

## 🚀 Running Locally

### Prerequisites
- Node.js 20.9+
- npm, pnpm, or yarn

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

Copy `.env.example` to `.env.local` and configure `ADMIN_EMAILS` with the three permitted admin addresses. Admin sign-in checks only whether the entered address is on this list; it does not verify control of the email address. Staff can continue by entering an address at `@r4cglobal.org`; no email code is sent and the entered identity is not independently verified.

```bash
cp .env.example .env.local
docker compose up -d postgres
npm run db:migrate
```

For production, provide `DATABASE_URL` and the comma-separated `ADMIN_EMAILS` allowlist with the same three permitted addresses through your hosting platform or server secret manager. Never commit production credentials or database URLs. Production cookies are marked secure automatically.

The local migration command reads `.env.local`. For a deployed/self-hosted environment that already provides `DATABASE_URL`, run `npm run db:migrate:deploy` before starting the application. This applies the schema and cleanup migrations; it is safe to rerun. The legacy JSON import is optional and only runs if `data/nominations.json` exists. Demo nominations formerly bundled there are removed by migration 002 and are no longer seeded. The sample Docker password is for local development only.

Community nominations are not controlled by the finalist ballot's open/closed setting. If a submission returns a server error, verify the production PostgreSQL service and `DATABASE_URL`, then ensure migrations have been applied; that error does not mean nominations are closed.

For Docker Compose on a VM, prepare the ignored production environment file and set all required values directly on the server:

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

Staff enter a six-digit code sent to their `@r4cglobal.org` email. Codes expire after 10 minutes, allow at most five attempts, and can be requested once per minute and at most three times per hour per email and voting purpose. A successful verification creates an HttpOnly, database-backed session that expires after four hours. The same verified email must be used for the subsequent nomination or finalist ballot.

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

## 📁 Project Structure

```
Culture-Team-Web/
├── data/
│   └── nominations.json             # Legacy submissions imported during database migration
├── db/
│   └── migrations/                  # PostgreSQL schema
├── public/
│   ├── images/                      # Authentic Black African corporate imagery
│   │   ├── hero-african-team.jpg    # Hero presentation photo
│   │   ├── legacy-l-lead.jpg        # L - Lead by Example
│   │   ├── legacy-e-equip.jpg       # E - Equip Others
│   │   ├── legacy-g-guide.jpg       # G - Guide with Integrity
│   │   ├── legacy-a-activate.jpg    # A - Activate Potential
│   │   ├── legacy-c-coach.jpg       # C - Coach with Empathy
│   │   ├── legacy-y-yield.jpg       # Y - Yield Results
│   │   └── ...                      # Additional value and culture graphics
│   ├── logo-official.png            # High-res official Reach All Hub logo
│   └── logo-transparent.png         # Transparent logo variant
├── src/
│   ├── app/
│   │   ├── layout.tsx               # Root layout with metadata and fonts
│   │   ├── globals.css              # Global styles, Tailwind v4 tokens & smooth scrolling
│   │   ├── page.tsx                 # Interactive landing page with L-E-G-A-C-Y showcase
│   │   ├── about/
│   │   │   └── page.tsx             # Culture Charter, SOP timeline, and rewards
│   │   ├── nominate/
│   │   │   └── page.tsx             # Awards overview
│   │   ├── admin/
│   │   │   ├── page.tsx             # Server-authenticated collation, leaderboard & CSV export
│   │   │   └── ballot/page.tsx      # Finalist and manager roster administration
│   │   ├── voting/
│   │   │   └── page.tsx             # Email-OTP-gated staff nominations
│   │   ├── finalists/
│   │   │   └── page.tsx             # Published finalist ballot
│   │   └── api/
│   │       └── nominations/
│   │           ├── route.ts         # REST handler for submissions and stats tally
│   │           └── export/
│   │               └── route.ts     # Endpoint generating Excel/Sheets-compatible CSV
│   ├── components/
│   │   ├── Navbar.tsx               # Sticky header with logo and spring scroll progress bar
│   │   ├── Footer.tsx               # Footer with social links, sitemap, and copyright
│   │   └── motion/
│   │       ├── ScatteredChampionBg.tsx # Interactive draggable constellation letters & SVG
│   │       ├── LegacyShowcase.tsx   # Interactive 6-letter leadership card showcase
│   │       ├── HeroVisual.tsx       # Kinetic hero imagery lockup
│   │       ├── ValuesBento.tsx      # Cultural tenets bento grid
│   │       └── TiltCard.tsx         # 3D interactive tilt cards
│   └── lib/
│       ├── types.ts                 # TypeScript types for questions, submissions & stats
│       └── dataStore.ts             # Legacy JSON helpers (not used by the live API)
├── package.json                     # Dependencies, scripts, and package metadata
├── tsconfig.json                    # TypeScript compiler configuration
└── README.md                        # Project documentation
```

---

## 🔒 Security & Data Privacy

- **Nominator identity**: New nominations record the submitter's name and entered work email.
- **Admin Authentication**: Nomination, roster, ballot configuration, and export APIs require a server-validated admin session and allowlisted email.
- **Staff email domain gate**: Nomination and finalist forms require an address at `@r4cglobal.org`. Because no verification code is sent, the address is not proven to belong to the person entering it; duplicate-vote limits apply to the supplied address.
- **Sanitized Export**: Form exports strip insecure characters and include UTF-8 BOM encoding to protect spreadsheet formulas and ensure universal character compatibility.

---

## 👥 Culture Team & Leadership

Developed for the **Reach All Hub Limited Culture Team**.

For technical inquiries or culture initiative suggestions, reach out to the **Culture Team Committee**.
