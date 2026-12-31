"""ロールプレイの全段階で、見えているボタンを 1 つずつ指でタップし、「押したのに何も起きない」を見つける。
Tap every visible button on every role-play step with real touch input and report the ones that do nothing.

使い方 / Usage: python3 tools/sim/tap_test.py [-v]
"""
import asyncio, http.server, sys, threading, shutil, tempfile, collections, json
from pathlib import Path
from playwright.async_api import async_playwright
ROOT = Path(__file__).resolve().parents[2]
SITE = Path(tempfile.mkdtemp()) / 'site'
shutil.copytree(ROOT / 'web', SITE, ignore=shutil.ignore_patterns('src'))
for f in ('index.html', 'camera.html', 'printer.html'):
    t = (SITE / f).read_text(encoding='utf-8'); m = '/* 版の確認：'; assert t.count(m) == 1
    (SITE / f).write_text(t.replace(m, 'window.__s={get R(){return R},set R(v){R=v},get S(){return S},get ST(){return ST},get D(){return D},cpR,render,go};\n' + m), encoding='utf-8')
# iPhone・iPad のキーボードを模す：欄に入ると画面が縮み、欄を離れると戻る / a fake on-screen keyboard
KB = r'''const vv=new EventTarget();let kbh=0;Object.defineProperties(vv,{height:{get:()=>innerHeight-kbh},width:{get:()=>innerWidth},offsetTop:{get:()=>0},offsetLeft:{get:()=>0},scale:{get:()=>1}});
Object.defineProperty(window,'visualViewport',{value:vv,configurable:true});window.KBH=0;
document.addEventListener('focusin',e=>{if(e.target.matches('input,textarea')&&window.KBH){setTimeout(()=>{kbh=window.KBH;vv.dispatchEvent(new Event('resize'))},30)}});
document.addEventListener('focusout',()=>setTimeout(()=>{if(!document.activeElement?.matches('input,textarea')&&kbh){kbh=0;vv.dispatchEvent(new Event('resize'))}},30));'''
SCREENS = [('iPhone SE', 375, 667), ('iPhone 16', 393, 852), ('小さいスマホ', 320, 568), ('スマホ横', 852, 393), ('iPad 縦', 820, 1180), ('iPad 横', 1180, 820)]
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s, *a, **k): super().__init__(*a, directory=str(SITE), **k)
    def log_message(s, *a): pass
SAY = {'index.html': ('senior-a', 'そちら、画面が大きくて見やすいですよね'), 'camera.html': ('kids-a', 'そちら、レンズが2本付いてるので運動会でも使えますよ'),
       'printer.html': ('broken-a', 'こんにちは。在庫の札をご覧ですね。今日お持ち帰りできるのは、この列の 5 台です。')}
# それぞれの段の状態を作る / set up each step
SETUP = {
 '声かけ': '', '聞く': 'await say(L)',
 '聞く：お客様の質問中': "await say(L);const a=R().sc.customerAsks[0];R().pending=a;R().log.push({t:'cu',who:'お客様',text:a.line,ask:true});__s.render()",
 '聞く：時間切れ': 'await say(L);R().st.over=true;__s.render()',
 '絞る：0 台': "await say(L);await tap('#toCmp')", '絞る：1 台': "await say(L);await tap('#toCmp');await tap('[data-short]')", '絞る：3 台': "await say(L);await tap('#toCmp');for(const i of[0,1,2])await tap('[data-short]',i)",
 '比べる：選ぶ前': "await say(L);await tap('#toCmp');await short()", '比べる：選んだ後': "await say(L);await tap('#toCmp');await short();await tap('[data-pickc]')",
 '説明：0 つ': 'await toEx();R().pending=null;__s.render()', '説明：2 つ': "await toEx();R().pending=null;__s.render();await tap('[data-tp]',0);await tap('[data-tp]',1)",
 '説明：質問中': "await toEx();R().pending=R().sc.customerAsks[0];__s.render()",
 '説明：質問に答えた後': "await toEx();R().pending=R().sc.customerAsks[0];__s.render();q('#in').value='状態によりますので一緒に確認しましょう';q('#f').requestSubmit();await w()",
 '不安': "await toEx();R().pending=null;__s.render();await tap('[data-tp]',0);await tap('[data-tp]',1);await tap('#toConcern')",
 '締め': "await toEx();R().pending=null;__s.render();await tap('[data-tp]',0);await tap('[data-tp]',1);await tap('#toConcern');await tap('[data-con]')",
 '締め：おわり': "await toEx();R().pending=null;__s.render();await tap('[data-tp]',0);await tap('[data-tp]',1);await tap('#toConcern');await tap('[data-con]');await say('もちろんです。ゆっくり考えてください。メモをお渡しします。設定の内容と総額を確認しますね');if(!R().close.end)await say('もちろん大丈夫です')",
}
HELP = '''const q=s=>document.querySelector(s),R=()=>__s.R,w=()=>new Promise(r=>setTimeout(r,8)),tap=async(s,i=0)=>{const e=document.querySelectorAll(s)[i];if(!e)throw new Error('no '+s);e.click();await w()},say=async t=>{q('#in').value=t;q('#f').requestSubmit();await w();if(R().pending){R().pending=null;__s.render()}},
 short=async()=>{if(q('[data-short]')){await tap('[data-short]',0);await tap('[data-short]',1);await tap('#shGo')}},toEx=async()=>{await say(L);await tap('#toCmp');await short();await tap('[data-pickc]');await tap('#toExplain')};'''
STATE = '''()=>{const t=document.querySelector('#toast'),f=document.querySelector('#app').cloneNode(true);f.querySelectorAll('.lr').forEach(e=>e.removeAttribute('style'));return [location.hash,f.innerHTML,!!(t&&t.classList.contains('on')),document.querySelector('#dept')?1:0,document.querySelector('#find')?1:0].join('|')}'''
ENGINES = [a for a in sys.argv[1:] if not a.startswith('-')] or ['chromium', 'webkit']
async def main():
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
    dead = collections.defaultdict(set); cover = collections.defaultdict(set); toasts = collections.defaultdict(set); shift = collections.defaultdict(set); n = 0
    async with async_playwright() as pw:
      for eng in ENGINES:
        b = await getattr(pw, eng).launch(); print('---', eng, b.version)
        for f, (sid, line) in SAY.items():
            for nm, W_, H_ in SCREENS:
                cx = await b.new_context(viewport=dict(width=W_, height=H_), has_touch=True, is_mobile=True, locale='ja-JP')
                p = await cx.new_page(); errs = []; p.on('pageerror', lambda e: errs.append(str(e)))
                await p.add_init_script(KB); await p.goto(f'http://127.0.0.1:{srv.server_port}/{f}'); await p.wait_for_function('window.__s&&__s.D&&document.querySelector("main")')
                for step, code in SETUP.items():
                    if '絞る' in step and f == 'camera.html': continue
                    async def setup():
                        await p.evaluate("window.KBH=0;document.activeElement?.blur();location.hash='#scenes'"); await p.wait_for_function("__s.S.view==='scenes'&&document.querySelector('[data-base]')")
                        await p.evaluate("([L,sid])=>new Promise(async(ok,ng)=>{try{document.querySelector('[data-base=\"'+sid.slice(0,-2)+'\"]').click();document.querySelector('[data-start=\"'+sid+'\"]').click();setTimeout(async()=>{try{" + HELP + code + ";document.querySelector('#toast')?.classList.remove('on');ok()}catch(e){ng(e)}},60)}catch(e){ng(e)}})", [line, sid])
                        await p.wait_for_timeout(15)
                    await setup(); cnt = await p.evaluate("()=>{window.__b=[...document.querySelectorAll('main button,main a[href]')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.height});return __b.length}")
                    for i in range(cnt):
                        info = await p.evaluate("""i=>{const e=window.__b[i];if(!e||!e.isConnected)return null;e.scrollIntoView({block:'center',inline:'center'});const r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,h=document.elementFromPoint(x,y);
                          return{x,y,key:(e.id||Object.entries(e.dataset).map(([k,v])=>k)[0]||e.className||'a')+'',txt:(e.innerText||e.getAttribute('aria-label')||'').trim().replace(/\\s+/g,' ').slice(0,18),hit:!!h&&(h===e||e.contains(h)),by:h&&(h.id||h.className||h.tagName)+''}}""", i)
                        if not info: await setup(); await p.evaluate("()=>{window.__b=[...document.querySelectorAll('main button,main a[href]')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.height})}"); continue
                        n += 1; k = f"{step} | {info['key']}「{info['txt']}」"
                        if not info['hit']: cover[f'{eng} ' + k + ' ← ' + str(info['by'])[:30]].add(nm); continue
                        a = await p.evaluate(STATE); y0 = await p.evaluate('scrollY'); await p.touchscreen.tap(info['x'], info['y']); await p.wait_for_timeout(35); c = await p.evaluate(STATE)
                        if a == c and abs(await p.evaluate('scrollY') - y0) < 2: dead[f'{eng} ' + k].add(nm)
                        elif a.split('|')[1:2] == c.split('|')[1:2] and '|true|' in c: toasts[k + ' → ' + await p.inner_text('#toast')].add(nm)
                        await setup(); await p.evaluate("()=>{window.__b=[...document.querySelectorAll('main button,main a[href]')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.height})}")
                    # キーボードを出したまま押す / tap while the keyboard is up
                    await setup()
                    if await p.locator('#in').count():
                        await p.evaluate(f'window.KBH={int(H_ * .42)}'); await p.locator('#in').tap(); await p.wait_for_timeout(110)
                        for s in ('#toCmp', '.say-btn', '#toConcern', '#hint', '#apWatch'):
                            if not await p.locator(s).count(): continue
                            await p.evaluate("()=>{const i=document.querySelector('#in');if(i)i.value='何に使われますか'}")
                            r = await p.evaluate("s=>{const r=document.querySelector(s).getBoundingClientRect(),h=innerHeight-(+getComputedStyle(document.documentElement).getPropertyValue('--kb').replace('px','')||0);return{x:r.left+r.width/2,y:r.top+r.height/2,seen:r.bottom<=h+1&&r.top>=0,b:r.bottom|0,h}}", s)
                            a = await p.evaluate(STATE)
                            if r['seen']:
                                await p.touchscreen.tap(r['x'], r['y']); await p.wait_for_timeout(60)
                                if a == await p.evaluate(STATE): shift[f'{step} | {s} 押しても変わらない'].add(nm)
                            else: shift[f"{step} | {s} がキーボードに隠れる"].add(nm)
                            await setup(); await p.evaluate(f'window.KBH={int(H_ * .42)}')
                            if not await p.locator('#in').count(): break
                            await p.locator('#in').tap(); await p.wait_for_timeout(110)
                if errs: print('エラー', f, nm, collections.Counter(errs).most_common(3))
                await cx.close()
        # 新しい版の帯が出たとき / the update bar
        for nm, W_, H_ in SCREENS:
            cx = await b.new_context(viewport=dict(width=W_, height=H_), has_touch=True, is_mobile=True); p = await cx.new_page()
            await p.add_init_script(KB); await p.goto(f'http://127.0.0.1:{srv.server_port}/index.html'); await p.wait_for_function('window.__s&&__s.D')
            await p.route('**/version.json*', lambda r: r.fulfill(body='{"v":"newver"}'))
            for step in ('声かけ', '聞く', '絞る：3 台', '比べる：選んだ後', '説明：2 つ', '締め', 'ホーム'):
                await p.evaluate("document.querySelector('#upd')?.remove();location.hash='#scenes'"); await p.wait_for_function("__s.S.view==='scenes'&&document.querySelector('[data-base]')")
                await p.evaluate("([L,sid])=>new Promise((ok,ng)=>{document.querySelector('[data-base=\"senior\"]').click();document.querySelector('[data-start=\"senior-a\"]').click();setTimeout(async()=>{try{" + HELP + (SETUP[step] if step in SETUP else "location.hash='#home';await new Promise(r=>setTimeout(r,60))") + ";ok()}catch(e){ng(e)}},60)})", [SAY['index.html'][1], 'senior-a'])
                await p.evaluate("()=>{const o=Date.now;Date.now=()=>o()+1e6;window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}))}"); await p.wait_for_timeout(120)
                r = await p.evaluate("""()=>{const u=document.querySelector('#upd');if(!u)return null;if(__s.S.view==='play')return ['練習中に出た'];const a=u.getBoundingClientRect(),hit=[];document.querySelectorAll('main button,main textarea').forEach(e=>{const r=e.getBoundingClientRect();if(!r.width||r.bottom<0||r.top>innerHeight)return;const h=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);if(h&&u.contains(h))hit.push((e.innerText||e.getAttribute('aria-label')||'').trim().slice(0,10))});return hit}""")
                if step == 'ホーム' and r is None: cover['新しい版の帯がホームに出ない'].add(nm)
                if r: cover[f'新しい版の帯：{step} | ' + '・'.join(r[:5])].add(nm)
            await cx.close()
        await b.close()
    print(f'タップ {n} 回')
    for t, d in (('押しても何も起きない', dead), ('ほかの物が重なって押せない', cover), ('キーボードを出しているとき', shift), ('お知らせだけ出て、画面は変わらない', toasts)):
        print(f'\n■ {t}：{len(d)}')
        for k, v in sorted(d.items()): print('  ', k, '／', '・'.join(sorted(v)) if len(v) < 6 else '全部の画面')
    sys.exit(1 if dead or cover or shift else 0)
if __name__ == '__main__':
    asyncio.run(main())
