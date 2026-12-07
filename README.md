# The Salt-Gilded Wick

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/Rey12p7eu/makefun-pointclick-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/Rey12p7eu/makefun-pointclick-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

An entry for the [make.fun bounty "Make the best point and click game"](https://make.fun/bounty/best-point-and-click-game-20261206-2000).

A complete point-and-click adventure in one room, played offline in a desktop
browser from static files — no build step, no network request, no library.

Dusk is eating the cliffs. Before the fog swallows the coast, light the lamp
of Black-Tear Lighthouse. Old Silas, its keeper, holds the last spark — and
he does not trust strangers.

## The puzzle chain

1. Talk to **Old Silas** — suspicious at first, he dozes off mid-sentence.
   Lift the **Brass Key** from his coat while he snores.
2. Unlock the **Locked Toolbox** with the key and take the **Oiled Rags**.
3. Lay the rags in the dry **Lantern Burner**.
4. Show Silas the work is done — he hands over the **Flint Striker**.
5. Strike the burner. The lamp burns amber.
6. Pull the **Clockwork Crank**. The beam cuts the fog. You win.

Silas remembers what you did: his lines change as the toolbox opens, the
basin fills, and the lamp catches. Every hotspot can be examined, and using
the wrong item on something earns a refusal, not silence.

## How to play

Serve the game and open it in a desktop browser:

```sh
node serve.ts
# open http://localhost:8080
```

- **Mouse:** hover a hotspot to see its name, click to look at it, talk to
  Silas, or use it. Click an inventory item, then click a hotspot, to use
  the item on it. Clicking also advances dialogue (a click finishes the line
  being typed, the next click moves on — the game never makes you wait).
- **Keyboard:** Tab or arrow keys move between hotspots, Enter or Space uses
  the focused one, Esc closes dialogue or puts an item back, M mutes.
- **Restart:** click on the ending screen to return to the title.

## Screenshots

The game stages its own screenshot scenes deterministically from the URL:

- `?shot=start&seed=1` — the title screen over the fresh room.
- `?shot=play&seed=1` — mid-game: key and rags carried, Silas mid-sentence.
- `?shot=dialogue&seed=1` — the first meeting with Silas.
- `?shot=end&seed=1` — the lamp lit, the beam sweeping, the ending panel.

See `shots.json` for the four shots and their file names.

## Structure

- `game/index.html` — the page: one canvas, one module script.
- `game/src/config.js` — constants, palette, hotspot layout.
- `game/src/random.js` — the seeded RNG (mulberry32); the game never calls
  `Math.random`, so a seed always paints the same frame.
- `game/src/state.js` — the game state: screen, puzzle flags, dialogue queue.
- `game/src/world.js` — the rules: hotspots and the puzzle chain, no browser.
- `game/src/dialogue.js` — every line Silas and the narrator say, by beat.
- `game/src/inventory.js` — the carried items and the strip that shows them.
- `game/src/input.js` — mouse and keyboard.
- `game/src/audio.js` — sound, synthesised with WebAudio, no files.
- `game/src/render.js` — all drawing: the room, the lamp, Silas, the UI.
- `game/src/shots.js` — the deterministic screenshot staging.
- `game/src/main.js` — boot and the one loop.
- `main.ts` — the entry program: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with `vendor/makefun-game.ts`.
- `serve.ts` — a tiny static server for local play-testing.

## License

MIT — see `LICENSE`.
