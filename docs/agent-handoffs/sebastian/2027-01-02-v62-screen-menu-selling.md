# v62: challenges on screen, who is playing, selling a car (#38, #39, #40), measurements (#41)

Branch `agent/sebastian/v62-zarobki`, on top of the drift pay change (see `2027-01-02-v62-drift-pay.md`). `?v=62`. Not released.

## Changed
- #38 `src/wyzwania.js` `Chal.hud()`: unfinished daily challenges while driving (three on a computer, one on a phone: the last one that moved). A running drift counts live. Hidden during Pan B. and duels. `score.near` in `main.js` and "razem ×1,6" in the drift line, only while the bonus works.
- #39 `Konto.kto()` and server op `graja`: a line above "Graj online", refreshed every 15 s while the menu is open. Players report every 10 s (`gram`, now with `gdzie`: online, pokoj, solo; also from the menu while connected). Nicks only, approved accounts only, room codes are never sent.
- #40 `Gar.sell()`: in the garage, half of the price of the car, upgrades and engines, asked twice. The car being driven cannot be sold, so the last one cannot either. The car level stays. Selling does not count for the "earn" challenge. `z` in the garage save counts sales, so another device cannot bring a sold car back.

## Server, needed at release (before the worker)
    ALTER TABLE konta ADD COLUMN grat INTEGER NOT NULL DEFAULT 0;
    ALTER TABLE konta ADD COLUMN gdzie TEXT NOT NULL DEFAULT '';
Then deploy `server/worker.js`. The game works with the old worker: the line just stays hidden.

## #41: measured, nothing worth shipping yet
- Reports from v61: one iPhone runs at exactly 30 FPS with `limit30` set, so the phone itself limits it (most likely low power mode). Another one dropped to about 36 FPS with 12-18 ms of game code per frame and 4 players, and was also limited to 30 once.
- Geometry count grows with time (about 700 to 4000). A tour of two thirds of the municipality moved about 50 MB to the graphics card (14 to 67 MB), and the copies on the processor side are freed. Not a leak. `narzedzia/pamiec-mapy.mjs` outside the repo.
- Rebuilt cars leave 3-6 small geometries (10-80 KB each time). Real but too small to explain the phone closing the game after 25-32 minutes. That cause is still unknown.
