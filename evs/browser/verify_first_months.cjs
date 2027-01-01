"use strict";
// The first months of the 3429 start as a new player meets them: a side is played and the others give their own orders.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","diplomacy_ui.js","campaign_command.js","logistics.js","campaign_play.js","suggest_diplomacy.js","suggest.js","report_text.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,P=root.EVSPlay,L=root.EVSLogistics,G=root.EVSSuggest,M=root.EVSMapModel;
let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const start=E.order(L.configure(E.open("la3429-v1"),{enabled:true,build:true}),{kind:"supply-trains",policy:"supply-trains-2026-12-20",rangeKm:100,lossPermillePer100km:100,haulage:true,enemyLand:true,evidence:"first months"}),S=E.context().S,model=M.make(start,S);
for(const [side,foe] of [["Gondor","Mordor"],["Mordor","Gondor"]])t("playing "+side+", "+foe+"'s armies along the border stop March once, and again only for a far larger one",()=>{
 let w=G.hand(start,G.offered(start).filter(f=>f!==side),true);w=G.approveAll(w,{army:model.armyName,place:model.placeName}).next;
 const on=new Set(G.handed(w)),R=E.module("./reconnaissance.cjs"),largest=x=>Math.max(0,...R.reports(x,side).filter(q=>q.owner===foe).map(R.sizeOf)),stops=[];
 for(let i=0;i<12&&w.state.turn===start.state.turn;i++){const was=largest(w),r=P.run(w,{idleMonth:true,allowShort:true,maxMonths:1,others:f=>on.has(f)});w=r.next;if(r.event.kind==="contact")break;if(r.event.kind==="spotted"&&!r.months)stops.push([was,largest(w)])}
 assert.ok(stops.length>=1,"the first sighting stops the month");for(const [was,now] of stops.slice(1))assert.ok(now>was*1.5,"stopped for "+now+" after "+was);
 assert.ok(R.reports(w,side).filter(q=>q.owner===foe).length>stops.length,"the others are still reported")});
t("in the page, enemies seen in their own land stop nothing unless they are near one of your towns or armies",()=>{
 const side="Gondor",w=G.hand(start,G.offered(start).filter(f=>f!==side),true),on=new Set(G.handed(w)),dist=root.EVSCommand.distance;
 const spots=ignoreHome=>{let x=w;const out=[];for(let i=0;i<8&&x.state.turn<start.state.turn+2;i++){const r=P.run(x,{idleMonth:true,allowShort:true,maxMonths:1,others:f=>on.has(f),ignoreHome}),was=x;x=r.next;if(r.event.kind==="contact")break;if(r.event.kind==="spotted")out.push(P.spotted(was,x).filter(y=>y.observer===side&&y.hostile&&y.first).map(y=>x.state.groups.find(g=>g.id===y.target)))}return {x,out}};
 const all=spots(false),less=spots(true);assert.ok(less.out.length<=all.out.length);assert.ok(all.out.length);
 const near=(s,g)=>s.hexes.find(h=>h.id===g.hex).owner!==g.owner||[...s.sites,...s.groups].some(y=>y.owner===side&&dist(y.hex,g.hex)<=4);
 for(const gs of less.out)assert.ok(gs.some(g=>near(less.x.state,g)),gs.map(g=>g.id+" "+g.hex).join())
 // One known to be at home is told of once it comes out.
 const id="p02c-128,19-1",at=(x,hex)=>({...x,state:{...x.state,groups:x.state.groups.map(g=>g.id===id?{...g,hex}:g)}}),land=start.state.hexes.filter(h=>h.owner==="Mordor"&&![...start.state.sites,...start.state.groups].some(y=>y.owner===side&&dist(y.hex,h.id)<=4)).sort((a,b)=>dist(a.id,"125,22")-dist(b.id,"125,22"))[0].id;
 assert.equal(P.atHome(at(start,land),{target:id,observer:side}),true);assert.equal(P.atHome(at(start,"125,22"),{target:id,observer:side}),false)});
t("a place without a name of its own is told by its place, not by its number in the files",()=>{
 const d=start.state.sites.find(d=>d.owner==="Harondor Men"),r={next:start,months:1,monthly:[],event:{kind:"townless",text:"Harondor holds no town and has no ally; its armies try to retake "+d.id+", whatever the odds."},to:"May S.A. 3429"};
 assert.match(d.id,/^la-/);assert.match(root.EVSReport.run(start,r,model),/try to retake Harondor depot 121,46, whatever the odds/)});
t("while the force gathers at Minas Ithil, none of it goes over the border after a small enemy, but one who comes to the town is met",()=>{
 const names={army:model.armyName,place:model.placeName},gather=G.list(G.hand(start,["Gondor"],true),names).find(x=>x.kind==="gather"),chases=x=>G.list(x,names).filter(r=>r.faction==="Gondor"&&r.kind==="attack");assert.ok(gather?.ids.length>=5,"the force comes together first");
 const w=P.run(G.approveAll(G.hand(start,["Gondor"],true),names).next,{idleMonth:true,allowShort:true,maxMonths:1}).next,id="p02c-128,19-1",seen=w.recon.intel.Gondor[id];assert.ok(seen,"Mordor's small army over the border has been seen");
 assert.deepEqual(chases(w).map(x=>x.title),[]);
 // The same small army beside the town itself.
 const at="125,22",owner=w.state.hexes.find(h=>h.id===at).owner,near={...w,state:{...w.state,groups:w.state.groups.map(g=>g.id===id?{...g,hex:at}:g)},recon:{...w.recon,intel:{...w.recon.intel,Gondor:{[id]:{...seen,where:{near:at,within:0,estimate:at}}}}}};assert.equal(owner,"Gondor");
 assert.equal(chases(near).length,1,"an enemy beside the town is attacked")});
t("armies left standing in a fortress that has changed hands besiege it, also after an order to go there was dropped",()=>{
 const names={army:id=>id,place:h=>h},s=start.state,fort=s.sites.find(d=>d.id==="angrenost"),ids=s.groups.filter(g=>g.owner==="Rhûn").slice(0,3).map(g=>g.id),away=s.sites.find(d=>d.owner==="Gondor"&&d.hex!==fort.hex).hex;
 let w=E.order(start,{kind:"relation",a:"Rhûn",b:"Gondor",relation:"hostile",evidence:"first months"});w={...w,state:{...w.state,groups:w.state.groups.map(g=>ids.includes(g.id)?{...g,hex:fort.hex}:g.hex===fort.hex?{...g,hex:away}:g)}};
 w=root.EVSCommand.setAdvice(G.hand(w,["Rhûn"],true),a=>{a.skipped=[...a.skipped,{key:P.droppedKey("Rhûn",fort.hex),turn:0,until:2}]});const month=w=>P.run(w,{idleMonth:true,allowShort:true,maxMonths:1,others:()=>true}),stuck=month(w);assert.equal(stuck.event.walls,true);
 const siege=G.list(stuck.next,names).find(x=>x.kind==="take");assert.ok(siege,"the siege is suggested");const on=month(G.approve(stuck.next,siege,names).next);assert.ok(!on.event.walls,on.event.text)});
t("Mordor goes for Gondor next door, though Gondor's land is far richer and an ally of Mordor fights only Arnor",()=>{
 const names={army:model.armyName,place:h=>h},rel=(w,a,b,relation="hostile")=>E.order(w,{kind:"relation",a,b,relation,evidence:"first months"}),open=rel(E.order(L.configure(E.open(E.module("./starts.cjs").STARTS[1].openings[0].id),{enabled:true,build:true}),{kind:"supply-trains",policy:"supply-trains-2026-12-20",rangeKm:100,lossPermillePer100km:100,haulage:true,enemyLand:true,evidence:"first months"}),"Umbar","Arnor");
 const goal=w=>G.list(G.hand(w,["Mordor"],true),names).find(x=>x.kind==="gather"),of=(w,x)=>w.state.sites.find(d=>d.hex===x.goal)?.owner;
 assert.equal(of(open,goal(open)),"Gondor");assert.equal(goal(open).goal,"126,21");assert.equal(G.sharedAim(open,"Mordor",names),null,"the shared war against Arnor waits");
 // Once an ally fights Gondor too, both aim there.
 const both=rel(open,"Rhûn","Gondor");assert.equal(both.state.sites.find(d=>d.hex===G.sharedAim(both,"Mordor",names).hex).owner,"Gondor")});
t("Mordor's armies near Gondor do not go back east to meet an ally whose force gathers far behind them",()=>{
 const names={army:model.armyName,place:h=>h},s=start.state,ids=s.groups.filter(g=>g.owner==="Rhûn").slice(0,6).map(g=>g.id),camp="151,4",goal="126,21";
 let w=E.order(start,{kind:"relation",a:"Rhûn",b:"Gondor",relation:"hostile",evidence:"first months"});w={...w,state:{...w.state,groups:w.state.groups.map(g=>ids.includes(g.id)?{...g,hex:"156,-4"}:g)}};
 w=root.EVSCommand.add(w,{name:"Gather for "+goal+" at "+camp,kind:"reinforce",ids,target:{type:"hex",id:camp},radius:0,autoLoad:true});
 const x=G.list(G.hand(w,["Mordor"],true),names).find(x=>x.kind==="gather"&&x.to===camp);const far=id=>root.EVSCommand.distance(s.groups.find(g=>g.id===id).hex,goal);assert.ok(x.ids.length,"those who stand in the east join it");for(const id of x.ids)assert.ok(far(id)>=root.EVSCommand.distance(camp,goal)-8,id)});
console.log("PASS first months of 3429: "+n+" checks");
