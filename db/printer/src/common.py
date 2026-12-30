"""プリンターの場面のひな形を書くための部品。形は PC のひな形（db/templates_src）と同じ。
Helpers for authoring printer personas; the shape matches the PC templates."""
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


P = lambda label, kws: dict(label=label, keywords=kws.split('、'))
NG = lambda label, kws, fb: dict(label=label, keywords=kws.split('、'), feedback=fb)
A = lambda text, follow: dict(text=text, follow=follow)
O = lambda id, score, text, fb: dict(id=id, text=text, score=score, feedback=fb)
OPT = lambda label, cons=None, **values: dict(label=label, values=values, **({'constraints': cons} if cons else {}))
N = lambda id, label, weight=1, **kw: dict(id=id, label=label, weight=weight, **kw)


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
    trade_in=[R('古いのがあるんですけど、引き取ってもらえるんですか？', [], G, '処分の話が出ると、買い替えのハードルが下がります。回収のしかたと費用まで伝えましょう。')],
    stock=[R('持って帰れたら助かりますけど、急ぎではないです。', [], G)],
    compare_other=[R('ネットのランキングは見たんですけど、結局どれも同じに見えちゃって。', [], G)],
    type_vs=[R('レーザーとか、タンクとか、違いがよく分からなくて。', [], G, '種類の説明より先に、何をどのくらい刷るかを聞きましょう。答えは、そこから決まります。')],
    propose=[R('あ、思ったより平たいんですね。紙はどこから入れるんですか？', [], G)],
    closing=[R('うん、これがよさそうです。インクも一緒に買っておいたほうがいいですか？', [], G)],
    spec_jargon=[R('え…その数字は、大きいほうがいいんですか？', [], W, '刷るものと枚数を聞けば、必要な性能は店員が判断できます。')],
    push_product=[R('えっと…これは、何がいいんですか？', [], W, '刷るものを聞く前だと、インク代や紙の大きさの条件を見落とします。')],
    show_print=[R('へえ、並べると違いますね。こっちのほうが字がはっきりしてる。', [], G, '見本を並べると、数字を使わずに違いが伝わります。')],
    show_tray=[R('あ、ここに入れるだけなんですね。前のは、後ろに立ててました。', [], G, '紙の入れ方は、毎回さわる所です。見てもらうと安心につながります。')],
    show_ink=[R('へえ、これで 1 年も持つんですか。ボトルから入れるだけなら、できそう。', [], G, 'インクの替え方を見せると、「手が汚れそう」という不安が消えます。')],
    show_size=[R('開けると、けっこう前に出てくるんですね。家の棚、大丈夫かな。', [], G, '閉じた大きさだけでなく、使うときの大きさまで確かめてもらえました。')],
    show_tag=[R('あ、1 枚いくらって書いてあるんですね。気にしてなかった。', [], G, '本体の値段だけでなく、1 枚の費用にも目が向きました。')],
    explain=[R(['へえ、そういう意味だったんですね。', 'なるほど、それなら分かります。'], [], G, '身近な言葉で伝わりました。次に「お客様の刷り方だと、ここが効きます」まで話しましょう。')],
    tell_enough=[R('よかった。高いのじゃないとだめなのかと思ってました。', [], G, '「いらない」と言えると信頼されます。代わりに何が大事かを続けて話しましょう。')],
    tell_norm=[R('そうなんですね。前に買ったときとは、だいぶ違うんだ。', [], G)],
    tell_cost=[R('えっ、そんなに変わるんですか。本体の値段しか見てなかったです。', [], G, '1 枚の費用を月や年の金額に直すと、本体の値段との釣り合いが見えます。')],
    tell_clog=[R('月に 1 回でいいんですか。それなら覚えていられそう。', [], G, '「どうすれば詰まらないか」まで言えると、買ったあとの不満を防げます。')],
    tell_store=[R('なるほど、たまにならコンビニでもいいのか。正直に言ってもらえると助かります。', [], G, '買わない選び方も並べて話すと、すすめた理由が信用されます。')],
    next_step=[R('はい、お願いします。', [], G)],
    offer_service=[R('家に来てつないでもらえるなら、安心です。', [], G)],
    chat_weather=[R(['ほんと、寒いですね。', '外、風が強かったです。'])],
    chat_congrats=[R('ありがとうございます。')],
    chat_self=[R('へえ、そうなんですね。詰まったりしません？')],
    quality=[R('普通に読めれば、それで大丈夫です。', [], G)],
    paper=[R('だいたい普通のコピー用紙です。', [], G)],
    connect=[R('スマホと、ノートパソコンからです。家に Wi-Fi はあります。', [], G)],
    warranty=[R('前のが急に壊れたので、保証はちょっと気になります。', [], G)],
    years=[R('5 年くらいは使いたいですね。', [], G)],
    user=[R('家族みんなで使います。', [], G)],
    preference=[R('メーカーは特に。前のと同じだと楽かなとは思いますけど。', [], G)],
    ink_cost=[R('インクって、けっこう高いですよね…。', [], G, 'インク代への気持ちが出ました。月に刷る枚数を聞くと、どの方式が得かを計算できます。')],
    setup=[R('つなぐところが、いつもうまくいかなくて。', [], G)],
    experience=[R('普通に使うくらいです。詳しくはないです。', [], G)],
)
VALUES = dict(colorShort='カラーの印刷', photoShort='写真の印刷', textShort='普通紙の文字', costShort='たくさん刷る使い方', costcShort='カラーを多く刷る使い方', scanShort='コピーやスキャン', adfShort='何枚もの原稿のコピー', adf2Short='両面の書類のスキャン',
              dupShort='両面の印刷', a3Short='A3 の用紙', hagShort='年賀状', trayShort='続けて刷る日', frontShort='棚の中', sizeShort='置く場所', speedShort='何十枚も刷る日', wifiShort='スマホからの印刷', faxShort='ファクスのやり取り', deadlineShort='使う日')


def save(t):
    t['responses'] = {**BASE, **t['responses']}
    t['values'] = {**VALUES, **t.get('values', {})}
    t.setdefault('constraints', {})
    OUT.mkdir(exist_ok=True)
    (OUT / f"{t['id']}.json").write_text(json.dumps(t, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
