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
