"use strict";
// P10 reconnaissance (owner-approved P09 design, evs/runs/p09/README.md, approved 2026-12-20).
// Each faction may learn about formations it is not allied with when they come within a scouting
// range set by the target's size (P09 conversion of Domains at War pp. 58-61 to 12-mile hexes:
// <=120 people 2 hexes, <=600 4, <=3,000 6, more 8). A roll is one D6 with the old Last Alliance
// modifiers (LA1 lines 48-51): 4+ raises what the faction knows by one level, 6+ by two, up to
// Observed. Rolls happen only when a target first comes within range, when the observer closes to a
// nearer distance band, or after 7 days (a labelled gameplay assumption) still in range. Dice are a
// deterministic function of the campaign seed, the pair and the day, and every roll is logged, so
// re-running a month never changes or adds a result. Only the observing faction learns anything.
const ok=(v,m)=>{if(!v)throw Error(m)},sum=(a,f)=>a.reduce((n,x)=>n+f(x),0),cp=x=>JSON.parse(JSON.stringify(x));
const POLICY=Object.freeze({
 id:"P09-v1",die:6,success:4,major:6,cap:3,refreshDays:7,small:600,
 ranges:Object.freeze([[120,2],[600,4],[3000,6],[Infinity,8]]),
 bands:Object.freeze([0,1,2,4,6,8]),
 conceal:Object.freeze(["forest","wetland","mountain"]),
 sizeBands:Object.freeze([[600,"600 or fewer"],[3000,"601-3,000"],[12000,"3,001-12,000"],[36000,"12,001-36,000"],[72000,"36,001-72,000"],[Infinity,"more than 72,000"]])
});
const LEVELS=Object.freeze(["Rumour","Contact","Identified","Observed"]);
const STANCES=Object.freeze(["offensive","defensive","evasive"]);
const LIVE=new Set(["ready","regrouping","wounded","damaged","disabled","committed","reserved"]);
const coords=new Map(),xy=h=>{let c=coords.get(h);if(!c){c=h.split(",").map(Number);coords.set(h,c)}return c};
const dist=(a,b)=>{const [q,r]=xy(a),[x,y]=xy(b);return Math.max(Math.abs(q-x),Math.abs(r-y),Math.abs(q+r-x-y))};
const rel=(s,a,b)=>a===b?"allied":s.relations.find(r=>r.a===a&&r.b===b||r.a===b&&r.b===a)?.kind??"neutral";
const rangeFor=n=>POLICY.ranges.find(([max])=>n<=max)[1];
const bandOf=d=>POLICY.bands.find(b=>d<=b);
const sizeBand=n=>POLICY.sizeBands.find(([max])=>n<=max)[1];
// A distant report gives only a rough position: the observer's hex moved the report's distance band
// along the nearest of the six hex directions toward the target.
const DIRS=[[1,0],[1,-1],[0,-1],[-1,0],[-1,1],[0,1]];
function estimate(from,to,band){const [q,r]=xy(from),d=dist(from,to);let best=null;for(const [a,b] of DIRS){const e=(q+a*d)+","+(r+b*d),x=dist(e,to);if(!best||x<best.x)best={a,b,x}}return (q+best.a*band)+","+(r+best.b*band)}
function hash(text){let h=0x811c9dc5;for(let i=0;i<text.length;i++){h^=text.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0}h^=h>>>16;h=Math.imul(h,0x85ebca6b)>>>0;h^=h>>>13;h=Math.imul(h,0xc2b2ae35)>>>0;h^=h>>>16;return h>>>0}
// Tamper-evident journal: a running digest over every logged row (a trimmed prefix is folded into
// recon.trimmed with its digest, row count and the pair levels it reached), and each successful row
// carries a digest of the report it produced. No secret key: this detects edits, it is not a lock.
const h2=t=>hash(t).toString(36)+hash("x"+t).toString(36);
const checkOf=t=>h2(JSON.stringify({count:t.count,digest:t.digest,levels:t.levels,lastAbs:t.lastAbs,reports:t.reports}));
function digestOf(start,rows){let d=start??"0";for(const x of rows)d=h2(d+"|"+JSON.stringify(x));return d}
function die(seed,...parts){return 1+hash(seed+"|"+parts.join("|"))%POLICY.die}
function seedOf(s){return "seed-"+hash(JSON.stringify(s.genesis??{})).toString(36)+(s.dice?"-"+s.dice.toString(36):"")}
// The campaign's dice are set at the start, before any roll, so only the seed needs to change.
function reseed(r,s){ok(!r.log.length&&!r.trimmed,"Scouting has already begun");return {...r,seed:seedOf(s)}}
function blank(s){return {schema:"EVS-recon-v1",policy:POLICY.id,seed:seedOf(s),postures:{},start:null,episodes:{},intel:{},log:[]}}
function validate(s,r){
 ok(r&&r.schema==="EVS-recon-v1"&&r.policy===POLICY.id&&typeof r.seed==="string"&&r.seed.length>0&&r.seed.length<=100,"Invalid reconnaissance record");
 ok(r.postures&&typeof r.postures==="object"&&Object.entries(r.postures).every(([id,p])=>typeof id==="string"&&p&&(p.stance===undefined||STANCES.includes(p.stance))&&(p.scout===undefined||typeof p.scout==="boolean")&&(p.screen===undefined||typeof p.screen==="boolean")),"Invalid formation posture");
 ok(r.start===null||Number.isSafeInteger(r.start?.turn)&&Number.isSafeInteger(r.start.index)&&r.start.hexes&&typeof r.start.hexes==="object","Invalid reconnaissance month start");
 ok(r.episodes&&typeof r.episodes==="object"&&r.intel&&typeof r.intel==="object"&&Array.isArray(r.log)&&(r.cursor===undefined||Number.isSafeInteger(r.cursor))&&(r.encounters===undefined||Array.isArray(r.encounters)&&r.encounters.every(e=>typeof e.hex==="string"&&typeof e.class==="string"&&Number.isSafeInteger(e.turn))),"Invalid reconnaissance record");
 for(const [f,known] of Object.entries(r.intel)){ok(s.factions.includes(f)&&known&&typeof known==="object","Invalid intelligence owner");for(const x of Object.values(known))ok(Number.isSafeInteger(x.level)&&x.level>=0&&x.level<=POLICY.cap&&Number.isSafeInteger(x.abs),"Invalid intelligence report")}
 // Journal integrity: every logged roll must be the deterministic die for its pair and day, its total and
 // gain must follow from the die and the listed modifiers, and rows must be in calendar order. Reports must
 // be the last successful roll of their pair. Rolls are never recomputed against today's roster.
 if(s.genesis)ok(r.seed===seedOf(s),"Reconnaissance journal seed does not match this campaign");
 const md=s.rules?.monthDays??30,seen=new Set(),levels=new Map(Object.entries(r.trimmed?.levels??{})),lastGain=new Map(),full=r.digest!==undefined;let prev=r.trimmed?.lastAbs??-Infinity;
 ok(r.trimmed===undefined||r.trimmed&&Number.isSafeInteger(r.trimmed.count)&&typeof r.trimmed.digest==="string"&&r.trimmed.levels&&typeof r.trimmed.levels==="object","Invalid reconnaissance journal checkpoint");
 if(full)ok(r.digest===digestOf(r.trimmed?.digest,r.log),"Reconnaissance journal digest mismatch: rows were added, removed or edited");
 // The archive checkpoint (count, digest, levels, last day and the latest report of each archived pair) is
 // itself digested, so editing any of it is detected; archived reports are checked like retained ones.
 if(full&&r.trimmed)ok(r.trimmed.reports&&typeof r.trimmed.reports==="object"&&r.trimmed.check===checkOf(r.trimmed),"Reconnaissance journal checkpoint mismatch");
 for(const x of r.log){
  ok(x&&Number.isSafeInteger(x.abs)&&Number.isSafeInteger(x.turn)&&Number.isSafeInteger(x.day)&&x.day>=0&&x.day<=md&&x.abs===x.turn*md+x.day&&x.abs>=prev,"Reconnaissance journal row out of calendar order");prev=x.abs;
  ok(typeof x.observer==="string"&&typeof x.target==="string"&&typeof x.by==="string"&&Array.isArray(x.mods)&&x.mods.every(m=>m&&Number.isSafeInteger(m.value)&&typeof m.label==="string"),"Invalid reconnaissance journal row");
  const k=x.observer+"|"+x.target;ok(!seen.has(k+"|"+x.abs),"Repeated reconnaissance roll in journal");seen.add(k+"|"+x.abs);
  ok(x.roll===die(r.seed,x.observer,x.target,x.abs),"Reconnaissance journal roll mismatch: logged die is not the campaign's die for that day");
  ok(x.total===x.roll+sum(x.mods,m=>m.value)&&x.gain===(x.total>=POLICY.major?2:x.total>=POLICY.success?1:0),"Reconnaissance journal total or gain mismatch");
  if(x.gain&&full)ok(typeof x.report==="string","Reconnaissance journal row lacks its report digest");
  if(full||r.log.length<5000){const before=levels.get(k)??null,level=x.gain?Math.min(POLICY.cap,(before??0)+x.gain):before;ok((x.level??null)===level,"Reconnaissance journal level mismatch");levels.set(k,level);if(x.gain)lastGain.set(k,x)}
 }
 if(full||r.log.length<5000){
  const expect=new Map(full&&r.trimmed?Object.entries(r.trimmed.reports):[]);for(const [k,g] of lastGain)expect.set(k,g);
  for(const [f,known] of Object.entries(r.intel))for(const [id,x] of Object.entries(known)){const g=expect.get(f+"|"+id);ok(g&&g.abs===x.abs&&g.level===x.level&&(typeof g.report!=="string"||g.report===h2(JSON.stringify(x))),"Intelligence report does not match its journal roll")}
  for(const k of expect.keys()){const i=k.indexOf("|"),f=k.slice(0,i),id=k.slice(i+1);ok(r.intel[f]?.[id],"Intelligence report missing for a successful journal roll")}}
 return r;
}
// Physical facts about one formation, read from its actual roster lots.
function lotsByGroup(s){const m=new Map();for(const l of s.roster.lots)if(l.place?.startsWith("group:")){const k=l.place.slice(6);const a=m.get(k);if(a)a.push(l);else m.set(k,[l])}return m}
function profile(s,g,cohorts,lots=null){
 let people=0,mounted=0,fighters=0,creatures=0,hardware=0;const types=new Set(),roster=new Map();
 for(const l of lots?lots.get(g.id)??[]:s.roster.lots){if(l.place!=="group:"+g.id||!LIVE.has(l.status))continue;const c=cohorts.get(l.cohortId);if(!c)continue;
  if(c.domain==="personnel"){if(c.kind==="administrative")continue;people+=l.quantity;const k=c.code?.slice(1);const m=["HC","LC","CA"].includes(k);
   if(!["crew","marauderCrew"].includes(c.kind)){fighters+=l.quantity;if(m)mounted+=l.quantity}
   types.add(c.kind==="hero"||c.kind==="magic"?"commanders":["crew","marauderCrew"].includes(c.kind)?"crews":m?"cavalry":k==="AR"?"archers":"infantry")}
  else if(c.domain==="creature"){if(["pairedMount","draft","mount"].includes(c.kind))continue;creatures+=l.quantity;types.add("creatures")}
  else if(c.domain==="hardware"){hardware+=l.quantity;types.add(c.kind==="chariot"?"chariots":"siege engines")}
  else continue;
  const key=(c.label&&!/remainder/i.test(c.label)?c.label+" - ":"")+(c.profile??c.kind)+" "+(c.code??c.kind);roster.set(key,(roster.get(key)??0)+l.quantity)}
 return {people,mounted,fighters,creatures,hardware,types:[...types].sort(),roster:[...roster].sort((a,b)=>a[0].localeCompare(b[0])).map(([name,quantity])=>({name,quantity}))};
}
function stance(w,id){
 const p=w.recon?.postures?.[id]?.stance;if(p)return {stance:p,source:"set by referee"};
 const o=(w.command?.operations??[]).find(o=>!o.paused&&o.kind!=="mobilize"&&o.members.some(m=>m.id===id));
 if(o?.kind==="attack")return {stance:"offensive",source:"Attack order"};if(o?.kind==="withdraw")return {stance:"evasive",source:"Withdraw order"};
 return {stance:"defensive",source:o?"default for "+o.kind+" order":"default"};
}
// Where each formation was on each march day of the month, from the month's journal.
// start: hex of every formation at the start of the month (null when not known; then only the
// month-end positions are checked).
function timeline(s,S,start){
 if(!start||start.turn!==s.turn||!(start.index<=s.events.length))return {exact:false,steps:new Map(s.groups.map(g=>[g.id,[[s.rules.monthDays,g.hex]]]))};
 const events=s.events.slice(start.index).filter(e=>e.turn===s.turn),known=start.hexes;
 const steps=new Map(),clock=new Map(),at=new Map();
 for(const [id,hex] of Object.entries(known)){steps.set(id,[[0,hex]]);clock.set(id,0);at.set(id,hex)}
 for(const e of events){
  if(e.kind==="march"){if(!at.has(e.group))continue;let t=Math.max(clock.get(e.group),Number.isSafeInteger(e.depart)?e.depart:0),h=at.get(e.group);for(const x of e.traversed??[]){let c;try{c=S.edge(s,h,x)}catch{c=0}t=Math.min(s.rules.monthDays,t+c);h=x;steps.get(e.group).push([t,x])}clock.set(e.group,t);at.set(e.group,h)}
  else if(e.kind==="retreat"){if(!at.has(e.group))continue;let t=clock.get(e.group),c;try{c=S.edge(s,at.get(e.group),e.to)}catch{c=0}t=Math.min(s.rules.monthDays,t+c);steps.get(e.group).push([t,e.to]);clock.set(e.group,t);at.set(e.group,e.to)}
  else if(e.kind==="split"&&at.has(e.group)){const t=clock.get(e.group);const now=[t,at.get(e.group)];if(steps.has(e.newGroup))steps.get(e.newGroup).push(now);else steps.set(e.newGroup,[now]);clock.set(e.newGroup,t);at.set(e.newGroup,at.get(e.group))}
  else if(e.kind==="form"||e.kind==="garrison"){const d=s.sites.find(d=>d.id===e.site);if(d){steps.set(e.group,[[0,d.hex]]);clock.set(e.group,0);at.set(e.group,d.hex)}}
  else if(e.kind==="merge"||e.kind==="disband"){const g=e.group;if(steps.has(g))steps.get(g).push([clock.get(g),null])}
 }
 for(const g of s.groups)if(!steps.has(g.id))steps.set(g.id,[[0,g.hex]]);
 return {exact:true,steps};
}
function positionOn(steps,day){let hex;for(const [t,h] of steps){if(t>day)break;hex=h}return hex}
// One month of reconnaissance for the workspace w (orders already carried out, before end-month).
// untilDay: check only up to that march day (an interrupted month). Days already checked earlier in
// the month (r.cursor) are never checked again.
function month(w,S,{untilDay=null}={}){
 const s=w.state,r=cp(w.recon??blank(s)),cohorts=new Map(s.roster.cohorts.map(c=>[c.id,c])),hexes=new Map(s.hexes.map(h=>[h.id,h]));
 const live=s.groups.filter(g=>S.present(s,g)),byGroup=lotsByGroup(s),info=new Map(live.map(g=>[g.id,profile(s,g,cohorts,byGroup)])),owner=new Map(live.map(g=>[g.id,g.owner]));
 const tl=timeline(s,S,r.start),base=s.turn*s.rules.monthDays,last=untilDay??s.rules.monthDays,nLog=r.log.length;
 if(r.digest===undefined&&!nLog&&!r.trimmed)r.digest="0"; // new journals are digest-chained; legacy ones keep the older checks
 const days=(tl.exact?[...Array(s.rules.monthDays+1).keys()]:[s.rules.monthDays]).filter(d=>d<=last&&(r.cursor==null||base+d>r.cursor));
 const factions=[...new Set(live.map(g=>g.owner))].sort(),fresh=[],relc=new Map(),allied=(a,b)=>{const k=a+"|"+b;let v=relc.get(k);if(v===undefined){v=rel(s,a,b)==="allied";relc.set(k,v)}return v};
 const mounted=id=>info.get(id).mounted>0;
 // A formation split off in the same hex is the same physical presence: it inherits its parent's watch
 // (episode), so a split alone never earns a fresh roll. Only closing in or the 7-day refresh does.
 const parent=new Map();for(const e of s.events)if(e.kind==="split"&&e.newGroup&&e.group)parent.set(e.newGroup,e.group);
 const inherit=(f,tid,th,pos,abs)=>{let p=parent.get(tid);const seenIds=new Set();while(p&&!seenIds.has(p)){seenIds.add(p);const ep=r.episodes[f+"|"+p];if(ep?.active&&ep.out!==abs&&(!pos.has(p)||pos.get(p)===th||!s.groups.some(g=>g.id===p)))return {...ep};p=parent.get(p)}return null};
 let sig=null,cands=[];
 for(const day of days){
  const abs=s.turn*s.rules.monthDays+day,pos=new Map();
  for(const g of live){const h=positionOn(tl.steps.get(g.id)??[[0,g.hex]],day);if(h)pos.set(g.id,h)}
  const now=[...pos].map(x=>x.join("@")).join(";");
  // Only movement changes who is within range; on a quiet day just the 7-day refreshes are due.
  if(now!==sig){sig=now;cands=[];
   const conc=new Map();for(const [id,h] of pos){const k=owner.get(id)+"@"+h;const c=conc.get(k)??{people:0,ids:[]};c.people+=info.get(id).people;c.ids.push(id);conc.set(k,c)}
   const byOwner=new Map();for(const [id,h] of pos){const o=owner.get(id),[q,r]=h.split(",").map(Number);let a=byOwner.get(o);if(!a)byOwner.set(o,a=[]);a.push({id,hex:h,q,r})}
   for(const f of factions){
    const mine=byOwner.get(f);if(!mine)continue;
    for(const [tid,th] of pos){const to=owner.get(tid);if(to===f||allied(f,to))continue;
     const c=conc.get(to+"@"+th),range=c.range??=rangeFor(c.people),key=f+"|"+tid,[tq,tr]=th.split(",").map(Number);let best=null;
     for(const o of mine){const d=(Math.abs(o.q-tq)+Math.abs(o.r-tr)+Math.abs(o.q+o.r-tq-tr))/2;if(!best||d<best.d||d===best.d&&o.id<best.id)best={id:o.id,hex:o.hex,d}}
     if(best.d>range){const ep=r.episodes[key];if(ep&&ep.active){ep.active=false;ep.out=abs}continue}
     cands.push({f,tid,th,to,c,range,key,best})}}
  }
  for(const {f,tid,th,to,c,range,key,best} of cands){
    let ep=r.episodes[key];if(!ep){const inh=inherit(f,tid,th,pos,abs);if(inh){ep=r.episodes[key]=inh}}
    const band=bandOf(best.d);let trigger=null;
    if(!ep||!ep.active){if(ep&&ep.out===abs){ep.active=true;continue}trigger="entered range"}
    else if(band<ep.band)trigger="closed to "+(band===0?"the same hex":band===1?"an adjacent hex":band+" hexes");
    else if(abs-ep.last>=POLICY.refreshDays)trigger=POLICY.refreshDays+" days in range";
    if(!trigger)continue;
    const mods=[],add=(v,label)=>mods.push({value:v,label});const og=live.find(g=>g.id===best.id),oi=info.get(best.id);
    if(r.postures[best.id]?.scout&&mounted(best.id))add(1,"scouting order");
    if(oi.fighters&&oi.mounted*2>oi.fighters)add(1,"cavalry majority");
    if(hexes.get(best.hex)?.owner===og.owner)add(1,"observer on own ground");
    if(POLICY.conceal.includes(hexes.get(th)?.terrain))add(-1,"target in "+hexes.get(th).terrain);
    if(c.ids.some(id=>r.postures[id]?.screen&&mounted(id)))add(-1,"target screened");
    if(c.people<=POLICY.small)add(-1,"small target");
    const roll=die(r.seed,f,tid,abs),total=roll+sum(mods,m=>m.value),gain=total>=POLICY.major?2:total>=POLICY.success?1:0;
    r.episodes[key]={active:true,band:ep?.active?Math.min(ep.band,band):band,last:abs,out:ep?.out??null};
    const before=r.intel[f]?.[tid],level=gain?Math.min(POLICY.cap,(before?.level??0)+gain):before?.level;
    r.log.push({abs,turn:s.turn,day,observer:f,by:best.id,target:tid,distance:best.d,trigger,roll,mods,total,gain,level:level??null});
    if(!gain)continue;
    const ti=info.get(tid),near=best.d<=1;
    const report={level,label:LEVELS[level],abs,turn:s.turn,day,owner:to,by:best.id,distance:best.d,
     where:near?{hex:th}:{near:best.hex,within:bandOf(best.d),estimate:estimate(best.hex,th,bandOf(best.d))},size:sizeBand(c.people),
     ...(level>=2?{types:ti.types,name:live.find(g=>g.id===tid).name??tid}:{}),
     ...(level>=3?{roster:ti.roster,people:ti.people}:{}),
     ...(ti.creatures&&level>=1?{note:"Creature visibility is not modelled; size counts people only."}:{})};
    (r.intel[f]??={})[tid]=report;r.log.at(-1).report=h2(JSON.stringify(report));fresh.push({observer:f,by:best.id,target:tid,owner:to,level,day,size:report.size,first:!before,hostile:rel(s,f,to)==="hostile"});
  }
 }
 if(days.length)r.cursor=base+days.at(-1);
 if(r.digest!==undefined){r.digest=digestOf(r.digest,r.log.slice(nLog))}
 if(r.log.length>5000){const cut=r.log.slice(0,-5000),lv={...(r.trimmed?.levels??{})},rp={...(r.trimmed?.reports??{})};for(const x of cut){const k=x.observer+"|"+x.target;lv[k]=x.level;if(x.gain)rp[k]={abs:x.abs,level:x.level,...(typeof x.report==="string"?{report:x.report}:{})}}
  r.trimmed={count:(r.trimmed?.count??0)+cut.length,digest:digestOf(r.trimmed?.digest,cut),levels:lv,lastAbs:cut.at(-1).abs,reports:rp};r.trimmed.check=checkOf(r.trimmed);r.log=r.log.slice(-5000)}
 return {recon:r,fresh,exact:tl.exact};
}
// After end-month: remember where every formation starts the new month.
function startOf(r,s){return {...r,start:{turn:s.turn,index:s.events.length,hexes:Object.fromEntries(s.groups.map(g=>[g.id,g.hex]))}}}
// Before anyone marches in a month (every formation still has all its march days), remember where
// every formation starts it. Saves made mid-month without this check only the month-end positions.
function prime(w){
 const s=w.state;if(w.recon?.start?.turn===s.turn)return w;
 if(s.groups.some(g=>g.marchDays>0||g.spent>0))return w;
 return {...w,recon:startOf(w.recon??blank(s),s)};
}
function posture(w,id,patch){
 ok(w.state.groups.some(g=>g.id===id),"Unknown formation");ok(patch&&(patch.stance===undefined||patch.stance===null||STANCES.includes(patch.stance)),"Stance must be offensive, defensive or evasive");
 const r=cp(w.recon??blank(w.state)),p={...(r.postures[id]??{})};
 for(const k of ["stance","scout","screen"])if(Object.hasOwn(patch,k)){if(patch[k]===null||patch[k]===false&&k!=="stance")delete p[k];else p[k]=patch[k]}
 if(Object.keys(p).length)r.postures[id]=p;else delete r.postures[id];return {...w,recon:r};
}
function reports(w,faction){
 const known=w.recon?.intel?.[faction]??{},now=Math.max(w.state.turn*w.state.rules.monthDays,w.recon?.cursor??-Infinity);
 return Object.entries(known).map(([id,x])=>({id,...x,ageDays:now-x.abs,stale:now-x.abs>POLICY.refreshDays})).sort((a,b)=>b.abs-a.abs||a.id.localeCompare(b.id));
}
// Reported size bands become one working number: the middle of the band ("more than" bands count half as much again).
function sizeOf(x){if(Number.isSafeInteger(x.people))return x.people;const n=(x.size??"").match(/\d[\d,]*/g)?.map(v=>Number(v.replace(/,/g,"")))??[0];return /more than/.test(x.size)?n[0]*1.5:n.length>1?(n[0]+n[1])/2:n[0]}
module.exports={sizeOf,prime,reseed,POLICY,LEVELS,STANCES,blank,validate,profile,stance,timeline,month,startOf,posture,reports,rangeFor,bandOf,sizeBand,die,dist};
