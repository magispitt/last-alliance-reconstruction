"use strict";
// The optional P02E genesis is independent of the legacy v81a staged opening.
const S=require("./strategic_campaign.cjs"),Old=require("./evs_opening_v64a.cjs");
const assert=(v,m)=>{if(!v)throw Error(m)},copy=x=>JSON.parse(JSON.stringify(x));
function make(ledger,source){
 const {options}=Old.make(ledger,source),input=JSON.parse(source("p02e_genesis_input.json"));
 assert(input.schema==="EVS-P02E-input-v1","wrong P02E input");
 const sites=new Map(options.sites.map(x=>[x.id,x])),hexes=new Map(options.hexes.map(x=>[x.id,x]));
 // All legacy POI/recruitment locations remain, but only approved sites
 // receive opening provisions and issue. Delayed/conditional stocks remain inactive.
 for(const site of options.sites){site.stock=0;site.production=0}
 for(const d of input.depots){
  const h=hexes.get(d.hex);assert(h?.owner===d.owner&&h.terrain!=="water"&&h.terrain!=="review","unlawful P02E depot "+d.id);
  let site=sites.get(d.id);
  if(!site){assert(!options.sites.some(s=>s.hex===d.hex),"duplicate P02E site "+d.id);site={id:d.id,owner:d.owner,hex:d.hex,recruitCap:0,fort:0};options.sites.push(site);sites.set(d.id,site)}
  assert(site.hex===d.hex&&site.owner===d.owner,"P02E site changed "+d.id);
  Object.assign(site,{stock:d.stock,capacity:d.capacity,production:d.production});
 }
 options.openingVersion="p02e-v1";options.assumption+=" P02E: owner-approved economic-value regional allocation, fully mobilised ordinary roster, revised local supply endowment, finite military SP accounts. Finite route readiness has unresolved P02D shortfalls.";
 options.rules=copy(input.rules);
 options.roster.openingDeployment={refs:input.refs,draft:input.draft,groups:input.groups.map(g=>({id:g.id,owner:g.owner,parts:g.parts})),fixed:input.fixed,reserves:input.reserves};
 options.p02e={sources:input.sources,slotCap:input.slotCap,groups:input.groups.map(({parts,...g})=>g),accounts:input.depots.map(d=>({site:d.id,owner:d.owner,monthlySP:d.production,firstIssueDebitSP:d.firstIssueDebitSP}))};
 return options;
}
function opening(ledger,refs,source){return S.create(ledger,make(ledger,source))}
module.exports={make,opening};
