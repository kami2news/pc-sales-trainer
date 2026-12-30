"""知識カード（assets/content/knowledge.json）とクイズの形を確かめる。
Check the knowledge cards and quiz.

- カードごとに、要点・くわしい説明（sections）・確認問題 3 問以上があること
- 確認問題の選択肢は 4 つで重複がなく、正解の番号が範囲内であること
- あわせて読む（related）とクイズの knowledgeId が、あるカードを指していること
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONTENT = {'pc': 'assets/content', 'camera': 'assets/content/camera', 'printer': 'assets/content/printer'}


def check(dept='pc'):
    errors = []
    k = json.loads((ROOT / CONTENT[dept] / 'knowledge.json').read_text(encoding='utf-8'))
    q = json.loads((ROOT / CONTENT[dept] / 'quiz.json').read_text(encoding='utf-8'))
    cats = {c['id'] for c in k['categories']}
    ids = [i['id'] for i in k['items']]
    if len(ids) != len(set(ids)):
        errors.append('知識カードの id が重複')
    nq = 0
    for i in k['items']:
        w = f"knowledge/{i['id']}"
        if i['category'] not in cats: errors.append(f'{w}: 分類がない')
        if not i.get('points'): errors.append(f'{w}: 要点がない')
        if not i.get('sections'): errors.append(f'{w}: くわしい説明（sections）がない')
        for s in i.get('sections', []):
            if not s.get('h') or not (s.get('p') or s.get('list') or s.get('table')): errors.append(f'{w}: 中身のない節')
            t = s.get('table')
            if t and any(len(r) != len(t['head']) for r in t['rows']): errors.append(f'{w}: 表の列の数がそろっていない（{s["h"]}）')
        ch = i.get('check', [])
        if len(ch) < 3: errors.append(f'{w}: 確認問題が 3 問未満')
        for c in ch:
            nq += 1
            if len(c['choices']) != 4 or len(set(c['choices'])) != 4: errors.append(f'{w}: 選択肢が 4 つでないか重複（{c["q"]}）')
            if not 0 <= c['answer'] < len(c['choices']): errors.append(f'{w}: 正解の番号が範囲外（{c["q"]}）')
            if not c.get('explanation'): errors.append(f'{w}: 解説がない（{c["q"]}）')
        for r in i.get('related', []):
            if r not in ids: errors.append(f'{w}: あわせて読む「{r}」がない')
        for u in i.get('sources', []):
            if not u.startswith('https://'): errors.append(f'{w}: 出典が https でない')
    for x in q['questions']:
        if x.get('knowledgeId') and x['knowledgeId'] not in ids: errors.append(f'quiz/{x["id"]}: 知識カード「{x["knowledgeId"]}」がない')
    # 正解だけが長いと、読まずに当てられる / a longest-is-correct bias lets people guess
    pool = q['questions'] + [c for i in k['items'] for c in i['check']]
    longest = [x for x in pool if len(x['choices'][x['answer']]) > max(len(c) for j, c in enumerate(x['choices']) if j != x['answer'])]
    if len(longest) > 0.35 * len(pool): errors.append(f'正解がいちばん長い問題が多い（{len(longest)} / {len(pool)}）。ちがう選択肢を、もっともらしい長さにする')
    for x in q['questions']:
        if len(x['choices']) != 4 or len(set(x['choices'])) != 4: errors.append(f'quiz/{x["id"]}: 選択肢が 4 つでないか重複')
    qids = [x['id'] for x in pool + q.get('written', [])]
    if len(qids) != len(set(qids)): errors.append('クイズの id が重複')
    import matcher
    for x in q.get('written', []):
        if x.get('knowledgeId') not in ids: errors.append(f'quiz/{x["id"]}: 知識カードがない')
        j = matcher.judge_ask(x, x['model'])
        if j['score'] != 2: errors.append(f'quiz/{x["id"]}: 手本の答えが正解にならない（当たり {j["covered"]}）')
    wc = json.loads((matcher.ROOT / 'tests/written_cases.json').read_text(encoding='utf-8'))['cases']
    W = {x['id']: x for x in q.get('written', [])}
    res = [(t, i, e, matcher.judge_ask(W[i], t)['score'] == 2) for t, i, e in wc]
    good = sum(e == g for *_, e, g in res)
    print(f'自分の言葉で答える問題 {len(W)} 問、採点の一致 {good} / {len(res)}。正解がいちばん長い 4 択 {len(longest)} / {len(pool)}')
    for t, i, e, g in res:
        if e != g: print(f'  「{t}」（{i}） 期待 {"正解" if e else "不正解"} → {"正解" if g else "不正解"}')
    if good < 0.8 * len(res): errors.append('自分の言葉で答える問題の採点の一致が 80% を下回った')
    print(f'知識カード {len(ids)} 枚、確認問題 {nq} 問、クイズ {len(q["questions"])} 問')
    return errors


if __name__ == '__main__':
    e = check()
    print('\n'.join(e) if e else '問題なし')
    raise SystemExit(1 if e else 0)
