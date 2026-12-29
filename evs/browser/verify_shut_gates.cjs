"use strict";
// Suggested orders at the walls of a fortress: outmatched defenders shut the gates, and besiegers take the surrender.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js","campaign_play.js","suggest.js","report_text.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,P=root.EVSPlay,L=root.EVSLogistics,G=root.EVSSuggest,C=root.EVSCommand;
let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const names={army:id=>id,place:h=>h},A="Dunlending ancestors",HEX="76,19",IN=["p02b-home-06-003","p02b-home-07-001"];
let w=L.configure(E.open("p02f-v4"),{enabled:true,build:true});
w=E.order(w,{kind:"supply-trains",policy:"supply-trains-2026-12-20",rangeKm:100,lossPermillePer100km:100,haulage:true,evidence:"gates test"});
w=E.order(w,{kind:"relation",a:"Mordor",b:"Eregion",relation:"hostile",evidence:"gates test"});
const put=(x,ids,hex)=>({...x,state:{...x.state,groups:x.state.groups.map(g=>ids.includes(g.id)?{...g,hex}:g)}}),mordor=w.state.groups.filter(g=>g.owner==="Mordor").map(g=>g.id);
// Only the two armies of the garrison are at home.
w=put(w,w.state.groups.filter(g=>g.hex===HEX&&!IN.includes(g.id)).map(g=>g.id),"30,26");
// Food taken out of the world is entered as thrown away, so that the books still balance.
const empty=(x,ids,site=false)=>{let gone=0;const none=g=>{gone+=g.stock;return {...g,stock:0,lastSupply:{...(g.lastSupply??{}),demand:1,deficit:1,ratio:1}}},groups=x.state.groups.map(g=>ids.includes(g.id)?none(g):g),sites=x.state.sites.map(d=>site&&d.hex===HEX?(gone+=d.stock,{...d,stock:0}):d);return {...x,state:{...x.state,groups,sites,food:{...x.state.food,discarded:x.state.food.discarded+gone}}}};
const host=put(w,mordor.slice(0,12),HEX),band=put(w,mordor.slice(0,1),HEX),hand=(x,...f)=>G.hand(x,f,true),walls=(x,f)=>G.list(x,names).find(r=>r.kind==="walls"&&r.faction===f);
let shut;
t("defenders who would be outmatched shut the gates",()=>{
 const x=walls(hand(host,"Eregion"),"Eregion");assert.equal(x?.act,"closeGates",JSON.stringify(x));assert.deepEqual(x.ids.slice().sort(),IN);
 shut=G.approve(hand(host,"Eregion"),x,names);assert.equal(shut.confirm,false);shut=shut.next;assert.equal(P.waiting(shut).length,0);assert.ok(P.siegeStatus(shut,HEX));assert.equal(walls(shut,"Eregion"),undefined);
 // The food would not last both armies half a year, so the smaller one stays and the other is out before the gates shut.
 assert.match(x.why,/one army falls back first/);const at=x=>IN.filter(id=>x.state.groups.find(g=>g.id===id).hex===HEX);assert.equal(at(shut).length,1);assert.ok(P.siegeStatus(shut,HEX).days>=P.HOLD_DAYS);
 // From here on both are inside, as when the player shuts the gates by hand.
 shut=P.shutGates(hand(host,"Eregion"),HEX).next;assert.equal(at(shut).length,2)});
t("they don't against an enemy they can meet, nor with nothing to eat inside",()=>{
 assert.equal(G.shutter(band,HEX),null);
 assert.equal(G.shutter(empty(host,IN,true),HEX),null)});
t("Continue asks a side that gives its own orders first, once, and never one played by hand",()=>{
 const run=x=>P.run(x,{idleMonth:true,allowShort:true,maxMonths:1,pause:G.watcher(put(x,mordor,"140,40"),names)}).event;
 assert.equal(run(host)?.kind,"contact");
 const x=hand(host,"Eregion"),pause=G.watcher(put(x,mordor,w.state.groups.find(g=>g.id===mordor[0]).hex),names),first=P.run(x,{idleMonth:true,allowShort:true,maxMonths:1,pause}).event;
 assert.equal(first.kind,"suggestion");assert.match(first.text,/Shut the gates/);assert.equal(P.run(x,{idleMonth:true,allowShort:true,maxMonths:1,pause}).event.kind,"contact")});
t("the report says who besieges whom when a siege begins, once, and after that that it goes on",()=>{
 const before=hand(host,"Eregion"),month=x=>P.run(x,{idleMonth:true,allowShort:true,maxMonths:1}),first=month(shut),text=root.EVSReport.run(before,first);
 assert.match(text,/The defenders have shut the gates of .*, and Mordor besieges it\./);assert.doesNotMatch(text,/began a siege|goes on/);
 assert.match(root.EVSReport.run(first.next,first),/The siege of .* goes on\./)});
t("besiegers accept the surrender of a starved garrison",()=>{
 let x=empty(hand(shut,"Mordor"),IN,true);assert.equal(walls(x,"Mordor"),undefined);
 x={...x,state:{...x.state,sieges:x.state.sieges.map(z=>({...z,months:1}))}};
 const y=walls(x,"Mordor");assert.equal(y?.act,"acceptSurrender");const z=G.approve(x,y,names).next;assert.equal(z.state.sites.find(d=>d.hex===HEX).owner,"Mordor");assert.equal(P.contacts(z).length,0)});
// Besiegers whom nobody feeds, and defenders with food for this many days.
const siege=days=>{const x=empty(hand(shut,"Mordor"),[...mordor,...IN],true),s=x.state,site=s.sites.find(d=>d.hex===HEX),z=P.siegeStatus(x,HEX),eat=z.inside.reduce((n,g)=>n+E.context().S.demand(s,g),0),stock=eat*days;
 const groups=s.groups.map(({lastSupply,...g})=>IN.includes(g.id)?g:{...g,...(lastSupply?{lastSupply}:{})});
 return {...x,state:{...s,groups,permissions:s.permissions.filter(p=>p.actor!=="Mordor"),sites:s.sites.map(d=>d===site?{...d,stock,capacity:Math.max(stock,d.capacity)}:d),food:{...s.food,discarded:s.food.discarded-stock},sieges:s.sieges.map(z=>({...z,months:1}))}}};
const advice=x=>G.list(x,names,{advice:true}).find(r=>r.faction==="Mordor"&&r.to===HEX);
t("besiegers with no food left lift the siege of a fortress that can hold out much longer",()=>{
 const x=siege(400),y=walls(x,"Mordor");assert.equal(y?.act,"liftSiege");assert.match(y.why,/food for about 400 more days .* in about 15 months\. By then about 2\d% of the besiegers/);assert.equal(P.contacts(G.approve(x,y,names).next).length,0)});
t("they are told to hold on when it gives in soon, which is no order: nothing to approve, and Continue goes on",()=>{
 const x=siege(20),y=advice(x);assert.equal(y?.kind,"hold",JSON.stringify(y));assert.match(y.why,/in about 2 months\. Hold on: until then about 4%/);
 assert.equal(walls(x,"Mordor"),undefined);assert.ok(!G.list(x,names).some(r=>r.kind==="hold"));
 // What the advice promises is what happens.
 let z=x,k=0;while(!P.siegeStatus(z,HEX).starving&&k++<6)z=E.order(z,{kind:"end-month",reason:"hungry siege"});assert.equal(k,2);assert.equal(walls(z,"Mordor")?.act,"acceptSurrender")});
t("besiegers with enough food get no such advice",()=>{const s=shut.state;assert.ok(!["hold","liftSiege"].includes((x=>x?.act??x?.kind)(advice(hand({...shut,state:{...s,sieges:s.sieges.map(z=>({...z,months:1}))}},"Mordor")))))});
t("with far more besiegers than the garrison calls for, some are sent away and the rest keep the siege",()=>{
 const x=hand(put(shut,mordor,HEX),"Mordor"),y=walls(x,"Mordor");assert.equal(y?.act,"leaveSiege",JSON.stringify(y));assert.match(y.why,/ready stay and keep the siege/);
 const z=G.approve(x,y,names).next,q=P.siegeStatus(z,HEX);assert.ok(q.quiet);assert.equal(q.attackers.length,mordor.length-y.ids.length);assert.ok(z.state.groups.filter(g=>y.ids.includes(g.id)).every(g=>g.hex!==HEX));assert.equal(walls(z,"Mordor"),undefined)});
t("a hungry army whose depot is already on its way is told to wait for it, not left without a word",()=>{
 const at="84,13",[a,b]=mordor;let x=empty(put(w,[a,b],at),[a]);x=C.add(x,{name:"Supply depot",kind:"reinforce",ids:[b],target:{type:"hex",id:"85,11"},radius:0,autoLoad:true,base:true,suggested:true});x=hand(x,"Mordor");
 const y=G.list(x,names,{advice:true}).find(r=>r.key==="wait:"+at);assert.equal(y?.kind,"hold",JSON.stringify(G.list(x,names,{advice:true}).map(r=>r.key)));assert.equal(y.hungry,true);assert.match(y.why,/a depot that can feed .* is on its way or being built/)});
t("besiegers leave when an army close by and the garrison would clearly outmatch them, not for a smaller one",()=>{
 const R=E.module("./reconnaissance.cjs"),lindon=w.state.groups.filter(g=>g.owner==="Lindon").map(g=>g.id),near="72,21",come=size=>{const who=lindon.slice(0,1),x=put(put(hand(shut,"Mordor"),mordor.slice(6),"140,40"),who,near),recon=JSON.parse(JSON.stringify(x.recon??R.blank(x.state)));recon.cursor=x.state.turn*30;
  for(const id of who)(recon.intel.Mordor??={})[id]={level:1,label:"Contact",abs:recon.cursor,turn:x.state.turn,day:0,owner:"Lindon",by:"x",distance:1,where:{hex:near},size};return {...x,recon}};
 const many=come("3,001-12,000"),y=walls(many,"Mordor");assert.equal(y?.act,"liftSiege",JSON.stringify(y));assert.match(y.why,/^Lindon's force near .* outmatch the besiegers/);assert.equal(P.contacts(G.approve(many,y,names).next).length,0);
 assert.notEqual(walls(come("600 or fewer"),"Mordor")?.act,"liftSiege");
 // With the rest of their own army beside them they stay.
 assert.notEqual(walls(put(many,mordor.slice(6),"77,20"),"Mordor")?.act,"liftSiege")});
console.log(n+" checks passed");
