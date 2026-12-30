"""カメラの条件：機種を条件に当て、理由・見せる値・条件の言葉を作る。generate.py から使う。
Camera rules: violations, reasons, display values and condition labels.

候補の値：kind（ミラーレス・コンパクト・一眼レフ）、tele（付属や組み合わせるレンズで寄れる長さ。35 mm 判換算 mm）、
weight（レンズ・電池こみの g）、af（動くものを追う力 1〜3）、low（暗い所の強さ 1〜3）、sr（ボディ内の手ブレ補正）、
vari（画面を自分に向けられる）、evf（ファインダー）、v4k（4K のなめらかさ）、water（防水の深さ m）、mount、easy（撮ったあと簡単に使える）
"""
LV = {1: '入門向き', 2: '得意', 3: 'とても得意'}


def zoom_text(c):
    return f"{c['tele']} mm 相当まで寄れる" if c['tele'] >= 70 else f"{c['tele']} mm 相当（ズームなし）"


def specs(c):
    s = [f"{c['kind']}・{c['sensor']}", zoom_text(c), f"約 {c['weight']} g（{'レンズこみ' if c['kind'] != 'コンパクト' else '電池・カードこみ'}）"]
    s.append(f"動くものを追う力：{LV[c['af']]}")
    s.append(f"暗い所：{LV[c['low']]}")
    s.append('手ブレ補正：' + ('ボディ内' if c.get('sr') else 'レンズ側' if c.get('ois', True) else 'なし'))
    s.append('画面を自分に向けられる' if c.get('vari') else '画面は自分に向けられない')
    s.append('ファインダーあり' if c.get('evf') else 'ファインダーなし')
    s.append(f"動画 {c.get('video', '4K 30p')}")
    if c.get('water'):
        s.append(f"水深 {c['water']} m の防水")
    if c.get('mount'):
        s.append(f"{c['mount']} マウント")
    if 'stock' in c:
        s.append('店頭在庫あり・今日持ち帰り可' if c['stock'] else f"取り寄せ（{c.get('arrive', '1 週間')}）")
    return s


def violations(c, k, ctx):
    """(重さ, 項目, 理由) の並び。重さは 'hard' か 'soft'。"""
    v = []
    if 'minTele' in k and c['tele'] < k['minTele']:
        short = k['minTele'] - c['tele']
        v.append(('hard' if short > k['minTele'] * .4 else 'soft', 'tele', f"{c['tele']} mm 相当までなので、{ctx['teleShort']}には届きません。"))
    if 'minAf' in k and c['af'] < k['minAf']:
        v.append(('hard' if k['minAf'] - c['af'] > 1 else 'soft', 'af', f"動くものを追う力は「{LV[c['af']]}」なので、{ctx['afShort']}ではピントが外れることがあります。"))
    if 'minLow' in k and c['low'] < k['minLow']:
        v.append(('hard' if k['minLow'] - c['low'] > 1 else 'soft', 'low', f"暗い所は「{LV[c['low']]}」なので、{ctx['lowShort']}ではブレやざらつきが出やすいです。"))
    if 'maxWeight' in k and c['weight'] > k['maxWeight']:
        v.append(('hard' if c['weight'] > k['maxWeight'] * 1.6 else 'soft', 'weight', f"約 {c['weight']} g は、{ctx['carryShort']}には重めです。"))
    if k.get('needVari') and not c.get('vari'):
        v.append(('hard', 'vari', f"画面を自分に向けられず、{ctx['variShort']}ができません。"))
    if k.get('need60') and '60' not in c.get('video', '') and '120' not in c.get('video', ''):
        v.append(('soft', 'video', f"4K が 30p までで、{ctx['videoShort']}には物足りません。"))
    if k.get('needSr') and not c.get('sr'):
        v.append(('soft', 'sr', f"ボディ内の手ブレ補正がなく、{ctx['srShort']}ではブレやすいです。"))
    if k.get('needWater') and (c.get('water') or 0) < k['needWater']:
        v.append(('hard', 'water', f"防水ではないので、{ctx['waterShort']}では使えません。"))
    if k.get('needEvf') and not c.get('evf'):
        v.append(('soft', 'evf', f"ファインダーがなく、{ctx['evfShort']}では画面が見づらいです。"))
    if k.get('needMount') and c.get('mount') not in ([k['needMount']] if isinstance(k['needMount'], str) else k['needMount']):
        v.append(('hard', 'mount', f"{ctx['mountShort']}が使えず、レンズをそろえ直すことになります。"))
    if k.get('needEasy') and not c.get('easy'):
        v.append(('soft', 'easy', f"付け替えや設定が多く、{ctx['easyShort']}には覚えることが多めです。"))
    if k.get('needRuled') and not c.get('ruled', True):
        v.append(('hard', 'ruled', f"レンズを付け替える形なので、{ctx['ruledShort']}に触れるおそれがあります。"))
    if 'budget' in k:
        over = c['price'] - (k['budget'] + 0.99)
        if over > 1.0:
            v.append(('hard', 'budget', f"{c['priceLabel']}で、ご予算の {k['budget']} 万円を大きく超えます。"))
        elif over > 0:
            v.append(('soft', 'budget', f"{c['priceLabel']}で、ご予算の {k['budget']} 万円を少し超えます。"))
    if k.get('needStock') and not c.get('stock', True):
        v.append(('hard', 'stock', f"取り寄せ（{c.get('arrive', '1 週間')}）になり、{ctx['deadlineShort']}に間に合いません。"))
    return v


GOOD = {
    'tele': lambda c, ctx: f"{c['tele']} mm 相当まで寄れて{ctx['teleShort']}も撮れる",
    'af': lambda c, ctx: f"動くものを追う力があり{ctx['afShort']}でもピントが合いやすい",
    'low': lambda c, ctx: f"暗い所に強く{ctx['lowShort']}もきれいに撮れる",
    'weight': lambda c, ctx: f"約 {c['weight']} g で{ctx['carryShort']}にも向く",
    'vari': lambda c, ctx: f"画面を自分に向けられて{ctx['variShort']}がしやすい",
    'video': lambda c, ctx: f"4K {c['video'].split()[-1]} で{ctx['videoShort']}もなめらか",
    'sr': lambda c, ctx: f"ボディ内の手ブレ補正で{ctx['srShort']}もブレにくい",
    'water': lambda c, ctx: f"水深 {c['water']} m まで使えて{ctx['waterShort']}でも安心",
    'evf': lambda c, ctx: f"ファインダーがあり{ctx['evfShort']}でも見やすい",
    'mount': lambda c, ctx: f"{ctx['mountShort']}がそのまま使える",
    'easy': lambda c, ctx: f"付け替えがなく{ctx['easyShort']}でも迷わない",
    'ruled': lambda c, ctx: f"レンズ一体の小さな形で{ctx['ruledShort']}に合う",
    'budget': lambda c, ctx: f"{c['priceLabel']}で予算内",
    'stock': lambda c, ctx: '今日お持ち帰りできる',
}
POINT = {
    'tele': lambda c, ctx: f"{c['tele']} mm 相当まで寄れるので、{ctx['teleShort']}も大きく写せる",
    'af': lambda c, ctx: f"動くものを追いかける力があり、{ctx['afShort']}でもピントを任せられる",
    'low': lambda c, ctx: f"暗い所に強いので、{ctx['lowShort']}もブレにくく明るく撮れる",
    'weight': lambda c, ctx: f"約 {c['weight']} g なので、{ctx['carryShort']}でも負担が少ない",
    'vari': lambda c, ctx: f"画面を自分のほうへ向けられるので、{ctx['variShort']}がしやすい",
    'video': lambda c, ctx: f"4K {c['video'].split()[-1]} で撮れるので、{ctx['videoShort']}もなめらかに残せる",
    'sr': lambda c, ctx: f"ボディに手ブレ補正が入っているので、{ctx['srShort']}もブレにくい",
    'water': lambda c, ctx: f"水深 {c['water']} m までそのまま使えるので、{ctx['waterShort']}でも気にせず使える",
    'evf': lambda c, ctx: f"のぞいて撮るファインダーがあるので、{ctx['evfShort']}でも見失いにくい",
    'mount': lambda c, ctx: f"{ctx['mountShort']}が使えるので、レンズを買い直さずに済む",
    'easy': lambda c, ctx: f"レンズの付け替えがないので、{ctx['easyShort']}でもすぐ使える",
    'ruled': lambda c, ctx: f"レンズ一体の小さな形なので、{ctx['ruledShort']}に合わせやすい",
    'budget': lambda c, ctx: f"{c['priceLabel']}で、ご予算の {ctx['budget']} 万円に収まる",
    'stock': lambda c, ctx: '店頭に在庫があり、今日お持ち帰りできる',
}
KEY_LABEL = {'tele': '寄れる長さ', 'af': '動くもの', 'low': '暗い所', 'weight': '重さ', 'vari': '自撮り', 'video': '動画', 'sr': '手ブレ補正', 'water': '防水',
             'evf': 'ファインダー', 'mount': 'レンズ', 'easy': '簡単さ', 'ruled': '持ち込みの決まり', 'budget': '価格', 'stock': '在庫'}
CONS_KEY = {'minTele': 'tele', 'minAf': 'af', 'minLow': 'low', 'maxWeight': 'weight', 'needVari': 'vari', 'need60': 'video', 'needSr': 'sr', 'needWater': 'water',
            'needEvf': 'evf', 'needMount': 'mount', 'needEasy': 'easy', 'needRuled': 'ruled', 'budget': 'budget', 'needStock': 'stock'}
FILLER = ['画素数が多い', '電子シャッターで秒 40 コマ撮れる', 'シャッターの最高速が 1/16000 秒', 'カードが 2 枚入る', '本体の色が 2 色から選べる', '8K の動画に対応している']


def value_of(key, c):
    """比べる表に出す値。 / value shown in the comparison grid"""
    return {
        'tele': lambda: f"{c['tele']} mm 相当", 'af': lambda: LV[c['af']], 'low': lambda: LV[c['low']], 'weight': lambda: f"約 {c['weight']} g",
        'vari': lambda: 'できる' if c.get('vari') else 'できない', 'video': lambda: c.get('video', '4K 30p'), 'sr': lambda: 'ボディ内' if c.get('sr') else 'ボディ内にはない',
        'water': lambda: f"水深 {c['water']} m" if c.get('water') else 'なし', 'evf': lambda: 'あり' if c.get('evf') else 'なし',
        'mount': lambda: f"{c['mount']} マウント" if c.get('mount') else '付け替えなし', 'easy': lambda: 'レンズ一体' if c.get('easy') else 'レンズ交換式',
        'ruled': lambda: 'レンズ一体' if c.get('ruled', True) else 'レンズ交換式', 'budget': lambda: c['priceLabel'],
        'stock': lambda: '在庫あり' if c.get('stock', True) else f"取り寄せ（{c.get('arrive', '1 週間')}）",
    }[key]()


def conditions_of(keys, k, ctx):
    """お客様の条件（比べる画面の見出しに使う）。 / customer conditions for the comparison grid"""
    def g(name):
        v = ctx[name]
        return v[0] if isinstance(v, list) else v
    text = {'tele': lambda: f"{g('teleShort')}（{k['minTele']} mm 相当以上）", 'af': lambda: g('afShort'), 'low': lambda: g('lowShort'), 'weight': lambda: g('carryShort'),
            'vari': lambda: g('variShort'), 'video': lambda: g('videoShort'), 'sr': lambda: g('srShort'), 'water': lambda: g('waterShort'), 'evf': lambda: g('evfShort'),
            'mount': lambda: g('mountShort'), 'easy': lambda: g('easyShort'), 'ruled': lambda: g('ruledShort'), 'budget': lambda: f"予算 {k['budget']} 万円まで", 'stock': lambda: g('deadlineShort')}
    return [dict(key=key, label=KEY_LABEL[key], text=text[key]()) for key in keys]
