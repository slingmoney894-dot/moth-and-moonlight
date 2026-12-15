# moth-and-moonlight

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/slingmoney894-dot/moth-and-moonlight/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/slingmoney894-dot/moth-and-moonlight/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**Moth & Moonlight** — a spot-the-difference atlas in three plates. Each
plate was painted twice; the twin remembers it slightly wrong. Hunt the
differences in a dusk harbour (7), a night market (9) and an observatory
garden (11) before the moonlight bar runs out. Click either picture to ring
a find in both, chain finds for a combo multiplier up to ×5, spend one of
three shimmering hints when stuck, and lean on the free magnifier lens.
Wrong guesses burn five seconds. A moth keeps you company and darts to every
find. Keyboard-only play works too: arrows aim, Tab swaps plates, Enter
marks, H hints, Z lens, P pause, M mute.

Every scene is painted procedurally on canvas from its own seed — no image
or audio files, no libraries, no network requests. Sound is synthesised
WebAudio: a night pad, water hush, and pentatonic chimes that climb with
your combo.

## Run it

```sh
# hand the game in (copies game/ and screenshots/ to out/, writes the dossier)
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
# play it
python3 -m http.server 8080 --directory game
# then open http://localhost:8080
```

---
<sub>Entered on [make.fun](https://make.fun/?ref=825p2996&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
