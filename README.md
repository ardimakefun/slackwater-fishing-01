# slackwater-fishing-01

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/ardimakefun/slackwater-fishing-01/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/ardimakefun/slackwater-fishing-01/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

SLACKWATER — read the surge, give slack, land it. A tide-pool fishing game where the catch is won by reading, not mashing: cast to a depth band (shallow / mid-water / deep), learn each species' nibble tell and hook only the true bite, then fight on line tension — reel while the needle sits in the green, release into every telegraphed surge, and steer the fish away from marked snags while the current drags your lure. Three tide spots (Kelp Shallows, Sunken Arch, Moonpool) and four times of day decide which of the twelve species bite; every landed fish is counted, weighed and entered in the tide ledger, and shells buy rod, line, lure and net upgrades in the tackle shop before the day's casts run out. Keyboard and mouse, fully offline, no assets — every fish, kelp strand and god ray is drawn in code.

## Run it

```sh
python3 -m http.server 8080 --directory game
# open http://localhost:8080
```

Hand in / grade locally (Node 22):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Controls: hold mouse/SPACE charge cast, release throw, W/S lure depth, SPACE/click hook the bite, hold reel / release on surge, A/D steer, 1/2/3 spots, B ledger & shop, M mute.

---

<sub>Entered on [make.fun](https://make.fun/?ref=0vh6bwht&utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>
