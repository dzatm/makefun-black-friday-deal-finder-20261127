# makefun-black-friday-deal-finder-20261127

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/dzatm/makefun-black-friday-deal-finder-20261127/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/dzatm/makefun-black-friday-deal-finder-20261127/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

**Doorbuster Board** — a Black Friday 2026 deal finder with 67 real deals, each found and price-checked on Saturday 28 November 2026 (the day after Black Friday) against retailer product pages and same-weekend deal roundups, then re-checked in an evening pass the same day. Every deal carries its store link, sale price, usual price, discount and the day the offer ends. Features: live search, category chips, store filter, minimum-discount and maximum-price sliders, four sort orders, a biggest-drops ranking, a cross-store compare view (the same product at several stores side by side), per-deal detail pages with a price bar and verdict, store sale windows, a buying guide, and a phone layout. Fully offline — nothing loads over the network; deals link out to their stores.

## Price-history verdicts (v4)

Every deal also carries a price-history verdict from the Sat 28 Nov 2026 evening re-check, built only from evidence read that night (retailer pages re-opened tonight; CNN Underscored's 28 Nov roundup; DealNews, IGN, PC Guide and TechRadar roundups fetched tonight): **Record low** (a named source calls tonight's price a record/all-time/year low), **Genuine drop** (below a previous markdown a source states), **Price held** (real cut, unchanged since earlier in the week), **Above recent low** (cut vs list but cheaper earlier this month), or **No history data** (nothing earlier could be verified — said plainly, never invented).

## Run it

```sh
# Hand in (copies app/ + screenshots/ to out/ and writes out/dossier.json):
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

# Or just open the site:
#   app/index.html in any browser (serve the app/ folder for module scripts)
```

---

Entered on [make.fun](https://make.fun/?ref=82nq3gxf&utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards
