# Catalog artwork coverage

For the later artwork audit across all supported card editions, see [Multilingual card artwork](edition-artwork.md).

Reviewed 2026-11-18. This audit covers **221 English set checklists and 23,912 card entries**. 1,781 entries had no supplied card-image URL; **1,780 now have locally stored, matched scans**. 0 remain unresolved. This is a metadata-and-replacement audit, not a claim that every remote primary CDN URL is always available.

## Matching and image handling

- Match the same expansion, normalized card name, and collector number. Explicit aliases connect the catalogs’ different IDs. No global Pokémon-name substitution is used.
- Classic Collection uses catalog indices instead of printed original numbers; matches stay within that exact collection and require an unambiguous card identity.
- My First Battle uses its own simplified-game scans, not regular TCG reprints. Yellow A cards match their original expansion and alternate printed number. Pocket cards with an omitted ex suffix match the same exact set and number.
- Known generic card-back images are rejected even when their dimensions are valid. Representative contact sheets were visually reviewed; this does not certify every printing detail of every source image.
- Assets contain original scans, resized and encoded to WebP. No card illustration, border, logo, number, or missing section is generated. Prices, IDs used for pricing, collection IDs, and card text are unchanged.
- Replacements are English-edition-only. Foreign cards never silently receive English artwork.
- The explorer, popup, full page, saved collection and card quiz share image recovery. A failed primary image tries the verified alternate before showing unavailable.
- Primary reference data: [Pokémon TCG dataset](https://github.com/PokemonTCG/pokemon-tcg-data); supplementary original image identities: [Scrydex catalog](https://scrydex.com/pokemon/expansions). Every recovered card retains its source URL in `card-artwork-data.js`.

## Set artwork

30 sets lacked usable graphics before this pass; 4 remain unresolved. A real same-set card is used where there is no supplied standalone logo. Empty source checklists do not receive invented cards or logos.

| Set | Missing card URLs before | Recovered scans | Remaining |
| --- | ---: | ---: | ---: |
| Miscellaneous Promos · miscp | 1 | 1 | 0 |
| Jumbo cards · jumbo | 0 | 0 | 0 |
| Base Set · base1 | 0 | 0 | 0 |
| Jungle · base2 | 0 | 0 | 0 |
| Wizards Black Star Promos · basep | 0 | 0 | 0 |
| W Promotional · wp | 0 | 0 | 0 |
| Fossil · base3 | 0 | 0 | 0 |
| Base Set 2 · base4 | 0 | 0 | 0 |
| Team Rocket · base5 | 0 | 0 | 0 |
| Neo Genesis · neo1 | 0 | 0 | 0 |
| Neo Discovery · neo2 | 0 | 0 | 0 |
| Southern Islands · si1 | 0 | 0 | 0 |
| Neo Revelation · neo3 | 0 | 0 | 0 |
| Neo Destiny · neo4 | 0 | 0 | 0 |
| Gym Heroes · gym1 | 0 | 0 | 0 |
| Gym Challenge · gym2 | 0 | 0 | 0 |
| Legendary Collection · lc | 0 | 0 | 0 |
| Sample · sp | 0 | 0 | 0 |
| Expedition Base Set · ecard1 | 0 | 0 | 0 |
| Best of game · bog | 9 | 9 | 0 |
| Aquapolis · ecard2 | 40 | 40 | 0 |
| Skyridge · ecard3 | 32 | 32 | 0 |
| EX trainer Kit (Latias) · tk-ex-latia | 10 | 10 | 0 |
| EX trainer Kit (Latios) · tk-ex-latio | 10 | 10 | 0 |
| EX trainer Kit 2 (Minun) · tk-ex-m | 12 | 12 | 0 |
| EX trainer Kit 2 (Plusle) · tk-ex-p | 12 | 12 | 0 |
| DP trainer Kit (Manaphy) · tk-dp-m | 12 | 12 | 0 |
| DP trainer Kit (Lucario) · tk-dp-l | 11 | 11 | 0 |
| HS trainer Kit (Gyarados) · tk-hs-g | 30 | 30 | 0 |
| HS trainer Kit (Raichu) · tk-hs-r | 30 | 30 | 0 |
| BW trainer Kit (Excadrill) · tk-bw-e | 30 | 30 | 0 |
| BW trainer Kit (Zoroark) · tk-bw-z | 30 | 30 | 0 |
| XY trainer Kit (Noivern) · tk-xy-n | 30 | 30 | 0 |
| XY trainer Kit (Sylveon) · tk-xy-sy | 30 | 30 | 0 |
| XY trainer Kit (Wigglytuff) · tk-xy-w | 30 | 30 | 0 |
| XY trainer Kit (Bisharp) · tk-xy-b | 30 | 30 | 0 |
| XY trainer Kit (Latias) · tk-xy-latia | 30 | 30 | 0 |
| XY trainer Kit (Latios) · tk-xy-latio | 30 | 30 | 0 |
| XY trainer Kit (Pikachu Libre) · tk-xy-p | 30 | 30 | 0 |
| XY trainer Kit (Suicune) · tk-xy-su | 30 | 30 | 0 |
| SM trainer Kit (Alolan Raichu) · tk-sm-r | 30 | 30 | 0 |
| SM trainer Kit (Lycanroc) · tk-sm-l | 18 | 18 | 0 |
| DP Black Star Promos · dpp | 0 | 0 | 0 |
| Diamond & Pearl · dp1 | 0 | 0 | 0 |
| Mysterious Treasures · dp2 | 0 | 0 | 0 |
| Secret Wonders · dp3 | 0 | 0 | 0 |
| Great Encounters · dp4 | 0 | 0 | 0 |
| Majestic Dawn · dp5 | 0 | 0 | 0 |
| Legends Awakened · dp6 | 0 | 0 | 0 |
| Stormfront · dp7 | 0 | 0 | 0 |
| Ruby & Sapphire · ex1 | 0 | 0 | 0 |
| Sandstorm · ex2 | 0 | 0 | 0 |
| Dragon · ex3 | 0 | 0 | 0 |
| Team Magma vs Team Aqua · ex4 | 0 | 0 | 0 |
| Hidden Legends · ex5 | 0 | 0 | 0 |
| Poké Card Creator Pack · ex5.5 | 5 | 5 | 0 |
| FireRed & LeafGreen · ex6 | 0 | 0 | 0 |
| Team Rocket Returns · ex7 | 0 | 0 | 0 |
| Deoxys · ex8 | 0 | 0 | 0 |
| Emerald · ex9 | 0 | 0 | 0 |
| Unseen Forces · ex10 | 0 | 0 | 0 |
| Unseen Forces Unown Collection · exu | 28 | 28 | 0 |
| Delta Species · ex11 | 0 | 0 | 0 |
| Legend Maker · ex12 | 0 | 0 | 0 |
| Holon Phantoms · ex13 | 0 | 0 | 0 |
| Crystal Guardians · ex14 | 0 | 0 | 0 |
| Dragon Frontiers · ex15 | 0 | 0 | 0 |
| Power Keepers · ex16 | 0 | 0 | 0 |
| Nintendo Black Star Promos · np | 0 | 0 | 0 |
| POP Series 1 · pop1 | 0 | 0 | 0 |
| POP Series 2 · pop2 | 0 | 0 | 0 |
| POP Series 3 · pop3 | 0 | 0 | 0 |
| POP Series 4 · pop4 | 0 | 0 | 0 |
| POP Series 5 · pop5 | 0 | 0 | 0 |
| POP Series 6 · pop6 | 2 | 2 | 0 |
| POP Series 7 · pop7 | 0 | 0 | 0 |
| POP Series 8 · pop8 | 0 | 0 | 0 |
| POP Series 9 · pop9 | 0 | 0 | 0 |
| Platinum · pl1 | 0 | 0 | 0 |
| Rising Rivals · pl2 | 1 | 1 | 0 |
| Supreme Victors · pl3 | 0 | 0 | 0 |
| Arceus · pl4 | 0 | 0 | 0 |
| Pokémon Rumble · ru1 | 0 | 0 | 0 |
| HeartGold SoulSilver · hgss1 | 0 | 0 | 0 |
| HGSS Black Star Promos · hgssp | 9 | 9 | 0 |
| Unleashed · hgss2 | 0 | 0 | 0 |
| Undaunted · hgss3 | 0 | 0 | 0 |
| Triumphant · hgss4 | 0 | 0 | 0 |
| Call of Legends · col1 | 0 | 0 | 0 |
| Black & White · bw1 | 0 | 0 | 0 |
| BW Black Star Promos · bwp | 3 | 3 | 0 |
| Emerging Powers · bw2 | 0 | 0 | 0 |
| Noble Victories · bw3 | 0 | 0 | 0 |
| Next Destinies · bw4 | 0 | 0 | 0 |
| Dark Explorers · bw5 | 0 | 0 | 0 |
| Dragons Exalted · bw6 | 0 | 0 | 0 |
| Dragon Vault · dv1 | 0 | 0 | 0 |
| Boundaries Crossed · bw7 | 0 | 0 | 0 |
| Plasma Storm · bw8 | 0 | 0 | 0 |
| Plasma Freeze · bw9 | 0 | 0 | 0 |
| Plasma Blast · bw10 | 0 | 0 | 0 |
| Legendary Treasures · bw11 | 0 | 0 | 0 |
| Radiant Collection · rc | 0 | 0 | 0 |
| XY Black Star Promos · xyp | 3 | 3 | 0 |
| Kalos Starter Set · xy0 | 0 | 0 | 0 |
| Yellow A Alternate · xya | 6 | 6 | 0 |
| XY · xy1 | 0 | 0 | 0 |
| Flashfire · xy2 | 0 | 0 | 0 |
| Furious Fists · xy3 | 0 | 0 | 0 |
| Phantom Forces · xy4 | 0 | 0 | 0 |
| Primal Clash · xy5 | 0 | 0 | 0 |
| Double Crisis · dc1 | 0 | 0 | 0 |
| Roaring Skies · xy6 | 0 | 0 | 0 |
| Ancient Origins · xy7 | 0 | 0 | 0 |
| BREAKthrough · xy8 | 1 | 1 | 0 |
| BREAKpoint · xy9 | 0 | 0 | 0 |
| Generations · g1 | 0 | 0 | 0 |
| Fates Collide · xy10 | 0 | 0 | 0 |
| Steam Siege · xy11 | 0 | 0 | 0 |
| Evolutions · xy12 | 0 | 0 | 0 |
| McDonald's Collection 2011 · 2011bw | 12 | 12 | 0 |
| McDonald's Collection 2012 · 2012bw | 12 | 12 | 0 |
| McDonald's Collection 2014 · 2014xy | 12 | 12 | 0 |
| McDonald's Collection 2015 · 2015xy | 12 | 12 | 0 |
| McDonald's Collection 2016 · 2016xy | 12 | 12 | 0 |
| McDonald's Collection 2017 · 2017sm | 12 | 12 | 0 |
| McDonald's Collection 2018 · 2018sm | 12 | 12 | 0 |
| McDonald's Collection 2019 · 2019sm | 12 | 12 | 0 |
| McDonald's Collection 2021 · 2021swsh | 25 | 25 | 0 |
| McDonald's Collection 2022 · 2022swsh | 15 | 15 | 0 |
| McDonald's Collection 2023 · 2023sv | 15 | 15 | 0 |
| McDonald's Collection 2024 · 2024sv | 15 | 15 | 0 |
| SVP Black Star Promos · svp | 34 | 34 | 0 |
| Scarlet & Violet · sv01 | 0 | 0 | 0 |
| Scarlet & Violet Energy · sve | 24 | 24 | 0 |
| Paldea Evolved · sv02 | 0 | 0 | 0 |
| Obsidian Flames · sv03 | 0 | 0 | 0 |
| 151 · sv03.5 | 0 | 0 | 0 |
| My First Battle · mfb | 34 | 34 | 0 |
| Paradox Rift · sv04 | 0 | 0 | 0 |
| Paldean Fates · sv04.5 | 0 | 0 | 0 |
| Temporal Forces · sv05 | 0 | 0 | 0 |
| Twilight Masquerade · sv06 | 0 | 0 | 0 |
| Shrouded Fable · sv06.5 | 0 | 0 | 0 |
| Stellar Crown · sv07 | 0 | 0 | 0 |
| Surging Sparks · sv08 | 0 | 0 | 0 |
| Prismatic Evolutions · sv08.5 | 0 | 0 | 0 |
| Journey Together · sv09 | 0 | 0 | 0 |
| Destined Rivals · sv10 | 0 | 0 | 0 |
| Black Bolt · sv10.5b | 0 | 0 | 0 |
| White Flare · sv10.5w | 0 | 0 | 0 |
| Promos-A · P-A | 27 | 27 | 0 |
| Genetic Apex · A1 | 0 | 0 | 0 |
| Mythical Island · A1a | 0 | 0 | 0 |
| Space-Time Smackdown · A2 | 0 | 0 | 0 |
| Triumphant Light · A2a | 0 | 0 | 0 |
| Shining Revelry · A2b | 0 | 0 | 0 |
| Celestial Guardians · A3 | 0 | 0 | 0 |
| Extradimensional Crisis · A3a | 0 | 0 | 0 |
| Eevee Grove · A3b | 0 | 0 | 0 |
| Wisdom of Sea and Sky · A4 | 0 | 0 | 0 |
| Secluded Springs · A4a | 0 | 0 | 0 |
| Mega Rising · B1 | 0 | 0 | 0 |
| Crimson Blaze · B1a | 1 | 1 | 0 |
| Fantastical Parade · B2 | 0 | 0 | 0 |
| Paldean Wonders · B2a | 131 | 131 | 0 |
| SWSH Black Star Promos · swshp | 22 | 22 | 0 |
| Sword & Shield · swsh1 | 0 | 0 | 0 |
| Rebel Clash · swsh2 | 0 | 0 | 0 |
| Darkness Ablaze · swsh3 | 0 | 0 | 0 |
| Pokémon Futsal 2020 · fut2020 | 0 | 0 | 0 |
| Champion's Path · swsh3.5 | 0 | 0 | 0 |
| Vivid Voltage · swsh4 | 0 | 0 | 0 |
| Shining Fates · swsh4.5 | 0 | 0 | 0 |
| Shining Fates Shiny Vault · swsh4.5sv | 122 | 122 | 0 |
| Battle Styles · swsh5 | 0 | 0 | 0 |
| Chilling Reign · swsh6 | 0 | 0 | 0 |
| Evolving Skies · swsh7 | 0 | 0 | 0 |
| Celebrations · cel25 | 1 | 1 | 0 |
| Celebrations Classic Collection · cel25cc | 25 | 25 | 0 |
| Fusion Strike · swsh8 | 0 | 0 | 0 |
| Brilliant Stars Trainer Gallery · swsh9tg | 30 | 30 | 0 |
| Brilliant Stars · swsh9 | 0 | 0 | 0 |
| Astral Radiance Trainer Gallery · swsh10tg | 30 | 30 | 0 |
| Astral Radiance · swsh10 | 0 | 0 | 0 |
| Pokémon GO · swsh10.5 | 0 | 0 | 0 |
| Lost Origin Trainer Gallery · swsh11tg | 30 | 30 | 0 |
| Lost Origin · swsh11 | 0 | 0 | 0 |
| Silver Tempest Trainer Gallery · swsh12tg | 30 | 30 | 0 |
| Silver Tempest · swsh12 | 0 | 0 | 0 |
| Crown Zenith · swsh12.5 | 0 | 0 | 0 |
| Crown Zenith Galarian Gallery · swsh12.5gg | 70 | 70 | 0 |
| Mega Evolution Energy · mee | 16 | 16 | 0 |
| Mega Evolution · me01 | 0 | 0 | 0 |
| MEP Black Star Promos · mep | 112 | 112 | 0 |
| Phantasmal Flames · me02 | 0 | 0 | 0 |
| Ascended Heroes · me02.5 | 0 | 0 | 0 |
| Perfect Order · me03 | 0 | 0 | 0 |
| Chaos Rising · me04 | 0 | 0 | 0 |
| Pitch Black · me05 | 0 | 0 | 0 |
| 30th Classic Collection · 30th-c | 30 | 30 | 0 |
| 30th Celebration · 30th | 0 | 0 | 0 |
| Delta Reign · me06 | 0 | 0 | 0 |
| SM Black Star Promos · smp | 67 | 67 | 0 |
| Sun & Moon · sm1 | 0 | 0 | 0 |
| Guardians Rising · sm2 | 1 | 1 | 0 |
| Burning Shadows · sm3 | 0 | 0 | 0 |
| Shining Legends · sm3.5 | 78 | 78 | 0 |
| Crimson Invasion · sm4 | 0 | 0 | 0 |
| Ultra Prism · sm5 | 0 | 0 | 0 |
| Forbidden Light · sm6 | 6 | 6 | 0 |
| Celestial Storm · sm7 | 0 | 0 | 0 |
| Dragon Majesty · sm7.5 | 78 | 78 | 0 |
| Lost Thunder · sm8 | 0 | 0 | 0 |
| Team Up · sm9 | 0 | 0 | 0 |
| Detective Pikachu · det1 | 1 | 0 | 0 |
| Unbroken Bonds · sm10 | 0 | 0 | 0 |
| Unified Minds · sm11 | 0 | 0 | 0 |
| Hidden Fates Shiny Vault · sma | 0 | 0 | 0 |
| Hidden Fates · sm115 | 0 | 0 | 0 |
| Cosmic Eclipse · sm12 | 0 | 0 | 0 |

## Remaining card-image gaps


- **Excluded det1-25**: Lt. Yoshida is a Japanese Great Detective Pikachu promo, mistakenly listed in the English set. No English scan is substituted. [Source](https://github.com/tcgdex/cards-database/issues/2589).

See [structured coverage report](artwork-coverage.json) for exact unresolved identities. The missing scans are retained as gaps; no similarly named expansion card is substituted.

## Rebuild and verify

Run `node scripts/audit-catalog-artwork.cjs`, `node scripts/research-artwork-sources.cjs`, `node scripts/research-artwork-exceptions.cjs`, `node scripts/resolve-catalog-artwork.cjs`, then `node scripts/import-catalog-artwork.cjs` and `node scripts/build-catalog-artwork.cjs`. Research/download caches are excluded from Git and deployment. Only the optimized assets, browser manifest and coverage report are shipped.

Verification: `node scripts/artwork-data-check.cjs` checks all replacement files, source identities, pricing isolation and language boundaries. `node scripts/artwork-smoke.cjs` checks real app renderers, failed-primary recovery, saved cards, punctuation IDs, zoom, nine viewport widths and file previews. Both use the bundled Node dependencies through `NODE_PATH`; the browser check requires Playwright, Edge and the local server on port 4173.
