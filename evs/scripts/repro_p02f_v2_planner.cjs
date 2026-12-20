"use strict";
// Two minimal planner requests from the matched 162-line screen. No engine changes.
const B=require("./build_p02f_v2.cjs"),O=require("../lb/evs_opening_p02f_v2.cjs"),E=B.B.browser(),{C,ledger,refs}=E.context(),P=E.module("./supply_schedule.cjs"),s=C.create(O.opening(ledger,refs,B.source)).state;
for(const req of [
 {actor:"Northmen",from:"105,-23",to:"157,-46",groups:["p02d-valueMicro-home-35-001"]},
 {actor:"Far Harad",from:"159,50",to:"132,66",groups:["p02b-home-12-001"]}
]){
 const timed=P.plan(s,req),instant=P.plan(s,{...req,buildDays:0});
 console.log(JSON.stringify({req,timedBest:!!timed.best,instantBest:!!instant.best,blockers:timed.blockers,problems:timed.lines.flatMap(l=>l.problems)},null,2));
}
