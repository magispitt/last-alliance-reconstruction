"use strict";
const fs=require("node:fs"),path=require("node:path");
const names=["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js","campaign_play.js"];
function verify(files){
 const root={};for(const name of names)new Function("globalThis",files[name])(root);
 const E=root.EVS,C=root.EVSCommand,L=root.EVSLogistics,P=root.EVSPlay,{S,ledger,C:Player}=E.context(),checks=[];
 function check(name,ok){if(!ok)throw Error(name);checks.push(name);console.log("PASS "+name)}
 const fails=f=>{try{f();return false}catch{return true}},base=E.open(),before=E.serialize(base),groups=base.state.groups;
 const g=groups.find(g=>g.id==="army-home-35");
 check("Scopes include an individual army and planning coalitions",P.scopes(base).some(a=>a[0]==="army:"+g.id)&&P.scopes(base).some(a=>a[0].startsWith("coalition:")));
 check("Faction control cannot draft referee automation",fails(()=>P.draft({...base,actor:g.owner},{scope:"army:"+g.id,ids:[g.id],target:g.hex,radius:0})));
 check("Out-of-scope orders rejected",fails(()=>P.draft(base,{scope:"army:"+g.id,ids:[groups.find(a=>a.id!==g.id).id],target:g.hex,radius:0})));
 const same=P.draft(base,{scope:"army:"+g.id,ids:[g.id],target:g.hex,radius:0});
 check("Quick objective enables explicit safe supply controls",same.next.logistics.enabled&&same.next.logistics.build&&same.next.logistics.holdDeficit&&same.next.logistics.infrastructureFirst&&same.next.logistics.stagger&&same.next.logistics.fairRations);
 check("Automatic objective is metadata only and preview leaves opening untouched",same.next.state===base.state&&E.serialize(base)===before&&same.next.command.operations[0].autoNetwork);
 check("No rights or changes to historic inputs are implied",same.next.state.permissions===base.state.permissions&&same.next.state.roster===base.state.roster&&same.next.state.rules===base.state.rules);
 check("Quick objective removes assigned army from available scopes",!P.eligible(same.next,"army:"+g.id).length);
 check("Position summary identifies arrived formation",P.status(same.next,same.next.command.operations[0]).arrived===1);
 check("Quick plan retains valid saved metadata and exact authoritative replay",E.serialize(E.resume(E.serialize(same.next)))===E.serialize(same.next));
 const invalid=P.draft(base,{scope:"army:"+g.id,ids:[g.id],target:"98,-29",radius:0});
 check("Unapproved neutral corridor cannot silently grant rights or fabricate food",invalid.next.state===base.state&&invalid.issue&&!(invalid.next.logistics.networks??[]).length);
 const stalled=P.advance(invalid.next,{passes:1});
 check("Failed network survey is an actionable hold without a paid month",stalled.stop&&!stalled.advanced&&stalled.next.state.turn===base.state.turn&&stalled.issues.length>0);
 // A synthetic local contact, using conserved actual source cohorts and no
 // modification to historical opening data, proves the immediate stop.
 const opts={assumption:"Disposable v78 contact test",calendarStart:{year:1693,month:3},factions:["Eregion","Mordor"],roster:{baseline:"inactive",assumption:"Explicit synthetic muster",day:0},hexes:[{id:"0,0",q:0,r:0,terrain:"open",owner:"Eregion"},{id:"1,0",q:1,r:0,terrain:"open",owner:"Mordor"},{id:"0,1",q:0,r:1,terrain:"open",owner:"Eregion"}],sites:[{id:"west",hex:"0,0",owner:"Eregion",stock:400000,capacity:400000,production:100000,recruitCap:6000,fort:0},{id:"east",hex:"1,0",owner:"Mordor",stock:200000,capacity:200000,production:100000,recruitCap:3000,fort:0}],relations:[{a:"Eregion",b:"Mordor",kind:"hostile"}]};
 let bw=Player.create(S.create(ledger,opts));const go=(kind,x={})=>{bw=E.order(bw,{kind,reason:"Disposable v78 diagnostic",...x})};
 for(const [f,profile,code,site,group,quantity] of [["Eregion","he","VHI","west","elves",1200],["Mordor","mor","AHI","east","orcs",1600],["Eregion","he","VHI","west","other",200]]){
  const c=bw.state.roster.cohorts.find(c=>c.faction===f&&c.profile===profile&&c.code===code&&c.kind==="ordinary"&&!c.roleStockId),lot=()=>bw.state.roster.lots.find(l=>l.cohortId===c.id&&l.status==="inactive"&&!l.place);
  go("deploy",{site,evidence:"synthetic",moves:[{lotId:lot().id,quantity}]});go("recruit",{site,evidence:"synthetic",moves:[{lotId:bw.state.roster.lots.find(l=>l.cohortId===c.id&&l.place==="site:"+site&&l.status==="inactive").id,quantity}]});go("form",{site,group,capacity:100000,stock:100000,moves:[{lotId:bw.state.roster.lots.find(l=>l.cohortId===c.id&&l.place==="site:"+site&&l.status==="ready").id,quantity}]});
 }
 go("seal");const local=bw;
 const neutral=E.order(local,{kind:"relation",a:"Eregion",b:"Mordor",relation:"neutral",evidence:"Disposable neutral attack regression"});
 const blocked=P.draft(neutral,{scope:"army:elves",ids:["elves"],target:"1,0",radius:0,kind:"attack"}),blockedAdvance=P.advance(blocked.next);
 check("Attack needing explicit diplomatic decision cannot silently consume a month",blockedAdvance.stop&&!blockedAdvance.advanced&&blockedAdvance.issues.some(i=>i.includes("Attack requires an explicit hostile relationship"))&&!S.contacts(blockedAdvance.next.state).length);
 const network=P.draft(local,{scope:"army:elves",ids:["elves"],target:"0,1",radius:0});
 check("Quick concentration automatically schedules a complete legal network",!network.issue&&network.next.logistics.networks?.length===1&&network.next.logistics.projects?.some(j=>j.group==="other"));
 let supplied=network.next,paidMonths=0;for(let k=0;k<10;k++){const result=P.advance(supplied);if(result.stop&&!result.spotted?.length)throw Error("Quick network: "+result.stopReason+" "+result.issues.join("; "));supplied=result.next;if(result.advanced)paidMonths++;if(supplied.state.groups.find(g=>g.id==="elves").hex==="0,1")break;}
 check("Actual construction, delivery and movement complete without manual freight",paidMonths>0&&supplied.state.groups.find(g=>g.id==="elves").hex==="0,1"&&supplied.state.sites.some(d=>d.hex==="0,1")&&supplied.state.events.some(e=>e.kind==="freight"));
 check("Quick deployed campaign remains valid and fully ration-paid",S.validate(supplied.state)&&supplied.state.groups.every(g=>g.lastSupply?.deficit===0));
 bw=C.add(bw,{name:"First contact",kind:"attack",ids:["elves"],target:{type:"hex",id:"1,0"},radius:0,autoLoad:false});
 bw=C.add(bw,{name:"Second army",kind:"assemble",ids:["other"],target:{type:"hex",id:"0,1"},radius:0,autoLoad:false});
 // M3 R5: the two armies start within scouting range; the first advance freezes on the day-0 sighting.
 {const z=P.advance(bw,{passes:3});if(z.spotted?.length&&!z.contact)bw=z.next}
 const prior=E.serialize(bw),r=P.advance(bw,{passes:3});
 check("Automatic advance stops at first actual hostile contact",r.contact?.hex==="1,0"&&r.stop&&!r.advanced&&r.next.state.turn===bw.state.turn);
 check("No further army march or month order follows contact",r.next.state.groups.find(g=>g.id==="other").hex==="0,0"&&r.next.state.events.at(-1).kind==="march"&&r.commands===1);
 check("Contact preview leaves original state unchanged",E.serialize(bw)===prior);
 const again=P.advance(r.next);check("Existing unresolved contact blocks all automated changes",again.next===r.next&&again.commands===0&&!again.advanced);
 check("Actual contact state validates and conserves food",S.validate(r.next.state)&&r.next.state.sites.reduce((n,d)=>n+d.stock,0)+r.next.state.groups.reduce((n,g)=>n+g.stock,0)===r.next.state.food.initial+r.next.state.food.produced-r.next.state.food.consumed-r.next.state.food.discarded);
 const movement=C.add(local,{name:"Safe reposition",kind:"assemble",ids:["other"],target:{type:"hex",id:"0,1"},radius:0,autoLoad:false}),eta=P.status(movement,movement.command.operations[0],{routes:true});
 check("ETA is based on an actual route and movement limit",eta.eta===1&&eta.rows[0].earliestMonths===1);
 const first=P.advance(movement);check("P11: neighbours first spotted at the start of the month pause it at march day 0 before anyone moves",first.spotted?.length&&first.spottedDay===0&&!first.advanced&&first.next.state.groups.find(g=>g.id==="other").hex==="0,0");
 let paid=P.advance(first.next);for(let k=0;k<5&&paid.spotted?.length;k++)paid=P.advance(paid.next); // carry on after each sighting
 check("Without contact a real paid month advances",paid.advanced&&!paid.stop&&paid.next.state.turn===movement.state.turn+1&&paid.next.state.events.at(-1).kind==="end-month");
 check("No contact mode preserves existing advanced operation behavior",!L.run(bw).contact);
 return {version:E.version,checks};
}
module.exports=verify;
if(require.main===module)console.log(JSON.stringify(verify(Object.fromEntries(names.map(n=>[n,fs.readFileSync(path.join(__dirname,n),"utf8")]))),null,2));
