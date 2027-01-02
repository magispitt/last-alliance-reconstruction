# The start of March S.A. 3429 in the game

Done by Claude on 26 December 2026. The start is `evs/lb/start_3429.cjs`; since 28 December 2026 the player can choose it next to 1693 (until 31 December 2026 marked as an early version) on the first page or under Campaign information.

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

**Then still open, and what became of it**
- Isildur's army went out of Minas Ithil alone, and he was killed in May 3429. Fixed 27 December: while a force comes together, the armies near the meeting place no longer go over the border after small enemies by themselves.
- Arnor joined late, and Lindon and Imladris were never asked. Arnor is at war from the first day since opening la3429-v2, and allies ask each other since PR 229.

## Played in the page for years, 31 December 2026

Claude played one long war as Gondor and one as Mordor in the page, "Suggest orders for my side" approved each month and battles left to the computer. The Gondor war reached the summer of S.A. 3436. In the Mordor war the west took Barad-dûr in December 3434, seven years before canon's date, and the ending came up in June 3435. There were no page errors and no month that could not be ended. Each month took about two presses of Continue. Waiting for a month grew from a few seconds to half a minute or more by 3435, with other wars running on the same four-core machine; since then two late months take 72 seconds instead of 112.

**Fixed**
- A garrison that came out of a besieged fortress the month after a battle there was taken for the old battle, and the month never ended (PR 248, every start).
- Intelligence listed enemies in a narrow table with internal codes; it now tells of each army in plain sentences. A war is named after those it began with (PR 251, every start).
- The ending's table of years left out the fall of Barad-dûr when a richer town fell in the same year.
- Barad-dûr stood 190 miles too far east, at its place in the 1693 data. The map's own mark is beside Mount Doom, and since opening la3429-v3 the Dark Tower stands there. Older campaigns keep the old place.
- Mordor's suggested orders left Minas Ithil alone and sent its armies to an ally's war at Tharbad, 900 miles away, because Gondor's land yields 2.7 times what Mordor's does. A realm now also dares to attack one that raises no more soldiers than it does, and a strong enemy next door comes before a shared war far away.

Three test wars of three years with the new orders (dice 1 to 3): Mordor takes Minas Ithil in two of them, and in the third loses its border fortress Cirith Dúath to Arnor. With the old orders, on the same dice, Mordor takes no town of the two kingdoms in the first two years of any of them (in the third it loses one). Three wars show what the armies do, not who is likelier to win.
