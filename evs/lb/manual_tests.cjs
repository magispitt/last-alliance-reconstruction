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
 reject("invalid general rejected",()=>game.create({...cfg,generals:[{id:"bad",code:"IC"}]}));
 reject("unsupported scythed chariot explicit",()=>game.create({...cfg,units:cfg.units.map((u,i)=>i===0?{...u,code:"ASCH"}:u)}));

 let x=game.create({...cfg,generals:[{id:"G",side:0,code:"IC",zone:7}]});
 check("general FV",x.initial[0]===25);game.begin(x,1);let start=x.commands;
 game.activate(x,["a","b"],[{kind:"attack"}],{commander:"G"});check("activation exemption",x.commands===start);
 game.attack(x,[{id:"a"},{id:"b"}],{die:()=>1});check("separate mandatory attack exemption",x.generals[0].attackLeft===1&&x.commands===start);
 let y=game.create({...cfg,generals:[{id:"L",side:1,code:"IL",guardId:"e"}]});game.begin(y,6);game.activate(y,["a","b"],[{kind:"attack"}]);
 let ds=[6,6,6,6,6,6];game.attack(y,[{id:"a"}],{die:()=>ds.shift()??6});check("mandatory successful rally twice",y.units.find(u=>u.id==="e").status==="fresh"&&y.history.filter(e=>e.event==="rally").length===2);
 let z=game.create({...cfg,generals:[{id:"L",side:1,code:"AL",guardId:"e"}]});game.begin(z,6);game.activate(z,["a","b"],[{kind:"attack"}]);ds=[6,6,1,1,6];game.attack(z,[{id:"a"}],{die:()=>ds.shift()??6});
 check("rally death triggers morale",z.generals[0].status==="killed"&&z.history.some(e=>e.event==="morale"));
 let q=game.create({...cfg,generals:[{id:"C",side:0,code:"AC",zone:7}]});game.begin(q,6);game.moveCommander(q,"C",6);check("commander redeploy",q.generals[0].zone===6);
 let prior=JSON.stringify(q);reject("commander cannot reactivate",()=>game.moveCommander(q,"C",7));check("failed action restores state",JSON.stringify(q)===prior);
 let rev=game.create({...cfg,generals:[{id:"B",side:1,code:"BC",zone:12}]});game.begin(rev,6,undefined,{reverse:true});check("initiative reversal",rev.side===1&&rev.reversed);
 let close=game.create({...cfg,generals:[{id:"L",side:1,code:"IL",guardId:"e"}]});game.begin(close,6);game.activate(close,["a","b"],[{kind:"attack"}]);ds=[6,6,1,2,6];game.attack(close,[{id:"a"}],{die:()=>ds.shift()??6});check("close shave recorded",close.generals[0].closeShave&&close.generals[0].shavePending);game.finish(close);game.begin(close,6);check("close shave suppresses exemption",close.generals[0].activationLeft===0);game.finish(close);check("close shave bonuses restored, rally ban persists",!close.generals[0].shavePending&&close.generals[0].closeShave);
 let adj=game.create({...cfg,generals:[{id:"G",side:0,code:"IC",zone:7},{id:"H",side:0,code:"AC",zone:6}]});game.begin(adj,6,undefined,{exemptionGeneral:"H"});check("adjacent generals single exemption",adj.generals[0].activationLeft===0&&adj.generals[1].activationLeft===2);
 let gg=game.create({...cfg,generals:[{id:"L",side:0,code:"AL",guardId:"a"}]});game.begin(gg,6);game.activate(gg,["a","b"],[{kind:"attack"}]);game.attack(gg,[{id:"a"}],{die:()=>1});check("guard double exemption",gg.generals[0].attackLeft===0);

 // Departure context: native LB status alone does not distinguish voluntary retreat from panic.
 let retreat=game.create({startTurn:2,units:[{...unit("exit","AHI",0,0,0),status:"spent"},unit("a","AHI",0,6,2),unit("b","AHI",0,6,2),unit("c","AHI",0,6,2),unit("d","AHI",1,13,0),unit("e","AHI",1,13,0),unit("f","AHI",1,13,0)]});
 game.begin(retreat,6);game.activate(retreat,["exit"],[{kind:"exit"}]);check("voluntary spent exit is routed with distinct cause",retreat.units[0].status==="routed"&&retreat.units[0].departure.cause==="voluntary-exit"&&retreat.units[0].departure.wasSpent);
 check("shatter departure recorded",s.units.filter(u=>u.status==="shattered").every(u=>u.departure.cause==="combat-shatter"&&u.departure.zone===12));
 check("threshold departure recorded",s.units.filter(u=>u.side===1&&u.status==="withdrawn").every(u=>u.departure.cause==="army-break"));
 return {checks,scriptedCombat:{hits,finalScore:game.score(s),fieldLoser:s.fieldLoser,history:s.history},scope:"Scripted action/regression cases, not historical playthrough."};
}
if(require.main===module){process.stdout.write(JSON.stringify(manualTests(require("./native_game.cjs")),null,2)+"\n");}
module.exports=manualTests;
