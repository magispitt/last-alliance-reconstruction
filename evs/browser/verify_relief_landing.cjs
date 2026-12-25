"use strict";
// The Númenórean relief lands by itself in March 1700: two armies, 60 days of food each, nobody lost on the way.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js","campaign_play.js","suggest.js","report_text.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,P=root.EVSPlay,G=root.EVSSuggest,S=E.context().S,RELIEF="Númenórean relief (1700)";
let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const month=w=>E.order(w,{kind:"end-month",reason:"relief regression"}),sum=(a,f)=>a.reduce((n,x)=>n+f(x),0);
let eve=E.open("p02f-v4");while(eve.state.turn<83)eve=month(eve);
const people=s=>sum(s.roster.lots.filter(l=>l.owner===RELIEF&&s.roster.cohorts.find(c=>c.id===l.cohortId).domain==="personnel"),l=>l.quantity),armies=w=>w.state.groups.filter(g=>g.owner===RELIEF);
const next=w=>P.run(w,{maxMonths:3,idleMonth:true,allowShort:true});
const landed=next(eve);
t("Continue stops in March 1700 with both armies ashore, fed for 60 days, everyone accounted for",()=>{
 const w=landed.next,s=w.state;assert.equal(landed.event.kind,"landing");assert.equal(s.turn,84);assert.deepEqual([S.calendar(s).year,S.calendar(s).month],[1700,3]);
 assert.deepEqual(armies(w).map(g=>g.hex).sort(),s.sites.filter(d=>d.id.startsWith("relief-")).map(d=>d.hex).sort());
 for(const g of armies(w))assert.equal(g.stock,S.demand(s,g)*60);assert.equal(people(s),people(eve.state));
 assert.ok(!s.roster.lots.some(l=>l.owner===RELIEF&&l.status==="inactive"&&l.place));assert.equal(s.food.landed,sum(armies(w),g=>g.stock));
 const text=root.EVSReport.run(eve,landed,root.EVSMapModel.make(eve,S));assert.match(text.split("\n")[0],/landed at .* soldiers and food for 60 days/);
 assert.equal(E.resume(E.save(w)).state.turn,84)});
t("it lands once, and its orders can be suggested",()=>{
 const again=next(landed.next);assert.notEqual(again.event.kind,"landing");assert.equal(armies(again.next).length,2);assert.ok(G.offered(landed.next).includes(RELIEF)&&!G.handed(landed.next).includes(RELIEF));
 const all=next(G.hand(eve,G.offered(eve),true)).next;assert.ok(G.handed(all).includes(RELIEF),"it joins when every faction gives its own orders")});
// Mordor holds a landing place: its army stands there.
const taken=(w,ids)=>{const foes=w.state.groups.filter(g=>g.owner==="Mordor");return {...w,state:{...w.state,groups:w.state.groups.map(g=>{const i=foes.indexOf(g);return i>=0&&i<ids.length?{...g,hex:w.state.sites.find(d=>d.id===ids[i]).hex}:g})}}};
const late=(()=>{let w=eve;w=month(w);return w})(),clear=w=>S.landings(w.state);
t("a fleet whose landing place the enemy holds lands at the other",()=>{
 const south=late.state.sites.find(d=>d.id==="relief-south").hex,one=clear(taken(late,["relief-north"]));assert.deepEqual(one.ready.map(x=>x.at),["relief-south","relief-south"]);
 const w=E.order(taken(late,["relief-north"]),{kind:"landing",owner:RELIEF,landings:one.ready.map(x=>({from:x.from,at:x.at,group:x.from+"-army"})),evidence:"relief regression",reason:"relief regression"});assert.deepEqual(armies(w).map(g=>g.hex),[south,south])});
t("with the enemy at both landing places, both fleets attack the more weakly held one together and a battle waits there",()=>{
 const both=taken(late,["relief-north","relief-south"]),site=id=>both.state.sites.find(d=>d.id===id),men=id=>sum(both.state.roster.lots.filter(l=>l.status==="ready"&&l.owner==="Mordor"&&both.state.groups.some(g=>g.hex===site(id).hex&&l.place==="group:"+g.id)&&both.state.roster.cohorts.find(c=>c.id===l.cohortId).domain==="personnel"),l=>l.quantity);
 assert.notEqual(men("relief-north"),men("relief-south"));const weak=men("relief-north")<men("relief-south")?"relief-north":"relief-south",strong=weak==="relief-north"?"relief-south":"relief-north",at=clear(both);assert.equal(at.held.length,0);assert.deepEqual(at.ready.map(x=>[x.at,x.assault]),[[weak,true],[weak,true]]);
 const r=next(both),w=r.next;assert.equal(r.event.kind,"landing");assert.match(r.event.text,/both fleets attack the more weakly held one together. A battle waits there/);assert.deepEqual(armies(w).map(g=>g.hex),[site(weak).hex,site(weak).hex]);for(const g of armies(w))assert.equal(g.stock,S.demand(w.state,g)*60);assert.equal(people(w.state),people(both.state));
 assert.ok(S.contacts(w.state).some(c=>c.hex===site(weak).hex&&armies(w).every(g=>c.groups.includes(g.id))));assert.equal(next(w).event.kind,"contact");
 const text=root.EVSReport.run(both,r,root.EVSMapModel.make(both,S));assert.match(text,/both fleets attack/);assert.match(text,/attacks from the sea at/);
 // Never the stronger place, nor by force while a place is free.
 const order=(w,landings)=>E.order(w,{kind:"landing",owner:RELIEF,landings,evidence:"relief regression",reason:"relief regression"});
 assert.throws(()=>order(both,[{from:strong,at:strong,group:"a",assault:true}]),/most weakly held/);assert.throws(()=>order(taken(late,["relief-north"]),[{from:"relief-north",at:"relief-north",group:"a",assault:true}]),/most weakly held/);
 // A place the enemy has taken and left empty is landed at without a battle.
 const lost={...late,state:{...late.state,sites:late.state.sites.map(d=>d.id.startsWith("relief-")?{...d,owner:"Mordor"}:d),hexes:late.state.hexes.map(h=>late.state.sites.some(d=>d.id.startsWith("relief-")&&d.hex===h.id)?{...h,owner:"Mordor"}:h)}},free=next(lost);
 assert.match(free.event.text,/No enemy army stands in the way/);assert.equal(armies(free.next).length,2)});
t("where no enemy is near any more, it goes on to its allies' war, but stays with an enemy close by",()=>{
 // It stands at Khazad-dûm, where an enemy was seen half a year ago; Lindon's main force makes a stand at Ost-in-Edhil.
 const C=root.EVSCommand,R=E.module("./reconnaissance.cjs"),names={army:x=>x,place:h=>h},L=root.EVSLogistics,w0=G.hand(E.order(L.configure(landed.next,{enabled:true,build:true}),{kind:"supply-trains",policy:"supply-trains-2026-12-20",rangeKm:100,lossPermillePer100km:100,haulage:true,enemyLand:true,evidence:"relief regression"}),RELIEF,true),own=armies(w0).map(g=>g.id),lindon=w0.state.groups.filter(g=>g.owner==="Lindon").map(g=>g.id),foe=w0.state.groups.find(g=>g.owner==="Mordor");
 const camp=w0.state.sites.find(d=>d.hex==="76,19"),placed={...w0,state:{...w0.state,groups:w0.state.groups.map(g=>own.includes(g.id)?{...g,hex:"92,10"}:lindon.includes(g.id)?{...g,hex:"74,20"}:g)}},stand=C.add(placed,{name:"Defend "+camp.hex,kind:"reinforce",ids:lindon,target:{type:"hex",id:camp.hex},radius:0,autoLoad:true,suggested:true});
 const seen=(w,hex,days)=>{const recon=JSON.parse(JSON.stringify(w.recon??R.blank(w.state))),now=w.state.turn*30;recon.cursor=now;(recon.intel[RELIEF]??={})[foe.id]={level:1,label:"Contact",abs:now-days,turn:w.state.turn,day:0,owner:"Mordor",by:"x",distance:1,where:{hex},size:"3,001-12,000"};return {...w,recon}};
 const go=w=>G.list(w,names,{all:true}).filter(x=>x.faction===RELIEF&&x.kind==="support");
 const x=go(seen(stand,"100,6",190));assert.equal(x.length,1);assert.match(x[0].title,/^Join the allies' war at /);assert.deepEqual([...x[0].ids].sort(),[...own].sort());assert.ok(C.distance(x[0].to,"74,20")<=8,x[0].to);
 assert.equal(go(seen(stand,"97,8",5)).length,0,"an enemy is close by")});
t("it cannot land early, and a campaign saved after the date lands on the next Continue",()=>{
 assert.equal(clear(eve).ready.length,0);assert.throws(()=>E.order(eve,{kind:"landing",owner:RELIEF,landings:[{from:"relief-north",at:"relief-north",group:"early"}],evidence:"x",reason:"x"}),/released/);
 const r=next(late);assert.equal(r.event.kind,"landing");assert.equal(r.months,0);assert.equal(armies(r.next).length,2)});
t("landing beside a friendly town is no help yet: both armies march on to an ally closer to the enemy",()=>{
 const allies=["Eregion","Mainland Númenóreans","Native Eriador Men","Men of Minhiriath and Enedwaith"],near=[...allies,RELIEF];
 let w=landed.next;w={...w,state:{...w.state,relations:[...w.state.relations.filter(r=>!(near.includes(r.a)&&[...near,"Mordor"].includes(r.b)||near.includes(r.b)&&r.a==="Mordor")),...allies.map(a=>({a,b:RELIEF,kind:"allied"})),...near.map(a=>({a,b:"Mordor",kind:"hostile"}))]}};
 w=G.hand(w,[RELIEF],true);const m=root.EVSMapModel.make(w,S),rows=G.list(w,{army:m.armyName,place:m.placeName}),towns=w.state.sites.filter(d=>allies.includes(d.owner)).map(d=>d.hex),at=id=>armies(w).find(g=>g.id===id).hex;
 assert.deepEqual(rows.flatMap(x=>x.ids).sort(),armies(w).map(g=>g.id).sort());for(const x of rows){assert.equal(x.kind,"support");assert.ok(towns.includes(x.to));assert.ok(root.EVSCommand.distance(at(x.ids[0]),x.to)>2);assert.doesNotMatch(x.why,/stay behind/)}});
t("a sighting elsewhere does not pass a march off as one that gets there",()=>{
 // Every trial march is answered by a month in which the army has not moved and somebody saw an enemy.
 const allies=["Eregion","Mainland Númenóreans"],near=[...allies,RELIEF],w={...landed.next,state:{...landed.next.state,relations:[...landed.next.state.relations.filter(r=>!(near.includes(r.a)&&[...near,"Mordor"].includes(r.b)||near.includes(r.b)&&r.a==="Mordor")),...allies.map(a=>({a,b:RELIEF,kind:"allied"})),...near.map(a=>({a,b:"Mordor",kind:"hostile"}))]}};
 const helped=saw=>{let runs=0;const stub=Object.create(root,{EVSPlay:{value:{...P,run:v=>{runs++;return {next:v,event:{kind:"spotted",text:"Enemy spotted on march day 6: "+saw(v)+" saw an army of Mordor."},monthly:[]}}}},EVSSuggest:{value:null,writable:true}});
  new Function("globalThis",fs.readFileSync(path.join(__dirname,"suggest.js"),"utf8"))(stub);const g=stub.EVSSuggest.hand(w,[RELIEF],true),m=root.EVSMapModel.make(g,S),rows=stub.EVSSuggest.list(g,{army:m.armyName,place:m.placeName}).filter(x=>x.kind==="support");assert.ok(runs>0&&runs<=200);return rows.length};
 assert.equal(helped(()=>"Northmen (their-army)"),0);assert.ok(helped(v=>RELIEF+" ("+armies(v).map(g=>g.id).join(", ")+")")>0)});
console.log(n+" relief checks passed");
