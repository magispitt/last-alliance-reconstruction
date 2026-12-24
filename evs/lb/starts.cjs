"use strict";
// The starting points. What belongs to one war and not to the game stands in its own file: the title and the first words
// of the page, its openings, the sides of the war, how it can end and what canon says of it. Land, towns, armies and
// first relations are in the openings (evs_opening_*.cjs). Nothing here is saved.
// A new war is its file, its openings, a line in STARTS and one in peoples.cjs for each new people; static_link.cjs lists
// the files for the browser. A start with
// hidden:true loads and plays, but is not offered to the player.
const STARTS=[require("./start_1693.cjs")];
// The starting point of a campaign is the one whose year its calendar begins in; one without a calendar is of 1693. Null
// for a year that has none.
function of(s){const c=s.genesis.calendarStart;return c?STARTS.find(x=>x.year===c.year&&(x.era??"S.A.")===(c.era??"S.A."))??null:STARTS[0]}
const opening=id=>STARTS.flatMap(x=>x.openings).find(o=>o.id===id)??null,offered=()=>STARTS.filter(x=>!x.hidden);
module.exports={of,opening,offered,STARTS};
