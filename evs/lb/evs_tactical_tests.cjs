"use strict";
function tests(T,R,G,base,A,S,Q,O,ledger,make){
 let checks=[],ok=(n,v)=>{if(!v)throw Error(n);checks.push(n)},bad=(n,f)=>{let yes=false;try{f()}catch{yes=true}ok(n,yes)},clone=x=>JSON.parse(JSON.stringify(x)),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),sum=(xs,f)=>xs.reduce((n,x)=>n+f(x),0);
 let rows=T.catalog(ledger),fixtures=make(T,ledger),[f,supp,art,handoff]=fixtures;
 ok("catalog covers source categories",rows.length===693&&new Set(rows.map(x=>x.id)).size===rows.length&&rows.every(x=>x.modes.length));
 ok("native asset quantities conserved",sum(rows.filter(x=>x.kind==="mumak"),x=>x.quantity)===73&&sum(rows.filter(x=>x.kind==="chariot"),x=>x.quantity)===1174);
 ok("engine hardware conserved",sum(rows.filter(x=>["artillery","ram"].includes(x.kind)),x=>x.quantity)===485);
 ok("existing crew pools conserved",sum(rows.filter(x=>x.kind==="crew"),x=>x.quantity)===ledger.auditSum.mumakCrew+ledger.auditSum.chariotPersonnel+ledger.auditSum.otherPersonnelResidual);
 ok("hero and mount quantities conserved",sum(rows.filter(x=>x.kind==="hero"),x=>x.quantity)===16&&sum(rows.filter(x=>x.kind==="pairedMount"),x=>x.quantity)===119675);
 ok("all independent rows classified",rows.filter(x=>x.id.startsWith("independent:")).length===ledger.independent.length);
 ok("dragon split preserved",sum(rows.filter(x=>x.kind==="dragon"),x=>x.quantity)===2&&sum(rows.filter(x=>x.kind==="magicDragon"),x=>x.quantity)===2);
 ok("Fell Beasts not riderless field counters",rows.find(x=>x.kind==="mount").modes.join()==="package,encounter");
 ok("nonfield stocks remain reserve only",rows.filter(x=>x.kind==="nonfield").every(x=>x.modes.join()==="reserve"));
 ok("scale-sensitive and exceptional budgets",T.budget("giant",50,1)===4&&T.budget("giant",25,1)===2&&T.budget("giant",12,1)===0&&T.budget("beast",250,2)===2&&T.budget("magicDragon",1,24)===2&&T.budget("dragon",1,24)===1);
 for(let f of fixtures){let s=G.create(f.config);ok("initialized "+f.name,G.validate(s)&&s.evsTactical.audit.every(x=>x.assigned+x.unrepresented===x.committed));bad("native rejects adapted "+f.name,()=>base.create(f.config))}
 let m=f.config.evsTactical;
 ok("four separate counters, no extra mount FV",m.packets.length===4&&m.packets.find(x=>x.id==="mumak").crew===130&&m.packets.find(x=>x.id==="chariots").draught===200);
 function mutate(f,fn){let x=clone(f.input);fn(x.config,x.request);return T.prepare(ledger,x.config,x.request)}
 const get=(r,id)=>r.allocations.find(a=>a.id===id),unit=(s,id)=>s.units.find(u=>u.id===id);
 bad("duplicate commitment",()=>mutate(f,(c,r)=>r.commitments.push(r.commitments[0])));
 bad("source overcommitment",()=>mutate(f,(c,r)=>r.commitments[0].quantity=99999));
 bad("wrong-side allocation",()=>mutate(f,(c,r)=>r.allocations[0].side=1));
 bad("missing native asset crew",()=>mutate(f,(c,r)=>get(r,"mumak").crewParts=[]));
 bad("missing draft team evidence",()=>mutate(f,(c,r)=>delete get(r,"chariots").draughtEvidence));
 bad("unmanifested native counter",()=>mutate(f,(c,r)=>c.units[3].code="ACH"));
 bad("wrong creature analogue",()=>mutate(f,(c,r)=>unit(c,"1:2").code="AHI"));
 bad("unconfirmed conditional stock",()=>mutate(f,(c,r)=>delete r.commitments.find(c=>c.stockId==="independent:15").mobilizationConfirmed));
 bad("duplicate mount allocation",()=>mutate(f,(c,r)=>r.allocations.push({...r.allocations.at(-1),id:"again"})));
 bad("mounts assigned to foot",()=>mutate(f,(c,r)=>unit(c,"0:4").code="AHI"));
 bad("unsupported counter rounding",()=>mutate(f,(c,r)=>get(r,"troll-formation").parts[0].quantity=49));
 function escort(c,r){let a=get(r,"mumak");a.escorted=true;a.parts[0].quantity=5;a.crewConfirmed=65;a.crewParts[0].quantity=65;a.escortConfirmed=250;a.escortsDeducted=true;a.escortEvidence="Synthetic detached escorts"}
 ok("escorted ratio and deduction recorded",mutate(f,escort).evsTactical.packets.find(x=>x.id==="mumak").escort===250);
 bad("escorted packet without deduction",()=>mutate(f,(c,r)=>{escort(c,r);delete get(r,"mumak").escortsDeducted}));
 bad("giant support on cavalry",()=>mutate(supp,(c,r)=>unit(c,"0:0").code="AHC"));
 bad("support below scale threshold",()=>mutate(supp,(c,r)=>r.M=100));
 bad("catapult without existing Trolls",()=>mutate(art,(c,r)=>delete get(r,"catapults").trollParts));
 bad("reuse catapult Trolls",()=>mutate(art,(c,r)=>r.allocations.push({id:"double",side:1,mode:"support",target:"1:1",parts:get(r,"catapults").trollParts})));
 bad("magic not already included in host",()=>mutate(art,(c,r)=>delete get(r,"casters").includedInHost));
 bad("unapproved general grade",()=>mutate(art,(c,r)=>c.generals[0].code="BC"));
 bad("hero allocated twice",()=>mutate(art,(c,r)=>r.allocations.push({id:"double",side:0,mode:"support",target:"0:1",parts:get(r,"elrond").parts})));
 bad("handoff without system",()=>mutate(handoff,(c,r)=>delete r.allocations[0].system));
 bad("Marauder without riders",()=>mutate(handoff,(c,r)=>delete get(r,"marauder").riderParts));
 bad("tampered budget",()=>{let c=clone(supp.config);c.evsTactical.supports[0].budget=99;G.create(c)});
 bad("tampered source accounting",()=>{let c=clone(supp.config);c.evsTactical.audit[0].assigned++;G.create(c)});
 bad("tampered support linkage",()=>{let c=clone(supp.config);c.evsTactical.supports[0].parts[0].quantity++;G.create(c)});
 let s=G.create(supp.config);G.begin(s,6);let a=unit(s,"0:0"),d=unit(s,"1:0"),c={lead:true},eligible=R.candidates(s,a,d,c,0,0);
 ok("local and adjacent flyer support",eligible.some(x=>x.id==="ent-support")&&eligible.some(x=>x.id==="eagles"));
 let before=s.commands,net=R.beforeAttack(s,a,d,c,0,x=>x.side===0?"ent-support":"bats");
 ok("opposed pre-roll support cancels; defender never spends attacker commands",net===0&&s.commands===before-1&&s.evsTactical.supports.find(x=>x.id==="ent-support").used===1&&s.evsTactical.supports.find(x=>x.id==="bats").used===1);
 ok("one support per side per zone per half-turn",R.candidates(s,a,d,c,0,0).length===0&&R.candidates(s,a,d,c,0,1).length===0);
 s.serial++;ok("next half-turn permits remaining support",R.candidates(s,a,d,c,0,0).some(x=>x.id==="ent-support"));
 a.status="shattered";ok("lost host cannot support",!R.candidates(s,a,d,c,0,0).some(x=>x.id==="ent-support"));a.status="fresh";
 s.commands=0;ok("no command means no offensive support",R.candidates(s,a,d,c,0,0).length===0);
 s.commands=3;ok("no spending reserved commands",R.candidates(s,a,d,c,3,0).length===0);
 ok("offense restricted to lead",R.candidates(s,a,d,{lead:false},0,0).length===0);
 s=G.create(art.config);G.begin(s,6);a=unit(s,"0:0");d=unit(s,"1:0");
 ok("stationary artillery and active hero eligible",["ballista","elrond:magic"].every(id=>R.candidates(s,a,d,c,0,0).some(x=>x.id===id)));
 ok("moving attack cannot use artillery",!R.candidates(s,a,d,{lead:true,movedOrTurned:true},0,0).some(x=>x.id==="ballista"));
 s.generals.find(g=>g.id==="Elrond").status="lost";ok("lost general cannot use linked ability",!R.candidates(s,a,d,c,0,0).some(x=>x.id==="elrond:magic"));
 function start(s){S.apply(s,{kind:"begin",roll:6,weatherRoll:1});S.apply(s,{kind:"activate",ids:["0:0","0:1","0:2","0:3"],actions:[{kind:"attack"}]})}
 let session=S.create(supp.config);start(session);let copy=S.exportSession(session);
 bad("illegal support decision rejected",()=>S.apply(session,{kind:"attack"},(p,t)=>p.kind==="support"?"not-eligible":p.kind==="die"?4:A.answer(t,p)));
 ok("failed decision atomic",eq(copy,S.exportSession(session)));
 let first=S.apply(session,{kind:"attack"},(p,t)=>p.kind==="support"?p.context.side===0?"ent-support":"bats":p.kind==="die"?4:A.answer(t,p));
 let i=first.decisions.findIndex(x=>x.prompt.kind==="support"),j=first.decisions.findIndex(x=>x.prompt.kind==="die");
 ok("support decisions before dice and journalled",i>=0&&j>i&&first.decisions.filter(x=>x.prompt.kind==="support").length>=2&&first.result[0].support===0);
 ok("adapted manual save replay exact",eq(S.exportSession(S.replay(S.exportSession(session))),S.exportSession(session)));
 let ownership=0,s2=S.create(supp.config);start(s2);
 Q.apply(s2,{kind:"attack"},{aiSides:[0],die:()=>4,human:(p,t,side)=>{if(p.kind==="support"){if(side!==1)throw Error("wrong support owner");ownership++;return null}return A.answer(t,p)}});
 ok("human owns and may decline defensive special prompt",ownership>0);
 let full=S.create(art.config),count=Q.auto(full,{aiSides:[0,1],die:A.dice(1234)});
 ok("adapted AI journal completes with conserved budgets",count>0&&full.state.ended&&full.state.evsTactical.supports.every(x=>x.used+x.remaining===x.budget));
 ok("adapted AI journal exact replay",eq(S.exportSession(S.replay(S.exportSession(full))),S.exportSession(full)));
 let outcome=O.metrics(full.state);ok("adapted outcome contains unassessed distinct fates",outcome.evsAdapted&&outcome.specialDisposition.assignments.every(x=>x.assetFate==="unassessed"));
 bad("ordinary casualty calculator refuses adapted battle",()=>O.casualties(full.state,{},{}));
 let h=A.play(handoff.config,123);ok("handoffs remain outside LB combat",h.outcome.specialDisposition.pendingHandoffs.length===5&&h.state.evsTactical.supports.length===0);
 // Conditional encounter-only cases and hypothetical mounted hero support.
 let rowsBy=id=>rows.find(x=>x.id===id);
 function commit(req,id,quantity,side){req.commitments.push({stockId:id,quantity,side,locationEvidence:"Synthetic verification only",mobilizationConfirmed:true});return {stockId:id,quantity}}
 let brood=(c,r,parent)=>{let p=commit(r,"independent:14",1,1);r.allocations.push({id:"brood",mode:"encounter",side:1,system:"SBG",reason:"Parent encounter only",parts:[p],...(parent?{parentEncounter:"queen"}:{})});if(parent)r.allocations.push({id:"queen",mode:"encounter",side:1,system:"SBG",reason:"Queen",parts:[commit(r,"independent:13",1,1)]})};
 bad("broodlings cannot become standalone encounters",()=>mutate(handoff,(c,r)=>brood(c,r,false)));
 let brooded=mutate(handoff,(c,r)=>brood(c,r,true));ok("broodling attached to same-region queen encounter",brooded.evsTactical.assignments.find(a=>a.id==="brood").parentEncounter==="queen");
 bad("broodling wrong-region parent rejected",()=>mutate(handoff,(c,r)=>{brood(c,r,true);let p=get(r,"queen").parts[0];r.commitments.find(x=>x.stockId===p.stockId).stockId="independent:16";p.stockId="independent:16"}));
 let flight=mutate(art,(c,r)=>{let a=get(r,"sauron");delete a.magicHost;a.mountParts=[commit(r,"independent:40",1,1)];a.riderEligibleConfirmed=true;a.mountEvidence="Counterfactual test; no eligible historical rider inferred";a.flightHost="1:0"});
 let flying=G.create(flight);ok("explicit rider-bound flight has one charge and no new counter",flying.evsTactical.supports.find(x=>x.kind==="mountedFlight").budget===1&&flying.units.length===art.config.units.length);
 let hero=mutate(art,(c,r)=>{let a=get(r,"elrond"),h=rows.find(x=>x.label==="Gil-galad");r.commitments.find(x=>x.stockId===a.parts[0].stockId).stockId=h.id;a.parts[0].stockId=h.id;delete a.magicHost;a.heroicHost="0:0";a.target="Gil-galad";c.generals[0].id="Gil-galad"});
 ok("nonmagical commander heroic power is distinct",G.create(hero).evsTactical.supports.some(x=>x.kind==="heroCombat"&&x.boundGeneral==="Gil-galad"));
 // A flying detachment may support an adjacent zone, but only once per half-turn.
 s=G.create(supp.config);G.begin(s,6);a=unit(s,"0:0");d=unit(s,"1:0");R.beforeAttack(s,a,d,c,0,x=>x.side===0?"eagles":null);
 let nextA=unit(s,"0:4"),nextD=unit(s,"1:4");
 ok("one flying detachment cannot support multiple zones in same half-turn",!R.candidates(s,nextA,nextD,c,0,0).some(x=>x.id==="eagles"));
 s.serial++;ok("flyer available in adjacent zone next half-turn",R.candidates(s,nextA,nextD,c,0,0).some(x=>x.id==="eagles"));
 let lines=['{"kind":"auto"}','{"kind":"save","path":"adapted.json"}','{"kind":"quit"}'],writes=[],doc,cli=require("./tactical_cli.cjs"),cliSession=S.create(art.config);
 cli(S,Q,A,cliSession,{read:()=>lines.shift()??null,write:t=>writes.push(t),save:(p,d)=>{doc=d},die:A.dice(1234)},{aiSides:[0,1]});
 ok("adapted console auto/save exact replay",cliSession.state.ended&&doc&&eq(S.exportSession(S.replay(doc)),doc)&&!writes.some(x=>x.startsWith("Rejected:")));
 return checks;
}
module.exports=tests;
if(require.main===module){
 const T=require("./evs_tactical_manifest.cjs"),R=require("./evs_tactical_rules.cjs"),base=require("./native_game.cjs"),G=base.withExperiment(R),A=require("./tactical_ai.cjs").withGame(G),S=require("./manual_session.cjs").withGame(G),Q=require("./tactical_session.cjs").withSession(A,S);
 process.stdout.write(JSON.stringify(tests(T,R,G,base,A,S,Q,require("./campaign_outcome.cjs"),require("../reference/v47a_lb_reconstruction.json"),require("./evs_tactical_fixtures.cjs")),null,2)+"\n");
}
