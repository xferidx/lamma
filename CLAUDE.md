# Lamma — notes for updates
- Static site, no build step. Served by GitHub Pages from `main` (root) at https://xferidx.github.io/lamma/.
- Every change to a file in `assets/`: raise its `?v=N` in `index.html` (preload link + script/style tag).
- Changed `sw.js`: raise its `V`.
- Demo only: no backend yet (the user said Firebase is too early). Groups are simulated; orders stay in localStorage.
