---
name: verify
description: Boots the Link Flame storefront with `next dev` against a throwaway seeded Postgres and checks /api/health reports the database up and /api/products returns the seeded catalogue.
---

# Verify Link Flame

Needs Node 24 / npm 11 and Docker. Never point this at Neon: step 2 pushes the schema and seeds.

1. Install: `npm ci` (under an older npm it installs nothing; `npx -y npm@11 ci` works).

2. Throwaway Postgres, schema and seed. The exports win over any `.env`:

   ```bash
   docker run --rm -d --name linkflame-verify -p 55432:5432 -e POSTGRES_USER=linkflame \
     -e POSTGRES_PASSWORD=linkflame -e POSTGRES_DB=linkflame_test postgres:16-alpine
   export DATABASE_URL=postgresql://linkflame:linkflame@127.0.0.1:55432/linkflame_test
   export DIRECT_URL=$DATABASE_URL NEXTAUTH_URL=http://localhost:3000
   export NEXTAUTH_SECRET=$(openssl rand -base64 32)
   npx prisma db push && npx prisma db seed
   ```

3. Start it in the same shell: `npm run dev` (http://localhost:3000).

4. Check the running app:

   ```bash
   curl -s localhost:3000/api/health
   # {"success":true,"data":{"ok":true,"checks":{"db":"up"}},"meta":{...}}
   curl -s 'localhost:3000/api/products?pageSize=1'
   # "success":true with one seeded product in "data" and a non-zero total in "meta"
   curl -s -o /dev/null -w '%{http_code}\n' localhost:3000/products   # 200
   ```

   A 503 with `"code":"UNHEALTHY"` from `/api/health` means the app is up but cannot reach
   the database: check the two exports.

5. Stop: Ctrl-C the dev server, then `docker stop linkflame-verify` (`--rm` deletes it).
   `next dev` rewrites `next-env.d.ts` and adds an untracked `AGENTS.md`: discard both.
