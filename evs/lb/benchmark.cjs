"use strict";
function benchmark(core,board,fixture,N=200){
 let checks=[];const ok=(name,v)=>{if(!v)throw Error(name);checks.push(name)},reject=(name,fn)=>{let rejected=false;try{fn()}catch{rejected=true}ok(name,rejected)};
 const u=(code,status="fresh")=>({code,status});
 for(let s of core.historical)for(let a of s.sides)ok(s.name+" "+a.name+" FV",core.validateRoster(a).FV===a.expectedFV);
 ok("ALE FV distinction",core.value(u("ALE"))===4&&core.value(u("ALE"),true)===3);
 ok("veteran cataphract",core.moveAllowance(u("VCA"))===1&&core.weight(u("VCA"))===.5);
 ok("fresh LI lead",core.weight(u("ALI"),true)===1&&core.weight(u("ALI"),false)===2);
 ok("two veteran activation",core.groupCost([u("VHI"),u("VHI")])===1);
 ok("tie requires all-out",core.attackResult(u("AHI"),u("AHI"),9).hits===0&&core.attackResult(u("AHI"),u("AHI"),9,{allOut:true}).hits===1);
 ok("mandatory hoplite all-out",core.attackResult(u("AHO"),u("AHI"),9).allOut);
 ok("elephant +3 automatic double",core.attackResult(u("AHI"),u("IEL"),12).hits===2);
 ok("LI screen",core.attackResult(u("VHI"),u("ALI"),12,{screen:true,allOut:true}).hits===1);
 ok("spent cannot all-out",!core.attackResult(u("AHI","spent"),u("AHI"),9,{allOut:true}).allOut);
 ok("LC target restriction",!core.attackResult(u("AHI"),u("ALC"),9,{allOut:true}).allOut);
 ok("command costs",core.bonusCost(u("VHI"),true)===1&&core.bonusCost(u("VHI"),false)===2);
 ok("levy morale",core.unitMorale(u("LHI"),1)===1&&core.unitMorale(u("VHI"),1)===3);
 ok("lowest die",core.moraleBase([6,2],{friendlyOnField:10,enemyOnField:10,shattered:4})===0);
 ok("victory handicap",core.victoryPoints([],[],50,60)===20);
 ok("pre-battle break",core.laneBattle({VHI:17},{AHI:1,LHI:1}).turns===0);
 let s={turn:2,units:[{id:"a",code:"AHI",status:"fresh",zone:7,facing:2,side:0},{id:"b",code:"AHI",status:"fresh",zone:12,facing:0,side:1}],terrain:{}};
 ok("frontal attack",board.activationPlan(s,["a"],[{kind:"attack"}]).attack.to===12);
 reject("no movement into enemy",()=>board.activationPlan(s,["a"],[{kind:"move"}]));
 let cav={...s,units:[{...s.units[0],code:"AHC"},s.units[1]],terrain:{12:["woods"]}};
 ok("rough cavalry costs 2",board.activationPlan(cav,["a"],[{kind:"attack"}]).remainingMoves[0]===0);
 let ca={...cav,units:[{...cav.units[0],code:"ACA"},cav.units[1]]};ok("cataphract rough costs 1",board.activationPlan(ca,["a"],[{kind:"attack"}]).remainingMoves[0]===0);
 let li={turn:2,units:[{...s.units[0],code:"ALI"}],terrain:{}};ok("LI free turn",board.activationPlan(li,["a"],[{kind:"turn",facing:1},{kind:"move"}]).zone===8);
 let dep={turn:1,units:[{...s.units[0],zone:null,facing:null}],terrain:{2:["camp"]}};ok("free camp deployment",board.activationPlan(dep,["a"],[{kind:"deploy",zone:2,facing:2},{kind:"move"}]).zone===7);
 reject("no attack while deploying",()=>board.activationPlan({...dep,units:[...dep.units,{...s.units[1],zone:7}]},["a"],[{kind:"deploy",zone:2,facing:2},{kind:"attack"}]));
 let mounted={...dep,units:[{...dep.units[0],code:"AHC"}]};ok("mounted lateral deployment from left rear",board.activationPlan(mounted,["a"],[{kind:"deploy",zone:1,facing:3},{kind:"move"}]).zone===0);
 reject("no outer rear initial deployment",()=>board.activationPlan(mounted,["a"],[{kind:"deploy",zone:0,facing:3}]));
 let stack={...s,units:[s.units[0],...Array.from({length:4},(_,i)=>({...s.units[0],id:"l"+i,zone:12,code:"LHI"}))],terrain:{12:["woods"]}};reject("rough stacking limit",()=>board.activationPlan(stack,["a"],[{kind:"move"}]));
 ok("inspired leader close shave",board.rally({code:"IL",status:"active"},u("AHI"),3).closeShave);
 ok("mandatory guard rally",board.rally({code:"IL",status:"active"},u("AHI"),9,{ownGuard:true}).mandatory);
 ok("commander cannot rally fresh",!board.rally({code:"BC",status:"active"},u("AHI"),12).allowed);
 ok("commander rally death",board.rally({code:"BC",status:"active"},u("AHI","spent"),3).killed);
 ok("leader guard bonus",board.leaderGuardBonus({code:"AL"},u("VHI"))===2);
 const exact=[];for(let t of fixture.attackChecks.tests){let a=t.ordinary.a,d=t.ordinary.d,counts=[0,0,0];for(let i=1;i<=6;i++)for(let j=1;j<=6;j++)counts[core.attackResult(u(a),u(d),i+j,{lead:true}).hits]++;let expected=(counts[1]+2*counts[2])/36;exact.push({a,d,counts,expectedHits:expected,previousExpected:t.ordinary.expectedHits});ok("v47d crosscheck "+a+" "+d,Math.abs(expected-t.ordinary.expectedHits)<1e-9)}
 let scenarios=fixture.examples.map(e=>({name:e.name,M:e.M,AL:e.attackLimit,sides:e.sides.map(a=>({name:a.faction,units:a.counters.reduce((s,u)=>(s[u.code]=(s[u.code]??0)+1,s),{})}))}));
 function run(s,policy,reverse){let sides=reverse?[s.sides[1],s.sides[0]]:s.sides;let sums={field:[0,0,0],vp:[0,0,0],turns:0,shattered:[0,0],meanVP:[0,0]};let ix=k=>reverse?1-k:k;
 for(let i=0;i<N;i++){let seed=Math.imul(i+1,2654435761)>>>0,r=core.laneBattle(sides[0].units,sides[1].units,{seed,AL:s.AL,...policy});
 let field=r.fieldLoser===null?2:ix(1-r.fieldLoser),vp=r.vp[0]===r.vp[1]?2:ix(r.vp[0]>r.vp[1]?0:1);sums.field[field]++;sums.vp[vp]++;sums.turns+=r.turns;
 for(let k=0;k<2;k++){let stat=r.statuses[k],n=Object.values(stat).reduce((a,b)=>a+b,0),target=Object.values(sides[k].units).reduce((a,b)=>a+b,0);if(n!==target||r.turns>10||r.turns<0||r.trace.some(t=>t.commandsRemaining<0))throw Error("simulation invariant");sums.shattered[ix(k)]+=stat.shattered;sums.meanVP[ix(k)]+=r.vp[k]}}
 return {...sums,turns:sums.turns/N,shattered:sums.shattered.map(x=>x/N),meanVP:sums.meanVP.map(x=>x/N),N}
 }
 function experiment(s){let first=core.laneBattle(s.sides[0].units,s.sides[1].units,{seed:1,AL:s.AL});if(first.turns===0)return{scenario:s,excluded:"one side below native 3 weighted-unit termination threshold at setup",initial:first.initialFV};return {scenario:s,normal:{listedFirst:run(s,{allOut:false,buyBonuses:false},false),reversed:run(s,{allOut:false,buyBonuses:false},true)},aggressive:{listedFirst:run(s,{allOut:true,buyBonuses:true},false),reversed:run(s,{allOut:true,buyBonuses:true},true)}}}
 const results=scenarios.map(experiment),historical=core.historical.map(s=>({...experiment(s),rosterAudit:s.sides.map(core.validateRoster)}));
 ok("seeded results reproducible",JSON.stringify(core.laneBattle({AHI:10},{AHI:10},{seed:2026}))===JSON.stringify(core.laneBattle({AHI:10},{AHI:10},{seed:2026})));
 return{status:"Restricted fixed-lane sandbox, no historical or full LB outcome claim. No fantasy, generals, terrain, true deployment or free manoeuvre in simulations. Historical source roster checks only. Sides reversed; reported counts always in original listed order; third field category means neither side collapsed by turn 10, third VP category is tie.",samplePerOrderPolicy:N,checks,exact,results,historical};
}
if(require.main===module){const core=require("./native_core.cjs"),board=require("./native_board.cjs"),fixture=require("../reference/v47d_lb_scale_rounding_attack_checks.json");const n=Number(process.argv[2]??200);if(!Number.isInteger(n)||n<1)throw Error("positive integer sample required");process.stdout.write(JSON.stringify(benchmark(core,board,fixture,n),null,2)+"\n");}
module.exports=benchmark;
