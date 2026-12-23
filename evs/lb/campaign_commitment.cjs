"use strict";
const G=require("./troop_grades.cjs");
function buildCampaign(){
 const ok=(v,m)=>{if(!v)throw Error(m)},int=n=>Number.isSafeInteger(n)&&n>=0,clone=x=>JSON.parse(JSON.stringify(x));
 const statuses=["ready","committed","regrouping","wounded","captured","missing","unassessed","disabled","dead"];
 const empty=()=>Object.fromEntries(statuses.map(k=>[k,0]));
 const mounted=c=>["HC","LC","CA"].includes(c.slice(1));
 const nominal=(code,M)=>M*(mounted(code)?{V:125,A:250,L:500}:{V:250,A:500,L:1000})[code[0]];
 function create(source,{day=0,assumption}={}){
  ok(int(day)&&typeof assumption==="string"&&assumption.trim(),"explicit baseline readiness assumption required");
  let stocks=[];for(let f of source.factions)for(let g of Object.values(f.sourceGroups)){
   ok(Object.values(g.quality).reduce((n,x)=>n+x,0)===g.quantity,"quality partition mismatch");
   for(let [q,n] of Object.entries(g.quality)){ok(int(n)&&["V","A","L"].includes(q)&&["HI","LI","AR","HO","PH","LE","HC","LC","CA"].includes(g.role),"unsupported ordinary profile");if(n)stocks.push({id:JSON.stringify([f.faction,g.id,q+g.role]),faction:f.faction,profile:g.id,code:G.code(source,g.id,q,g.role),input:n,counts:{...empty(),ready:n},sourceRows:g.sourceRows,sourceScope:"source rows pooled before quality partition; no row-level quality inference"})}
  }
  ok(stocks.reduce((n,r)=>n+r.input,0)===source.auditSum.ordinaryPeople,"ordinary establishment mismatch");
  let s={schema:"EVS campaign commitment research v1",day,assumption,stocks,battles:[],events:[],excluded:{...source.auditSum,ordinaryPeople:0},notes:["Ready is an explicit scenario baseline, not proof of historical mobilisation or fit mounts.","Only conventional personnel tracked; native special packages, named heroes, mounts, engines and independent creatures remain outside this ledger.","No location or allegiance inferred from faction name."]};validate(s);return s
 }
 function validate(s){
  ok(int(s.day)&&new Set(s.stocks.map(r=>r.id)).size===s.stocks.length&&new Set(s.battles.map(b=>b.id)).size===s.battles.length,"invalid state identity");
  let reserved=new Map();for(let b of s.battles.filter(b=>b.status==="reserved"))for(let r of b.commitments)reserved.set(r.stockId,(reserved.get(r.stockId)??0)+r.quantity);
  for(let r of s.stocks){ok(int(r.input)&&statuses.every(k=>int(r.counts[k]))&&statuses.reduce((n,k)=>n+r.counts[k],0)===r.input,"nonconserved stock");ok(r.counts.committed===(reserved.get(r.id)??0),"commitment balance mismatch")}
  ok(new Set(s.events.map(e=>e.id)).size===s.events.length,"duplicate event");return true
 }
 function reserve(s,req){
  validate(s);ok(typeof req.id==="string"&&req.id&&!s.battles.some(b=>b.id===req.id)&&int(req.day)&&req.day>=s.day&&typeof req.location==="string"&&req.location.trim()&&typeof req.reason==="string"&&req.reason.trim(),"invalid battle identity or provenance");
  ok(Array.isArray(req.commitments)&&req.commitments.length&&new Set(req.commitments.map(r=>r.stockId)).size===req.commitments.length,"duplicate or missing commitments");
  let t=clone(s),index=new Map(t.stocks.map(r=>[r.id,r]));
  for(let r of req.commitments){let x=index.get(r.stockId);ok(x&&int(r.quantity)&&r.quantity>0&&r.quantity<=x.counts.ready&&[0,1].includes(r.side),"invalid or unavailable commitment");ok(!mounted(x.code)||r.mountReadinessConfirmed===true,"mounted stock requires explicit mount readiness");x.counts.ready-=r.quantity;x.counts.committed+=r.quantity}
  ok([0,1].every(side=>req.commitments.some(r=>r.side===side)),"both sides required");
  t.day=req.day;t.battles.push({id:req.id,day:req.day,location:req.location,reason:req.reason,status:"reserved",commitments:clone(req.commitments)});validate(t);return t
 }
 function allocate(s,id,{M,rounding="strict",maxDistortion=.2}={}){
  validate(s);let b=s.battles.find(b=>b.id===id);ok(b?.status==="reserved"&&Number.isFinite(M)&&M>=1&&["strict","nearest"].includes(rounding)&&Number.isFinite(maxDistortion)&&maxDistortion>=0&&maxDistortion<1,"invalid allocation parameters");
  let units=[],membership={},reserves=[],audit=[];let ix=new Map(s.stocks.map(r=>[r.id,r]));
  for(let side of [0,1]){
   let groups=new Map();for(let c of b.commitments.filter(r=>r.side===side)){let r=ix.get(c.stockId);let list=groups.get(r.code)??[];list.push({stockId:r.id,faction:r.faction,profile:r.profile,left:c.quantity});groups.set(r.code,list)}
   for(let [code,rows] of groups){let n=rows.reduce((n,r)=>n+r.left,0),cap=nominal(code,M);ok(Number.isSafeInteger(cap)&&cap>0,"noninteger nominal capacity");
    let k=Math.floor(n/cap),nearest=Math.round(n/cap),rounded=rounding==="nearest"&&nearest>0&&Math.abs(n/nearest/cap-1)<=maxDistortion;
    if(rounded)k=nearest;
    for(let i=0;i<k;i++){let qty=rounded?Math.floor(n/k)+(i<n%k?1:0):cap,remaining=qty,members=[];
     for(let r of rows){let x=Math.min(remaining,r.left);if(x)members.push({stockId:r.stockId,faction:r.faction,profile:r.profile,quantity:x});r.left-=x;remaining-=x;if(!remaining)break}
     ok(remaining===0,"packet overdraw");let uid=side+":"+code+":"+(i+1);units.push({id:uid,code,side,zone:null,facing:null});membership[uid]={code,capacity:qty,members,nominal:cap,ratio:qty/cap};
    }
    for(let r of rows.filter(r=>r.left))reserves.push({side,code,stockId:r.stockId,faction:r.faction,profile:r.profile,quantity:r.left});
    audit.push({side,code,committed:n,allocated:rows.reduce((a,r)=>a,0)+units.filter(u=>u.side===side&&u.code===code).reduce((a,u)=>a+membership[u.id].capacity,0),unrepresented:rows.reduce((a,r)=>a+r.left,0),nominal:cap,rounded});
   }
  }
  let by=new Map();for(let r of [...Object.values(membership).flatMap(c=>c.members),...reserves])by.set(r.stockId,(by.get(r.stockId)??0)+r.quantity);
  ok(b.commitments.every(r=>by.get(r.stockId)===r.quantity),"allocation not conserved");
  let sides=[0,1].map(side=>({side,units:units.filter(u=>u.side===side).length,weighted:units.filter(u=>u.side===side).reduce((n,u)=>n+(u.code[0]==="L"?.5:1),0),FV:units.filter(u=>u.side===side).reduce((n,u)=>n+({L:2,A:3,V:4})[u.code[0]],0)}));
  return {battleId:id,M,extrapolated:M>8,rounding,maxDistortion,units,membership,reserves,audit,sides,eligible:sides.every(r=>r.weighted>=3),notes:["Counter rounding per troop class, not globally optimized. Compatible allied personnel may share a counter; faction provenance retained.","Unrepresented committed troops are not deployed automatically or classified as casualties.","Mounted personnel require confirmed mounts at commitment; no animal ledger yet."]};
 }
 function settle(s,{battleId,eventId,day,reason,reports}){
  validate(s);let b=s.battles.find(b=>b.id===battleId);ok(b?.status==="reserved"&&typeof eventId==="string"&&eventId&&!s.events.some(e=>e.id===eventId)&&int(day)&&day>=s.day&&typeof reason==="string"&&reason.trim(),"invalid settlement");
  ok(Array.isArray(reports)&&reports.length===b.commitments.length&&new Set(reports.map(r=>r.stockId)).size===reports.length,"one report per stock required");
  let t=clone(s),ix=new Map(t.stocks.map(r=>[r.id,r]));
  for(let c of b.commitments){let r=reports.find(r=>r.stockId===c.stockId);ok(r&&r.counts&&Object.entries(r.counts).every(([k,n])=>statuses.includes(k)&&k!=="committed"&&k!=="unassessed"&&int(n)),"invalid report");let total=Object.values(r.counts).reduce((n,v)=>n+v,0);ok(total<=c.quantity,"report overdraw");let x=ix.get(c.stockId);x.counts.committed-=c.quantity;for(let [k,n] of Object.entries(r.counts))x.counts[k]+=n;x.counts.unassessed+=c.quantity-total}
  t.battles.find(b=>b.id===battleId).status="settled";t.day=day;t.events.push({id:eventId,kind:"settlement",battleId,day,reason,reports:clone(reports)});validate(t);return t
 }
 function transfer(s,{eventId,day,reason,moves}){
  validate(s);ok(typeof eventId==="string"&&eventId&&!s.events.some(e=>e.id===eventId)&&int(day)&&day>=s.day&&typeof reason==="string"&&reason.trim()&&Array.isArray(moves)&&moves.length,"invalid transfer event");
  let allowed={ready:["regrouping","wounded","captured","missing","disabled","dead"],regrouping:["ready","wounded","captured","missing","disabled","dead"],wounded:["regrouping","disabled","dead"],captured:["regrouping","wounded","disabled","dead"],missing:["regrouping","wounded","captured","disabled","dead"],unassessed:["ready","regrouping","wounded","captured","missing","disabled","dead"],disabled:["dead"],dead:[]};
  let t=clone(s),ix=new Map(t.stocks.map(r=>[r.id,r])),debits=new Map();for(let m of moves){let r=ix.get(m.stockId);ok(r&&allowed[m.from]?.includes(m.to)&&int(m.quantity)&&m.quantity>0,"invalid status transfer");let key=JSON.stringify([m.stockId,m.from]);debits.set(key,(debits.get(key)??0)+m.quantity);ok(debits.get(key)<=r.counts[m.from],"transfer overdraw")}
  for(let m of moves){let r=ix.get(m.stockId);r.counts[m.from]-=m.quantity;r.counts[m.to]+=m.quantity}t.day=day;t.events.push({id:eventId,kind:"transfer",day,reason,moves:clone(moves)});validate(t);return t
 }
 return {create,validate,reserve,allocate,settle,transfer,nominal,statuses}
}
module.exports=buildCampaign();
