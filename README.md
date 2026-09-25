# WhoDatPoke?

A clean, responsive Pokémon name-learning game covering all 1,025 Pokémon across Generations I–IX.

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

- **Vercel:** import the GitHub repository and choose the “Other” framework preset. No build command or output directory is needed.
- **GitHub Pages:** enable Pages for the repository root on your main branch.

The app is prepared for language hosts including `de.whodatpoke.com`, `fr.whodatpoke.com`, `es.whodatpoke.com`, `ja.whodatpoke.com`, and the other mappings in `seo.js`. Before launch, add each hostname to the selected hosting project and create the matching DNS records. The root page contains reciprocal `hreflang` annotations and switches canonical metadata according to the active hostname.

Pokémon species and type data are loaded once from [PokéAPI](https://pokeapi.co/) and cached in the browser. Official artwork and Scarlet/Violet-style type badges are served from the [PokéAPI sprites repository](https://github.com/PokeAPI/sprites).
