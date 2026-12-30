# Handoff: daily challenges, drift tricks, phone loading and frame rate

Agent: sebastian. Branch: `agent/sebastian/wyzwania`.

## What changed
- `src/wyzwania.js` (`Chal`): three daily tasks from the local date, account field `wyz`.
- `src/styl.js` (`Styl`): drift tricks. Time alone lifts the multiplier to x5, tricks to x10, repeats pay less. New records can be higher than old ones; old records stay.
- `index.html` (`LOAD`): loader with percentages. Phones download `vendor/tel-*.js`, built by `node tools/telefon.mjs`. About 13 MB gzipped instead of 31 MB. Rebuild after changing the desktop vendor files and update the sizes in `index.html`.
- `src/main.js` `warm()`: with parallel compilation all shaders are submitted in small batches and awaited together.
- `src/touch.js` `save60()`, `src/world.js` `range()`: saving levels 0-5 that keep 60 fps. No level compiles a shader. The level is stored in `cfg.eco`.

## Code by Dominik that was touched
`Touch.sharp()` and `Touch.update()` (automatic sharpness), `warm()`, and the loading of skies and script files.

## Not tested
A real phone: the frame-rate keeper was tested with simulated frame rates only. A full spin was not achieved in the real physics (synthetic angles only); a 180 needs the steering assist off.

## v51: phone picture and frame rate
Sebastian's phone reported "too many pixels" on v50 and the owner found the v50 picture too poor. The keeper now has two modes (menu "Ostrość obrazu"). "Ładny obraz" (default): bloom and snow always stay, sharpness never below 1.2 as in v49, so a weak chip may stay under 60. "Więcej FPS": sharpness down to 0.8 and shorter view. Levels: 1 shadows every other frame, 2 lower screen density, 3 2x MSAA, 4-5 shorter view. Phone scene target is R11G11B10 (fallback: half float). Tried and rejected: drawing the ground last or front to back (no gain).
Phones show level-up, fuel and garage messages only in the toast (`UI.note`), not also in the log.

## Device reports (requested by Sebastian on 2026-12-30)
`src/logi.js` sends a technical report every minute to the account server, op `log`, table `logi`. Needs the new table from `server/schema.sql` and a deploy of `server/worker.js`; until then the game works and reports are refused silently. On Sebastian's request it holds the nickname and, for signed-in players, the account e-mail (added by the server from the session). No password, token, IP, room code, chat or voice. Players see a notice on the first start and can switch it off in the menu. Dominik should know about it.

## After the v51 release
- v51 is live on `main` and the account server collects device reports (table `logi`).
- First reports showed an iPhone held at sharpness 1.7 and about 35 fps for minutes: the keeper tried a lower sharpness once, the try gave no clear gain, and it never tried again. `src/touch.js` now repeats the try, less and less often (`dnT`). Covered by `tests/klatki.mjs`; not released yet.
- Desktop: `UI.weak` measures real frames over 8 s. Below 14 fps it sets low quality and reloads; below 28 fps twice it lowers quality by one step from the next start (`cfg.qn`). A choice made in the menu is final (`cfg.qm`). Off in tests (`?test`).
- Reports: each stall in `ciecia` also has the time our code took in that frame and what happened within 1.5 s before (menu, map, sharpness, a car or character being built, account save, return to the game).
- Desktop at maximum quality: reflection shaders of every own car are prepared behind the loading screen (`Gfx.shiny`, `warm`), so changing the car no longer compiles anything. `tests/warmup.mjs` checks it.
