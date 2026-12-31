"""読み込み直し・戻る・でたらめな順の操作を混ぜて、押しても進まない所を見つける。
Reload, go back and click at random: every press must change the screen or say why, and the URL must match the screen.

tap_test.py と walk_test.py は決まった入口から始めるので、途中で読み込み直したときの不具合は、これで見つける。
使い方 / Usage: python3 tools/sim/nav_test.py [回数=1500] [乱数の種]
"""
import asyncio, collections, http.server, random, sys, threading
N = int(sys.argv[1]) if len(sys.argv) > 1 else 1500; SEED = sys.argv[2] if len(sys.argv) > 2 else ''; sys.argv = sys.argv[:1]
from playwright.async_api import async_playwright
from tap_test import H, KB, SAY
PAGES = ['index.html', 'camera.html', 'printer.html']
# URL の # と、実際に出ている画面 / which view each hash must show
MATCH = "()=>{const h=location.hash.slice(1)||'home',v=__s.S.view,w=/^(compare=|model)/.test(h)?'models':h.split('=')[0];return w===v?'':'URL は #'+h+'、画面は '+v}"
STATE = "()=>{const t=document.querySelector('#toast'),a=document.querySelector('#app').cloneNode(true);a.querySelectorAll('textarea').forEach(e=>e.remove());return JSON.stringify([location.href,a.innerHTML,t&&t.classList.contains('on')?t.textContent:'',!!document.querySelector('#find'),!!document.querySelector('#dept'),document.documentElement.className,Math.round(scrollY),__s.R&&__s.R.stage])}"
async def main():
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = f'http://127.0.0.1:{srv.server_port}/'; bad = collections.Counter(); n = 0; errs = []
    async with async_playwright() as pw:
        for eng, W, Hh, touch in (('chromium', 1640, 1010, False), ('webkit', 820, 1180, True), ('webkit', 393, 852, True)):
            b = await getattr(pw, eng).launch(); tag = f'{eng} {W}'
            async def page(f, hsh=''):
                cx = await b.new_context(viewport=dict(width=W, height=Hh), has_touch=touch, locale='ja-JP'); p = await cx.new_page(); p.on('pageerror', lambda e: errs.append(f'{tag} {f}: {e}'))
                await p.add_init_script(KB); await p.goto(base + f + hsh); await ready(p); return p
            async def ready(p): await p.wait_for_function('window.__s&&__s.D&&document.querySelector("main")'); await p.wait_for_timeout(30)
            # 1. どの URL で開いても（読み込み直しても）、画面と合っていて、次の 1 回で進む
            for f in PAGES:
                for h in ('#play', '#day', '#quiz', '#records=999', '#records', '#compare=none', '#model=none', '#nothing', '#choose', '#settings', ''):
                    p = await page(f, h); n += 1; m = await p.evaluate(MATCH)
                    if m: bad[f'開いたとき：{h} → {m}'] += 1
                    if h == '#play':
                        await p.locator('[data-start]').first.click(); await p.wait_for_timeout(80)
                        if await p.evaluate("__s.S.view") != 'play': bad['#play で読み込み直したあと、場面を押しても始まらない'] += 1
                    if h == '#day' and await p.locator('#dayGo,[id^=day]').count():
                        a = await p.evaluate(STATE); await p.locator('#dayGo,[id^=day]').first.click(); await p.wait_for_timeout(80)
                        if a == await p.evaluate(STATE): bad['#day で読み込み直したあと、今日の 3 分が始まらない'] += 1
                    await p.context.close()
                # 練習の各段で読み込み直す
                sid, line = SAY[f]
                for step in range(3):
                    p = await page(f, '#scenes'); await p.click(f'[data-base="{sid[:-2]}"]'); await p.click(f'[data-start="{sid}"]'); await p.wait_for_selector('#in')
                    if step: await p.fill('#in', line); await p.keyboard.press('Enter'); await p.wait_for_function("__s.R.stage==='hear'")
                    if step > 1: await p.click('#toCmp')
                    await p.reload(); await ready(p); n += 1
                    if await p.evaluate("__s.S.view+(__s.R?__s.R.sc.id:'')") != 'play' + sid: bad['練習の途中で読み込み直すと、続きに戻らない'] += 1
                    await p.evaluate("location.hash='#scenes'"); await p.wait_for_selector('[data-start]'); await p.locator('[data-start]').nth(1).click(); await p.wait_for_timeout(80)
                    if await p.evaluate("__s.S.view+__s.R.stage") != 'playapproach': bad['続きがあるとき、別の場面を押しても始まらない'] += 1
                    await p.context.close()
            # 2. でたらめに押す
            for f in PAGES:
                r = random.Random(f'{SEED}{tag}{f}'); p = await page(f); last = []
                for i in range(N // 9):
                    x = r.random(); n += 1
                    if x < .05: await p.reload(); await ready(p); last.append('読み込み直し')
                    elif x < .12 and i: await p.evaluate('history.back()'); await p.wait_for_timeout(120); last.append('戻る')
                    elif x < .3 and await p.locator('#in').count():
                        await p.evaluate("t=>{const i=document.querySelector('#in');i.value=t;document.querySelector('#f').requestSubmit()}", r.choice([SAY[f][1], '何に使いますか', 'ご予算はどのくらいですか', 'もちろん大丈夫です。型番を書いてお渡しします'])); await p.wait_for_timeout(50); last.append('話す')
                    else:
                        await p.evaluate("()=>{const t=document.querySelector('#toast');if(t)t.classList.remove('on')}")
                        L = await p.evaluate("""()=>{const root=document.querySelector('#find .fnd')||document.querySelector('#dept')||document.querySelector('.msheet')||document.querySelector('#app');window.__b=[...root.querySelectorAll('button,a[href^="#"]')].filter(e=>{const q=e.getBoundingClientRect();return q.width&&q.height&&!/^(bkOut|bkIn|verNow|vxTry|vxMic|vxTog|wcopy)$/.test(e.id)&&!e.disabled});
                          return __b.map(e=>[e.id||Object.keys(e.dataset)[0]||e.getAttribute('href')||e.className,(e.innerText||e.getAttribute('aria-label')||'').trim().replace(/\\s+/g,' ').slice(0,16),e.matches('[aria-current],[aria-pressed=true],[aria-expanded=true],.sel,.cur,.on,.km1-chip--selected')||(e.dataset.qa!==undefined&&__s.S.quiz&&__s.S.quiz.ans!=null)||(e.dataset.kc!==undefined&&__s.S.kchk&&__s.S.kchk.ans[+e.dataset.kc]!=null)||(e.getAttribute('href')||'')===location.hash])}""")
                        if not L: await p.goto(base + f); await ready(p); continue
                        k = r.randrange(len(L)); key, txt, cur = L[k]; a = await p.evaluate(STATE); await p.evaluate('k=>__b[k].click()', k); await p.wait_for_timeout(70); last.append(f'{key}「{txt}」')
                        if a == await p.evaluate(STATE) and not cur: bad[f'押しても変わらない：{key}「{txt}」 {await p.evaluate("location.hash+\' \'+__s.S.view")}（{f}、直前：{" → ".join(last[-4:-1])}）'] += 1
                    if not await p.evaluate('!!window.__s'): await p.goto(base + f); await ready(p)  # 履歴の先頭より前に戻ったとき / went back past the first page
                    m = await p.evaluate(MATCH)
                    if m: bad[f'画面と URL の食い違い：{m}（直前：{last[-1]}）'] += 1
                await p.context.close()
            await b.close()
    print(f'操作 {n} 回、食い違い・無反応 {sum(bad.values())} 回（{len(bad)} 種類）、エラー {len(errs)} 件')
    for k, v in bad.most_common(25): print('  ', v, k)
    for e in sorted(set(errs))[:5]: print('   エラー', e)
    sys.exit(1 if bad or errs else 0)
asyncio.run(main())
