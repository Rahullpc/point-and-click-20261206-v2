# The Last Order at Warung Senja

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Rahullpc/point-and-click-20261206-v2/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Rahullpc/point-and-click-20261206-v2/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

A point-and-click culinary mystery set in a night warung in Indonesia. You are
Raka, a young cook who has inherited his grandmother's warung on its very last
night before it closes forever. A mysterious customer, Pak Darma — an old
wayang dalang — orders Nenek's dishes. Cook them all, serve them, and learn
why he really came.

## How to play

- **Click a hotspot** — Raka walks there and uses it at once. Hover a hotspot
  to see its name and what the click will do; the cursor changes shape for
  looking, using, talking, and doors.
- **Arrow keys / A D** — walk. **Space / Enter** — use the nearest hotspot.
- **H** — show every hotspot label. **Esc** — pause menu. **M** — mute.
  **R** — restart the night (from the pause or ending screen).
- **Click an inventory item** to select it; the strip is always visible.
- Walk through the **Pintu Dapur** into the back kitchen — the tungku, the
  lesung, and the baskets there hold what the warung's front room does not.

## The four dishes

1. **Es Teh Manis** — the sugar jar is empty and Mimi the cat sleeps on the
   sugar sack. A fish from the cooler will change her mind; the tea leaves
   wait on the dapur spice rack.
2. **Mie Goreng** — the kompor is cold and dry. Minyak tanah hides behind the
   rice sack; a match wakes the flame; the noodles wait in the dapur basket.
3. **Kopi Tubruk** — Nenek's recipe box is locked. The key hangs behind the
   wayang puppet; the beans must be ground in the lesung before brewing.
4. **Nasi Goreng Senja** — a secret order, revealed only after the first
   three dishes are served: rice, egg, and kecap manis, cooked in the wok
   on the night Nenek won her first star.

Serve each dish to Pak Darma — he remembers every one, and his words change
with each dish — and the warm ending follows the fourth.

## Tech

- Plain static files under `game/` — no build step, no network, no external
  images or fonts. All art is drawn in code on a 2D canvas (1280×720); all
  sound is synthesized live with WebAudio.
- Serve locally with `node serve.ts` and open http://localhost:8080.
- Screenshots: `?shot=cover|puzzle|cook|ending` stages each scene
  deterministically (fixed seed), each with its own camera framing.
