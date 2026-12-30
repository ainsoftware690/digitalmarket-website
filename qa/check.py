"""Production QA for a local, keyless build. No external form submissions."""
import json, os, re
from urllib.parse import urlsplit
from xml.etree import ElementTree
from html.parser import HTMLParser
from playwright.sync_api import sync_playwright

base = "http://127.0.0.1:4173"
site = "https://www.digitalmarketmart.com"
class Tags(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links, self.canonical, self.headings, self.desc = set(), [], 0, []
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "a" and a.get("href","").startswith("/"):
            self.links.add(urlsplit(a["href"]).path)
        if tag == "link" and a.get("rel") == "canonical":
            self.canonical.append(a["href"])
        if tag == "h1": self.headings += 1
        if tag == "meta" and a.get("name") == "description":
            self.desc.append(a["content"])

with sync_playwright() as p:
    api = p.request.new_context(base_url=base)
    xml = ElementTree.fromstring(api.get("/sitemap.xml").body())
    urls = [item.text for item in xml.findall(".//{*}loc")]
    assert len(urls) == len(set(urls)) and len(urls) >= 46
    assert site+"/sitemap.xml" in api.get("/robots.txt").text()
    cities, links, titles, descs = [], set(), set(), set()
    for url in urls:
        path = urlsplit(url).path
        assert url.startswith(site+"/")
        res = api.get(path, max_redirects=0)
        assert res.status == 200, (path,res.status)
        html = res.text()
        tags = Tags()
        tags.feed(html)
        assert tags.headings == 1, (path,tags.headings)
        assert tags.canonical == [url.rstrip("/")], (url, tags.canonical)
        assert len(tags.desc)==1 and tags.desc[0] not in descs, (url, tags.desc)
        descs.update(tags.desc)
        title = re.findall("<title>(.*?)</title>",html)
        assert len(title)==1 and title[0] not in titles, (path,title)
        titles.update(title)
        assert "478-6786" not in html and "3014786786" not in html, path
        blocks = re.findall('<script type="application/ld\\+json">(.*?)</script>',html)
        assert blocks, path
        for block in blocks: json.loads(block)
        if path.startswith("/locations/"):
            cities.append(path)
            assert '"areaServed":{"@type":"Place"' in html and 'id="audit"' in html
        links.update(tags.links)
    assert len(cities)==8 and set(cities)<=links
    for link in links:
        assert api.get(link).ok, link
    print(len(urls),"pages, unique titles/descriptions, canonical URLs, H1 and JSON-LD passed.",len(links),"internal paths passed.")
    assert api.get("/locations/unknown-market").status == 404
    assert api.get("/portfolio",max_redirects=0).status==308
    for path in ("/api/chat","/api/contact"):
        assert api.post(path,data={}).status==422
        assert api.post(path,data="{").status==400
    browser=p.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
    page=browser.new_page(reduced_motion="reduce")
    page.set_default_timeout(26000)
    errors=[]
    page.on("pageerror",lambda err:errors.append(str(err)))
    page.route("**/*",lambda r: r.continue_() if r.request.url.startswith(base) else r.abort())
    for path in ["/","/locations",*cities,"/free-audit","/contact"]:
        print("Browser",path)
        page.goto(base+path,wait_until="domcontentloaded")
        page.evaluate("document.fonts.ready")
        for width in (320,390,768,1024,1150,1440):
            page.set_viewport_size({"width":width,"height":860})
            overflow=page.evaluate("document.documentElement.scrollWidth - innerWidth")
            assert overflow<=1,(path,width,overflow)
            assert page.locator('nav[aria-label=Main]').evaluate("n=>n.scrollWidth<=n.clientWidth+1"),(path,width,"nav")
        if path=="/locations":
            page.locator("input[type=number]").first.fill("500")
            assert page.locator("output").inner_text()=="$100.00"
        if path in ("/",cities[0]) and os.getenv("PREVIEW"):
            page.wait_for_function("document.querySelector('main img').naturalWidth>0")
            page.screenshot(path=os.getenv("PREVIEW")+("/home.png" if path=="/" else "/city.png"))
    print("Responsive layout checks passed on 12 routes at 6 widths. Calculator passed.")
    page.set_viewport_size({"width":390,"height":844})
    page.goto(base+"/locations/hagerstown-md")
    if os.getenv("PREVIEW"):
        page.screenshot(path=os.getenv("PREVIEW")+"/mobile.png")
    page.get_by_role("button",name="Open menu").click()
    page.locator('#mobile-menu a[href="/locations"]').click()
    page.wait_for_url(base+"/locations")
    page.goto(base+"/locations/hagerstown-md")
    page.locator('a[href="#audit"]').click()
    page.locator("#name").fill("QA Example")
    page.locator("#email").fill("qa@example.com")
    payloads=[]
    def mock(route):
        payloads.append(route.request.post_data_json)
        ok=len(payloads)>1
        route.fulfill(status=200 if ok else 503,json={"success":ok,"message":"Example failure"})
    page.route("**/api/contact",mock)
    page.locator('form button[type=submit]').click()
    page.locator('form [role=alert]').wait_for()
    events="(window.dataLayer||[]).filter(x=>x.event==='generate_lead')"
    assert not page.evaluate(events)
    page.locator('form button[type=submit]').click()
    page.get_by_text("Audit requested",exact=True).wait_for()
    leads=page.evaluate(events)
    assert len(leads)==1 and leads[0]["market"]=="Hagerstown, MD" and "Hagerstown, MD" in payloads[-1]["message"]
    page.goto(base+"/contact?service=seo-optimizer")
    assert page.locator("#service").input_value()=="SEO & local SEO"
    page.locator("#name").fill("QA Example")
    page.locator("#email").fill("qa@example.com")
    page.locator("#message").fill("Please discuss a marketing plan")
    page.locator('form button[type=submit]').click()
    page.get_by_text("Message sent",exact=True).wait_for()
    assert len(page.evaluate(events))==1 and payloads[-1]["service"]=="SEO & local SEO"
    assert not errors,errors
    print("404, redirect, invalid APIs, menu, mocked audit retry, city attribution and lead deduplication passed.")
    browser.close()
