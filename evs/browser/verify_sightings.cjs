"use strict";
// Continue stops once for an approaching force, again only when it proves far larger than was known, and still
// records every sighting. Two suggested marches (Mordor on Ost-in-Edhil, Lindon to help Eregion) bring them together.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js","campaign_play.js","suggest.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,P=root.EVSPlay,L=root.EVSLogistics,G=root.EVSSuggest,names={army:id=>id,place:h=>h};
let w=E.order(L.configure(E.open("p02f-v4"),{enabled:true,build:true}),{kind:"supply-trains",policy:"supply-trains-2026-12-20",rangeKm:100,lossPermillePer100km:100,haulage:true,enemyLand:true,evidence:"sightings regression"});
w=G.approveAll(G.hand(w,["Mordor","Lindon"],true),names).next;
const stops=[];let e=null;for(let i=0;i<20&&e?.kind!=="contact";i++){const r=P.run(w,{maxMonths:12});w=r.next;e=r.event;if(e.kind==="spotted")stops.push({turn:w.state.turn,day:e.day,text:e.text})}
assert.equal(e.kind,"contact");assert.equal(e.hex,"76,19");
assert.ok(stops.length>=1,"the first sighting still stops for a decision");assert.ok(stops.length<=2,"stopped "+stops.length+" times: "+JSON.stringify(stops));
const seen=Object.keys(w.recon.intel.Eregion).filter(id=>w.state.groups.find(g=>g.id===id)?.owner==="Mordor");assert.ok(seen.length>stops.length+2,"sightings that did not stop are still reported");
assert.equal(new Set(stops.map(x=>x.turn+"/"+x.day)).size,stops.length);
console.log("PASS "+stops.length+" stop(s) before contact, "+seen.length+" Mordor armies reported by Eregion");
