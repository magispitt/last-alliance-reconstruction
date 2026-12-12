"use strict";
function verify(game,core,board,manual,campaign,muster,availability,fixtures,mixed,pilot,resample,cal,diagnose,cause,samples,stored,storedCause,musterFixture){
 let checks=[];const ok=(n,v)=>{if(!v)throw Error(n);checks.push(n)};
 const unit=(id,side,zone,facing)=>({id,code:"AHI",side,zone,facing});
 let cfg={startTurn:2,units:[unit("a",0,7,2),unit("b",0,6,2),unit("c",0,6,2),unit("d",1,12,0),unit("e",1,13,0),unit("f",1,13,0)]};
 let s=game.create(cfg);game.begin(s,6);game.activate(s,["a"],[{kind:"attack"}]);game.attack(s,[{id:"a"}],{die:()=>4,chooseAllOut:()=>true});
 ok("all-out-only attacker spent with no received hit",s.units[0].status==="spent"&&s.units[0].exposure.allOut===1&&s.units[0].exposure.hitsReceived===0);
 ok("defender hit recorded separately",s.units[3].status==="spent"&&s.units[3].exposure.hitsReceived===1&&s.units[3].exposure.hitsNegated===0&&s.units[3].exposure.allOut===0);
 let q=game.create({...cfg,generals:[{id:"L",side:1,code:"IL",guardId:"d"}]});game.begin(q,6);game.activate(q,["a"],[{kind:"attack"}]);let dice=[5,4,6,6];game.attack(q,[{id:"a"}],{die:()=>dice.shift()??6});
 ok("rally negation counted without spending target",q.units[3].status==="fresh"&&q.units[3].exposure.hitsReceived===1&&q.units[3].exposure.hitsNegated===1);
 let f=mixed[0],initial=game.create(f.config);ok("Cynoscephalae source FV",initial.initial.join(",")==="65,53");ok("Cynoscephalae map covers skirmishing detachments only",initial.units.filter(u=>u.zone!==null&&u.side===0).length===4&&initial.units.filter(u=>u.zone!==null&&u.side===1).length===4);
 let r=pilot.play(f,Math.imul(1,2654435761)>>>0,"aggressive",{reinforce:true});ok("reinforcements actually entered field",r.outcome.sides.every(a=>a.undeployed.length< (a.side===0?13:11)));
 ok("hit negations cannot exceed received hits",r.outcome.sides.every(a=>a.exposure.every(e=>e.hitsNegated<=e.hitsReceived)));
 const old=resample(pilot,fixtures,samples,40);ok("400 prior historical samples unchanged",JSON.stringify(old.cases)===JSON.stringify(samples.cases));
 const next=diagnose(core,pilot,fixtures,mixed,cal,samples,stored.N);ok("240 withdrawal and mixed-arms diagnostic runs reproduced",JSON.stringify(next.results)===JSON.stringify(stored.results)&&next.results.every(c=>c.runs.length===40&&c.runs.every(r=>!r.error)));
 ok("cause-aware sensitivity reproducible",JSON.stringify(cause(stored))===JSON.stringify(storedCause));
 const hist=musterFixture.historical.ledger;ok("reported Macedonian known minimum unavailable and maximum possible ready",availability.report(hist).sides[1].confirmedOrAssessedUnavailable===13000&&availability.report(hist).sides[1].possibleReadyUpperBound===12500);
 ok("unreported Roman prisoners not asserted zero",!hist.cohorts[0].reportedCategories.includes("captured"));
 let [syn,elapsed,healed,ready]=musterFixture.synthetic;ok("elapsed date does not release soldiers",JSON.stringify(muster.passageOfTime(syn,30))===JSON.stringify(elapsed));
 let healEvent=healed.events.at(-1);ok("explicit medical assessment replay",JSON.stringify(availability.apply(elapsed,healEvent))===JSON.stringify(healed)&&healed.cohorts[0].counts.ready===400);
 let readyEvent=ready.events.at(-1);ok("explicit muster replay",JSON.stringify(availability.apply(healed,readyEvent))===JSON.stringify(ready)&&ready.cohorts[0].counts.ready===520);
 ok("all historical and synthetic ledger balances", [hist,...musterFixture.synthetic].every(availability.validate));
 const manualResult=manual(game);return{status:"Research verification, not a complete native rules audit or historical validation",checks,manualChecks:manualResult.checks}
}
if(require.main===module){const j=p=>require("../reference/"+p+".json");process.stdout.write(JSON.stringify(verify(require("./native_game.cjs"),require("./native_core.cjs"),require("./native_board.cjs"),require("./manual_tests.cjs"),require("./campaign_outcome.cjs"),require("./campaign_muster.cjs"),require("./campaign_availability.cjs"),[...require("./historical_fixtures.cjs"),...require("./historical_holdouts.cjs")],require("./historical_mixed_arms.cjs"),require("./historical_pilot.cjs"),require("./historical_casualty_resample.cjs"),require("./historical_casualty_calibration.cjs"),require("./withdrawal_exposure_diagnostics.cjs"),require("./departure_casualty_sensitivity.cjs"),j("v47h_lb_historical_casualty_samples"),j("v47j_withdrawal_exposure_diagnostics"),j("v47j_departure_casualty_sensitivity"),j("v47j_muster_fixture")),null,2)+"\n");}
module.exports=verify;
