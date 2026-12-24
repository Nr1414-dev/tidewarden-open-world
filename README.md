# TIDEWARDEN — 5 Districts, 12 Landmarks, 9 Deliveries, 1 Storm

[![make.fun](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/Nr1414-dev/tidewarden-open-world/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/Nr1414-dev/tidewarden-open-world/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)

An original open world game that plays offline in a desktop browser from
static files. You are the tidewarden's courier in a sinking harbor city of
five districts — Harbor Steps, Lantern Market, Windmill Heights, Bell Tower
Old Town and Tidegate Docks. Deliver 9 parcels, relight 12 landmarks and
cross the city on foot, by bicycle and by boat before the storm tide arrives.
The tide opens and closes the canal, day turns to night, and every district
has its own people, tasks and skyline.

## How to play

Serve the repository root with any static server and open `game/index.html`:

```sh
node serve.ts
# open http://localhost:8080
```

- **WASD / arrow keys** — move (on foot, bicycle or boat)
- **Shift** — sprint (stamina) · **E** — talk / pick up / mount / dock
- **M** — fullscreen atlas map · **mouse wheel** — camera zoom
- **Click** — set a route waypoint · **Space** — bicycle bell / boat horn
- **Esc / P** — pause and journal

Finish all 9 deliveries and light the 12 landmarks before the storm timer
runs out. Coins, tide keys, viewpoints and a lost cat reward exploring off
the route. Progress saves in your browser.

## Entry

Built for the make.fun "Make the best open world game" bounty
(`best-open-world-game-20261224-0000`). `main.ts` hands the game in: it
copies `game/` and `screenshots/` to `/output` and writes `dossier.json`
with the vendored make.fun library. All art and sound are drawn and
synthesised in code — no external assets, no network requests.
