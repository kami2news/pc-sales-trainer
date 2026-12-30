# プリンター買い場の DB / Printer department DB

PC と同じ仕組み（会話・採点・声かけ・買い場の棚・締め）を、プリンターの中身で動かすためのデータ。決まりは [`db/README.md`](../README.md) と同じ。

## ファイル / Files

| 場所 | 中身 |
|---|---|
| `src/*.py` | 元になるファイル。お客様の型 7 つ（nenga・study・remote・photo・single・shop・broken）、聞きたいこと（intents）、声かけと締め（common_db）、知識（knowledge と部品の kbase）、クイズ（quiz） |
| `common/`・`templates/`・`scenarios/` | `src/` から作られるもの。手で直さない（`common/shelf.json` だけは元のファイル） |
| `products/*.json` | 機種 DB。メーカーごとに 1 ファイル |
| `tests/*.json` | 言葉の当てはめ・採点の検査に使う文 |

知識とクイズは `assets/content/printer/` に出る。メーカー別の表は、機種 DB から作る。

## 作り直し方 / Rebuild

```
python3 db/printer/src/build_all.py
python3 tools/generate.py
python3 tools/build_web.py
python3 tools/check.py
```

## 機種 DB の決まり / Product DB rules

- 対象は、エプソン・キヤノン・ブラザーの 3 社、170 機種（2026-12-31）。HP は入れない（本人の指定。PC 買い場の HP とは別）
- **載せる機種は「いま売っているか」で決める。** 2026-12-31 に、量販店 8 社（ヨドバシ・コジマ・ビック・ヤマダ・ノジマ・エディオン・ケーズ・ジョーシン）の公式サイトと、3 社の直販を見て、売っている機種の一覧を作った
  - インクジェット：1 社でも売っていれば入れる。旧型も入れる
  - A4 のレーザー：3 社以上（直販を含む）で売っている機種
  - 入れないもの：A3 のレーザー、床に置く大型機（PX-S7120・PX-M7120F）、ラベル機、チェキなどの写真機、再生品
- `shops` は売っていた店、`next` は後継の機種（あれば、その機種は旧型）、`preorder` は発売前で予約だけの機種（「条件から 3 台」には出さない）。店の在庫は毎日変わるので、見直したら日付も直す
- 仕様は、国内のメーカーの公式の仕様ページから入れる。発売の月は価格.com から。PRO-1100 は、仕様も価格.com から。本体の価格は入れない
- `supply`（インクの形）：`cart` カートリッジ・`big` 大容量カートリッジ・`tank` ボトルで注ぐタンク・`toner` トナー。`big` は、カートリッジ式でカラー 1 枚が 7 円まで（黒だけの機種はモノクロ 1 枚が 1 円まで）の機種
- `inkKind`：`dye` 全色が染料・`pig` 全色が顔料・`hyb` 黒が顔料でカラーが染料
- `costMono`・`costColor` は A4 文書 1 枚の印刷の費用（税込み、紙は別）、`costPhoto` は L 判写真 1 枚（紙こみ）。いちばん大きいサイズのインクを使ったときの公式の値。レーザーはトナーだけの値
- `speedMono`・`speedColor` は 1 分あたりの枚数（インクジェットは ipm、レーザーは続けて刷るときの速さ）。「最速」の値は使わない
- `trayFront`・`trayBack` は普通紙の枚数。1 は、1 枚ずつ差し込む口。`duplexHagaki` は、はがきも自動で両面にできるか。`scanA3` は、A3 の原稿をそのまま読めるか
- `sizeMm` は収納時の幅・奥行・高さ。`weightKg` は公式の値（レーザーは、メーカーで消耗品を含むかが違う）
- 分からない値は `null`

## 練習に出る機種 / Practice shelf

PC と同じく「買い場の 12 台から絞る」形。`common/shelf.json` の 54 台は、機種 DB に実在する構成（`model` がその機種）で、名前はメーカーと形まで。価格・在庫と、写真のきれいさの 3 段（`photo`）は練習用。

お手本の本命は、条件をすべて満たす中で「本体の値段＋2 年分のインク代」がいちばん低い機種（`tools/rules_printer.py` の `shelf_cost`）。月の枚数は、場面の条件の `vol`（モノクロ）・`volc`（カラー）に書く。
