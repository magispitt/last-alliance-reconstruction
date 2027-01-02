"use strict";
const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto"),zlib=require("node:zlib"),assert=require("node:assert/strict");
const B=require("./build_p02b_roster.cjs"),N=require("../lb/domestic_network_p02c.cjs");
const sha=b=>crypto.createHash("sha256").update(b).digest("hex"),sum=N.sum,sort=N.sorted;
const P02B="80a12841db58f89fddfb19d70a08ce2b2ee8cea8",archiveSHA="8c119b56128375b44da99e6631a3a01cb060ea8259412850401865ea5737edf8",manifestSHA="e6367acb862dbaf48c3b8b9ec16a3d60b0902e43d522817867dae3e6321dc2bd";
const norm=s=>s.toLowerCase().replace(/[?\ufffd]/g,"?"), clean=s=>s.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().replace(/[^a-z0-9]/g,"");
function build(browser,economic,manifestPath,datedPath){
 const {runtime:r,provenance}=B.loadSource(browser,economic),E=r.EVS,w=E.open(),s=w.state,{S,source}=E.context(),g=N.graph(s);
 const mb=fs.readFileSync(manifestPath),db=fs.readFileSync(datedPath);assert.equal(sha(mb),manifestSHA);assert.equal(sha(db),archiveSHA);
 const m=JSON.parse(zlib.gunzipSync(mb)),dated=N.csvParse(db.toString("utf8"));assert.equal(dated.length,215);
 const raw=JSON.parse(source("v63a_recovered_hydrography.json")).points,display=r.EVSMapModel.make(w,S).hydro.points;assert.equal(raw.length,display.length);
 const fNames=new Set(m.factions.map(f=>f.faction)),homes=s.sites.filter(d=>d.id.startsWith("home-"));assert.equal(homes.length,42);
 const refMatches=new Map(),used=new Set(),poi=[];
 function record(name,id,kind,archive,rawName,sourceIndex){
  const h=g.hex.get(id); const registered=archive&&g.source.get(archive.hex)?.id;
  const p={id:"poi-"+String(poi.length+1).padStart(3,"0"),name,rawName,hex:id??null,sourceId:h?.sourceId??null,terrain:h?.terrain??null,owner:h?.owner??null,kind,sourceIndex,archiveRow:archive?.row??null,archiveName:archive?.name??null,archiveRegisteredHex:archive?.hex??null,archiveRawHex:archive?.source_hex??null,archiveOpeningController:archive?.opening_controller??null,archivePlayable:archive?.playable??null,historicalStatus:archive?.historical_status??"unreviewed current-map marker",historicalSource:archive?.source??null,historicalNotes:archive?.notes??null,locationStatus:!archive?"no dated-register match":registered===id?"registered locus":kind==="campaign_objective"?"current objective variant, not archival locus":"raw/map variant, not registered locus",passable:!!g.pass(h)};
  p.scope=!p.passable?"impassable-or-unmapped":!fNames.has(p.owner)?"outside-30-home-factions":"controlled-geographic-objective";
  // Only a dated opening attestation at the exact registered locus is credited as such.
  p.attestedAtLocus=p.historicalStatus==="attested by opening"&&registered===id;
  poi.push(p);return p;
 }
 // Match raw hydro geographic records by original source coordinate + archive spelling;
 // use a unique source-coordinate match when spelling was repaired but no duplicate.
 for(let i=0;i<raw.length;i++){
  const [name,q,r,kind]=raw[i],h=g.hex.get(q+","+r),same=dated.filter(d=>d.source_hex===h?.sourceId||d.hex===h?.sourceId);
  let a=same.find(d=>norm(d.name)===norm(name));
  if(!a&&kind!=="campaign_objective"&&same.length===1)a=same[0];
  if(!a&&kind==="campaign_objective"){const match=poi.filter(p=>clean(p.name)===clean(display[i][0])&&p.archiveRow);if(match.length===1)a=dated.find(d=>d.row===match[0].archiveRow)}
  if(a){used.add(a.row);refMatches.set(i,a.row)}
  record(display[i][0],q+","+r,kind,a,name,i);
 }
 // Keep archive-only or previously corrected loci explicitly, not as newly invented labels.
 for(const a of dated){
  const h=g.source.get(a.hex);
  if(!poi.some(p=>p.archiveRow===a.row&&p.hex===h?.id))record(a.name,h?.id,"archive-registered-locus",a,a.name,null);
 }
 assert.equal(new Set(poi.map(p=>p.archiveRow).filter(Boolean)).size,dated.length);
 const homeAudit=homes.map(d=>{const h=g.hex.get(d.hex),attested=poi.filter(p=>p.attestedAtLocus&&p.hex===d.hex),all=poi.filter(p=>p.hex===d.hex);
 const formations=m.formations.filter(f=>f.site===d.id);return {id:d.id,name:d.name,owner:d.owner,hex:d.hex,sourceId:h?.sourceId,sourceHex:d.sourceHex,sourceHexRestored:d.sourceHexRestored,terrain:h?.terrain,actualOwner:h?.owner,evidence:d.evidence,fort:d.fort,legacyStock:d.stock,legacyCapacity:d.capacity,legacyProduction:d.production,referenceReserve:d.referenceReserve,locationClass:attested.length?"attested-POI-locus; depot/fort still proxy":"scenario-muster-proxy",attestedPOIs:attested.map(p=>p.id),coLocatedPOIs:all.map(p=>p.id),formationIds:formations.map(f=>f.id),mobilePersonnel:sum(formations,f=>f.metrics.personnel),mobileDailySP:sum(formations,f=>f.metrics.dailySP),homeService:m.siteService.filter(l=>l.site===d.id)}});
 const factions=[],components=[],nodes=[],links=[],accessTrips=[];
 for(const f of m.factions.slice().sort((a,b)=>N.cmp(a.faction,b.faction))){
  const a=f.faction,dom=g.allowed(a,true),law=g.allowed(a,false),D=g.components(dom),L=g.components(law),h=homeAudit.filter(d=>d.owner===a),p=poi.filter(p=>p.owner===a),eligible=p.filter(p=>p.scope==="controlled-geographic-objective"),homeComp=new Set(h.map(x=>D.index.get(x.hex)).filter(Boolean)),lawRoot=new Set(h.map(x=>L.index.get(x.hex)).filter(Boolean));
  const homeCount=h.length,homeIssues=[];
  for(const d of h){d.component=D.index.get(d.hex)??null;d.lawfulComponent=L.index.get(d.hex)??null;if(!d.component)homeIssues.push(d.id)}
  for(const x of p){x.component=D.index.get(x.hex)??null;x.lawfulComponent=L.index.get(x.hex)??null;x.lawfulHomeReachable=!!x.lawfulComponent&&lawRoot.has(x.lawfulComponent);x.reachableHomeIds=h.filter(d=>d.component&&d.component===x.component).map(d=>d.id);x.inaccessibleHomeIds=h.filter(d=>!x.reachableHomeIds.includes(d.id)).map(d=>d.id)}
  for(const c of D.comps){
   const ch=h.filter(d=>d.component===c.root).sort((a,b)=>N.cmp(a.id,b.id)),cp=eligible.filter(p=>p.component===c.root),cells=new Set(c.cells);
   const placed=N.place(s,g,cells,ch,cp.map(p=>p.hex),a);
   const nodeMap=new Map(placed.nodes.map(n=>[n.id,n])),network=new Map(placed.nodes.map(n=>[n.id,new Set()]));for(const l of placed.links){network.get(l.from).add(l.to);network.get(l.to).add(l.from)}
   function connected(id){const seen=new Set([id]),q=[id];for(let i=0;i<q.length;i++)for(const n of network.get(q[i]))if(!seen.has(n)){seen.add(n);q.push(n)}return seen}
   for(const v of placed.visits){let reachable=v.node?connected(v.node):new Set();let roots=ch.filter(d=>reachable.has(d.id)).map(d=>d.id);accessTrips.push({owner:a,component:c.root,...v,networkHomeIds:roots});
    for(const x of cp.filter(x=>x.hex===v.hex)){x.coverage=v.status;x.coverageNode=v.node??null;x.networkHomeIds=roots;x.allFactionHomesLinked=roots.length===h.length;x.inaccessibleNetworkHomeIds=h.filter(d=>!roots.includes(d.id)).map(d=>d.id)}
   }
   for(const n of placed.nodes){n.component=c.root;n.networkHomeIds=ch.filter(d=>connected(n.id).has(d.id)).map(d=>d.id);nodes.push(n)}
   for(const l of placed.links)links.push({owner:a,component:c.root,...l});
   const lawComp=L.index.get(c.root)??null;
   components.push({owner:a,id:c.root,cells:c.cells,homeIds:ch.map(d=>d.id),poiIds:cp.map(p=>p.id),eligiblePoiHexes:sort(new Set(cp.map(p=>p.hex))),lawfulComponent:lawComp,lawfulHomeIds:h.filter(d=>d.lawfulComponent===lawComp&&lawComp).map(d=>d.id),nodeIds:[...nodeMap.keys()],homeLinks:placed.homeLinks??[],mobilePersonnel:sum(ch,d=>d.mobilePersonnel),mobileDailySP:sum(ch,d=>d.mobileDailySP)});
  }
  for(const x of p){if(!x.coverage)x.coverage=x.passable?"contested-or-blocked":"impassable-or-unmapped"}
  const fc=components.filter(c=>c.owner===a),cn=nodes.filter(n=>n.owner===a),covered=eligible.filter(p=>["colocated","visit-spur"].includes(p.coverage)&&p.networkHomeIds?.length),all=covered.filter(p=>p.allFactionHomesLinked),unroot=eligible.filter(p=>p.coverage==="no-domestic-home-anchor");
  factions.push({owner:a,homeCount,homeIssues,domesticCells:dom.size,components:fc.length,homeComponents:homeComp.size,poiComponents:fc.filter(c=>c.poiIds.length).length,unrootedComponents:fc.filter(c=>!c.homeIds.length).length,unrootedPoiComponents:fc.filter(c=>!c.homeIds.length&&c.poiIds.length).length,unrootedCells:sum(fc.filter(c=>!c.homeIds.length),c=>c.cells.length),poiMarkers:p.length,eligiblePoiMarkers:eligible.length,eligiblePoiHexes:new Set(eligible.map(p=>p.hex)).size,coveredMarkers:covered.length,coveredHexes:new Set(covered.map(p=>p.hex)).size,allHomeCoveredMarkers:all.length,allHomeCoveredHexes:new Set(all.map(p=>p.hex)).size,unrootedMarkers:unroot.length,unrootedLawfulMarkers:unroot.filter(p=>p.lawfulHomeReachable).length,homeComponentsWithLawfulLinks:new Set(h.map(d=>d.lawfulComponent).filter(Boolean)).size,candidates:cn.filter(n=>n.type==="candidate-relay").length,existingHomeNodes:cn.filter(n=>n.type==="existing-home").length,mobilePersonnel:f.field.personnel,activeDailySP:f.activeDailySP,monthlyAllocation:f.monthlyAllocation,homeLinksFailed:fc.flatMap(c=>c.homeLinks.filter(v=>v.status==="relay-placement-blocked")).length});
 }
 for(const x of poi.filter(p=>!fNames.has(p.owner)))x.coverage=x.scope;
 const result={schema:"EVS-domestic-placement-p02c-v1",provenance:{...provenance,p02b:P02B,formationGzipSha256:sha(mb),datedRegisterSha256:sha(db),datedRegisterArchive:"EVS_full_campaign_v42.zip / economic_review/v29/dated_site_register.csv",datedRegisterArchiveSha256:"b9cea0191c83242307b15fefe2c4afa4161ae405a784c1298ef794e42a2cecc4",hydroBlob:provenance.browserBlobs["data-hydro.js"],coveragePolicy:"Own passable connected territory; foreign lawful connectivity diagnostic only. No new rights. All geographic markers, including later sites, are map objectives, not inferred settlements."},rules:{freightRange:s.rules.freightRange,movement:s.rules.movement,terrainCost:s.rules.terrainCost,roadCost:s.rules.roadCost,monthDays:s.rules.monthDays,edgeFreight:s.rules.edgeFreight,relayLeg:"<= freightRange edges and <= movement MPs each direction",visitSpur:"<= freightRange edges and <= movement MPs total round trip; no assumed ration stock",path:"Minimum round-trip movement cost, then fewest edges; stable lexical IDs; greedy farthest legal relay; not global minimum."},map:{hexes:s.hexes.length,roads:s.roads,blocked:s.blocked,permissions:s.permissions,relations:s.relations,livePoints:raw.length,datedRows:dated.length,liveMatched:refMatches.size},factions,homes:homeAudit,poi,components,nodes,links,accessTrips};
 return {result,s,g,S,m};
}
const quote=v=>'"'+String(v??"").replaceAll('"','""')+'"',csv=(cols,rows)=>[cols,...rows.map(r=>cols.map(c=>Array.isArray(r[c])?r[c].join(";"):r[c]))].map(r=>r.map(quote).join(",")).join("\n")+"\n";
function write(r,output,dir){
 const raw=Buffer.from(JSON.stringify(r)+"\n"),zip=zlib.gzipSync(raw,{level:9});fs.writeFileSync(output,zip);
 for(const [file,rows,cols] of [
  ["faction-coverage.csv",r.factions,Object.keys(r.factions[0])],
  ["home-site-audit.csv",r.homes,Object.keys(r.homes[0]).filter(k=>k!=="homeService")],
  ["poi-audit.csv",r.poi,["id","name","hex","sourceId","owner","terrain","kind","scope","historicalStatus","attestedAtLocus","locationStatus","archiveRow","archiveRegisteredHex","archiveRawHex","archiveOpeningController","archivePlayable","historicalSource","historicalNotes","component","coverage","coverageNode","reachableHomeIds","networkHomeIds","inaccessibleNetworkHomeIds","allFactionHomesLinked","lawfulHomeReachable"]],
  ["components.csv",r.components,["owner","id","cellCount","homeIds","poiIds","eligiblePoiHexes","lawfulComponent","lawfulHomeIds","nodeIds","mobilePersonnel","mobileDailySP"]],
  ["supply-nodes.csv",r.nodes,Object.keys(r.nodes[0])],
  ["links.csv",r.links,["owner","component","from","to","edges","outMP","backMP","path"]],
  ["poi-access.csv",r.accessTrips,["owner","component","hex","status","node","edges","outMP","backMP","path","networkHomeIds"]]
 ])fs.writeFileSync(path.join(dir,file),csv(cols,rows.map(x=>({...x,cellCount:x.cells?.length,...(x.leg??{})}))));
 const summary={factions:r.factions.length,homeSites:r.homes.length,attestedHomeLoci:r.homes.filter(d=>d.locationClass.startsWith("attested")).length,poiAuditRows:r.poi.length,livePoints:r.map.livePoints,liveMatched:r.map.liveMatched,archiveRows:r.map.datedRows,controlledMarkers:sum(r.factions,f=>f.eligiblePoiMarkers),controlledHexes:sum(r.factions,f=>f.eligiblePoiHexes),coveredMarkers:sum(r.factions,f=>f.coveredMarkers),coveredHexes:sum(r.factions,f=>f.coveredHexes),allHomeCoveredMarkers:sum(r.factions,f=>f.allHomeCoveredMarkers),allHomeCoveredHexes:sum(r.factions,f=>f.allHomeCoveredHexes),unrootedMarkers:sum(r.factions,f=>f.unrootedMarkers),unrootedLawfulMarkers:sum(r.factions,f=>f.unrootedLawfulMarkers),domesticCells:sum(r.factions,f=>f.domesticCells),components:r.components.length,unrootedComponents:sum(r.factions,f=>f.unrootedComponents),unrootedPoiComponents:sum(r.factions,f=>f.unrootedPoiComponents),existingNodes:r.nodes.filter(n=>n.type==="existing-home").length,candidates:r.nodes.filter(n=>n.type==="candidate-relay").length,links:r.links.length,rawBytes:raw.length,gzipBytes:zip.length,rawSHA256:sha(raw),gzipSHA256:sha(zip)};
 fs.writeFileSync(path.join(dir,"summary.json"),JSON.stringify(summary,null,2)+"\n");return summary;
}
if(require.main===module){const [browser=path.join(__dirname,"../browser"),economic=path.join(__dirname,"../reference/p02a_economic_input.json"),manifest=path.join(__dirname,"../reference/p02b_formation_manifest.json.gz"),dated=path.join(__dirname,"../reference/p02c_dated_site_register.csv"),output=path.join(__dirname,"../reference/p02c_domestic_placement.json.gz"),dir=path.join(__dirname,"../runs/p02c")]=process.argv.slice(2);const {result}=build(browser,economic,manifest,dated);console.log(JSON.stringify(write(result,output,dir),null,2));}
module.exports={build,write};
