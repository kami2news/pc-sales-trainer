"""PC の条件：機種を条件に当て、理由・見せる値・条件の言葉を作る。generate.py から使う。
PC rules: violations, reasons, display values and condition labels."""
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


