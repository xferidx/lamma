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

## How wholesale deals work
Each dealer posts an offer with price tiers by **total units sold**, e.g. `w: [[50, 4000], [100, 3000]]`
= 4,000 each once 50 are sold, 3,000 each once 100 are sold. Customers book any quantity (nothing to pay
upfront); all bookings add up in one counter; when the offer closes everyone pays the price of the tier
the total reached. If the minimum is not reached the booking is cancelled free. Anyone can skip the wait
and buy now at the `retail` price. Several dealers can post offers on the same product and compete.

In the demo, other customers' bookings are **simulated** (they grow through each 3-day offer window) and
the visitor's orders stay in their browser (see the `TODO backend` lines in `app.js`).

## Lamma palm (rewards)
`#/palm`: every 1,000 IQD spent = one water drop (plus 5 drops daily, 30 welcome). Watering 5 drops grows
the date palm 5%; at 100% the dates are ripe and harvesting gives a 5,000 IQD coupon (orders of 25,000+),
applied automatically in the cart. Numbers are in `PALM` at the top of `app.js`.

## Sign-in (Google + WhatsApp code)
`#/login`, also required before checkout. Both run in demo mode until these are set at the top of `app.js`:
- `AUTH.googleClientId`: a Google OAuth **web** client ID (Google Cloud Console → Credentials), with
  `https://xferidx.github.io` as an authorised JavaScript origin. Then the real Google button appears.
- `AUTH.otpApi`: a small server with `POST /send {phone}` and `POST /verify {phone, code}` that sends the code
  through the WhatsApp Business Cloud API (an "authentication" template). The WhatsApp key must stay on that
  server, never in this page. Until then the code is shown in the page as a demo message.
