"""カメラの機種 DB（db/camera/products）の検査。形・値の範囲・書き方をそろえる。
Check the camera product DB: shape, value ranges and wording."""
import json
from pathlib import Path

DIR = Path(__file__).resolve().parent.parent / 'db/camera/products'
SENSORS = ['中判', 'フルサイズ', 'APS-C', '4/3 型', '1.4 型', '1 型', '1/1.1 型', '1/1.28 型', '1/1.3 型', '1/1.8 型', '1/1.9 型', '1/2 型', '1/2.3 型', '1/2.8 型', '1/3 型']
FORMS = {'wide', 'mini', '360', 'gimbal'}
SUBJECTS = {'人', '動物', '鳥', '乗り物'}
SCREENS = {'バリアングル', 'チルト', '3 方向チルト', '自分撮りチルト', '4 軸（チルト＋バリアングル）', '固定', '前後 2 画面', 'フリップ', '着脱式', '回転式', 'なし', None}
MOUNTS = {'RF', 'Z', 'E', 'X', 'G', 'L', 'マイクロフォーサーズ', 'M', 'XCD', None}
RANGE = dict(mp=(900, 16000), weightG=(35, 1500), fps=(3, 120), fpsMech=(3, 16), isSteps=(2, 10), videoK=(0, 8), video4kFps=(24, 240), shots=(150, 2300), shotsEvf=(150, 800), waterM=(5, 30), slots=(0, 2), year=(2017, 2027))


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
            if x['type'] not in ('mirrorless', 'compact', 'action'): e.append(f'{w}: 形が不正')
            if x['sensor'] not in SENSORS and not (x['type'] == 'action' and x['sensor'] is None): e.append(f'{w}: センサーの書き方が不正（{x["sensor"]}）')
            if x['screen'] not in SCREENS: e.append(f'{w}: 画面の書き方が不正（{x["screen"]}）')
            if x['mount'] not in MOUNTS: e.append(f'{w}: マウントが不正')
            if (x['type'] == 'mirrorless') != (x['mount'] is not None): e.append(f'{w}: レンズ交換式にはマウント、レンズ一体にはなし')
            if x['type'] == 'compact' and x['lens'] is None or x['type'] == 'mirrorless' and x['lens'] is not None: e.append(f'{w}: コンパクトだけにレンズの値を入れる')
            if x['type'] == 'mirrorless':
                if x['subjects'] is not None and not set(x['subjects']) <= SUBJECTS: e.append(f'{w}: 見つけるもの（subjects）が不正')
                if (x['evfMag'] is not None) != bool(x['evf']): e.append(f'{w}: ファインダーの有無と倍率が合わない')
                for k in x['kits']:
                    if not k['lenses'] or not all(5 < a <= b <= 600 and 60 <= g <= 1500 for a, b, g in k['lenses']): e.append(f"{w}: レンズのセットが不正（{k['name']}）")
            if x['type'] == 'action':
                if x['form'] not in FORMS: e.append(f'{w}: アクションカムの形が不正')
                if x['form'] == 'gimbal' and x['waterM']: e.append(f'{w}: ジンバルに防水の値がある')
                if x['form'] != '360' and not x['lens'] and not x['fov']: e.append(f'{w}: 写せる範囲がない')
                if x['runMin'] is not None and not (30 <= x['runMin'] <= 400 and x['runNote']): e.append(f'{w}: 撮れる時間と条件が不正')
                if x['tempMin'] is not None and not -30 <= x['tempMin'] <= 5: e.append(f'{w}: 使える温度が不正')
            elif 'form' in x: e.append(f'{w}: form はアクションカムだけ')
            if 'niche' in x and not 8 <= len(x['niche']) <= 40: e.append(f'{w}: niche（使い道の決まった機種の説明）の長さが不正')
            if x['grade'] not in (1, 2, 3, 4): e.append(f'{w}: 位置づけ（grade）が不正')
            for k, (a, b) in RANGE.items():
                if x.get(k) is not None and not a <= x[k] <= b: e.append(f'{w}: {k} = {x[k]} が範囲外')
                if k == 'videoK' and x.get(k) == 1: e.append(f'{w}: videoK は 0（動画なし）か 2 以上')
                if x.get(k) is None: unknown[k] = unknown.get(k, 0) + 1
            L = x['lens']
            if L and not (10 <= L['wide'] <= L['tele'] <= 3000): e.append(f'{w}: レンズの長さが不正')
            if L and L.get('zoom') and L['zoom'] > 1 and x['type'] == 'compact' and abs(L['tele'] / L['wide'] - L['zoom']) > .12 * L['zoom']: e.append(f'{w}: 倍率と長さが合わない')
            if not x['sources'] or not all(u.startswith('https://') for u in x['sources']): e.append(f'{w}: 出典がない')
    out.append(f'カメラの機種 DB {n} 機種。分からない値（多い順）：' + '、'.join(f'{k} {v}' for k, v in sorted(unknown.items(), key=lambda a: -a[1])[:6]))
    return e, out


if __name__ == '__main__':
    a, b = check()
    print('\n'.join(b + a))
