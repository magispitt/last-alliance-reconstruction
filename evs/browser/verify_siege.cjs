"use strict";
// Sieges with defenders inside (owner's choice, 2026-12-22): a fortress may shut its gates, the campaign goes on around
// it, the defenders eat what is inside, and give in after one whole month without food.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js","campaign_play.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,C=root.EVSCommand,P=root.EVSPlay,L=root.EVSLogistics,S=E.context().S;
let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const HEX="76,19",OUT=["p02b-home-05-001","p02b-home-05-002"],IN=["p02b-home-06-003","p02b-home-07-001"],RELIEF="p02b-home-06-001",A="Dunlending ancestors";
let w=L.configure(E.open("p02f-v4"),{enabled:true,build:true});
w=E.order(w,{kind:"supply-trains",policy:"supply-trains-2026-12-20",rangeKm:100,lossPermillePer100km:100,haulage:true,evidence:"siege test"});
w=E.order(w,{kind:"relation",a:A,b:"Eregion",relation:"hostile",evidence:"siege test"});
const put=(x,ids,hex)=>({...x,state:{...x.state,groups:x.state.groups.map(g=>ids.includes(g.id)?{...g,hex}:g)}}),group=(x,id)=>x.state.groups.find(g=>g.id===id);
w=put(w,OUT,HEX);
const month=x=>{const t0=x.state.turn;for(let i=0;i<6&&x.state.turn===t0;i++)x=P.run(x,{idleMonth:true,allowShort:true,maxMonths:1}).next;return x};
t("a meeting at a fortress waits for a battle until the gates are shut",()=>{
 assert.equal(P.waiting(w).length,1);assert.equal(P.run(w,{idleMonth:true}).event.kind,"contact");const x=P.gates(w,HEX);assert.deepEqual(x.inside.map(g=>g.id).sort(),IN);assert.deepEqual(x.attackers.map(g=>g.id).sort(),OUT);
 assert.equal(P.gates(put(w,[...OUT,...IN],"77,19"),"77,19"),null)});
const shut=P.shutGates(w,HEX).next;
t("with the gates shut the campaign goes on, and shutting them twice is refused",()=>{
 assert.equal(P.contacts(shut).length,1);assert.equal(P.waiting(shut).length,0);assert.equal(P.gates(shut,HEX),null);const z=P.siegeStatus(shut,HEX);assert.ok(z.quiet&&!z.starving&&z.days>30);
 assert.throws(()=>P.acceptSurrender(shut,HEX),/not ready/)});
t("only the besiegers' camp is reached by supply trains",()=>{assert.equal(S.trainsReach(shut.state,group(shut,OUT[0])),true);assert.equal(S.trainsReach(shut.state,group(shut,IN[0])),false);assert.equal(S.trainsReach(w.state,group(w,OUT[0])),false)});
t("a relief army makes it a meeting again; more besiegers do not",()=>{assert.equal(P.waiting(put(shut,[RELIEF],HEX)).length,1);assert.equal(P.waiting(put(shut,["p02b-home-05-003"],HEX)).length,0)});
t("a relief army that joins the garrison to fight ends the siege, so the two still face the enemy afterwards",()=>{
 const x=put(shut,[RELIEF],HEX),y=P.joinFor(x,RELIEF,IN[0],HEX);assert.ok(y.state.sieges.every(z=>z.status==="lifted"));assert.equal(P.waiting(y).length,1);
 const inside=P.joinFor(shut,IN[1],IN[0],HEX);assert.equal(P.waiting(inside).length,0);assert.ok(P.siegeStatus(inside,HEX))});
t("storming the walls is a battle whatever the armies' orders, and only for this month",()=>{
 const x=month(shut);assert.ok(!P.storming(x,HEX));const y=P.stormWalls(x,HEX).next;assert.ok(P.storming(y,HEX));assert.equal(P.brief(y,HEX,{request:false}).encounter.id,"pitched-battle");
 assert.equal(P.stormWalls(y,HEX).next,y);const z=month(y);assert.equal(z.state.turn,y.state.turn+1);assert.ok(!P.storming(z,HEX))});
t("riders whose horses are lost stay out, and the rest fight",()=>{
 const horses=w.state.roster.lots.filter(l=>l.place==="group:"+IN[0]&&l.cohortId.includes("mount-profile"));assert.ok(horses.length);const lame=horses[0].id,ids=[OUT[0],IN[0]];
 let x={...w,state:{...w.state,groups:w.state.groups.map(g=>g.hex===HEX&&!ids.includes(g.id)?{...g,hex:"77,19"}:g),roster:{...w.state.roster,lots:w.state.roster.lots.map(l=>l.id===lame?{...l,status:"regrouping"}:l)}}};
 for(const system of ["LB","SBG","WotR"]){const fight=y=>P.settleEncounter(y,HEX,{override:{id:"pitched-battle"},reason:"siege test"}).next,full=P.brief(fight({...x,state:{...x.state,roster:w.state.roster}}),HEX,{system,muster:true}),b=P.brief(fight(x),HEX,{system,muster:true});assert.deepEqual(full.unhorsed,[]);assert.deepEqual(b.unhorsed.map(z=>z.group),[IN[0]]);assert.equal(b.unhorsed[0].quantity,horses[0].quantity);assert.ok(b.request,b.exceptions.at(-1))}});
t("with no horse left in any army there, the battle can be set up without the player confirming any",()=>{
 // Freed prisoners come home without their mounts (found in July 1701 of a long war).
 const at="group:",ids=[OUT[0],IN[0]],gone=new Set(w.state.roster.lots.filter(l=>l.cohortId.includes("mount-profile")).map(l=>l.id)),x={...w,state:{...w.state,groups:w.state.groups.map(g=>g.hex===HEX&&!ids.includes(g.id)?{...g,hex:"77,19"}:g),roster:{...w.state.roster,lots:w.state.roster.lots.map(l=>gone.has(l.id)&&l.place.startsWith(at)?{...l,status:"captured"}:l)}}};
 const y=P.settleEncounter(x,HEX,{override:{id:"pitched-battle"},reason:"siege test"}).next;
 for(const system of ["LB","SBG","WotR"]){const b=P.brief(y,HEX,{system});assert.ok(b.request,b.exceptions.at(-1));assert.ok(b.unhorsed.some(z=>z.group===IN[0]))}});
t("part of the besiegers can leave and the others keep the siege, but not all of those who began it",()=>{
 const x=P.leaveSiege(shut,HEX,[OUT[0]]).next;assert.notEqual(group(x,OUT[0]).hex,HEX);assert.equal(group(x,OUT[1]).hex,HEX);const z=P.siegeStatus(x,HEX);assert.ok(z.quiet);assert.deepEqual(z.attackers.map(g=>g.id),[OUT[1]]);
 const y=month(x);assert.equal(y.state.turn,x.state.turn+1);assert.ok(P.siegeStatus(y,HEX).quiet);
 assert.throws(()=>P.leaveSiege(shut,HEX,OUT),/has to stay/);assert.throws(()=>P.leaveSiege(shut,HEX,[]),/Choose/);assert.throws(()=>P.leaveSiege(shut,HEX,[OUT[0],IN[0]]),/Choose/)});
t("lifting the siege sends the besiegers off",()=>{const x=P.liftSiege(shut,HEX).next;assert.equal(P.contacts(x).length,0);for(const id of OUT)assert.notEqual(group(x,id).hex,HEX);assert.ok(x.state.sieges.every(z=>z.status==="lifted"))});
t("the defenders live on the food inside, starve, and then surrender the fortress",()=>{
 let x=shut,event=null,fed=0,left=P.siegeStatus(shut,HEX).days;for(let i=0;i<24&&event?.kind!=="siege";i++){const r=P.run(x,{idleMonth:true,allowShort:true,maxMonths:1});x=r.next;event=r.event;if(r.months&&IN.every(id=>!group(x,id).lastSupply.deficit))fed++}
 assert.equal(event.kind,"siege");assert.equal(fed,Math.floor(left/30));assert.equal(x.state.turn,fed+1);
 const inside=x.state.roster.lots.filter(l=>IN.some(id=>l.place==="group:"+id)).length;assert.ok(inside>0);
 const y=P.acceptSurrender(x,HEX);assert.ok(y.taken>5000);assert.equal(y.next.state.sites.find(d=>d.hex===HEX).owner,A);assert.equal(P.contacts(y.next).length,0);assert.ok(y.next.state.roster.lots.some(l=>l.owner==="Eregion"&&l.status==="captured"&&l.custodian===A))});
t("a besieged garrison's hunger does not stop the campaign: it has nothing to decide",()=>{
 let x=shut;for(let i=0;i<24&&!(P.siegeStatus(x,HEX).days===0&&x.state.groups.some(g=>IN.includes(g.id)&&g.lastSupply?.deficit>0));i++){const r=P.run(x,{idleMonth:true,watchFood:true,others:f=>f!=="Eregion",maxMonths:1});assert.notEqual(r.event.kind,"shortage",r.event.text);x=r.next}
 const y=P.run(x,{idleMonth:true,watchFood:true,others:f=>f!=="Eregion",maxMonths:1});assert.equal(y.next.state.turn,x.state.turn+1);assert.notEqual(y.event.kind,"shortage");
 assert.ok(IN.some(id=>group(x,id).lastSupply.deficit>0),"the garrison went hungry on the way")});
t("the played side's garrison is told once, in its last month of food",()=>{
 let x=shut,told=[];for(let i=0;i<24&&P.siegeStatus(x,HEX).days!==0;i++){const r=P.run(x,{idleMonth:true,watchFood:true,others:f=>f!=="Eregion",maxMonths:1});x=r.next;if(r.event.kind==="lastfood"){assert.ok(P.siegeStatus(x,HEX).days<30);told.push(x.state.turn)}}
 assert.equal(told.length,1);x=shut;for(let i=0;i<24&&P.siegeStatus(x,HEX).days!==0;i++){const r=P.run(x,{idleMonth:true,allowShort:true,others:()=>true,maxMonths:1});assert.notEqual(r.event.kind,"lastfood");x=r.next}});
console.log(n+" siege checks passed");
