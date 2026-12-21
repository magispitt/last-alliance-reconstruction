"use strict";
// M2 close-out (P16 stage A): passage blockers stop as a decision instead of looping; one confirmation
// recalls stood-down reserves from several depots and marches them; forecast equals the committed run.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","data-opening.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js","campaign_play.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,P=root.EVSPlay,C=root.EVSCommand,by=(a,id)=>a.find(x=>x.id===id),sum=(a,f)=>a.reduce((n,x)=>n+f(x),0);let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const base=E.order(E.open("p02f-v2"),{kind:"supply-trains",policy:"supply-trains-2026-12-20",rangeKm:100,lossPermillePer100km:100,evidence:"Owner baseline 2026-12-20",reason:"M2 close"});
t("a march that needs military passage stops at once as a decision and the forecast names the passage",()=>{
 const d=P.draft(base,{scope:"faction:Hostile Mountain Men",ids:["p02d-valueMicro-home-40-001"],target:"95,35",radius:0,kind:"march"}),x=P.advance(d.next,{budget:120});
 assert(x.stop&&!x.advanced&&/strategic decision/.test(x.stopReason));const f=P.forecast(d.next,d.id,{months:12});assert.equal(f.outcome,"blocked");assert(/passage/i.test(f.reason))});
t("a march into land whose holder denies military passage stops at once instead of waiting out the month limit",()=>{
 const d=P.draft(base,{scope:"faction:Near Harad",ids:["p02b-home-11-002"],target:"104,85",radius:0,kind:"march"}),x=P.advance(d.next,{budget:120});
 assert(x.stop&&!x.advanced&&/strategic decision/.test(x.stopReason));assert(x.issues.some(i=>/Military passage denied/.test(i)))});
t("one confirmation recalls reserves from two depots and marches them; the forecast equals the committed run",()=>{
 let w=base;const picked=["p02b-home-19-002","p02b-home-20-001"];for(const id of picked)w=P.standDown(w,{group:id}).next;w=E.order(w,{kind:"end-month",reason:"M2 close"});
 const target=by(base.state.groups,picked[1]).hex,r=P.previewObjective(w,{scope:"faction:Lindon",kind:"recall-march",target,radius:0},{months:6});assert(r.canCommit,r.summary);assert.equal(r.recalled.length,2);
 let cur=r.next;for(let i=0;i<6;i++){const p=P.status(cur,by(C.data(cur).operations,r.id));if(p.arrived===p.total)break;cur=P.advance(cur,{budget:120}).next}
 assert.equal(cur.state.turn-r.next.state.turn,r.forecast.paidMonths);assert(r.recalled.every(id=>by(cur.state.groups,id).hex===target));const s=E.serialize(cur);assert.equal(E.serialize(E.resume(s)),s)});
t("an army returning from a far march halts only where trains plus carried food cover the month, so it gets home without a deficit",()=>{
 const id="p02d-valueMicro-home-36-001",home=by(base.state.groups,id).hex;const leg=(w,target)=>{let cur=P.draft(w,{scope:"faction:Northmen",ids:[id],target,radius:0,kind:"march"}).next;
  for(let i=0;i<6&&by(cur.state.groups,id).hex!==target;i++){const x=P.advance(cur,{budget:120});assert(!x.stop,x.stopReason);cur=x.next}assert.equal(by(cur.state.groups,id).hex,target);return cur};
 const back=leg(leg(base,"136,-41"),home);assert(back.state.turn<=6)});
t("train haulage (owner 2026-12-21): depot freight has no flat edge cap and loses the train's share per hex",()=>{
 const S=E.context().S,w=E.order(base,{kind:"supply-trains",policy:"supply-trains-2026-12-20",rangeKm:100,lossPermillePer100km:100,haulage:true,evidence:"Owner decision 2026-12-21",reason:"M2 close"});
 assert.equal(w.state.rules.edgeFreight,1e12);const a=by(w.state.sites,"p02c-117,62"),b=by(w.state.sites,"p02c-110,71"),r=S.route(w.state,"Near Harad",a.hex,b.hex,{});assert(r&&r.path.length-1<=w.state.rules.freightRange);
 const q=250000,hexes=r.path.length-1,lost=Math.floor(q*100*hexes*19312/1e8),v=E.order(w,{kind:"freight",from:a.id,to:b.id,quantity:q,path:r.path,reason:"M2 close"});
 assert.equal(by(v.state.sites,b.id).stock-b.stock,q-lost);assert.equal(a.stock-by(v.state.sites,a.id).stock,q);assert.equal(v.state.trains.consumedByTrainsSP-w.state.trains.consumedByTrainsSP,lost);
 const capped=E.order(base,{kind:"freight",from:a.id,to:b.id,quantity:50000,path:r.path,reason:"M2 close"});assert.throws(()=>E.order(capped,{kind:"supply-trains",policy:"supply-trains-2026-12-20",rangeKm:100,lossPermillePer100km:100,haulage:true,evidence:"x",reason:"x"}),/month start/);
 // Each leg needs the gross quantity on hand (ChatGPT P16 gate): a later leg in the batch cannot fund an earlier one.
 const back=S.route(w.state,"Near Harad",b.hex,a.hex,{});assert.throws(()=>E.resourceBatch(w,[{kind:"freight",from:a.id,to:b.id,quantity:a.stock+1,path:r.path,reason:"x"},{kind:"freight",from:b.id,to:a.id,quantity:100,path:back.path,reason:"x"}]),/insufficient/);
 const s=E.serialize(v);assert.equal(E.serialize(E.resume(s)),s)});
t("the month-end forecast issues exactly what end-month converts, saved military SP included (ChatGPT M2 re-gate)",()=>{
 const S=E.context().S;let w=E.open("p02f-v2"),saved=0;
 for(let i=0;i<3;i++){const f=S.issueForecast(w.state),before=new Map(w.state.military.accounts.map(a=>[a.site,a.convertedSP]));saved+=w.state.military.accounts.filter(a=>a.balanceSP>0).length;
  w=E.order(w,{kind:"end-month",reason:"M2 close"});for(const a of w.state.military.accounts)assert.equal(a.convertedSP-before.get(a.site),f.get(a.site)??0,a.site)}
 assert(saved>0,"some accounts carry saved SP")});
t("supply trains refill an army's carried reserve from depots in range, paying haulage (owner 2026-12-21)",()=>{
 const S=E.context().S,id="p02d-valueMicro-home-36-001";let cur=P.draft(base,{scope:"faction:Northmen",ids:[id],target:"136,-41",radius:0,kind:"march"}).next;
 for(let i=0;i<4&&by(cur.state.groups,id).hex!=="136,-41";i++)cur=P.advance(cur,{budget:120}).next;
 const s=cur.state,g=by(s.groups,id);assert(!s.sites.some(d=>d.hex===g.hex));const src=S.trainSources(s,g);assert(src.length);
 const q=Math.min(g.capacity-g.stock,50000),v=E.order(cur,{kind:"train-load",group:id,quantity:q,reason:"M2 close"}),debit=sum(s.sites,d=>d.stock)-sum(v.state.sites,d=>d.stock);
 assert.equal(by(v.state.groups,id).stock-g.stock,q);assert(debit>q);assert.equal(v.state.food.consumed-s.food.consumed,debit-q);assert.equal(v.state.trains.consumedByTrainsSP-s.trains.consumedByTrainsSP,debit-q);
 assert.throws(()=>E.order(cur,{kind:"train-load",group:id,quantity:g.capacity-g.stock+1,reason:"x"}),/train/);
 const s2=E.serialize(v);assert.equal(E.serialize(E.resume(s2)),s2)});
t("haulage: intermediate depots extend train supply; loss is charged on the whole route",()=>{
 const S=E.context().S,plain=base,haul=E.order(base,{kind:"supply-trains",policy:"supply-trains-2026-12-20",rangeKm:100,lossPermillePer100km:100,haulage:true,evidence:"Owner decision 2026-12-21",reason:"M2 close"});
 const g=by(plain.state.groups,"p02b-home-27-001"),direct=S.trainSources(plain.state,g),net=S.trainSources(haul.state,g);
 assert(direct.every(x=>x.hexes<=5&&net.some(y=>y.site===x.site&&y.hexes===x.hexes)));assert(net.some(y=>y.hexes>5),"no depot beyond direct range reached through the network");
 assert(net.every((y,i)=>!i||net[i-1].hexes<=y.hexes))});
console.log(n+" M2 close-out checks passed");
