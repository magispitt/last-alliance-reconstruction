"use strict";
// Owner-approved terrain adjudication over v63b. Keep the recovered archive,
// old opening modules and all existing edge overrides intact.
const B=require("./evs_opening_v63b.cjs"),Old=require("./evs_opening_v55a.cjs");
const expected={open:24,forest:20,hills:6,mountain:23,tundra:552,desolation:34};
function make(ledger,source){
 const {options,alloc}=B.make(ledger,source),counts={};
 for(const h of options.hexes){
  if(h.terrain!=="review")continue;
  const terrain=h.displayTerrain;
  if(!Object.hasOwn(expected,terrain)||!h.claim||!options.factions.includes(h.claim)||
     !["claim","local_authority"].includes(h.claimStatus)||h.alternateClaim!==null||
     h.owner!==null||h.archiveOwner!==null||h.archiveController!==null||
     options.sites.some(d=>d.hex===h.id))
   throw Error("Unresolved cell no longer matches adjudicated land evidence: "+h.id);
  // These undisputed archived affiliations match opening control on ordinary
  // playable land. Extend control into the same claim, not a new border.
  h.terrain=terrain;delete h.displayTerrain;h.owner=h.claim;
  h.adjudication="Owner-approved v64a: recovered land terrain "+terrain+
   " is provisionally playable; existing undisputed territorial affiliation supplies opening control. Archived owner/controller remains absent.";
  counts[terrain]=(counts[terrain]??0)+1;
 }
 if(Object.keys(counts).length!==Object.keys(expected).length||
    Object.entries(expected).some(([t,n])=>counts[t]!==n))
  throw Error("Unexpected terrain adjudication counts: "+JSON.stringify(counts));
 options.geographyRevision="v42-restored-v64a";
 options.assumption+=" Owner-approved v64a: 659 unresolved land cells use recovered terrain and undisputed territorial affiliations; all previous passable land, water, sites, and 41 blocked edges are unchanged.";
 return {options,alloc};
}
function opening(ledger,refs,source){return Old.opening(ledger,refs,source,make)}
module.exports={make,opening};
