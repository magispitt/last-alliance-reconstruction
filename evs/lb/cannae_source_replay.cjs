"use strict";
function cannae(){
 let units=[];function add(side,prefix,code,n){for(let i=1;i<=n;i++)units.push({id:prefix+i,side,code,zone:null,facing:null})}
 add(0,"R-leg-","ALE",12);add(0,"R-sk-","ALI",1);add(0,"R-lev-","LLI",2);add(0,"R-horse-","AHC",3);
 add(1,"C-vhi-","VHI",4);add(1,"C-hi-","AHI",6);add(1,"C-li-","ALI",2);add(1,"C-vhc-","VHC",2);add(1,"C-hc-","AHC",2);add(1,"C-lc-","ALC",2);
 return {name:"Cannae",M:8,AL:3,zoneWidth:800,expected:[70,84],historicalWinner:1,source:"Lost Battles pp77–81 and Fig33 (PDF zero-based 107–111,259). Roman side north, river flank west. Exact individual general guard choice inferred from map symbols, not named by counter. No camps on board.",config:{startTurn:1,order:[0,1],AL:3,keyZones:[7,12],campZones:[null,null],terrain:{0:["river"],5:["river"],10:["river"],15:["river"],19:["hill"]},units,generals:[{id:"Paullus",side:0,code:"UC",zone:null},{id:"Varro",side:0,code:"UL",guardId:"R-horse-2"},{id:"Hannibal",side:1,code:"BC",zone:null},{id:"Hasdrubal",side:1,code:"AL",guardId:"C-vhc-1"}]}}
}
function replay(G){
 let f=cannae(),s=G.create(f.config),checks=[],steps=[];
 const ok=(n,v)=>{if(!v)throw Error(n+" commands="+s.commands);checks.push(n)},snap=()=>({turn:s.turn,side:s.side,commands:s.commands,units:s.units.map(u=>[u.id,u.zone,u.facing,u.status]),generals:s.generals.map(g=>[g.id,g.status,g.activationLeft,g.attackLeft]),leads:{...s.leads}});
 const act=(label,ids,actions,opt={})=>{let before=s.commands;G.activate(s,ids,actions,opt);steps.push({label,ids,actions,opt,before,after:s.commands})};
 const D=(zone,facing)=>({kind:"deploy",zone,facing}),T=facing=>({kind:"turn",facing}),M={kind:"move"},A={kind:"attack"};
 const ids=(prefix,a,b)=>Array.from({length:b-a+1},(_,i)=>prefix+(a+i));
 ok("Printed initial FV 70/84",s.initial.join(",")==="70,84");
 G.begin(s,4);ok("p78 Roman 11 commands",s.commands===11);
 act("Roman right cavalry",["R-horse-1"],[D(1,3),M,T(2),M],{mode:"double"});ok("p79 combined exemptions pay double move",s.commands===11);
 act("Roman left cavalry",["R-horse-2","R-horse-3"],[D(3,1),M]);ok("p79 group costs two",s.commands===9);
 for(let [id,z] of [["R-lev-1",1],["R-sk-1",2],["R-lev-2",3]])act("Roman skirmisher "+id,[id],[D(z,2),M],{mode:"fastDeployment"});
 ok("p79 three skirmishers cost three",s.commands===6);
 for(let [a,b,z] of [[1,3,1],[4,9,2],[10,12,3]])act("Roman legionaries",ids("R-leg-",a,b),[D(z,2)]);
 G.moveCommander(s,"Paullus",1);ok("p79 all 18 Romans deployed, all commands spent",s.commands===0&&s.units.filter(u=>u.side===0).every(u=>u.zone!==null));
 G.finish(s);let romanEnd=snap();G.begin(s,4);ok("p79 Punic 12 commands",s.commands===12);
 for(let id of ["C-lc-1","C-lc-2"])act("Numidian double move",[id],[D(18,0),M,T(1),M,T(0)],{mode:"double"});
 ok("p80 Numidians use four exemptions",s.commands===12);
 // General must move last to apply both exemptions to successive off-board activations.
 for(let id of ["C-vhc-2","C-vhc-1"])act("Spanish veteran cavalry",[id],[D(16,3),M,T(0),M],{mode:"double"});
 ok("p80 Spanish cavalry use two exemptions",s.commands===12);
 act("Celtic cavalry double",["C-hc-1"],[D(16,3),M,T(0),M],{mode:"double"});act("Celtic cavalry normal",["C-hc-2"],[D(16,3),M]);ok("p80 nine commands remain",s.commands===9);
 act("Punic light infantry forward",["C-li-1"],[D(17,0),M],{mode:"fastDeployment"});
 act("Punic heavy infantry forward",["C-hi-1"],[D(17,0),M],{mode:"double"});
 act("Punic left infantry",["C-vhi-1","C-vhi-2","C-hi-2","C-hi-3"],[D(16,0)]);
 act("Punic centre infantry",["C-hi-4","C-hi-5"],[D(17,0)]);
 act("Punic right infantry",["C-vhi-3","C-vhi-4","C-hi-6","C-li-2"],[D(18,0)]);
 G.moveCommander(s,"Hannibal",17);ok("p80 18 Punic deployed, zero commands",s.commands===0&&s.units.filter(u=>u.side===1).every(u=>u.zone!==null));
 G.finish(s,{chooseLead:(us,z)=>z===10?"C-hc-1":z===12?"C-li-1":us[0].id});let turnOne=snap();
 ok("p81 source deployment next turn",s.turn===2&&s.phase==="ready");G.begin(s,4);ok("p81 11 Roman commands",s.commands===11);
 act("Varro left horse forward",["R-horse-2","R-horse-3"],[T(2),M]);
 ok("p81 one ordinary command after Varro exemption",s.commands===10);
 act("Roman centre skirmisher",["R-sk-1"],[A]);
 let rolls=[3,4],r=G.attack(s,x=>({id:x.choices[0].id,bonus:true}),{die:()=>{if(!rolls.length)throw Error("unpublished die required");return rolls.shift()},chooseAllOut:()=>true});
 ok("p81 sum 7, adjusted 9, all-out one hit",r.length===1&&r[0].delta===0&&r[0].hits===1&&r[0].allOut);
 ok("p81 both lead skirmishers spent",s.units.find(u=>u.id==="R-sk-1").status==="spent"&&s.units.find(u=>u.id==="C-li-1").status==="spent");
 ok("p81 seven ordinary commands remain",s.commands===7);
 act("Roman centre rear legionaries forward",ids("R-leg-",4,9),[M]);act("Roman left rear legionaries forward",ids("R-leg-",10,12),[M]);ok("p81 three commands remain",s.commands===3);
 let firstCombat=r,partialTurnTwo=snap();
 // Printed p82: Roman right rear joins line, commander relocates to centre.
 act("Roman right rear legionaries forward",ids("R-leg-",1,3),[M]);
 G.moveCommander(s,"Paullus",7);ok("p82 two ordinary commands remain",s.commands===2);
 act("Roman right cavalry attacks",["R-horse-1"],[A]);
 let queue=[4,4];const die=()=>{if(!queue.length)throw Error("unpublished die required");return queue.shift()};
 let rr=G.attack(s,x=>({id:x.choices[0].id}),{die,chooseRally:()=>false});
 ok("p82 Roman right cavalry hits Celtic lead",rr[0].hits===1&&rr[0].delta===2&&s.units.find(u=>u.id==="C-hc-1").status==="spent"&&s.commands===1&&queue.length===0);
 G.finish(s,{chooseLead:(us,z)=>z===9?"R-horse-3":z===6?"R-lev-1":z===8?"R-lev-2":us[0].id});
 ok("p82 spent LI no longer leads Roman centre",s.leads[7]!=="R-sk-1");
 G.begin(s,2);ok("p82 Punic ten commands",s.commands===10);
 act("Hasdrubal cavalry attack",["C-vhc-1","C-vhc-2","C-hc-1"],[A]);
 queue=[2,3,3,3,3];
 let cavalry=G.attack(s,x=>({id:x.performed.length?"C-vhc-2":"C-vhc-1",bonus:x.performed.length>0}),{die,chooseAllOut:()=>true,advance:()=>["C-vhc-1","C-vhc-2","C-hc-1"]});
 ok("p82 Hasdrubal double bonus and second horse all-out",cavalry.length===2&&cavalry[0].delta===1&&cavalry[1].delta===0&&cavalry[1].allOut&&queue.length===0);
 ok("p82 Roman horse shattered and three Punic horse advance",s.units.find(u=>u.id==="R-horse-1").status==="shattered"&&s.units.filter(u=>["C-vhc-1","C-vhc-2","C-hc-1"].includes(u.id)).every(u=>u.zone===5)&&s.commands===8);
 act("Punic reserve Celtic horse follow",["C-hc-2"],[T(0),M]);ok("p82 seven commands remain",s.commands===7);
 act("Punic left infantry advance",["C-vhi-1","C-vhi-2","C-hi-2","C-hi-3"],[M]);
 act("Punic rear centre infantry advance",["C-hi-4","C-hi-5"],[M],{commander:"Hannibal"});
 act("Punic right infantry advance",["C-vhi-3","C-vhi-4","C-hi-6","C-li-2"],[M]);
 ok("p82 three commands remain after infantry moves",s.commands===3);
 act("Numidians attack",["C-lc-1","C-lc-2"],[A]);
 queue=[2,3,5,5,2,3];
 let numidians=G.attack(s,x=>({id:x.choices[0].id,bonus:x.performed.length===0}),{die,chooseAllOut:()=>true,chooseRally:()=>true,chooseDefender:us=>us.find(u=>u.id==="R-horse-2")?.id??us[0].id});
 ok("p82 Numidian first misses, second half-weight all-out",numidians.length===2&&numidians[0].delta===-2&&numidians[1].delta===0&&numidians[1].allOut&&queue.length===0);
 ok("p82 Varro failed rally and became lead",s.leads[9]==="R-horse-2"&&s.history.some(e=>e.event==="rally"&&e.general==="Varro"&&!e.success)&&s.commands===0);
 G.finish(s,{chooseLead:(us,z)=>z===13?"C-li-2":us[0].id});let turnTwo=snap();
 G.begin(s,5,undefined,{reverse:true});ok("p83 Carthage reverses turn with thirteen commands",s.side===1&&s.commands===13&&s.blockedAttacks.includes(10)&&s.blockedAttacks.includes(14));
 for(let id of ["C-vhc-2","C-vhc-1"])act("Spanish cavalry curve into Roman rear",[id],[M,T(1),M,T(2)],{mode:"double"});
 ok("p83 Hasdrubal pays two veteran double moves",s.commands===13);
 act("Spent Celtic cavalry reaches Roman rear",["C-hc-1"],[M,T(1),M,T(2)],{mode:"double"});
 act("Fresh Celtic cavalry faces Roman flank",["C-hc-2"],[M,T(1)]);ok("p83 ten commands remain",s.commands===10);
 act("Punic left centre attacks",["C-hi-2","C-hi-3","C-vhi-1","C-vhi-2"],[A]);
 let leftOrders=["C-hi-2","C-hi-3","C-vhi-1","C-vhi-2"];
 queue=[5,5,2,2,3,4,3,3];
 let left=G.attack(s,x=>({id:leftOrders[x.performed.length],bonus:x.performed.length===0}),{die,chooseAllOut:()=>false,chooseDefender:us=>us.find(u=>u.id==="R-lev-1")?.id??us[0].id});
 ok("p83 left centre screened double hit, compulsory spent LI lead "+JSON.stringify({left,lead:s.leads[6]}),left.length===4&&left[0].delta===4&&left[0].hits===1&&s.leads[6]==="R-lev-1"&&s.units.find(u=>u.id==="R-lev-1").status==="spent"&&queue.length===0);
 ok("p83 six commands remaining",s.commands===6);
 act("Punic right centre attacks",["C-li-2","C-hi-6","C-vhi-3","C-vhi-4"],[A]);
 let rightOrders=["C-li-2","C-hi-6","C-vhi-3","C-vhi-4"];
 queue=[3,3,3,3,5,5,1,2];
 let right=G.attack(s,x=>({id:rightOrders[x.performed.length],bonus:x.performed.length<2}),{die,chooseAllOut:()=>true,chooseDefender:us=>us.find(u=>u.id==="R-leg-10")?.id??us[0].id});
 ok("p83 right centre spends all six commands",s.commands===0&&right.length===4&&queue.length===0);
 ok("p83 right centre two Roman units spent, Punic LI all-out",right[0].delta===0&&right[0].allOut&&right[2].hits===1&&s.units.find(u=>u.id==="R-lev-2").status==="spent"&&s.units.find(u=>u.id==="R-leg-10").status==="spent"&&s.units.find(u=>u.id==="C-li-2").status==="spent");
 act("Hannibal centre attacks",["C-hi-1","C-hi-4","C-hi-5","C-li-1"],[A],{commander:"Hannibal"});
 let centreOrders=["C-hi-1","C-hi-4","C-hi-5"];
 queue=[5,5,2,3,4,5];
 let centre=G.attack(s,x=>({id:centreOrders[x.performed.length]}),{die,chooseAllOut:()=>false,chooseDefender:us=>us.find(u=>u.id==="R-leg-5")?.id??us[0].id});
 ok("p83 Hannibal exemptions fund activation and first two attacks",s.commands===0&&centre.length===3&&centre[0].delta===2&&centre[0].hits===1&&centre[1].delta===-3&&centre[2].delta===0&&queue.length===0);
 ok("p83 centre Roman LI stays out of lead",s.leads[7]==="R-leg-5");
 G.finish(s);let punicThree=snap();

 return {status:"Partial source replay, not complete Cannae game. Printed dice sums decomposed into arbitrary valid pairs; unreported leads/guard choice and individual order inferred and explicitly recorded. Stops after Punic turn 3. Hannibal accompanies centre infantry as inferred from narrative; lead choices and dice pair decompositions are explicit reconstructions.",fixture:f,checks,steps,romanEnd,turnOne,partialTurnTwo,turnTwo,punicThree,combat:{firstCombat,romanCavalry:rr,hasdrubal:cavalry,numidians,left,right,centre}}
}
module.exports={cannae,replay};
if(require.main===module)process.stdout.write(JSON.stringify(replay(require("./native_game.cjs")),null,2)+"\n");
