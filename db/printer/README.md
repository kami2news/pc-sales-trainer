# プリンター売り場の DB / Printer department DB

PC と同じ仕組み（会話・採点・声かけ・売り場の棚・締め）を、プリンターの中身で動かすためのデータ。決まりは [`db/README.md`](../README.md) と同じ。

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

- 対象は、家庭用のインクジェット（複合機・印刷だけ・持ち運び・はがきと写真の小型機）と、A4 の手ごろなレーザー。4 社・100 機種（2026-12-31）。大判と、事務所に据え置く大型機は入れない
- 仕様は、国内のメーカーの公式の仕様ページから入れる。発売の月だけは価格.com から。本体の価格は入れない
- `supply`（インクの形）：`cart` カートリッジ・`big` 大容量カートリッジ・`tank` ボトルで注ぐタンク・`toner` トナー。`big` は、カートリッジ式でカラー 1 枚が 7 円までの機種
- `inkKind`：`dye` 全色が染料・`pig` 全色が顔料・`hyb` 黒が顔料でカラーが染料
- `costMono`・`costColor` は A4 文書 1 枚の印刷の費用（税込み、紙は別）、`costPhoto` は L 判写真 1 枚（紙こみ）。いちばん大きいサイズのインクを使ったときの公式の値。レーザーはトナーだけの値
- `speedMono`・`speedColor` は 1 分あたりの枚数（インクジェットは ipm、レーザーは続けて刷るときの速さ）。「最速」の値は使わない
- `trayFront`・`trayBack` は普通紙の枚数。1 は、1 枚ずつ差し込む口。`duplexHagaki` は、はがきも自動で両面にできるか
- `sizeMm` は収納時の幅・奥行・高さ。`weightKg` は公式の値（レーザーは、メーカーで消耗品を含むかが違う）
- 分からない値は `null`

## 練習に出る機種 / Practice shelf

PC と同じく「売り場の 12 台から絞る」形。`common/shelf.json` の 57 台は、機種 DB に実在する構成（`model` がその機種）で、名前はメーカーと形まで。価格・在庫と、写真のきれいさの 3 段（`photo`）は練習用。

お手本の本命は、条件をすべて満たす中で「本体の値段＋2 年分のインク代」がいちばん低い機種（`tools/rules_printer.py` の `shelf_cost`）。月の枚数は、場面の条件の `vol`（モノクロ）・`volc`（カラー）に書く。
