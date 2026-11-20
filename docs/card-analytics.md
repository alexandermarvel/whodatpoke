# Advanced Card Analytics

## Research and choices

[TCGplayer Market Price](https://help.tcgplayer.com/hc/en-us/articles/213588017-TCGplayer-Market-Price) summarizes recent sales. [TCGCSV](https://tcgcsv.com/docs) publishes historical snapshots. The dashboard compiles existing local archives into a finish-specific screening index, then loads exact daily or sampled observations from the existing history buckets when someone inspects a result.

The [PSA Price Guide](https://www.psacard.com/priceguide) provides dated estimates. Its Base Set, Jungle, and Fossil entries complement the existing PSA 10 quiz guide sample with 50 matching PSA 9 estimates. The raw-to-PSA comparisons use the exact English first-edition finish and use dollars or a price multiple. Base Set first-edition guide estimates can be compared against each other. The current raw cross-reference only verifies the ordinary Base Set holo for those cards.

The auction view reads the existing source-linked ledger for two Base Set Charizard printings. It uses the latest recorded individual sale per grade, with its date and source, rather than an average or a current market quote.

[Pokémon Price Tracker](https://www.pokemonpricetracker.com/graded-pokemon-card-api) documents grade-specific summaries and sale records and is a candidate for broader coverage. Before adding a feed, verify redistribution rights, exact printings, exact designations, comparable history periods, and coverage for each grader. [PriceCharting's documented API](https://www.pricecharting.com/api-documentation) supplies current pricing only. TAG 10, CGC Pristine 10, and Beckett Black Label 10 currently have filter controls and an explicit coverage gap.

## Calculations and refresh

- **Returns.** Percentage or dollar change between the latest available points on or before each as-of boundary. The current cutoff accepts up to 7 days of lag. The earlier boundary accepts up to 10 days. The preceding annual baseline accepts up to 36 days because of older monthly sampling.
- **Momentum.** Current return minus the prior equal-length return, in percentage points. The two windows share an observed boundary.
- **Set-relative.** Return minus the expansion median, in percentage points. Each contributing card supplies one primary finish, with at least five qualifying cards in the expansion. Budget and search filters do not change the benchmark.
- **Grade spread and multiple.** Comparison minus baseline and comparison divided by baseline. The raw, guide, and auction dates remain visible. The calculations do not include fees.
- **Rules.** All active min/max rules must pass. An active bound excludes rows with a missing quote for that precise printing and grade.

Run `node scripts/build-card-analytics.cjs` after refreshing raw fallbacks, historical buckets, or the existing graded source inputs. The read-only inputs are the same local English set checklists and generated pricing data used elsewhere in the site. The generated `data/card-analytics.js` loads only on the analytics page and also supports the local file preview.
