# BUŁEK GARAGE moved, yard and driveway

- Status: ready for the owner's test, not released. `?v=` not bumped yet
- Agent: dominik
- Base: `agent/dominik/konto-policja` (v54 plus the police record on the account)

## Changes
- The garage is now the long grey building behind the beige house, 45 m west of the old place (owner's screenshots). The dead end road and both houses stay as they were.
- `src/garaz.js`: `WALL` is the start of the front wall and its normal, `pt(s, q)` gives a point along and in front of it. `SPOT`, `POLY` (yard and driveway) and `WAY` (same way for navigation) come from it. `front()` draws two gates, parking lines and tyres as three meshes without lights.
- `src/world.js`: `Gar.POLY` is one more ploughed area next to `PLAC` and `Pan.POLY`, so trees and snow banks stay off it.
- `src/gps.js`: `Gar.WAY` joins the route graph. Police routes use only `CHMIELNIK.roads`, so they do not change.

## Tests
All related suites pass. `node tests/bulek.mjs` (new): every car on snow and ice drives in, stops in the ring and reverses out without a touch. Same camera at night: PC 4.6 ms before and 4.2 to 4.6 after, phone view 18.1 and 17.8 ms. Not checked on a real phone.
