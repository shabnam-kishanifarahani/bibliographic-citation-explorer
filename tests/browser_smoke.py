"""Exercise the packaged browser interface without a network or database."""
import csv
import os
import re
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]


def load_page(page, entry):
    """Resolve each entry point's local assets and load them in Chromium."""
    html = entry.read_text(encoding='utf-8')
    css = re.findall(r'<link\b[^>]*href="([^"]+\.css)"[^>]*>', html)
    scripts = re.findall(r'<script\b[^>]*src="([^"]+)"[^>]*>\s*</script>', html)
    assert len(css) == 1 and len(scripts) == 2, (css, scripts)
    assert all((entry.parent / name).is_file() for name in css + scripts)
    html = re.sub(r'<link\b[^>]*href="[^"]+\.css"[^>]*>', '', html)
    html = re.sub(r'<script\b[^>]*src="[^"]+"[^>]*>\s*</script>', '', html)
    html = re.sub(r'<link\b[^>]*href="https://fonts.googleapis.com/[^"]+"[^>]*>', '', html)
    page.set_content(html)
    for name in css:
        page.add_style_tag(path=str(entry.parent / name))
    for name in scripts:
        page.add_script_tag(path=str(entry.parent / name))


def run_checks(page):
    expect(page.locator('#resultcount')).to_have_text('10,708 publication records')
    expect(page.locator('#network')).to_be_hidden()
    page.locator('#next').click()
    expect(page.locator('#pageinfo')).to_have_text('21–40 of 10,708')
    page.locator('#sort').select_option('cited')
    counts = page.locator('#tbody tr td:nth-child(5)').all_text_contents()
    numbers = [int(value.replace(',', '')) for value in counts]
    assert numbers == sorted(numbers, reverse=True)
    assert numbers[0] == page.evaluate('Math.max(...Array.from(incoming.values(), rows => rows.length))')
    page.locator('#reset').click()
    first_title = page.locator('#tbody .recordlink').first.inner_text()
    page.locator('#field').select_option('title')
    page.locator('#search').fill(first_title)
    expect(page.locator('#tbody .recordlink').first).to_have_text(first_title)
    page.locator('#reset').click()
    page.locator('#citetab').click()
    expect(page.locator('#resultcount')).to_have_text('13,146 citation records')
    for flag, count in [('author', '298'), ('journal', '403'), ('both', '44'), ('either', '657'), ('neither', '12,489')]:
        page.locator('#self').select_option(flag)
        expect(page.locator('#resultcount')).to_have_text(count + ' citation records')
    page.locator('#reset').click()
    page.locator('#from').fill('2024')
    page.locator('#to').fill('2024')
    expect(page.locator('#resultcount')).to_have_text('1,781 citation records')
    page.locator('#reset').click()
    page.locator('#minspan').fill('0')
    expect(page.locator('#resultcount')).to_have_text('4,858 citation records')
    page.locator('#reset').click()
    page.locator('#trend button[aria-label="2024: 1,781 citations"]').click()
    expect(page.locator('#resultcount')).to_have_text('1,781 citation records')
    page.locator('#reset').click()
    page.locator('#tbody .recordlink').first.click()
    expect(page.locator('#focus h3')).to_be_visible()
    expect(page.locator('#graph svg')).to_be_visible()
    assert page.locator('#graph circle[role=button]').count() <= 12
    more = page.locator('#neighborlist button.secondary').first
    count = more.inner_text().split()[2]
    more.click()
    expect(page.locator('#resultcount')).to_have_text(count + ' citation records')
    with page.expect_download() as downloaded:
        page.locator('#download').click()
    export = downloaded.value
    assert export.suggested_filename == 'citations-filtered.csv'
    with export.path().open(encoding='utf-8-sig', newline='') as file:
        rows = list(csv.DictReader(file))
    assert len(rows) == int(count.replace(',', ''))
    field = page.locator('#direction').input_value()
    endpoint = page.locator('#search').input_value()
    assert all(row[field] == endpoint for row in rows)
    page.locator('#closefocus').click()
    expect(page.locator('#network')).to_be_hidden()
    page.locator('#pubtab').click()
    page.locator('#reset').click()
    page.locator('#search').fill('no-such-record-zzzzzzzz')
    expect(page.locator('#resultcount')).to_have_text('0 publication records')
    expect(page.locator('#download')).to_be_disabled()
    page.locator('#reset').click()
    for width in (390, 768, 1360):
        page.set_viewport_size({'width': width, 'height': 844})
        assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth')
    page.set_viewport_size({'width': 390, 'height': 844})
    expect(page.locator('#trend')).to_be_visible()
    assert page.locator('.tablewrap').evaluate('(e) => e.scrollWidth > e.clientWidth')
    page.locator('#tbody .recordlink').first.click()
    expect(page.locator('#network')).to_be_visible()
    assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth')


if __name__ == '__main__':
    with sync_playwright() as pw:
        options = {'headless': True}
        if os.getenv('CHROMIUM_EXECUTABLE'):
            options['executable_path'] = os.environ['CHROMIUM_EXECUTABLE']
        browser = pw.chromium.launch(**options)
        for entry in (ROOT / 'index.html', ROOT / 'web/index.html'):
            page = browser.new_page(viewport={'width': 1360, 'height': 1000}, accept_downloads=True)
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            load_page(page, entry)
            run_checks(page)
            assert not errors, errors
            page.close()
            print(f'Passed: {entry.relative_to(ROOT)} — search, sort, filters, network, export and responsive layout.')
        browser.close()
