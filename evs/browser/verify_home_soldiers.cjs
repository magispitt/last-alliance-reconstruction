"use strict";
// Found while playing Lindon to 1699 (2026-12-25): prisoners set free came home to a town, were fit again and stayed there for
// good, and an enemy army at that town could neither fight them nor take it, so the month could never end.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js","campaign_play.js","report_text.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,C=root.EVSCommand,P=root.EVSPlay,L=root.EVSLogistics;
let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const TOWN="64,24",NEAR="64,25",A="Dunlending ancestors",B="Native Eriador Men",ID="p02b-home-05-001",HOME="p02b-home-30-001",evidence="home soldiers test";
const group=(x,id)=>x.state.groups.find(g=>g.id===id),site=x=>x.state.sites.find(d=>d.hex===TOWN),FAR=E.open("p02f-v5").state.sites.find(d=>d.owner===B&&d.hex!==TOWN).hex;
let w=L.configure(E.open("p02f-v5"),{enabled:true,build:true});w=E.order(w,{kind:"relation",a:A,b:B,relation:"hostile",evidence});
const put=(x,moves)=>({...x,state:{...x.state,groups:x.state.groups.map(g=>moves[g.id]?{...g,hex:moves[g.id]}:g)}});
w=put(w,Object.fromEntries([...w.state.groups.filter(g=>g.owner===B).map(g=>[g.id,FAR]),[ID,NEAR]]));
// The soldiers of one army lie in the town, in no army, as freed prisoners do; the army itself is gone.
const home=(x,only=()=>true,fought="battle-1")=>{const from="group:"+HOME,to="site:"+site(x).id;return {...x,state:{...x.state,food:{...x.state.food,discarded:x.state.food.discarded+group(x,HOME).stock},groups:x.state.groups.filter(g=>g.id!==HOME),roster:{...x.state.roster,lots:x.state.roster.lots.map((l,i)=>l.place!==from?l:only(i)?{...l,place:to,...(fought?{battleId:fought}:{})}:{...l,place:"site:"+x.state.sites.find(d=>d.hex===FAR).id})}}}};
const inTown=x=>x.state.roster.lots.filter(l=>l.place==="site:"+site(x).id&&l.owner===B&&l.status==="ready").reduce((a,l)=>a+l.quantity,0),run=x=>P.run(x,{idleMonth:true,allowShort:true,maxMonths:1}),army=x=>x.state.groups.find(g=>g.id.startsWith("home-army-"));
const peace=put(w,{[ID]:w.state.groups.find(g=>g.id===ID).hex}),away={...peace,state:{...peace.state,groups:peace.state.groups.map(g=>g.id===ID?{...g,hex:w.state.sites.find(d=>d.owner===A).hex}:g)}};
t("soldiers who came home form an army of their own at the month's end, and the report says so",()=>{
 const x=home(away),men=inTown(x);assert.ok(men>=100);const r=run(x),g=army(r.next);assert.ok(g,"no army was formed");assert.equal(g.owner,B);assert.equal(g.hex,TOWN);assert.equal(inTown(r.next),0);
 assert.match(root.EVSReport.run(x,r),/was formed at .* from soldiers who had come home\./)});
t("they join an army of theirs that stands there",()=>{
 const other=away.state.groups.find(g=>g.owner===B&&g.id!==HOME).id,x=put(home(away),{[other]:TOWN}),r=run(x);assert.equal(army(r.next),undefined);assert.equal(inTown(r.next),0);assert.ok(r.next.state.roster.lots.some(l=>l.place==="group:"+other&&l.battleId==="battle-1"))});
t("troops an order left in a town stay there",()=>{const x=home(away,()=>true,null),r=run(x);assert.equal(army(r.next),undefined);assert.ok(inTown(r.next)>0)});
t("with an enemy army before the town they come out and meet it",()=>{
 for(const fought of ["battle-1",null]){const r=run(put(home(w,()=>true,fought),{[ID]:TOWN})),g=army(r.next);assert.equal(r.event.kind,"contact",r.event.text);assert.equal(r.event.hex,TOWN);assert.ok(r.contact.groups.includes(g.id));assert.equal(inTown(r.next),0)}});
t("an enemy who marches to the town meets them there in the same month",()=>{
 const x=C.add(home(w),{name:"Attack the town",kind:"attack",ids:[ID],target:{type:"hex",id:TOWN},radius:0,autoLoad:true});let r=run(x);for(let i=0;i<5&&r.event.kind==="spotted";i++)r=run(r.next);
 assert.equal(r.event.kind,"contact",r.event.text);assert.equal(r.next.state.turn,x.state.turn);assert.ok(army(r.next))});
console.log(n+" checks passed: soldiers who came home");
