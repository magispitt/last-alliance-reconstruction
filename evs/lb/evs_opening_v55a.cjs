"use strict";
// v55a provisional SA1693 land opening, not a reconstruction of missing v42 polygons.
const S=require("./strategic_campaign.cjs");
const sum=(a,f)=>a.reduce((n,x)=>n+f(x),0),assert=(v,m)=>{if(!v)throw Error(m)};
const rows=s=>{let [h,...a]=s.trim().split(/\r?\n/);h=h.split(",");return a.map(l=>Object.fromEntries(l.split(",").map((x,i)=>[h[i],x])))};
const aliases={"Iron Hills Orcs":"Iron Hills Orcs","Northern mountain Orcs":"Northern mountain Orcs"};
const homeNames={"home-06":"Ost-in-Edhil (regional anchor)","home-07":"Eregion eastern muster","home-18":"Khazad-dûm","home-20":"Lindon principal muster","home-19":"Lindon western muster","home-27":"Western Mordor muster","home-28":"Eastern Mordor muster","home-33":"Northern Longbeard muster","home-24":"Mainland Númenórean muster"};
const regionAnchor={"Fangorn":"home-02","Western woods":"home-26","Gardens east of Anduin":"home-21","Western Drúedain refuge":"home-40","Eastern Drúedain refuge":"home-41","Northwestern Forodwaith":"home-33","Northern Misty Mountains":"home-34","Númenor off-map":"relief-north","Western Ephel Dúath":"home-27","Northern Greenwood":"home-09","Southern Greenwood":"home-10","Central/southern Misty Mountains":"home-18","Grey Mountains":"home-34","Iron Hills":"home-15","Southern Misty Mountains":"home-21","Grey Mountains / Withered Heath":"home-16","Khazad-dûm depths":"home-18","Northern Ered Luin depths":"home-00","Grey Mountains depths":"home-34","Northern Misty Mountains caves":"home-34","Ered Lithui":"home-28","Mordor / Núrn":"home-28","Sauron external networks":"home-28","Barad-dûr":"home-28","Morannon":"home-27","Sammath Naur":"home-28","Old Forest":"home-30","Beyond mapped Middle-earth":"relief-south","Harad trade network":"home-11"};
function axial(q,v){return {q,r:v-(q%2)-Math.floor(q/2)}}
function make(ledger,source){
 let hexes=S.screenMap(source("v44e_idraluna_terrain_screen.csv")),ix=new Map(hexes.map(h=>[h.id,h])),sites=[],used=new Set();
 const old=rows(source("v43g_site_mobilization.csv")),cols=rows(source("v43f_opening_reserve_candidates.csv")),factions=[...new Set([...ledger.factions.map(f=>f.faction),...ledger.independent.map(x=>x.region)])];
 const siteMap={},alloc={}; 
 function hAt(q,r,t="open"){let id=S.hexId(q,r);if(!ix.has(id)){let h={id,q,r,terrain:t,owner:null,evidence:"Provisional off-screen extension corridor; terrain not surveyed"};ix.set(id,h);hexes.push(h)}return ix.get(id)}
 function nearest(h){return hexes.filter(x=>!used.has(x.id)&&x.terrain!=="water"&&x.terrain!=="review").sort((a,b)=>S.dist(a,h)-S.dist(b,h)||a.id.localeCompare(b.id))[0]}
 function site(id,owner,h,opts={}){assert(h&&!used.has(h.id),"duplicate site "+id);used.add(h.id);h.owner=owner;sites.push({id,hex:h.id,owner,stock:0,capacity:0,production:0,recruitCap:0,fort:0,...opts});siteMap[id]=sites.at(-1);return sites.at(-1)}
 function homeHex(s){
  let m=s.match(/I2026-C(\d+)-R(\d+)/);if(m){let {q,r}=axial(+m[1],+m[2]);let h=ix.get(S.hexId(q,r));assert(h,"missing screen anchor "+s);if(h.terrain==="review"){h.terrain="open";h.adjudication="Provisional passable settlement on ambiguous raster"}return h}
  m=s.match(/EXT-Q\+(\d+)-R\+(\d+)/);assert(m,"unknown old hex "+s);
  // EXT interpreted as visible-grid coordinates, provisional until original crosswalk recovered.
  let {q,r}=axial(+m[1],+m[2]);let h=hAt(q,r);
  // Join off-map home to nearest original passable screen edge by a chain of provisional land hexes.
  let end=hexes.filter(x=>x.sourceColumn!==undefined&&x.terrain!=="water"&&x.terrain!=="review").sort((a,b)=>S.dist(a,h)-S.dist(b,h))[0];
  let cur=h;while(S.dist(cur,end)>0){let n=[[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]].map(([dq,dr])=>({q:cur.q+dq,r:cur.r+dr})).find(x=>S.dist(x,end)<S.dist(cur,end)&&!["water","review"].includes(ix.get(S.hexId(x.q,x.r))?.terrain));if(!n)break;cur=hAt(n.q,n.r)}
  return h
 }
 for(let row of old){
  let id=row.Depot,cs=cols.filter(x=>x["Home depot"]===id),names=[...new Set(cs.map(x=>x.Region))];
  let owner=names[0];if(owner==="Harad")owner=id==="home-11"?"Near Harad":"Far Harad";
  assert(factions.includes(owner)&&names.length===1,"ambiguous home "+id+" "+names);
  let h=homeHex(row.Hex),production=+row["Hybrid conservative monthly market"],cap=+row["Reserve people"];
  site(id,owner,h,{name:homeNames[id]??owner+" "+id,sourceHex:row.Hex,stock:production*2,capacity:production*4,production,recruitCap:Math.max(cap,1),fort:["home-06","home-18","home-20","home-27","home-28","home-33"].includes(id)?1:0,referenceReserve:cap,stagedTarget:+row["Hybrid staged people"],evidence:"v43f/g home; name/fort/food scenario proxies"});
 }
 // Recover accepted Near/Far split without changing total. Near stock at old west Harad anchor; Far at two inland anchors.
 // Delayed relief: two adjacent port-staging proxies, no free supply production or initial stores.
 const relief="Númenórean relief (1700)";
 for(let [id,base,name] of [["relief-north","home-19","Mithlond landing proxy"],["relief-south","home-24","Lond Daer landing proxy"]]){
  let b=siteMap[base],h=nearest(ix.get(b.hex));site(id,relief,h,{name,capacity:600000,recruitCap:15000,evidence:"v43h split landing concept; adjacent port staging proxy, not surveyed port location"})
 }
 // Local ownership screen only: nearest military home within eight hexes, otherwise unassigned.
 const anchors=sites.filter(d=>!d.id.startsWith("relief")).map(d=>({d,h:ix.get(d.hex)}));
 for(let h of hexes){if(h.owner!==null||["water","review"].includes(h.terrain))continue;let best=9,owners=new Set();for(let a of anchors){let z=S.dist(h,a.h);if(z<best){best=z;owners=new Set([a.d.owner])}else if(z===best)owners.add(a.d.owner)}if(best<=8&&owners.size===1){h.owner=[...owners][0];h.adjudication="Provisional eight-hex nearest home influence; not historical boundary"}}
 // Conditional/nonfield assets receive distinct local reserve sites, but remain inactive.
 for(let region of new Set(ledger.independent.map(x=>x.region))){
  if(ledger.factions.some(f=>f.faction===region))continue;
  let base=siteMap[regionAnchor[region]];assert(base,"missing conditional region "+region);let h=nearest(ix.get(base.hex));let id="conditional-"+sites.length;site(id,region,h,{name:region+" conditional reserve proxy",capacity:60000,production:0,recruitCap:ledger.independent.filter(x=>x.region===region).reduce((n,x)=>n+x.quantity,0),evidence:"Regional independent stock, approximate nearby anchor; no activation or political alignment implied"});alloc[region]=[id]
 }
 for(let f of ledger.factions){let a=sites.filter(d=>d.owner===f.faction).map(d=>d.id);assert(a.length,"no home "+f.faction);alloc[f.faction]=a}
 const relations=[];const rel=(a,b,kind)=>{if(a!==b&&!relations.some(x=>[x.a,x.b].includes(a)&&[x.a,x.b].includes(b)))relations.push({a,b,kind})};
 for(let a of ["Lindon","Eregion","Khazad-dûm","Mainland Númenóreans","Númenórean relief (1700)"])for(let b of ["Lindon","Eregion","Khazad-dûm","Mainland Númenóreans","Númenórean relief (1700)"])rel(a,b,"allied");
 for(let a of ["Lindon","Eregion","Mainland Númenóreans","Númenórean relief (1700)"])rel(a,"Mordor","hostile");
 rel("Northern Longbeards","Northern mountain Orcs","hostile");rel("Iron Hills","Iron Hills Orcs","hostile");
 // Other reference alignments do not imply initial belligerency.
 const permissions=[];for(let a of ["Lindon","Eregion"])permissions.push({actor:a,owner:"Native Eriador Men",transit:true,supply:true});
 return {options:{assumption:"SA1693 March provisional land opening, v43f/g home anchors + v44e TA raster; not v42 political polygon replay. All new choices discretionary.",calendarStart:{year:1693,month:3,era:"S.A."},factions,roster:{baseline:"inactive",assumption:"v47a exact physical roster; opening home split and foot musters are scenario choices",day:0},hexes,sites,relations,permissions,releaseTurn:{[relief]:84}},alloc};
}
function weights(s,ids){return ids.map(id=>s.sites.find(d=>d.id===id)?.referenceReserve??(id==="relief-north"?2:1))}
function split(n,w){let total=sum(w,x=>x),a=w.map((x,i)=>({i,n:Math.floor(n*x/total),rem:n*x%total}));let left=n-sum(a,x=>x.n);a.sort((x,y)=>y.rem-x.rem||x.i-y.i);for(let i=0;i<left;i++)a[i].n++;return a.sort((x,y)=>x.i-y.i).map(x=>x.n)}
function opening(ledger,refs,source){
 let {options,alloc}=make(ledger,source),s=S.create(ledger,options),i=0;
 const go=(kind,x)=>{s=S.apply(s,ledger,refs,{kind,id:"opening-"+(++i),turn:s.turn,reason:"v55a opening scenario",...x})};
 // Allocate every conserved source cohort to a home. For paired riders and mounts, identical profile totals
 // use the same site weights; individual rounding residuals stay inactive until explicit muster.
 for(let f of s.factions){let ids=alloc[f],w=weights(s,ids),cs=s.roster.cohorts.filter(c=>c.faction===f);if(!cs.length)continue;
  for(let [k,id] of ids.entries()){let moves=[];for(let c of cs){let n=split(c.quantity,w)[k],l=s.roster.lots.find(l=>l.cohortId===c.id&&!l.place);if(n){assert(l&&l.quantity>=n,"home allocation exceeds source");moves.push({lotId:l.id,quantity:n})}}if(moves.length)go("deploy",{site:id,moves,evidence:"v43f home weights; proportional allocation of current conserved cohorts; conditional stock remains inactive"})}
 }
 // Opening standing forces: conservative foot-only active screen, <= prior staged cap and
 // <= half recurring local food capacity. All other people/assets retained as mobilisable reserves.
 for(let d of s.sites.filter(d=>d.production>0&&d.stagedTarget>0)){
  let candidates=s.roster.lots.filter(l=>l.place===S.sitePlace(d.id)&&l.status==="inactive").filter(l=>{let c=s.roster.cohorts.find(c=>c.id===l.cohortId);return c.kind==="ordinary"&&c.domain==="personnel"&&["HI","LI","AR","PH","LE","HO"].includes(c.code?.slice(1))});
  let n=Math.min(d.stagedTarget,Math.floor(d.production/60),sum(candidates,l=>l.quantity));if(!n)continue;
  let q=split(n,candidates.map(l=>l.quantity)),moves=candidates.map((l,k)=>({lotId:l.id,quantity:q[k]})).filter(x=>x.quantity);
  go("recruit",{site:d.id,moves,evidence:"Conservative foot screen: half of reference market at one abstract food/person/day; not historical standing army"});
  let ready=s.roster.lots.filter(l=>l.place===S.sitePlace(d.id)&&l.status==="ready");
  go("form",{site:d.id,group:"army-"+d.id,capacity:n*60,stock:n*60,moves:ready.map(l=>({lotId:l.id,quantity:l.quantity}))});
 }
 go("seal",{});assert(s.roster.lots.every(l=>l.place),"unplaced cohort");return s
}
module.exports={make,opening,split};
if(require.main===module){
 const fs=require("node:fs"),path=require("node:path"),source=n=>fs.readFileSync(path.join(__dirname,"../reference",n),"utf8"),ledger=JSON.parse(source("v47a_lb_reconstruction.json")),refs=require("./tabletop_roster.cjs").references({SBG:source("v46b_sbg_points_by_model.csv"),WotR:source("v46a_wotr_points_by_profile.csv"),SBGIndependent:source("v46b_sbg_independent_points.csv"),WotRIndependent:source("v46a_wotr_independent_points.csv")});
 const out=process.argv[2];if(!out)throw Error("Usage: node evs/lb/evs_opening_v55a.cjs NEW_SAVE.json");const s=opening(ledger,refs,source);fs.writeFileSync(out,JSON.stringify(s)+"\n",{flag:"wx"});console.log("Opening saved:",out,"groups",s.groups.length,"sites",s.sites.length);
}
