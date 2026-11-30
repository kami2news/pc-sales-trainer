"""会話 DB の当てはめ（参照実装）。アプリ（Dart）は同じ手順で作る。
Reference matcher for the conversation DB. The Dart app follows the same steps.

使い方 / Usage:
  python3 tools/matcher.py "毎日大学に持っていきますか"            当てはめだけ
  python3 tools/matcher.py --reply student-a "毎日大学に持っていきますか"  お客様の返事まで
  python3 tools/matcher.py --ask student-a mac "大学の案内を一緒に確認しましょう"  逆質問への答えの採点
"""
import json, re, sys, unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent / 'db'

def load_json(p):
    return json.loads(Path(p).read_text(encoding='utf-8'))

COMMON = load_json(ROOT / 'common' / 'dictionary.json')
INTENTS = load_json(ROOT / 'common' / 'intents.json')['intents']

_PUNCT = re.compile(r'[\s、。,.!！?？「」『』（）()・…〜~ー\-]+')

def _kata_to_hira(s):
    return ''.join(chr(ord(c) - 0x60) if 'ァ' <= c <= 'ヶ' else c for c in s)

def normalize(text, strip_endings=True):
    """1 NFKC  2 同義語をそろえる  3 小文字  4 カタカナ→ひらがな  5 記号と空白を消す  6 語尾を落とす"""
    s = unicodedata.normalize('NFKC', text)
    for a, b in COMMON['synonyms']:
        s = re.sub(re.escape(unicodedata.normalize('NFKC', a)), b, s, flags=re.IGNORECASE)
    s = s.lower()
    s = _kata_to_hira(s)
    s = s.replace('ー', '') if False else s
    s = _PUNCT.sub('', s)
    if strip_endings:
        for e in COMMON['endings']:
            e2 = _kata_to_hira(e)
            if len(s) > len(e2) + 2 and s.endswith(e2):
                s = s[: -len(e2)]
                break
    return s

def bigrams(s):
    return {s[i:i + 2] for i in range(len(s) - 1)} if len(s) > 1 else {s}

def dice(a, b):
    A, B = bigrams(a), bigrams(b)
    if not A or not B:
        return 0.0
    return 2 * len(A & B) / (len(A) + len(B))

_PREP = None
def _prepared():
    global _PREP
    if _PREP is None:
        _PREP = {
            it['id']: (
                [normalize(e) for e in it['examples']],
                [normalize(k, strip_endings=False) for k in it['keywords']],
            ) for it in INTENTS
        }
    return _PREP

def score_all(text):
    n = normalize(text)
    full = normalize(text, strip_endings=False)  # キーワードは語尾を落とす前の文でも探す / keywords may include the polite ending
    w = COMMON['match']
    out = []
    for iid, (exs, kws) in _prepared().items():
        ex = max((dice(n, e) for e in exs), default=0.0)
        hit = max((len(k) for k in kws if k and (k in n or k in full)), default=0)
        # 長い（具体的な）キーワードほど強く効かせる / longer keywords count more
        kw = 0.0 if hit == 0 else min(1.0, 0.85 + 0.05 * hit)
        # 例とキーワードの合わせ技と、例だけでの近さの高い方 / best of combined and example-only
        s = max(w['exampleWeight'] * ex + w['keywordWeight'] * kw, w['exampleOnlyWeight'] * ex)
        if ex == 1.0:
            s = 1.0  # 言い方の例とまったく同じ / identical to an example
        out.append((s, iid, ex, kw))
    out.sort(reverse=True)
    return n, out

def match(text):
    """当てはまった聞きたいことの id の並び（多くて 2 つ）。無ければ空。"""
    w = COMMON['match']
    n, scored = score_all(text)
    hits = []
    # まとめ・説明は話題の言葉を含みやすいので、決め手の言葉があれば先に置く
    # summarize / explain contain topic words, so their cue words take priority
    prio = {i['id'] for i in INTENTS if i.get('priority')}
    for k, row in enumerate(scored):
        if row[1] in prio and row[3] > 0 and row[0] >= w['threshold']:
            scored = [row] + scored[:k] + scored[k + 1:]
            break
    if scored and scored[0][0] >= w['threshold']:
        hits.append(scored[0][1])
        for s, iid, ex, kw in scored[1:3]:
            if s >= w['secondaryThreshold'] and kw:
                hits.append(iid)
    return hits

def casual(text):
    s = _PUNCT.sub('', unicodedata.normalize('NFKC', text))
    return any(s.endswith(e) for e in COMMON['casualEndings'])

def jargon(text):
    s = unicodedata.normalize('NFKC', text).lower()
    return [j for j in COMMON['jargon'] if j.lower() in s]

def coverage(sc, revealed):
    """聞き出せた要望の重みの割合（0〜1）。"""
    total = sum(n['weight'] for n in sc['needs']) or 1
    return sum(n['weight'] for n in sc['needs'] if n['id'] in set(revealed)) / total


def reply(scenario_id, text, asked=(), revealed=(), turn=1):
    """お客様の返事と評価を、DB の決まった文から組み立てる。
    asked：これまでに当たった聞きたいこと、revealed：聞き出せた要望、turn：何回目のやりとりか（1 から）"""
    sc = load_json(ROOT / 'scenarios' / f'{scenario_id}.json')
    who = sc['persona']['defaultSpeaker']
    hits = match(text)
    if not hits:
        return dict(intents=[], lines=[dict(speaker=who, text=COMMON['fallback'][0])], reveals=[], notes=[])
    # 答えの言い回しが複数あるときは 1 つ目（アプリは毎回ランダムに選ぶ）/ first phrasing here; the app picks at random
    lines, reveals, notes = [], [], []
    # 2 つ当たったら、まだ聞いていない方を先にする / when two match, answer the new one first
    if len(hits) > 1 and hits[0] in asked and hits[1] not in asked:
        hits = [hits[1], hits[0]]
    for n_hit, iid in enumerate(list(hits)):
        if n_hit > 0 and iid in asked:
            # 2 番目に当たった聞きたいことが聞き済みなら、くり返さない / don't repeat an already-answered secondary hit
            hits = [h for h in hits if h != iid]
            continue
        base = next(i for i in INTENTS if i['id'] == iid)
        r = sc['responses'].get(iid)
        quality, fb = None, None
        after = base.get('afterHearing')
        if after and coverage(sc, revealed) >= after['minCoverage']:
            # 十分に聞いたあとの提案は、良い提案として扱う / proposing after enough hearing is good
            r = sc['responses'].get(after['answerKey']) or dict(text=[after['genericAnswer']], reveals=[])
            quality, fb = after['quality'], r.get('feedback') or after['feedback']
            hits = [after['answerKey'] if h == iid else h for h in hits]
        if r is None:
            r = dict(text=[base['genericAnswer']], reveals=[])
        t = r['text'][0] if isinstance(r['text'], list) else r['text']
        if iid in asked and r.get('reveals'):
            t = COMMON['repeatPrefix'] + t
        lines.append(dict(speaker=r.get('speaker', who), text=t))
        reveals += r.get('reveals', [])
        q = quality or r.get('quality', base['defaultQuality'])
        notes.append(dict(intent=iid, quality=q, feedback=fb or r.get('feedback') or base.get('feedback') or ''))
    # 話好きのお客様は、ときどき関係のない話をする / chatty customers wander off now and then
    asides = sc['persona'].get('asides') or []
    if asides and turn % 2 == 0:
        lines.append(dict(speaker=who, text=asides[(turn // 2 - 1) % len(asides)]))
    if casual(text):
        notes.append(dict(intent=None, quality='tip', feedback=COMMON['casualTip']))
    j = [x for x in jargon(text) if x not in sc['persona'].get('knownTerms', [])]
    if j and 'spec_jargon' not in hits:
        notes.append(dict(intent=None, quality='tip', feedback=f'「{j[0]}」はお客様の言葉に言い換えると伝わります。'))
    return dict(intents=hits, lines=lines, reveals=sorted(set(reveals)), notes=notes)


def next_ask(sc, turn, last_intents=(), done=()):
    """このやりとりのあとに、お客様が聞いてくる逆質問（なければ None）。
    afterIntent が当たったときを優先し、なければ afterTurn に達したものを出す。1 問ずつ。"""
    for a in sc.get('customerAsks', []):
        if a['id'] in done:
            continue
        if a['trigger'].get('afterIntent') in last_intents:
            return a
    for a in sc.get('customerAsks', []):
        if a['id'] in done:
            continue
        if 'afterTurn' in a['trigger'] and turn >= a['trigger']['afterTurn']:
            return a
    return None


def judge_ask(ask, answer):
    """逆質問への店員の答えを採点する。ng に当たれば 0 点。points の当たりが need 以上で 2 点、1 つ以上で 1 点。"""
    n = normalize(answer, strip_endings=False)
    for g in ask.get('ng', []):
        if any(normalize(k, strip_endings=False) in n for k in g['keywords']):
            return dict(score=0, covered=[], missing=[p['label'] for p in ask['points']], feedback=g['feedback'], model=ask['model'])
    covered = [p['label'] for p in ask['points'] if any(normalize(k, strip_endings=False) in n for k in p['keywords'])]
    missing = [p['label'] for p in ask['points'] if p['label'] not in covered]
    need = min(ask.get('need', 2), len(ask['points']))
    score = 2 if len(covered) >= need else (1 if covered else 0)
    if score == 2:
        fb = '大事なところを押さえて答えられています。' + (f'「{missing[0]}」も添えるとさらに安心です。' if missing else '')
    elif score == 1:
        fb = f'「{covered[0]}」はできています。「{missing[0]}」も添えましょう。'
    else:
        fb = f'お客様の聞きたいことに届いていません。「{missing[0]}」から答えましょう。'
    return dict(score=score, covered=covered, missing=missing, feedback=fb, model=ask['model'])


if __name__ == '__main__':
    if len(sys.argv) >= 4 and sys.argv[1] == '--reply':
        print(json.dumps(reply(sys.argv[2], sys.argv[3]), ensure_ascii=False, indent=1))
    elif len(sys.argv) >= 5 and sys.argv[1] == '--ask':
        sc = load_json(ROOT / 'scenarios' / f'{sys.argv[2]}.json')
        a = next(x for x in sc['customerAsks'] if x['id'] == sys.argv[3])
        print(a['line']); print(json.dumps(judge_ask(a, sys.argv[4]), ensure_ascii=False, indent=1))
    else:
        for t in sys.argv[1:] or ['毎日大学に持っていきますか']:
            print(t, '→', match(t), score_all(t)[1][:3])
