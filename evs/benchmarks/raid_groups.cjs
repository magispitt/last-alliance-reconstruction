const fs=require("fs"),path=require("path"),B=path.join(__dirname,"../browser"),r={};
for(const n of ["runtime","engine-tactical","engine-campaign","data-ledger","data-opening","data-geography","data-map","data-hydro","data-prices","map_model","strategic_orders","diplomacy_ui","report_text","wotr_scenarios","battle_guide","campaign_command","logistics","campaign_play","suggest_diplomacy","suggest","war_report","chronicle","ending"])new Function("globalThis",fs.readFileSync(path.join(B,n+".js"),"utf8"))(r);
const E=r.EVS,S=E.context().S;let w=E.resume(fs.readFileSync(process.argv[2],"utf8"));const e=o=>w=E.order(w,{evidence:"x",reason:"x",...o});
const mk=()=>{const m=r.EVSMapModel.make(w,S);return {m,army:m.armyName,place:m.placeName,...m}};

const c={};for(const g of w.state.groups){const m=g.id.match(/-(raid|hunt|post|scout|garrison)-/)?.[1]??"army";c[m]=(c[m]??0)+1;if(!S.present(w.state,g)||!S.raiders(w.state,g))c[m+"0"]=(c[m+"0"]??0)+1}console.log(w.state.turn,w.state.groups.length,JSON.stringify(c),"lots",w.state.roster.lots.length,"events",w.state.events.length,"ops",w.command.operations.length)
const own={};for(const g of w.state.groups){const m=g.id.match(/-(raid|hunt|post|scout)-/)?.[1];if(m){const k=g.owner+" "+m;own[k]=(own[k]??0)+1}}console.log("sites",w.state.sites.length,"producing",w.state.sites.filter(d=>d.production>0).length,JSON.stringify(own));
