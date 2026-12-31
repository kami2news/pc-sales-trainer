"""機種 DB（db/products）の検査。tools/check.py から呼ばれる。単体でも動く。

Checks the product DB: references, value ranges, Copilot+ PC consistency, and sources.
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent / 'db' / 'products'
SEASON = re.compile(r'^20\d\d (春|夏|秋|秋冬|冬)$')
DATE = re.compile(r'^20\d\d-\d\d(-\d\d)?$')
MEMORY = {4, 8, 12, 16, 24, 32, 36, 48, 64, 96, 128}
# 量販 7 社（ビックカメラとコジマは同じグループ） / the seven retail chains
POINTS = {'touch', 'mem', 'ssd', 'warr', 'batt', 'bio', 'cam', 'surface', 'color', 'os', 'kb', 'btn', 'svc', 'made'}
STORES = ['ヨドバシカメラ', 'ビックカメラ', 'コジマ', 'ヤマダデンキ', 'エディオン', 'ケーズデンキ', 'ジョーシン', 'ノジマ']
FIELDS = ['partNumber', 'released', 'memoryGB', 'storageGB', 'weightKg', 'batteryVideoHours', 'opticalDrive', 'office', 'copilotPlus']


def load(path):
    return json.loads(path.read_text(encoding='utf-8'))


def check():
    errors, report = [], []
    cpus = {c['name']: c for c in load(ROOT / 'cpus.json')['cpus']}
    ids = set()
    unknown = {f: 0 for f in FIELDS}
    total = originals = linked = 0
    models, codes = {}, {}
    for path in sorted(ROOT.glob('*.json')):
        if path.name == 'cpus.json':
            continue
        d = load(path)
        tag = d.get('maker', path.stem)
        if d.get('maker') != path.stem:
            errors.append(f'{path.name}: maker が名前と違う')
        series = {s['id'] for s in d.get('series', [])}
        for m in d.get('models', []):
            total += 1
            mid = m.get('id', '?')
            where = f'{tag}/{mid}'
            if mid in ids:
                errors.append(f'{where}: id が重複')
            ids.add(mid)
            models[mid] = (tag, m)
            if not m.get('partNumber'):
                errors.append(f'{tag}/{mid}: 型番（partNumber）がない。どの機種にも型番はある')
            if m.get('series') not in series:
                errors.append(f'{where}: series「{m.get("series")}」がない')
            if not SEASON.match(m.get('season', '')):
                errors.append(f'{where}: season の書き方が違う（例：2026 秋冬）')
            if m.get('released') and not DATE.match(m['released']):
                errors.append(f'{where}: released は YYYY-MM-DD')
            c = cpus.get(m.get('cpu'))
            if not c:
                errors.append(f'{where}: CPU「{m.get("cpu")}」が cpus.json にない')
            mem = m.get('memoryGB')
            if mem is not None and mem not in MEMORY:
                errors.append(f'{where}: メモリ {mem} GB が不自然')
            ssd = m.get('storageGB')
            if ssd is not None and not 64 <= ssd <= 8192:
                errors.append(f'{where}: SSD {ssd} GB が不自然')
            inch = (m.get('display') or {}).get('inch')
            form = m.get('form')  # 画面のないデスクトップだけに置く / desktops without a built-in screen
            if form not in (None, 'タワー', 'スリム', '小型'):
                errors.append(f'{where}: form は タワー・スリム・小型 のどれか')
            if form and any((m.get('display') or {}).get(k) is not None for k in ('inch', 'resolution', 'touch')):
                errors.append(f'{where}: 画面のない機種（form あり）は display を null にする')
            if not form and (not inch or not 10 <= inch <= 34):
                errors.append(f'{where}: 画面サイズが不自然')
            if not form and any(k in m for k in ('videoOut', 'kbMouse', 'heightMm')):
                errors.append(f'{where}: videoOut・kbMouse・heightMm は画面のない機種（form あり）だけに置く')
            w = m.get('weightKg')
            if w is not None and not 0.3 <= w <= (30 if form else 15):
                errors.append(f'{where}: 重さ {w} kg が不自然')
            b = m.get('batteryVideoHours')
            if b is not None and not 1 <= b <= 40:
                errors.append(f'{where}: 電池 {b} 時間が不自然')
            # Copilot+ PC の食い違い / Copilot+ PC consistency
            cp = m.get('copilotPlus')
            if cp is True and c and c.get('copilotCapable') is False:
                errors.append(f'{where}: Copilot+ PC なのに CPU が要件を満たさない')
            if cp is True and mem is not None and mem < 16:
                errors.append(f'{where}: Copilot+ PC なのにメモリが 16 GB 未満')
            # 価格は載せない / prices are never stored
            if 'price' in m:
                errors.append(f'{where}: 価格は入れない（price の欄を消す）')
            pr = m.get('ports') or {}
            for k in ('usbC', 'usbA'):
                if k in pr and pr[k] is not None and not (isinstance(pr[k], int) and 0 <= pr[k] <= (14 if form else 6)):
                    errors.append(f'{where}: 端子 {k} の数が不自然')
            if pr.get('card') not in (None, 'SD', 'microSD'):
                errors.append(f'{where}: カードスロットは SD か microSD')
            t = m.get('thicknessMm')
            if t is not None and not 5 <= t <= 60:
                errors.append(f'{where}: 厚さ {t} mm が不自然')
            if m.get('surface') not in (None, '光沢', '非光沢'):
                errors.append(f'{where}: 画面の表面は 光沢 か 非光沢')
            # 比べる表で使う項目の範囲 / ranges for the comparison fields
            for k, lo, hi in (('refreshHz', 50, 600), ('memorySlots', 1, 4), ('memoryFreeSlots', 0, 4), ('batteryIdleHours', 2, 80), ('widthMm', 80 if form else 200, 700), ('depthMm', 100 if form else 130, 600 if form else 420), ('heightMm', 30, 600), ('wiredLanGbps', 0, 10)):
                v = m.get(k)
                if v is not None and not lo <= v <= hi:
                    errors.append(f'{where}: {k} {v} が不自然')
            if m.get('memoryMaxGB') and mem and m['memoryMaxGB'] < mem:
                errors.append(f'{where}: 最大メモリがいまのメモリより少ない')
            if m.get('panel') not in (None, 'IPS 液晶', '有機 EL'):
                errors.append(f'{where}: panel は IPS 液晶 か 有機 EL')
            if m.get('opticalType') not in (None, 'DVD', 'ブルーレイ') or (m.get('opticalType') and m.get('opticalDrive') is not True):
                errors.append(f'{where}: opticalType は光学ドライブがあるときだけ DVD か ブルーレイ')
            if m.get('usb4') not in (None, 'USB4', 'Thunderbolt 4', 'Thunderbolt 5'):
                errors.append(f'{where}: usb4 の書き方が違う')
            # Windows 以外と SSD 以外は決まった書き方で / non-Windows and non-SSD values
            if m.get('os') not in (None, 'macOS', 'ChromeOS'):
                errors.append(f'{where}: os は macOS か ChromeOS（Windows なら置かない）')
            if m.get('storageType') not in (None, 'UFS', 'eMMC'):
                errors.append(f'{where}: storageType は UFS か eMMC（SSD なら置かない）')
            # 量販店オリジナル / retailer-exclusive models
            o = m.get('original')
            if o is not None:
                if not isinstance(o, dict) or o.get('store') not in STORES:
                    errors.append(f'{where}: original.store は {"・".join(STORES)} のどれか')
                elif not isinstance(o.get('confirmed', True), bool):
                    errors.append(f'{where}: original.confirmed は true か false')
                elif not o.get('label'):
                    errors.append(f'{where}: original.label（店の呼び方）がない')
                elif o.get('diff') is None and not any('違い' in n for n in m.get('notes', [])):
                    errors.append(f'{where}: 通常モデルとの違いが分からないなら notes に書く')
                if not set(o.get('points', [])) <= POINTS:
                    errors.append(f'{where}: original.points に知らない項目がある')
                originals += 1
                if 'baseId' in o:
                    linked += 1
                    if not isinstance(o.get('baseExact'), bool):
                        errors.append(f'{where}: original.baseExact は true（元モデル）か false（近い通常モデル）')
                    if not o.get('baseWhy'):
                        errors.append(f'{where}: original.baseWhy（元モデルと判断した根拠）がない')
                else:
                    errors.append(f'{where}: 店オリジナルに元モデル（original.baseId）がない')
            # 買い場の表記（FMV + 品名など）。1 つの表記が 2 機種を指さないこと / shelf codes must point to one model
            for code in m.get('codes', []):
                if not re.match(r'^[A-Z0-9-]{5,20}$', code):
                    errors.append(f'{where}: codes の書き方が違う（{code}）')
                if code in codes:
                    errors.append(f'{where}: codes「{code}」が {codes[code]} と重複')
                codes[code] = mid
            if not m.get('sources') or not all(str(s).startswith('https://') for s in m['sources']):
                errors.append(f'{where}: 出典（https）がない')
            for f in FIELDS:
                if m.get(f) is None:
                    unknown[f] += 1
    # 比較用の元モデル（量販店の扱いなし）は、店オリジナルから指されているときだけ持つ / comparison-only base models
    based = {(m.get('original') or {}).get('baseId') for _, m in models.values()}
    for mid, (tag, m) in models.items():
        if 'refOnly' in m and (m['refOnly'] is not True or m.get('original') or mid not in based):
            errors.append(f'{tag}/{mid}: refOnly は、店オリジナルの元モデルにだけ true で置く')
    # 元モデルへの紐づけ / links from a retailer model to its base model
    for mid, (tag, m) in models.items():
        b = (m.get('original') or {}).get('baseId')
        if b is None:
            continue
        if b not in models:
            errors.append(f'{tag}/{mid}: 元モデル「{b}」が DB にない')
        elif models[b][0] != tag:
            errors.append(f'{tag}/{mid}: 元モデル「{b}」のメーカーが違う')
        elif models[b][1].get('original'):
            errors.append(f'{tag}/{mid}: 元モデル「{b}」が店オリジナルになっている（通常モデルを指す）')
    # 練習用の棚：形と主な仕様が、機種 DB に実在する構成か。価格と型番の組み合わせは持たない / shelf specs must exist in the DB
    shelf = json.loads((ROOT.parent / 'common/shelf.json').read_text(encoding='utf-8'))['machines']
    real = {}
    for tag, m in models.values():
        real.setdefault((tag, m['display'].get('inch'), m['cpu'], m['memoryGB'], m['storageGB'], m['weightKg'], m.get('gpu') or None), []).append(m)
    for x in shelf:
        if x['kind'] == 'desktop':
            continue
        hits = real.get((x['mk'].lower(), x['size'], x['cpuName'], x['mem'], x['ssd'], x['weight'], x.get('gpu')), [])
        if not any(bool(m['opticalDrive']) == x['disc'] and bool(m['display'].get('touch')) == x['touch'] and bool(m['copilotPlus']) == x['copilot'] and
                   x['battery'] in (None, m['batteryVideoHours']) for m in hits):
            errors.append(f'shelf/{x["id"]}: 機種 DB に同じ構成がない（{x["name"]}・{x["cpuName"]}・{x["mem"]} GB・{x["ssd"]} GB・{x["weight"]} kg）')
    for k in ('id', 'name'):
        if len({x[k] for x in shelf}) != len(shelf):
            errors.append(f'shelf: {k} が重複している')
    report.append(f'練習用の棚 {len(shelf)} 台（{len({x["mk"] for x in shelf})} メーカー）、形と仕様は機種 DB と一致')
    report.append(f'機種 {total} 件（うち比較用の元モデル {sum(m.get('refOnly') is True for _, m in models.values())} 件・量販店オリジナル {originals} 件・元モデルと紐づけ {linked} 件、CPU {len(cpus)} 種）。未確認の項目：' +
                  '、'.join(f'{k} {v}' for k, v in unknown.items() if v))
    return errors, report


if __name__ == '__main__':
    errs, rep = check()
    print('\n'.join(rep))
    if errs:
        print('問題:\n  ' + '\n  '.join(errs))
        sys.exit(1)
    print('機種 DB の検査に合格しました。')
