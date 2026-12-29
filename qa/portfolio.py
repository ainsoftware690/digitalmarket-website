"""Local keyless build only. Positive feedback submissions are mocked."""
from playwright.sync_api import sync_playwright
import os
base='http://127.0.0.1:4173'
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
    p=b.new_page(viewport={'width':1440,'height':960},reduced_motion='reduce')
    p.set_default_timeout(45000)
    errors=[]
    p.on("pageerror",lambda e:errors.append(str(e)))
    p.route("**/*",lambda r:r.continue_() if r.request.url.startswith(base) else r.abort())
    api=pw.request.new_context(base_url=base)
    data=dict(name="QA User",email="qa@example.com",company="Example",project="Demo",message="Example feedback",kind="feedback")
    assert api.post('/api/contact',data=data).status==422
    assert api.post('/api/contact',data={**data,'publish':'false'}).status==422
    assert api.post('/api/contact',data={**data,'publish':False,'project':''}).status==422
    assert '/feedback' not in api.get('/sitemap.xml').text()
    print("Feedback validation passed")
    for path,title in [('/',"homepage"),('/work',"work"),('/feedback',"feedback")]:
        p.goto(base+path,wait_until='domcontentloaded')
        p.evaluate("document.fonts.ready")
        if path=='/':
            for label,domain in [('ReservationCarRent','reservationcarrent.com'),('Pinnacle Network & Security','pinnaclenetsec.com'),('ReservationKart','reservationkart.com')]:
                p.get_by_role("button",name="Show "+label,exact=True).click()
                p.locator('main a[data-track=project][href*="'+domain+'"]').wait_for()
            assert p.locator('main a[href^="/work#"]').count()==3
        elif path=='/work':
            assert p.locator("a[data-track=preview]").count()==6
            assert p.locator("a[data-track=project]").count()==6
            assert p.locator("#reviews-heading").count()==0
            for name in ('reservationkart','reservationcarrent','pinnacle'):
                assert p.locator('#'+name).count()==1
        else:
            assert 'noindex' in p.locator('meta[name=robots]').get_attribute('content')
        for width in [320,768,1440,390]:
            p.set_viewport_size(dict(width=width,height=960))
            assert p.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),(path,width)
            if width in (390,1440) and os.getenv('PREVIEW'):
                p.evaluate("async()=>{await Promise.all([...document.querySelectorAll('main img')].filter(i=>i.getBoundingClientRect().top<960).map(i=>i.decode()))}")
                p.screenshot(path=os.getenv('PREVIEW')+'/'+title+'-'+str(width)+'.png')
        print(path,'layout and content passed')
    payloads=[]
    def intercept(r):
        payloads.append(r.request.post_data_json)
        ok=len(payloads)>1
        r.fulfill(status=200 if ok else 503,json={'success':ok})
    p.route('**/api/contact',intercept)
    for publish in [False,True]:
        if publish:p.reload()
        for key in ['name','email','company','project','message']:
            p.locator('[name='+key+']').last.fill(data[key])
        assert not p.locator('[name=publish]').is_checked()
        if publish:p.locator('[name=publish]').check()
        button=p.locator('form button[type=submit]')
        button.click()
        if not publish:
            p.locator('form [role=alert]').wait_for()
            button.click()
        p.get_by_text('Thank you for your feedback.',exact=True).wait_for()
        assert payloads[-1]['publish']==publish
        assert not p.evaluate("(window.dataLayer||[]).some(x=>x.event==='generate_lead')")
    assert not errors,errors
    print('Consent off/on, retry, no sales lead event and browser error checks passed')
    b.close()
