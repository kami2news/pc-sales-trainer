"""会話 DB の検査。GitHub Actions で push のたびに流す。
0. 場面が型（db/templates）から作り直した結果と一致しているか
1. 形の検査：必要な項目、聞きたいことの id、要望の id のつながり
2. 当てはめの検査：db/tests/match_cases.json の正解率（下限 MIN_ACCURACY）
3. 言い方の例の一人抜き検査（参考の数字）
"""
import os
import re
import subprocess
import unicodedata
import json, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import matcher as m
import generate

MIN_ACCURACY = 0.85
SLOT = __import__('re').compile(r'\{\w+\}')


def strings(v):
    """場面の中の文をすべて取り出す。"""
    if isinstance(v, str):
        yield v
    elif isinstance(v, list):
        for x in v: yield from strings(x)
    elif isinstance(v, dict):
        for x in v.values(): yield from strings(x)
ROOT = m.ROOT
errors = []
try:
    generate.main(check=True, dept=m.DEPT)
except SystemExit as e:
    errors.append(str(e))

intent_ids = {i['id'] for i in m.INTENTS}
answer_keys = intent_ids | {i['afterHearing']['answerKey'] for i in m.INTENTS if i.get('afterHearing')}
REQUIRED = ['propose', 'summarize', 'closing', {'pc': 'mac', 'camera': 'slr_vs', 'printer': 'type_vs'}[m.DEPT], 'payment', 'trade_in', 'stock', 'compare_other']
generic_total = 0
ask_total = 0
for it in m.INTENTS:
    for k in ('id', 'label', 'defaultQuality', 'model', 'examples', 'keywords', 'genericAnswer'):
        if k not in it: errors.append(f'intents/{it.get("id")}: {k} がない')
    if it.get('defaultQuality') not in ('key', 'good', 'weak'): errors.append(f'intents/{it["id"]}: defaultQuality が不正')
    if len(it.get('examples', [])) < 5: errors.append(f'intents/{it["id"]}: 言い方の例が 5 個未満')
    if not it['model'].startswith('（'):
        h = m.match(it['model'])
        if not h or it['id'] not in (h[:2] if it['id'] in m.SOCIAL else h[:1]): errors.append(f'intents/{it["id"]}: 手本の言い方が自分に当たらない（{h}）')

index = m.load_json(ROOT / 'scenarios' / 'index.json')
_SHELF = m.load_json(ROOT / 'common' / 'shelf.json')['machines'] if (ROOT / 'common' / 'shelf.json').exists() else []
for e in index['scenarios']:
    sc = m.load_json(ROOT / 'scenarios' / f'{e["id"]}.json')
    need_ids = {n['id'] for n in sc['needs']}
    revealed = set()
    for iid, r in sc['responses'].items():
        if iid not in answer_keys: errors.append(f'{e["id"]}: 聞きたいこと「{iid}」が intents.json にない')
        for nid in r.get('reveals', []):
            if nid not in need_ids: errors.append(f'{e["id"]}/{iid}: 要望「{nid}」が needs にない')
            revealed.add(nid)
        if not r.get('text') or not all(r['text']): errors.append(f'{e["id"]}/{iid}: 答えが空')
    # 打ち明け話で分かる要望は、お客様が自分から話す / needs revealed by confiding
    pe = sc['persona']
    for n in sc['needs']:
        if n.get('via') == 'rapport':
            if not pe.get('confide'): errors.append(f'{e["id"]}: 要望「{n["id"]}」は打ち明け話で分かるのに、打ち明け話がない')
            revealed.add(n['id'])
    for a in pe.get('asides', []):
        if not a.get('text') or not a.get('follow'): errors.append(f'{e["id"]}: お客様の雑談に text と follow がない')
    if pe.get('asideTurns') and not pe.get('asides'): errors.append(f'{e["id"]}: 雑談を出す回があるのに、雑談の文がない')
    for nid in need_ids - revealed:
        errors.append(f'{e["id"]}: 要望「{nid}」を聞き出せる聞きたいことがない')
    # 棚の文は {v} に値を入れた形にしてから調べる / rebuild the interned shelf sentences before checking them
    pr0 = sc['proposal']
    notes = pr0.get('notes', [])
    built = []
    for x in pr0.get('shelf', []):
        val = {c['key']: ck[1] for c, ck in zip(pr0['conditions'], x['checks'])}
        built += [notes[ck[2]].replace('{v}', ck[1]) for ck in x['checks']] + [notes[i].replace('{v}', val[key]) for key, i in x['points'].items()]
    for txt in [*strings({**sc, 'proposal': {**pr0, 'notes': []}}), *built]:
        if "['" in txt or '["' in txt: errors.append(f'{e["id"]}: 文の中にリストの書き方が混ざっている：{txt[:30]}')
        if SLOT.search(txt): errors.append(f'{e["id"]}: 差し込まれていない値がある：{txt[:30]}')
    for key in REQUIRED:
        if key not in sc['responses']: errors.append(f'{e["id"]}: 「{key}」への答えがない')
    generic_total += sum(1 for i in m.INTENTS if i.get('kind', 'ask') == 'ask' and i['id'] not in sc['responses'])
    asks = sc.get('customerAsks', [])
    if len(asks) < 2: errors.append(f'{e["id"]}: 逆質問が 2 問未満')
    for a in asks:
        ask_total += 1
        if len(a['points']) < 2: errors.append(f'{e["id"]}/{a["id"]}: 逆質問の points が 2 つ未満')
        j = m.judge_ask(a, a['model'])
        if j['score'] != 2: errors.append(f'{e["id"]}/{a["id"]}: 手本の答えが 2 点にならない（当たり {j["covered"]}）')
        if not ('afterTurn' in a['trigger'] or a['trigger'].get('afterIntent') in answer_keys): errors.append(f'{e["id"]}/{a["id"]}: きっかけが不正')
    if sc['persona']['mood']['id'] not in m.COMMON['moods']: errors.append(f'{e["id"]}: 性格が不正')
    pr = sc['proposal']
    if 'shelf' in pr:
        sh, by = pr['shelf'], {x['id']: x for x in _SHELF}
        n = [sum(x['fit'] == i for x in sh) for i in (0, 1, 2)]
        if any(x['id'] not in by for x in sh): errors.append(f'{e["id"]}: 棚（shelf.json）にない機種がある')
        elif len({by[x['id']]['short'] for x in sh}) != len(sh): errors.append(f'{e["id"]}: 買い場に同じ呼び名の機種がある')
        elif len({by[x['id']]['mk'] for x in sh}) < generate.RULES.SHELF_MAKERS: errors.append(f'{e["id"]}: 買い場のメーカーが {generate.RULES.SHELF_MAKERS} 社未満')
        if len(sh) != 12 or not 1 <= n[2] <= 4 or n[0] < 4: errors.append(f'{e["id"]}: 買い場の 12 台の内訳が不正（合う {n[2]}・惜しい {n[1]}・合わない {n[0]}）')
        fit = {x['id']: x['fit'] for x in sh}
        if len(pr['model']) != 3 or fit.get(pr['model'][0]) != 2 or any(not fit.get(i) for i in pr['model']): errors.append(f'{e["id"]}: お手本の 3 台が不正')
        if any(len(x['checks']) != len(pr['conditions']) for x in sh): errors.append(f'{e["id"]}: 条件と合い方の数が違う')
        if any(p['key'] != 'filler' and p['key'] not in x['points'] for x in sh for p in pr['talkPoints']): errors.append(f'{e["id"]}: 話すことの文がない機種がある')
    elif sum(c['fit'] == 2 for c in pr['candidates']) != 1: errors.append(f'{e["id"]}: 本命（fit 2）の機種がちょうど 1 台でない')
    if not any(p['bestFirst'] for p in sc['proposal']['talkPoints']): errors.append(f'{e["id"]}: 最初に話すべき材料がない')
    if not any(o['score'] == 2 for o in sc['concern']['options']): errors.append(f'{e["id"]}: 不安への最良の返し方（score 2）がない')

# 締めの会話 / closing conversations
CL = m.load_json(ROOT / 'common' / 'closing.json')
_pat = {p['id']: p for p in CL['patterns']}
for p in CL['patterns']:
    j = m.judge_closing(p, CL['pressure'], p['model'])
    if j['score'] != 2: errors.append(f'締め/{p["id"]}: 手本の答えが 2 点にならない（当たり {j["covered"]}）')
    if set(p['react']) != {'0', '1', '2'}: errors.append(f'締め/{p["id"]}: お客様の反応が 3 通りそろっていない')
for k in CL['pressure']['keywords']:
    if m.judge_closing(CL['patterns'][0], CL['pressure'], 'もちろん大丈夫です。でも' + k)['score']: errors.append(f'締め: 急がせる言い方「{k}」が 0 点にならない')
for e in index['scenarios']:
    c = m.load_json(ROOT / 'scenarios' / f'{e["id"]}.json').get('closing') or {}
    if c.get('id') not in _pat or not c.get('line'): errors.append(f'{e["id"]}: 締めの会話がない')
_cc = m.load_json(ROOT / 'tests' / 'closing_cases.json')['cases']
_cok = [(t, i, s, m.judge_closing(_pat[i], CL['pressure'], t)['score']) for t, i, s in _cc]
print(f'締めの会話 {len(_pat)} 種類、採点の一致 {sum(s == g for *_, s, g in _cok)} / {len(_cok)}')
for t, i, s, g in _cok:
    if s != g: print(f'  締め「{t}」（{i}） 期待 {s} → 結果 {g}')
if sum(s == g for *_, s, g in _cok) < 0.85 * len(_cok): errors.append('締めの採点の一致が 85% を下回った')

# 打ち消した言い方を、約束と取り違えない。急かしていない短い返事には、別の反応がある / negated promises and plain short answers
_ng = dict(points=[dict(label='a', keywords=['状態']), dict(label='b', keywords=['サービス'])], ng=[dict(keywords=['必ず'], feedback='ng')], model='')
for _t, _s in (('状態によります。必ずできるとは言えないので、サービスもご案内します', 2), ('状態を見なくても、必ず取り出せます', 0)):
    if m.judge_ask(_ng, _t)['score'] != _s: errors.append(f'打ち消しの判定が外れた：{_t}')
for p in CL['patterns']:
    if not p.get('plain'): errors.append(f'締め/{p["id"]}: 急かしていない短い返事への反応（plain）がない')
if 'plain' not in CL['outcome']: errors.append('締め: outcome に plain がない')

# 声かけ：必ず店員から始まる。見える様子に用件を書かず、手本はそのまま話してもらえること
_ap = m.load_json(ROOT / 'tests' / 'approach_cases.json')['cases']
_sc = {p.stem: m.load_json(p) for p in (ROOT / 'scenarios').glob('*-*.json')}
for sid, s in _sc.items():
    a = s.get('approach')
    if not a: errors.append(f'{sid}: 声かけ（approach）がない'); continue
    if m.approach_step(a, m.new_approach(), a['model'])[1] != 'open': errors.append(f'{sid}: 声かけの手本で話してもらえない')
    for w in ('ほしい', '欲しい', '予算', '万円', '買いに'):
        if w in a['look'] + a['seen'] + a['come'] + a['signal']: errors.append(f'{sid}: 見える様子に用件（{w}）が書かれている')
    for o in s['opening']:
        if re.search(r'[?？]|ですか|ますか', o): errors.append(f'{sid}: お客様の最初の返事が質問になっている「{o}」')
_apr = [(i, t, e, m.approach_kind(_sc[i]['approach'], t)) for i, t, e in _ap]
print(f'声かけの種類分け {sum(e == g for *_, e, g in _apr)} / {len(_apr)}')
for i, t, e, g in _apr:
    if e != g: print(f'  声かけ「{t}」 期待 {e} → 結果 {g}')
if sum(e == g for *_, e, g in _apr) < 0.85 * len(_apr): errors.append('声かけの種類分けが 85% を下回った')

# 自然な発言：前置きや雑談が混ざった長めの発言から、聞いたことを受け取れるか
_nat = m.load_json(ROOT / 'tests' / 'natural_cases.json')['sets']
for _name, _cs in _nat.items():
    _ng = []
    for t, e in _cs:
        h = [x for x in m.match(t) if x in m.HEARING | {'office', 'setup', 'school_info', 'battery', 'smartphone', 'ai_interest'}]
        if not (set(e.split('|')) & set(h) if e else not h): _ng.append((t, e, h))
    print(f'自然な発言（{_name}） {len(_cs) - len(_ng)} / {len(_cs)}')
    if '-v' in sys.argv:
        for t, e, h in _ng: print(f'  「{t[-50:]}」 期待 {e or "質問なし"} → 結果 {h or "なし"}')
    if len(_ng) > 0.15 * len(_cs): errors.append(f'自然な発言（{_name}）の当たりが 85% を下回った')

cases = m.load_json(ROOT / 'tests' / 'match_cases.json')['cases']
# ていねい語をそろえる前の文で比べる（「お使いになる予定ですか」と「使う予定ですか」は別の文）
_raw = lambda t: m._PUNCT.sub('', unicodedata.normalize('NFKC', t))
_ex = {_raw(e) for i in m.INTENTS for e in i['examples']}
for text, _ in cases:
    if _raw(text) in _ex: errors.append(f'検査の文「{text}」が言い方の例と同じ（言い方の例に入れたら、検査の文は別の言い方に替える）')
ok, misses = 0, []
for text, expect in cases:
    hits = m.match(text)
    good = (not hits) if expect is None else (bool(hits) and hits[0] == expect)
    ok += good
    if not good: misses.append(f'  「{text}」 期待 {expect} → 結果 {hits or "なし"}')
acc = ok / len(cases)

bases = sorted({e['base'] for e in index['scenarios']})
print(f'聞きたいこと {len(intent_ids)} 件、言い方の例 {sum(len(i["examples"]) for i in m.INTENTS)} 件、型 {len(bases)} 件、場面 {len(index["scenarios"])} 件')
print(f'逆質問 {ask_total} 問、場面ごとの答えがなく共通の答えになる聞きたいこと 平均 {generic_total / len(index["scenarios"]):.1f} 件')
print(f'当てはめの正解率 {acc:.1%}（{ok} / {len(cases)}）')
for x in misses: print(x)
if acc < MIN_ACCURACY: errors.append(f'当てはめの正解率が {MIN_ACCURACY:.0%} を下回った')
# 機種 DB / product DB
if m.DEPT == 'pc':
    import check_products as cp  # noqa: E402
elif m.DEPT == 'camera':
    import check_camera as cp  # noqa: E402
else:
    import check_printer as cp  # noqa: E402
_pe, _pr = cp.check()
print('\n'.join(_pr))
errors += _pe
import check_knowledge  # noqa: E402
# 場面の「覚えておくこと」が知識カードを指しているか / remember items point at real cards
_kids = {i['id'] for i in json.loads((check_knowledge.ROOT / check_knowledge.CONTENT[m.DEPT] / 'knowledge.json').read_text(encoding='utf-8'))['items']}
for e in index['scenarios']:
    for r in m.load_json(ROOT / 'scenarios' / f'{e["id"]}.json').get('remember', []):
        if r.get('knowledgeId') and r['knowledgeId'] not in _kids: errors.append(f'{e["id"]}: 知識カード「{r["knowledgeId"]}」がない')
# 知識カードとクイズ / knowledge cards and quiz
errors += check_knowledge.check(m.DEPT)

if errors:
    print('\n'.join(['', '問題:'] + ['  ' + x for x in errors]))
    sys.exit(1)
print('検査に合格しました。')
# PC のあとに、ほかの買い場も同じ検査にかける / run the same checks for the other departments
if 'DEPT' not in os.environ:
    for d in [x for x in generate.DEPTS if x != 'pc']:
        print(f'\n--- {d} ---', flush=True)
        r = subprocess.run([sys.executable, __file__, *sys.argv[1:]], env={**os.environ, 'DEPT': d})
        if r.returncode:
            sys.exit(r.returncode)
