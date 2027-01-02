"use strict";
// Regressions from a 34-month war in which every faction suggested its own orders and all were approved (2026-12-22).
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","diplomacy_ui.js","campaign_command.js","logistics.js","campaign_play.js","suggest_diplomacy.js","suggest.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,C=root.EVSCommand,P=root.EVSPlay,L=root.EVSLogistics,G=root.EVSSuggest,S=E.context().S,R=E.module("./reconnaissance.cjs");
let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const names={army:id=>id,place:h=>h},cp=x=>JSON.parse(JSON.stringify(x)),M="Mordor",A="Eregion",CITY="76,19",a="p02b-home-27-003",foe="p02b-home-06-001",west="p02b-home-27-006";
let base=L.configure(E.open("p02f-v4"),{enabled:true,build:true});
base=E.order(base,{kind:"supply-trains",policy:"supply-trains-2026-12-20",rangeKm:100,lossPermillePer100km:100,haulage:true,enemyLand:true,evidence:"long war regression"});
const group=(w,id)=>w.state.groups.find(g=>g.id===id);
// The same position with armies standing elsewhere (test fixture, never saved).
const at=(w,where)=>({...w,state:{...w.state,groups:w.state.groups.map(g=>where[g.id]?{...g,hex:where[g.id]}:g)}});
const report=(w,side,id,hex,size)=>{const recon=cp(w.recon??R.blank(w.state));recon.cursor=w.state.turn*30;(recon.intel[side]??={})[id]={level:1,label:"Contact",abs:recon.cursor,turn:w.state.turn,day:0,owner:group(w,id).owner,by:w.state.groups.find(g=>g.owner===side).id,distance:1,where:{hex},size};return {...w,recon}};

const inside=at(base,{[a]:CITY,[foe]:CITY}),home={kind:"withdraw",target:{type:"hex",id:"76,20"},radius:0,autoLoad:true};
t("a beaten attacker deep in enemy country falls back over open ground, the way it came, never into a settlement",()=>{
 const p=C.plan(inside.state,group(inside,a),home);assert.equal(p.problem,null);assert.equal(p.retreat,"76,20");assert.equal(inside.state.hexes.find(h=>h.id==="76,20").owner,A);
 const w=E.order(inside,{kind:"retreat",group:a,to:"76,20",reason:"regression"});assert.equal(group(w,a).hex,"76,20");
 const beside=at(base,{[a]:"76,20",[foe]:"76,20"});assert.throws(()=>E.order(beside,{kind:"retreat",group:a,to:CITY,reason:"regression"}),/settlement/);
 const guarded=at(inside,{"p02b-home-06-003":"76,20"});assert.throws(()=>E.order(guarded,{kind:"retreat",group:a,to:"76,20",reason:"regression"}),/enemy army/)});
t("armies that march back to an old battlefield fight again",()=>{
 const c={hex:CITY,groups:[a,foe]},x={id:"b1",hex:CITY,status:"settled",groups:[a,foe]},w=events=>({...inside,state:{...inside.state,engagements:[x],events}}),done={kind:"settle",battleId:"b1"};
 assert.equal(P.settledAt(w([done]),c),x);assert.equal(P.settledAt(w([{kind:"march",group:a},done,{kind:"march",group:"other"}]),c),x);
 assert.equal(P.settledAt(w([done,{kind:"retreat",group:a},{kind:"march",group:a}]),c),null)});
t("an enemy army can be hunted on a third people's land, with passage",()=>{
 const spot="74,24",w=at(base,{[a]:spot,[foe]:"74,23"}),owner=w.state.hexes.find(h=>h.id===spot).owner;assert.notEqual(owner,M);
 const op={kind:"attack",target:{type:"group",id:a},radius:0,autoLoad:true,anywhere:true},go=s=>C.plan(s,s.groups.find(g=>g.id===foe),op);
 const s={...w.state,permissions:[...w.state.permissions,{actor:A,owner,transit:true,supply:true}]};assert.ok(!/hostile relationship/.test(go(s).problem??""),go(s).problem)});
const on=G.hand(base,M,true),list=w=>G.list(w,names),order=(w,x)=>C.add(w,{name:x.name,kind:x.kind,ids:x.ids,target:x.target??{type:"hex",id:x.to},radius:0,autoLoad:true,finiteMarch:false});
t("a report is dropped once friendly troops stand on the spot",()=>{
 const w=report(on,M,foe,group(on,west).hex,"3,001-12,000");assert.deepEqual(G.enemies(w,M),[]);assert.equal(G.enemies(report(on,M,foe,"124,14","3,001-12,000"),M).length,1)});
t("a finished retreat leaves the army free for the next offensive",()=>{
 const big=x=>x.kind==="offensive"||x.kind==="gather",first=list(on).find(big),ids=on.state.groups.filter(g=>g.owner===M&&g.hex===group(on,first.ids[0]).hex).map(g=>g.id);
 const w=order(on,{name:"Fall back",kind:"withdraw",ids,to:group(on,ids[0]).hex}),x=list(w).find(big);assert.ok(x);assert.deepEqual(x.ids,first.ids)});
t("an order that a peace made impossible is given up, and Continue is free again",()=>{
 const ids=[west];let w=order(on,{name:"March on Eregion",kind:"attack",ids,to:CITY});
 w=E.order(w,{kind:"relation",a:M,b:A,relation:"neutral",reason:"regression",evidence:"peace"});for(const f of ["Lindon","Khazad-dûm","Mainland Númenóreans","Númenórean relief (1700)"])w=E.order(w,{kind:"relation",a:M,b:f,relation:"neutral",reason:"regression",evidence:"peace"});
 assert.equal(P.run(w,{maxMonths:1,idleMonth:true}).event.kind,"decision");
 const x=list(w).find(x=>x.kind==="halt");assert.deepEqual(x.ids,ids);const next=G.approve(w,x,names).next;assert.equal(C.data(next).operations.filter(o=>o.members.some(m=>m.id===west)).length,0);
 assert.notEqual(P.run(next,{maxMonths:1,idleMonth:true}).event.kind,"decision")});
t("troops already on their way count, and nobody is sent on a march of many months to a threatened town",()=>{
 const two=report(report(on,M,foe,"126,22","3,001-12,000"),M,"p02b-home-20-001","127,21","3,001-12,000"),xs=list(two).filter(x=>x.kind==="defend");
 assert.ok(xs.length);for(const x of xs)for(const id of x.ids)assert.ok(S.route(two.state,M,group(two,id).hex,x.to).cost<=G.POLICY.defendDays);
 assert.ok(xs.length<=1||xs[0].to!==xs[1].to,JSON.stringify(xs.map(x=>x.why)))});
t("an army without the food to get there is not told to attack",()=>{
 // Another army is the garrison of the fortress it stands in.
 const w=report(at(on,{[foe]:"124,14",[group(on,a).id]:group(on,west).hex}),M,foe,"124,14","121-600"),x=list(w).find(x=>x.kind==="attack");assert.ok(x);
 const bare={...w,state:{...w.state,food:{...w.state.food,consumed:w.state.food.consumed+x.ids.reduce((n,id)=>n+group(w,id).stock,0)},groups:w.state.groups.map(g=>x.ids.includes(g.id)?{...g,stock:0}:g)}};
 assert.ok(!list(bare).some(y=>y.kind==="attack"&&y.ids.some(id=>x.ids.includes(id))))});
t("a campaign with more than 500 unfinished depots can be loaded again",()=>{
 const building=base.state.hexes.slice(0,600).map(h=>({hex:h.id,group:a,owner:M,capacity:100000,need:30,days:1,startTurn:0,lastTurn:0,fromDay:0})),w={...base,logistics:{...base.logistics,building}};
 assert.equal(E.resume(E.save(w)).logistics.building.length,600)});
t("a very long war never fills the list of orders: old suggested orders that are over go, all others stay",()=>{
 const over=(n,x)=>({id:"op-"+n,name:"Old march "+n,kind:"reinforce",members:[{id:a,owner:M}],paused:true,autoLoad:true,createdTurn:0,suggested:true,target:{type:"hex",id:CITY},radius:0,...x});
 const list=Array.from({length:499},(_,i)=>over(i+1));list[3]=over(4,{suggested:undefined});list[7]=over(8,{createdTurn:35});
 const late={...base,state:{...base.state,turn:40},command:{...C.data(base),operations:list}},march={kind:"reinforce",name:"New march",ids:[west],target:{type:"hex",id:CITY},radius:0,suggested:true};
 const w=C.add(late,march);assert.deepEqual(C.data(w).operations.map(o=>o.name),["Old march 4","Old march 8","New march"]);assert.equal(C.data(late).operations.length,499);
 const short={...late,command:{...late.command,operations:list.slice(0,200)}};assert.equal(C.data(C.add(short,march)).operations.length,201)});
t("a run that rests now and then, so that the page can show the month, ends exactly as one that never rests",()=>{
 const ready=G.approveAll(on,names,list(on)).next,others=o=>o===M,watch=()=>{let asked=0;return cur=>{asked++;return cur.state.turn>=5?{kind:"suggestion",text:"asked "+asked}:null}};
 for(const at of [base,ready]){const opts={maxMonths:4,idleMonth:true,watchFood:true,others},whole=P.run(at,{...opts,pause:watch()}),pause=watch(),months=[];
  let r={next:at,months:0},rests=0;do{r=P.run(r.next,{...opts,maxMonths:4-months.length,pause,restAfter:0,carry:r.carry??null});months.push(...r.monthly.filter(x=>x.advanced));if(r.event.kind==="rest")rests++}while(r.event.kind==="rest"&&rests<20);
  assert.equal(E.save(r.next),E.save(whole.next));assert.equal(r.event.kind,whole.event.kind);if(whole.event.kind!=="limit")assert.equal(r.event.text,whole.event.text);
  assert.equal(months.length,whole.months);assert.ok(rests>=whole.months-1&&rests>0)}});
console.log(n+" long-war checks passed");
