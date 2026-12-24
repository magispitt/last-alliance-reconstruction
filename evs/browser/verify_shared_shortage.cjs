"use strict";
// A people short of food holds back the extra supply of those who eat from the same depots, and nobody else's: a hungry
// army of the Iron Hills used to stop the supply trains of Mordor on the other side of the world.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,L=root.EVSLogistics,S=E.context().S,w0=L.configure(E.open("p02f-v8"),{enabled:true}),QUANTITY=1000;let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
// A recurring delivery between two depots of Mordor, one of which has room.
const store=w0.state.sites.filter(d=>d.owner==="Mordor").sort((a,b)=>b.stock-a.stock)[0];
const line=(()=>{for(const d of w0.state.sites.filter(d=>d.owner==="Mordor"&&d!==store&&d.capacity-d.stock>QUANTITY)){const w=L.addPolicy(w0,{from:store.id,to:d.id,quantity:QUANTITY});if(sent(w))return w}throw Error("no depots to deliver between")})();
function sent(w){return L.run(w,{operations:false}).next.state.events.slice(w.state.events.length).filter(e=>e.kind==="freight"&&/^Recurring/.test(e.reason)).length>0}
// The people's first army, on open land away from every depot and with nothing to eat.
function hungry(w,owner){const s=structuredClone(w.state),g=s.groups.find(g=>g.owner===owner),free=s.hexes.filter(h=>s.rules.terrainCost[h.terrain]&&!s.sites.some(d=>d.hex===h.id)&&!s.groups.some(x=>x.hex===h.id)),h=free.find(h=>h.owner===owner)??free.find(h=>root.EVSCommand.distance(h.id,g.hex)>8);
 s.food.initial-=g.stock;g.stock=0;g.hex=h.id;const v={...w,state:s};assert.ok(L.projectedRisk(v).some(r=>r.id===g.id));return v}
t("the delivery goes out while everyone is fed",()=>assert.ok(sent(line)));
t("a hungry army of a stranger does not stop it",()=>{assert.equal(S.relation(line.state,"Iron Hills","Mordor"),"neutral");assert.ok(sent(hungry(line,"Iron Hills")))});
t("nor does a hungry army of the enemy",()=>assert.ok(sent(hungry(line,"Lindon"))));
t("a hungry army of its own people does",()=>{const v=hungry(line,"Mordor");assert.ok(!sent(v));assert.ok(L.run(v,{operations:false}).issues.some(x=>/Discretionary recurring freight held/.test(x)))});
console.log(n+" shared shortage checks passed");
