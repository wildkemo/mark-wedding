# Digital Wedding Invitations Website

A full-stack, **$0/month** digital wedding invitation platform running on **Cloudflare Workers + D1 (SQLite) + R2 (Media Storage)**.

## Features
- **Luxury Envelope & Wax-Seal Reveal** with floral accents, couple monogram, and smooth opening animation
- **Multi-Wedding & Personalized Guest Links**:
  - General wedding link: `/w/<slug>`
  - Personalized guest link: `/w/<slug>?g=<token>` (greets guest by name, pre-fills RSVP, optional seat cap)
  - Couple read-only stats dashboard: `/r/<coupleToken>` (live RSVPs, headcounts, CSV export, wishes)
  - Private splash page at `/`
- **WhatsApp Rich Link Previews**: Server-side rendered Open Graph (`og:title`, `og:description`, `og:image`)
- **Multi-Event Cards**: Ceremony, Reception, etc., each with its own date/time, venue, Google Maps, and Add to Calendar buttons
- **Built-in Online RSVP & Guest Wishes Wall** + optional WhatsApp contact button
- **English & Arabic (RTL)** support with Latin & Arabic Google Fonts
- **Single-Admin Dashboard (`/admin`)**: Password-protected split-screen live preview editor, R2 media uploads (background photo, couple portrait, MP3 music), guest list manager with one-click WhatsApp share, RSVP CSV export, and wishes moderation

---

## Local Development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Apply the local D1 database migration:
   ```bash
   npm run db:migrate:local
   ```
3. Copy `.dev.vars.example` to `.dev.vars` (already created for local testing with password `admin123`).
4. Start the local dev server:
   ```bash
   npm run dev
   ```
5. Open `http://localhost:8787/admin` and sign in with your password from `.dev.vars`.

---

## Deploy to Cloudflare ($0/month)

1. Log in to your free Cloudflare account:
   ```bash
   npx wrangler login
   ```
2. Create the D1 database:
   ```bash
   npx wrangler d1 create wedding-invitations-db
   ```
   Copy the `database_id` printed in the terminal and paste it into `wrangler.jsonc` replacing `REPLACE_WITH_YOUR_D1_DATABASE_ID`.
3. Create the R2 media bucket (enable R2 free tier in Cloudflare Dashboard first — 10 GB free):
   ```bash
   npx wrangler r2 bucket create wedding-invitations-media
   ```
4. Apply the database migration to production D1:
   ```bash
   npm run db:migrate:remote
   ```
5. Set your single-admin password and session secret:
   ```bash
   npx wrangler secret put ADMIN_PASSWORD
   npx wrangler secret put SESSION_SECRET
   ```
6. Deploy!
   ```bash
   npm run deploy
   ```

Your site will be live at `https://wedding-invitations.<your-subdomain>.workers.dev` (and you can attach a custom domain anytime in Cloudflare Dashboard → Workers & Pages → Custom Domains).
