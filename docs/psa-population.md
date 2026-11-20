# PSA populations

The Card Explorer popup, Cards by Pokémon popup, and full card record share the same population panel. Each lookup uses the TCGdex card ID, card edition, printing type, subtype, foil, size, and stamp list. An unmatched printing shows dashes and a direct [PSA Population Report lookup](https://www.psacard.com/Pop/Search). Counts of zero appear only when the source explicitly supplies zero. Digital card records have no physical population panel.

The initial dataset contains 12 exact English printings from public PSA CardFacts and Cert Verification pages. For example, [first-edition Charizard](https://www.psacard.com/cardfacts/non-sports-cards/1999-nintendo-pokemon-game/charizard-holo-1st-edition-4/605253) and [shadowless Charizard](https://www.psacard.com/cardfacts/non-sports-cards/1999-nintendo-pokemon-game/charizard-holo-shadowless-4/605254/) have separate records. Cert pages supply counts for their displayed grade, so those rows can have partial grade coverage. All source links remain attached to the data. The checked date is when the source was checked. Counts describe PSA's reported grading population and may change.

## Expand coverage

A catalog-wide import needs a feed licensed for display and an exact provider-to-TCGdex printing crosswalk. [GemRate's partner API](https://www.gemrate.com/partner) and [Scrydex's English Pokémon population API](https://scrydex.com/docs/getting-started/pop-reports) are documented options. Keep provider keys outside the static site.

After checking source rights and matching IDs, normalize the export to a JSON array. Each row supplies the fields `edition`, `cardId`, `printing`, `checked` (YYYY-MM-DD), `grades` (a grade-to-count map), optional `total`, and `sources` (URL and optional grade or label). A printing has `type`, `size`, `stamp` (possibly empty), and the exact `subtype` and `foil` when present. For example, the printing selector for English 1st Edition Base Set Charizard maps to `{"type":"holo","subtype":"shadowless","size":"standard","stamp":["1st-edition"]}`. Only supply a total when the provider reports one for the exact matched printing. Leave unsupported grades out of the export.

Run `node scripts/import-psa-population.cjs matched-snapshots.json` for a dry run. Append `--write` to merge verified rows into the static population data. It rejects duplicates, conflicting same-day snapshots, missing source links, and invalid totals. It preserves newer snapshots already present. Inspect the updated card record in local preview before publishing.
