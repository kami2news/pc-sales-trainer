"""会話 DB の当てはめ（参照実装）。アプリ（Dart）は同じ手順で作る。
Reference matcher for the conversation DB. The Dart app follows the same steps.

使い方 / Usage:
  python3 tools/matcher.py "毎日大学に持っていきますか"            当てはめだけ
  python3 tools/matcher.py --reply student-a "毎日大学に持っていきますか"  お客様の返事まで
  python3 tools/matcher.py --ask student-a mac "大学の案内を一緒に確認しましょう"  逆質問への答えの採点
"""
import json, os, re, sys, unicodedata
from pathlib import Path

# 買い場は環境変数 DEPT で選ぶ（pc・camera・printer） / choose the department with the DEPT variable
DEPT = os.environ.get('DEPT', 'pc')
ROOT = Path(__file__).resolve().parent.parent / ('db' if DEPT == 'pc' else 'db/' + DEPT)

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
    for a, b in COMMON.get('polite', []):  # ていねい語・くだけた語をふつうの形に / flatten polite and casual forms
        s = s.replace(a, b)
    for a, b in COMMON['synonyms']:
        s = re.sub(re.escape(unicodedata.normalize('NFKC', a)), b, s, flags=re.IGNORECASE)
    s = s.lower()
    s = _kata_to_hira(s)
    s = s.replace('ー', '') if False else s
    s = _PUNCT.sub('', s)
    if strip_endings:
        # 文の頭のつなぎ言葉を落とす / drop leading fillers such as ちなみに・えっと
        changed = True
        while changed:
            changed = False
            for f in COMMON.get('fillers', []):
                f2 = _kata_to_hira(f)
                if s.startswith(f2) and len(s) > len(f2) + 3:
                    s = s[len(f2):]
                    changed = True
        for e in COMMON['endings']:
            e2 = _kata_to_hira(e)
            if len(s) > len(e2) + 2 and s.endswith(e2):
                s = s[: -len(e2)]
                break
    return s

def _flat(text):
    s = unicodedata.normalize('NFKC', text)
    for a, b in COMMON.get('polite', []):
        s = s.replace(a, b)
    return s


def bigrams(s):
    return {s[i:i + 2] for i in range(len(s) - 1)} if len(s) > 1 else {s}

def dice(a, b):
    A, B = bigrams(a), bigrams(b)
    if not A or not B:
        return 0.0
    return 2 * len(A & B) / (len(A) + len(B))

_PREP = None
PRIO = {i['id'] for i in INTENTS if i.get('priority')}
WHOLE = {i['id'] for i in INTENTS if i.get('priority') is True}  # 文が分かれていても全体で 1 つに当てる / matched on the whole text
TOPIC = PRIO | {i['id'] for i in INTENTS if i.get('topic')}  # 話しかけでも本題として数える / counts as on-topic
EXPLAINS = {i['id'] for i in INTENTS if i.get('explains')}  # 言い換えて話しているので用語の注意を出さない / no jargon tip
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

KIND = {i['id']: i.get('kind', 'ask') for i in INTENTS}
_SENT = re.compile(r'[。！？!?\n]+')
_SENTK = re.compile(r'([。！？!?\n]+)')


ECHO = {i['id'] for i in INTENTS if i.get('echo')}
_QEND = re.compile(r'(か|かな|かね|でしょう|でしょうか|ですかね)$')
_ECHOEND = re.compile(r'(ね|よね|ねえ)$')
_ASKEND = re.compile(r'(くださいね|下さいね)$')  # 頼む言い方は聞き返しではない / a request is not a repeat-back


def is_echo(sentence, mark=''):
    """「動画編集ですね」のような、お客様の言葉の聞き返し（復唱）か。「？」や「〜か」で終わる文は質問。
    True if the sentence repeats back what the customer said (ends in ね, no question mark)."""
    if '?' in mark or '？' in mark:
        return False
    s = _PUNCT.sub('', unicodedata.normalize('NFKC', sentence))
    return bool(_ECHOEND.search(s)) and not _QEND.search(s) and not _ASKEND.search(s)


def _demote(hits, sentence, mark=''):
    """聞き返しの文が聞くための聞きたいことに当たったら、相づちとして扱う / a repeat-back is acknowledgement, not a question"""
    if (not hits or hits[0] in ECHO) and is_echo(sentence, mark):
        return ['acknowledge']
    return hits


def _no_jargon(hits):
    """言い換えて説明している回は、「専門用語で聞いた」と数えない / explaining is not asking in jargon"""
    return [h for h in hits if h != 'spec_jargon'] if EXPLAINS & set(hits) else hits


ACTION = {i['id'] for i in INTENTS if i.get('action')}  # 見せる・触ってもらう動作
SOCIAL = {'greet', 'acknowledge', 'thanks', 'wait'}  # 受け止めや声かけだけのもの / courtesies that carry no question
_ASKEND2 = re.compile(r'(か|かね|かな|でしょう|っけ|かしら)$')
_TELLEND = re.compile(r'(です|ます|ました|ません|でした|ですよ|ますよ|ですよね|ますよね|ですね|ますね|んで|ので|から)$')
_TAIL = re.compile(r'.*(?:けど|けれど|ので|んで|が|から)、')


_OPENA = re.compile(r'(どんな|どう(?!ぞ|も)|どの(?!よう|メーカー|機種)|どこ(?!でも)|どちら(?!でも|も)|どれ(?!でも|も)|誰|いつ(?!でも)|何(?!か|でも|度か)|なに(?!か)|いくら(?!でも)|いくつ(?!か)).*(ます|です|ました)$|(って|とか|ところ|こと|もの|くらい).*(あります|います|ありました|されます|使います|ですか)$|(って|とか|何か).*(てます|分かります)$|たりします$')
_CLOSEDA = re.compile(r'か(は|で|に|を|が|も|によ|どうか)|ください|ますので|ますから|変わ|決まり|で決ま|次第|できます|こともあります|場合|私|僕|うち|当店|こちら|お店|みなさん')


def _open_ask(sentence):
    """「？」を付けない話し方（音声入力など）も、聞く言葉と「〜ます」で終われば質問とみなす。 / A question word plus a plain ending"""
    s = _PUNCT.sub('', _flat(sentence))
    return len(s) <= 32 and bool(_OPENA.search(s)) and not _CLOSEDA.search(s)


def asks(sentence, mark=''):
    """質問や、聞かせてほしいと頼む文か。 / Is this sentence a question or a request to be told?"""
    if '？' in mark or '?' in mark or (not mark and _open_ask(sentence)):
        return True
    s = normalize(sentence, strip_endings=False)
    return bool(_ASKEND2.search(s)) or any(normalize(w, strip_endings=False) in s for w in COMMON['askWords'])


def split_parts(text):
    """文と、その終わりの記号の組。「あれ？」のような引用の中の？は、質問の印にしない。"""
    bits = _SENTK.split(text)
    out = []
    for i in range(0, len(bits), 2):
        mark = bits[i + 1] if i + 1 < len(bits) else ''
        if i + 2 < len(bits) and bits[i + 2][:1] in ('」', '』'):
            mark = ''
        if normalize(bits[i]):
            out.append((bits[i], mark))
    return out


def ask_part(text):
    """質問の文だけを取り出す（お客様の質問に答えたあと、続けて聞いた分）。 / Only the sentences that ask something."""
    return ''.join(p + (m or '。') for p, m in split_parts(text) if asks(p, m))


def _is_ask(iid):
    return KIND[iid] == 'ask' and iid not in SOCIAL


def _ask_hits(sentence):
    """質問の文の当てはめ。前置き（〜けど、）のあとを先に見る。 / Match the part after a lead-in first."""
    tail = _TAIL.sub('', sentence)
    for t in ([tail] if tail != sentence and len(normalize(tail)) >= 4 else []) + [sentence]:
        h = match_one(t, _is_ask)
        if h:
            return h
    return []


# お客様から聞き出すための話題。説明や共感の文に言葉が出ただけでは、聞いたことにしない
# Topics that only make sense as questions: a statement that mentions them does not count as asking
HEARING = {'volume', 'paper', 'quality', 'scan', 'current_printer', 'ink_cost', 'connect', 'wear', 'subject_far', 'current_cam', 'lens', 'edit', 'video', 'selfie', 'purpose', 'purpose_more', 'carry', 'place', 'current_pc', 'pain', 'user', 'budget', 'deadline', 'years', 'data',
           'peripherals', 'software', 'screen', 'experience', 'preference', 'worry', 'internet', 'game'}
_TELLS = re.compile(r'(ます|です|ました|でした|ません|ですね|ますね|ましたね|ですよ|ますよ|ですよね|ますよね|ください|くださいね)$')


def is_telling(text):
    """質問が 1 つもなく、どの文も言い切っているか。 / Every sentence is a plain statement"""
    parts = split_parts(text)
    return bool(parts) and all(not asks(p, m) and _TELLS.search(_PUNCT.sub('', _flat(p))) for p, m in parts)


def _prefer_ask(text, h):
    """質問の文に、相づちや説明の言葉がまざっていても、聞いたことのほうを受け取る。 / A question containing a nod is still a question"""
    p = split_parts(text)
    if not h or len(p) != 1 or not asks(*p[0]):
        return h
    ex = h[0] == 'explain' and not jargon(text) and not _PUNCT.sub('', _flat(text)).endswith('ね')
    if not ex and h[0] not in ('acknowledge', 'thanks'):
        return h
    return _ask_hits(p[0][0])[:1] or h


def match(text):
    """聞きたいことの id の並び。言い切りの文だけなら、聞き出す話題は外す。"""
    h = _prefer_ask(text, match_all(text))
    if h and is_telling(text):
        h = [x for x in h if x not in HEARING] or match_one(text, lambda i: i not in HEARING)[:1]
    return h


def match_all(text):
    """当てはまった聞きたいことの id の並び（多くて 3 つ）。無ければ空。
    文ごとに分け、質問の文があればそこを優先する。説明や雑談に出てきた言葉は、質問とは受け取らない。
    「動画編集ですね」のような聞き返しは、質問ではなく相づちとして扱う。
    Split into sentences; when one of them asks something, only that sentence decides what was asked."""
    parts = split_parts(text)
    whole = match_one(text)
    one = _demote(_no_jargon(whole), text, parts[-1][1] if parts else '')
    if len(parts) <= 1:
        # 1 文なら全体で当てる。前置き（〜けど、）があるときだけ、そのあとの質問を先に見る
        if parts and _TAIL.match(text) and asks(*parts[0]) and not (whole and whole[0] in WHOLE):
            return _no_jargon((_ask_hits(parts[0][0])[:1] + [h for h in one if not _is_ask(h)])[:3]) or one
        return one
    qs = [(p, m) for p, m in parts if asks(p, m)]
    got = []
    for p, m in qs:
        for h in _ask_hits(p)[:1]:
            if h not in got:
                got.append(h)
    if qs and not got:
        # 「表計算のソフトで値段が変わります。そのへん、使います？」は、直前の文とあわせて受け取る / resolve "that" from the sentence before
        i = parts.index(qs[-1])
        if i and not match_one(qs[-1][0]):
            got = _ask_hits(parts[i - 1][0] + '。' + qs[-1][0])[:1]
    if whole and whole[0] in WHOLE and not got:
        return one
    other = []
    for p, m in parts:
        for h in _demote(match_one(p), p, m)[:1]:
            if h in ACTION and _ECHOEND.search(_PUNCT.sub('', p)):
                continue  # 「値札を見て固まりましたよね」は、見せる動作ではない / a remark, not an action
            if h not in other + got and (not qs or not _is_ask(h)):
                other.append(h)
    if whole and whole[0] in WHOLE and whole[0] != 'summarize' and whole[0] not in other:
        other.insert(0, whole[0])
    if qs and not got and set(other) <= SOCIAL:
        return [h for h in other if h == 'greet'][:1]  # 質問が分からないまま、相づちだけ返さない / never answer an unread question with a nod
    lead = [h for h in other if h in PRIO][:1]  # 説明のひと言は先に、質問の答えはそのあとに / a cue phrase first, then the question
    return _no_jargon((lead + got + [h for h in other if h not in lead])[:3])


def match_one(text, only=None):
    """1 つの文の当てはめ（多くて 2 つ）。無ければ空。"""
    w = COMMON['match']
    n, scored = score_all(text)
    if only:
        scored = [x for x in scored if only(x[1])]  # 質問の文は、質問どうしだけで比べる / questions compete with questions only
    hits = []
    # まとめ・説明は話題の言葉を含みやすいので、決め手の言葉があれば先に置く
    # summarize / explain contain topic words, so their cue words take priority
    for k, row in enumerate(scored):
        if row[1] in PRIO and row[3] > 0 and row[0] >= w['threshold']:
            scored = [row] + scored[:k] + scored[k + 1:]
            break
    if scored and scored[0][0] >= w['threshold']:
        hits.append(scored[0][1])
        for s, iid, ex, kw in scored[1:3]:
            # 本題の文に、雑談はおまけで付けない / no small talk as a by-product of a question
            if s >= w['secondaryThreshold'] and kw and not (KIND[iid] == 'chat' and KIND[hits[0]] != 'chat'):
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


def new_state():
    """会話のあいだ持ち回る状態。rapport：打ち解け度、aside：返事待ちのお客様の雑談の番号（-1 はなし）、
    run：本題のない雑談が続いた回数、chats：店員からの雑談の回数、shown：出したお客様の雑談の数、confided：打ち明けたか、nudged：本題に戻された回数、
    patience：お客様の持ち時間（最初の回に場面の値が入る）、stage：持ち時間の段階（0〜3）、over：時間切れ"""
    return dict(rapport=0, aside=-1, run=0, chats=0, shown=0, confided=False, nudged=0, stage=0, over=False)


def spend(sc, st, cost, lines, notes):
    """お客様の持ち時間を減らし、段階が進んだらしぐさや「そろそろ…」を足す。
    Spend the customer's time; when it crosses a stage, add a gesture, a wrap-up request or the last word."""
    pe, P = sc['persona'], COMMON['patience']
    st.setdefault('patience', pe['patience'])
    st['patience'] -= cost
    r = st['patience'] / pe['patience']
    stage = 3 if st['patience'] <= 0 else 2 if r <= P['stages'][1] else 1 if r <= P['stages'][0] else 0
    if stage > st['stage']:
        key = ['', 'act', 'wrap', 'over'][stage]
        lines.append(dict(speaker='' if key == 'act' else pe['defaultSpeaker'], text=pe['cues'][key], kind=key))
        if key == 'over':
            notes.append(dict(intent=None, quality='tip', feedback=P['notes'][key]))  # しぐさには注意を出さない。気づけるかを見る / gestures carry no hint
        st['stage'] = stage
        if stage == 3:
            st['over'] = True
            st['aside'] = -1


def is_question(text):
    """質問の形か。質問でない説明は、分からなくても聞き返さない / a statement is never met with a request to repeat"""
    if '?' in text or '？' in text:
        return True
    s = _PUNCT.sub('', unicodedata.normalize('NFKC', text))
    return bool(re.search(r'(か|かね|かな|でしょう)$', s)) or len(s) <= 4


def is_noise(text):
    return not re.search(r'[ぁ-んァ-ヶ一-龠]{2}', text) or bool(re.search(r'(.)\1{7}', text))


def heard_enough(sc, ids):
    return coverage(sc, ids) >= COMMON['patience']['enough']


def reply(scenario_id, text, asked=(), revealed=(), turn=1, state=None):
    """お客様の返事と評価を、DB の決まった文から組み立てる。
    asked：これまでに当たった聞きたいこと、revealed：聞き出せた要望、turn：何回目のやりとりか（1 から）、
    state：new_state() の形（返り値の state を次の回に渡す）"""
    sc = scenario_id if isinstance(scenario_id, dict) else load_json(ROOT / 'scenarios' / f'{scenario_id}.json')
    st = dict(state or new_state())
    pe, chat = sc['persona'], COMMON['chat']
    who = pe['defaultSpeaker']
    asked = set(asked)
    hits = match(text)
    if any(h not in SOCIAL for h in hits):
        hits = [h for h in hits if h != 'greet']  # 本題を聞かれたら、来店の用件をもう一度言わない / the topic wins over the greeting
    biz = [h for h in hits if KIND[h] not in ('talk', 'chat') or h in TOPIC]
    lines, reveals, notes = [], [], []

    # お客様の雑談への返し / reacting to the customer's small talk
    aside_open = st['aside'] >= 0
    if aside_open:
        n = normalize(text, strip_endings=False)
        cue = any(normalize(c, strip_endings=False) in n for c in chat['cues'])
        told = normalize(''.join(p + '。' for p, m in split_parts(text) if not asks(p, m)), strip_endings=False)
        cue = cue and (not biz or any(normalize(c, strip_endings=False) in told for c in chat['cues']))  # 質問の中の言葉は、受け止めに数えない
        received = cue or not biz or any(KIND[h] == 'chat' or h == 'acknowledge' for h in hits)
        noise = not hits and not cue and is_noise(text)  # 絵文字や 1 文字だけの入力は、受け止めたことにしない / noise is not a reaction
        if noise:
            pass
        elif received:
            st['rapport'] += 1
            notes.append(dict(intent=None, quality='good', feedback=chat['notes']['asideBack' if biz else 'asideOnly']))
            if not biz:
                lines.append(dict(speaker=who, text=pe['asides'][st['aside']]['follow'], kind='follow'))
        else:
            notes.append(dict(intent=None, quality='tip', feedback=chat['notes']['asideIgnored']))
        if not noise:
            st['aside'] = -1
    if not hits and not lines and not is_question(text):
        lines = [dict(speaker=who, text=COMMON['heard'][0])]
        notes.append(dict(intent=None, quality='info', feedback=COMMON['heardFeedback']))
        spend(sc, st, COMMON['patience']['cost']['chat'], lines, notes)
        return dict(intents=[], lines=lines, reveals=[], notes=notes, state=st)
    if not hits and not lines:
        lines, notes = [dict(speaker=who, text=COMMON['fallback'][0])], notes + [dict(intent=None, quality='miss', feedback=COMMON['missFeedback'])]
        spend(sc, st, COMMON['patience']['cost']['miss'], lines, notes)
        return dict(intents=[], lines=lines, reveals=[], notes=notes, state=st)

    # 2 つ当たったら、まだ聞いていない方を先にする / when two match, answer the new one first
    if len(hits) > 1 and hits[0] in asked and hits[1] not in asked:
        hits = [hits[1], hits[0]] + hits[2:]
    # 雑談には先に答える（「寒いですね。今日は…」→ 寒さの返事が先）/ answer small talk first
    hits = [h for h in hits if KIND[h] == 'chat'] + [h for h in hits if KIND[h] != 'chat']
    answered, repeat, cool = [], False, False
    for iid in list(hits):
        if iid in asked and (answered or (biz and KIND[iid] == 'chat')):
            continue  # 2 番目以降が聞き済みなら、くり返さない / don't repeat an already-answered secondary hit
        if lines and not biz:
            continue  # 雑談を受け止めただけの回は、お客様の返しで足りる / the follow line is the answer
        if biz and KIND[iid] == 'talk' and iid not in TOPIC:
            answered.append(iid)
            continue  # 本題があれば、相づちやお礼には答えない / no reply to a bare cue when there is a question
        base = next(i for i in INTENTS if i['id'] == iid)
        r = sc['responses'].get(iid)
        quality, fb = None, None
        after = base.get('afterHearing')
        if after and coverage(sc, revealed) >= after['minCoverage']:
            # 十分に聞いたあとの提案は、良い提案として扱う / proposing after enough hearing is good
            r = sc['responses'].get(after['answerKey']) or dict(text=[after['genericAnswer']], reveals=[])
            quality, fb = after['quality'], r.get('feedback') or after['feedback']
            iid = after['answerKey']
        if r is None:
            r = dict(text=[base['genericAnswer']], reveals=[])
        t = r['text'][0] if isinstance(r['text'], list) else r['text']
        if KIND.get(iid) == 'chat' and iid in asked:
            r = dict(r, reveals=[], feedback=chat['notes']['again'], quality='good')
            t = COMMON['repeatPrefix'] + t
        elif iid in asked and r.get('reveals'):
            t = COMMON['repeatPrefix'] + t
            repeat = True
        if KIND.get(iid) == 'chat':
            st['chats'] += 1
            if iid not in asked and r.get('rapport', 1):
                st['rapport'] += r.get('rapport', 1)
            cool = cool or not r.get('rapport', 1)  # 雑談どころではないお客様は、その回に打ち明けない / no confiding right after a cold reply
        if not (KIND.get(iid) == 'chat' and r.get('rapport') == 0 and biz):
            lines.append(dict(speaker=r.get('speaker', who), text=t))  # 急ぐお客様は本題にだけ答える / hurried: answer the question only
        reveals += r.get('reveals', [])
        q = quality or r.get('quality', base['defaultQuality'])
        notes.append(dict(intent=iid, quality=q, feedback=fb or r.get('feedback') or base.get('feedback') or ''))
        answered.append(iid)
    hits = answered or hits

    # 雑談が続いたら、お客様が本題に戻す / too much small talk: the customer steers back
    st['run'] = 0 if biz else st['run'] + 1
    extra = None
    if st['run'] >= pe.get('chatRunLimit', 2):
        extra = dict(speaker=who, text=pe['nudge'], kind='nudge')
        notes.append(dict(intent=None, quality='tip', feedback=chat['notes']['overChat']))
        st['nudged'] += 1
        st['run'] = 0
    elif pe.get('confide') and not st['confided'] and not cool and turn >= 2 and st['rapport'] >= pe.get('confideAt', 2):
        # 打ち解けると、自分から話してくれる / at ease, the customer volunteers something
        extra = dict(speaker=who, text=pe['confide'], kind='confide')
        reveals.append('story')
        notes.append(dict(intent=None, quality='key', feedback=chat['notes']['confide']))
        st['confided'] = True
    elif st['shown'] < len(pe.get('asides') or []) and turn in (pe.get('asideTurns') or []):
        extra = dict(speaker=who, text=pe['asides'][st['shown']]['text'], kind='aside')
        st['aside'] = st['shown']
        st['shown'] += 1
    if extra:
        lines.append(extra)
    if casual(text) and not st.get('casual'):
        st['casual'] = True  # 話し方の注意は、1 つの会話で 1 回だけ / say it once per conversation
        notes.append(dict(intent=None, quality='tip', feedback=COMMON['casualTip']))
    j = [x for x in jargon(text) if x not in pe.get('knownTerms', [])]
    if j and 'spec_jargon' not in hits and not EXPLAINS & set(hits):
        notes.append(dict(intent=None, quality='tip', feedback=f'「{j[0]}」はお客様の言葉に言い換えると伝わります。'))
    # 持ち時間：本題の質問 1 回で ask、雑談は軽め。まずい聞き方・くり返し・雑談のしすぎで多く減る
    c = COMMON['patience']['cost']
    cost = c['ask'] if biz else (c['chatHurried'] if pe['mood']['id'] == 'hurried' else c['chat'])
    if any(x['quality'] in ('weak', 'tip') for x in notes): cost += c['weak']
    if repeat: cost += c['repeat']
    if extra and extra['kind'] == 'nudge': cost += c['nudge']
    if st['rapport'] >= 2: cost -= c['rapportBonus']
    spend(sc, st, cost, lines, notes)
    if st['over'] and heard_enough(sc, list(revealed) + reveals):  # 大事なことを聞けていれば、時間切れを失敗と言わない
        for x in notes:
            if x['feedback'] == COMMON['patience']['notes']['over']:
                x.update(quality='good', feedback=COMMON['patience']['notes']['overOk'])
    return dict(intents=hits, lines=lines, reveals=sorted(set(reveals)), notes=notes, state=st)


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


_NEGA = re.compile(r'^.{0,10}?(とは(言|い)|とは限|とはかぎ|とまでは|わけでは|わけじゃ|保証は|約束は)')


def judge_ask(ask, answer):
    """逆質問への店員の答えを採点する。ng に当たれば 0 点。points の当たりが need 以上で 2 点、1 つ以上で 1 点。"""
    n = normalize(answer, strip_endings=False)

    def has(k):  # そろえて空になった言葉は、当たりにしない / a keyword that normalizes to nothing never matches
        k = normalize(k, strip_endings=False)
        return bool(k) and k in n

    def bad(k):  # 「必ずできるとは言えません」のような打ち消しは、言い切りと数えない / a negated promise is not a promise
        k = normalize(k, strip_endings=False)
        return bool(k) and any(not _NEGA.search(n[m.end():m.end() + 16]) for m in re.finditer(re.escape(k), n))

    for g in ask.get('ng', []):
        if any(bad(k) for k in g['keywords']):
            return dict(score=0, covered=[], missing=[p['label'] for p in ask['points']], feedback=g['feedback'], model=ask['model'])
    covered = [p['label'] for p in ask['points'] if any(has(k) for k in p['keywords'])]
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


def judge_closing(pattern, pressure, answer):
    """締めの答えの採点。急がせる言い方は、どの種類でも 0 点。 / Pressure lines always score 0."""
    return judge_ask(dict(pattern, ng=pattern.get('ng', []) + [pressure]), answer)


# ---- 声かけ / the first approach ----
APPROACH = load_json(ROOT / 'common' / 'approach.json')
_NOTPUSH = re.compile(r'(決め|買わ|買い|契約し)なく')
_OPENQ = re.compile(r'用ですか|どんな|どういう|どういった|どのような|何に使|なにに使|何用|どうされ|どうかされ')


_VAGUE = re.compile(r'(何か|なにか|なんか)(お手伝い|お困り|手伝)|(お伺い|伺い|お聞き)(し)?ましょう')
_HELLO = re.compile(r'^(いらっしゃいませ|こんにちは|こんばんは|おはようございます|あ、じゃあ|あ|えっと|えーっと|あのー?|その(?=、)|ちなみに|では|ってことは|すみません)[、。!！…]*')
_POINT = re.compile(r'^(それ|これ|その|この|そちら|こちら|あちら)(?![、,]?(あと|後|へん|辺|近|たび|度|節))(?!、)|^(それ|これ|そちら|こちら)、')


def points_at(ap, text):
    """目の前のものを指しているか。 / Does the line point at what the customer is looking at?"""
    if _POINT.search(re.sub('^すみません、', '', _HELLO.sub('', text))):
        return True
    return is_telling(text) and any(w in ap['target'] and w in text for w in ('ノート', 'パソコン', 'ゲーミング', '展示機', 'ポップ', 'カメラ', 'レンズ', '箱', '棚', 'ズーム'))


def approach_kind(ap, text):
    """店員のひと言が、どの種類の声かけか。ap は場面の approach。 / Which kind of opener this line is."""
    n = normalize(_NOTPUSH.sub('', text), strip_endings=False)

    def has(ks):
        return any(k2 and k2 in n for k2 in (normalize(k, strip_endings=False) for k in ks))
    K = APPROACH['kinds']
    if has(K['push']['keywords']):
        return 'push'
    vague = bool(_VAGUE.search(text))  # 「何かお手伝いしましょうか」は、見ているものにふれていない / a generic offer
    if has([k for k in K['touch']['keywords'] if not vague or not re.search('手伝|お困り', k)] + ap['words']):
        return 'touch'
    if not vague and points_at(ap, text):
        return 'touch'
    if vague:
        return 'search'
    if has(K['leave']['keywords']):
        return 'leave'
    h = match(text)
    if has(K['search']['keywords']) and not _OPENQ.search(text):
        return 'search'
    if any(_is_ask(x) for x in h) or _OPENQ.search(text):
        return 'ask'
    if any(KIND[x] == 'chat' for x in h):
        return 'chat'
    return 'greet' if has(K['greet']['keywords']) else 'other'


def new_approach():
    return dict(tries=0, push=0, cold=0, left=False, talked=False, greeted=False, touched=False)


def approach_step(ap, st, text, kind=None):
    """声かけ 1 回分。(種類, 結果, 次の状態)。結果は open（話してくれる）・stay（まだ）・lost（離れてしまった）。"""
    k, st = kind or approach_kind(ap, text), dict(st)
    st['tries'] += 1
    out = 'stay'
    if k == 'push':
        st['push'] += 1
        if st['push'] >= 2: out = 'lost'
    elif k == 'touch':
        st['touched'] = True
        out = 'open'
    elif k == 'leave':
        if st['left']: out = 'lost'
        st['left'] = True
    elif k in ('ask', 'search'):
        quiet = ap['cue'] == APPROACH['cues']['quiet']
        ok = ap['ready'] or st['left'] or st['talked'] or (k == 'ask' and not quiet and not st['push'] and not st['cold'])
        if ok: out = 'open'
        else: st['cold'] += 1
    elif k == 'chat':
        st['talked'] = True
    elif k == 'greet':
        st['greeted'] = True
    if out == 'stay' and st['tries'] >= APPROACH['maxTries']: out = 'lost'
    return k, out, st


def approach_score(st):
    P = APPROACH['points']
    return max(P['min'], P['max'] - P['push'] * st['push'] - (0 if st['touched'] else P['noTouch']) - P['cold'] * st['cold'] - (P['slow'] if st['tries'] > 3 else 0))


if __name__ == '__main__':
    if len(sys.argv) >= 4 and sys.argv[1] == '--reply':
        # 続けて渡すと、1 つの会話として順に返す / several lines are played as one conversation
        sc, asked, rev, st = load_json(ROOT / 'scenarios' / f'{sys.argv[2]}.json'), set(), set(), new_state()
        for n, t in enumerate(sys.argv[3:], 1):
            r = reply(sc, t, asked, rev, n, st)
            asked |= set(r['intents']); rev |= set(r['reveals']); st = r['state']
            print('店員：' + t)
            for l in r['lines']:
                print(f"  {l['speaker']}：{l['text']}" + (f"（{l['kind']}）" if l.get('kind') else ''))
            for x in r['notes']:
                print(f"    [{x['quality']}] {x['feedback']}")
            print(f"    打ち解け {st['rapport']}・持ち時間 {st['patience']} / {sc['persona']['patience']}・聞けた {sorted(rev)}")
    elif len(sys.argv) >= 5 and sys.argv[1] == '--ask':
        sc = load_json(ROOT / 'scenarios' / f'{sys.argv[2]}.json')
        a = next(x for x in sc['customerAsks'] if x['id'] == sys.argv[3])
        print(a['line']); print(json.dumps(judge_ask(a, sys.argv[4]), ensure_ascii=False, indent=1))
    else:
        for t in sys.argv[1:] or ['毎日大学に持っていきますか']:
            print(t, '→', match(t), score_all(t)[1][:3])
