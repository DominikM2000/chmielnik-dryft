# BUŁEK GARAGE moved, yard and driveway

- Status: ready for the owner's test, not released. `?v=` not bumped yet
- Agent: dominik
- Base: `agent/dominik/konto-policja` (v54 plus the police record on the account)

## Changes
- The garage is now the long grey building behind the beige house, 45 m west of the old place (owner's screenshots). The dead end road and both houses stay as they were.
- `src/garaz.js`: `WALL` is the start of the front wall and its normal, `pt(s, q)` gives a point along and in front of it. `SPOT`, `POLY` (yard and driveway) and `WAY` (same way for navigation) come from it. `front()` draws two gates, parking lines and tyres as three meshes without lights.
- `src/world.js`: `Gar.POLY` is one more ploughed area next to `PLAC` and `Pan.POLY`, so trees and snow banks stay off it.
- `src/gps.js`: `Gar.WAY` joins the route graph. Police routes use only `CHMIELNIK.roads`, so they do not change.

- `src/bulek-auta.js` (new, `PlacAuta`): parked tow truck, dark blue E39 (own shape in `SmallCar.SP.e39`, not sold in the shop) and E36 with the bonnet cut out of the model and opened over a drawn turbo engine. `POS` holds places as in `Gar.pt`, `HIT` the soft collision circles. Static, merged into 18 meshes, hidden beyond 150 m, engine only within 35 m. The third stall stays free.
- `src/pan.js`: the two painted circles are 20% bigger on the owner's request (white 9.6 m, red 20.5 m). Paint only: field, tyres and scoring are the same.

## Tests
All related suites pass. `node tests/bulek.mjs` (new): every car on snow and ice drives in, stops in the ring and reverses out without a touch. Same camera at night: PC 4.6 ms before and 4.2 to 4.6 after, phone view 18.1 and 17.8 ms. Not checked on a real phone.
Parked cars, camera right in front of them, shown and hidden in turns: phone view 2.4 and 2.2 ms, PC 4.2 and 4.2 ms on the development PC.
