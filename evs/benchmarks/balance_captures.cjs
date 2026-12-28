// Every town that changed hands in a balance war, from its save: BR=<browser folder> node balance_captures.cjs save.json out.json
const fs=require("fs"),path=require("path"),[,,from,to]=process.argv,B=process.env.BR||path.join(__dirname,"../browser"),r={};
for(const n of ["runtime","engine-tactical","engine-campaign","data-ledger","data-opening","data-geography","data-map","data-hydro","data-prices","map_model","strategic_orders","diplomacy_ui","report_text","wotr_scenarios","battle_guide","campaign_command","logistics","campaign_play","suggest_diplomacy","suggest","war_report","chronicle","ending"])new Function("globalThis",fs.readFileSync(path.join(B,n+".js"),"utf8"))(r);
const w=r.EVS.resume(fs.readFileSync(from,"utf8")),s=w.state,towns={};for(const d of s.sites)if(d.production>0)towns[d.owner]=(towns[d.owner]??0)+1;
fs.writeFileSync(to,JSON.stringify({turn:s.turn,towns,captures:r.EVSWars.captures(s).map(({turn,hex,from,by,holder})=>({turn,hex,from,by,holder}))}));
