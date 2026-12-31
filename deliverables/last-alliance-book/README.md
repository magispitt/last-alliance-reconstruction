# The War of the Last Alliance: rulebook (DRAFT, first version)

The printed side of milestone M6: rulebook, five scenarios and three small fights, a sheet for each of the 26 peoples, seven maps, record sheets and sources. Not yet played at a table.

- Read: `exports/last-alliance-book.html` (phone or computer). Print on A4: `exports/last-alliance-book.pdf`, or only `maps.pdf` and `record-sheets.pdf`.
- Build: `node deliverables/last-alliance-book/build.cjs`. Run it again when the 3429 opening or a rule changes.
- `node deliverables/last-alliance-book/build.cjs --check` says whether the book still matches the engine, without a browser.

Every table is read from the engine and its data (`data.cjs`, `names.cjs`, `troops.cjs`). `maps.cjs` works out the marching days between places with the engine's march costs. The words are in `rules.cjs`, `scenarios.cjs`, `factions.cjs` and `extras.cjs`. `dagorlad_test.cjs` is the script of the 400 test battles in `tests.json`.

What is ours alone: the *By hand* rules, the quick battle on three dice, the scenarios' forces and goals, and the italic place labels. No historical data or engine code was changed, and nothing is copied from a published rulebook.

Fonts: Alegreya, Alegreya SC and Alegreya Sans, SIL Open Font License 1.1 (https://openfontlicense.org).
