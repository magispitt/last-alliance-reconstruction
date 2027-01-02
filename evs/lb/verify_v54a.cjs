"use strict";
function verify(req=require,files,csv){
 if(!files||!csv){const fs=req("node:fs"),path=req("node:path"),root=path.join(__dirname,"../reference"),read=n=>fs.readFileSync(path.join(root,n),"utf8");
 files=files??{SBG:read("v46b_sbg_points_by_model.csv"),WotR:read("v46a_wotr_points_by_profile.csv"),SBGIndependent:read("v46b_sbg_independent_points.csv"),WotRIndependent:read("v46a_wotr_independent_points.csv")};csv=csv??read("v44e_idraluna_terrain_screen.csv")}
 const prior=req("./verify_v53a.cjs")(req,files,csv),ledger=req("../reference/v47a_lb_reconstruction.json"),core=req("./campaign_player_tests.cjs")(req,ledger,files),menu=req("./campaign_player_menu_tests.cjs")(req,ledger,files),lb=req("./campaign_player_lb_tests.cjs")(req,ledger,files);
 return {...prior,checks:{...prior.checks,player:core.checks,playerMenu:menu.checks,playerLB:lb.checks},counts:{...prior.counts,player:core.checks.length,playerMenu:menu.checks.length,playerLB:lb.checks.length},total:prior.total+core.checks.length+menu.checks.length+lb.checks.length,playerMenuExample:menu.example,playerLBExample:lb.example};
}
module.exports=verify;
if(require.main===module)process.stdout.write(JSON.stringify(verify(),null,2)+"\n");
