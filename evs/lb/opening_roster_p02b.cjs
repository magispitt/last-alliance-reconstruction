"use strict";
// Pure planning component: consumes immutable v81a source lots, not campaign orders.
const assert=require("node:assert/strict");
const SCHEMA="EVS-opening-roster-p02b-v1",LIMIT=10000;
const cmp=(a,b)=>a<b?-1:a>b?1:0,sum=(a,f)=>a.reduce((n,x)=>n+f(x),0);
const mounted=c=>c.domain==="personnel"&&c.code&&["HC","LC","CA"].includes(c.code.slice(1));
const companion=c=>["pairedMount","crew","marauderCrew"].includes(c.kind);
const combat=c=>c.domain==="personnel"&&!["crew","administrative","marauderCrew"].includes(c.kind)||c.domain==="creature"&&!["pairedMount","draft","mount"].includes(c.kind);
function index(rows,key){const m=new Map();for(const r of rows){assert(!m.has(r[key]),"duplicate "+key);m.set(r[key],r)}return m}
function context(source,econ){
  assert.equal(econ.schema,"EVS-economic-input-p02a-v1");
  const cohorts=index(source.cohorts,"id"),sites=index(source.sites,"id"),groups=index(source.groups,"id"),catalog=index(source.catalog,"id"),home=new Set(econ.factions);
  const lots=source.lots.map((l,i)=>{const c=cohorts.get(l.cohortId);assert(c&&l.owner===c.faction&&l.custodian===l.owner&&["ready","inactive"].includes(l.status)&&Number.isSafeInteger(l.quantity)&&l.quantity>0,"unavailable/nonopening source lot");
    const g=l.place.startsWith("group:")?groups.get(l.place.slice(6)):null,d=g?source.sites.find(s=>s.hex===g.hex&&s.owner===l.owner):sites.get(l.place.slice(5));
    assert(d&&d.owner===l.owner,"lot has no own source anchor");
    return {i,id:l.id,cohortId:c.id,owner:l.owner,anchor:d.id,place:l.place,status:l.status,quantity:l.quantity,c};
  });
  assert.equal(new Set(lots.map(l=>l.id)).size,lots.length);for(const c of cohorts.values())assert.equal(sum(lots.filter(l=>l.c===c),l=>l.quantity),c.quantity,c.id);
  const ref=index(econ.actorReference,"actor");for(const f of home)assert.equal(sum(lots.filter(l=>l.owner===f&&!l.c.conditional&&l.c.domain==="personnel"),l=>l.quantity),Number(ref.get(f).v81_total_personnel),f);
  return {lots,cohorts,sites,catalog,home,ref};
}
function category(l,source,home){
  if(l.c.conditional||l.c.domain==="nonfield")return "conditional";
  if((source.releaseTurn[l.owner]??0)>0)return "delayed";
  assert(home.has(l.owner),"unexpected ordinary actor "+l.owner);
  if(l.c.kind==="administrative")return "administrative";
  return "available";
}
function requirements(c,catalog){
  if(mounted(c))return [{role:"mount",per:1,match:x=>x.kind==="pairedMount"&&x.profile===c.profile}];
  if(["artillery","ram","mumak","chariot"].includes(c.kind)){
    const spec=catalog.get(c.stockId);assert(spec&&Number.isSafeInteger(spec.crewPer)&&spec.crewPer>0,"missing crew rule "+c.stockId);
    const req=[{role:"crew",per:spec.crewPer,match:x=>x.kind==="crew"&&(c.kind==="mumak"?x.profile==="mumcrew":x.sourceRow===c.sourceRow&&x.profile===c.profile)}];
    if(spec.requiresTroll)req.push({role:"operator",per:1,match:x=>x.kind==="giant"&&x.profile==="troll"});
    return req;
  }
  if(c.kind==="marauder")return [{role:"rider",per:3,match:x=>x.kind==="marauderCrew"}];
  return [];
}
function upkeep(parts,ctx,rules){
  const totals={personnel:0,creatures:0,hardware:0,nonfield:0,mountedRiders:0,pairedMounts:0,foot:0,heroes:0,crew:0,admin:0,embedded:0,magic:0,mumak:0,marauder:0,artillery:0,ram:0,chariot:0};
  for(const p of parts){const c=ctx.lots[p.lot].c,n=p.quantity;totals[{personnel:"personnel",creature:"creatures",hardware:"hardware",nonfield:"nonfield"}[c.domain]]+=n;
    if(c.domain==="personnel"){
      if(mounted(c))totals.mountedRiders+=n;
      else if(c.kind==="hero")totals.heroes+=n;
      else if(["crew","marauderCrew"].includes(c.kind))totals.crew+=n;
      else if(c.kind==="administrative")totals.admin+=n;
      else totals.foot+=n;
    }
    for(const [kind,key] of [["pairedMount","pairedMounts"],["embedded","embedded"],["magic","magic"],["mumak","mumak"],["marauder","marauder"],["artillery","artillery"],["ram","ram"],["chariot","chariot"]])if(c.kind===kind)totals[key]+=n;
  }
  const dailySP=totals.personnel*rules.personFood+totals.creatures*rules.creatureFood+totals.hardware*rules.hardwareFood;
  return {...totals,physicalSlots:totals.personnel+totals.creatures+totals.hardware,dailySP,monthlySP:dailySP*rules.monthDays,legacyCarry60dSP:dailySP*60};
}
function members(p){return [{lot:p.primary,quantity:p.quantity},...p.companions]}
function make(source,econ){
  const ctx=context(source,econ),left=ctx.lots.map(l=>l.quantity),{lots,sites,catalog,home}=ctx;
  const available=lots.filter(l=>category(l,source,home)==="available");
  const order=(a,b)=>cmp(a.anchor,b.anchor)||cmp(a.c.id,b.c.id)||cmp(a.id,b.id);
  const sorted=[...available].sort(order),packets=new Map(),siteService=[],held=[],reserves=[];
  function take(owner,anchor,match,n){let result=[];const pool=sorted.filter(l=>l.owner===owner&&left[l.i]>0&&match(l.c)).sort((a,b)=>Number(b.anchor===anchor)-Number(a.anchor===anchor)||order(a,b));
    for(const l of pool){let q=Math.min(n,left[l.i]);if(q){left[l.i]-=q;n-=q;result.push({lot:l.i,quantity:q})}if(!n)break}assert.equal(n,0,"missing compatible existing package "+owner+" "+anchor);return result;
  }
  // Consume primary special packages first so Troll operators cannot be allocated twice.
  const special=sorted.filter(l=>["artillery","ram","mumak","marauder","chariot"].includes(l.c.kind));
  const primaries=[...special,...sorted.filter(l=>!special.includes(l)&&!companion(l.c)&&l.c.kind!=="giant"),...sorted.filter(l=>l.c.kind==="giant")];
  for(const l of primaries){
    const n=left[l.i];if(!n)continue;left[l.i]=0;
    const req=requirements(l.c,catalog),parts=req.map(r=>({role:r.role,per:r.per,parts:take(l.owner,l.anchor,r.match,n*r.per)}));
    const p={primary:l.i,quantity:n,parts,weight:1+sum(req,r=>r.per)};
    // Chariot draft animals are not in the preserved physical ledger. Keep the
    // actual vehicle/crew package at its own site without treating rider mounts
    // as draft animals. Mobilised crew consume normal personnel upkeep.
    if(l.c.kind==="chariot"){
      const crew=parts.flatMap(r=>r.parts.map(x=>({...x,role:r.role})));held.push({site:l.anchor,owner:l.owner,primary:l.i,quantity:n,companions:crew,reason:"no confirmed physical draught team",minimumDraftMissing:2*n,fourHorseAlternative:4*n});
      for(const x of crew)siteService.push({site:l.anchor,owner:l.owner,lot:x.lot,quantity:x.quantity,reason:"mobilised chariot crew; vehicle held pending draught"});
      continue;
    }
    // The already-approved werewolf fortress establishment is physically
    // nonconditional in v81a. Begin active at the existing fortified anchors.
    if(l.c.kind==="beast"&&l.c.profile==="werewolf"){
      assert(sites.get(l.anchor).fort>0);siteService.push({site:l.anchor,owner:l.owner,lot:l.i,quantity:n,reason:"active fortress establishment"});continue;
    }
    if(!packets.has(l.anchor))packets.set(l.anchor,[]);packets.get(l.anchor).push(p);
  }
  for(const l of lots){const k=category(l,source,home);if(k!=="available"){assert.equal(left[l.i],l.quantity);reserves.push({lot:l.i,quantity:l.quantity,site:l.anchor,reason:k,...(k==="delayed"?{releaseTurn:source.releaseTurn[l.owner]}:{})});left[l.i]=0}}
  assert(left.every(n=>n===0),"unassigned ordinary companion or force");
  const formations=[];
  for(const [site,ps] of [...packets].sort((a,b)=>cmp(a[0],b[0]))){
    const d=sites.get(site),bins=[];
    const total=sum(ps,p=>p.quantity*p.weight),minimum=Math.ceil(total/LIMIT);
    function newBin(){const b={id:"p02b-"+site+"-"+String(bins.length+1).padStart(3,"0"),site,owner:d.owner,hex:d.hex,fort:d.fort,slots:0,packages:[]};bins.push(b);return b}
    for(let i=0;i<minimum;i++)newBin();
    // Existing specials/heroes and embedded roles precede ordinary remainders.
    // Largest-free-space deterministic packing spreads scarce assets; no claim
    // of historically fixed organization or a minimum-column optimum.
    function priority(p){const c=lots[p.primary].c;return ["artillery","ram","mumak","marauder"].includes(c.kind)?0:c.kind==="hero"?1:c.roleStockId?2:3}
    ps.sort((a,b)=>priority(a)-priority(b)||cmp(lots[a.primary].id,lots[b.primary].id));
    for(const p of ps){let rem=p.quantity;let demand=p.parts.map(r=>({...r,parts:r.parts.map(x=>({...x}))}));
      while(rem){let b=[...bins].filter(g=>LIMIT-g.slots>=p.weight).sort((a,b)=>a.slots-b.slots||cmp(a.id,b.id))[0]??newBin();
        const q=Math.min(rem,Math.floor((LIMIT-b.slots)/p.weight));assert(q>0);const companions=[];
        for(const r of demand){let n=q*r.per;for(const a of r.parts){const x=Math.min(n,a.quantity);if(x){a.quantity-=x;n-=x;companions.push({lot:a.lot,quantity:x,role:r.role})}if(!n)break}assert.equal(n,0)}
        b.packages.push({primary:p.primary,quantity:q,companions});b.slots+=q*p.weight;rem-=q;
      }
      assert(demand.every(r=>r.parts.every(x=>x.quantity===0)));
    }
    for(const b of bins){assert(b.packages.length);const parts=b.packages.flatMap(members),metrics=upkeep(parts,ctx,source.rules);assert.equal(metrics.physicalSlots,b.slots);formations.push({...b,metrics})}
  }
  const manifest={schema:SCHEMA,policy:{physicalSlotCap:LIMIT,slotDefinition:"personnel + creatures including paired mounts + hardware; conservative inherited 10000 ceiling, not a v81a hard validator",carryReferenceDays:60,location:"existing own domestic anchors, draft-dependent hardware held at home, no live relocation"},rules:source.rules,
    sourceLots:lots.map(({c,...l})=>l),formations,siteService,held,reserves};
  manifest.factions=summarize(manifest,ctx,source,econ);
  validate(manifest,source,econ);
  return manifest;
}
function summarize(manifest,ctx,source,econ){
  const {lots,home,ref}=ctx,byFaction=[];
  for(const f of home){
    const gs=manifest.formations.filter(g=>g.owner===f),ss=manifest.siteService.filter(x=>x.owner===f),hs=manifest.held.filter(x=>x.owner===f),rs=manifest.reserves.filter(x=>lots[x.lot].owner===f);
    const field=upkeep(gs.flatMap(g=>g.packages.flatMap(members)),ctx,source.rules),support=upkeep(ss,ctx,source.rules),hold=upkeep(hs.map(x=>({lot:x.primary,quantity:x.quantity})),ctx,source.rules),reserve=upkeep(rs,ctx,source.rules);
    const monthlyAllocation=Number(ref.get(f).new_monthly_home_production);
    byFaction.push({faction:f,personnelReference:Number(ref.get(f).v81_total_personnel),formationCount:gs.length,field,support,heldHardware:hold.hardware,adminReserve:reserve.admin,
      activePersonnel:field.personnel+support.personnel,activeCreatures:field.creatures+support.creatures,activeHardware:field.hardware,activeDailySP:field.dailySP+support.dailySP,activeMonthlySP:field.monthlySP+support.monthlySP,monthlyAllocation,monthlyRationMargin:monthlyAllocation-field.monthlySP-support.monthlySP,minimumDraftMissing:sum(hs,x=>x.minimumDraftMissing)});
  }return byFaction;
}
function validate(m,source,econ){
  const ctx=context(source,econ),{lots,sites,catalog,home}=ctx,seen=new Map(),groupIDs=new Set(),supportIDs=new Map();
  assert.equal(m.schema,SCHEMA);assert.equal(m.policy.physicalSlotCap,LIMIT);assert.deepEqual(m.rules,source.rules);
  assert.deepEqual(m.sourceLots,lots.map(({c,...l})=>l),"source lineage changed");
  function account(i,n,owner,target,expected){
    const l=lots[i];assert(l&&l.owner===owner&&Number.isSafeInteger(n)&&n>0,"invalid lot movement");
    assert(sites.has(target)&&sites.get(target).owner===owner,"foreign target");
    assert.equal(category(l,source,home),expected,"inactive/conditional/administrative source activation");
    const count=(seen.get(i)??0)+n;assert(count<=l.quantity,"source lot overdraw "+l.id);seen.set(i,count);return l;
  }
  function validatePackage(p,owner,site,isHeld){
    const l=account(p.primary,p.quantity,owner,site,"available"),c=l.c;assert(!companion(c),"orphan companion primary");
    assert.equal(c.kind==="chariot",isHeld,"chariot must remain held without draught");
    const req=requirements(c,catalog);
    for(const x of p.companions){const r=req.find(r=>r.role===x.role),y=lots[x.lot];assert(r&&y&&r.match(y.c)&&y.owner===owner,"incompatible package");
      if(isHeld){let k=JSON.stringify([site,x.lot]);supportIDs.set(k,(supportIDs.get(k)??0)+x.quantity)}
      else account(x.lot,x.quantity,owner,site,"available");
    }
    for(const r of req)assert.equal(sum(p.companions.filter(x=>x.role===r.role),x=>x.quantity),p.quantity*r.per,"package quantity mismatch "+c.stockId);
  }
  for(const g of m.formations){
    assert(!groupIDs.has(g.id)&&g.packages.length&&sites.get(g.site)?.owner===g.owner&&g.hex===sites.get(g.site).hex&&g.fort===sites.get(g.site).fort,"invalid formation");groupIDs.add(g.id);
    for(const p of g.packages)validatePackage(p,g.owner,g.site,false);
    const part=g.packages.flatMap(members),totals=upkeep(part,ctx,source.rules);assert.deepEqual(g.metrics,totals);assert(totals.physicalSlots>0&&totals.physicalSlots<=LIMIT&&g.slots===totals.physicalSlots,"formation capacity");
    assert(part.some(p=>combat(lots[p.lot].c)),"support-only marching formation");
    assert.equal(totals.mountedRiders,totals.pairedMounts,"mounted force mismatch");
  }
  for(const x of m.held){validatePackage(x,x.owner,x.site,true);assert.equal(x.minimumDraftMissing,2*x.quantity);assert.equal(x.fourHorseAlternative,4*x.quantity)}
  for(const x of m.siteService){const l=account(x.lot,x.quantity,x.owner,x.site,"available");
    if(l.c.kind==="crew"){const k=JSON.stringify([x.site,x.lot]),n=supportIDs.get(k)??0;assert(n>=x.quantity,"orphan held vehicle crew");supportIDs.set(k,n-x.quantity)}
    else assert(l.c.kind==="beast"&&l.c.profile==="werewolf"&&sites.get(x.site).fort>0,"unapproved static assignment");
  }
  assert([...supportIDs.values()].every(n=>n===0),"missing active held crew");
  for(const x of m.reserves){const l=lots[x.lot],k=category(l,source,home);assert(k!=="available"&&x.reason===k&&x.site===l.anchor);account(x.lot,x.quantity,l.owner,x.site,k);if(k==="delayed")assert.equal(x.releaseTurn,source.releaseTurn[l.owner])}
  for(const l of lots)assert.equal(seen.get(l.i),l.quantity,"lot not conserved");
  assert.deepEqual(m.factions,summarize(m,ctx,source,econ));
  return true;
}
module.exports={SCHEMA,LIMIT,mounted,make,validate,upkeep};
