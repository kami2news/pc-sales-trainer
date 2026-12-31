"""Web 版（web/）を作る：DB と知識から data*.json を、web/src/ から買い場ごとのページを組み立てる。
Build the web app: one data file and one page per department (PC, camera, printer), sharing the same screens.

使い方 / Usage: python3 tools/build_web.py
機種 DB には価格を入れない。念のため data.json からも外す。 / The product DB has no prices; they are also dropped here just in case.
"""
import hashlib
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import rules_pc  # noqa: E402
import rules_printer  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
WEB = ROOT / 'web'


def load(p):
    return json.loads((ROOT / p).read_text(encoding='utf-8'))


PC_MAKERS = ['fmv', 'nec', 'dynabook', 'lenovo', 'vaio', 'dell', 'asus', 'hp', 'apple', 'microsoft', 'msi', 'acer', 'gigabyte', 'panasonic', 'lg']
CAMERA_MAKERS = ['canon', 'nikon', 'sony', 'fujifilm', 'panasonic', 'omsystem', 'sigma', 'ricoh', 'kodak', 'leica', 'hasselblad', 'dji', 'insta360', 'gopro']
PRINTER_MAKERS = ['epson', 'canon', 'brother', 'oki', 'ricoh', 'pantum']
# 棚のある買い場は、棚の札を作る決まりも要る / departments with a practice shelf
SHELF_RULES = {'pc': rules_pc, 'printer': rules_printer}
# 買い場：DB の場所・知識の場所・出すファイル / departments and their files
DEPTS = [
    dict(id='pc', db='db', content='assets/content', makers=PC_MAKERS, page='index.html', data='data.json'),
    dict(id='camera', db='db/camera', content='assets/content/camera', makers=CAMERA_MAKERS, page='camera.html', data='data-camera.json',
         title='カメラ接客トレーナー', short='カメラ接客', manifest='manifest-camera.webmanifest', icon='icon-camera'),
    dict(id='printer', db='db/printer', content='assets/content/printer', makers=PRINTER_MAKERS, page='printer.html', data='data-printer.json',
         title='プリンター接客トレーナー', short='プリンタ接客', manifest='manifest-printer.webmanifest', icon='icon-printer'),
]


def data_of(d):
    makers = [load(f"{d['db']}/products/{m}.json") for m in d['makers']]
    for m in makers:
        for x in m['models']:
            x.pop('price', None)
    c = d['db'] + '/common/'
    index = load(d['db'] + '/scenarios/index.json')['scenarios']
    return dict(
        dict=load(c + 'dictionary.json'), intents=load(c + 'intents.json')['intents'], closing=load(c + 'closing.json'), approach=load(c + 'approach.json'),
        **({'shelf': [SHELF_RULES[d['id']].card(x) for x in load(c + 'shelf.json')['machines']]} if d['id'] in SHELF_RULES else {}),
        scenarios=[load(f"{d['db']}/scenarios/{e['id']}.json") for e in index],
        cpus=load('db/products/cpus.json')['cpus'] if d['id'] == 'pc' else [], makers=makers,
        knowledge=load(d['content'] + '/knowledge.json'), quiz=load(d['content'] + '/quiz.json'))


def main():
    src = WEB / 'src'
    read = lambda f: (src / f).read_text(encoding='utf-8')
    head0, icons = read('head.html'), read('icons.svg')
    # 機種（探す・比べる）は models.js に分けてある。描画より前に置く
    core = read('app.js').replace('/* ===== 描画とイベント ===== */', read('models.js') + '\n/* ===== 描画とイベント ===== */', 1)
    extra = '<style>.phone-only{display:none}@media(max-width:899px){.phone-only{display:inline}.pc-only{display:none!important}.mets .met{padding:14px}}</style>'
    mark = '/* 版の確認：'
    assert core.count(mark) == 1
    pages, datas = {}, {}
    for d in DEPTS:
        datas[d['data']] = json.dumps(data_of(d), ensure_ascii=False, separators=(',', ':'))
        # 買い場ごとの中身（dept/*.js）を先に、画面のしくみをあとに置く / department config first, shared screens after
        open_, rest = core.split('\n', 1)
        js = open_ + '\n' + read(f"dept/{d['id']}.js") + '\n' + rest
        # まとめて探す・元に戻す・記録など（KM1 版だけ） / unified search, undo and history, KM1 version only
        js1 = js.replace(mark, read('plus.js') + '\n' + read('tools.js') + '\n' + read('settings.js') + '\n' + read('voice.js') + '\n' + mark)
        head = head0
        if d['id'] != 'pc':
            head = head.replace('PC 接客トレーナー</title>', d['title'] + '</title>').replace('content="PC接客"', f'content="{d["short"]}"').replace('manifest.webmanifest', d['manifest']).replace('icon-180.png', d['icon'] + '-180.png').replace('</head>', '<style>\n' + read(f"dept/{d['id']}.css") + '</style></head>')
        pages[d['page']] = (head.replace('</head>', extra + '</head>') + icons +
                            '\n<div class="app" id="app"><p style="padding:32px">読み込んでいます…</p></div>\n<script>\n' + js1 + '\n</script>\n</body>\n</html>\n')
        if d['id'] == 'pc':
            # KM2 版：中身と計算は同じで、画面の組み立てだけを替える / the KM2 front end shares all logic
            css2 = '\n'.join(read('km2/' + f) for f in ('km2.css', 'kata.css', 'parts.css', 'app.css'))
            js2 = js.replace(mark, read('km2/app.js') + '\n' + mark)
            meta = head0[:head0.index('<link rel="stylesheet" href="km1/tokens.css')].replace('PC 接客トレーナー</title>', 'PC 接客トレーナー（KM2）</title>').replace('<link rel="manifest" href="manifest.webmanifest">', '')
            pages['km2.html'] = (meta + '<style>\n' + css2 + '\n</style>\n</head>\n<body>\n' + icons + '\n<div id="app"><p style="padding:32px">読み込んでいます…</p></div>\n<script>\n' + js2 + '\n</script>\n</body>\n</html>\n')
    # 版の番号。開いたままのタブが古い版を出し続けないよう、version.json と見比べる / build id for the update check
    ver = hashlib.sha1((''.join(pages.values()) + ''.join(datas.values()) + ''.join((WEB / 'km1' / f).read_text(encoding='utf-8') for f in ('tokens.css', 'bundle.css'))).encode()).hexdigest()[:10]
    for f, t in pages.items():
        (WEB / f).write_text(t.replace('__VER__', ver), encoding='utf-8')
    for f, t in datas.items():
        (WEB / f).write_text(t, encoding='utf-8')
    (WEB / 'version.json').write_text(json.dumps({'v': ver}) + '\n', encoding='utf-8')
    for d in DEPTS:
        x = json.loads(datas[d['data']])
        print(f"web/{d['page']}：場面 {len(x['scenarios'])} 件・知識 {len(x['knowledge']['items'])} 枚・機種 {sum(not y.get('refOnly') for m in x['makers'] for y in m['models'])} 件")


if __name__ == '__main__':
    main()
