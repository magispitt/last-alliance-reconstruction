"use strict";
// Event-sourced referee diplomacy; no new physical assets or autonomous decisions.
const ok=(v,m)=>{if(!v)throw Error(m)},txt=x=>typeof x==="string"&&x.trim().length>0,pair=(a,b)=>JSON.stringify([a,b].sort()),clamp=n=>Math.max(-2,Math.min(2,n));
const PEOPLES=require("./peoples.cjs"),known=f=>Object.hasOwn(PEOPLES,f)?PEOPLES[f]:null;
function profile(f){let p=known(f)?.is??["Independent","Preserve local assets or pursue individual interests","Loss of home or autonomy","Case-by-case","Immediate threat or opportunity"];return {faction:f,alignment:p[0],ambition:p[1],fear:p[2],affinity:p[3],grievance:p[4],objective:p[1],note:"Provisional referee personality, not canonical allegiance or automatic mobilization."}}
const requests={"trade":{label:"Trade / minor concession",mod:1},"passage":{label:"Military passage",mod:0},"supply":{label:"Supply access",mod:-1},"assistance":{label:"Limited assistance",mod:-1},"non-aggression":{label:"Non-aggression pact",mod:0},"defensive-pact":{label:"Defensive pact",mod:-2},"alliance":{label:"Military alliance",mod:-3},"join-war":{label:"Join war against named opponent",mod:-3},"tribute":{label:"Tribute",mod:-2},"vassalage":{label:"Vassalage / submission",mod:-4},"truce":{label:"Truce",mod:0}};
const circumstances={"shared-interest":1,"shared-threat":2,"credible-protection":1,"fair-offer":1,"prior-betrayal":-2,"local-risk":-1,"distant-war":-1,"historic-grievance":-2,"overwhelming-force":2};
const attitudes=["Hostile","Unfriendly","Neutral","Friendly","Allied disposition"],levels=["None","Trade / political support","Transit or supplies","Local defence / limited expedition","Major expedition","Full participation (subject to reserves)"];
const samePair=(e,a,b)=>e.a===a&&e.b===b||e.a===b&&e.b===a,attemptKey=e=>JSON.stringify([e.a,e.b,e.request,e.request==="join-war"?e.opponent??null:null]);
function political(s,a,b){return a===b?"allied":s.relations.find(x=>samePair(x,a,b))?.kind??"neutral"}
// Peace terms setting (peaceTerms; absent in older campaigns): Good and Evil do not negotiate. A people of Men,
// Númenóreans excepted, may still end its war by submitting, on whichever side it fights: it stops fighting, lets the
// victor's armies through and feeds them. Elves, Dwarves, Orcs and Sauron never do. Peoples of one side, or of neither,
// make peace as before. Null where no peace can be asked for.
function camp(f){const a=profile(f).alignment;return a.startsWith("Good")?"good":a.startsWith("Evil")?"evil":"free"}
function terms(s,a,b){
 if(!s.peaceTerms||political(s,a,b)!=="hostile")return "peace";
 const first=(s.genesis.relations??[]).some(r=>r.kind==="hostile"&&samePair(r,a,b));
 return !first&&camp(a)===camp(b)?"peace":known(a)?.men?"submission":null}
// Whether a people has submitted to another and still keeps to it.
function submitted(s,a,b){return !!s.peaceTerms&&political(s,a,b)!=="hostile"&&view(s).agreements.some(x=>x.status==="active"&&x.submission&&x.a===a&&x.b===b)}
function view(s){
 const first=new Map((s.genesis.goodwill??[]).map(x=>[pair(x.a,x.b),x.value])),score=new Map(),agreements=new Map(),attempts=new Map(),notes=[];
 for(const e of s.events){
  if(e.kind==="relation")score.set(pair(e.a,e.b),e.relation==="hostile"?-2:e.relation==="allied"?2:0);
  // A people at peace with raiders who live off it thinks a step less of theirs, once for every month of it.
  if(e.kind==="end-month"&&e.robbed)for(const x of e.robbed)if(!x.war){const k=pair(x.by,x.of);score.set(k,clamp((score.get(k)??first.get(k)??0)-1))}
  if(e.kind!=="diplomacy")continue;
  if(e.action==="negotiate"){attempts.set(attemptKey(e),e);score.set(pair(e.a,e.b),e.result.attitudeAfter);if(e.result.agreement)agreements.set(e.id,{id:e.id,a:e.a,b:e.b,type:e.request,terms:e.terms,level:e.level,opponent:e.opponent??null,turn:e.turn,expires:e.expires??null,status:"active",...(e.result.submission?{submission:true}:{}),coerced:e.coercion,conditional:e.result.outcome==="counteroffer"})}
  else if(e.action==="end"){let a=agreements.get(e.agreement);if(a){a.status=e.breach?"breached":"ended";a.endedTurn=e.turn;score.set(pair(a.a,a.b),e.result.attitudeAfter)}}
  else if(e.action==="incident"){score.set(pair(e.a,e.b),e.result.attitudeAfter);notes.push(e)}
 }
 return {agreements:[...agreements.values()].map(a=>({...a,reviewDue:a.status==="active"&&a.expires!==null&&s.turn>=a.expires})),attempts,notes,attitude:(a,b)=>a===b?2:score.get(pair(a,b))??first.get(pair(a,b))??({hostile:-2,allied:2,neutral:0})[political(s,a,b)]}
}
// Trial setting (allyTrials.lostTowns): whether an enemy holds a town it took from a people of b's side, or from its ally.
// Then b counts that enemy as a threat to itself, however far away. A supply depot is no town.
function alarmed(s,b,enemy){
 if(!s.allyTrials?.lostTowns||b===enemy||camp(b)!=="free"&&camp(b)===camp(enemy))return false;
 const now=new Map(s.sites.map(d=>[d.id,d.owner]));
 return s.genesis.sites.some(d=>(d.production??0)>0&&d.owner!==enemy&&now.get(d.id)===enemy&&(camp(b)!=="free"&&camp(d.owner)===camp(b)||political(s,b,d.owner)==="allied"))}
// An ally asked again to join the same war after a refusal (owner's rule, 2026-12-25; gameplay numbers, not history).
// Each refusal halves the chance of a yes, and the penalty fades evenly over a year. An army of the enemy that has
// come into the ally's land since clears it at once, and so does a yes. percent: what is left of the ordinary chance.
const PATIENCE=Object.freeze({refusal:1/2,months:12});
function patience(s,a,b,opponent){
 const land=new Map(s.hexes.map(h=>[h.id,h.owner])),threat=s.groups.some(g=>g.owner===opponent&&land.get(g.hex)===b)||alarmed(s,b,opponent);let last=null,left=100;
 const at=turn=>last?left+(100-left)*Math.min(1,(turn-last.turn)/PATIENCE.months):100;
 for(const e of s.events)if(e.kind==="diplomacy"&&e.action==="negotiate"&&e.request==="join-war"&&e.a===a&&e.b===b&&e.opponent===opponent){
  if(e.result.agreement){last=null;left=100;continue}
  left=(e.again?.percent??at(e.turn))*PATIENCE.refusal;last=e}
 const cleared=!!last&&threat&&!last.again?.threat,percent=cleared?100:Math.round(at(s.turn));
 return {percent,threat,cleared,refused:last?.turn??null,recovers:last&&percent<100?last.turn+PATIENCE.months:null}
}
function diceOutcome(n){return n<=2?"outraged-refusal":n<=5?"refusal":n<=8?"counteroffer":n<=11?"agreement":"enthusiastic-agreement"}
function preview(s,e){
 ok(e&&["negotiate","end","incident"].includes(e.action)&&txt(e.evidence),"Diplomacy requires action and explicit referee rationale");const v=view(s);
 if(e.action==="end"){let a=v.agreements.find(x=>x.id===e.agreement&&x.status==="active");ok(a,"No active agreement");ok(typeof e.breach==="boolean","Explicit termination or breach required");return {attitudeAfter:clamp(v.attitude(a.a,a.b)-(e.breach?2:0))}}
 ok(s.factions.includes(e.a)&&s.factions.includes(e.b)&&e.a!==e.b,"Choose two distinct factions");let before=v.attitude(e.a,e.b);
 if(e.action==="incident"){ok([-2,-1,0,1,2].includes(e.change),"Incident change must be -2 to +2");return {attitudeBefore:before,attitudeAfter:clamp(before+e.change)}}
 ok(Object.hasOwn(requests,e.request)&&typeof e.coercion==="boolean"&&typeof e.acceptCounteroffer==="boolean","Invalid proposal");
 // Proposals to join a war carry what is left of the ally's patience; those of older saves don't.
 if(e.again!==undefined){const p=patience(s,e.a,e.b,e.opponent);ok(e.request==="join-war"&&e.again.percent===p.percent&&e.again.threat===p.threat,"The chance of a repeated proposal does not match the campaign");
  ok(e.method!=="dice"||p.percent===100||Number.isInteger(e.again.roll)&&e.again.roll>=1&&e.again.roll<=100,"A repeated proposal needs a second roll, 1 to 100")}
 else if(v.attempts.has(attemptKey(e)))ok(txt(e.changedCircumstance),"Repeat proposal requires a material changed circumstance");
 ok(Array.isArray(e.circumstances)&&new Set(e.circumstances).size===e.circumstances.length&&e.circumstances.every(k=>Object.hasOwn(circumstances,k))&&e.circumstances.length<=3,"Select at most three distinct circumstances");
 ok(!(e.circumstances.includes("shared-threat")&&e.circumstances.includes("credible-protection")),"Do not double-count threat and protection");
 ok(!e.circumstances.includes("overwhelming-force")||e.coercion,"Overwhelming force requires coercion");
 const asked=["truce","non-aggression","alliance"].includes(e.request)?terms(s,e.a,e.b):"peace";
 ok(asked!==null&&(asked==="peace"||e.request==="truce"),asked===null?"Good and Evil do not negotiate; only a people of Men, Númenóreans excepted, can submit":"This people can only submit: propose peace");
 const modifier=before+requests[e.request].mod+e.circumstances.reduce((n,k)=>n+circumstances[k],0)+(e.coercion?1:0);
 let outcome,total=null,tooSoon=false;
 if(e.method==="dice"){ok(Array.isArray(e.dice)&&e.dice.length===2&&e.dice.every(x=>Number.isInteger(x)&&x>=1&&x<=6),"Two explicit D6 results required");total=e.dice[0]+e.dice[1]+modifier;outcome=diceOutcome(total);if(!outcome.endsWith("refusal")&&e.again?.percent<100&&e.again.roll>e.again.percent){outcome="refusal";tooSoon=true}}
 else{ok(e.method==="direct"&&["outraged-refusal","refusal","counteroffer","agreement","enthusiastic-agreement"].includes(e.direct),"Choose a direct referee outcome");outcome=e.direct}
 const agreement=["agreement","enthusiastic-agreement"].includes(outcome)||outcome==="counteroffer"&&e.acceptCounteroffer;
 if(agreement){
  ok(txt(e.terms),"Accepted agreement requires specific terms");ok(Number.isInteger(e.level)&&e.level>=0&&e.level<=5,"Choose participation level");
  ok(e.expires==null||Number.isInteger(e.expires)&&e.expires>s.turn,"Review turn must be in the future");
  ok(!v.agreements.some(a=>a.status==="active"&&a.type===e.request&&(["alliance","truce","non-aggression","defensive-pact"].includes(a.type)?samePair(a,e.a,e.b):a.a===e.a&&a.b===e.b&&(a.type!=="join-war"||a.opponent===e.opponent))),"End existing agreement first");
  if(e.request==="join-war")ok(s.factions.includes(e.opponent)&&![e.a,e.b].includes(e.opponent),"Choose distinct opponent");
  if(["passage","supply"].includes(e.request))ok(political(s,e.a,e.b)!=="hostile","Negotiate a truce before granting access to an enemy");
 }
 let delta=outcome==="outraged-refusal"?-1:outcome==="enthusiastic-agreement"?1:0;if(e.coercion)delta--;
 return {outcome,modifier,total,agreement,attitudeBefore:before,attitudeAfter:clamp(before+delta),...(asked==="submission"&&agreement?{submission:true}:{}),...(tooSoon?{tooSoon}:{})}
}
function apply(s,e,api){
 let result=preview(s,e);ok(JSON.stringify(result)===JSON.stringify(e.result),"Diplomacy result does not match recorded decision");
 if(e.action==="negotiate"&&result.agreement){
  if(e.request==="passage"||e.request==="supply"){let p=s.permissions.find(x=>x.actor===e.a&&x.owner===e.b);api.permission(e.a,e.b,e.request==="passage"||!!p?.transit,e.request==="supply"||!!p?.supply)}
  if(e.request==="alliance")api.relation(e.a,e.b,"allied");
  if(e.request==="join-war")api.relation(e.b,e.opponent,"hostile");
  if(["truce","non-aggression"].includes(e.request)&&political(s,e.a,e.b)==="hostile")api.relation(e.a,e.b,"neutral");
  if(result.submission)api.permission(e.b,e.a,true,true);
 }
 if(e.action==="end"){let a=view(s).agreements.find(x=>x.id===e.agreement);
  if(["passage","supply"].includes(a.type)){let p=s.permissions.find(x=>x.actor===a.a&&x.owner===a.b);api.permission(a.a,a.b,a.type!=="passage"&&!!p?.transit,a.type!=="supply"&&!!p?.supply)}
  if(a.type==="alliance"&&political(s,a.a,a.b)==="allied")api.relation(a.a,a.b,"neutral");
 }
 return result
}
function standing(s,f){
 const v=view(s),agreements=v.agreements.filter(a=>a.status==="active"&&a.b===f);
 const home=(s.genesis.sites??[]).filter(d=>d.owner===f),retained=home.filter(d=>s.sites.find(x=>x.id===d.id)?.owner===f).length;
 const patrons=agreements.filter(a=>["tribute","vassalage"].includes(a.type)).map(a=>({faction:a.a,type:a.type}));
 return {home:home.length,retained,patrons,occupation:home.length&&retained===0?"All opening sites lost":retained<home.length?"Some opening sites lost":"No opening sites lost",status:patrons.some(x=>x.type==="vassalage")?"Recorded vassal":patrons.length?"Recorded tributary":"No recorded subordination"}
}
function reviews(s){
 const v=view(s),out=[];
 for(const a of v.agreements.filter(a=>a.status==="active")){
  if(a.reviewDue)out.push({kind:"review",a:a.a,b:a.b,text:"Agreement review due: "+requests[a.type].label});
  if((a.type==="alliance"&&political(s,a.a,a.b)!=="allied")||(["non-aggression","truce","defensive-pact"].includes(a.type)&&political(s,a.a,a.b)==="hostile"))out.push({kind:"conflict",a:a.a,b:a.b,text:"Political status conflicts with "+requests[a.type].label+"; adjudicate breach"});
  if(["passage","supply"].includes(a.type)&&!s.permissions.some(p=>p.actor===a.a&&p.owner===a.b&&(a.type==="passage"?p.transit:p.supply)))out.push({kind:"conflict",a:a.a,b:a.b,text:"Recorded permission conflicts with "+a.type+" agreement"});
  if(a.type==="join-war"&&political(s,a.b,a.opponent)!=="hostile")out.push({kind:"conflict",a:a.a,b:a.b,text:"Intervention against "+a.opponent+" no longer matches political status; review agreement"});
  if(a.type==="defensive-pact"){for(const r of s.relations.filter(r=>r.kind==="hostile"&&(r.a===a.a||r.b===a.a||r.a===a.b||r.b===a.b))){const target=[a.a,a.b].includes(r.a)?r.a:r.b,enemy=target===r.a?r.b:r.a;if(![a.a,a.b].includes(enemy)&&s.groups.some(g=>g.owner===enemy&&s.hexes.find(h=>h.id===g.hex)?.owner===target))out.push({kind:"defence",a:a.a,b:a.b,text:target+" faces hostile army in controlled territory; review defence commitment"})}}
 }
 const prev=new Map((s.genesis.sites??[]).map(d=>[d.id,d.owner]));for(const d of s.sites){let p=prev.get(d.id);if(p&&p!==d.owner)out.push({kind:"occupation",a:p,b:d.owner,text:(d.name??d.id)+" changed control; review occupation / resistance"})}
 for(const z of s.sieges.filter(z=>z.status==="active")){let d=s.sites.find(d=>d.id===z.site);if(d)out.push({kind:"siege",a:z.attacker,b:d.owner,text:"Active siege at "+(d.name??d.id)+"; review peace, aid or surrender"})}
 const byHex=new Map(s.hexes.map(h=>[h.id,h])),border=new Set();
 for(const g of s.groups){
  const h=byHex.get(g.hex);if(!h)continue;
  for(const [q,r] of [[1,0],[-1,0],[0,1],[0,-1],[1,-1],[-1,1]]){
   const n=byHex.get((h.q+q)+","+(h.r+r)),b=n?.owner,k=JSON.stringify([g.owner,b]);
   if(!b||b===g.owner||s.rules.terrainCost[n.terrain]===null||political(s,g.owner,b)!=="neutral"||s.permissions.some(p=>p.actor===g.owner&&p.owner===b&&p.transit)||border.has(k))continue;
   border.add(k);out.push({kind:"border",a:g.owner,b,text:g.id+" near neutral "+b+" territory; negotiate if intending passage"});
  }
  if(g.lastSupply?.deficit>0||g.shortage>0)out.push({kind:"supply",a:g.owner,text:g.id+" has a supply shortage; consider aid or access"});
 }
 for(const e of s.events.filter(e=>e.kind==="settle"&&e.turn===s.turn)){const b=s.engagements.find(b=>b.id===e.battleId);out.push({kind:"battle",text:"Battle "+e.battleId+" settled"+(b?" at "+b.hex:"")+"; review relevant alliances or submission if decisive"})}
 for(const [f,t] of Object.entries(s.genesis.releaseTurn??{}))if(t===s.turn)out.push({kind:"arrival",a:f,text:f+" released; review commitments if relevant"});
 if(s.turn>0&&s.turn%12===0)out.push({kind:"annual",text:"Annual diplomatic review; revisit only materially changed situations."});
 return out
}
module.exports={PATIENCE,patience,alarmed,camp,terms,submitted,profile,requests,circumstances,attitudes,levels,political,view,diceOutcome,preview,apply,reviews,standing};
