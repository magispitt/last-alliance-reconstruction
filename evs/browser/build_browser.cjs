"use strict";
// Developer-only reproducible bundler; players do not need Node or Git.
const fs=require("node:fs"),path=require("node:path");
const groups={
  "engine-campaign.js": [
    "campaign_player.cjs",
    "evs_opening_v55a.cjs",
    "strategic_campaign.cjs",
    "diplomacy.cjs",
    "tabletop_roster.cjs",
    "tactical_session.cjs",
    "tactical_ai.cjs",
    "unified_roster.cjs",
    "campaign_commitment.cjs",
    "battle_fates.cjs",
    "battle_components.cjs"
  ],
  "engine-tactical.js": [
    "evs_tactical_manifest.cjs",
    "manual_session.cjs",
    "native_game.cjs",
    "evs_tactical_rules.cjs",
    "native_core.cjs",
    "native_board.cjs",
    "campaign_outcome.cjs",
    "native_troop_ratio.cjs"
  ],
  "verification.js": [
    "verify_v55a.cjs",
    "verify_v55b.cjs"
  ]
};
const data={
  "data-ledger.js": [
    "v47a_lb_reconstruction.json"
  ],
  "data-geography.js": [
    "v44e_idraluna_terrain_screen.csv",
    "v43g_site_mobilization.csv",
    "v43f_opening_reserve_candidates.csv"
  ],
  "data-prices.js": [
    "v46b_sbg_points_by_model.csv",
    "v46a_wotr_points_by_profile.csv",
    "v46b_sbg_independent_points.csv",
    "v46a_wotr_independent_points.csv"
  ]
};
const root=__dirname,check=process.argv.includes("--check");
function emit(name,content){
 const file=path.join(root,name);
 if(check){if(fs.readFileSync(file,"utf8")!==content)throw Error("Stale bundle: "+name)}
 else fs.writeFileSync(file,content,"utf8");
}
for(const [file,names] of Object.entries(groups)){
 let out="// Generated from evs/lb; do not edit. See build_browser.cjs.\n";
 for(const name of names)out+="globalThis.EVSRegister("+JSON.stringify(name)+",function(module,exports,require){\n"+fs.readFileSync(path.join(root,"../lb",name),"utf8")+"\n});\n";
 emit(file,out);
}
for(const [file,names] of Object.entries(data)){
 let out="// Generated from evs/reference; do not edit. See build_browser.cjs.\n";
 for(const name of names)out+="globalThis.EVSData("+JSON.stringify(name)+","+JSON.stringify(fs.readFileSync(path.join(root,"../reference",name),"utf8"))+");\n";
 emit(file,out);
}
console.log(check?"EVS browser bundles match sources":"EVS browser bundles rebuilt");
