"use strict";
function edgeTests(G){
 let checks=[];const ok=(n,v)=>{if(!v)throw Error(n);checks.push(n)},reject=(n,fn)=>{let x=false;try{fn()}catch{x=true}ok(n,x)};
 let u=(id,side,z,code="AHI",status="fresh")=>({id,side,zone:z,code,status,facing:side===0?2:0});
 let cfg={startTurn:2,units:[u("a",0,7),u("b",0,7),u("c",0,6),u("d",0,6),u("e",1,12),u("f",1,13),u("g",1,13),u("h",1,13)]};
 let t=G.create(cfg);G.begin(t,6);reject("empty activation rejected",()=>G.activate(t,["a"],[]));
 let z=G.create({...cfg,units:cfg.units.map(x=>x.id==="e"?{...x,status:"spent"}:x),generals:[{id:"C",side:0,code:"AC",zone:7}]});G.begin(z,6);G.activate(z,["a","b"],[{kind:"attack"}],{commander:"C"});G.attack(z,x=>({id:x.choices[0].id}),{die:()=>5,advance:x=>({ids:["a"],commander:false})});ok("8.2 commander may stay while unit advances",z.generals[0].zone===7&&z.units.find(u=>u.id==="a").zone===12&&z.units.find(u=>u.id==="b").zone===7);G.finish(z);ok("commander survives with friendly unit",z.generals[0].status==="active");
 let r=G.create({...cfg,units:cfg.units.map(x=>x.id==="e"?{...x,status:"spent"}:x),generals:[{id:"C",side:0,code:"AC",zone:7}]});G.begin(r,6);G.activate(r,["a","b"],[{kind:"attack"}],{commander:"C"});G.attack(r,x=>({id:x.choices[0].id}),{die:()=>5,advance:x=>({ids:["a"],commander:true})});ok("8.2 commander may accompany advance",r.generals[0].zone===12);
 let wet=(terrain)=>{let s=G.create({...cfg,wet:true,terrain});G.begin(s,6,1);G.activate(s,["a","b"],[{kind:"attack"}]);return G.attack(s,[{id:"a"}],{die:()=>4})[0].delta};ok("6.5 wet stream penalty applies to attacker zone",wet({7:["stream"]})===-1&&wet({12:["stream"]})===0);
 let a=G.create({...cfg,units:cfg.units.map(x=>x.id==="e"?{...x,zone:12}:x).concat([u("i",1,12),u("j",1,12)])});G.begin(a,6);G.activate(a,["a","b"],[{kind:"attack"}]);let dice=[1,1,4,5];let hits=G.attack(a,[{id:"a"},{id:"b"}],{die:()=>dice.shift()??6,chooseAllOut:()=>true});ok("6.4 nonlead all-out does not remove original lead",hits[1].allOut&&a.leads[7]==="a");
 return checks
}
if(require.main===module)process.stdout.write(JSON.stringify(edgeTests(require("./native_game.cjs")),null,2)+"\n");
module.exports=edgeTests;
