"use strict";
// P02F-v5: v4 with officers re-apportioned to the armies holding their own troops and mounts following riders.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","data-opening.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,v4=E.open("p02f-v4").state,v5w=E.open("p02f-v5"),s=v5w.state;
assert.equal(s.genesis.openingVersion,"p02f-v5");
const C=st=>new Map(st.roster.cohorts.map(c=>[c.id,c]));
function audit(st){
 const co=C(st),by=new Map();for(const l of st.roster.lots)if(l.place.startsWith("group:"))(by.get(l.place)??by.set(l.place,[]).get(l.place)).push(l);
 let stranded=0,mounts=0;
 for(const ls of by.values()){
  const q=f=>ls.filter(l=>f(co.get(l.cohortId))).reduce((n,l)=>n+l.quantity,0);
  for(const st of new Set(ls.map(l=>co.get(l.cohortId)).filter(c=>c.kind==="embedded").map(c=>c.stockId)))
   if(q(c=>c.kind==="ordinary"&&c.domain==="personnel"&&c.stockId===st)===0)stranded+=q(c=>c.kind==="embedded"&&c.stockId===st);
  for(const m of new Set(ls.map(l=>co.get(l.cohortId)).filter(c=>c.kind==="pairedMount")))
   if(q(c=>c.id===m.id)!==q(c=>c.domain==="personnel"&&c.profile===m.mountProfile))mounts++;
 }
 return {stranded,mounts};
}
const a4=audit(v4),a5=audit(s);
assert(a4.stranded>10000,"v4 should show the packing fault");
// Roles whose stock has no ordinary troops in any army stay where they were; nothing else may be stranded.
const co=C(s),armyOrdinary=new Set(s.roster.lots.filter(l=>l.place.startsWith("group:")&&co.get(l.cohortId).kind==="ordinary").map(l=>l.owner+"|"+co.get(l.cohortId).stockId));
const unled=s.roster.lots.filter(l=>l.place.startsWith("group:")&&co.get(l.cohortId).kind==="embedded"&&!armyOrdinary.has(l.owner+"|"+co.get(l.cohortId).stockId)).reduce((n,l)=>n+l.quantity,0);
assert.equal(a5.stranded,unled,"officers stranded away from their troops");assert.equal(a5.mounts,0,"mounts do not match riders");
// Same people, same places outside armies, same carried food, depots, borders and accounts.
const tot=st=>{const m=new Map();for(const l of st.roster.lots)m.set(l.cohortId+"|"+(l.place.startsWith("group:")?"army:"+l.owner:l.place)+"|"+l.status,(m.get(l.cohortId+"|"+(l.place.startsWith("group:")?"army:"+l.owner:l.place)+"|"+l.status)??0)+l.quantity);return [...m].sort()};
assert.deepEqual(tot(s),tot(v4));
const carried=st=>st.groups.reduce((n,g)=>n+g.stock,0);assert.equal(carried(s),carried(v4));
assert.deepEqual(s.sites,v4.sites);assert.deepEqual(s.hexes,v4.hexes);assert.deepEqual(s.military.accounts,v4.military.accounts);
assert.deepEqual(s.groups.map(({stock,capacity,...g})=>g),v4.groups.map(({stock,capacity,...g})=>g));
// The Dunlending horse captains now ride with the Dunlending horsemen.
const dun=s.roster.lots.filter(l=>co.get(l.cohortId).stockId==='["Dunlending ancestors","dunhorse","ALC"]'&&co.get(l.cohortId).domain==="personnel");
assert.equal(new Set(dun.map(l=>l.place)).size,1);
const b=E.save(v5w);assert.equal(E.save(E.resume(b)),b);
const x=E.order(v5w,{kind:"end-month",reason:"P02F-v5 check"});assert(!x.state.groups.some(g=>g.lastSupply?.deficit>0));
console.log("P02F-v5: officers stranded from their troops "+a4.stranded+" -> "+a5.stranded+" (no troops of their kind in any army), mismatched mounts "+a4.mounts+" -> 0; totals, food, depots and borders unchanged.");
