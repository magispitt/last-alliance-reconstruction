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
t("armies short of food go on to where their force comes together when that is nearer than home",()=>{
 const some=force.slice(0,3),at=open(place(opening,{...all(some,"73,28"),...all(force.slice(3),camp)}),F),left=g=>some.includes(g.id)?Math.floor(g.capacity/30):g.stock,eaten=at.state.groups.reduce((n,g)=>n+g.stock-left(g),0),store=at.state.sites.find(d=>d.owner==="Rhûn").id;
 // The food they lack stands in a store far away, so that none disappears, and nobody there feeds them.
 const low={...at,state:{...at.state,groups:at.state.groups.map(g=>({...g,stock:left(g)})),sites:at.state.sites.map(d=>d.id===store?{...d,stock:d.stock+eaten,capacity:d.capacity+eaten}:d),permissions:at.state.permissions.map(p=>p.actor===F?{...p,supply:false}:p)}};
 const go=name=>C.add(low,{name,kind:"reinforce",ids:force,target:{type:"hex",id:camp},radius:0,autoLoad:true,suggested:true,hungry:true,finiteMarch:true});
 assert.ok(!list(go("Regroup for "+town+" at "+camp)).some(x=>x.ids.some(id=>some.includes(id))));
 assert.ok(list(go("Any other march")).some(x=>x.kind==="food"&&x.ids.some(id=>some.includes(id))))});

t("armies short of food go to a nearer place that is allowed to feed them, not all the way home",()=>{
 const some=force.slice(0,3),spot="84,24",host=opening.state.sites.find(d=>d.hex===camp).owner,at=open(place(opening,{...all(some,spot),...all(force.slice(3),camp)}),F),left=g=>some.includes(g.id)?Math.floor(g.capacity/30):g.stock,eaten=at.state.groups.reduce((n,g)=>n+g.stock-left(g),0),store=at.state.sites.find(d=>d.owner==="Rhûn").id;
 const low=feeds=>({...at,state:{...at.state,groups:at.state.groups.map(g=>({...g,stock:left(g)})),sites:at.state.sites.map(d=>d.id===store?{...d,stock:d.stock+eaten,capacity:d.capacity+eaten}:d),permissions:at.state.permissions.map(p=>p.actor===F?{...p,supply:feeds&&p.owner===host}:p)}}),food=w=>list(w).find(x=>x.kind==="food"&&x.ids.some(id=>some.includes(id)));
 const own=food(low(false)),guest=food(low(true)),owner=x=>opening.state.sites.find(d=>d.hex===x.to)?.owner;
 assert.equal(own&&owner(own),F);assert.equal(guest&&owner(guest),host);assert.ok(L.outlook(low(true),guest.ids,guest.to).months>=3)});

t("a beaten army months away from home is no guard: the armies at home stay there",()=>{
 const home=M.slice(0,2),rest=M.slice(2),w=C.add(open(place(opening,{...all(home,"140,23"),...all(rest,camp)}),F),{name:"Fall back to 140,23",kind:"withdraw",ids:rest,target:{type:"hex",id:"140,23"},radius:0,autoLoad:true,suggested:true,hungry:true});
 const x=list(w).filter(x=>x.ids.some(id=>home.includes(id)));assert.deepEqual(x.map(x=>x.title),[])});

t("a town already besieged is a matter for the relief, not for a march to defend it",()=>{
 const [a]=M,[b,c]=lindon,far=opening.state.sites.filter(d=>d.owner===F),fort=far.find(d=>d.fort>0),near=opening.state.hexes.find(h=>C.distance(h.id,fort.hex)===5&&opening.state.rules.terrainCost[h.terrain]!=null).id;
 const camp2=far.map(d=>d.hex).filter(h=>C.distance(h,near)>8&&C.distance(h,fort.hex)>8).sort((x,y)=>C.distance(x,fort.hex)-C.distance(y,fort.hex))[0],at=place(opening,{...all(M.slice(1),camp2),[a]:fort.hex,[b]:fort.hex,[c]:near});
 const told=seen(P.shutGates(at,fort.hex).next,{[c]:near},"3,001-12,000");assert.ok(P.sieges(told).some(z=>z.site.hex===fort.hex&&z.quiet));
 const defend=w=>list(w).some(x=>x.kind==="defend"&&x.to===fort.hex);assert.ok(!defend(told));
 // The same enemy near the same town, with no siege: troops are sent there.
 assert.ok(defend(seen(place(opening,{...all(M,camp2),[c]:near}),{[c]:near},"3,001-12,000")))});
t("armies falling back with food for the way do not stand still because nobody can feed them where the first month ends",()=>{
 const three=force.slice(0,3),at=place(opening,all(three,"76,15")),w=C.add(open(at,F),{name:"Fall back to "+camp,kind:"withdraw",ids:three,target:{type:"hex",id:camp},radius:0,autoLoad:true,suggested:true,hungry:true,transportEvidence:rule});
 let x=w;for(let i=0;i<2;i++)x=P.run(x,{maxMonths:1,allowShort:true,idleMonth:true}).next;
 for(const id of three)assert.equal(x.state.groups.find(g=>g.id===id).hex,camp)});
t("a large force whose men are mostly scattered gathers near the front, not at home",()=>{
 const at=open(place(opening,all(force,"73,25")),F),kinds=new Map(at.state.roster.cohorts.map(c=>[c.id,c])),left=new Set(),few=at.state.roster.lots.map(l=>{
  if(!force.some(id=>l.place==="group:"+id)||l.status!=="ready"||kinds.get(l.cohortId)?.domain!=="personnel")return l;if(!left.has(l.place)){left.add(l.place);return l}return {...l,status:"regrouping"}});
 const w=seen({...at,state:{...at.state,roster:{...at.state.roster,lots:few}}},{[lindon[0]]:"71,25"},"12,001-50,000"),x=list(w).find(x=>x.ids.includes(force[0]));
 assert.equal(x?.kind,"withdraw",JSON.stringify(list(w).map(x=>x.title)));assert.ok(C.distance(x.to,"73,25")<=20,x.title)});
t("orders are still suggested when the army being chased has shut itself in a fortress",()=>{
 const haven="30,26",[a,b]=M,inside=lindon.filter(id=>opening.state.groups.find(g=>g.id===id).hex===haven),near2=opening.state.hexes.find(h=>C.distance(h.id,haven)===4&&opening.state.rules.terrainCost[h.terrain]!=null).id;
 const at=P.shutGates(open(place(opening,{[a]:haven,[b]:near2}),F),haven).next;assert.ok(P.sieges(at).some(z=>z.site.hex===haven));
 const w=C.add(seen(at,{[inside[0]]:haven},"3,001-12,000"),{name:"Attack the enemy at "+haven,kind:"attack",ids:[b],target:{type:"group",id:inside[0]},radius:0,autoLoad:true,anywhere:true,suggested:true});assert.ok(Array.isArray(list(w)))});
t("a force no one place can feed waits divided over several, and is not sent home again after two months",()=>{
 // As if no place could feed more than five armies.
 const tight={...root,EVSLogistics:{...L,outlook:(w,ids,...x)=>{const o=L.outlook(w,ids,...x);return o&&ids.length>5?{...o,months:0}:o}}};new Function("globalThis",fs.readFileSync(path.join(__dirname,"suggest.js"),"utf8"))(tight);
 const of=w=>tight.EVSSuggest.list(tight.EVSSuggest.hand(w,F,true),names,{all:true}).filter(x=>x.faction===F),low=new Set(),split=open(place(opening,{...all(force.slice(0,4),camp),...all(force.slice(4),"90,33")}),F),hurt={...split,state:{...split.state,roster:{...split.state.roster,lots:split.state.roster.lots.map(l=>l.place!=="group:"+force[0]||l.status!=="ready"||low.has(l.cohortId)||low.size>0?l:(low.add(l.cohortId),{...l,status:"regrouping"}))}}};
 const w=march(seen(hurt,big(4),"36,001-90,000"),force),x=of(w).filter(x=>x.ids.some(id=>force.includes(id)));
 assert.ok(x.every(x=>x.kind==="regroup"),JSON.stringify(x.map(x=>x.title)));assert.equal(new Set(x.map(x=>x.to)).size,2);assert.deepEqual(x.flatMap(x=>x.ids).sort(),force.slice().sort());
 // Three months after they got there, too far from the enemy to count as near him.
 const part=force.slice(0,3),spot="95,29",later=name=>{let w=C.add(open(place(opening,all(part,"90,33")),F),{name,kind:"reinforce",ids:part,target:{type:"hex",id:spot},radius:0,autoLoad:true,suggested:true,finiteMarch:true,transportEvidence:rule});
  for(let i=0;w.state.turn<4&&i<8;i++)w=P.run(w,{maxMonths:1,allowShort:true,idleMonth:true}).next;assert.equal(w.state.turn,4);assert.ok(part.every(id=>w.state.groups.find(g=>g.id===id).hex===spot));return list(w).filter(x=>x.kind==="return"&&x.ids.some(id=>part.includes(id)))};
 assert.ok(later("Any other march").length);assert.deepEqual(later("Regroup for "+town+" at "+spot),[])});
t("an army that can get no nearer to a gathering does not keep the others from setting out",()=>{
 // Seven stand at the place; the eighth has stood two hexes away since the order was given three months ago.
 let quiet=opening;for(let i=0;quiet.state.turn<3&&i<8;i++)quiet=P.run(quiet,{maxMonths:1,allowShort:true,idleMonth:true}).next;assert.equal(quiet.state.turn,3);
 const at=open(place(quiet,{...all(force.slice(0,7),camp),[force[7]]:"81,27"}),F),w=C.add(at,{name:"Regroup for "+town+" at "+camp,kind:"reinforce",ids:force,target:{type:"hex",id:camp},radius:0,autoLoad:true,suggested:true,finiteMarch:true}),given=turn=>{const x=JSON.parse(JSON.stringify(w.command));x.operations.at(-1).createdTurn=turn;return {...w,command:x}};
 const go=w=>list(w).some(x=>["offensive","road","gather"].includes(x.kind));assert.ok(!go(given(3)));assert.ok(go(given(0)))});
console.log(n+" checks passed");
