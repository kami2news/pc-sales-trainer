"""全部の場面を、指のタップ 1 回ずつで結果まで進める。1 回で進まない所があれば知らせる。
Walk every scenario to the result with single touch taps; any step that needs a second tap is reported.

使い方 / Usage: python3 tools/sim/walk_test.py [webkit-393 webkit-820 chromium-1640]  （1 種類で 10 分ほど）
"""
import asyncio, http.server, sys, threading
PICK = sys.argv[1:] or ['webkit-393', 'webkit-820', 'chromium-1640']; sys.argv = sys.argv[:1]
from playwright.async_api import async_playwright
from tap_test import H, KB

async def main():
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
    bad, done, taps = [], 0, 0
    async with async_playwright() as pw:
        for eng, W, Hh in (('webkit', 393, 852), ('webkit', 820, 1180), ('chromium', 1640, 1010)):
            if f'{eng}-{W}' not in PICK: continue
            b = await getattr(pw, eng).launch()
            for f in ('index.html', 'camera.html', 'printer.html'):
                cx = await b.new_context(viewport=dict(width=W, height=Hh), has_touch=True, is_mobile=W < 1200, locale='ja-JP'); p = await cx.new_page()
                await p.add_init_script(KB); await p.goto(f'http://127.0.0.1:{srv.server_port}/{f}'); await p.wait_for_function('window.__s&&__s.D&&document.querySelector("main")')
                await p.evaluate(f'window.KBH={int(Hh * .42)}')
                async def tap(s, want, i=0):
                    nonlocal taps
                    taps += 1; l = p.locator(s).nth(i); await l.scroll_into_view_if_needed(timeout=3000); await l.tap(timeout=3000)
                    try: await p.wait_for_function(want, timeout=1200)
                    except Exception: raise RuntimeError(f'{s} を 1 回押しても進まない')
                async def say(t, want): await p.locator('#in').tap(); await p.wait_for_timeout(45); await p.locator('#in').fill(t); await tap('#f button[type=submit],#f .say-btn', want)
                for sid in await p.evaluate('__s.D.scenarios.map(s=>s.id)'):
                    try:
                        await p.evaluate("()=>{__s.R=null;location.hash='#home'}"); await p.wait_for_function("__s.S.view==='home'")
                        await tap('a[href="#play"],a[href="#scenes"]', "__s.S.view==='scenes'&&!!document.querySelector('[data-base]')")  # ふつうの入口：移動の「ロールプレイ」 / the ordinary way in
                        if not await p.locator(f'[data-start="{sid}"]').count(): await tap(f'[data-base="{sid[:-2]}"]', f"!!document.querySelector('[data-start=\"{sid}\"]')")
                        await tap(f'[data-start="{sid}"]', "__s.R&&__s.R.stage==='approach'&&!!document.querySelector('#in')")
                        await say(await p.evaluate('__s.R.sc.approach.model'), "__s.R.stage==='hear'")
                        for t in ('何に使う予定ですか', 'ご予算はどのくらいですか', '今のもので困っていることはありますか'):
                            if await p.evaluate('__s.R.st.over'): break
                            n = await p.evaluate('__s.R.log.length'); await say(await p.evaluate('__s.R.pending?__s.R.pending.model:null') or t, f'__s.R.log.length>{n}')
                        while await p.evaluate('!!__s.R.pending'): await say(await p.evaluate('__s.R.pending.model'), '!__s.R.pending')
                        await tap('#toCmp', "__s.R.stage==='compare'")
                        if await p.locator('[data-short]').count():
                            await tap('[data-short]', '__s.R.short.length===1'); await tap('[data-short]', '__s.R.short.length===2', 1); await tap('#shGo', "!!document.querySelector('[data-pickc]')")
                        await tap('[data-pickc]', '!!__s.R.pickId'); await tap('#toExplain', "__s.R.stage==='explain'")
                        if await p.evaluate('!!__s.R.pending'): await say(await p.evaluate('__s.R.pending.model'), '!__s.R.pending')
                        await tap('[data-tp]', '__s.R.order.length===1'); await tap('[data-tp]', '__s.R.order.length===2', 1); await tap('#toConcern', "__s.R.stage==='concern'")
                        await tap('[data-con]', "__s.R.stage==='close'")
                        while not await p.evaluate('__s.R.close.end'): n = await p.evaluate('__s.R.close.tries.length'); await say('もちろん大丈夫です。内容と総額をまとめて、型番も書いてお渡ししますね', f'__s.R.close.tries.length>{n}')
                        await tap('#toResult', "__s.R.stage==='result'"); done += 1
                    except Exception as e: bad.append((eng, W, f, sid, await p.evaluate("__s.R&&__s.R.stage"), str(e)[:120]))
                await cx.close()
            await b.close()
    print(f'最後まで進めた {done} / {done + len(bad)}、タップ {taps} 回'); [print('  ', *x) for x in bad[:12]]
    sys.exit(1 if bad else 0)
asyncio.run(main())
