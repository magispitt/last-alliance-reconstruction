"use strict";
// Late in a long war a faction still finds something to do: these are the reasons a test war fell silent after ten months.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js","campaign_play.js","suggest.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,C=root.EVSCommand,L=root.EVSLogistics,G=root.EVSSuggest,S=E.context().S,R=E.module("./reconnaissance.cjs");
let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const names={army:id=>id,place:h=>h},cp=x=>JSON.parse(JSON.stringify(x));
const opening=E.order(L.configure(G.hand(E.open("p02f-v4"),"Mordor",true),{enabled:true,build:true}),{kind:"supply-trains",policy:"supply-trains-2026-12-20",rangeKm:100,lossPermillePer100km:100,haulage:true,enemyLand:true,evidence:"later-years regression"});
let base=opening;const monthEnd=w=>E.order(w,{kind:"end-month",reason:"later-years regression"});for(let i=0;i<5;i++)base=monthEnd(base);
const town="76,19",force=base.state.groups.filter(g=>g.owner==="Mordor").slice(2,9).map(g=>g.id),lindon="p02b-home-20-001",eregion=base.state.groups.filter(g=>g.owner==="Eregion").map(g=>g.id);
// Ost-in-Edhil has fallen: Mordor's armies stand in it, and the garrison is gone.
const won={...base,state:{...base.state,sites:base.state.sites.map(d=>d.hex===town?{...d,owner:"Mordor",production:0}:d),hexes:base.state.hexes.map(h=>h.id===town?{...h,owner:"Mordor"}:h),groups:base.state.groups.map(g=>force.includes(g.id)?{...g,hex:town}:eregion.includes(g.id)?{...g,hex:"30,26"}:g)}};
const seen=(w,id,hex,size,days=3)=>{const recon=cp(w.recon??R.blank(w.state)),now=w.state.turn*30;recon.cursor=now;(recon.intel.Mordor??={})[id]={level:1,label:"Contact",abs:now-days,turn:w.state.turn,day:0,owner:w.state.groups.find(g=>g.id===id).owner,by:"x",distance:1,where:{hex},size};return {...w,recon}};
const march=w=>G.list(w,names).find(x=>x.faction==="Mordor"&&x.kind==="offensive"),front=x=>!!x&&x.ids.every(id=>force.includes(id));
const pick=(w,f,k)=>G.list(w.command?.advice?.factions.includes(f)?w:G.hand(w,f,true),names).filter(x=>x.faction===f&&(!k||x.kind===k)),people=(w,id,hex)=>({...w,state:{...w.state,groups:w.state.groups.map(g=>[id].flat().includes(g.id)?{...g,hex}:g)}});
// Troops gathering, a supply road or a march: the faction goes over to the attack.
const advances=w=>pick(w,"Mordor").some(x=>["gather","road","offensive"].includes(x.kind));
t("an outpost taken in the war and past saving does not keep everyone else at home",()=>{
 // Mordor holds it with one weak army; a far stronger enemy stands beside it.
 // Here the outpost is Khazad-dûm, so that Ost-in-Edhil is still a goal the food reaches.
 const mine="92,10",few=people({...opening,state:{...opening.state,sites:opening.state.sites.map(d=>d.hex===mine?{...d,owner:"Mordor",production:0}:d),hexes:opening.state.hexes.map(h=>h.id===mine?{...h,owner:"Mordor"}:h)}},opening.state.groups.filter(g=>g.hex===mine).map(g=>g.id),"30,26"),guard=opening.state.groups.filter(g=>g.owner==="Mordor"&&g.hex==="126,13").at(-1).id,w=seen(people(few,guard,mine),lindon,"91,11","more than 36,000");
 assert.ok(!pick(w,"Mordor","defend").length);assert.ok(advances(w));
 // The same threat to a town that was Mordor's from the start still holds the others back.
 const home=base.state.sites.find(d=>d.id==="home-27").hex,all=base.state.groups.filter(g=>g.owner==="Mordor").map(g=>g.id),bare=seen(people(base,all,"151,4"),lindon,home,"more than 36,000");assert.ok(!advances(bare))});
t("an attack that can go no further turns round to defend a town of its own",()=>{
 const spot="80,17",away=people(won,force,spot),stand=C.add(away,{name:"March",kind:"attack",ids:force,target:{type:"hex",id:"81,11"},radius:0,autoLoad:true,suggested:true}),old={...stand,command:{...stand.command,operations:stand.command.operations.map(o=>({...o,createdTurn:1}))}},w=seen(old,lindon,"75,20","3,001-12,000");
 const x=pick(w,"Mordor").find(x=>["defend","attack"].includes(x.kind));assert.ok([town,"75,20"].includes(x?.to));assert.ok(x.ids.some(id=>force.includes(id)));
 const fresh={...old,command:{...old.command,operations:old.command.operations.map(o=>({...o,createdTurn:5}))}};assert.ok(!pick(seen(fresh,lindon,"75,20","3,001-12,000"),"Mordor").some(x=>x.ids.some(id=>force.includes(id))))});
t("a small realm goes for a town it lost, though not for the enemy's own land",()=>{
 // Ost-in-Edhil is Mordor's and empty; Eregion's armies are at its other town.
 const muster=base.state.sites.find(d=>d.owner==="Eregion"&&d.hex!==town&&d.production>0).hex,w=people(people(won,force,"151,4"),eregion,muster),x=pick(w,"Eregion","offensive")[0];assert.equal(x?.to,town);
 assert.ok(pick(people(base,force,"151,4"),"Eregion","offensive").every(x=>base.state.sites.find(d=>d.hex===x.to).owner!=="Mordor"))});
t("armies left in open country with nothing to do go back to a settlement",()=>{
 const id=base.state.groups.find(g=>g.owner==="Lindon").id,spot="74,24",owner=base.state.hexes.find(h=>h.id===spot).owner,w=E.order(people(base,id,spot),{kind:"permission",actor:"Lindon",owner,transit:true,supply:true,evidence:"later-years regression",reason:"later-years regression"}),x=pick(w,"Lindon","return").find(x=>x.ids.includes(id));assert.ok(x,"no suggestion");assert.ok(base.state.sites.some(d=>d.hex===x.to&&["Lindon","Eregion"].includes(d.owner)));assert.match(x.why,/nothing left to do/)});
// A battle as the campaign's own record has it: who fought, and what each side had left.
const fought=(w,at,day,us,them,left=1,won=0)=>{const row=([owner,q],side)=>({stockId:JSON.stringify([owner,"x","AHI"]),domain:"personnel",quantity:q,side}),rows=[row(us,0),row(them,1)],turn=w.state.turn,reason="later-years regression";
 return {...w,state:{...w.state,events:[...w.state.events,{id:"past-battle",kind:"battle",turn,reason,request:{reservation:{id:"past",day,location:at,commitments:rows.map(({stockId,quantity,side})=>({stockId,quantity,side}))}}},{id:"past-settle",kind:"settle",turn,reason,battleId:"past",settlement:{battleId:"past",day,location:at,scopes:[{id:"main",fieldPossession:won}],stocks:rows.map(r=>({...r,counts:{ready:r.side?Math.round(r.quantity*left):r.quantity}}))}}]}}};
t("those who fought about a goal are reckoned with again, and the force gathers first",()=>{
 const day=base.state.turn*30,plan=w=>pick(w,"Mordor").find(x=>x.kind==="gather"),first=plan(base);assert.ok(first);const goal=first.key.split(":")[1],w=fought(base,goal,day-90,["Mordor",20000],["Lindon",10000]),x=plan(w);
 assert.equal(x?.key,first.key);assert.match(x.why,/10,000 men fought the last battle there/);assert.ok(!/fought/.test(first.why));
 const home=base.state.sites.find(d=>d.hex===x.to);assert.equal(home.owner,"Mordor");assert.ok(x.ids.every(id=>base.state.groups.find(g=>g.id===id).hex!==x.to));
 // Nobody sets out before they are together.
 assert.ok(!pick(G.approve(w,x,names).next,"Mordor","offensive").length);
 // Too many defenders for everyone together: not that goal.
 assert.ok(!pick(fought(base,goal,day-90,["Mordor",20000],["Lindon",60000]),"Mordor").some(x=>x.key.includes(goal)));
 // Another people's battle is not known, and an old one is forgotten.
 assert.equal(plan(fought(base,goal,day-90,["Khand",20000],["Lindon",60000]))?.why,first.why);assert.equal(plan(fought(base,goal,day-1000,["Mordor",20000],["Lindon",60000]))?.why,first.why)});
t("after a victory at an enemy town the army takes it, and does not run from the beaten enemy next door",()=>{
 // The garrison of Ost-in-Edhil has been beaten and stands close by; reports from before the battle still show it large.
 const open={...base,state:{...base.state,permissions:[...base.state.permissions.filter(p=>p.actor!=="Mordor"),...[...new Set(base.state.hexes.map(h=>h.owner).filter(o=>o&&o!=="Mordor"))].map(owner=>({...base.state.permissions[0],actor:"Mordor",owner,transit:true,supply:true}))]}};
 const there=people(people(open,base.state.groups.filter(g=>g.hex===town).map(g=>g.id),"30,26"),force.slice(0,2),town),w=seen(there,lindon,"77,18","more than 36,000",0),now=base.state.turn*30;
 assert.ok(pick(w,"Mordor","withdraw").some(x=>x.ids.includes(force[0])),"without a battle it falls back");
 const x=pick(fought(w,town,now,["Mordor",20000],["Lindon",40000],.02),"Mordor").find(x=>x.ids.includes(force[0]));assert.equal(x?.kind,"take");assert.match(x.title,/^(Besiege|Take) /)});
t("a force that would go hungry on the way is not sent, even where one army would get through",()=>{
 const w=people(won,force,"126,13");assert.ok(!pick(w,"Mordor","offensive").some(x=>x.to==="92,10"&&x.ids.length>1))});
t("a long record of finished orders does not stop new ones, and no number is used twice",()=>{
 const id=force[0],give=w=>C.add(w,{name:"March",kind:"reinforce",ids:[id],target:{type:"hex",id:"80,17"},radius:0,finiteMarch:true,suggested:true}),now={...opening,state:{...opening.state,turn:20}},first=give(opening),done=first.command.operations[0];
 const past=k=>({...done,id:"op-"+(k+1),paused:true,createdTurn:k<400?0:15}),list=[{...done,members:[{id:force[1],owner:"Mordor"}]},{...past(1),name:"Last stand: home-18"},...Array.from({length:498},(_,k)=>past(k+2))];
 const w=give({...now,command:{...first.command,operations:list}}),ops=C.data(w).operations;
 assert.ok(ops.length<=401);for(const keep of ["op-1","op-2","op-500"])assert.ok(ops.some(o=>o.id===keep),keep);assert.ok(!ops.some(o=>o.id==="op-3"));
 assert.equal(ops.at(-1).id,"op-501");assert.equal(ops.at(-1).members[0].id,id);assert.equal(w.state,now.state)});
console.log(n+" later-years checks passed");
