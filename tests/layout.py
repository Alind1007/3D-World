"""Fast DOM collision checks on the source template. No scene generation required."""
from pathlib import Path
import shutil
from playwright.sync_api import sync_playwright

src = Path(__file__).resolve().parents[1] / 'src'
template = (src/'page.html').read_text().replace('@STYLES@',(src/'style.css').read_text())
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=shutil.which('chromium'))
    page = b.new_page(has_touch=True, is_mobile=True)
    page.set_content(template.replace('@GAME@',''))
    page.evaluate("""()=>{
      document.querySelector('#load').remove()
      document.querySelector('#bearing').textContent='Hearth cabin · 11 m'
      document.querySelector('#travel').textContent='Guide me'
    }""")
    failures = []
    for size in [(320,568),(375,667),(390,844),(430,932),(568,320),(640,360),(667,375),(740,360),(844,390),(768,1024),(1024,768)]:
        page.set_viewport_size(dict(zip(['width','height'],size)))
        for mode in ['fieldwork','quest','diving flight','flight fieldwork']:
            problems = page.evaluate("""mode=>{
              document.body.className='playing '+mode;
              const visible=[...document.querySelectorAll('button,#hud,#airPanel,#directions')].filter(o=>o.offsetWidth);
              const problems=[];
              for(const [i,el] of visible.entries()){
                const a=el.getBoundingClientRect();
                if(a.x<0||a.y<0||a.right>innerWidth+.1||a.bottom>innerHeight+.1)problems.push(el.id+' off screen');
                for(const other of visible.slice(i+1)){
                  if(el.contains(other)||other.contains(el))continue;
                  const b=other.getBoundingClientRect();
                  if(Math.min(a.right,b.right)>Math.max(a.left,b.left)+1&&Math.min(a.bottom,b.bottom)>Math.max(a.top,b.top)+1)problems.push(el.id+' overlaps '+other.id)
                }
              }
              return problems
            }""",mode)
            if problems:
                failures.append((size,mode,problems))
    b.close()
    assert not failures,failures
    print('PASS · 44 touch layouts')
