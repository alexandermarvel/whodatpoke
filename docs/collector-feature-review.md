# Collector feature review — November 15, 2026

This review uses the competitors' public pages. Product claims below describe what those pages advertise; no paid account or private application data was accessed.

## Implemented in this pass

- Artwork-led expansion tiles in the explorer sidebar, inspired by the supplied MythicDrake reference: dark fades, angular art masks, narrow era-colored rails, and restrained hover lighting. Artwork is decorative Pokémon imagery, not an official set cover.
- All Sets navigation and a separate directory containing 221 catalog sets in 21 authoritative TCGdex series. Includes era jump links, set search, era filter, chronological era order, collected-card progress, and a started-sets filter.
- Generated transparent typographic PNG headers for all 21 series. Original PNGs are retained under `assets/eras`; optimized transparent WebP files are used for delivery. Prompt set and generation method are recorded in `assets/eras/prompts.json`.
- Missing-card filter alongside Owned and Watchlist.
- JSON collection/watchlist export and validated, additive restore. Restore merges IDs and never removes the collection already on the device. Invalid files are rejected.

## Useful competitor patterns

### PokéData

Public pages separate cards from sealed products, distinguish language catalogs, surface raw pricing, and provide collection/showcase navigation. Vintage sets also distinguish important printings such as first edition and shadowless.

Sources: https://www.pokedata.io/ ; https://www.pokedata.io/collection

Implications: prioritize printing-specific ownership and cost tracking before combining raw, first-edition, or graded values. Add sealed inventory as its own product type, rather than representing a booster box as a card. English/Japanese/Chinese printing catalogs should remain distinct.

### Pokellector

Its browse page groups sets by named series, and its home page emphasizes card checklists and English/Japanese browsing. The direct path from era to expansion to card list is especially useful for completing a binder.

Sources: https://www.pokellector.com/sets ; https://www.pokellector.com/

Implications: this pass adds series-grouped browsing and missing-card filtering. Next: define regular-set versus master-set completion, with reverse-holo, promo, and other variant requirements explicitly configurable.

### Collectr

The public website advertises portfolio tracking, cost basis and gain/loss, scanning, trade analysis, raw/graded comparisons, population reports, sold listings, and longer price histories. Its trade page describes quantities, condition/variant/grade, cash balancing, and manual price overrides.

Sources: https://www.getcollectr.com/ ; https://www.getcollectr.com/trade ; https://www.getcollectr.com/prices

Implications: collection state should evolve from a set of owned IDs into individual holdings: card ID, printing, quantity, condition, grading company/grade, acquisition date, price paid, currency, and fees. Keep quote provenance and missing coverage visible.

## Recommended next build order

1. **Holdings ledger:** quantities, printing, condition, acquisition cost/date, notes, and migration of existing saved IDs. Then show priced holdings value, cost basis, and unrealized gain/loss with currency and coverage clearly identified.
2. **Master-set checklists:** optional variant requirements, missing variants, duplicate quantities, and completion by era. Do not equate owning one card with owning every printing.
3. **Trade desk:** two itemized sides using matching printing/condition quotes, quantity controls, manual overrides, cash balancing, and a shareable summary. Exclude unknown prices from the final verdict rather than treating them as zero.
4. **Verified sold comps and graded feeds:** provider agreement, backend credential storage, PSA/TAG/BGS/CGC identifiers, sale dates, sample counts, grade populations, and outlier handling. Current public TCGdex quotes do not fill these requirements.
5. **Account-backed portfolios and alerts:** sync, authentication, export/delete controls, consent and email configuration, alert rules, and a durable price-history store. Real history and alerts require a backend job, not a decorative chart.
6. **Sealed catalog, multilingual printings, and scanning:** separate product models and data agreements; scanning should confirm exact set/printing before updating inventory.

Design rule: only add a metric when its data and calculation can be explained. Preserve unknown prices, quote dates, currencies, and coverage. The browsing interface should remain focused on artwork and the collector's next useful action.

## Catalog maintenance

`archive-data.js` is a dated public TCGdex series snapshot, including exact set membership (for example, Southern Islands belongs to Neo in this source). The explorer still fetches live set/card data. Refresh the snapshot when new series/sets arrive. This is the source's available English catalog, not a guarantee of every promotional printing ever released.
