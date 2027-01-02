"use strict";
// The war of the Elves and Sauron, S.A. 1693: what belongs to this starting point and not to the game.
const ELVES=["Lindon","Eregion"],NUMENOR=["Mainland Númenóreans","Númenórean relief (1700)"];
module.exports={
 year:1693,
 title:"War of the Elves and Sauron",age:"Second Age",
 intro:"It is S.A. 1693, and the war of the Elves and Sauron is beginning.",
 // Its peoples, troops and heroes, and what each costs in the tabletop games (files in evs/reference).
 books:{ledger:"v47a_lb_reconstruction.json",prices:{SBG:"v46b_sbg_points_by_model.csv",WotR:"v46a_wotr_points_by_profile.csv",SBGIndependent:"v46b_sbg_independent_points.csv",WotRIndependent:"v46a_wotr_independent_points.csv"}},
 // The openings a campaign can begin from, the newest first: new campaigns take that one unless another is picked. The
 // older ones stay, because saves name the opening they were made from.
 openings:[
  {id:"p02f-v9",module:"evs_opening_p02f_v9.cjs",label:"Recommended: only Lindon and Eregion begin at war with Mordor"},
  {id:"p02f-v8",module:"evs_opening_p02f_v8.cjs",label:"P02F v8 (Khazad-dûm and the Númenóreans at war from the start)"},
  {id:"p02f-v7",module:"evs_opening_p02f_v7.cjs",label:"P02F v7 (smaller Númenórean relief)"},
  {id:"p02f-v6",module:"evs_opening_p02f_v6.cjs",label:"P02F v6 (smaller fortress storehouses)"},
  {id:"p02f-v5",module:"evs_opening_p02f_v5.cjs",label:"P02F v5 (troop types split between grades)"},
  {id:"p02f-v4",module:"evs_opening_p02f_v4.cjs",label:"P02F v4 (officers packed apart from their troops)"},
  {id:"p02f-v3",module:"evs_opening_p02f_v3.cjs",label:"P02F v3 (clustered free depots)"},
  {id:"p02f-v2",module:"evs_opening_p02f_v2.cjs",label:"P02F v2 (self-sufficient home depots)"},
  {id:"p02f-v1",module:"evs_opening_p02f.cjs",label:"P02F v1 (restationed)"},
  {id:"p02e-v1",module:"evs_opening_p02e.cjs",label:"P02E (full mobilisation)"},
  {id:"v81a",module:"evs_opening_v64a.cjs",label:"v81a (legacy)"}],
 // Home settlements that carry their realm's name on the map.
 anchors:[["home-20","Lindon"],["home-06","Eregion"],["home-18","Khazad-dûm"],["home-27","Mordor"],["home-09","Greenwood"],["home-15","Iron Hills"],["home-37","Rhûn"],["home-17","Khand"],["home-11","Near Harad"],["home-13","Far Harad"],["home-04","Dorwinion"],["home-00","Blue Mountains"]],
 // The Gwathló: Mordor or its allies on one side of that river, and Elves of Eriador, Númenóreans or their allies on the other.
 gwathlo:[["Mordor"],[...ELVES,...NUMENOR]],
 ending:{
  enemy:"Mordor",elves:ELVES,gate:"Khazad-dûm",words:{enemy:"Sauron",west:"the west"},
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
};
