"use strict";
// One grade for each troop type (owner 2026-12-23), the same rule for every faction: guards, household retainers and
// knights are veteran; militia and Wild Men are levy; everyone else is ordinary, Orcs included. A gameplay rating of
// who the soldiers are, not a historical finding. The source ledger splits some types between two grades; its stocks
// keep their names (they are identities), and only the grade the game plays them at changes.
// A campaign names its rule in genesis.roster.grades; without one the ledger's own grades stand, so older openings and
// saves are untouched. A published rule must never change: add a new one instead.
const Relief=require("./relief_size.cjs"),Dwarves=require("./dwarf_size.cjs");
const VETERAN=["hc","westknight","sent","galguard","galk","galkbow","khaz","iron","anc","vault","fountain","husc","huscshield","huscbow","serp","serpc","serpcbow","watch","watchbow","half"];
const LEVY=["mil","milbow","wild"];
const RULES={"one-grade-2026-12-23":profile=>VETERAN.includes(profile)?"V":LEVY.includes(profile)?"L":"A"};
const cache=new WeakMap();
// The ledger as a campaign with this rule reads it.
function graded(ledger,rule){
 if(rule===undefined||ledger.grades===rule)return ledger;
 if(ledger.grades!==undefined||!Object.hasOwn(RULES,rule))throw Error("Unknown troop grade rule: "+rule);
 let known=cache.get(ledger);if(!known)cache.set(ledger,known={});
 return known[rule]??=Object.freeze({...ledger,grades:rule});
}
// The ledger as a campaign reads it: with the relief (relief_size.cjs) and the Iron Hills Dwarves (dwarf_size.cjs)
// at the size and everyone at the grades its roster names.
const forRoster=(ledger,roster)=>ledger.grades!==undefined&&ledger.grades===roster.grades&&ledger.relief===roster.relief&&ledger.dwarves===roster.dwarves?ledger:graded(Dwarves.sized(Relief.sized(ledger,roster.relief),roster.dwarves),roster.grades);
const forCampaign=(ledger,state)=>forRoster(ledger,state.genesis.roster);
const code=(ledger,profile,quality,role)=>(ledger.grades===undefined?quality:RULES[ledger.grades](profile))+role;
module.exports={graded,forRoster,forCampaign,code,VETERAN,LEVY,ONE_GRADE:"one-grade-2026-12-23"};
