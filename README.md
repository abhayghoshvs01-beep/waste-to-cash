# Waste to Cash — Interactive Demo Website

> **Tagline:** *Turn Your Recyclable Waste into Real Value.*

**Waste to Cash** is an academic and product demonstration web application where users can browse recyclable material rates in Indian Rupees (`₹/kg`), calculate estimated payouts, simulate doorstep pickup bookings, track 7-stage pickup timelines, adjust verified sample weights in an Agent simulation, and manage rates/payouts in an Admin console.

**Disclaimer:** This is a college project demonstration only. No real payments, SMS messages, external databases, or physical waste collections occur. All data persists locally in your browser's `localStorage`.

---

## Key Features

- **Homepage (`/`)**: Hero overview, live demonstration statistics, embedded Waste-to-Cash calculator, how-it-works flow, popular material cards, impact charts, and FAQ.
- **Material Prices (`/prices`)**: 14 seeded recyclable materials across Plastics, Paper, Metals, and Glass with category filters, search, sorting, inline admin rate editing, and reset-to-default.
- **Sell Waste & Calculator (`/sell`)**: Multi-material earnings calculator (`quantity × rate`) with input validation and a validated Pickup Booking Simulation form that generates a unique Booking ID (`WTC-2026-XXX`).
- **Track Pickup (`/track`)**: Booking ID lookup and 7-stage visual timeline (`Booking Requested` → `Demo Payout Completed`) with stage-advancement and reset controls.
- **Customer Dashboard (`/dashboard`)**: Sidebar navigation (`Overview`, `Book Pickup`, `My Pickups`, `Rewards History`, `Profile`), simulated wallet ledger, and booking cancellation.
- **Collection Agent View (`/agent`)**: Inspect assigned demo bookings, enter verified sample weights, and view estimated vs. verified reward differences.
- **Admin Console (`/admin`)**: Demo role switcher (`Customer | Agent | Admin`), rate management, agent assignment, status advancement, simulated payouts, and full demo data reset.
- **About Us & Impact (`/about`)**: Circular recycling journey and demo-labeled collection charts.

---

## Local Setup

Requirements: Node.js 18+ and npm. No environment variables or API keys are required.

```bash
# 1. Install dependencies
npm install

# 2. Start the development server (runs on http://localhost:3000)
npm run dev

# 3. Type-check and build for production
npm run lint
npm run build
```

---

## Deploying to Vercel (Hobby Plan)

This project includes a `vercel.json` rewrite configuration so all client routes (`/prices`, `/sell`, `/track`, `/dashboard`, `/agent`, `/admin`, `/about`) resolve cleanly on Vercel.

1. Push this repository to GitHub, GitLab, or Bitbucket.
2. Go to [vercel.com/new](https://vercel.com/new) and import the repository.
3. Keep the default Vite framework settings:
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Leave Environment Variables empty (none are required).
5. Click **Deploy**.
