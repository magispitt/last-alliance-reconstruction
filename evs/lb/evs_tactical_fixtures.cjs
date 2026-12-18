"use strict";
// Artificial exercises using real reference stock IDs; not historical mobilisation.
function fixtures(T,ledger){
 const rows=T.catalog(ledger),find=f=>{let x=rows.find(f);if(!x)throw Error("missing fixture source: "+f);return x};
 const row=(k,n,p)=>find(x=>x.kind===k&&x.quantity>=n&&(!p||x.profile===p)),ind=n=>find(x=>x.id==="independent:"+n);
 function builder(name){
  let config={startTurn:2,AL:4,units:[0,1].flatMap(side=>Array.from({length:8},(_,i)=>({id:side+":"+i,side,zone:(side?12:7)+(i<4?0:i<7?1:-1),facing:side?0:2,code:"AHI"}))),generals:[]},request={M:1,commitments:[],allocations:[]};
  function part(r,n,side){let x=request.commitments.find(c=>c.stockId===r.id);if(x){if(x.side!==side)throw Error("fixture stock across sides");x.quantity+=n}else request.commitments.push({stockId:r.id,quantity:n,side,locationEvidence:"Artificial fixture; no historical mobilisation asserted.",...(r.conditional?{mobilizationConfirmed:true}:{})});return {stockId:r.id,quantity:n}}
  function crew(r,n,side){let c=r.kind==="mumak"?row("crew",n*13,"mumcrew"):find(x=>x.kind==="crew"&&x.faction===r.faction&&x.sourceRow===r.sourceRow);return {crewParts:[part(c,n*r.crewPer,side)],crewConfirmed:n*r.crewPer,crewEvidence:"Synthetic paired crew exercise"}}
  function add(id,r,n,side,target,mode="support",extra={}){request.allocations.push({id,mode,side,parts:[part(r,n,side)],...(target!==null?{target}:{}),...extra});return request.allocations.at(-1)}
  function code(target,c){config.units.find(u=>u.id===target).code=c}
  function packet(id,r,n,side,target,c,extra={}){code(target,c);add(id,r,n,side,target,"counter",extra)}
  function result(){return {name,config:T.prepare(ledger,config,request),input:{config,request}}}
  return {config,request,part,crew,add,code,packet,result};
 }
 let a=builder("Native special packages"),mum=row("mumak",10),ch=row("chariot",100);
 a.packet("mumak",mum,10,0,"0:0","IEL",a.crew(mum,10,0));
 a.packet("chariots",ch,100,1,"1:0","ACH",{...a.crew(ch,100,1),horsesPerVehicle:2,draughtConfirmed:200,draughtEvidence:"Synthetic draft teams; not established campaign inventory"});
 a.packet("troll-formation",row("giant",50,"troll"),50,1,"1:1","AHI");
 a.packet("spider-formation",ind(15),250,1,"1:2","ALC");
 a.code("0:4","AHC");a.add("paired-mounts",row("pairedMount",250),250,0,"0:4","embedded",{includedInHost:true});
 let b=builder("Attached monsters and flying support");
 b.add("ent-support",ind(4),50,0,"0:0");b.add("eagles",ind(9),10,0,"0:4");
 b.add("warg-pack",row("beast",84,"pack"),84,1,"1:0");
 b.add("spider-queens",ind(16),10,1,"1:1");b.add("bats",ind(23),5,1,"1:2");b.add("balrog",ind(31),1,1,"1:4");b.add("dragon",ind(28),1,1,"1:5");b.add("magic-dragon",ind(29),1,1,"1:6");
 let c=builder("Artillery, heroes and magic"),art=row("artillery",10,"dball"),cat=row("artillery",10,"cat");
 c.add("ballista",art,10,0,"0:0","support",c.crew(art,10,0));
 c.add("catapults",cat,10,1,"1:0","support",{...c.crew(cat,10,1),trollParts:[c.part(row("giant",50,"troll"),10,1)]});
 c.add("casters",row("magic",10),10,0,"0:1","support",{includedInHost:true});
 c.config.generals=[{id:"Elrond",side:0,code:"IC",zone:7},{id:"Sauron",side:1,code:"BC",zone:12}];
 c.add("elrond",find(x=>x.kind==="hero"&&x.label==="Elrond"),1,0,"Elrond","general",{magicHost:"0:0"});c.add("sauron",find(x=>x.kind==="hero"&&x.label==="Sauron"),1,1,"Sauron","general",{magicHost:"1:0"});c.add("champion",find(x=>x.kind==="hero"&&x.label==="King's Champions"),1,0,"0:4");
 let d=builder("Conditional encounter and siege handoffs"),ram=row("ram",2);
 d.add("ram",ram,2,1,null,"siege",{system:"WotR",reason:"Artificial siege outside field battle",...d.crew(ram,2,1)});
 d.add("marauder",row("marauder",2),2,1,null,"encounter",{system:"SBG",reason:"Small three-rider teams",riderParts:[d.part(row("marauderCrew",6),6,1)]});
 for(let [id,n] of [["watcher",38],["shade",46],["fell-beast",40]])d.add(id,ind(n),1,1,null,"encounter",{system:"SBG",reason:"Local encounter; not an LB formation"});
 return [a.result(),b.result(),c.result(),d.result()];
}
module.exports=fixtures;
