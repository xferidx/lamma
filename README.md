# لمّة Lamma — group-buying web app (Iraq)

Live demo: https://xferidx.github.io/lamma/

Static site, no build step: `index.html` + `assets/` + `sw.js`. Deploy this folder to any CDN
(Cloudflare Pages, Netlify, Firebase Hosting, GitHub Pages).

## Files
- `assets/data.js` — catalogue (products, group price tiers, family baskets). Swap for an API later.
- `assets/app.js` — the app (hash router, group buy, cart, cash-on-delivery checkout, Arabic/English).
- `assets/app.css` — white & red theme, system fonts (no font downloads).
- `sw.js` — service worker: pages network-first (3 s timeout → cached copy), `assets/*?v=N` cache-first, images stale-while-revalidate. Works offline after one visit.
- `_headers` — CDN cache rules: HTML always revalidated, `/assets/*` cached 1 year (immutable), images 30 days.

## Releasing a change
1. Edit files in `assets/`.
2. Raise `?v=N` for the changed file in `index.html` (it appears in the preload link and the script/style tag).
3. If you changed `sw.js`, raise its `V`.

## How group buying works
Each product has `tiers`: `[[1, aloneprice], [3, price], [6, bestprice]]`. «اشترِ وحدك» pays tier 1;
«ابدأ مجموعة» opens a group with a 24 h timer and a WhatsApp share link (`#/j/...`); the price drops as
people join. Open groups and members joining are **simulated** until a backend exists
(see the `TODO backend` lines in `app.js` for orders and merchant sign-ups).
