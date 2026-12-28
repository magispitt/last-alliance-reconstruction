# The start of March S.A. 3429 in the game

Done by Claude on 26 December 2026. The start is `evs/lb/start_3429.cjs`; since 28 December 2026 the player can choose it, marked as an early version (`early` in that file), next to 1693 on the first page or under Campaign information.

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

## Played as a new player, 27 December 2026

Claude played the page from March 3429 for 5 to 12 months as Gondor and as Mordor, each twice, once before and once after the fixes below. The other sides gave their own orders, and "Suggest orders for my side" was approved each month. No errors.

**Fixed, for every start**
- In March the campaign stopped three or four times for "Enemy spotted", because both armies stand along the same border. More armies of an enemy already told of that month, no larger than what is known, now go into the report without a stop.
- Fortresses are named on the map as soon as it is near enough to tell them apart. Minas Ithil, Osgiliath and Minas Anor had no label at the zoom the game opens on.
- Choosing the opening shows that war's title and first words before New campaign is pressed.
- Intelligence opens on the side played, not on Lindon, and lists armies in order.
- On the Supply map red now means short of food. Before, 47 of 102 towns were red in March 3429 only because their stores were less than a fifth full.
- "Settle their battles without stopping" also covers a battle at a fortress whose defenders give their own orders and left the gates open.
- A report wrote "try to retake la-121,46". It now writes "Harondor depot 121,46".
- The status line no longer opens with a far-off beaten army nobody plays.

**Still open, not touched here**
- The suggested orders sent Isildur's army out of Minas Ithil alone, with about 9,000 men or fewer, in three of the four games. In one it met 51,000 of Mordor in May 3429 and Isildur was killed. Fixed since: while a force comes together, the armies near the meeting place no longer go over the border after small enemies by themselves.
- Arnor went to war in only one of the four games, by March 3430 and against Near Harad. Suggested orders never asked Lindon and Imladris then; since PR 229 they do.
- Of ten wars played by the computer under the older rules one ended, by dying down, and Barad-dûr never fell. Mordor's side is much the stronger.
- Who is at war at the start is still being worked on, so the opening will change. A campaign keeps the opening it began with.
