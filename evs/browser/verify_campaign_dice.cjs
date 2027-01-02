"use strict";
// Each new campaign has its own dice. They decide scouting and battles the computer plays; undoing and repeating a step
// gives the same answer, two campaigns differ, and a campaign from before this rule goes on as it was.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,R=E.module("./reconnaissance.cjs");let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const base=E.open("p02f-v5"),dice=(w,seed)=>E.order(w,{kind:"campaign-dice",seed,evidence:"regression",reason:"regression"}),one=dice(base,1),two=dice(base,2);
t("a campaign's dice are set once, at the start, with a whole number, and saved with it",()=>{
 assert.equal(base.state.dice,undefined);assert.equal(one.state.dice,1);assert.throws(()=>dice(one,2));for(const bad of [0,-1,1.5,4294967296,"7"])assert.throws(()=>dice(base,bad));
 assert.throws(()=>dice(E.order(base,{kind:"end-month",reason:"x"}),1));assert.equal(E.resume(E.save(one)).state.dice,1)});
t("scouting rolls differ between campaigns and stay the same within one",()=>{
 const seeds=[base,one,two].map(w=>R.blank(w.state).seed);assert.equal(new Set(seeds).size,3);assert.equal(R.blank(dice(base,1).state).seed,seeds[1]);
 R.validate(one.state,R.blank(one.state));assert.throws(()=>R.validate(two.state,R.blank(one.state)),/does not match this campaign/)});
t("a new campaign on the page draws its own number, and computer battles use it",()=>{
 const ui=fs.readFileSync(path.join(__dirname,"strategic_ui.js"),"utf8"),guide=fs.readFileSync(path.join(__dirname,"battle_guide.js"),"utf8");
 assert.match(ui,/kind:"campaign-dice",seed:1\+Math\.floor\(Math\.random\(\)\*4294967295\)/);assert.match(guide,/w\.state\.dice\?\?0/)});
console.log(n+" campaign-dice checks passed");
