"use strict";
// Reports name armies in order without repeating the faction, and Continue stops for the hunger of the player's own
// armies but not for that of factions which look after their own.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js","campaign_play.js","report_text.js","suggest.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,P=root.EVSPlay,R=root.EVSReport;
let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
t("armies of one people are listed once, by number",()=>{
 assert.equal(R.group(["Mordor army 15","Mordor army 3","Eregion army 2","Mordor army 4"]),"Mordor armies 3, 4 and 15 and Eregion army 2")});
t("only the hunger of armies the player runs stops the campaign",()=>{
 // Every store and pack is empty, so the first month brings hunger.
 const w=E.open("p02f-v4"),held=[...w.state.sites,...w.state.groups].reduce((n,x)=>n+x.stock,0),base={...w,state:{...w.state,food:{...w.state.food,discarded:w.state.food.discarded+held},sites:w.state.sites.map(d=>({...d,stock:0})),groups:w.state.groups.map(g=>({...g,stock:0}))}};
 const r=P.run(base,{maxMonths:1,watchFood:true,idleMonth:true});assert.ok(r.event.kind==="shortage"||r.months===0,"the fixture must reach a shortage, got "+r.event.kind);
 // Told once, the same armies don't stop it again, and the event names only those it hasn't told of.
 assert.ok(r.event.ids.length);const again=P.run(r.next,{maxMonths:1,watchFood:true,idleMonth:true,told:id=>r.event.ids.includes(id)});assert.equal(again.months,1);assert.notEqual(again.event.kind,"shortage");
 const rest=P.run(base,{maxMonths:1,watchFood:true,idleMonth:true,told:id=>id!==r.event.ids[0]});assert.deepEqual(rest.event.ids,[r.event.ids[0]]);
 // A second warning in the same month stops only while something is suggested.
 const second=ok=>P.run(base,{maxMonths:1,watchFood:true,idleMonth:true,told:id=>id!==r.event.ids[0],warned:true,settled:()=>ok});assert.equal(second(false).event.kind,"shortage");assert.equal(second(true).months,1);assert.notEqual(second(true).event.kind,"shortage");
 const all=P.run(base,{maxMonths:1,watchFood:true,idleMonth:true,others:()=>true});assert.equal(all.months,1);assert.notEqual(all.event.kind,"shortage");
 const none=P.run(base,{maxMonths:1,watchFood:true,idleMonth:true,others:()=>false});assert.equal(none.event.kind,r.event.kind);assert.equal(none.months,r.months)});
const C=root.EVSCommand,evidence="regression",at=(w,moves)=>({...w,state:{...w.state,groups:w.state.groups.map(g=>moves[g.id]?{...g,hex:moves[g.id]}:g)}});
t("a march ordered by hand may stop on open enemy land",()=>{
 const w=E.order(E.open("p02f-v5"),{kind:"relation",a:"Eregion",b:"Native Eriador Men",relation:"hostile",evidence}),g=w.state.groups.find(g=>g.owner==="Eregion"),s=w.state;
 const goal=s.hexes.filter(h=>h.owner==="Native Eriador Men"&&s.rules.terrainCost[h.terrain]!=null&&!s.sites.some(d=>d.hex===h.id)&&!s.groups.some(x=>x.hex===h.id)).sort((a,b)=>C.distance(a.id,g.hex)-C.distance(b.id,g.hex))[0].id;
 const r=P.previewObjective(w,{scope:"faction:Eregion",ids:[g.id],target:goal,radius:0,kind:"march",transportEvidence:evidence});assert.ok(r.canCommit,r.summary)});
t("armies that join an attack from elsewhere wait for each other, and the mark survives a save",()=>{
 const w=E.open("p02f-v5"),ids=w.state.groups.filter(g=>g.owner==="Eregion").map(g=>g.id),x=C.add(w,{name:"Attack",kind:"attack",ids,target:{type:"hex",id:"66,31"},radius:0,autoLoad:true,together:true});
 assert.equal(E.resume(E.save(x)).command.operations[0].together,true);assert.throws(()=>C.add(w,{name:"March",kind:"reinforce",ids,target:{type:"hex",id:"66,31"},radius:0,together:true}))});
t("playing a side, the report leaves out the marches of the others",()=>{
 const G=root.EVSSuggest,w=E.open("p02f-v5"),r=f=>({next:E.order(w,{kind:"march",group:f.id,transportEvidence:evidence,path:[w.state.hexes.find(h=>C.distance(h.id,f.hex)===1&&h.owner===f.owner&&w.state.rules.terrainCost[h.terrain]!=null).id]}),event:{kind:"limit"},months:1,monthly:[],to:"April"});
 const one=f=>w.state.groups.find(g=>g.owner===f&&w.state.hexes.some(h=>C.distance(h.id,g.hex)===1&&h.owner===f&&w.state.rules.terrainCost[h.terrain]!=null)),played=x=>({...x,next:G.hand(x.next,G.offered(w).filter(f=>f!=="Eregion"),true)});
 assert.doesNotMatch(R.run(w,played(r(one("Mordor")))),/marched/);assert.match(R.run(w,played(r(one("Eregion")))),/Eregion army \d marched to/);assert.match(R.run(w,r(one("Mordor"))),/Mordor army \d+ marched to/)});
t("marches to more than two places are counted, not listed",()=>{
 const w=E.open("p02f-v5"),s=w.state,near=g=>s.hexes.find(h=>C.distance(h.id,g.hex)===1&&h.owner===g.owner&&s.rules.terrainCost[h.terrain]!=null)?.id,seen=new Set(),gs=s.groups.filter(g=>{const to=near(g);if(!to||seen.has(to)||seen.size===3)return false;seen.add(to);return true});
 const told=k=>R.run(w,{next:gs.slice(0,k).reduce((c,g)=>E.order(c,{kind:"march",group:g.id,transportEvidence:evidence,path:[near(g)]}),w),event:{kind:"limit"},months:1,monthly:[],to:"April"});
 assert.equal(gs.length,3);assert.match(told(2),/marched to/);assert.match(told(3),/3 armies marched on\./);assert.doesNotMatch(told(3),/marched to/)});
t("playing a side, an enemy it has seen marching up beside it is named",()=>{
 const G=root.EVSSuggest;let w=E.order(E.open("p02f-v5"),{kind:"relation",a:"Mordor",b:"Eregion",relation:"hostile",evidence});const foe=w.state.groups.find(g=>g.owner==="Mordor"),own=w.state.groups.find(g=>g.owner==="Eregion");
 const near=w.state.hexes.find(h=>C.distance(h.id,own.hex)===2&&w.state.rules.terrainCost[h.terrain]!=null&&!w.state.groups.some(g=>g.hex===h.id)).id,end=intel=>{const x=G.hand(at(w,{[foe.id]:near}),G.offered(w).filter(f=>f!=="Eregion"),true);return {...x,recon:{...x.recon,intel:intel?{Eregion:{[foe.id]:{where:{hex:near}}}}:{}}}};
 const told=x=>R.run(w,{next:x,event:{kind:"limit"},months:1,monthly:[],to:"April"});assert.match(told(end(true)),/Mordor army \d+ has come up to .*, close to Eregion army \d/);assert.doesNotMatch(told(end(false)),/come up to/)});
console.log(n+" report grouping checks passed");
