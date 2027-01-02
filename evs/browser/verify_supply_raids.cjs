"use strict";
// Supply raids (on in new campaigns since 2027-01-01; evidence in the project's notes/raid-size-evidence.md): fewer than 50 fit soldiers
// can't take a place, burn a depot, stop a town's output or bother a train. From 50 up each takes or spoils 800 rations a
// month of the food whose road comes within two hexes of him, unless as many guards are near. The rest gets through.
// Raiders go without wagons (light), in any number; every other force is an army, which shuts its hex but doesn't raid.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,S=E.context().S;let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const o=(w,e)=>E.order(w,{evidence:"regression",reason:"regression",...e});
const rule=(w,enabled=true)=>o(w,{kind:"supply-raids",policy:"supply-raids-2026-12-30",enabled,...(enabled?{floor:50,perMan:800}:{})});
let base=o(o(E.open("p02f-v5"),{kind:"end-month"}),{kind:"supply-trains",policy:"supply-trains-2026-12-20",rangeKm:100,lossPermillePer100km:100,haulage:true,enemyLand:true});
base=o(o(base,{kind:"forward-depots",policy:"forward-depots-2026-12-23",enabled:true}),{kind:"relation",a:"Mordor",b:"Northmen",relation:"hostile"});
// Fixture changes (never saved): a corridor of the map with one depot at one end, a Mordor army at the other, and Northmen on the only road.
const s0=base.state,open=h=>h&&s0.rules.terrainCost[h.terrain]!=null&&!s0.sites.some(d=>d.hex===h.id),at=new Map(s0.hexes.map(h=>[h.id,h]));
const line=(()=>{for(const h of s0.hexes)if(open(h)){const l=[0,1,2,3,4,5].map(i=>at.get(S.hexId(h.q+i,h.r)));if(l.every(open)&&l.every((x,i)=>!i||!s0.blocked.some(b=>b.includes(x.id)&&b.includes(l[i-1].id))))return l.map(x=>x.id)}})();
const lotsOf=(w,id)=>w.state.roster.lots.filter(l=>l.place==="group:"+id),fitOf=(w,id)=>S.raiders(w.state,w.state.groups.find(g=>g.id===id));
const mordor=s0.groups.filter(g=>g.owner==="Mordor"&&fitOf(base,g.id)>5000),host=mordor[0].id,other=mordor[1].id,north=s0.groups.filter(g=>g.owner==="Northmen"&&fitOf(base,g.id)>1000)[0].id;
// `other` is a second army far away, so that this side eats more than one army does.
// men: how many fit Northmen watch the road at hex `hex`; the army needs its whole month's food from the depot.
function scene(men,{hex=line[2],stock=5e6,on=true,watch=true}={}){
 let w=on?rule(base):base;const s=w.state,keep=new Set(line);
 let left=men;const lots=s.roster.lots.map(l=>{if(l.place!=="group:"+north||l.status!=="ready")return l;const k=S.cohort(s,l.cohortId).kind,q=k==="ordinary"?Math.min(left,l.quantity):0;left-=q;return {...l,quantity:q}}).filter(l=>l.quantity>0);
 const groups=s.groups.filter(g=>g.id===host||g.id===other||watch&&g.id===north).map(g=>g.id===other?g:g.id===host?{...g,hex:line[5],stock:0}:{...g,hex,stock:0,light:true});
 const homes=s.sites.slice(0,1).map(d=>({...d,id:"store",owner:"Mordor",hex:line[0],stock,capacity:1e8,production:0,recruitCap:0,fort:0}));
 return {...s,sites:homes,groups,hexes:s.hexes.map(h=>keep.has(h.id)?{...h,owner:"Mordor"}:{...h,terrain:h.terrain,owner:"Elsewhere"}),roster:{...s.roster,lots}}}
const G=(s,id)=>s.groups.find(g=>g.id===id);
t("without the rule one man shuts the road; with it raiders don't, however many, and an army of 50 or more does",()=>{
 let a=scene(1,{on:false});assert.equal(S.trainSources(a,G(a,host)).length,0);
 for(const men of [1,49,300,1000]){a=scene(men);assert.equal(S.trainSources(a,G(a,host)).length,1)}
 const army=men=>{const s=scene(men);return {...s,groups:s.groups.map(g=>g.id===north?{...g,light:undefined}:g)}};
 a=army(49);assert.equal(S.trainSources(a,G(a,host)).length,1);a=army(50);assert.equal(S.trainSources(a,G(a,host)).length,0)});
const draw=(s,gap)=>{const x={...s,groups:s.groups.map(g=>({...g})),sites:s.sites.map(d=>({...d})),food:{...s.food},raids:{...s.raids,now:s.raids.now.slice()}},before=x.sites[0].stock,b=G(x,north)?.stock,lost0=x.food.discarded,had=x.raids.taken,g=G(x,host);
 const r=S.raidedDraw(x,g,gap,id=>x.sites.find(d=>d.id===id).stock,(id,n)=>{x.sites.find(d=>d.id===id).stock-=n});return {...r,after:x,out:before-x.sites[0].stock,taken:x.raids.taken-had,now:x.raids.now,booty:G(x,north).stock-b,spoilt:x.food.discarded-lost0}};
const need=300000;
t("49 men take nothing",()=>{const r=draw(scene(49),need);assert.equal(r.taken,0);assert.equal(r.got,need)});
t("100 raiders take 80,000 rations, eat from them, and the rest arrives",()=>{const r=draw(scene(100),need);assert.equal(r.taken,80000);assert.equal(r.out,r.got+r.lost+r.taken);assert.equal(r.booty+r.spoilt,r.taken);assert.ok(r.booty>0);assert.ok(r.got>need-80000&&r.got<need,String(r.got));assert.ok(Math.abs(r.got+r.raided-need)<=2);assert.ok(r.lost>0)});
t("more raiders take more, in proportion",()=>assert.equal(draw(scene(200),need).taken,160000));
t("raiders have no largest number; an army beside the road, with its wagons, doesn't raid",()=>{const s=scene(1000),x=draw(s,need);assert.ok(x.now[0].missed>0);
 assert.equal(draw({...s,groups:s.groups.map(g=>g.id===north?{...g,light:undefined}:g)},need).now.length,0)});
t("a band's month is spent once, however many trains come",()=>{const r=draw(draw(scene(100),need).after,need);assert.equal(r.taken,0);assert.equal(r.got,need)});
t("a train the band could take whole stays home, and counts against the band's month",()=>{const r=draw(scene(500),need);assert.equal(r.got,0);assert.equal(r.out,0);assert.equal(r.taken,0);assert.ok(r.now[0].stopped);const u=draw(r.after,need);assert.ok(u.taken>0&&u.got>0);assert.equal(u.taken+r.now[0].quantity,400000)});
t("as many guards near the band keep the trains safe, fewer do not",()=>{const s=scene(100),guard=n=>({...s,groups:s.groups.map(g=>g.id===other?{...g,hex:line[1]}:g),roster:{...s.roster,lots:(left=>s.roster.lots.map(l=>{if(l.place!=="group:"+other||l.status!=="ready")return l;const k=S.cohort(s,l.cohortId).kind,q=k==="ordinary"?Math.min(left,l.quantity):0;left-=q;return {...l,quantity:q}}).filter(l=>l.quantity>0))(n)}});
 assert.equal(draw(guard(100),need).taken,0);assert.equal(draw(guard(99),need).taken,80000)});
t("a band a day's march from the road still strikes; one further off does not",()=>{const at0=at.get(line[2]),off=k=>s0.hexes.find(h=>h.id===S.hexId(at0.q,at0.r+k));
 const near=scene(100,{hex:off(2).id}),far=scene(100,{hex:off(5).id});assert.equal(draw(near,need).taken,80000);assert.equal(draw(far,need).taken,0)});
// The whole order, on the real map: conservation of food is checked by the engine after every order.
const land=s0.hexes.find(h=>h.owner==="Northmen"&&open(h)&&!s0.groups.some(g=>g.hex===h.id)).id,home=s0.groups.find(g=>g.id===host).hex;
const put=(w,m)=>({...w,state:{...w.state,groups:w.state.groups.map(g=>m[g.id]?{...g,hex:m[g.id]}:g)}});
t("the setting is off until ordered, and can be taken back",()=>{assert.equal(base.state.raids,undefined);assert.deepEqual([rule(base).state.raids.floor,rule(base).state.raids.perMan],[50,800]);assert.equal(rule(rule(base),false).state.raids,undefined);assert.throws(()=>o(base,{kind:"supply-raids",policy:"supply-raids-2026-12-30",enabled:true,floor:0,perMan:800}))});
t("a full force still takes and burns a depot, and a month ends with the rule on",()=>{const w=put(o(put(rule(base),{[host]:land}),{kind:"depot",group:host,site:"fwd",capacity:10000,stock:5000}),{[host]:home,[north]:land});
 assert.equal(o(w,{kind:"burn-depot",group:north,site:"fwd"}).state.sites.find(d=>d.id==="fwd").stock,0);assert.equal(o(w,{kind:"capture-site",group:north,site:"fwd"}).state.sites.find(d=>d.id==="fwd").owner,"Northmen");
 assert.ok(Array.isArray(o(rule(base),{kind:"end-month"}).state.raids.last))});
t("49 can't, whatever the depot holds",()=>{const s=scene(49),g=G(s,north);assert.equal(S.inForce(s,g),false);assert.equal(S.inForce(scene(50),G(scene(50),north)),true)});
// Raiders who live off the people around them: 300 fit Mordor or Eregion soldiers without food on somebody's land, far from any depot of theirs.
const Dip=E.module("./diplomacy.cjs"),off0={kind:"supply-raids",policy:"supply-raids-2026-12-30",enabled:true,floor:50,perMan:800};
const living=(who,owner,light=true,men=300)=>{let w=o(base,off0);const s=w.state,g=s.groups.filter(g=>g.owner===who).sort((a,b)=>S.raiders(s,b)-S.raiders(s,a))[0],sites=s.sites.filter(d=>d.owner===owner&&d.stock>1e5),
 hex=s.hexes.filter(h=>h.owner===owner&&open(h)&&!s.groups.some(x=>x.hex===h.id)).sort((a,b)=>Math.min(...sites.map(d=>S.dist(at.get(d.hex),a)))-Math.min(...sites.map(d=>S.dist(at.get(d.hex),b))))[0].id;
 let left=men;const moves=s.roster.lots.filter(l=>l.place==="group:"+g.id&&l.status==="ready"&&S.cohort(s,l.cohortId).kind==="ordinary").map(l=>{const q=Math.min(left,l.quantity);left-=q;return {lotId:l.id,quantity:q}}).filter(m=>m.quantity);
 w=o(w,{kind:"split",group:g.id,newGroup:"foragers",capacity:17*men,stock:0,moves,...(light?{light:true}:{})});return {...w,state:{...w.state,groups:w.state.groups.map(x=>x.id==="foragers"?{...x,hex}:x)}}};
const month=w=>{const r=o({...w,state:{...w.state,trains:{...w.state.trains,rangeKm:0,haulage:undefined}}},{kind:"end-month"}).state;return {s:r,g:r.groups.find(g=>g.id==="foragers"),robbed:r.events.at(-1).robbed??null}};
const free=base.state.factions.find(f=>Dip.camp(f)!=="evil"&&!["Mordor","Eregion"].includes(f)&&["Mordor","Eregion"].every(x=>Dip.political(base.state,x,f)==="neutral")&&base.state.sites.some(d=>d.owner===f&&d.stock>1e5));
t("an army doesn't live off the land: without food it goes hungry",()=>{const r=month(living("Mordor",free,false));assert.ok(r.g.lastSupply.deficit>0);assert.equal(r.robbed,null)});
t("Sauron's raiders live off a people that takes no side, which thinks less of them for it",()=>{const w=living("Mordor",free),r=month(w);assert.equal(r.g.lastSupply.deficit,0);assert.equal(r.g.stock,5100);assert.equal(r.s.raids.eaten,14100);
 assert.deepEqual(r.robbed,[{by:"Mordor",of:free,war:false}]);assert.equal(Dip.view(r.s).attitude("Mordor",free),Math.max(-2,Dip.view(w.state).attitude("Mordor",free)-1))});
t("raiders of the good side do so only on an enemy's land",()=>{assert.ok(month(living("Eregion",free)).g.lastSupply.deficit>0);const r=month(living("Eregion","Mordor"));assert.equal(r.g.lastSupply.deficit,0);assert.equal(r.robbed[0].war,true)});
t("a scouting party of 20 finds enough without anyone's stores, and robs nobody",()=>{const r=month(living("Eregion",free,true,20));assert.equal(r.g.lastSupply.deficit,0);assert.equal(r.robbed,null)});
t("only raiders go without wagons, and joined to an army they are part of it",()=>{const w=living("Mordor",free),g=w.state.groups.find(g=>g.id==="foragers");assert.equal(g.light,true);
 const by=w.state.groups.find(g=>g.id===host),x=o(put(w,{foragers:by.hex}),{kind:"merge",group:"foragers",into:host});assert.equal(x.state.groups.find(g=>g.id===host).light,undefined);
 const y=o(put(w,{foragers:by.hex}),{kind:"merge",group:host,into:"foragers"});assert.equal(y.state.groups.find(g=>g.id==="foragers").light,undefined)});
t("a band that has marched hungry fills its bags and no more, so the month ends",()=>{const w=living("Mordor",free),r=month({...w,state:{...w.state,groups:w.state.groups.map(g=>g.id==="foragers"?{...g,shortage:900}:g)}});assert.equal(r.g.stock,5100);assert.equal(r.s.raids.eaten,14100)});
t("fewer than 50 before an undefended enemy fortress don't hold up the month, 50 do",()=>{const at0=n=>{const w=living("Mordor","Eregion",true,n),s=w.state,d=s.sites.find(d=>S.relation(s,"Mordor",d.owner)==="hostile"&&!s.groups.some(g=>g.hex===d.hex)&&!s.roster.lots.some(l=>l.place==="site:"+d.id));
 return {...w,state:{...s,sites:s.sites.map(x=>x===d?{...x,fort:1}:x),groups:s.groups.map(g=>g.id==="foragers"?{...g,hex:d.hex}:g)}}};
 const reason=n=>{try{month(at0(n));return ""}catch(e){return e.message}};assert.doesNotMatch(reason(49),/before month end/);assert.match(reason(50),/before month end/)});
t("a campaign with raids and robbed peoples saves and opens again",()=>{const w=o(o(base,off0),{kind:"end-month"});assert.equal(E.save(E.resume(E.save(w))),E.save(w))});
t("food kept for a fortress's garrison stays there, raiders or not",()=>{const s0=scene(100,{watch:false,stock:3e6}),s={...s0,garrisonFood:true,sites:s0.sites.map(d=>({...d,fort:2,capacity:1e7})),groups:s0.groups.map(g=>g.id===other?{...g,hex:line[0]}:g)};
 const take=(f)=>{const x={...s,food:{...s.food},raids:{...s.raids,now:[]},groups:s.groups.map(g=>({...g}))};let left=x.sites[0].stock;const r=f(x,x.groups.find(g=>g.id===host),1e9,()=>left,(id,n)=>{left-=n});return [r.got,left]};
 assert.equal(S.garrisonFood(s,s.sites[0]),2.5e6);assert.deepEqual(take(S.raidedDraw),take(S.trainDraw));assert.equal(take(S.raidedDraw)[1],2.5e6)});
t("a new campaign on the page has raids on, with the numbers the setting uses",()=>{const f=x=>fs.readFileSync(path.join(__dirname,x),"utf8");
 assert.ok(f("strategic_ui.js").includes('kind:"supply-raids",policy:"supply-raids-2026-12-30",enabled:true,floor:50,perMan:400'));assert.ok(f("strategic_orders.js").includes('e.policy="supply-raids-2026-12-30";e.enabled=quantity("enabled")===1;if(e.enabled){e.floor=50;e.perMan=400}'))});
console.log(n+" supply raid checks passed");
