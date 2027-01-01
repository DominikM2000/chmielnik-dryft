# Graphics context taken away (#26)

- Status: finished locally, not released
- Agent: sebastian
- Branch: `agent/sebastian/utrata-karty`, based on v58 (886ddf5)

## Cause
Device reports show two phones that lost the context and never came back. The game only reloaded after 300 ms, also in the background, where the phone may stop the page half way. When the phone gave the context back, three.js uploaded textures whose data is already freed on phones and threw an error. On a PC the screen stayed black.

## Changes
- `src/main.js`, `Lost`: message with a button; automatic reload only while the page is visible; place, room and points come back as before (`keep()`, `UI.resume()`). A second loss within 3 minutes waits for the button, so there is no reload loop. A returned context is ignored on purpose. The same box appears when the game cannot start.
- `src/logi.js`, `life()` and `dead()`: a mark in `sessionStorage` is removed on a normal exit. If it is still there on the next load, the report gets "grę zamknął system w tle / w czasie jazdy po N s". This shows how often phones kill the page, which until now looked like a normal exit.

## Tests
`node tests/karta.mjs [touch]` takes the context away with `WEBGL_lose_context`. Not checked on a real phone: there the loss cannot be forced.
