"use strict";
// Winter slows campaigns (owner 2026-12-30: on in new campaigns, for every people). From December to February an army can
// march on 20 days of the month instead of 30. It eats on all of them, so a winter march also needs more food for the way.
//  Two thirds, from two sides: at 45 to 50 degrees north a day from December to February has 8.6 to 9.2 hours of light,
//  against 12.9 to 13.1 in the rest of the year (0.66 to 0.71). And Sherman's army, which made 10 to 15 miles a day from
//  Atlanta to the sea in November and December 1864, made 425 miles in 50 days (8.5 a day) through the Carolinas from
//  1 February to 23 March 1865. Sieges, battles and trains go on as before.
const DAYS=20,MONTHS=[12,1,2],POLICY="winter-2026-12-28";
const winter=c=>!!c&&MONTHS.includes(c.month);
module.exports={DAYS,MONTHS,POLICY,winter};
