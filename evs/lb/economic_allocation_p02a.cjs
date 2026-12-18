"use strict";
// Pure accounting component; not installed into v81a's opening or turn loop.
// Value and population are exact integer millionths. 0.0225 / 0.00085 = 450/17.
const SCHEMA="EVS-economic-input-p02a-v1";
const POLICY=Object.freeze({rateNumerator:225,rateDenominator:10000,
  numeraireMicroTgve:850,months:12,monthDays:30,valueScale:1000000,
  productivity:"population-coupled",economy:"unified-all-sector",
  issue:"floor-annual-then-floor-monthly-per-authorised-node"});
const DEN=17000000n,NUM=450n;
function check(ok,message){if(!ok)throw Error(message)}
function nat(n,label){check(Number.isSafeInteger(n)&&n>=0,label+" must be a safe nonnegative integer");return n}
function add(a,b,label){return nat(a+b,label)}
function toMicro(s){
  check(typeof s==="string"&&/^\d+(?:\.\d{1,6})?$/.test(s),"invalid fixed-point decimal: "+s);
  const [whole,frac=""]=s.split(".");
  return nat(Number(BigInt(whole)*1000000n+BigInt(frac.padEnd(6,"0"))),"micro amount");
}
function annual(valueMicro){return nat(Number(BigInt(nat(valueMicro,"value"))*NUM/DEN),"annual SP")}
function fractionalNumerator(valueMicro){return Number(BigInt(nat(valueMicro,"value"))*NUM%DEN)}
function creditKey(c){return JSON.stringify([c.sourceGroup,c.economicActor,c.eligibility,c.site,c.reason])}
const cmp=(a,b)=>a<b?-1:a>b?1:0;
function allocate(input){
  check(input?.schema===SCHEMA&&input.policy&&Object.keys(POLICY).every(k=>input.policy[k]===POLICY[k]),"unsupported policy/schema");
  check(Array.isArray(input.factions)&&input.factions.length===30&&Array.isArray(input.nodes)&&Array.isArray(input.credits),"missing economic input");
  const factions=new Map(),nodes=new Map(),seen=new Set(),scope={assignedMicro:0,unissuedIncludedMicro:0,withheldMicro:0,assignedPopulationMicro:0,unissuedIncludedPopulationMicro:0,withheldPopulationMicro:0,recordCount:0},unissued=new Map(),account=new Map();
  for(const name of input.factions){check(typeof name==="string"&&name&&!factions.has(name),"duplicate faction");factions.set(name,{faction:name,assignedValueMicro:0,annualSP:0,monthlySP:0,annualUnissuedWholeSP:0,fractionalAnnualNumerator:0})}
  for(const n of input.nodes){check(n?.id&&factions.has(n.owner)&&!nodes.has(n.id)&&Array.isArray(n.authorizedAccounts)&&new Set(n.authorizedAccounts).size===n.authorizedAccounts.length,"invalid/duplicate node");nodes.set(n.id,{id:n.id,owner:n.owner,allowed:new Set(n.authorizedAccounts),assignedValueMicro:0,assignedPopulationMicro:0,records:0})}
  for(const c of input.credits){
    check(typeof c.sourceGroup==="string"&&c.sourceGroup&&typeof c.economicActor==="string"&&typeof c.eligibility==="string"&&typeof c.site==="string"&&typeof c.reason==="string"&&c.id===creditKey(c)&&!seen.has(c.id),"invalid or duplicate credit");
    seen.add(c.id);const v=nat(c.valueMicro,"credit value"),p=nat(c.populationMicro,"credit population"),r=nat(c.records,"credit records");
    check(r>0,"empty credit");scope.recordCount=add(scope.recordCount,r,"record count");
    let k;
    if(c.site){
      const n=nodes.get(c.site);
      check(c.eligibility==="included"&&!c.reason&&n&&n.allowed.has(c.economicActor),"unauthorised credit "+c.id);
      n.assignedValueMicro=add(n.assignedValueMicro,v,"node value");n.assignedPopulationMicro=add(n.assignedPopulationMicro,p,"node population");n.records=add(n.records,r,"node records");k="assigned";
    }else{
      check(c.reason,"unissued credit needs explicit reason");k=c.eligibility==="included"?"unissuedIncluded":"withheld";
      const u=unissued.get(c.reason)??{reason:c.reason,scope:k,valueMicro:0,populationMicro:0,records:0};
      check(u.scope===k,"ambiguous unissued reason");u.valueMicro=add(u.valueMicro,v,"withheld value");u.populationMicro=add(u.populationMicro,p,"withheld population");u.records=add(u.records,r,"withheld records");unissued.set(c.reason,u);
    }
    scope[k+"Micro"]=add(scope[k+"Micro"],v,"scope value");scope[k+"PopulationMicro"]=add(scope[k+"PopulationMicro"],p,"scope population");
    if(c.eligibility==="included"){const a=account.get(c.economicActor)??{account:c.economicActor,includedValueMicro:0,assignedValueMicro:0,unissuedValueMicro:0};a.includedValueMicro=add(a.includedValueMicro,v,"account total");const key=c.site?"assignedValueMicro":"unissuedValueMicro";a[key]=add(a[key],v,"account subtotal");account.set(c.economicActor,a)}
  }
  // The source-account ceiling is not a second fiscal credit; issue only once by recipient node.
  const siteAllocations=[...nodes.values()].sort((a,b)=>cmp(a.id,b.id)).map(({allowed,...n})=>{
    const annualSP=annual(n.assignedValueMicro),monthlySP=Math.floor(annualSP/POLICY.months),annualUnissuedWholeSP=annualSP-monthlySP*POLICY.months,fractionalAnnualNumerator=fractionalNumerator(n.assignedValueMicro);
    const f=factions.get(n.owner);
    for(const [k,v] of Object.entries({assignedValueMicro:n.assignedValueMicro,annualSP,monthlySP,annualUnissuedWholeSP,fractionalAnnualNumerator}))f[k]=add(f[k],v,"faction "+k);
    return {...n,annualSP,monthlySP,annualUnissuedWholeSP,fractionalAnnualNumerator};
  });
  const factionAllocations=[...factions.values()],totals={annualSP:0,monthlySP:0,annualUnissuedWholeSP:0,fractionalAnnualNumerator:0};
  for(const f of factionAllocations)for(const k of Object.keys(totals))totals[k]=add(totals[k],f[k],"total "+k);
  check(totals.annualSP===totals.monthlySP*POLICY.months+totals.annualUnissuedWholeSP,"annual-monthly mismatch");
  check(BigInt(scope.assignedMicro)*NUM===BigInt(totals.annualSP)*DEN+BigInt(totals.fractionalAnnualNumerator),"annual fractional mismatch");
  check(Object.entries(scope).every(([k,v])=>v===input.expectedScope?.[k]),"input source scope does not conserve");
  return {scope,totals:{...totals,fractionalAnnualDenominator:Number(DEN)},siteAllocations,factionAllocations,
    accounts:[...account.values()].sort((a,b)=>cmp(a.account,b.account)).map(a=>({...a,ceilingSP:annual(a.includedValueMicro)})),
    unissued:[...unissued.values()].sort((a,b)=>cmp(a.reason,b.reason))};
}
// Read-only issue manifest for the existing 30-day month calendar. Site is the
// only spendable recipient; faction/account totals above are audit views.
// P02E must persist IDs in the authoritative turn journal and apply each once.
// Repeated calls here never mutate a stock or grant a second payment.
function monthlyIssuePlan(input,monthIndex){
  nat(monthIndex,"month index");return allocate(input).siteAllocations.filter(x=>x.monthlySP>0).map(x=>({
    id:JSON.stringify([SCHEMA,monthIndex,x.id]),monthIndex,site:x.id,owner:x.owner,quantity:x.monthlySP
  }));
}
module.exports={SCHEMA,POLICY,toMicro,annual,creditKey,allocate,monthlyIssuePlan};
