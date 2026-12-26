"use strict";
// The war of the Last Alliance, S.A. 3429: what belongs to this starting point and not to the game. Its land, peoples,
// armies and first relations are worked out in evs/la3429; its reports are in evs/runs/la3429. Hidden from the player
// until it plays through.
module.exports={
 year:3429,hidden:true,
 title:"War of the Last Alliance",age:"Second Age",
 intro:"It is March, S.A. 3429. Sauron has come back to Mordor and is about to strike at Gondor. Isildur holds Minas Ithil and Anárion holds Minas Anor. Elendil rules Arnor in the north, and no alliance with Gil-galad has been made yet.",
 // The 1693 tables give the prices of its troops, and lists the peoples and how many they are.
 books:{...require("./start_1693.cjs").books,lists:"la3429/armies.json"},
 openings:[{id:"la3429-v1",data:"la3429/opening.json",label:"March 3429, before the attack on Minas Ithil"}]
};
