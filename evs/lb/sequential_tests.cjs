"use strict";
function sequentialTests(G){
 let checks=[];const ok=(n,v)=>{if(!v)throw Error(n);checks.push(n)},reject=(n,fn)=>{let x=false;try{fn()}catch{x=true}ok(n,x)};
 let u=(id,side,z,code="AHI",status="fresh")=>({id,side,zone:z,code,status,facing:side===0?2:0});
 let cfg={startTurn:2,units:[u("a",0,7),u("b",0,7),u("c",0,7),u("d",0,6),u("e",1,12),u("f",1,12),u("g",1,13),u("h",1,13)]};
 let t=G.create(cfg);G.begin(t,6);ok("own lead cleared, previous lead remembered",!t.leads[7]&&t.startLeads[7]==="a"&&t.leads[12]==="e");G.activate(t,["a","b","c"],[{kind:"attack"}]);let observed=[],dice=[5,5,1,1,1,1,1,1];let result=G.attack(t,x=>{observed.push(x);return {id:x.choices[0].id,bonus:x.performed.length>0&&x.choices[0].optionalBonusAffordable}},{die:()=>dice.shift()??1,chooseDefender:es=>es[0].id});
 ok("later decision observes resolved first attack",observed[1].performed.length===1&&observed[1].performed[0].hits===1&&observed[1].defender.status==="spent");
 ok("all eligible attacks taken",result.length===3);
 ok("attack bonuses chosen after previous roll",observed[1].commands===observed[0].commands&&observed[2].commands===observed[1].commands-2);
 let z=G.create(cfg);G.begin(z,6);G.activate(z,["a","b","c"],[{kind:"attack"}]);let before=JSON.stringify(z);reject("cannot decline remaining legal attack",()=>G.attack(z,x=>x.performed.length?null:{id:"a"},{die:()=>1}));ok("invalid decision rolls back game state",JSON.stringify(z)===before);
 let h=G.create({...cfg,units:cfg.units.map(x=>x.side===0&&x.zone===7?{...x,code:"APH"}:x)});G.begin(h,6);G.activate(h,["a","b","c"],[{kind:"attack"}]);let r=G.attack(h,x=>({id:x.choices[0].id,...(x.choices[0].helperIds.length?{helperId:x.choices[0].helperIds[0]}:{})}),{die:()=>4});ok("paired helper reserved and never attacks",r.length===2&&r[1].delta===0);
 let d=G.create(cfg);G.begin(d,6);G.activate(d,["a","b","c"],[{kind:"attack"}],{mode:"discount"});ok("discount permits only one attack",G.attack(d,x=>({id:x.choices[0].id}),{die:()=>1}).length===1);
 let half=G.create({...cfg,AL:3,units:[u("a",0,7,"AHC"),u("b",0,7,"AHC"),u("c",0,6),u("d",0,6),...cfg.units.filter(u=>u.side===1)]});G.begin(half,6);G.activate(half,["a","b"],[{kind:"attack"}]);let w=[];G.attack(half,x=>{w.push(x.choices[0]);return{id:x.choices[0].id}},{die:()=>1});ok("half weight fills remaining limit",w.length===2&&w[0].weight===2&&w[1].halfWeight&&w[1].weight===1);
 let end=G.create(cfg);G.begin(end,6);G.finish(end,{chooseLead:(units,z)=>z===7?"c":units[0].id});ok("explicit end-turn lead selection",end.leads[7]==="c");
 let adv=G.create({...cfg,units:cfg.units.filter(x=>x.id!=="f").map(x=>x.id==="e"?{...x,status:"spent"}:x).concat([u("i",1,13)])});G.begin(adv,6);G.activate(adv,["a","b","c"],[{kind:"attack"}]);let called=false;G.attack(adv,x=>({id:x.choices[0].id}),{die:()=>5,advance:x=>{called=true;return ["a"]}});ok("advance decided after combat",called&&adv.units.find(x=>x.id==="a").zone===12&&adv.leads[12]==="a");
 return checks
}
if(require.main===module)process.stdout.write(JSON.stringify(sequentialTests(require("./native_game.cjs")),null,2)+"\n");
module.exports=sequentialTests;
