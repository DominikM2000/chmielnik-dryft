# Missions "Kto podpierdolił Szurkę" and "TRZEPANIE"

- Agent: Sebastian's Claude. Branch: `agent/sebastian/szurka-trzepanie`, based on v52 (`d7c62e3`). Not pushed, not released. The version number is not bumped: do it at release.

## What
- "Kto podpierdolił Szurkę": same place as "Pod klubem", available after it (`after`). 5000 zl. Fight by fast clicking.
- "TRZEPANIE": car park at -184, 110.5 (the owner's point -188, 126 is inside the building). 3000 zl, XP and the print "Lepszy trzepacz" (`pN` 9, appended at the end of the list). They beat carpets; this was agreed with Sebastian.
- Fast clicking (`Story.tap`, `Story.bar`): Space, the gas key, the pad trigger or a big button. Two clicks a second are enough; an empty bar starts again.

## Texts
Szurka's lines come from Sebastian; "KTO MNIE" was his decision, only Polish letters and commas were added. Written by the agent from his description and waiting for his approval: "LEPIEJ ZE MNĄ NIE ZACZYNAĆ!", "CHODŹ NA SOLO!", the wording of the last three Szurka lines, and all lines of Daniel and Łysy.

## Shared code touched
`story.js` (new scene fields, money together with a gift), `postac.js` (one print; walking leaves the character alone while it plays in a scene), `index.html` (two scripts, button style), `tests/missions.mjs` (count of open missions).

## Open
- Consent of the real people behind the nicknames, or changed nicknames, before release.
- Not tested on a real phone.
