"""Explore UX regressions. Run against the same local server as mobile.py."""
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'))
    page=browser.new_page(viewport={'width':390,'height':844},reduced_motion='reduce')
    page.set_default_timeout(6000)
    errors=[]
    page.on('pageerror',lambda e:errors.append(e.stack))
    page.goto(os.getenv('RIVALS_URL','http://127.0.0.1:4173'))
    loc=page.locator
    def click(action):
        loc('[data-act="'+action+'"]:visible').first.click()
    def close_sheet():
        loc('#sheet12').wait_for(state='hidden')
        page.wait_for_function('!history.state?.sheet12')
    def fit():
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    loc('.menu12 summary').click()
    loc('#theme').select_option('dark')
    page.keyboard.press('Escape')
    click('adjust12')
    assert loc('#bizcities').input_value()=='2'
    page.keyboard.press('Escape')
    close_sheet()
    click('race')
    loc('#take12 .primary').wait_for()
    baseline=loc('.score12').inner_text()
    click('why12')
    click('adjust12')
    loc('[data-step="-1"]').first.click()
    assert loc('#bizcities').input_value()=='1'
    loc('#sheet12 summary').nth(1).click()
    click('plan8:0')
    click('use8:0')
    assert '2 settings' in loc('#count12').inner_text()
    click('cancel12')
    close_sheet()
    assert page.evaluate('scrollY>0')
    click('adjust12')
    assert loc('#bizcities').input_value()=='2'
    loc('#bizcities').fill('1')
    click('runDraft12')
    loc('.numbers12').wait_for()
    before=loc('#compare12').inner_text()
    click('adjust12')
    loc('#bizcities').fill('0')
    page.go_back()
    close_sheet()
    assert loc('#compare12').inner_text()==before
    click('adjust12')
    loc('#bizcities').fill('3')
    page.evaluate("window.realDuel=Engine.duel;Engine.duel=()=>{throw Error('test failure')};void 0")
    click('runDraft12')
    loc('#count12').get_by_text('test failure').wait_for()
    page.evaluate('Engine.duel=window.realDuel;void 0')
    assert loc('#compare12').inner_text()==before
    click('restoreDraft12')
    assert loc('#bizcities').input_value()=='2'
    click('runDraft12')
    close_sheet()
    assert loc('.score12').inner_text()==baseline
    click('trial12')
    assert loc('#compare12').inner_text()==before
    click('film9:replay')
    click('film9:pause')
    loc('#scrub12').fill('2')
    assert '2028' in loc('#insight12').inner_text()
    click('film9:skip')
    assert loc('#compare12').inner_text()==before
    click('again')
    click('match8:2')
    click('adjust12')
    assert loc('#bizcities').count()==0
    loc('#scene12').select_option('slowdown')
    click('runDraft12')
    loc('#insight12').wait_for()
    assert not loc('#compare12').inner_text()
    fit()
    click('nav:ceo')
    loc('#boss5').select_option('PATH')
    loc('[data-fund11="orchestrate"]').select_option('2')
    loc('.cards11 article:has([data-fund11="orchestrate"]) summary').click()
    assert '153' in loc('.cards11').inner_text(),loc('.cards11').inner_text()
    loc('#boss5').select_option('UBER')
    click('tab11:plan')
    loc('.preview6').wait_for()
    click('nav:home')
    for _ in range(3):
        click('go:1')
    click('nav:start')
    click('race')
    loc('#insight12').wait_for()
    assert '2029' in loc('.meta12').inner_text()
    assert loc('.year9').count()==3
    assert not loc('#compare12').inner_text()
    click('nav:home')
    click('go:5')
    click('nav:start')
    assert 'Simulation complete' in loc('#view').inner_text()
    page.locator('[data-act="reset"]:visible').first.click()
    click('restart')
    click('nav:start')
    # Presentation fixtures only. Keep the actual frame shape and independently
    # substitute known endpoint growth to verify the spec's sign convention.
    loc('.run12').wait_for()
    page.evaluate("""() => {
        const duel=Engine.duel;
        Engine.duel=(...args)=>{
            const rows=duel(...args);
            const input=args[5].cities;
            const rates={2:[86,52],1:[72,60],3:[-30,-20],4:[5,5],5:[-10,12],6:[0,0]}[input];
            if(rates)rows.at(-1).forEach((c,i)=>{
                c.rev=rows[0][i].rev*(1+rates[i]/100);
                if(input===6&&i===1)c.dead=true;
            });
            return rows;
        }
    }""")
    click('race')
    loc('#insight12').wait_for()
    for cities in [1,3,4,5,6]:
        click('adjust12')
        loc('#bizcities').fill(str(cities))
        click('runDraft12')
        close_sheet()
        text=loc('#compare12').inner_text()
        if cities==1:
            assert all(delta in text for delta in ['-14.00 pp','+8.00 pp','-22.00 pp']),text
        elif cities==3:
            assert 'lead changed hands' in text and 'Both decline' in loc('#insight12').inner_text()
        elif cities==4:
            assert 'level' in loc('#insight12').inner_text()
        elif cities==5:
            assert 'Uber leads' in loc('#insight12').inner_text()
        else:
            assert 'exit prevents comparison' in text
    print('PASS signed deltas, reversal, decline, tie, mixed growth and exit')
    assert not errors,errors
    browser.close()
    print('PASS draft isolation, comparison, playback, funding, world changes & horizon')
