# v62: one driving help level for everybody

Branch `agent/sebastian/v62-zarobki`. Owner decision (Sebastian, 2027-01-02): everybody drives with the same help, a "Trochę" level, because a drift practically drove itself. Not released.

## Changed
- `src/physics.js`: `POMOC = { help: .5, assist: .6, ob: 4 }`. `ob` is the strength of the spin limiter above 26 degrees (was a fixed 9 and, at the old "Łatwo" and "Trochę", made a spin impossible in the tested scenarios). `HF` keeps the front-wheel-drive handbrake slide at its old full strength.
- `src/main.js`, `src/ui.js`, `src/logi.js`: the "Pomoc w prowadzeniu" choice and the "Samoprostowanie kierownicy" slider are gone, `cfg.help` and `cfg.assist` are no longer read or reported. Old saved values are ignored.
- No points bonus: everybody has the same difficulty.
- Still individual: gearbox, clutch help, ABS, rollover, steering angle, tyres, differential.

## Measured (physics only, flat packed snow, 8 s, simulated driver)
- Flat out without countersteer: all four BMWs spin after about 2 s. Before: never.
- A driver who countersteers with 0.2-0.3 s reaction holds the slide in all six tested cars, smooth steering and arrows.
- A donut within 16 s needs about 45 degrees; at 35 degrees from 45 km/h the circle is too wide.

## Tests
`garaz.mjs` has a check for the spin, the hold and the missing menu options. `styl.mjs` now uses a driver who countersteers; holding the wheel into the corner flat out spins by design.

## Risk
Simulated driver, not a person on a phone. Needs a drive by Sebastian before release.
