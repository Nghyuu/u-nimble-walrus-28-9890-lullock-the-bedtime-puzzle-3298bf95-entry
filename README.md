# Lullock — a bedtime puzzle that dims you to sleep

[![Lullock](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![Rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Nghyuu/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95-entry/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![Reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Nghyuu/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95-entry/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

One slow rotating puzzle for an adult winding down. Turn the soft glowing
ring — arrow keys, A / D, or drag — and gather the seven drifting motes into
its slots. With every mote that settles, the room grows a little darker and
the hum a little quieter. When the last mote rests, the session ends on a
short breathing cue: three slow breaths in and out, then goodnight.

No score, no timer, no fail state, no fast action, nothing that flashes or
startles. Just a ring, some light, and a slow breath.

## How to open

Serve `game/` with any static server and open `index.html`, for example:

```sh
cd game
python3 -m http.server 8080
```

Then open http://localhost:8080 in desktop Chrome. Everything runs offline:
vanilla JavaScript, no libraries, no network, and the soft tones are
synthesized with WebAudio in code.

## How to play

- **Arrow keys / A / D** — turn the ring gently left or right.
- **Drag** — turn the ring directly with the mouse.
- **R** — begin the session again.

A mote settles when a slot on the ring drifts close to it. Settle all seven
and the breathing cue begins.
