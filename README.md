# WhoDatPoke?

A Pokémon card explorer and name-learning game. The homepage is the card archive; the existing quiz is available from the Guessing game tab (`game.html` or `/game`).

## Card explorer

The navigation's **Learn Pokémon** tab includes the original name games and new 25-card expansion/value quizzes. Real ungraded market modes work from catalog snapshots, with ±15% price tolerance and a missed-card review bank. PSA 10, TAG 10, CGC Pristine 10, and Beckett Black Label 10 are distinct explorer/quiz categories; graded quizzes remain unavailable until exact-grade source data is connected. See `docs/card-quizzes.md` and `scripts/card-quiz-smoke.cjs`.

Printed expansion identifiers appear on All Sets tiles and in a large individual-set header badge. Vintage symbol artwork is kept separate from marketing logos; modern international sets show printed expansion codes. Base Set correctly shows no symbol. Source records, local symbol files, conservative missing-data behavior, and validation notes are documented in `docs/set-identifiers.md`. No generated or guessed identifiers are used.

Navigation now uses a floating transparent wordmark and colored hanging tabs. Transparent PNG masters and optimized delivery assets are under `assets/navigation`, with their generation prompts recorded alongside them. Core collector UI supports the same 13 interface choices as the game; a separate Card edition selector fetches real localized set/card catalogs. See `docs/localization.md` for coverage, remaining translation work, edition-safe collection IDs, and the intentional suppression of unverified non-English prices. Run `scripts/locale-smoke.cjs` for localization checks.

The preview is a compact attached card-and-details popup with a lightly dimmed, minimally blurred backdrop. The old separate art viewer is removed: hover the card and scroll to zoom 1×–4× in place, move the pointer to pan, and use Reset or the keyboard/touch buttons to return to fit. Wheel handling is restricted to the artwork. Gallery cards use frameless artwork, type-colored hover glows, and fading captions.

`card-context.js` displays sourced acquisition routes, card factoids and Surging Sparks rarity-tier rates. `data/card-acquisition.js` supplies original launch dates and packaging for 149 English pack-based sets and subsets, as well as fixed products such as Trainer Kits and Machamp's 2-Player Starter Set. Booster references follow the selected printing where verified. Digital cards and researched promos retain their specific acquisition routes. Build the photo and origin manifest with `scripts/build-card-acquisition.cjs` from cached TCGdex and PokéData catalog snapshots. The Surging Sparks rates are empirical estimates for any card of the named rarity, reported from an 8,000+ pack study.

Promo records identify the actual retail product, publication, movie offer, League campaign, tournament or digital event, with source links, acquisition details and original reference images. The researched catalog contains 739 entries: 735 with documented origin routes (635 physical and 100 digital) and four cancelled/edition exceptions. It includes the complete numbered Wizards, Nintendo/EX, HGSS, DP, BW and Sword & Shield checklists. The latest pass adds 279 Sword & Shield histories, bringing that numbered checklist to 307/307. There are 1,026 acquisition routes across 629 product/event groups, with 309 original product identification photos and two archival documents. Stamp, foil, size and language boundaries remain separate; exceptional STAFF and foreign-only oversized printings are explicitly explained. One SWSH Professor Program allocation remains under research. See `docs/promo-origins.md` for methodology, `docs/promo-origin-coverage.md` for the older-series ledger, and `docs/swsh-promo-origin-coverage.md` for all 307 SWSH entries.

Card previews use an open, transparent layout with larger artwork, compact purple-interactive price links, and a nested artwork inspector. Every catalog ID can open its own shareable record at `card.html?id=base1-4`; printing and selected metric use separate query parameters. Card pages load from the same public TCGdex catalog and optional six-hour browser cache. No server database or user account backend has been provisioned. Both preview and record support a keyboard-accessible 1×–4× artwork viewer with mouse dragging and touch scrolling. Enlargement uses the source image resolution and does not invent image detail.

The dedicated card page includes source-reported market metrics, printing-specific marketplace product links, artwork, attacks/abilities, weaknesses/resistances, format legality, and source provenance. The current API does not supply individual seller listings, sold-comparison history, or graded quotes; the page labels these gaps and links to the exact marketplace products where available. Price links from the preview open the full record with its printing and metric preserved.

The card record now adds a central interactive price-history chart, date ranges, raw/graded controls, keyboard and pointer inspection, and an expandable observation table. A separate local import supplies 4.3 million real TCGplayer market observations from 101 TCGCSV archive dates (February 2024–November 2026), matched by exact product ID and finish. Historical product buckets load on demand. A small curated Base Set Charizard pilot supplies 16 source-linked PSA auction results; other graded coverage remains explicitly unavailable. Auction sales are shown as individual points and kept separate from current graded valuations. See `docs/price-history.md` for coverage, source semantics, refresh instructions, future-provider integration, and verification commands.

Set tiles now use distinct shades within each era palette and official expansion graphics instead of generic Pokémon illustrations. `set-artwork.js` records verified logos from TCGdex plus exact supplemental matches from the public PokémonTCG dataset, with actual same-set featured-card fallbacks. Featured cards are editorial choices, not highest-price rankings. Unsupported special sets remain neutral when neither catalog supplies imagery. A failed logo switches to its own card fallback where available. Supplemental image hosts are included in the production content-security policy.

The English artwork audit now covers 221 sets and 23,912 checklist entries. `card-artwork-data.js` supplies 1,780 locally stored replacement card scans and 69 supplemental set graphics/fallbacks, including all 20 Trainer Kit checklists. It fills 26 of the 30 previously unillustrated sets. Shared recovery in `card-artwork.js` serves thumbnails to the grid and high-resolution scans to popups, card records, collections and quizzes, and tries an exact replacement when a primary image fails. Foreign editions remain separate. The eleven remaining scans were verified and recovered. Lt. Yoshida was excluded because the English checklist incorrectly lists a Japanese-only card. Four empty upstream checklists lack set artwork. Known generic card-back placeholders are rejected. See [the artwork coverage ledger](docs/artwork-coverage.md) for exact gaps, source links and verification commands.

The **All sets** tab (`sets.html` or `/sets`) groups the available English catalog into 21 eras with illustrated expansion tiles and custom transparent era titles. It has search, era filtering, era-order controls, progress indicators, and a started-sets filter. The sidebar shares the same tile system. Missing-card filtering and collection backup/export with additive restore are available in the explorer. Research notes and the next feature priorities are in `docs/collector-feature-review.md`; asset prompts are in `assets/eras/prompts.json`.

- Full set libraries from the public TCGdex API, loaded on demand; each selected set immediately renders its complete available checklist. No pagination button is required. Card images use native lazy loading, so phones fetch artwork as it approaches the viewport while names and filters cover the entire set.
- Search sets and filter eras. Within a set, search card names, numbers, or artists; filter type and rarity; sort by number, name, or available market price. Grid and list views are supported.
- Card inspection dialog with high-resolution artwork, printing selector, available USD TCGplayer market/low/mid/high prices, EUR Cardmarket trend and 7/30-day averages, source update dates, illustrator, attacks, abilities, and format legality.
- Collection and watchlist saved in this browser. The collection shortcut filters the current set, while the header count covers all saved sets. No account or cloud synchronization.
- Set market sums explicitly show price coverage and use the default printing for each card. They are not guaranteed complete set valuations. Raw and TCGplayer market are the same ungraded quote. Different currencies are not combined.
- PSA 10 and TAG 10 slots intentionally show unavailable: TCGdex does not provide these feeds. A licensed graded-sales provider and server-side credential storage are needed before graded metrics can be populated. No simulated prices or price-history graphs are used.
- Detail responses are cached for six hours. Refresh bypasses cache for the chosen set. Four concurrent requests progressively fill in details and prices. Source availability, artwork completeness, and variant mappings depend on TCGdex.
- The explorer currently uses the English card catalog and interface; the quiz retains its existing language support.

Run `node scripts/preview.cjs`, then open `http://127.0.0.1:4173/`. It supports the Vercel rewrite routes locally. `scripts/explorer-smoke.cjs` verifies real catalog loading, card details, variants, collection persistence, set switching, and mobile/ultrawide overflow; it requires Playwright and an installed Edge browser. Set `NODE_PATH` to your Playwright installation if it is not installed locally.

## Modes

- **Type it** — identify randomized official artwork; correct and close spellings submit automatically.
- **Multiple choice** — choose the right name from four answers.
- **Hard mode** — recall names without clues and reveal a silhouette board tile by tile.
- **Picture board** — see every Pokémon image and type names in any order.
- **Flashcards** — flip from artwork to artwork plus a large type-colored name, then mark each card learned or study it again.

Every quiz mode includes hints, and Pokémon types appear as familiar colored badges. Type it and Multiple choice also include a skip bank: skipped Pokémon do not count as complete, can be retried immediately, and return automatically at the end of the run. Sessions can cover a generation, the full Pokédex, any of the 18 types, tightly curated Most Popular and Popular Pokémon tiers, a Cute Pokémon deck, or the official Legendary Pokémon set. The two popularity tiers are mutually exclusive.

The home page includes crawlable shortcut routes for `/kanto`, `/johto`, `/hoenn`, `/cute-pokemon`, and `/legendary-pokemon`. At 21:9 and wider aspect ratios, generation, type, and collection decks are displayed together in a three-column layout; the 32:9 layout expands the type and collection grids further.

You can switch modes or languages at any point during a session without losing completed Pokémon, skipped Pokémon, score, or streak progress. The site supports official Pokémon names in English, German, French, Spanish, Italian, Brazilian Portuguese, Japanese, Korean, Simplified Chinese, and Traditional Chinese. Russian, Dutch, and Afrikaans interfaces use the official English Pokémon names, as those markets do not have separate official localized name sets. It starts in its starry dark theme and includes a persistent light-theme toggle.

## Run locally

This project has no build step or dependencies. Serve the folder with any static server:

```bash
npx serve .
```

Then open the local URL shown in the terminal. Opening `index.html` directly also works in most browsers, but a local server is recommended.

## Deploy

- **Vercel:** use the “Other” framework preset with no custom build command or output directory. A Node function serves page metadata and sitemaps from the existing HTML templates and catalog snapshots.
- **Static preview:** direct HTML files still work with browser-side metadata. Run `node scripts/preview.cjs` to preview the production routes and sitemaps locally. Set `PREVIEW_PORT=4174` if the default port is occupied.

The production origin is `https://elite4trade.app`. The 13 interface locales have stable URLs such as `/pokedex?lang=fr&pokemon=4`. `seo-pages.js` defines the language and canonical URL rules. Use the same live origin in `robots.txt` if the domain changes. The sitemaps cover the public page routes, expansions, English-card records, and Pokédex and species-card profiles. Card printing and chart selection still work on shared links.

After deploying, verify that `/robots.txt` points at `/sitemap.xml` on the live host. Submit that sitemap in the verified Search Console property. Run `node scripts/indexnow.cjs --verify` to check the published IndexNow key, then pass the changed canonical page URLs to the same command to notify participating search engines. Vercel Web Analytics loads from the project’s same-origin script on the live hostname.

Pokémon species and type data are loaded once from [PokéAPI](https://pokeapi.co/) and cached in the browser. Official artwork and Scarlet/Violet-style type badges are served from the [PokéAPI sprites repository](https://github.com/PokeAPI/sprites).
