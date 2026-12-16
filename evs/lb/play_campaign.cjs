"use strict";
// Run from repository root with Node.js 18+; no installation/dependencies.
const C=require("./campaign_player.cjs"),S=require("./strategic_campaign.cjs"),U=require("./unified_roster.cjs"),P=require("./tabletop_roster.cjs"),CLI=require("./strategic_cli.cjs"),play=require("./campaign_player_menu.cjs");
function launch(api,args,io){
 let [mode,file]=args,w;
 if(mode==="--demo"||!mode)w=C.create(CLI.demo(S,api.ledger,api.refs,api.fixture));
 else if(mode==="--evs")w=C.create(require("./evs_opening_v63b.cjs").opening(api.ledger,api.refs,api.source));
 else if(mode==="--resume"){let d=io.load(file);w=d.schema==="EVS-player-workspace-v1"?C.replay(api.ledger,api.refs,d):C.create(S.replay(api.ledger,api.refs,d))}
 else if(mode==="--scenario")w=C.create(CLI.dispatch({...api,S,U,read:io.load},["init",file]));
 else throw Error("Usage: node evs/lb/play_campaign.cjs --evs | --demo | --resume save.json | --scenario options.json");
 return play(w,{...api,U},io)
}
module.exports=launch;
if(require.main===module){
 const fs=require("node:fs"),path=require("node:path"),root=path.join(__dirname,"../reference"),source=n=>fs.readFileSync(path.join(root,n),"utf8"),load=p=>JSON.parse(fs.readFileSync(p,"utf8").replace(/^\uFEFF/,""));
 let ended=false;
 const io={load,save:(p,d)=>fs.writeFileSync(p,JSON.stringify(d,null,2)+"\n",{encoding:"utf8",flag:"wx"}),write:s=>process.stdout.write(s+"\n"),ended:()=>ended,read:prompt=>{process.stdout.write(prompt);let bytes=[],buf=Buffer.alloc(1);while(true){let n=fs.readSync(0,buf,0,1,null);if(!n){ended=true;return bytes.length?Buffer.from(bytes).toString("utf8"):null}if(buf[0]===10)return Buffer.from(bytes).toString("utf8").trim();bytes.push(buf[0])}}};
 try{launch({ledger:JSON.parse(source("v47a_lb_reconstruction.json")),refs:P.references({SBG:source("v46b_sbg_points_by_model.csv"),WotR:source("v46a_wotr_points_by_profile.csv"),SBGIndependent:source("v46b_sbg_independent_points.csv"),WotRIndependent:source("v46a_wotr_independent_points.csv")}),source,fixture:require("./strategic_campaign_tests.cjs").fixture,tacticalConsole:require("./tactical_cli.cjs")},process.argv.slice(2),io)}
 catch(e){process.stderr.write(e.message+"\n");process.exitCode=1}
}
