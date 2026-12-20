"use strict";
// P03 (owner-approved 2026-12-20): stand-down into reserve packages, recall after one paid month, and
// donor-authorised allied aid, exercised on the real P02F v2 opening through the engine's own orders.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","data-opening.js","map_model.js","campaign_command.js","logistics.js","campaign_play.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,P=root.EVSPlay,Cmd=root.EVSCommand,S=E.context().S,Q=require("../lb/economic_readiness_p03.cjs");
const sum=(a,f)=>a.reduce((n,x)=>n+f(x),0),by=(a,id)=>a.find(x=>x.id===id),POLICY="p03-owner-2026-12-20";
let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const base=E.open("p02f-v2"),food=s=>sum(s.sites,d=>d.stock)+sum(s.groups,g=>g.stock);
const counts=(s,pred)=>{const cs=new Map(s.roster.cohorts.map(c=>[c.id,c])),o={personnel:0,creature:0,hardware:0};for(const l of s.roster.lots.filter(pred))o[cs.get(l.cohortId).domain]+=l.quantity;return o};
const order=(w,e)=>E.order(w,{policy:POLICY,reason:"P03 verification",...e});
const rejects=(f,re)=>assert.throws(f,re);
const month=w=>E.order(w,{kind:"end-month",reason:"P03 verification month"});
const NH="p02b-home-11-002",NHsite="home-11";

let nh1,nh2;
t("Near Harad: whole formation stands down; personnel inactive, animals stay fed with the package, carried SP returns exactly",()=>{
 const s=base.state,g=by(s.groups,NH),before=counts(s,l=>l.place==="group:"+NH),quote=Q.demobilization(s,{group:NH,site:NHsite});
 assert.equal(quote.full,true);assert.deepEqual(quote.blockers,[]);
 const q=P.standDownQuote(base,{group:NH,package:"pkg-nh"});assert.equal(q.canCommit,true);assert.equal(q.returnSP,quote.returnSP);assert.equal(q.reliefPerMonthSP,quote.monthlyReliefIfAnimalsRemainMilitarySP);
 nh1=P.standDown(base,{group:NH,package:"pkg-nh"}).next;const x=nh1.state;
 assert.equal(by(x.groups,NH),undefined);assert.equal(by(x.sites,NHsite).stock,by(s.sites,NHsite).stock+g.stock);assert.equal(food(x),food(s));assert.deepEqual(x.food,s.food);
 const tagged=x.roster.lots.filter(l=>l.package==="pkg-nh");assert.deepEqual(counts(x,l=>l.package==="pkg-nh"),before);
 assert.ok(tagged.every(l=>l.place==="site:"+NHsite&&l.owner==="Near Harad"&&l.custodian==="Near Harad"));
 const cs=new Map(x.roster.cohorts.map(c=>[c.id,c]));assert.ok(tagged.every(l=>l.status===(cs.get(l.cohortId).domain==="creature"?"ready":"inactive")));
 // Whole lots keep their identity and origin.
 const old=s.roster.lots.filter(l=>l.place==="group:"+NH);assert.deepEqual(old.map(l=>[l.id,l.origin,l.quantity]).sort(),tagged.map(l=>[l.id,l.origin,l.quantity]).sort());
 assert.equal(x.packages.length,1);assert.equal(x.events.at(-1).kind,"demobilize");
 assert.equal(s.packages,undefined,"the opening save gains no new fields");
});
t("one paid month later: the only saving is the stood-down personnel ration; animals still eat at the depot",()=>{
 const a=month(base).state;nh2=month(nh1);const b=nh2.state;
 const q=P.standDownQuote(base,{group:NH});assert.equal(a.food.consumed-b.food.consumed,q.reliefPerMonthSP);assert.equal(q.reliefPerMonthSP,7878*30);
 assert.equal(by(b.sites,NHsite).lastSupply.need-by(a.sites,NHsite).lastSupply.need,79*2*30,"package animals charged to the depot");
});
t("recall is refused before the month, then forms a new army with the same physical stock and a 60-day carry",()=>{
 rejects(()=>P.recall(nh1,{package:"pkg-nh",group:"nh-back"}),/eligible one paid month/);
 const r=P.reserves(nh2,"Near Harad");assert.equal(r.length,1);assert.equal(r[0].canRecall,true);assert.equal(r[0].personnel,7878);
 const before=by(nh2.state.sites,NHsite).stock,w=P.recall(nh2,{package:"pkg-nh",group:"nh-back"}).next,s=w.state,g=by(s.groups,"nh-back");
 assert.equal(g.stock,(7878+79*2)*60);assert.equal(g.capacity,g.stock);assert.equal(by(s.sites,NHsite).stock,before-g.stock);
 assert.deepEqual(counts(s,l=>l.place==="group:nh-back"&&l.status==="ready"),counts(base.state,l=>l.place==="group:"+NH));
 assert.equal(by(s.packages,"pkg-nh").status,"recalled");assert.ok(!s.roster.lots.some(l=>l.package));
 const save=E.serialize(w);assert.equal(E.serialize(E.resume(save)),save,"byte-exact replay of the round trip");
});
t("Far Harad partial: 1,000 foot split from a mixed formation stand down whole; the rest keeps its riders and mounts",()=>{
 const s=base.state,g=by(s.groups,"p02b-home-12-002"),d=by(s.sites,"p02c-121,80"),cs=new Map(s.roster.cohorts.map(c=>[c.id,c]));
 const foot=s.roster.lots.find(l=>l.place==="group:"+g.id&&cs.get(l.cohortId).kind==="ordinary"&&["HI","LI","AR","PH","LE","HO"].includes(cs.get(l.cohortId).code.slice(1))&&l.quantity>=1000);
 rejects(()=>order(base,{kind:"demobilize",group:g.id,site:d.id,package:"pkg-fh0",moves:[{lotId:foot.id,quantity:1000}]}),/ordinary foot only/);
 let w=order(base,{kind:"split",group:g.id,newGroup:"fh-det",capacity:60000,stock:60000,moves:[{lotId:foot.id,quantity:1000}]});
 w=order(w,{kind:"demobilize",group:"fh-det",site:d.id,package:"pkg-fh"});const x=w.state;
 assert.equal(by(x.sites,d.id).stock-d.stock,60000);assert.equal(S.demand(x,by(x.groups,g.id)),S.demand(s,g)-1000);
 const back=P.recall(month(w),{package:"pkg-fh",group:"fh-back"}).next;assert.deepEqual(counts(back.state,l=>l.place==="group:fh-back"),{personnel:1000,creature:0,hardware:0});
});
t("Khand chariots stand down and recall as one package; a partial chariot selection is refused",()=>{
 const id="p02d-khand-chariots",s=base.state,before=counts(s,l=>l.place==="group:"+id);assert.deepEqual(before,{personnel:2348,creature:2348,hardware:1174});
 const lots=s.roster.lots.filter(l=>l.place==="group:"+id);rejects(()=>order(base,{kind:"demobilize",group:id,site:"home-17",package:"pkg-k1",moves:[{lotId:lots[0].id,quantity:1}]}),/partial stand-down is ordinary foot only/);
 const w=order(base,{kind:"demobilize",group:id,site:"home-17",package:"pkg-k"}),m=month(w);
 const k=P.reserves(m,"Khand")[0];assert.deepEqual([k.personnel,k.creatures,k.hardware],[2348,2348,1174]);
 const pkLots=m.state.roster.lots.filter(l=>l.package==="pkg-k"),cs=new Map(m.state.roster.cohorts.map(c=>[c.id,c])),person=pkLots.find(l=>cs.get(l.cohortId).domain==="personnel");
 rejects(()=>order(m,{kind:"remobilize-package",package:"pkg-k",site:"home-17",group:"k-part",moves:[{lotId:person.id,quantity:person.quantity}]}),/mixed package recalls whole/);
 const r=P.recall(m,{package:"pkg-k",group:"k-back"}).next;assert.deepEqual(counts(r.state,l=>l.place==="group:k-back"),before);
});
t("Greenwood: a full depot refuses the stand-down; after freight makes room, a zero-recruit-cap depot recalls (cap is the package, not recruitCap)",()=>{
 const id="p02b-home-08-001-p02f2-detachment-1",site="p02c-132,-35",s=base.state;assert.equal(by(s.sites,site).recruitCap,0);
 rejects(()=>order(base,{kind:"demobilize",group:id,site,package:"pkg-gw"}),/storage/);
 const cs=new Map(s.roster.cohorts.map(c=>[c.id,c])),foot=s.roster.lots.find(l=>l.place==="group:"+id&&l.status==="ready"&&cs.get(l.cohortId).kind==="ordinary"&&["HI","LI","AR","PH","LE","HO"].includes(cs.get(l.cohortId).code.slice(1)));
 const route=S.route(s,"Greenwood",by(s.sites,site).hex,by(s.sites,"home-09").hex,{freight:true});
 let w=order(base,{kind:"freight",from:site,to:"home-09",quantity:60000,path:route.path});
 const qq=Q.demobilization(w.state,{group:id,site,moves:[{lotId:foot.id,quantity:1000}]});assert.equal(qq.returnSP,60000);assert.deepEqual(qq.blockers,[]);
 w=order(w,{kind:"demobilize",group:id,site,package:"pkg-gw",moves:[{lotId:foot.id,quantity:1000}]});const h=by(w.state.groups,id);assert.equal(h.stock,qq.remainingStockSP);assert.equal(h.capacity,qq.remainingCapacitySP);
 const child=w.state.roster.lots.find(l=>l.package==="pkg-gw");assert.equal(child.quantity,1000);assert.equal(child.origin,w.state.roster.events.at(-1).id,"partial lot carries its own origin");
 const m=month(w);assert.equal(P.reserves(m)[0].canRecall,true);const r=P.recall(m,{package:"pkg-gw",group:"gw-back"}).next;
 assert.equal(counts(r.state,l=>l.place==="group:gw-back").personnel,1000);assert.equal(by(r.state.sites,site).recruited,0,"recall does not use new-recruit capacity");
});
t("holds: marched this month, wounded stock, active operation, duplicate package, package lots barred from recruit/form, over-slot recall",()=>{
 const s=base.state,g=by(s.groups,NH);
 const step=S.route(s,"Near Harad",g.hex,s.hexes.find(h=>h.owner==="Near Harad"&&S.dist(h,s.hexes.find(x=>x.id===g.hex))===1).id).path.slice(1);
 rejects(()=>order(order(order(base,{kind:"march",group:NH,path:step}),{kind:"march",group:NH,path:[g.hex]}),{kind:"demobilize",group:NH,site:NHsite,package:"p1"}),/clean month boundary/);
 const lot=s.roster.lots.find(l=>l.place==="group:"+NH);const hurt=order(base,{kind:"disposition",moves:[{lotId:lot.id,quantity:1,to:"wounded"}],evidence:"test"});
 rejects(()=>order(hurt,{kind:"demobilize",group:NH,site:NHsite,package:"p1"}),/not ready in this formation|whole formation must be ready/);
 const op=Cmd.add(base,{kind:"defend",name:"Hold",ids:[NH],target:{type:"hex",id:g.hex},radius:0});
 assert.match(P.standDownQuote(op,{group:NH}).issue,/active operation/);
 rejects(()=>order(nh1,{kind:"demobilize",group:"p02b-home-11-001",site:"p02c-117,62",package:"pkg-nh"}),/new reserve package identity/);
 const pk=nh2.state.roster.lots.filter(l=>l.package==="pkg-nh"),cs=new Map(nh2.state.roster.cohorts.map(c=>[c.id,c])),inactive=pk.find(l=>l.status==="inactive"),horse=pk.find(l=>cs.get(l.cohortId).domain==="creature");
 rejects(()=>order(nh2,{kind:"recruit",site:NHsite,moves:[{lotId:inactive.id,quantity:1}],evidence:"test"}),/reserve packages use recall/);
 if(horse)rejects(()=>order(nh2,{kind:"form",site:NHsite,group:"steal",capacity:0,moves:[{lotId:horse.id,quantity:1}]}),/not available/);
 assert.ok(!Cmd.mobilization(nh2.state,{recruits:100000},by(nh2.state.sites,NHsite)).lots.some(l=>l.package),"legacy foot muster never draws on a reserve package");
 const slots=g=>sum(s.roster.lots.filter(l=>l.place==="group:"+g.id),l=>l.quantity),site=g=>s.sites.find(d=>d.hex===g.hex&&d.owner===g.owner);
 const pair=s.groups.flatMap(a=>s.groups.filter(b=>b.id>a.id&&b.hex===a.hex&&b.owner===a.owner&&site(a)&&slots(a)+slots(b)>10000&&site(a).capacity-site(a).stock>=a.stock+b.stock).map(b=>[a,b]))[0];
 const big=order(order(base,{kind:"merge",group:pair[1].id,into:pair[0].id}),{kind:"demobilize",group:pair[0].id,site:site(pair[0]).id,package:"pkg-big"});
 assert.ok(counts(big.state,l=>l.package==="pkg-big").personnel+counts(big.state,l=>l.package==="pkg-big").creature>10000);
 rejects(()=>P.recall(month(big),{package:"pkg-big",group:"too-big"}),/slot cap/);
});
t("allied aid: donor authorisation, protected donor reserve, single use, revoked rights hold; delivery is conserved freight",()=>{
 const s=base.state,args={from:"home-01",to:"p02c-84,-6",quantity:1000,evidence:"Bruinen elders approve one shipment",authorization:"aid-test-1"};
 const q=P.aidQuote(base,args);assert.equal(q.canCommit,true,q.issue);const qq=Q.aid(s,{from:args.from,to:args.to,quantity:1000,path:q.order.path,consented:true,reserveDays:30,committedSP:0});assert.equal(q.protectedSP,qq.protectedSP);
 const w=P.aid(base,args).next,x=w.state;assert.equal(by(x.sites,"home-01").stock,by(s.sites,"home-01").stock-1000);assert.equal(by(x.sites,"p02c-84,-6").stock,1000);assert.equal(food(x),food(s));assert.deepEqual(x.food,s.food);
 rejects(()=>E.order(w,q.order),/already used/);
 rejects(()=>E.order(base,{...q.order,consent:{donor:"Native Eriador Men",evidence:"recipient says so"}}),/explicit donor authorisation/);
 assert.equal(P.aidQuote(base,{...args,quantity:q.availableSP+1}).canCommit,false);
 assert.match(P.aidQuote(base,{...args,committedSP:q.availableSP}).issue,/protected stock/);
 const revoked=order(base,{kind:"permission",actor:"Bruinen valley local inhabitants",owner:"Native Eriador Men",transit:false,supply:false,evidence:"test"});
 const r=P.aidQuote(revoked,args);if(!s.relations.some(z=>z.kind==="allied"&&[z.a,z.b].includes("Native Eriador Men")&&[z.a,z.b].includes("Bruinen valley local inhabitants")))assert.equal(r.canCommit,false);
 const save=E.serialize(w);assert.equal(E.serialize(E.resume(save)),save);
});
t("M1 gate fixes: mixed partial recall, direct orders on assigned armies, and aid that would spend live freight obligations are refused",()=>{
 const cs=new Map(nh2.state.roster.cohorts.map(c=>[c.id,c])),foot=nh2.state.roster.lots.find(l=>l.package==="pkg-nh"&&cs.get(l.cohortId).kind==="ordinary"&&["HI","LI","AR","PH","LE","HO"].includes(cs.get(l.cohortId).code.slice(1)));
 rejects(()=>order(nh2,{kind:"remobilize-package",package:"pkg-nh",site:NHsite,group:"x",moves:[{lotId:foot.id,quantity:1}]}),/mixed package recalls whole/);
 const g=by(base.state.groups,NH),op=Cmd.add(base,{kind:"defend",name:"Hold",ids:[NH],target:{type:"hex",id:g.hex},radius:0});
 rejects(()=>order(op,{kind:"demobilize",group:NH,site:NHsite,package:"px"}),/Pause or remove Hold first/);
 let w=root.EVSLogistics.configure(base,{enabled:true});w=root.EVSLogistics.addPolicy(w,{from:"home-01",to:"p02c-84,-6",quantity:by(base.state.sites,"home-01").stock,priority:5});
 const q=P.aidQuote(w,{from:"home-01",to:"p02c-84,-6",quantity:1000,evidence:"consent",authorization:"aid-x"});assert.equal(q.canCommit,false);assert.equal(q.existingCommitmentsSP,by(base.state.sites,"home-01").stock);
 rejects(()=>E.order(w,{...q.order,committedSP:0}),/already owes/);
});
t("a mixed package whose mounts are lost (missing) is held, not recalled as lone riders",()=>{
 // Capture is covered by runs/p03/m1-gate-audit.cjs; here the mounts are adjudicated missing after stand-down.
 const s=base.state,cs=new Map(s.roster.cohorts.map(c=>[c.id,c])),lots=s.roster.lots.filter(l=>l.place==="group:"+NH),horse=lots.find(l=>cs.get(l.cohortId).domain==="creature");
 let w=order(base,{kind:"demobilize",group:NH,site:NHsite,package:"pkg-cap"});w=month(w);
 const tagged=w.state.roster.lots.find(l=>l.package==="pkg-cap"&&cs.get(l.cohortId).domain==="creature");
 w=order(w,{kind:"disposition",moves:[{lotId:tagged.id,quantity:tagged.quantity,to:"missing"}],evidence:"mounts lost"});
 rejects(()=>P.recall(w,{package:"pkg-cap",group:"lonely"}),/mixed package recalls whole/);
 const r=P.reserves(w,"Near Harad").find(x=>x.id==="pkg-cap");assert.equal(r.canRecall,false);assert.match(r.blockers.join(";"),/cannot be recalled whole/);
});
console.log(n+" P03 reserve checks passed");
