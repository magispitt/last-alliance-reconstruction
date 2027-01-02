"use strict";
// File-based persistent campaign roster. Input snapshots are always replayed.
function dispatch({U,ledger,refs,read},args){
 const [cmd,...a]=args,load=p=>{if(!p)throw Error("JSON path required");return read(p)},state=p=>U.replay(ledger,refs,load(p));
 switch(cmd){
  case "init":return U.create(ledger,load(a[0]));
  case "validate":{let s=state(a[0]);return {valid:true,day:s.day,events:s.events.length,cohorts:s.cohorts.length}}
  case "inspect":return U.inspect(state(a[0])).filter(r=>!a[1]||r.owner===a[1]);
  case "availability":return U.availability(state(a[0])).filter(r=>!a[1]||r.faction===a[1]||r.owners.some(x=>x.owner===a[1]));
  case "lots":return state(a[0]).lots.filter(r=>!a[1]||r.owner===a[1]||r.custodian===a[1]);
  case "preview":return U.buildManifest(ledger,load(a[0]));
  case "manifest":{let b=state(a[0]).battles.find(b=>b.id===a[1]);if(!b)throw Error("unknown battle");return b.manifest}
  case "apply":{let s=state(a[0]),e=load(a[1]);if(e.kind==="settle"&&a[2]){if(e.settlement)throw Error("settlement already supplied");e={...e,settlement:load(a[2])}}return U.apply(s,ledger,refs,e.kind,e)}
  default:throw Error("Commands: init options.json | validate save.json | inspect save.json [owner] | availability save.json [faction] | lots save.json [owner/custodian] | preview request.json | manifest save.json battleId | apply save.json event.json [settlement.json]. Optional --out NEWFILE writes exclusive new file.");
 }
}
module.exports=dispatch;
if(require.main===module){
 const fs=require("node:fs"),path=require("node:path"),root=path.join(__dirname,"../reference"),source=n=>fs.readFileSync(path.join(root,n),"utf8"),read=p=>JSON.parse(fs.readFileSync(p,"utf8").replace(/^\uFEFF/,""));
 let args=process.argv.slice(2),out=null,i=args.indexOf("--out");if(i>=0){out=args[i+1];if(!out)throw Error("--out needs a new file");args.splice(i,2)}
 try{let U=require("./unified_roster.cjs"),P=require("./tabletop_roster.cjs"),ledger=JSON.parse(source("v47a_lb_reconstruction.json")),refs=P.references({SBG:source("v46b_sbg_points_by_model.csv"),WotR:source("v46a_wotr_points_by_profile.csv"),SBGIndependent:source("v46b_sbg_independent_points.csv"),WotRIndependent:source("v46a_wotr_independent_points.csv")}),result=JSON.stringify(dispatch({U,ledger,refs,read},args),null,2)+"\n";if(out)fs.writeFileSync(out,result,{encoding:"utf8",flag:"wx"});else process.stdout.write(result)}
 catch(e){process.stderr.write(e.message+"\n");process.exitCode=1}
}
