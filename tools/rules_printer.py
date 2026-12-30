"""プリンターの条件：機種を条件に当て、理由・見せる値・条件の言葉を作る。generate.py から使う。
Printer rules: violations, reasons, display values and condition labels.

棚の機種の値（db/printer/common/shelf.json）：機種 DB の実在の構成と同じ。
supply（cart カートリッジ・big 大容量カートリッジ・tank ボトルで注ぐタンク・toner トナー）、ink（dye 染料・pig 顔料・hyb 黒が顔料＋カラーが染料・toner）、
colors 色数、photo（写真のきれいさ 1〜3）、costM・costC（A4 1 枚の印刷の費用、円）、speed（モノクロ、1 分あたりの枚数）、front・back（給紙の枚数）、
adf（続けて読める枚数）、adf2（原稿の両面を続けて読む）、dup（0 なし・1 普通紙・2 はがきも）、fax・phone・wifi・a3・disc、w・h（幅と高さ mm）、kg
"""
SHELF_CAP = 5
SHELF_MAKERS = 3
MK_ORDER = ['エプソン', 'キヤノン', 'ブラザー', 'HP']
SUPPLY = {'cart': 'カートリッジ', 'big': '大容量カートリッジ', 'tank': 'タンク（ボトルで補充）', 'toner': 'トナー'}
INK = {'dye': '染料', 'pig': '全色が顔料', 'hyb': '黒は顔料', 'toner': '粉のトナー'}
FORM = {'mfp': '複合機', 'single': '印刷だけ', 'mobile': '持ち運び用', 'photo': 'はがき・写真用の小型機'}
PHOTO = {1: '書類向き', 2: 'きれい', 3: 'とてもきれい'}


def yen(v):
    return f'約 {v:g} 円'


def dayen(n):
    """予算の言い方。3.5 → 3 万 5 千円"""
    a, b = int(n), round((n - int(n)) * 10)
    return (f'{a} 万' if a else '') + (f' {b} 千円' if a and b else f'{b} 千円' if b else '円')


def color_text(c):
    if c['colors'] == 1:
        return 'モノクロだけ'
    return f"{c['colors']} 色" + (f"（{INK[c['ink']]}）" if c['ink'] != 'toner' else 'のカラーレーザー')


def tray_text(c):
    f, b = c['front'], c['back']
    if f > 1 and b > 1:
        return f'前 {f} 枚・後ろ {b} 枚'
    return f'前から {f} 枚' if f > 1 else f'後ろから {b} 枚'


def cost_text(c):
    x = [t for t in (f"モノクロ{yen(c['costM'])}" if c['costM'] is not None else '', f"カラー{yen(c['costC'])}" if c['costC'] else '') if t]
    return 'A4 1 枚 ' + '・'.join(x) if x else '1 枚の費用は、確かめが必要'


def card(c):
    """売り場の棚の札：いつも出す 4 行と、付いているときだけ出す札。 / the shelf card: four lines plus tags"""
    tags = [x for x in ('A3 対応' if c['a3'] else '', f"原稿を続けて {c['adf']} 枚" if c['adf'] else '', '自動の両面' if c['dup'] == 1 else 'はがきも自動の両面' if c['dup'] == 2 else '',
                        'ファクス' if c['fax'] else '', '電話の子機' if c['phone'] else '', 'CD・DVD に印刷' if c['disc'] else '', '' if c['wifi'] else 'Wi-Fi なし',
                        '' if c['stock'] else f"取り寄せ {c['arrive']}") if x]
    return dict(id=c['id'], mk=c['mk'], name=c['name'], short=c['short'], price=c['priceLabel'], tags=tags,
                specs=[f"{FORM[c['form']]}・{SUPPLY[c['supply']]}", color_text(c), cost_text(c), f"{tray_text(c)}・幅 {c['w']} mm"])


def filters(L):
    """売り場の棚を仕様で絞るボタン。棚を分けられるものだけ残す。 / Neutral spec filters, keeping only those that split the shelf."""
    F = [('インク', 'カートリッジ', lambda c: c['supply'] == 'cart'), ('インク', '大容量・タンク', lambda c: c['supply'] in ('big', 'tank')), ('インク', 'レーザー（トナー）', lambda c: c['supply'] == 'toner'),
         ('色', 'カラー', lambda c: c['colors'] > 1), ('色', '5 色以上', lambda c: c['colors'] >= 5), ('色', 'モノクロだけ', lambda c: c['colors'] == 1),
         ('紙', 'A3 まで', lambda c: c['a3']), ('紙', '前から 150 枚以上', lambda c: c['front'] >= 150), ('紙', 'はがき 40 枚以上', lambda c: (c['hag'] or 0) >= 40),
         ('原稿', 'コピー・スキャン', lambda c: c['scan']), ('原稿', '続けて読める', lambda c: c['adf'] > 0), ('原稿', '両面も続けて読める', lambda c: c['adf2']),
         ('幅', '38 cm まで', lambda c: c['w'] <= 380), ('幅', '45 cm まで', lambda c: c['w'] <= 450),
         *[('価格', f'{dayen(n)}まで', lambda c, n=n: c['price'] <= n) for n in (1.5, 2, 3, 4, 5)],
         ('そのほか', '自動の両面', lambda c: c['dup'] > 0), ('そのほか', 'ファクス', lambda c: c['fax']), ('そのほか', '今日持ち帰れる', lambda c: c['stock'])]
    out = []
    for g, label, f in F:
        ids = [c['id'] for c in L if f(c)]
        if 0 < len(ids) < len(L) and not any(x['g'] == g and x['ids'] == ids for x in out):
            out.append(dict(g=g, t=label, ids=ids))
    return out


def on_shelf(c, base, k):
    """小型機とモバイルは、使う見込みのあるお客様の売り場にだけ出す。"""
    if c['form'] == 'photo':
        return base in ('nenga', 'photo')
    if c['form'] == 'mobile':
        return base in ('single', 'remote')
    return not (c['kg'] and c['kg'] > 17 and base in ('nenga', 'single', 'photo'))


def shelf_cost(c, k):
    """手ごろさ：本体の値段に、2 年分のインク代を足した額（万円）。vol・volc は、月に刷るモノクロ・カラーの枚数。
    費用が公式の表にない機種は、ほかに候補があれば後にする。 / price plus two years of ink at this customer's volume"""
    run = k.get('vol', 0) * (c['costM'] if c['costM'] is not None else 8) + k.get('volc', 0) * (c['costC'] or 20)
    return c['price'] + run * 24 / 10000 + (.8 if c['costM'] is None else 0)


def shelf_order(c):
    return ['photo', 'mobile', 'single', 'mfp'].index(c['form'])


def compare_note(c, b, prefer):
    """条件をすべて満たすが、お手本の本命ではない機種に添えるひと言。 / how a second full match differs from the model pick"""
    if prefer == 'photo' and b['photo'] > c['photo']:
        return f"写真は {b['short']} の方がきれいなので、見本を並べて見てもらいましょう。"
    if b['costC'] and c['costC'] and c['costC'] >= b['costC'] * 2:
        return f"1 枚の費用は {b['short']} の方が低いので、刷る枚数で差が出ることも伝えましょう。"
    if b['costM'] and c['costM'] and c['costM'] >= 2 and c['costM'] >= b['costM'] * 2:
        return f"モノクロ 1 枚の費用は {b['short']} の方が低いので、月の枚数を掛けて比べてもらいましょう。"
    d = c['price'] - b['price']
    if d >= .8:
        return f"同じ条件なら {b['short']} の方が本体は安いので、値段の差に見合う良さを添えて伝えましょう。"
    if c['w'] - b['w'] >= 40:
        return f"幅は {b['short']} の方が小さいので、置く場所も一緒に確かめましょう。"
    return ''


def violations(c, k, ctx):
    """(重さ, 項目, 理由) の並び。重さは 'hard' か 'soft'。"""
    v = []
    if k.get('needColor') and c['colors'] == 1:
        v.append(('hard', 'color', f"モノクロだけなので、{ctx['colorShort']}が刷れません。"))
    if 'minPhoto' in k and c['photo'] < k['minPhoto'] and not (k.get('needColor') and c['colors'] == 1):
        v.append(('hard' if k['minPhoto'] - c['photo'] > 1 else 'soft', 'photo', f"写真の仕上がりは「{PHOTO[c['photo']]}」なので、{ctx['photoShort']}には物足りません。"))
    if k.get('needText') and c['ink'] == 'dye':
        v.append(('soft', 'text', f"黒のインクも染料なので、{ctx['textShort']}では文字がにじみやすいです。"))
    if 'maxCost' in k:
        x = c['costM']
        if x is None:
            v.append(('soft', 'cost', f"1 枚の費用がすぐに分からず、{ctx['costShort']}には確かめてからすすめたい機種です。"))
        elif x > k['maxCost']:
            v.append(('hard' if x > k['maxCost'] * 3 else 'soft', 'cost', f"モノクロ 1 枚{yen(x)}で、{ctx['costShort']}にはインク代がかさみます。"))
    if 'maxCostC' in k:
        x = c['costC']
        if x is None and c['colors'] > 1:
            v.append(('soft', 'costc', f"1 枚の費用がすぐに分からず、{ctx['costcShort']}には確かめてからすすめたい機種です。"))
        elif x is not None and x > k['maxCostC']:
            v.append(('hard' if x > k['maxCostC'] * 3 else 'soft', 'costc', f"カラー 1 枚{yen(x)}で、{ctx['costcShort']}にはインク代がかさみます。"))
    if k.get('needScan') and not c['scan']:
        v.append(('hard', 'scan', f"印刷だけの機種なので、{ctx['scanShort']}ができません。"))
    if k.get('needAdf') and not c['adf'] and (c['scan'] or not k.get('needScan')):
        v.append(('hard' if not c['scan'] else 'soft', 'adf', f"原稿を 1 枚ずつ置く形なので、{ctx['adfShort']}には手間がかかります。"))
    if k.get('needAdf2') and not c['adf2']:
        v.append(('soft', 'adf2', f"原稿の両面を続けて読めず、{ctx['adf2Short']}では裏返す手間が残ります。"))
    if k.get('needDup') and c['dup'] < k['needDup']:
        v.append(('soft', 'dup', f"{'はがきの両面は自分で裏返す形' if k['needDup'] == 2 and c['dup'] else '両面は自分で裏返す形'}なので、{ctx['dupShort']}には手間がかかります。"))
    if k.get('needA3') and not c['a3']:
        v.append(('hard', 'a3', f"A4 までなので、{ctx['a3Short']}が刷れません。"))
    if k.get('minHag') and (c['hag'] or 0) < k['minHag']:
        v.append(('hard' if (c['hag'] or 0) < 10 else 'soft', 'hag', f"はがきは一度に {c['hag']} 枚までなので、{ctx['hagShort']}では何度も足すことになります。" if c['hag'] else f"はがきを続けて入れられず、{ctx['hagShort']}には向きません。"))
    if k.get('minTray') and max(c['front'], c['back']) < k['minTray']:
        v.append(('soft', 'tray', f"紙が一度に {max(c['front'], c['back'])} 枚までなので、{ctx['trayShort']}では足す回数が増えます。"))
    if k.get('needFront') and c['front'] <= 1:
        v.append(('soft', 'front', f"後ろから紙を入れる形なので、{ctx['frontShort']}には向きません。"))
    if k.get('maxW') and c['w'] > k['maxW']:
        v.append(('hard' if c['w'] > k['maxW'] + 90 else 'soft', 'size', f"幅が {c['w']} mm なので、{ctx['sizeShort']}には収まりにくいです。"))
    if k.get('minSpeed') and c['speed'] < k['minSpeed']:
        v.append(('hard' if c['speed'] < k['minSpeed'] * .5 else 'soft', 'speed', f"1 分に約 {c['speed']:g} 枚なので、{ctx['speedShort']}では待つ時間が長めです。"))
    if k.get('needWifi') and not c['wifi']:
        v.append(('hard', 'wifi', f"Wi-Fi がなく、{ctx['wifiShort']}ができません。"))
    if k.get('needFax') and not c['fax']:
        v.append(('hard', 'fax', f"ファクスがなく、{ctx['faxShort']}ができません。"))
    if 'budget' in k:
        over = c['price'] - k['budget']
        if over > max(.6, k['budget'] * .3):
            v.append(('hard', 'budget', f"{c['priceLabel']}で、ご予算の {dayen(k['budget'])}を大きく超えます。"))
        elif over > 0:
            v.append(('soft', 'budget', f"{c['priceLabel']}で、ご予算の {dayen(k['budget'])}を少し超えます。"))
    if k.get('needStock') and not c['stock']:
        v.append(('hard', 'stock', f"取り寄せ（{c['arrive']}）になり、{ctx['deadlineShort']}に間に合いません。"))
    return v


GOOD = {
    'color': lambda c, ctx: f"カラーで{ctx['colorShort']}が刷れる",
    'photo': lambda c, ctx: f"写真が{PHOTO[c['photo']]}に刷れて{ctx['photoShort']}に向く",
    'text': lambda c, ctx: f"{'トナー' if c['ink'] == 'toner' else '黒が顔料'}で{ctx['textShort']}でも文字がくっきり",
    'cost': lambda c, ctx: f"モノクロ 1 枚{yen(c['costM'])}で{ctx['costShort']}でも費用を抑えられる",
    'costc': lambda c, ctx: f"カラー 1 枚{yen(c['costC'] or 0)}で{ctx['costcShort']}でも費用を抑えられる",
    'scan': lambda c, ctx: f"コピーとスキャンが付いて{ctx['scanShort']}もできる",
    'adf': lambda c, ctx: f"原稿を {c['adf']} 枚まで続けて読めて{ctx['adfShort']}が速い",
    'adf2': lambda c, ctx: f"原稿の両面を続けて読めて{ctx['adf2Short']}も楽",
    'dup': lambda c, ctx: f"自動の両面で{ctx['dupShort']}も手間がない",
    'a3': lambda c, ctx: f"A3 まで入り{ctx['a3Short']}も刷れる",
    'hag': lambda c, ctx: f"はがきが {c['hag']} 枚入り{ctx['hagShort']}もまとめて刷れる",
    'tray': lambda c, ctx: f"紙が {max(c['front'], c['back'])} 枚入り{ctx['trayShort']}でも足す回数が少ない",
    'front': lambda c, ctx: f"前から紙を入れるので{ctx['frontShort']}に合う",
    'size': lambda c, ctx: f"幅 {c['w']} mm で{ctx['sizeShort']}に収まる",
    'speed': lambda c, ctx: f"1 分に約 {c['speed']:g} 枚で{ctx['speedShort']}でも待たない",
    'wifi': lambda c, ctx: f"Wi-Fi で{ctx['wifiShort']}ができる",
    'fax': lambda c, ctx: f"ファクスが付いて{ctx['faxShort']}もできる",
    'budget': lambda c, ctx: f"{c['priceLabel']}で予算内",
    'stock': lambda c, ctx: '今日お持ち帰りできる',
}
POINT = {
    'color': lambda c, ctx: f"カラーで刷れるので、{ctx['colorShort']}もこの 1 台で済む",
    'photo': lambda c, ctx: f"写真は{color_text(c)}で{PHOTO[c['photo']]}に出るので、{ctx['photoShort']}に向く",
    'text': lambda c, ctx: f"{'粉のトナーで刷る' if c['ink'] == 'toner' else '黒が顔料のインクな'}ので、{ctx['textShort']}でも文字がにじみにくい",
    'cost': lambda c, ctx: f"モノクロ 1 枚{yen(c['costM'])}なので、{ctx['costShort']}でも費用が増えにくい",
    'costc': lambda c, ctx: f"カラー 1 枚{yen(c['costC'] or 0)}なので、{ctx['costcShort']}でも費用が増えにくい",
    'scan': lambda c, ctx: f"コピーとスキャンも付いているので、{ctx['scanShort']}も家で済む",
    'adf': lambda c, ctx: f"原稿を {c['adf']} 枚まで続けて読めるので、{ctx['adfShort']}が短い時間で終わる",
    'adf2': lambda c, ctx: f"原稿の表と裏を続けて読むので、{ctx['adf2Short']}も裏返さずに済む",
    'dup': lambda c, ctx: f"自動で両面に刷れるので、{ctx['dupShort']}も手間がかからない",
    'a3': lambda c, ctx: f"A3 まで刷れるので、{ctx['a3Short']}も家でできる",
    'hag': lambda c, ctx: f"はがきを {c['hag']} 枚まで入れられるので、{ctx['hagShort']}も続けて刷れる",
    'tray': lambda c, ctx: f"紙を {max(c['front'], c['back'])} 枚まで入れておけるので、{ctx['trayShort']}でも足す回数が少ない",
    'front': lambda c, ctx: f"前から紙を入れる形なので、{ctx['frontShort']}に合う",
    'size': lambda c, ctx: f"幅が {c['w']} mm なので、{ctx['sizeShort']}に置ける",
    'speed': lambda c, ctx: f"1 分に約 {c['speed']:g} 枚刷れるので、{ctx['speedShort']}でも待ち時間が短い",
    'wifi': lambda c, ctx: f"Wi-Fi でつながるので、{ctx['wifiShort']}がすぐできる",
    'fax': lambda c, ctx: f"ファクスも 1 台に入っているので、{ctx['faxShort']}もこれで済む",
    'budget': lambda c, ctx: f"{c['priceLabel']}で、ご予算の {dayen(ctx['budget'])}に収まる",
    'stock': lambda c, ctx: '店頭に在庫があり、今日お持ち帰りできる',
}
KEY_LABEL = {'color': 'カラー', 'photo': '写真の仕上がり', 'text': '文字のくっきり', 'cost': 'モノクロの費用', 'costc': 'カラーの費用', 'scan': 'コピー・スキャン', 'adf': '原稿を続けて読む', 'adf2': '原稿の両面',
             'dup': '自動の両面', 'a3': 'A3', 'hag': 'はがき', 'tray': '給紙の枚数', 'front': '給紙の向き', 'size': '置く場所', 'speed': '速さ', 'wifi': 'Wi-Fi', 'fax': 'ファクス', 'budget': '価格', 'stock': '在庫'}
CONS_KEY = {'needColor': 'color', 'minPhoto': 'photo', 'needText': 'text', 'maxCost': 'cost', 'maxCostC': 'costc', 'needScan': 'scan', 'needAdf': 'adf', 'needAdf2': 'adf2', 'needDup': 'dup', 'needA3': 'a3',
            'minHag': 'hag', 'minTray': 'tray', 'needFront': 'front', 'maxW': 'size', 'minSpeed': 'speed', 'needWifi': 'wifi', 'needFax': 'fax', 'budget': 'budget', 'needStock': 'stock'}
FILLER = ['解像度が 5,760 dpi ある', 'インクの粒が 1 ピコリットルと細かい', '声で操作するスピーカーに対応している', '本体の色が 3 色から選べる', 'ノズルの数が 6,656 個ある', '電源の電圧が 240 V まで使える']


def specs(c):
    x = card(c)
    return x['specs'] + x['tags']


def value_of(key, c):
    """比べる表に出す値。 / value shown in the comparison grid"""
    return {
        'color': lambda: color_text(c), 'photo': lambda: PHOTO[c['photo']], 'text': lambda: INK[c['ink']] if c['ink'] != 'dye' else '黒も染料',
        'cost': lambda: yen(c['costM']) if c['costM'] is not None else '要確認', 'costc': lambda: yen(c['costC']) if c['costC'] else 'カラーなし' if c['colors'] == 1 else '要確認',
        'scan': lambda: 'できる' if c['scan'] else '印刷だけ', 'adf': lambda: f"{c['adf']} 枚" if c['adf'] else '1 枚ずつ', 'adf2': lambda: '両面も続けて' if c['adf2'] else '片面ずつ' if c['adf'] else '1 枚ずつ',
        'dup': lambda: {0: '手で裏返す', 1: '普通紙だけ自動', 2: 'はがきも自動'}[c['dup']], 'a3': lambda: 'A3 まで' if c['a3'] else 'A5 まで' if c['form'] == 'photo' else 'A4 まで',
        'hag': lambda: f"{c['hag']} 枚" if c['hag'] else '続けて入らない', 'tray': lambda: tray_text(c), 'front': lambda: tray_text(c), 'size': lambda: f"幅 {c['w']} mm", 'speed': lambda: f"1 分 約 {c['speed']:g} 枚",
        'wifi': lambda: 'あり' if c['wifi'] else 'なし', 'fax': lambda: 'あり' if c['fax'] else 'なし', 'budget': lambda: c['priceLabel'], 'stock': lambda: '在庫あり' if c['stock'] else f"取り寄せ（{c['arrive']}）",
    }[key]()


def conditions_of(keys, k, ctx):
    """お客様の条件（比べる画面の見出しに使う）。 / customer conditions for the comparison grid"""
    def g(name):
        v = ctx[name]
        return v[0] if isinstance(v, list) else v
    name = {'stock': 'deadlineShort'}
    return [dict(key=key, label=KEY_LABEL[key], text=f"予算 {dayen(k['budget'])}まで" if key == 'budget' else g(name.get(key, key + 'Short'))) for key in keys]
