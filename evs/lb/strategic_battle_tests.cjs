"use strict";
function tests(req,ledger,files){
 const S=req("./strategic_campaign.cjs"),U=req("./unified_roster.cjs"),K=req("./campaign_commitment.cjs"),P=req("./tabletop_roster.cjs"),F=req("./battle_fates.cjs"),A=req("./tactical_ai.cjs"),M=req("./manual_session.cjs"),Q=req("./tactical_session.cjs");
 const refs=P.references(files),checks=[],ok=(n,v)=>{if(!v)throw Error(n);checks.push(n)},bad=(n,f)=>{let b=false;try{f()}catch{b=true}ok(n,b)},sum=(a,f)=>a.reduce((n,x)=>n+f(x),0);
 let options={assumption:"Synthetic tactical handoff stress test",factions:["Lindon","Mordor"],roster:{baseline:"ready",assumption:"Artificial ready source inventory"},hexes:[{id:"0,0",q:0,r:0,terrain:"open",owner:"Lindon"},{id:"1,0",q:1,r:0,terrain:"open",owner:"Mordor"}],sites:[{id:"A",hex:"0,0",owner:"Lindon",stock:150000,capacity:200000,production:0,recruitCap:0,fort:0},{id:"B",hex:"1,0",owner:"Mordor",stock:150000,capacity:200000,production:0,recruitCap:0,fort:0}],relations:[{a:"Lindon",b:"Mordor",kind:"hostile"}]};
 let s=S.create(ledger,options),e=s.roster.cohorts.find(c=>c.faction==="Lindon"&&c.profile==="he"&&c.code==="VHI"&&!c.roleStockId),o=s.roster.cohorts.find(c=>c.faction==="Mordor"&&c.profile==="orc"&&c.code==="AHI"&&!c.roleStockId),ev=(kind,id,x={})=>({kind,id,turn:s.turn,reason:"Synthetic verification",...x}),go=(kind,id,x={})=>{s=S.apply(s,ledger,refs,ev(kind,id,x))};
 let moves=(c,p,n)=>[{lotId:s.roster.lots.find(l=>l.cohortId===c.id&&l.place===p&&l.status==="ready").id,quantity:n}],total=(c,place,status)=>sum(s.roster.lots.filter(l=>l.cohortId===c.id&&l.place===place&&l.status===status),l=>l.quantity);
 for(let [c,site,group,n] of [[e,"A","good",1020],[o,"B","evil",2020]]){go("deploy","deploy-"+site,{site,evidence:"synthetic",moves:moves(c,undefined,n)});go("form","form-"+site,{site,group,capacity:100000,stock:80000,moves:moves(c,"site:"+site,n)})}
 go("seal","seal");go("march","advance",{group:"good",path:["1,0"]});
 let reqFor=(system,id,ordinary,extra={})=>({system,id,day:s.day,location:"1,0",ordinary,...extra}),commit=(c,n,side)=>({stockId:c.stockId,quantity:n,side}),mapping=m=>Object.fromEntries(m.components.map(c=>[c.id,c.side===0?"good":"evil"]));
 let w=reqFor("WotR","wotr",[commit(e,8,0),commit(o,8,1)]),wm=U.buildManifest(ledger,w);
 go("battle","wotr-reserve",{request:w,groups:["good","evil"],sides:[["Lindon"],["Mordor"]],componentGroups:mapping(wm)});
 let roster=P.pack(wm,"main",refs,wm.components.map((c,i)=>({id:"company"+i,items:1,reference:{table:"WotR",line:refs.find(r=>r.system==="WotR"&&r.faction===c.faction&&r.pool===c.profile&&r.size===8).line},members:[{componentId:c.id,quantity:8}]})));
 let f=F.recordTabletop(F.start(wm),roster,{id:"result",day:0,reason:"synthetic",fieldPossession:null,fieldStatus:"unresolved",reports:roster.lines.map(l=>({lineId:l.id,componentId:l.members[0].componentId,counts:{ready:7,dead:1},evidence:"synthetic"}))});f=F.finalize(F.assessReserves(f,{id:"reserve",day:0,reason:"synthetic"}),{id:"end",day:0,reason:"synthetic"});
 go("settle","wotr-settle",{battleId:"wotr",settlement:F.exportSettlement(f)});
 ok("local WotR company results return to each strategic army",total(e,"group:good","dead")===1&&total(o,"group:evil","dead")===1&&total(e,"group:good","ready")===1019);
 let reservation={id:"lb",day:0,location:"1,0",reason:"synthetic",commitments:[commit(e,1000,0),commit(o,2000,1)]},k=K.reserve(K.create(ledger,{assumption:"synthetic"}),reservation),a=K.allocate(k,"lb",{M:1}),config={startTurn:2,AL:3,units:a.units.map(u=>({...u,zone:u.side?12:7,facing:u.side?0:2}))},request={system:"LB",reservation,scale:{M:1},config},lm=U.buildManifest(ledger,request);
 go("battle","lb-reserve",{request,groups:["good","evil"],sides:[["Lindon"],["Mordor"]],componentGroups:mapping(lm)});
 ok("LB counters reserve the actual survivors from local groups",total(e,"group:good","committed")===1000&&total(o,"group:evil","committed")===2000&&total(e,"group:good","ready")===19);
 let session=M.create(lm.config);Q.auto(session,{aiSides:[0,1],die:A.dice(1234)});
 let lf=F.recordLB(F.start(lm),M.exportSession(session),{id:"lb-result",day:0,reason:"synthetic",estimatePolicy:F.policy("medium"),acceptEstimatedFates:true});lf=F.finalize(F.assessReserves(lf,{id:"lb-reserves",day:0,reason:"synthetic"}),{id:"lb-final",day:0,reason:"synthetic"});
 go("settle","lb-settle",{battleId:"lb",settlement:F.exportSettlement(lf)});
 ok("LB battle follows WotR on same strategic inventory",s.engagements.every(x=>x.status==="settled")&&total(e,"group:good","committed")===0&&total(e,"group:good","dead")>=1&&sum(s.roster.lots.filter(l=>l.cohortId===e.id&&l.place==="group:good"),l=>l.quantity)===1020);
 ok("strategic multi-system journal replays exactly",JSON.stringify(S.replay(ledger,refs,s))===JSON.stringify(s));
 return {checks,example:{engagements:s.engagements,goodDead:total(e,"group:good","dead"),evilDead:total(o,"group:evil","dead"),goodReady:total(e,"group:good","ready"),evilReady:total(o,"group:evil","ready")}};
}
module.exports=tests;
if(require.main===module){const fs=require("node:fs"),path=require("node:path"),root=path.join(__dirname,"../reference"),read=n=>fs.readFileSync(path.join(root,n),"utf8");process.stdout.write(JSON.stringify(tests(require,JSON.parse(read("v47a_lb_reconstruction.json")),{SBG:read("v46b_sbg_points_by_model.csv"),WotR:read("v46a_wotr_points_by_profile.csv"),SBGIndependent:read("v46b_sbg_independent_points.csv"),WotRIndependent:read("v46a_wotr_independent_points.csv")}),null,2)+"\n")}
