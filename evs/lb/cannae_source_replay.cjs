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
 return {status:"Partial source replay, not complete Cannae game. Printed dice sums decomposed into arbitrary valid pairs; unreported leads/guard choice and individual order inferred and explicitly recorded. Stops before remainder of Roman turn 2.",fixture:f,checks,steps,romanEnd,turnOne,partialTurnTwo:snap(),combat:r}
}
module.exports={cannae,replay};
if(require.main===module)process.stdout.write(JSON.stringify(replay(require("./native_game.cjs")),null,2)+"\n");
