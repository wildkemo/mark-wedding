# Digital Wedding Invitations Website

A full-stack, **$0/month — zero credit card required** digital wedding invitation platform running on **Cloudflare Workers + Cloudflare D1 (SQLite)**.

## Features
- **Full-Screen 3D Physical Envelope & Wax-Seal Opening** (6 envelope designs, 6 wax seals, 1:1 unstretched mobile & desktop proportions)
- **Themed Calendar Box + Confirm Attendance Modal** (6 distinct calendar layouts + live countdown above)
- **Embedded Interactive Google Maps Location Windows** with guaranteed red pin (zero API key required)
- **Multi-Wedding & Personalized Guest Links**:
  - General wedding link: `/w/<slug>`
  - Personalized guest link: `/w/<slug>?g=<token>` (greets guest on envelope, pre-fills attendance form, enforces seat cap)
  - Couple read-only stats dashboard: `/r/<coupleToken>`
  - Private splash page at `/`
- **18 Curated Luxury Palettes**, 19 Latin & Arabic Wedding Fonts, RTL Arabic support, 6 Card Shapes, 6 Ornament Themes, and full Couple Profile Picture customization
- **Single-Admin Studio (`/admin`)** with live phone/wide preview, visual schedule builder, auto-compressed image & MP3 uploads stored directly in D1 (5 GB free, no R2 or credit card needed!)

---

## Local Development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Apply local D1 database migrations:
   ```bash
   npm run db:migrate:local
   ```
3. Copy `.dev.vars.example` to `.dev.vars` (or keep local default password `admin123`).
4. Start the local dev server:
   ```bash
   npm run dev
   ```
5. Open `http://localhost:8787/admin`.

---

## Deploy to Cloudflare ($0/month, No Credit Card Required)

1. Sign up for a free Cloudflare account at https://dash.cloudflare.com/sign-up (no card needed).
2. Log in from your terminal and create your free D1 database:
   ```bash
   npx wrangler login
   npx wrangler d1 create wedding-invitations-db
   ```
   Copy the `database_id` printed in the terminal and replace `REPLACE_WITH_YOUR_D1_DATABASE_ID` in `wrangler.jsonc`.
3. Apply the migrations to your live D1 database:
   ```bash
   npm run db:migrate:remote
   ```
4. Set your admin password & session secret:
   ```bash
   npx wrangler secret put ADMIN_PASSWORD
   npx wrangler secret put SESSION_SECRET
   ```
5. Deploy!
   ```bash
   npm run deploy
   ```
   *(Or push `wrangler.jsonc` to GitHub and connect your repo in Cloudflare Dashboard → Workers & Pages → Create → Import a repository for automatic deploys on every `git push`!)*
