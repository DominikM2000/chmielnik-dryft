# Optimisation, part 1 (v55, tickets #20-#26)

Status: #20 done on `agent/sebastian/start-przyciecie`, not released (`index.html` still says v54). Based on v54 (`be0ba3b`).

- #20: entering the game stalled because the engine sound was synthesized on the first play. `Snd.pre()` now starts a worker during loading; `Snd.own` / `Snd.far` start a voice when its engine is ready. The play click went from 2174 to 148 ms with 4x CPU throttling; the samples are identical to the old code path on the main thread. Without a worker it computes in place, as before. The sample rate is now always 44100.
- Tests: whole suite passed. `postac` (desktop) fails under heavy load and passes alone. New: `node tests/start.mjs [touch]`. Not checked on a real phone.
- #22 (Android CPU) is next: profile `tick` and `UI.hud`, then #24, #25, #26.
- #21: stalls come in series, mostly while standing at the start in Firefox; between them the game is smooth. Needs reports from v52 or later, which record how much of a stall was our code.
- #23: the CPU has room, so it is probably the GPU. Check whether the sharpness fix from v52 helped first.
