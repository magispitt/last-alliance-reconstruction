"""Optional developer browser acceptance; requires Playwright and Chromium.
Run python evs/browser/browser_smoke.py in a full local checkout.
No dependencies are needed for players. This script is not an engine test.
"""
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright, expect

page_path = (Path(__file__).resolve().parent / "index.html").as_uri()
with sync_playwright() as p, TemporaryDirectory() as temp:
    browser = p.chromium.launch(headless=True)
    context = browser.new_context(viewport={"width": 1440, "height": 900}, accept_downloads=True, offline=True)
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(page_path)
    expect(page.locator("#start")).to_be_enabled()
    page.locator("#start").click(timeout=120000)
    expect(page.locator("#date")).to_contain_text("March", timeout=120000)
    expect(page.locator("#details")).to_contain_text("20,679")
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
    page.locator("#advance").click(timeout=120000)
    expect(page.locator("#date")).to_contain_text("PREVIEW", timeout=120000)
    with page.expect_download() as download:
        page.locator("#save").click()
    file=Path(temp)/"opening.json"
    download.value.save_as(file)
    page.locator("#cancel").click()
    expect(page.locator("#date")).to_contain_text("March")
    page.locator("#advance").click(timeout=120000)
    page.locator("#confirm").click(timeout=120000)
    expect(page.locator("#date")).to_contain_text("April")
    page.once("dialog", lambda d: d.accept())
    page.locator("#load").set_input_files(file)
    expect(page.locator("#status")).to_contain_text("replayed", timeout=120000)
    expect(page.locator("#date")).to_contain_text("March")
    page.locator("#fit").click()
    page.locator("#zoom-in").click()
    page.locator("#zoom-out").click()
    page.set_viewport_size({"width":390,"height":844})
    page.wait_for_timeout(300)
    assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth+1"), "Narrow-screen horizontal overflow"
    assert not errors, errors
    browser.close()
    print("Actual Chromium smoke passed (visual review and performance remain manual).")
