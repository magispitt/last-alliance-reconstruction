"use strict";
function verify(req=require){
 const prior=req("./verify_v49a.cjs")(req),T=req("./evs_tactical_manifest.cjs"),R=req("./evs_tactical_rules.cjs"),base=req("./native_game.cjs"),G=base.withExperiment(R),A=req("./tactical_ai.cjs").withGame(G),S=req("./manual_session.cjs").withGame(G),Q=req("./tactical_session.cjs").withSession(A,S);
 const tactical=req("./evs_tactical_tests.cjs")(T,R,G,base,A,S,Q,req("./campaign_outcome.cjs"),req("../reference/v47a_lb_reconstruction.json"),req("./evs_tactical_fixtures.cjs"));
 return {...prior,checks:{...prior.checks,tactical},counts:{...prior.counts,tactical:tactical.length},total:prior.total+tactical.length};
}
module.exports=verify;
if(require.main===module)process.stdout.write(JSON.stringify(verify(),null,2)+"\n");
