"""カメラの場面のひな形を書くための部品。形は PC のひな形（db/templates_src）と同じ。
Helpers for authoring camera personas; the shape matches the PC templates."""
import json
from pathlib import Path

OUT = Path(__file__).resolve().parents[1] / 'templates'
G, K, W = 'good', 'key', 'weak'


def R(text, reveals=(), quality=None, feedback=None, speaker=None, when=None):
    d = dict(text=text, reveals=list(reveals))
    for k, v in dict(quality=quality, feedback=feedback, speaker=speaker, when=when).items():
        if v:
            d[k] = v
    return d


def C(id, name, kind, sensor, tele, weight, af, low, price, label, **kw):
    """候補の機種。架空のもの。tele は 35 mm 判換算で寄れる長さ、weight はレンズこみ（コンパクトは電池こみ）の g"""
    d = dict(id=id, name=name, kind=kind, sensor=sensor, tele=tele, weight=weight, af=af, low=low, price=price, priceLabel=label)
    if kind != 'ミラーレス':
        d.update(easy=True, ruled=True)
    else:
        d['ruled'] = False
    d.update(kw)
    return d


P = lambda label, kws: dict(label=label, keywords=kws.split('、'))
NG = lambda label, kws, fb: dict(label=label, keywords=kws.split('、'), feedback=fb)
A = lambda text, follow: dict(text=text, follow=follow)
O = lambda id, score, text, fb: dict(id=id, text=text, score=score, feedback=fb)


def ASK(id, line, trigger, points, model, ng=(), need=2, when=None, speaker=None):
    d = dict(id=id, line=line, trigger=trigger, points=list(points), ng=list(ng), model=model, need=need)
    if when:
        d['when'] = when
    if speaker:
        d['speaker'] = speaker
    return d


V = lambda id, title, difficulty, params, concern, first, **kw: dict(id=id, title=title, difficulty=difficulty, params=params, concern=concern, firstKeys=first, **kw)

# どの場面でも要る答え。場面の側に同じ項目があれば、そちらを使う / fallbacks, overridden per persona
BASE = dict(
    payment=[R('カードで払います。ポイントも使えますか。', [], G)],
    trade_in=[R('下取りに出せるようなものは、持ってないです。', [], G)],
    stock=[R('今日持って帰れたらうれしいですけど、急ぎではないです。', [], G)],
    compare_other=[R('ネットのおすすめ記事は見たんですけど、書いてあることが全部違ってて。', [], G)],
    slr_vs=[R('違いがよく分かってなくて。今はどっちがいいんですか？', [], G, '「今はミラーレスが主流です」とひと言で答え、撮りたいものの話に戻しましょう。')],
    propose=[R('あ、これくらいの大きさなんですね。持ってみてもいいですか？', [], G)],
    closing=[R('うん、これがよさそうです。カードとかも要るんですよね？', [], G)],
    spec_jargon=[R('え…そういう数字は、ちょっと分からないです。', [], W, '撮りたいものと距離を聞けば、必要な性能は店員が判断できます。')],
    push_product=[R('えっと…これは、何がいいんですか？', [], W, '撮りたいものを聞く前だと、距離や重さの条件を見落とします。')],
    show_tag=[R('あ、ボディだけの値段だったんですね。レンズ付きのを見ないといけないのか。', [], G, '値段の誤解を先に防げました。')],
    show_try=[R('わ、もう撮れた。…きれいですね、これ。', [], G, '撮ってもらうと、使う場面を思い浮かべてもらえます。')],
    show_zoom=[R('え、あんな遠くの字まで読めるんですか。', [], G, 'ズームの力が、数字なしで伝わりました。')],
    show_finder=[R('のぞくと、ちゃんとカメラって感じがしますね。', [], G)],
    show_weight=[R('なるほど、レンズが付くとこのくらいなんですね。', [], G, 'レンズこみの重さを体で確かめてもらえました。')],
    explain=[R(['へえ、そういう意味だったんですね。', 'なるほど、それなら分かります。'], [], G, '身近な言葉で伝わりました。次に「お客様の撮り方だと、ここが効きます」まで話しましょう。')],
    tell_enough=[R('よかった。高いのを買わないとだめなのかと思ってました。', [], G, '「いらない」と言えると信頼されます。代わりに何が大事かを続けて話しましょう。')],
    tell_norm=[R('そうなんですね。じゃあミラーレスで見てみます。', [], G)],
    tell_lens=[R('あとから足せるんですね。最初から全部そろえなくていいのは助かります。', [], G, '「今いるもの」と「あとで足せるもの」が分かれて、予算の話がしやすくなりました。')],
    tell_phone=[R('確かに、スマホだと遠くがざらざらになります。', [], G, 'お客様の経験と結びつきました。')],
    next_step=[R('はい、お願いします。', [], G)],
    offer_service=[R('お店で一緒にやってもらえるなら、安心です。', [], G)],
    chat_weather=[R(['ほんと、寒いですね。', '外、風が強かったです。'])],
    chat_congrats=[R('ありがとうございます。')],
    chat_self=[R('へえ、そうなんですね。じゃあ、いろいろ聞けそうです。')],
    wear=[R('普通に、手で持って撮ると思います。', [], G)],
    warranty=[R('落としそうなので、保証はちょっと気になります。', [], G)],
    years=[R('せっかく買うので、長く使いたいです。', [], G)],
    battery=[R('一日もってくれたら大丈夫です。', [], G)],
    smartphone=[R('iPhone です。', [], G)],
)
VALUES = dict(teleShort='離れた所の撮影', afShort='動くものの撮影', lowShort='暗い所の撮影', carryShort='持ち歩き', variShort='自分も入れて撮ること', videoShort='動きのある動画',
              srShort='手持ちの撮影', waterShort='ぬれる場所', evfShort='明るい屋外', mountShort='お持ちのレンズ', easyShort='カメラが初めての方', ruledShort='会場の決まり', clipShort='体に付けて撮る', walkShort='歩きながらの撮影', viewShort='あとから向きを選ぶ', coldShort='寒い所', runShort='長い撮影', deadlineShort='使う日')


def save(t):
    t['responses'] = {**BASE, **t['responses']}
    t['values'] = {**VALUES, **t.get('values', {})}
    OUT.mkdir(exist_ok=True)
    (OUT / f"{t['id']}.json").write_text(json.dumps(t, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
