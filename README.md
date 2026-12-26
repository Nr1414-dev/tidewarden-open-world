# TIDEWARDEN — 5 Districts, 12 Landmarks, 20 Quests, 14 NPCs, 4 Ways to Travel, 4 Endings, 1 Storm

[![make.fun](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/Nr1414-dev/tidewarden-open-world/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/Nr1414-dev/tidewarden-open-world/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)

An original open world game that plays offline in a desktop browser from
static files. You are Wren, the tidewarden's courier in a sinking harbor
city of five districts — Harbor Steps, Lantern Market, Windmill Heights,
Bell Tower Old Town and Tidegate Docks. Work 20 quests (9 parcel deliveries,
8 side errands for 14 named townsfolk and 3 storm rescues of neighbours
stranded by the rising tide, marked SOS), relight 12 landmarks and cross
the city four ways — on foot, by bicycle, by boat and by the tide tram that
runs Harbor Road — before the storm tide arrives. The tide opens and closes
the canal, day turns to night, your warden rank rises with every quest, and
how ready the city is decides which of the 4 endings you earn.

## How to play

Serve the repository root with any static server and open `game/index.html`:

```sh
node serve.ts
# open http://localhost:8080
```

- **WASD / arrow keys** — move (on foot, bicycle or boat)
- **Shift** — sprint (stamina) · **E** — talk / errand / deliver / ride / dock
- **M** — fullscreen atlas map · **mouse wheel** — camera zoom
- **Click** — set a route waypoint · **Space** — bicycle/tram bell / boat horn
- **Esc / P** — pause and journal

Finish all 9 deliveries and light the 12 landmarks before the storm timer
runs out — then help neighbours with their 8 errands and 3 storm rescues
for the best of the 4 endings. Coins, tide keys, viewpoints and a lost cat reward exploring off
the route. Progress saves in your browser.

## Entry

Built for the make.fun "Make the best open world game" bounty
(`best-open-world-game-20261224-0000`). `main.ts` hands the game in: it
copies `game/` and `screenshots/` to `/output` and writes `dossier.json`
with the vendored make.fun library. All art and sound are drawn and
synthesised in code — no external assets, no network requests.
