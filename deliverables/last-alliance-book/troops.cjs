"use strict";
// The armies of the opening in words and numbers: troop types with their grade and prices, and what each force is worth.
const D=require("./data.cjs"),fs=require("node:fs"),K=require(D.R+"lb/campaign_commitment.cjs"),M=require(D.R+"lb/evs_tactical_manifest.cjs"),s=D.state;
// The computer player's own weights (evs/browser/suggest.js), read from its source so that they cannot drift apart.
const text=fs.readFileSync(D.R+"browser/suggest.js","utf8"),grab=(re,what)=>{const m=re.exec(text);if(!m)throw Error("suggest.js no longer has "+what);return Function("return "+m[1])()};
const WEIGHT=grab(/const WEIGHT=Object\.freeze\((\{[^}]*\})\)/,"WEIGHT"),BEAST=grab(/const CREATURE=Object\.freeze\((\{.*?\}\})\)/,"CREATURE"),LEAD=grab(/lead:Object\.freeze\((\{[^}]*\})\)/,"lead"),GROUND=grab(/(\{hills:[^}]*?pass:[\d.]+)/.exec(text)?/(\{hills:[^}]*?pass:[\d.]+\})/:/hills:([\d.]+),river:[\d.]+,pass/,"ground");
const worth=code=>WEIGHT[code]?WEIGHT[code]*500/K.nominal(code,1):0;
const refs=new Map();for(const r of D.refs){const k=r.faction+"|"+r.pool;(refs.get(k)??refs.set(k,[]).get(k)).push(r)}
const LEADER=/captain|banner|musician|taskmaster|stormcaller|shaman|champion|scribe|dragon knight|fixed host/i;
const clean=n=>n.replace(/^Released /,"").replace(/\s*\([^)]*\)/g,"").replace(/ analogue\b/i,"").trim();
function kind(faction,pool){const rs=refs.get(faction+"|"+pool)??[],sbg=rs.find(r=>r.system==="SBG"&&!LEADER.test(r.role)),w=rs.find(r=>r.system==="WotR");
 return {name:clean(sbg?.role??w?.profile??pool),sbg:sbg?.points??null,sbgProfile:sbg?.profile??null,wotr:w?.points??null,wotrProfile:w?.profile??null,size:w?.size??null}}
const lots=new Map();for(const l of s.roster.lots)(lots.get(l.place)??lots.set(l.place,[]).get(l.place)).push(l);
const catalog=new Map(M.catalog(D.start&&require(D.R+"lb/troop_grades.cjs").forCampaign(D.ledger,s)).filter(r=>r.generalCode).map(r=>[r.id,r]));
// One force: people, riders' horses, beasts, engines, heroes, food a day, strength.
function force(groups){const o={people:0,mounts:0,beasts:{},engines:0,heroes:[],strength:0,eats:0,best:0,types:new Map()};
 for(const g of groups)for(const l of lots.get("group:"+g.id)??lots.get(g.id)??[]){const c=D.cohort.get(l.cohortId),n=l.quantity;
  if(c.domain==="personnel"){o.people+=n;o.eats+=n}else if(c.domain==="creature"){o.eats+=2*n;if(c.kind==="pairedMount")o.mounts+=n;else o.beasts[c.kind]=(o.beasts[c.kind]??0)+n}else o.engines+=n;
  if(c.kind==="ordinary"&&!c.roleStockId)o.strength+=n*worth(c.code);if(BEAST[c.kind])o.strength+=n*BEAST[c.kind].worth;
  if(c.kind==="hero"){o.heroes.push(clean(c.label)+(n>1?" ("+n+")":""));const e=catalog.get(c.stockId);if(e)o.best=Math.max(o.best,LEAD[e.generalCode[0]]??0)}
  else if(c.kind!=="pairedMount"){const k=c.profile+"|"+(c.kind==="crew"?"crew":c.code||c.kind),t=o.types.get(k)??{profile:c.profile,code:c.code,kind:["ordinary","embedded","magic"].includes(c.kind)?"soldiers":c.kind,faction:c.faction,n:0};t.n+=n;o.types.set(k,t)}}
 o.strength=o.strength*(1+o.best);return o}
module.exports={force,kind,worth,refs,clean,WEIGHT,BEAST,LEAD,lots};
