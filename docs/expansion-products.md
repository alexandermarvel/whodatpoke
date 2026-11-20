# Expansion products and collection page

The explorer introduction has been replaced by a maximum of four major sealed releases for the selected expansion. No purchase or affiliate links are active.

## Product metadata

`expansion-product-data.js` covers 190 physical English catalog entries, including 12 subsets that link back to their parent release. It uses the cached [PokéData product catalog](https://www.pokedata.io/api/products), its set IDs and the existing verified card-acquisition records. `node scripts/refresh-expansion-products.cjs --write` rebuilds the selection. The remaining physical entries are mostly historical promotional checklists or older Happy Meal distributions without a verified package photo.

The shelf gives its four slots to standalone products first, prioritizing verified promo contents and using one of each family before filling with distinct variants. Standard booster bundles, boxes, and packs fill remaining slots. A box with a verified topper qualifies as a distinct product and can appear ahead of ordinary boosters. Build & Battle and prerelease kits, multi-product cases, and generic theme decks are omitted. Fixed releases such as Kalos Starter Set show their original retail decks.

Product photos can display one verified included card beside the package. When multiple promo cards are recorded, the label includes the count of additional cards. The Journey Together and Mega Evolution Enhanced Booster Boxes show their exact stamped cards. Historical oversized toppers such as Skyridge Charizard are labeled as examples. Delta Reign pairs its regular ETB with the regular Kyogre promo. The manifest records distribution sources. Local scans and their image references are maintained by `scripts/download-expansion-promo-scans.cjs`.

## Artwork

Product labels combine the existing, unmodified expansion logo with a separate custom product-type wordmark. No generated expansion name or logo is displayed. Missing logos fall back to plain text. `assets/product-labels/*.png` and `assets/navigation/collection.png` are custom transparent lettering created with the built-in image_gen tool. WebP delivery versions preserve alpha; PNG masters and exact prompts are retained in `assets/product-labels/prompts.json`. Earlier full-name Delta labels are no longer referenced by the showcase.

The shelf uses 485 unique local product cutouts. The batch processed 389 original photos and reused 96 verified cutouts from the promo archive. PokéData placeholder records 8873 and 2953 are omitted. The placeholder for Ultra Prism's Legends of Johto GX Collection was replaced with a photograph of the same English product, with its contents verified in the [official product gallery](https://www.pokemon.com/uk/pokemon-tcg/product-gallery/legends-of-johto-gx-collection/).

The user selected original-photo processing on 2026-11-16. Downloaded photos are retained in `assets/products/source/`; full-resolution PNG masters in `assets/products/cutouts/` retain every source RGB pixel with only the alpha channel changed. `scripts/cutout-product-photos.py` uses edge-connected white-background cleanup and BiRefNet-General-Lite alpha segmentation, with reviewed physical package outlines in `assets/products/cutout-overrides.json` for difficult promotional backgrounds, dark side panels, white cardboard, and photographs of multiple named variants. Printed packaging frames are retained when the source is a frontal scan of the actual product. Loose promotional logos outside the physical package are removed. Separate expansion-logo labels remain the existing catalog images.

The model's preprocessing follows the primary rembg implementation at https://github.com/danielgatis/rembg/blob/main/rembg/sessions/birefnet_general.py . The public weights URL and checksum are pinned in `scripts/download-cutout-model.cjs`, and the BiRefNet license from https://github.com/ZhengPeng7/BiRefNet/blob/main/LICENSE is retained in the ignored local authoring cache. The model and Python runtime are never loaded by the website.

`scripts/build-product-artwork.cjs --require-all` prepares trimmed 800px WebPs and regenerates `product-artwork.js`, including a color-matched glow. Clear padding protects the edges and hover shadows. The report in `assets/products/cutouts/processing-report.json` records source hashes, processing methods, and RGB preservation for the processed masters. `scripts/verify-product-cutouts.py` compares the masters against their original photos. Browser checks cover the full shelf catalog, parent releases, promo overlays, hover enlargement, reduced motion, eight widths, and collection behavior.

Earlier image-generation trials and Delta Reign derivatives are retained for provenance but are no longer referenced by the live catalog. The Vercel ignore file excludes the authoring cache, original downloads, trial files and PNG masters; the website uses only the optimized WebPs and manifest.

Product photos are larger, with a 120ms hover lift and enlargement. The silhouette glow appears immediately with no filter-transition delay. Keyboard focus also shows the glow, touch devices avoid hover effects, and reduced-motion preferences disable enlargement.

## Collection

`collection.html` is a standalone top-level tab showing owned cards and a separate watchlist across all saved sets and print languages. Existing localStorage IDs are reused (`whodatpoke-cards-v1`), with the language prefix preserved for non-English editions. Users can filter, search, remove individual saved entries and export the existing backup format. Storage remains local to the browser. Unavailable card records retain their saved IDs and can be exported. No remote account, quantities, cost basis or portfolio pricing is implied.

The Charizard/Blastoise decoration now uses a small pair beside the language controls. The 1999 caption, star and explorer marketing hero are removed.
