"use strict";
// Suggested orders for any faction the referee hands over: what it may know, what it proposes,
// and that nothing is ordered without approval.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js","campaign_play.js","suggest.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,C=root.EVSCommand,P=root.EVSPlay,L=root.EVSLogistics,G=root.EVSSuggest,S=E.context().S,R=E.module("./reconnaissance.cjs");
let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const names={army:id=>id,place:h=>h},cp=x=>JSON.parse(JSON.stringify(x)),F="Mordor";
let base=L.configure(E.open("p02f-v4"),{enabled:true,build:true});
base=E.order(base,{kind:"supply-trains",policy:"supply-trains-2026-12-20",rangeKm:100,lossPermillePer100km:100,haulage:true,evidence:"suggested orders regression"});
const on=G.hand(base,F,true),army=(w,id)=>w.state.groups.find(g=>g.id===id);
// A report as reconnaissance would write it, without waiting for the armies to meet.
const report=(w,id,x)=>{const g=army(w,id),recon=cp(w.recon??R.blank(w.state));recon.cursor=w.state.turn*30;(recon.intel[F]??={})[id]={level:1,label:"Contact",abs:recon.cursor,turn:w.state.turn,day:0,owner:g.owner,by:"p02b-home-27-006",distance:1,where:{hex:x.hex},size:x.size};return {...w,recon}};
// Same engine state with one formation standing elsewhere (test fixture, never saved).
const at=(w,id,hex)=>({...w,state:{...w.state,groups:w.state.groups.map(g=>g.id===id?{...g,hex}:g)}});

t("nothing is suggested until the referee hands the faction over, and every faction with an army can be",()=>{
 assert.deepEqual(G.list(base,names),[]);assert.throws(()=>G.hand(base,"Barad-dûr",true),/no armies/);assert.equal(G.offered(base).length,new Set(base.state.groups.map(g=>g.owner)).size);assert.deepEqual(G.handed(G.hand(base,["Rhûn","Lindon"],true)),["Rhûn","Lindon"]);assert.deepEqual(G.handed(on),[F]);
 assert.equal(on.state,base.state);assert.deepEqual(C.data(on).operations,[]);assert.deepEqual(G.handed(G.hand(on,F,false)),[])});
const first=G.list(on,names);
t("with no enemy in sight Mordor proposes one offensive, leaves a home guard, and nothing is ordered",()=>{
 assert.equal(first.length,1);const x=first[0];assert.equal(x.kind,"offensive");assert.equal(x.to,"76,19");assert.ok(x.ids.length>1&&x.ids.length<=G.POLICY.maxArmies&&x.passage.length>0);
 assert.match(x.why,/Nothing is known of its garrison/);assert.deepEqual(C.data(on).operations,[]);assert.equal(on.state.events.length,base.state.events.length)});
t("what Mordor has not seen does not change its suggestions",()=>{
 // The whole garrison of Eregion is somewhere else, and Mordor cannot know.
 let w=on;for(const g of on.state.groups.filter(g=>g.owner==="Eregion"))w=at(w,g.id,"45,45");
 assert.deepEqual(G.list(w,names),first);assert.deepEqual(G.enemies(w,F),[])});
t("approving grants the passage for confirmation and gives one ordinary attack order",()=>{
 const a=G.approve(on,first[0],names);assert.equal(a.confirm,true);assert.match(a.summary,/referee ruling/);
 const ops=C.data(a.next).operations;assert.equal(ops.length,1);assert.equal(ops[0].kind,"attack");assert.deepEqual(ops[0].members.map(m=>m.id),first[0].ids);
 for(const o of first[0].passage)assert.ok(a.next.state.permissions.some(p=>p.actor===F&&p.owner===o&&p.transit&&p.supply));
 assert.equal(G.list(a.next,names).length,0);assert.throws(()=>G.approve(E.context().C.select(on,F),first[0],names),/Referee/)});
t("skipping hides a suggestion for this month only, and saves keep the hand-over",()=>{
 const w=G.skip(on,first[0]);assert.deepEqual(G.list(w,names),[]);assert.equal(G.list(w,names,{all:true}).length,1);
 const back=E.resume(E.save(w));assert.deepEqual(G.handed(back),[F]);assert.deepEqual(G.list(back,names),[]);
 const later=E.order(w,{kind:"end-month",reason:"suggested orders regression"});assert.equal(G.list(later,names).length,1)});
const foe="p02b-home-24-001",west="p02b-home-27-006";
t("an outnumbered enemy reported close by is attacked; a much stronger one is avoided",()=>{
 const near="124,14";let w=report(at(on,foe,near),foe,{hex:near,size:"601-3,000"});let l=G.list(w,names),x=l.find(x=>x.kind==="attack");
 assert.ok(x,JSON.stringify(l));assert.equal(x.target,foe);assert.deepEqual(x.ids,[west]);assert.ok(!l.some(x=>x.kind==="offensive"));
 const o=C.data(G.approve(w,x,names).next).operations[0];assert.deepEqual([o.kind,o.target.type,o.target.id],["attack","group",foe]);
 w=report(at(on,foe,near),foe,{hex:near,size:"12,001-36,000"});l=G.list(w,names);assert.ok(!l.some(x=>x.kind==="attack"));assert.ok(l.some(x=>x.kind==="withdraw"&&x.ids.includes(west)||x.kind==="defend"),JSON.stringify(l))});
t("a threatened settlement is reinforced from the nearest idle armies",()=>{
 const hex="126,22";const w=report(at(on,foe,hex),foe,{hex,size:"3,001-12,000"}),x=G.list(w,names).find(x=>x.kind==="defend");
 assert.ok(x);assert.ok(w.state.sites.some(d=>d.hex===x.to&&d.owner===F));assert.match(x.why,/Mainland Númenóreans reported/);
 const a=G.approve(w,x,names);assert.equal(a.confirm,false);assert.equal(C.data(a.next).operations[0].kind,"reinforce")});
t("old reports are ignored",()=>{const hex="126,22";let w=report(at(on,foe,hex),foe,{hex,size:"3,001-12,000"});w={...w,recon:{...w.recon,cursor:w.recon.cursor+G.POLICY.reportDays+1}};assert.deepEqual(G.enemies(w,F),[])});
t("a hungry army is sent back to a depot that can feed it",()=>{
 // Far down the road the offensive uses, with nothing left to eat and no right to buy food there; passage home is open.
 let go=on;for(const owner of first[0].passage)go=E.order(go,{kind:"permission",reason:"suggested orders regression",actor:F,owner,transit:true,supply:false,evidence:"passage only"});
 const id="p02b-home-28-001",eaten=army(go,id).stock;
 const w={...go,state:{...go.state,food:{...go.state.food,consumed:go.state.food.consumed+eaten},groups:go.state.groups.map(g=>g.id===id?{...g,hex:"95,27",stock:0}:g)}},x=G.list(w,names).find(x=>x.kind==="food");
 assert.ok(x);assert.deepEqual(x.ids,[id]);assert.ok(w.state.sites.some(d=>d.hex===x.to&&d.owner===F))});
t("Continue stops when a new suggestion appears, not for one already on the list",()=>{
 const w=G.skip(on,first[0]),r=P.run(w,{maxMonths:1,idleMonth:true,pause:G.watcher(w,names)});assert.notEqual(r.event.kind,"suggestion");
 const s=P.run(w,{maxMonths:3,idleMonth:true,pause:()=>({kind:"suggestion",text:"x"})});assert.equal(s.event.kind,"suggestion");assert.equal(s.months,1);assert.match(P.runSummary(w,s),/Suggested orders/)});
// Every faction at once: each sees only its own reports.
const every=G.hand(base,G.offered(base),true),all=G.list(every,names);
t("with every faction handed over, each side at war proposes its own orders and nobody else marches",()=>{
 assert.deepEqual(all.filter(x=>x.faction===F),first);const help=all.find(x=>x.faction==="Lindon");assert.equal(help.kind,"support");assert.match(help.title,/Eregion/);
 assert.ok(all.every(x=>every.state.relations.some(r=>r.kind==="hostile"&&[r.a,r.b].includes(x.faction))));
 assert.ok(!all.some(x=>x.faction==="Eregion"&&x.kind==="offensive"),"Eregion alone does not march on Mordor");assert.deepEqual(C.data(every).operations,[])});
t("what one faction has seen does not reach another",()=>{
 const hex="126,22",w=report(at(every,foe,hex),foe,{hex,size:"3,001-12,000"});assert.ok(G.list(w,names).some(x=>x.faction===F&&x.kind==="defend"));
 assert.deepEqual(G.list(w,names).filter(x=>x.faction!==F),all.filter(x=>x.faction!==F))});
t("approve all gives every shown order in one preview; the work can be done in parts; skipping is per faction",()=>{
 const a=G.approveAll(every,names);assert.equal(a.approved,all.length);assert.match(a.summary,/Grants Mordor/);assert.ok(C.data(a.next).operations.length>=all.length);assert.equal(every.state.events.length,base.state.events.length);
 const fresh=E.resume(E.save(every));assert.equal(G.ready(fresh),false);let k=0;while(!G.ready(fresh)&&k++<60)G.work(fresh,names,0);assert.equal(k,G.offered(base).length);assert.deepEqual(G.list(fresh,names),all);
 assert.deepEqual(G.list(G.skip(every,all[0]),names),all.slice(1))});
console.log(n+" suggested-order checks passed");
