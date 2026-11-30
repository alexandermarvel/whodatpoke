# Card price history

The full card record (`card.html?id=base1-4&lang=en&edition=en`) now places artwork, a history chart, and current source quotes alongside each other. The popup remains a quick preview; selecting a price tile opens the full record.

When TCGdex lacks an English raw market quote, `card-market.js` can show a dated TCGplayer snapshot via TCGCSV. As of the **21 November 2026** snapshot, fallback quotes cover **20,582 of 21,432 physical entries** across 221 sets, up from 19,522. Coverage is counted per card with at least one quote, not per finish or variant. The ledger includes **277 exact variant quotes** for prerelease, Staff, Cosmos Holo, and Pokémon Horizons copies, plus **26 Pokémon Center-stamped prices**. The audit excludes 2,480 digital Pocket cards from physical market pricing. Some entries without a fallback can still have a direct quote. The grid labels archived prices and the card record shows the finish, date, and source. Positive live quotes take precedence. A different product, card edition, or special printing does not inherit the fallback.

`scripts/build-market-fallback.cjs` compiles the [set-level ledger](market-coverage.json) and `data/market-fallback-data.js`. It uses a [candidate product cross-reference](https://github.com/ZyzyThePizi/pokemon-price-data/blob/main/prices/tcgplayer-map.json), then verifies set, collector number and card name against [TCGplayer product metadata](https://tcgcsv.com/docs#products-collection) and the [bulk product catalog](https://github.com/HanClinto/tcgjson). Explicit exceptions retain separately verified product IDs. Prices come from locally cached TCGCSV snapshots and dated official group responses. English first-edition variants with a matching PSA guide entry can also display that dated guide estimate alongside the market snapshot. The auction history continues to represent individual sales.

## Imported coverage, 16 November 2026

- 4,324,013 historical market observations, 46,562 finish-specific series, 32,261 Pokémon TCGplayer products.
- 101 archive dates from 8 February 2024 through 15 November 2026. Daily sampling in the latest month, weekly sampling in the preceding year, monthly sampling further back. This is sampled available history, not every daily price since a card's release.
- Product totals include the source's Pokémon category. The card page only displays a series when its catalog record supplies an exact TCGplayer product ID and matching finish. These totals are not a promise that every catalog card or printing has coverage.
- English card editions and USD only for this initial historical import. Translated interface text does not imply historical pricing for translated card editions.

### Graded coverage, 19 November 2026

- 36 auction observations across four card identities: Base Set Charizard, Base Set Blastoise, Evolving Skies Umbreon VMAX #215, and Pokémon 151 Charizard ex #199. Sales come from Heritage Auctions, Fanatics Collect, and eBay auction results published by PSA.
- Available grade series include PSA 8/9/10, CGC Pristine 10 and Beckett Black Label 10, depending on the exact card and printing. TAG 10 remains an explicit coverage gap. The grade selector shows the number of available observations by grade.

## Sources and meaning

[TCGCSV](https://tcgcsv.com/faq) publishes dated TCGplayer market-price archives. They are source-reported ungraded market summaries, not individual transactions or condition-specific Near Mint prices. Connecting straight segments between dated snapshots does not supply daily prices in the gaps; exact imported dates and values are available in the observation table. Zero/null quotes are omitted.

The curated graded ledger records individual auction outcomes with venue, date, lot ID and source URL. These are dots, not an interpolated daily valuation index. Reported venue totals can include buyer premiums; there is no cross-venue fee adjustment. A historic auction result does not populate the separate current graded-price tiles.

Printing, finish, edition, grading company, grade and currency must match. Unlimited and first-edition prices are never combined. CGC Gem Mint 10 is not CGC Pristine 10; ordinary BGS Pristine 10 is not Black Label 10. Missing data is never substituted with a guessed grading multiplier or another card's price.

## Files and updating

- `scripts/import-tcgcsv-history.py`: import and compile public archives. Requires Python and `py7zr` (`python -m pip install --target .history-cache/python py7zr`). Run `python scripts/import-tcgcsv-history.py` to update. It checks the source timestamp at most once per local calendar day, reuses permanently cached immutable archives, identifies the application, and spaces new downloads two seconds apart. A 429 triggers a cooldown of at least ten minutes; uncached dates remain pending. `--cached-only` rebuilds without any network calls. For a market snapshot refresh without rebuilding the history charts, use `--snapshot-only` and then run `node scripts/build-market-fallback.cjs`.
- `.history-cache/`: ignored local archives, parsed data, Python libraries and import report. Never deployed.
- `data/price-history/catalog.js`: provenance, date coverage, counts, missing/pending archives and sampling description.
- `data/price-history/tcgplayer/*.js`: local product buckets, loaded on demand. Points are `[UTC epoch day, integer USD cents]`; bucket ID is `floor(productId / 100)`. Visitors load only the relevant bucket, not the full dataset. Script loading also supports the existing `file://` preview.
- `data/price-history/auction-records.js`: source-linked curated sale ledger. Add observations only after verifying the exact card/printing, grade, price, date, currency and lot. Multiple records may cite different sources; duplicate source/lot pairs are removed.
- `card-history.js` and `card-history.css`: chart rendering, range controls, keyboard and pointer inspection, table, and responsive layout.

Follow [TCGCSV's usage guidance](https://tcgcsv.com/docs): cache immutable archives once, throttle, identify the application and serve the generated data locally. Do not have site visitors call the archive provider. Import refreshes are currently manual; no recurring task or production deployment was added.

## Adding a second dataset later

Keep each provider's observations and methodology distinct. The chart's normalized series has `id`, `name`, `kind`, `currency`, `source`, `sourceUrl`, and `points: [{day, value, source?, sourceUrl?, lot?}]`. A market summary is `market-snapshot`; a realized auction is `auction-sale`. Provider valuation histories need their own labeled series, not fabricated auction records.

Add an ingestion adapter with an explicit provider-ID-to-card/printing map, normalize dates/currency without guessing, and preserve provenance. Keep API credentials server-side or in the local importer. Do not embed keys in static scripts. A future source selector can compare providers; do not splice differently defined values into one apparent price history. The existing current-price provider in `card-grades.js` remains separate.

PriceCharting was researched, but its compiled histories were not copied: its [terms](https://www.pricecharting.com/page/terms-of-service) require permission for pricing data in public software. No authenticated, paid, or blocked auction endpoints were bypassed.

## Verification

`node scripts/history-data-check.cjs` validates compiled buckets, dates, ordering, values, aggregate coverage, source ledger uniqueness, and exact sampled source-to-output agreement when the ignored source cache is present. `node scripts/history-smoke.cjs` exercises real local historical buckets against recorded card-catalog fixtures, grade/printing isolation, empty states, chart inspection, browser history, file previews, and responsive widths. Browser tests use the project's existing Playwright runtime.
