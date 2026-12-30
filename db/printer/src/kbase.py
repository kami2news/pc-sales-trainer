"""知識カードを書くための部品。 / Helpers for authoring knowledge cards"""
import json
from pathlib import Path

DB = Path(__file__).resolve().parents[1] / 'products'
MODELS = [dict(x, mk=json.loads(p.read_text(encoding='utf-8'))['makerName']) for p in sorted(DB.glob('*.json')) for x in json.loads(p.read_text(encoding='utf-8'))['models']]
S = lambda h, p=None, *li: dict(h=h, **({'p': p} if p else {}), **({'list': list(li)} if li else {}))
T = lambda h, head, *rows, p=None: dict(h=h, **({'p': p} if p else {}), table=dict(head=head.split('｜'), rows=[r.split('｜') if isinstance(r, str) else r for r in rows]))
Q = lambda q, a: dict(q=q, a=a)


def K(id, cat, title, summary, points, sections, talk, faq, cautions, check, related, minutes=5, sources=()):
    """check は (問題, 正解, 違う答え×3, 解説)。画面で並べ替えるので、正解はいつも先頭に書く"""
    d = dict(id=id, category=cat, title=title, summary=summary, points=points, sections=sections, customerTalk=talk, faq=faq, cautions=cautions,
             check=[dict(id=f'{id}-c{n}', q=c[0], choices=list(c[1:5]), answer=0, explanation=c[5]) for n, c in enumerate(check, 1)], related=related, minutes=minutes)
    if sources:
        d['sources'] = list(sources)
    return d


SUP = {'cart': 'カートリッジ', 'big': '大容量カートリッジ', 'tank': 'タンク', 'toner': 'トナー'}
INK = {'dye': '染料', 'pig': '顔料', 'hyb': '黒は顔料', 'toner': '粉'}


def short(x):
    n = x['name']
    for w in ('カラリオ ', 'エコタンク ', 'PIXUS ', 'Satera ', 'プリビオ ', 'ビジネス ', 'モバイル ', 'プロセレクション ', 'imagePROGRAF ', 'COREFIDO EX ', 'COREFIDO2 ', 'COREFIDO ', 'RICOH ', 'Pantum '):
        n = n.replace(w, '')
    return n


def biz(makers, pick=None):
    """仕事向けの表。費用ではなく、速さ・紙・重さ・つなぎ方を並べる / speed, paper, weight and connection for office models"""
    out = []
    for x in MODELS:
        if x['mk'] not in makers or (pick and not pick(x)):
            continue
        tray = f"{x['trayFront']} 枚" if x['trayFront'] else '—'
        out.append([short(x), f"{x['speedMono']} 枚", tray, f"{x['weightKg']:g} kg", 'あり' if x['wifi'] else 'なし' if x['lan'] else 'USB だけ'])
    return out


BIZHEAD = '機種｜1 分の速さ｜前の給紙｜重さ｜Wi-Fi'


def rows(maker, pick=None):
    """機種 DB から、メーカー別の表を作る。 / per-maker tables straight from the product DB"""
    out = []
    for x in MODELS:
        if x['mk'] != maker or (pick and not pick(x)):
            continue
        n = short(x)
        c = '—' if x['costMono'] is None and x['costColor'] is None else f"{x['costMono'] if x['costMono'] is not None else '—'}・{x['costColor'] if x['costColor'] is not None else 'なし' if x['mono'] else '—'}"
        extra = '・'.join(t for t, on in (('旧型', x['next']), ('予約だけ', x['preorder']), (x['maxPaper'][:2], not x['maxPaper'].startswith(('A4', 'A5'))), ('続けて読む', x['adf']), ('ファクス', x['fax']), ('子機', x['phone']), ('印刷だけ', x['form'] == 'single'), ('持ち運び', x['form'] == 'mobile'), ('小型', x['form'] == 'photo')) if on)
        out.append([n, SUP[x['supply']], f"{x['colors']} 色（{INK[x['inkKind']]}）", c, extra or '—'])
    return out


HEAD = '機種｜インクの形｜色｜1 枚の費用（黒・カラー、円）｜特徴'
