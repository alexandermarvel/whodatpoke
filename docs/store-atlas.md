# Store Globe

Open `store-globe.html` in the local preview. On Vercel, `/store-globe` serves the same page. Use `?city=tokyo` (or any city ID from the data file) to open a metro directly.

## Locations and assortment

- `data/store-atlas-data.js` contains metro centers, search aliases, store categories, retailer assortments, and links to retailer or publisher evidence. An assortment applies to the chain or named specialty shop and changes by location and release. The globe provides no live stock data.
- `data/store-atlas-verified.js` contains curated locations documented by a retailer, publisher, or public agency. Pins for inside-mall stores and other geocoded addresses can be approximate. The detail panel provides the venue address and a map link.
- `data/store-atlas-osm.js` contains a bounded sample of OpenStreetMap branch results from Photon. It is not a full chain directory. Its `inspected` field records which metro and retailer queries were run and their dates. Unmapped chain leads and official store finders are under **More places to check** in each metro.

Examples of assortment evidence include [CVS Pokémon products](https://www.cvs.com/shop/brand-shop/p/pokemon), [Dollar General blisters](https://www.dollargeneral.com/p/pokemon-trading-card-game-enhanced-blister-2-ct/820650852558), [GameStop’s in-store UPC program](https://www.gamestop.com/toys-games/trading-cards/products/pokemon-trading-card-game-30th-celebration-ultra-premium-collection-styles-may-vary/C200595.html), [Müller’s Pokémon range](https://www.mueller.de/c/spielwaren/spiele-puzzles/spiele/sammelkarten/pokemon/), [Pokémon Center Japan’s shop directory](https://shop.pokemon.co.jp/en/), [Pokémon Korea’s retail distribution for a special set](https://new.pokemonkorea.co.kr/card/550), and [JB Hi-Fi’s Pokémon TCG range](https://www.jbhifi.com.au/collections/collectibles-merchandise/pokemon-trading-cards?page=1).

## Refresh and attribution

Run `node scripts/build-store-atlas.cjs` to rebuild from cached queries and the existing published extract. Run with `--fetch --limit=20` to collect up to 20 additional uncached metro/retailer queries. The script makes requests serially and stops when the provider declines access or applies a rate limit. Local query caches are in `.artwork-research/card-globe/branches`. Remove individual stale cache entries when refreshing their lookup. For sustained bulk or full chain coverage, use an authorized geocoder or self-hosted Photon via `STORE_ATLAS_PHOTON`.

Places in the generated extract are © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) and available under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The extract includes a source link for each mapped branch. [Photon](https://github.com/komoot/photon) is only used at import time. Searches and retailer pins use the bundled catalog.

The globe texture uses [NASA Black Marble, Earth at Night 2016](https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/). The compressed WebP is used by the web preview and the Vercel route. A smaller data-URL copy lets Chromium load the texture when the page is opened directly from disk.

As the camera approaches a regional view, the page lazy-loads MapLibre GL JS 5.9.0 and the [OpenFreeMap dark style](https://openfreemap.org/quick_start/) with OpenMapTiles and OpenStreetMap vector data. Houses, roads and map labels gain detail as more tiles load. The bundled MapLibre distribution and its BSD license are in `assets/store-globe/vendor`. Street tiles need a connection. The globe, city search and local pins still work when tiles are unavailable. Zooming into a covered area reveals store pins automatically, and selecting a city filters the browse panel for that metro.
