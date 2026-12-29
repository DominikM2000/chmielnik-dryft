# Nissan Micra, VW Polo and the police escape mission

- Status: work in progress, paused by Sebastian on 2026-12-29. Local branch only, not pushed, not released
- Agent: sebastian
- Branch: `agent/sebastian/micra-polo`, from main v45 (`index.html` already says v46)

## Done, not yet reviewed or tested
- `src/small-cars.js`: Micra K11 and Polo 6N (white/black three-stripe "adidas" logo on the hood), drawn in code on top of Dominik's `CopCar.shell`. Transparent windows are cut by the shader; the cabin reuses `CarModel.interior` through `R.like`.
- Entries in `CARS` (`src/physics.js`), hooks in `src/car-model.js`, script tag in `index.html`.
- The generations (K11, 6N) and default engines (M52, M57) are assumptions; ask Sebastian which cars his friends had. Both are rear-wheel drive like the rest of the game.

## Next
1. Look at both cars from outside and from the cockpit, fix shapes, then drive them.
2. Escape mission: cutscene, then a real chase with one of `Cop.units`; success in `Cop.gone()`, failure when caught. Pay about 3000 zl plus the normal 500. Idea: continues "Pod klubem", the police ask who teased Szurka. No invented lines for real friends; ask Sebastian for the story.
3. Full tests: missions, warmup, multiplayer, Firefox. More car types make the warm-up longer, measure it.
4. Add the car makers' and adidas trademark note to `LICENCJE.md`.
