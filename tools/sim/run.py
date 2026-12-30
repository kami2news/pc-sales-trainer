"""仮想の店員に、PC 版とカメラ版の画面を通しで使わせる。
Run virtual clerks through the real web pages and save everything they said and saw.

使い方 / Usage: python3 tools/sim/run.py [人数=1000] [出力先=/tmp/sim]
人は 1 人もいない。発言は phrases_*.py に書いたもので、結果は「人が使った感想」ではない。
"""
import asyncio, json, random, re, shutil, sys, http.server, threading, functools, collections, time
from pathlib import Path
from playwright.async_api import async_playwright
HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
sys.path.insert(0, str(HERE))
import phrases_pc, phrases_camera
N = int(sys.argv[1]) if len(sys.argv) > 1 else 1000
OUT = Path(sys.argv[2] if len(sys.argv) > 2 else '/tmp/sim')
OUT.mkdir(parents=True, exist_ok=True)
SITE = OUT / 'site'
KEYS = ['ASK', 'ASK_BASE', 'CHAT', 'SAY', 'WEAK', 'APPROACH', 'ASKS', 'ASKS_BASE', 'CLOSE', 'WRITTEN']
# 話し方・腕前・画面（割合） / styles, skill levels and screens with weights
STYLES = [('futsuu', 25), ('teinei', 18), ('kudake', 18), ('tadotado', 13), ('naga', 13), ('mijikai', 5), ('onsei', 8)]
SKILLS = {'expert': (22, .92, .9), 'normal': (38, .7, .6), 'rookie': (25, .4, .35), 'pushy': (8, .2, .1), 'odd': (7, .4, .8)}
SCREENS = [('iPhone SE', 375, 667), ('iPhone 16', 393, 852), ('iPhone Pro Max', 440, 956), ('Android', 360, 800), ('小さいスマホ', 320, 568),
           ('スマホ横', 852, 393), ('iPad mini 縦', 744, 1133), ('iPad 縦', 820, 1180), ('iPad 横', 1180, 820), ('iPad Pro 横', 1366, 1024), ('ノート PC', 1366, 768)]


def clerks(scenes, seed):
    r = random.Random(seed)
    for i in range(N):
        sk = r.choices(list(SKILLS), [v[0] for v in SKILLS.values()])[0]
        yield dict(id=i, seed=r.randrange(1, 2**31), hold=(i // 4) % 2 == 1, skill=sk, know=SKILLS[sk][1], social=SKILLS[sk][2],
                   style=r.choices([s for s, _ in STYLES], [w for _, w in STYLES])[0], screen=i % len(SCREENS), scene=scenes[i % len(scenes)])


def site():
    if SITE.exists(): shutil.rmtree(SITE)
    shutil.copytree(ROOT / 'web', SITE, ignore=shutil.ignore_patterns('src'))
    for f in ('index.html', 'camera.html'):
        t = (SITE / f).read_text(encoding='utf-8')
        mark = '/* 版の確認：'
        assert t.count(mark) == 1
        t = t.replace(mark, 'window.__sim={get R(){return R},get D(){return D},get S(){return S},get ST(){return ST},render,match};\n' + mark)
        (SITE / f).write_text(t, encoding='utf-8')


async def main():
    site()
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(SITE))
    h.log_message = lambda *a: None
    class H(http.server.SimpleHTTPRequestHandler):
        def __init__(s, *a, **k): super().__init__(*a, directory=str(SITE), **k)
        def log_message(s, *a): pass
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = f'http://127.0.0.1:{srv.server_port}/'
    async with async_playwright() as pw:
        b = await pw.chromium.launch()
        for dept, page, ph in (('pc', 'index.html', phrases_pc), ('camera', 'camera.html', phrases_camera)):
            db = ROOT / ('db' if dept == 'pc' else 'db/camera')
            scenes = [e['id'] for e in json.loads((db / 'scenarios/index.json').read_text())['scenarios']]
            PH = {k: getattr(ph, k) for k in KEYS}
            Q = list(clerks(scenes, 20261230))
            res, t0 = [], time.time()
            async def work():
                while Q:
                    p = Q.pop()
                    nm, w, hh = SCREENS[p['screen']]
                    cx = await b.new_context(viewport=dict(width=w, height=hh), has_touch=w < 1300, color_scheme='dark' if p['id'] % 5 == 0 else 'light', locale='ja-JP')
                    pg = await cx.new_page()
                    errs = []
                    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
                    pg.on('console', lambda m: errs.append(m.text[:200]) if m.type == 'error' else None)
                    try:
                        await pg.goto(base + page)
                        await pg.wait_for_function('window.__sim&&__sim.D&&document.querySelector("main")', timeout=20000)
                        await pg.add_script_tag(path=str(HERE / 'agent.js'))
                        o = await asyncio.wait_for(pg.evaluate('([p,ph])=>simRun(p,ph)', [p, PH]), 90)
                    except Exception as e:
                        o = dict(id=p['id'], end='止まった', err=str(e)[:300], lines=[], ui={}, asks=[])
                    o.update(p=p, screenName=nm, errs=errs)
                    res.append(o)
                    await cx.close()
            await asyncio.gather(*[work() for _ in range(3)])
            res.sort(key=lambda o: o['id'])
            (OUT / f'{dept}.json').write_text(json.dumps(res, ensure_ascii=False), encoding='utf-8')
            print(dept, len(res), '人', round(time.time() - t0), '秒', dict(collections.Counter(o['end'] for o in res)), flush=True)
        await b.close()

asyncio.run(main())
