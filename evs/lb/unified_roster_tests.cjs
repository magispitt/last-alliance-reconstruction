"use strict";
function tests(req,ledger,files){
 const U=req("./unified_roster.cjs"),K=req("./campaign_commitment.cjs"),T=req("./evs_tactical_manifest.cjs"),F=req("./battle_fates.cjs"),P=req("./tabletop_roster.cjs"),A=req("./tactical_ai.cjs"),S=req("./manual_session.cjs"),Q=req("./tactical_session.cjs");
 const checks=[],ok=(n,v)=>{if(!v)throw Error(n);checks.push(n)},bad=(n,f)=>{let yes=false;try{f()}catch{yes=true}ok(n,yes)},sum=(a,f)=>a.reduce((n,x)=>n+f(x),0),cp=x=>JSON.parse(JSON.stringify(x)),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const refs=P.references(files),cat=T.catalog(ledger),opts={baseline:"ready",assumption:"Synthetic readiness only; not an EVS opening claim"},initial=U.create(ledger,opts);
 const find=(s,f)=>{let x=s.cohorts.find(f);if(!x)throw Error("missing cohort "+f);return x},plain=(f,p,c)=>find(initial,x=>x.faction===f&&x.profile===p&&x.code===c&&!x.roleStockId),role=(f,p,label)=>find(initial,x=>x.faction===f&&x.profile===p&&x.label===label&&x.roleStockId),byKind=(k,p)=>find(initial,x=>x.kind===k&&(!p||x.profile===p)),total=(s,c,status,owner)=>sum(s.lots.filter(l=>l.cohortId===c.id&&(!status||l.status===status)&&(!owner||l.owner===owner)),l=>l.quantity);
 let e=plain("Lindon","he","VHI"),o=plain("Mordor","orc","AHI"),h=plain("Lindon","westknight","VHC"),capt=role("Lindon","he","Captain"),mount=find(initial,x=>x.kind==="pairedMount"&&x.faction==="Lindon"&&x.profile==="westknight"),eagle=find(initial,x=>x.stockId==="independent:9"),nonfield=byKind("nonfield"),catapult=byKind("artillery","cat"),crew=find(initial,x=>x.kind==="crew"&&x.profile==="cat"),troll=find(initial,x=>x.kind==="giant"&&x.profile==="troll"&&x.quantity>=10),chariot=byKind("chariot","chariot"),chCrew=find(initial,x=>x.kind==="crew"&&x.profile==="chariot"&&x.sourceRow===chariot.sourceRow);
 const ev=(id,day=0,extra={})=>({id,day,reason:"Synthetic verification",...extra});
 const rr=(id,ordinary,extra={})=>({system:"SBG",id,day:0,location:"Synthetic",ordinary,...extra}),c=(p,quantity,side)=>({stockId:p.stockId,quantity,side,...(["HC","LC","CA"].includes(p.code?.slice(1))?{mountReadinessConfirmed:true}:{})});
 const sides=[["Lindon"],["Mordor"]],reserve=(s,id,request,extra={})=>U.reserve(s,ledger,ev(id,request.day??request.reservation.day,{sides,request,...extra}));
 const sp=(p,quantity,side)=>({stockId:p.stockId,quantity,side,locationEvidence:"Synthetic",mobilizationConfirmed:true}),part=(p,quantity)=>({stockId:p.stockId,quantity});
 ok("faction people exactly conserved",sum(initial.cohorts.filter(x=>!x.conditional&&x.domain==="personnel"),x=>x.quantity)===1051733);
 ok("faction animals and hardware exactly conserved",sum(initial.cohorts.filter(x=>!x.conditional&&x.domain==="creature"),x=>x.quantity)===120329&&sum(initial.cohorts.filter(x=>x.domain==="hardware"),x=>x.quantity)===1659);
 ok("independent pools separate and inactive",initial.cohorts.filter(x=>x.conditional).every(x=>total(initial,x,"inactive")===x.quantity));
 ok("all ordinary quality totals unchanged",K.create(ledger,{assumption:"test"}).stocks.every(x=>sum(initial.cohorts.filter(c=>c.stockId===x.id),c=>c.quantity)===x.input));
 ok("all 560 source role quotas partitioned without extra people",cat.filter(x=>x.includedInOrdinary).every(x=>sum(initial.cohorts.filter(c=>c.roleStockId===x.id),c=>c.quantity)===x.quantity));
 ok("Dunlending remainder musician linked to actual parent",initial.cohorts.some(x=>x.faction==="Dunlending ancestors"&&x.profile==="dunhorse"&&x.roleStockId?.includes(":remainder:8")&&x.quantity===68));
 ok("mounts partitioned by rider profile",mount.quantity===4476&&initial.cohorts.filter(x=>x.kind==="pairedMount").every(x=>sum(initial.cohorts.filter(y=>y.code&&["HC","LC","CA"].includes(y.code.slice(1))&&y.faction===x.faction&&y.profile===x.profile),y=>y.quantity)===x.quantity));
 let orcCaptain=cat.find(x=>x.includedInOrdinary&&x.faction==="Mordor"&&x.profile==="orc"&&x.label==="Captain");
 let explicit=U.create(ledger,{...opts,roleQuality:{[orcCaptain.id]:[{stockId:o.stockId,quantity:orcCaptain.quantity}]}});
 ok("explicit role-quality override honored before proportional allocation",explicit.cohorts.filter(x=>x.roleStockId===orcCaptain.id).length===1&&explicit.cohorts.find(x=>x.roleStockId===orcCaptain.id).stockId===o.stockId);
 bad("role-quality override cannot exceed source role quota",()=>U.create(ledger,{...opts,roleQuality:{[orcCaptain.id]:[{stockId:o.stockId,quantity:orcCaptain.quantity+1}]}}));
 bad("baseline assumption mandatory",()=>U.create(ledger,{}));
 let inactive=U.create(ledger,{baseline:"inactive",assumption:"No mobilisation assumed"});ok("inactive baseline does not deploy anyone",!inactive.lots.some(l=>l.status==="ready"));
 bad("cannot activate nonfield population",()=>U.activate(inactive,ev("x",0,{evidence:"test",moves:[{lotId:inactive.lots.find(l=>l.cohortId===nonfield.id).id,quantity:1}]})));
 let s=initial,request=rr("one",[c(e,8,0),c(o,5,1),c(h,2,0)]);
 bad("mounted request requires current muster",()=>reserve(s,"no-muster",request));
 s=reserve(s,"reserve-one",request,{musterEvidence:"Current synthetic rider muster"});ok("persistent reserve debits ordinary and exact mount pools",total(s,e,"committed")===8&&total(s,mount,"committed")===2&&total(s,e,"ready")===e.quantity-8);
 ok("previous snapshot remains unchanged",total(initial,e,"ready")===e.quantity);
 bad("same battle cannot reserve twice",()=>reserve(s,"duplicate-battle",request,{musterEvidence:"test"}));
 bad("owner not on declared side",()=>reserve(initial,"wrong-side",request,{sides:[["Mordor"],["Lindon"]],musterEvidence:"test"}));
 let hero=find(initial,x=>x.kind==="hero"&&x.label==="Elrond");
 let heroReq=id=>rr(id,[c(e,1,0),c(o,1,1)],{specialCommitments:[sp(hero,1,0)],specialAllocations:[{id:"hero",side:0,mode:"encounter",system:"SBG",reason:"synthetic",parts:[part(hero,1)]}]});
 let two=reserve(s,"reserve-hero",heroReq("hero-one"));
 bad("concurrent battle cannot reuse unique hero",()=>reserve(two,"hero-again",heroReq("hero-two")));
 two=U.cancel(two,ev("cancel-hero",0,{battleId:"hero-one"}));ok("cancel releases exact committed hero",total(two,hero,"ready")===1);
 bad("cancel cannot repeat",()=>U.cancel(two,ev("cancel-twice",0,{battleId:"hero-one"})));
 let plainReq=rr("role",[c(e,1,0),c(o,1,1)]),plainM=U.buildManifest(ledger,plainReq),ordinary=plainM.components.find(x=>x.stockId===e.stockId);
 let roleReq={...plainReq,specialCommitments:[{stockId:capt.roleStockId,quantity:1,side:0,locationEvidence:"test"}],specialAllocations:[{id:"captain",mode:"encounter",side:0,system:"SBG",reason:"test",parts:[{stockId:capt.roleStockId,quantity:1}]}],options:{embeddedLinks:{[JSON.stringify(["captain",capt.roleStockId])]:[{componentId:ordinary.id,quantity:1}]}}};
 let rs=reserve(initial,"reserve-role",roleReq);ok("role commitment debits role, not generic remainder",total(rs,capt,"committed")===1&&total(rs,e,"committed")===0);
 function makeRoster(m,choose){return P.pack(m,"main",refs,m.components.filter(x=>x.scope==="main").map((x,i)=>{let ref=choose?.(x);return {id:"line"+i,items:x.quantity,members:[{componentId:x.id,quantity:x.quantity}],...(ref?{reference:{table:ref.table,line:ref.line},roleEvidence:"explicit source role"}:{profile:x.label??x.profile,reason:"Synthetic manual physical recipe",perItem:[{componentId:x.id,quantity:1}]})}}))}
 function docFor(m,roster,report,extra={}){
  let f=F.start(m);f=F.recordTabletop(f,roster,ev("result",m.day,{fieldPossession:0,fieldStatus:"synthetic",reports:roster.lines.flatMap(l=>l.members.map(p=>({lineId:l.id,componentId:p.componentId,counts:report(m.components.find(x=>x.id===p.componentId),p.quantity),evidence:"synthetic"}))),...extra}));
  f=F.assessReserves(f,ev("reserves",m.day));return F.finalize(f,ev("final",m.day));
 }
 let rm=rs.battles[0].manifest,rrr=makeRoster(rm,x=>x.roleStockId?refs.find(r=>r.system==="SBG"&&r.faction==="Lindon"&&r.pool==="he"&&r.role==="Captain"):null),rf=docFor(rm,rrr,(x,n)=>x.roleStockId?{dead:n}:{ready:n});
 rs=U.settle(rs,ev("role-settle",0,{battleId:"role",settlement:F.exportSettlement(rf)}),refs);
 ok("captain fatality reduces only exact role cohort",total(rs,capt,"dead")===1&&total(rs,capt,"ready")===capt.quantity-1&&total(rs,e,"ready")===e.quantity);
 let fake=reserve(initial,"reserve-fake",plainReq),fm=fake.battles[0].manifest,fr=makeRoster(fm,x=>x.stockId===e.stockId?refs.find(r=>r.system==="SBG"&&r.faction==="Lindon"&&r.pool==="he"&&r.role==="Captain"):null);
 let ff=docFor(fm,fr,(x,n)=>({ready:n}));bad("SBG scarce role cannot be purchased from ordinary remainder",()=>U.settle(fake,ev("fake-settle",0,{battleId:"role",settlement:F.exportSettlement(ff)}),refs));
 let m=s.battles[0].manifest,er=m.components.find(x=>x.stockId===e.stockId),or=m.components.find(x=>x.stockId===o.stockId),hr=m.components.find(x=>x.stockId===h.stockId),mr=m.components.find(x=>x.riderComponent===hr.id),roster=P.pack(m,"main",refs,[
 {id:"elf",items:8,reference:{table:"SBG",line:refs.find(r=>r.system==="SBG"&&r.faction==="Lindon"&&r.pool==="he"&&r.role==="High Elf melee").line},roleEvidence:"explicit",members:[{componentId:er.id,quantity:8}]},
 {id:"orc",items:5,reference:{table:"SBG",line:refs.find(r=>r.system==="SBG"&&r.faction==="Mordor"&&r.pool==="orc"&&r.role==="Orc shield infantry").line},roleEvidence:"explicit",members:[{componentId:or.id,quantity:5}]},
 {id:"knight",items:2,reference:{table:"SBG",line:refs.find(r=>r.system==="SBG"&&r.faction==="Lindon"&&r.pool==="westknight"&&r.role==="Rivendell Knight analogue (bow, lance, shield)").line},roleEvidence:"explicit",members:[{componentId:hr.id,quantity:2},{componentId:mr.id,quantity:2}]}
 ]);
 let f=docFor(m,roster,(x,n)=>x.id===er.id?{ready:3,wounded:3,dead:2}:x.id===or.id?{ready:3,captured:2}:x.id===hr.id?{ready:2}:{ready:1,dead:1});
 f=F.schedule(f,ev("heal-schedule",0,{plans:[{id:"heal",componentId:er.id,from:"wounded",to:"regrouping",quantity:2,due:5,evidence:"Synthetic due date"}]}));
 let doc=F.exportSettlement(f),settle=ev("settle-one",0,{battleId:"one",settlement:doc,custody:{[or.id]:"Lindon"}});
 bad("capture requires explicit custody",()=>U.settle(s,{...settle,custody:{}},refs));
 bad("tampered settlement counts rejected",()=>{let d=cp(settle);d.settlement.components[0].counts.dead++;U.settle(s,d,refs)});
 s=U.settle(s,settle,refs);ok("settlement consumes reservation exactly once",s.battles[0].status==="settled"&&total(s,e,"dead")===2&&total(s,e,"wounded")===3&&total(s,e,"committed")===0);
 ok("rider and mount fate separate",total(s,h,"dead")===0&&total(s,mount,"dead")===1);
 ok("capture does not change ownership or readiness",s.lots.some(l=>l.cohortId===o.id&&l.status==="captured"&&l.owner==="Mordor"&&l.custodian==="Lindon"&&l.quantity===2));
 bad("settlement cannot apply twice",()=>U.settle(s,{...settle,id:"again"},refs));
 let wounded=s.lots.find(l=>l.cohortId===e.id&&l.status==="wounded"),prisoner=s.lots.find(l=>l.cohortId===o.id&&l.status==="captured");
 bad("reserved recovery cohort cannot double-spend",()=>U.move(s,ev("wound-double",0,{evidence:"test",moves:[{lotId:wounded.id,to:"dead",quantity:2}]})));
 bad("captured living cannot return directly ready",()=>U.move(s,ev("bad-release",0,{evidence:"test",moves:[{lotId:prisoner.id,to:"ready",quantity:1}]})));
 s=U.move(s,ev("release",0,{evidence:"negotiated release",moves:[{lotId:prisoner.id,to:"regrouping",quantity:1}]}));ok("release preserves original owner",s.lots.some(l=>l.cohortId===o.id&&l.status==="regrouping"&&l.custodian==="Mordor"));
 s=U.advance(s,ev("day4",4));ok("recovery not before due",total(s,e,"wounded")===3);
 s=U.advance(s,ev("day5",5));ok("imported recovery runs exactly once",total(s,e,"wounded")===1&&total(s,e,"regrouping")===2);
 s=U.advance(s,ev("day6",6));ok("unplanned wounds remain and recovery not repeated",total(s,e,"wounded")===1&&total(s,e,"regrouping")===2);
 let rg=s.lots.find(l=>l.cohortId===e.id&&l.status==="regrouping");s=U.schedule(s,ev("schedule-regroup",6,{plans:[{id:"regroup",lotId:rg.id,to:"ready",quantity:2,due:7,evidence:"test"}]}));s=U.advance(s,ev("day7",7));ok("regroup returns fit survivors",total(s,e,"ready")===e.quantity-3);
 let re={...rr("two",[c(e,8,0),c(o,5,1)]),day:7};s=reserve(s,"second-battle",re);ok("later battle uses surviving ready stocks only",total(s,e,"ready")===e.quantity-11&&total(s,e,"dead")===2);s=U.cancel(s,ev("cancel-second",7,{battleId:"two"}));
 bad("dead stock cannot resurrect",()=>U.move(s,ev("resurrect",7,{evidence:"test",moves:[{lotId:s.lots.find(l=>l.cohortId===e.id&&l.status==="dead").id,to:"ready",quantity:1}]})));
 ok("persistent JSON snapshot exact replay",eq(U.replay(ledger,refs,cp(s)),s));
 bad("tampered saved readiness rejected on replay",()=>{let x=cp(s);let l=x.lots.find(l=>l.cohortId===e.id&&l.status==="ready");l.quantity++;U.replay(ledger,refs,x)});
 let erq=rr("eagle",[c(e,1,0),c(o,1,1)],{specialCommitments:[sp(eagle,1,0)],specialAllocations:[{id:"eagle",mode:"encounter",system:"SBG",side:0,reason:"test",parts:[part(eagle,1)]}]});
 bad("conditional stock not automatically mobilised",()=>reserve(initial,"eagle-bad",erq,{sides:[["Lindon",eagle.faction],["Mordor"]]}));
 let es=U.activate(initial,ev("eagle-activate",0,{evidence:"explicit conditional mobilisation",moves:[{lotId:initial.lots.find(l=>l.cohortId===eagle.id).id,quantity:1}]}));
 es=reserve(es,"eagle-reserve",erq,{sides:[["Lindon",eagle.faction],["Mordor"]]});ok("only explicitly activated conditional stock reserved",total(es,eagle,"committed")===1&&total(es,eagle,"inactive")===eagle.quantity-1);
 let ca=rr("cat",[c(e,1,0),c(o,1,1)],{specialCommitments:[sp(catapult,1,1),sp(crew,3,1),sp(troll,1,1)],specialAllocations:[{id:"cat",mode:"encounter",system:"SBG",side:1,reason:"test",parts:[part(catapult,1)],crewParts:[part(crew,3)],crewConfirmed:3,crewEvidence:"test",trollParts:[part(troll,1)]}]});
 bad("special package requires fresh muster",()=>reserve(initial,"cat-no",ca));
 let cs=reserve(initial,"cat-reserve",ca,{musterEvidence:"current crew and operator muster"}),cm=cs.battles[0].manifest;
 ok("catapult crew, operator and hardware separately locked",total(cs,catapult,"committed")===1&&total(cs,crew,"committed")===3&&total(cs,troll,"committed")===1);
 let cr=makeRoster(cm),cf=docFor(cm,cr,(x,n)=>x.stockId===catapult.stockId?{captured:n}:{ready:n}),ce=cm.components.find(x=>x.stockId===catapult.stockId);
 cs=U.settle(cs,ev("cat-settle",0,{battleId:"cat",settlement:F.exportSettlement(cf),custody:{[ce.id]:"Lindon"}}),refs);let cl=cs.lots.find(l=>l.cohortId===catapult.id&&l.status==="captured");
 cs=U.move(cs,ev("capture-engine",0,{evidence:"explicit captured equipment appropriation",moves:[{lotId:cl.id,to:"damaged",newOwner:"Lindon",quantity:1}]}));ok("captured hardware can change owner without changing source identity",total(cs,catapult,"damaged","Lindon")===1&&total(cs,catapult,null)===catapult.quantity);
 let dr=rr("chariot",[c(e,1,0),c(o,1,1)],{specialCommitments:[sp(chariot,1,1),sp(chCrew,2,1)],specialAllocations:[{id:"ch",mode:"encounter",system:"SBG",side:1,reason:"test",parts:[part(chariot,1)],crewParts:[part(chCrew,2)],crewConfirmed:2,crewEvidence:"test",horsesPerVehicle:2,draughtConfirmed:2,draughtEvidence:"test"}],options:{draftTeams:{ch:{stockId:"draft:test",quantity:2,faction:"Khand",evidence:"Synthetic external pool"}}}});
 let dsides=[["Lindon"],["Mordor","Khand"]];bad("unregistered draft stock rejected",()=>reserve(initial,"draft-bad",dr,{sides:dsides,musterEvidence:"test"}));
 let ds=U.registerDraft(initial,ev("draft-register",0,{stockId:"draft:test",quantity:2,faction:"Khand",evidence:"Synthetic non-source stock"})),dc=find(ds,x=>x.stockId==="draft:test");
 ds=U.activate(ds,ev("draft-activate",0,{evidence:"test",moves:[{lotId:ds.lots.find(l=>l.cohortId===dc.id).id,quantity:2}]}));ds=reserve(ds,"draft-reserve",dr,{sides:dsides,musterEvidence:"test"});ok("external draft stock separately conserved",total(ds,dc,"committed")===2&&dc.external===true);
 let k=K.create(ledger,{assumption:"test"}),kr={id:"lb",day:0,location:"test",reason:"test",commitments:[c(e,1000,0),c(o,2000,1)]};k=K.reserve(k,kr);let a=K.allocate(k,"lb",{M:1}),cfg={startTurn:2,AL:3,units:a.units.map(u=>({...u,zone:u.side?12:7,facing:u.side?0:2}))};
 let ls=reserve(initial,"lb-reserve",{system:"LB",reservation:kr,scale:{M:1},config:cfg}),lm=ls.battles[0].manifest,session=S.create(lm.config);Q.auto(session,{aiSides:[0,1],die:A.dice(1234)});
 let lf=F.recordLB(F.start(lm),S.exportSession(session),ev("lb-result",0,{estimatePolicy:F.policy("medium"),acceptEstimatedFates:true}));lf=F.finalize(F.assessReserves(lf,ev("lb-reserves")),ev("lb-final"));
 ls=U.settle(ls,ev("lb-settle",0,{battleId:"lb",settlement:F.exportSettlement(lf)}),refs);ok("native LB estimated settlement replay and global conservation",ls.battles[0].status==="settled"&&total(ls,e,"committed")===0&&total(ls,e,null)===e.quantity&&U.validate(ls));
 // Adapted LB uses the same source-linked crew, hero and hardware reserve.
 let adaptedCfg={...cfg,generals:[{id:"Elrond",side:0,code:"IC",zone:7}]},elfHost=cfg.units.find(u=>u.side===0).id,orcHost=cfg.units.find(u=>u.side===1).id;
 let specialRequest={M:1,commitments:[sp(hero,1,0),sp(catapult,10,1),sp(crew,30,1),sp(troll,10,1)],allocations:[{id:"hero",mode:"general",side:0,target:"Elrond",parts:[part(hero,1)],magicHost:elfHost},{id:"cat",mode:"support",side:1,target:orcHost,parts:[part(catapult,10)],crewParts:[part(crew,30)],crewConfirmed:30,crewEvidence:"synthetic",trollParts:[part(troll,10)]}]};
 let ak={...kr,id:"adapted-lb"},as=reserve(initial,"adapted-reserve",{system:"LB",reservation:ak,scale:{M:1},config:adaptedCfg,specialRequest},{musterEvidence:"explicit synthetic catapult crew muster"}),am=as.battles[0].manifest;
 const G=req("./native_game.cjs").withExperiment(req("./evs_tactical_rules.cjs")),AG=A.withGame(G),SG=S.withGame(G),QG=Q.withSession(AG,SG),aps=SG.create(am.config);QG.auto(aps,{aiSides:[0,1],die:AG.dice(1234)});
 let ar=am.components.filter(x=>x.assignment==="cat").map(x=>({componentId:x.id,counts:x.stockId===catapult.stockId?{ready:8,damaged:2}:x.stockId===crew.stockId?{ready:24,wounded:6}:{ready:8,dead:2},evidence:"synthetic special asset fate"}));
 let af=F.recordLB(F.start(am),SG.exportSession(aps),ev("adapted-result",0,{estimatePolicy:F.policy("medium"),acceptEstimatedFates:true,reports:ar}));af=F.finalize(F.assessReserves(af,ev("adapted-reserves")),ev("adapted-final"));
 as=U.settle(as,ev("adapted-settle",0,{battleId:"adapted-lb",settlement:F.exportSettlement(af)}),refs);
 ok("adapted LB journal settles conventional and special assets together",total(as,catapult,"damaged")===2&&total(as,crew,"wounded")===6&&total(as,troll,"dead")===2&&total(as,hero,null)===1&&U.validate(as));
 // WotR source-backed company packing and persistent settlement.
 let wr={...rr("wotr",[c(e,8,0),c(o,8,1)]),system:"WotR"},ws=reserve(initial,"wotr-reserve",wr),wm=ws.battles[0].manifest;
 let wp=P.pack(wm,"main",refs,wm.components.map((x,i)=>({id:"company"+i,items:1,reference:{table:"WotR",line:refs.find(r=>r.system==="WotR"&&r.faction===x.faction&&r.pool===x.profile&&r.size===8).line},members:[{componentId:x.id,quantity:8}]})));
 let wf=docFor(wm,wp,(x,n)=>x.side===0?{dead:1,ready:7}:{regrouping:8});
 ws=U.settle(ws,ev("wotr-settle",0,{battleId:"wotr",settlement:F.exportSettlement(wf)}),refs);ok("WotR company result persists in exact source stocks",total(ws,e,"dead")===1&&total(ws,o,"regrouping")===8);
 // Converted source-pool roles remain selectable under the original SBG profile.
 let sh=find(initial,x=>x.label==="Orc Shaman (transferred existing)"&&x.roleStockId);
 ok("transferred shaman retains both LB parent and original SBG pool",sh.profile==="gorgoroth"&&sh.sourceRolePool==="orc");
 let sr=rr("shaman",[c(e,1,0),c(sh,1,1)]),sm=U.buildManifest(ledger,sr),shrow=sm.components.find(x=>x.stockId===sh.stockId);
 sr.specialCommitments=[{stockId:sh.roleStockId,quantity:1,side:1,locationEvidence:"synthetic"}];sr.specialAllocations=[{id:"shaman",mode:"encounter",system:"SBG",side:1,reason:"test",parts:[{stockId:sh.roleStockId,quantity:1}]}];sr.options={embeddedLinks:{[JSON.stringify(["shaman",sh.roleStockId])]:[{componentId:shrow.id,quantity:1}]}};
 let ss=reserve(initial,"shaman-reserve",sr),sman=ss.battles[0].manifest,spack=makeRoster(sman,x=>x.roleStockId?refs.find(r=>r.system==="SBG"&&r.faction==="Mordor"&&r.pool==="orc"&&r.role==="Orc Shaman (transferred existing)"):null);
 ss=U.settle(ss,ev("shaman-settle",0,{battleId:"shaman",settlement:F.exportSettlement(docFor(sman,spack,(x,n)=>({ready:n})))}),refs);
 ok("transferred source-pool specialist packs and settles without duplication",total(ss,sh,"ready")===1);
 // Cross-system continuity uses the very same roster after the SBG losses.
 let multi=reserve(s,"multi-wotr",{...wr,id:"multi-wotr",day:7}),mm=multi.battles.at(-1).manifest;
 let mp=P.pack(mm,"main",refs,mm.components.map((x,i)=>({id:"company"+i,items:1,reference:{table:"WotR",line:refs.find(r=>r.system==="WotR"&&r.faction===x.faction&&r.pool===x.profile&&r.size===8).line},members:[{componentId:x.id,quantity:8}]})));
 multi=U.settle(multi,ev("multi-wotr-settle",7,{battleId:"multi-wotr",settlement:F.exportSettlement(docFor(mm,mp,(x,n)=>x.side===0?{dead:1,ready:7}:{ready:8}))}),refs);
 ok("SBG and WotR fatalities accumulate across battles",total(multi,e,"dead")===3&&total(multi,e,"wounded")===1&&total(multi,mount,"dead")===1);
 let kr2={...kr,id:"multi-lb",day:7};
 multi=reserve(multi,"multi-lb-reserve",{system:"LB",reservation:kr2,scale:{M:1},config:cfg});
 let mlm=multi.battles.at(-1).manifest,ms=S.create(mlm.config);Q.auto(ms,{aiSides:[0,1],die:A.dice(1234)});
 let ml=F.recordLB(F.start(mlm),S.exportSession(ms),ev("multi-lb-result",7,{estimatePolicy:F.policy("medium"),acceptEstimatedFates:true}));ml=F.finalize(F.assessReserves(ml,ev("multi-lb-reserves",7)),ev("multi-lb-final",7));
 multi=U.settle(multi,ev("multi-lb-settle",7,{battleId:"multi-lb",settlement:F.exportSettlement(ml)}),refs);
 ok("one campaign persists SBG, WotR and LB results with exact replay",multi.battles.filter(b=>b.status==="settled").length===3&&total(multi,e,"dead")>=3&&total(multi,e,null)===e.quantity&&eq(U.replay(ledger,refs,cp(multi)),multi));
 // Constrain a ready pool to one survivor and demonstrate actual overdraw rejection.
 let small=U.move(initial,ev("deplete",0,{evidence:"synthetic",moves:[{lotId:initial.lots.find(l=>l.cohortId===e.id).id,to:"dead",quantity:e.quantity-1}]}));
 bad("depleted ordinary stock cannot be reused at source establishment",()=>reserve(small,"overdraw",rr("too-many",[c(e,2,0),c(o,1,1)])));
 let smallMount=U.move(initial,ev("mount-deplete",0,{evidence:"synthetic",moves:[{lotId:initial.lots.find(l=>l.cohortId===mount.id).id,to:"dead",quantity:mount.quantity-1}]}));
 bad("ready riders cannot substitute for unavailable profile mounts",()=>reserve(smallMount,"mount-overdraw",request,{musterEvidence:"test"}));
 return {checks,counts:{cohorts:initial.cohorts.length,roleCohorts:initial.cohorts.filter(x=>x.roleStockId).length,mountCohorts:initial.cohorts.filter(x=>x.kind==="pairedMount").length},example:{events:s.events.length,elfReady:total(s,e,"ready"),elfDead:total(s,e,"dead"),elfWounded:total(s,e,"wounded"),mountDead:total(s,mount,"dead")}};
}
module.exports=tests;
if(require.main===module){const fs=require("node:fs"),path=require("node:path"),root=path.join(__dirname,"../reference"),read=n=>fs.readFileSync(path.join(root,n),"utf8");process.stdout.write(JSON.stringify(tests(require,JSON.parse(read("v47a_lb_reconstruction.json")),{SBG:read("v46b_sbg_points_by_model.csv"),WotR:read("v46a_wotr_points_by_profile.csv"),SBGIndependent:read("v46b_sbg_independent_points.csv"),WotRIndependent:read("v46a_wotr_independent_points.csv")}),null,2)+"\n")}
