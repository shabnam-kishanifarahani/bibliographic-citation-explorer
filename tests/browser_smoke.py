"""Optional UI checks: pip install playwright; playwright install chromium.
Set CHROMIUM_EXECUTABLE for a system Chromium binary if desired.
"""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
ROOT=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    options={'headless':True}
    if os.getenv('CHROMIUM_EXECUTABLE'):
        options['executable_path']=os.environ['CHROMIUM_EXECUTABLE']
    browser=pw.chromium.launch(**options)
    page=browser.new_page(viewport={'width':1360,'height':1000},accept_downloads=True)
    errors=[]
    page.on('pageerror', lambda e:errors.append(str(e)))
    # Inline assets for an isolated test without external network access.
    html=(ROOT/'index.html').read_text()
    html=html.replace('<link rel="stylesheet" href="web/style.css">','<style>'+ (ROOT/'web/style.css').read_text()+'</style>')
    for name in ['dataset.js','app.js']:
        html=html.replace(f'<script defer src="web/{name}"></script>','')
    page.set_content(html)
    for name in ['dataset.js','app.js']:
        page.add_script_tag(path=str(ROOT/'web'/name))
    expect(page.locator('#resultcount')).to_have_text('10,708 publication records')
    page.locator('#next').click()
    expect(page.locator('#pageinfo')).to_have_text('21–40 of 10,708')
    page.locator('#citetab').click()
    expect(page.locator('#resultcount')).to_have_text('13,146 citation records')
    for flag,n in [('author','298'),('journal','403'),('both','44')]:
        page.locator('#self').select_option(flag)
        expect(page.locator('#resultcount')).to_have_text(n+' citation records')
    page.locator('#reset').click()
    page.locator('#from').fill('2024');page.locator('#to').fill('2024')
    expect(page.locator('#resultcount')).to_have_text('1,781 citation records')
    page.locator('#reset').click()
    page.locator('#minspan').fill('0')
    expect(page.locator('#resultcount')).to_have_text('4,858 citation records')
    page.locator('#reset').click()
    page.locator('#tbody .recordlink').first.click()
    expect(page.locator('#focus h3')).to_be_visible()
    expect(page.locator('#graph svg')).to_be_visible()
    more=page.locator('#neighborlist button.secondary').first
    label=more.inner_text();n=label.split()[2]
    more.click()
    expect(page.locator('#resultcount')).to_have_text(n+' citation records')
    with page.expect_download() as download:
        page.locator('#download').click()
    assert download.value.suggested_filename=='citations-filtered.csv'
    page.locator('#pubtab').click();page.locator('#reset').click()
    page.locator('#search').fill('no-such-record-zzzzzzzz')
    expect(page.locator('#resultcount')).to_have_text('0 publication records')
    page.locator('#reset').click()
    assert not errors,errors
    page.set_viewport_size({'width':390,'height':844})
    assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth')
    browser.close()
    print('Browser smoke checks passed: filters, pagination, network, exact endpoints, CSV download, empty state, mobile width.')
