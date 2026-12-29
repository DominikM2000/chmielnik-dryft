# Online join delay

- Status: merged to main as v41 on 2026-12-29, authorized by Sebastian
- Agent: sebastian
- Branch: `agent/sebastian/online-join` (pushed; the owner opens the PR), includes main up to v40

## Owner decisions (Sebastian, 2026-12-28)
- Full-server message: dropped. The game is for a group of friends, so rooms will not fill up.
- Approved: join-time measurement with logs, an automated two-player test, README + ARCHITECTURE + collaboration rules in the repo.

## Cause
Mostly not the network. The main thread froze for seconds while the GPU driver compiled shaders after the loading screen. The warm-up ran before any car existed, and it switched on the flame light that touch devices keep off, which produced shader variants the game never used. After a freeze the game counted the frozen time as silence and removed other players before reading their queued messages.

## Changes
- `src/main.js`: the player's car is created before the warm-up; new `warm()` covers all cars, ghosts, reflections and name tags; the first frame is drawn behind the loading screen; `tagMat()` extracted; log entry when a player is added.
- `src/net.js`: `NetLog` (last 200 connection events, in memory, never sent) and `sweep()` ignoring our own freezes.
- `tests/`: `multiplayer.mjs`, `warmup.mjs`, `measure-join.mjs`, `lib.mjs`. No dependencies.
- `README.md`, `docs/ARCHITECTURE.md`, `CLAUDE.md` and the collaboration docs.

## Results (RTX 5060 Ti, headless Edge, empty shader cache each run)
| | Before | After |
|---|---|---|
| Shader programs compiled after loading, desktop | 78 | 0 |
| Same, emulated touch | 77 | 0 |
| Longest freeze, desktop | 12.1 s | 0.6 s |
| Longest freeze, emulated touch | 13.4 s | 0.5 s |
| Desktop loading, single runs | 16.5 s | 21.7 s |

`multiplayer.mjs`: all 9 checks passed. Control run without the `sweep()` fix dropped the other player after a freeze.

## Firefox (found by Sebastian on 2026-12-29)
The first pushed version (`f8e337a`) appeared to hang on "Rozgrzewka grafiki" in Firefox: over 50 s of blocked main thread, because Firefox has no parallel shader compilation. Fixed by compiling in small steps, dropping duplicate work, and moving friends' cars to the menu.

Second round, after Sebastian reported long loading and a stuttering menu (driving itself was fine): background work now waits for 2 s without input, the ghost blinks in Firefox instead of using separate transparent shaders, and Firefox uses fewer dynamic lights.

Firefox 162, single runs, no shader cache in use: menu after 27 s with visible progress (main: 25-26 s, then freezes of 5-13 s after loading). Longest pause now about 1.4 s, in the idle menu. Each material shader costs roughly 0.5 s to compile there, so loading cannot get much shorter without simpler materials.
Joining quickly in Firefox, before the menu work is done, can still cause a freeze when a friend brings a new car model.

## Merge with v40 (police)
Two conflicts in `src/main.js`, both sides kept. `Cop.init()` now runs before the shader warm-up so police cars are covered; in Firefox they are prepared first in the idle menu.

## Known limits
- Not tested on a real phone. Loading takes longer because the work moved there.
- The remaining 0.5 s at "play" is probably engine sound synthesis (`synth` in `src/audio.js`).
- In one series HiveMQ confirmed player A's connection late or not within 1.6 s. The freeze may explain part of it; not fully explained. EMQX covered it.

## Next
1. Try v41 on a real phone (not done before the merge).
2. Peer review by Dominik is still welcome, especially the Firefox visual changes.
