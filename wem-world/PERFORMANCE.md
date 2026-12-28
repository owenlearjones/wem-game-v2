# Performance record

Version 62 (before) to version 65 (after). The game is a browser game built on three.js, not Godot.

## Monitor

Add `?perf` to the address (`&perf` if there is already a `?`), or press F8. It shows frame rate, frame time,
game logic time, drawing set-up time, draws, triangles, nearby people, cars and loose objects, loaded shapes,
memory and the current quality step. `G.perf()` in the browser console lists the slowest streets visited.
Browsers do not report graphics-chip time or total computer memory, so those are not shown.

## Where the time went (High Street, 1024x768, Intel integrated graphics)

Rough split of a 32 ms frame:

| Part | Cost |
|---|---|
| Geometry and draws | about 15 ms |
| Pixels | about 10 ms |
| Finishing passes (smoothing, glow, colour) | about 7.5 ms |
| Shadows | about 5 ms more, every second frame |

Game logic was typically 3-5 ms. Drawing is the main cost, not logic.

## Changes

| Change | File | Benefit | Risk |
|---|---|---|---|
| People, cars, sheep and peas well outside the view are not drawn; they still move | perf.js, game.js | up to 230k fewer triangles | Low: near ones are always kept, for shadows |
| Groups with nothing on show are skipped | perf.js | fewer draws | Low |
| Distant trees merged to one shape per area | build.js | fewer draws | Low |
| Hedges in larger areas; loose hedge leaves hidden past 260 m | build.js, fx.js | fewer draws | Low |
| Sun rays worked out at quarter size | fx.js | less pixel work facing the sun | Checked: at most 1 shade in 255 different |
| Grass patches worked out once, then copied | fx.js | less work crossing a patch edge | Low |
| New street squares sent to the graphics chip a piece at a time | everywhere.js | spreads out the load | Low |
| Nearest street lights found without sorting them all | game.js | less logic | Low |
| Spare copies of ground, hedge and wall-shade shapes released | build.js, fx.js | less memory | Low |
| Quality steps down when slow, ignores one-off hiccups and now comes back up | perf.js | steadier frame rate | Medium: picture softens while slow, as before |

## Before and after

The laptop was on battery and changed speed constantly, so separate runs could not be compared. Old and new drawing
were swapped back and forth in the same page instead. This covers the view checks, empty groups, hedge leaves and
sun rays. It does not include the merged trees, larger hedge areas, grass or loading changes.

| Place | Old | New | Typical saving | Draws | Triangles |
|---|---|---|---|---|---|
| High Street | 40.8 ms | 37.8 ms | 3.7 ms | 263 to 244 | 1350k to 1118k |
| Mill Street, night rain | 51.4 ms | 50.2 ms | 2.7 ms | 239 to 225 | 1454k to 1316k |
| Trentham estate | 34.3 ms | 31.7 ms | 4.2 ms | 175 to 160 | 1006k to 823k |
| Lowe Hill | 31.2 ms | 27.5 ms | 1.7 ms | 150 to 137 | 829k to 668k |
| Field edge | 35.8 ms | 34.4 ms | 1.5 ms | 221 to 191 | 1040k to 980k |
| Industrial | 29.1 ms | 26.6 ms | 2.5 ms | 169 to 153 | 955k to 765k |

Draws for all changes together, against version 62: High Street 343 to 244, Field edge 382 to 191.

Four laps of the six places left the number of loaded shapes and squares unchanged, so no leak was found.

## Tried and dropped

- Walls without the cut-out step: no faster, sometimes slower.
- Rewriting the wall and window effect: no reliable saving found, so left alone.

## What remains

- Geometry is still the largest cost. Simpler far-away people and smaller wall areas are the next things to try.
- Occasional pauses remain. The test laptop had 50-280 MB free and was swapping to disk, which causes some of them.
- Shadows on alternate frames make frame times slightly uneven.
- Not tested on a real phone.
