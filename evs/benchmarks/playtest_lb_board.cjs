"use strict";
// Real-browser check: a campaign battle is set up as a full Lost Battles game, played on the board against the computer
// by clicking, left and taken up again, and its result goes back into the campaign.
const {chromium}=require("playwright"),path=require("node:path"),assert=require("node:assert/strict"),shots=process.env.SHOTS;
(async()=>{
 const b=await chromium.launch(),pg=await b.newPage({viewport:{width:1440,height:900}}),errs=[];pg.on("pageerror",e=>errs.push(e.message));pg.on("dialog",d=>d.accept());pg.setDefaultTimeout(60000);
 const settled=()=>pg.waitForFunction(()=>document.getElementById("advance").getAttribute("aria-busy")!=="true"&&!/campaign goes on|Working|weighing/.test(document.getElementById("status").textContent)),shot=async n=>{if(shots)await pg.screenshot({path:path.join(shots,n+".png")})};
 await pg.goto("file://"+path.join(process.env.EVS_DIR??path.join(__dirname,"../browser"),"index.html"));await pg.click("#start:not([disabled])");await pg.waitForSelector("#suggest-side");
 await pg.selectOption("#suggest-side","Eregion");await pg.waitForSelector("#suggest-unasked");await settled();await pg.check("#suggest-unasked");
 let runs=0;do{await pg.click("#advance");await pg.waitForTimeout(500);await settled();runs++}while(runs<30&&!/have met at/.test(await pg.textContent("#order-summary")));
 await pg.waitForSelector("#battle-setup");if(await pg.locator("select[aria-label=Game]").inputValue()!=="LB")await pg.selectOption("select[aria-label=Game]","LB");await shot("desk");
 await pg.click("#battle-setup");await pg.waitForSelector("#battle-board");await shot("ready");const setup=await pg.textContent("#order-summary");assert.match(setup,/moves first/,"the setup describes the field");
 await pg.click("#battle-board");await pg.click(".lbb-act button >> nth=0");
 // The first turn: ending it with nobody on the field asks once more, and the computer can place the line.
 const act=t=>pg.locator(".lbb-act button",{hasText:t});await pg.waitForFunction(()=>/Skip|Roll for commands/.test(document.querySelector(".lbb-act").textContent));if(await act("Skip").count())await act("Skip").click();
 await act("Roll for commands").click();await act("End turn").click();await pg.waitForSelector(".lbb-note");assert.match(await pg.textContent(".lbb-note"),/on the field yet/);
 await act("place my line").click();if(await act("Skip").count())await act("Skip").click();await pg.waitForFunction(()=>/Roll for commands/.test(document.querySelector(".lbb-act").textContent));assert.ok(await pg.locator(".lbb-zone .lbb-counter.lbb-s0").count()>2,"the line is placed");
 // Plays by clicking until the battle ends: whole zones, attacks first, then towards the enemy.
 const play=turns=>pg.evaluate(async turns=>{
  const $=q=>[...document.querySelectorAll(q)],acts=()=>$(".lbb-act button:not([disabled])"),text=()=>document.querySelector(".lbb-act").textContent;let ended=0,idle=0,tried=new Set();
  for(let i=0;i<6000&&idle<4000;i++){
   if(/Back to the campaign/.test(text()))return "over";if(document.querySelector(".lbb-note"))throw Error(document.querySelector(".lbb-note").textContent);
   const skip=acts().find(x=>/^Skip/.test(x.textContent));if(skip){skip.click();await new Promise(r=>setTimeout(r,5));idle++;continue}idle=0;
   const end=acts().find(x=>x.textContent==="End turn");if(!end){acts()[0].click();tried.clear();continue}
   const attack=document.querySelector(".lbb-attack");if(attack){attack.click();continue}
   const way=document.querySelector(".lbb-ways button");if(way){way.click();continue}
   const can=$(".lbb-zone.can");if(can.length){can[0].click();continue}
   const zones=$(".lbb-reserve,.lbb-zone").filter(z=>z.querySelector(".lbb-counter.lbb-s"+window.lbSide+":not(.used)")),z=zones.find(z=>!tried.has(z.querySelector(".lbb-counter:not(.used)").title+z.textContent));
   if(z){tried.add(z.querySelector(".lbb-counter:not(.used)").title+z.textContent);const all=z.querySelector(":scope > button:last-child");if(z.className.includes("reserve")&&all?.textContent==="Select all")all.click();else z.click();continue}
   end.click();tried.clear();if(++ended>=turns)return "paused"}
  throw Error("stuck: "+text())},turns);
 await pg.evaluate(()=>{window.lbSide=0});
 let state=await play(2);await shot("board");
 if(state==="paused"){await pg.waitForFunction(()=>/Roll for commands|Back to the campaign/.test(document.querySelector(".lbb-act").textContent)||document.querySelector(".lbb-act button"));
  // Leave and come back: the game is where it was.
  const turn=await pg.textContent(".lbb-top span");await pg.click(".lbb-top button:last-child");await pg.waitForSelector("#battle-board");assert.match(await pg.textContent("#battle-board"),/Carry on/);
  await pg.click("#battle-board");assert.equal(await pg.textContent(".lbb-top span"),turn);await pg.click(".lbb-act button >> nth=0");state=await play(99)}
 assert.equal(state,"over");await shot("over");await pg.click("text=Back to the campaign");await pg.waitForSelector("#battle-record");await shot("result");
 const held=pg.locator("select[aria-label='Who held the field?']");if(await held.count())await held.selectOption("0");
 await pg.click("#battle-record");await pg.waitForFunction(()=>/Battle recorded/.test(document.getElementById("status").textContent));await shot("recorded");
 assert.deepEqual(errs,[]);await b.close();console.log("PASS a campaign battle played on the Lost Battles board: "+setup.replace(/\s+/g," ").slice(0,900));
})().catch(e=>{console.error(e);process.exit(1)});
