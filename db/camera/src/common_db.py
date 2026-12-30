"""カメラ売り場の共通 DB（言葉の整え方・声かけ・締め）。仕組みは PC の DB と同じで、売り場の言葉だけを替える。
Shared camera DB: same mechanics as the PC one, with camera wording."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
load = lambda n: json.loads((ROOT / 'db/common' / n).read_text(encoding='utf-8'))
swap = lambda v, *w: json.loads(__import__('functools').reduce(lambda s, x: s.replace(*x), w, json.dumps(v, ensure_ascii=False)))


def dictionary():
    d = swap(load('dictionary.json'), ('パソコン', 'カメラ'))
    drop = {'ノートPC', 'PC', 'ノート', 'エクセル', 'ワード', 'パワーポイント', 'パワポ', 'オフィス', 'ノートカメラ', 'いまカメラ'}
    d['synonyms'] = [s for s in d['synonyms'] if s[0] not in drop and s[0] != s[1]] + [
        ['コンデジ', 'コンパクト'], ['コンパクトデジカメ', 'コンパクト'], ['デジカメ', 'カメラ'], ['お写真', '写真'], ['撮影', '撮'], ['お撮りにな', '撮'], ['撮られ', '撮'], ['いまカメラ', '今カメラ']]
    d['jargon'] = ['フルサイズ', 'APS-C', 'F値', 'F 値', 'ISO', '焦点距離', '画素', '被写界深度', 'シャッタースピード', '像面位相差', 'EVF', 'IBIS', '開放', 'RAW', 'クロップ', 'マウント', 'コマ', 'bit', 'Log', 'フォーサーズ']
    d['version'] = '2026-12-30'
    return d


def approach():
    a = load('approach.json')
    a['work'] = ['カメラの展示機の充電を確かめていると、', '値札を貼り替えていると、', 'レンズのガラスを拭いていると、', 'カードの棚を補充していると、', '展示機のストラップを直していると、']
    t = a['kinds']['touch']
    t['keywords'] = [k for k in t['keywords'] if k not in ('キーボード', '画面')] + ['レンズ', 'ズーム', '構えて', 'のぞい', '覗い', 'シャッター', '撮ってみ', '望遠', 'ファインダー', '握', '小さい', '防水', '丈夫']
    a['bases'] = {
        'kids': dict(target='レンズ 2 本のセット', words=['お子', '運動会', '発表会', '行事', '遠く', '2本', '二本'], signal='箱の写真と値札を見比べて、レンズの数を指で数えています。',
                     model='こんにちは。そちら、レンズが 2 本付いているんですよ。遠くのほう、のぞいてみますか。', param='event', looks={
                         'field': dict(look='30 代くらいの女性。1 人', seen='レンズが 2 本付いたセットの前で、箱の写真をじっと見ています。', come='女性が 1 人で来て、レンズの長い展示機の前で足を止めました。'),
                         'stage': dict(look='30 代くらいの女性。1 人', seen='明るさの作例が並んだパネルの前で、暗い写真を指でなぞっています。', come='女性が 1 人で来て、作例のパネルを順に見始めました。')}),
        'travel': dict(target='小さなカメラの棚', words=['旅行', 'かわいい', 'おしゃれ', 'レトロ', 'バッグ', '色'], signal='小さなカメラを手のひらにのせて、自分のバッグと見比べています。',
                       model='こんばんは。それ、小さいですよね。バッグに入るか、試してみて大丈夫ですよ。', param='who', looks={
                           'duo': dict(look='20 代くらいの女性。1 人', seen='小さなカメラを手に取って、画面を自分のほうへ向けようとしています。', come='女性が 1 人で来て、小さなカメラの棚をゆっくり見始めました。'),
                           'solo': dict(look='20 代くらいの女性。1 人', seen='夜の街の作例の前で、しばらく立ち止まっています。', come='女性が 1 人で来て、作例の写真を 1 枚ずつ見ています。')}),
        'vlog': dict(target='動画向けのカメラ', words=['動画', '自撮り', 'マイク', '配信', '画面が回'], signal='展示機の画面を開いたり閉じたりして、自分の顔を映しています。',
                     model='こんばんは。その画面、こっち側まで回るんですよ。手を伸ばして持ってみてください。', param='style', looks={
                         'walk': dict(look='20 代くらいの男性。1 人', seen='カメラを持って腕を伸ばし、その場で少し歩いてみています。', come='男性が 1 人で来て、動画向けのカメラを端から見始めました。'),
                         'desk': dict(look='20 代くらいの男性。1 人', seen='スマホの動画を止めて、画面の中のカメラと展示機を見比べています。', come='男性が 1 人で、スマホを見ながら動画向けの棚に来ました。')}),
        'bird': dict(target='望遠レンズの付いた展示機', words=['鳥', '重い', '重かった', '三脚', '長いレンズ', '軽くな'], signal='構えては下ろし、手首を軽く回しています。',
                     model='おはようございます。そちら、レンズこみでも軽くなったんですよ。もう一度構えてみてください。', param='asset', looks={
                         'has': dict(look='60 代くらいの男性。1 人', seen='望遠レンズの付いた展示機を構えて、天井の角を狙っています。', come='男性が 1 人で来て、迷わず望遠レンズの棚へ向かいました。'),
                         'none': dict(look='60 代くらいの男性。1 人', seen='ズームの長い一体型を手に取って、重さを確かめるように上下させています。', come='男性が 1 人で来て、ズームの長いカメラの前で足を止めました。')}),
        'oshi': dict(target='ズームの付いた小さなカメラ', words=['ライブ', '推し', 'コンサート', '遠く', '席'], signal='スマホのメモと値札の「倍」の数字を、何度も見比べています。',
                     model='こんばんは。それ、あの時計まで寄れますよ。よかったらズームしてみてください。', param='seat', looks={
                         'far': dict(look='20 代くらいの女性。1 人。大きめのトートバッグ', seen='ズームを動かして、売り場の奥の看板に向けています。', come='女性が早足で来て、ズームの付いた棚の前で止まりました。'),
                         'near': dict(look='20 代くらいの女性。1 人。大きめのトートバッグ', seen='小さなカメラを片手で持ち、もう片方の手を高く上げてみています。', come='女性が 1 人で来て、小さなカメラを片手で持ち比べ始めました。')}),
        'work': dict(target='丈夫そうなカメラ', words=['現場', '水', '泥', '手袋', '落と', '作業'], signal='手袋をはめたまま、シャッターボタンを押してみています。',
                     model='おはようございます。それ、手袋のままでも押せますよ。落としても平気な作りです。', param='site', looks={
                         'wet': dict(look='40 代くらいの男性。作業着。1 人', seen='丈夫そうなカメラを手に取り、裏のふたを開けたり閉めたりしています。', come='作業着の男性が足早に来て、丈夫そうなカメラの前で止まりました。'),
                         'under': dict(look='40 代くらいの男性。作業着。1 人', seen='カメラのライトを点けて、棚の下の暗い所に向けています。', come='作業着の男性が来て、カメラのライトを 1 台ずつ確かめ始めました。')}),
    }
    a['version'] = '2026-12-30'
    return a


def closing():
    c = swap(load('closing.json'), ('パソコン', 'カメラ'))
    pat = {p['id']: p for p in c['patterns']}
    c['assign'] = {
        'kids': dict(a='consult', b='compare', c='think', d='ready'),
        'travel': dict(a='think', b='today', c='think', d='compare'),
        'vlog': dict(a='compare', b='ready', c='today', d='think'),
        'bird': dict(a='think', b='consult', c='today', d='ready'),
        'oshi': dict(a='today', b='ready', c='compare', d='ready'),
        'work': dict(a='ready', b='consult', c='consult', d='ready'),
    }
    line = lambda i, **k: pat[i].update(line={'default': pat[i]['line']['default'], **k})
    line('consult', kids='主人にも聞いてみないと…。一回持ち帰ってもいいですか？', bird='家内に言わないと、あとが怖いんだ（笑）。一度帰ってからでもいいかな。', work='社長に聞いてからじゃないと決められないんだけど、いい？')
    pat['consult']['againBy'] = dict(bird='ありがとう。…しかし、うまく説明できるかな。', work='悪いね。…社長に、何て言えばいいかな。')
    line('compare', vlog='ネットだと、もう少し安いのもありますよね？', oshi='ネットで、もっと安いのを見た気がするんですけど。')
    line('today', oshi='今日決めたら、何かいいことあったりしますか？ それとも、いったん帰っても大丈夫ですか？', bird='今日決めると、何かいいことでもあるのかい？ いったん帰っても構わないかな。')
    line('ready', bird='うん、じゃあこれにしようか。', oshi='じゃあ、これにします！', work='じゃあ、これでお願いするよ。')
    line('think', bird='うーん…。いったん帰って、考えてみてもいいかな。')
    pat['compare']['model'] = 'もちろん、比べてみてください。そのときは、レンズが付いているか、保証の年数、カードや予備の電池こみの総額をそろえて見ると分かりやすいです。こちらでは、最初の設定やスマホとのつなぎ方までお手伝いできます。'
    for x in pat['compare']['points']:
        if 'そろえて' in x['label']:
            x['keywords'] = ['型番', '同じ条件', 'レンズ', 'ボディだけ', '保証', '総額', '込み', 'こみ', '仕様', '条件', 'セットの中身', '中身', '届く日']
        if 'この店で' in x['label']:
            x['keywords'] = [k for k in x['keywords'] if k not in ('データ', '移し替え', '初期設定')] + ['設定', 'つなぎ', '試せ', '触れ', 'フィルム', '掃除', '下取り']
    pat['today']['model'] = 'いったん帰っていただいても大丈夫です。今日決めていただくと、このまま設定を済ませてお渡しできるので、その分早く練習を始められます。帰って考える場合は、機種と内訳をメモにしてお渡ししますね。'
    pat['ready']['model'] = 'ありがとうございます。では、内容を確認しますね。本体とカード、予備の電池を合わせた総額がこちらです。最初の設定を一緒にしてからお渡ししますが、お時間は大丈夫ですか？'
    for x in pat['ready']['points']:
        if '確かめる' in x['label']:
            x['keywords'] = [k for k in x['keywords'] if k != 'メモリ'] + ['レンズ']
        if '段取り' in x['label']:
            x['keywords'] = [k for k in x['keywords'] if k not in ('データ', '移し替え')] + ['お時間', 'つなぎ']
    pat['ready']['react']['1'] = 'はい。…あれ、カードって、付いてるんでしたっけ。'
    c['version'] = '2026-12-30'
    return c
