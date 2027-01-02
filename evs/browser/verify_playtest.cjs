"use strict";
// Regressions from the full test war of 2026-12-22 (v82g): retreat direction, a starving army elsewhere, sightings of
// the enemy one is attacking, and settlement names.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js","campaign_play.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,C=root.EVSCommand,P=root.EVSPlay,L=root.EVSLogistics,S=E.context().S;
let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
let base=L.configure(E.open("p02f-v4"),{enabled:true,build:true});
base=E.order(base,{kind:"supply-trains",policy:"supply-trains-2026-12-20",rangeKm:100,lossPermillePer100km:100,haulage:true,evidence:"playtest regression"});
const group=(w,id)=>w.state.groups.find(g=>g.id===id),A="p02b-home-27-006",DEPOT="118,18";

t("settlement names carry no register codes",()=>{
 const m=root.EVSMapModel.make(base,S);for(const d of base.state.sites){const name=m.siteName(d);assert.ok(!/home-\d|proxy|p\d\d[a-z]-|undefined/.test(name),name)}
 assert.equal(m.placeName("76,19"),"Ost-in-Edhil");assert.match(m.placeName("128,-21"),/outpost$/)});

// Mordor attacks the Men of Anórien as the referee's march form does.
let w=base;for(const o of ["Western Ephel Dúath","Native Men of the Southern Westlands"])w=E.order(w,{kind:"permission",actor:"Mordor",owner:o,transit:true,supply:false,evidence:"regression"});
w=E.order(w,{kind:"relation",a:"Mordor",b:"Men of Anórien and Ithilien",relation:"hostile",evidence:"regression"});
const plan=P.previewObjective(w,{scope:"faction:Mordor",ids:[A],sites:[],target:DEPOT,radius:0,kind:"attack",transportEvidence:"regression"});
assert.ok(plan.canCommit,plan.summary);
const first=P.run(plan.next,{watchFood:true,idleMonth:true});
t("an attacker is not stopped by seeing the army it set out to attack; the defender's first sighting still stops the run",()=>{
 assert.equal(first.event.kind,"spotted");assert.match(first.event.text,/Men of Anórien and Ithilien .*saw p02b-home-27-006/)});
const met=P.run(first.next,{watchFood:true,idleMonth:true});
t("an army that backs off goes back the way it came",()=>{
 assert.equal(met.event.kind,"contact");assert.equal(group(met.next,A).hex,DEPOT);
 const trail=met.next.state.events.filter(e=>e.kind==="march"&&e.group===A).flatMap(e=>e.traversed),came=trail[trail.lastIndexOf(DEPOT)-1];
 const e=P.encounter(met.next,DEPOT),back=e.sides.findIndex(x=>x.owners.includes("Mordor")),r=P.settleEncounter(met.next,DEPOT,{override:{id:"no-battle"},reason:"regression",back});
 assert.equal(group(r.next,A).hex,came)});

// One army starving on its own must not stop marches elsewhere. Fixture: its food is put in a depot, so nothing is lost.
const stock=group(base,A).stock,hungry={...base,state:{...base.state,groups:base.state.groups.map(g=>g.id===A?{...g,hex:"121,16",stock:0}:g),sites:base.state.sites.map(d=>d.id==="home-27"?{...d,stock:d.stock+stock}:d)}};
t("a starving army elsewhere does not refuse other marches",()=>{
 const ask=(x,ids)=>P.previewObjective(x,{scope:"faction:Mordor",ids,sites:[],target:"140,20",radius:0,kind:"march",transportEvidence:"regression"}),ok=ask(hungry,["p02b-home-27-001"]);
 assert.ok(ok.canCommit,ok.summary);assert.equal(ok.forecast.date,ask(base,["p02b-home-27-001"]).forecast.date);
 // The starving army itself is still refused.
 const own=P.previewObjective(hungry,{scope:"faction:Mordor",ids:[A],sites:[],target:"120,16",radius:0,kind:"march",transportEvidence:"regression"});assert.equal(own.canCommit,false)});

t("an army without food may march on hungry, and loses more soldiers than if it had stayed",()=>{
 let x=hungry;for(const o of ["Western Ephel Dúath","Morannon","Native Men of the Southern Westlands"])x=E.order(x,{kind:"permission",actor:"Mordor",owner:o,transit:true,supply:false,evidence:"regression"});
 const to="126,13",M=root.EVSOrders;assert.throws(()=>M.planMarch(x,A,to),/Not enough carried food/);
 const p=M.planMarch(x,A,to,{hungry:true}),order={kind:"march",group:A,path:p.path,reason:"regression",transportEvidence:"regression"};assert.throws(()=>E.order(x,order),/insufficient carried march supplies/);
 const y=E.order(x,{...order,hungry:true}),ready=z=>z.state.roster.lots.filter(l=>l.place==="group:"+A&&l.status==="ready").reduce((n,l)=>n+l.quantity,0),end=z=>E.order(z,{kind:"end-month",reason:"regression"});
 assert.equal(group(y,A).hex,to);assert.equal(group(y,A).hungry,p.cost);const stay=ready(x)-ready(end(x)),march=ready(x)-ready(end(y));assert.ok(stay>0&&march>stay*2&&march<=stay*3,stay+" "+march);
 assert.equal(group(end(y),A).hungry,undefined)});

// Heroes, trolls, mûmakil and engines join the guided battle setup, whichever side they are on.
const meet=(a,ga,b,gb)=>{let x=E.order(base,{kind:"relation",a,b,relation:"hostile",evidence:"regression"});const hex=group(x,gb).hex;
 x={...x,state:{...x.state,groups:x.state.groups.map(g=>g.id===ga?{...g,hex}:g.hex===hex&&g.id!==gb?{...g,hex:"0,0"}:g)}};
 return {hex,w:P.settleEncounter(x,hex,{override:{id:"pitched-battle"},reason:"Referee chose to fight"}).next}};
t("heroes, trolls, m\u00fbmakil and engines are fielded with their crews in both tabletop games",()=>{const {C:K,ledger,refs}=E.context();
 for(const [a,ga,b,gb,kinds] of [["Mordor",A,"Eregion","p02b-home-06-001",["giant","hero"]],["Far Harad","p02b-home-12-002","Mainland Númenóreans","p02b-home-24-001",["artillery","mumak"]]]){const m=meet(a,ga,b,gb),can=P.fieldable(m.w);
  for(const system of ["SBG","WotR"]){const seen=P.brief(m.w,m.hex,{system,muster:true,request:false}),specials=seen.sides.flatMap(x=>x.groups.flatMap(g=>[...g.heroes,...g.special].filter(y=>can.has(y.cohort)).map(y=>[x.side+"|"+y.cohort,y.quantity])));
   const r=P.brief(m.w,m.hex,{system,muster:true,specials});assert.deepEqual(r.assets.skipped,[]);assert.ok(r.request,r.exceptions.at(-1));
   const q=K.battleOrder(m.w,ledger,refs,r.request.request,r.request.groups,r.request.componentGroups,r.request.musterEvidence),got=new Set(q.manifest.components.map(c=>c.kind));for(const k of kinds)assert.ok(got.has(k),system+" "+k);
   // Nothing is fielded unless asked for.
   assert.ok(!P.brief(m.w,m.hex,{system,muster:true}).request.manifest.components.some(c=>kinds.includes(c.kind)))}}});

t("an enemy army may be attacked on a third people's land, with passage",()=>{
 const spot="117,18",foe="p02b-home-25-001",near={...w,state:{...w.state,groups:w.state.groups.map(g=>g.id===foe?{...g,hex:spot}:g.id===A?{...g,hex:"118,17"}:g)}};
 assert.equal(near.state.hexes.find(h=>h.id===spot).owner,"Native Men of the Southern Westlands");
 const p=P.previewObjective(near,{scope:"faction:Mordor",ids:[A],sites:[],target:spot,radius:0,kind:"attack",transportEvidence:"regression"});assert.ok(p.canCommit,p.summary);
 // Once the enemy has gone, an attacker standing on that ground has arrived and no longer holds up the campaign.
 const won={...p.next,state:{...p.next.state,groups:p.next.state.groups.map(g=>g.id===A?{...g,hex:spot}:g.id===foe?{...g,hex:"116,18"}:g)}};
 assert.ok(!P.run(won,{watchFood:true,idleMonth:true}).monthly.some(m=>(m.issues??[]).some(i=>/hostile relationship/.test(i))))});
t("an army with nobody fit to fight before an undefended fortress doesn't hold up the month; one that can besiege it does",()=>{
 const s=base.state,fort="76,19",g=A,kinds=new Map(s.roster.cohorts.map(c=>[c.id,c.domain])),away=s.sites.find(d=>d.owner==="Eregion"&&d.hex!==fort).hex;
 const at=fit=>({...base,state:{...s,groups:s.groups.map(x=>x.id===g?{...x,hex:fort}:x.hex===fort?{...x,hex:away}:x),roster:{...s.roster,lots:s.roster.lots.map(l=>!fit&&l.place==="group:"+g&&l.status==="ready"&&kinds.get(l.cohortId)!=="hardware"?{...l,status:"regrouping"}:l)}}}),month=w=>P.run(w,{idleMonth:true,allowShort:true,maxMonths:1});
 const fit=month(at(true)),unfit=month(at(false));assert.equal(fit.event.walls,true);assert.equal(fit.months,0);assert.equal(unfit.months,1,unfit.event.text);
 // On its way elsewhere, but its days for the month are spent: a side that gives its own orders besieges the place, the player is asked.
 const home=s.sites.find(d=>d.owner==="Mordor"&&d.production>0).hex,p=P.previewObjective(at(true),{scope:"faction:Mordor",ids:[g],sites:[],target:home,radius:0,kind:"march",transportEvidence:"regression"});assert.ok(p.next,p.summary+JSON.stringify(p.issues??p.stopReason??""));
 const held={...p.next,state:{...p.next.state,groups:p.next.state.groups.map(x=>x.id===g?{...x,marchDays:s.rules.monthDays}:x)}},go=others=>P.run(held,{idleMonth:true,allowShort:true,maxMonths:1,others});
 assert.equal(go(()=>false).event.walls,true);const on=go(()=>true);assert.equal(on.months,1,on.event.text);assert.ok(on.next.state.sieges.some(z=>z.attacker==="Mordor"&&z.site===s.sites.find(d=>d.hex===fort).id))});
console.log(n+" playtest checks passed");
