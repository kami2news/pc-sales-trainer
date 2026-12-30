# PC接客トレーナー / PC sales trainer

PC の接客を練習し、接客に必要な PC の知識を覚えるための Flutter アプリ。見た目と言葉は KM1 デザイン標準に従う。

*A Flutter app for practicing PC sales conversations and learning the product knowledge behind them. Built on the KM1 design system.*

- 開発計画進捗表：[`docs/progress.md`](docs/progress.md)

## できること / What it does

| タブ | 中身 |
|---|---|
| ホーム | 次に練習する場面のおすすめ、回数・平均点・クイズ正答率、最近の記録 |
| 知識 | 8 分類 38 枚の知識カード。要点・くわしい説明（しくみ・目安の表）・お客様への言い方・こう聞かれたら・気をつけること・出典。カードごとに確認問題 3 問があり、すべて正解すると「習得」。進捗は習得だけで数え、読んだだけでは進まない。クイズでまちがえると習得が外れる |
| ロールプレイ | 9 つの型・57 の場面。声かけ（必ず店員から。見えるのはお客様の様子だけ）→ ヒアリング（お客様の持ち時間は見えず、様子やしぐさで伝わる）→ 機種の提案 → 説明の順番 → 不安への対応 → 締め → 100 点満点の採点と模範の流れ |
| クイズ | 4 択。クイズの問題と知識カードの確認問題（合わせて約 150 問）から 5 問ずつ。選択肢は毎回並べ替える |

採点（ロールプレイ）: 声かけ 10 点、ヒアリング 30 点（聞き出せた要望 21 点・聞き方 3 点・逆質問 3 点・雑談 3 点）、機種の提案 25 点（買い場の 12 台から絞る 10 点・本命 15 点。カメラは本命だけで 25 点）、説明の順番 15 点、不安への対応 10 点、締め 10 点。

記録は端末の中（shared_preferences）だけに保存する。

## 会話 DB / Conversation DB

ロールプレイは自由記述で、お客様は `db/` に書いた決まった文で答える（AI は使わない）。9 つの型（新入生・年配・動画編集・家族・AI PC・急ぎの個人事業主・ゲーミング PC の高校生と親・小さな会社の事務担当・写真と年賀状の買い替え）から、来店者・予算・使い方・お客様の性格などを少しずつ変えた 57 の場面を作っている。店員の相づちやまとめ、説明にも反応し、お客様から逆質問もしてくる（答えは自由記述で採点）。天気や今日のことなどの雑談もでき、打ち解けるとお客様が自分から話してくれる。お客様から雑談を振ってくることもあり、受け止めてから本題に戻せるかも見る。中身と足し方は [`db/README.md`](db/README.md)。push のたびに GitHub Actions が `tools/check.py` で形と当てはめの正解率を検査する。

カメラ買い場の版（9 つの型・36 の場面、知識 59 枚、機種 148 件。ミラーレス・コンパクト・アクションカムを、ヨドバシの扱いに合わせた）もある。データは [`db/camera/`](db/camera/README.md)、画面は PC 版と同じしくみで動く。

プリンター買い場の版（7 つの型・28 の場面、知識 40 枚、機種 205 件。家庭用は量販店 8 社と直販で売っているもの、仕事向けはヨドバシで扱うもの。旧型も入る）もある。提案は PC と同じ「買い場の 12 台から絞る」形。データは [`db/printer/`](db/printer/README.md)、画面は PC 版と共通のしくみを使う。

画面の流れを確かめる Web 試作は `web/`（[`web/README.md`](web/README.md)）。`python3 tools/build_web.py` で作り、ブラウザで開ける。

量販店の 2026 年以降の機種（FMV・Dell・dynabook・NEC・Lenovo は買い場に並ぶ 2025 年以前のモデルも）は `db/products/`（機種 DB）に、メーカーごとに少しずつ入れている。いまは FMV・NEC・dynabook・Lenovo・VAIO・Dell・ASUS・HP・Apple・Microsoft・MSI・Acer・GIGABYTE の 619 機種（すべて型番つき。うち量販店オリジナル 292 機種。オリジナルは比較表に「オリジナル（店名）」と出し、通常モデルと違うセルを色で示す。292 機種すべてを元モデル〈通常モデル〉と紐づけ、「元モデルと並べる」で横に並べて比べられる。価格は入れない）。中身は [`db/products/README.md`](db/products/README.md)。

アプリ側（`lib/`）はまだ選択式のロールプレイのまま。次に、当てはめの処理（`tools/matcher.py`）を Dart に移し、画面を新しいデザインに合わせる。

仮想の店員に画面を通しで使わせて、聞き取りと採点の外れを数える道具が [`tools/sim/`](tools/sim/README.md) にある。

### 声で練習 / Voice practice

「声で対話」をオンにすると、マイクで話し、お客様の返事も声で返ってくる（ブラウザーの音声認識と読み上げを使う。初めはオフ）。返事と採点は文字のときと同じで、AI は使わない。声は文字にするためにブラウザーの会社へ送られることがある。iPhone・iPad でアプリのマイクが反応しないとき（[WebKit 321436](https://bugs.webkit.org/show_bug.cgi?id=321436)）は、キーボードのマイクに切り替えて続けられる。

## はじめ方 / Setup（Windows・PowerShell）

```powershell
cd pc_sales_trainer
# プラットフォームのフォルダ（android・ios・web・windows）を作る。既存のファイルは上書きされない
flutter create . --project-name pc_sales_trainer --platforms=android,ios,web,windows
flutter pub get
dart run build_runner build --delete-conflicting-outputs
flutter test
flutter run -d chrome
```

Flutter 3.32 以降（Dart 3.8 以降）。エラーが出たら、まず `flutter doctor` と PATH を確認する。

## 内容を足す / Adding content

内容はすべて `assets/content/` の JSON にある。コードを直さずに増やせる。

- `knowledge.json` — 知識カード。`category` は `categories` の `id` のどれか。`sections`（見出し・本文・箇条書き・表）、`faq`（お客様の質問と答え方）、`check`（確認問題。`answer` は正解の番号で、画面では選択肢を並べ替える）、`related`（あわせて読むカード）。形は `tools/check_knowledge.py` が確かめる。
- `scenarios.json` — ロールプレイの場面。`questions[].reveals` は `needs[].id` を指す。`quality` は `key` / `good` / `weak`。`candidates[].fit` は 2（本命）/ 1（比べる候補）/ 0（合わない）。`talkPoints` は `relevant`（用途に合う）と `bestFirst`（最初に話すべき）を付ける。`concern.options[].score` は 0〜2。
- `quiz.json` — 4 択の問題。`answer` は `choices` の何番目が正解か（0 から）。表示のときに並べ替える。正解だけが長くならないようにする（`check_knowledge.py` が 35 % を超えると止める）。`written` はお客様の質問に自分の言葉で答える問題で、`points` のキーワードのうち `need` 個以上に当たれば正解。確かめ用の答えは `db/tests/written_cases.json`。

足したら `flutter test` を流す。`test/content_test.dart` が、参照の食い違いと「模範どおりに進めると 100 点になるか」を確かめる。

時期で変わる情報（Windows 10 の ESU、Office の種類、Copilot+ PC の要件、2026 年の CPU・価格・メモリ 8 GB の動き、MacBook Neo、Windows 11 のバージョン）は 2026/12 時点。`version` の日付と各カードの `sources` を更新する。シナリオの機種と価格は練習用の架空のもの。

## 構成 / Structure

```
lib/
  main.dart / app.dart        起動、テーマ、ルーター（go_router）、タブ
  km1/                        KM1 のテーマ・部品・アイコン（km1-design-system c80b479 の写し）
  models/                     freezed のモデル（知識・シナリオ・クイズ・記録）
  data/                       JSON の読み込み、記録の保存（Riverpod）
  features/home|knowledge|roleplay|quiz/
  widgets/common.dart         Card・Badge・上部バー・点数の棒・吹き出し
assets/content/               内容の JSON
assets/fonts/KM1Icons.ttf     KM1 のアイコンの字形
```

状態管理は Riverpod（Notifier）、画面の移動は go_router、モデルは freezed + json_serializable。

## ライセンス / License

アプリのコードは MIT。`lib/km1/` は KM1（MIT、`lib/km1/LICENSE-KM1`）で、アイコンはもとにした絵のライセンス `lib/km1/LICENSE-Fluent.txt` に従う。

designed by KM1
