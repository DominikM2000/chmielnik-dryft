# Police record on the account, no pay after an admin teleport

- Status: ready for the owner's test, not released. `?v=` not bumped yet
- Agent: dominik
- Base: `be0ba3b` (v54)

## Changes
- `src/cop.js`: `clean()`, `load()`, `setPol()` and `mix()` for `Cop.pol` (tickets, penalty points, escapes, ranks). `put()` was already taken by the patrol cars.
- `src/konto.js`: `now()` has a new last field `pol`. Two devices: tickets and fines add up; penalty points and escapes add up while the rank is the same; otherwise the device that changed the rank wins. A save without `pol` (v54 and older) keeps the record of the device. The server needs no change.
- Logout always starts from `fresh()`, so a guest does not inherit the police record of the account.
- `src/kurier.js`, `src/admin.js`: a package carried by an admin teleport gives no money (it already gave no XP), and the teleport message says so. Who may teleport has not changed.

## Tests
New cases in `tests/konto.mjs` and `tests/poziom.mjs`. All suites passed, touch variants included for courier, garaz, pan, misje2 and postac. Not checked on a real phone.
