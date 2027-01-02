"use strict";
// P03 read-only economic quotations. No new strategic orders, no authoritative
// reserve state, no gameplay policy activated here. Caller must revalidate at commit.
const S=require("./strategic_campaign.cjs");
const ok=(v,m)=>{if(!v)throw Error(m)},nat=n=>Number.isSafeInteger(n)&&n>=0,pos=n=>nat(n)&&n>0,sum=(xs,f)=>xs.reduce((n,x)=>n+f(x),0),by=(xs,id)=>xs.find(x=>x.id===id);
const unavailable=["inactive","dead","destroyed","missing","unassessed"];
const foot=c=>c.domain==="personnel"&&c.kind==="ordinary"&&!c.roleStockId&&["HI","LI","AR","PH","LE","HO"].includes(c.code?.slice(1));
function index(s){
 const cs=new Map(s.roster.cohorts.map(c=>[c.id,c])),ls=new Map(s.roster.lots.map(l=>[l.id,l]));
 const at=p=>s.roster.lots.filter(l=>l.place===p);
 const cost=(l,q=l.quantity)=>q*({personnel:s.rules.personFood,creature:s.rules.creatureFood,hardware:s.rules.hardwareFood}[cs.get(l.cohortId).domain]??0);
 const daily=ls=>sum(ls.filter(l=>!unavailable.includes(l.status)),l=>cost(l));
 const rel=(a,b)=>a===b?"allied":s.relations.find(r=>r.a===a&&r.b===b||r.a===b&&r.b===a)?.kind??"neutral";
 const clear=d=>d&&by(s.hexes,d.hex)?.owner===d.owner&&!S.contacts(s).some(c=>c.hex===d.hex)&&!s.sieges.some(z=>z.site===d.id&&z.status==="active")&&!s.groups.some(g=>g.hex===d.hex&&rel(g.owner,d.owner)==="hostile"&&S.present(s,g))&&!s.engagements.some(e=>e.status==="reserved"&&e.hex===d.hex);
 return {cs,ls,at,cost,daily,rel,clear};
}
function select(z,moves,place,owner,status){
 ok(Array.isArray(moves)&&moves.length&&new Set(moves.map(m=>m.lotId)).size===moves.length,"Select unique explicit physical lots");
 return moves.map(m=>{const l=z.ls.get(m.lotId),c=l&&z.cs.get(l.cohortId);ok(l&&l.place===place&&l.owner===owner&&l.custodian===owner&&l.status===status&&pos(m.quantity)&&m.quantity<=l.quantity,"lot unavailable, wrong owner/location or status");ok(!c.conditional&&c.domain!=="nonfield"&&c.kind!=="administrative","conditional/administrative/nonfield stock not authorized");return {lot:l,cohort:c,quantity:m.quantity}});
}
function metrics(z,rows){
 return {personnel:sum(rows.filter(r=>r.cohort.domain==="personnel"),r=>r.quantity),creatures:sum(rows.filter(r=>r.cohort.domain==="creature"),r=>r.quantity),hardware:sum(rows.filter(r=>r.cohort.domain==="hardware"),r=>r.quantity),slots:sum(rows,r=>r.quantity),dailySP:sum(rows,r=>z.cost(r.lot,r.quantity))};
}
// Quote full package or partial ordinary-foot selection only. Complex partial
// packages require a validated pairing manifest; do not guess matched mounts.
function demobilization(s,{group,site,moves=null,returnSP=null}){
 S.validate(s);ok(s.phase==="orders","orders phase required");const z=index(s),g=by(s.groups,group),d=by(s.sites,site);
 ok(g&&z.clear(d)&&g.hex===d.hex&&g.owner===d.owner,"secure own co-located depot required");
 ok(!s.engagements.some(e=>e.status==="reserved"&&e.groups.includes(group)),"battle reserved");
 ok(s.turn>=(s.genesis.releaseTurn?.[g.owner]??0),"faction not released");
 const all=z.at("group:"+group),chosen=select(z,moves??all.map(l=>({lotId:l.id,quantity:l.quantity})),"group:"+group,g.owner,"ready"),m=metrics(z,chosen);
 ok(!s.roster.plans.some(p=>p.status==="pending"&&chosen.some(r=>r.lot.id===p.lotId)),"pending recovery");
 const full=all.every(l=>chosen.some(r=>r.lot.id===l.id&&r.quantity===l.quantity));
 ok(full||chosen.every(r=>foot(r.cohort))&&all.every(l=>z.cs.get(l.cohortId).domain==="personnel"),"partial mixed/mounted/crew package needs verified pairing");
 const readyRemaining=all.filter(l=>l.status==="ready").reduce((n,l)=>n+l.quantity-(chosen.find(r=>r.lot.id===l.id)?.quantity??0),0);
 ok(full||readyRemaining>0,"partial selection empties ready formation");
 const remainingDaily=S.demand(s,g)-m.dailySP;
 // Existing P02F carry formula, not an additional food grant. A partial
 // proposal preserves the remaining formation's protected capacity.
 const remainingCapacity=full?0:Math.min(g.capacity,remainingDaily*2*s.rules.monthDays);
 const minimumReturn=Math.max(0,g.stock-remainingCapacity),room=d.capacity-d.stock,amount=returnSP??minimumReturn;
 ok(nat(amount)&&amount>=minimumReturn&&amount<=g.stock,"invalid returned provisions; partial formation capacity must remain legal");
 const remainingStock=g.stock-amount;
 const blockers=[];
 if(amount>room)blockers.push("storage");
 if(g.marchDays||g.spent||g.shortage)blockers.push("calendar: settle current month before status transition");
 if(!full&&remainingStock<remainingDaily*Math.max(0,s.rules.monthDays-g.marchDays))blockers.push("remaining formation ration protection");
 return {authority:"PROPOSAL_ONLY",group,site,full,moves:chosen.map(r=>({lotId:r.lot.id,quantity:r.quantity})),...m,returnSP:amount,siteRoomSP:room,remainingStockSP:remainingStock,remainingCapacitySP:remainingCapacity,monthlyAllInactiveReliefSP:m.dailySP*s.rules.monthDays,monthlyReliefIfAnimalsRemainMilitarySP:(m.dailySP-m.creatures*s.rules.creatureFood)*s.rules.monthDays,blockers,secure:true};
}
// Quote the existing inactive lots without activating any. A caller may not
// treat a proposed demobilization quote as an available inactive lot.
function remobilization(s,{site,moves}){
 S.validate(s);const z=index(s),d=by(s.sites,site);ok(s.phase==="orders"&&z.clear(d),"secure own depot in orders phase required");
 ok(s.turn>=(s.genesis.releaseTurn?.[d.owner]??0),"faction not released");
 const rows=select(z,moves,"site:"+site,d.owner,"inactive"),m=metrics(z,rows),cap=s.genesis.p02e?.slotCap??null,startingSP=m.dailySP*2*s.rules.monthDays;
 const blockers=[];
 if(cap!==null&&m.slots>cap)blockers.push("formation slot cap");
 if(m.slots>d.recruitCap-d.recruited)blockers.push("existing recruitment cap");
 if(startingSP>d.stock)blockers.push("carried provisions");
 if(!rows.every(r=>foot(r.cohort)))blockers.push("existing automatic planner only supports ordinary foot; verified package admission required");
 return {authority:"QUOTE_ONLY",site,...m,startingSP,availableSP:d.stock,legacyRemainingRecruitCap:d.recruitCap-d.recruited,slotCap:cap,blockers};
}
// Exact read-only donor quote. Explicit caller authorization, existing month
// horizon and declared competing commitments; no unconverted future credits.
// Claude must supply live pending berth/freight commitments from the planner.
function aid(s,{from,to,quantity,path,consented,reserveDays,committedSP}){
 S.validate(s);const z=index(s),a=by(s.sites,from),b=by(s.sites,to);
 ok(a&&b&&a.owner!==b.owner&&z.clear(a)&&z.clear(b),"distinct secure foreign donor and recipient required");
 ok(consented===true,"explicit donor consent required");
 ok(pos(quantity)&&nat(committedSP)&&nat(reserveDays)&&reserveDays>=s.rules.monthDays,"explicit competing commitments and existing reserve horizon required");
 const ownSite=z.daily(z.at("site:"+a.id))*reserveDays;
 const localGroups=sum(s.groups.filter(g=>g.hex===a.hex&&z.rel(g.owner,a.owner)==="allied"),g=>Math.max(0,S.demand(s,g)*Math.max(0,reserveDays-g.marchDays)-g.stock));
 const protectedSP=ownSite+localGroups+committedSP,availableSP=Math.max(0,a.stock-protectedSP),room=b.capacity-b.stock;
 const blockers=[];
 if(quantity>availableSP)blockers.push("donor protected stock");
 if(quantity>room)blockers.push("recipient storage");
 const event={kind:"freight",from,to,quantity,path,reason:"Explicit donor provisioning preview",id:"p03-aid-preview",turn:s.turn};
 // Validate legal route, existing rights/range/edge usage, actual storage,
 // stock and journal rules using the existing physical engine in a sandbox.
 let physical=null;try{physical=S.applyResourceBatch(s,[event])}catch(e){blockers.push(e.message)}
 return {authority:"QUOTE_ONLY",from,to,donor:a.owner,recipient:b.owner,quantity,protectedSP,availableSP,recipientRoomSP:room,blockers,physicalValid:!!physical,physicalAfter:physical?{donorStock:by(physical.sites,from).stock,recipientStock:by(physical.sites,to).stock}:null};
}
module.exports={demobilization,remobilization,aid};
