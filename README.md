# THE WORLD IS WISHING 🌍

People from different countries pin their New Year wishes onto one Earth.
14,400 pixels. Thousands of stories. One planet.

> You may be just one pixel in this world, but this world wouldn't be the same without you.

Built by Cipher · R&R Labs.

## Run locally
Open `index.html` — or `npx serve .`

Without backend keys the site runs in **LOCAL DEMO** mode (wishes save in your
browser only, clearly labelled on the page).

## Make it one shared Earth (Supabase, ~5 minutes)
1. Create a free project at supabase.com (new project, any region).
2. Dashboard → **SQL Editor** → paste all of `supabase/schema.sql` → Run.
   This creates `claims` + `cells` with atomic no-overlap (two people can
   never own the same pixel) and row-level security (anyone can read/pin,
   nobody can edit or delete another person's wish).
3. Dashboard → **Settings → API** → copy the Project URL and the
   publishable/anon key.
4. Paste both into `config.js` (`supabaseUrl`, `supabaseAnonKey`).
   The anon key is safe in the browser only because RLS is on.
   Never put the `service_role` key in this repo.
5. Redeploy (push to GitHub / Vercel). The badge flips from LOCAL DEMO to LIVE.

## Deploy
- GitHub Pages: push this folder to a public repo, enable Pages on `main`.
- Vercel: import the repo, framework preset "Other", no build command.

## Structure
- `index.html` — bold editorial poster UI, multi-view (Home / Explore /
  Wishes / My Pixel / About), mobile bottom nav + desktop top nav.
- `app.js` — rotating pixel Earth (120×120), pins, claim flow, search,
  share-card PNG, LinkedIn post copy, countdown, fireworks.
- `config.js` — Supabase keys (empty = local demo).
- `supabase/schema.sql` — backend schema + RLS.
