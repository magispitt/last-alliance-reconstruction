"use strict";
const H=require("../common.cjs"), F=require("../fixtures.cjs");
const {assert,E,P,C,S,R,ledger,refs,order,relation,permission,group,lots,cohort,replay,conserved,sum}=H;
const {tiny,splitFoot}=F;
const hex="1,0", A="Eregion", M="Mordor", N="Dunlending ancestors";
const recorded=w=>!!P.brief(w,hex,{system:"SBG"}).encounter?.recorded;
const rule=w=>P.settleEncounter(w,hex,{override:{id:"pitched-battle",system:"SBG"},reason:"Disposable gate ruling"}).next;
const context=w=>P.encounter(w,hex).context;
const move=(w,g,to)=>order(w,{kind:"march",group:g,path:[to]});
let passed=0,failed=0;
function check(name,fn){try{console.log("PASS",name,JSON.stringify(fn()));passed++}catch(e){failed++;console.error("FAIL",name,e.stack)}}
check("B3 transient arrival, retreat, split/merge and disband/reform cannot revive ruling; new ruling works",()=>{
 let w=permission(tiny({third:true,variant:2}),N,M);w=rule(move(w,"a-army",hex));
 const before=context(w);assert(recorded(w));
 w=move(w,"0-third",hex);assert(!recorded(w));
 w=order(w,{kind:"retreat",group:"0-third",to:"1,-1"});
 w=splitFoot(w,"0-third","child",8);w=order(w,{kind:"merge",group:"child",into:"0-third"});
 const g=group(w,"0-third");w=order(w,{kind:"disband",group:"0-third",site:"n"});
 w=order(w,{kind:"form",site:"n",group:"0-third",capacity:g.capacity,stock:g.stock,moves:w.state.roster.lots.filter(l=>l.place==="site:n"&&l.status==="ready").map(l=>({lotId:l.id,quantity:l.quantity}))});
 assert.equal(context(w),before);assert(!recorded(w));replay(w);conserved(w);
 w=rule(w);assert(recorded(w));replay(w);
 return {restoredContext:before,freshRuling:true}
});
check("B3 diplomatic negotiation changes and restores a relation; ruling must not revive",()=>{
 let w=permission(tiny({third:true,variant:2}),N,M);
 w=move(w,"0-third",hex);w=move(w,"a-army",hex);w=relation(relation(w,N,A,"hostile"),N,M,"hostile");
 w=rule(w);assert(recorded(w));const before=context(w);
 const Dip=E.module("./diplomacy.cjs");
 function negotiate(a,b,request,opponent){
  const e={kind:"diplomacy",action:"negotiate",a,b,request,method:"direct",direct:"agreement",dice:null,coercion:false,circumstances:[],acceptCounteroffer:false,terms:"Disposable referee terms",level:0,expires:null,evidence:"Disposable gate fixture",...(opponent?{opponent}:{})};
  return order(w,{...e,result:Dip.preview(w.state,e)});
 }
 w=negotiate(N,A,"truce");assert.notEqual(context(w),before);assert(!recorded(w));
 w=negotiate(M,N,"join-war",A);assert.equal(context(w),before);replay(w);conserved(w);
 const b=P.brief(w,hex,{system:"SBG"});assert(!b.encounter?.recorded&&!b.request,"stale three-way ruling revived by negotiated truce then join-war; automatic request="+!!b.request);
 return {restoredContext:before}
});
check("B4 strict personnel per source, empty designation held, paired and draught companions by source",()=>{
 // Isolated legal setup using actual ledger stocks. No campaign-economic changes.
 const f="Khand",enemy="Eregion",hexes=[{id:"0,0",q:0,r:0,terrain:"open",owner:enemy},{id:"1,0",q:1,r:0,terrain:"open",owner:f}],sites=[{id:"west",hex:"0,0",owner:enemy,stock:100000,capacity:100000,production:0,recruitCap:1000,fort:0},{id:"east",hex:"1,0",owner:f,stock:100000,capacity:100000,production:0,recruitCap:1000,fort:0}];
 let x=C.create(S.create(ledger,{assumption:"Disposable package gate only",factions:[f,enemy],roster:{baseline:"inactive",day:0,assumption:"Disposable real source stocks"},hexes,sites,relations:[{a:f,b:enemy,kind:"hostile"}]}));
 const cs=x.state.roster.cohorts,choose=fn=>{const c=cs.find(fn);assert(c);return c},elf=choose(c=>c.faction===enemy&&c.kind==="ordinary"&&!c.roleStockId&&c.code?.slice(1)==="HI"),horse=choose(c=>c.faction===f&&c.kind==="ordinary"&&!c.roleStockId&&["HC","LC","CA"].includes(c.code?.slice(1))),mount=choose(c=>c.faction===f&&c.kind==="pairedMount"&&c.profile===horse.profile),char=choose(c=>c.faction===f&&c.kind==="chariot"&&c.profile==="chariot"),crew=choose(c=>c.faction===f&&c.kind==="crew"&&c.profile===char.profile&&c.sourceRow===char.sourceRow);
 const put=(site,rows)=>{for(const [c,n] of rows){const l=x.state.roster.lots.find(l=>l.cohortId===c.id&&!l.place&&l.quantity>=n);assert(l,"available "+c.kind);x=order(x,{kind:"deploy",site,moves:[{lotId:l.id,quantity:n}],evidence:"Disposable physical fixture"});const ll=x.state.roster.lots.find(l=>l.cohortId===c.id&&l.place==="site:"+site);if(ll.status==="inactive")x=order(x,{kind:"recruit",site,moves:[{lotId:ll.id,quantity:n}],evidence:"Disposable physical fixture"})}};
 put("west",[[elf,8]]);put("east",[[horse,8],[mount,8],[char,1],[crew,2]]);
 x=order(x,{kind:"draft",site:"east",stockId:"draft:gate",faction:f,quantity:2,evidence:"Disposable explicit external team, not a P02 opening acquisition"});
 const dlot=x.state.roster.lots.find(l=>l.place==="site:east"&&cohort(x,l).kind==="draft");x=order(x,{kind:"recruit",site:"east",moves:[{lotId:dlot.id,quantity:2}],evidence:"Explicit ready draught team"});
 for(const [id,g] of [["west","elf"],["east","khand"]])x=order(x,{kind:"form",site:id,group:g,capacity:6000,stock:6000,moves:x.state.roster.lots.filter(l=>l.place==="site:"+id&&l.status==="ready").map(l=>({lotId:l.id,quantity:l.quantity}))});
 x=order(x,{kind:"seal"});x=H.train(x);x=order(x,{kind:"march",group:"elf",path:["1,0"]});
 const sel=(g,c)=>lots(x,g).find(l=>cohort(x,l).id===c.id),draft=lots(x,"khand").find(l=>cohort(x,l).kind==="draft");assert(draft);
 const picks=[{side:0,lotId:sel("elf",elf).id,quantity:8},{side:1,lotId:sel("khand",horse).id,quantity:8}],pkg={id:"chariot",primary:{side:1,lotId:sel("khand",char).id,quantity:1},crewParts:[{lotId:sel("khand",crew).id,quantity:2}],draft:{lotId:draft.id,quantity:2},horsesPerVehicle:2,evidence:"Referee confirmed ready chariot, crew and its two draught animals"};
 const q=C.tabletopRequest(x,ledger,"SBG","package-boundary","1,0",picks,[pkg],true);
 const rq=q.request, reserve=lotPicks=>C.battleOrder(x,ledger,refs,{...rq,lotPicks},q.groups,q.componentGroups,pkg.evidence);
 const implicit=rq.lotPicks.filter(p=>p.lotId!==draft.id);assert.equal(implicit.length,rq.lotPicks.length-1);
 const res=reserve(implicit),al=res.trial.state.roster.battles.at(-1).allocations;
 assert.equal(sum(res.manifest.components.filter(c=>c.domain==="creature"),c=>c.quantity),10);
 assert.equal(sum(res.manifest.components.filter(c=>c.domain==="hardware"),c=>c.quantity),1);
 assert.equal(sum(al.flatMap(a=>a.sources).filter(s=>s.lotId===draft.id),s=>s.quantity),2);
 assert.throws(()=>reserve(implicit.filter(p=>p.lotId!==picks[1].lotId)),/no designated lots/);
 assert.throws(()=>reserve([]),/no designated lots/);
 replay(res.trial);conserved(res.trial);return {creatures:10,hardware:1,implicitDraft:2};
});
console.log(JSON.stringify({passed,failed}));process.exitCode=failed?1:0;
