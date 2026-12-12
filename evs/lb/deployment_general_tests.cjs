"use strict";
function deploymentTests(C,B,G){
 let checks=[];const ok=(n,v)=>{if(!v)throw Error(n);checks.push(n)},reject=(n,fn)=>{let x=false;try{fn()}catch{x=true}ok(n,x)};
 const u=(id,side,z=null,code="AHI",status="fresh",facing=side===0?2:0)=>({id,side,zone:z,code,status,facing:z===null?null:facing});
 let raw=(turn,side=0,surprise=false,terrain={},code="AHI")=>({turn,units:[u("a",side,null,code)],surprised:[surprise,surprise],terrain,deployedWeight:[0,0]});
 for(let side of [0,1]){let rear=side?15:0,forward=side?0:2;for(let col of [1,2,3])ok("3.3 turn-one rear deployment side "+side+" col "+col,B.activationPlan(raw(1,side),["a"],[{kind:"deploy",zone:rear+col,facing:forward}]).zone===rear+col);
 reject("3.4 later deployment restricted side "+side,()=>B.activationPlan(raw(2,side),["a"],[{kind:"deploy",zone:rear+1,facing:forward}]));
 ok("10.1 surprised later flank deployment side "+side,B.activationPlan(raw(2,side,true),["a"],[{kind:"deploy",zone:rear+1,facing:forward}]).zone===rear+1);
 for(let col of [1,3])ok("3.3 outward cavalry deployment side "+side+" col "+col,B.activationPlan(raw(1,side,false,{},"AHC"),["a"],[{kind:"deploy",zone:rear+col,facing:col===1?3:1}]).zone===rear+col);
 reject("3.3 infantry cannot deploy facing outward side "+side,()=>B.activationPlan(raw(1,side),["a"],[{kind:"deploy",zone:rear+1,facing:3}]));
 }
 let camp=B.activationPlan(raw(1,0,false,{2:["camp"]}),["a"],[{kind:"deploy",zone:2,facing:2},{kind:"move"}]);ok("3.3 unfortified camp waives deployment cost",camp.zone===7&&camp.remainingMoves[0]===0);
 reject("3.3 fortified camp not free",()=>B.activationPlan(raw(1,0,false,{2:["fortifiedCamp"]}),["a"],[{kind:"deploy",zone:2,facing:2},{kind:"move"}]));
 let s=raw(1,0,false,{},"AHC");s.units.push(u("b",0,2));reject("3.4 friendly occupied deployment must stop",()=>B.activationPlan(s,["a"],[{kind:"deploy",zone:2,facing:2},{kind:"move"}]));
 s=raw(1,0,false,{},"AHC");s.units.push(u("b",1,2));reject("3.4 no deployment onto enemy",()=>B.activationPlan(s,["a"],[{kind:"deploy",zone:2,facing:2}]));
 reject("3.4 double cavalry deployment cannot cross midpoint",()=>B.activationPlan(raw(1,0,false,{},"AHC"),["a"],[{kind:"deploy",zone:2,facing:2},{kind:"move"},{kind:"move"}],{mode:"double"}));
 let surprise={turn:1,units:[u("a",0),u("b",0),u("c",0,null,"IEL"),u("d",0,null,"ALI")],surprised:[true,false],terrain:{},deployedWeight:[0,0]};
 ok("10.1 two HI exhaust first-turn cap",B.activationPlan(surprise,["a","b"],[{kind:"deploy",zone:2,facing:2}]).ids.length===2);
 reject("10.1 first-turn HI and EL weight double",()=>B.activationPlan(surprise,["a","b","c"],[{kind:"deploy",zone:2,facing:2}]));
 ok("10.1 later turn ordinary deployment count",B.activationPlan({...surprise,turn:2},["a","b","c","d"],[{kind:"deploy",zone:2,facing:2}]).ids.length===4);
 reject("10.1 cumulative deployment cap",()=>B.activationPlan({...surprise,deployedWeight:[3,0]},["a"],[{kind:"deploy",zone:2,facing:2}]));
 let li=B.activationPlan(raw(1,0,false,{},"ALI"),["a"],[{kind:"deploy",zone:2,facing:2},{kind:"move"}],{mode:"fastDeployment"});ok("4.4 discounted LI deployment straight ahead",li.zone===7&&li.cost===1);
 reject("4.4 discounted LI cannot turn",()=>B.activationPlan(raw(1,0,false,{},"ALI"),["a"],[{kind:"deploy",zone:2,facing:2},{kind:"turn",facing:1}],{mode:"fastDeployment"}));
 let units=[u("a",0,7),u("b",0,6),u("c",0,6),u("d",0,6),u("e",1,13),u("f",1,13),u("g",1,13),u("h",1,13),u("r",1),u("s",1)];
 let cap=G.create({startTurn:2,units:units.map(x=>x.id==="a"?{...x,zone:12,code:"AHC"}:x),generals:[{id:"C",side:1,code:"AC",zone:null}]});G.begin(cap,6);G.activate(cap,["a"],[{kind:"move"}]);ok("3.4 captured rear blocks reserves and undeployed general",cap.units.filter(x=>["r","s"].includes(x.id)).every(x=>x.status==="withdrawn")&&cap.generals[0].status==="lost");
 let st=G.create({startTurn:1,units:[u("a",0),u("b",0),u("c",0),u("d",0),...units.filter(x=>x.side===1)],surprised:[true,false]});G.begin(st,6);G.activate(st,["a","b"],[{kind:"deploy",zone:2,facing:2}]);ok("10.1 state cumulative deployment weight",st.deployedWeight[0]===4);reject("10.1 no later activation past cap",()=>G.activate(st,["c"],[{kind:"deploy",zone:1,facing:2}]));
 return checks
}
function generalTests(C,B,G){
 const checks=[],ok=(n,v)=>{if(!v)throw Error(n);checks.push(n)},u=(id,side,z=null,code="AHI",status="fresh")=>({id,side,zone:z,code,status,facing:z===null?null:side===0?2:0});
 let us=[u("a",0),u("b",0),u("c",0),u("d",0),u("e",1,12),u("f",1,13),u("g",1,13),u("h",1,13)];
 let s=G.create({startTurn:1,units:us,generals:[{id:"A",side:0,code:"AC",zone:null},{id:"B",side:0,code:"UC",zone:null}]});G.begin(s,1);let n=s.commands;G.activate(s,["a","b"],[{kind:"deploy",zone:2,facing:2}]);G.activate(s,["c"],[{kind:"deploy",zone:1,facing:2}]);ok("8.8 combined undeployed exemptions",s.commands===n&&s.generals.every(g=>g.activationLeft===0));
 let cfg={startTurn:2,units:us.map((x,i)=>i<4?{...x,zone:i<2?7:6,facing:2}:x),generals:[{id:"A",side:0,code:"AC",zone:7},{id:"B",side:0,code:"IC",zone:6}]};
 s=G.create(cfg);G.begin(s,1,undefined,{exemptionGeneral:"B"});ok("8.8 adjacent selection excludes other general",s.generals[0].activationLeft===0&&s.generals[0].attackLeft===0&&s.generals[1].activationLeft===4&&s.generals[1].attackLeft===4);
 let own=s.commands;G.activate(s,["a","b"],[{kind:"attack"}],{commander:"A"});let d=G.attack(s,x=>({id:x.choices[0].id}),{die:()=>4});ok("8.8 ineligible adjacent general gives no attack exemptions",s.commands===own-2&&d[0].delta===0);
 s=G.create({...cfg,generals:[{id:"A",side:0,code:"AC",zone:7}]});G.begin(s,1);own=s.commands;G.activate(s,["a","b"],[{kind:"attack"}],{commander:"A"});ok("8.3/8.4 separate activation and attack budgets",s.commands===own&&s.generals[0].activationLeft===0&&s.generals[0].attackLeft===2);d=G.attack(s,x=>({id:x.choices[0].id}),{die:()=>4});ok("8.4 first eligible attack mandatory full bonus",d[0].delta===1&&s.generals[0].attackLeft===0);
 let g={code:"IL",status:"active"};let r=B.rally(g,u("a",0,7),3,{ownGuard:true});ok("8.6 inspired close shave not death",r.closeShave&&!r.killed&&r.mandatory);ok("8.6 close shave disables later rally",!B.rally({...g,closeShave:true},u("a",0,7),12,{ownGuard:true}).allowed);
 ok("8.7 commanders cannot rally fresh",!B.rally({code:"BC",status:"active"},u("a",0,7),12).allowed);ok("8.7 average commander dies on four",B.rally({code:"AC",status:"active"},u("a",0,7,"AHI","spent"),4).killed);
 return checks
}
function run(C,B,G){return [...deploymentTests(C,B,G),...generalTests(C,B,G)]}
if(require.main===module)process.stdout.write(JSON.stringify(run(require("./native_core.cjs"),require("./native_board.cjs"),require("./native_game.cjs")),null,2)+"\n");
module.exports=run;
