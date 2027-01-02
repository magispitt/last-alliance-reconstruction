"use strict";
// Real-browser check of playing one side: the others act without asking until something needs the player, a battle is
// fought by the computer in one click, and one Undo takes the whole run back.
const {chromium}=require("playwright"),path=require("node:path"),assert=require("node:assert/strict");
(async()=>{
 const b=await chromium.launch(),pg=await b.newPage({viewport:{width:1440,height:900}}),errs=[];pg.on("pageerror",e=>errs.push(e.message));pg.on("dialog",d=>d.accept());pg.setDefaultTimeout(180000);
 const settled=()=>pg.waitForFunction(()=>document.getElementById("advance").getAttribute("aria-busy")!=="true"&&!/campaign goes on|Working|weighing/.test(document.getElementById("status").textContent)),date=()=>pg.textContent("#date");
 await pg.goto("file://"+path.join(__dirname,"../browser/index.html"));await pg.click("#start:not([disabled])");await pg.waitForSelector("#suggest-side");
 await pg.selectOption("#suggest-side","Eregion");await pg.waitForSelector("#suggest-unasked");await settled();await pg.check("#suggest-unasked");
 assert.equal(await pg.inputValue("#army-faction"),"Eregion","the list shows the side being played");const start=await date();
 // The player may ask what their own side could do; nothing is ordered by asking.
 await pg.click("#suggest-mine");await pg.waitForFunction(()=>/Suggestions for Eregion/.test(document.getElementById("suggest-editor").textContent)&&!/Working out/.test(document.getElementById("suggest-editor").textContent));await settled();
 assert.equal(await date(),start);await pg.click("#own-suggestions >> text=Hide");await pg.waitForSelector("#suggest-mine");
 // With no orders of the player's own it pauses every season, unless a battle comes first.
 let runs=0;do{await pg.click("#advance");await pg.waitForTimeout(500);await settled();runs++}while(runs<30&&!/have met at/.test(await pg.textContent("#order-summary")));
 const met=await pg.textContent("#order-summary");assert.match(met,/have met at/,"it runs on to the first battle");assert.notEqual(await date(),start);
 await pg.click("#battle-quick");await pg.waitForFunction(()=>/^(Victory for|A battle without)/.test(document.getElementById("preview-title").textContent)||/Check the losses/.test(document.getElementById("order-summary").textContent));
 for(let i=0;i<4+runs&&await date()!==start;i++)await pg.click("#undo");
 assert.equal(await date(),start,"one Undo takes each run back");assert.deepEqual(errs,[]);
 // The ordinary month in one click: every suggested order approved and carried out, after one look where another people's land is crossed.
 await pg.selectOption("#suggest-side","Mordor");await settled();await pg.click("#suggest-mine");await pg.waitForSelector("#suggest-mine-go");await settled();
 await pg.check("#suggest-estimate");await pg.waitForSelector("#suggest-how");assert.ok(!await pg.isVisible("#suggest-unasked"),"settled, how the others act is folded away");
 await pg.click("#suggest-mine-go");await pg.waitForTimeout(500);
 if(await pg.isEnabled("#confirm")){assert.equal(await pg.textContent("#confirm"),"Confirm and continue");await pg.click("#confirm");await pg.waitForTimeout(500)}
 await settled();assert.ok(!await pg.isEnabled("#confirm"));assert.equal(await pg.textContent("#confirm"),"Confirm");assert.match(await pg.textContent("#order-summary"),/It is (now|still)/,"the campaign went on by itself");
 // Looking at supply shows the supply map, and leaving it puts the earlier view back.
 const view=()=>pg.textContent("#modes [aria-pressed=true]");await pg.click("#pane-logistics");assert.equal(await view(),"Supply");await pg.click("#pane-command");assert.equal(await view(),"Armies");assert.deepEqual(errs,[]);
 await b.close();console.log("PASS playing one side in a real browser");
})().catch(e=>{console.error(e);process.exit(1)});
