"use strict";
// Real-browser check that a campaign opened from a file survives closing the page. Usage: node playtest_autosave.cjs [screenshot.png]
const {chromium}=require("playwright"),path=require("node:path"),assert=require("node:assert/strict"),os=require("node:os"),fs=require("node:fs");
(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),"evs-autosave-")),ctx=await chromium.launchPersistentContext(dir,{viewport:{width:1440,height:900},deviceScaleFactor:2}),errs=[];
 const open=async()=>{const pg=await ctx.newPage();pg.on("pageerror",e=>errs.push(e.message));pg.on("dialog",d=>d.accept());await pg.goto("file://"+path.join(__dirname,"../browser/index.html"));await pg.waitForSelector("#start:not([disabled])",{state:"attached"});await pg.waitForTimeout(400);return pg};
 const date=pg=>pg.textContent("#date"),saved=pg=>pg.waitForFunction(()=>document.getElementById("saved-state").textContent==="Saved in this browser"),started=pg=>pg.waitForFunction(()=>/S\.A\./.test(document.getElementById("date").textContent),null,{timeout:180000});
 let pg=await open();assert(await pg.isVisible("#opening-choice")&&!await pg.isVisible("#resume"),"a first visit offers the opening choices");
 await pg.click("#start");await started(pg);await saved(pg);assert(!await pg.isVisible("#opening-choice"),"opening choices are hidden while playing");
 await pg.click("#advance");await pg.waitForFunction(()=>/April/.test(document.getElementById("date").textContent));await pg.waitForFunction(()=>document.getElementById("saved-state").textContent==="Saving…",null,{timeout:2000}).catch(()=>{});await saved(pg);await pg.close();
 pg=await open();assert(/Apr/.test(await pg.textContent("#resume"))&&!await pg.isVisible("#opening-choice"),"the next visit offers the saved campaign");if(process.argv[2])await pg.screenshot({path:process.argv[2]});
 await pg.click("#resume");await started(pg);assert(/April/.test(await date(pg)),"it continues from the same month");await saved(pg);
 await pg.click("#new-campaign");assert(await pg.isVisible("#opening-choice"));await pg.click("#start");await pg.waitForFunction(()=>/March/.test(document.getElementById("date").textContent));await saved(pg);assert(!await pg.isVisible("#opening-choice"));
 await pg.click("#ws-advanced");await pg.click("#ws-management");await pg.locator("summary",{hasText:"Local checkpoints"}).click();await pg.click("text=Restore previous campaign");await pg.waitForFunction(()=>/April/.test(document.getElementById("date").textContent));
 assert.deepEqual(errs,[]);await ctx.close();fs.rmSync(dir,{recursive:true,force:true});console.log("PASS autosave in a real browser");
})().catch(e=>{console.error(e);process.exit(1)});
