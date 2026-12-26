"use strict";
// Representative native checks plus partial direct Cannae replay and manual session.
function verify(req=require){
 const C=req("./native_core.cjs"),B=req("./native_board.cjs"),G=req("./native_game.cjs"),a=req("./native_audit_tests.cjs")(C,B,G,req("./manual_tests.cjs")),session=req("./manual_session.cjs");
 const checks={manual:a.manualChecks,audit:a.checks,sequential:req("./sequential_tests.cjs")(G),edge:req("./edge_tests_v48b.cjs")(G),movementMorale:req("./movement_morale_tests.cjs")(C,B,G),deploymentGeneral:req("./deployment_general_tests.cjs")(C,B,G),combatMorale:req("./combat_morale_tests.cjs")(C,B,G),benchmark:req("./benchmark.cjs")(C,B,req("../reference/v47d_lb_scale_rounding_attack_checks.json"),200).checks,sourceReplay:req("./cannae_source_replay.cjs").replay(G).checks,setupMorale:req("./setup_morale_tests.cjs")(G),manualSession:req("./manual_session_tests.cjs")(session).checks,console:req("./manual_cli_tests.cjs")(session,req("./manual_cli.cjs"))};
 return {checks,counts:Object.fromEntries(Object.entries(checks).map(([k,v])=>[k,v.length])),total:Object.values(checks).reduce((n,v)=>n+v.length,0)};
}
module.exports=verify;
if(require.main===module)process.stdout.write(JSON.stringify(verify(),null,2)+"\n");
