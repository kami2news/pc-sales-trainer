"""カメラの機種 DB（db/camera/products）の検査。形・値の範囲・書き方をそろえる。
Check the camera product DB: shape, value ranges and wording."""
import json
from pathlib import Path

DIR = Path(__file__).resolve().parent.parent / 'db/camera/products'
SENSORS = ['中判', 'フルサイズ', 'APS-C', '4/3 型', '1.4 型', '1 型', '1/2.3 型', '1/3 型']
SCREENS = {'バリアングル', 'チルト', '3 方向チルト', '自分撮りチルト', '4 軸（チルト＋バリアングル）', '固定', None}
MOUNTS = {'RF', 'EF', 'Z', 'F', 'E', 'X', 'G', 'L', 'マイクロフォーサーズ', None}
RANGE = dict(mp=(1000, 11000), weightG=(100, 1500), fps=(3, 120), fpsMech=(3, 16), isSteps=(2, 9), videoK=(2, 8), video4kFps=(24, 120), shots=(150, 2300), shotsEvf=(150, 800), waterM=(5, 30), slots=(1, 2), year=(2017, 2027))


def check():
    e, out, ids, n, unknown = [], [], set(), 0, {}
    for p in sorted(DIR.glob('*.json')):
        d = json.loads(p.read_text(encoding='utf-8'))
        for x in d['models']:
            w = f"{p.stem}/{x.get('id')}"
            n += 1
            if x['id'] in ids: e.append(f'{w}: id が重複')
            ids.add(x['id'])
            if 'price' in x: e.append(f'{w}: 価格は入れない')
            if x['type'] not in ('mirrorless', 'dslr', 'compact'): e.append(f'{w}: 形が不正')
            if x['sensor'] not in SENSORS: e.append(f'{w}: センサーの書き方が不正（{x["sensor"]}）')
            if x['screen'] not in SCREENS: e.append(f'{w}: 画面の書き方が不正（{x["screen"]}）')
            if x['mount'] not in MOUNTS: e.append(f'{w}: マウントが不正')
            if (x['type'] == 'compact') != (x['mount'] is None): e.append(f'{w}: レンズ交換式にはマウント、コンパクトにはなし')
            if (x['type'] == 'compact') != (x['lens'] is not None): e.append(f'{w}: コンパクトだけにレンズの値を入れる')
            if x['grade'] not in (1, 2, 3, 4): e.append(f'{w}: 位置づけ（grade）が不正')
            for k, (a, b) in RANGE.items():
                if x.get(k) is not None and not a <= x[k] <= b: e.append(f'{w}: {k} = {x[k]} が範囲外')
                if x.get(k) is None: unknown[k] = unknown.get(k, 0) + 1
            L = x['lens']
            if L and not (10 <= L['wide'] <= L['tele'] <= 3000): e.append(f'{w}: レンズの長さが不正')
            if L and L.get('zoom') and L['zoom'] > 1 and abs(L['tele'] / L['wide'] - L['zoom']) > .12 * L['zoom']: e.append(f'{w}: 倍率と長さが合わない')
            if not x['sources'] or not all(u.startswith('https://') for u in x['sources']): e.append(f'{w}: 出典がない')
    out.append(f'カメラの機種 DB {n} 機種。分からない値（多い順）：' + '、'.join(f'{k} {v}' for k, v in sorted(unknown.items(), key=lambda a: -a[1])[:6]))
    return e, out


if __name__ == '__main__':
    a, b = check()
    print('\n'.join(b + a))
