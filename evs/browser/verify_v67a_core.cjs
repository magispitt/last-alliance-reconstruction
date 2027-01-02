"use strict";
// Actual offline engine, disposable workspace. No network or UI/browser dependencies.
async function verify(files,opening,onCheck=()=>{}){
 const root={},names=["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js"];
 for(let n of names)new Function("globalThis",files[n])(root);
 const E=root.EVS,C=root.EVSCommand,S=E.context().S,base=opening?JSON.parse(opening):E.open(),checks=[],ok=(name,passed)=>{if(!passed)throw Error(name);checks.push(name);onCheck(name)},same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const add=(w,kind,ids,target="76,19",radius=0)=>C.add(w,{name:"Test "+kind,kind,ids,target:{type:"hex",id:target},radius,autoLoad:true,recruits:100});
 const loc=(w,id)=>w.state.groups.find(g=>g.id===id);
 const balance=w=>w.state.sites.reduce((n,d)=>n+d.stock,0)+w.state.groups.reduce((n,g)=>n+g.stock,0)===w.state.food.initial+w.state.food.produced-w.state.food.consumed-w.state.food.discarded;
 ok("Recovered objective anchors",C.objectives(base.state).some(o=>o.name==="Gundabad"&&o.id==="98,-29")&&C.objectives(base.state).some(o=>o.name==="Ost-in-Edhil"&&o.id==="76,19"));
 let w=C.createCoalition(base,"Western force",["Lindon","Eregion"]),ids=C.participants(w,{factions:C.data(w).coalitions.at(-1).factions}).map(g=>g.id);
 ok("Custom coalition is planning only; bulk selection",ids.length===4&&same(w.state,base.state));
 ok("Region selection is spatial",C.participants(w,{center:"76,19",radius:0}).some(g=>g.id==="army-home-06")&&C.participants(w,{center:"76,19",radius:0}).every(g=>g.hex==="76,19"));
 w=add(w,"assemble",ids);let before=E.serialize(w),p=C.execute(w);ok("Transactional preview does not change old workspace",E.serialize(w)===before&&p.commands>0);
 try{add(w,"defend",[ids[0]]);throw Error("overlap accepted")}catch(e){ok("Duplicate active assignment prevented",e.message.includes("Participant already assigned"))}
 ok("Paused operation issues no orders",C.execute(C.pause(w,"op-1",true)).commands===0);
 try{add(E.context().C.select(base,"Lindon"),"assemble",ids);throw Error("permission bypass")}catch(e){ok("Referee-only bulk commands",e.message.includes("Switch to referee"))}
 let history=[];for(let n=0;n<6;n++){let r=C.execute(w);w=r.next;let at=w.state.groups.filter(g=>ids.includes(g.id)&&g.hex==="76,19").length;history.push({turn:w.state.turn,at,orders:r.commands,issues:r.issues});if(at===4)break;w=E.order(w,{kind:"end-month",reason:"Command acceptance test"});ok("Turn "+w.state.turn+" conserved and fed",balance(w)&&w.state.groups.filter(g=>ids.includes(g.id)).every(g=>!g.lastSupply?.deficit))}
 ok("One persistent command reached Ost-in-Edhil",history.at(-1).at===4&&history.length===4&&balance(w)&&w.command.operations.length===1);
 const completed=w;
 let x=add(base,"assemble",["army-home-05"]),r=C.execute(x);ok("Neutral territory held without granting passage",r.commands===0&&r.issues.some(x=>/passage|route/i.test(x)));
 x=add(base,"attack",["army-home-05"]);r=C.execute(x);ok("Attack requires explicit hostility",r.commands===0&&r.issues.some(x=>x.includes("hostile relationship")));
 x=E.order(x,{kind:"relation",a:"Dunlending ancestors",b:"Eregion",relation:"hostile",evidence:"Isolated regression only"});r=C.execute(x);ok("Attack stops at actual hostile contact",loc(r.next,"army-home-05").hex==="76,19"&&S.contacts(r.next.state).some(x=>x.hex==="76,19"));
 try{E.order(r.next,{kind:"end-month"});throw Error("contact bypass")}catch(e){ok("Engine prevents unresolved month advance",e.message.includes("resolve battles"))}
 x=C.remove(r.next,"op-1");x=add(x,"withdraw",["army-home-05"],"66,31");r=C.execute(x);ok("Withdraw either safely retreats or explicitly holds",loc(r.next,"army-home-05").hex==="76,19"?r.issues.length>0:r.next.state.events.some(e=>e.kind==="retreat"));
 x=add(base,"defend",["army-home-06"],"76,19",1);r=C.execute(x);ok("Defend inside staging radius stays put",loc(r.next,"army-home-06").hex==="76,19"&&!r.next.state.events.slice(base.state.events.length).some(e=>e.kind==="march"));
 x=C.add(base,{kind:"reinforce",name:"Reinforce Eregion",ids:["army-home-07"],target:{type:"group",id:"army-home-06"},radius:0,autoLoad:true});r=C.execute(x);ok("Reinforce follows target army",loc(r.next,"army-home-07").hex==="76,19");
 x=add(base,"mobilize",["home-06"]);r=C.execute(x);let c=r.next.command.operations[0].completed[0];ok("Mobilization recruits actual ordinary foot and forms funded group",c?.quantity===100&&loc(r.next,c.group).stock===6000&&r.commands===2&&balance(r.next));
 ok("Mobilization is one-time, not repeated",C.execute(r.next).commands===0);
 let bad=JSON.parse(E.serialize(completed));bad.command.operations[0].radius=100;try{C.validate(bad.state,bad.command);throw Error("malformed plan accepted")}catch(e){ok("Malformed plan rejected",e.message.includes("Invalid operation objective"))}
 let restored=E.resume(E.serialize(completed));ok("New save replays strategic journal and retains command plan",same(restored,completed));
 return {checks,history,version:E.version,foodBalanced:balance(completed)};
}
module.exports=verify;
if(require.main===module){let fs=require("node:fs"),path=require("node:path"),names=["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js"];verify(Object.fromEntries(names.map(n=>[n,fs.readFileSync(path.join(__dirname,n),"utf8")])),null,n=>console.log(n)).then(r=>console.log(JSON.stringify(r,null,2))).catch(e=>{console.error(e);process.exitCode=1})}
