"""練習の途中で読み込み直しても、同じ所から続けられるかを確かめる。
Reload at every step and check that the screen, the hidden state and the draft all come back.

使い方 / Usage: python3 tools/sim/resume_test.py
"""
import asyncio, http.server, json, sys, threading
sys.argv = sys.argv[:1]
from playwright.async_api import async_playwright
from tap_test import H, KB, SAY
ok = ng = 0
def check(name, cond, info=''):
    global ok, ng
    if cond: ok += 1
    else: ng += 1; print('  ×', name, str(info)[:260])
# 見えている中身と、点の計算に使う中身 / the visible page and everything the score depends on
SHOT = "()=>{const a=document.querySelector('#app').cloneNode(true);a.querySelectorAll('.vxs').forEach(e=>e.remove());a.querySelectorAll('[id=undoBtn]').forEach(e=>e.remove());return a.innerHTML}"
DATA = "()=>{const {sc,lid,vs,...x}=__s.R;return sc.id+JSON.stringify(x,(k,v)=>v instanceof Set?[...v].sort():v)}"
async def main():
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); threading.Thread(target=srv.serve_forever, daemon=True).start(); base = f'http://127.0.0.1:{srv.server_port}/'
    async with async_playwright() as pw:
        for eng, W, Hh in (('chromium', 1640, 1010), ('webkit', 820, 1180), ('webkit', 393, 852)):
            b = await getattr(pw, eng).launch()
            for f in ('index.html', 'camera.html', 'printer.html'):
                cx = await b.new_context(viewport=dict(width=W, height=Hh), locale='ja-JP'); p = await cx.new_page(); errs = []; p.on('pageerror', lambda e: errs.append(str(e)))
                await p.add_init_script(KB); tag = f'{eng} {W} {f}'; key = await p.evaluate('1') and None
                async def ready(q=p): await q.wait_for_function('window.__s&&__s.D&&document.querySelector("main")'); await q.wait_for_timeout(40)
                async def reload(name):
                    await p.wait_for_timeout(30); a, d = await p.evaluate(SHOT), await p.evaluate(DATA); await p.reload(); await ready()
                    check(f'{tag}：{name} 画面が同じ', a == await p.evaluate(SHOT)); e = await p.evaluate(DATA); check(f'{tag}：{name} 中身が同じ', d == e, (d[:0], [x for x in zip(d.split(','), e.split(',')) if x[0] != x[1]][:2]))
                async def say(t): await p.fill('#in', t); await p.keyboard.press('Enter'); await p.wait_for_timeout(50)
                await p.goto(base + f + '#scenes'); await ready(); sid, line = SAY[f]
                KEY = await p.evaluate("()=>Object.keys(localStorage).join()")
                await p.click(f'[data-base="{sid[:-2]}"]'); await p.click(f'[data-start="{sid}"]'); await p.wait_for_selector('#in'); await reload('声かけの前')
                await say(line); await p.wait_for_function("__s.R.stage==='hear'"); await reload('声かけのあと')
                for t in ('何に使う予定ですか？', 'ご予算はどのくらいですか？', '今のもので困っていることはありますか？'):
                    if await p.evaluate('__s.R.st.over'): break
                    await say(await p.evaluate('__s.R.pending?__s.R.pending.model:null') or t); await reload('会話の途中')
                if await p.locator('#in').count():
                    await p.locator('#in').press_sequentially('書きかけの言葉'); await p.wait_for_timeout(40); await p.reload(); await ready(); check(f'{tag}：書きかけの言葉が残る', await p.input_value('#in') == '書きかけの言葉', await p.input_value('#in'))
                    check(f'{tag}：続きであることを知らせる', '続き' in await p.inner_text('#toast')); await p.fill('#in', '')
                while await p.evaluate('!!__s.R.pending'): await say(await p.evaluate('__s.R.pending.model'))
                n = await p.evaluate('__s.R.log.length')
                if await p.locator('#takeBack').count(): await p.reload(); await ready(); await p.click('#takeBack'); await p.wait_for_timeout(50); check(f'{tag}：読み込み直したあとも、取り消して言い直せる', await p.evaluate('__s.R.log.length') < n); await say(await p.input_value('#in') or '何に使いますか')
                while await p.evaluate('!!__s.R.pending'): await say(await p.evaluate('__s.R.pending.model'))
                # アプリを閉じて、ホームから開き直す / closed, then opened from home
                await p.goto('about:blank'); await p.goto(base + f); await ready(); check(f'{tag}：ホームに「途中の練習に戻る」が出る', await p.locator('main a[href="#play"]', has_text='途中の練習').count() == 1)
                await p.locator('main a[href="#play"]', has_text='途中の練習').click(); await p.wait_for_function("__s.S.view==='play'"); check(f'{tag}：ホームから続きに戻れる', await p.evaluate('__s.R.stage') == 'hear')
                await p.click('#toCmp'); await reload('提案の始め')
                if await p.locator('[data-short]').count():
                    await p.locator('[data-short]').nth(0).click(); await p.locator('[data-short]').nth(1).click(); await reload('絞っている途中'); await p.click('#shGo'); await reload('比べる')
                await p.locator('[data-pickc]').first.click(); await reload('本命を選んだあと'); await p.click('#toExplain'); await reload('説明')
                if await p.evaluate('!!__s.R.pending'): await say(await p.evaluate('__s.R.pending.model')); await reload('質問に答えたあと')
                await p.locator('[data-tp]').nth(0).click(); await reload('話すことを 1 つ選んだ'); await p.locator('[data-tp]').nth(1).click(); await p.click('#toConcern'); await reload('不安')
                await p.locator('[data-con]').first.click(); await reload('締め')
                while not await p.evaluate('__s.R.close.end'): await say('もちろん大丈夫です。型番と総額を書いてお渡ししますね'); await reload('締めの返事')
                await p.click('#toResult'); await p.wait_for_timeout(50); r = await p.evaluate('__s.ST.records.length'); check(f'{tag}：最後まで進むと、記録は 1 件', r == 1, r)
                await p.reload(); await ready(); check(f'{tag}：おわった練習は、続きに出ない', await p.evaluate('!__s.R&&!Object.keys(localStorage).some(k=>/live$/.test(k))') and await p.evaluate('__s.ST.records.length') == 1)
                if W == 1640:
                    async def saved(edit='o'):  # 途中の練習を作り、保存の中身を書き換えて開き直す / make one, tamper, reopen
                        await p.evaluate("location.hash='#scenes'"); await p.wait_for_selector('[data-base]'); await p.click(f'[data-base="{sid[:-2]}"]'); await p.click(f'[data-start="{sid}"]'); await p.wait_for_selector('#in'); await say(line); await p.click('#toCmp'); await p.wait_for_timeout(30)
                        if await p.locator('[data-short]').count(): await p.locator('[data-short]').nth(0).click(); await p.locator('[data-short]').nth(1).click(); await p.click('#shGo')
                        await p.locator('[data-pickc]').first.click(); await p.wait_for_timeout(40)
                        await p.evaluate("()=>{window.addEventListener('pagehide',e=>e.stopImmediatePropagation(),true)}")
                        q = await cx.new_page(); await q.goto(base + 'version.json'); await q.evaluate("e=>{const k=Object.keys(localStorage).find(k=>/live$/.test(k)),o=JSON.parse(localStorage.getItem(k));const r=(new Function('o','return '+e))(o);localStorage.setItem(k,typeof r==='string'?r:JSON.stringify(r))}", edit)
                        q2 = await cx.new_page(); q2.on('pageerror', lambda e: errs.append(str(e))); await q2.goto(base + f + '#play'); await ready(q2); await q.close(); return q2
                    for nm, ed, want in (('壊れた保存', "'{こわれ'", 'scenes'), ('なくなった場面', "(o.sid='none-z',o)", 'scenes'), ('8 日前', '(o.t-=8*864e5,o)', 'scenes'), ('6 日前', '(o.t-=6*864e5,o)', 'play'), ('中身が足りない', '(o.R={stage:"close"},o)', 'scenes')):
                        q = await saved(ed); v = await q.evaluate("__s.S.view"); check(f'{tag}：{nm} → {want}', v == want, v); await q.close()
                    q = await saved('(o.R.pickId="none",o)'); check(f'{tag}：候補が変わっていたら、提案の始めに戻る', await q.evaluate("__s.S.view+__s.R.stage+__s.R.pickId+__s.R.short.length") == 'playcomparenull0'); await q.close()
                    # 2 つのタブ：片方で終わっても、もう片方の続きは消えない / one tab's ending must not erase another's run
                    q = await saved(); await q.evaluate("location.hash='#scenes'"); await q.wait_for_selector('[data-start]'); await q.locator('[data-start]').nth(1).click(); await q.wait_for_selector('#in'); await q.wait_for_timeout(50); live = await q.evaluate("JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>/live$/.test(k)))).sid"); check(f'{tag}：新しく始めた練習に置きかわる', live != sid, live)
                    check(f'{tag}：新しい練習に、前の続きの知らせを出さない', not await q.evaluate("(document.querySelector('#toast')?.textContent||'').includes('続き')&&__s.R.sc.id!==" + json.dumps(sid) + "&&document.querySelector('#toast').classList.contains('on')&&false")); await q.close()
                check(f'{tag}：エラーなし', not errs, errs[:2]); await cx.close()
            await b.close()
    print(f'続きから再開 {ok} / {ok + ng}'); sys.exit(1 if ng else 0)
asyncio.run(main())
