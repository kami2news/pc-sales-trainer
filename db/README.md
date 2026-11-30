# 会話 DB / Conversation DB

ロールプレイのお客様は AI ではなく、この DB に書いた決まった文で答える。店員が自由に打った言葉を「聞きたいこと」に当てはめ、その場面の答えを返す。

*The role-play customer answers only with fixed lines from this DB. Free-text staff input is matched to an "intent", and the scenario's line for that intent is returned.*

## ファイル / Files

| 場所 | 中身 |
|---|---|
| `common/intents.json` | 聞きたいこと（26 件）。言い方の例・キーワード・手本・どの場面でも使う答え。**全場面で共有**するので、言い方の例を足すとすべての場面で当たりやすくなる |
| `common/dictionary.json` | 同義語、専門用語、くだけた語尾、聞き返し、当てはめのしきい値 |
| `scenarios/index.json` | 場面の一覧 |
| `scenarios/<id>.json` | 人物シート（人物・知っていること・本音の不安）、要望（needs）、聞きたいことごとの答え（responses）、提案・不安の段階、模範の流れ、覚えること |
| `tests/match_cases.json` | 当てはめの検査に使う文と正解 |

## 当てはめの手順 / Matching

`tools/matcher.py` が参照実装。アプリ（Dart）も同じ手順で作る。

1. 入力を整える：NFKC → 同義語をそろえる → 小文字 → カタカナをひらがなに → 記号と空白を消す → 語尾（ですか・ますか…）を 1 つ落とす
2. 聞きたいことごとに点を付ける：`0.55 × 言い方の例との近さ（2 文字ずつの重なり）＋ 0.45 × キーワード（長いほど強い）`
3. いちばん高い点が `threshold`（0.42）以上ならその聞きたいことに決める。2 番目も `secondaryThreshold` 以上でキーワードが当たっていれば、2 つ同時に答える
4. どれにも当たらなければ `fallback` の聞き返しを返す（1 回に数える）。アプリはこの入力を記録し、あとで DB に足せるようにする

答えは `scenarios/<id>.json` の `responses` に書いた文。書いていない聞きたいことには `intents.json` の `genericAnswer` を使う。要望（`reveals`）を聞き出したかで点が決まる。

## 足し方 / How to add

- **当たらなかった言い方を足す：** `common/intents.json` の該当する聞きたいことの `examples` に 1 行足す。決め手になる言葉があれば `keywords` にも足す
- **新しい聞きたいことを作る：** `intents.json` に 1 件足し、必要な場面の `responses` に答えを書く
- **新しい場面を作る：** `scenarios/<id>.json` を足し、`scenarios/index.json` に載せる

足したら手元で確かめられる：

```bash
python3 tools/matcher.py "毎日大学に持っていきますか"
python3 tools/matcher.py --reply student "毎日大学に持っていきますか"
python3 tools/check.py
```

GitHub に push すると、Actions の「会話 DB の検査」が `tools/check.py` を流す。形の誤り（存在しない id、聞き出せない要望など）があるか、当てはめの正解率が 85% を下回ると失敗する。

場面に出てくる機種と価格は練習用の架空のもの。
