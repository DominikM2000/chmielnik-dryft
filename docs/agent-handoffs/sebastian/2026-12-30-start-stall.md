# Optimisation, part 1 (v55, tickets #20-#26)

Status: #20 done on `agent/sebastian/start-przyciecie`, not released (`index.html` still says v54). Based on v54 (`be0ba3b`).

- #20: entering the game stalled because the engine sound was synthesized on the first play. `Snd.pre()` now starts a worker during loading; `Snd.own` / `Snd.far` start a voice when its engine is ready. The play click went from 2174 to 148 ms with 4x CPU throttling; the samples are identical to the old code path on the main thread. Without a worker it computes in place, as before. The sample rate is now always 44100.
- Tests: whole suite passed. `postac` (desktop) fails under heavy load and passes alone. New: `node tests/start.mjs [touch]`. Not checked on a real phone.
- #22 (Android CPU), branch `agent/sebastian/android-procesor`: terrain for driving is computed by a worker (`World.hire`, `farJob`, pure function `tile`; it gets a copy of the map data, so anything that changes roads or `parks` after `hire()` must be sent again). Hidden world objects are positioned once (`World.still`): **an object of `World.group` that moves while hidden is placed only when it becomes visible**. Sound parameters are set only when they change. CPU per frame on one desktop route: average 6.35 -> 5.71 ms, 95th percentile 8.4 -> 6.9 ms. Most of what is left is three.js drawing about 250 objects, which belongs to #24.
- Found on the way: on phones, switching to or from night in the menu recompiles every shader (6.5 s here), because `applyTime` toggles `sun.castShadow`.
- #21: stalls come in series, mostly while standing at the start in Firefox; between them the game is smooth. Needs reports from v52 or later, which record how much of a stall was our code.
- #23: the CPU has room, so it is probably the GPU. Check whether the sharpness fix from v52 helped first.
