"use strict";
// P10 reconnaissance on the real S.A. 1693 openings (owner-approved P09 design, 2026-12-20):
// size-based scouting ranges, one D6 with the Last Alliance modifiers, rolls only on entering range,
// closing in or after 7 days, deterministic logged dice, and reports for the observing side only.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js","campaign_play.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,C=root.EVSCommand,P=root.EVSPlay,S=E.context().S,R=E.module("./reconnaissance.cjs");
let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
let war=E.open();
war=E.order(war,{kind:"relation",a:"Dunlending ancestors",b:"Eregion",relation:"hostile",evidence:"P10 spotting regression only"});
war=E.order(war,{kind:"permission",actor:"Eregion",owner:"Men of Minhiriath and Enedwaith",transit:true,supply:false,evidence:"P10 spotting regression only"});
let w=C.add(war,{name:"Dunland raid",kind:"attack",ids:["army-home-05"],target:{type:"hex",id:"75,21"},radius:0,autoLoad:true});
w=C.add(w,{name:"Eregion screen",kind:"assemble",ids:["army-home-06"],target:{type:"hex",id:"74,23"},radius:0,autoLoad:true});
const month=C.execute(w,null,null,{stopOnContact:true}),closed=E.order(month.next,{kind:"end-month",reason:"P10 month"});
const pair=(r,f,id)=>r.log.filter(x=>x.observer===f&&x.target===id);

t("range comes from the target's size: 2, 4, 6 or 8 hexes at the 120, 600 and 3,000 boundaries",()=>{
 assert.deepEqual([1,120,121,600,601,3000,3001,150000].map(R.rangeFor),[2,2,4,4,6,6,8,8]);
 assert.deepEqual([0,1,2,3,4,5,6,7,8].map(R.bandOf),[0,1,2,4,4,6,6,8,8]);
 assert.deepEqual([600,601,3000,3001,72001].map(R.sizeBand),["600 or fewer","601-3,000","601-3,000","3,001-12,000","more than 72,000"])});
t("the month is checked day by day from the start positions: Eregion first sights the Dunland army on day 6 at 7 hexes",()=>{
 assert.equal(war.recon.start.turn,0);const r=closed.recon,e=pair(r,"Eregion","army-home-05");
 assert.deepEqual(e.map(x=>[x.day,x.distance,x.trigger]),[[6,7,"entered range"],[8,5,"closed to 6 hexes"],[10,4,"closed to 4 hexes"],[14,2,"closed to 2 hexes"],[16,1,"closed to an adjacent hex"],[23,2,"7 days in range"],[30,2,"7 days in range"]]);
 // A Dunland army of 9,924 is seen from 8 hexes; the 2,000-strong Eregion army only from 6.
 assert.equal(pair(r,"Dunlending ancestors","army-home-06")[0].day,8);assert.equal(pair(r,"Dunlending ancestors","army-home-06")[0].distance,5)});
t("each roll is one D6 plus the listed modifiers; 4+ gains one level, 6+ two, never above Observed",()=>{
 for(const x of closed.recon.log){assert.ok(x.roll>=1&&x.roll<=6);assert.equal(x.total,x.roll+x.mods.reduce((a,m)=>a+m.value,0));assert.equal(x.gain,x.total>=6?2:x.total>=4?1:0);assert.ok(x.level===null||x.level<=3)}
 const e=pair(closed.recon,"Eregion","army-home-05");assert.ok(e.every(x=>x.mods.some(m=>m.label==="observer on own ground")));
 let level=0;for(const x of e){if(x.gain)level=Math.min(3,level+x.gain);if(x.level!==null)assert.equal(x.level,level)}});
t("only the observing side learns anything, and exact positions only from an adjacent hex",()=>{
 const er=R.reports(closed,"Eregion"),du=R.reports(closed,"Dunlending ancestors");
 assert.ok(er.every(x=>x.owner!=="Eregion")&&du.every(x=>x.owner!=="Dunlending ancestors"));
 assert.ok(er.some(x=>x.id==="army-home-05")&&!er.some(x=>x.id==="army-home-06"));assert.ok(du.some(x=>x.id==="army-home-06")&&!du.some(x=>x.id==="army-home-05"));
 const x=er.find(x=>x.id==="army-home-05");assert.equal(x.level,3);assert.deepEqual(x.where,{near:"74,23",within:2,estimate:"76,21"});assert.ok(x.roster.length&&x.people===9924);
 for(const [f,known] of Object.entries(closed.recon.intel))for(const x of Object.values(known)){const rel=closed.state.relations.find(r=>r.a===f&&r.b===x.owner||r.a===x.owner&&r.b===f)?.kind;assert.notEqual(rel,"allied")}});
t("dice are deterministic and logged: the same month gives the same rolls, and saves keep them",()=>{
 const again=E.order(C.execute(w,null,null,{stopOnContact:true}).next,{kind:"end-month",reason:"P10 month"});
 assert.equal(JSON.stringify(again.recon),JSON.stringify(closed.recon));
 const back=E.resume(E.serialize(closed));assert.equal(JSON.stringify(back.recon),JSON.stringify(closed.recon));assert.equal(back.recon.start.turn,1);
 assert.throws(()=>E.resume(JSON.stringify({...JSON.parse(E.serialize(closed)),recon:{...closed.recon,policy:"other"}})),/Invalid reconnaissance/)});
t("a save made mid-month without the month's start positions checks only the month-end positions",()=>{
 const {recon,...bare}=month.next,r=R.month(bare,S);assert.equal(r.exact,false);assert.ok(r.recon.log.every(x=>x.day===30))});
t("stance follows the order unless the referee sets one; scouts and screens need mounted troops",()=>{
 assert.deepEqual(R.stance(w,"army-home-05"),{stance:"offensive",source:"Attack order"});assert.equal(R.stance(w,"army-home-06").stance,"defensive");
 assert.equal(R.stance(R.posture(w,"army-home-06",{stance:"evasive"}),"army-home-06").stance,"evasive");assert.throws(()=>R.posture(w,"army-home-06",{stance:"reckless"}));
 const p=E.open("p02e-v1"),start=R.prime(p);const base=R.month(start,S).recon.log.find(x=>x.by==="p02b-home-03-001"&&x.target==="p02b-home-25-001");
 const scouted=R.month(R.posture(start,"p02b-home-03-001",{scout:true}),S).recon.log.find(x=>x.by==="p02b-home-03-001"&&x.target==="p02b-home-25-001");
 assert.ok(base&&!base.mods.some(m=>m.label==="scouting order"));assert.ok(scouted.mods.some(m=>m.label==="scouting order"));assert.equal(scouted.total,base.total+1);
 assert.ok(base.mods.some(m=>m.label==="target in wetland"),"wetland conceals");
 const foot=R.month(R.posture(R.prime(E.open()),"army-home-06",{scout:true}),S).recon.log.filter(x=>x.by==="army-home-06");assert.ok(foot.every(x=>!x.mods.some(m=>m.label==="scouting order")),"no mounted troops, no scouting bonus")});
t("Run to next event stops when a side first spots a hostile formation",()=>{
 // P11: the month freezes on the march day of the first sighting.
 const r=P.run(w,{maxMonths:3});assert.equal(r.event.kind,"spotted");assert.equal(r.months,0);assert.equal(r.event.day,6);
 assert.ok(r.event.text.includes("Eregion (army-home-06) saw army-home-05 of Dunlending ancestors"));assert.ok(P.runSummary(w,r).startsWith("Enemy spotted on march day 6: "));
 assert.ok(P.spotted(w,r.next).some(x=>x.hostile&&x.first))});
console.log(n+" P10 spotting checks passed");
