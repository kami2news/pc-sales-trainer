# 会話 DB / Conversation DB

ロールプレイのお客様は AI ではなく、この DB に書いた決まった文で答える。店員が自由に打った言葉を「聞きたいこと」に当てはめ、その場面の答えを返す。

*The role-play customer answers only with fixed lines from this DB. Free-text staff input is matched to an "intent", and the scenario's line for that intent is returned.*

いまの量：聞きたいこと 29 件・言い方の例 379 件、場面の型 6 件から作った場面 26 件。

## ファイル / Files

| 場所 | 中身 | 手で直す？ |
|---|---|---|
| `common/intents.json` | 聞きたいこと。言い方の例・キーワード・手本・どの場面でも使う答え。**全場面で共有** | 直す |
| `common/dictionary.json` | 同義語、専門用語、くだけた語尾、聞き返し、当てはめの重みとしきい値 | 直す |
| `templates/<型>.json` | 場面の型。人物・変える値（params）・パターン（variants）・答え・機種の候補・不安の場面 | 直す |
| `scenarios/<型>-<パターン>.json` | 型から作った場面。アプリが読む | **直さない**（`tools/generate.py` が作る） |
| `scenarios/index.json` | 場面の一覧 | 直さない |
| `tests/match_cases.json` | 当てはめの検査に使う文と正解（言い方の例に入れていない文） | 直す |

## 場面の型とパターン / Templates and variants

1 つの型から、値を少しずつ変えたパターンを作る。例えば新入生の型は、来店者（母・父・1 人）、通学（電車・自転車・ほぼ家）、Office（大学で使える・自分で用意）、推奨メモリ、学部（文系・理系・デザイン）、予算（12・15・20 万円）を変えられる。

- **`params`：** 変える値。各選択肢は `values`（答えや説明に差し込む言葉）と `constraints`（機種に求める条件）を持つ
- **`variants`：** 選択肢の組み合わせ 1 つが 1 パターン。`concern` で最後に出る不安を選び、`firstKeys` で「最初に話すべき材料」を決める
- **`responses`：** 聞きたいことごとの答え。`when` で選択肢ごとに答えを変えられる。`text` を並べると、アプリが毎回どれかを選ぶ（同じ場面でも言い回しが変わる）
- **`candidates`：** 機種の候補（練習用の架空の機種）。重さ・メモリ・性能の格（tier）・Office・価格などを持つ

### 機種の合う・合わないは計算で決まる

`tools/generate.py` が、パターンの条件（`constraints`）と各機種を突き合わせる。

| 条件 | 外れたとき |
|---|---|
| `minMem`・`minTier`・`needGpu`・`office`（足りない）・`needStock`・`needIntel`・`needCopilot`・予算を 1 万円より多く超える | 合わない（hard） |
| `maxWeight`・`minSsd`・`office`（余計）・`minSize`・`maxSize`・`appsCheck`（Arm）・`minBattery`・`needTouch`・`needMonitor`・予算を少し超える | 惜しい（soft） |

外れがなければ「本命」、soft が 1 つだけなら「比べる候補」、それ以外は「合わない」。本命は条件を満たす中でいちばん安い機種（`preferBy` で変えられる）。画面に出すのは本命・比べる 1 台・合わない 1 台の 3 台で、評価の文と「話す材料」も条件から作る。

## パターンの一覧 / Scenarios

| id | 型 | パターン | 難しさ |
|---|---|---|---|
| `aipc-a` | AI パソコンが気になる会社員 | 標準：字幕に興味・VPN と古いスキャナー・出張 | ★★★ |
| `aipc-b` | AI パソコンが気になる会社員 | 会社が Intel 指定・在宅中心 | ★★ |
| `aipc-c` | AI パソコンが気になる会社員 | よく分からない・特別なソフトなし | ★★ |
| `aipc-d` | AI パソコンが気になる会社員 | 出張・予算 25 万円・ソフトの確認が要る | ★★★ |
| `family-a` | 家族みんなで使う 1 台 | 標準：小 5・Excel の家計簿 | ★ |
| `family-b` | 家族みんなで使う 1 台 | 小 2・画面をさわって使いたい | ★★ |
| `family-c` | 家族みんなで使う 1 台 | ネットだけ・予算 8 万円 | ★★★ |
| `family-d` | 家族みんなで使う 1 台 | 中 1・使いすぎが心配 | ★★ |
| `senior-a` | Windows 10 から買い替えたい年配のお客様 | 標準：目が疲れる・古いプリンター | ★★ |
| `senior-b` | Windows 10 から買い替えたい年配のお客様 | Outlook が必須・予算 15 万円 | ★★ |
| `senior-c` | Windows 10 から買い替えたい年配のお客様 | 夫婦で大画面・予算 25 万円 | ★ |
| `senior-d` | Windows 10 から買い替えたい年配のお客様 | 狭い机で片付ける | ★★★ |
| `senior-e` | Windows 10 から買い替えたい年配のお客様 | ESU で様子見したい | ★★★ |
| `student-a` | 大学に入る前の新入生 | 標準：電車通学・大学の Office あり | ★ |
| `student-b` | 大学に入る前の新入生 | 理系・予算 20 万円 | ★★ |
| `student-c` | 大学に入る前の新入生 | Office は自分で・予算 12 万円 | ★★ |
| `student-d` | 大学に入る前の新入生 | オンライン授業中心・家で使う | ★★ |
| `student-e` | 大学に入る前の新入生 | デザイン系・重さも気になる | ★★★ |
| `urgent-a` | 急いでいる個人事業主 | 標準：明日の朝・Outlook | ★★★ |
| `urgent-b` | 急いでいる個人事業主 | 明日の朝・Excel だけ・予算 12 万円 | ★★★ |
| `urgent-c` | 急いでいる個人事業主 | 来週まで・取引先に持ち歩く | ★★ |
| `urgent-d` | 急いでいる個人事業主 | 明日の朝・持ち歩く・Excel | ★★★ |
| `video-a` | 動画編集を始めたい 20 代 | 標準：4K・家の机・モニターあり | ★★ |
| `video-b` | 動画編集を始めたい 20 代 | 4K・カフェにも持ち歩く | ★★★ |
| `video-c` | 動画編集を始めたい 20 代 | フル HD の Vlog・予算 20 万円 | ★★ |
| `video-d` | 動画編集を始めたい 20 代 | 4K・モニターなし・予算 30 万円 | ★★★ |

## 当てはめの手順 / Matching

`tools/matcher.py` が参照実装。アプリ（Dart）も同じ手順で作る。

1. 入力を整える：NFKC → 同義語をそろえる → 小文字 → カタカナをひらがなに → 記号と空白を消す → 語尾（ですか・ますか…）を 1 つ落とす
2. 聞きたいことごとに点を付ける：`max(0.55 × 例との近さ ＋ 0.45 × キーワード, 0.7 × 例との近さ)`。例との近さは 2 文字ずつの重なり、キーワードは長いほど強い
3. いちばん高い点が `threshold`（0.42）以上ならその聞きたいことに決める。2 番目も `secondaryThreshold`（0.62）以上でキーワードが当たっていれば、2 つ同時に答える
4. どれにも当たらなければ `fallback` の聞き返しを返す（1 回に数える）。アプリはこの入力を記録し、あとで DB に足せるようにする

## 足し方 / How to add

- **当たらなかった言い方を足す：** `common/intents.json` の該当する聞きたいことの `examples` に 1 行足す
- **パターンを足す：** `templates/<型>.json` の `variants` に 1 件足す（`params` の組み合わせを書く）
- **変える値を足す：** `params` に選択肢を足し、`values` と `constraints` を書く
- **新しい型を作る：** `templates/` にファイルを足す

型を直したら、場面を作り直して確かめる：

```bash
python3 tools/generate.py                                   # 場面を作り直す
python3 tools/check.py                                      # 全部の検査
python3 tools/matcher.py "毎日大学に持っていきますか"
python3 tools/matcher.py --reply student-a "毎日大学に持っていきますか"
```

GitHub に push すると、Actions の「会話 DB の検査」が `tools/check.py` を流す。場面が型と合っていない（作り直し忘れ）、形の誤り、本命が 1 台でない、当てはめの正解率が 85% を下回る、のどれかで失敗する。

GitHub の画面だけで型を直したときは、Actions が「作り直し忘れ」で失敗する。そのときは手元か XPZY で `python3 tools/generate.py` を流して push する。

場面に出てくる機種と価格は練習用の架空のもの。ただし CPU の名前（Core Ultra シリーズ3・Core シリーズ3・Snapdragon X2・Ryzen AI 400 など）と価格の水準は 2026 年 12 月の相場に合わせている。予算もそれに合わせて上げた。相場が動いたら `templates/` の `candidates` と予算の `params` を直して `python3 tools/generate.py` を流す。
