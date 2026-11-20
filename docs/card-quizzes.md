# Learn Pokémon card quizzes

The top navigation now says **Learn Pokémon**, with a new transparent gold/silver wordmark. Existing name-learning modes remain on `game.html`. Its new card-learning section links to `card-quiz.html?mode=expansion` and the value modes.

## Available modes

- Expansion recognition: four choices drawn from the selected catalog's actual set names.
- Raw/default-printing TCGplayer market value.
- TCGplayer low, midpoint, and high listing snapshots.
- Cardmarket trend and 7/30-day averages, in EUR.

Choose a round of 10, 25, or 50 unique cards with actual artwork and usable data. Sets are shuffled and cards sampled within them; this is not uniform sampling over the entire database. Missing records are skipped. If the requested round cannot be assembled, the quiz explains the coverage problem and does not start a shorter or fabricated session. Non-English market-value modes remain unavailable until language-specific quotes can be verified.

Value answers accept a ±15% difference, with a one-cent minimum absolute tolerance. The source currency, default printing/finish, and quote date are shown. Answers are snapshots from the same public card catalog used by the explorer, not live asking prices or estimates of future value.

Incorrect answers and skips go into a review bank. After the first pass, incomplete cards return until answered correctly. Progress counts uniquely completed cards out of the chosen round length; attempts include reviews. The quiz displays the correct answer and a link to the card record after each attempt.

The artwork uses inline hover/wheel zoom, pointer movement, and explicit plus/minus/reset controls. The original Pokémon-name image and flashcards also support wheel zoom; double-click resets them.

## Graded values

The explorer and quiz menu include four distinct categories:

- PSA 10
- TAG 10
- **CGC Pristine 10**, never substituted with CGC Gem Mint 10
- **Beckett Black Label 10**, never substituted with an ordinary BGS Pristine 10

`card-grades.js` defines source-verified quote requirements, keyed by edition, card ID, printing ID, and exact grade. The PSA 10 quiz uses 102 published PSA GEM-MT 10 guide entries covering English first-edition Base Set, Jungle, and Fossil. It displays the target printing, guide capture date, and source link after each answer. The card art identifies the card and can depict a different printing. This guide snapshot also appears in the explorer when the selected variant matches the exact first-edition printing. Other graded quizzes still need verified feeds.

Sources: [PSA Base Set guide](https://www.psacard.com/priceguide/non-sports-tcg-card-values/1999-poke-mon-game/2432), [PSA Jungle guide](https://www.psacard.com/priceguide/non-sports-tcg-card-values/1999-poke-mon-jungle/2654), [PSA Fossil guide](https://www.psacard.com/priceguide/non-sports-tcg-card-values/1999-poke-mon-fossil/2656).

An authenticated graded-sales provider, matching rules, and stored quote history are needed to activate these modes. No external provider account or database was provisioned by this change.

## Verification

`scripts/card-quiz-smoke.cjs` completes a real 25-card expansion quiz with one deliberate miss and its subsequent review, checks real raw-price scoring, zoom, mobile overflow, graded availability handling, and the new explorer categories. `scripts/explorer-smoke.cjs` remains the regression suite, updated for eight preview metrics and twelve full-page metrics.
