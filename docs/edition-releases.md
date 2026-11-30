# Regional expansion products and acquisition

This pass adds edition-specific product shelves in 11 printed languages. The shelf uses the same layout and hover effect as English. It shows up to four products, preferring verified specialty products with fixed promos to booster boxes or packs. Digital sets and All Cards do not get a physical product shelf. The archive does not pass off a US or English box as a counterpart from another market.

## Scope of the audit

The [coverage ledger](edition-release-coverage.json) counts catalog entries by **printed edition**, not by unique artwork. A standard route applies to the ordinary booster pool, not every special finish. A record in the separate numbered-card column was researched individually, and may represent a specific promo or alternate finish.

| Edition | Product shelves | Standard set routes | Individually reviewed records |
| --- | ---: | ---: | ---: |
| German | 54 | 129 | 8 |
| French | 52 | 129 | 8 |
| Spanish | 50 | 84 | 8 |
| Italian | 59 | 86 | 8 |
| Brazilian Portuguese | 48 | 84 | 6 |
| Dutch | 3 | 3 | 1 |
| Russian | 8 | 8 | 0 |
| Japanese | 97 | 97 | 12 |
| Korean | 84 | 75 | 0 |
| Traditional Chinese | 47 | 47 | 0 |
| Simplified Chinese | 39 | 39 | 3 |

The 781 standard routes cover **106,219 edition-specific checklist entries**. Some widely released Western sets have an identified booster pool but no verified local wrapper image yet; the details link to an edition reference in those cases. Stamped, oversized, promo, and special foil printings require more specific evidence and may still show “Research pending.” No odds, production interval, end date, or inventory was inferred from the package.

## Examples and evidence

- [Japanese Pokémon Card 151](https://www.pokemon-card.com/ex/sv2a/) lists both card-file sets, the June 16, 2023 launch, and the 7-card packs. The starters **059–061/SV-P** are fixed mirror promos in both file sets, not pack pulls. The [Yu Nagaba campaign](https://www.pokemon-card.com/info/003911.html) is separate: one of nine cards in a qualifying-purchase promo pack.
- [Korean 151](https://pokemoncard.co.kr/card/551) and [Traditional Chinese 151](https://asia.pokemon-card.com/tw/archive/special/card/sv2a/) have different local launch dates and artwork. [Taiwan’s official product directory](https://asia.pokemon-card.com/tw/products/) provides a caption and package image for its matched expansion covers.
- [Mainland China's anniversary catalog](https://campaign-30th.pokemon.cn/products/30th-celebration/) documents the Simplified Chinese 30th Celebration pack. The three [First Partner Display Sets](https://www.pokemon.cn/tcg/product/15454.html) have a separate card-specific distribution: promo numbers **066–068/SV-P**, each from its target Pokémon's box.
- The Western 151 poster, standard trainer box, numbered Alakazam/Zapdos, and premium collections are matched to actual regional releases such as the [French 151 gallery](https://www.pokemon.com/fr/jcc-pokemon/ecarlate-et-violet-151/) and the [Spanish release announcement](https://press.pokemon.com/es-MX/MEDIA-ALERT-Pokemon-Trading-Card-Game-Scarlet-Violet151-Expansion-Laun). The separate Brazilian **Mew ex & Mewtwo Special Collection** and Portuguese-only oversized Alakazam and Cosmos Abra/Kadabra are documented by the [Brazilian merchandise history](https://bulbapedia.bulbagarden.net/wiki/Scarlet_%26_Violet_Portuguese_TCG_Series_merchandise) and [Copag release coverage](https://copag.com.br/pokemon/blog/detalhes/nova-colecao-especial-escarlate-e-violeta-151).
- Historical and regional package records come from [PokeMerchandise’s language archive](https://pokemerchandise.com/guides/language-editions/) (including [Dutch Fossil](https://pokemerchandise.com/netherlands/sets/fossil/) and [Russian boosters](https://pokemerchandise.com/russia/booster-packs/)) and the existing Japanese PokéData catalog cache. A product needs a local edition, an unambiguous match to the set, a real packaging image and a clickable evidence link. The archive’s mixed-language market-price fields are not imported.
- Dutch **Base Set 8/102 Machamp** points to the [Dutch 2-Player Starter Set](https://pokemerchandise.com/products/base-set-2-player-starter-set-two-player-starter-set-nl-native-e4c12ed34192/), not the booster pool. Unverified local Machamp printings do not fall through to the set’s booster origin.

## Regeneration and checks

1. Use the cached CardCorpus edition crosswalks and PokéData Japanese metadata already used by the artwork pipelines. Run `node scripts/fetch-edition-release-pages.cjs` for the public regional evidence pages.
2. Run `node scripts/build-edition-releases.cjs`. This generates the 11 lazy-loaded manifests, the coverage totals and a local photo worklist.
3. Optional: `node scripts/download-edition-product-photos.cjs --limit=220` with Sharp installed. It resizes and, where the source has an explicit package crop, crops the documented reference; it does not invent or redraw the packaging. Then rebuild the manifests so they find the local WebPs. Uncached images fall back to the referenced source.
4. Run `node scripts/edition-release-check.cjs` and the existing edition browser smoke test. The browser check covers the German UI with a Simplified Chinese edition, both Japanese 151 promo boxes, file preview, link edition, mobile and widescreen layouts, and unchanged edition-specific pricing.
