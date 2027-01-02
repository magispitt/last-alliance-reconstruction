"use strict";
function auditChecks(C,B,G,manual){
 let checks=[];const ok=(n,v)=>{if(!v)throw Error(n);checks.push(n)},reject=(n,fn)=>{let x=false;try{fn()}catch{x=true}ok(n,x)};
 const U=(code,status="fresh")=>({code,status}),u=(id,side,z,code="AHI",facing=side===0?2:0)=>({id,side,zone:z,code,facing});
 let other=[u("e",1,12),u("f",1,13),u("g",1,13),u("h",1,13)],cfg={startTurn:2,units:[u("a",0,7),u("b",0,7),u("c",0,6),u("d",0,6),...other]};
 ok("1.1 valid native unit classes",["VHI","AHO","LCA","IEL","AEL","ACH","ASCH"].every(C.validCode)&&["VEL","LCH","IHI","VCH","XHI"].every(x=>!C.validCode(x)));
 ok("1.4 all native FV classes",[["LHI",2],["AHI",3],["VHI",4],["ALE",4],["AEL",3],["IEL",4],["ACH",3],["ASCH",1]].every(([k,v])=>C.value(U(k))===v));
 ok("1.4 all general FV classes",[["UL",3],["TL",3],["AC",6],["IL",12],["BC",18]].every(([k,v])=>C.generalValue({code:k})===v));
 reject("1.1 invalid quality rejected",()=>G.create({...cfg,units:cfg.units.map((x,i)=>i===0?{...x,code:"XHI"}:x)}));
 reject("2.1 invalid zone rejected",()=>G.create({...cfg,units:cfg.units.map((x,i)=>i===0?{...x,zone:20}:x)}));
 reject("5.1 invalid facing rejected",()=>G.create({...cfg,units:cfg.units.map((x,i)=>i===0?{...x,facing:9}:x)}));
 reject("1.3 timid commander rejected",()=>G.create({...cfg,generals:[{id:"T",side:0,code:"TC",zone:7}]}));
 reject("6.3 invalid AL rejected",()=>G.create({...cfg,AL:0}));
 ok("6.5 downhill light infantry",C.modifiers(U("ALI"),U("AHI"),{lead:true,downhill:true})===2);
 let table=[[9,9,8,9,9,8],[9,9,8,8,8,8],[9,7,7,8,9,8],[10,9,9,9,9,9],[8,8,7,8,8,7],[9,8,7,9,9,8]],codes=["AHI","ALI","AHC","ALC","AEL","ACH"];
 ok("6.6 all 36 combat thresholds match printed table",codes.every((a,i)=>codes.every((d,j)=>C.threshold(U(a),U(d))===table[i][j])));
 ok("6.7 mandatory hoplite all-out",C.attackResult(U("AHO"),U("AHI"),9).allOut);
 ok("6.8 screen cancels double hit",C.attackResult(U("VHI"),U("ALI"),14,{screen:true}).hits===1);
 ok("9.3 average legionary scoring exception",C.value(U("ALE"),true)===3&&C.value(U("ALE"))===4);
 ok("9.4 cataphract movement and attack weight",C.moveAllowance(U("VCA"))===1&&C.weight(U("VCA"))===.5);
 ok("11.3 all victory-level boundaries", [0,1,24,25,49,50,74,75,99,100].map(n=>C.victoryLevel([0,n]).level).join(",")==="draw,narrow,narrow,clear,clear,major,major,resounding,resounding,stunning");
 let s=G.create({...cfg,dust:true});G.begin(s,6,4);ok("10.3 dust reverses order",s.side===1);G.finish(s);G.begin(s,6);ok("10.3 second player follows order",s.side===0);G.activate(s,["a","b"],[{kind:"attack"}]);G.attack(s,[{id:"a"}],{die:()=>1});G.finish(s);G.begin(s,6,1);ok("10.3 dust restores original order and blocks consecutive zone",s.side===0&&s.blockedAttacks.includes(7));reject("10.3 consecutive-zone attack prohibited",()=>G.activate(s,["a","b"],[{kind:"attack"}]));
 let wet=G.create({...cfg,overcast:true});G.begin(wet,6,6);ok("10.4 weather toggles and halves command die",wet.wet&&!wet.overcast&&wet.commands===4);
 let pair=G.create({...cfg,units:[u("a",0,7,"AHO"),u("b",0,7,"AHO"),u("c",0,7,"AHO"),u("d",0,6),...other]});G.begin(pair,6);G.activate(pair,["a","b","c"],[{kind:"attack"}]);let pr=G.attack(pair,[{id:"a"},{id:"b"}],{die:()=>4});ok("6.5 fresh nonlead hoplite supported by unused matching unit",pr[1].delta===0&&pr[1].hits===1);
 let ph=G.create({...cfg,units:[u("a",0,7,"APH"),u("b",0,7,"APH"),u("c",0,7,"APH"),u("d",0,6),...other]});G.begin(ph,6);G.activate(ph,["a","b","c"],[{kind:"attack"}]);let phres=G.attack(ph,[{id:"a"},{id:"b"}],{die:()=>4});ok("6.5 fresh nonlead phalangite receives matching support",phres[1].delta===0);
 let h=G.create({...cfg,units:cfg.units.map(x=>x.id==="f"?{...x,zone:12}:x)});G.begin(h,6);G.activate(h,["a","b"],[{kind:"attack"}]);let calls=0;G.attack(h,[{id:"a"}],{die:()=>5,chooseDefender:es=>{calls++;return es[0].id}});ok("6.4 one reselection after one effective hit",calls===1);
 let rough=G.create({startTurn:2,terrain:{2:["hill"]},units:[u("a",0,2,"AHC"),u("b",0,6),u("c",0,6),u("d",0,6),...other]});G.begin(rough,6);G.activate(rough,["a"],[{kind:"move"},{kind:"attack"}]);let rr=G.attack(rough,[{id:"a"}],{die:()=>5});ok("6.5 rough terrain at activation origin",rr[0].delta===0);
 let adv=G.create({...cfg,units:cfg.units.map(x=>x.id==="e"?{...x,status:"spent"}:x)});G.begin(adv,6);G.activate(adv,["a","b"],[{kind:"attack"}]);G.attack(adv,[{id:"b"}],{die:()=>5,advance:["a","b"]});ok("6.9 lead retained through advance",adv.units.find(x=>x.id==="b").zone===12&&adv.leads[12]==="b");
 let sch={...cfg,units:cfg.units.map(x=>x.id==="a"?{...x,code:"ASCH"}:x.id==="b"?{...x,code:"AHC"}:x)};
 let ch=G.create(sch);ok("9.5 scythed forced lead",ch.leads[7]==="a");G.begin(ch,6);G.activate(ch,["a","b"],[{kind:"attack"}]);reject("9.5 scythed must attack first",()=>G.attack(ch,[{id:"b"}],{die:()=>6}));ok("9.5 no all-out",G.attack(ch,[{id:"a"}],{die:()=>6,chooseAllOut:()=>true}).every(r=>!r.allOut));
 let t=G.create(sch);G.begin(t,6);G.activate(t,["a","b"],[{kind:"turn",facing:1},{kind:"move"}]);ok("9.5 scythed withdraws on turning, group continues",t.units.find(x=>x.id==="a").status==="withdrawn"&&t.units.find(x=>x.id==="b").zone===8);
 let r=G.create({startTurn:2,units:[u("a",0,2,"ASCH"),u("b",0,2),u("c",0,7),u("d",0,6),u("i",0,6),...other]});G.begin(r,6);G.activate(r,["a","b"],[{kind:"move"}]);ok("9.5 scythed withdraws on friendly entry",r.units.find(x=>x.id==="a").status==="withdrawn"&&r.units.find(x=>x.id==="b").zone===7);
 let y=G.create({...cfg,units:cfg.units.map(x=>x.id==="e"?{...x,code:"ASCH"}:x)});G.begin(y,6);G.activate(y,["a","b"],[{kind:"attack"}]);let draws=0,result=G.attack(y,[{id:"a"}],{die:()=>{draws++;return 6}});ok("9.5 automatic rout without dice or morale",draws===0&&result[0].automaticRemoval==="e"&&y.units.find(x=>x.id==="e").status==="routed"&&!y.history.some(e=>e.event==="morale"));
 ok("11.1 half-unit break weight",C.breakWeight([U("ASCH"),U("LHI"),U("AHI")])===2);
 return{status:"Source-clause regression, not complete rule validation",checks,manualChecks:manual(G).checks}
}
if(require.main===module)process.stdout.write(JSON.stringify(auditChecks(require("./native_core.cjs"),require("./native_board.cjs"),require("./native_game.cjs"),require("./manual_tests.cjs")),null,2)+"\n");
module.exports=auditChecks;
