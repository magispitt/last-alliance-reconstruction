"use strict";
// Turns a campaign meeting into a full Lost Battles scenario: battlefield terrain, camps, surprise, fatigue, weather,
// who moves first, generals, and the heroes, creatures, beasts, chariots and engines present. The native rules decide
// what each of these does. Where they stand on the board, and which campaign facts trigger them, are gameplay choices,
// not historical claims; the heroes, creatures and engines follow the provisional v50a adaptation.
const T=require("./evs_tactical_manifest.cjs"),R=require("./native_troop_ratio.cjs"),C=require("./native_core.cjs");
const WEATHER=Object.freeze({dry:{},overcast:{overcast:true},wet:{wet:true},dust:{dust:true}});
const sum=(a,f)=>a.reduce((n,x)=>n+f(x),0);
// A small repeatable stream of numbers, so that the same meeting always has the same battlefield.
function stream(text){let h=2166136261;for(const c of String(text))h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return n=>{h=(Math.imul(h,1664525)+1013904223)>>>0;return Math.floor(h/4294967296*n)}}
// Side 0 deploys on row 0 and fights towards row 3; side 1 the reverse. front(0,c) and front(1,c) mirror each other.
const front=(side,col)=>side===0?5+col:10+4-col,rear=side=>side===0?2:17,column=c=>[c,c+5,c+10,c+15];
// ground: {terrain, water:"river"|"stream"|null, coast:boolean}; defender: 0, 1 or null; camps: per side null, "camp" or "fortifiedCamp".
function battlefield({ground={},defender=null,camps=[null,null],seed="field"}={}){
 const r=stream(seed),map={},text=[],flank=r(2)*4,inner=1+2*r(2),put=(zs,tag)=>{for(const z of zs)map[z]=[tag]};
 switch(ground.terrain){
 case "hills":if(defender!==null){put([front(defender,2),front(defender,inner)],"hill");text.push({kind:"hill",side:defender})}else{put([front(0,inner),front(1,inner)],"hill");text.push({kind:"hill",side:null})}break;
 case "mountain":put([...column(0),...column(4)],"impassable");if(defender!==null)put([front(defender,inner)],"hill");text.push({kind:"pass",side:defender});break;
 case "forest":put([5,9,10,14,front(0,inner),front(1,inner)],"woods");text.push({kind:"woods",side:null});break;
 case "wetland":put([...column(flank),front(0,inner),front(1,inner)],"marsh");text.push({kind:"marsh",side:null});break;
 }
 // Defenders put running water in front of them: the attackers form up in it. With no defender it covers one flank.
 if(ground.water&&ground.terrain!=="mountain"){const w=ground.water;if(defender!==null)put([0,1,2,3,4].map(c=>front(1-defender,c)),w);else put(column(4-flank),w);text.push({kind:w,side:defender})}
 if(ground.coast&&ground.terrain!=="mountain"){const c=ground.terrain==="wetland"||ground.water&&defender===null?null:flank;if(c!==null){put(column(c),"shoreline");text.push({kind:"shoreline",side:null})}}
 for(const side of [0,1])if(camps[side]){map[rear(side)]=[camps[side]];text.push({kind:camps[side],side})}
 return {terrain:map,text};
}
const GRADE={V:4,A:2,L:0};
// assets: [{side, stockId, quantity, name?, draft?}] ready beside the troops. membership tells whose soldiers a counter holds.
// Returns the special request the canonical adapter checks and what stays out, with the reason.
function specials({ledger,M,units,membership={},assets=[]}){
 const rows=new Map(T.catalog(ledger).map(r=>[r.id,r])),pool=assets.map(a=>({...a,left:a.quantity,row:rows.get(a.stockId)??null})),out={units:[],generals:[],commitments:new Map(),allocations:[],draftTeams:{},skipped:[],roles:[]};
 const homes=u=>new Set((membership[u.id]?.members??[]).map(m=>m.faction)),hosted=new Map(),guards=new Set();
 const evidence="Ready with the armies in this meeting";
 const commit=(side,a,n)=>{a.left-=n;const c=out.commitments.get(a.stockId);if(c)c.quantity+=n;else out.commitments.set(a.stockId,{stockId:a.stockId,quantity:n,side,locationEvidence:evidence,mobilizationConfirmed:true});return {stockId:a.stockId,quantity:n}};
 const skip=(a,n,reason)=>{if(n>0)out.skipped.push({side:a.side,stockId:a.stockId,name:a.name??a.row?.label??a.stockId,quantity:n,reason})};
 const role=(x)=>out.roles.push(x);
 for(const side of [0,1]){
  const mine=pool.filter(a=>a.side===side),own=units.filter(u=>u.side===side),kind=k=>mine.filter(a=>a.row?.kind===k&&a.left>0);let serial=0;const id=k=>side+"-"+k+"-"+(++serial);
  // The best counter to stand beside: the same people first, then the better troops, spread out before doubling up.
  const host=(faction,fits,busy=hosted)=>own.filter(fits).map(u=>({u,score:(faction&&homes(u).has(faction)?8:0)+GRADE[u.code[0]]+(C.type(u)==="HI"?1:0)-6*(busy===guards?(guards.has(u.id)?99:0):hosted.get(u.id)??0)})).sort((a,b)=>b.score-a.score||a.u.id.localeCompare(b.u.id))[0]?.u??null;
  const stand=u=>hosted.set(u.id,(hosted.get(u.id)??0)+1),foot=u=>C.type(u)==="HI",any=()=>true;
  // Up to two generals (the rule), the ablest first. Other heroes fight beside a counter.
  const heroes=kind("hero"),able=heroes.filter(a=>a.row.generalCode).sort((a,b)=>C.generalValue({code:b.row.generalCode})-C.generalValue({code:a.row.generalCode})||a.stockId.localeCompare(b.stockId));
  for(const a of able.slice(0,2)){
   const code=a.row.generalCode,g=id("general"),leader=code[1]==="L",guard=leader?host(a.row.faction,u=>C.moveAllowance(u)===2||foot(u),guards):null;if(leader&&!guard){skip(a,1,"no formed troops for a guard");continue}
   const by=guard??host(a.row.faction,foot)??host(a.row.faction,any);if(!by)continue;if(guard)guards.add(guard.id);stand(by);
   out.generals.push({id:g,side,code,zone:null,...(guard?{guardId:guard.id}:{})});
   out.allocations.push({id:id("command"),side,mode:"general",target:g,parts:[commit(side,a,1)],...(a.row.magic?{magicHost:by.id}:{heroicHost:by.id})});role({side,kind:"general",id:g,code,name:a.name??a.row.label,host:by.id,guard:guard?.id??null,magic:!!a.row.magic});
  }
  for(const a of heroes)while(a.left>0){const by=host(a.row.faction,any);if(!by)break;stand(by);const x=id("hero");out.allocations.push({id:x,side,mode:"support",target:by.id,parts:[commit(side,a,1)]});role({side,kind:"hero",id:x,name:a.name??a.row.label,host:by.id,magic:!!a.row.magic})}
  // Draw n from the lots of one kind; crews come from the pool that serves each engine or beast.
  const draw=(list,n)=>{const parts=[];for(const a of list){const q=Math.min(n,a.left);if(q>0){parts.push([a,q]);n-=q}if(!n)break}return n?null:parts};
  const crewFor=parts=>{const need=new Map();for(const [a,q] of parts){const k=JSON.stringify([a.row.faction,a.row.kind==="mumak"?"mumcrew":a.row.sourceRow]);need.set(k,(need.get(k)??0)+q*a.row.crewPer)}
   const got=[];for(const [k,n] of need){const [f,s]=JSON.parse(k),p=draw(kind("crew").filter(c=>c.row.faction===f&&(s==="mumcrew"?c.row.profile==="mumcrew":c.row.sourceRow===s)),n);if(!p)return null;got.push(...p)}return got};
  const put=ps=>{const by=new Map();for(const [a,q] of ps){const p=commit(side,a,q),old=by.get(p.stockId);if(old)old.quantity+=q;else by.set(p.stockId,p)}return [...by.values()]};
  // A counter of its own when there are enough of them for this battle's scale.
  function counters(k,code,nominal,most,extra=()=>({})){
   const list=kind(k);let n=Math.floor(nominal*.8+1e-9)>0?Math.min(most,Math.round(sum(list,a=>a.left)/nominal)):0;const total=Math.min(sum(list,a=>a.left),Math.floor(n*nominal*1.2+1e-9));if(n<1||total/n<nominal*.8-1e-9)return 0;
   for(let i=0;i<n;i++){const q=Math.floor(total/n)+(i<total%n?1:0),parts=draw(kind(k),q),more=parts&&extra(parts,q);if(!parts||!more)return i;const u=side+":"+k+":"+(i+1),x=id(k);
    out.units.push({id:u,code,side,zone:null,facing:null});out.allocations.push({id:x,side,mode:"counter",target:u,parts:put(parts),...more.fields?.(x)});role({side,kind:k,id:x,unit:u,quantity:q,name:parts[0][0].name??parts[0][0].row.label})}
   return n;
  }
  // Too few for a counter: they help the counter they stand with, up to four times in a battle.
  function support(k,list,per,fits,most,extra=()=>({})){
   const q=sum(list,a=>a.left),charges=per===null?q:Math.floor(4*q/(per*M));if(charges<1)return;const hosts=own.filter(fits).length,n=Math.min(most,hosts,Math.ceil(charges/4),q);if(!n)return;
   for(let i=0;i<n;i++){const amount=Math.floor(q/n)+(i<q%n?1:0),parts=draw(list.filter(a=>a.left>0),amount),more=parts&&extra(parts,amount);if(!parts||!more)return;const by=host(parts[0][0].row.faction,fits),x=id(k);stand(by);
    out.allocations.push({id:x,side,mode:"support",target:by.id,parts:put(parts),...more.fields?.(x)});role({side,kind:k,id:x,quantity:amount,host:by.id,name:parts[0][0].name??parts[0][0].row.label})}
  }
  const engine=trolls=>(parts,q)=>{const crew=crewFor(parts),t=trolls?draw(kind("giant").filter(a=>a.row.profile==="troll"),q):[];if(!crew||!t)return null;return {fields:()=>({crewParts:put(crew),crewConfirmed:sum(crew,x=>x[1]),crewEvidence:evidence,...(trolls?{trollParts:put(t)}:{})})}};
  // Catapults first, because each needs a troll of its own.
  support("artillery",kind("artillery").filter(a=>a.row.requiresTroll),T.effects.artillery.perM,foot,2,engine(true));
  support("artillery",kind("artillery").filter(a=>!a.row.requiresTroll),T.effects.artillery.perM,foot,3,engine(false));
  counters("mumak","IEL",R.ratio("IEL",M,{allowExtrapolation:true,escorted:false}).elephants,6,parts=>{const crew=crewFor(parts);return crew&&{fields:()=>({crewParts:put(crew),crewConfirmed:sum(crew,x=>x[1]),crewEvidence:evidence})}});
  counters("chariot","ACH",R.ratio("ACH",M,{allowExtrapolation:true,horsesPerVehicle:2}).chariots,12,(parts,q)=>{const crew=crewFor(parts),d=mine.find(a=>a.draft&&a.left>=2*q);return crew&&d&&{fields:x=>{d.left-=2*q;out.draftTeams[x]={stockId:d.stockId,quantity:2*q,faction:d.draft,evidence};return {crewParts:put(crew),crewConfirmed:sum(crew,y=>y[1]),crewEvidence:evidence,horsesPerVehicle:2,draughtConfirmed:2*q,draughtEvidence:evidence}}}});
  for(const [k,code,fits] of [["giant","AHI",foot],["beast","ALC",any]]){counters(k,code,T.effects[k].perM*M,6,()=>({fields:()=>({})}));support(k,kind(k),T.effects[k].perM,fits,2,()=>({fields:()=>({})}))}
  for(const k of ["unique","dragon","magicDragon","flyer","swarm","eliteBeast"])support(k,kind(k),T.effects[k].perM,any,2,()=>({fields:()=>({})}));
  for(const a of mine)if(a.left>0&&!a.draft&&a.row?.kind!=="crew")skip(a,a.left,["ram","marauder"].includes(a.row?.kind)?"has no part in an open Lost Battles field":a.row?.kind==="hero"?"no counter to stand with":["mumak","chariot"].includes(a.row?.kind)?"too few for a counter at this scale, or no crew":"too few to matter at this scale, or no crew");
 }
 return {units:out.units,generals:out.generals,specialRequest:out.allocations.length?{M,commitments:[...out.commitments.values()],allocations:out.allocations,maxDistortion:.2}:null,options:Object.keys(out.draftTeams).length?{draftTeams:out.draftTeams}:{},skipped:out.skipped,roles:out.roles};
}
// sides: [{aware, stance, tired, camp}]. An army standing its ground, or holding the place, against one that comes at it is the defender.
function conditions({sides,holder=null,walls=false}){
 const held=walls&&holder!==null,surprised=[0,1].map(i=>!held&&sides[i].aware===false&&sides[1-i].aware!==false),offensive=i=>sides[i].stance==="offensive";
 let defender=held?holder:surprised[0]||surprised[1]?null:offensive(0)!==offensive(1)?(offensive(0)?1:0):holder;
 return {surprised,fatigued:sides.map(x=>!!x.tired),defender,first:surprised[0]?1:surprised[1]?0:defender!==null?1-defender:null};
}
function plan({ledger,M,units,membership,assets,ground,sides,holder=null,walls=false,seed,weather="dry",first=null,terrain=true,AL=4}){
 if(!WEATHER[weather])throw Error("unknown weather");const c=conditions({sides,holder,walls}),f=battlefield({ground:terrain?ground:{},defender:c.defender,camps:terrain?sides.map(x=>x.camp??null):[null,null],seed}),x=specials({ledger,M,units,membership,assets});
 const lead=first??c.first??stream(seed+"|first")(2);
 return {config:{startTurn:1,AL,order:[lead,1-lead],terrain:f.terrain,surprised:c.surprised,fatigued:c.fatigued,...WEATHER[weather],units:[...units,...x.units],...(x.generals.length?{generals:x.generals}:{})},
  specialRequest:x.specialRequest,options:x.options,skipped:x.skipped,roles:x.roles,scene:{ground:f.text,defender:c.defender,surprised:c.surprised,fatigued:c.fatigued,first:lead,weather}};
}
// What became of heroes, creatures, beasts, engines and their crews: they share the fate of the counter they fought in or
// beside, at the same estimated rates as the soldiers. A general the rules killed is dead; Sauron's spirit gathers again.
function fates(manifest,state,policy){
 const status=new Map(state.units.map(u=>[u.id,u.status])),general=new Map(state.generals.map(g=>[g.id,g])),B=require("./battle_components.cjs"),byId=new Map((manifest.specialAssignments??[]).map(a=>[a.id,a])),out=[];
 for(const c of manifest.components){
  if(c.scope!=="main"||c.origin!=="special"&&c.kind!=="draft"&&c.role!=="Mûmak escort")continue;const a=byId.get(c.assignment),g=a?.mode==="general"?general.get(a.target):null;let k=g?status.get(g.guardId??a.magicHost??a.heroicHost):status.get(c.target);k??="fresh";
  let counts;
  if(c.kind==="hero"){const broke=["routed","shattered"].includes(k)||g&&g.status!=="active";counts=g?.status==="killed"&&c.label!=="Sauron"?{dead:c.quantity}:g?.status==="killed"||broke?{regrouping:c.quantity}:{ready:c.quantity}}
  else{const rate=(policy.ratesBySide?.[c.side]??policy.rates)[k],dead=Math.round(c.quantity*((rate.dead??0)+(c.domain==="hardware"?rate.missing??0:0))),lost=c.domain==="hardware"?"destroyed":"dead";counts=dead?{[lost]:dead,...(c.quantity>dead?{ready:c.quantity-dead}:{})}:{ready:c.quantity}}
  if(!Object.keys(counts).every(x=>B.allowed(c.domain).includes(x)))throw Error("unsupported fate for "+c.id);
  out.push({componentId:c.id,counts,evidence:"Shared the fate of its counter ("+k+")"});
 }
 return out;
}
module.exports={WEATHER,battlefield,specials,conditions,plan,fates};
