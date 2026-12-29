"use strict";
// New soldiers for the fallen (trial, 2026-12-28; off unless ordered, for every people). Each March a people gets back up to
// PERMILLE thousandths of its opening army, less the share of its own opening land that it no longer holds, and never more
// than its dead and missing. Prisoners keep their places, since they may come home. Only foot is replaced: horses are not.
//  40 a year: Rome replaced 278,891 dead in 6,543,340 man-years of service in the second century BC, 4.3% a year
//  (Rosenstein, Rome at War; the division is ours), rounded down.
//  Elves and Dwarves send 5.8% of their people to war at the start against 0.81% of Men. The same number of new soldiers
//  a head is then 40 x 0.81 / 5.8 = 5.6 thousandths of their armies, rounded down since both have few children.
const POLICY="replacements-2026-12-28",PERMILLE=40,FEW=5;
const FEW_CHILDREN=["Lindon","Eregion","Lórinand","Greenwood","Imladris","Khazad-dûm","Blue Mountains Dwarves","Northern Longbeards","Iron Hills"];
const MOUNTED=["HC","LC","CA","CH","EL"],ORDER="LAV"; // the lowest grade is filled first
const sum=(a,f)=>a.reduce((n,x)=>n+f(x),0),base=c=>c.quantity-(c.raised??0);
// One people's new soldiers this March: [{cohortId, quantity}].
function due(roster,people,permille,share){
 const mine=roster.cohorts.filter(c=>c.faction===people&&c.domain==="personnel"&&c.kind!=="hero"&&!c.conditional);if(!mine.length||share<=0)return [];
 let left=Math.floor(sum(mine,base)*(FEW_CHILDREN.includes(people)?permille*FEW/PERMILLE:permille)/1000*share);if(!left)return [];
 const serving=new Map();for(const l of roster.lots)if(l.status!=="dead"&&l.status!=="missing")serving.set(l.cohortId,(serving.get(l.cohortId)??0)+l.quantity);
 const out=[];for(const c of mine.filter(c=>c.kind==="ordinary"&&!MOUNTED.includes(c.code?.slice(1))).sort((a,b)=>ORDER.indexOf(a.code[0])-ORDER.indexOf(b.code[0])||a.id.localeCompare(b.id))){const n=Math.min(left,base(c)-(serving.get(c.id)??0));if(n>0){out.push({cohortId:c.id,quantity:n});left-=n}if(!left)break}
 return out;
}
module.exports={POLICY,PERMILLE,FEW,FEW_CHILDREN,due};
