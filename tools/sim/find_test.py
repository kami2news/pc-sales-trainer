"""機種 DB を買い場で使う場面の検査：値札の型番・話し言葉での検索と、「条件から 3 台」。
Shelf-use checks: every shelf code finds exactly one machine, everyday words match by value, and the three picks stay recent whatever the date.

使い方 / Usage: python3 tools/sim/find_test.py
"""
import asyncio, http.server, sys, tempfile, threading, shutil
from pathlib import Path
from playwright.async_api import async_playwright
ROOT = Path(__file__).resolve().parents[2]; SITE = Path(tempfile.mkdtemp()) / 'web'; shutil.copytree(ROOT / 'web', SITE)
m = 'shelfJoin();P=D.intents'; t = (SITE / 'index.html').read_text(encoding='utf-8'); assert t.count(m) == 1
(SITE / 'index.html').write_text(t.replace(m, 'window.__e=c=>eval(c);' + m), encoding='utf-8')
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s, *a, **k): super().__init__(*a, directory=str(SITE), **k)
    def log_message(s, *a): pass
# 言葉 → 当たった全機種が満たすこと / phrase → what every hit must satisfy
WORDS = {
 '富士通': "x.maker==='fmv'", 'ダイナブック': "x.maker==='dynabook'", '東芝': "x.maker==='dynabook'", 'レノボ': "x.maker==='lenovo'", 'デル': "x.maker==='dell'", 'エイスース': "x.maker==='asus'", 'マックブック': "/^MacBook/.test(x.name)", 'アイマック': "/^iMac/.test(x.name)", 'マック': "x.maker==='apple'", 'サーフェス': "x.maker==='microsoft'", 'レッツノート': "x.maker==='panasonic'", 'グラム': "x.maker==='lg'", 'バイオ': "x.maker==='vaio'", 'ラヴィ': "x.maker==='nec'",
 '16GB': 'x.memoryGB===16', '３２ＧＢ': 'x.memoryGB===32', '1TB': 'x.storageGB===1024', '14型': 'x.display.inch>=13.9&&x.display.inch<15', '16インチ 32GB': 'x.display.inch>=15.9&&x.memoryGB===32',
 'Core Ultra 5': "/^Core Ultra 5/.test(x.cpu)", 'ウルトラ7': "/^Core Ultra 7/.test(x.cpu)", 'Core 5': "/^Core 5/.test(x.cpu)", 'i5': "/^Core i5/.test(x.cpu)", 'Ryzen 7': "/^Ryzen (AI )?7/.test(x.cpu)", 'ライゼン5': "/^Ryzen (AI )?5/.test(x.cpu)", 'スナドラ': "/^Snapdragon/.test(x.cpu)", 'RTX 5060': "/5060/.test(x.gpu)",
 '1kg以下': '!x.form&&x.weightKg<=1', '軽い': '!x.form&&x.weightKg<1.1', 'タッチ': 'x.display.touch', 'DVD': 'x.opticalDrive', 'ブルーレイ': "x.opticalType==='ブルーレイ'", 'テンキー': 'x.tenkey', '有機EL': "x.panel==='有機 EL'", '一体型': 'x.display.inch>=20', 'デスクトップ': 'x.form||x.display.inch>=20', 'タワー': "x.form==='タワー'", 'ミニPC': "x.form==='小型'", '画面なし': '!!x.form', 'モニターなし 32GB': '!!x.form&&x.memoryGB===32', 'モバイル': '!x.form&&x.display.inch<15', 'マックミニ': "/^Mac mini/.test(x.name)", 'Mac mini M6': "/^Mac mini M6/.test(x.name)", 'デル スリム': "/^Dell スリム/.test(x.name)", 'RTX 5060 タワー': "x.form==='タワー'&&/5060/.test(x.gpu)", 'ゲーミング': '!!x.gpu', 'Copilot+': 'x.copilotPlus', '2in1': "x.convertible||/2.?in.?1/i.test(x.name)", 'クロームブック': "x.os==='ChromeOS'", 'ノジマ LAVIE': "x.original?.store==='ノジマ'&&x.maker==='nec'", '富士通 14型 タッチ': "x.maker==='fmv'&&x.display.touch",
}
async def main():
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); threading.Thread(target=srv.serve_forever, daemon=True).start(); bad = []
    async with async_playwright() as pw:
        try: b = await pw.chromium.launch()
        except Exception: b = await pw.chromium.launch(channel='chrome', args=['--no-sandbox'])
        for day in (None, '2027-06-15', '2028-01-01'):
            cx = await b.new_context(viewport=dict(width=1180, height=820), locale='ja-JP'); p = await cx.new_page()
            if day: await p.add_init_script(f"{{const D0=Date,t=D0.parse('{day}T10:00:00+09:00')-D0.now();Date=class extends D0{{constructor(...a){{a.length?super(...a):super(D0.now()+t)}}static now(){{return D0.now()+t}}}}}}")
            await p.goto(f'http://127.0.0.1:{srv.server_port}/index.html#models'); await p.wait_for_function('window.__e&&document.querySelector("main")')
            js = lambda c: p.evaluate('c=>__e(c)', c)
            if not day:
                r = await js("(()=>{const o=[];let n=0;S.mf={};for(const x of allModels())for(const c of [x.partNumber,...(x.codes||[])]){n++;S.mq=c;const L=mFilter();if(L.length!==1||L[0].id!==x.id)o.push(c+' → '+L.length+' 台')}S.mq='';return[n,o]})()")
                print(f'値札の型番 {r[0]} 件：1 台に決まらない {len(r[1])} 件'); bad += r[1]
                for w, f in WORDS.items():
                    n, ng = await p.evaluate("([w,f])=>__e(`(()=>{S.mf={};S.mq=${JSON.stringify(w)};const L=mFilter();S.mq='';return[L.length,L.filter(x=>!(${f})).map(x=>x.name).slice(0,3)]})()`)", [w, f])
                    if not n or ng: bad.append(f'「{w}」{n} 台、外れ {ng}')
                print(f'話し言葉 {len(WORDS)} 語')
                # 画面のない機種が、画面・重さ・電池の条件や言葉に混ざらない。値が「null 型」と出ない / screenless desktops never leak into screen, weight or battery filters
                r = await js("(()=>{const o=[];S.mq='';for(const g of FG())for(const [v,l,p] of g.o)if((['wt','bt','scr'].includes(g.k)||g.k==='size'&&v!=='box')&&allModels().some(x=>x.form&&p(x)))o.push('絞り込み「'+l+'」に画面なしの機種が入る');for(const x of allModels().filter(x=>x.form)){const h=[mThin(x),mPick(x),mOne(x),mNarrow(x),mKeyCell(x),mkey(x),feats(x),MCOLS.map(c=>c[2](x,'—')),specList(x),tagHtml(x,['weight','gpu'])].join('|');if(/null|undefined|NaN/.test(h))o.push(x.name+'：'+h.match(/.{0,20}(null|undefined|NaN).{0,10}/)[0]);if(!checks([x],x).some(t=>/モニター/.test(t)))o.push(x.name+'：モニターの注意が出ない')}for(const T of DBQ)for(let i=0;i<20;i++){const q=dbMake(T.id);if(!q){o.push(T.id+'：問題を作れない');break}}return o})()"); print(f'画面のない機種の表示：問題 {len(r)} 件'); bad += r[:10]
            r = await js("(()=>{const o=[];let n=0,z=0;for(const st of ['all','ノジマ'])for(const u of CH.use[1].map(a=>a[0]))for(const c of [null,'day','some'])for(const s of [null,'s','l','d','b'])for(const k of [[],['disc'],['office'],['touch'],['batt'],['cp'],['apps'],['disc','office']]){if(c&&(s==='d'||s==='b'))continue;ST.shop=st;S.ch={use:u,carry:c,size:s,need:k};const r=chPick();n++;if(!r.out.length)z++;const G=r.out.filter(x=>x.fit===2);for(const x of r.out){const m=x.m,t=[st,u,c,s,k].join('/')+' → '+m.name;if(m.memoryGB==null||m.storageGB==null)o.push('仕様が未確認の機種：'+t);if(!!m.form!==(s==='b'))o.push('画面のある・なしが条件と違う：'+t);if(c&&(m.form||m.display.inch>=20))o.push('持ち運ぶのに据え置き：'+t)}}S.ch=null;return[n,z,o]})()")
            print(f'条件から 3 台（{day or "今日"}）：{r[0]} 通り、候補なし {r[1]}、おかしな候補 {len(r[2])}'); bad += r[2][:10]
            # 日付が変わっても、いちばん新しい世代から選ぶ / picks come from the newest generation on any date
            old = await js("(()=>{const N=allModels().map(relOf).sort().at(-1),lim=(+N.slice(0,4)-1)+N.slice(4),o=[];for(const u of ['net','work']){S.ch={use:u,carry:null,size:null,need:[]};ST.shop='all';for(const x of chPick().out)if(relOf(x.m)<lim)o.push(u+' '+x.m.name+' '+relOf(x.m))}S.ch=null;return o})()")
            bad += [f'{day or "今日"}：古い機種をすすめる {x}' for x in old]; await cx.close()
        await b.close()
    print('問題なし' if not bad else '問題:\n  ' + '\n  '.join(bad)); sys.exit(1 if bad else 0)
asyncio.run(main())
