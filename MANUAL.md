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

5. Open `http://localhost:5173/admin` (or the URL printed in your terminal).

## Production (Cloudflare Workers)

1. Log in to Cloudflare and create the D1 database:
   ```bash
   npx cf auth login
   npx cf d1 create --name wedding-invitations-db
   ```
   Replace every occurrence of the placeholder ID `11111111-1111-4111-8111-111111111111` in `cloudflare.config.ts` and `package.json` (`db:migrate:local` and `db:migrate:remote`) with the printed database ID.

2. Apply remote D1 migrations:
   ```bash
   npm run db:migrate:remote
   ```

3. Set secrets:
   ```bash
   npx cf workers secrets update ADMIN_PASSWORD --worker wedding-invitations
   npx cf workers secrets update SESSION_SECRET --worker wedding-invitations
   ```

4. Deploy:
   ```bash
   npm run deploy
   ```
