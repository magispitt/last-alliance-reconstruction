"use strict";
// Restore the user's v42 geographic state. Keep v55a's roster/food allocation,
// and preserve legacy authority where no approved modern sub-boundary exists.
const S=require("./strategic_campaign.cjs"),Old=require("./evs_opening_v55a.cjs");
const alias={"Lorinand":"Lórinand","Rhun":"Rhûn","Mainland Numenoreans":"Mainland Númenóreans","Native coastal Men of future Umbar":"Native peoples of future Umbar","White Mountains and Calenardhon":"Hostile Mountain Men"};
const umbrella={"Longbeard Dwarves":["Khazad-dûm","Northern Longbeards","Iron Hills"],"Northern Orcs":["Northern mountain Orcs","Iron Hills Orcs"],"Native Men of the Southern Westlands":["Calenardhon allies","Central Anduin frontier Men","Harondor Men","Lower Anduin Men","Men of Anórien and Ithilien","Western coastal Men"],"Men of Minhiriath and Enedwaith":["Dunlending ancestors","Men of Eryn Vorn"],"Native Eriador Men":["Bruinen valley local inhabitants"]};
const family=(f,q,r)=>f==="Harad"?(r+Math.floor(q/2)+(q%2+2)%2>=130?"Far Harad":"Near Harad"):(alias[f]??f);
const sourceId=(q,r,ext)=>{const row=r+Math.floor(q/2)+(ext?0:(q%2+2)%2),pad=(n)=>String(Math.abs(n)).padStart(3,"0"),sign=n=>(n<0?"-":"+")+pad(n);return ext?"EXT-Q"+sign(q)+"-R"+sign(row):"I2026-C"+pad(q)+"-R"+pad(row)};
function make(ledger,source){
 const {options,alloc}=Old.make(ledger,source),data=JSON.parse(source("v63a_recovered_map.json")),old=new Map(options.hexes.map(h=>[h.id,h])),ix=new Map(),bySource=new Map(),territories=new Set(options.factions);
 const hexes=data.cells.map(([q,r,ext,t,dt,a,o,c,alt,status,grade])=>{
  const origin=sourceId(q,r,ext),claim=data.names[a],owner=data.names[o],controller=data.names[c],actual=family(controller,q,r);
  if(actual)territories.add(actual);
  const h={id:S.hexId(q,r),q,r,terrain:data.terrains[t],owner:actual,sourceId:origin,archiveOwner:owner,archiveController:controller,claim:family(claim,q,r),claimStatus:data.statuses[status],alternateClaim:family(data.names[alt],q,r),evidence:"Recovered v42 geographic state; provisional SA geography"};
  if(data.terrains[dt]!==h.terrain)h.displayTerrain=data.terrains[dt];if(data.mountainGrades[grade])h.mountainGrade=data.mountainGrades[grade];
  ix.set(h.id,h);bySource.set(origin,h);return h
 });
 if(ix.size!==data.counts.geometry)throw Error("Recovered map cell collision");
 const used=new Set(),pass=h=>h&&!["water","review","outside"].includes(h.terrain);
 const nearest=(point,predicate)=>{let best=null,d=Infinity;for(const h of hexes){if(!pass(h)||used.has(h.id)||!predicate(h))continue;let n=S.dist(point,h);if(n<d){d=n;best=h}}if(!best)throw Error("No restored local site for "+point.id);return best};
 const oldSite=new Map(options.sites.map(d=>[d.id,old.get(d.hex)]));const siteRef={};
 // Explicit historical home anchors, not nearest-home territorial polygons.
 for(const d of options.sites){
  let h=bySource.get(d.sourceHex),p=oldSite.get(d.id);
  if(d.id.startsWith("home-")){
   if(!pass(h))throw Error("Original home not passable: "+d.id);
   if(d.owner==="Far Harad"&&h.claim!=="Far Harad"){
    h=nearest(h,x=>x.claim==="Far Harad"&&x.owner==="Far Harad");
    d.evidence+="; Far Harad muster relocated within accepted R130 region";
   }
  }else if(d.id==="relief-north"||d.id==="relief-south"){
   const sponsor=siteRef[d.id==="relief-north"?"home-19":"home-24"];
   h=nearest(sponsor,x=>x.owner===sponsor.owner||x.owner===sponsor.archiveController);
   // Site-neighbour selection prioritises archived legal land edge.
   if(S.dist(sponsor,h)!==1)throw Error("Relief staging not adjacent to sponsor");
  }else{
   // Conditional independent inventory sites are local camps, not new sovereign polygons.
   h=nearest(p,()=>true);
  }
  if(!h||used.has(h.id))throw Error("Duplicate restored site "+d.id);
  used.add(h.id);siteRef[d.id]=h;d.hex=h.id;d.sourceHexRestored=h.sourceId;
  if(h.owner!==d.owner){
   h.siteControl=d.owner;h.adjudication="Local military or reserve site control; archived territorial affiliation retained";
   h.owner=d.owner;
  }
 }
 // Broad archived jurisdictions remain separate neutral actors with no added
 // personnel. Explicit internal access permits constituent military factions to
 // use their old jurisdiction, without inventing borders or new alliances.
 options.factions=[...territories];
 const permission=(actor,owner)=>{if(actor!==owner&&options.factions.includes(actor)&&options.factions.includes(owner)&&!options.permissions.some(x=>x.actor===actor&&x.owner===owner))options.permissions.push({actor,owner,transit:true,supply:true})};
 for(const [parent,children] of Object.entries(umbrella))for(const child of children){permission(child,parent);permission(parent,child)}
 // Preserve each actual opening hostility on its known common territory.
 const relation=(a,b)=>{if(a!==b&&!options.relations.some(x=>[x.a,x.b].includes(a)&&[x.a,x.b].includes(b)))options.relations.push({a,b,kind:"hostile"})};
 for(const d of ["Northern Longbeards","Iron Hills"])relation(d,"Northern Orcs");
 for(const o of ["Northern mountain Orcs","Iron Hills Orcs"])relation(o,"Longbeard Dwarves");
 relation("Longbeard Dwarves","Northern Orcs");
 options.hexes=hexes;options.blocked=data.blocked.map(([a,b,c,d])=>[S.hexId(a,b),S.hexId(c,d)]);
 options.rules={...options.rules,terrainCost:{desert:4,outside:null}}; // desert is a newly necessary provisional movement class, not a revised old cost.
 options.geographyRevision="v42-restored-v63a";
 options.assumption="SA1693: v42 archived geography and R130 Harad division; v55a conserved roster and food opening; legacy broad political jurisdictions retained where finer boundaries are unapproved.";
 return {options,alloc}
}
function opening(ledger,refs,source){return Old.opening(ledger,refs,source,make)}
module.exports={make,opening,sourceId,family,umbrella};
