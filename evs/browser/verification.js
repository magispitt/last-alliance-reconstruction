// Generated from evs/lb; do not edit. See build_browser.cjs.
globalThis.EVSRegister("verify_v55a.cjs",function(module,exports,require){
"use strict";
// Disposable actual-opening progression. Artificial orders and battle outcomes, not a historical prediction.
function verify(req,ledger,refs,source,extra){
 const S=req("./strategic_campaign.cjs"),O=req("./evs_opening_v55a.cjs"),U=req("./unified_roster.cjs"),P=req("./tabletop_roster.cjs"),F=req("./battle_fates.cjs");
 let s=O.opening(ledger,refs,source),i=0,checks=[],months=[],battles=[],sum=(a,f)=>a.reduce((n,x)=>n+f(x),0),check=(n,v)=>{if(!v)throw Error(n);checks.push(n)},bad=(n,f)=>{let pass=false;try{f()}catch{pass=true}check(n,pass)},go=(kind,x={})=>{s=S.apply(s,ledger,refs,{kind,id:"diagnostic-"+(++i),turn:s.turn,reason:"Disposable v55a progression, not live historical orders",...x})};
 let start=s,co=new Map(s.roster.cohorts.map(c=>[c.id,c])),g=id=>s.groups.find(g=>g.id===id),d=id=>s.sites.find(d=>d.id===id),lots=(p,profile,code,status="ready")=>s.roster.lots.filter(l=>l.place===p&&l.status===status&&(!profile||co.get(l.cohortId).profile===profile)&&(!code||co.get(l.cohortId).code===code)&&co.get(l.cohortId).kind==="ordinary");
 let domain=(state,k,conditional=false)=>sum(state.roster.cohorts.filter(c=>c.domain===k&&c.conditional===conditional),c=>c.quantity);
 check("actual March SA1693 opening",S.calendar(s).year===1693&&S.calendar(s).month===3&&s.phase==="orders");
 check("source inventories conserved",domain(s,"personnel")===1051733&&domain(s,"creature")===120329&&domain(s,"hardware")===1659&&s.roster.cohorts.length===1211);
 check("all physical lots located and inactive conditional pools",s.roster.lots.every(l=>l.place)&&s.roster.lots.filter(l=>co.get(l.cohortId).conditional).every(l=>l.status==="inactive"));
 check("42 inherited homes and two relief sites",s.sites.filter(d=>d.id.startsWith("home-")).length===42&&s.sites.filter(d=>d.id.startsWith("relief-")).length===2);
 check("exactly conserved delayed relief personnel",sum(s.roster.lots.filter(l=>l.owner==="Númenórean relief (1700)"&&co.get(l.cohortId).domain==="personnel"),l=>l.quantity)===9733&&s.genesis.releaseTurn["Númenórean relief (1700)"]===84);
 let reliefLot=lots("site:relief-north",null,null,"inactive")[0];
 bad("relief blocked before March1700",()=>S.apply(s,ledger,refs,{kind:"recruit",id:"tooearly",turn:s.turn,reason:"test",site:"relief-north",evidence:"test",moves:[{lotId:reliefLot.id,quantity:1}]}));
 let site=d("home-06"),orc=lots("group:army-home-27","mor","AHI")[0],elf=lots("group:army-home-06","he","VHI")[0];
 check("war armies have usable local ordinary stock",orc.quantity>=1600&&elf.quantity>=800);
 // Intentionally overstock a 1600-person force for a strategic route stress test; this is not
 // credible wagon capacity. Exactly conserved from existing starting army baggage.
 go("split",{group:"army-home-27",newGroup:"diagnostic-invasion",capacity:720000,stock:720000,moves:[{lotId:orc.id,quantity:1600}]});
 check("detachment did not create food or troops",g("diagnostic-invasion").stock===720000&&s.food.initial===start.food.initial);
 function end(){go("end-month");months.push({turn:s.turn,calendar:S.calendar(s),hex:g("diagnostic-invasion").hex,stock:g("diagnostic-invasion").stock,deficit:sum(s.groups,x=>x.lastSupply.deficit),food:s.food.consumed})}
 let route=S.route(s,"Mordor",g("diagnostic-invasion").hex,site.hex);check("route from actual western Mordor to actual Eregion",route&&route.edges>1);
 let originalRoute={edges:route.edges,cost:route.cost};
 while(g("diagnostic-invasion").hex!==site.hex&&s.turn<24){
  let a=g("diagnostic-invasion"),r=S.route(s,"Mordor",a.hex,site.hex);check("route remains open turn "+s.turn,!!r);
  let left=s.rules.movement-a.spent,path=[],p=a.hex;for(let h of r.path.slice(1)){let cost=S.edge(s,p,h);if(cost>left)break;left-=cost;path.push(h);p=h}
  if(path.length)go("march",{group:a.id,path});
  if(g(a.id).hex!==site.hex)end();
 }
 check("actual historical-anchor contact reached",g("diagnostic-invasion").hex===site.hex&&S.contacts(s).some(c=>c.hex===site.hex));
 bad("unresolved contact prevents month advancement",()=>S.apply(s,ledger,refs,{kind:"end-month",id:"bad-end",turn:s.turn,reason:"test"}));
 go("siege",{group:"diagnostic-invasion",site:site.id,siege:"diagnostic-siege"});
 end();check("one complete contested siege month",s.sieges[0].months===1&&s.sieges[0].status==="active");
 for(let system of ["SBG","WotR"]){
  let day=s.day,id="diagnostic-"+system,request={system,id,day,location:site.hex,ordinary:[{stockId:co.get(elf.cohortId).stockId,quantity:8,side:0},{stockId:co.get(orc.cohortId).stockId,quantity:8,side:1}]};
  let m=U.buildManifest(ledger,request),groups=["army-home-06","diagnostic-invasion"],componentGroups=Object.fromEntries(m.components.map(c=>[c.id,groups[c.side]]));
  go("battle",{request,sides:[["Eregion"],["Mordor"]],groups,componentGroups});
  let manifest=s.roster.battles.find(b=>b.id===id).manifest;
  // Actual source-priced reference rows when supplied; unpriced explicit fallback for bounded connector execution. No army-list legality claim.
  let size=system==="SBG"?1:8,plan=manifest.components.map((c,j)=>{
   let r=refs.find(r=>r.system===system&&r.faction===c.faction&&r.pool===c.profile&&r.maxItems>=c.quantity/size&&(system==="SBG"?["High Elf melee","Morannon shield infantry"].includes(r.role):r.size===size&&!r.host));
   if(refs.length&&!r)throw Error("Missing source reference for diagnostic "+c.faction+"/"+c.profile);
   let common={id:"line"+j,items:c.quantity/size,members:[{componentId:c.id,quantity:c.quantity}]};
   return r?{...common,reference:{table:r.table,line:r.line},roleEvidence:"Diagnostic explicitly selects the ordinary source profile and its listed equipment"}:{...common,profile:c.profile,reason:"Explicit diagnostic recipe",perItem:[{componentId:c.id,quantity:size}]}
  }),roster=P.pack(manifest,"main",refs,plan);
  if(refs.length)check(system+" source-priced roster packed",roster.lines.every(l=>l.reference));
  let fate=F.recordTabletop(F.start(manifest),roster,{id:"result",day,reason:"Artificial adjudication for integration testing",fieldPossession:1,fieldStatus:"attacker retained field",reports:roster.lines.map(l=>({lineId:l.id,componentId:l.members[0].componentId,counts:{ready:6,dead:1,wounded:1},evidence:"explicit test fate"}))});
  fate=F.assessReserves(fate,{id:"reserve-assess",day,reason:"test"});fate=F.finalize(fate,{id:"final",day,reason:"test"});let settlement=F.exportSettlement(fate);
  go("settle",{battleId:id,settlement});
  check(system+" result posts once",s.engagements.find(e=>e.id===id).status==="settled");
  bad(system+" duplicate settlement rejected",()=>S.apply(s,ledger,refs,{kind:"settle",id:"double-"+id,turn:s.turn,reason:"test",battleId:id,settlement}));
  battles.push({system,day,physicalCommitted:sum(manifest.components,c=>c.quantity),dead:sum(s.roster.lots.filter(l=>l.battleId===id&&l.status==="dead"),l=>l.quantity),wounded:sum(s.roster.lots.filter(l=>l.battleId===id&&l.status==="wounded"),l=>l.quantity)})
 }
 if(extra){let outcome=extra({s,go,get:()=>s,site,elf,orc,co,check,bad,groups:["army-home-06","diagnostic-invasion"]});if(outcome)battles.push(outcome)}
 let defender=g("army-home-06"),h=s.hexes.find(h=>h.id===defender.hex),adj=s.hexes.find(x=>S.dist(x,h)===1&&x.owner==="Eregion"&&!["water","review"].includes(x.terrain)&&!s.groups.some(g=>g.hex===x.id&&g.owner==="Mordor"));
 check("defender has retreat route",!!adj);go("retreat",{group:defender.id,to:adj.id});
 check("contact cleared by physical retreat",!S.contacts(s).some(c=>c.hex===site.hex));
 go("capture-site",{group:"diagnostic-invasion",site:site.id,evidence:"explicit artificial siege adjudication"});
 check("capture changes settlement control without creating or transferring reserve troops",d(site.id).owner==="Mordor"&&s.sieges[0].status==="captured"&&s.roster.lots.some(l=>l.place==="site:"+site.id&&l.owner==="Eregion"&&l.status==="inactive"));
 end();
 check("campaign still conserved after conquest",S.validate(s)&&domain(s,"personnel")===1051733);
 check("all diagnostic casualties retained",sum(s.roster.lots.filter(l=>l.status==="dead"),l=>l.quantity)>=4&&sum(s.roster.lots.filter(l=>l.status==="wounded"),l=>l.quantity)>=4);
 // Full deterministic replay from genesis, including strategic and manual battle journals.
 check("opening exact save/replay",JSON.stringify(S.replay(ledger,refs,start))===JSON.stringify(start));
 check("progressed campaign exact save/replay",JSON.stringify(S.replay(ledger,refs,s))===JSON.stringify(s));
 return {checks,opening:{hexes:start.hexes.length,sites:start.sites.length,groups:start.groups.length,cohorts:start.roster.cohorts.length,lots:start.roster.lots.length,orders:start.events.length,active:sum(start.roster.lots.filter(l=>l.status==="ready"),l=>l.quantity),food:start.food.initial},originalRoute,months,battles,final:{turn:s.turn,calendar:S.calendar(s),food:s.food,site:d(site.id).owner}};
}
module.exports=verify;
if(require.main===module){
 const fs=require("node:fs"),path=require("node:path"),source=n=>fs.readFileSync(path.join(__dirname,"../reference",n),"utf8"),ledger=JSON.parse(source("v47a_lb_reconstruction.json")),refs=require("./tabletop_roster.cjs").references({SBG:source("v46b_sbg_points_by_model.csv"),WotR:source("v46a_wotr_points_by_profile.csv"),SBGIndependent:source("v46b_sbg_independent_points.csv"),WotRIndependent:source("v46a_wotr_independent_points.csv")});console.log(JSON.stringify(verify(require,ledger,refs,source),null,2))
}

});
globalThis.EVSRegister("verify_v55b.cjs",function(module,exports,require){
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

});
