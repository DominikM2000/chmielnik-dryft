# Required accounts, approval by an admin, network hint

Branch `agent/sebastian/akceptacja-kont`, on top of the unreleased v61 (`2889c18`). Not pushed, not deployed.

- No driving without an account (`Konto.need`, checked in `UI.play` and `UI.net`). Without an account server address (local files, tests) the game works as before.
- New account: `konta.ok = 0` until an admin accepts it. Existing accounts stay accepted. First device of an account enters by itself, every next one waits (`urzadzenia.ok`). Admins enter from any device.
- Server refuses `stan`, `zapisz` and ranking entries from a waiting account or device. Sessions are tied to one device.
- At most 2 devices per account (`MAXDEV`, admins without a limit). When an account is full, the admin picks the device to remove (`akceptuj` with `zamiast`). A phone browser and the home-screen app on iPhone keep separate storage, so they count as two.
- One place at a time: `gram` with `start` takes over `konta.gra`; the other device learns it within about 10 s and pauses (`Konto.pauza`). No network never stops the game.
- Reports switched off: `urzadzenia.nolog` keeps only the time of switching off per device; the admin list shows who and since when. The text next to the switch says so.
- Network: only a per-account hash of the IP address is stored. A changed network never blocks (mobile networks change it all the time). Two devices of one account active within 3 minutes from different networks raise a warning for the admin.
- Limit: the game itself is a static page with peer-to-peer rooms, so the "no account, no driving" rule lives in the client. Saves, money and rankings are protected by the server.
- `OTWARTE=1` in the worker settings switches approval off (emergency, tests).

Before deploying the worker, the database needs:

    ALTER TABLE konta ADD COLUMN ok INTEGER NOT NULL DEFAULT 1;
    ALTER TABLE konta ADD COLUMN gra TEXT NOT NULL DEFAULT '';
    ALTER TABLE sesje ADD COLUMN dev TEXT NOT NULL DEFAULT '';
    CREATE TABLE urzadzenia (see server/schema.sql)

Order: database, game, worker. The previous game version gets "refresh the page" from the new worker.
