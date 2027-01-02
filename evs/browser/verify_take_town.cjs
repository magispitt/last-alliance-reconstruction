"use strict";
// Found while playing the Dunlendings (2026-12-23): an attack takes an undefended town on arrival, armies that back off
// keep together and away from the enemy, and Continue does not stop because one preview's supply steps ran out.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js","campaign_play.js","report_text.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,C=root.EVSCommand,P=root.EVSPlay,L=root.EVSLogistics;
let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const TOWN="64,24",NEAR="64,25",A="Dunlending ancestors",B="Native Eriador Men",IDS=["p02b-home-05-001","p02b-home-05-002"],FOE="p02b-home-30-001",evidence="take town test";
const put=(x,moves)=>({...x,state:{...x.state,groups:x.state.groups.map(g=>moves[g.id]?{...g,hex:moves[g.id]}:g)}}),group=(x,id)=>x.state.groups.find(g=>g.id===id),site=x=>x.state.sites.find(d=>d.hex===TOWN);
const FAR=E.open("p02f-v5").state.sites.find(d=>d.owner===B&&d.hex!==TOWN).hex;
let w=L.configure(E.open("p02f-v5"),{enabled:true,build:true});w=E.order(w,{kind:"relation",a:A,b:B,relation:"hostile",evidence});
w=put(w,Object.fromEntries([...w.state.groups.filter(g=>g.owner===B).map(g=>[g.id,FAR]),...IDS.map(id=>[id,NEAR])]));
const attack=(x,kind)=>C.add(x,{name:"Attack the town",kind,ids:IDS,target:{type:"hex",id:TOWN},radius:0,autoLoad:true}),run=(x,more={})=>P.run(x,{idleMonth:true,allowShort:true,maxMonths:1,...more});
const arrive=x=>{let r=run(x);for(let i=0;i<5&&r.event.kind==="spotted";i++)r=run(r.next);return r};
t("the test town is an undefended enemy town without walls",()=>{assert.equal(site(w).owner,B);assert.equal(site(w).fort,0);assert.ok(site(w).production>0);assert.ok(!w.state.groups.some(g=>g.hex===TOWN))});
const taken=arrive(attack(w,"attack"));
t("an attack takes the undefended town on arrival, and the order is done",()=>{
 assert.equal(site(taken.next).owner,A);assert.ok(IDS.every(id=>group(taken.next,id).hex===TOWN));assert.ok(!(taken.next.command.operations??[]).some(o=>o.members.some(m=>IDS.includes(m.id))))});
t("the report names the town by the name it had",()=>{const place=root.EVSMapModel.make(w,E.context().S).placeName(TOWN);assert.ok(root.EVSReport.run(w,taken).includes("took "+place+"."),root.EVSReport.run(w,taken))});
t("a plain march leaves the town to the player, and so does a faction that gives its own orders",()=>{
 assert.equal(site(arrive(attack(w,"reinforce")).next).owner,B);assert.equal(site(run(attack(w,"attack"),{others:()=>true}).next).owner,B)});
t("a supply depot with stores in it is left to the player, who may burn it",()=>{
 const x={...w,state:{...w.state,sites:w.state.sites.map(d=>d.hex===TOWN?{...d,production:0,recruitCap:0,stock:1000}:d),food:{...w.state.food,discarded:w.state.food.discarded+site(w).stock-1000}}};
 assert.equal(site(arrive(attack(x,"attack")).next).owner,B)});
t("running out of supply steps in one preview does not stop the campaign",()=>{const a=run(w,{budget:1}),b=run(w);assert.notEqual(a.event.kind,"blocker",a.event.text);assert.equal(a.event.kind,b.event.kind);assert.equal(a.next.state.turn,b.next.state.turn)});
t("armies of one people back off together, and not to where an earlier retreat came from",()=>{
 const met=put(w,{[FOE]:NEAR}),side=x=>P.encounter(x,group(x,IDS[0]).hex).sides.find(s=>s.owners.includes(A)).side,back=x=>P.settleEncounter(x,group(x,IDS[0]).hex,{override:{id:"no-battle"},reason:"test",back:side(x)}).next;
 const one=back(met),first=group(one,IDS[0]).hex;assert.notEqual(first,NEAR);assert.equal(group(one,IDS[1]).hex,first);
 const two=back(put(one,{[FOE]:first})),second=group(two,IDS[0]).hex;assert.equal(group(two,IDS[1]).hex,second);assert.ok(![NEAR,first].includes(second),"went back towards "+second)});
t("a neutral army standing by is not part of the meeting",()=>{
 const other=w.state.groups.find(g=>g.owner==="Eregion").id,x=put(w,{[FOE]:NEAR,[other]:NEAR}),c=E.context().S.contacts(x.state)[0];
 assert.ok(c.groups.includes(other));assert.deepEqual([...P.involved(x.state,c)].sort(),[...IDS,FOE].sort());
 const told=root.EVSReport.run(w,{next:x,event:{kind:"contact",hex:NEAR},contact:{hex:NEAR,groups:c.groups},months:0,monthly:[],to:"April"});assert.match(told,/have met at/);assert.doesNotMatch(told.split("\n").find(l=>/have met at/.test(l)),/Eregion/)});
t("an army left before empty enemy walls holds the month up in plain words, unless its side gives its own orders",()=>{
 const f=w.state.sites.find(d=>d.fort>0&&d.owner==="Eregion"),x=put(E.order(w,{kind:"relation",a:A,b:"Eregion",relation:"hostile",evidence}),Object.fromEntries([...w.state.groups.filter(g=>g.hex===f.hex).map(g=>[g.id,NEAR]),...IDS.map(id=>[id,f.hex])]));
 const clear={...x,state:{...x.state,groups:x.state.groups.map(g=>g.hex===NEAR?{...g,hex:g.owner==="Eregion"||g.owner==="Lindon"?w.state.sites.find(d=>d.owner==="Lindon").hex:g.hex}:g)}};
 const r=run(clear);assert.equal(r.event.kind,"blocker");assert.match(root.EVSReport.run(clear,r),/which nobody defends\. .*must take it, besiege it or march off/);
 assert.equal(run(clear,{pause:()=>({kind:"suggestion",text:"siege"})}).event.kind,"suggestion")});
t("a march is worked out past a battle fought elsewhere",()=>{
 const met=put(w,{[FOE]:TOWN,[IDS[0]]:TOWN}),x=C.add(met,{name:"Away",kind:"reinforce",ids:[IDS[1]],target:{type:"hex",id:"66,31"},radius:0,autoLoad:true}),f=P.forecast(x,x.command.operations.at(-1).id);
 assert.equal(f.outcome,"arrived",f.reason);assert.ok(f.uncertainties.some(u=>/left out of the calculation/.test(u)))});
console.log(n+" town and retreat checks passed");
