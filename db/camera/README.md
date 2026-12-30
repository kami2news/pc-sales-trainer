# カメラ買い場の DB / Camera department DB

PC と同じ仕組み（会話・採点・声かけ・締め）を、カメラの中身で動かすためのデータ。決まりは [`db/README.md`](../README.md) と同じ。

## ファイル / Files

| 場所 | 中身 |
|---|---|
| `src/*.py` | 元になるファイル。お客様の型 9 つ（kids・travel・stepup・oshi・bird・active・gimbal・vlog・work）、聞きたいこと（intents）、声かけと締め（common_db）、知識（knowledge。追加分は knowledge_new・knowledge_new2、はじめの 31 枚への追記は knowledge_more）、クイズ（quiz） |
| `common/`・`templates/`・`scenarios/` | `src/` から作られるもの。手で直さない |
| `products/*.json` | 機種 DB。メーカーごとに 1 ファイル |
| `tests/*.json` | 言葉の当てはめ・採点の検査に使う文 |

知識とクイズは `assets/content/camera/` に出る。

## 作り直し方 / Rebuild

```
python3 db/camera/src/build_all.py
python3 tools/generate.py
python3 tools/build_web.py
python3 tools/check.py
```

## 機種 DB の決まり / Product DB rules

- 大きさ・重さ・連写・動画・撮影枚数などは、国内のメーカーの公式の仕様ページから入れる。発売年・画面の動き方・タッチ・防塵防滴・カードの枚数・内蔵フラッシュは、価格.com の仕様表とも突き合わせた（2026-12-30、98 機種）
- 分からない値は `null`。価格は入れない
- 防塵防滴（`weather`）は、本体だけで働くものが `true`。別売りのフィルターなどを付けて働くものは「条件つき」
- 対象は、ミラーレス・コンパクト・アクションカム（`type` は mirrorless・compact・action）。一眼レフは入れない（2026-12-30）。レンズ・三脚・カードは単品では入れない
- 公式ページで「販売終了」「生産完了」になっている機種は外す（EOS R3・RP、GR III・IIIx、ZV-1 II、SIGMA fp L など）
- `weightG` は電池とカードこみ、レンズは別（`weightNote` があるときはそちら）
- `fps` はいちばん速い設定（電子シャッターのことが多い）、`fpsMech` はメカシャッター
- `lens` はコンパクトとアクションカムだけ。35 mm 判換算の長さ。視野の角度しか公表されていないアクションカムは `fov` に入れる
- ミラーレスだけの項目：`kits`（レンズのセット。`lenses` は［広い側, 寄れる側, 重さ］で、長さはレンズに書いてある数字）、`subjects`（ピントが見つける相手。公式の「被写体検出」の書き方に合わせ、人・動物・鳥・乗り物）、`isoMax`（常用 ISO の上限）、`evfMag`（ファインダーの倍率）、`mic`・`usbCharge`
- アクションカムだけの項目：`form`（wide ふつう・mini 小型・360・gimbal ジンバル）、`runMin` と `runNote`（続けて撮れる時間と測った条件）、`tempMin`（使える寒さ）、`storageGB`（内蔵メモリの使える量。0 はなし）。重さは電池こみのカメラだけ
- アクションカムは DJI・Insta360・GoPro の日本の公式の仕様・比較ページから、発売日と一部の値は価格.com から。レンズのセットとレンズの重さは価格.com の一覧と仕様表から（2026-12-30）
- `grade`（1 入門・2 標準・3 上級・4 プロ向け）は、このアプリで分けた目安。メーカーの表示ではない

## 練習に出る機種 / Practice models

場面の候補（「ダブルズームキット A」など）はすべて架空で、価格も練習用の目安。練習のあとの「買い場の機種で選ぶ」では、機種 DB の本物を条件に当てる。DB は本体だけなので、レンズで決まること（寄れる長さ・手持ちのレンズ）は「要確認」と出す。
