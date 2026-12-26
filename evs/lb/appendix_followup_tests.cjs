"use strict";
function test(C,B,G,commitment,assets,mixed){
 const checks=[],ok=(n,b)=>{if(!b)throw Error(n);checks.push(n)},reject=(n,f)=>{let yes=false;try{f()}catch{yes=true}ok(n,yes)};
 const u=(id,side,zone,code="AHI",status="fresh",facing=side?0:2)=>({id,side,zone,code,status,facing:zone===null?null:facing}),U=(code,status="fresh")=>({code,status}),A={kind:"attack"},T=facing=>({kind:"turn",facing}),M={kind:"move"};
 const base={startTurn:2,AL:3,units:[u("a",0,7),u("b",0,7),u("c",0,6),u("d",0,6),u("e",1,12),u("f",1,12),u("g",1,13),u("h",1,13)]};
 const raw=(units,terrain={})=>({turn:2,units,terrain}),state=(cfg={})=>{let s=G.create({...base,...cfg});G.begin(s,6);return s},unit=(s,id)=>s.units.find(v=>v.id===id);
 for(let m of [1,1.5,2,2.5,3,4,5,6,7,8])ok("1.2 ordinary nominal ratios M="+m,[["LHI",1000],["ALI",500],["VHO",250],["LHC",500],["ALC",250],["VCA",125]].every(([c,p])=>commitment.nominal(c,m)===p*m));
 ok("1.2 specialist scale primitive",[100,50,25,10,5].every(p=>assets.scale(1000,p,4,3).nominal===4*p));
 let rs=raw([u("a",0,7,"AHC")],{12:["woods","marsh","hill","river"]});
 ok("2.2 compound movement cost once",B.movementCost(rs,rs.units[0],12)===2);
 ok("2.2 compound stacking cap once",B.cap(rs,12)===8);
 ok("2.2 untagged adjacent unaffected",B.cap(rs,11)===12&&B.movementCost(rs,rs.units[0],11)===1);
 ok("2.2 cavalry attack into rough consumes two moves",B.activationPlan({...rs,units:[...rs.units,u("e",1,12)]},["a"],[A]).remainingMoves[0]===0);
 reject("2.2 impassable dominates other terrain",()=>B.activationPlan(raw([u("a",0,7)],{12:["hill","impassable"]}),["a"],[M]));
 for(let k of [[6,11],[7,12],[8,13]])ok("2.3 valid keys "+k,G.create({...base,keyZones:k}).keyZones.join()===k.join());
 for(let k of [[2,13],[7,17],[12,7],[5,12],[7,14]])reject("2.3 invalid keys "+k,()=>G.create({...base,keyZones:k}));
 for(let k of [[1,16],[2,17],[3,18]])ok("2.3 valid camps "+k,G.create({...base,campZones:k,terrain:{[k[0]]:["camp"],[k[1]]:["fortifiedCamp"]}}).campZones.join()===k.join());
 for(let k of [[0,17],[7,17],[2,12],[17,2]])reject("2.3 invalid camps "+k,()=>G.create({...base,campZones:k,terrain:{[k[0]]:["camp"],[k[1]]:["fortifiedCamp"]}}));
 ok("2.3 infer camp from native terrain",G.create({...base,terrain:{2:["camp"],18:["fortifiedCamp"]}}).campZones.join()==="2,18");
 reject("2.3 reject camp metadata without terrain",()=>G.create({...base,campZones:[2,null]}));
 reject("2.3 reject omitted declared camp",()=>G.create({...base,campZones:[null,null],terrain:{2:["camp"]}}));
 reject("2.3 reject two friendly camps",()=>G.create({...base,terrain:{1:["camp"],2:["fortifiedCamp"]}}));
 reject("2.3 reject contradictory camp types",()=>G.create({...base,terrain:{2:["camp","fortifiedCamp"]}}));
 reject("2.3 reject impassable camp",()=>G.create({...base,terrain:{2:["camp","impassable"]}}));
 ok("2.3 Fig36 key and camp distinct",mixed[0].config.keyZones[0]===7&&mixed[0].config.campZones[0]===2&&G.create(mixed[0].config).initial.join()==="65,53");
 let s=state(),n=s.commands;G.activate(s,["a","b"],[A],{mode:"discount"});let d=G.attack(s,x=>({id:x.choices[0].id}),{die:()=>1});ok("4.2 discount one command and attack",s.commands===n-1&&d.length===1);
 reject("4.2 discount no movement",()=>B.activationPlan(raw([u("a",0,7),u("b",0,7)]),["a","b"],[M],{mode:"discount"}));
 ok("4.2 discount allows turning",B.activationPlan(raw([u("a",0,7),u("b",0,7)]),["a","b"],[T(1)],{mode:"discount"}).cost===1);
 reject("4.2 discount no deployment",()=>B.activationPlan(raw([u("a",0,null),u("b",0,null)]),["a","b"],[{kind:"deploy",zone:2,facing:2}],{mode:"discount"}));
 let clear={units:base.units.map(v=>v.id==="e"?{...v,status:"spent"}:v.id==="f"?{...v,zone:13}:v).concat(u("i",1,13))};
 s=state(clear);G.activate(s,["a","b"],[A],{mode:"discount"});let before=JSON.stringify(s);reject("4.2 rejects two advancing",()=>G.attack(s,x=>({id:x.choices[0].id}),{die:()=>6,advance:["a","b"]}));ok("4.2 failed advance atomic",JSON.stringify(s)===before);
 G.attack(s,x=>({id:x.choices[0].id}),{die:()=>6,advance:["a"]});ok("4.2 attacking lead advances",unit(s,"a").zone===12&&unit(s,"b").zone===7);
 for(let side of [0,1])for(let [from,to,f] of side===0?[[10,11,1],[14,13,3],[16,11,0],[17,12,0],[18,13,0]]:[[5,6,1],[9,8,3],[1,6,2],[2,7,2],[3,8,2]]){
 let x=u("a",side,from,"AHC","fresh",(f+1)%4),e=u("e",1-side,to);
 reject("6.1 turn attack forbidden "+side+":"+from,()=>B.activationPlan(raw([x,e]),["a"],[T(f),A]));
 ok("6.1 already facing allowed "+side+":"+from,B.activationPlan(raw([{...x,facing:f},e]),["a"],[A]).attack.to===to);}
 reject("6.1 all mixed units must afford attack",()=>B.activationPlan(raw([u("a",0,7,"AHI"),u("b",0,7,"AHC"),u("e",1,8),u("f",1,12)],{8:["hill","woods"]}),["a","b"],[T(1),A]));
 let army=[u("a",0,7,"AHC"),u("b",0,7,"AHC"),u("c",0,7,"AHI"),u("d",0,6),...base.units.filter(v=>v.side===1)];
 s=state({units:army,terrain:{7:["river","marsh"],12:["stream","woods"]}});G.activate(s,["a","b","c"],[A]);let seen=[];d=G.attack(s,x=>{seen.push(x);return{id:x.choices.find(v=>v.id==="a")?.id??x.choices[0].id}},{die:()=>1});
 ok("6.3 mixed water halves limit",seen[0].limit===2&&d.length===1);
 ok("6.3 legionary and cataphract weights",C.weight(U("VLE"))===1&&C.weight(U("VCA"))===.5&&C.weight(U("ACA"))===1);
 ok("6.8 previous fresh LI or elephant lead reduces weight",C.weight(U("ALI"),true)===1&&C.weight(U("ALI","spent"),true)===2&&C.weight(U("IEL"),true)===1&&C.weight(U("IEL"),false)===2);
 ok("6.5 independent terrain modifiers additive",C.modifiers(U("AHI"),U("AHI"),{lead:true,downhill:true,intoRiver:true,roughTerrain:true})===2);
 ok("6.5 cavalry advantages applied once",C.modifiers(U("AHC"),U("AHI"),{lead:true,edgeBoth:true,defenderHasFreshMobile:true,defenderFacingAway:true})===2);
 ok("6.5 wet conditions once, fatigue separate",C.modifiers(U("ACH","spent"),U("AHI"),{lead:true,wet:true,streamOrRiver:true,fatigued:true})===-1);
 ok("6.5 wet spent LC penalized (p56)",C.modifiers(U("ALC"),U("AHI"),{wet:true})===0&&C.modifiers(U("ALC","spent"),U("AHI"),{wet:true})===-1);
 ok("6.5 paired bonus only against heavy infantry",C.modifiers(U("AHO"),U("ALI"),{pairedFreshAverage:true})===0&&C.modifiers(U("APH"),U("AHI"),{pairedFreshAverage:true})===1);
 ok("6.5 phalangite rough terrain",C.modifiers(U("APH"),U("AHI"),{lead:true,phalanxFlankedOrTerrain:true})===1);
 s=state({generals:[{id:"C",side:0,code:"UC",zone:7}]});n=s.commands;G.activate(s,["a","b"],[A],{commander:"C"});let offered;
 d=G.attack(s,x=>{if(!offered)offered=x.choices[0];return{id:x.choices[0].id,bonus:x.performed.length===0}},{die:()=>1});
 ok("8.4 partial exemption optional top-up",offered.mandatoryBonus===0&&offered.bonusCommands===1&&s.commands===n-2&&s.generals[0].attackLeft===0);
 let cfg={units:base.units.map(v=>["e","f"].includes(v.id)?{...v,code:"AHO"}:v),generals:[{id:"G",side:1,code:"AL",guardId:"f"}],initialLeads:{12:"e"}};
 s=state(cfg);G.activate(s,["a","b"],[A],{mode:"discount"});let dice=[4,5,5,5];G.attack(s,x=>({id:x.choices[0].id}),{die:()=>dice.shift(),chooseRally:()=>false});ok("9.2 mandatory rally other hoplite",s.history.some(e=>e.event==="rally"&&e.unit==="e"&&e.mandatory&&e.success)&&dice.length===0);
 ok("9.2 enemy hoplites negate HI morale bonus",C.unitMorale(U("AHO"),1,{adjacentEnemyHoplite:true})===1&&C.unitMorale(U("AHO"),1,{adjacentEnemyHoplite:false})===2);
 let dep={startTurn:1,units:[u("a",0,null,"ASCH"),u("b",0,2),u("c",0,6),u("d",0,6),u("i",0,6),...base.units.filter(v=>v.side===1)],generals:[{id:"G",side:0,code:"AL",guardId:"a"}]};
 s=state(dep);G.activate(s,["a"],[{kind:"deploy",zone:2,facing:2}]);ok("9.5 occupied deployment removes chariot guard",unit(s,"a").status==="withdrawn"&&s.generals[0].status==="lost");
 s=state({units:base.units.map(v=>v.id==="a"?{...v,code:"ASCH"}:v)});G.activate(s,["a","b"],[A],{mode:"discount"});d=G.attack(s,x=>({id:x.choices[0].id}),{die:()=>1});ok("9.5 discount forces scythed lead",d.length===1&&d[0].attacker==="a");
 // 6.3 half weight must exactly use the remaining limit; each chosen supporting
 // hoplite is reserved and cannot subsequently attack or support another.
 let halfCfg={units:[u("a",0,7,"AHC"),u("b",0,7,"AHC"),u("c",0,6),u("d",0,6),...base.units.filter(v=>v.side===1&&v.zone===12),u("g",1,17),u("h",1,17)]};
 s=state(halfCfg);G.activate(s,["a","b"],[A]);let choices=[];
 d=G.attack(s,x=>{choices.push(x);return{id:x.choices[0].id}},{die:()=>1});
 ok("6.3 half-weight fills remaining one exactly",d.length===2&&choices[0].limit===3&&choices[1].choices[0].halfWeight&&choices[1].choices[0].weight===1);
 let pairCfg={AL:3,units:[u("a",0,7,"AHO"),u("b",0,7,"AHO"),u("c",0,7,"AHO"),u("d",0,7,"AHO"),...base.units.filter(v=>v.side===1)]};
 s=state(pairCfg);G.activate(s,["a","b","c","d"],[A]);let prompts=[];
 d=G.attack(s,x=>{prompts.push(x);return x.performed.length===1?{id:"b",helperId:"c"}:{id:x.choices[0].id}},{die:()=>1,chooseAllOut:()=>false});
 ok("6.3 paired helper cannot attack or support again",d.map(x=>x.attacker).join()==="a,b,d"&&prompts[2].choices.every(x=>x.id!=="c"&&!x.helperIds.includes("c")));
 // §§6.8 and 9.5 both prescribe lead status in the rare mixed conflict.
 // Retain existing more-specific 'always' scythed priority; this is an interpretation.
 let conflict={units:[u("a",0,7),u("b",0,6),u("c",0,6),u("d",0,17,"AHC","fresh",0),u("e",1,12,"ASCH"),u("f",1,12,"ALI","spent"),u("g",1,12),u("h",1,13),u("i",1,13),u("j",1,13)]};
 s=state(conflict);ok("6.8/9.5 conflict interpretation scythed lead first",s.leads[12]==="e");
 G.activate(s,["a"],[A]);let draws=0;d=G.attack(s,x=>({id:x.choices[0].id}),{die:()=>{draws++;return 1}});
 ok("6.8/9.5 after chariot rout compulsory spent LI takes lead",d[0].automaticRemoval==="e"&&draws===0&&s.leads[12]==="f");
 // 8.4 first fully fundable bonus cannot be withheld; partial top-up is optional.
 // A later cheap bonus may use an unused remainder if earlier costly bonus declined.
 s=state({units:base.units.map(v=>v.id==="b"?{...v,code:"ALC"}:v),generals:[{id:"C",side:0,code:"UC",zone:7}]});n=s.commands;G.activate(s,["a","b"],[A],{commander:"C"});let offers=[];
 d=G.attack(s,x=>{offers.push(x.choices);return{id:x.choices.find(v=>v.id===(x.performed.length?"b":"a")).id,bonus:false}},{die:()=>1});
 ok("8.4 partial remainder funds first fully eligible later bonus",offers[0].find(v=>v.id==="a").mandatoryBonus===0&&offers[1].find(v=>v.id==="b").mandatoryBonus===1&&s.generals[0].attackLeft===0&&s.commands===n-1);
 // §9.5 scythed unit lost on turning; accompanying non-chariot may still attack.
 let mixedTurn={units:[u("a",0,7,"ASCH"),u("b",0,7,"AHC"),u("c",0,6),u("d",0,6),u("e",1,8),u("f",1,12),u("g",1,13),u("h",1,13)]};
 s=state(mixedTurn);G.activate(s,["a","b"],[T(1),A],{mode:"discount"});d=G.attack(s,x=>({id:x.choices[0].id}),{die:()=>1});
 ok("9.5 mixed discount turn removes scythed, other unit attacks",unit(s,"a").status==="withdrawn"&&d.length===1&&d[0].attacker==="b");
 return checks;
}
module.exports=test;
if(require.main===module)process.stdout.write(JSON.stringify(test(require("./native_core.cjs"),require("./native_board.cjs"),require("./native_game.cjs"),require("./campaign_commitment.cjs"),require("./special_asset_scale.cjs"),require("./historical_mixed_arms.cjs")),null,2)+"\n");
