"use strict";
// The war of the Last Alliance, S.A. 3429: what belongs to this starting point and not to the game. Its land, peoples,
// armies and first relations are worked out in evs/la3429; its reports are in evs/runs/la3429. early: what the
// player is told of it before starting, as long as it is not finished.
module.exports={
 year:3429,early:"This is an early version. Mordor is much the stronger side. A campaign you start now keeps this opening.",
 title:"War of the Last Alliance",age:"Second Age",
 intro:"It is March, S.A. 3429. Sauron has come back to Mordor and is about to strike at Gondor. Isildur holds Minas Ithil and Anárion holds Minas Anor. Elendil, High King of both kingdoms, goes to war from Arnor in the north. Mordor has yet to call in Harad, Umbar, Rhûn and Khand, and no alliance with Gil-galad has been made yet.",
 // The 1693 tables give the prices of its troops, and lists the peoples and how many they are.
 books:{...require("./start_1693.cjs").books,lists:"la3429/armies.json"},
 // The newest first. Elendil was High King of both realms and needed no asking (The Silmarillion), so Arnor is at war from
 // the first day since v2 (Angus, 28 December 2026). Mordor's allies are not: it has to call them in.
 openings:[
  // v3 has Barad-dûr where the map marks it, beside Mount Doom, and no longer 190 miles further east.
  {id:"la3429-v3",data:"la3429/opening_v3.json",atWar:[["Arnor","Mordor"]],label:"March 3429, before the attack on Minas Ithil"},
  {id:"la3429-v2",data:"la3429/opening.json",atWar:[["Arnor","Mordor"]],label:"March 3429, with Barad-dûr too far east"},
  {id:"la3429-v1",data:"la3429/opening.json",label:"March 3429, with Arnor not yet at war"}],
 ending:{
  enemy:"Mordor",tower:"home-28",kingdoms:["Gondor","Arnor"],elves:["Lindon","Imladris","Lórinand","Greenwood"],words:{enemy:"Sauron",west:"the west"},
  // The peoples of the Last Alliance, and Gondor's sworn allies in the mountains.
  west:new Set(["Gondor","Arnor","Lindon","Imladris","Lórinand","Greenwood","Khazad-dûm","Men of the Mountains"]),
  // Canon, from The Tale of Years (The Lord of the Rings, Appendix B).
  canon:{3429:"Sauron attacks Gondor, takes Minas Ithil and burns the White Tree. Isildur escapes to Elendil in the north. Anárion holds Minas Anor and Osgiliath.",3430:"The Last Alliance of Elves and Men is made.",3431:"Gil-galad and Elendil march east to Imladris.",3434:"The host of the Alliance crosses the Misty Mountains. Sauron is beaten on Dagorlad, and the siege of Barad-dûr begins.",3440:"Anárion is slain.",3441:"Elendil and Gil-galad overthrow Sauron and perish. Isildur takes the One Ring. The Second Age ends."},
  canonEnd:3441,
  source:"Canon follows The Tale of Years in The Lord of the Rings.",
  kinds:{
   "tower-falls":{title:"Barad-dûr has fallen",now:when=>"Sauron lost the Dark Tower in "+when+", and he has no army left that could take it back.",canon:gap=>gap?"In canon this came in 3441, "+gap+".":"In canon it came in the same year."},
   "kingdoms-fall":{title:"Sauron has conquered Gondor and Arnor",now:when=>"The kingdoms of Elendil have held no town since "+when+", and the Elves have been driven back to their own lands.",canon:()=>"In canon both kingdoms held out, and the Alliance overthrew Sauron in 3441."},
   "dies-down":{title:"The war has died down",now:when=>"Sauron and the west last fought in "+when+". Both still stand.",canon:()=>"In canon the war went on until Sauron was overthrown in 3441."}}}
};
