"""Assemble the browser and offline release from the same sources. No network or npm."""
import argparse
import base64
import json
from pathlib import Path

root = Path(__file__).resolve().parents[1]
src = root / 'src'
assets = root / 'assets'
order = """materials geometry worlds water landmarks renderer controller navigation sound
settings winter dive photo reef journal missions forest wildlife parish haunt
quality motor weather tracking expeditions saves boot""".split()

def encode(name):
    return base64.b64encode((assets / name).read_bytes()).decode('ascii')

def bundle():
    manifest = json.loads((assets / 'index.json').read_text())
    declarations = []
    for key, count in [('assets',24),('thumbs',7),('landmarkPrints',23),('missionViews',70)]:
        assert len(manifest[key]) == count, key
        items = ['data:image/jpeg;base64,' + encode(name) if name else None for name in manifest[key]]
        declarations.append(f'const {key}=' + json.dumps(items,indent=1) + ';')
    fauna = {k: [n, encode(name)] for k,(n,name) in manifest['faunaData'].items()}
    declarations.append('const faunaData=' + json.dumps(fauna,indent=1) + ';')
    code = [(root / 'vendor/three-r175.js').read_text(), *declarations]
    assert set(order) == {p.stem for p in src.glob('*.js')}
    for name in order:
        code.append('// src/' + name + '.js\n' + (src / (name+'.js')).read_text())
    script = '\n'.join(code)
    assert '</script' not in script.lower()
    page = (src / 'page.html').read_text().replace('@STYLES@',(src / 'style.css').read_text())
    return page.replace('@GAME@', script).encode('utf-8')

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true')
    opts = parser.parse_args()
    out = root / 'index.html'
    data = bundle()
    if opts.check:
        if out.read_bytes() != data:
            raise SystemExit('Run python tools/build.py and commit the generated index.html')
    else:
        out.write_bytes(data)
    print(f'Meridian · {len(data):,} bytes')
