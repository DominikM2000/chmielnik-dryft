# Player character and walking (v48, branch `agent/sebastian/postac`)

Status: released to main on 2026-12-30 (v48), account server deployed, first admin set.

## What
- Menu tab "Postać": 14 options, random button, live preview next to the car. `cfg.pH..pD`, sent to friends as `po` (14 small integers, sanitised by `Look.vet`), saved on the account as `look`. No server change.
- Wardrobe (`Szafa`): clothes are separate from the body in the menu, 4 saved outfits, stored on the account as `szafa: {m: bought items, z: outfits}`. Every current item is free. No shop yet; it only has to charge money and call `Szafa.add(key, number)`.
- Admin accounts (`src/admin.js`, server op `nadaj`, new column `konta.admin`). Release order matters: 1. `ALTER TABLE konta ADD COLUMN admin INTEGER NOT NULL DEFAULT 0`, 2. deploy the worker, 3. push the game, 4. set the first admin in the database.
- `E` (touch: Więcej > Wysiądź, then the big Wsiądź button; pad: button 13) gets out when the car stands still, and in when next to the car. WASD walks relative to the camera, Shift runs, H waves. A car faster than about 8 km/h knocks the character down for 2.6 s, without money or health effects.
- Engine is off and the hand brake is on while walking. Missions, fuel, couriers and police still look at the car, not the walker. A tow, a road reset or a scene puts the player back in the car. Getting out during a chase is refused.

## Shared code touched
- `kurier.js`: not changed; `Face`, `bake`, `fist`, `part` are reused.
- `main.js`: `addOther` swaps only the figure when only the look changed; position message has fields 23-27 (flags, x, z, yaw, speed). Older clients ignore them and see the parked car.
- `story.js`: `Actor.tick` has a second walk cycle for the player (scene walking is unchanged); `start()` calls `Foot.off()`.

## Checks
`postac`, `missions`, `fuel`, `courier`, `warmup`, `konto` on desktop and touch, `carport`, `multiplayer`: all pass. Headless Firefox: 0 late programs, changing the look takes about 0.1 s. Not tested: a real phone, a gamepad.
