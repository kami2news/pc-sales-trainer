"""プリンターの機種 DB（db/printer/products）と練習用の棚の検査。形・値の範囲・書き方をそろえる。
Check the printer product DB and the practice shelf."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent / 'db/printer'
FORMS, SUPPLY, INK = {'mfp', 'single', 'mobile', 'photo'}, {'cart', 'big', 'tank', 'toner'}, {'dye', 'pig', 'hyb', 'toner'}
PAPER = {'A5', 'A4', 'A3', 'A3 ノビ', 'A2 ノビ'}
SHOPS = {'ヨドバシ', 'コジマ', 'ビック', 'ヤマダ', 'ノジマ', 'エディオン', 'ケーズ', 'ジョーシン', '直販'}
RANGE = dict(speedMono=(4, 75), speedColor=(3, 60), costMono=(.2, 15), costColor=(.5, 35), costPhoto=(5, 46), hagaki=(5, 100), adf=(0, 100), lcd=(1, 12), weightKg=(1.5, 58), year=(2013, 2027))


def check():
    e, out, ids, n, unknown, M, nexts = [], [], set(), 0, {}, {}, []
    for p in sorted((ROOT / 'products').glob('*.json')):
        for x in json.loads(p.read_text(encoding='utf-8'))['models']:
            w = f"{p.stem}/{x.get('id')}"
            n += 1
            M[x['id']] = x
            if x['id'] in ids: e.append(f'{w}: id が重複')
            ids.add(x['id'])
            if 'price' in x: e.append(f'{w}: 価格は入れない')
            if x['form'] not in FORMS or x['supply'] not in SUPPLY or x['inkKind'] not in INK: e.append(f'{w}: 形・インクの書き方が不正')
            if (x['type'] == 'laser') != (x['supply'] == 'toner') or (x['supply'] == 'toner') != (x['inkKind'] == 'toner'): e.append(f'{w}: レーザーとトナーが合わない')
            if x['mono'] != (x['colors'] == 1) or x['colors'] not in range(1, 13): e.append(f'{w}: 色の数が不正')
            if x['mono'] and (x['speedColor'] or x['costColor'] or x['costPhoto']): e.append(f'{w}: モノクロの機種にカラーの値がある')
            if x['maxPaper'] not in PAPER: e.append(f'{w}: 紙の大きさが不正')
            if x['costMono'] and x['costColor'] and x['costMono'] > x['costColor']: e.append(f'{w}: モノクロの費用がカラーより高い')
            if x['adfDuplex'] and not x['adf'] or x['adf'] and x['form'] == 'single': e.append(f'{w}: 原稿を続けて読む値が不正')
            if x['duplexHagaki'] and not x['duplex']: e.append(f'{w}: 両面の値が不正')
            if x['phone'] and not x['fax']: e.append(f'{w}: 電話があるのにファクスがない')
            if not all(v is None or 80 <= v <= 810 for v in x['sizeMm']) and x['form'] != 'mobile': e.append(f'{w}: 大きさが範囲外')
            for k, (a, b) in RANGE.items():
                if x.get(k) is not None and not a <= x[k] <= b and not (k == 'adf' and x[k] == 0): e.append(f'{w}: {k} = {x[k]} が範囲外')
                if x.get(k) is None and not (x['mono'] and k in ('speedColor', 'costColor', 'costPhoto')): unknown[k] = unknown.get(k, 0) + 1
            # 売っている店と後継。1 店も扱っていない機種は入れない / keep only models that some shop still sells
            if not x['shops'] or set(x['shops']) - SHOPS: e.append(f'{w}: 売っている店が不正')
            # 仕事向けは、ヨドバシで扱うものだけ（2026-12-31 本人の指定） / business models follow Yodobashi's range
            if (x['type'] == 'laser' or x['weightKg'] and x['weightKg'] > 12) and 'ヨドバシ' not in x['shops']: e.append(f'{w}: 仕事向けなのに、ヨドバシの扱いがない')
            if x['next']: nexts.append((w, x['next'], x['released']))
            if x['scanA3'] and not (x['form'] == 'mfp' and x['maxPaper'].startswith('A3')): e.append(f'{w}: A3 の読み取りが不正')
            if not x['sources'] or not all(u.startswith('https://') for u in x['sources']): e.append(f'{w}: 出典がない')
    for w, t, d in nexts:
        y = next((x for x in M.values() if x['name'].split(' ', 1)[-1] == t or x['name'] == t), None)
        if not y or y['next'] or not (d or '') < (y['released'] or ''): e.append(f'{w}: 後継の機種が不正（{t}）')
    # 練習用の棚の仕様は、機種 DB に実在する構成と同じこと / shelf specs must match a real model
    S = json.loads((ROOT / 'common/shelf.json').read_text(encoding='utf-8'))['machines']
    PAIR = dict(form='form', supply='supply', ink='inkKind', colors='colors', costM='costMono', costC='costColor', hag='hagaki', adf='adf', adf2='adfDuplex', fax='fax', phone='phone', wifi='wifi', disc='disc', kg='weightKg')
    for x in S:
        r = M.get(x['model'])
        if not r: e.append(f"shelf/{x['id']}: 機種 DB にない（{x['model']}）"); continue
        bad = [a for a, b in PAIR.items() if x[a] != r[b]]
        if bad or x['w'] != round(r['sizeMm'][0]) or x['a3'] != r['maxPaper'].startswith('A3'): e.append(f"shelf/{x['id']}: 機種 DB と値が違う（{bad}）")
    for k in ('id', 'name', 'short'):
        if len({x[k] for x in S}) != len(S): e.append(f'shelf: {k} が重複している')
    out.append(f'プリンターの機種 DB {n} 機種。分からない値（多い順）：' + '、'.join(f'{k} {v}' for k, v in sorted(unknown.items(), key=lambda a: -a[1])[:6]))
    out.append(f'練習用の棚 {len(S)} 台、仕様は機種 DB と一致')
    return e, out


if __name__ == '__main__':
    a, b = check()
    print('\n'.join(b + a))
