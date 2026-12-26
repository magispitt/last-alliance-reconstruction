# LA2: towns, fortresses and depots of March S.A. 3429

Claude, 26 December 2026. Data: `evs/la3429/places.json`, built by `build_places.cjs`, checked by `verify_places.cjs`. The game reads none of it yet.

**Result.** 102 towns and depots for 26 peoples. The 1693 game has 101. All 29 peoples were done, not only the four in the brief, because a playable start needs them all. The Entwives, Fangorn and Forodwaith have no towns, as in 1693.

| People | Places | Named towns (* fortress) | Food a month | Its army eats a month |
|---|---:|---|---:|---:|
| Gondor | 10 | Osgiliath*, Minas Ithil*, Minas Anor*, Pelargir, Angrenost*, Aglarond*, a stronghold in Belfalas* | 35,123,273 | 2,331,000 |
| Arnor | 9 | Annúminas, Fornost*, Amon Sûl*, Tharbad*, Bree | 21,806,574 | 2,059,890 |
| Umbar | 5 | Umbar* | 9,898,266 | 413,130 |
| Imladris | 2 | Imladris* | 574,686 | 225,870 |

Horses are not in the last column. They come with the armies in LA3.

**How the places were chosen**
- First the towns that a text puts in 3429. A fortress is a place a text calls one.
- A people that is the same in both wars keeps its 1693 places.
- A people with new land gets as few more depots as its army needs to cross it. An army carries 60 days of food, so every settled hex has to lie within a month's march of a depot, there and back. 74 hexes out of the way miss that; they are listed in the file.
- Each hex's food goes to the nearest place of its people. Stock and room are left to the opening, which works them out from the soldiers who stand there.

**Left out because they are later or uncertain:** Dol Amroth by that name, Edoras, the beacons, the walls of the Pelennor, Cair Andros as a fortress, and Lond Daer, which fell to ruin at an unknown date. The Tower Hills had a tower but no known garrison.

**Weakest points**
- Aglarond is a guess: Gondor built it, but no text says when.
- Fornost is probably, not certainly, as old as the realm.
- The unnamed depots are guesses, placed where the land needs them.
- No one's numbers of townspeople are given: no text has them and the game does not use them.

**For LA3 and LA4.** Minas Ithil's own land feeds about 13,000 people. A larger garrison lives on stores or on Osgiliath.
