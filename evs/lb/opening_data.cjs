"use strict";
// An opening made from data alone. A starting point lists it as {id, data:"file.json", label}; nothing about it is code.
// atWar [[a, b]] adds wars to those in the file, so that a later opening can share the file of an earlier one.
// The file holds:
//   assumption, calendarStart {year,month,era}, rules, relations, permissions, releaseTurn   as strategic_campaign.cjs takes them
//   goodwill    [{a, b, value}]: neutrals who start as friends (+1, +2) or not (-1, -2); every other pair starts at 0
//   grades      the rule for troop grades (troop_grades.cjs)
//   slotCap     the most people, animals and engines in one army
//   land        {map, regions, picks}: the shared hex map and a file that gives each land hex a region and a holder
//               (la3429_political_map.json); or hexes, a plain list
//   towns       [{id, name, owner, hex, fort, production, stock, capacity}]; production is food a month. Without a stock
//               a town opens with 60 days of food for the soldiers on its hex, and without a capacity it has room for
//               its stock and a month's production
//   armies      [{id, owner, hex, troops:{"he":1200,"named:Elrond":1,"avenger":4}}], by the troop ids of the ledger.
//               Soldiers are counted with their officers; horses go with their riders and crews with their engines.
//               garrison:true puts them in the town on that hex instead of in an army
// Every soldier, hero and engine the ledger gives a people has to stand somewhere, or the file is refused.
const S=require("./strategic_campaign.cjs"),U=require("./unified_roster.cjs");
const DAYS=60,ok=(v,m)=>{if(!v)throw Error("Opening data: "+m)},sum=(a,f=x=>x)=>a.reduce((n,x)=>n+f(x),0),sea=["water","outside"];
// Shares of a whole number by weight, the largest remainders first. No share is above its weight while total <= the weights' sum.
function shares(total,weights){
 const all=sum(weights),out=weights.map(w=>all?Math.floor(total*w/all):0),rest=weights.map((w,i)=>[all?total*w%all:0,i]).sort((a,b)=>b[0]-a[0]||a[1]-b[1]);
 for(let k=0,left=total-sum(out);k<left;k++)out[rest[k][1]]++;return out;
}
function land(source,{map,regions,picks={}}){
 const cells=JSON.parse(source(map)),d=JSON.parse(source(regions)),holder=d.regions.map(r=>r.holder),of=[];
 for(const [k,v] of Object.entries(picks)){const c=d.choices?.[k];ok(c?.holders.includes(v),"unknown choice "+k+": "+v);holder[d.regions.findIndex(r=>r.id===c.region)]=v}
 for(const [n,count] of d.runs)for(let k=0;k<count;k++)of.push(n);ok(of.length===cells.cells.length,"the regions do not fit the map");
 // Edge cells the scan left open are the terrain the map shows there, or sea where no region reaches.
 return {blocked:cells.blocked.map(([a,b,c,e])=>[S.hexId(a,b),S.hexId(c,e)]),hexes:cells.cells.map(([q,r,ext,t,shown,...x],i)=>{
  const n=of[i],drawn=cells.terrains[t],terrain=drawn!=="review"?drawn:n?cells.terrains[shown]:"water",grade=cells.mountainGrades[x.at(-1)];ok(!n||!sea.includes(terrain),"land in the sea at "+S.hexId(q,r));
  return {id:S.hexId(q,r),q,r,terrain,owner:n?holder[n-1]:null,...(n?{region:d.regions[n-1].id}:{}),...(grade?{mountainGrade:grade}:{})}})};
}
// Goodwill before the first month. War and alliance bring their own, so only neutrals can have it.
function friends(D,factions){
 const same=(x,y)=>x.a===y.a&&x.b===y.b||x.a===y.b&&x.b===y.a,all=D.goodwill??[];
 for(const [i,x] of all.entries())ok(x.a!==x.b&&factions.includes(x.a)&&factions.includes(x.b)&&[-2,-1,1,2].includes(x.value)&&!all.slice(0,i).some(y=>same(x,y))&&!D.relations.some(r=>r.kind!=="neutral"&&same(x,r)),"bad goodwill between "+x.a+" and "+x.b);
 return all.length?{goodwill:all}:{};
}
// Who stands where: every cohort of the roster shared out over the armies that hold its troop type.
function deployment(cohorts,armies,rest){
 const refs=[],parts=armies.map(()=>[]),reserves=new Map(),used=new Set(),place=(c,list)=>{refs.push([c.id,c.faction,c.quantity]);for(const [to,n] of list)if(n)to.push([refs.length-1,n]);used.add(c.id)};
 for(const f of new Set(cohorts.filter(c=>!c.conditional).map(c=>c.faction))){
  const mine=cohorts.filter(c=>c.faction===f&&!c.conditional),at=armies.map((a,i)=>[a,parts[i]]).filter(([a])=>a.owner===f);
  for(const id of new Set(at.flatMap(([a])=>Object.keys(a.troops)))){
   const own=mine.filter(c=>(c.mountProfile??c.profile)===id||id==="mum"&&c.profile==="mumcrew"),here=at.filter(([a])=>a.troops[id]),want=here.map(([a])=>a.troops[id]);
   const men=own.filter(c=>["ordinary","embedded","magic","hero"].includes(c.kind)).sort((a,b)=>a.quantity-b.quantity),things=own.filter(c=>c.domain!=="personnel"&&c.kind!=="pairedMount"),main=men.length?men:things,have=sum(main,c=>c.quantity);
   ok(have,f+" has no "+id);ok(sum(want)===have,f+" has "+have+" "+id+", but its armies hold "+sum(want));
   const room=[...want];for(const c of main)place(c,shares(c.quantity,room).map((n,i)=>{room[i]-=n;return [here[i][1],n]}));
   for(const c of own)if(!main.includes(c)&&["crew","pairedMount"].includes(c.kind))place(c,shares(c.quantity,want).map((n,i)=>[here[i][1],n]));
  }
 }
 // What takes no part in a campaign yet waits at home: scribes, spare crews and the conditional stock of a region.
 for(const c of cohorts){if(used.has(c.id))continue;
  ok(c.conditional||["administrative","marauderCrew"].includes(c.kind),c.faction+": "+c.quantity+" "+c.profile+" stand nowhere");
  const site=rest(c.faction);ok(site,c.faction+" has no town for its "+c.profile);if(!reserves.has(site))reserves.set(site,{site,owner:c.faction,parts:[]});place(c,[[reserves.get(site).parts,c.quantity]])}
 return {refs,parts,reserves:[...reserves.values()]};
}
function make(ledger,source,{id,data,atWar=[]}){
 const file=typeof data==="string"?JSON.parse(source(data)):data,D={...file,relations:[...file.relations,...atWar.map(([a,b])=>({a,b,kind:"hostile"}))]},ground=D.land?land(source,D.land):{hexes:D.hexes,blocked:D.blocked??[]},at=new Map(ground.hexes.map(h=>[h.id,h]));
 const roster={baseline:"inactive",assumption:D.assumption,day:0,...(D.grades?{grades:D.grades}:{})},cohorts=U.partition(ledger,roster),by=new Map(cohorts.map(c=>[c.id,c])),towns=new Map();
 for(const t of D.towns){const h=at.get(t.hex);ok(h&&!sea.includes(h.terrain),t.id+" is not on land");ok(h.owner===t.owner,t.id+" is "+t.owner+"'s, on land of "+h.owner);ok(!towns.has(t.hex),t.id+" shares its hex with "+towns.get(t.hex)?.id);towns.set(t.hex,t)}
 for(const a of D.armies){ok(at.get(a.hex)?.owner===a.owner,a.id+" does not stand on its own land");ok(!a.garrison||towns.has(a.hex),a.id+" has no town to hold")}
 const {refs,parts,reserves}=deployment(cohorts,D.armies,f=>D.towns.find(t=>t.owner===f)?.id),rules=D.rules??{},food={personnel:rules.personFood??1,creature:rules.creatureFood??2,hardware:rules.hardwareFood??0};
 const all=D.armies.map((a,i)=>{const slots=sum(parts[i],p=>p[1]),dailySP=sum(parts[i],([r,n])=>n*food[by.get(refs[r][0]).domain]);ok(slots,a.id+" is empty");ok(a.garrison||slots<=D.slotCap,a.id+" holds "+slots+", more than "+D.slotCap);return {...a,parts:parts[i],slots,dailySP}}),armies=all.filter(a=>!a.garrison);
 const sites=D.towns.map(({id,name,owner,hex,fort=0,production=0,stock,capacity})=>{stock??=DAYS*sum(all.filter(a=>a.hex===hex),a=>a.dailySP);return {id,...(name?{name}:{}),owner,hex,fort,production,stock,capacity:capacity??stock+production,recruitCap:sum(reserves.filter(r=>r.site===id),r=>sum(r.parts,p=>p[1]))}});
 const factions=[...new Set([...ground.hexes.map(h=>h.owner),...cohorts.map(c=>c.faction),...D.relations.flatMap(r=>[r.a,r.b])])].filter(Boolean);
 // An opening on the shared map is drawn with its rivers and names.
 return {assumption:D.assumption,openingVersion:id,calendarStart:D.calendarStart,...(D.land?{geographyRevision:"v42-restored-v64a"}:{}),rules,hexes:ground.hexes,blocked:ground.blocked,sites,
  factions,...friends(D,factions),relations:D.relations,permissions:D.permissions??[],releaseTurn:D.releaseTurn??{},
  roster:{...roster,openingDeployment:{refs,groups:armies.map(({id,owner,parts})=>({id,owner,parts})),fixed:all.filter(a=>a.garrison).map(a=>({site:towns.get(a.hex).id,owner:a.owner,parts:a.parts})),reserves}},
  p02e:{slotCap:D.slotCap,groups:armies.map(({id,owner,hex,slots,dailySP})=>({id,owner,hex,stock:DAYS*dailySP,capacity:DAYS*dailySP,slots,dailySP})),accounts:sites.filter(d=>d.production).map(d=>({site:d.id,owner:d.owner,monthlySP:d.production,firstIssueDebitSP:0}))}};
}
const opening=(ledger,refs,source,entry)=>S.create(ledger,make(ledger,source,entry));
module.exports={make,opening,land,shares};
