"use strict";
function verify(game,pilot,manual,trial,selective,defensive,campaign,bridge,strategy,source,fixture,battle,offense,defense,me){
 let checks=[];const ok=(n,b)=>{if(!b)throw Error(n);checks.push(n)},reject=(n,fn)=>{let r=false;try{fn()}catch{r=true}ok(n,r)};
 let baseline=campaign.create(source,{assumption:"Hypothetical baseline: ordinary establishment available for research; no claim of historical mobilization."});
 let reserved=campaign.reserve(baseline,fixture.request),alloc=campaign.allocate(reserved,fixture.request.id,{M:1});
 ok("ordinary stock count and total",baseline.stocks.length===290&&baseline.stocks.reduce((n,r)=>n+r.input,0)===1044097);
 ok("saved allocation exact",JSON.stringify(alloc)===JSON.stringify(fixture.allocation));
 let settled=campaign.settle(reserved,{...fixture.settlement,eventId:fixture.settlement.id});
 let next=settled;for(let e of fixture.recovery)next=campaign.transfer(next,{...e,eventId:e.id});
 ok("campaign fixture snapshots exactly reproduce",JSON.stringify([baseline,reserved,settled,...fixture.recovery.map((e,i)=>fixture.recovery.slice(0,i+1).reduce((s,x)=>campaign.transfer(s,{...x,eventId:x.id}),settled))].map(s=>({day:s.day,stocks:s.stocks.filter(r=>fixture.request.commitments.some(c=>c.stockId===r.id)).map(r=>({id:r.id,counts:r.counts}))})))===JSON.stringify(fixture.snapshots));
 reject("settlement cannot be duplicated",()=>campaign.settle(settled,{...fixture.settlement,eventId:"duplicate"}));
 let newReq={...fixture.request,id:"second",commitments:fixture.request.commitments.map(c=>({...c,quantity:c.side===0?baseline.stocks.find(r=>r.id===c.stockId).input:c.quantity}))};reject("already committed people cannot be reused",()=>campaign.reserve(reserved,newReq));
 let mount=baseline.stocks.find(r=>["HC","LC","CA"].includes(r.code.slice(1)));reject("mounted stock not presumed equipped",()=>campaign.reserve(baseline,{...fixture.request,id:"mount",commitments:[{stockId:mount.id,side:0,quantity:1},fixture.request.commitments[1]]}));
 let reduced=campaign.reserve(baseline,{...fixture.request,id:"residual",commitments:fixture.request.commitments.map(c=>({...c,quantity:c.quantity+25}))});
 let strict=campaign.allocate(reduced,"residual",{M:1}),rounded=campaign.allocate(reduced,"residual",{M:1,rounding:"nearest",maxDistortion:.2});
 ok("residuals preserved and bounded rounding works",strict.reserves.reduce((n,r)=>n+r.quantity,0)===50&&rounded.reserves.length===0&&Object.values(rounded.membership).reduce((n,r)=>n+r.capacity,0)===3050);
 let prepared=bridge.prepare(reserved,battle.prepared.battleId,battle.prepared.scale,Object.fromEntries(battle.prepared.config.units.map(u=>[u.id,{zone:u.zone,facing:u.facing}])));
 ok("battle preparation exact",JSON.stringify(prepared)===JSON.stringify(battle.prepared));
 let run=pilot.play(prepared,battle.seed,battle.policy);
 ok("synthetic tactical outcome exactly reproduced",JSON.stringify(run.outcome)===JSON.stringify(battle.outcome));
 let assessments=battle.assessment.details.filter(r=>r.kind==="counter").map(r=>({counter:r.counter,stockId:r.stockId,counts:r.counts})),posted=bridge.settlement(reserved,prepared,run.outcome,{eventId:battle.assessment.eventId,day:battle.assessment.day,reason:"Synthetic explicit assessment, NOT casualty prediction",assessments,reserveAssessments:[]});
 ok("synthetic outcome assessment exactly reproduced",JSON.stringify(posted.record)===JSON.stringify(battle.assessment));
 ok("unassessed survivors unavailable",posted.record.details.reduce((n,r)=>n+r.unassessed,0)===2965);
 reject("incomplete counter report rejected",()=>bridge.settlement(reserved,prepared,run.outcome,{eventId:"bad",day:1,reason:"test",assessments:assessments.slice(1),reserveAssessments:[]}));
 let s=strategy.season(1700,6,["Lindon","Mordor"]),trace=[];while(!s.complete){trace.push([s.player,s.phase]);s=strategy.advance(s)}
 ok("native strategic phase sequence reproduced",JSON.stringify(trace)===JSON.stringify(me.phaseTrace)&&JSON.stringify(s)===JSON.stringify(me.winterBoundary));
 ok("abstract subsistence reproduced",JSON.stringify(strategy.subsistence({tileType:"village",banners:[{id:"A",baggage:1},{id:"B",baggage:0},{id:"C",baggage:0}],foraging:["A"],baggageAfter:{A:0,B:0,C:0}}))===JSON.stringify(me.subsistenceExample));
 ok("shortfall Warhammer points table reproduced",JSON.stringify(Array.from({length:6},(_,i)=>strategy.shortfall(i+1,6)))===JSON.stringify(me.shortfallTable));
 let o=trial(pilot,pilot.withGame(game.withExperiment(selective)),10),d=trial(pilot,pilot.withGame(game.withExperiment(defensive)),10,{includePaid:false});
 ok("640 selective trials exactly reproduced",JSON.stringify(o)===JSON.stringify(offense.results));
 ok("560 defensive trials exactly reproduced",JSON.stringify(d)===JSON.stringify(defense.results));
 return {status:"Research regression checks, not historical validation",checks,manualChecks:manual(game).checks}
}
if(require.main===module){let j=p=>require("../reference/"+p+".json");process.stdout.write(JSON.stringify(verify(require("./native_game.cjs"),require("./historical_pilot.cjs"),require("./manual_tests.cjs"),require("./experimental_creature_trials.cjs"),require("./experimental_selective_support.cjs"),require("./experimental_defensive_support.cjs"),require("./campaign_commitment.cjs"),require("./campaign_battle_bridge.cjs"),require("./mighty_empires_reference.cjs"),j("v47a_lb_reconstruction"),j("v47m_campaign_commitment_fixture"),j("v47m_campaign_battle_fixture"),j("v47m_selective_support"),j("v47m_defensive_support"),j("v47m_mighty_empires_reference")),null,2)+"\n");}
module.exports=verify;
