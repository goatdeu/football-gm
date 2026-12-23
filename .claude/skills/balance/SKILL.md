---
name: balance
description: Measure how realistic Football GM is over several seasons - goals, results, money, wages, sackings, player ratings. Use for questions like "is it too easy", "too many goals", "everyone is broke".
---
# Balance check

1. Run `node tools/balance.mjs --seasons 3 --seeds 1,2,3` (about 25 seconds per season and seed; more nations take longer).
2. Compare with real football and with the last known numbers. Say what is off, in plain words, and by how much.
3. To change something, hand it to `fgm-balance` with the exact number to move and what must stay the same.
4. Report before and after from the same seeds.
