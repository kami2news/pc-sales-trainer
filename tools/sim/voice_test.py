"""声の対話（web/src/voice.js）の検査。マイクと読み上げは模したもので、本物の声や端末は試していない。
Voice flow tests with a fake recogniser and synthesiser; no real microphone or device is involved.

使い方 / Usage: python3 tools/sim/voice_test.py [画面を残す場所]
"""
import asyncio, http.server, sys, threading, shutil, tempfile
from pathlib import Path
from playwright.async_api import async_playwright
ROOT = Path(__file__).resolve().parents[2]
SHOT = Path(sys.argv[1]) if len(sys.argv) > 1 else None
SITE = Path(tempfile.mkdtemp()) / 'site'
shutil.copytree(ROOT / 'web', SITE, ignore=shutil.ignore_patterns('src'))
for f in ('index.html', 'camera.html', 'printer.html'):
    t = (SITE / f).read_text(encoding='utf-8'); m = '/* 版の確認：'; assert t.count(m) == 1
    (SITE / f).write_text(t.replace(m, 'window.__s={get R(){return R},get S(){return S},get V(){return V},get SET(){return SET},vWho,vPick,vRead,get D(){return D}};\n' + m), encoding='utf-8')
FAKE = r'''
window.T={say:[],overlap:0,starts:0,mode:'ok',queue:[],voices:['Kyoko','Otoya'],hang:false};
class U{constructor(t){this.text=t;this.volume=1}}
let cur=null;const syn={speaking:false,pending:false,getVoices:()=>T.voices.map(n=>({name:n,lang:'ja-JP',localService:true})),
 speak(u){if(u.volume===0)return;T.say.push({t:u.text,v:u.voice&&u.voice.name,p:u.pitch,r:u.rate});if(T.rec)T.overlap++;syn.speaking=true;cur=u;if(T.hang)return;u.z=setTimeout(()=>{if(cur===u){cur=null;syn.speaking=false;u.onend&&u.onend()}},T.sayMs||15)},
 cancel(){if(cur){const u=cur;cur=null;syn.speaking=false;clearTimeout(u.z);setTimeout(()=>u.onerror&&u.onerror({}),0)}}};
Object.defineProperty(window,'speechSynthesis',{value:syn,configurable:true});window.SpeechSynthesisUtterance=U;
class SR{start(){if(T.rec)throw new Error('InvalidState');T.starts++;T.rec=this;if(syn.speaking)T.overlap++;const m=T.mode;
  if(m==='denied')return setTimeout(()=>{this.onerror({error:'not-allowed'});this._end()},5);
  if(m==='silent')return setTimeout(()=>{this.onerror({error:'no-speech'});this._end()},20);
  if(m==='stuck')return;
  const t=T.queue.shift();if(t==null)return;setTimeout(()=>{for(const k of[Math.ceil(t.length/2),t.length])this.onresult&&T.rec===this&&this.onresult({results:[[{transcript:t.slice(0,k)}]]})},10)}
 stop(){if(T.mode!=='stuck')setTimeout(()=>this._end(),5)}abort(){this._end()}_end(){if(T.rec===this){T.rec=null;this.onend&&this.onend()}}}
if(!window.NOSR){window.SpeechRecognition=undefined;window.webkitSpeechRecognition=SR}else{window.SpeechRecognition=window.webkitSpeechRecognition=undefined}
// 待ち時間を縮める / shorten waits
const st=window.setTimeout;window.setTimeout=(f,ms,...a)=>st(f,ms>=500?ms/(window.FAST||20):ms,...a);
'''
ok = ng = 0
def check(name, cond, info=''):
    global ok, ng
    if cond: ok += 1
    else: ng += 1; print('×', name, info)

class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s, *a, **k): super().__init__(*a, directory=str(SITE), **k)
    def log_message(s, *a): pass

async def main():
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
    async with async_playwright() as pw:
        b = await pw.chromium.launch()
        async def page(w=1180, h=820, setv=None, pre='', f='index.html', touch=False, dark=False):
            cx = await b.new_context(viewport=dict(width=w, height=h), has_touch=touch, is_mobile=touch, color_scheme='dark' if dark else 'light', locale='ja-JP')
            p = await cx.new_page(); p.errs = []
            p.on('pageerror', lambda e: p.errs.append(str(e)))
            await p.add_init_script(pre + FAKE + (f"if(!localStorage.pstset)localStorage.setItem('pstset',{setv!r});" if setv else ''))
            await p.goto(f'http://127.0.0.1:{srv.server_port}/{f}'); await p.wait_for_function('window.__s&&__s.D&&document.querySelector("main")')
            return p
        async def begin(p, sid):
            await p.evaluate("location.hash='#scenes'"); await p.wait_for_timeout(40)
            await p.click(f'[data-base="{sid[:-2]}"]'); await p.click(f'[data-start="{sid}"]'); await p.wait_for_selector('#in')
        st = lambda p: p.evaluate('__s.V.st'); stage = lambda p: p.evaluate('__s.R.stage')
        # 0. 練習の途中で読み込み直しても、読んだ返事を読み直さず、勝手に聞き取りも始めない / a reload stays quiet, then the talk goes on
        for f, sid, line in (('index.html', 'senior-a', 'そちら、画面が大きくて見やすいですよね'),):
            p = await page(setv='{"voice":"talk"}', f=f); await begin(p, sid)
            await p.fill('#in', line); await p.keyboard.press('Enter'); await p.wait_for_function("T.say.length>0"); await p.wait_for_timeout(200)
            n = await p.evaluate('__s.R.log.length'); await p.reload(); await p.wait_for_selector('#in'); await p.wait_for_timeout(300)
            check('読み込み直し：会話が残る', await p.evaluate('__s.R.log.length') == n)
            check('読み込み直し：前の返事を読み直さない・聞き取りを始めない', await p.evaluate('T.say.length+T.starts') == 0, await p.evaluate('[T.say,T.starts]'))
            await p.evaluate("T.queue=['何に使う予定ですか？']"); await p.click('#vxMic'); await p.wait_for_function(f'__s.R.log.length>{n}', timeout=5000); await p.wait_for_function('T.say.length>0', timeout=5000)
            check('読み込み直し：マイクを押すと、続きから話せる', True); check('読み込み直し：エラーなし', not p.errs, p.errs); await p.context.close()
        # 1. オフのときは何も変わらない
        p = await page(); await begin(p, 'senior-a')
        check('オフ：マイクも状態の行も出ない', await p.locator('#vxMic').count() == 0 and await p.locator('#vxS').count() == 0)
        check('オフ：切り替えのボタンはある', await p.locator('#vxTog').count() == 1)
        # 2. 声だけで、声かけから締めまで
        for f, sid, first in (('index.html', 'senior-a', 'そちら、画面が大きくて見やすいですよね'), ('camera.html', 'kids-a', 'そちら、レンズが2本付いてるので運動会でも使えますよ'), ('printer.html', 'study-b', 'そちら、紙を入れるとこのくらい前に出るんですよ')):
            p = await page(f=f); await begin(p, sid)
            Q = [first, '何に使われますか', '予算はどのくらいですか', '今お使いのもので困っていることはありますか', '持ち運びはされますか', 'いつまでに必要ですか', '何か心配なことはありますか', 'はい 大丈夫ですよ 一緒に確認しましょう', '設定はご自分でされますか', '何年くらい使いたいですか', 'どなたが使われますか', 'はい そうですね', '画面の大きさのご希望はありますか', '重さは気になりますか']
            await p.evaluate('q=>{T.queue=q}', Q); await p.click('#vxTog')
            for _ in range(160):
                await p.wait_for_timeout(50)
                if await p.evaluate("(__s.R.st.over||!T.queue.length)&&__s.V.st!=='say'"): break
            n = await p.evaluate('__s.R.utt.length+__s.R.asks.length')
            check(f'{f}：マイクを 1 回押すだけで会話が続く', n >= 8, n)
            check(f'{f}：お客様が話している間は聞き取らない', await p.evaluate('T.overlap') == 0, await p.evaluate('T.overlap'))
            want = await p.evaluate("__s.R.log.filter(m=>m.t==='cu'&&m.kind!=='act').map(m=>__s.vRead(m.text)).filter(Boolean)")
            got = [x['t'] for x in await p.evaluate('T.say')]
            check(f'{f}：お客様の言葉を 1 回ずつ、順番どおりに読む', want == got, (len(want), len(got), [a for a in want if a not in got][:2]))
            check(f'{f}：しぐさ・（笑）を読まない', not any('（' in x for x in got))
            await p.evaluate("T.say=[];__s.R.pending=null"); await p.evaluate("document.querySelector('#toCmp')?.click()"); await p.wait_for_timeout(60)
            if await p.locator('[data-short]').count():
                for i in range(2): await p.locator('[data-short]').nth(i).click()
                await p.click('#shGo')
            await p.locator('[data-pickc]').first.click(); await p.click('#toExplain'); await p.wait_for_timeout(150)
            if await p.evaluate('!!__s.R.pending'):
                check(f'{f}：説明の画面でも、お客様の質問を読む', await p.evaluate('T.say.length') == 1); await p.evaluate("T.queue=['はい 状態によりますので一緒に確認しましょう']")
                if await st(p) != 'hear': await p.click('#vxMic')
                await p.evaluate("T.rec&&(()=>{const r=T.rec,t=T.queue.shift();if(t)r.onresult({results:[[{transcript:t}]]})})()"); await p.wait_for_function('!__s.R.pending', timeout=4000)
            for i in range(2): await p.locator('[data-tp]').nth(i).click()
            await p.evaluate('T.say=[]'); await p.click('#toConcern'); await p.wait_for_timeout(80)
            check(f'{f}：不安の画面で、お客様の言葉を読む', await p.evaluate('T.say.length') == 1, await p.evaluate('T.say'))
            await p.evaluate("T.say=[];T.queue=['もちろんです。ゆっくり考えてください。今日のお話を紙に書いて、総額と受け取りの日もご案内しますね。内容を確認しましょう','はい 型番をメモしてお渡しします 大丈夫です']"); await p.locator('[data-con]').first.click()
            for _ in range(60):
                await p.wait_for_timeout(50)
                if await p.evaluate("__s.R.close.end&&__s.V.st!=='say'"): break
            check(f'{f}：締めも声で終わる', await p.evaluate('__s.R.close.end') and await p.evaluate('T.say.length') >= 2, await p.evaluate('[T.say.length,T.queue.length,__s.V.st]'))
            await p.click('#toResult'); await p.wait_for_timeout(80)
            check(f'{f}：結果まで進み、聞き取りが止まる', await stage(p) == 'result' and await p.evaluate('!T.rec&&!speechSynthesis.speaking'))
            check(f'{f}：エラーなし', not p.errs, p.errs[:2])
        # 3. うまくいかないとき
        TALK = '{"voice":"talk"}'
        p = await page(setv=TALK); await begin(p, 'student-a'); await p.wait_for_timeout(60)
        check('開いただけでは聞き取らない', await p.evaluate('T.starts') == 0)
        await p.evaluate("T.mode='denied'"); await p.click('#vxMic'); await p.wait_for_timeout(60)
        check('許可がないときの案内', 'マイクが許可されていません' in await p.inner_text('#vxS'), await p.inner_text('#vxS'))
        await p.evaluate("T.mode='silent'"); await p.click('#vxMic'); await p.wait_for_timeout(80); n = await p.evaluate('T.starts')
        check('聞こえなかったときの案内', '聞き取れませんでした' in await p.inner_text('#vxS')); await p.wait_for_timeout(150)
        check('聞こえないとき、勝手に聞き直し続けない', await p.evaluate('T.starts') == n)
        await p.evaluate("T.mode='stuck'"); await p.click('#vxMic'); await p.wait_for_selector('#vxKb', timeout=4000)
        await p.click('#vxKb'); await p.wait_for_timeout(200)
        check('反応しないマイクから、キーボードのマイクに移れる', await st(p) == 'kb' and await p.evaluate("document.activeElement.id") == 'in', await st(p))
        await p.fill('#in', 'こちらの軽いノート、人気なんですよ'); await p.wait_for_function("__s.R.stage==='hear'", timeout=4000); await p.wait_for_function("__s.V.st==='kb'", timeout=6000)
        check('キーボードのマイク：止まったら送り、返事のあと、また聞く', await p.evaluate('T.say.length') >= 1)
        check('キーボードに移ったあとは、アプリのマイクを使わない', await p.evaluate('T.starts') == n + 1)
        p = await page(setv=TALK, pre='window.NOSR=1;'); await begin(p, 'student-a'); await p.click('#vxMic')
        check('聞き取りのないブラウザーは、キーボードのマイクになる', await st(p) == 'kb')
        p = await page(setv='{"voice":"talk","vsend":"check"}'); await begin(p, 'student-a'); await p.evaluate("T.queue=['そちら軽いんですよ']"); await p.click('#vxMic'); await p.wait_for_function("__s.V.st==='check'", timeout=4000); await p.wait_for_timeout(200)
        check('確かめてから：自動では送らない', await stage(p) == 'approach' and await p.input_value('#in') == 'そちら軽いんですよ')
        await p.click('.say-btn'); await p.wait_for_function("__s.R.stage==='hear'"); check('確かめてから：押すと送る', True)
        p = await page(setv='{"voice":"mic"}'); await begin(p, 'student-a'); await p.evaluate("T.queue=['そちら軽いんですよ']"); await p.click('#vxMic'); await p.wait_for_function("__s.R.stage==='hear'", timeout=4000); await p.wait_for_timeout(150)
        check('マイクだけ：お客様は声を出さず、続けて聞き取らない', await p.evaluate('T.say.length') == 0 and await p.evaluate('T.starts') == 1)
        # 4. 途中の操作
        p = await page(setv=TALK, pre='window.FAST=4;'); await begin(p, 'student-a'); await p.evaluate("T.sayMs=600;T.queue=['そちら軽いんですよ']"); await p.click('#vxMic'); await p.wait_for_function("__s.V.st==='say'", timeout=5000)
        check('話している間の表示', 'お客様が話しています' in await p.inner_text('#vxS'))
        await p.click('#vxMic'); await p.wait_for_timeout(60); check('話の途中でマイクを押すと、声を止めて聞き始める', await st(p) == 'hear' and not await p.evaluate('speechSynthesis.speaking') and await p.evaluate('T.overlap') == 0)
        await p.evaluate("location.hash='#home'"); await p.wait_for_timeout(500); check('別の画面に移ると、声も聞き取りも止まる', await p.evaluate("!T.rec&&!speechSynthesis.speaking&&__s.V.st==='idle'"))
        p = await page(setv=TALK); await begin(p, 'student-a'); await p.evaluate("T.hang=true;T.queue=['そちら軽いんですよ']"); await p.click('#vxMic'); await p.wait_for_function("__s.V.st==='hear'&&__s.R.stage==='hear'", timeout=8000)
        check('読み上げの終わりが届かなくても、次へ進む', True)
        await p.evaluate('T.hang=false'); k = await p.evaluate('T.say.length'); await p.click('#vxTog'); await p.wait_for_timeout(120)
        check('ボタンでオフにできる', await p.locator('#vxMic').count() == 0 and await p.evaluate('!T.rec')); await p.evaluate("T.queue=['何に使いますか']"); await p.click('#vxTog'); await p.wait_for_function('__s.R.utt.length>0', timeout=5000); await p.wait_for_timeout(100)
        S = [x['t'] for x in await p.evaluate('T.say')]; check('途中でオンにしても、前の返事を読み直さない', len(S) == len(set(S)), S)
        # 押している最中に自動で送られても、押した操作が消えない / a press survives an automatic send
        p = await page(setv=TALK); await begin(p, 'student-a'); await p.evaluate("T.queue=['そちら軽いんですよ','何に使いますか']"); await p.click('#vxMic'); await p.wait_for_function("__s.R.stage==='hear'&&__s.V.st==='hear'", timeout=8000)
        bx = await p.locator('#toCmp').bounding_box(); await p.mouse.move(bx['x'] + 20, bx['y'] + 20); await p.mouse.down(); await p.wait_for_timeout(420); await p.mouse.up(); await p.wait_for_timeout(80)
        check('声の途中で「提案に進む」を長めに押しても進む', await stage(p) == 'compare', await stage(p))
        # 5. 声の選び方・読み方
        W = await p.evaluate("__s.D.scenarios.map(s=>{const r=__s.R;r.sc=s;return [s.id,s.approach.look.slice(0,18),__s.vWho(s.persona.defaultSpeaker)]})")
        for i, look, w in W:
            fem = look.find('女'), look.find('男'); exp = fem[0] >= 0 and (fem[1] < 0 or fem[0] < fem[1])
            if max(fem) >= 0: check(f'{i}：声の性別', w['f'] == exp, (look, w))
        check('男女で声を分ける', await p.evaluate("[__s.vPick(true).v.name,__s.vPick(false).v.name].join()") == 'Kyoko,Otoya')
        for a, e in (('…あ、16 GB で、18 万円〜20 万円くらい（笑）。', 'あ、16ギガ で、18万円〜20万円くらい。'), ('（時計を見た）', ''), ('重さは 1.2 kg です', '重さは 1.2キロ です')):
            g = await p.evaluate('t=>__s.vRead(t)', a); check('読み方：' + a, g.replace(' ', '') == e.replace(' ', ''), g)
        # 6. 画面の崩れ
        for nm, w, h in (('小', 320, 568), ('スマホ', 393, 852), ('横', 852, 393), ('iPad縦', 820, 1180), ('iPad横', 1180, 820)):
            for dark in (False, True):
                p = await page(w, h, setv=TALK, touch=w < 1100, dark=dark); await begin(p, 'senior-a'); await p.evaluate("T.queue=['そちら、画面が大きくて見やすいですよね','何に使われますか']"); await p.click('#vxMic'); await p.wait_for_function("__s.R.utt.length>0&&__s.V.st==='hear'", timeout=8000)
                await p.evaluate("()=>{const s=document.querySelector('#vxS')}"); r = await p.evaluate("""()=>{const q=s=>document.querySelector(s).getBoundingClientRect(),m=q('#vxMic'),i=q('#in'),b=q('.say-btn');return{over:document.documentElement.scrollWidth-innerWidth,mw:m.width,mh:m.height,iw:i.width,right:b.right<=innerWidth,bottom:b.bottom<=innerHeight,overlap:m.right>i.left||i.right>b.left}}""")
                check(f'{nm}{"・暗い" if dark else ""}：はみ出さない・押しやすい', r['over'] <= 0 and r['mw'] >= 44 and r['mh'] >= 44 and r['iw'] > 100 and r['right'] and r['bottom'] and not r['overlap'], r)
                if SHOT: await p.screenshot(path=str(SHOT / f'v_{nm}{"_d" if dark else ""}.png'))
                await p.evaluate("location.hash='#settings'"); await p.wait_for_timeout(80); check(f'{nm}：設定がはみ出さない', await p.evaluate('document.documentElement.scrollWidth<=innerWidth'))
                if SHOT and not dark: await p.evaluate("document.querySelector('[data-set=voice]').scrollIntoView({block:'center'})"); await p.screenshot(path=str(SHOT / f's_{nm}.png'))
                check(f'{nm}：エラーなし', not p.errs, p.errs[:2]); await p.context.close()
        await b.close()
    print(f'声の対話 {ok} / {ok + ng}'); sys.exit(1 if ng else 0)
asyncio.run(main())
