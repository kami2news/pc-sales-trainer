"""run.py の結果をまとめる。使い方: python3 tools/sim/report.py [/tmp/sim] [-v 直す用の外れを出す]
測る用（hold）の外れは中身を出さない。見て直すと、測れなくなるため。 / Held-out misses are counted, never listed."""
import json, sys, collections, statistics as st
from pathlib import Path
A = [a for a in sys.argv[1:] if not a.startswith('-')]
OUT = Path(A[0] if A else '/tmp/sim'); V = '-v' in sys.argv
pct = lambda a, b: f'{a}/{b} = {a / b:.1%}' if b else '-'
AF = {'push_product': 'propose'}


def hit(l):
    want = set(l['ids'])
    if l['kind'] == 'aside': return True
    if l['kind'] == 'chat': return any(g.startswith('chat_') for g in l['got'])  # 雑談どうしの取り違えは数えない
    if 'closing' in want: want |= {'stock', 'deadline'}  # 「今日お持ち帰りで」は在庫の話でもある
    if 'next_step' in want: want |= {'propose', 'push_product'}
    return bool(want & set(l['got'])) or ('propose' in want and 'push_product' in l['got'])


# 作る途中で中身を見てしまった測る用の文は、数えない / held-out lines seen while building are left out
SEEN = {'ChatGPTとか、普段使われてます？', 'AIには、どんなことを手伝ってほしいですか？', '何かお手伝いしましょうか'}
# 質問（ask）だけが、最後まで中身を見ずに測った数字。声かけ（appr）と売り込み・締め（weak）は、2 回目のあとに測る用も見て直した
for d in ('pc', 'camera'):
    R = json.loads((OUT / f'{d}.json').read_text())
    print(f'\n===== {d} {len(R)} 人', dict(collections.Counter(r['end'] for r in R)))
    print('エラー', sum(bool(r.get('errs') or r.get('err') or r.get('err2')) for r in R), [(r['id'], r.get('err') or r.get('err2') or r['errs']) for r in R if r.get('err') or r.get('err2') or r.get('errs')][:5])
    ui = collections.Counter(); ex = {}
    for r in R:
        for k, x in r['ui'].items(): ui[k] += 1; ex.setdefault(k, (r['id'], r['screenName'], x['d']))
    print('画面:'); [print('  ', n, '人', k, ex[k]) for k, n in ui.most_common(40)]
    ms = sorted(x for r in R for x in r.get('ms', []))
    print('返事までの時間 中央値', round(ms[len(ms) // 2], 1), 'ms / 99%', round(ms[int(len(ms) * .99)], 1), 'ms')
    for name, f in (('直す用', lambda r: not r['p']['hold']), ('測る用', lambda r: r['p']['hold'])):
        S = [r for r in R if f(r)]
        L = [l for r in S for l in r['lines'] if l['base'] not in SEEN]
        print(f'[{name}]', ' '.join(f"{k}:{pct(sum(hit(l) for l in X), len(X))}" for k in ('ask', 'chat', 'say', 'weak', 'appr') for X in [[l for l in L if l['kind'] == k]]))
        u = {(l['kind'], l['base']): [] for l in L}
        for l in L: u[(l['kind'], l['base'])].append(hit(l))
        X = [v for (k, _), v in u.items() if k == 'ask']; print('   違う文の数で見た ask', pct(sum(sum(v) * 2 > len(v) for v in X), len(X)))
        for s in ('futsuu', 'teinei', 'kudake', 'tadotado', 'naga', 'mijikai', 'onsei'):
            X = [l for r in S if r['p']['style'] == s for l in r['lines'] if l['kind'] == 'ask' and l['base'] not in SEEN]; print('   ', s, pct(sum(map(hit, X)), len(X)), end='')
        print()
        K = [a for r in S for a in r['asks']]
        g = [a for a in K if a['want'] == 2]; b = [a for a in K if a['want'] == 0]
        print('   お客様の質問：十分な答え→2点', pct(sum(a['got'] == 2 for a in g), len(g)), '0点', sum(a['got'] == 0 for a in g), '| 足りない答え→2点(甘い)', pct(sum(a['got'] == 2 for a in b), len(b)))
        print('   十分な答えが 1 点以上', pct(sum((a['got'] or 0) > 0 for a in g), len(g)))
        C = [r['close'] for r in S if r.get('close') and 'got' in r['close']]
        for w in (2, 1, 0): X = [c for c in C if c['want'] == w]; print(f'   締め 期待{w}', dict(collections.Counter(c['got'] for c in X)), end='')
        W = [q for r in S for q in r.get('quiz', [])]
        for w in (2, 0): X = [q for q in W if q['want'] == w]; print(f'   クイズ記述 期待{w}', dict(collections.Counter(q['got'] for q in X)), end='')
        print()
        if V and name == '直す用':
            m = collections.defaultdict(collections.Counter)
            for l in L:
                if not hit(l): m[(l['kind'], '|'.join(l['ids']), l['base'])]['・'.join(l['got']) or 'なし'] += 1
            for (k, i, b2), c in sorted(m.items()): print('  外れ', k, i, '「' + b2 + '」', dict(c), '/', len(u[(k, b2)]))
            m = collections.Counter((a['id'], a['want'], a['got'], a['q'], a['text'], a['fb']) for a in K if (a['want'] == 2 and a['got'] != 2) or (a['want'] == 0 and a['got'] == 2))
            seen = set()
            for (i, w, g2, q, t, fb), n in m.items():
                if (i, w) in seen: continue
                seen.add((i, w)); print('  答え', i, f'期待{w}→{g2}', q, '→', t, '|', fb)
            seen = set()
            for c in C:
                if c['want'] != c['got'] and (c['id'], c['want']) not in seen: seen.add((c['id'], c['want'])); print('  締め', c['id'], f"期待{c['want']}→{c['got']}", c['tries'][0])
            for q in W:
                if (q['want'] == 2) != (q['got'] == 2) and (q['w'], q['want']) not in seen: seen.add((q['w'], q['want'])); print('  記述', q['w'], f"期待{q['want']}→{q['got']}", q['text'])
    print('腕前ごとの点')
    for s in ('expert', 'normal', 'rookie', 'odd', 'pushy'):
        X = [r['score']['tot'] for r in R if r['p']['skill'] == s and r.get('score')]
        if X: print('   ', s, len(X), '人 平均', round(st.mean(X), 1), '中央', st.median(X), '合格(70)', pct(sum(x >= 70 for x in X), len(X)))
    s = [r['search'] for r in R if r.get('search')]; print('機種の検索', pct(sum(x['hit'] for x in s), len(s)), [x['w'] for x in s if not x['hit']][:6])
    print('持ち時間が切れた人', sum(bool(r.get('over')) for r in R))
