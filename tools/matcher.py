"""会話 DB の当てはめ（参照実装）。アプリ（Dart）は同じ手順で作る。
Reference matcher for the conversation DB. The Dart app follows the same steps.

使い方 / Usage:
  python3 tools/matcher.py "毎日大学に持っていきますか"            当てはめだけ
  python3 tools/matcher.py --reply student "毎日大学に持っていきますか"  お客様の返事まで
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
    w = COMMON['match']
    out = []
    for iid, (exs, kws) in _prepared().items():
        ex = max((dice(n, e) for e in exs), default=0.0)
        hit = max((len(k) for k in kws if k and k in n), default=0)
        # 長い（具体的な）キーワードほど強く効かせる / longer keywords count more
        kw = 0.0 if hit == 0 else min(1.0, 0.85 + 0.05 * hit)
        # 例とキーワードの合わせ技と、例だけでの近さの高い方 / best of combined and example-only
        s = max(w['exampleWeight'] * ex + w['keywordWeight'] * kw, w['exampleOnlyWeight'] * ex)
        out.append((s, iid, ex, kw))
    out.sort(reverse=True)
    return n, out

def match(text):
    """当てはまった聞きたいことの id の並び（多くて 2 つ）。無ければ空。"""
    w = COMMON['match']
    n, scored = score_all(text)
    hits = []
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

def reply(scenario_id, text, asked=()):
    """お客様の返事と評価を、DB の決まった文から組み立てる。"""
    sc = load_json(ROOT / 'scenarios' / f'{scenario_id}.json')
    hits = match(text)
    if not hits:
        return dict(intents=[], lines=[dict(speaker=sc['persona']['defaultSpeaker'], text=COMMON['fallback'][0])], reveals=[], notes=[])
    # 答えの言い回しが複数あるときは 1 つ目（アプリは毎回ランダムに選ぶ）/ first phrasing here; the app picks at random
    lines, reveals, notes = [], [], []
    for iid in hits:
        r = sc['responses'].get(iid)
        base = next(i for i in INTENTS if i['id'] == iid)
        if r is None:
            r = dict(text=base['genericAnswer'], speaker=sc['persona']['defaultSpeaker'], reveals=[])
        t = r['text'][0] if isinstance(r['text'], list) else r['text']
        if iid in asked and r.get('reveals'):
            t = COMMON['repeatPrefix'] + t
        lines.append(dict(speaker=r.get('speaker', sc['persona']['defaultSpeaker']), text=t))
        reveals += r.get('reveals', [])
        q = r.get('quality', base['defaultQuality'])
        notes.append(dict(intent=iid, quality=q, feedback=r.get('feedback') or base.get('feedback') or ''))
    if casual(text):
        notes.append(dict(intent=None, quality='tip', feedback=COMMON['casualTip']))
    j = [x for x in jargon(text) if x not in sc['persona'].get('knownTerms', [])]
    if j and 'spec_jargon' not in hits:
        notes.append(dict(intent=None, quality='tip', feedback=f'「{j[0]}」はお客様の言葉に言い換えると伝わります。'))
    return dict(intents=hits, lines=lines, reveals=sorted(set(reveals)), notes=notes)

if __name__ == '__main__':
    if len(sys.argv) >= 4 and sys.argv[1] == '--reply':
        print(json.dumps(reply(sys.argv[2], sys.argv[3]), ensure_ascii=False, indent=1))
    else:
        for t in sys.argv[1:] or ['毎日大学に持っていきますか']:
            print(t, '→', match(t), score_all(t)[1][:3])
