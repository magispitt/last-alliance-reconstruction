"use strict";
// Supply trains (Angus, 2026-12-20): 100 km direct range along the route, 10% of the cargo eaten per 100 km.
// An army is fed at month end from friendly depots within range, nearest first, and keeps its carried food.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","data-opening.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js","campaign_play.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,P=root.EVSPlay,S=E.context().S,L=root.EVSLogistics,by=(a,id)=>a.find(x=>x.id===id),sum=(a,f)=>a.reduce((n,x)=>n+f(x),0);
let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const o=(w,e)=>E.order(w,{reason:"supply train verification",...e}),month=w=>o(w,{kind:"end-month"});
const on=(w,rangeKm=100,loss=100)=>o(w,{kind:"supply-trains",policy:"supply-trains-2026-12-20",rangeKm,lossPermillePer100km:loss,evidence:"Angus baseline 2026-12-20: 100 km, 10% per 100 km"});
const base=E.open("p02f-v2"),G="p02b-home-11-002",DEP="home-11";
function marchTo(w,dist){const s=w.state,g=by(s.groups,G),h0=s.hexes.find(h=>h.id===g.hex);
 for(const h of s.hexes.filter(h=>h.owner===g.owner&&S.dist(h,h0)===dist&&!s.sites.some(d=>d.hex===h.id))){const r=S.route(s,g.owner,g.hex,h.id);if(r&&r.cost<=20&&r.edges===dist){const x=o(w,{kind:"march",group:G,path:r.path.slice(1)});if(!S.trainSources({...x.state,trains:{rangeKm:400,lossPermillePer100km:0,metresPerHex:19312}},by(x.state.groups,G)).some(z=>z.hexes<dist))return x}}
 throw Error("no test hex at distance "+dist)}
t("off by default: openings have no trains and month end is unchanged",()=>{assert.equal(base.state.trains,undefined);const a=month(base).state;assert.equal(by(a.groups,G).stock,by(base.state.groups,G).stock-S.demand(base.state,by(base.state.groups,G))*30)});
t("an army 3 hexes (58 km) out is fed by train from its depot; 5.8% of the cargo is eaten; its carry is kept",()=>{
 const w=marchTo(on(base),3),g=by(w.state.groups,G),need=S.demand(w.state,g)*(30-g.marchDays),src=S.trainSources(w.state,g)[0];assert.deepEqual(src,{site:DEP,hexes:3});
 const m=month(w).state,keep=1e8-100*3*19312,take=Math.ceil(need*1e8/keep);assert.equal(by(m.groups,G).stock,g.stock);assert.equal(by(m.groups,G).lastSupply.deficit,0);
 const off=month(marchTo(base,3)).state;assert.equal(m.food.consumed-off.food.consumed,take-need,"only the hauling loss is extra; the army ate the same rations");assert.equal(m.trains.consumedByTrainsSP,take-need,"train consumption is tallied separately");
 assert.equal(sum(m.sites,d=>d.stock)+sum(m.groups,g=>g.stock),m.food.initial+m.food.produced-m.food.consumed-m.food.discarded,"conserved: the lost share is eaten by the train");
});
t("beyond reach the army lives on its carried food, as before",()=>{const w=marchTo(on(base,50),3),g=by(w.state.groups,G);assert.deepEqual(S.trainSources(w.state,g),[]);assert.equal(by(month(w).state.groups,G).stock,g.stock-S.demand(w.state,g)*(30-g.marchDays))});
t("the month-end forecast matches the engine with trains on",()=>{const w=marchTo(on(base),3);assert.deepEqual(L.projectedRisk(w,[G]),[]);});
t("settings are validated and journalled; saves replay byte-exactly",()=>{
 assert.throws(()=>o(base,{kind:"supply-trains",policy:"supply-trains-2026-12-20",rangeKm:401,lossPermillePer100km:100,evidence:"x"}),/range 0-400 km/);
 assert.throws(()=>o(base,{kind:"supply-trains",policy:"supply-trains-2026-12-20",rangeKm:100,lossPermillePer100km:100}),/owner's decision/);
 const w=month(marchTo(on(base),3)),save=E.serialize(w);assert.equal(E.serialize(E.resume(save)),save);assert.deepEqual({...w.state.trains,consumedByTrainsSP:0},{policy:"supply-trains-2026-12-20",rangeKm:100,lossPermillePer100km:100,metresPerHex:19312,consumedByTrainsSP:0});
 assert.equal(on(on(base),0).state.trains.rangeKm,0);assert.equal(Math.floor(100000/19312),5,"100 km reaches 5 hexes along the route");
});
t("P02F v2 stays fully fed for six months with trains on, and armies keep their carried reserve",()=>{let w=on(base),def=0;for(let i=0;i<6;i++){w=month(w);def+=sum(w.state.groups,g=>g.lastSupply?.deficit??0)+sum(w.state.sites,d=>d.lastSupply?.deficit??0)}assert.equal(def,0);assert.ok(sum(w.state.groups,g=>g.stock)>0)});
t("a long march (NEM home-29 to 84,-6, 39 edges) halts where the train still reaches instead of starving on the road",()=>{
 const A="p02b-home-29-001",T="84,-6";let cur=P.draft(on(base),{scope:"faction:"+by(base.state.groups,A).owner,ids:[A],target:T,radius:0,kind:"march"}).next,arrived=false;
 for(let i=0;i<8&&!arrived;i++){const x=P.advance(cur,{budget:120});assert.ok(!/Ration deficit/.test(x.stopReason??""),x.stopReason);cur=x.next;const g=by(cur.state.groups,A);assert.equal(g.lastSupply?.deficit??0,0);arrived=g.hex===T}
 assert.ok(arrived,"the army reaches its target");
});
console.log(n+" supply train checks passed");
