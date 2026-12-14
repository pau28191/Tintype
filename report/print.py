"""Generate and verify the local report, then render review copies."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import fitz

folder = Path(__file__).resolve().parent
pdf = folder.parent / 'Tintype.pdf'
with sync_playwright() as p:
    browser=p.chromium.launch(channel='msedge')
    page=browser.new_page()
    page.goto((folder/'report.html').as_uri(),wait_until='networkidle')
    page.emulate_media(media='print')
    assert page.evaluate('Array.from(document.images).every(i=>i.naturalWidth>0)')
    assert page.evaluate('Array.from(document.querySelectorAll("section")).every(s=>s.scrollHeight<=s.clientHeight+1)')
    page.pdf(path=pdf,prefer_css_page_size=True,print_background=True)
    browser.close()
out=folder.parent/'.review'
out.mkdir(exist_ok=True)
with fitz.open(pdf) as doc:
    assert len(doc)==7
    for i,page in enumerate(doc):
        assert len(page.get_text())>100
        page.get_pixmap(matrix=fitz.Matrix(.85,.85)).save(out/f'{i+1}.png')
        print(i+1,len(page.get_text()),'characters',len(page.get_images()),'images')
