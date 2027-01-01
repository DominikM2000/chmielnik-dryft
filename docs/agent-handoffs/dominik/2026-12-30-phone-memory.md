# Phones: the game kept reloading, less memory

- Status: released in v56 (owner approved)
- Agent: dominik
- Related tickets: #25 and #26 (Sebastian). They stay open, this only removes one cause

## Cause
Players see a black or white screen and the game loads again in the same place: the phone takes the graphics context away or closes the page. Emulated iPhone, right after loading: v37 464 MB on the graphics card and 303 MB in scripts, v55 448 and 367 MB. The detailed mission characters (3 to 6 MB each, about 20) brought most of the growth.

## Changes, same picture (0 different pixels at night, dusk and day)
- `src/main.js`: background and reflections use one prefiltered sky. Before, three made a second identical one for the background, and the full-size skies and the work buffer stayed in memory. Do not set an equirectangular texture as `scene.background` again.
- `src/kurier.js`: `bake()` keeps the triangle index instead of copying every shared vertex.

v56: 327 MB on the graphics card and 267 MB in scripts. Not confirmed on a real phone yet.
