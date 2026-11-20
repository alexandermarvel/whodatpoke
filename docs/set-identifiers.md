# Printed expansion identifiers

## What is shown

- **All Sets:** a printed-identifier badge on each expansion tile, separate from the large marketing logo.
- **Individual set header:** a larger rendition of the same mark with a source link and an explanation when appropriate.
- **Base Set:** no invented icon. Original Base Set cards have no expansion symbol. Its marketing logo, catalog abbreviation `BS`, and 1st Edition stamp are not substituted for an expansion symbol.
- **Modern international sets:** Scarlet & Violet and Mega Evolution use their printed expansion code, such as `SVI`, `MEW`, `SSP`, or `MEG`. The site's catalog IDs (`sv01`, `sv03.5`, etc.) are not displayed as printed codes.
- **Digital sets:** explicitly identified as digital rather than given a physical-card identifier.
- **Unavailable or unmatched data:** Unverified. Failed image requests are not replaced by the set logo, a Pokémon image, a rarity mark, or an inferred icon.

## Sources and checks

TCGdex set records distinguish `symbol`, `logo`, and `abbreviation.official`. All 221 available English set records were queried to classify these fields. Its raster symbol URLs were returning 404 responses during this implementation, so those URLs are retained for provenance but are not used as working images.

For legacy expansion artwork, the public PokémonTCG set dataset was matched to the exact expansion by ID/name, with five explicit cross-catalog aliases for HGSS expansions, Shining Legends, and Dragon Majesty. Valid image responses were decoded and saved locally as PNGs under `assets/set-symbols`. Color and geometry are preserved; there is no filter, recoloring, or generated replacement. A neutral pale backing makes black/transparent marks readable against the night sky.

The second dataset assigns a placeholder image to Base Set, which is deliberately ignored. Representative Jungle, Fossil, Team Rocket, Base Set 2, and modern-code examples were visually checked. Source matching and image decoding are not a claim that every historical printing or error variant was manually inspected.

Current English snapshot: 131 legacy symbol images, 30 modern codes, one explicit symbol-free Base Set, 15 digital sets, and 44 unverified entries. Many unverified entries are trainer kits, subcollections, or promotional groups whose catalog grouping does not establish a unique printed mark. See `set-identifier-data.js` for per-set metadata and image-source URLs.

Localized catalogs only reuse a local universal symbol when their exact symbol URL matches the source record. Otherwise the exact selected-language set metadata is fetched lazily, or the result remains unverified. No English symbol is mapped to an Asian expansion just because its name or Pokémon resembles another set.

## References

- Pokémon Support, recognizing expansion icons: https://support.pokemon.com/hc/en-us/articles/360001025274-How-do-I-use-the-Trading-Card-Game-database
- The Pokémon Company, transition to printed expansion/language codes: https://press.pokemon.com/en/releases/First-Expansion-of-the-Pokemon-Trading-Game-Scarlet-Violet-Series-Comi
- Original Base Set information and card list: https://bulbapedia.bulbagarden.net/wiki/Base_Set_(TCG)
- TCGdex set fields: https://tcgdex.dev/reference/set
- Exact legacy image-source records: https://github.com/PokemonTCG/pokemon-tcg-data/blob/master/sets/en.json

`scripts/identifier-smoke.cjs` checks directory coverage, Base Set's absent symbol, Jungle's local source image, SVI/MEW/SSP code selection, large-header rendering, absence of image recoloring, and five responsive widths.
