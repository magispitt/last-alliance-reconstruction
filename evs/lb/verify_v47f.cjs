"use strict";
function verification(core,game,manualTests,fixtures,pilot,campaign,allocation,N=12){
 let checked=[];const ok=(n,b)=>{if(!b)throw Error(n);checked.push(n)};
 const manual=manualTests(game);
 for(let f of fixtures){let s=game.create(f.config),r=core.historical.find(x=>x.name===f.name);for(let side=0;side<2;side++){let counts={};for(let u of s.units.filter(u=>u.side===side))counts[u.code]=(counts[u.code]??0)+1;ok(f.name+" side "+side+" exact roster and FV",s.initial[side]===r.sides[side].expectedFV&&Object.keys(counts).every(k=>counts[k]===r.sides[side].units[k])&&Object.keys(r.sides[side].units).every(k=>counts[k]===r.sides[side].units[k])&&s.generals.filter(g=>g.side===side).map(g=>g.code).sort().join(",")===r.sides[side].generals.slice().sort().join(","));}}
 let results=[];for(let f of fixtures)for(let policy of ["cautious","aggressive"]){let field=[0,0,0],errors=[],samples=[],mean=0;for(let i=1;i<=N;i++){try{let r=pilot.play(f,Math.imul(i,2654435761)>>>0,policy);field[r.outcome.fieldPossession??2]++;mean+=r.actions;if(i===1)samples.push(r)}catch(e){errors.push({i,error:String(e)})}}ok(f.name+" "+policy+" complete runs",errors.length===0);results.push({scenario:f.name,policy,success:N,errors,field,meanActions:mean/N,sample:samples[0]})}
 let e=allocation.examples[0],placements=Object.fromEntries(e.sides.flatMap((side,i)=>side.counters.map(c=>[i+":"+c.id,{zone:null,facing:null}]))),manifest=campaign.fromAllocation(e,placements);
 let state={ended:true,turn:10,fieldLoser:1,generals:[{id:"test-lost",side:1,status:"lost",lossReason:"guard removed"},{id:"test-killed",side:0,status:"killed",lossReason:"failed rally"}],units:manifest.units.map((u,i)=>({...u,zone:u.side===0?7:null,status:u.side===0?(i%3?"fresh":"spent"):(i%3===0?"shattered":i%3===1?"routed":"withdrawn")}))};
 let casualtyTotals=Object.entries(campaign.policies).map(([policy,rates])=>{let r=campaign.casualties(state,manifest,rates);ok(policy+" conserves both personnel inventories",r.totals.every((t,i)=>t.input===e.sides[i].audit.allocatedQuantity&&t.input===t.permanent+t.wounded+t.unrecovered+t.fit));ok(policy+" general lost distinct from killed",r.outcome.sides[0].generals[0].status==="killed"&&r.outcome.sides[1].generals[0].status==="lost");return{policy,totals:r.totals}});
 ok("no victory point input used to assign field possession",campaign.metrics({...state,vp:[0,99999]}).fieldPossession===0);
 let ex=allocation.examples.find(x=>x.sides.some(y=>y.counters.some(c=>["EL","CH"].includes(c.code.slice(1)))));
 // Explicit package exclusion test even if no example has elephants/chariots.
 let special={ended:true,fieldLoser:null,turn:10,units:[{id:"0:elephant",side:0,code:"IEL",status:"spent",zone:6}],generals:[]};
 let sr=campaign.casualties(special,{membership:{"0:elephant":{faction:"test",code:"IEL",capacity:10,members:[{profile:"mum",quantity:10}]}},reserves:[]},campaign.policies.medium);
 ok("animal packages not counted as human casualties",sr.unsupported.length===1&&sr.totals[0].input===0&&sr.unsupported[0].quantity===10);
 return {status:"Verification, not historical outcome validation. Casualty fixture uses invented terminal states.",checked,manualChecks:manual.checks,results,casualtyTotals}
}
if(require.main===module){const n=Number(process.argv[2]??12);if(!Number.isInteger(n)||n<1)throw Error("positive integer sample count required");process.stdout.write(JSON.stringify(verification(require("./native_core.cjs"),require("./native_game.cjs"),require("./manual_tests.cjs"),require("./historical_fixtures.cjs"),require("./historical_pilot.cjs"),require("./campaign_outcome.cjs"),require("../reference/v47d_lb_scale_rounding_attack_checks.json"),n),null,2)+"\n");}
module.exports=verification;
