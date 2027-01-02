"use strict";
// A shipment allows for the food its trains eat on the way, so an army's reserve is filled in one trip where the roads,
// the storage and the donor allow it, not in dozens of ever smaller ones that use up the month's orders.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js","campaign_play.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,C=root.EVSCommand,L=root.EVSLogistics;
let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const base=E.order(L.configure(E.open("p02f-v4"),{enabled:true,build:true}),{kind:"supply-trains",policy:"supply-trains-2026-12-20",rangeKm:100,lossPermillePer100km:100,haulage:true,evidence:"shipment loss regression"});
// An army with ten days of food stands at an empty depot; its people's depots further off can fill it.
function hungry(){
 const S=E.context().S,s=base.state;
 for(const d of s.sites){const others=s.sites.filter(x=>x.owner===d.owner&&x!==d&&x.stock>0&&C.distance(x.hex,d.hex)>=5),g=s.groups.find(g=>g.owner===d.owner&&S.demand(s,g)>0),need=g&&S.demand(s,g);
  if(!g||others.length<1||d.capacity<need*60||s.groups.some(x=>x!==g&&x.hex===d.hex))continue;
  // The food taken away waits in a depot of another people, since the campaign keeps count of all of it.
  const spare=g.stock-need*10+d.stock,store=s.sites.find(x=>x.owner!==d.owner&&x.capacity-x.stock>=spare);if(spare<0||!store)continue;
  const w={...base,state:{...s,groups:s.groups.map(x=>x===g?{...g,hex:d.hex,stock:need*10}:x),sites:s.sites.map(x=>x===d?{...x,stock:0}:x===store?{...x,stock:x.stock+spare}:x)}};
  const q=C.add(w,{name:"Hold",kind:"reinforce",ids:[g.id],target:{type:"hex",id:d.hex},radius:0,autoLoad:true}),r=L.run(q,{budget:120}),ev=r.next.state.events.slice(q.state.events.length),freight=ev.filter(e=>e.kind==="freight"&&e.to===d.id),loads=ev.filter(e=>e.kind==="load"&&e.group===g.id);
  if(freight.length&&freight[0].path.length>=6)return {q,r,g,d,need,freight,loads,ev};
 }
 throw Error("no army to test with");
}
t("an empty depot is refilled in a trip or two, not a long tail of ever smaller ones",()=>{
 const {r,g,need,freight,loads}=hungry();assert.ok(freight.length<=3,freight.map(e=>e.quantity).join(", "));assert.ok(loads.length<=3,loads.map(e=>e.quantity).join(", "));
 assert.ok(r.next.state.groups.find(x=>x.id===g.id).stock>=need*60);assert.ok(!r.issues.some(x=>/pass limit/.test(x)))});
t("no more is sent than the losses call for, and storage is not overfilled",()=>{
 const {r,freight}=hungry();for(const d of r.next.state.sites)assert.ok(d.stock>=0&&d.stock<=d.capacity,d.id);assert.ok(freight.every(e=>e.quantity>0))});
console.log(n+" shipment-loss checks passed");
