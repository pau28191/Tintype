"""Exercise the actual local page and capture the report figures."""
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
shots = root / 'screenshots'
shots.mkdir(exist_ok=True)
with sync_playwright() as p:
    browser = p.chromium.launch(channel='msedge')
    page = browser.new_page(viewport=dict(width=1220, height=870))
    page.set_default_timeout(4500)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda msg: errors.append(msg.text) if msg.type == 'error' else None)
    page.on('requestfailed', lambda req: errors.append(req.url))
    page.goto((root / 'index.html').as_uri(),wait_until='networkidle')
    def click(key):
        page.get_by_role('button', name=key, exact=True).click()
    def shot(name):
        page.evaluate('scrollTo(0,0)')
        page.mouse.move(0,0)
        page.screenshot(path=shots / (name+'.png'))
    def output():
        return page.locator('#work').inner_text()
    def pixel(canvas):
        return page.eval_on_selector('#'+canvas,'c=>Array.from(c.getContext("2d").getImageData(200,150,1,1).data)')
    assert page.locator('#name').inner_text()=='Fuji at dusk'
    assert pixel('source')!=pixel('result')
    shot('studio')
    page.locator('#split').press('ArrowRight')
    assert page.locator('#split').input_value()=='40'
    click('Identity')
    assert pixel('source')==pixel('result')
    cell=page.locator('#grid input').first
    cell.fill('bad')
    assert page.locator('#inverse').is_disabled() and 'paused' in page.inner_text('#error')
    cell.fill('2')
    assert '[320, 80, 40]' in output() and '[255, 80, 40]' in output()
    shot('red')
    page.click('#inverse')
    assert 'Recovered from mix ≈ [160, 80, 40]' in output()
    assert page.evaluate('''() => {
      const bytes = result.getContext('2d').getImageData(0,0,1200,750).data;
      return bytes.every((n,i)=>n===original[i]);
    }''')
    click('Swap')
    page.select_option('#second',label='Red ×2')
    assert '[80, 80, 160]' in output() and page.inner_text('#det')=='≈ -2'
    page.click('#order')
    assert '[40, 80, 320]' in output()
    page.select_option('#second',label='Off')
    click('Gray')
    assert page.locator('#inverse').is_disabled() and '[90, 90, 90]' in output()
    shot('gray')
    def matrix(values):
        page.evaluate("""values=>{
          const cells=document.querySelectorAll('#grid input');
          values.forEach((v,i)=>cells[i].value=v);
          cells[0].dispatchEvent(new Event('input'));
        }""",values)
    matrix([1,2,3,2,1,1,3,3,4])
    page.select_option('#second',label='Sunset')
    assert 'Singular' in page.inner_text('#why') and page.inner_text('#det')=='0'
    page.select_option('#second',label='Off')
    matrix([1,1.0000000074505806,0,1.0000000074505806,1.0000000149011612,0,0,0,1])
    assert 'rounded' in page.inner_text('#det') and page.locator('#inverse').is_disabled()
    click('Gray')
    page.click('summary')
    assert 'Combined M' in page.inner_text('#coeff')
    page.locator('#probe input').first.fill('256')
    assert 'whole numbers' in page.inner_text('#note')
    page.click('#example')
    page.set_input_files('#file',dict(name='bad.png',mimeType='image/png',buffer=b'bad'))
    page.wait_for_selector('#uploadError:visible')
    page.set_input_files('#file',shots/'studio.png')
    page.wait_for_function("document.querySelector('h1').textContent==='studio.png'")
    page.click('#reset')
    assert 'Sunset' in page.inner_text('#active') and pixel('source')!=pixel('result')
    page.locator('#frame').click(position=dict(x=100,y=110))
    assert page.locator('#probe input').first.input_value()!='160'
    for width in (1024,768,390,320):
        page.set_viewport_size(dict(width=width,height=844))
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),width
        if width==390:
            page.screenshot(path=shots/'mobile.png',full_page=True)
    assert not errors,errors
    browser.close()
    print('PASS Edge: initial render, slider, identity, invalid input, clipping, recovery, composition, gray, explanation, probe, upload, reset, responsive layout. No browser errors.')
