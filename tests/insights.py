"""Exercise automatic playback and verify attribution against the default PATH/now run."""
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'))
    for width, lang in [(390,'zh'),(320,'en')]:
        page=browser.new_page(viewport={'width':width,'height':844},reduced_motion='no-preference')
        page.add_init_script(f'localStorage.setItem("leagueLanguage","{lang}")')
        errors=[]
        page.on('pageerror',lambda e: errors.append(e.stack))
        page.goto(os.getenv('RIVALS_URL','http://127.0.0.1:4173'))
        loc=page.locator
        loc('#pick70').select_option('PATH')
        loc('#pick71').select_option('now')
        loc('.run12').click()
        loc('#trace9 animate').first.wait_for(state='attached',timeout=8000)
        assert '4.42' in loc('#take12').inner_text()
        page.wait_for_timeout(520)
        page.screenshot(path=f'/tmp/annual{width}.png')
        loc('.counter12').wait_for(timeout=16000)
        assert '74.15%' in loc('.score12').inner_text()
        assert '125.93%' in loc('.score12').inner_text()
        assert '51.78' in loc('#take12').inner_text()
        assert '67.08%' in loc('.counter12').inner_text()
        assert '41.92' in loc('.counter12').inner_text()
        assert loc('.rank12 article strong').all_text_contents()==['-35.41 pp','-16.41 pp','+11.56 pp']
        page.wait_for_timeout(600)
        page.screenshot(path=f'/tmp/result{width}.png')
        loc('[data-act="why12"]').click()
        page.screenshot(path=f'/tmp/factors{width}.png')
        assert '3.21' in loc('.sensitivity12').inner_text()
        loc('.filing12 summary').click()
        for value in ['12.84%','18.54%','2026-01-31','2025-12-31','2026-03-25','2026-01-29']:
            assert value in loc('.filing12').inner_text()
        assert loc('.filing12 a').count()==2
        loc('.filing12').evaluate('e=>e.scrollIntoView()')
        page.screenshot(path=f'/tmp/filings{width}.png')
        loc('.filing12 summary').click()
        for i,gap in [(0,'59.17'),(1,'34.51'),(2,'41.92')]:
            loc(f'[data-act="pauseProjects12:{i}"]').click()
            assert gap in loc('#paused12').inner_text()
        loc('[data-act="annual12:4"]').click()
        assert '10.01' in loc('.annual12 .annualStep12:visible').inner_text()
        assert loc('.annual12 [aria-pressed=true]').inner_text()=='2031'
        assert loc('.counter12 [aria-pressed=true]').count()==1
        loc('.counter12').evaluate('e=>e.scrollIntoView()')
        page.wait_for_timeout(600)
        page.screenshot(path=f'/tmp/check{width}.png')
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        assert not errors,errors
        print('PASS',lang,width,flush=True)
        page.close()
    browser.close()
