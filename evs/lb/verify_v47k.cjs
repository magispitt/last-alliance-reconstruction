"use strict";
function verify(core,game,manual,scale,extensions,trial,pilot,ledger,storedScale,storedExtensions,storedTrials){
 let checks=[];const ok=(n,b)=>{if(!b)throw Error(n);checks.push(n)};
 let scaled=scale.audit(ledger),{checks:ignored,...expected}=storedScale;
 ok("scale audit reproduces saved ledger",JSON.stringify(scaled)===JSON.stringify(expected));
 let count=0;for(let g of scaled.results)for(let p of g.packets){ok(g.name+" M"+p.scale.M+" "+p.rounding+" conserved assets",p.counters.reduce((n,c)=>n+c.assets,0)+p.reserve.reduce((n,r)=>n+r.assets,0)===g.quantity);ok(g.name+" M"+p.scale.M+" "+p.rounding+" conserved crew",p.counters.reduce((n,c)=>n+c.crew,0)+p.reserve.reduce((n,r)=>n+r.crew,0)===g.crew)}
 ok("escorted allocations reproduce exactly",JSON.stringify([0,36,73].map(n=>extensions.escort(ledger,n)))===JSON.stringify(storedExtensions.escorts));
 ok("chariot alternatives reproduce exactly",JSON.stringify(extensions.chariotAlternatives(ledger))===JSON.stringify(storedExtensions.chariotAlternatives));
 let far=ledger.factions.find(f=>f.faction==="Far Harad"),packet=scale.packetize(far.nativeAssets,{M:8,perM:10,code:"IEL",crewPerAsset:13,rounding:"nearest"}).counters[0];
 let readiness=extensions.packageReadiness(packet,{assets:{ready:40,damagedOrInjured:10,destroyedOrDead:5},crew:{ready:390,wounded:200,dead:100,regrouping:100},pairedReady:25});
 ok("synthetic separate team readiness reproduced",JSON.stringify(readiness)===JSON.stringify(storedExtensions.readinessExample));
 ok("no automatic paired-ready count",extensions.packageReadiness(packet,{assets:{ready:73},crew:{ready:949}}).pairedReady===null);
 const trialOut=trial(core,pilot,storedTrials.NPerOrder),{sourceBlobs,...trialExpected}=storedTrials;
 ok("all 960 controlled runs and exact attacks reproduced",JSON.stringify(trialOut)===JSON.stringify(trialExpected)&&trialOut.comparisons.every(c=>c.cases.every(x=>!x.errors.length)));
 ok("equal FV controls",trialOut.comparisons.every(c=>JSON.stringify(c.cases[0].initialFV)===JSON.stringify(c.cases[1].initialFV)));
 const u=(code,status="fresh")=>({code,status});
 ok("Indian vs African elephant FV",core.value(u("IEL"))===4&&core.value(u("AEL"))===3);
 ok("native Indian elephant morale bonus",core.unitMorale(u("IEL"),1)===2&&core.unitMorale(u("AEL"),1)===1);
 ok("native elephant cheaper lead bonus",core.bonusCost(u("IEL"),true)===1&&core.bonusCost(u("AEL"),true)===2);
 ok("native elephant lead weight vs nonlead",core.weight(u("IEL"),true)===1&&core.weight(u("IEL"),false)===2);
 ok("cavalry penalty against facing elephants",core.modifiers(u("AHC"),u("IEL"),{lead:true})===0);
 ok("chariots penalized in wet weather",core.modifiers(u("ACH"),u("AHI"),{lead:true,wet:true})===0&&core.modifiers(u("AHC"),u("AHI"),{lead:true,wet:true})===1);
 let manualResult=manual(game);return {status:"Research-only source and regression verification, not historical or fantasy calibration",checks,manualChecks:manualResult.checks}
}
if(require.main===module){const j=p=>require("../reference/"+p+".json");process.stdout.write(JSON.stringify(verify(require("./native_core.cjs"),require("./native_game.cjs"),require("./manual_tests.cjs"),require("./special_asset_scale.cjs"),require("./special_asset_extensions.cjs"),require("./special_native_trials.cjs"),require("./historical_pilot.cjs"),j("v47a_lb_reconstruction"),j("v47k_special_asset_scale"),j("v47k_special_asset_extensions"),j("v47k_special_native_trials")),null,2)+"\n");}
module.exports=verify;
