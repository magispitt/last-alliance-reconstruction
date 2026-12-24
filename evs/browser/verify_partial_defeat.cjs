"use strict";
// A large force that has lost a part of itself. The others keep their order; if they are no longer enough they come
// together near the front where they can be fed. Only a force without hope or food goes home.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js","campaign_play.js","suggest.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,C=root.EVSCommand,L=root.EVSLogistics,P=root.EVSPlay,G=root.EVSSuggest,R=E.module("./reconnaissance.cjs");
let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const names={army:id=>id,place:h=>h},F="Mordor",town="76,19",camp="79,27",rule="partial defeat regression";
let opening=E.order(L.configure(E.open("p02f-v9"),{enabled:true,build:true}),{kind:"supply-trains",policy:"supply-trains-2026-12-20",rangeKm:100,lossPermillePer100km:100,haulage:true,enemyLand:true,evidence:rule});
const ids=f=>opening.state.groups.filter(g=>g.owner===f).map(g=>g.id),M=ids(F),lindon=ids("Lindon"),op=w=>C.data(w).operations.find(o=>o.name.startsWith("March on"));
// Test fixtures, never saved: armies standing elsewhere, passage everywhere, and reports.
const place=(w,at)=>({...w,state:{...w.state,groups:w.state.groups.map(g=>at[g.id]?{...g,hex:at[g.id],stock:g.capacity}:g)}}),all=(list,hex)=>Object.fromEntries(list.map(id=>[id,hex]));
const open=(w,actor)=>({...w,state:{...w.state,permissions:[...w.state.permissions.filter(p=>p.actor!==actor),...[...new Set(w.state.hexes.map(h=>h.owner).filter(o=>o&&(w.state.relations.find(r=>[r.a,r.b].includes(actor)&&[r.a,r.b].includes(o))?.kind??"neutral")==="neutral"&&o!==actor))].map(owner=>({...w.state.permissions[0],actor,owner,transit:true,supply:true}))]}});
const seen=(w,at,size)=>{const recon=JSON.parse(JSON.stringify(w.recon??R.blank(w.state))),now=w.state.turn*30;recon.cursor=now;for(const [id,hex] of Object.entries(at))(recon.intel[F]??={})[id]={level:1,label:"Contact",abs:now,turn:w.state.turn,day:0,owner:w.state.groups.find(g=>g.id===id).owner,by:"x",distance:1,where:{hex},size};return {...w,recon}};
const march=(w,list,suggested=true)=>C.add(w,{name:"March on "+town,kind:"attack",ids:list,target:{type:"hex",id:town},radius:0,autoLoad:true,suggested});
const list=w=>G.list(G.hand(w,F,true),names,{all:true}).filter(x=>x.faction===F);
const force=M.slice(0,8),front=open(place(opening,all(force,camp)),F),big=k=>Object.fromEntries(lindon.slice(0,k).map((id,i)=>[id,["76,19","76,15","72,19","74,15"][i]])); // each a report of its own

t("one army of an attack falls back: the others keep their order, an attack ordered by hand waits for the player",()=>{
 const [a,b,c]=M,foe=ids("Eregion")[0],at=open(place(opening,{[a]:"73,25",[b]:camp,[c]:camp,[foe]:"73,25"}),F);
 for(const by of [true,false]){const w=march(at,[a,b,c],by),x=P.settleEncounter(w,"73,25",{override:{id:"no-battle"},reason:rule,back:[...P.contacts(w).find(c=>c.hex==="73,25").groups.map(id=>w.state.groups.find(g=>g.id===id).owner)].indexOf(F)}).next,o=op(x);
  assert.notEqual(x.state.groups.find(g=>g.id===a).hex,"73,25");
  if(by){assert.equal(o.paused,false);assert.deepEqual(o.members.map(m=>m.id),[b,c])}else{assert.equal(o.paused,true);assert.equal(o.members.length,3)}}});

t("a force strong enough goes on; one that is not comes together near the front where it is fed",()=>{
 const few=list(march(seen(front,big(1),"3,001-12,000"),force));assert.ok(!few.some(x=>["regroup","withdraw","return"].includes(x.kind)),JSON.stringify(few.map(x=>x.title)));
 const split=place(front,all(force.slice(5),"85,27")),tell=w=>march(seen(seen(w,big(1),"12,001-50,000"),{[lindon[1]]:"76,15"},"3,001-12,000"),force),foe=ids("Eregion")[0];
 // The same enemy does not stop a force that has lost nothing yet.
 assert.ok(!list(tell(split)).some(x=>x.kind==="regroup"));
 const met=place(split,{[M[8]]:"73,25",[foe]:"73,25"}),side=P.contacts(met).find(c=>c.hex==="73,25").groups.map(id=>met.state.groups.find(g=>g.id===id).owner).indexOf(F),hurt=P.settleEncounter(met,"73,25",{override:{id:"no-battle"},reason:rule,back:side}).next;
 const w=tell(place(hurt,{[foe]:opening.state.groups.find(g=>g.id===foe).hex})),r=list(w).find(x=>x.kind==="regroup");
 assert.ok(r,JSON.stringify(list(w).map(x=>x.title)));assert.deepEqual(r.ids.filter(id=>id!==M[8]).sort(),force.slice().sort());assert.ok(C.distance(r.to,town)<=20&&C.distance(r.to,town)>8);assert.ok(L.outlook(w,r.ids,r.to).months>=3);assert.match(r.why,/come together/);
 const next=G.approve(w,r,names).next,o=C.data(next).operations.filter(o=>!o.paused);assert.equal(o.length,1);assert.equal(o[0].kind,"reinforce");
 // The order stands until all are there: nobody is sent home or anywhere else meanwhile.
 assert.ok(!list(next).some(x=>x.ids.some(id=>force.includes(id))))});

t("a small force without hope goes home",()=>{
 const two=M.slice(0,2),w=march(seen(open(place(opening,all(two,camp)),F),big(3),"12,001-50,000"),two),x=list(w).filter(x=>x.ids.some(id=>two.includes(id)));
 assert.ok(x.length&&x.every(x=>x.kind==="withdraw"),JSON.stringify(x.map(x=>x.title)));assert.ok(x.every(x=>opening.state.sites.some(d=>d.hex===x.to&&d.owner===F)))});

t("a part that meets a stronger enemy falls back on the main force, not to the other end of the map",()=>{
 const [a,...rest]=force,w=seen(place(front,{[a]:"73,25"}),{[lindon[0]]:"71,25"},"12,001-50,000"),x=list(w).find(x=>x.ids.includes(a));
 assert.equal(x?.kind,"withdraw",JSON.stringify(list(w).map(x=>x.title)));assert.equal(x.to,camp);assert.match(x.title,/main force/)});

t("nobody chases a small enemy into the arms of a stronger one",()=>{
 const small={[lindon[0]]:"74,25"},x=w=>list(w).filter(x=>x.kind==="attack");
 assert.ok(x(seen(front,small,"3,001-12,000")).length);
 const both=seen(seen(front,small,"3,001-12,000"),{[lindon[1]]:"76,19",[lindon[2]]:"76,15"},"12,001-50,000");assert.equal(x(both).length,0)});
console.log(n+" checks passed");
