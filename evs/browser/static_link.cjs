"use strict";
// Browser build-time adapter: explicit static dependencies, no runtime CommonJS loader.
// Only these known modules have a trailing developer-only CLI entry point.
const cli=new Set(["evs_opening_v55a.cjs","evs_tactical_manifest.cjs","verify_v55a.cjs","verify_v55b.cjs"]);
const groups={
 "engine-tactical.js":["native_core.cjs","native_troop_ratio.cjs","evs_tactical_manifest.cjs","native_board.cjs","native_game.cjs","evs_tactical_rules.cjs","manual_session.cjs","campaign_outcome.cjs"],
 "engine-campaign.js":["start_1693.cjs","start_3429.cjs","starts.cjs","peoples.cjs","relief_size.cjs","dwarf_size.cjs","troop_grades.cjs","campaign_commitment.cjs","battle_components.cjs","battle_scenario.cjs","tabletop_roster.cjs","tabletop_packet.cjs","battle_result.cjs","battle_fates.cjs","unified_roster.cjs","ledger_data.cjs","diplomacy.cjs","great_rivers.cjs","winter.cjs","camp_sickness.cjs","replacements.cjs","boats.cjs","short_rations.cjs","economic_allocation_p02e.cjs","strategic_campaign.cjs","opening_data.cjs","reconnaissance.cjs","encounter_matrix.cjs","route_options.cjs","supply_schedule.cjs","tactical_ai.cjs","tactical_session.cjs","campaign_player.cjs","evs_opening_v55a.cjs","evs_opening_v63a.cjs","evs_opening_v63b.cjs","evs_opening_v64a.cjs","evs_opening_p02e.cjs","evs_opening_p02f.cjs","evs_opening_p02f_v2.cjs","evs_opening_p02f_v3.cjs","evs_opening_p02f_v4.cjs","evs_opening_p02f_v5.cjs","evs_opening_p02f_v6.cjs","evs_opening_p02f_v7.cjs","evs_opening_p02f_v8.cjs","evs_opening_p02f_v9.cjs"],
 "verification.js":["verify_v55a.cjs","verify_v55b.cjs"]
};
function link(read){
 const available=new Set(),out={};
 for(const [file,names] of Object.entries(groups)){
  let text="// Statically linked from evs/lb; do not edit. See build_browser.cjs.\n";
  for(const name of names){
   let source=read(name),marker=/^if\(require\.main===module\)\{/m,match=marker.exec(source);
   if(cli.has(name)!==!!match)throw Error("Unexpected CLI boundary: "+name);
   // The four known CLI entry points are at EOF in the canonical sources.
   if(match)source=source.slice(0,match.index);
   source=source.replace(/\brequire\(["']\.\/([^"']+)["']\)/g,(_,dep)=>{
    if(!available.has(dep))throw Error("Static dependency not yet linked: "+name+" -> "+dep);
    return "globalThis.EVSModules["+JSON.stringify(dep)+"]";
   }).replace(/\bmodule\.exports\b/g,"api");
   if(/\brequire\s*\(|\brequire\.main|\bmodule\.exports\b/.test(source))throw Error("Unsupported runtime module reference: "+name);
   text+="globalThis.EVSModules["+JSON.stringify(name)+"] = (function(){\n\"use strict\";\nlet api;\n"+source+"\nreturn api;\n})();\n";
   available.add(name);
  }
  out[file]=text;
 }
 return out;
}
module.exports={groups,link};
