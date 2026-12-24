"use strict";
// Calling an ally into a war: who is still outside it, which reasons the form counts by itself, and battles in one line.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","diplomacy_ui.js","report_text.js","campaign_command.js","logistics.js","campaign_play.js","suggest_diplomacy.js","suggest.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,T=root.EVSDiplomacy,w=E.open("p02f-v9"),s=w.state,OUT=["Khazad-dûm","Mainland Númenóreans"];let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const odds=why=>root.EVSEnvoys.chance(s,"Eregion","Khazad-dûm","join-war",why);
t("Eregion's enemy is Mordor, and two allies are not in that war",()=>{assert.deepEqual(T.enemiesOf(s,"Eregion"),["Mordor"]);assert.deepEqual(T.outside(s,"Eregion","Mordor").sort(),[...OUT].sort());assert.deepEqual(T.outside(s,"Mordor","Lindon"),[])});
t("an ally who has joined is no longer listed",()=>{const x=E.order(w,{kind:"relation",a:OUT[0],b:"Mordor",relation:"hostile",evidence:"test",reason:"test"});assert.deepEqual(T.outside(x.state,"Eregion","Mordor"),[OUT[1]])});
t("the reasons follow the war: none far from it, a shared threat and a risk once it comes close",()=>{assert.deepEqual(T.facts(w,"Eregion",OUT[0],"join-war","Mordor"),[]);const near=T.facts(w,"Eregion",OUT[0],"join-war","Mordor",true);assert.deepEqual(near,["shared-threat","local-risk"]);assert.ok(odds(near).yes+odds(near).limited>odds([]).yes+odds([]).limited);
 assert.deepEqual(T.facts(w,"Eregion","Rhûn","passage","Mordor"),[])});
t("a battle between other sides takes one line, with everyone it cost",()=>{const text="A Warhammer fight at Northmen eastern depot (War of the Ring) was estimated, not played: Iron Hills with 744 models and 3,860 points against Rhûn with 8,300 models and 36,260 points. Rhûn held the field at Northmen eastern depot. Iron Hills lost 60 killed, 104 wounded and 60 missing of 744 soldiers. Rhûn lost 18 killed and 71 wounded of 8,300 soldiers. 1,200 prisoners of Rhûn were freed and are on the way home. Iron Hills army falls back to Northmen 158,-46 and its orders are paused.";
 assert.equal(root.EVSReport.brief(text),"Rhûn beat Iron Hills at Northmen eastern depot. Killed, wounded or missing: Iron Hills 224 of 744, Rhûn 89 of 8,300. (Warhammer fight, estimated, not played)");
 const other="The armies at Rauros met, but Rhûn had nobody fit to fight.";assert.equal(root.EVSReport.brief(other),other)});
console.log(n+" calling allies checks passed");
