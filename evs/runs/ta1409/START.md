# The start of March T.A. 1409: Angmar and Arnor

Draft by Claude, 31 December 2026. The opening year, who is at war on the first day and the army sizes are Angus's choices and are still open. Everything below works with Claude's recommendation for each. The start is hidden from the player (`hidden: true` in `lb/start_1409.cjs`), and the 1693 and 3429 starts are unchanged.

Marks: **source** = a text of Tolkien or a historical source says so; **derived** = worked out from one; **reading** = Claude's reading of a text; **guess** = no evidence. Tolkien's texts were read through Tolkien Gateway, not in the books, so page references are to appendices.

## Which year

| Year | For | Against |
|---|---|---|
| 1356 | Rhudaur and Angmar against Arthedain; King Argeleb I is slain | The same frontier as 1409 with fewer events told and a smaller war |
| **1409 (recommended)** | Both kingdoms still live. A great host comes out of Angmar. Every sort of thing a campaign needs is told: a frontier, Amon Sûl burnt, Cardolan lost, Fornost held, Círdan and later Lórien and Rivendell helping. The outcome was open | Gondor has to stand aside, as it did, while being by far the strongest people on the map |
| 1973 to 1975 | A clear end: Fornost falls, then Gondor's fleet lands and Angmar is destroyed | Arthedain is alone and nearly without hope, Cardolan has been empty since the plague of 1636, and the war is decided by a fleet that sails by itself |

1973 would make a good second opening later. The fleet of Eärnur could use the rules of the Númenórean landing in 1700.

The month is a choice: canon gives only the year. March puts the start before the invasion and at the beginning of the marching season, like 3429.

## Who holds what

Script `scripts/ta1409_map.cjs`, data `reference/ta1409_political_map.json`, 44 regions cut from the 3429 map. No land is unclaimed; empty country has few people and is striped on the map.

- **Arthedain, Cardolan, Rhudaur**: borders from Appendix A (source): the Brandywine, the Road and the Weather Hills. Arthedain has Amon Sûl and Bree. The Shire is still empty (settled 1601).
- **Angmar**: both sides of the northern Misty Mountains (source) with Gundabad (reading).
- **Gondor**: near its height, with Umbar, Harondor, Calenardhon and the watch on Mordor (source).
- **Dol Guldur**: southern Mirkwood (source for the shadow there since about 1050, reading for the border).
- **Northmen of Rhovanion**: Vidugavia's people between Mirkwood and the Celduin (source); the land south of that and the Brown Lands (reading).
- **Men of Núrn**: a small people of their own in Mordor, which Gondor only watched (guess).
- **Mountain Orcs**: the High Pass and the Grey Mountains (reading). Dunlendings hold Enedwaith and empty Eregion (reading).

## People and food

`ta1409/people.json`. Every land starts from its 3429 figure.

| Land | Change from 3429 | Why |
|---|---|---|
| Arthedain, Cardolan | A third left (a quarter to a half) | Their people dwindled (source), by how much is not told. Roman Britain fell from 2 to 4 million to perhaps 1 (derived) |
| Rhudaur, Angmar | 7.3 people a km² (2.1 to 7.3) | The Scottish Highlands in 1755 and 1801: poor hill land that still raised armies (derived) |
| Gondor | Level (0.59 to 1.49 times) | Near its height; the figure is already a full medieval population (derived) |
| Lands called empty | 0.5 to 2.1 a km² | Iceland, Norway about 1300, Durness (derived) |
| The rest | Unchanged | No text gives a reason (guess) |

Arthedain has 1,509,000 people, Cardolan 902,000, Rhudaur 1,215,000, Angmar 1,118,000, Lindon 1,365,000, Gondor 15,496,000.

## Army sizes

`ta1409/army_sizes.json`. The bold number is used: the middle, except for Angmar and Rhudaur. These are the most a people could send, as in the other wars. **No text gives any number for this war.**

| People | Low | Middle | High | Mark |
|---|---:|---:|---:|---|
| Arthedain | 8,664 | **11,498** | 17,337 | derived: 0.81% of its people, as in both other wars |
| Cardolan | 5,411 | **7,215** | 10,822 | derived, the same |
| Lindon | 14,950 | **29,899** | 44,849 | guess: a third of 3429 |
| Imladris | 1,255 | **2,510** | 3,765 | guess: a third of 3429 |
| Lórinand | 8,896 | **13,345** | 26,689 | source: more than half its army fell in 3434 |
| Angmar | 14,087 | 24,381 | **48,763** | guess: 4.36% of its people, the Habsburg military frontier, as for Orcs in the other wars; 17,253 Men and 31,510 Orcs |
| Rhudaur | 2,610 | 4,517 | **9,034** | derived: 0.81% |
| Mountain Orcs | 8,383 | **8,383** | 8,383 | derived, as in 1693 |
| Dol Guldur | 2,871 | **5,915** | 12,535 | guess |
| Gondor | 69,329 | **117,410** | 175,216 | derived: 0.81%, with Umbar and the mountain valleys |
| Greenwood | 24,211 | **24,211** | 72,634 | source: barely a third came home in 3441 |

Of the rest: Rhûn 186,344, Khand 119,908, Harad 99,154, Dorwinion 25,484 and the Dwarves are as in 1693; Dunlendings 8,586, Drúedain 5,962, Northmen of Rhovanion 5,335, Vales of Anduin 3,095, Núrn 1,986, Eryn Vorn 1,452.

On the first day the two kingdoms have 18,713 soldiers against 57,797 of Angmar and Rhudaur. With everybody each side can call in, it is 64,467 against 72,095.

**Why the high number for Angmar.** It is the upper end of the Highlands of 1755 (19 people a square mile), so still inside the evidence. The appendices give Angmar a great host that broke two kingdoms at once in 1409, and at the middle number it has hardly more men than they have with Lindon's first army. The choice was made from the texts, after the middle number had been tried (see Test wars).

**The weakest numbers**, in order: Angmar (the whole army rests on one density and one share), Lindon (no text tells its losses), Dol Guldur. Angmar's range is the widest of all: 14,087 to 48,763.

Make-up: Arthedain, Cardolan and Gondor have the legion shares of 3429. Angmar has mountain Orcs with wolf-riders and Hill-men; its trolls are left out because the plain army lists cannot hold them yet. The Witch-king costs 200 points in War of the Ring (rulebook 2009, p. 163, 125 and 75); his Strategy Battle Game price, 70, is from memory and has to be checked.

## The first day

- **At war:** Arthedain and Cardolan against Angmar (source) and Rhudaur (reading).
- **Allied, to be called in:** Lindon to both kingdoms, Imladris to Arthedain and Lindon, Lórinand to Imladris. On the other side Angmar, Rhudaur, the Mountain Orcs and Dol Guldur are all allied.
- **Gondor** is neutral and cool towards both kingdoms (-1, Unfriendly). Appendix A: the two realms took counsel together again only about 1940, "after long silence and estrangement". Without this Gondor offered them an alliance within ten months in three of three test wars; with it, it joins later.
- **Elsewhere:** the Dwarves of Khazad-dûm, the Grey Mountains and the Iron Hills are at war with the Mountain Orcs; Gondor is allied with Rhovanion and Near Harad.
- King Arveleg stands at Amon Sûl with 3,000 men (guess), Araphor at Fornost, the Witch-king at Carn Dûm.
- Angmar's host stands on Arnor's side of the mountains: 27,000 on the western slopes and 4,000 at Carn Dûm, what their land feeds (guess). Shared out by food alone, two thirds would stand at Gundabad and beyond, and they marched east against the Dwarves of the Grey Mountains in test wars instead of against Arnor.
- All 165 armies are fed by their own land.

## How the war can end

Worked like 1693 and 3429 (`browser/ending.js`): the game notices, shows it beside canon, and play goes on.

- **Carn Dûm has fallen**, and Angmar has no army able to take it back. In canon 1975.
- **The Witch-king has conquered Arnor:** Arthedain and Cardolan hold no town and the Elves are driven back to their own lands. In canon Cardolan fell in 1409 and Arthedain in 1974.
- **The war has died down** for three years. That is nearest to what happened after 1409.

## Test wars

Played by the computer on 31 December 2026, with suggested orders on every side and the rules of a new campaign. They are few, so they show how the start plays and what is wrong with it, not who is likelier to win. None crashed or stopped.

| Start | Wars | What happened |
|---|---|---|
| Middle sizes, Gondor neutral | 3, to months 27 to 51 | Gondor offered Arnor an alliance within ten months and was at war with Angmar by months 12 to 30, once with 62,000 men |
| The same, Gondor cool | 3, to months 35 to 54 | Gondor was not at war with Angmar. Angmar's army gathered at Gundabad and marched east. Carn Dûm fell in one, month 35 |
| The same, the host on Arnor's side | 3, one stopped after month 24 | Angmar besieged Amon Sûl and Tharbad in the first year, and Lindon drove it back. Carn Dûm fell in both others, months 45 and 56 |
| **High sizes for Angmar and Rhudaur, the host on Arnor's side (used)** | 4, to months 24 to 48 | No ending yet. In the three that passed three years Angmar still has 31,000 to 43,000 men and holds 3 to 5 towns (it starts with 5). Arthedain is down from 11,498 to between 6,500 and 9,000, and in one war Cardolan lost two of its four towns. Fornost and Amon Sûl are attacked but hold |

High sizes with only 13,500 of the host on Arnor's side were tried in three wars as well: between the last two rows.

What to know before offering it:

- Lindon and Rivendell go to war in the first half-year, and Lórien usually in the first year. In canon they came too, Lórien after the king's death.
- Gondor still joins in most wars, between months 18 and 42, because the computer sees a shared enemy. In canon it stayed out.
- Arthedain's suggested orders send single armies of 1,000 to 2,700 men into Angmar against ten times their number. That is a matter for the suggestions, not for this start.
- Peoples far away join for reasons of their own: Near Harad, Rhûn and Khand went to war with Lindon or Rivendell in several wars without marching there.
- No war has run to the end of ten years, and nobody has played the start by hand.

## Checks

`node ta1409/verify_all.cjs` (every file is what its script makes, every army fed) and `node browser/verify_ta1409.cjs` (map, opening, hidden, saving, first relations, endings). The page opens the start without errors and shows "March · T.A. 1409".
