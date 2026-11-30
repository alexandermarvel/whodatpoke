# Multilingual card artwork

Audited November 29, 2026. The archive has 12 card editions and 13 interface languages. Afrikaans is an interface translation and uses the English card edition by default. The earlier [English artwork audit](artwork-coverage.md) still applies; this pass does not replace the English scans or market data.

See [Edition-specific raw prices](edition-market.md) for the follow-up on sourced local-edition quotes.

| Existing edition | Previously missing scans restored | Remaining without a verified scan |
| --- | ---: | ---: |
| German | 4,965 | 678 |
| French | 2,962 | 894 |
| Spanish | 971 | 182 |
| Italian | 890 | 269 |
| Portuguese | 858 | 299 |
| Japanese | 8,760 | 514 |
| Traditional Chinese | 5,220 | 70 |
| **Total** | **24,626** | **2,906** |

This includes 1,347 localized TCG Pocket images. Another 75,563 cards with a primary image URL now have an edition-matched alternative if the original host fails.

The former Dutch and Russian set listings had no cards, Korean only had 239 records, and the Simplified Chinese listing included Traditional Chinese releases. These four editions now have separate source-backed catalogs:

| Edition | Sets | Card records | With images |
| --- | ---: | ---: | ---: |
| Korean | 281 | 20,471 | 20,382 |
| Simplified Chinese | 141 | 13,472 | 13,472 |
| Russian | 9 | 1,061 | 1,023 |
| Dutch | 3 | 228 | 228 |
| **Total** | **434** | **35,232** | **35,105** |

The four replacements are separate from the restored-scan total above. They supply a checklist, artwork, collector number, rarity and category where the source reports them. They do not inherit English prices, card text, or market product IDs. The catalogs cover the published indexes, not a verified list of every regional printing ever issued.

## Sources and matching

- Primary checklist metadata: [TCGdex](https://tcgdex.dev/). Supplemental physical-card identities and image IDs: [CardCorpus](https://github.com/cardcorpus/pokemon-card-dataset), whose dataset metadata is [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Card artwork is not covered by the metadata license and remains the property of its respective rights holders. The site links to the source and uses its published image URLs.
- Physical scans require the same printed language, exact set and collector number, and a matching name where available. Exact localized aliases connect intentionally split set checklists. A small allowlist of first-generation Japanese sets was not printed with set collector numbers, so it uses a unique name in the exact set instead. For numbered Japanese e-Card and PCG expansions with garbled translated names, a unique, actually printed collector number in the verified set is accepted. Source image IDs duplicated in English are excluded from these alternate scans.
- Digital images are taken from [Centro Pokémon’s localized set checklists](https://tcgpocket.centropkmn.com/fr_FR/b2a). The import verifies the page's language, set code, collector number in the image path, and number in the published image alt text. It does not fabricate URLs for cards missing from the source.
- English users do not load these indexes unless they view a saved card in another edition. Other editions load only their own index. Thumbnails use 240-pixel CardCorpus images, while the zoomable details use 960-pixel images. Figures count published image references, not uptime reports or a visual inspection of each scan.

## Refresh and verify

1. `node scripts/audit-edition-artwork.cjs` reads the public set and card listings for each supported edition.
2. `node scripts/fetch-edition-artwork-sources.cjs` and `node scripts/fetch-pocket-edition-artwork.cjs` cache the reference indexes and relevant localized Pocket checklists. Use `--refresh` for a new audit.
3. `node scripts/build-edition-artwork.cjs` rebuilds the small edition indexes and the [structured coverage report](edition-artwork-coverage.json).
4. `node scripts/edition-artwork-check.cjs` checks the ledger, matching and language isolation. `node scripts/edition-artwork-smoke.cjs` checks the real explorer and card views with browser fixtures, including mixed-edition collections, failed-primary recovery and the local file preview.
