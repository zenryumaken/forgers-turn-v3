# forgers-turn-v3

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/zenryumaken/forgers-turn-v3/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/zenryumaken/forgers-turn-v3/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

# THE UPSIDE-DOWN GALLERY

**36 paintings · 468 lies · every find turns the twin 15° and gravity follows · accuse the forger.**

Every painting in the gallery has a forged twin — and the twin will not
sit still. **Each lie you ring rotates the forged painting another 15
degrees** on its brass wheel, and gravity follows the turn: apples,
bottles and keys slide to the new "down", lamps hang toward true
gravity while the scene turns under them. By the last lies of a hard
painting you are comparing it against its copy at 135°, 165°, a full
180° upside down. Close the campaign by **accusing the forger** whose
ink fingerprint is smudged on the twin's frame.

## The campaign

- **36 paintings, 468 named lies** — 12 painted places (dawn bakery,
  harbour of bells, night observatory, sunken reef, spice market,
  glasshouse, carnival, mirror ballroom, candle library, farmhouse
  kitchen, midnight station, the forger's vault), each at dawn, noon
  and dusk. 18 paintings hide 12 lies, 18 hide 14.
- **The turn is the game**: +15° per find, never back. The brass wheel
  between the paintings tracks the angle; loose props slide and hang
  as gravity follows. The final vault twin starts crooked — the forger
  left it 15° off, so it ends a full 180° upside down.
- Every lie is written into the **case file** by name ("the red
  lighthouse turned teal", "the brass bell vanished"…) — names are
  unique in every painting, verified by autotest.
- **4 forgers, 4 inks** — Madame Teal, Baron Crimson, Sister Gold,
  Professor Violet. Match the fingerprint ink on the frame, accuse
  right for +500, and the GUILTY stamp and wax seal close the case.
- Click either painting (clicks on the turned twin are un-rotated by
  the current angle), lantern hints (−50), combo scoring ×1–×4,
  strikes break your combo, gallery wall of closed cases hanging at
  the angle their twin ended on.

## Run it

Static files, no build step, no network: open `game/index.html`, or
`node serve.ts` and visit http://localhost:8080.

Headless check: open `game/index.html?autotest=1` (17 rule checks:
36 paintings, 468 lies, unique names, rotation, accuse logic,
determinism). Screenshot staging: `?shot=cover|map|late|accuse` — one
consistent timeline: painting 35 at 9/12 and 135°, gallery 34/36
closed with 444/468 ringed, vault 11/12 upside down at 180°, then
the guilty forger stamped and the campaign closed 468/468.

## Layout

- `game/src/data.js` — 36 paintings, 12 places, 4 forgers, campaign numbers
- `game/src/scenes.js` — seeded paintings, named lies, all canvas art
- `game/src/render.js` — full-bleed staging, turn wheel, gravity props
- `game/src/game.js` — rules: find, turn, strike, hint, accuse, staging
- `main.ts` — hands the game in (copies `game/` + `screenshots/`, writes `dossier.json`)

MIT licensed. All art, names and scenes are original and procedural —
no external assets, deterministic from a seed.
