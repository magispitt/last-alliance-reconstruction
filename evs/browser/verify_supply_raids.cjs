"use strict";
// Supply raids (trial, 2026-12-27; evidence in the project's notes/raid-size-evidence.md): fewer than 50 fit soldiers
// can't take a place, burn a depot, stop a town's output or bother a train. From 50 up each takes or spoils 800 rations a
// month of the food that has to pass his hex. The rest gets through.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,S=E.context().S;let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const o=(w,e)=>E.order(w,{evidence:"regression",reason:"regression",...e});
const rule=(w,enabled=true)=>o(w,{kind:"supply-raids",policy:"supply-raids-2026-12-27",enabled,...(enabled?{floor:50,perMan:800}:{})});
let base=o(o(E.open("p02f-v5"),{kind:"end-month"}),{kind:"supply-trains",policy:"supply-trains-2026-12-20",rangeKm:100,lossPermillePer100km:100,haulage:true,enemyLand:true});
base=o(o(base,{kind:"forward-depots",policy:"forward-depots-2026-12-23",enabled:true}),{kind:"relation",a:"Mordor",b:"Northmen",relation:"hostile"});
// Fixture changes (never saved): a corridor of the map with one depot at one end, a Mordor army at the other, and Northmen on the only road.
const s0=base.state,open=h=>h&&s0.rules.terrainCost[h.terrain]!=null&&!s0.sites.some(d=>d.hex===h.id),at=new Map(s0.hexes.map(h=>[h.id,h]));
const line=(()=>{for(const h of s0.hexes)if(open(h)){const l=[0,1,2,3,4].map(i=>at.get(S.hexId(h.q+i,h.r)));if(l.every(open)&&l.every((x,i)=>!i||!s0.blocked.some(b=>b.includes(x.id)&&b.includes(l[i-1].id))))return l.map(x=>x.id)}})();
const lotsOf=(w,id)=>w.state.roster.lots.filter(l=>l.place==="group:"+id),fitOf=(w,id)=>S.raiders(w.state,w.state.groups.find(g=>g.id===id));
const mordor=s0.groups.filter(g=>g.owner==="Mordor"&&fitOf(base,g.id)>5000),host=mordor[0].id,other=mordor[1].id,north=s0.groups.filter(g=>g.owner==="Northmen"&&fitOf(base,g.id)>1000)[0].id;
// `other` is a second army at the depot, so that this side eats more than one army does.
// men: how many fit Northmen watch the road at hex `hex`; the army needs its whole month's food from the depot.
function scene(men,{hex=line[2],stock=5e6,on=true,watch=true}={}){
 let w=on?rule(base):base;const s=w.state,keep=new Set(line);
 let left=men;const lots=s.roster.lots.map(l=>{if(l.place!=="group:"+north||l.status!=="ready")return l;const k=S.cohort(s,l.cohortId).kind,q=k==="ordinary"?Math.min(left,l.quantity):0;left-=q;return {...l,quantity:q}}).filter(l=>l.quantity>0);
 const groups=s.groups.filter(g=>g.id===host||g.id===other||watch&&g.id===north).map(g=>g.id===other?{...g,hex:line[0]}:g.id===host?{...g,hex:line[4],stock:0}:{...g,hex,stock:0});
 const homes=s.sites.slice(0,1).map(d=>({...d,id:"store",owner:"Mordor",hex:line[0],stock,capacity:1e8,production:0,recruitCap:0,fort:0}));
 return {...s,sites:homes,groups,hexes:s.hexes.map(h=>keep.has(h.id)?{...h,owner:"Mordor"}:{...h,terrain:h.terrain,owner:"Elsewhere"}),roster:{...s.roster,lots}}}
const G=(s,id)=>s.groups.find(g=>g.id===id);
t("a band under 50 doesn't stop the trains, and 50 do, as far as the trains' own roads go",()=>{
 assert.equal(S.trainSources(scene(0,{watch:false}),G(scene(0),host)).length,1);
 let a=scene(49);assert.equal(S.trainSources(a,G(a,host)).length,1);a=scene(50);assert.equal(S.trainSources(a,G(a,host)).length,0);
 a=scene(1,{on:false});assert.equal(S.trainSources(a,G(a,host)).length,0,"without the rule one man shuts the road")});
const draw=(s,gap,left=new Map())=>{const g=G(s,host),before=s.sites[0].stock,b=G(s,north)?.stock,lost0=s.food.discarded;const x={...s,groups:s.groups.map(g=>({...g})),sites:s.sites.map(d=>({...d})),food:{...s.food},raids:{...s.raids,last:[],taken:0}};
 const r=S.raidedDraw(x,G(x,host),gap,left);return {...r,out:before-x.sites[0].stock,taken:x.raids.taken,last:x.raids.last,booty:G(x,north).stock-b,spoilt:x.food.discarded-lost0,left}};
const need=300000;
t("100 raiders take 80,000 rations, and the rest arrives",()=>{const r=draw(scene(100),need);assert.equal(r.taken,80000);assert.equal(r.out,r.got+r.lost+r.taken);assert.equal(r.booty+r.spoilt,r.taken);assert.ok(r.got>need-80000&&r.got<need,String(r.got));assert.ok(r.lost>0)});
t("more raiders take more, in proportion",()=>assert.equal(draw(scene(200),need).taken,160000));
t("a band's month is spent once, however many trains come",()=>{const left=new Map(),s=scene(100);draw(s,need,left);const r=draw(s,need,left);assert.equal(r.taken,0);assert.equal(r.got,need)});
t("a train the band could take whole stays home, and counts against the band's month",()=>{const s=scene(500),left=new Map(),r=draw(s,need,left);assert.equal(r.got,0);assert.equal(r.out,0);assert.equal(r.taken,0);assert.ok(r.last[0].stopped);const u=draw(s,need,left);assert.ok(u.taken>0&&u.got>0);assert.equal(u.taken+r.last[0].quantity,400000)});
t("a force that could stop all this side eats shuts the road",()=>{const s=scene(100),big={...s,raids:{...s.raids,perMan:100000}},r=draw(big,need);assert.equal(r.got,0);assert.equal(r.last.length,0)});
// The whole order, on the real map: conservation of food is checked by the engine after every order.
const land=s0.hexes.find(h=>h.owner==="Northmen"&&open(h)&&!s0.groups.some(g=>g.hex===h.id)).id,home=s0.groups.find(g=>g.id===host).hex;
const put=(w,m)=>({...w,state:{...w.state,groups:w.state.groups.map(g=>m[g.id]?{...g,hex:m[g.id]}:g)}});
t("the setting is off until ordered, and can be taken back",()=>{assert.equal(base.state.raids,undefined);assert.deepEqual([rule(base).state.raids.floor,rule(base).state.raids.perMan],[50,800]);assert.equal(rule(rule(base),false).state.raids,undefined);assert.throws(()=>o(base,{kind:"supply-raids",policy:"supply-raids-2026-12-27",enabled:true,floor:0,perMan:800}))});
t("a full force still takes and burns a depot, and a month ends with the rule on",()=>{const w=put(o(put(rule(base),{[host]:land}),{kind:"depot",group:host,site:"fwd",capacity:10000,stock:5000}),{[host]:home,[north]:land});
 assert.equal(o(w,{kind:"burn-depot",group:north,site:"fwd"}).state.sites.find(d=>d.id==="fwd").stock,0);assert.equal(o(w,{kind:"capture-site",group:north,site:"fwd"}).state.sites.find(d=>d.id==="fwd").owner,"Northmen");
 assert.ok(Array.isArray(o(rule(base),{kind:"end-month"}).state.raids.last))});
t("49 can't, whatever the depot holds",()=>{const s=scene(49),g=G(s,north);assert.equal(S.inForce(s,g),false);assert.equal(S.inForce(scene(50),G(scene(50),north)),true)});
console.log(n+" supply raid checks passed");
