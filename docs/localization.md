# Collector localization — first implementation, November 15, 2026

## Interface and edition are separate

`collector-i18n.js` supports the guessing game's 13 interface languages: English, German, French, Spanish, Italian, Brazilian Portuguese, Japanese, Korean, Simplified Chinese, Traditional Chinese, Russian, Dutch, and Afrikaans. It translates core navigation, browsing controls, headings, filters, collection actions, and card-view labels. Localized navigation uses native text beside the shared brand; English navigation uses generated transparent cutout wordmarks. Some secondary status strings, source metadata, editorial facts, and legal text remain in English and need a subsequent editorial translation pass.

The Card edition selector chooses the actual source catalog. Official card names and set names come from the selected TCGdex endpoint; they are not machine-translated or replaced with a Pokémon species name. Asian catalogs use their own IDs/checklists. Changing the interface language preserves the chosen edition. On a first visit without a saved edition, the interface language selects the matching edition; Afrikaans defaults to English. Edition changes on a card page return to the explorer so unrelated IDs are not mapped to each other.

Catalog choices verified directly on the public API:

| Catalog | API code | Available sets at check time |
|---|---|---:|
| English | en | 221 |
| German | de | 157 |
| French | fr | 203 |
| Spanish | es | 160 |
| Italian | it | 194 |
| Portuguese | pt | 126 |
| Japanese | ja | 204 |
| Korean | ko | 95 |
| Simplified Chinese | zh-cn | 57 |
| Traditional Chinese | zh-tw | 98 |
| Russian | ru | 9 |
| Dutch | nl | 3 |

These are the provider's available sets, not a claim that every official release is fully documented. Source: https://api.tcgdex.net/v2/{code}/sets ; language documentation: https://tcgdex.dev/status .

## Correctness boundaries

- Non-English series membership is fetched from the selected source catalog, cached for 24 hours, and rendered with its actual names. Unknown or failed catalogs do not silently become English.
- Card caches include the API language; detail caches last six hours. No English record is reused as a French/Japanese record.
- Collection IDs remain backward compatible for English (`base1-4`), while other editions use a namespace (`fr:base1-4`). Missing filters, collection progress, standalone records, and backup restore respect it.
- Supplemental English artwork and curated English origin/pull-rate facts are disabled for non-English editions. Localized artwork can be unavailable even when a name is available. No English card image is substituted as if it were a localized printing.
- Source pricing cannot yet be trusted as edition-specific. A direct comparison of English, French, and German Base Set Charizard records returned the same TCGplayer product 42382 and prices. Therefore **non-English quotes and marketplace product links are suppressed** until a provider can verify language/printing matches. The user-facing notice states this. English market snapshots retain existing behavior.
- Shareable card URLs and local navigation retain `lang` and `edition`. Language changes preserve the chosen printing catalog; catalog changes are explicit.
- Branded era graphics remain English for the English catalog. Localized catalogs show their source-provided era names as styled native text, avoiding invented official translated logos.

## Verification

`scripts/locale-smoke.cjs` checks all interface selectors, header responsiveness, live French and Japanese catalogs, French edition-safe ownership, suppression of unverified prices, localized French set counts, and guessing-game language selection. The original explorer smoke test remains the regression suite.

## Follow-up work

Complete the remaining editorial/legal/status translations with native-language review; add per-locale metadata and server-rendered indexing strategy; validate artwork completeness per catalog; connect market data that identifies language, printing, grade, and condition. No translated subdomains or backend database have been provisioned in this local change.
