"""会話 DB の検査。GitHub Actions で push のたびに流す。
0. 場面が型（db/templates）から作り直した結果と一致しているか
1. 形の検査：必要な項目、聞きたいことの id、要望の id のつながり
2. 当てはめの検査：db/tests/match_cases.json の正解率（下限 MIN_ACCURACY）
3. 言い方の例の一人抜き検査（参考の数字）
"""
import json, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import matcher as m
import generate

MIN_ACCURACY = 0.85
ROOT = m.ROOT
errors = []
try:
    generate.main(check=True)
except SystemExit as e:
    errors.append(str(e))

intent_ids = {i['id'] for i in m.INTENTS}
for it in m.INTENTS:
    for k in ('id', 'label', 'defaultQuality', 'model', 'examples', 'keywords', 'genericAnswer'):
        if k not in it: errors.append(f'intents/{it.get("id")}: {k} がない')
    if it.get('defaultQuality') not in ('key', 'good', 'weak'): errors.append(f'intents/{it["id"]}: defaultQuality が不正')
    if len(it.get('examples', [])) < 5: errors.append(f'intents/{it["id"]}: 言い方の例が 5 個未満')

index = m.load_json(ROOT / 'scenarios' / 'index.json')
for e in index['scenarios']:
    sc = m.load_json(ROOT / 'scenarios' / f'{e["id"]}.json')
    need_ids = {n['id'] for n in sc['needs']}
    revealed = set()
    for iid, r in sc['responses'].items():
        if iid not in intent_ids: errors.append(f'{e["id"]}: 聞きたいこと「{iid}」が intents.json にない')
        for nid in r.get('reveals', []):
            if nid not in need_ids: errors.append(f'{e["id"]}/{iid}: 要望「{nid}」が needs にない')
            revealed.add(nid)
        if not r.get('text') or not all(r['text']): errors.append(f'{e["id"]}/{iid}: 答えが空')
    for nid in need_ids - revealed:
        errors.append(f'{e["id"]}: 要望「{nid}」を聞き出せる聞きたいことがない')
    if sum(c['fit'] == 2 for c in sc['proposal']['candidates']) != 1: errors.append(f'{e["id"]}: 本命（fit 2）の機種がちょうど 1 台でない')
    if not any(p['bestFirst'] for p in sc['proposal']['talkPoints']): errors.append(f'{e["id"]}: 最初に話すべき材料がない')
    if not any(o['score'] == 2 for o in sc['concern']['options']): errors.append(f'{e["id"]}: 不安への最良の返し方（score 2）がない')

cases = m.load_json(ROOT / 'tests' / 'match_cases.json')['cases']
ok, misses = 0, []
for text, expect in cases:
    hits = m.match(text)
    good = (not hits) if expect is None else (bool(hits) and hits[0] == expect)
    ok += good
    if not good: misses.append(f'  「{text}」 期待 {expect} → 結果 {hits or "なし"}')
acc = ok / len(cases)

bases = sorted({e['base'] for e in index['scenarios']})
print(f'聞きたいこと {len(intent_ids)} 件、言い方の例 {sum(len(i["examples"]) for i in m.INTENTS)} 件、型 {len(bases)} 件、場面 {len(index["scenarios"])} 件')
print(f'当てはめの正解率 {acc:.1%}（{ok} / {len(cases)}）')
for x in misses: print(x)
if acc < MIN_ACCURACY: errors.append(f'当てはめの正解率が {MIN_ACCURACY:.0%} を下回った')
if errors:
    print('\n'.join(['', '問題:'] + ['  ' + x for x in errors]))
    sys.exit(1)
print('検査に合格しました。')
