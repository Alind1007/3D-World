"""Isolated software WebGL smoke test. Run from a clean checkout after building."""
import argparse,base64,json,shutil
from pathlib import Path
from playwright.sync_api import sync_playwright

parser=argparse.ArgumentParser()
parser.add_argument('--mode',choices=['low','balanced','high'],default='low')
parser.add_argument('--save',type=Path,help='Optional capture directory')
parser.add_argument('--missions',action='store_true')
parser.add_argument('--systems',action='store_true')
parser.add_argument('--routes-only',action='store_true')
args=parser.parse_args()
src=(Path(__file__).resolve().parents[1]/'index.html').read_bytes()
url='http://localhost/meridian.html'
errors=[]
def error(msg):
    print('ERROR',msg[:1500],flush=True)
    errors.append(msg)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--use-angle=swiftshader','--mute-audio'])
    page=browser.new_page(viewport={'width':480,'height':320},device_scale_factor=1)
    page.on('pageerror',lambda e:error(str(e)))
    page.on('console',lambda m:error(m.text) if m.type=='error' else None)
    def serve(r):
        if r.request.url==url:
            r.fulfill(body=src,content_type='text/html; charset=utf-8')
        else:
            error('External request '+r.request.url[:150])
            r.abort()
    page.route('**/*',serve)
    page.add_init_script("localStorage.setItem('meridian-quality','"+args.mode+"');window.queue=[];window.requestAnimationFrame=f=>queue.push(f)")
    page.goto(url,timeout=180000)
    page.wait_for_function("typeof render==='function'&&queue.includes(render)",polling=250,timeout=180000)
    page.context.set_offline(True)
    run=page.evaluate
    if args.routes_only:run('()=>{renderer.render=()=>{}}')
    results=[]
    for w in [2,5,6,0,3,4,1]:
        print('checking',w,flush=True)
        d=run("""async w=>{
          if(W!==w)await travelTo(w);
          playing=false;prev=0;time=1.2;render(34);
          const stats={...metrics.passes};
          let valid=!sea||!quality.mirror||!!stats.mirror;
          if(!valid||reflectionDirty)throw Error('Invalid mirror on entry');
          consoleBox.open=true;const before=frameCount;render(68);consoleBox.open=false;
          if(frameCount!==before)throw Error('Unexpected puzzle redraw');
          const paths=[];
          playing=true;sites[w]=destinations[w].concat(routes);
          for(let j=0;j<sites[w].length;j++){
            reset();setDestination(j);pilot=true;let frames=0;
            while(pilot&&frames++<13000)guideStep(1/60);
            paths.push({name:sites[w][j][0],ok:targetDistance()<=range(),dist:+targetDistance().toFixed(2),frames})
          }
          reset();playing=false;
          return {world:names[w],stats,paths,errors:metrics.errors}
        }""",w)
        print(d['world'],d['stats'].get('main'),[r for r in d['paths'] if not r['ok']],d['errors'],flush=True)
        if args.save and not args.routes_only:
            args.save.mkdir(exist_ok=True,parents=True)
            page.screenshot(path=args.save/f'{w}.png')
        if args.missions:
            d['missionErrors']=run((Path(__file__).parent/'routes.js').read_text())
            print('failed mission legs',d['missionErrors'],flush=True)
        if args.systems:
            d['systems']=run((Path(__file__).parent/'systems.js').read_text())
            print('systems',d['systems'],flush=True)
        results.append(d)
        if args.save:
            args.save.mkdir(exist_ok=True,parents=True)
            (args.save/'results.json').write_text(json.dumps(results,indent=2))
            if args.systems and w in (5,6) and not args.routes_only:
                photo=run((Path(__file__).parent/'pose.js').read_text())
                (args.save/f'pose-{w}.png').write_bytes(base64.b64decode(photo.split(',')[1]))
    browser.close()
    assert not errors,errors
    assert not any(r['errors'] for r in results)
    assert not any(r.get('missionErrors') for r in results)
    assert sum(x['ok'] for r in results for x in r['paths'])==93
    print('PASS · all worlds and 93 routes')
