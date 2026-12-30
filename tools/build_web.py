"""Web 試作（web/）を作る：db/ と assets/content/ から data.json を、web/src/ から index.html を組み立てる。
Build the web prototype: data.json from db/ and assets/content/, index.html from web/src/.

使い方 / Usage: python3 tools/build_web.py
機種 DB には価格を入れない。念のため data.json からも外す。 / The product DB has no prices; they are also dropped here just in case.
"""
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
WEB = ROOT / 'web'


def load(p):
    return json.loads((ROOT / p).read_text(encoding='utf-8'))


def main():
    makers = [load(f'db/products/{m}.json') for m in ['fmv', 'nec', 'dynabook', 'lenovo', 'vaio', 'dell', 'asus', 'hp', 'apple', 'microsoft', 'msi', 'acer', 'gigabyte']]
    for m in makers:
        for x in m['models']:
            x.pop('price', None)
    index = load('db/scenarios/index.json')['scenarios']
    data = dict(
        dict=load('db/common/dictionary.json'), intents=load('db/common/intents.json')['intents'], closing=load('db/common/closing.json'), approach=load('db/common/approach.json'),
        scenarios=[load(f"db/scenarios/{e['id']}.json") for e in index],
        cpus=load('db/products/cpus.json')['cpus'], makers=makers,
        knowledge=load('assets/content/knowledge.json'), quiz=load('assets/content/quiz.json'))
    (WEB / 'data.json').write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    src = WEB / 'src'
    head, icons, js = (src / 'head.html').read_text(), (src / 'icons.svg').read_text(), (src / 'app.js').read_text()
    # 機種（探す・比べる）は models.js に分けてある。描画より前に置く
    js = js.replace('/* ===== 描画とイベント ===== */', (src / 'models.js').read_text() + '\n/* ===== 描画とイベント ===== */', 1)
    extra = '<style>.phone-only{display:none}@media(max-width:899px){.phone-only{display:inline}.pc-only{display:none!important}.mets .met{padding:14px}}</style>'
    html = (head.replace('</head>', extra + '</head>') + icons +
            '\n<div class="app" id="app"><p style="padding:32px">読み込んでいます…</p></div>\n<script>\n' + js + '\n</script>\n</body>\n</html>\n')
    # 版の番号。開いたままのタブが古い版を出し続けないよう、version.json と見比べる / build id for the update check
    ver = hashlib.sha1((html + (WEB / 'data.json').read_text(encoding='utf-8') + ''.join((WEB / 'km1' / f).read_text(encoding='utf-8') for f in ('tokens.css', 'bundle.css'))).encode()).hexdigest()[:10]
    html = html.replace('__VER__', ver)
    (WEB / 'version.json').write_text(json.dumps({'v': ver}) + '\n', encoding='utf-8')
    (WEB / 'index.html').write_text(html, encoding='utf-8')
    print(f"web/index.html と web/data.json を作りました（場面 {len(data['scenarios'])} 件・機種 {sum(not x.get('refOnly') for m in makers for x in m['models'])} 件）")


if __name__ == '__main__':
    main()
