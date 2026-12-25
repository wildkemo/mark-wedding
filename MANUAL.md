# How to Run

## Local

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create `.dev.vars` from the example and set your values (`ADMIN_PASSWORD` is required to log in to `/admin`):
   ```bash
   cp .dev.vars.example .dev.vars
   ```

3. Apply local D1 database migrations:
   ```bash
   npm run db:migrate:local
   ```

4. Start the dev server:
   ```bash
   npm run dev
   ```

5. Open `http://localhost:8787/admin`.

## Production (Cloudflare Workers)

1. Log in to Cloudflare and create the D1 database:
   ```bash
   npx wrangler login
   npx wrangler d1 create wedding-invitations-db
   ```
   Replace `REPLACE_WITH_YOUR_D1_DATABASE_ID` in `wrangler.jsonc` with the printed `database_id`.

2. Apply remote D1 migrations:
   ```bash
   npm run db:migrate:remote
   ```

3. Set secrets:
   ```bash
   npx wrangler secret put ADMIN_PASSWORD
   npx wrangler secret put SESSION_SECRET
   ```

4. Deploy:
   ```bash
   npm run deploy
   ```
