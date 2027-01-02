"use strict";
// Owner-requested correction of two v63a restoration defects. Keep the archived
// source map intact so the previous revision and its journals remain replayable.
const O=require("./evs_opening_v63a.cjs"),Old=require("./evs_opening_v55a.cjs");
const steps=[[1,0],[-1,0],[0,1],[0,-1],[1,-1],[-1,1]];
const offshoreIds=new Set([
 ...Array.from({length:7},(_,i)=>"I2026-C"+String(2*i+2).padStart(3,"0")+"-R000"),
 ...Array.from({length:42},(_,i)=>"I2026-C"+String(2*i+15).padStart(3,"0")+"-R116")
]);
const eastHaradIds=new Set(["192,33","193,32","194,31","194,32","195,31","196,29","196,30","196,31","197,29","197,30"]);
function make(ledger,source){
 const {options,alloc}=O.make(ledger,source),hexes=options.hexes,index=new Map(hexes.map(h=>[h.id,h]));
 let sea=0,harad=0;
 for(const h of hexes){
  if(offshoreIds.has(h.sourceId)){
   // Alternating source-raster edge samples, unclaimed, surrounded only by water/outside.
   if(h.terrain!=="review"||h.claim!==null||h.owner!==null||h.archiveOwner!==null||h.displayTerrain!==undefined||
      steps.some(([dq,dr])=>{const n=index.get((h.q+dq)+","+(h.r+dr));return n&&!["outside","water"].includes(n.terrain)}))
    throw Error("Offshore artifact no longer matches reviewed evidence: "+h.id);
   h.terrain="water";h.adjudication="Offshore source-raster edge artifact; corrected to water in v63b.";sea++;
  }
  if(eastHaradIds.has(h.id)){
   if(h.claim!=="Near Harad"||h.owner!=="Near Harad"||h.archiveOwner!=="Harad"||
      h.archiveController!=="Harad"||h.alternateClaim!==null||options.sites.some(d=>d.hex===h.id))
    throw Error("Harad exclave no longer matches reviewed evidence: "+h.id);
   h.claim="Far Harad";h.owner="Far Harad";
   h.adjudication="Owner requested contiguous Harad; isolated eastern R127–129 pocket assigned to adjacent Far Harad in v63b.";harad++;
  }
 }
 if(sea!==offshoreIds.size||harad!==eastHaradIds.size)throw Error("Incomplete geographic corrections");
 options.geographyRevision="v42-restored-v63b";
 options.assumption+=" Owner correction v63b: offshore raster fragments are water; the ten-cell eastern Near Harad pocket belongs to contiguous Far Harad.";
 return {options,alloc}
}
function opening(ledger,refs,source){return Old.opening(ledger,refs,source,make)}
module.exports={make,opening};
