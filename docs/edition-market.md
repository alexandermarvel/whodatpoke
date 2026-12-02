# Edition-specific raw prices

Refreshed December 1, 2026: **18,948 localized card records** have at least one verified ungraded market quote:

| Printed edition | Cards priced | Priced variants | Marketplace |
| --- | ---: | ---: | --- |
| Japanese | 10,768 | 12,600 | TCGplayer · USD · November 30, 2026 |
| Simplified Chinese | 8,175 | 9,809 | Cardmarket · EUR · December 1, 2026 |
| French | 5 | 5 | Cardmarket · EUR · December 1, 2026 |

Other foreign editions do not yet have verified **market** snapshot coverage. Digital Pocket cards do not receive physical-market prices, and no new grading estimates or history were created.

The [English TCGplayer archive](https://tcgcsv.com/faq) was also refreshed through November 30. The exact-product fallback now covers **21,163 English card records**, up from 20,582. The importer recognizes era-specific marketplace titles (such as LV.X, Prime, LEGEND halves, Prism Star, and numbered alternate art). Trainer Kit halves sharing a name and collector number require a matching deck label. See the [English coverage ledger](market-coverage.json).

## How a quote is matched

- Start from the [localized artwork crosswalk](edition-artwork.md). A card joins to a published [CardCorpus variant quote](https://www.cardcorpus.com/docs/prices) by the source catalog, exact set, card, and printing ID; the quoted variant must have a corresponding product link. Exclude missing/nonpositive prices and listings associated with multiple printings or cards at the same marketplace and finish. For the French McDonald's releases, only the product groups specific to the French distribution qualify; ordinary Western Cardmarket guides that mix languages do not.
- A quote is the source-reported TCGplayer market value or Cardmarket guide value, not necessarily a completed sale or a live seller offer. A Cardmarket guide value is not labeled as a trend when the batch feed does not specify its basis. Product links and dates are visible in the card record.
- A quote is attached to the selected printing only when it matches. The details can list separately priced printings even if the selected one has no quote. When a card checklist has no printing data, the representative amount is labeled with its actual quoted finish. Catalog sort groups by currency, and set totals are one quoted printing per card with separate totals by currency. No foreign currency is converted or added to a USD total.
- Some categories have a marketplace page but no reliable language-specific price. The UI leaves the market value blank rather than substituting another language, another finish, or an asking price.

## Seller asks for additional printed editions

Through December 1, 2026: **6,386 card records** with **7,708 listings** observed in stock, reported in the source currency. These are individual asking prices, not market guides, completed sales, or graded prices.

| Printed edition | Cards | Example source |
| --- | ---: | --- |
| Spanish | 1,780 | [Universe TCG](https://www.universetcg.com/es/collections/pokemon-spanish) |
| Italian | 1,497 | [BSA Store](https://www.bsastore.it/collections/pokemon-carte-singole-ita) |
| Traditional Chinese | 148 | [TCGHOBBY](https://www.tcghobby.com/pages/pokemon-scarlet-violet-single-cards) |
| Korean | 547 | [K-TCG](https://k-tcg.com/product-category/korean-pokemon-individual-cards/?in_stock=1&ixwpse=1), [Universe TCG](https://www.universetcg.com/collections/pokemon-korean), [Uturi Trading](https://uturitrading.com/en/collections/cartes-unite-pokemon) |
| French | 140 | [Les Grands Gamins](https://boutique.lesgrandsgaminsparis.fr/gamme/cartes-a-l-unite), [L’Écrin des Légendes](https://lecrindeslegendes.com/shop/category/cartes-a-l-unite-pokemon-cartes-francaises-62), [Neyzer TCG](https://neyzertcg.com/collections/les-cartes-a-lunite-pokemon-francaise) |
| German | 854 | [Gate to the Games](https://www.gate-to-the-games.de/30-Jahre), [Mr. Collect](https://mr-collect.de/collections/mc-cards-pokemon), [DirriCards](https://dirricards.de/collections/pokemon-151-einzelkarten) |
| Dutch | 71 | [NekoTCG](https://www.nekotcg.nl/pokemon-kaarten/nederlands), [Rotterdam Comics](https://rotterdamcomics.com/products/pokemon-dutch-fossil-kabuto-1st-edition-50-62-trading-card) |
| Russian | 2 | [eBay listing](https://www.ebay.com/itm/298181310583) |
| Portuguese | 1,347 | [TCG Campina](https://www.tcgcampina.com.br/cartas/colecoes), [PivasTCG](https://pivastcg.com.br/?categoria=Cartas+avulsas), [Cardora](https://www.cardora.com.br/cartas-avulsas/) |

Shop listings must identify the edition, card name, set and collector number. Finish and condition are shown when supplied; a seller ask is not tied to the currently selected printing. The grid prefers a market quote when available, then sorts seller asks separately by currency. A seller ask never goes into a market total, price history, graded value or quiz answer.

To refresh shop feeds, run `node scripts/fetch-edition-retail.cjs --refresh` for the existing feeds, or `node scripts/fetch-public-retail.cjs --refresh` for first-party product listings on public collection pages. The latter also accepts `--only=<source-id>` for a targeted refresh. Both use bounded requests and keep prior snapshots if a source fails. Then run `node scripts/build-edition-retail.cjs` and `node scripts/edition-retail-check.cjs`. Run `node scripts/public-retail-check.cjs` after editing storefront parsers. Cached shop responses and exact artwork crosswalk inputs are local research files.

Individually reviewed offers in `scripts/edition-retail-reviewed.cjs` and storefront batches in `scripts/edition-retail-storefronts.cjs` must be rechecked against their product pages before their observation dates change. The displayed item price excludes shipping, installment totals, payment-method discounts, and ambiguous “from” prices. Browser clients load the generated index for the selected printed edition only. See the [seller coverage ledger](edition-retail-coverage.json).

## Refresh and verify

1. Rebuild the [localized artwork crosswalk](edition-artwork.md) if the catalog data changed.
2. Run `node scripts/import-edition-market.cjs --refresh` for a new snapshot. It makes one batched price request per 32 sets, reads the published marketplace mappings with limited concurrency, and stops on HTTP 429. The visitor's browser does not request the upstream pricing API.
3. Use `node scripts/import-edition-market.cjs --cached-only` to regenerate only from the ignored source cache.
4. Run `node scripts/edition-market-check.cjs` to validate the ledger, product identity, variant isolation, and currency boundaries. The edition browser smoke test also checks the Simplified Chinese grid, popup, and standalone card preview.

See the [machine-readable coverage report](edition-market-coverage.json) for exact counts per edition.
