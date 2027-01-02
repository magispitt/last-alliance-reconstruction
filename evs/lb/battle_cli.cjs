"use strict";
// File-oriented common battle workflow. No live inventory writes; Step 5 applies exports.
function dispatch({K,T,B,P,F,ledger,references,read},args){
 const ok=(v,m)=>{if(!v)throw Error(m)},[command,...a]=args,load=p=>{ok(typeof p==="string"&&p,"JSON file path required");return read(p)},refs=()=>P.references(references());
 function reserved(x){
  let state=K.create(ledger,{day:x.reservation.day,assumption:x.assumption});return K.reserve(state,x.reservation);
 }
 switch(command){
  case "stocks":return K.create(ledger,{assumption:"Source catalog only; no campaign availability inferred"}).stocks.map(({counts,...x})=>x);
  case "special":return T.catalog(ledger);
  case "allocate":{let x=load(a[0]);return K.allocate(reserved(x),x.reservation.id,x.scale)}
  case "build":{
   let x=load(a[0]);if(["SBG","WotR"].includes(x.system)&&!x.reservation)return B.buildTabletop(ledger,x,x.options??{});
   ok(x.system==="LB"&&x.reservation&&x.config,"LB build requires reservation, scale and placed config");
   let config=x.specialRequest?T.prepare(ledger,x.config,x.specialRequest):x.config;
   return B.build(ledger,reserved(x),x.reservation.id,x.scale,config,x.options??{});
  }
  case "choices":return P.options(load(a[0]),a[1]??"main",refs());
  case "pack":return P.pack(load(a[0]),a[1],refs(),load(a[2]));
  case "start":return F.start(load(a[0]));
  case "policy":return F.policy(a[0]);
  case "fatality-policy":{
   let x=load(a[0]),o=a[1]?load(a[1]):{};return F.fatalityPolicy(x.analysis?.fit?.rates??x.rates??x,{...o,provenance:o.provenance??"Research-only fatality diagnostic: "+a[0]});
  }
  case "apply":{
   let s=load(a[0]),e=load(a[1]);
   switch(e.kind){
    case "LB-result":return F.recordLB(s,load(a[2]),e);
    case "tabletop-result":return F.recordTabletop(s,load(a[2]),e);
    case "cancelled-scope":return F.cancel(s,e.scope,e);
    case "reserve-assessment":return F.assessReserves(s,e);
    case "finalize":return F.finalize(s,e);
    case "transfer":return F.transfer(s,e);
    case "schedule":return F.schedule(s,e);
    case "cancel-plan":return F.cancelPlan(s,e);
    case "advance":return F.advance(s,e);
    case "muster":return F.muster(s,e);
    default:throw Error("unknown battle event "+e.kind)
   }
  }
  case "export":return F.exportSettlement(load(a[0]));
  case "validate":{let x=load(a[0]);return x.schema==="EVS-battle-fates-v1"?F.validate(x):B.validate(x)}
  default:throw Error("Commands: stocks | special | allocate request.json | build request.json | choices manifest.json scope | pack manifest.json scope plan.json | start manifest.json | policy low|medium|high | fatality-policy diagnostic.json [options.json] | apply state.json event.json [transcript-or-roster.json] | export state.json | validate state-or-manifest.json")
 }
}
module.exports=dispatch;
if(require.main===module){
 const fs=require("node:fs"),path=require("node:path"),root=path.join(__dirname,"../reference"),read=p=>JSON.parse(fs.readFileSync(p,"utf8")),source=p=>fs.readFileSync(path.join(root,p),"utf8");
 const api={K:require("./campaign_commitment.cjs"),T:require("./evs_tactical_manifest.cjs"),B:require("./battle_components.cjs"),P:require("./tabletop_roster.cjs"),F:require("./battle_fates.cjs"),ledger:JSON.parse(source("v47a_lb_reconstruction.json")),references:()=>({SBG:source("v46b_sbg_points_by_model.csv"),WotR:source("v46a_wotr_points_by_profile.csv"),SBGIndependent:source("v46b_sbg_independent_points.csv"),WotRIndependent:source("v46a_wotr_independent_points.csv")}),read};
 try{process.stdout.write(JSON.stringify(dispatch(api,process.argv.slice(2)),null,2)+"\n")}catch(e){process.stderr.write(e.message+"\n");process.exitCode=1}
}
