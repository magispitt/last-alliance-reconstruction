"use strict";
function verify(req=require,files){
 const prior=req("./verify_v50a.cjs")(req),ledger=req("../reference/v47a_lb_reconstruction.json");
 if(!files){const fs=req("node:fs"),path=req("node:path"),root=path.join(__dirname,"../reference"),read=n=>fs.readFileSync(path.join(root,n),"utf8");files={SBG:read("v46b_sbg_points_by_model.csv"),WotR:read("v46a_wotr_points_by_profile.csv"),SBGIndependent:read("v46b_sbg_independent_points.csv"),WotRIndependent:read("v46a_wotr_independent_points.csv")}}
 const fate=req("./battle_fates_tests.cjs")(req,ledger,files).checks,cli=req("./battle_cli_tests.cjs")(req("./battle_cli.cjs"));
 return {...prior,checks:{...prior.checks,battleFates:fate,battleCLI:cli},counts:{...prior.counts,battleFates:fate.length,battleCLI:cli.length},total:prior.total+fate.length+cli.length};
}
module.exports=verify;
if(require.main===module)process.stdout.write(JSON.stringify(verify(),null,2)+"\n");
