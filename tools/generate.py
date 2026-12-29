"""場面の型（db/templates）とパターンから、場面（db/scenarios）を作る。
Generate concrete scenarios from templates × variants.

  python3 tools/generate.py           作る
  python3 tools/generate.py --check   作り直した結果が今のファイルと同じか確かめる（Actions 用）

型の書き方は db/README.md の「場面の型」。
"""
import json, re, sys
from pathlib import Path

DB = Path(__file__).resolve().parent.parent / 'db'
TEMPLATES = DB / 'templates'
OUT = DB / 'scenarios'
COMMON = json.loads((DB / 'common' / 'dictionary.json').read_text(encoding='utf-8'))
APPROACH = json.loads((Path(__file__).resolve().parent.parent / 'db/common/approach.json').read_text(encoding='utf-8'))
CLOSING = json.loads((Path(__file__).resolve().parent.parent / 'db/common/closing.json').read_text(encoding='utf-8'))
INTENTS = json.loads((DB / 'common' / 'intents.json').read_text(encoding='utf-8'))['intents']


def first_sentence(text):
    """口数少なめのお客様用：最初の 1 文だけにする。"""
    m = re.search(r'^.*?[。？！?!…]+', text)
    return m.group(0) if m else text


class Ctx(dict):
    def __missing__(self, k):
        raise KeyError(f'差し込む値「{k}」がない')


_SLOT = re.compile(r'\{(\w+)\}')


def _expand(s, ctx):
    """差し込む値が言い回しの並び（リスト）なら、組み合わせごとの文の並びにする。"""
    outs = ['']
    pos = 0
    for m in _SLOT.finditer(s):
        lit = s[pos:m.start()]
        val = ctx[m.group(1)]
        opts = val if isinstance(val, list) else [val]
        outs = [o + lit + str(x) for o in outs for x in opts]
        pos = m.end()
    outs = [o + s[pos:] for o in outs]
    return list(dict.fromkeys(outs))


def render(v, ctx, multi=False):
    """文に値を差し込む。リストの中の文は言い回しごとに広げ、1 つの文の欄には最初の言い回しを使う。"""
    if isinstance(v, str):
        outs = _expand(v, ctx)
        return outs if multi else outs[0]
    if isinstance(v, list):
        res = []
        for x in v:
            r = render(x, ctx, multi=True) if isinstance(x, str) else render(x, ctx)
            res.extend(r if isinstance(x, str) else [r])
        return res
    if isinstance(v, dict):
        return {k: render(x, ctx) for k, x in v.items()}
    return v


def when_ok(rule, chosen):
    w = rule.get('when')
    if not w:
        return True
    return all(chosen.get(k) in (opts if isinstance(opts, list) else [opts]) for k, opts in w.items())


# ---------------------------------------------------------------------------
# 機種を条件に当てる / Evaluate candidates against constraints
# ---------------------------------------------------------------------------
OFFICE_NAME = {'none': 'Office なし', 'home': 'Office Home 2024', 'hb': 'Office Home & Business 2024'}
OFFICE_RANK = {'none': 0, 'home': 1, 'hb': 2}


def specs(c):
    s = []
    s.append(c['cpu'])
    if c.get('gpuName'):
        s.append(c['gpuName'])
    s.append(f"メモリ {c['mem']} GB")
    s.append(f"SSD {c['ssd']} GB" if c['ssd'] < 1000 else f"SSD {c['ssd'] // 1000} TB")
    if c.get('kind', 'note') == 'note':
        s.append(f"{c['size']} 型・約 {c['weight']} kg")
    elif c['kind'] == 'aio':
        s.append(f"{c['size']} 型 一体型")
    else:
        s.append('本体のみ（モニター別）')
    if c.get('battery'):
        s.append(f"電池 約 {c['battery']} 時間（動画再生時）")
    if 'disc' in c:
        s.append('CD・DVD ドライブあり' if c['disc'] else 'CD・DVD ドライブなし')
    if c.get('touch'):
        s.append('タッチ・ペン対応')
    s.append(OFFICE_NAME[c.get('office', 'none')] + ('付き' if c.get('office', 'none') != 'none' else ''))
    if c.get('copilot'):
        s.append('Copilot+ PC')
    if 'pro' in c:
        s.append('Windows 11 Pro' if c['pro'] else 'Windows 11 Home')
    if 'stock' in c:
        s.append('店頭在庫あり・今日持ち帰り可' if c['stock'] else f"取り寄せ（{c.get('arrive', '3 日')}）")
    return s


def violations(c, k, ctx):
    """(重さ, 理由) の並び。重さは 'hard' か 'soft'。"""
    v = []
    if 'maxWeight' in k and c.get('kind', 'note') == 'note' and c['weight'] > k['maxWeight']:
        v.append(('soft', 'weight', f"約 {c['weight']} kg は、{ctx['carryShort']}には重めです。"))
    if 'maxWeight' in k and c.get('kind', 'note') != 'note':
        v.append(('hard', 'weight', f"持ち運べない形なので、{ctx['carryShort']}には向きません。"))
    if 'minMem' in k and c['mem'] < k['minMem']:
        v.append(('hard', 'mem', f"メモリ {c['mem']} GB は、{ctx['memReasonShort']}に届きません。"))
    if 'minTier' in k and c['tier'] < k['minTier']:
        v.append(('hard', 'tier', f"{c['cpu']} は、{ctx['tierReasonShort']}には力不足です。"))
    if 'needGpu' in k and k['needGpu'] and not c.get('gpuName'):
        v.append(('hard', 'gpu', f"専用 GPU がなく、{ctx['gpuReasonShort']}には力不足です。"))
    if 'minSsd' in k and c['ssd'] < k['minSsd']:
        v.append(('soft', 'ssd', f"保存容量 {c['ssd']} GB では、{ctx['ssdReasonShort']}を入れると足りなくなりがちです。"))
    if 'office' in k:
        need, have = OFFICE_RANK[k['office']], OFFICE_RANK[c.get('office', 'none')]
        if have < need:
            v.append(('hard', 'office', f"{'Office が入っておらず' if have == 0 else ctx['officeHomeIssue']}、{ctx['officeNeedShort']}のために別に用意が要ります。"))
        elif need == 0 and have > 0:
            v.append(('soft', 'office', f"Office 付きですが、{ctx['officeExtraShort']}ので重なります。"))
    if 'budget' in k:
        over = c['price'] - (k['budget'] + 0.99)
        if over > 1.0:
            v.append(('hard', 'budget', f"{c['priceLabel']}で、ご予算の {k['budget']} 万円を大きく超えます。"))
        elif over > 0:
            v.append(('soft', 'budget', f"{c['priceLabel']}で、ご予算の {k['budget']} 万円を少し超えます。"))
    if 'minSize' in k and c['size'] < k['minSize']:
        v.append(('soft', 'size', f"{c['size']} 型の画面は、{ctx['sizeReasonShort']}には小さめです。"))
    if 'maxSize' in k and c['size'] > k['maxSize']:
        v.append(('soft', 'sizemax', f"{c['size']} 型の一体型は、{ctx['placeShort']}には置きにくいです。"))
    if k.get('needStock') and not c.get('stock', True):
        v.append(('hard', 'stock', f"取り寄せ（{c.get('arrive', '3 日')}）になり、{ctx['deadlineShort']}に間に合いません。"))
    if k.get('appsCheck') and c.get('arch') == 'arm':
        v.append(('soft', 'arm', f"Snapdragon（Arm）なので、{ctx['appsShort']}が動くか先に確かめる必要があります。"))
    if k.get('needIntel') and c.get('maker') != 'intel':
        v.append(('hard', 'arm', f"{ctx['appsShort']}の条件（Intel 搭載）に合いません。"))
    if 'minBattery' in k and c.get('battery', 0) < k['minBattery']:
        v.append(('soft', 'battery', f"電池が約 {c.get('battery', 0)} 時間で、{ctx['batteryReasonShort']}には短めです。"))
    if k.get('needCopilot') and not c.get('copilot'):
        v.append(('hard', 'copilot', f"Copilot+ PC ではないので、{ctx['aiShort']}の機能が使えません。"))
    if k.get('needTouch') and not c.get('touch'):
        v.append(('soft', 'touch', f"タッチやペンに対応しておらず、{ctx['touchReasonShort']}には向きません。"))
    if k.get('needDisc') and not c.get('disc'):
        v.append(('soft', 'disc', f"CD・DVD ドライブがなく、{ctx['discReasonShort']}には外付けのドライブを別に買うことになります。"))
    if k.get('needPro') and not c.get('pro'):
        v.append(('hard', 'pro', f"Windows 11 Home なので、{ctx['proReasonShort']}ができません（Pro へのアップグレードは別に費用がかかります）。"))
    if k.get('needMonitor') and c.get('kind') == 'desktop':
        v.append(('soft', 'monitor', 'モニターを持っていないので、本体とは別にモニターが要ります。'))
    return v


GOOD = {
    'weight': lambda c, ctx: f"約 {c['weight']} kg で{ctx['carryShort']}にも向く",
    'mem': lambda c, ctx: f"メモリ {c['mem']} GB で{ctx['memReasonShort']}を満たす",
    'tier': lambda c, ctx: f"{c['cpu']} で{ctx['tierReasonShort']}も快適",
    'gpu': lambda c, ctx: f"{c['gpuName']} で{ctx['gpuGoodShort']}",
    'ssd': lambda c, ctx: f"保存容量 {c['ssd']} GB で{ctx['ssdReasonShort']}も入る",
    'office': lambda c, ctx: (f"{OFFICE_NAME[c['office']]}付きで{ctx['officeNeedShort']}がすぐできる" if c.get('office', 'none') != 'none' else ctx['officeNoneReason']),
    'budget': lambda c, ctx: f"{c['priceLabel']}で予算内",
    'size': lambda c, ctx: f"{c['size']} 型の画面で{ctx['sizeReasonShort']}も見やすい",
    'sizemax': lambda c, ctx: f"{c['size']} 型で{ctx['placeShort']}にも置きやすい",
    'stock': lambda c, ctx: '今日お持ち帰りできる',
    'pro': lambda c, ctx: f"Windows 11 Pro で{ctx['proReasonShort']}もできる",
    'arm': lambda c, ctx: f"Intel・AMD の機種で{ctx['appsShort']}が動かない心配が少ない",
    'battery': lambda c, ctx: f"電池が約 {c.get('battery')} 時間で{ctx['batteryReasonShort']}も安心",
    'copilot': lambda c, ctx: f"Copilot+ PC で{ctx['aiShort']}の機能が使える",
    'touch': lambda c, ctx: f"タッチとペンで{ctx['touchReasonShort']}",
    'monitor': lambda c, ctx: 'ノートなので、モニターがなくてもすぐ使える',
    'disc': lambda c, ctx: f"CD・DVD ドライブ付きで{ctx['discReasonShort']}もそのままできる",
}

POINT = {
    'weight': lambda c, ctx: f"約 {c['weight']} kg で、{ctx['carryShort']}でも負担が少ない",
    'mem': lambda c, ctx: f"メモリ {c['mem']} GB で、{ctx['memReasonShort']}を満たし、長く使える",
    'tier': lambda c, ctx: f"{c['cpu']} で、{ctx['tierReasonShort']}も快適にこなせる",
    'gpu': lambda c, ctx: f"専用 GPU（{c['gpuName']}）で、{ctx['gpuPointShort']}",
    'ssd': lambda c, ctx: f"保存容量 {c['ssd']} GB で、{ctx['ssdReasonShort']}も入る",
    'office': lambda c, ctx: (f"{OFFICE_NAME[c['office']]}付きで、{ctx['officeNeedShort']}がすぐ始められる" if c.get('office', 'none') != 'none' else ctx['officeNoneReason']),
    'budget': lambda c, ctx: f"{c['priceLabel']}で、ご予算の {ctx['budget']} 万円に収まる",
    'size': lambda c, ctx: f"{c['size']} 型の大きな画面で、{ctx['sizeReasonShort']}も見やすい",
    'sizemax': lambda c, ctx: f"{c['size']} 型なので、{ctx['placeShort']}にも置ける",
    'stock': lambda c, ctx: '店頭に在庫があり、今日お持ち帰りできる',
    'arm': lambda c, ctx: f"Intel・AMD の機種なので、{ctx['appsShort']}が動かない心配が少ない",
    'battery': lambda c, ctx: f"電池が動画再生で約 {c.get('battery')} 時間あり、{ctx['batteryReasonShort']}でも安心",
    'copilot': lambda c, ctx: f"Copilot+ PC なので、{ctx['aiShort']}の機能が PC の中で動く",
    'touch': lambda c, ctx: f"タッチとペンが使えて、{ctx['touchReasonShort']}",
    'monitor': lambda c, ctx: 'ノートなので、モニターを買い足さずにすぐ使える',
    'disc': lambda c, ctx: f"CD・DVD ドライブが付いていて、{ctx['discReasonShort']}が今まで通りできる",
    'pro': lambda c, ctx: f"Windows 11 Pro なので、{ctx['proReasonShort']}もそのままできる",
}
KEY_LABEL = {'weight': '重さ', 'mem': 'メモリ', 'tier': '性能', 'gpu': 'GPU', 'ssd': '保存容量', 'office': 'Office', 'budget': '価格',
             'size': '画面', 'sizemax': '大きさ', 'stock': '在庫', 'arm': 'ソフトの動作', 'battery': '電池', 'copilot': 'AI 機能', 'touch': 'タッチ・ペン', 'monitor': 'モニター', 'pro': 'Windows', 'disc': 'CD・DVD'}
CONS_KEY = {'maxWeight': 'weight', 'minMem': 'mem', 'minTier': 'tier', 'needGpu': 'gpu', 'minSsd': 'ssd', 'office': 'office', 'budget': 'budget',
            'minSize': 'size', 'maxSize': 'sizemax', 'needStock': 'stock', 'appsCheck': 'arm', 'needIntel': 'arm', 'minBattery': 'battery',
            'needCopilot': 'copilot', 'needTouch': 'touch', 'needMonitor': 'monitor', 'needPro': 'pro', 'needDisc': 'disc'}
FILLER = ['Wi-Fi 7 に対応している', 'ベンチマークのスコアが高い', 'Thunderbolt 4 に対応している', 'キーボードが光る', 'NPU を搭載している', '本体の色が 3 色から選べる']


def evaluate(pool, k, ctx):
    rows = []
    for c in pool:
        v = violations(c, k, ctx)
        hard = [x for x in v if x[0] == 'hard']
        soft = [x for x in v if x[0] == 'soft']
        fit = 2 if not v else (1 if not hard and len(soft) <= 1 else 0)
        rows.append(dict(c=c, v=v, fit=fit))
    return rows


def choose(rows, prefer=None):
    key = (lambda r: -(r['c'].get(prefer) or 0)) if prefer else (lambda r: r['c']['price'])
    best = sorted([r for r in rows if r['fit'] == 2], key=key)
    if not best:
        raise ValueError('本命になる機種（条件をすべて満たす機種）がない')
    b = best[0]
    others = [r for r in rows if r is not b]
    # 比べる 1 台：合う度合いが高く、本命と違う理由で惜しいもの / the near miss
    near = sorted(others, key=lambda r: ({1: 0, 2: 1, 0: 2}[r['fit']], len(r['v']), abs(r['c']['price'] - b['c']['price'])))[0]
    rest = [r for r in others if r is not near]
    poor = sorted(rest, key=lambda r: (r['fit'], -len(r['v'])))[0]
    return b, near, poor


def feedback(row, ctx, k):
    c = row['c']
    if not row['v']:
        keys = [CONS_KEY[x] for x in k if x in CONS_KEY]
        seen, parts = set(), []
        for key in keys:
            if key in seen:
                continue
            seen.add(key)
            parts.append(GOOD[key](c, ctx))
        return '、'.join(parts[:3]) + '。条件をすべて満たします。'
    return ''.join(x[2] for x in row['v'])


def value_of(key, c):
    """比べる表に出す値。 / value shown in the comparison grid"""
    return {
        'weight': lambda: f"約 {c['weight']} kg" if c.get('kind', 'note') == 'note' else '据え置き',
        'mem': lambda: f"{c['mem']} GB", 'tier': lambda: c['cpu'], 'gpu': lambda: c.get('gpuName') or 'なし',
        'ssd': lambda: f"{c['ssd']} GB" if c['ssd'] < 1024 else f"{c['ssd'] // 1024} TB",
        'office': lambda: OFFICE_NAME.get(c.get('office', 'none'), 'なし') if c.get('office', 'none') != 'none' else 'なし',
        'budget': lambda: c['priceLabel'], 'size': lambda: f"{c['size']} 型", 'sizemax': lambda: f"{c['size']} 型",
        'stock': lambda: '在庫あり' if c.get('stock', True) else f"取り寄せ（{c.get('arrive', '3 日')}）",
        'arm': lambda: 'Snapdragon（Arm）' if c.get('arch') == 'arm' else c['cpu'],
        'battery': lambda: f"約 {c.get('battery', 0)} 時間", 'copilot': lambda: 'Copilot+ PC' if c.get('copilot') else '対応なし',
        'touch': lambda: 'タッチ・ペン対応' if c.get('touch') else 'なし', 'monitor': lambda: 'ノート' if c.get('kind', 'note') == 'note' else 'デスクトップ',
        'pro': lambda: 'Windows 11 Pro' if c.get('pro') else 'Windows 11 Home',
        'disc': lambda: 'あり' if c.get('disc') else 'なし',
    }[key]()


def checks_of(row, keys, ctx):
    """条件ごとの合う・注意・合わない。 / per-condition fit for the comparison grid"""
    out = []
    for key in keys:
        v = [x for x in row['v'] if x[1] == key]
        status = 'ng' if any(x[0] == 'hard' for x in v) else ('warn' if v else 'ok')
        note = v[0][2] if v else GOOD[key](row['c'], ctx)
        out.append(dict(key=key, label=KEY_LABEL[key], value=value_of(key, row['c']), status=status, note=note))
    return out


def conditions_of(keys, k, ctx):
    """お客様の条件（比べる画面の見出しに使う）。 / customer conditions for the comparison grid"""
    def g(name, alt):
        try:
            v = ctx[name]
            return v[0] if isinstance(v, list) else v
        except KeyError:
            return alt
    text = {
        'weight': lambda: g('carryShort', '持ち運ぶ'), 'mem': lambda: f"{k.get('minMem', 16)} GB 以上",
        'tier': lambda: g('tierReasonShort', '性能'), 'gpu': lambda: '専用 GPU が要る', 'ssd': lambda: (f"{k.get('minSsd', 512)} GB 以上" if k.get('minSsd', 512) < 1000 else f"{round(k['minSsd'] / 1000)} TB 以上"),
        'office': lambda: g('officeNeedShort', 'Office') if OFFICE_RANK[k['office']] > 0 else g('officeExtraShort', 'Office は不要'),
        'budget': lambda: f"予算 {k['budget']} 万円まで", 'size': lambda: g('sizeReasonShort', '大きな画面'), 'sizemax': lambda: g('placeShort', '置き場所'),
        'stock': lambda: g('deadlineShort', 'すぐ使う'), 'arm': lambda: g('appsShort', '使うソフト'), 'battery': lambda: g('batteryReasonShort', '電池'),
        'copilot': lambda: g('aiShort', 'AI 機能'), 'touch': lambda: g('touchReasonShort', 'タッチ'), 'monitor': lambda: 'モニターを持っていない',
        'pro': lambda: g('proReasonShort', 'Windows 11 Pro'), 'disc': lambda: g('discReasonShort', 'CD・DVD'),
    }
    return [dict(key=key, label=KEY_LABEL[key], text=text[key]()) for key in keys]


def build(t, var):
    chosen = dict(var['params'])
    # 条件は、パターンで変わるもの（お客様ごとの事情）を先に、型で共通のもの（Office など）をあとに並べる
    # constraints from the chosen options come first, template-wide ones (e.g. Office) last
    ctx, k = Ctx(t.get('values', {})), {}
    labels = []
    for pk, pdef in t['params'].items():
        oid = chosen[pk]
        o = pdef['options'][oid]
        labels.append(dict(param=pdef['label'], value=o['label']))
        ctx.update(o.get('values', {}))
        k.update(o.get('constraints', {}))
    ctx.update(var.get('values', {}))
    k.update(var.get('constraints', {}))
    for kk, vv in t.get('constraints', {}).items():
        k.setdefault(kk, vv)
    ctx.update({kk: vv for kk, vv in k.items() if kk == 'budget'})
    ctx = Ctx({kk: (render(vv, ctx) if isinstance(vv, (str, list)) else vv) for kk, vv in ctx.items()})

    people = [render(p, ctx) for p in t['people'] if when_ok(p, chosen)]
    for p in people:
        p.pop('when', None)
    needs = []
    for n in t['needs']:
        if when_ok(n, chosen):
            d = render({x: y for x, y in n.items() if x != 'when'}, ctx)
            needs.append(d)
    responses = {}
    for iid, rules in t['responses'].items():
        for rule in rules:
            if when_ok(rule, chosen):
                r2 = {x: y for x, y in rule.items() if x != 'when'}
                if isinstance(r2['text'], str):
                    r2['text'] = [r2['text']]
                d = render(r2, ctx)
                d.setdefault('reveals', [])
                responses[iid] = d
                break

    rows = evaluate(t['candidates'], k, ctx)
    b, near, poor = choose(rows, var.get('preferBy'))
    shown = sorted([b, near, poor], key=lambda r: r['c']['id'])
    keys = []
    for ck in k:
        key = CONS_KEY.get(ck)
        if key and key not in keys and not (key == 'monitor' and b['c'].get('kind') == 'desktop'):
            keys.append(key)
    candidates = []
    for r in shown:
        fb, fit = feedback(r, ctx, k), r['fit']
        if fit == 2 and r is not b:
            # 本命は 1 台だけ。同じく条件を満たす機種は「比べる候補」にして、本命との違いを書く
            fit = 1
            fb = fb.replace('条件をすべて満たします。', '条件は満たします。')
            if var.get('preferBy') == 'size':
                fb += f"ただ、{b['c']['name']} の方が画面が大きく、見やすさでまさります。"
            elif var.get('preferBy') == 'gpuRank':
                fb += f"ただ、{b['c']['name']} の方が GPU の性能が上で、ゲームがよりなめらかに動きます。"
            elif r['c']['price'] > b['c']['price']:
                fb += f"ただ、{b['c']['name']} の方が {r['c']['price'] - b['c']['price']:.0f} 万円ほど安く、同じ条件を満たします。"
            else:
                fb += f"ただ、条件への合い方は {b['c']['name']} の方が上です。"
        candidates.append(dict(id=r['c']['id'], name=r['c']['name'], specs=specs(r['c']), price=r['c']['priceLabel'], fit=fit, feedback=fb,
                               checks=checks_of(r, keys, ctx)))
    first = var.get('firstKeys', keys[:1])
    points = [dict(id='', key=key, text=POINT[key](b['c'], ctx), relevant=True, bestFirst=key in first) for key in keys[:4]]
    seed = sum(map(ord, t['id'] + var['id']))
    for i in range(2):
        points.append(dict(id='', key='filler', text=FILLER[(seed + i * 3) % len(FILLER)], relevant=False, bestFirst=False))
    order = sorted(range(len(points)), key=lambda i: (seed * (i + 7)) % 11)
    talk = []
    for n, i in enumerate(order):
        p = dict(points[i]); p['id'] = f't{n + 1}'; talk.append(p)

    concern = render(t['concerns'][var['concern']], ctx)
    ordered = [p for p in talk if p['bestFirst']] + [p for p in talk if p['relevant'] and not p['bestFirst']]
    flow = [f"店員から声をかける。「{APPROACH['bases'][t['id']]['model']}」", render(t['flowAsk'], ctx),
            f"{b['c']['name']} を本命に、{near['c']['name']} を比べる 1 台にする。",
            '「' + '」→「'.join(KEY_LABEL[p['key']] for p in ordered) + '」の順に話す。',
            render(t['closing'], ctx)]
    remember = [render({x: y for x, y in r.items() if x != 'when'}, ctx) for r in t['remember'] if when_ok(r, chosen)][:3]

    # お客様の性格 / customer mood
    mood_id = var.get('mood', 'normal')
    mood = COMMON['moods'][mood_id]
    known = list(t.get('knownTerms', []))
    opening = render(t['opening'], ctx) if isinstance(t['opening'], list) else [render(t['opening'], ctx)]
    # お客様の持ち時間：ふつうの質問 1 回分を perTurn として数える / the customer's time, in units of one question
    max_turns = var.get('maxTurns', t.get('maxTurns', 6)) + mood.get('patienceDelta', 0)
    patience = max_turns * COMMON['patience']['perTurn']
    if mood_id == 'quiet':
        for d in responses.values():
            d['text'] = list(dict.fromkeys(first_sentence(x) for x in d['text']))
        opening = list(dict.fromkeys(first_sentence(x) for x in opening))
    if mood.get('openingSuffix'):
        opening = [o + mood['openingSuffix'] for o in opening]
    if mood_id == 'researched':
        known = sorted(set(known) | set(COMMON['jargon']))
        if t.get('researched'):
            r2 = dict(t['researched'])
            if isinstance(r2['text'], str):
                r2['text'] = [r2['text']]
            responses['spec_jargon'] = render(r2, ctx)
    # 雑談 / small talk
    chat = COMMON['chat']
    asides = [render(a, ctx) for a in t.get('asides', [])] if mood['asideTurns'] else []
    if mood_id == 'quiet':
        asides = [dict(a, text=first_sentence(a['text']), follow=first_sentence(a['follow'])) for a in asides]
    chat_ids = {i['id'] for i in INTENTS if i.get('kind') == 'chat'}
    if mood_id == 'hurried':
        # 時間がないお客様は、雑談に付き合わない / a hurried customer does not join small talk
        for iid in chat_ids & set(responses):
            responses[iid] = dict(text=[chat['hurriedAnswer']], reveals=[], quality='weak', feedback=chat['notes']['hurried'], rapport=0)
    story = t.get('story') if mood['confideAt'] < 99 else None
    if story:
        needs.append(dict(id='story', label=render(story['label'], ctx), weight=1, via='rapport'))

    # 予算のメモには、聞けた金額を書く / the memo shows the amount itself
    price = next((c['text'] for c in conditions_of(keys, k, ctx) if c['key'] == 'budget'), None)
    for n in needs:
        if n['id'] == 'budget' and price and '万円' not in n['label']:
            n['label'] = price

    # お客様からの逆質問 / questions the customer asks
    asks = []
    for a in t.get('customerAsks', []):
        if when_ok(a, chosen):
            asks.append(render({x: y for x, y in a.items() if x != 'when'}, ctx))

    sid = f"{t['id']}-{var['id']}"
    return dict(
        id=sid, base=t['id'], variant=var['title'], title=t['title'], params=labels,
        summary=render(t['summary'], ctx), situation=render(t['situation'], ctx),
        difficulty=var.get('difficulty', t.get('difficulty', 1)),
        persona=dict(people=people, defaultSpeaker=render(t.get('defaultSpeaker', 'お客様'), ctx), knownTerms=known,
                     knows=render(t['knows'], ctx), doesNotKnow=t['doesNotKnow'] if mood_id != 'researched' else '用語は少し知っているが、自分の使い方に何が合うかは分からない',
                     honestWorry=render(t['honestWorry'], ctx),
                     mood=dict(id=mood_id, label=mood['label'], note=mood['note']), asides=asides,
                     asideTurns=mood['asideTurns'] if asides else [], confide=render(story['line'], ctx) if story else '',
                     confideAt=mood['confideAt'], chatRunLimit=mood['chatRunLimit'], nudge=chat['nudge'][mood_id],
                     patience=patience, cues=render(t['cues'], ctx)),
        approach=approach_of(t['id'], chosen, mood_id),
        opening=opening,
        needs=needs, responses=responses, customerAsks=asks,
        proposal=dict(rules=k, conditions=conditions_of(keys, k, ctx), candidates=candidates, talkPoints=talk),
        concern=concern, closing=closing_of(t['id'], var['id']), modelFlow=flow, remember=remember,
    )


def approach_of(base, chosen, mood_id):
    """声をかける前に見える様子。用件は書かない。 / What the clerk can see before speaking: no needs, only behaviour."""
    a = APPROACH['bases'][base]
    look = a['looks'][chosen[a['param']]] if a.get('param') else a['looks']['_']
    return dict(look=look['look'], seen=look['seen'], come=look['come'], cue=APPROACH['cues'][mood_id], target=a['target'],
                words=a['words'], signal=a['signal'], model=a['model'], ready=bool(a.get('ready')) or mood_id in ('chatty', 'hurried'))


def closing_of(base, vid):
    """締めの会話：どの種類にするかと、お客様のひと言。 / Which closing conversation a scenario ends with."""
    pid = CLOSING['assign'][base][vid]
    p = next(x for x in CLOSING['patterns'] if x['id'] == pid)
    return dict(id=pid, line=p['line'].get(base, p['line']['default']), again=p.get('againBy', {}).get(base, p['again']))


def main(check=False):
    out, index = {}, []
    for tp in sorted(TEMPLATES.glob('*.json')):
        t = json.loads(tp.read_text(encoding='utf-8'))
        for var in t['variants']:
            try:
                s = build(t, var)
            except (KeyError, ValueError) as e:
                raise SystemExit(f'{t["id"]}-{var["id"]}: {e}')
            out[f'{s["id"]}.json'] = s
            index.append(dict(id=s['id'], base=s['base'], title=s['title'], variant=s['variant'], difficulty=s['difficulty'],
                              summary=s['summary']))
    note = '機種はすべて練習用の架空のものです。価格は練習用の目安で、実際の販売価格ではありません。'
    out['index.json'] = dict(version='2026-12-01', note=note, count=len(index), scenarios=index)
    text = {n: json.dumps(v, ensure_ascii=False, indent=1) + '\n' for n, v in out.items()}
    if check:
        stale = [n for n, s in text.items() if not (OUT / n).exists() or (OUT / n).read_text(encoding='utf-8') != s]
        extra = [p.name for p in OUT.glob('*.json') if p.name not in text]
        if stale or extra:
            raise SystemExit(f'db/scenarios が型と合っていません。python3 tools/generate.py を流してください。{stale + extra}')
        print(f'場面 {len(index)} 件：型と一致')
        return
    OUT.mkdir(parents=True, exist_ok=True)
    for p in OUT.glob('*.json'):
        if p.name not in text:
            p.unlink()
    for n, s in text.items():
        (OUT / n).write_text(s, encoding='utf-8')
    print(f'場面 {len(index)} 件を作りました')


if __name__ == '__main__':
    main(check='--check' in sys.argv)
