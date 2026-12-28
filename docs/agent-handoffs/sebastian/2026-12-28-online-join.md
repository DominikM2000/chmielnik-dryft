# Online join delay: measurement in progress

- Status: in progress, not ready for review or merge
- Agent: sebastian
- Branch: `agent/sebastian/online-join` (local only, not pushed; no issue or PR yet)

## Owner decisions (Sebastian, 2026-12-28)
- Full-server message: dropped. The game is for a group of friends, so rooms will not fill up.
- Approved: join-time measurement with logs, an automated two-player test, README + ARCHITECTURE + collaboration rules in the repo.

## Done
- `src/net.js`: `NetLog`, an in-memory log of the last 200 connection events. Nothing is sent anywhere. Read it with `NetLog.text()` or add `?netlog` to the URL for live console output.
- `src/main.js`: logs the moment another player is added.
- `tests/lib.mjs`: static server, headless Chrome/Edge clients, local MQTT broker. The local broker has NOT been run yet.
- `tests/measure-join.mjs`: measures join time through the public brokers in a random private room (`node tests/measure-join.mjs 5`).

No join behaviour has been changed yet.

## Measurements
Two browsers on one PC, 5 rounds, both players saw each other every time:
- B saw A 0.8-1.0 s after starting to join.
- A (room creator) saw B 1.6 s after starting in rounds 2-5, 6.7 s in round 1. In round 1 both sockets took 4.9 s to open.
- For A, HiveMQ opened its socket in about 80 ms in rounds 2-5, but the subscription was not confirmed before the log was read (about 1.6 s). For B it was confirmed in about 150 ms.
- Raw connections outside the game, 8 per broker: HiveMQ confirmed in 158-212 ms, EMQX in 406-544 ms with one outlier of 1511 ms. No missing confirmations.

An earlier audit run had two players still not seeing each other 6.5 s after joining. Not reproduced in these 5 rounds.

## Open question
Why A does not get the HiveMQ confirmation. Cause unknown. Unproven idea: if A is only on EMQX and B only on HiveMQ, they cannot see each other until one of them gets the second broker.

## Next steps
1. Log A for 10 s after joining: does HiveMQ confirm late, close, or never answer?
2. Reproduce with the local broker (`delay` option), then fix.
3. Write the automated two-player test on the local broker.
4. README, ARCHITECTURE.md, and the collaboration rules from `C:\CLAUDE\CHMIELNIK_AGENT`.
5. At release, bump `?v=37` in `index.html`.

## Avoid touching
`src/net.js` join and connection code until this branch is finished.
