"""db/products/README.md の「いま入っている機種」の表を、機種 DB から作り直す。

Rebuilds the model table in db/products/README.md from the product DB.
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MAKERS = ['fmv', 'nec', 'dynabook', 'lenovo', 'vaio', 'dell', 'asus', 'hp', 'apple', 'microsoft', 'msi', 'acer', 'gigabyte', 'panasonic', 'lg']


def size(v):
    return '?' if v is None else f'{v / 1024:g} TB' if v >= 1024 else f'{v} GB'


def main():
    data = [json.loads((ROOT / f'db/products/{m}.json').read_text(encoding='utf-8')) for m in MAKERS]
    every = [(d['makerName'].split('（')[0], x) for d in data for x in d['models']]
    by = {x['id']: x for _, x in every}
    rows = [r for r in every if not r[1].get('refOnly')]  # 比較用の元モデルは表に出さない
    out = ['| メーカー | 機種 | 型番 | 店 | 元モデル | 時期 | CPU | メモリ / SSD | 画面 | 重さ | GPU | Copilot+ |', '|' + '---|' * 12]
    for maker, x in rows:
        o = x.get('original')
        shop = f"{'オリジナル' if o.get('confirmed', True) else '専用型番'}（{o['store']}）" if o else ''
        out.append('| ' + ' | '.join([
            maker, x['name'], x['partNumber'], shop, by[o['baseId']]['partNumber'] if o else '', x['season'], x['cpu'],
            f"{size(x['memoryGB'])} / {size(x['storageGB'])}", f"なし（{x['form']}）" if x.get('form') else f"{x['display']['inch']} 型", f"{x['weightKg']} kg" if x['weightKg'] else '?',
            x.get('gpu', ''), {True: '○', False: '—'}.get(x['copilotPlus'], '?')]) + ' |')
    path = ROOT / 'db/products/README.md'
    s = path.read_text(encoding='utf-8')
    day = max(d['updated'] for d in data)
    s = re.sub(r'## いま入っている機種（.*?\n\n(?:\|.*\n)+', lambda _: f'## いま入っている機種（{len(rows)} 件、{day} 時点） / Current models\n\n' + '\n'.join(out) + '\n', s, count=1)
    path.write_text(s, encoding='utf-8')
    print(f'README の表を作り直しました（{len(rows)} 件）')


if __name__ == '__main__':
    main()
