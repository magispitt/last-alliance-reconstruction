"use strict";
function tests(G){
 let checks=[];const ok=(n,b)=>{if(!b)throw Error(n);checks.push(n)},reject=(n,fn)=>{let r=false;try{fn()}catch{r=true}ok(n,r)};
 const u=(id,side,z,code="AHI",status="fresh",facing=side?0:2)=>({id,side,zone:z,code,status,facing});
 let base=[u("a",0,7),u("b",0,6),u("c",0,6),u("d",0,6)];
 let other=[u("e",1,12,"AHC"),u("f",1,12),u("g",1,13),u("h",1,13),u("i",1,13)];
 let cfg={startTurn:2,units:[...base,...other],generals:[{id:"G",side:1,code:"AL",guardId:"e"}]};
 let state=G.create(cfg);G.begin(state,6);G.activate(state,["a"],[{kind:"attack"}]);let dice=[4,5,1,2,3];let r=G.attack(state,x=>({id:x.choices[0].id}),{die:()=>dice.shift()});
 let morale=state.history.find(e=>e.event==="morale");
 ok("7.1 general killed without shatter triggers one die",r[0].killedGenerals.join(",")==="G"&&r[0].shattered.length===0&&morale.dice.join(",")==="3"&&dice.length===0);
 ok("7.3 general-only trigger leaves zero-morale spent cavalry",morale.base===1&&state.units.find(u=>u.id==="e").status==="spent"&&morale.withdrawals.length===0);
 let cfg2={...cfg,units:[...base,u("e",1,12,"AHI","spent"),u("f",1,12,"AHI","spent"),u("g",1,13),u("h",1,13),u("i",1,13),u("j",1,13)]};
 state=G.create(cfg2);G.begin(state,6);G.activate(state,["a"],[{kind:"attack"}]);dice=[5,5,1,2,6,1];r=G.attack(state,x=>({id:x.choices[0].id}),{die:()=>dice.shift()});morale=state.history.find(e=>e.event==="morale");
 ok("7.1 general death and shatter trigger two dice, take lower",r[0].killedGenerals.join(",")==="G"&&r[0].shattered.join(",")==="e"&&morale.dice.join(",")==="6,1"&&morale.base===0&&dice.length===0);
 ok("7.3 same-zone zero morale spent HI routs after shatter",state.units.find(u=>u.id==="f").status==="routed"&&morale.withdrawals.includes("f"));
 let plain={startTurn:2,units:[...base,...other]};
 state=G.create({...plain,initialLeads:{12:"f"}});ok("source initial lead selected from legal units",state.leads[12]==="f");
 reject("initial lead not in zone",()=>G.create({...plain,initialLeads:{12:"g"}}));
 reject("initial spent LI lead excluded when no rear threat",()=>G.create({...plain,units:plain.units.map(u=>u.id==="e"?{...u,code:"ALI",status:"spent"}:u),initialLeads:{12:"e"}}));
 let legal={...plain,units:[...plain.units.map(u=>u.id==="e"?{...u,code:"ALI",status:"spent"}:u),u("rear",0,17,"AHC","fresh",0)],initialLeads:{12:"e"}};
 ok("rear-facing enemy makes spent LI compulsory",G.create(legal).leads[12]==="e");
 reject("cannot override compulsory spent LI",()=>G.create({...legal,initialLeads:{12:"f"}}));
 reject("invalid terrain zone",()=>G.create({...plain,terrain:{20:["hill"]}}));
 reject("invalid terrain tag",()=>G.create({...plain,terrain:{7:["foo"]}}));
 reject("duplicate key zone",()=>G.create({...plain,keyZones:[7,7]}));
 reject("invalid general status",()=>G.create({...cfg,generals:[{...cfg.generals[0],status:"unknown"}]}));
 return checks
}
module.exports=tests;
if(require.main===module)process.stdout.write(JSON.stringify(tests(require("./native_game.cjs")),null,2)+"\n");
