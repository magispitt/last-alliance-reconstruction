"use strict";
// Food by boat (trial, off unless ordered, the same for every people and both starts): a besieged fortress on the sea or on
// the lower Anduin or Gwathló is fed from a port of its own side, until an enemy closes the river or holds a nearer port.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","diplomacy_ui.js","campaign_command.js","logistics.js","campaign_play.js","suggest.js","report_text.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,P=root.EVSPlay,L=root.EVSLogistics,C=root.EVSCommand,S=E.context().S,note={evidence:"trial",reason:"trial"};
let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)},month=w=>E.order(w,{kind:"end-month",...note}),site=(w,id)=>w.state.sites.find(d=>d.id===id),army=(w,id)=>w.state.groups.find(g=>g.id===id),rule=(w,enabled=true)=>E.order(w,enabled?{...P.boatOrder(w),...note}:{kind:"food-by-boat",policy:"food-by-boat-2026-12-31",enabled:false,...note});
const base=E.open("la3429-v2"),of=f=>base.state.groups.filter(g=>g.owner===f&&S.demand(base.state,g)>0).sort((a,b)=>S.demand(base.state,a)-S.demand(base.state,b)),own=of("Gondor")[0].id,foe=of("Mordor")[0].id,other=of("Mordor")[1].id;
// One army of Gondor is shut in with nothing to eat, neither in its bags nor in the storehouse; everybody else is out of the way.
function shut(id,w=base){const hex=site(w,id).hex,away=site(w,"minas-ithil").hex;let gone=0;const s=w.state;
 const groups=s.groups.map(g=>g.id===own?(gone+=g.stock,{...g,hex,stock:0}):g.id===foe?{...g,hex}:g.hex===hex?{...g,hex:away}:g),sites=s.sites.map(d=>d.id===id?(gone+=d.stock,{...d,stock:0}):d);
 const x={...w,state:{...s,groups,sites,food:{...s.food,discarded:s.food.discarded+gone}}};return P.shutGates(x,hex).next}
const ports=(w,id)=>S.boatSources(w.state,id).map(x=>x.site),put=(w,id,hex)=>({...w,state:{...w.state,groups:w.state.groups.map(g=>g.id===id?{...g,hex}:g)}}),take=(w,id,owner)=>({...w,state:{...w.state,sites:w.state.sites.map(d=>d.id===id?{...d,owner}:d),hexes:w.state.hexes.map(h=>h.id===site(w,id).hex?{...h,owner}:h)}});
for(const id of ["belfalas","osgiliath"])t(id+" goes hungry without the rule, and eats what Pelargir sends with it",()=>{
 const off=shut(id),on=rule(off);assert.deepEqual(ports(off,id),[]);assert.equal(ports(on,id)[0],id==="osgiliath"?"minas-anor":"pelargir");assert.ok(ports(on,id).includes("pelargir"));
 const a=month(off),b=month(on);assert.equal(army(a,own).lastSupply.ratio,1);assert.equal(army(b,own).lastSupply.ratio,0);
 const need=S.demand(on.state,army(on,own))*30,[x]=S.boatLoads(on.state,i=>site(on,i).stock);assert.equal(x.got,need);assert.ok(x.take>=need&&x.take-need<=need*.14,x.take+" for "+need);
 assert.equal(P.siegeStatus(b,site(b,id).hex).starving,false);assert.equal(P.siegeStatus(a,site(a,id).hex).starving,true)});
t("an army beside the river closes it, and so does an enemy in a nearer port, but not on the open sea",()=>{
 const w=rule(shut("osgiliath")),way=w.state.boats.ways.find(x=>[x.a,x.b].sort().join()==="osgiliath,pelargir"),bank=way.banks.find(h=>w.state.hexes.find(x=>x.id===h).terrain==="open"&&!w.state.sites.some(d=>d.hex===h)&&!w.state.boats.ways.find(x=>[x.a,x.b].sort().join()==="minas-anor,osgiliath").banks.includes(h));
 assert.deepEqual(ports(put(w,other,bank),"osgiliath"),["minas-anor"]);assert.deepEqual(ports(take(w,"minas-anor","Mordor"),"osgiliath"),[]);
 const b=rule(shut("belfalas"));assert.ok(b.state.boats.ways.filter(x=>[x.a,x.b].sort().join()==="belfalas,pelargir").every(x=>!x.banks.length));assert.ok(!ports(take(b,"pelargir","Mordor"),"belfalas").length)});
t("no boats for a fortress away from the water, nor from a people that is no friend",()=>{
 const w=rule(shut("minas-ithil"));assert.deepEqual(ports(w,"minas-ithil"),[]);assert.ok(!w.state.boats.ways.some(x=>[x.a,x.b].some(i=>["minas-ithil","angrenost","home-28"].includes(i))));
 assert.ok(!ports(rule(shut("belfalas")),"belfalas").some(i=>!["Gondor","Arnor","Men of the Mountains"].includes(site(base,i).owner)))});
t("a port keeps the food of its own garrison, and sends no more than it has",()=>{
 const w=rule(shut("belfalas")),need=S.demand(w.state,army(w,own))*30,x=S.boatLoads(w.state,i=>i==="pelargir"?1000:0);assert.equal(x.length,1);assert.equal(x[0].take,1000);assert.ok(x[0].got<1000&&x[0].got>850&&need>1000)});
t("the forecast says the same as the month that follows",()=>{
 const w=L.configure(rule(shut("osgiliath")),{enabled:false}),told=new Map(L.projectedRisk(w).filter(r=>!r.site).map(r=>[r.id,r.gap])),next=month(w);for(const g of next.state.groups)assert.equal(told.get(g.id)??0,g.lastSupply.deficit,g.id)});
t("switched off again, kept in a save, and there for the 1693 war",()=>{
 const w=rule(base);assert.equal(rule(w,false).state.boats,undefined);assert.deepEqual(E.resume(E.save(month(w))).state.boats,w.state.boats);
 const old=rule(E.open("p02f-v9")).state.boats.ways;assert.ok(old.some(x=>x.a==="home-19"||x.b==="home-19"));assert.ok(old.every(x=>x.km<=1500))});
// Suggested orders, for Mordor before Osgiliath and before Belfalas, with three of its larger armies at the walls.
const G=root.EVSSuggest,names={army:id=>id,place:h=>base.state.sites.find(d=>d.hex===h)?.name??h},big=of("Mordor").slice(-3).map(g=>g.id);
const siege=(id,on=true)=>{const w=shut(id,on?rule(base):base),hex=site(w,id).hex;const z={...w,state:{...w.state,groups:w.state.groups.map(g=>big.includes(g.id)?{...g,hex,stock:g.stock}:g)}};return z},said=(w,f="Mordor")=>G.list(w,names,{all:true,of:[f]});
t("suggested orders close the river to a fortress fed by boat, keep the army there, and let it go after the siege",()=>{
 const w=siege("osgiliath"),x=said(w).find(x=>x.kind==="close"),hex=site(w,"osgiliath").hex;assert.ok(x);assert.match(x.why,/Boats from Minas Anor, .*Pelargir/);
 assert.ok(!said(siege("osgiliath",false)).some(x=>x.kind==="close"));assert.ok(!said(w).some(y=>y!==x&&y.ids.some(i=>x.ids.includes(i))));
 let a=C.execute(G.approve(w,x,names).next).next??C.execute(G.approve(w,x,names).next);assert.equal(P.siegeStatus(a,hex).attackers.length,3);
 a=a.state.phase==="orders"?a:month(a);assert.equal(army(a,x.ids[0]).hex,x.to);assert.deepEqual(ports(a,"osgiliath"),[]);
 const later=said(a);assert.ok(!later.some(y=>y.kind==="close"||y.ids.includes(x.ids[0])),JSON.stringify(later.map(x=>x.title)));
 const over={...a,state:{...a.state,sieges:a.state.sieges.map(z=>({...z,status:"lifted"}))}};assert.ok(said(over).some(y=>y.ids.includes(x.ids[0])))});
t("where the food comes over the sea, the port that sends it comes first",()=>{const w=siege("belfalas"),x=said(w);assert.ok(!x.some(x=>x.kind==="close"));assert.ok(x.some(x=>/Pelargir/.test(x.title)&&/feed a besieged fortress/.test(x.why)));assert.ok(!said(siege("belfalas",false)).some(x=>/Pelargir/.test(x.title)))});
console.log(n+" checks passed: food by boat");
