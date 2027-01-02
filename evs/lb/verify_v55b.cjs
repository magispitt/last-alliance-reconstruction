"use strict";
// Third-system and relief release tests on the actual v55a scenario; disposable orders.
function verify(req,ledger,refs,source){
 const S=req("./strategic_campaign.cjs"),O=req("./evs_opening_v55a.cjs"),U=req("./unified_roster.cjs"),K=req("./campaign_commitment.cjs"),F=req("./battle_fates.cjs"),M=req("./manual_session.cjs"),A=req("./tactical_ai.cjs"),Q=req("./tactical_session.cjs");
 const report=req("./verify_v55a.cjs")(req,ledger,refs,source,({s,go,get,site,elf,orc,co,check,bad,groups})=>{
  let id="diagnostic-LB",day=s.day,location=site.hex;
  const commitments=[{stockId:co.get(elf.cohortId).stockId,quantity:1000,side:0},{stockId:co.get(orc.cohortId).stockId,quantity:1500,side:1}];
  const reservation={id,day,location,reason:"Actual local source stocks, artificial diagnostic battle",commitments},scale={M:1,rounding:"strict",maxDistortion:.2};
  let base=K.reserve(K.create(ledger,{assumption:"Preview source stocks",day}),reservation),allocation=K.allocate(base,id,scale);
  check("native LB scale eligible with actual local stock",allocation.eligible&&allocation.units.length===7);
  let counts=[0,0],zones=[[6,7,8,7],[11,12,13]],config={startTurn:2,AL:3,units:allocation.units.map(u=>({...u,zone:zones[u.side][counts[u.side]++],facing:u.side?0:2}))};
  let request={system:"LB",reservation,scale,config},manifest=U.buildManifest(ledger,request);
  go("battle",{request,sides:[["Eregion"],["Mordor"]],groups,componentGroups:Object.fromEntries(manifest.components.map(c=>[c.id,groups[c.side]]))});
  let session=M.create(config);Q.auto(session,{aiSides:[0,1],die:A.dice(4321)});check("actual local native LB terminal result",session.state.ended&&session.journal.length>0);
  let doc=M.exportSession(session);check("native tactical journal exact replay",JSON.stringify(M.exportSession(M.replay(doc)))===JSON.stringify(doc));
  let fate=F.start(manifest),e={id:"lb-result",day,reason:"Disposable diagnostic only, explicit illustrative estimate",estimatePolicy:F.policy("medium")};
  bad("LB casualty estimate requires explicit opt-in",()=>F.recordLB(fate,doc,e));
  fate=F.recordLB(fate,doc,{...e,acceptEstimatedFates:true});
  fate=F.assessReserves(fate,{id:"reserves",day,reason:"diagnostic"});fate=F.finalize(fate,{id:"final",day,reason:"diagnostic"});
  let settlement=F.exportSettlement(fate);go("settle",{battleId:id,settlement});check("LB settlement posts to same source roster after SBG and WotR",get().engagements.find(e=>e.id===id)?.status==="settled");
  return {system:"LB",day,physicalCommitted:manifest.components.reduce((n,c)=>n+c.quantity,0),nativeActions:session.journal.length,fieldLoser:session.state.fieldLoser,estimate:"explicit diagnostic medium; not adopted campaign rate"};
 });
 // Long stationary branch: verifies passage of time and gate, not historical war trajectory.
 let s=O.opening(ledger,refs,source),i=0,checks=[],go=(kind,x={})=>{s=S.apply(s,ledger,refs,{kind,id:"relief-test-"+(++i),turn:s.turn,reason:"Disposable stationary release gate verification",...x})},ok=(n,v)=>{if(!v)throw Error(n);checks.push(n)},site=()=>s.sites.find(x=>x.id==="relief-north"),c=new Map(s.roster.cohorts.map(c=>[c.id,c]));
 let lot=()=>s.roster.lots.find(l=>l.place==="site:relief-north"&&l.status==="inactive"&&c.get(l.cohortId).kind==="ordinary"&&l.quantity>=1000);
 for(let n=0;n<83;n++)go("end-month");
 let rejected=false;try{go("recruit",{site:site().id,moves:[{lotId:lot().id,quantity:1}],evidence:"too early test"})}catch{rejected=true}
 ok("relief still blocked in February1700",rejected&&S.calendar(s).year===1700&&S.calendar(s).month===2);
 go("end-month");ok("March1700 release date reached after 84 months",s.turn===84&&S.calendar(s).year===1700&&S.calendar(s).month===3);
 let sponsor=s.sites.find(x=>x.id==="home-19");go("freight",{from:sponsor.id,to:site().id,path:[sponsor.hex,site().hex],quantity:30000});
 go("recruit",{site:site().id,moves:[{lotId:lot().id,quantity:1000}],evidence:"explicit partial relief mobilization after release"});
 let ready=s.roster.lots.find(l=>l.place==="site:relief-north"&&l.status==="ready");
 go("form",{site:site().id,group:"relief-test-force",capacity:30000,stock:30000,moves:[{lotId:ready.id,quantity:1000}]});
 ok("1000 existing relief personnel mobilized with conserved sponsor food",s.groups.find(g=>g.id==="relief-test-force")?.stock===30000);
 go("end-month");ok("released contingent supplied one complete month",s.groups.find(g=>g.id==="relief-test-force")?.lastSupply.deficit===0&&S.validate(s));
 return {...report,reliefChecks:checks,relief:{turn:s.turn,calendar:S.calendar(s),food:s.food,group:s.groups.find(g=>g.id==="relief-test-force")}};
}
module.exports=verify;
if(require.main===module){
 const fs=require("node:fs"),path=require("node:path"),source=n=>fs.readFileSync(path.join(__dirname,"../reference",n),"utf8"),ledger=JSON.parse(source("v47a_lb_reconstruction.json")),refs=require("./tabletop_roster.cjs").references({SBG:source("v46b_sbg_points_by_model.csv"),WotR:source("v46a_wotr_points_by_profile.csv"),SBGIndependent:source("v46b_sbg_independent_points.csv"),WotRIndependent:source("v46a_wotr_independent_points.csv")});console.log(JSON.stringify(verify(require,ledger,refs,source),null,2))
}
