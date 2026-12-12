"use strict";
function manualTests(game){
 let checks=[];const check=(n,v)=>{if(!v)throw Error(n);checks.push(n)},reject=(n,fn)=>{let r=false;try{fn()}catch{r=true}check(n,r)};
 const unit=(id,code,side,zone,facing)=>({id,code,side,zone,facing,status:"fresh"});
 let cfg={startTurn:2,units:[unit("a","VHI",0,7,2),unit("b","AHI",0,7,2),unit("c","AHI",0,6,2),unit("d","AHI",0,6,2),unit("e","AHI",1,12,0),unit("f","AHI",1,12,0),unit("g","AHI",1,13,0),unit("h","AHI",1,13,0)]};
 let s=game.create(cfg);check("initial FV",s.initial[0]===13&&s.initial[1]===12);check("command acquisition",game.begin(s,6)===7);
 game.activate(s,["a","b"],[{kind:"attack"}]);check("pending attack",!!s.pending);
 let hits=game.attack(s,[{id:"a"},{id:"b"}],{die:()=>6,chooseAllOut:()=>true});
 check("two shattered",s.units.filter(u=>u.side===1&&u.status==="shattered").length===2);
 check("field termination",s.ended&&s.fieldLoser===1);
 check("all unit records retained",s.units.length===8&&game.validate(s));
 check("all-out spent",s.units.find(u=>u.id==="b").status==="spent");
 check("score",game.score(s).every(Number.isFinite));
 let t=game.create({startTurn:2,units:[...Array.from({length:4},(_,i)=>unit("l"+i,"AHI",0,6,2)),...Array.from({length:4},(_,i)=>unit("r"+i,"AHI",1,13,0))]});
 game.begin(t,6);game.activate(t,["l0","l1","l2","l3"],[{kind:"move"}]);check("group moved",t.units.filter(u=>u.side===0).every(u=>u.zone===11));
 reject("cannot reactivate",()=>game.activate(t,["l0"],[{kind:"move"}]));
 game.finish(t);game.begin(t,6);game.finish(t);check("turn sequence",t.turn===3&&t.orderIndex===0);
 let d=game.create({units:[...Array.from({length:3},(_,i)=>unit("l"+i,"AHI",0,null,null)),...Array.from({length:3},(_,i)=>unit("r"+i,"AHI",1,null,null))],terrain:{2:["camp"]}});
 game.begin(d,6);game.activate(d,["l0","l1","l2"],[{kind:"deploy",zone:2,facing:2},{kind:"move"}]);check("deploy and advance from camp",d.units.filter(u=>u.side===0).every(u=>u.zone===7));
 reject("unsupported generals explicit",()=>game.create({...cfg,generals:[{code:"IC"}]}));
 reject("unsupported scythed chariot explicit",()=>game.create({...cfg,units:cfg.units.map((u,i)=>i===0?{...u,code:"ASCH"}:u)}));
 return {checks,scriptedCombat:{hits,finalScore:game.score(s),fieldLoser:s.fieldLoser,history:s.history},scope:"Scripted action/regression cases, not historical playthrough."};
}
if(require.main===module){process.stdout.write(JSON.stringify(manualTests(require("./native_game.cjs")),null,2)+"\n");}
module.exports=manualTests;
