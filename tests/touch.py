"""Offline, storage-denied touch, camera, Web Audio and controller smoke test."""
import argparse
from pathlib import Path
import shutil
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('--save', type=Path)
args = parser.parse_args()
html = (Path(__file__).resolve().parents[1] / 'index.html').read_text(encoding='utf-8')
errors = []
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'),
                                 args=['--use-angle=swiftshader', '--mute-audio'])
    page = browser.new_page(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True)
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text[:350]) if m.type == 'error' else None)
    page.context.set_offline(True)
    run = page.evaluate
    run("()=>{window.queue=[];window.requestAnimationFrame=f=>queue.push(f)}")
    page.set_content(html, timeout=180000)
    page.wait_for_function('window.queue.includes(render)', polling=250, timeout=120000)
    assert run('()=>touchy&&quality===tiers.low&&sessionOnly')
    cdp = page.context.new_cdp_session(page)

    def capture(label):
        if args.save:
            args.save.mkdir(parents=True, exist_ok=True)
            page.screenshot(path=args.save / f'{label}.png')

    def contact(kind, points):
        cdp.send('Input.dispatchTouchEvent', {
            'type': kind,
            'touchPoints': [{'x': x, 'y': y, 'id': i+1} for i, (x, y) in enumerate(points)]
        })

    run("()=>{render(20);$('#free').click();render(50);render(90)}")
    capture('touch')
    contact('touchStart', [(92, 465)])
    contact('touchMove', [(92, 399)])
    contact('touchStart', [(92, 399), (275, 420)])
    contact('touchMove', [(92, 399), (309, 455)])
    page.wait_for_function('stick?.y<-.8&&yaw<0', polling=100)
    run('()=>{for(let j=0;j<22;j++)move(1/60)}')
    contact('touchEnd', [])
    page.wait_for_function('!stick&&!lookContact&&!boostHeld&&camera.position.z<14', polling=100)
    run("()=>$('#field').click()")
    assert run("()=>fieldBook.open")
    capture('notebook')
    run("()=>{fieldBook.close();menu();$('#help').click()}")
    capture('settings')
    run("async()=>{guide.close();await travelTo(1);enter(true);render(130)}")
    capture('flight')
    for action, intent in [('rise', 1), ('descend', -1)]:
        box = page.locator('#'+action).bounding_box()
        assert box
        contact('touchStart', [(box['x'] + box['width']/2, box['y'] + box['height']/2)])
        page.wait_for_function(f'verticalIntent()==={intent}', polling=100)
        assert run("""sign=>{
          const y=camera.position.y;
          for(let j=0;j<38;j++)move(1/60);
          return (camera.position.y-y)*sign>1
        }""", intent)
        contact('touchEnd', [])
        page.wait_for_function('verticalIntent()===0', polling=100)
    run("async()=>{menu();await travelTo(6);enter(true);consent.close('full')}")
    page.wait_for_function('playing&&parishApproved', polling=100)
    assert run("""()=>{
      snd.threat('bandpass',540,170,.24,.2,2,.64);snd.tick();setHaunt('quiet');
      return hauntMode==='quiet'&&!hauntAllowed()
    }""")
    browser.close()
    assert not errors, errors
    print('PASS · storage fallback, dual touch, flight controls and Parish audio gate')
