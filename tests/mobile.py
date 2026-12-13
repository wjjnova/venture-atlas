"""Optional browser smoke suite. Requires Chromium, Playwright and a local dist server."""
import json, os
from playwright.sync_api import sync_playwright

url = os.getenv('RIVALS_URL', 'http://127.0.0.1:4173')
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv('CHROMIUM', '/usr/bin/chromium'))
    errors = []
    for width, lang in [(390,'en'),(320,'zh'),(1440,'en')]:
        page = browser.new_page(viewport={'width':width, 'height':844}, reduced_motion='reduce')
        page.on('pageerror',lambda e: errors.append(e.stack))
        page.set_default_timeout(6000)
        page.add_init_script(f'localStorage.setItem("leagueLanguage","{lang}")')
        page.goto(url)
        loc=page.locator
        def click(action):
            loc('[data-act="'+action+'"]:visible').first.click()
        def fit():
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), width
        loc('.run12').wait_for()
        fit()
        click('race')
        loc('#insight12 h2').wait_for()
        fit()
        click('months10')
        assert loc('#clock10').get_attribute('max')=='60'
        loc('#clock10').fill('60')
        click('close')
        for value in ('1','0'):
            click('adjust12')
            loc('#bizcities').fill(value)
            click('runDraft12')
            loc('#compare12').get_by_text('2 → '+value,exact=False).first.wait_for()
            page.wait_for_function('scrollY === 0')
            assert '2 → '+value in loc('#compare12').inner_text()
            fit()
            if width==390 and value=='1':
                click('film9:test')
                loc('#seeds9').get_by_text('Median gap change',exact=False).wait_for(timeout=60000)
            click('original12')
            click('trial12')
        if width==390:
            click('film9:share')
            code=loc('#code9').input_value()
            assert '#challenge=' in code
            invited=browser.new_page(reduced_motion='reduce')
            invited.on('pageerror',lambda e: errors.append(e.stack))
            invited.goto(code)
            invited.locator('#pick70').wait_for()
            assert invited.locator('#pick70').is_disabled()
            invited.locator('[data-act="race"]').click()
            invited.locator('#finish9 .final9').wait_for()
            assert 'Challenge result' in invited.locator('#finish9').inner_text()
            invited.close()
            click('close')
        click('nav:ceo')
        click('model12:TSLA')
        loc('#editor12 summary').click()
        loc('#json12').fill('{"lines":[]}')
        click('import12')
        assert loc('#notice12').inner_text()
        assert loc('[data-act="save12"]').is_disabled()
        click('default12')
        obj=json.loads(loc('#json12').input_value())
        obj['lines'][0]['growth']=12
        if width==390:
            # Fixture only. No credentials, remote calls or generated scripts.
            page.evaluate('draft=>{globalThis.LanguageModel={availability:async()=>"available",create:async()=>({prompt:async()=>draft,destroy(){}})}}',json.dumps(obj))
            click('draft12')
            assert loc('[data-field="growth"]').first.input_value()=='12'
        loc('#json12').fill(json.dumps(obj))
        click('import12')
        click('review12')
        assert '2031' in loc('#preview12').inner_text()
        click('save12')
        click('nav:start')
        click('race')
        loc('#compare12').get_by_text('4 → 12',exact=False).first.wait_for()
        assert '4 → 12' in loc('#compare12').inner_text()
        click('again')
        click('model12:TSLA')
        click('remove12')
        click('add')
        loc('#company input[name=name]').fill('Local Studio')
        click('apply:new')
        loc('#editor12').wait_for()
        click('review12')
        click('save12')
        click('race')
        assert 'Local Studio' in loc('.pair9').inner_text()
        page.reload()
        loc('#choose12').select_option('u145')
        click('editModel12')
        assert loc('[data-act="remove12"]').is_visible()
        click('close')
        if width==390:
            page.emulate_media(reduced_motion="no-preference")
            click('race')
            click('film9:seek5')
            loc('#insight12 h2').wait_for()
        assert not errors,errors
        print('PASS',lang,width,flush=True)
        page.close()
    browser.close()
