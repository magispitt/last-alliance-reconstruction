"use strict";
// Developer-only reproducible bundler; players do not need Node or Git.
const fs=require("node:fs"),path=require("node:path");
const {link}=require("./static_link.cjs");
// Files of evs/reference, or of another folder of evs where the name has one.
const data={
  "data-opening.js":["p02e_genesis_input.json","p02f_restationing.json","p02f_restationing_v2.json","p02f_depots_v3.json","p02f_depots_v4.json","la3429/opening.json","ta1409/opening.json"],
  "data-ledger.js": [
    "v47a_lb_reconstruction.json",
    "la3429/armies.json",
    "ta1409/armies.json"
  ],
  "data-geography.js": [
    "v44e_idraluna_terrain_screen.csv",
    "v43g_site_mobilization.csv",
    "v43f_opening_reserve_candidates.csv"
  ],
  "data-map.js": ["v63a_recovered_map.json","la3429_political_map.json","ta1409_political_map.json"],
  "data-hydro.js": ["v63a_recovered_hydrography.json"],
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
for(const [file,content] of Object.entries(link(name=>fs.readFileSync(path.join(root,"../lb",name),"utf8"))))emit(file,content);
for(const [file,names] of Object.entries(data)){
 let out="// Generated from evs/reference; do not edit. See build_browser.cjs.\n";
 for(const name of names)out+="globalThis.EVSData("+JSON.stringify(name)+","+JSON.stringify(fs.readFileSync(path.join(root,name.includes("/")?"..":"../reference",name),"utf8"))+");\n";
 emit(file,out);
}
console.log(check?"EVS browser bundles match sources":"EVS browser bundles rebuilt");
