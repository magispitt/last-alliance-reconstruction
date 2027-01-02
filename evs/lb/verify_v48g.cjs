"use strict";
function verify(req=require){
 const C=req("./native_core.cjs"),B=req("./native_board.cjs"),G=req("./native_game.cjs");
 const prior=req("./verify_v48e.cjs")(req);
 const appendix=req("./appendix_followup_tests.cjs")(C,B,G,req("./campaign_commitment.cjs"),req("./special_asset_scale.cjs"),req("./historical_mixed_arms.cjs"));
 const ratios=req("./native_troop_ratio_tests.cjs")(req("./native_troop_ratio.cjs"));
 const fixtures=["historical_fixtures.cjs","historical_holdouts.cjs","historical_mixed_arms.cjs","historical_elephants.cjs","historical_cannae.cjs"].flatMap(n=>req("./"+n));
 const rosters=fixtures.map(f=>{let s=G.create(f.config),expected=f.expected?.map(x=>typeof x==="number"?x:x.FV)??C.historical.find(x=>x.name===f.name)?.sides.map(x=>x.expectedFV);if(s.initial.join()!==expected?.join())throw Error("FV mismatch "+f.name);return {name:f.name,FV:s.initial,keyZones:s.keyZones,campZones:s.campZones}});
 return {checks:{...prior.checks,appendix,ratios},counts:{...prior.counts,appendix:appendix.length,ratios:ratios.length},total:prior.total+appendix.length+ratios.length,rosters};
}
module.exports=verify;
if(require.main===module)process.stdout.write(JSON.stringify(verify(),null,2)+"\n");
