# Nissan Micra, VW Polo, player accounts (v47)

- Agent: sebastian. Branches: `agent/sebastian/micra-polo` (cars), `agent/sebastian/konta` (accounts, on top of it).

## Cars
- `src/small-cars.js`: Micra K11 and Polo 6N drawn in code on Dominik's `CopCar.shell`; adidas logo on the Polo hood. Rear-wheel drive like every car here. Players on older versions see them as an E46.
- `src/car-model.js`: hooks for both cars; the driver's sleeves stay hidden until first posed (they used to stand upright under the car).

## Accounts
- `src/konto.js`: login in the menu. E-mail and password may be made up; one account per e-mail. Without an account the game works as before. Saved: money, missions, record, fuel, parcels, nick, ranking id. localStorage stays the working copy; the account is a synced copy. Two devices: `mix()` adds up the money, `pid` recognises a save whose reply was lost.
- `server/worker.js` + `schema.sql`: Cloudflare Worker with D1. The browser sends a PBKDF2 key, never the password; the database keeps a salted hash of that key. Login attempts are limited. `server/dev.mjs` runs the same code locally on SQLite.
- The worker `chmielnik-konta` and its D1 database run on Sebastian's Cloudflare account (free plan). `Konto.URL` points at it. It answers only to the game's public address, so local copies need `server/dev.mjs` and `gruz.api`.
- Dominik's files touched: `fuel.js`, `kurier.js` (first line of `init()` moved to `load()`), `net.js` (`Top.setUid()`).

## Tests
`node tests/konto.mjs [touch]` (new). Also passed: `konto`, fuel, courier (each also with touch), carport, missions, multiplayer (10/10), warmup desktop and touch, Firefox with a fresh profile (menu after 25 s, both scenes, no errors).
Login was also checked in Firefox. Not run: real phone.

## Next
1. After changing `server/worker.js`: `npx wrangler deploy` in `server/` from Sebastian's account. New tables: `d1 execute --remote --file schema.sql`.
2. Later: police escape mission.
- Owners agreed (Sebastian): fines keep taking money, courier jobs stay as they are.
- Limits: no password reset. Results come from the browser, so a player can cheat. Rankings still go through the public MQTT brokers.
