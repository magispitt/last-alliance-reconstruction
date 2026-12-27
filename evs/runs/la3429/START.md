# The start of March S.A. 3429 in the game

Done by Claude on 26 December 2026. The start is `evs/lb/start_3429.cjs`; the player is not offered it yet (`hidden:true`).

- It uses the data of LA1 to LA4 and has its own title, first words, peoples, sides and map colours. Realm names on the map are worked out from the land each people holds.
- New for every start made from data: `goodwill` lets neutrals begin as friends or not. Lindon and Imladris begin at +1 towards Gondor and Arnor (Angus, 26 December 2026).
- Temperaments in `lb/peoples.cjs` are readings: Gondor, Arnor and Imladris Good; the Vales of Anduin and Rhovanion lean to Good; Umbar, the Dunlendings and the Mountain Orcs lean to Evil; the Men of the Mountains and the Hill-men lean to neither. Gondor, Arnor and Umbar are Númenóreans, so they never submit.

**One year played in the page** as Gondor, with suggested orders on every side (a single war, so it says how the game runs, not who wins). There were no errors and no stops; it took five and a half minutes.

- Gondor gathers at Minas Ithil and marches into Mordor in April. It wins the first battles, loses the later ones from July and has 52,395 of its 77,700 soldiers left in March 3430. Mordor has 136,570.
- Near Harad joins Mordor in April and Far Harad in August. Harondor falls to them in the first months.
- The Men of the Mountains join Gondor in September. Arnor is still not at war after a year.
- Rhûn takes two towns in Rhovanion instead of marching to Mordor.

Two lines of text were wrong and are fixed: a new campaign always said "S.A. 1693", and an army that surrendered was called by its number.

## How the war can end

Agreed by Angus on 25 December 2026: as in 1693, the game notices that the war has run its course, shows it beside canon, and play goes on. The rules are in `browser/ending.js`, the wording in `lb/start_3429.cjs`. The times and the exact tests are gameplay choices.

- **Barad-dûr has fallen.** Sauron's side has been without the Dark Tower for six months, and Mordor has fewer soldiers under arms than its enemies have standing in its land. That is how the game reads "no army able to retake it".
- **Sauron has conquered Gondor and Arnor.** Neither kingdom has held a town for six months, Sauron's side has some of them, and no army or town of the Elves is outside the lands Elves held at the start.
- **The war has died down.** For three years Sauron's side and the peoples of the Alliance have fought no battle, taken no town from each other and held no siege, and both still have towns.
