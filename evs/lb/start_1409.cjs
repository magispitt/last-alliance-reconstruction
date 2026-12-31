"use strict";
// The war of Angmar and Arnor, T.A. 1409: what belongs to this starting point and not to the game. Its land, peoples,
// armies and first relations are worked out in evs/ta1409; its reports are in evs/runs/ta1409. hidden: the player is not
// offered it until Angus has chosen the year, who is at war and the army sizes.
module.exports={
 year:1409,era:"T.A.",hidden:true,
 title:"War of Angmar and Arnor",age:"Third Age",
 intro:"It is March, T.A. 1409. The Witch-king of Angmar is gathering a great host in the far north, and the Hill-men who rule Rhudaur do his bidding. King Arveleg of Arthedain and the last prince of Cardolan hold the frontier together, from the Weather Hills along the Road to the Hoarwell. Círdan, Elrond and the Elves of Lórien are their friends, but have not been called yet.",
 books:{...require("./start_1693.cjs").books,lists:"ta1409/armies.json"},
 openings:[{id:"ta1409-v1",data:"ta1409/opening.json",label:"March 1409, before the invasion from Angmar"}],
 ending:{
  enemy:"Angmar",tower:"carn-dum",kingdoms:["Arthedain","Cardolan"],elves:["Lindon","Imladris","Lórinand","Greenwood"],words:{enemy:"the Witch-king",west:"the north"},
  west:new Set(["Arthedain","Cardolan","Lindon","Imladris","Lórinand"]),
  // Canon, from The Lord of the Rings, Appendices A and B.
  canon:{1409:"The Witch-king invades Arnor. King Arveleg is slain at Amon Sûl and the tower is burnt. Cardolan is ravaged and its last prince falls. Araphor holds Fornost with Círdan's help. In time the Elves of Lindon, Rivendell and Lórien subdue Angmar for a while.",1974:"The Witch-king takes Fornost and ends the North-kingdom.",1975:"Eärnur of Gondor, Círdan and Glorfindel destroy Angmar. The Witch-king flees."},
  canonEnd:1975,
  source:"Canon follows Appendices A and B of The Lord of the Rings.",
  kinds:{
   "tower-falls":{title:"Carn Dûm has fallen",now:when=>"The Witch-king lost Carn Dûm in "+when+", and he has no army left that could take it back.",canon:gap=>gap?"In canon Angmar fell in 1975, "+gap+".":"In canon Angmar fell in the same year."},
   "kingdoms-fall":{title:"The Witch-king has conquered Arnor",now:when=>"Arthedain and Cardolan have held no town since "+when+", and the Elves have been driven back to their own lands.",canon:()=>"In canon Cardolan fell in 1409, but Arthedain stood until 1974."},
   "dies-down":{title:"The war has died down",now:when=>"The Witch-king and the north last fought in "+when+". Both still stand.",canon:()=>"In canon too the war of 1409 ended with neither side destroyed. Angmar was kept down for a time and came back."}}}
};
