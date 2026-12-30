import os
from playwright.sync_api import sync_playwright
base="http://127.0.0.1:4173"
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
    p=b.new_page(viewport={"width":390,"height":844},reduced_motion="reduce")
    p.set_default_timeout(30000)
    sent=[]
    def reply(r):
        sent.append(r.request.post_data_json['messages'])
        r.fulfill(json={"reply":"Test response "+str(len(sent))})
    p.route("**/*",lambda r:r.continue_() if r.request.url.startswith(base) else r.abort())
    p.route("**/api/chat",reply)
    p.goto(base+"/contact",wait_until="domcontentloaded")
    p.locator('button[aria-label="Open chat assistant"]').click()
    assert p.locator('#dmm-chat-panel a[href="/work"]').is_visible()
    for i in range(12):
        p.locator('#dmm-chat-input').fill('Question '+str(i))
        p.locator('#dmm-chat-input').press("Enter")
        p.get_by_text("Test response "+str(i+1),exact=True).wait_for()
    assert len(sent[-1])==19 and sent[-1][-1]['content']=='Question 11'
    p.locator('#dmm-chat-panel a[href="/contact"]').wait_for()
    print('PASS mobile chat, 12 simulated turns, bounded history and direct links')
    b.close()
