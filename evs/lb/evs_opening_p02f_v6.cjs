"use strict";
// P02F-v6 (2026-12-23, owner decision): the P02F-v5 opening with one grade for each troop type (troop_grades.cjs).
// Soldiers, places, depots, borders, food and military accounts are unchanged; only the grades differ.
const V5=require("./evs_opening_p02f_v5.cjs"),G=require("./troop_grades.cjs"),S=require("./strategic_campaign.cjs");
function make(ledger,source){
 const options=V5.make(ledger,source);
 options.roster.grades=G.ONE_GRADE;options.openingVersion="p02f-v6";
 options.assumption+=" P02F-v6: one grade for each troop type, every faction (owner decision): guards, household retainers and knights veteran, militia and Wild Men levy, everyone else ordinary; a gameplay rating, no counts changed.";
 return options;
}
function opening(ledger,refs,source){return S.create(ledger,make(ledger,source))}
module.exports={make,opening};
