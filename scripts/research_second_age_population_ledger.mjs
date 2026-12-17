// Explicit demographic accounting for the linked Second Age campaign.
// No inferred birth, training, mortality, migration, or battle rates.
function initialize(year, batches) {
  if (!Number.isSafeInteger(year) || year < 1) throw Error("year");
  const s={year,batches:JSON.parse(JSON.stringify(batches)),events:[],initial:0,initialTrained:0,births:0,trainedNew:0,deaths:0,trainedDeaths:0,emigrants:0,trainedEmigrants:0};
  for(const b of s.batches){s.initial+=b.count;if(b.trained)s.initialTrained+=b.count;}
  audit(s);return s;
}
function audit(s) {
  const ids=new Set(), eventIds=new Set();
  let living=0, trained=0, field=0, displaced=0;
  const byResidence={}, byOrigin={}, fieldByLocation={};
  const add=(o,k,n)=>{o[k]=(Object.hasOwn(o,k)?o[k]:0)+n};
  for(const b of s.batches){
    if(typeof b.id!=="string"||!b.id||ids.has(b.id)||!Number.isSafeInteger(b.count)||b.count<=0||typeof b.trained!=="boolean"||!["home","field","displaced"].includes(b.status))throw Error("invalid batch");
    for(const k of ["origin","residence","location"])if(typeof b[k]!=="string"||!b[k]||["__proto__","constructor","prototype"].includes(b[k]))throw Error("invalid "+k);
    if(b.status==="home"&&b.location!==b.residence)throw Error("home location mismatch");
    if(b.status==="field"&&!b.trained)throw Error("untrained field cohort");
    if(b.birthYear!==null&&(!Number.isSafeInteger(b.birthYear)||b.birthYear<1||b.birthYear>s.year))throw Error("birth year");
    ids.add(b.id);living+=b.count;if(b.trained)trained+=b.count;
    if(b.status==="field"){field+=b.count;add(fieldByLocation,b.location,b.count)}
    if(b.status==="displaced")displaced+=b.count;
    add(byResidence,b.residence,b.count);add(byOrigin,b.origin,b.count);
  }
  for(const e of s.events){if(eventIds.has(e.id))throw Error("duplicate event");eventIds.add(e.id)}
  for(const k of ["initial","initialTrained","births","trainedNew","deaths","trainedDeaths","emigrants","trainedEmigrants"])if(!Number.isSafeInteger(s[k])||s[k]<0)throw Error("invalid counter");
  if(living!==s.initial+s.births-s.deaths-s.emigrants||trained!==s.initialTrained+s.trainedNew-s.trainedDeaths-s.trainedEmigrants||field>trained||trained>living)throw Error("population conservation");
  return {living,trained,field,displaced,byResidence,byOrigin,fieldByLocation,deaths:s.deaths,emigrants:s.emigrants,births:s.births};
}
function apply(state,event){
  audit(state);
  const e=JSON.parse(JSON.stringify(event)),s=JSON.parse(JSON.stringify(state));
  if(typeof e.id!=="string"||!e.id||s.events.some(x=>x.id===e.id)||!Number.isSafeInteger(e.year)||e.year<s.year||!Number.isSafeInteger(e.count)||e.count<=0)throw Error("invalid event");
  if(typeof e.basis!=="string"||!e.basis)throw Error("explicit event basis required");
  s.year=e.year;
  function add(b){if(typeof e.targetId!=="string"||!e.targetId||s.batches.some(x=>x.id===e.targetId))throw Error("new unique batch id required");s.batches.push({...b,id:e.targetId,count:e.count});}
  if(e.type==="birth"){
    add({origin:e.origin,residence:e.residence,location:e.residence,status:"home",trained:false,birthYear:e.year});
    s.births+=e.count;
  } else {
    const b=s.batches.find(x=>x.id===e.sourceId);
    if(!b||b.count<e.count)throw Error("insufficient source cohort");
    const n={...b,count:e.count};
    switch(e.type){
      case "train":
        if(b.trained||b.status!=="home")throw Error("invalid training");
        n.trained=true;s.trainedNew+=e.count;break;
      case "mobilise":
        if(!b.trained||b.status!=="home")throw Error("mobilisation requires trained home population");
        n.status="field";n.location=e.location;break;
      case "move":
        if(b.status==="home")throw Error("use displace or mobilise");
        n.location=e.location;break;
      case "displace":
        if(b.status!=="home")throw Error("not home");
        n.status="displaced";n.location=e.location;break;
      case "demobilise":
        if(b.status!=="field")throw Error("not field");
        n.status=b.location===b.residence?"home":"displaced";break;
      case "settle":
        if(b.status!=="displaced")throw Error("not displaced");
        // Current location names a destination realm here; origin and training preserved.
        n.residence=b.location;n.status="home";break;
      case "death":
        if(e.cause==="battle"&&b.status!=="field")throw Error("battle deaths require field cohort");
        if(typeof e.cause!=="string"||!e.cause)throw Error("explicit cause required");
        s.deaths+=e.count;if(b.trained)s.trainedDeaths+=e.count;break;
      case "emigrate":
        if(b.status==="field")throw Error("demobilise before emigration");
        s.emigrants+=e.count;if(b.trained)s.trainedEmigrants+=e.count;break;
      default:throw Error("unknown event");
    }
    if(!["death","emigrate"].includes(e.type))add(n);
    b.count-=e.count;s.batches=s.batches.filter(x=>x.count>0);
  }
  s.events.push(e);audit(s);return s;
}
function runFixture(){
  // Synthetic control, deliberately NOT a proposed historical battle or growth rate.
  let s=initialize(1693,[
    {id:"er_c",origin:"Eregion",residence:"Eregion",location:"Eregion",status:"home",trained:false,count:800,birthYear:null},
    {id:"er_t",origin:"Eregion",residence:"Eregion",location:"Eregion",status:"home",trained:true,count:200,birthYear:null},
    {id:"li_c",origin:"Lindon",residence:"Lindon",location:"Lindon",status:"home",trained:false,count:600,birthYear:null},
    {id:"li_t",origin:"Lindon",residence:"Lindon",location:"Lindon",status:"home",trained:true,count:200,birthYear:null}
  ]);
  const events=[
    {year:1695,type:"mobilise",sourceId:"er_t",targetId:"er_a",count:120,location:"Eregion"},
    {year:1695,type:"mobilise",sourceId:"li_t",targetId:"li_a",count:80,location:"Eregion"},
    {year:1697,type:"death",sourceId:"er_a",count:60,cause:"battle"},
    {year:1697,type:"death",sourceId:"li_a",count:20,cause:"battle"},
    {year:1697,type:"displace",sourceId:"er_c",targetId:"er_r1",count:200,location:"Imladris"},
    {year:1697,type:"displace",sourceId:"er_c",targetId:"er_r2",count:100,location:"Lorinand"},
    {year:1697,type:"settle",sourceId:"er_r1",targetId:"im_c",count:200},
    {year:1697,type:"settle",sourceId:"er_r2",targetId:"lo_c",count:100},
    {year:1697,type:"move",sourceId:"er_a",targetId:"er_im_a",count:60,location:"Imladris"},
    {year:1697,type:"move",sourceId:"li_a",targetId:"li_im_a",count:60,location:"Imladris"},
    {year:1701,type:"demobilise",sourceId:"er_im_a",targetId:"er_im_d",count:60},
    {year:1701,type:"settle",sourceId:"er_im_d",targetId:"im_er_t",count:60},
    {year:1701,type:"demobilise",sourceId:"li_im_a",targetId:"li_im_d",count:60},
    {year:1701,type:"settle",sourceId:"li_im_d",targetId:"im_li_t",count:60},
    {year:1800,type:"birth",targetId:"im_birth",origin:"Imladris",residence:"Imladris",count:10},
    {year:1900,type:"train",sourceId:"im_birth",targetId:"im_young_t",count:5},
    {year:2000,type:"emigrate",sourceId:"im_er_t",count:10},
    {year:3429,type:"death",sourceId:"li_t",count:2,cause:"explicit nonbattle fixture"}
  ].map((e,i)=>({...e,id:"fixture-"+i,basis:"SYNTHETIC_TEST"}));
  const snapshots=[];
  for(const e of events){const before=JSON.stringify(s);const next=apply(s,e);if(JSON.stringify(s)!==before)throw Error("mutated source");s=next;if([3,7,13,17].includes(Number(e.id.slice(8))))snapshots.push({after:e.id,year:e.year,...audit(s)});}
  const end=audit(s);
  if(end.living!==1718||end.trained!==313||end.field!==0||end.displaced!==0||end.byResidence.Imladris!==320||end.byResidence.Lorinand!==100||end.byOrigin.Eregion!==930||end.byOrigin.Lindon!==778||end.byOrigin.Imladris!==10)throw Error("fixture totals "+JSON.stringify(end));
  let rejected=0;
  for(const event of [
    {id:"bad1",year:3429,type:"mobilise",sourceId:"im_c",targetId:"bad",count:1,location:"Imladris"},
    {id:"bad2",year:3429,type:"death",sourceId:"im_c",count:1,cause:"battle"},
    {id:"bad3",year:3429,type:"displace",sourceId:"im_c",targetId:"bad",count:201,location:"Lindon"},
    {id:"fixture-0",year:3429,type:"birth",targetId:"bad",origin:"Lindon",residence:"Lindon",count:1},
    {id:"bad4",year:3428,type:"birth",targetId:"bad",origin:"Lindon",residence:"Lindon",count:1},
    {id:"bad5",year:3429,type:"settle",sourceId:"im_c",targetId:"bad",count:1},
    {id:"bad6",year:3429,type:"birth",targetId:"im_c",origin:"Lindon",residence:"Lindon",count:1}
  ]){const before=JSON.stringify(s);let failed=false;try{apply(s,{...event,basis:"SYNTHETIC_TEST"})}catch{failed=true}if(!failed||JSON.stringify(s)!==before)throw Error("negative test");rejected++;}
  return {snapshots,final:end,events:events.length,rejected};
}
export {initialize,audit,apply,runFixture};
