# ABU MANSI CUP — دورة قرية أبو منسي لكرة القدم

A complete, modern, responsive football tournament platform for **Abu Mansi Village Football Tournament**, built with **React**, **TypeScript**, **Tailwind CSS**, **Recharts**, **Framer Motion**, and a persistent **Express REST API** (with ready-to-use **Supabase** schema).

## ✨ Key Features
- **Premium Sports Identity**: Black, charcoal & neon green (`#39FF14`) theme with glassmorphism cards, bold sports typography (`Barlow Condensed` + `Cairo`), custom vector tournament & team crests, and bespoke night-stadium photography.
- **Full Bilingual Support (EN / AR)**: Instant language switching with complete **Arabic RTL** layout support and dark/light theme toggle.
- **Homepage**: Full-bleed stadium hero, live ticking countdown to Final Night, featured upcoming/live match card, tournament overview counters, Group A mini-table, live news ticker, top scorers jersey-number strip, and trophy showcase.
- **Teams & Profiles**: All participating teams with colors, logos, captains, coaches, group filters, and dedicated team profile pages with rosters & fixtures.
- **Match Center**: Filterable by stage (`Group`, `R16`, `QF`, `SF`, `Final`) and status (`Live`, `Upcoming`, `Completed`), grouped by matchday, with rich match detail modal & goal scorer timeline.
- **Auto-Calculated Standings**: Group tables (`P`, `W`, `D`, `L`, `GF`, `GA`, `GD`, `PTS`, and `Form`) automatically recalculate the instant a score changes.
- **Visual Knockout Bracket**: Quarter-Finals → Semi-Finals → Final (plus automatic Round of 16 section when R16 matches exist), highlighting qualified teams & winners.
- **Players & Statistics**: Interactive **Recharts Radar Chart** player spotlight plus leaderboards for Top Scorers, Best Goalkeeper, MVP Race, and Most Assists.
- **News & Media Center**: Match reports, official announcements, news reader modal, photo gallery lightbox, and video highlights.
- **Secure Admin Dashboard (`/admin`)**:
  - Protected with scrypt password hashing + HMAC-SHA256 signed JWT tokens.
  - Manage **Matches & Live Scores**, **Goal Scorer Events**, **Teams** (with real logo upload), **Players** (with photo upload & stats), **News & Gallery**, **Notifications & Sponsors**, and **Tournament Settings**.
  - Default demo credentials: **`admin` / `abumansi2026`** (change via environment variables in production).

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Run development (API on :3001 + Vite dev server on :5173)
npm run dev

# Or build & serve production single-server mode on :3001
npm run build
npm start
```

Open **`http://localhost:3001`** (production) or **`http://localhost:5173`** (dev).

## 🗄️ Persistence & Supabase
Out of the box, the Express API persists all tournament data atomically to `data/db.json` and stores uploaded team logos/photos in `server/uploads/`. If deployed statically without the API server, the frontend gracefully falls back to `localStorage`.

To connect to **Supabase**:
1. Run `supabase/schema.sql` inside your Supabase SQL Editor.
2. Copy `.env.example` to `.env` and fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
