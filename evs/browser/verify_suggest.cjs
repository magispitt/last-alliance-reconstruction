"use strict";
// Suggested orders for any faction the referee hands over: what it may know, what it proposes,
// and that nothing is ordered without approval.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js","campaign_play.js","suggest.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,C=root.EVSCommand,P=root.EVSPlay,L=root.EVSLogistics,G=root.EVSSuggest,S=E.context().S,R=E.module("./reconnaissance.cjs");
let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const names={army:id=>id,place:h=>h},cp=x=>JSON.parse(JSON.stringify(x)),F="Mordor";
let base=L.configure(E.open("p02f-v4"),{enabled:true,build:true});
base=E.order(base,{kind:"supply-trains",policy:"supply-trains-2026-12-20",rangeKm:100,lossPermillePer100km:100,haulage:true,evidence:"suggested orders regression"});
const on=G.hand(base,F,true),army=(w,id)=>w.state.groups.find(g=>g.id===id);
// A report as reconnaissance would write it, without waiting for the armies to meet.
const report=(w,id,x)=>{const g=army(w,id),recon=cp(w.recon??R.blank(w.state));recon.cursor=w.state.turn*30;(recon.intel[F]??={})[id]={level:1,label:"Contact",abs:recon.cursor,turn:w.state.turn,day:0,owner:g.owner,by:"p02b-home-27-006",distance:1,where:{hex:x.hex},size:x.size};return {...w,recon}};
// Same engine state with one formation standing elsewhere (test fixture, never saved).
const at=(w,id,hex)=>({...w,state:{...w.state,groups:w.state.groups.map(g=>g.id===id?{...g,hex}:g)}});

t("nothing is suggested until the referee hands the faction over, and every faction with an army can be",()=>{
 assert.deepEqual(G.list(base,names),[]);assert.throws(()=>G.hand(base,"Barad-dûr",true),/no armies/);assert.equal(G.offered(base).length,new Set(base.state.groups.map(g=>g.owner)).size);assert.deepEqual(G.handed(G.hand(base,["Rhûn","Lindon"],true)),["Rhûn","Lindon"]);assert.deepEqual(G.handed(on),[F]);
 assert.equal(on.state,base.state);assert.deepEqual(C.data(on).operations,[]);assert.deepEqual(G.handed(G.hand(on,F,false)),[])});
const first=G.list(on,names);
// Play on with every suggestion approved until the main force is asked to march.
const toMarch=w=>{for(let i=0;i<8;i++){const l=G.list(w,names),x=l.find(x=>x.kind==="offensive");if(x)return [w,x];if(l.length)w=G.approveAll(w,names,l).next;w=P.run(w,{maxMonths:1,allowShort:true}).next}throw Error("no offensive within eight months")};
const [go,march]=toMarch(on);
t("with no enemy in sight Mordor brings its armies together and starts a supply road, then nearly all of them march; nothing is ordered",()=>{
 assert.deepEqual(first.map(x=>x.kind),["gather","road"]);const armies=on.state.groups.filter(g=>g.owner===F).length;assert.ok(first[0].ids.length>=armies/3);assert.ok(first[1].bases.length>=1&&first[1].passage.length>0);
 assert.ok(march.ids.length>armies/2&&march.ids.length<armies);assert.ok(on.state.sites.some(d=>d.hex===march.to&&d.owner!==F));
 assert.match(march.why,/Nothing is known of its garrison/);assert.deepEqual(C.data(on).operations,[]);assert.equal(on.state.events.length,base.state.events.length)});
t("what Mordor has not seen does not change its suggestions",()=>{
 // The whole garrison of Eregion is somewhere else, and Mordor cannot know.
 let w=on;for(const g of on.state.groups.filter(g=>g.owner==="Eregion"))w=at(w,g.id,"45,45");
 assert.deepEqual(G.list(w,names),first);assert.deepEqual(G.enemies(w,F),[])});
t("approving grants the passage for confirmation and gives one ordinary attack order",()=>{
 const a=G.approve(go,march,names),was=new Set(C.data(go).operations.map(o=>o.id));const r=G.approve(on,first[1],names);assert.equal(r.confirm,true);assert.match(r.summary,/referee ruling/);
 const ops=C.data(a.next).operations.filter(o=>!was.has(o.id)),attack=ops.filter(o=>o.kind==="attack");assert.equal(attack.length,1);assert.ok(ops.every(o=>o===attack[0]||o.base));assert.deepEqual(ops.flatMap(o=>o.members.map(m=>m.id)).sort(),march.ids.slice().sort());
 for(const o of first[1].passage)assert.ok(r.next.state.permissions.some(p=>p.actor===F&&p.owner===o&&p.transit&&p.supply));
 assert.ok(!G.list(a.next,names).some(x=>x.kind==="offensive"));assert.throws(()=>G.approve(E.context().C.select(go,F),march,names),/Referee/)});
t("skipping hides a suggestion for this month only, and saves keep the hand-over",()=>{
 const w=first.reduce(G.skip,on);assert.deepEqual(G.list(w,names),[]);assert.equal(G.list(w,names,{all:true}).length,first.length);
 const back=E.resume(E.save(w));assert.deepEqual(G.handed(back),[F]);assert.deepEqual(G.list(back,names),[]);
 const later=E.order(w,{kind:"end-month",reason:"suggested orders regression"});assert.equal(G.list(later,names).length,first.length)});
// Beside the army that garrisons the fortress stands another, free to go out.
const foe="p02b-home-24-001",west="p02b-home-28-001",held=at(on,west,army(on,"p02b-home-27-006").hex);
t("an army that has just fallen back is not sent straight at the same enemy again",()=>{
 const spot=held.state.groups.find(g=>g.id===west).hex,[q,r]=spot.split(",").map(Number),near=[[1,0],[-1,0],[0,1],[0,-1],[1,-1],[-1,1]].map(([a,b])=>(q+a)+","+(r+b)).find(h=>on.state.hexes.some(x=>x.id===h));
 const w=report(at(held,foe,near),foe,{hex:near,size:"600 or fewer"}),sent=v=>G.list(v,names).some(x=>x.kind==="attack"&&x.ids.includes(west)),back=id=>({...w,state:{...w.state,events:[...w.state.events,{id:"past-retreat",kind:"retreat",group:id,to:spot,turn:w.state.turn,reason:"suggestion regression"}]}});
 assert.ok(sent(w));assert.ok(!sent(back(west)));assert.ok(sent(back(foe)))});
t("an outnumbered enemy reported close by is attacked; a much stronger one is avoided",()=>{
 const near="124,14";let w=report(at(held,foe,near),foe,{hex:near,size:"600 or fewer"});let l=G.list(w,names),x=l.find(x=>x.kind==="attack");
 assert.ok(x,JSON.stringify(l));assert.equal(x.target,foe);assert.deepEqual(x.ids,[west]);assert.ok(!l.some(x=>x.kind==="offensive"));
 const o=C.data(G.approve(w,x,names).next).operations[0];assert.deepEqual([o.kind,o.target.type,o.target.id],["attack","group",foe]);
 w=report(at(held,foe,near),foe,{hex:near,size:"12,001-36,000"});l=G.list(w,names);assert.ok(!l.some(x=>x.kind==="attack"));assert.ok(l.some(x=>x.kind==="withdraw"&&x.ids.includes(west)||x.kind==="defend"),JSON.stringify(l))});
t("armies from two places attack one enemy as one order, and no more go than are needed",()=>{
 const near="124,14",mates=on.state.groups.filter(g=>g.owner===F&&g.id!==west&&g.hex!==army(held,west).hex).slice(0,2).map(g=>g.id),two=mates.reduce((w,id)=>at(w,id,"127,14"),report(at(held,foe,near),foe,{hex:near,size:"600 or fewer"})),l=G.list(two,names,{all:true}).filter(x=>x.kind==="attack"&&x.target===foe);
 assert.equal(l.length,1,JSON.stringify(G.list(two,names,{all:true}).map(x=>[x.kind,x.title,x.ids])));assert.ok(l[0].ids.length>1,JSON.stringify([l,two.state.groups.filter(g=>g.owner===F).map(g=>[g.id,g.hex])]));assert.equal(new Set(l[0].ids).size,l[0].ids.length);assert.match(l[0].why,/armies/);
 const o=C.data(G.approve(two,l[0],names).next).operations.filter(o=>!o.paused&&o.target.id===foe);assert.equal(o.length,1)});
t("a threatened settlement is reinforced from the nearest idle armies",()=>{
 const hex="126,22";const w=report(at(on,foe,hex),foe,{hex,size:"3,001-12,000"}),x=G.list(w,names).find(x=>x.kind==="defend");
 assert.ok(x);assert.ok(w.state.sites.some(d=>d.hex===x.to&&d.owner===F));assert.match(x.why,/Mainland Númenóreans reported/);
 const a=G.approve(w,x,names);assert.equal(a.confirm,false);assert.equal(C.data(a.next).operations[0].kind,"reinforce")});
t("old reports are ignored",()=>{const hex="126,22";let w=report(at(on,foe,hex),foe,{hex,size:"3,001-12,000"});w={...w,recon:{...w.recon,cursor:w.recon.cursor+G.POLICY.reportDays+1}};assert.deepEqual(G.enemies(w,F),[])});
t("a hungry army is sent back to a depot that can feed it",()=>{
 // Far down the road the offensive uses, with nothing left to eat and no right to buy food there; passage home is open.
 let go=on;for(const owner of new Set([...march.passage,...first[1].passage]))go=E.order(go,{kind:"permission",reason:"suggested orders regression",actor:F,owner,transit:true,supply:false,evidence:"passage only"});
 const id="p02b-home-28-001",eaten=army(go,id).stock;
 const w={...go,state:{...go.state,food:{...go.state.food,consumed:go.state.food.consumed+eaten},groups:go.state.groups.map(g=>g.id===id?{...g,hex:"95,27",stock:0}:g)}},x=G.list(w,names).find(x=>x.kind==="food");
 assert.ok(x);assert.deepEqual(x.ids,[id]);assert.ok(w.state.sites.some(d=>d.hex===x.to&&d.owner===F))});
t("Continue stops when a new suggestion appears, not for one already on the list",()=>{
 const w=first.reduce(G.skip,on),r=P.run(w,{maxMonths:1,idleMonth:true,pause:G.watcher(w,names)});assert.notEqual(r.event.kind,"suggestion");
 const s=P.run(w,{maxMonths:3,idleMonth:true,pause:()=>({kind:"suggestion",text:"x"})});assert.equal(s.event.kind,"suggestion");assert.equal(s.months,1);assert.match(P.runSummary(w,s),/Suggested orders/)});
// Every faction at once: each sees only its own reports.
const every=G.hand(base,G.offered(base),true),all=G.list(every,names);
t("with every faction handed over, each side at war proposes its own orders and nobody else marches",()=>{
 assert.deepEqual(all.filter(x=>x.faction===F),first);const help=all.find(x=>x.faction==="Lindon");assert.equal(help.kind,"support");assert.match(help.title,/Eregion/);
 assert.ok(all.every(x=>every.state.relations.some(r=>r.kind==="hostile"&&[r.a,r.b].includes(x.faction))));
 assert.ok(!all.some(x=>x.faction==="Eregion"&&x.kind==="offensive"),"Eregion alone does not march on Mordor");assert.deepEqual(C.data(every).operations,[])});
t("what one faction has seen does not reach another",()=>{
 const hex="126,22",w=report(at(every,foe,hex),foe,{hex,size:"3,001-12,000"});assert.ok(G.list(w,names).some(x=>x.faction===F&&x.kind==="defend"));
 assert.deepEqual(G.list(w,names).filter(x=>x.faction!==F),all.filter(x=>x.faction!==F))});
t("approve all gives every shown order in one preview; the work can be done in parts; skipping is per faction",()=>{
 const a=G.approveAll(every,names);assert.equal(a.approved,all.length);assert.match(a.summary,/Grants Mordor/);const left=all.filter(x=>x.kind==="garrison").length;assert.equal(a.next.state.events.filter(e=>e.kind==="split").length-every.state.events.filter(e=>e.kind==="split").length,left);assert.ok(C.data(a.next).operations.length>=all.length-left);assert.equal(every.state.events.length,base.state.events.length);
 const fresh=E.resume(E.save(every));assert.equal(G.ready(fresh),false);let k=0;while(!G.ready(fresh)&&k++<60)G.work(fresh,names,0);assert.equal(k,G.offered(base).length);assert.deepEqual(G.list(fresh,names),all);
 assert.deepEqual(G.list(G.skip(every,all[0]),names),all.slice(1))});
console.log(n+" suggested-order checks passed");
