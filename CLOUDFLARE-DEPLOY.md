# Cloudflare Pages deploy — THE WORLD IS WISHING

Live: https://the-world-is-wishing.pages.dev/ (project `the-world-is-wishing`, production branch `main`, first deployed 30 Dec 2026, deployment b4fe13e0).

Redeploy via Muse Cloudflare connector (`/opt/hatch/bin/cloudflare execute`), no wrangler/token needed:

1. Hash each web file (index.html, app.js, config.js): `blake3(base64(content) + extension).hex.slice(0,32)` — e.g. `@noble/hashes` blake3 in Node. Manifest = `{"/index.html": hash, ...}`; assets = `[{key:hash, value:base64, metadata:{contentType}, base64:true}]`.
2. In one execute JS call:
   - `GET /accounts/${accountId}/pages/projects/the-world-is-wishing/upload-token` → `result.jwt`
   - `POST /pages/assets/check-missing` headers `{Authorization:'Bearer '+jwt}` body `{hashes}`
   - `POST /pages/assets/upload` same headers, body = missing assets array
   - `POST /pages/assets/upsert-hashes` same headers, body `{hashes}`
   - `POST /accounts/${accountId}/pages/projects/the-world-is-wishing/deployments` FormData: `manifest` JSON string + `branch` = `main`
3. Verify `https://the-world-is-wishing.pages.dev/` returns 200.

Do not touch risenrestore.org DNS/zone for this project.
