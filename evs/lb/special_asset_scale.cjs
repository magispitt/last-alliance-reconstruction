"use strict";
function packages(){
 const ok=(v,m)=>{if(!v)throw Error(m)};
 const multipliers=[1,1.5,2,2.5,3,4,6,8,12,16,20,24,32];
 // Strict-floor allocation represents full nominal packets; rounded alternative shows size distortion.
 // No merging of independently located stocks or automatic mobilization.
 function scale(quantity,perM,M,FV){
  ok(Number.isSafeInteger(quantity)&&quantity>=0&&Number.isFinite(M)&&M>=1&&perM>0,"invalid scale");
  const nominal=perM*M,target=quantity/nominal,floor=Math.floor(target),nearest=Math.round(target);
  return {M,nominal,quantity,equivalentCounters:target,equivalentFV:target*FV,strictCounters:floor,strictReserve:quantity-floor*nominal,nearestCounters:nearest,nearestFV:nearest*FV,meanAssetsPerRoundedCounter:nearest?quantity/nearest:null,roundedSizeRatio:nearest?quantity/nearest/nominal:null,zeroRounded:nearest===0};
 }
 function packetize(sourceRows,{M,perM,code,crewPerAsset,rounding="floor"}){
  ok(["floor","nearest"].includes(rounding)&&Number.isSafeInteger(crewPerAsset)&&crewPerAsset>=0,"invalid policy");
  let rows=sourceRows.map(r=>({...r,left:r.quantity})),qty=rows.reduce((n,r)=>n+r.quantity,0);
  ok(rows.every(r=>Number.isSafeInteger(r.quantity)&&r.quantity>=0),"invalid source quantities");
  let s=scale(qty,perM,M,code==="IEL"?4:3),k=rounding==="floor"?s.strictCounters:s.nearestCounters;
  let sizes=Array.from({length:k},(_,i)=>rounding==="floor"?s.nominal:Math.floor(qty/k)+(i<qty%k?1:0));
  ok(sizes.every(Number.isSafeInteger),"nominal packet not integer");
  function consume(n){let out=[];for(let r of rows){let take=Math.min(n,r.left);if(take){out.push({sourceRow:r.row,profile:r.id,assets:take,crew:take*crewPerAsset});r.left-=take;n-=take}if(!n)break}ok(n===0,"insufficient assets");return out}
  let counters=sizes.map((n,i)=>({id:code+"-"+(i+1),code,assets:n,crew:n*crewPerAsset,members:consume(n)})),reserve=rows.filter(r=>r.left).map(r=>({sourceRow:r.row,profile:r.id,assets:r.left,crew:r.left*crewPerAsset}));
  ok(counters.reduce((n,c)=>n+c.assets,0)+reserve.reduce((n,r)=>n+r.assets,0)===qty,"asset conservation");
  return {scale:s,rounding,counters,reserve,assets:qty,crew:qty*crewPerAsset};
 }
 function audit(ledger){
 let far=ledger.factions.find(f=>f.faction==="Far Harad"),khand=ledger.factions.find(f=>f.faction==="Khand");
 let mum=far.nativeAssets.filter(a=>a.id==="mum"),ch=khand.nativeAssets.filter(a=>a.type==="ACH");
 let groups=[{name:"Far Harad Mûmakil",code:"IEL",quantity:73,perM:10,FV:4,crew:13,rows:mum},{name:"Khand chariots",code:"ACH",quantity:1174,perM:100,FV:3,crew:2,rows:ch}];
 let results=groups.map(g=>({name:g.name,code:g.code,quantity:g.quantity,crew:g.quantity*g.crew,scale:multipliers.map(M=>scale(g.quantity,g.perM,M,g.FV)),packets:[1,4,8,12,24].flatMap(M=>["floor","nearest"].map(rounding=>packetize(g.rows,{M,perM:g.perM,code:g.code,crewPerAsset:g.crew,rounding})))}));
 ok(results[0].crew===949&&results[1].crew===2348,"crew mismatch");
 let totalSpecial=(name,ids)=>ledger.factions.find(f=>f.faction===name).specialAssets.filter(r=>ids.includes(r.id)).reduce((n,r)=>n+r.quantity,0);
 let experimental=[
 {name:"Mordor military trolls (incl chiefs/drummers)",quantity:totalSpecial("Mordor",["troll","tchief","tdrum"]),unit:"giant",perM:50},
 {name:"Northern mountain Orc cave trolls",quantity:totalSpecial("Northern mountain Orcs",["cave"]),unit:"giant",perM:50},
 {name:"Iron Hills Orc cave trolls",quantity:totalSpecial("Iron Hills Orcs",["cave"]),unit:"giant",perM:50},
 {name:"Mordor werewolves",quantity:totalSpecial("Mordor",["werewolf"]),unit:"beast",perM:250},
 {name:"Northern mountain Orc riderless packs",quantity:totalSpecial("Northern mountain Orcs",["pack"]),unit:"beast",perM:250},
 {name:"Iron Hills Orc riderless packs",quantity:totalSpecial("Iron Hills Orcs",["pack"]),unit:"beast",perM:250},
 ...ledger.independent.filter(x=>["Treebeard","Ents","Entwives","Ordinary giant spiders","Stone Giants","Wild Trolls / Stone-troll analogue"].includes(x.asset)).map(x=>({name:x.region+" — "+x.asset,quantity:x.quantity,unit:x.asset.includes("spiders")?"beast":"giant",perM:x.asset.includes("spiders")?250:50,conditional:true,sourceRow:x.sourceRow}))
 ].map(g=>({...g,scale:[1,4,8,24].map(M=>({M,weak:scale(g.quantity,g.perM*2,M,3).equivalentCounters,central:scale(g.quantity,g.perM,M,3).equivalentCounters,strong:scale(g.quantity,g.perM/2,M,3).equivalentCounters}))}));
 return {status:"Research alternatives only. Native elephant and chariot ratios from Sabin pp25–26. Indian elephant quality is analogy, not biological equivalence; crew ratios from EVS. Giant/beast densities entirely hypothetical, independent stocks not mobilized. No force inventory edits.",results,experimental,notes:["Floor packet reserves are unallocated assets, not casualties or proof of nondeployment. Nearest option can overstate or understate FV; size ratio makes distortion visible.","5M elephant alternative requires 50 dedicated escort infantry per animal, which must be removed from their existing counters; no escorts invented.","50M four-horse chariot sensitivity is legitimate only if vehicle team evidence supports it; no horses inferred.","Never add these packet FVs a second time to v47a native totals."]};
 }
 return {scale,packetize,audit};
}
const api=packages();
if(require.main===module)process.stdout.write(JSON.stringify(api.audit(require("../reference/v47a_lb_reconstruction.json")),null,2)+"\n");
module.exports=api;
