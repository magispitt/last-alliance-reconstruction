"use strict";
// P12 encounter classification: the owner-approved (2026-12-20) stance/awareness matrix recovered in
// P09 from Domains at War: Campaigns p. 67 (evs/runs/p09/encounter-matrix.json, checked against it by
// verify_p12_encounters.cjs) and the project's class-to-system mapping (LA2 lines 2877-2907).
// Rows are side A's stance, columns side B's. Both mutual tables are symmetric. For unilateral
// awareness the aware side is always A.
const ok=(v,m)=>{if(!v)throw Error(m)};
const STANCES=Object.freeze(["offensive","defensive","evasive"]);
const TABLES=Object.freeze({
 mutualAware:[["pitched-battle","pitched-battle","rearguard-action"],["pitched-battle","no-battle","no-battle"],["rearguard-action","no-battle","no-battle"]],
 mutualUnaware:[["meeting-engagement","meeting-engagement","skirmish"],["meeting-engagement","no-battle","no-battle"],["skirmish","no-battle","no-battle"]],
 unilateralAware:[["deep-envelopment","envelopment","rearguard-envelopment"],["ambush","no-battle","no-battle"],["no-battle","no-battle","no-battle"]]
});
const CLASSES=Object.freeze({
 "no-battle":{label:"No battle",system:null,participants:"none",surprised:null},
 "pitched-battle":{label:"Pitched battle",system:"LB",participants:"all vs all",surprised:null},
 "deep-envelopment":{label:"Deep envelopment",system:"LB",participants:"all vs all",surprised:"unaware"},
 "rearguard-action":{label:"Rearguard action",system:"WotR",participants:"offensive all vs evasive rearguard",surprised:null},
 "envelopment":{label:"Envelopment",system:"WotR",participants:"all vs all",surprised:"unaware"},
 "ambush":{label:"Ambush",system:"WotR",participants:"all vs all",surprised:"unaware"},
 "meeting-engagement":{label:"Meeting engagement",system:"SBG",participants:"vanguard vs vanguard",surprised:null},
 "rearguard-envelopment":{label:"Rearguard envelopment",system:"SBG",participants:"aware all vs unaware rearguard",surprised:"unaware"},
 "skirmish":{label:"Skirmish",system:"BC",participants:"offensive vanguard vs evasive rearguard",surprised:null,fallback:"SBG"}
});
const SYSTEMS=Object.freeze({LB:"Lost Battles",WotR:"War of the Ring",SBG:"Strategy Battle Game",BC:"Battle Companies"});
// sides: [{stance,aware},{stance,aware}] -> one classification, oriented and explained.
function classify(sides){
 ok(Array.isArray(sides)&&sides.length===2&&sides.every(x=>STANCES.includes(x?.stance)&&typeof x.aware==="boolean"),"Two sides with a stance and awareness are required");
 const [a,b]=sides,table=a.aware&&b.aware?"mutualAware":!a.aware&&!b.aware?"mutualUnaware":"unilateralAware";
 const rowSide=table==="unilateralAware"&&!a.aware?1:0,colSide=1-rowSide,row=STANCES.indexOf(sides[rowSide].stance),col=STANCES.indexOf(sides[colSide].stance);
 const id=TABLES[table][row][col],c=CLASSES[id];
 const surprised=c.surprised==="unaware"?(table==="unilateralAware"?colSide:null):null;
 const who=table==="mutualAware"?"both sides aware":table==="mutualUnaware"?"neither side aware":"side "+rowSide+" aware, side "+colSide+" unaware";
 return {table,rowSide,row,col,id,label:c.label,system:c.system,systemName:c.system?SYSTEMS[c.system]:null,fallback:c.fallback??null,participants:c.participants,surprised,
  explanation:`${who}; ${sides[rowSide].stance} (row, side ${rowSide}) against ${sides[colSide].stance} (column, side ${colSide}) gives ${c.label}`+(c.system?`; default system ${SYSTEMS[c.system]}`:"")+(c.fallback?` (optional; ${SYSTEMS[c.fallback]} or referee abstraction if Battle Companies is not used)`:"")+"."};
}
function cells(){const out=[];for(const [table,rows] of Object.entries(TABLES))rows.forEach((r,i)=>r.forEach((id,j)=>out.push({table,row:STANCES[i],col:STANCES[j],id})));return out}
module.exports={STANCES,TABLES,CLASSES,SYSTEMS,classify,cells};
