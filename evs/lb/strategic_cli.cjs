"use strict";
function demo(S,ledger,refs,fixture){
 let s=S.create(ledger,fixture()),go=(kind,id,extra)=>{s=S.apply(s,ledger,refs,{kind,id,turn:s.turn,reason:"Artificial playable strategic demo",...extra})};
 for(let [f,p,code,site,group] of [["Lindon","he","VHI","west","elves"],["Mordor","orc","AHI","fort","orcs"]]){
  let c=s.roster.cohorts.find(c=>c.faction===f&&c.profile===p&&c.code===code&&!c.roleStockId),l=s.roster.lots.find(l=>l.cohortId===c.id&&!l.place);
  go("deploy","deploy-"+group,{site,evidence:"Synthetic setup",moves:[{lotId:l.id,quantity:120}]});
  l=s.roster.lots.find(l=>l.cohortId===c.id&&l.place==="site:"+site&&l.status==="inactive");
  go("recruit","recruit-"+group,{site,evidence:"Synthetic setup",moves:[{lotId:l.id,quantity:100}]});
  l=s.roster.lots.find(l=>l.cohortId===c.id&&l.place==="site:"+site&&l.status==="ready");
  go("form","form-"+group,{site,group,capacity:10000,stock:5000,moves:[{lotId:l.id,quantity:100}]});
 }
 go("seal","seal",{});return s
}
function dispatch({S,U,ledger,refs,read,source,fixture},args){
 const [cmd,...a]=args,load=p=>{if(!p)throw Error("JSON file path required");return read(p)},state=p=>S.replay(ledger,refs,load(p));
 switch(cmd){
 case "map":return S.screenMap(source("v44e_idraluna_terrain_screen.csv"));
 case "init":{let o=load(a[0]);if(o.mapSource==="v44e"){
  if(o.hexes)throw Error("choose explicit hexes or v44e screen import");
  o={...o,hexes:S.screenMap(source("v44e_idraluna_terrain_screen.csv"))};let ix=new Map(o.hexes.map(h=>[h.id,h])),seen=new Set();
  for(let x of o.hexOverrides??[]){let h=ix.get(x.id);if(!h||seen.has(x.id)||typeof x.evidence!=="string"||!x.evidence.trim())throw Error("explicit evidenced unique hex override required");seen.add(x.id);if(Object.hasOwn(x,"owner"))h.owner=x.owner;if(Object.hasOwn(x,"terrain"))h.terrain=x.terrain;h.adjudication=x.evidence}
 }return S.create(ledger,o)}
 case "demo":return demo(S,ledger,refs,fixture);
 case "view":return S.view(state(a[0]));
 case "validate":{let s=state(a[0]);return {valid:true,turn:s.turn,day:s.day,orders:s.events.length,hexes:s.hexes.length,groups:s.groups.length}}
 case "route":return S.route(state(a[0]),a[1],a[2],a[3],{freight:a[4]==="freight"});
 case "preview":return U.buildManifest(ledger,load(a[0]));
 case "manifest":{let b=state(a[0]).roster.battles.find(x=>x.id===a[1]);if(!b)throw Error("unknown battle");return b.manifest}
 case "lots":return state(a[0]).roster.lots.filter(l=>!a[1]||l.place===a[1]||a[1]==="unplaced"&&!l.place);
 case "apply":{let s=state(a[0]),e=load(a[1]);if(a[2]){if(e.kind!=="settle"||e.settlement)throw Error("external settlement only for settle");e={...e,settlement:load(a[2])}}return S.apply(s,ledger,refs,e)}
 default:throw Error("Commands: map | init options.json | demo | view save.json | validate save.json | route save.json actor fromHex toHex [freight] | preview request.json | manifest save.json battleId | lots save.json [place/unplaced] | apply save.json order.json [settlement.json]. Optional --out NEWFILE writes exclusively.");
 }
}
module.exports={dispatch,demo};
if(require.main===module){
 const fs=require("node:fs"),path=require("node:path"),root=path.join(__dirname,"../reference"),source=n=>fs.readFileSync(path.join(root,n),"utf8"),read=p=>JSON.parse(fs.readFileSync(p,"utf8").replace(/^\uFEFF/,""));
 let args=process.argv.slice(2),out=null,i=args.indexOf("--out");if(i>=0){out=args[i+1];if(!out)throw Error("--out needs a new file");args.splice(i,2)}
 try{let S=require("./strategic_campaign.cjs"),U=require("./unified_roster.cjs"),P=require("./tabletop_roster.cjs"),ledger=JSON.parse(source("v47a_lb_reconstruction.json")),refs=P.references({SBG:source("v46b_sbg_points_by_model.csv"),WotR:source("v46a_wotr_points_by_profile.csv"),SBGIndependent:source("v46b_sbg_independent_points.csv"),WotRIndependent:source("v46a_wotr_independent_points.csv")}),result=JSON.stringify(dispatch({S,U,ledger,refs,read,source,fixture:require("./strategic_campaign_tests.cjs").fixture},args),null,2)+"\n";if(out)fs.writeFileSync(out,result,{encoding:"utf8",flag:"wx"});else process.stdout.write(result)}
 catch(e){process.stderr.write(e.message+"\n");process.exitCode=1}
}
