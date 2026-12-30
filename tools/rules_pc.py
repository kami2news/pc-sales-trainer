"""PC の条件：機種を条件に当て、理由・見せる値・条件の言葉を作る。generate.py から使う。
PC rules: violations, reasons, display values and condition labels."""
# ---------------------------------------------------------------------------
# 機種を条件に当てる / Evaluate candidates against constraints
# ---------------------------------------------------------------------------
OFFICE_NAME = {'none': 'Office なし', 'home': 'Office Home 2024', 'hb': 'Office Home & Business 2024'}
OFFICE_RANK = {'none': 0, 'home': 1, 'hb': 2}


def gb(n):
    return f'{n} GB' if n < 1000 else f'{round(n / 1000)} TB'


def card(c):
    """売り場の棚の札：いつも出す 4 行と、付いているときだけ出す札。 / the shelf card: four lines plus tags"""
    form = {'note': f"{c['size']:g} 型・約 {c['weight']} kg", 'aio': f"{c['size']:g} 型の一体型"}.get(c['kind'], '本体のみ（モニター別）')
    tags = [x for x, on in ((f"電池 約 {c['battery']:g} 時間" if c.get('battery') else '', True), ('タッチ対応', c['touch']), ('CD・DVD', c['disc']),
                            ('Copilot+ PC', c['copilot']), ('Windows 11 Pro', c['pro']), ('' if c['stock'] else f"取り寄せ {c['arrive']}", True)) if x and on]
    return dict(id=c['id'], mk=c['mk'], name=c['name'], short=c['short'], price=c['priceLabel'], tags=tags,
                specs=[c['cpu'] + (f"・{c['gpu']}" if c.get('gpu') else ''), f"メモリ {gb(c['mem'])}・SSD {gb(c['ssd'])}", form, OFFICE_NAME[c['office']]])


def filters(L):
    """売り場の棚を仕様で絞るボタン。棚を分けられるものだけ残す。どのお客様でも同じ決め方なので、答えのヒントにはならない。
    Neutral spec filters: the same rules for every customer, keeping only those that split the shelf."""
    note = lambda c: c['kind'] == 'note'
    F = [('画面', '14 型まで', lambda c: note(c) and c['size'] < 15), ('画面', '15 型以上', lambda c: c['size'] >= 15), ('画面', '一体型・タワー型', lambda c: not note(c)),
         ('重さ', '1.3 kg まで', lambda c: note(c) and c['weight'] <= 1.3), ('重さ', '1.7 kg まで', lambda c: note(c) and c['weight'] <= 1.7),
         ('メモリ', '16 GB 以上', lambda c: c['mem'] >= 16), ('メモリ', '32 GB 以上', lambda c: c['mem'] >= 32),
         ('SSD', '512 GB 以上', lambda c: c['ssd'] >= 500), ('SSD', '1 TB 以上', lambda c: c['ssd'] >= 1000),
         ('Office', 'あり', lambda c: c['office'] != 'none'), ('Office', 'Outlook もあり', lambda c: c['office'] == 'hb'), ('Office', 'なし', lambda c: c['office'] == 'none'),
         *[('価格', f'{n} 万円台まで', lambda c, n=n: c['price'] < n + 1) for n in (10, 15, 20, 25, 30)],
         ('CPU', 'Intel', lambda c: c['maker'] == 'intel'), ('CPU', 'AMD', lambda c: c['maker'] == 'amd'), ('CPU', 'Snapdragon', lambda c: c['maker'] == 'qualcomm'),
         ('そのほか', '専用 GPU', lambda c: c.get('gpuName')), ('そのほか', 'CD・DVD', lambda c: c['disc']), ('そのほか', 'タッチ', lambda c: c['touch']),
         ('そのほか', 'Copilot+ PC', lambda c: c['copilot']), ('そのほか', 'Windows 11 Pro', lambda c: c['pro']), ('そのほか', '今日持ち帰れる', lambda c: c['stock'])]
    out = []
    for g, label, f in F:
        ids = [c['id'] for c in L if f(c)]
        if 0 < len(ids) < len(L) and not any(x['g'] == g and x['ids'] == ids for x in out):
            out.append(dict(g=g, t=label, ids=ids))
    return out


SHELF_CAP = 3  # 売り場の 12 台に、同じメーカーは 3 台まで / at most three machines per maker
SHELF_MAKERS = 5
MK_ORDER = ['FMV', 'NEC', 'dynabook', 'VAIO', 'Lenovo', 'Dell', 'HP', 'ASUS', 'Acer', 'MSI', 'GIGABYTE', 'Microsoft']


def on_shelf(c, base, k):
    """このお客様の売り場に出してよい機種か。 / whether a machine may appear for this persona"""
    return ((c['kind'] != 'desktop' or base in ('gaming', 'video')) and (c['kind'] != 'aio' or base in ('senior', 'photo', 'family'))
            and (not c.get('gpu') or base in ('gaming', 'video')) and ('minBattery' not in k or bool(c.get('battery'))))


def shelf_cost(c, k):
    """手ごろさ。Arm と 256 GB は、ほかに候補があれば後にする。"""
    return c['price'] + (5 if c.get('arch') == 'arm' else 0) + (3 if c['ssd'] < 500 else 0)


def shelf_order(c):
    return c['size'] or 99


def compare_note(c, b, prefer):
    """条件をすべて満たすが、お手本の本命ではない機種に添えるひと言。 / how a second full match differs from the model pick"""
    if prefer == 'size' and b['size'] > c['size']:
        return f"画面は {b['short']} の方が大きいので、見やすさの違いも一緒に見てもらいましょう。"
    if prefer == 'gpuRank' and b.get('gpuRank', 0) > c.get('gpuRank', 0):
        return f"GPU の性能は {b['short']} の方が上なので、違いも伝えましょう。"
    if prefer == 'ssd' and b['ssd'] > c['ssd']:
        return f"保存容量は {b['short']} の方が多いので、違いも伝えましょう。"
    d = round(c['price'] - b['price'])
    if d >= 1:
        return f"同じ条件なら {b['short']} の方が {d} 万円ほど安いので、値段の差に見合う良さを添えて伝えましょう。"
    if c.get('arch') == 'arm':
        return 'Snapdragon（Arm）なので、使うソフトや周辺機器が動くかを先に確かめましょう。'
    if c['ssd'] < 500 <= b['ssd']:
        return f"保存容量は {c['ssd']} GB なので、写真や動画をどれくらい入れるかを確かめましょう。"
    return ''


def specs(c):
    s = []
    s.append(c['cpu'])
    if c.get('gpuName'):
        s.append(c['gpuName'])
    s.append(f"メモリ {c['mem']} GB")
    s.append(f"SSD {gb(c['ssd'])}")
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
        s.append('タッチ対応')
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
        v.append(('soft', 'ssd', f"保存容量 {gb(c['ssd'])} では、{ctx['ssdReasonShort']}を入れると足りなくなりがちです。"))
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
        v.append(('soft', 'touch', f"画面のタッチに対応しておらず、{ctx['touchReasonShort']}には向きません。"))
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
    'ssd': lambda c, ctx: f"保存容量 {gb(c['ssd'])} で{ctx['ssdReasonShort']}も入る",
    'office': lambda c, ctx: (f"{OFFICE_NAME[c['office']]}付きで{ctx['officeNeedShort']}がすぐできる" if c.get('office', 'none') != 'none' else ctx['officeNoneReason']),
    'budget': lambda c, ctx: f"{c['priceLabel']}で予算内",
    'size': lambda c, ctx: f"{c['size']} 型の画面で{ctx['sizeReasonShort']}も見やすい",
    'sizemax': lambda c, ctx: f"{c['size']} 型で{ctx['placeShort']}にも置きやすい",
    'stock': lambda c, ctx: '今日お持ち帰りできる',
    'pro': lambda c, ctx: f"Windows 11 Pro で{ctx['proReasonShort']}もできる",
    'arm': lambda c, ctx: f"Intel・AMD の機種で{ctx['appsShort']}が動かない心配が少ない",
    'battery': lambda c, ctx: f"電池が約 {c.get('battery')} 時間で{ctx['batteryReasonShort']}も安心",
    'copilot': lambda c, ctx: f"Copilot+ PC で{ctx['aiShort']}の機能が使える",
    'touch': lambda c, ctx: f"タッチ対応で{ctx['touchReasonShort']}のにも向く",
    'monitor': lambda c, ctx: 'ノートなので、モニターがなくてもすぐ使える',
    'disc': lambda c, ctx: f"CD・DVD ドライブ付きで{ctx['discReasonShort']}もそのままできる",
}

POINT = {
    'weight': lambda c, ctx: f"約 {c['weight']} kg で、{ctx['carryShort']}でも負担が少ない",
    'mem': lambda c, ctx: f"メモリ {c['mem']} GB で、{ctx['memReasonShort']}を満たし、長く使える",
    'tier': lambda c, ctx: f"{c['cpu']} で、{ctx['tierReasonShort']}も快適にこなせる",
    'gpu': lambda c, ctx: f"専用 GPU（{c['gpuName']}）で、{ctx['gpuPointShort']}",
    'ssd': lambda c, ctx: f"保存容量 {gb(c['ssd'])} で、{ctx['ssdReasonShort']}も入る",
    'office': lambda c, ctx: (f"{OFFICE_NAME[c['office']]}付きで、{ctx['officeNeedShort']}がすぐ始められる" if c.get('office', 'none') != 'none' else ctx['officeNoneReason']),
    'budget': lambda c, ctx: f"{c['priceLabel']}で、ご予算の {ctx['budget']} 万円に収まる",
    'size': lambda c, ctx: f"{c['size']} 型の大きな画面で、{ctx['sizeReasonShort']}も見やすい",
    'sizemax': lambda c, ctx: f"{c['size']} 型なので、{ctx['placeShort']}にも置ける",
    'stock': lambda c, ctx: '店頭に在庫があり、今日お持ち帰りできる',
    'arm': lambda c, ctx: f"Intel・AMD の機種なので、{ctx['appsShort']}が動かない心配が少ない",
    'battery': lambda c, ctx: f"電池が動画再生で約 {c.get('battery')} 時間あり、{ctx['batteryReasonShort']}でも安心",
    'copilot': lambda c, ctx: f"Copilot+ PC なので、{ctx['aiShort']}の機能が PC の中で動く",
    'touch': lambda c, ctx: f"タッチ対応なので、{ctx['touchReasonShort']}のにも使いやすい",
    'monitor': lambda c, ctx: 'ノートなので、モニターを買い足さずにすぐ使える',
    'disc': lambda c, ctx: f"CD・DVD ドライブが付いていて、{ctx['discReasonShort']}が今まで通りできる",
    'pro': lambda c, ctx: f"Windows 11 Pro なので、{ctx['proReasonShort']}もそのままできる",
}
KEY_LABEL = {'weight': '重さ', 'mem': 'メモリ', 'tier': '性能', 'gpu': 'GPU', 'ssd': '保存容量', 'office': 'Office', 'budget': '価格',
             'size': '画面', 'sizemax': '大きさ', 'stock': '在庫', 'arm': 'ソフトの動作', 'battery': '電池', 'copilot': 'AI 機能', 'touch': 'タッチ', 'monitor': 'モニター', 'pro': 'Windows', 'disc': 'CD・DVD'}
CONS_KEY = {'maxWeight': 'weight', 'minMem': 'mem', 'minTier': 'tier', 'needGpu': 'gpu', 'minSsd': 'ssd', 'office': 'office', 'budget': 'budget',
            'minSize': 'size', 'maxSize': 'sizemax', 'needStock': 'stock', 'appsCheck': 'arm', 'needIntel': 'arm', 'minBattery': 'battery',
            'needCopilot': 'copilot', 'needTouch': 'touch', 'needMonitor': 'monitor', 'needPro': 'pro', 'needDisc': 'disc'}
FILLER = ['Wi-Fi 7 に対応している', 'ベンチマークのスコアが高い', 'Thunderbolt 4 に対応している', 'キーボードが光る', 'NPU を搭載している', '本体の色が 3 色から選べる']


def value_of(key, c):
    """比べる表に出す値。 / value shown in the comparison grid"""
    return {
        'weight': lambda: f"約 {c['weight']} kg" if c.get('kind', 'note') == 'note' else '据え置き',
        'mem': lambda: f"{c['mem']} GB", 'tier': lambda: c['cpu'], 'gpu': lambda: c.get('gpuName') or 'なし',
        'ssd': lambda: gb(c['ssd']),
        'office': lambda: OFFICE_NAME.get(c.get('office', 'none'), 'なし') if c.get('office', 'none') != 'none' else 'なし',
        'budget': lambda: c['priceLabel'], 'size': lambda: f"{c['size']} 型", 'sizemax': lambda: f"{c['size']} 型",
        'stock': lambda: '在庫あり' if c.get('stock', True) else f"取り寄せ（{c.get('arrive', '3 日')}）",
        'arm': lambda: 'Snapdragon（Arm）' if c.get('arch') == 'arm' else c['cpu'],
        'battery': lambda: f"約 {c.get('battery', 0)} 時間", 'copilot': lambda: 'Copilot+ PC' if c.get('copilot') else '対応なし',
        'touch': lambda: 'タッチ対応' if c.get('touch') else 'なし', 'monitor': lambda: 'ノート' if c.get('kind', 'note') == 'note' else 'デスクトップ',
        'pro': lambda: 'Windows 11 Pro' if c.get('pro') else 'Windows 11 Home',
        'disc': lambda: 'あり' if c.get('disc') else 'なし',
    }[key]()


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


