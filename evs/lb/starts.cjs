"use strict";
// What belongs to one starting point and not to the game: the sides of its war, how that war can end and what
// canon says of it. A campaign's starting point is the one whose year its calendar begins in; one without a calendar is
// of 1693. Land, towns, armies and first relations are in the openings (evs_opening_*.cjs). Nothing here is saved.
const ELVES=["Lindon","Eregion"],NUMENOR=["Mainland Númenóreans","Númenórean relief (1700)"];
const STARTS=[{
 year:1693,
 // Home settlements that carry their realm's name on the map.
 anchors:[["home-20","Lindon"],["home-06","Eregion"],["home-18","Khazad-dûm"],["home-27","Mordor"],["home-09","Greenwood"],["home-15","Iron Hills"],["home-37","Rhûn"],["home-17","Khand"],["home-11","Near Harad"],["home-13","Far Harad"],["home-04","Dorwinion"],["home-00","Blue Mountains"]],
 // The Gwathló: Mordor or its allies on one side of that river, and Elves of Eriador, Númenóreans or their allies on the other.
 gwathlo:[["Mordor"],[...ELVES,...NUMENOR]],
 ending:{
  enemy:"Mordor",elves:ELVES,gate:"Khazad-dûm",
  // The peoples whose opening land makes up Eriador and the way into it. Khazad-dûm counts as well: while Sauron fights
  // for it he has not left the war.
  west:new Set([...ELVES,"Khazad-dûm",...NUMENOR,"Blue Mountains Dwarves","Native Eriador Men","Men of Minhiriath and Enedwaith","Bruinen valley local inhabitants","Men of Eryn Vorn","Dunlending ancestors","Western woods","Old Forest","Northern Ered Luin depths"]),
  // Canon, from The Tale of Years (The Lord of the Rings, Appendix B) and Unfinished Tales (Galadriel and Celeborn).
  canon:{1693:"War begins between the Elves and Sauron. The Three Rings are hidden.",1695:"Sauron invades Eriador. Gil-galad sends Elrond to Eregion.",1697:"Eregion is laid waste and Celebrimbor is slain. Khazad-dûm shuts its gates. Elrond founds Imladris.",1699:"Sauron has overrun Eriador, except Lindon and besieged Imladris.",1700:"The great fleet of Tar-Minastir reaches Lindon. Sauron is beaten there, and again at the Gwathló.",1701:"Sauron is driven out of Eriador and reaches Mordor with only a small bodyguard. The west has peace for many years."},
  canonEnd:1701,
  source:"Canon follows The Tale of Years in The Lord of the Rings, and Unfinished Tales.",
  // For each ending: its title, what is true in this war since a date, and canon beside it. "gap" says how many years from canon's.
  kinds:{
   "driven-out":{title:"Sauron is driven out of Eriador",now:when=>"No army of Sauron's has set foot in Eriador since "+when+", and he holds none of its towns.",canon:gap=>gap?"In canon this came in 1701, "+gap+".":"In canon it came in the same year."},
   prevails:{title:"Sauron has conquered the Elves of the west",now:when=>"Lindon and Eregion have held no town since "+when+".",canon:()=>"In canon Lindon held out until help came from Númenor in 1700, and Sauron lost everything he had won."},
   peace:{title:"Peace between Sauron and the west",now:when=>"Sauron and the peoples he fought in the west have been at peace since "+when+".",canon:()=>"In canon no treaty was made. Sauron was driven back to Mordor in 1701."}}}
}];
// The starting point of a campaign, or null for a year that has none.
function of(s){const c=s.genesis.calendarStart;return c?STARTS.find(x=>x.year===c.year&&(c.era??"S.A.")==="S.A.")??null:STARTS[0]}
module.exports={of,STARTS};
