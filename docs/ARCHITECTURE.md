# Architecture

Static site on GitHub Pages: plain JavaScript and three.js, no bundler, no package manager, no backend. `index.html` loads classic scripts in order, so files share one global scope and load order matters.

## Files
| File | Role |
|---|---|
| `src/main.js` | boot, main loop, `Lost` (graphics context taken away: message and reload), input, cameras, effects, remote players, drift score |
| `src/physics.js` | car, engine and tyre data, vehicle physics, collisions, damage, tow rope forces |
| `src/net.js` | MQTT client, rooms, message routing, leaderboard, connection log |
| `src/voice.js` | push-to-talk and open-mic voice |
| `src/world.js`, `src/extras.js` | terrain, roads, buildings, map details |
| `src/gfx.js`, `src/car-model.js` | rendering helpers, reflections, car models |
| `src/ui.js`, `src/touch.js`, `src/gps.js`, `src/board.js` | menu and HUD, touch controls, phone and map, player table |
| `src/audio.js` | synthesized sound; engine loops are computed by a worker (`Snd.pre`, `wave`) |
| `src/cop.js`, `src/cop-model.js` | police: three cars, each on its own loop over every main road (position depends only on the clock), chase, fines; car models |
| `src/fuel.js` | fuel tank, consumption, petrol station, reserve warning and route, restart service |
| `src/story.js` | missions: marker, goal navigation, cutscene player (beats may ask a question with two or three answers or run timed events), jointed figures, money |
| `src/kurier.js` | two courier jobs with a random house as the goal: Young Pawel at Delikatesy (scene, 5000 zl, twice a calendar day) and the carport (question box, 300 zl, no limit); sculpted heads, dogs, carport, clothes rack |
| `src/small-cars.js` | Nissan Micra and VW Polo, drawn in code on top of `CopCar.shell` |
| `src/postac.js` | player character: `Look` (14 small numbers -> figure, menu tab, sanitising), `Szafa` (wardrobe: bought items and 4 outfits, synced with the account; items a player starts with are counted in `START`, so new ones go at the end of the lists in `Look.O` and are unlocked with `Szafa.add`) and `Foot` (leaving the car, walking, its camera, collisions, network fields 23-27 of the position message) |
| `src/konto.js` | required player account, accepted by an admin (new accounts and every next device wait, `czeka`): menu login, syncing localStorage progress with `server/` |
| `src/poziom.js` | account level: XP, rewards, skills; friends receive just the level (`lv`) |
| `src/garaz.js` | `Gar`: start on foot and the first car at the tyre shop, BUŁEK GARAGE (`SPOT`), owned cars, level, upgrades and engines per car (`me.mod` multiplies torque, grip, brakes, cooling and damage of the own car only). `CARS.*.bad` + a `small` engine = front-wheel drive starter car; a big engine turns the same car into rear-wheel drive. Selling (`sell`, half back) raises `z`, which wins when two devices are merged |
| `src/bulek-auta.js` | `PlacAuta`: static tow truck, E39 and E36 with an open bonnet on the BUŁEK GARAGE yard, called from `Gar.front()` and `Gar.place()` |
| `src/ognisko.js` | Mission "Ognisko" (bonfire, bedroom, shirt under the driven wheel). Adds scene fields `look`, `sit`, `live`, `room`, `gaz` (player holds the throttle), `gift` (wardrobe reward) handled in `story.js` |
| `src/szurka.js` | Mission "Kto podpierdolił Szurkę" and shared parts: `EKIPA` (crew looks), `gracz()` (the player's own character as an actor), `twarze()` (lip sync). Adds fields `after` (mission order), `tap` (fast clicking, `Story.bar`), `share` (one actor in several missions), `of` (car of another mission) |
| `src/trzepanie.js` | Mission "TRZEPANIE": CNC hall 40 m above the ground, shown only in `room` shots; carpet beating, vape contest, money plus T-shirt |
| `src/wika.js` | Mission "Kot Szurki" and `Race`: one rival driven locally with `Cop.drive` along the navigation route, progress along the track (shortcuts do not count), rival speed depends on the gap (`pace`). While `Race.run` is set, `Story`, `Pan`, `Apteka` and the police start nothing new |
| `src/gmina.js` | Mission "Włam się do gminy" and `Disco` (original synthesised tune). Five sets in one `room` group (`S.k` kitchen, `S.g` upper floor, `S.e` finished room, `S.l` airfield, `S.s` cabin), only one visible at a time. Uses `btn`: own text on the tap/hold button, handled in `story.js` |
| `src/wyzwania.js` | `Chal`: three daily tasks seeded by the local date (same for everyone on the same version), progress via `Chal.hit(key, n)`, reward once; `hud()` shows progress while driving; account field `wyz` |
| `src/styl.js` | `Styl`: drift tricks (flick, donut, 180, spin, deep angle, long arc, close pass); time alone lifts the multiplier to x5, tricks to x10, repeats pay less |
| `index.html` (`LOAD`), `tools/telefon.*` | loader with a percent counter; phones download `vendor/tel-*.js` (same geometry, re-encoded pictures) instead of the desktop files |
| `src/m3.js` | BMW M3 G80: shape (`SP.g80`) and artwork for `SmallCar`. Its handling is `pro` in `CARS`; engine `s58` has `own`, so no other car can buy it |
| `src/pojedynek.js` | `Duel`: one-on-one drift duel over the `du` message (ask, yes, no, pt, end, quit). Time comes from the clock, not from frames; each side counts its own points, no stakes |
| `src/trasa.js` | `Trasa`: route of each player's record drift, a retained list like `Top` (at most 10 players, one message under 6 kB), drawn on the big map. Uses `Object.assign`, so no getters that need state |
| `src/pan.js` | `Pan`: drift field at the pitch (polygon added to `PLAC`), 60 s run in a borrowed E46, Pan B. gets angrier with points, daily ranking on the account server (`pan` op, table `pan`), title `pb` in the public config. `Pan.cfg` is the config of the car being driven: during a run it is an overlay (`Object.create(cfg)`), so saved settings, garage and account never see the borrowed car |
| `src/apteka.js` | `Apteka`: pharmacy at the health centre (yard polygon added to `PLAC`, entrance, ring for cars, door on foot, scene with three answers in a room 40 m above the ground); `Epet`: e-cig tank, 15 clicks or 10 full puffs, three flavours, account field `epet`. Condom on the head for 5 minutes |
| `src/logi.js` | `Logi`: technical report per game start (device, frame rate, settings, loading times, errors), sent every minute to the account server (`log`, table `logi`, 30 days). Holds the nickname, map places of slow moments and, for signed-in players, the account e-mail added by the server. Never passwords, tokens, IP, room codes, chat or voice; players are told once and can switch it off |
| `src/slady.js` | `Slady`: where and when people drive, for choosing new content. One row per hour of play in the same `logi` table (`data.slady = 1`): half-seconds of driving, drifting, standing and walking per 50 m cell, counters of started and finished activities, points from drifts; a second row (`slady = 2`) has the route and single drifts. Same notice and off switch as `Logi` |
| `src/sezon.js` | `Sezon`: one-time reset of everyone's progress. Raising `N` (and `SEZ` in `server/worker.js`, and the `-s2` suffix of the ranking names in `net.js` and `trasa.js`) starts a new season |
| `src/poradnik.js` | `Guide`: tutorial steps for new players; each step is derived from the player's progress, only on/off is stored (`gruz.poradnik`) |
| `src/admin.js` | admin accounts: teleport by clicking the big map, granting rights by e-mail; the server decides who is an admin (`konta.admin`), but the teleport itself runs in the client, so it is a convenience and not protection against a modified client |
| `server/` | account server: Cloudflare Worker and D1 schema; `dev.mjs` runs it locally |
| `src/misje.js` | mission content only: places, cast, dialogue, shots. Add new missions here |
| `vendor/` | three.js bundle and assets packed as scripts (about 32 MB compressed) |

## Main loop
One `requestAnimationFrame` loop. Physics runs in fixed 1/240 s steps. Frame time is capped at 50 ms, so below 20 fps the game runs in slow motion.

## Multiplayer
- Transport: two public MQTT brokers (HiveMQ, EMQX) over WebSocket. Players connect to both. Events go through both and are deduplicated; positions, pings and voice use one broker that everybody shares when there is one.
- Authority: each client simulates its own car. Others are interpolated 135 ms behind. Positions are sent 15 times a second while moving.
- Collisions: the client that detects a hit computes it for both cars and sends the other one its impulse.
- Room settings (time, surface, snow) belong to whoever has been in the room longest.
- A player silent for 9 s is removed. Time when our own page was frozen does not count.
- Leaderboard: a retained MQTT message merged by every client. The cash ranking (`kasa2`) stores a timestamp per entry and the newest one wins, because money can go down; `kasa` (v44–45) is only read.

There is no authentication or encryption: anyone who knows the topic can read or send messages, including voice and scores.

## Shader warm-up
`warm()` in `src/main.js` compiles every car (police included), its transparent "ghost" version, reflections and name tags behind the loading screen. A material or light change that adds a new shader variant must be covered there, otherwise the game freezes for seconds when that variant first appears. `node tests/warmup.mjs` detects this.

Chrome and Edge compile in parallel (`KHR_parallel_shader_compile`). Firefox does not, so there the warm-up runs one material at a time with a progress figure, and other players' cars are compiled later, only while the player is idle in the menu. To cut the number and cost of shaders there, Firefox also gets fewer dynamic lights (3 street lamps, 1 other player's headlights) and a blinking ghost instead of a transparent one.

Never switch lights on or off just for the warm-up: the number of lights is part of the shader.

## Release
Bump `?v=NN` for every script in `index.html`. Clients compare the `net.js` version and reload themselves.
