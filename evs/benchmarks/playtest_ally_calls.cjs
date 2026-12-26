"use strict";
// Real-browser playtest of the "which allies join?" question. Usage: node playtest_ally_calls.cjs [screenshot.png]
const {chromium}=require("playwright"),path=require("node:path"),assert=require("node:assert/strict");
(async()=>{
 const b=await chromium.launch(),pg=await b.newPage({viewport:{width:1440,height:900},deviceScaleFactor:2}),errs=[];
 pg.on("pageerror",e=>errs.push(e.message));pg.on("dialog",d=>d.accept());
 await pg.goto("file://"+path.join(__dirname,"../browser/index.html"));await pg.waitForSelector("#start:not([disabled])");await pg.click("#start");
 await pg.waitForFunction(()=>/1693/.test(document.querySelector("#date").textContent),null,{timeout:180000});
 const declare=async(a,b)=>{await pg.click("#ws-diplomacy");await pg.selectOption("#dip-a",a);await pg.selectOption("#dip-b",b);await pg.click("#dip-hostile");await pg.waitForSelector("#preview-tray:not([hidden])")};
 const status=async(a,b)=>{await pg.click("#ws-diplomacy");await pg.selectOption("#dip-a",a);await pg.selectOption("#dip-b",b);return (await pg.textContent(".dip-status")).split(" ·")[0]};
 const box=pg.locator("#ally-calls"),ticks=box.locator("input"),text=()=>pg.textContent("#order-summary");
 // Attack Lindon: four allies are asked; ticking and unticking changes only the preview.
 await declare("Dorwinion","Lindon");assert.equal(await ticks.count(),4);assert.match(await box.textContent(),/Which allies of Lindon join the war against Dorwinion\?/);
 await box.getByText("Eregion").click();assert.match(await text(),/Eregion joins the war against Dorwinion/);
 if(process.argv[2])await pg.screenshot({path:process.argv[2]});
 await box.getByText("Eregion").click();assert.doesNotMatch(await text(),/joins the war/);
 await box.getByRole("button",{name:"All of them join"}).click();assert.equal(await ticks.evaluateAll(x=>x.filter(i=>i.checked).length),4);
 await box.getByText("Eregion").click();await pg.click("#confirm");assert.ok(await box.isHidden());
 assert.equal(await status("Khazad-dûm","Dorwinion"),"At war");assert.equal(await status("Eregion","Dorwinion"),"Neutral");assert.equal(await status("Dorwinion","Lindon"),"At war");
 // One Undo takes back the war and everyone who joined it.
 await pg.click("#undo");assert.equal(await status("Khazad-dûm","Dorwinion"),"Neutral");assert.equal(await status("Dorwinion","Lindon"),"Neutral");
 // Cancelling after ticking leaves nothing behind, and a faction without allies raises no question.
 await declare("Dorwinion","Lindon");await box.getByRole("button",{name:"All of them join"}).click();await pg.click("#cancel");assert.ok(await box.isHidden());assert.equal(await status("Eregion","Dorwinion"),"Neutral");
 await declare("Lindon","Dorwinion");assert.ok(await box.isHidden());await pg.click("#cancel");
 // An attack ordered on the Campaign panel asks the same question before the march is committed.
 await pg.click("#ws-command");if(await pg.locator("#army-back").count())await pg.click("#army-back");await pg.selectOption("#army-faction","Dunlending ancestors");await pg.locator("#army-card .army-list button").first().click();
 await pg.click("#move-army");await pg.selectOption("#move-place","76,19");await pg.getByText("Attack and declare war on Eregion").click();
 if(await pg.locator("#move-teams").count())await pg.click("#move-teams");await pg.click("#move-go");
 await pg.waitForSelector("#preview-tray:not([hidden]), #move-fail",{timeout:60000});if(await pg.locator("#move-fail").count()){console.log("Forecast declined; marching this month: "+await pg.textContent("#move-fail p"));await pg.click("#move-now");await pg.waitForSelector("#preview-tray:not([hidden])")}
 assert.match(await box.textContent(),/Which allies of Eregion join the war against Dunlendings\?/);const forecast=/forecast below/.test(await box.textContent());
 await box.getByRole("button",{name:"All of them join"}).click();if(process.argv[3])await pg.screenshot({path:process.argv[3]});await pg.click("#confirm");
 assert.equal(await status("Khazad-dûm","Dunlending ancestors"),"At war");await pg.click("#advance");await pg.waitForFunction(()=>document.querySelector("#advance").getAttribute("aria-busy")==="false",null,{timeout:120000});
 console.log("Attack previewed "+(forecast?"with a forecast":"for this month")+"; Continue then said: "+await pg.textContent("#status"));
 // An ally who refuses to join a war is less likely to say yes when asked again; the panel says so beforehand.
 const odds=async()=>parseInt(await pg.textContent(".dip-outcome strong"));
 await pg.click("#ws-diplomacy");await pg.selectOption("#dip-a","Lindon");await pg.selectOption("#dip-b","Khazad-dûm");await pg.selectOption("#dip-request","join-war");await pg.selectOption("#dip-opponent","Mordor");
 const first=await odds();await pg.click(".dip-own summary");await pg.fill("#dip-die1","2");await pg.fill("#dip-die2","2");await pg.click("#dip-preview");await pg.waitForSelector("#preview-tray:not([hidden])");await pg.click("#confirm");
 await pg.selectOption("#dip-request","join-war");await pg.selectOption("#dip-opponent","Mordor");assert.ok(Math.abs(await odds()-first/2)<=1,"half the chance");
 assert.match(await pg.textContent(".dip-last"),/Refused in .*50% of the usual chance\. It recovers by/);assert.match(await pg.textContent(".dip-threshold"),/second roll of 1 to 100 is also 50 or less/);
 if(process.argv[4])await pg.locator("#dip-fields").screenshot({path:process.argv[4]});
 await pg.click("#dip-roll");await pg.waitForSelector("#preview-tray:not([hidden])");assert.notEqual(await pg.inputValue("#dip-again"),"");await pg.click("#cancel");
 assert.deepEqual(errs,[]);console.log("PASS ally question in a real browser");await b.close()
})().catch(e=>{console.error(e);process.exit(1)});
