"""場面の型（db/templates）とパターンから、場面（db/scenarios）を作る。
Generate concrete scenarios from templates × variants.

  python3 tools/generate.py           作る
  python3 tools/generate.py --check   作り直した結果が今のファイルと同じか確かめる（Actions 用）

型の書き方は db/README.md の「場面の型」。
"""
import importlib, json, re, sys
from pathlib import Path

# 売り場ごとに、DB の場所と条件（rules_*.py）が違う / each department has its own DB folder and rules
ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(Path(__file__).parent))
DEPTS = {'pc': ('db', 'rules_pc'), 'camera': ('db/camera', 'rules_camera')}


def use(dept):
    global DB, TEMPLATES, OUT, COMMON, APPROACH, CLOSING, INTENTS, RULES
    db, rules = DEPTS[dept]
    DB = ROOT / db
    TEMPLATES, OUT = DB / 'templates', DB / 'scenarios'
    j = lambda n: json.loads((DB / 'common' / n).read_text(encoding='utf-8'))
    COMMON, APPROACH, CLOSING, INTENTS = j('dictionary.json'), j('approach.json'), j('closing.json'), j('intents.json')['intents']
    RULES = importlib.import_module(rules)


def first_sentence(text):
    """口数少なめのお客様用：最初の 1 文だけにする。"""
    m = re.search(r'^.*?[。？！?!…]+', text)
    return m.group(0) if m else text


class Ctx(dict):
    def __missing__(self, k):
        raise KeyError(f'差し込む値「{k}」がない')


_SLOT = re.compile(r'\{(\w+)\}')


def _expand(s, ctx):
    """差し込む値が言い回しの並び（リスト）なら、組み合わせごとの文の並びにする。"""
    outs = ['']
    pos = 0
    for m in _SLOT.finditer(s):
        lit = s[pos:m.start()]
        val = ctx[m.group(1)]
        opts = val if isinstance(val, list) else [val]
        outs = [o + lit + str(x) for o in outs for x in opts]
        pos = m.end()
    outs = [o + s[pos:] for o in outs]
    return list(dict.fromkeys(outs))


def render(v, ctx, multi=False):
    """文に値を差し込む。リストの中の文は言い回しごとに広げ、1 つの文の欄には最初の言い回しを使う。"""
    if isinstance(v, str):
        outs = _expand(v, ctx)
        return outs if multi else outs[0]
    if isinstance(v, list):
        res = []
        for x in v:
            r = render(x, ctx, multi=True) if isinstance(x, str) else render(x, ctx)
            res.extend(r if isinstance(x, str) else [r])
        return res
    if isinstance(v, dict):
        return {k: render(x, ctx) for k, x in v.items()}
    return v


def when_ok(rule, chosen):
    w = rule.get('when')
    if not w:
        return True
    return all(chosen.get(k) in (opts if isinstance(opts, list) else [opts]) for k, opts in w.items())


def evaluate(pool, k, ctx):
    rows = []
    for c in pool:
        v = RULES.violations(c, k, ctx)
        hard = [x for x in v if x[0] == 'hard']
        soft = [x for x in v if x[0] == 'soft']
        fit = 2 if not v else (1 if not hard and len(soft) <= 1 else 0)
        rows.append(dict(c=c, v=v, fit=fit))
    return rows


def choose(rows, prefer=None):
    key = (lambda r: -(r['c'].get(prefer) or 0)) if prefer else (lambda r: r['c']['price'])
    best = sorted([r for r in rows if r['fit'] == 2], key=key)
    if not best:
        raise ValueError('本命になる機種（条件をすべて満たす機種）がない')
    b = best[0]
    others = [r for r in rows if r is not b]
    # 比べる 1 台：合う度合いが高く、本命と違う理由で惜しいもの / the near miss
    near = sorted(others, key=lambda r: ({1: 0, 2: 1, 0: 2}[r['fit']], len(r['v']), abs(r['c']['price'] - b['c']['price'])))[0]
    rest = [r for r in others if r is not near]
    poor = sorted(rest, key=lambda r: (r['fit'], -len(r['v'])))[0]
    return b, near, poor


def feedback(row, ctx, k):
    c = row['c']
    if not row['v']:
        keys = [RULES.CONS_KEY[x] for x in k if x in RULES.CONS_KEY]
        seen, parts = set(), []
        for key in keys:
            if key in seen:
                continue
            seen.add(key)
            parts.append(RULES.GOOD[key](c, ctx))
        return '、'.join(parts[:3]) + '。条件をすべて満たします。'
    return ''.join(x[2] for x in row['v'])


def checks_of(row, keys, ctx):
    """条件ごとの合う・注意・合わない。 / per-condition fit for the comparison grid"""
    out = []
    for key in keys:
        v = [x for x in row['v'] if x[1] == key]
        status = 'ng' if any(x[0] == 'hard' for x in v) else ('warn' if v else 'ok')
        note = v[0][2] if v else RULES.GOOD[key](row['c'], ctx)
        out.append(dict(key=key, label=RULES.KEY_LABEL[key], value=RULES.value_of(key, row['c']), status=status, note=note))
    return out


def build(t, var):
    chosen = dict(var['params'])
    # 条件は、パターンで変わるもの（お客様ごとの事情）を先に、型で共通のもの（Office など）をあとに並べる
    # constraints from the chosen options come first, template-wide ones (e.g. Office) last
    ctx, k = Ctx(t.get('values', {})), {}
    labels = []
    for pk, pdef in t['params'].items():
        oid = chosen[pk]
        o = pdef['options'][oid]
        labels.append(dict(param=pdef['label'], value=o['label']))
        ctx.update(o.get('values', {}))
        k.update(o.get('constraints', {}))
    ctx.update(var.get('values', {}))
    k.update(var.get('constraints', {}))
    for kk, vv in t.get('constraints', {}).items():
        k.setdefault(kk, vv)
    ctx.update({kk: vv for kk, vv in k.items() if kk == 'budget'})
    ctx = Ctx({kk: (render(vv, ctx) if isinstance(vv, (str, list)) else vv) for kk, vv in ctx.items()})

    people = [render(p, ctx) for p in t['people'] if when_ok(p, chosen)]
    for p in people:
        p.pop('when', None)
    needs = []
    for n in t['needs']:
        if when_ok(n, chosen):
            d = render({x: y for x, y in n.items() if x != 'when'}, ctx)
            needs.append(d)
    responses = {}
    for iid, rules in t['responses'].items():
        for rule in rules:
            if when_ok(rule, chosen):
                r2 = {x: y for x, y in rule.items() if x != 'when'}
                if isinstance(r2['text'], str):
                    r2['text'] = [r2['text']]
                d = render(r2, ctx)
                d.setdefault('reveals', [])
                responses[iid] = d
                break

    rows = evaluate(t['candidates'], k, ctx)
    b, near, poor = choose(rows, var.get('preferBy'))
    shown = sorted([b, near, poor], key=lambda r: r['c']['id'])
    keys = []
    for ck in k:
        key = RULES.CONS_KEY.get(ck)
        if key and key not in keys and not (key == 'monitor' and b['c'].get('kind') == 'desktop'):
            keys.append(key)
    candidates = []
    for r in shown:
        fb, fit = feedback(r, ctx, k), r['fit']
        if fit == 2 and r is not b:
            # 本命は 1 台だけ。同じく条件を満たす機種は「比べる候補」にして、本命との違いを書く
            fit = 1
            fb = fb.replace('条件をすべて満たします。', '条件は満たします。')
            if var.get('preferBy') == 'size':
                fb += f"ただ、{b['c']['name']} の方が画面が大きく、見やすさでまさります。"
            elif var.get('preferBy') == 'gpuRank':
                fb += f"ただ、{b['c']['name']} の方が GPU の性能が上で、ゲームがよりなめらかに動きます。"
            elif r['c']['price'] > b['c']['price']:
                fb += f"ただ、{b['c']['name']} の方が {r['c']['price'] - b['c']['price']:.0f} 万円ほど安く、同じ条件を満たします。"
            else:
                fb += f"ただ、条件への合い方は {b['c']['name']} の方が上です。"
        candidates.append(dict(id=r['c']['id'], name=r['c']['name'], specs=RULES.specs(r['c']), price=r['c']['priceLabel'], fit=fit, feedback=fb,
                               checks=checks_of(r, keys, ctx)))
    first = var.get('firstKeys', keys[:1])
    points = [dict(id='', key=key, text=RULES.POINT[key](b['c'], ctx), relevant=True, bestFirst=key in first) for key in keys[:4]]
    seed = sum(map(ord, t['id'] + var['id']))
    for i in range(2):
        points.append(dict(id='', key='filler', text=RULES.FILLER[(seed + i * 3) % len(RULES.FILLER)], relevant=False, bestFirst=False))
    order = sorted(range(len(points)), key=lambda i: (seed * (i + 7)) % 11)
    talk = []
    for n, i in enumerate(order):
        p = dict(points[i]); p['id'] = f't{n + 1}'; talk.append(p)

    concern = render(t['concerns'][var['concern']], ctx)
    ordered = [p for p in talk if p['bestFirst']] + [p for p in talk if p['relevant'] and not p['bestFirst']]
    flow = [f"店員から声をかける。「{APPROACH['bases'][t['id']]['model']}」", render(t['flowAsk'], ctx),
            f"{b['c']['name']} を本命に、{near['c']['name']} を比べる 1 台にする。",
            '「' + '」→「'.join(RULES.KEY_LABEL[p['key']] for p in ordered) + '」の順に話す。',
            render(t['closing'], ctx)]
    remember = [render({x: y for x, y in r.items() if x != 'when'}, ctx) for r in t['remember'] if when_ok(r, chosen)][:3]

    # お客様の性格 / customer mood
    mood_id = var.get('mood', 'normal')
    mood = COMMON['moods'][mood_id]
    known = list(t.get('knownTerms', []))
    opening = render(t['opening'], ctx) if isinstance(t['opening'], list) else [render(t['opening'], ctx)]
    # お客様の持ち時間：ふつうの質問 1 回分を perTurn として数える / the customer's time, in units of one question
    max_turns = var.get('maxTurns', t.get('maxTurns', 6)) + mood.get('patienceDelta', 0)
    patience = max_turns * COMMON['patience']['perTurn']
    if mood_id == 'quiet':
        for d in responses.values():
            d['text'] = list(dict.fromkeys(first_sentence(x) for x in d['text']))
        opening = list(dict.fromkeys(first_sentence(x) for x in opening))
    if mood.get('openingSuffix'):
        opening = [o + mood['openingSuffix'] for o in opening]
    if mood_id == 'researched':
        known = sorted(set(known) | set(COMMON['jargon']))
        if t.get('researched'):
            r2 = dict(t['researched'])
            if isinstance(r2['text'], str):
                r2['text'] = [r2['text']]
            responses['spec_jargon'] = render(r2, ctx)
    # 雑談 / small talk
    chat = COMMON['chat']
    asides = [render(a, ctx) for a in t.get('asides', [])] if mood['asideTurns'] else []
    if mood_id == 'quiet':
        asides = [dict(a, text=first_sentence(a['text']), follow=first_sentence(a['follow'])) for a in asides]
    chat_ids = {i['id'] for i in INTENTS if i.get('kind') == 'chat'}
    if mood_id == 'hurried':
        # 時間がないお客様は、雑談に付き合わない / a hurried customer does not join small talk
        for iid in chat_ids & set(responses):
            responses[iid] = dict(text=[chat['hurriedAnswer']], reveals=[], quality='weak', feedback=chat['notes']['hurried'], rapport=0)
    story = t.get('story') if mood['confideAt'] < 99 else None
    if story:
        needs.append(dict(id='story', label=render(story['label'], ctx), weight=1, via='rapport'))

    # 予算のメモには、聞けた金額を書く / the memo shows the amount itself
    price = next((c['text'] for c in RULES.conditions_of(keys, k, ctx) if c['key'] == 'budget'), None)
    for n in needs:
        if n['id'] == 'budget' and price and '万円' not in n['label']:
            n['label'] = price

    # お客様からの逆質問 / questions the customer asks
    asks = []
    for a in t.get('customerAsks', []):
        if when_ok(a, chosen):
            asks.append(render({x: y for x, y in a.items() if x != 'when'}, ctx))

    sid = f"{t['id']}-{var['id']}"
    return dict(
        id=sid, base=t['id'], variant=var['title'], title=t['title'], params=labels,
        summary=render(t['summary'], ctx), situation=render(t['situation'], ctx),
        difficulty=var.get('difficulty', t.get('difficulty', 1)),
        persona=dict(people=people, defaultSpeaker=render(t.get('defaultSpeaker', 'お客様'), ctx), knownTerms=known,
                     knows=render(t['knows'], ctx), doesNotKnow=t['doesNotKnow'] if mood_id != 'researched' else '用語は少し知っているが、自分の使い方に何が合うかは分からない',
                     honestWorry=render(t['honestWorry'], ctx),
                     mood=dict(id=mood_id, label=mood['label'], note=mood['note']), asides=asides,
                     asideTurns=mood['asideTurns'] if asides else [], confide=render(story['line'], ctx) if story else '',
                     confideAt=mood['confideAt'], chatRunLimit=mood['chatRunLimit'], nudge=chat['nudge'][mood_id],
                     patience=patience, cues=render(t['cues'], ctx)),
        approach=approach_of(t['id'], chosen, mood_id),
        opening=opening,
        needs=needs, responses=responses, customerAsks=asks,
        proposal=dict(rules=k, conditions=RULES.conditions_of(keys, k, ctx), candidates=candidates, talkPoints=talk),
        concern=concern, closing=closing_of(t['id'], var['id']), modelFlow=flow, remember=remember,
    )


def approach_of(base, chosen, mood_id):
    """声をかける前に見える様子。用件は書かない。 / What the clerk can see before speaking: no needs, only behaviour."""
    a = APPROACH['bases'][base]
    look = a['looks'][chosen[a['param']]] if a.get('param') else a['looks']['_']
    return dict(look=look['look'], seen=look['seen'], come=look['come'], cue=APPROACH['cues'][mood_id], target=a['target'],
                words=a['words'], signal=a['signal'], model=a['model'], ready=bool(a.get('ready')) or mood_id in ('chatty', 'hurried'))


def closing_of(base, vid):
    """締めの会話：どの種類にするかと、お客様のひと言。 / Which closing conversation a scenario ends with."""
    pid = CLOSING['assign'][base][vid]
    p = next(x for x in CLOSING['patterns'] if x['id'] == pid)
    return dict(id=pid, line=p['line'].get(base, p['line']['default']), again=p.get('againBy', {}).get(base, p['again']))


def main(check=False, dept='pc'):
    use(dept)
    out, index = {}, []
    for tp in sorted(TEMPLATES.glob('*.json')):
        t = json.loads(tp.read_text(encoding='utf-8'))
        for var in t['variants']:
            try:
                s = build(t, var)
            except (KeyError, ValueError) as e:
                raise SystemExit(f'{t["id"]}-{var["id"]}: {e}')
            out[f'{s["id"]}.json'] = s
            index.append(dict(id=s['id'], base=s['base'], title=s['title'], variant=s['variant'], difficulty=s['difficulty'],
                              summary=s['summary']))
    note = '機種はすべて練習用の架空のものです。価格は練習用の目安で、実際の販売価格ではありません。'
    out['index.json'] = dict(version='2026-12-01', note=note, count=len(index), scenarios=index)
    text = {n: json.dumps(v, ensure_ascii=False, indent=1) + '\n' for n, v in out.items()}
    if check:
        stale = [n for n, s in text.items() if not (OUT / n).exists() or (OUT / n).read_text(encoding='utf-8') != s]
        extra = [p.name for p in OUT.glob('*.json') if p.name not in text]
        if stale or extra:
            raise SystemExit(f'db/scenarios が型と合っていません。python3 tools/generate.py を流してください。{stale + extra}')
        print(f'場面 {len(index)} 件：型と一致')
        return
    OUT.mkdir(parents=True, exist_ok=True)
    for p in OUT.glob('*.json'):
        if p.name not in text:
            p.unlink()
    for n, s in text.items():
        (OUT / n).write_text(s, encoding='utf-8')
    print(f'場面 {len(index)} 件を作りました')


if __name__ == '__main__':
    for d in DEPTS:
        main(check='--check' in sys.argv, dept=d)
