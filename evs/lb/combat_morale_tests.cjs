"use strict";
function combatMorale(C,B,G){
 let checks=[];const ok=(n,b)=>{if(!b)throw Error(n);checks.push(n)},reject=(n,f)=>{let r=false;try{f()}catch{r=true}ok(n,r)};
 const u=(id,side,z,code="AHI",status="fresh")=>({id,side,zone:z,code,status,facing:side===0?2:0});
 const U=code=>({code,status:"fresh"});
 for(let [code,lead,expected] of [["ALI",true,1],["ALI",false,0],["AHI",true,0],["AHI",false,0],["AHC",true,0],["IEL",false,-1]])ok("6.5 rough terrain "+code+" lead="+lead,C.modifiers(U(code),U("AHI"),{lead,roughTerrain:true})===expected);
 let cfg={startTurn:2,units:[u("a",0,7,"AHO"),u("b",0,6),u("c",0,6),u("d",0,6),u("e",1,12,"AHI","spent"),u("f",1,8),u("g",1,13),u("h",1,13),u("i",1,13)]};
 let s=G.create(cfg);G.begin(s,6);G.activate(s,["a"],[{kind:"attack"}]);reject("9.2 hoplite adjacent to enemy HI at origin cannot advance",()=>G.attack(s,[{id:"a"}],{die:()=>5,advance:["a"]}));ok("9.2 failed advance rolls back",s.pending&&s.units.find(x=>x.id==="e").status==="spent");
 let t=G.create({...cfg,units:cfg.units.map(x=>x.id==="f"?{...x,zone:17}:x)});G.begin(t,6);G.activate(t,["a"],[{kind:"attack"}]);G.attack(t,[{id:"a"}],{die:()=>5,advance:["a"]});ok("9.2 destination-adjacent HI alone does not prohibit advance",t.units.find(x=>x.id==="a").zone===12);
 // §7.3 one shattered LI causes zero-morale LI to flee, but does not by itself
 // cause zero-morale heavy infantry flight; a second LI can cascade.
 let make=(two)=>G.create({startTurn:2,units:[u("a",0,7),u("b",0,6),u("c",0,6),u("d",0,6),u("e",1,12,"ALI","spent"),u("f",1,12,"ALI",two?"spent":"fresh"),u("g",1,12,"LHI"),u("h",1,13),u("i",1,13),u("j",1,13)],generals:[{id:"lost",side:1,code:"AC",status:"lost",zone:null}]});
 // Lead e chosen manually to simulate the previous turn's spent LI facing away;
 // use a legal initial lead selection via explicit state for this isolated fixture.
 let m=make(false);m.leads[12]="e";G.begin(m,6);G.activate(m,["a"],[{kind:"attack"}]);let dice=[5,5,1];G.attack(m,[{id:"a"}],{die:()=>dice.shift()??1,chooseDefender:es=>es.find(u=>u.id==="g")?.id??es[0].id});
 ok("7.3 LI shatter triggers zero LI flight",m.units.find(x=>x.id==="f").status==="withdrawn");ok("7.3 two LI removals cascade to zero HI",m.units.find(x=>x.id==="g").status==="withdrawn");
 // Single LI loss, other fresh HI morale zero, no second LI present.
 let n=G.create({startTurn:2,units:[u("a",0,7),u("b",0,6),u("c",0,6),u("d",0,6),u("e",1,12,"ALI","spent"),u("g",1,12,"LHI"),u("h",1,13),u("i",1,13),u("j",1,13)],generals:[{id:"lost",side:1,code:"AC",status:"lost",zone:null}]});n.leads[12]="e";G.begin(n,6);G.activate(n,["a"],[{kind:"attack"}]);dice=[5,5,1];G.attack(n,[{id:"a"}],{die:()=>dice.shift()??1});ok("7.3 single LI shatter does not panic zero HI",n.units.find(x=>x.id==="g").status==="fresh");
 return checks
}
if(require.main===module)process.stdout.write(JSON.stringify(combatMorale(require("./native_core.cjs"),require("./native_board.cjs"),require("./native_game.cjs")),null,2)+"\n");
module.exports=combatMorale;
