"use strict";
function movementMoraleTests(C,B,G){
 let checks=[];const ok=(n,v)=>{if(!v)throw Error(n);checks.push(n)},reject=(n,fn)=>{let x=false;try{fn()}catch{x=true}ok(n,x)};
 let u=(id,side,z,code="AHI",status="fresh",facing=side===0?2:0)=>({id,side,zone:z,code,status,facing:z===null?null:facing});
 let raw={turn:2,units:[u("h",0,7,"AHO"),u("i",0,7,"AHI")],terrain:{}};
 let p=B.activationPlan(raw,["h","i"],[{kind:"turn",facing:0}]);ok("5.3/5.6 mixed about turn paid individually",p.remainingMoves.join(",")==="0,1");
 let raw2={...raw,units:[u("h",0,7,"AHO"),u("i",0,7,"AHI"),u("e",1,8)]};p=B.activationPlan(raw2,["h","i"],[{kind:"turn",facing:0}]);ok("5.3 adjacent enemies remove free about turn",p.remainingMoves.join(",")==="0,0");
 let mixed={turn:2,units:[u("a",0,7,"AHC"),u("b",0,7,"ALI")],terrain:{}};p=B.activationPlan(mixed,["a","b"],[{kind:"turn",facing:1},{kind:"move"}]);ok("5.6 LI free turn and HC paid turn permit same movement",p.zone===8&&p.remainingMoves.join(",")==="0,0");
 reject("5.6 mixed group cannot exceed slowest allowance",()=>B.activationPlan({...mixed,units:[u("a",0,7,"AHC"),u("b",0,7,"AHI")]},["a","b"],[{kind:"turn",facing:1},{kind:"move"}]));
 let cfg={startTurn:2,units:[u("a",0,7),u("b",0,6),u("c",0,6),u("d",0,6),u("e",1,12,"AHI","spent"),u("f",1,13),u("g",1,13),u("h",1,13),u("i",1,null,"LLI","spent"),u("j",1,null,"ALI")]};
 // Already-lost average general provides the army-wide penalty; the shatter triggers morale at -1/0 for undeployed units.
 let s=G.create({...cfg,generals:[{id:"lost",side:1,code:"AC",status:"lost",zone:null}]});G.begin(s,6);G.activate(s,["a"],[{kind:"attack"}]);let dice=[5,5,1];G.attack(s,[{id:"a"}],{die:()=>dice.shift()??1});ok("7.4 undeployed morale -1 withdraws even if pre-spent",s.units.find(x=>x.id==="i").status==="withdrawn");ok("7.4 undeployed zero morale stays",s.units.find(x=>x.id==="j").status==="fresh");
 return checks
}
if(require.main===module)process.stdout.write(JSON.stringify(movementMoraleTests(require("./native_core.cjs"),require("./native_board.cjs"),require("./native_game.cjs")),null,2)+"\n");
module.exports=movementMoraleTests;
