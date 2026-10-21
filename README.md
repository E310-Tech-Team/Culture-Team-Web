# Culture Team Web — Reach All Hub Limited

Official web portal and nomination system for the **Reach All Hub Limited Culture Awards 2026: Culture Champion ("Lead by Example")**.

Built with **Next.js (App Router)**, **TypeScript**, and **Tailwind CSS** featuring a **Warm Off-White & Burgundy Red** color theme.

---

## 🌟 Key Features

1. **Interactive Landing Page (`/`)**
   - High-impact hero section showcasing the "Culture Champion: Lead by Example" initiative.
   - 3-Phase roadmap: **Nominations Open** &rarr; **Culture Team Collation** &rarr; **Final Voting**.
   - The 7 Cultural Pillars of Reach All Hub.
   - Clear calls-to-action leading staff to the nomination form.

2. **13-Question Nomination Form (`/nominate`)**
   - Implements all 13 official culture questions from the Culture Team brief:
     1. *Who are you nominating?*
     2. *What makes this person a good example to others in the office?*
     3. *How has this person demonstrated integrity in the workplace?*
     4. *How has this person demonstrated consistency?*
     5. *How has this person demonstrated a strong work ethic?*
     6. *How has this person handled pressure or difficult situations?*
     7. *How has this person demonstrated ownership and accountability?*
     8. *How has this person helped others grow or do better?*
     9. *How has this person shown respect and consideration for others?*
     10. *How has this person demonstrated initiative?*
     11. *What specific action or moment from this month stands out to you as evidence of their leadership?*
     12. *If everyone in the office behaved like this person, what positive impact would it have on the workplace?*
     13. *Why do you believe this person deserves to be considered for Culture Champion: Lead by Example?*
   - Organized into 4 bite-sized sections with progress tracker.
   - **Autosave to `localStorage`** so team members don't lose answers if interrupted.
   - Support for either disclosed or anonymous nominations.
   - Confetti celebration upon submission.

3. **Culture Team Backend & Collation Portal (`/admin`)**
   - Passcode-protected access for Culture Team members (`culture2026`).
   - **Candidate Leaderboard & Tally**: Automatically counts nominations per person to prepare the shortlist for voting.
   - **Full Submissions Inspection Modal**: Detailed view displaying all 13 answers for any colleague.
   - **One-Click Export**: Download as **CSV** formatted with UTF-8 BOM for direct compatibility with **Microsoft Excel** and **Google Sheets**.

4. **Voting Portal (`/voting`)**
   - Pre-configured placeholder ready to be unlocked for Phase 2 when the shortlist is locked.

---

## 🎨 Color Theme & Design Tokens

- **Primary Burgundy**: `#6B1426` & Deep Burgundy `#4E0B18`
- **Soft Burgundy Highlights**: `#F6E6E9` & `#851C32`
- **Warm Off-White / Alabaster**: `#FAF7F2` & `#FDFAF6`
- **Accent Champagne / Gold**: `#DFB743`
- **Typography**: Editorial serif headings with modern, clean sans-serif UI typography.
- **Brand Assets**: Circular badge and transparent variants extracted directly from the Reach All Hub Limited logo.

---

## 🚀 Running Locally

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Open in browser:
# http://localhost:3000
```

---

## 📁 Project Structure

```
Culture-Team-Web/
├── data/
│   └── nominations.json      # Persistent local storage for form citations
├── public/
│   ├── logo.png              # Reach All Hub circular logo badge
│   └── logo-transparent.png  # Transparent logo variant
├── src/
│   ├── app/
│   │   ├── page.tsx          # Landing page
│   │   ├── nominate/page.tsx # 13-question nomination form
│   │   ├── admin/page.tsx    # Culture Team collation & export portal
│   │   ├── voting/page.tsx   # Phase 2 voting portal
│   │   ├── api/nominations/  # REST endpoints for submissions & CSV export
│   │   ├── globals.css       # Off-white & Burgundy CSS variables
│   │   └── layout.tsx        # Root layout with fonts & metadata
│   ├── components/
│   │   ├── Navbar.tsx        # Responsive header with Reach All Hub logo
│   │   └── Footer.tsx        # Footer with links and branding
│   └── lib/
│       ├── types.ts          # Question configuration and submission types
│       └── dataStore.ts      # Data management, tallying & stats engine
```
