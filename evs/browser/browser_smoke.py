"""Developer-only actual browser acceptance, including packaged-file launch.

Run python evs/browser/browser_smoke.py [--zip path/to/EVS-v62a-offline.zip]
Requires Python Playwright and installed Chromium (or --executable-path).
No dependencies for players. All game orders below are disposable diagnostics.
"""
import argparse
import json
import time
import zipfile
import zlib
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright, expect

parser = argparse.ArgumentParser()
parser.add_argument("--zip", type=Path)
parser.add_argument("--executable-path")
parser.add_argument("--screenshots", type=Path)
args = parser.parse_args()
report = {"checks": [], "storage": "not tested", "timing_ms": {}}

def passed(name):
    report["checks"].append(name)

with sync_playwright() as p, TemporaryDirectory() as temp:
    tmp = Path(temp)
    if args.zip:
        with zipfile.ZipFile(args.zip) as z:
            assert z.testzip() is None
            manifest = json.loads(z.read("MANIFEST.json"))
            expected = {r["name"] for r in manifest["files"]} | {"MANIFEST.json"}
            assert set(z.namelist()) == expected and len(z.namelist()) == len(expected)
            for r in manifest["files"]:
                data = z.read(r["name"])
                assert len(data) == r["bytes"] and f"{zlib.crc32(data):08x}" == r["crc32"]
            assert all(Path(n).name == n for n in expected)
            z.extractall(tmp / "player")
        entry = tmp / "player/index.html"
        passed("Portable ZIP independently extracted and manifest verified")
    else:
        entry = Path(__file__).resolve().parent / "index.html"
    launch = {"headless": True}
    if args.executable_path:
        launch["executable_path"] = args.executable_path
    browser = p.chromium.launch(**launch)
    report["browser"] = browser.version
    context = browser.new_context(viewport={"width":1440,"height":900},
                                  accept_downloads=True, offline=True)
    page = context.new_page()
    page.set_default_timeout(120000)
    errors, network = [], []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("request", lambda r: network.append(r.url) if r.url.startswith(("http:", "https:")) else None)
    page.on("dialog", lambda d: d.accept())
    page.goto(entry.as_uri())
    expect(page.locator("#start")).to_be_enabled()
    t = time.perf_counter()
    page.locator("#start").click()
    expect(page.locator("#details")).to_contain_text("20,679")
    report["timing_ms"]["opening"] = round((time.perf_counter()-t)*1000)
    expect(page.locator("#date")).to_contain_text("March")
    page.wait_for_function("""() => {
      const c=document.querySelector('#map'), data=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
      const colors=new Set();
      for(let i=0;i<data.length;i+=256){colors.add(data[i]+','+data[i+1]+','+data[i+2]);if(colors.size>8)return true}
      return false
    }""", timeout=30000)
    for mode in ["Terrain", "Political", "Diplomatic", "Military", "Economic", "Logistics"]:
        b=page.locator("#modes").get_by_role("button", name=mode, exact=True)
        b.click()
        expect(b).to_have_attribute("aria-pressed","true")
        expect(page.locator("#legend")).not_to_be_empty()
    page.locator("#search").fill("Ost-in-Edhil")
    page.locator("#results button").first.click()
    expect(page.locator("#detail-title")).to_contain_text("Ost-in-Edhil")
    expect(page.locator("#details")).to_contain_text("Monthly production")
    page.locator("#search").fill("army-home-06")
    page.locator("#results button").first.click()
    expect(page.locator("#details")).to_contain_text("2,337")
    page.locator("#actor").select_option("Mordor")
    expect(page.locator("#advance")).to_be_disabled()
    page.locator("#actor").select_option("")
    passed("Actual opening, painted map, six map modes, search and faction controls")

    def save(name):
        with page.expect_download() as d:
            page.locator("#save").click()
        file=tmp/name
        d.value.save_as(file)
        return file, json.loads(file.read_text(encoding="utf-8"))

    def load(file):
        page.locator("#load").set_input_files(file)
        expect(page.locator("#status")).to_contain_text("replayed")

    page.locator("#advance").click()
    expect(page.locator("#date")).to_contain_text("PREVIEW")
    opening, ws=save("opening.json")
    assert ws["state"]["turn"]==0
    page.locator("#cancel").click()
    expect(page.locator("#date")).to_contain_text("March")
    page.locator("#advance").click()
    page.locator("#confirm").click()
    expect(page.locator("#date")).to_contain_text("April")
    load(opening)
    expect(page.locator("#date")).to_contain_text("March")
    passed("Real file download/import and committed-only preview")
    page.locator("#fit").click()
    page.locator("#zoom-in").click()
    page.locator("#zoom-out").click()
    canvas=page.locator("#map")
    canvas.scroll_into_view_if_needed()
    r=canvas.bounding_box()
    page.mouse.move(r["x"]+r["width"]/2,r["y"]+r["height"]/2)
    page.mouse.down()
    page.mouse.move(r["x"]+r["width"]/2+40,r["y"]+r["height"]/2+30,steps=5)
    page.mouse.up()
    page.mouse.wheel(0,-120)
    page.wait_for_timeout(150)
    if args.screenshots:
        args.screenshots.mkdir(parents=True, exist_ok=True)
        page.screenshot(path=str(args.screenshots/"desktop.png"))
    page.set_viewport_size({"width":390,"height":844})
    page.wait_for_timeout(300)
    assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth+1"), "Narrow-screen horizontal overflow"
    if args.screenshots:
        page.screenshot(path=str(args.screenshots/"narrow.png"))
    page.set_viewport_size({"width":1440,"height":900})
    passed("Map pan/zoom and narrow viewport overflow check")

    # Real IndexedDB protocol on the offline file origin, isolated browser context.
    # Failure is reported as an optional storage limitation, not a failed portable save.
    report["storage"] = page.evaluate("""async () => {
      let store;
      const key='acceptance-smoke-'+Date.now();
      try {
        store=EVSManagement.storage(window.indexedDB);
        const document=EVS.serialize(EVS.open());
        await store.put({key,document});
        const r=await store.get(key);
        if(!r||r.document!==document) throw Error('Read-back mismatch');
        EVS.resume(r.document);
        return 'Actual IndexedDB write/read/replay passed in this browser context';
      } catch(e) {return 'Unavailable or failed: '+e.message}
      finally {if(store)try{await store.remove(key)}catch{}}
    }""")
    if report["storage"].startswith("Actual"):
        passed("Real IndexedDB checkpoint read/write and replay")

    # Same verified small local fixture as verify_battles.cjs; actual source stocks.
    fixture=page.evaluate("""() => {
      const E=EVS,{C,S,ledger}=E.context();
 let opts={assumption:"Disposable local browser battle diagnostic",calendarStart:{year:1693,month:3},factions:["Eregion","Mordor"],roster:{baseline:"inactive",assumption:"Explicit synthetic muster",day:0},hexes:[{id:"0,0",q:0,r:0,terrain:"open",owner:"Eregion"},{id:"1,0",q:1,r:0,terrain:"open",owner:"Mordor"}],sites:[{id:"west",hex:"0,0",owner:"Eregion",stock:100000,capacity:100000,production:0,recruitCap:3000,fort:0},{id:"east",hex:"1,0",owner:"Mordor",stock:100000,capacity:100000,production:0,recruitCap:3000,fort:0}],relations:[{a:"Eregion",b:"Mordor",kind:"hostile"}]};
 let bw=C.create(S.create(ledger,opts)),go=(kind,x={})=>{bw=E.order(bw,{kind,reason:"Disposable browser diagnostic",...x})};
 for(let [f,profile,code,site,group,quantity] of [["Eregion","he","VHI","west","elves",1200],["Mordor","mor","AHI","east","orcs",1600]]){
  let c=bw.state.roster.cohorts.find(c=>c.faction===f&&c.profile===profile&&c.code===code&&c.kind==="ordinary"&&!c.roleStockId),lot=()=>bw.state.roster.lots.find(l=>l.cohortId===c.id&&l.status==="inactive"&&!l.place);
  go("deploy",{site,evidence:"synthetic",moves:[{lotId:lot().id,quantity}]});go("recruit",{site,evidence:"synthetic",moves:[{lotId:bw.state.roster.lots.find(l=>l.cohortId===c.id&&l.place==="site:"+site&&l.status==="inactive").id,quantity}]});go("form",{site,group,capacity:50000,stock:50000,moves:[{lotId:bw.state.roster.lots.find(l=>l.cohortId===c.id&&l.place==="site:"+site&&l.status==="ready").id,quantity}]});
 }
 go("seal");go("march",{group:"elves",path:["1,0"]});
      return E.serialize(bw)
    }""")
    contact=tmp/"contact.json"
    contact.write_text(fixture, encoding="utf-8")
    load(contact)
    battle=page.locator("#battle-editor")
    def open_ancestors(loc):
        loc.evaluate("(el)=>{for(let x=el;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true}")
        return loc
    def button(label):
        return open_ancestors(battle.get_by_role("button", name=label, exact=True))
    def field(label, base=None):
        # Exact nested label text, excluding select option labels.
        base = battle if base is None else base
        loc=base.locator("label")
        candidates=loc.evaluate_all("(ls)=>ls.map(l=>Array.from(l.childNodes).filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim())")
        indexes=[i for i,x in enumerate(candidates) if x==label]
        assert len(indexes)==1, (label,candidates)
        return open_ancestors(loc.nth(indexes[0]).locator("input,select,textarea").first)
    def draft(ws,id):
        return next(d for d in ws["drafts"] if d["id"]==id)
    def reserve(system, quantities, id):
        field("Encounter hex").select_option("1,0")
        field("System").select_option(system)
        field("Side 0 army").select_option("elves")
        field("Side 1 army").select_option("orcs")
        field("Battle ID").fill(id)
        for i,q in enumerate(quantities):
            open_ancestors(battle.locator("table").nth(i).locator("input").first).fill(str(q))
        button("Preview reservation").click()
        expect(page.locator("#order-summary")).to_contain_text(id)
        page.locator("#confirm").click()
    def settle(id):
        button("Record reserve assessment").click()
        button("Finalize battle fates").click()
        button("Preview one-time settlement").click()
        page.locator("#confirm").click()
        _,ws=save(id+"-settled.json")
        assert next(e for e in ws["state"]["engagements"] if e["id"]==id)["status"]=="settled"
        assert not any(d["id"]==id for d in ws["drafts"])
        return ws
    for system in ("SBG","WotR"):
        id="smoke-"+system
        reserve(system,(8,8),id)
        _,ws=save(id+"-reserved.json")
        m=draft(ws,id)["fates"]["manifest"]
        plan=page.evaluate("""([m,system])=>{
          let refs=EVS.context().refs,size=system==="SBG"?1:8;
          return m.components.map((c,i)=>{let r=refs.find(r=>r.system===system&&r.faction===c.faction&&r.pool===c.profile&&r.maxItems>=c.quantity/size&&(system==="SBG"?["High Elf melee","Morannon shield infantry"].includes(r.role):r.size===size&&!r.host));if(!r)throw Error("No source row");return {id:"line"+i,items:c.quantity/size,members:[{componentId:c.id,quantity:c.quantity}],reference:{table:r.table,line:r.line},roleEvidence:"Explicit disposable source selection"}})
        }""",[m,system])
        field("Roster plan (editable JSON)").fill(json.dumps(plan))
        button("Keep roster in battle draft").click()
        field("Field possession").select_option("1")
        field("Field status / evidence").fill("Disposable field result")
        # The direct summary identifies the intended details, excluding ancestor matches.
        outcome=battle.locator("details").filter(has=page.locator("summary",has_text="Record tabletop outcome")).last
        for row in outcome.locator("details").all():
            field("Evidence",row).fill("Explicit test fate")
            field("ready",row).fill("6")
            field("dead",row).fill("1")
            field("wounded",row).fill("1")
        button("Record explicit tabletop result").click()
        ws=settle(id)
        assert sum(l["quantity"] for l in ws["state"]["roster"]["lots"] if l.get("battleId")==id and l["status"]=="dead")==2
        passed(system+" real DOM roster, fates, settlement and file export")
    id="smoke-LB"
    reserve("LB",(1000,1500),id)
    expect(battle.locator(".lb-zone")).to_have_count(20)
    field("AI controls").select_option("")
    button("Prepare begin with dice").click()
    button("Execute command").click()
    partial,ws=save("partial-LB.json")
    assert len(draft(ws,id)["transcript"]["journal"])==1
    load(partial)
    field("AI controls").select_option("0,1")
    button("Run AI until human turn / battle end").click()
    _,ws=save("terminal-LB.json")
    assert draft(ws,id)["transcript"]["finalState"]["ended"]
    button("Record LB outcome").click()
    ws=settle(id)
    assert len([e for e in ws["state"]["engagements"] if e["status"]=="settled"])==3
    passed("Native LB real board, command, file resume, both AI sides and settlement")
    assert not errors, errors
    assert not network, network
    passed("No page errors or HTTP requests during offline play")
    browser.close()
print(json.dumps(report, indent=2))
