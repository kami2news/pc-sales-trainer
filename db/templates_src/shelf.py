"""買い場の棚：機種の提案で使う、メーカー名つきの練習用の機種。db/common/shelf.json を作る。
The practice shelf: maker-level machines used in the proposal step. Writes db/common/shelf.json.

- 名前はメーカー・画面の大きさ・形まで（型番は出さない）
- 形・CPU・GPU・メモリ・SSD・重さは、機種 DB（db/products）に実在する構成。合わないと tools/check.py が止める
- 価格・在庫・Windows の種類・Office の有無は練習用。実際の値札ではない
- タワー型は機種 DB にないので、構成も練習用
"""
import json
from pathlib import Path
DB = Path(__file__).resolve().parent.parent
CPUS = {c['name']: c for c in json.loads((DB / 'products/cpus.json').read_text(encoding='utf-8'))['cpus']}
GEN = {'Core Ultra シリーズ3': 'シリーズ3', 'Core シリーズ3': 'シリーズ3'}
GPU_RANK = {'GeForce RTX 5050': 1, 'GeForce RTX 5060': 2, 'GeForce RTX 5070': 4}
L = []


def M(id, mk, size, type_, cpu, mem, ssd, weight, price, office='none', battery=None, **kw):
    """1 台。price は万円（練習用）。 / one machine; price in units of 10,000 yen, practice only"""
    c = CPUS.get(cpu, {})
    gen = GEN.get(c.get('family'))
    d = dict(id=id, mk=mk, name=f"{mk} {'' if not size else f'{size:g} 型'}{' ' if type_[0].isascii() and size else ''}{type_}", short=f"{mk} {f'{size:g} 型' if size else 'タワー型'}",
             cpuName=cpu, cpu=f'{cpu}（{gen}）' if gen else cpu, tier=c.get('tier', 3), maker={'Intel': 'intel', 'AMD': 'amd', 'Qualcomm': 'qualcomm'}[c.get('vendor', 'Intel')],
             mem=mem, ssd=ssd, price=price, priceLabel=f'{int(price)} 万円台', size=size, weight=weight, office=office, battery=battery,
             kind=kw.pop('kind', 'note'), disc=False, touch=False, copilot=False, pro=False, stock=True)
    if c.get('arch', 'x86').lower() == 'arm':
        d['arch'] = 'arm'
    g = kw.pop('gpu', None)
    if g:
        d.update(gpu=g, gpuName=g + (' Laptop GPU' if d['kind'] == 'note' else ''), gpuRank=kw.pop('rank', GPU_RANK.get(g, 3)))
    d.update(kw)
    L.append(d)


# ---- FMV
M('fmv-14m', 'FMV', 14, 'モバイル', 'Ryzen AI 5 430', 16, 512, .876, 21.8, 'hb', 17.5, copilot=True, stock=False, arrive='3 日')
M('fmv-14h', 'FMV', 14, '軽量モバイル', 'Ryzen AI 7 445', 16, 512, .869, 24.8, 'hb', 17.5, copilot=True)
M('fmv-133', 'FMV', 13.3, 'タッチ対応モバイル', 'Ryzen AI 7 445', 16, 512, 1.111, 22.8, 'hb', 18.6, touch=True, copilot=True)
M('fmv-156', 'FMV', 15.6, 'スタンダード', 'Ryzen 7 5825U', 16, 512, 1.7, 18.8, 'hb', 6.2, disc=True)
M('fmv-156e', 'FMV', 15.6, 'エントリー', 'Ryzen 7 5700U', 8, 256, 1.7, 13.8, 'hb', 7.4, disc=True)
M('fmv-16', 'FMV', 16, 'スタンダード', 'Ryzen 7 7735U', 16, 512, 1.9, 20.8, 'hb', 6, disc=True)
M('fmv-16h', 'FMV', 16, 'ハイグレード', 'Ryzen AI 7 445', 16, 512, 1.9, 24.8, 'hb', 6.7, disc=True, copilot=True)
M('fmv-238', 'FMV', 23.8, '一体型', 'Ryzen 7 250', 16, 512, 6.2, 23.8, 'hb', kind='aio', disc=True)
# ---- NEC
M('nec-133', 'NEC', 13.3, 'モバイル', 'Core Ultra 5 322', 16, 512, 1.088, 22.8, 'hb', 22.9, touch=True, copilot=True)
M('nec-133e', 'NEC', 13.3, 'スタンダード', 'Ryzen 5 7535HS', 16, 512, 1.175, 15.8, 'hb', 11)
M('nec-14', 'NEC', 14, 'ハイグレード', 'Core Ultra 7 355', 32, 512, 1.021, 29.8, 'hb', 30.1, touch=True, copilot=True, stock=False, arrive='1 週間')
M('nec-153', 'NEC', 15.3, 'スタンダード', 'Snapdragon X X1-26-100', 16, 256, 1.6, 15.8, 'hb', 11.8, copilot=True)
M('nec-156e', 'NEC', 15.6, 'エントリー', 'Core i3-1315U', 16, 256, 2.1, 13.8, 'hb', 3.4)
M('nec-16', 'NEC', 16, 'スタンダード', 'Core i5-1335U', 16, 512, 2.2, 19.8, 'hb', 3.6, disc=True)
M('nec-16h', 'NEC', 16, 'ハイグレード', 'Ryzen 7 7735U', 32, 1024, 2.2, 25.8, 'hb', 4.1, disc=True, stock=False, arrive='3 日')
M('nec-238', 'NEC', 23.8, '一体型', 'Core i5-1335U', 16, 512, 9.6, 22.8, 'hb', kind='aio', disc=True)
M('nec-27', 'NEC', 27, '一体型', 'Core i7-1355U', 16, 512, 11, 28.8, 'hb', kind='aio', disc=True, stock=False, arrive='1 週間')
# ---- dynabook
M('dyn-133', 'dynabook', 13.3, 'モバイル', 'Core Ultra 5 322', 16, 512, .899, 23.8, 'hb', 17, copilot=True, pro=True)
M('dyn-14', 'dynabook', 14, 'スタンダード', 'Core 5 320', 16, 512, 1.199, 16.8, 'hb', 12)
M('dyn-14h', 'dynabook', 14, 'ハイグレード', 'Core Ultra 7 355', 32, 512, .999, 29.8, 'hb', 15.5, copilot=True)
M('dyn-156', 'dynabook', 15.6, 'スタンダード', 'Core i5-1334U', 16, 256, 1.77, 15.8, 'hb', 4, pro=True)
M('dyn-156e', 'dynabook', 15.6, 'エントリー', 'Core i3-1305U', 16, 256, 1.77, 12.8, 'hb', 4)
M('dyn-16', 'dynabook', 16, 'スタンダード', 'Core 5 120U', 16, 512, 1.99, 19.8, 'hb', 5, disc=True)
M('dyn-16h', 'dynabook', 16, 'ハイグレード', 'Core 7 150U', 32, 1024, 1.99, 25.8, 'hb', 5, disc=True)
M('dyn-16u', 'dynabook', 16, 'スリム', 'Core Ultra 5 322', 16, 512, 1.79, 21.8, 'hb', 12, copilot=True)
# ---- Lenovo
M('len-14', 'Lenovo', 14, 'スタンダード', 'Ryzen AI 5 330', 16, 512, 1.47, 14.8, 'hb', 10.9, copilot=True)
M('len-14m', 'Lenovo', 14, 'モバイル', 'Core Ultra 5 322', 16, 512, 1.14, 18.8, 'hb', 14.5, copilot=True, pro=True)
M('len-14h', 'Lenovo', 14, 'ハイスペック', 'Ryzen AI 7 445', 16, 512, 1.38, 17.8, 'none', 11.4, copilot=True)
M('len-14t', 'Lenovo', 14, '長時間モバイル', 'Core Ultra 5 322', 16, 512, 1.43, 20.8, 'hb', 23.3, copilot=True)
M('len-153', 'Lenovo', 15.3, 'スタンダード', 'Ryzen AI 5 330', 16, 512, 1.55, 13.8, 'home', None, copilot=True)
M('len-153h', 'Lenovo', 15.3, 'ハイスペック', 'Ryzen AI 7 445', 16, 512, 1.55, 18.8, 'none', None, copilot=True)
M('len-16', 'Lenovo', 16, 'スタンダード', 'Core 5 320', 16, 512, 1.68, 17.8, 'hb', 8.5, pro=True)
M('len-16e', 'Lenovo', 16, 'エントリー', 'Core 3 304', 8, 256, 1.68, 9.8, 'home')
M('len-g', 'Lenovo', 15.1, 'ゲーミングノート', 'Core i9-14900HX', 32, 1024, 1.9, 33.8, 'none', 5, gpu='GeForce RTX 5070')
# ---- Dell
M('dell-134', 'Dell', 13.4, 'モバイル', 'Core Ultra 7 355', 32, 1024, 1.0, 25.8, 'none', None, touch=True, copilot=True, stock=False, arrive='1 週間')
M('dell-134e', 'Dell', 13.4, 'ライト', 'Core 5 320', 8, 512, 1.0, 14.8, 'none', None, touch=True)
M('dell-14', 'Dell', 14, 'スタンダード', 'Core 5 320', 16, 512, 1.15, 16.8, 'home')
M('dell-14t', 'Dell', 14, 'タッチ対応ノート', 'Ryzen AI 5 430', 16, 512, 1.51, 15.8, 'home', None, touch=True, copilot=True)
M('dell-14h', 'Dell', 14, 'ハイスペック', 'Ryzen AI 7 445', 32, 1024, 1.51, 22.8, 'none', None, touch=True, copilot=True)
M('dell-14x', 'Dell', 14, 'クリエイターノート', 'Core Ultra X7 358H', 32, 512, 1.36, 25.8, 'none', None, copilot=True)
M('dell-14b', 'Dell', 14, 'ビジネスノート', 'Ryzen AI 5 PRO 340', 16, 512, 1.37, 17.8, 'hb', None, copilot=True, pro=True, stock=False, arrive='1 週間')
M('dell-156', 'Dell', 15.6, 'スタンダード', 'Core i5-1334U', 16, 512, 1.62, 14.8, 'hb')
M('dell-156h', 'Dell', 15.6, 'ハイスペック', 'Core Ultra 7 255H', 16, 512, 1.66, 18.8, 'none')
M('dell-16', 'Dell', 16, 'スタンダード', 'Core 5 120U', 16, 512, 1.98, 11.8, 'none')
M('dell-14p', 'Dell', 14, 'Copilot+ PC', 'Ryzen AI 5 340', 16, 512, 1.52, 11.8, 'none', None, copilot=True)
M('dell-238', 'Dell', 23.8, '一体型', 'Core i5-1334U', 16, 512, 5.28, 17.8, 'home', kind='aio')
M('dell-g', 'Dell', 15.3, 'ゲーミングノート', 'Ryzen 7 260', 16, 512, 2.25, 21.8, 'none', None, gpu='GeForce RTX 5050')
# ---- HP
M('hp-14', 'HP', 14, 'スタンダード', 'Core 5 320', 16, 512, 1.4, 14.8, 'home')
M('hp-14c', 'HP', 14, 'Copilot+ PC', 'Core Ultra 5 322', 16, 512, 1.4, 18.8, 'none', None, copilot=True)
M('hp-16', 'HP', 16, 'スタンダード', 'Core 5 315', 16, 512, 1.64, 15.8, 'hb', None, pro=True)
M('hp-16t', 'HP', 16, 'タッチ対応ノート', 'Ryzen 7 8840U', 16, 512, 1.79, 16.8, 'home', 12.5, touch=True)
# ---- ASUS
M('asus-14e', 'ASUS', 14, 'エントリー', 'Ryzen 3 30', 8, 512, 1.38, 8.8, 'none')
M('asus-14m', 'ASUS', 14, 'モバイル', 'Ryzen AI 5 430', 16, 512, 1.28, 17.8, 'none', None, touch=True, copilot=True)
M('asus-14s', 'ASUS', 14, '軽量モバイル', 'Snapdragon X X1-26-100', 16, 256, 1.1, 14.8, 'none', None, copilot=True)
M('asus-14l', 'ASUS', 14, '長時間モバイル', 'Ryzen AI 5 330', 16, 512, 1.3, 19.8, 'hb', 33, touch=True, copilot=True)
M('asus-14h', 'ASUS', 14, 'ハイスペック', 'Ryzen AI 7 445', 16, 1024, 1.28, 21.8, 'none', None, touch=True, copilot=True)
M('asus-156e', 'ASUS', 15.6, 'エントリー', 'Core 3 304', 8, 512, 1.7, 8.8, 'none', 8)
M('asus-156', 'ASUS', 15.6, 'スタンダード', 'Core 5 315', 16, 512, 1.7, 10.8, 'none', 8)
M('asus-16', 'ASUS', 16, 'スタンダード', 'Ryzen AI 5 330', 16, 512, 1.88, 13.8, 'hb', 6.2, copilot=True)
M('asus-16u', 'ASUS', 16, 'Copilot+ PC', 'Core Ultra 5 325', 16, 512, 1.88, 19.8, 'home', 15.7, copilot=True)
M('asus-g14', 'ASUS', 14, 'ゲーミングノート', 'Ryzen AI 9 465', 32, 1024, 1.46, 34.8, 'none', 11.6, gpu='GeForce RTX 5060', copilot=True)
M('asus-g16', 'ASUS', 16, 'ゲーミングノート', 'Ryzen 7 260', 32, 1024, 2.2, 28.8, 'none', None, gpu='GeForce RTX 5060')
M('asus-14k', 'ASUS', 14, 'ライト', 'Snapdragon X X1-26-101', 16, 256, 1.28, 10.8, 'none', None, copilot=True)
M('asus-14p', 'ASUS', 14, 'プレミアム', 'Core Ultra 9 386H', 32, 1024, 1.2, 26.8, 'none', None, touch=True, copilot=True)
# ---- Acer・MSI・GIGABYTE
M('acer-14', 'Acer', 14, 'モバイル', 'Core Ultra 5 322', 16, 512, 1.22, 17.8, 'none', None, copilot=True)
M('acer-14h', 'Acer', 14, 'ハイスペック', 'Core Ultra 7 355', 16, 1024, 1.22, 23.8, 'none', None, copilot=True)
M('acer-g16', 'Acer', 16, 'ゲーミングノート', 'Core 7 240H', 32, 1024, 2.1, 27.8, 'none', None, gpu='GeForce RTX 5060')
M('acer-g15', 'Acer', 15.6, 'ゲーミングノート', 'Core 7 240H', 16, 1024, 2.16, 23.8, 'none', None, gpu='GeForce RTX 4050', rank=1)
M('msi-16', 'MSI', 16, 'ハイスペック', 'Core Ultra 7 355', 16, 1024, 1.75, 23.8, 'none', 10, copilot=True)
M('msi-g15', 'MSI', 15.6, 'ゲーミングノート', 'Core i7-13620H', 16, 512, 1.98, 23.8, 'none', 5, gpu='GeForce RTX 5060')
M('msi-g17', 'MSI', 17.3, 'ゲーミングノート', 'Core i7-13620H', 16, 1024, 2.6, 29.8, 'none', 5, gpu='GeForce RTX 5070')
M('msi-c16', 'MSI', 16, 'クリエイターノート', 'Core Ultra 9 386H', 32, 1024, 1.99, 31.8, 'none', 10, gpu='GeForce RTX 5060', copilot=True)
M('msi-g16', 'MSI', 16, 'ゲーミングノート', 'Core Ultra 7 251HX', 32, 1024, 2.3, 34.8, 'none', 9, gpu='GeForce RTX 5070')
M('giga-g16', 'GIGABYTE', 16, 'ゲーミングノート', 'Ryzen 7 260', 16, 512, 2.2, 20.8, 'none', None, gpu='GeForce RTX 5050')
M('giga-g16h', 'GIGABYTE', 16, 'ハイエンドゲーミング', 'Core Ultra 9 185H', 16, 1024, 2.2, 29.8, 'none', None, gpu='GeForce RTX 5070')
M('giga-c16', 'GIGABYTE', 16, 'クリエイターノート', 'Ryzen AI 9 465', 32, 1024, 1.9, 31.8, 'none', None, gpu='GeForce RTX 5070', copilot=True)
# ---- Microsoft・VAIO
M('ms-13', 'Microsoft', 13, '2 in 1', 'Snapdragon X2 Plus', 16, 512, .895, 24.8, 'hb', None, touch=True, copilot=True)
M('ms-12', 'Microsoft', 12, '2 in 1', 'Snapdragon X Plus', 8, 256, .686, 15.8, 'hb', None, touch=True)
M('vaio-133', 'VAIO', 13.3, 'モバイル', 'Core 5 320', 16, 512, .976, 21.8, 'hb', 14.5, pro=True)
M('vaio-14', 'VAIO', 14, 'モバイル', 'Core Ultra 5 325', 16, 512, .967, 26.8, 'hb', 15, copilot=True, pro=True)
M('vaio-16', 'VAIO', 16, 'スタンダード', 'Core 5 320', 16, 512, 1.57, 19.8, 'hb', 9.5, pro=True)
# ---- タワー型（練習用の構成） / towers, not in the product DB
T = lambda id, mk, cpu, mem, ssd, price, gpu, rank: M(id, mk, 0, 'タワー型ゲーミング PC', cpu, mem, ssd, None, price, kind='desktop', gpu=gpu, rank=rank)
T('len-t', 'Lenovo', 'Core Ultra 7 265F', 16, 1000, 21.8, 'GeForce RTX 5060', 3)
T('hp-t', 'HP', 'Core Ultra 7 265F', 32, 1000, 27.8, 'GeForce RTX 5060 Ti', 3.5)
T('msi-t', 'MSI', 'Core Ultra 7 265KF', 32, 2000, 33.8, 'GeForce RTX 5070 Ti', 5)

if __name__ == '__main__':
    out = dict(note='機種の提案で使う練習用の棚。形と主な仕様は機種 DB に実在する構成。価格・在庫・Windows の種類・Office は練習用で、実際の値札ではない。', machines=L)
    (DB / 'common/shelf.json').write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print(f'common/shelf.json：{len(L)} 台')
