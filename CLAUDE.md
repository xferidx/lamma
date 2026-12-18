# Lamma — notes for updates
- Static site, no build step. Served by GitHub Pages from `main` (root) at https://xferidx.github.io/lamma/.
- Every change to a file in `assets/`: raise its `?v=N` in `index.html` (preload link + script/style tag).
- Changed `sw.js`: raise its `V`.
- Business model: WHOLESALE volume deals, not friend groups. A dealer sets prices by total units sold
  (e.g. 4,000 at 50 sold, 3,000 at 100); customers book any quantity; plus a buy-now retail price.
- Demo only: no backend yet (the user said Firebase is too early). Other buyers' bookings are simulated; orders stay in localStorage.
