# Secret Santa 5B

Secret Santa for class 5B, Shkolla Austriake. Static page + Vercel serverless functions + Upstash Redis.

- `index.html`, `style.css`, `app.js` — the page (Albanian, Christmas theme)
- `api/draw.js` — random draw, atomic in Redis, never yourself, never gets stuck
- `api/status.js` — who has drawn (names only)
- `api/admin.js` — hidden leaderboard + reset, needs `ADMIN_CODE`

Hidden leaderboard: tap the star on the tree 5 times.

## Deploy
1. Import the repo in Vercel.
2. Storage → Create Database → Upstash Redis → connect to this project.
3. Settings → Environment Variables → `ADMIN_CODE`, then redeploy.
