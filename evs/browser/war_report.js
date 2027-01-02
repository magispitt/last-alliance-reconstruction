/* EVS war overview: how each war stands, read from the campaign and its journal. It shows information only and adds
   no rule or score. A war is every realm joined by hostile relations; a side is everyone fighting the other side. */
(function(root){
"use strict";
const LOST=["dead","captured","missing","disabled"],UNDER_ARMS=["ready","wounded","regrouping","committed"],EVENTS=4;
const sum=(a,f)=>a.reduce((n,x)=>n+f(x),0),pair=(a,b)=>JSON.stringify([a,b].sort()),cache=new WeakMap();
// Every change between two realms since the opening, in order: {turn, step, a, b, from, to}, step being its place in the journal. For a war, a is the one who went to it.
function relations(s){
 const kind=new Map(s.genesis.relations.map(r=>[pair(r.a,r.b),r.kind])),deals=new Map(),out=[];let step=-1;
 const set=(a,b,to,turn)=>{const k=pair(a,b),from=kind.get(k)??"neutral";if(from!==to)out.push({turn,step,a,b,from,to});kind.set(k,to)};
 for(const e of s.events){step++;
  if(e.kind==="relation")set(e.a,e.b,e.relation,e.turn);
  if(e.kind!=="diplomacy")continue;
  if(e.action==="negotiate"&&e.result.agreement){deals.set(e.id,e);
   if(e.request==="alliance")set(e.a,e.b,"allied",e.turn);
   if(e.request==="join-war")set(e.b,e.opponent,"hostile",e.turn);
   if(["truce","non-aggression"].includes(e.request)&&kind.get(pair(e.a,e.b))==="hostile")set(e.a,e.b,"neutral",e.turn)}
  if(e.action==="end"){const d=deals.get(e.agreement);if(d?.request==="alliance"&&kind.get(pair(d.a,d.b))==="allied")set(d.a,d.b,"neutral",e.turn)}
 }
 return out;
}
// The turn in which each present war between two realms began. Wars of the opening began at turn 0.
function began(s){
 const since=new Map(s.genesis.relations.filter(r=>r.kind==="hostile").map(r=>[pair(r.a,r.b),0]));
 for(const r of relations(s))if(r.to==="hostile")since.set(pair(r.a,r.b),r.turn);else since.delete(pair(r.a,r.b));
 return since;
}
// Whose army it was. One merged into another army since then belonged to that army's realm.
function armyRealm(s){
 const army=new Map(s.groups.map(g=>[g.id,g.owner])),into=new Map(s.events.filter(e=>e.kind==="merge").map(e=>[e.group,e.into]));
 return id=>{for(let n=0;id&&n<50;n++,id=into.get(id))if(army.has(id))return army.get(id);return null};
}
// Settlements that changed hands.
function captures(s){
 const owner=new Map(s.genesis.sites.map(d=>[d.id,d.owner])),realm=armyRealm(s),place=new Map(s.sites.map(d=>[d.id,d])),out=[];
 const step=new Map(s.events.map((e,i)=>[e,i])),all=s.events.filter(e=>e.kind==="capture-site"),last=new Map(all.map(e=>[e.site,e]));
 for(const e of all){const d=place.get(e.site),by=e.returnTo?realm(e.group):last.get(e.site)===e?d.owner:realm(e.group),holder=e.returnTo??by;out.push({turn:e.turn,step:step.get(e),site:e.site,hex:d.hex,from:owner.get(e.site)??null,by,holder});owner.set(e.site,holder)}
 return out;
}
// Battles fought to an end, with what each side lost that day. The record made when the battle was settled is used, so
// prisoners who come home later do not change it.
function battles(s){
 const cohort=new Map(s.roster.cohorts.map(c=>[c.id,c])),record=new Map(s.roster.battles.map(b=>[b.id,b])),step=new Map(s.events.flatMap((e,i)=>e.kind==="settle"?[[e.battleId,i]]:[])),fell=new Map();
 for(const l of s.roster.lots)if(l.battleId&&LOST.includes(l.status)&&cohort.get(l.cohortId).domain==="personnel"){const k=l.battleId+"|"+l.owner;fell.set(k,(fell.get(k)??0)+l.quantity)}
 return s.engagements.filter(x=>x.status==="settled").map(x=>{const b=record.get(x.id),rows=b.settlement?.components?.filter(c=>c.domain==="personnel");
  return {kind:"battle",id:x.id,system:b.manifest.scopes?.find(y=>y.id==="main")?.system??null,fought:b.sides.map((fs,i)=>rows?sum(rows.filter(c=>c.side===i&&c.scope!=="reserve"),c=>sum(Object.values(c.counts),n=>n)):0),step:step.get(x.id)??0,turn:Math.floor(b.manifest.day/s.rules.monthDays),hex:x.hex,sides:b.sides,won:x.field??null,lost:b.sides.map((fs,i)=>rows?sum(rows.filter(c=>c.side===i),c=>sum(LOST,k=>c.counts[k]??0)):sum(fs,f=>fell.get(x.id+"|"+f)??0))}});
}
function build(s){
 const since=began(s),near=new Map(),from=new Map();
 for(const r of s.relations)if(r.kind==="hostile"){const t=since.get(pair(r.a,r.b))??0;for(const [a,b] of [[r.a,r.b],[r.b,r.a]]){near.set(a,[...(near.get(a)??[]),b]);from.set(a,Math.min(from.get(a)??Infinity,t))}}
 const cohort=new Map(s.roster.cohorts.map(c=>[c.id,c])),day=new Map(s.roster.events.map(e=>[e.id,e.day])),month=s.rules.monthDays;
 const arms=new Map(),lost=new Map(),add=(m,k,n)=>m.set(k,(m.get(k)??0)+n);
 for(const l of s.roster.lots){if(cohort.get(l.cohortId).domain!=="personnel")continue;
  if(UNDER_ARMS.includes(l.status))add(arms,l.owner,l.quantity);
  else if(LOST.includes(l.status)&&day.has(l.origin)&&day.get(l.origin)>=(from.get(l.owner)??Infinity)*month)add(lost,l.owner,l.quantity)}
 // Land is measured by what it yields, at the opening's figures; depots that yield nothing do not count.
 const taken=captures(s),worth=new Map(s.genesis.sites.map(d=>[d.id,d.production??0])),land=(f,turn)=>{const at=new Map(s.genesis.sites.map(d=>[d.id,d.owner]));for(const c of taken)if(turn===null||c.turn<turn)at.set(c.site,c.holder);return sum([...at].filter(([,o])=>o===f),([id])=>worth.get(id))};
 const fromStart=new Set(s.genesis.relations.filter(r=>r.kind==="hostile").flatMap(r=>[r.a,r.b]));
 const seen=new Set(),out=[];
 for(const start of s.factions){
  if(seen.has(start)||!near.has(start))continue;
  const side=new Map([[start,0]]),queue=[start];let split=false;
  for(const f of queue)for(const g of near.get(f)){if(!side.has(g)){side.set(g,1-side.get(f));queue.push(g)}else if(side.get(g)===side.get(f))split=true}
  for(const f of queue)seen.add(f);
  // Three realms each fighting the other two have no two sides, so everyone stands alone.
  const members=split?queue.map(f=>[f]):[0,1].map(i=>queue.filter(f=>side.get(f)===i)),inside=new Set(queue),first=Math.min(...queue.map(f=>from.get(f)));
  // A side is named after whoever has been at war longest, those of the opening before anyone who joined that month.
  const sides=members.map(fs=>{const then=sum(fs,f=>land(f,from.get(f))),now=sum(fs,f=>land(f,null)),here=fs.filter(f=>(s.genesis.releaseTurn?.[f]??0)<=s.turn);
   return {realms:fs.slice().sort((a,b)=>from.get(a)-from.get(b)||fromStart.has(b)-fromStart.has(a)||(arms.get(b)??0)-(arms.get(a)??0)||a.localeCompare(b)),arms:sum(here,f=>arms.get(f)??0),lost:sum(fs,f=>lost.get(f)??0),land:then?(now-then)/then:0,gained:now-then}});
  const fights=battles(s).filter(x=>x.sides.flat().every(f=>inside.has(f))&&x.turn>=Math.max(...x.sides.map(fs=>Math.min(...fs.map(f=>from.get(f))))));
  const falls=taken.filter(c=>inside.has(c.by)&&inside.has(c.from)&&c.turn>=Math.max(from.get(c.by),from.get(c.from))).map(c=>({kind:"capture",...c,worth:worth.get(c.site)??0}));
  // The heaviest battles and richest settlements, told in the order they happened.
  const pick=(a,weight,n)=>a.slice().sort((x,y)=>weight(y)-weight(x)||y.turn-x.turn).slice(0,n),half=EVENTS/2,big=pick(fights,x=>sum(x.lost,n=>n),Math.max(half,EVENTS-falls.length)),rich=pick(falls,x=>x.worth,EVENTS-big.length);
  out.push({since:first,sides,events:[...big,...rich].sort((a,b)=>a.turn-b.turn),battles:fights.length,captures:falls.length});
 }
 const weight=w=>[w.battles+w.captures?1:0,sum(w.sides,x=>x.lost),sum(w.sides,x=>x.arms)];
 return out.sort((a,b)=>{const x=weight(a),y=weight(b);return y[0]-x[0]||y[1]-x[1]||y[2]-x[2]});
}
function wars(s){if(!cache.has(s))cache.set(s,build(s));return cache.get(s)}
const count=n=>Number(n).toLocaleString("en-CA"),plural=(n,one)=>count(n)+" "+one+(n===1?"":"s"),list=a=>a.length<2?a.join(""):a.slice(0,-1).join(", ")+" and "+a.at(-1);
// names: {realm(f), place(hex), date(turn)} for the wording.
function landText(x){const p=Math.round(Math.abs(x.land)*100);return x.gained===0?"unchanged":(p?p+"%":"under 1%")+(x.gained<0?" lost":" gained")}
function eventText(x,names){
 const who=fs=>list(fs.map(names.realm));
 if(x.kind==="capture")return names.date(x.turn)+": "+names.realm(x.by)+(x.holder!==x.by?" freed ":" took ")+names.place(x.hex)+" from "+names.realm(x.from)+(x.holder!==x.by?" and gave it back to "+names.realm(x.holder):"")+".";
 const [a,b]=x.won===1?[1,0]:[0,1];return names.date(x.turn)+": "+who(x.sides[a])+(x.won===null?" fought ":" beat ")+who(x.sides[b])+" at "+names.place(x.hex)+". Lost "+count(x.lost[a])+" and "+count(x.lost[b])+" soldiers.";
}
root.EVSWars=Object.freeze({wars,relations,battles,captures,armyRealm,landText,eventText,plural,list});
})(globalThis);
