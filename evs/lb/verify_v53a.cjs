"use strict";
function verify(req=require,files,csv){
 if(!files||!csv){const fs=req("node:fs"),path=req("node:path"),root=path.join(__dirname,"../reference"),read=n=>fs.readFileSync(path.join(root,n),"utf8");
 files=files??{SBG:read("v46b_sbg_points_by_model.csv"),WotR:read("v46a_wotr_points_by_profile.csv"),SBGIndependent:read("v46b_sbg_independent_points.csv"),WotRIndependent:read("v46a_wotr_independent_points.csv")};csv=csv??read("v44e_idraluna_terrain_screen.csv")}
 const prior=req("./verify_v52a.cjs")(req,files),ledger=req("../reference/v47a_lb_reconstruction.json"),s=req("./strategic_campaign_tests.cjs").tests(req,ledger,files),b=req("./strategic_battle_tests.cjs")(req,ledger,files),m=req("./strategic_map_cli_tests.cjs")(req,ledger,files,csv);
 return {...prior,checks:{...prior.checks,strategy:s.checks,strategicBattles:b.checks,strategicMapCLI:m.checks},counts:{...prior.counts,strategy:s.checks.length,strategicBattles:b.checks.length,strategicMapCLI:m.checks.length},total:prior.total+s.checks.length+b.checks.length+m.checks.length,strategicExample:s.example,battleExample:b.example,map:m.map};
}
module.exports=verify;
if(require.main===module)process.stdout.write(JSON.stringify(verify(),null,2)+"\n");
