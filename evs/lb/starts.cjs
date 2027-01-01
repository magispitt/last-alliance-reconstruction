"use strict";
// The starting points. What belongs to one war and not to the game stands in its own file: the title and the first words
// of the page, its books (peoples, troops, prices), its openings, the sides of the war, how it can end and what canon
// says of it. Nothing here is saved.
// A new war is its file, a line in STARTS and one in peoples.cjs for each new people. Its opening is a data file with the
// land, towns, armies and first relations (opening_data.cjs), and its army lists are plain numbers in the file that
// books.lists names (ledger_data.cjs); the 1693 openings are older and each has a module. The browser gets a module from
// static_link.cjs and a data file from build_browser.cjs. A start with hidden:true loads and plays, but is not offered
// to the player; one with early (a sentence or two) is offered with that warning.
const STARTS=[require("./start_1693.cjs"),require("./start_3429.cjs"),require("./start_1409.cjs")];
// The starting point of a campaign is the one whose year its calendar begins in; one without a calendar is of 1693. Null
// for a year that has none.
function of(s){const c=s.genesis.calendarStart;return c?STARTS.find(x=>x.year===c.year&&(x.era??"S.A.")===(c.era??"S.A."))??null:STARTS[0]}
const opening=id=>STARTS.flatMap(x=>x.openings).find(o=>o.id===id)??null,offered=()=>STARTS.filter(x=>!x.hidden);
module.exports={of,opening,offered,STARTS};
