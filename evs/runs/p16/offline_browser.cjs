"use strict";
// P16 §4 "Performance and offline user test": the packaged offline release, extracted and opened from disk
// (file://) in real Chromium with every non-file request aborted, played through its own controls on the
// P02F v4 opening with supply trains: start, forecast a Mordor march to Mount Doom, commit, run months to
// arrival, export the save, reopen the page, import it and check it replays byte for byte.
// Usage: node evs/runs/p16/offline_browser.cjs [outDir]   (needs Playwright; PLAYWRIGHT_MODULE / CHROME_BIN optional)
const fs=require("node:fs"),path=require("node:path"),os=require("node:os"),assert=require("node:assert/strict"),cp=require("node:child_process");
const {performance}=require("node:perf_hooks");
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||"playwright");
const repo=path.resolve(__dirname,"../../.."),out=path.resolve(process.argv[2]||path.join(__dirname,"offline-browser"));fs.mkdirSync(out,{recursive:true});
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),"evs-offline-")),zip=path.join(tmp,"release.zip"),dir=path.join(tmp,"release");
const sha=cp.execFileSync("git",["rev-parse","HEAD"],{cwd:repo}).toString().trim();
cp.execFileSync("node",[path.join(repo,"evs/browser/package_release.cjs"),zip,sha]);cp.execFileSync("unzip",["-q",zip,"-d",dir]);
const checks=[],times={},errors=[],blocked=[];const check=(n,v)=>{assert(v,n);checks.push(n);console.log("PASS "+n)};
const ARMY="p02b-home-27-001",DOOM="133,14";
async function main(){
 const browser=await chromium.launch(process.env.CHROME_BIN?{executablePath:process.env.CHROME_BIN}:{});let page;
 try{
  const ctx=await browser.newContext({viewport:{width:1440,height:900},acceptDownloads:true});
  await ctx.route("**/*",r=>{const u=r.request().url();if(u.startsWith("file://"))return r.continue();blocked.push(u);return r.abort()});
  const open=async()=>{page=await ctx.newPage();page.setDefaultTimeout(180000);page.on("pageerror",e=>errors.push(e.message));page.on("dialog",d=>d.accept());const t=performance.now();await page.goto("file://"+path.join(dir,"index.html"));await waitStatus("Ready");return (performance.now()-t)/1000};
  const $=s=>page.locator(s),status=()=>$("#status").innerText();
  const clean=async()=>{const s=await status();assert(!/^(Error:|Import failed:|Engine initialization failed:)/.test(s),s)};
  const waitStatus=re=>page.waitForFunction(re=>new RegExp(re).test(document.getElementById("status").textContent),re,{timeout:180000});
  const click=async s=>{await $(s).click();await clean()};
  const shot=n=>page.screenshot({path:path.join(n==="03-arrived"?out:tmp,n+".png")});
  const exportSave=async n=>{const dp=page.waitForEvent("download");await $("#save").click();const d=await dp;const p=path.join(tmp,n+".json");await d.saveAs(p);return fs.readFileSync(p,"utf8")},expand=t=>page.evaluate(x=>EVS.serialize(EVS.resume(x)),t);
  const trayText=()=>page.evaluate(()=>[document.getElementById('order-log')?.textContent,document.getElementById('order-summary').textContent].filter(Boolean).join('\n'));
  const advance=async()=>{await page.evaluate(()=>{document.getElementById('preview-turns').checked=true;document.getElementById('advance-span').value='1'});const t=performance.now();await click("#advance");await page.waitForFunction(()=>document.getElementById("advance").getAttribute("aria-busy")!=="true",{},{timeout:180000});await clean();const text=await trayText();return {seconds:(performance.now()-t)/1000,text}};
  times.bootSeconds=await open();check("Extracted offline release boots from disk in real Chromium",await $("#start").isEnabled());
  await page.evaluate(()=>{document.querySelector(".campaign-info").open=true});await $("#opening-choice").selectOption("p02f-v5");if(!await $("#trains-choice").isChecked())await $("#trains-choice").check();await page.evaluate(()=>{document.querySelector(".campaign-info").open=false});
  let t=performance.now();await click("#start");await waitStatus("campaign created");times.startSeconds=(performance.now()-t)/1000;
  check("P02F v4 opening with supply trains starts",(await $("#date").innerText()).length>0&&await $("#map").isVisible());await shot("01-opening");
  await click("#ws-command");await page.evaluate(()=>{document.getElementById("more-orders").open=true});await $("#quick-scope").selectOption("army:"+ARMY);await $("#quick-kind").selectOption("march");await $("#quick-hex").fill(DOOM);
  if(await $("#quick-transport").count())await $("#quick-transport").fill("Hardware moved by the formation's own crews and draught teams (P16 offline test)");
  t=performance.now();await page.getByRole("button",{name:"Forecast arrival and food",exact:true}).click();await clean();
  await page.waitForSelector("#preview-tray",{state:"visible"});times.forecastSeconds=(performance.now()-t)/1000;
  const forecast=await trayText();check("Forecast shows an arrival for the Mordor march",/arriv/i.test(forecast));await shot("02-forecast");
  await click("#confirm");const months=[];let arrived=false;
  for(let i=0;i<8&&!arrived;i++){const r=await advance();months.push(r.seconds);await click("#confirm");const w=JSON.parse(await expand(await exportSave("month-"+i)));arrived=w.state.groups.find(g=>g.id===ARMY)?.hex===DOOM}
  times.monthSeconds=months;check("Army reaches Mount Doom through the page's own controls",arrived);await shot("03-arrived");
  const saved=await exportSave("final");await page.close();times.reopenSeconds=await open();
  t=performance.now();const p=path.join(tmp,"reimport.json");fs.writeFileSync(p,saved);await $("#load").setInputFiles(p);await waitStatus("Save replayed and loaded|Import failed");await clean();times.importSeconds=(performance.now()-t)/1000;
  const head=JSON.parse(saved);check("Export is a compact save that names its opening and omits the map",head.schema==="EVS-save-v2"&&head.opening==="p02f-v5"&&!("genesis" in head)&&!("state" in head)&&saved.length<500000);
  check("Compact save file reopens in a fresh page and re-exports byte for byte",await exportSave("reexported")===saved);
  check("No network request left the machine",blocked.length===0);check("No uncaught page errors",errors.length===0);
 }finally{fs.writeFileSync(path.join(out,"result.json"),JSON.stringify({sourceCommit:sha,browser:browser.version(),checks,times,blocked,errors},null,1)+"\n");await browser.close();fs.rmSync(tmp,{recursive:true,force:true})}
 console.log("RESULT "+JSON.stringify({checks:checks.length,times}));
}
main().catch(e=>{console.error(e);process.exitCode=1});
