"use strict";
// Crowded camps fall sick (trial, 2026-12-28; off unless ordered, for every people). Where CROWD people or more of one side
// stand on a hex the whole month, away from a town of theirs, SICK thousandths of each army's fit soldiers fall ill. DEAD
// thousandths of those die; the rest come back after a month with food, like scattered troops. Being fed doesn't help:
// what hunger adds is a rule of its own.
//  100: at Harfleur in 1415 the lists show 1,330 sent home sick and 36 dead of about 11,300 in five weeks, a tenth a month
//  (A. Curry; other historians think the dead were many more). In the Union army of 1861-62, 104 of 1,000 were sick at any
//  time, which is also where a tenth a month settles when the sick are back in a month.
//  100 (of the sick): so 1% of the army a month. Our choice, between the 36 on the lists and the thousands of the chronicles.
//  The Union army lost 0.4% a month to disease and accident.
//  10,000: the camps that we have numbers for are of that size or larger. An army that marches is left out: a surgeon in
//  Mexico in 1846-47 counted far fewer sick on the march than in camp (Herrick).
// Elves and Dwarves do not fall ill (Tolkien, The Peoples of Middle-earth, "The Making of Appendix A", for the Dwarves).
// Nothing is said of Orcs, so they are taken like Men.
const POLICY="camp-sickness-2026-12-28",SICK=100,DEAD=100,CROWD=10000;
const HARDY=["Lindon","Eregion","Lórinand","Greenwood","Imladris","Khazad-dûm","Blue Mountains Dwarves","Northern Longbeards","Iron Hills"];
// The ill of one army: [{lotId, quantity, to}], shared evenly over its lots, which are its fit soldiers who can fall ill.
// taken: how many of them hunger has already laid low this month. Sickness only adds what is missing to its share.
function ill(lots,rate,taken=0){
 const out=[],all=lots.reduce((n,l)=>n+l.quantity,0),due=Math.max(0,Math.floor((all+taken)*rate.sick/1000)-taken);let seen=0,sick=0,dead=0;
 for(const lot of lots){seen+=lot.quantity;
  const s=Math.floor(seen*due/all)-sick;sick+=s;const d=Math.floor(sick*rate.dead/1000)-dead;dead+=d;
  if(d)out.push({lotId:lot.id,quantity:Math.min(d,s),to:"dead"});if(s>d)out.push({lotId:lot.id,quantity:s-d,to:"regrouping"})}
 return out;
}
module.exports={POLICY,SICK,DEAD,CROWD,HARDY,ill};
