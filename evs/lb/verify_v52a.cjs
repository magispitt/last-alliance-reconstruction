"use strict";
function verify(req=require,files){
 if(!files){const fs=req("node:fs"),path=req("node:path"),root=path.join(__dirname,"../reference"),read=n=>fs.readFileSync(path.join(root,n),"utf8");files={SBG:read("v46b_sbg_points_by_model.csv"),WotR:read("v46a_wotr_points_by_profile.csv"),SBGIndependent:read("v46b_sbg_independent_points.csv"),WotRIndependent:read("v46a_wotr_independent_points.csv")}}
 const prior=req("./verify_v51a.cjs")(req,files),result=req("./unified_roster_tests.cjs")(req,req("../reference/v47a_lb_reconstruction.json"),files),cli=req("./unified_roster_cli_tests.cjs")(req("./unified_roster_cli.cjs"));
 return {...prior,checks:{...prior.checks,unifiedRoster:result.checks,unifiedCLI:cli},counts:{...prior.counts,unifiedRoster:result.checks.length,unifiedCLI:cli.length},total:prior.total+result.checks.length+cli.length,roster:result.counts,example:result.example};
}
module.exports=verify;
if(require.main===module)process.stdout.write(JSON.stringify(verify(),null,2)+"\n");
