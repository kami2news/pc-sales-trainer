# 機種 DB / Product DB

量販店で売られている 2026 年以降のノート PC を、メーカーごとに 1 ファイルで持つ。接客練習の候補、比較ページ、知識カードの例に使う。少しずつ足していく。

*Retail laptops sold in Japanese electronics stores from 2026 on, one file per maker. Used for role-play candidates, the comparison page and knowledge cards. Grown in small batches.*

## ファイル / Files

| ファイル | 中身 |
|---|---|
| `cpus.json` | CPU の一覧。世代（family）、性能の格（tier：1 入門・2 標準・3 上位）、NPU の TOPS、Copilot+ PC の要件を満たすか |
| `fmv.json` `nec.json` `dynabook.json` `lenovo.json` `vaio.json` `dell.json` `asus.json` `hp.json` | メーカーごとのシリーズ（`series`）と機種（`models`） |

## 機種の項目 / Model fields

| 項目 | 意味 |
|---|---|
| `id` | 全メーカーで重ならない名前（例：`fmv-ux-l3`） |
| `series` | 同じファイルの `series[].id` |
| `name` `partNumber` | 売り場での名前と型番。型番が分からなければ `null` |
| `season` `released` | 「2026 秋冬」などの時期と、発売日（YYYY-MM-DD） |
| `cpu` | `cpus.json` の `name` |
| `memoryGB` `storageGB` | メモリと SSD（GB） |
| `display` | `inch`・`resolution`・`touch` |
| `weightKg` `batteryVideoHours` | 重さと、動画再生時の電池（JEITA 3.0） |
| `opticalDrive` `office` `copilotPlus` | 光学ドライブ、Office、Copilot+ PC か |
| `ports` | 端子：`usbC`・`usbA`（数）、`hdmi`（あり・なし）、`card`（`SD`・`microSD`・なし） |
| `wifi` `biometrics` `camera` | Wi-Fi の規格、顔認証・指紋、カメラ |
| `surface` `thicknessMm` `tenkey` | 画面の表面（光沢・非光沢）、厚さ（mm）、テンキー |
| `replaceableBattery` `warranty` `colors` | 自分で替えられる電池、メーカー保証、色 |
| `original` | 量販店オリジナル（その店だけで売る仕様）のときだけ置く。`store`（量販 7 社のどれか）、`label`（店の呼び方。例：ヨドバシカメラ限定、Joshin オリジナル）、`baseModel`（元の型番。分からなければ `null`）、`baseId`（元モデル＝通常モデルの `id`。比較表で「元モデルと並べる」に使う）、`baseExact`（`true` は元モデルそのもの、`false` は元モデルが DB になく近い通常モデルを指す）、`diff`（通常モデルとの違い。分からなければ `null` にして `notes` に「違いは未確認」と書く）、`confirmed`（店が「オリジナル」「限定」と書いていれば `true`、型番から判断しただけなら `false`）、`points`（通常モデルと違う項目。比較表でそのセルを色で示す：`touch` `mem` `ssd` `warr` `batt` `bio` `cam` `surface` `color`、表にない項目は `os` `kb` `btn` `svc` `made`） |
| `gpu` | 専用 GPU があるときだけ、その名前（例：GeForce RTX 5060）。ないときは置かない（CPU に内蔵） |
| `notes` `sources` | 接客で使える特徴と、出典（https） |

端子から色までの項目は、出典で確かめられたものだけ入れる（ない項目は「分からない」と同じ）。

**分からないことは `null` にする。** 推測で埋めない。記事から推定したものは `notes` に「要確認」と書く。

## 決まり / Rules

- **価格は入れない。** 店頭の価格は日々変わり、比較表にも出さないため（`check_products.py` が `price` の欄を見つけたら止める）
- 量販店で売る標準仕様（店頭モデル）を入れる。直販だけの構成は入れない
- **量販店オリジナルは `original` で必ず明記する。** 調べる店は量販 7 社（ヨドバシカメラ・ビックカメラ〈コジマ〉・ヤマダデンキ・エディオン・ケーズデンキ・ジョーシン・ノジマ）。比較表では機種名の下に「オリジナル（店名）」と出し、「店オリジナル」で絞り込める
- 2026-12-04 の調べ（各店の通販サイトの一覧と商品ページ）：ヨドバシカメラ 40 件、エディオン 37 件、ヤマダデンキ 13 件、ジョーシン 12 件、ノジマ 12 件、ビックカメラ 7 件、ケーズデンキ 5 件。価格は入れていない
- FMV・dynabook・NEC は店ごとに型番の末尾が違う（例：FMV はヨドバシ C・ヤマダ Y・ジョーシン Z・エディオン 6 / E・ケーズ K・ビック B・ノジマ N）。型番だけで判断したものは `confirmed: false`
- **店オリジナルは元モデル（通常モデル）と `baseId` で紐づける。** 元モデルが DB になければ、通常モデルとして足してから紐づける（2026-12-04 は価格.com の仕様表から 34 機種を足した）。`baseExact: true` のときは、CPU・メモリ・SSD・タッチ・光学ドライブの違いを比較表が自動で出し、そのセルも色を付ける
- 検査（`python3 tools/check_products.py`、`tools/check.py` からも呼ばれる）：CPU が `cpus.json` にあるか、`id` の重複、値の範囲、Copilot+ PC の食い違い（CPU が要件を満たさない・メモリ 16 GB 未満）、価格の欄がないこと、機種の出典、`baseId` が同じメーカーの通常モデルを指しているか

## いま入っている機種（234 件、2026-12-04 時点） / Current models

| メーカー | 機種 | 店 | 元モデル | 時期 | CPU | メモリ / SSD | 画面 | 重さ | Copilot+ |
|---|---|---|---|---|---|---|---|---|---|
| FMV | FMV Note U UX-L3 |  |  | 2026 冬 | Core Ultra 7 355 | 16 GB / 512 GB | 14.0 型 | 0.634 kg | ○ |
| FMV | FMV Note U U77-L3 |  |  | 2026 冬 | Ryzen AI 7 445 | 16 GB / 512 GB | 14.0 型 | 0.869 kg | ○ |
| FMV | FMV Note U U59-L3 |  |  | 2026 冬 | Ryzen AI 5 430 | 16 GB / 512 GB | 14.0 型 | 0.932 kg | ○ |
| FMV | FMV Note U U55-L3 |  |  | 2026 冬 | Ryzen AI 5 430 | 16 GB / 512 GB | 14.0 型 | 0.876 kg | ○ |
| FMV | FMV Note U UQ-L3 |  |  | 2026 冬 | Snapdragon X X1-26-100 | 16 GB / 512 GB | 14.0 型 | 0.876 kg | ○ |
| FMV | FMV Note C C77-L3 |  |  | 2026 冬 | Ryzen AI 7 445 | 16 GB / 512 GB | 13.3 型 | 1.111 kg | ○ |
| FMV | FMV Note M M55-L3 |  |  | 2026 冬 | Core 5 315 | 16 GB / 512 GB | 14.0 型 | 1.39 kg | — |
| FMV | FMV Note A A79-L3 |  |  | 2026 冬 | Ryzen AI 7 445 | 16 GB / 512 GB | 16.0 型 | 1.89 kg | ○ |
| FMV | FMV Note A A77-L3 |  |  | 2026 冬 | Ryzen AI 7 445 | 16 GB / 512 GB | 16.0 型 | 1.9 kg | ○ |
| FMV | FMV Note A A55-L3 |  |  | 2026 冬 | Ryzen AI 5 430 | 16 GB / 512 GB | 16.0 型 | 1.9 kg | ○ |
| FMV | FMV Note U UQ-L1 |  |  | 2026 春 | Snapdragon X X1-26-100 | 16 GB / 512 GB | 14.0 型 | 0.876 kg | ○ |
| FMV | FMV Note U U59-L1 |  |  | 2026 春 | Core Ultra 5 226V | ? / 512 GB | 14.0 型 | 0.908 kg | ○ |
| FMV | FMV Note A FMVA75L2BC | オリジナル（ヨドバシカメラ） | FMV Note A A75-L2 | 2026 夏 | Ryzen 7 7735U | 16 GB / 512 GB | 16.0 型 | 2.0 kg | — |
| FMV | FMV Note A FMVA53L2SC | オリジナル（ヨドバシカメラ） | FMV Note A A53-L2 | 2026 夏 | Ryzen 5 7535U | 16 GB / 512 GB | 16.0 型 | 2.0 kg | — |
| FMV | FMV Note A K0AXJR20JF | オリジナル（ヨドバシカメラ） | FMV Note A A55-L3 | 2026 冬 | Ryzen AI 5 430 | 16 GB / 512 GB | 16.0 型 | 1.9 kg | ○ |
| FMV | FMV Note A K0AXJR08JF | オリジナル（ヨドバシカメラ） | FMV Note A A77-L3 | 2026 冬 | Ryzen AI 7 445 | 16 GB / 512 GB | 16.0 型 | 1.9 kg | ○ |
| FMV | FMV Note U K0N70009JP | オリジナル（ヨドバシカメラ） | FMV Note U UX-L3 | 2026 冬 | Core Ultra 7 355 | 16 GB / 512 GB | 14.0 型 | 0.634 kg | ○ |
| FMV | FMV Note U K0N7000AJP | オリジナル（ヨドバシカメラ） | FMV Note U UX-L3 | 2026 冬 | Core Ultra 7 355 | 16 GB / 512 GB | 14.0 型 | 0.889 kg | ○ |
| FMV | FMV Note U K0N7000BJP | オリジナル（ヨドバシカメラ） | FMV Note U UX-L3（近い） | 2026 冬 | Core Ultra 5 322 | 16 GB / 512 GB | 14.0 型 | 0.932 kg | ○ |
| FMV | FMV Note M K0NA0002JP | オリジナル（ヨドバシカメラ） | FMV Note M M55-L3 | 2026 冬 | Core 5 315 | 16 GB / 512 GB | 14.0 型 | 1.39 kg | — |
| FMV | FMV Note P FMVP75L1HC | オリジナル（ヨドバシカメラ） | FMV Note P P75-L1 | 2026 春 | Ryzen 7 250 | 16 GB / 512 GB | 16.0 型 | 1.68 kg | — |
| FMV | FMV Note A A76-L2 FMVA76L2SK | オリジナル（ケーズデンキ） | FMV Note A A75-L2（近い） | 2026 夏 | Ryzen 7 7735U | 32 GB / 512 GB | 16.0 型 | 1.9 kg | — |
| FMV | FMV Note A A53-L2 FMVA53L2SK | オリジナル（ケーズデンキ） | FMV Note A A53-L2 | 2026 夏 | Ryzen 5 7535U | 16 GB / 512 GB | 16.0 型 | 1.9 kg | — |
| FMV | FMV Note A FMVA77L2B6 | オリジナル（エディオン） | FMV Note A A77-L2 | 2026 夏 | Core i7-1355U | 32 GB / 512 GB | 16.0 型 | 2.0 kg | — |
| FMV | FMV Note A FMVA75L2B6 | オリジナル（エディオン） | FMV Note A A75-L2 | 2026 夏 | Ryzen 7 7735U | 16 GB / 512 GB | 16.0 型 | 1.9 kg | — |
| FMV | FMV Note A FMVA53L2S6 | オリジナル（エディオン） | FMV Note A A53-L2 | 2026 夏 | Ryzen 5 7535U | 16 GB / 512 GB | 16.0 型 | 1.9 kg | — |
| FMV | FMV Note A K0AXJR27JF | オリジナル（エディオン） | FMV Note A A55-L3 | 2026 冬 | Ryzen AI 5 430 | 16 GB / 512 GB | 16.0 型 | 1.9 kg | ○ |
| FMV | FMV Note A K0AXJR12JF | オリジナル（エディオン） | FMV Note A A77-L3 | 2026 冬 | Ryzen AI 7 445 | 16 GB / 512 GB | 16.0 型 | 1.9 kg | ○ |
| FMV | FMV Note C C77-L3 K0N90002JP | オリジナル（エディオン） | FMV Note C C77-L3 | 2026 冬 | Ryzen AI 7 445 | 16 GB / 512 GB | 13.3 型 | 1.111 kg | ○ |
| FMV | FMV Note U U77-L3 K0N60007JP | オリジナル（エディオン） | FMV Note U U77-L3 | 2026 冬 | Ryzen AI 7 445 | 16 GB / 512 GB | 14.0 型 | 0.869 kg | ○ |
| FMV | FMV Note U U59-L3 K0N6000BJP | オリジナル（エディオン） | FMV Note U U55-L3（近い） | 2026 冬 | Ryzen AI 5 430 | 16 GB / 512 GB | 14.0 型 | 0.932 kg | ○ |
| FMV | FMV Note M M55-L3 K0NA0004JP | オリジナル（エディオン） | FMV Note M M55-L3 | 2026 冬 | Core 5 315 | 16 GB / 512 GB | 14.0 型 | 1.39 kg | — |
| FMV | FMV Note U FMVU59L2B6 | オリジナル（エディオン） | FMV Note U U59-L2 | 2026 夏 | Core Ultra 5 226V | 16 GB / 512 GB | 14.0 型 | 0.908 kg | ○ |
| FMV | FMV Note A FMVA77L2BY | オリジナル（ヤマダデンキ） | FMV Note A A77-L2 | 2026 夏 | Core i7-1355U | 16 GB / 512 GB | 16.0 型 | ? | — |
| FMV | FMV Note A FMVA75L2LY | オリジナル（ヤマダデンキ） | FMV Note A A75-L2 | 2026 夏 | Ryzen 7 7735U | 16 GB / 512 GB | 16.0 型 | ? | — |
| FMV | FMV Note A A77-L3WZ（K0AXJR15JF） | オリジナル（ジョーシン） | FMV Note A A77-L3 | 2026 冬 | Ryzen AI 7 445 | 16 GB / 512 GB | 16.0 型 | 2.0 kg | ○ |
| FMV | FMV Note A A55-L3WZ | オリジナル（ジョーシン） | FMV Note A A55-L3 | 2026 冬 | Ryzen AI 5 430 | 16 GB / 512 GB | 16.0 型 | 1.9 kg | ○ |
| FMV | FMV Note A A79-L3BZ（K0NF0002JP） | オリジナル（ジョーシン） | FMV Note A A79-L3 | 2026 冬 | Ryzen AI 7 450 | 16 GB / 512 GB | 16.0 型 | 1.89 kg | ○ |
| FMV | FMV Note U U77-L3BZ（K0N60009JP） | オリジナル（ジョーシン） | FMV Note U U77-L3 | 2026 冬 | Ryzen AI 7 445 | 16 GB / 512 GB | 14.0 型 | 0.889 kg | ○ |
| FMV | FMV Note U U59-L3BZ | オリジナル（ジョーシン） | FMV Note U U59-L3 | 2026 冬 | Ryzen AI 5 430 | 16 GB / 512 GB | 14.0 型 | 0.932 kg | ○ |
| FMV | FMV Note M M55-L3SZ（K0NA0005JP） | オリジナル（ジョーシン） | FMV Note M M55-L3 | 2026 冬 | Core 5 315 | 16 GB / 512 GB | 14.0 型 | 1.39 kg | — |
| FMV | FMV Note A A53-L2 FMVA53L2BB | オリジナル（ビックカメラ） | FMV Note A A53-L2 | 2026 夏 | Ryzen 5 7535U | 16 GB / 512 GB | 16.0 型 | 1.9 kg | — |
| FMV | FMV Note U FMVU77L3BN | オリジナル（ノジマ） | FMV Note U U77-L3 | 2026 冬 | Ryzen AI 7 445 | 32 GB / 512 GB | 14.0 型 | 0.869 kg | ○ |
| FMV | FMV Note A A78-L2 FMVA78L2LN | 専用型番（ノジマ） | FMV Note A A75-L2（近い） | 2026 夏 | Ryzen 7 7735U | 32 GB / 512 GB | 16.0 型 | ? | — |
| FMV | FMV Note A A77-L2 |  |  | 2026 夏 | Core i7-1355U | 16 GB / 512 GB | 16.0 型 | 1.9 kg | — |
| FMV | FMV Note A A75-L2 |  |  | 2026 夏 | Ryzen 7 7735U | 16 GB / 512 GB | 16.0 型 | 1.9 kg | — |
| FMV | FMV Note A A53-L2 |  |  | 2026 夏 | Ryzen 5 7535U | 16 GB / 512 GB | 16.0 型 | 1.9 kg | — |
| FMV | FMV Note U U59-L2 |  |  | 2026 夏 | Core Ultra 5 226V | 16 GB / 512 GB | 14.0 型 | 0.908 kg | ○ |
| FMV | FMV Note P P75-L1 |  |  | 2026 春 | Ryzen 7 250 | 16 GB / 512 GB | 16.0 型 | 1.68 kg | — |
| NEC | LAVIE X14 |  |  | 2026 秋冬 | Core Ultra 7 355 | 32 GB / 512 GB | 14.0 型 | 1.021 kg | ○ |
| NEC | LAVIE S13 |  |  | 2026 秋冬 | Core Ultra 7 355 | 16 GB / 512 GB | 13.3 型 | 1.088 kg | ○ |
| NEC | LAVIE N13 |  |  | 2026 秋冬 | Core 5 320 | 16 GB / 256 GB | 13.3 型 | 1.177 kg | — |
| NEC | LAVIE N15 N1575/NAS |  |  | 2026 秋冬 | Snapdragon X X1-26-100 | 16 GB / 256 GB | 15.3 型 | 1.6 kg | ○ |
| NEC | LAVIE N15 N1570/NAS |  |  | 2026 秋冬 | Snapdragon X X1-26-100 | 16 GB / 256 GB | 15.3 型 | 1.6 kg | ○ |
| NEC | LAVIE N16 N1675 |  |  | 2026 夏 | Ryzen AI 7 445 | 16 GB / 512 GB | 16.0 型 | 2.0 kg | ○ |
| NEC | LAVIE N16 N1665 |  |  | 2026 夏 | Ryzen AI 5 430 | 16 GB / 256 GB | 16.0 型 | 2.0 kg | ○ |
| NEC | LAVIE N16 N1655 |  |  | 2026 夏 | Ryzen 5 230 | 16 GB / 256 GB | 16.0 型 | 2.0 kg | — |
| NEC | LAVIE A27 |  |  | 2026 夏 | Core i5-1335U | 16 GB / 512 GB | 27.0 型 | ? | — |
| NEC | LAVIE A23 |  |  | 2026 夏 | Core i5-1335U | 16 GB / 512 GB | 23.8 型 | ? | — |
| NEC | LAVIE N16 N1685/L |  |  | 2026 春 | Ryzen 7 7735U | 32 GB / 1 TB | 16.0 型 | ? | — |
| NEC | LAVIE SOL PC-S1365LAS2-YC | オリジナル（ヨドバシカメラ） | LAVIE SOL S1365/LA2 | 2026 夏 | Core Ultra 5 226V | 16 GB / 512 GB | 13.3 型 | 1.197 kg | ○ |
| NEC | LAVIE S13 PC-S1355NAS-YC | オリジナル（ヨドバシカメラ） | LAVIE S13 S1355/NA | 2026 秋冬 | Core Ultra 5 322 | 16 GB / 512 GB | 13.3 型 | 1.088 kg | ○ |
| NEC | LAVIE S13 PC-S1375NAS-YC | オリジナル（ヨドバシカメラ） | LAVIE S13 | 2026 秋冬 | Core Ultra 7 355 | 16 GB / 512 GB | 13.3 型 | 1.088 kg | ○ |
| NEC | LAVIE N13 PC-N1355NAS-YC | オリジナル（ヨドバシカメラ） | LAVIE N13 | 2026 秋冬 | Core 5 320 | 16 GB / 256 GB | 13.3 型 | 1.177 kg | — |
| NEC | LAVIE N16 PC-N1675MAL-YC | オリジナル（ヨドバシカメラ） | LAVIE N16 N1675 | 2026 夏 | Ryzen AI 7 445 | 16 GB / 512 GB | 16.0 型 | 2.0 kg | ○ |
| NEC | LAVIE N16 PC-N1665MAL-YC | オリジナル（ヨドバシカメラ） | LAVIE N16 N1665 | 2026 夏 | Ryzen AI 5 430 | 16 GB / 256 GB | 16.0 型 | 2.0 kg | ○ |
| NEC | LAVIE N16 PC-N1655MAL-YC | オリジナル（ヨドバシカメラ） | LAVIE N16 N1655 | 2026 夏 | Ryzen 5 230 | 16 GB / 256 GB | 16.0 型 | 2.0 kg | — |
| NEC | LAVIE N15 PC-N1575NAS-YC | オリジナル（ヨドバシカメラ） | LAVIE N15 N1575/NAS | 2026 秋冬 | Snapdragon X X1-26-100 | 16 GB / 256 GB | 15.3 型 | 1.6 kg | ○ |
| NEC | LAVIE A23 PC-A2355LAB-YC | オリジナル（ヨドバシカメラ） | LAVIE A23 | 2026 春 | Core i5-1335U | 32 GB / 512 GB | 23.8 型 | 9.6 kg | — |
| NEC | LAVIE A23 PC-A2355LAB2-YC | オリジナル（ヨドバシカメラ） | LAVIE A23 | 2026 夏 | Core i5-1335U | 16 GB / 512 GB | 23.8 型 | 9.6 kg | — |
| NEC | LAVIE N16 PC-N1655LKL | オリジナル（ケーズデンキ） | LAVIE N16 N1655/LA | 2026 春 | Core i5-1335U | 16 GB / 512 GB | 16.0 型 | 2.2 kg | — |
| NEC | LAVIE N16 PC-N1676LKB | オリジナル（ケーズデンキ） | LAVIE N16 N1675/LA（近い） | 2026 春 | Ryzen 7 7735U | 32 GB / 512 GB | 16.0 型 | ? | — |
| NEC | LAVIE S13 PC-S1355NKS | オリジナル（ケーズデンキ） | LAVIE S13 S1355/NA | 2026 秋冬 | Core Ultra 5 322 | 16 GB / 256 GB | 13.3 型 | 1.088 kg | ○ |
| NEC | LAVIE N15 PC-N1555KAL2-E6 | オリジナル（エディオン） | LAVIE N15 N1555/KAL2 | 2026 秋冬 | Core i5-1335U | 16 GB / 256 GB | 15.6 型 | 2.2 kg | — |
| NEC | LAVIE N16 PC-N1675MAL-E6 | オリジナル（エディオン） | LAVIE N16 N1675 | 2026 夏 | Ryzen AI 7 445 | 16 GB / 512 GB | 16.0 型 | 2.0 kg | ○ |
| NEC | LAVIE N16 PC-N1665MAS-E6 | オリジナル（エディオン） | LAVIE N16 N1665 | 2026 夏 | Ryzen AI 5 430 | 16 GB / 256 GB | 16.0 型 | 2.0 kg | ○ |
| NEC | LAVIE N16 PC-N1655LAL-E6B | オリジナル（エディオン） | LAVIE N16 N1655/LA | 2026 春 | Core i5-1335U | 16 GB / 256 GB | 16.0 型 | 2.2 kg | — |
| NEC | LAVIE N16 PC-N1635LAW-E6B | オリジナル（エディオン） | LAVIE N16 N1635/LA | 2026 春 | Core i3-1315U | 16 GB / 256 GB | 16.0 型 | 2.2 kg | — |
| NEC | LAVIE S13 PC-S1375NAS-E6 | オリジナル（エディオン） | LAVIE S13 | 2026 秋冬 | Core Ultra 7 355 | 16 GB / 512 GB | 13.3 型 | 1.088 kg | ○ |
| NEC | LAVIE S13 PC-S1355NAS-E6 | オリジナル（エディオン） | LAVIE S13 S1355/NA | 2026 秋冬 | Core Ultra 5 322 | 16 GB / 256 GB | 13.3 型 | 1.088 kg | ○ |
| NEC | LAVIE N16 PC-N1655LAL-Y | オリジナル（ヤマダデンキ） | LAVIE N16 N1655/LA | 2026 春 | Core i5-1335U | 16 GB / 512 GB | 16.0 型 | ? | — |
| NEC | LAVIE N16 PC-N1675LAE-Y | オリジナル（ヤマダデンキ） | LAVIE N16 N1675/LA | 2026 春 | Ryzen 7 7735U | 16 GB / 512 GB | 16.0 型 | ? | — |
| NEC | LAVIE N16 PC-N1665MAL-Y | オリジナル（ヤマダデンキ） | LAVIE N16 N1665 | 2026 夏 | Ryzen AI 5 430 | 16 GB / 256 GB | 16.0 型 | ? | ○ |
| NEC | LAVIE S13 PC-S1376NAS-J | オリジナル（ジョーシン） | LAVIE S13（近い） | 2026 秋冬 | Core Ultra 7 355 | 32 GB / 512 GB | 13.3 型 | 1.088 kg | ○ |
| NEC | LAVIE S13 PC-S1355NAS-J | オリジナル（ジョーシン） | LAVIE S13 S1355/NA | 2026 秋冬 | Core Ultra 5 322 | 16 GB / 512 GB | 13.3 型 | 1.088 kg | ○ |
| NEC | LAVIE N16 PC-N1686LAW-J-B | オリジナル（ジョーシン） | LAVIE N16 N1685/L（近い） | 2026 春 | Core i7-1355U | 32 GB / 1 TB | 16.0 型 | 2.2 kg | — |
| NEC | LAVIE N16 PC-N1676LAL-J-B | オリジナル（ジョーシン） | LAVIE N16 N1675/LA（近い） | 2026 春 | Core i7-1355U | 16 GB / 512 GB | 16.0 型 | 2.2 kg | — |
| NEC | LAVIE N16 PC-N1655LAW-J-B | オリジナル（ジョーシン） | LAVIE N16 N1655/LA | 2026 春 | Core i5-1335U | 16 GB / 512 GB | 16.0 型 | 2.2 kg | — |
| NEC | LAVIE N16 PC-N1656LZL-2 | 専用型番（ビックカメラ） | LAVIE N16 N1655/LA（近い） | 2026 春 | Core i5-1335U | 32 GB / 512 GB | 16.0 型 | 2.2 kg | — |
| NEC | LAVIE N16 PC-N1676MXL-32 | 専用型番（ノジマ） | LAVIE N16 N1675（近い） | 2026 夏 | Ryzen AI 7 445 | 32 GB / 512 GB | 16.0 型 | ? | ○ |
| NEC | LAVIE N16 PC-N1675MXL-N | 専用型番（ノジマ） | LAVIE N16 N1675 | 2026 夏 | Ryzen AI 7 445 | 16 GB / 256 GB | 16.0 型 | ? | ○ |
| NEC | LAVIE S13 PC-S1376NXB32 | 専用型番（ノジマ） | LAVIE S13（近い） | 2026 秋冬 | Core Ultra 7 355 | 32 GB / 512 GB | 13.3 型 | ? | ○ |
| NEC | LAVIE S13 S1355/NA |  |  | 2026 秋冬 | Core Ultra 5 322 | 16 GB / 512 GB | 13.3 型 | 1.088 kg | ○ |
| NEC | LAVIE SOL S1365/LA2 |  |  | 2026 夏 | Core Ultra 5 226V | 16 GB / 512 GB | 13.3 型 | 1.197 kg | ○ |
| NEC | LAVIE N16 N1655/LA |  |  | 2026 春 | Core i5-1335U | 16 GB / 512 GB | 16.0 型 | 2.2 kg | — |
| NEC | LAVIE N16 N1635/LA |  |  | 2026 春 | Core i3-1315U | 16 GB / 512 GB | 16.0 型 | 2.2 kg | — |
| NEC | LAVIE N16 N1675/LA |  |  | 2026 春 | Ryzen 7 7735U | 16 GB / 512 GB | 16.0 型 | 2.2 kg | — |
| NEC | LAVIE N15 N1555/KAL2 |  |  | 2026 秋冬 | Core i5-1335U | 16 GB / 256 GB | 15.6 型 | 2.2 kg | — |
| dynabook | dynabook XP9 P1P9ARBL |  |  | 2026 秋冬 | Core Ultra 7 355 | 32 GB / 512 GB | 14.0 型 | 0.999 kg | ○ |
| dynabook | dynabook XP7 P1P7ARBL |  |  | 2026 秋冬 | Core Ultra 5 322 | 16 GB / 512 GB | 14.0 型 | 0.999 kg | ○ |
| dynabook | dynabook X9 |  |  | 2026 秋冬 | Core Ultra 7 355 | 16 GB / 512 GB | 13.3 型 | 0.948 kg | ○ |
| dynabook | dynabook X7 |  |  | 2026 秋冬 | Core Ultra 5 322 | 16 GB / 512 GB | 13.3 型 | 0.948 kg | ○ |
| dynabook | dynabook G9 |  |  | 2026 秋冬 | Core Ultra 7 355 | 16 GB / 512 GB | 13.3 型 | 0.899 kg | ○ |
| dynabook | dynabook T7 |  |  | 2026 秋冬 | Core 7 150U | 16 GB / 512 GB | 16.0 型 | 1.99 kg | — |
| dynabook | dynabook T6 |  |  | 2026 秋冬 | Core 7 150U | 16 GB / 512 GB | 16.0 型 | 1.99 kg | — |
| dynabook | dynabook C7 P1C7A3PL |  |  | 2026 秋冬 | Core 7 150U | 16 GB / 512 GB | 16.0 型 | 1.85 kg | — |
| dynabook | dynabook T9（2026 春） |  |  | 2026 春 | Core 7 150U | 32 GB / 1 TB | 16.0 型 | ? | — |
| dynabook | dynabook G6 P1G6ADBL | オリジナル（ヨドバシカメラ） | dynabook G6 | 2026 夏 | Core Ultra 5 125U | 16 GB / 512 GB | 13.3 型 | 0.927 kg | — |
| dynabook | dynabook G8 P1G8ADBL | オリジナル（ヨドバシカメラ） | dynabook G8 | 2026 夏 | Core Ultra 7 155U | 16 GB / 512 GB | 13.3 型 | 0.927 kg | — |
| dynabook | dynabook G7 P1G7ADBL | オリジナル（ヨドバシカメラ） | dynabook G7 | 2026 夏 | Core Ultra 5 322 | 16 GB / 512 GB | 13.3 型 | 0.977 kg | ○ |
| dynabook | dynabook GS5 P1S5ADBB | オリジナル（ヨドバシカメラ） | dynabook GS5 P1S5APEB | 2026 夏 | Core Ultra 5 125U | 16 GB / 512 GB | 13.3 型 | 0.849 kg | — |
| dynabook | dynabook V6 P1V6ADBL | オリジナル（ヨドバシカメラ） | dynabook V6 P1V6APBL | 2026 夏 | Core Ultra 5 225U | 16 GB / 512 GB | 13.3 型 | 0.979 kg | — |
| dynabook | dynabook M6 P1M6A3DL | オリジナル（ヨドバシカメラ） | dynabook M6 P1M6APEL | 2026 秋冬 | Core 5 120U | 16 GB / 512 GB | 14.0 型 | 1.38 kg | — |
| dynabook | dynabook M P1M6A2DH | オリジナル（ヨドバシカメラ） | dynabook M6 P1M6A2PH（近い） | 2026 冬 | Core 7 350 | 16 GB / 512 GB | 14.0 型 | 1.199 kg | — |
| dynabook | dynabook R7 P1R7ADBL | オリジナル（ヨドバシカメラ） | dynabook R7 P1R7APBL | 2026 秋冬 | Core Ultra 5 225H | 16 GB / 512 GB | 14.0 型 | 0.95 kg | — |
| dynabook | dynabook X9 P1X9ADBL | オリジナル（ヨドバシカメラ） | dynabook X9 | 2026 秋冬 | Core Ultra 7 355 | 16 GB / 512 GB | 13.3 型 | 0.95 kg | ○ |
| dynabook | dynabook T6 P1T6A3DL | オリジナル（ヨドバシカメラ） | dynabook T6 | 2026 秋冬 | Core 7 150U | 16 GB / 512 GB | 16.0 型 | 1.99 kg | — |
| dynabook | dynabook T5 P1T5A3VL | オリジナル（ヨドバシカメラ） | dynabook T5 P1T5A3PL | 2026 秋冬 | Core 5 120U | 16 GB / 512 GB | 16.0 型 | 1.99 kg | — |
| dynabook | dynabook C7 P1C7A3DL | オリジナル（ヨドバシカメラ） | dynabook C7 P1C7A3PL | 2026 秋冬 | Core 7 150U | 16 GB / 512 GB | 16.0 型 | 1.85 kg | — |
| dynabook | dynabook C6 P1C6A3DL | オリジナル（ヨドバシカメラ） | dynabook C6 P1C6A3PL | 2026 秋冬 | Core 5 120U | 16 GB / 512 GB | 16.0 型 | 1.85 kg | — |
| dynabook | dynabook T8 P3T8A3LE | オリジナル（エディオン） | dynabook T7（近い） | 2026 秋冬 | Core 7 150U | 32 GB / 512 GB | 16.0 型 | 1.99 kg | — |
| dynabook | dynabook T5 P3T5A3SE | オリジナル（エディオン） | dynabook T5 P1T5A3PL | 2026 秋冬 | Core 5 120U | 16 GB / 512 GB | 16.0 型 | 1.99 kg | — |
| dynabook | dynabook C7 P3C7A3LE | オリジナル（エディオン） | dynabook C7 P1C7A3PL | 2026 秋冬 | Core 7 150U | 16 GB / 512 GB | 16.0 型 | 1.85 kg | — |
| dynabook | dynabook C5 P3C5A3SE | オリジナル（エディオン） | dynabook C5 P1C5A3PL | 2026 秋冬 | Core 3 100U | 16 GB / 512 GB | 16.0 型 | 1.85 kg | — |
| dynabook | dynabook T8 P3T8ABGE | オリジナル（エディオン） | dynabook T7/AB P2T7ABPL（近い） | 2026 夏 | Core i7-1360P | 32 GB / 512 GB | 15.6 型 | 1.98 kg | — |
| dynabook | dynabook T5 P1T5ABGE | オリジナル（エディオン） | dynabook T5/AB P1T5ABPG | 2026 夏 | Core i5-1334U | 16 GB / 512 GB | 15.6 型 | 1.98 kg | — |
| dynabook | dynabook G7 P4G7ALBE | オリジナル（エディオン） | dynabook G7 | 2026 夏 | Core Ultra 5 322 | 16 GB / 512 GB | 13.3 型 | 0.899 kg | ○ |
| dynabook | dynabook M6 P4M6A2HE | オリジナル（エディオン） | dynabook M6 P1M6A2PH | 2026 冬 | Core 5 320 | 16 GB / 512 GB | 14.0 型 | 1.119 kg | — |
| dynabook | dynabook T7 P3T7ABYL | 専用型番（ヤマダデンキ） | dynabook T7/AB P2T7ABPL | 2026 夏 | Core i7-1360P | 32 GB / 512 GB | 15.6 型 | ? | — |
| dynabook | dynabook T6 P3T6ABYG | 専用型番（ヤマダデンキ） | dynabook T6/AB P1T6ABPG | 2026 夏 | Core i7-1355U | 16 GB / 512 GB | 15.6 型 | ? | — |
| dynabook | dynabook T7 P3T7A3YG | 専用型番（ヤマダデンキ） | dynabook T7 | 2026 秋冬 | Core 7 150U | 16 GB / 512 GB | 16.0 型 | ? | — |
| dynabook | dynabook T6 P3T6A3YL | 専用型番（ヤマダデンキ） | dynabook T6 | 2026 秋冬 | Core 7 150U | 16 GB / 512 GB | 16.0 型 | ? | — |
| dynabook | dynabook S7 P3S7A2YB | 専用型番（ヤマダデンキ） | dynabook S6 P1S6APES（近い） | 2026 冬 | Core Ultra 5 322 | 16 GB / 512 GB | 13.3 型 | ? | ○ |
| dynabook | dynabook S6 P3S6AYES | 専用型番（ヤマダデンキ） | dynabook S6 P1S6APES | 2026 春 | Core 5 120U | 16 GB / 512 GB | 13.3 型 | ? | — |
| dynabook | dynabook A5 P1A5ABBB | 専用型番（ビックカメラ） | dynabook T5/AB P1T5ABPG（近い） | 2026 夏 | Core i5-1334U | 16 GB / 256 GB | 15.6 型 | 1.77 kg | — |
| dynabook | dynabook A7 P1A7ABBB | 専用型番（ビックカメラ） | dynabook T6/AB P1T6ABPG（近い） | 2026 夏 | Core i7-1355U | 16 GB / 512 GB | 15.6 型 | 1.77 kg | — |
| dynabook | dynabook T6 P2T6ABBG | 専用型番（ビックカメラ） | dynabook T6/AB P1T6ABPG | 2026 夏 | Core i7-1355U | 16 GB / 512 GB | 15.6 型 | 1.98 kg | — |
| dynabook | dynabook G6 P2G6ABBB | 専用型番（ビックカメラ） | dynabook G6 | 2026 夏 | Core Ultra 5 125U | 16 GB / 512 GB | 13.3 型 | 0.849 kg | — |
| dynabook | dynabook V6 P2V6ABBL | 専用型番（ビックカメラ） | dynabook V6 P1V6APBL | 2026 夏 | Core Ultra 5 225U | 16 GB / 512 GB | 13.3 型 | 0.979 kg | — |
| dynabook | dynabook E5 P1E5A3NG | 専用型番（ノジマ） | dynabook T5 P1T5A3PL（近い） | 2026 秋冬 | Core 5 120U | 16 GB / 512 GB | 16.0 型 | ? | — |
| dynabook | dynabook E7 P1E7A3NL | 専用型番（ノジマ） | dynabook T6（近い） | 2026 秋冬 | Core 7 150U | 16 GB / 512 GB | 16.0 型 | ? | — |
| dynabook | dynabook E8 P1E8A3NL | 専用型番（ノジマ） | dynabook T7（近い） | 2026 秋冬 | Core 7 150U | 16 GB / 512 GB | 16.0 型 | ? | — |
| dynabook | dynabook E7 P1E7ABNL | 専用型番（ノジマ） | dynabook T6/AB P1T6ABPG（近い） | 2026 夏 | Core i7-1355U | ? / ? | 15.6 型 | ? | — |
| dynabook | dynabook E5 P1E5ABNG | 専用型番（ノジマ） | dynabook T5/AB P1T5ABPG（近い） | 2026 夏 | Core i5-1334U | ? / ? | 15.6 型 | ? | — |
| dynabook | dynabook G7 P1G7ANEB | 専用型番（ノジマ） | dynabook G7 | 2026 夏 | Core Ultra 5 322 | 16 GB / 512 GB | 13.3 型 | ? | ○ |
| dynabook | dynabook G6 |  |  | 2026 夏 | Core Ultra 5 125U | 16 GB / 512 GB | 13.3 型 | 0.849 kg | — |
| dynabook | dynabook G8 |  |  | 2026 夏 | Core Ultra 7 155U | 16 GB / 512 GB | 13.3 型 | 0.849 kg | — |
| dynabook | dynabook G7 |  |  | 2026 夏 | Core Ultra 5 322 | 16 GB / 512 GB | 13.3 型 | 0.899 kg | ○ |
| dynabook | dynabook GS5 P1S5APEB |  |  | 2026 夏 | Core Ultra 5 125U | 16 GB / 256 GB | 13.3 型 | 0.849 kg | — |
| dynabook | dynabook V6 P1V6APBL |  |  | 2026 夏 | Core Ultra 5 225U | 16 GB / 256 GB | 13.3 型 | 0.979 kg | — |
| dynabook | dynabook M6 P1M6A2PH |  |  | 2026 冬 | Core 5 320 | 16 GB / 512 GB | 14.0 型 | 1.199 kg | — |
| dynabook | dynabook M6 P1M6APEL |  |  | 2026 秋冬 | Core 5 120U | 16 GB / 256 GB | 14.0 型 | 1.38 kg | — |
| dynabook | dynabook R7 P1R7APBL |  |  | 2026 秋冬 | Core Ultra 5 225H | 16 GB / 512 GB | 14.0 型 | 0.94 kg | — |
| dynabook | dynabook T5 P1T5A3PL |  |  | 2026 秋冬 | Core 5 120U | 16 GB / 512 GB | 16.0 型 | 1.99 kg | — |
| dynabook | dynabook C6 P1C6A3PL |  |  | 2026 秋冬 | Core 5 120U | 16 GB / 512 GB | 16.0 型 | 1.85 kg | — |
| dynabook | dynabook C5 P1C5A3PL |  |  | 2026 秋冬 | Core 3 100U | 16 GB / 512 GB | 16.0 型 | 1.85 kg | — |
| dynabook | dynabook T5/AB P1T5ABPG |  |  | 2026 夏 | Core i5-1334U | 16 GB / 256 GB | 15.6 型 | 1.98 kg | — |
| dynabook | dynabook T6/AB P1T6ABPG |  |  | 2026 夏 | Core i7-1355U | 16 GB / 256 GB | 15.6 型 | 1.98 kg | — |
| dynabook | dynabook T7/AB P2T7ABPL |  |  | 2026 夏 | Core i7-1360P | 16 GB / 512 GB | 15.6 型 | 1.98 kg | — |
| dynabook | dynabook S6 P1S6APES |  |  | 2026 春 | Core 5 120U | 16 GB / 256 GB | 13.3 型 | 1.21 kg | — |
| Lenovo | IdeaPad Slim 5 Gen 10 83HX00CVJP |  |  | 2026 春 | Ryzen AI 5 330 | 16 GB / 512 GB | 14.0 型 | ? | ○ |
| Lenovo | IdeaPad Slim 3i Gen 11 83UQ003MJP |  |  | 2026 夏 | Core Ultra 7 355 | 16 GB / 512 GB | 14.0 型 | ? | ○ |
| Lenovo | IdeaPad Slim 3i Gen 11 83US0007JP |  |  | 2026 夏 | Core Ultra 7 355 | 16 GB / 512 GB | 16.0 型 | ? | ○ |
| Lenovo | IdeaPad Slim 5i Gen 10 83NC002YJP |  |  | 2026 秋 | Core Ultra 5 225H | 24 GB / 512 GB | 14.0 型 | ? | — |
| Lenovo | IdeaPad Slim 3i Gen 11 83UQ003ME6 | オリジナル（エディオン） | IdeaPad Slim 3i Gen 11 83UQ003MJP | 2026 夏 | Core Ultra 7 355 | 16 GB / 512 GB | 14.0 型 | 1.43 kg | ○ |
| VAIO | VAIO S13（2026 年 11 月） |  |  | 2026 秋冬 | Core 5 320 | 16 GB / 512 GB | 13.3 型 | 0.976 kg | — |
| VAIO | VAIO F16（2026 年 11 月・Core 5） |  |  | 2026 秋冬 | Core 5 320 | 16 GB / 512 GB | 16.0 型 | 1.57 kg | — |
| VAIO | VAIO F16（2026 年 11 月・Core 7） |  |  | 2026 秋冬 | Core 7 350 | 32 GB / 512 GB | 16.0 型 | 1.57 kg | — |
| VAIO | VAIO SX14-R（2026 年 5 月・標準仕様） |  |  | 2026 夏 | Core Ultra（シリーズ3） | ? / ? | 14.0 型 | ? | ○ |
| VAIO | VAIO T（2026 年 9 月） | オリジナル（ノジマ） | DB に未登録 | 2026 秋冬 | Core Ultra 5 325 | 16 GB / 512 GB | 13.3 型 | 1.262 kg | ? |
| Dell | Dell 15 DC15250（Core i5） |  |  | 2026 夏 | Core i5-1334U | 16 GB / 512 GB | 15.6 型 | 1.62 kg | — |
| Dell | Dell 15 D15260（Core Ultra 5） |  |  | 2026 夏 | Core Ultra 5 225H | 16 GB / 512 GB | 15.6 型 | 1.66 kg | — |
| Dell | Dell 15 D15260（Core Ultra 7） |  |  | 2026 夏 | Core Ultra 7 255H | 16 GB / 512 GB | 15.6 型 | 1.66 kg | — |
| Dell | Dell 14S DS14265（Ryzen AI 5） |  |  | 2026 夏 | Ryzen AI 5 430 | 16 GB / 512 GB | 14.0 型 | 1.51 kg | ○ |
| Dell | Dell 14S DS14265（Ryzen AI 7） |  |  | 2026 夏 | Ryzen AI 7 445 | 16 GB / 512 GB | 14.0 型 | 1.51 kg | ○ |
| Dell | Dell 16S DS16265（Ryzen AI 5） |  |  | 2026 夏 | Ryzen AI 5 430 | 16 GB / 512 GB | 16.0 型 | 1.81 kg | ○ |
| Dell | Dell 16S DS16265（Ryzen AI 7） |  |  | 2026 夏 | Ryzen AI 7 445 | 16 GB / 512 GB | 16.0 型 | 1.81 kg | ○ |
| Dell | Dell 14S DS14270（Core 5） |  |  | 2026 冬 | Core 5 320 | 16 GB / 512 GB | 14.0 型 | 1.15 kg | — |
| Dell | XPS 14 DA14260 |  |  | 2026 夏 | Core Ultra X7 358H | 32 GB / 512 GB | 14.0 型 | 1.36 kg | ○ |
| Dell | Dell 16 Plus 2-in-1 DB06250 |  |  | 2026 夏 | Core Ultra 7 256V | 16 GB / 1 TB | 16.0 型 | 2.03 kg | ○ |
| Dell | Dell 15 DC15250 ND55-GNM3SCYD | オリジナル（ヨドバシカメラ） | Dell 15 DC15250（Core i5） | 2026 春 | Core i5-1334U | 16 GB / 512 GB | 15.6 型 | 1.62 kg | — |
| Dell | Dell 16 DC16250 ND46-GNM3SCYD | オリジナル（ヨドバシカメラ） | Dell 16 DC16250（直販） | 2026 春 | Core 5 120U | 8 GB / 512 GB | 16.0 型 | ? | — |
| Dell | Dell 15 D15260 ND65-GNM3SCYD | 専用型番（ヨドバシカメラ） | Dell 15 D15260（Core Ultra 5） | 2026 夏 | Core Ultra 5 225H | 16 GB / 512 GB | 15.6 型 | 1.66 kg | — |
| Dell | Dell 14 Plus DB14255 MCL54-FWM3CYD | 専用型番（ヨドバシカメラ） | Dell 14 Plus MCL54-FNC | 2026 夏 | Ryzen AI 5 340 | 16 GB / 512 GB | 14.0 型 | 1.52 kg | ○ |
| Dell | Dell 16 Plus DB16255 NCL56-FWM3CYD | 専用型番（ヨドバシカメラ） | Dell 16 Plus NCL56-FNC | 2026 夏 | Ryzen AI 5 340 | 16 GB / 512 GB | 16.0 型 | 1.83 kg | ○ |
| Dell | Dell 14 DC14255 MCD44-GNM3SCYD | 専用型番（ヨドバシカメラ） | Dell 14 DC14255 | 2026 夏 | Ryzen AI 5 330 | 16 GB / 512 GB | 14.0 型 | 1.56 kg | ○ |
| Dell | XPS 13 DX13260 MAX53T-GWM3SCYD | 専用型番（ヨドバシカメラ） | DB に未登録 | 2026 夏 | Core 5 320 | 16 GB / 512 GB | 13.4 型 | 1.0 kg | — |
| Dell | XPS 13 DX13260 MAX43T-GWM3SCYD | 専用型番（ヨドバシカメラ） | DB に未登録 | 2026 夏 | Core 5 320 | 8 GB / 512 GB | 13.4 型 | 1.0 kg | — |
| Dell | XPS 13 DX13260 MAX53T-GWM3SE6 | オリジナル（エディオン） | DB に未登録 | 2026 夏 | Core 5 320 | 16 GB / 512 GB | 13.4 型 | 1.0 kg | — |
| Dell | Dell 15 DC15250 ND55-GWM3SE6 | オリジナル（エディオン） | Dell 15 DC15250（Core i5） | 2026 秋冬 | Core i5-1334U | 16 GB / 512 GB | 15.6 型 | 1.62 kg | — |
| Dell | Dell 15 ND55-GNM3B | 専用型番（ヤマダデンキ） | Dell 15 DC15250（Core i5） | 2026 夏 | Core i5-1334U | 16 GB / 512 GB | 15.6 型 | ? | — |
| Dell | Dell 15 D15260 ND85-GWM3BJ | 専用型番（ジョーシン） | Dell 15 D15260（Core Ultra 7） | 2026 夏 | Core Ultra 7 255H | 16 GB / 512 GB | 15.6 型 | ? | — |
| Dell | Dell 14 Plus MCL54-FNC |  |  | 2026 夏 | Ryzen AI 5 340 | 16 GB / 512 GB | 14.0 型 | 1.52 kg | ○ |
| Dell | Dell 16 Plus NCL56-FNC |  |  | 2026 夏 | Ryzen AI 5 340 | 16 GB / 512 GB | 16.0 型 | 1.83 kg | ○ |
| Dell | Dell 16 DC16250（直販） |  |  | 2026 春 | Core 5 120U | 16 GB / 512 GB | 16.0 型 | 1.98 kg | — |
| Dell | Dell 14 DC14255 |  |  | 2026 夏 | Ryzen AI 5 330 | 16 GB / 512 GB | 14.0 型 | ? | ○ |
| ASUS | Vivobook 16 M1607GA（Ryzen AI 7） |  |  | 2026 春 | Ryzen AI 7 445 | 16 GB / 512 GB | 16.0 型 | 1.88 kg | ○ |
| ASUS | Vivobook 16 X1607AA（Core Ultra 5） |  |  | 2026 夏 | Core Ultra 5 325 | 16 GB / 512 GB | 16.0 型 | 1.88 kg | ○ |
| ASUS | Vivobook 16 X1607QA（Snapdragon） |  |  | 2026 夏 | Snapdragon X X1-26-100 | 8 GB / 256 GB | 16.0 型 | 1.88 kg | — |
| ASUS | Vivobook 15 X1504MA（Core 5） |  |  | 2026 秋冬 | Core 5 315 | 16 GB / 512 GB | 15.6 型 | 1.7 kg | — |
| ASUS | Vivobook S 16 S5608QA |  |  | 2026 秋冬 | Snapdragon X X1-26-101 | 16 GB / 256 GB | 16.0 型 | 1.6 kg | ○ |
| ASUS | Vivobook S 14 S5408QA |  |  | 2026 冬 | Snapdragon X X1-26-101 | 16 GB / 256 GB | 14.0 型 | 1.28 kg | ○ |
| ASUS | Zenbook 14 UM3406GA（Ryzen AI 5） |  |  | 2026 春 | Ryzen AI 5 430 | 16 GB / 512 GB | 14.0 型 | 1.28 kg | ○ |
| ASUS | Zenbook 14 UM3406GA（Ryzen AI 7） |  |  | 2026 春 | Ryzen AI 7 445 | 16 GB / 1 TB | 14.0 型 | 1.28 kg | ○ |
| ASUS | Zenbook 14 UX3480KA（Ryzen AI 5） |  |  | 2026 冬 | Ryzen AI 5 330 | 16 GB / 512 GB | 14.0 型 | 1.3 kg | ○ |
| ASUS | Zenbook 14 UX3480KA（Ryzen AI 7） |  |  | 2026 冬 | Ryzen AI 7 345 | 16 GB / 512 GB | 14.0 型 | 1.3 kg | ○ |
| ASUS | Zenbook 14 UX3480QA（Snapdragon） |  |  | 2026 秋冬 | Snapdragon X X1-26-100 | 16 GB / 256 GB | 14.0 型 | 1.1 kg | ○ |
| ASUS | Zenbook SORA 16 UX3607QA |  |  | 2026 夏 | Snapdragon X X1-26-100 | 16 GB / 512 GB | 16.0 型 | 1.1 kg | ○ |
| ASUS | Zenbook S14 UX5406AA |  |  | 2026 春 | Core Ultra 9 386H | 32 GB / 1 TB | 14.0 型 | 1.2 kg | ○ |
| ASUS | Zenbook DUO UX8407AA |  |  | 2026 春 | Core Ultra X9 388H | 32 GB / 1 TB | 14.0 型 | 1.35 kg | ○ |
| ASUS | TUF Gaming A16 FA608UMI |  |  | 2026 春 | Ryzen 7 260 | 16 GB / 512 GB | 16.0 型 | 2.2 kg | — |
| ASUS | Vivobook 16 M1607GA-AI7165WSBUE6 | オリジナル（エディオン） | Vivobook 16 M1607GA（Ryzen AI 7） | 2026 夏 | Ryzen AI 7 445 | 16 GB / 512 GB | 16.0 型 | 1.88 kg | ○ |
| ASUS | Vivobook S14 M3407KA-AI5165WSGRE6/EC | オリジナル（エディオン） | Vivobook S 14 M3407KA | 2026 冬 | Ryzen AI 5 330 | 16 GB / 512 GB | 14.0 型 | 1.4 kg | ○ |
| ASUS | Zenbook 14 UX3480KA-TAI5162BUSE6 | オリジナル（エディオン） | Zenbook 14 UX3480KA（Ryzen AI 5） | 2026 冬 | Ryzen AI 5 330 | 16 GB / 256 GB | 14.0 型 | 1.3 kg | ○ |
| ASUS | Zenbook 14 UX3480KA-TAI7165BUSE6 | オリジナル（エディオン） | Zenbook 14 UX3480KA（Ryzen AI 7） | 2026 冬 | Ryzen AI 7 345 | 16 GB / 512 GB | 14.0 型 | 1.3 kg | ○ |
| ASUS | Vivobook 15 X1504MA-C385WSBUE6 | オリジナル（エディオン） | Vivobook 15 X1504MA（Core 5）（近い） | 2026 秋冬 | Core 3 304 | 8 GB / 512 GB | 15.6 型 | 1.7 kg | — |
| ASUS | Vivobook 15 X1504MA-C5165WSBUE6 | オリジナル（エディオン） | Vivobook 15 X1504MA（Core 5） | 2026 秋冬 | Core 5 315 | 16 GB / 512 GB | 15.6 型 | 1.7 kg | — |
| ASUS | Vivobook 15 M1502NAQ-R7165WSBUE6 | オリジナル（エディオン） | Vivobook 15 X1504MA（Core 5）（近い） | 2026 春 | Ryzen 7 170 | 16 GB / 512 GB | 15.6 型 | 1.7 kg | — |
| ASUS | Vivobook 16 M1607KA-AI5YAWS | 専用型番（ヤマダデンキ） | Vivobook 16 M1607KA | 2026 春 | Ryzen AI 5 330 | 16 GB / 512 GB | 16.0 型 | ? | ○ |
| ASUS | Vivobook Go 15 E1504FA-R385WSBLE6 | オリジナル（エディオン） | Vivobook Go 15 E1504FA | 2026 夏 | Ryzen 3 7320U | 8 GB / 512 GB | 15.6 型 | 1.63 kg | — |
| ASUS | Vivobook Go 15 E1504FA-R5165WSBLE6 | オリジナル（エディオン） | Vivobook Go 15 E1504FA | 2026 春 | Ryzen 5 7520U | 16 GB / 512 GB | 15.6 型 | 1.63 kg | — |
| ASUS | Vivobook S 14 M3407KA |  |  | 2026 冬 | Ryzen AI 5 330 | 16 GB / 512 GB | 14.0 型 | 1.4 kg | ○ |
| ASUS | Vivobook 16 M1607KA |  |  | 2026 春 | Ryzen AI 5 330 | 16 GB / 512 GB | 16.0 型 | 1.88 kg | ○ |
| ASUS | Vivobook Go 15 E1504FA |  |  | 2026 夏 | Ryzen 3 7320U | 8 GB / 512 GB | 15.6 型 | 1.63 kg | — |
| ASUS | Vivobook Go 15 E1504FA |  |  | 2026 春 | Ryzen 5 7520U | 16 GB / 512 GB | 15.6 型 | 1.63 kg | — |
| HP | HP OmniBook 3 14 G1（Core 5） |  |  | 2026 冬 | Core 5 320 | 16 GB / 512 GB | 14.0 型 | 1.4 kg | — |
| HP | HP OmniBook 3 14 G1（Core 7） |  |  | 2026 冬 | Core 7 350 | 16 GB / 512 GB | 14.0 型 | 1.4 kg | — |
| HP | HP OmniBook 3 14 G1（Core Ultra 5） |  |  | 2026 冬 | Core Ultra 5 322 | 16 GB / 512 GB | 14.0 型 | 1.4 kg | ○ |
| HP | HP OmniBook 3 16 G1（Core 5） |  |  | 2026 冬 | Core 5 315 | 16 GB / 512 GB | 16.0 型 | 1.64 kg | — |
| HP | HP OmniBook 3 16 G1（Core 7） |  |  | 2026 冬 | Core 7 350 | 16 GB / 512 GB | 16.0 型 | 1.64 kg | — |
| HP | HP OmniBook 3 16 G1（Core Ultra 5） |  |  | 2026 冬 | Core Ultra 5 322 | 16 GB / 512 GB | 16.0 型 | 1.64 kg | ○ |
| HP | HP OmniBook 5 16 G1 |  |  | 2026 春 | Ryzen 7 8840U | 16 GB / 512 GB | 16.0 型 | 1.79 kg | — |
| HP | HP OmniBook X 14 G1 |  |  | 2026 夏 | Core Ultra 5 325 | 16 GB / 1 TB | 14.0 型 | 1.3 kg | ○ |
| HP | HyperX OMEN 15 G1 |  |  | 2026 秋冬 | Core i7-14650HX | 24 GB / 1 TB | 15.3 型 | 2.21 kg | — |

○ は Copilot+ PC、— は違う、? は未確認。「元モデル」は店オリジナルのもとになった通常モデル（「近い」は元モデルが DB になく、いちばん近い通常モデル）。「店」の欄の「オリジナル」は店がオリジナル・限定と書いているもの、「専用型番」は店の表記はないがその店向けの型番のもの。

## 次に足すもの / Next batches

- dynabook：T9・T5（2026 秋冬）、C6・C5、XD5
- FMV：Note Q、FMV Desktop F、Note P（2026 春）、Note A の春・夏モデル
- NEC：LAVIE S13・N13 の店頭型番、LAVIE NEXTREME（2026 夏）、LAVIE N16 の夏モデルの CPU と型番の対応
- Dell・ASUS・HP：ほかの店（ケーズ・ビック・ノジマ）のオリジナル
- 元モデルが DB にない店オリジナル：VAIO T（ノジマ）、XPS 13（ヨドバシ・エディオン）。「近い」で紐づけた 24 機種は、元モデルが分かれば差し替える
- Lenovo：IdeaPad Slim 5a Gen 11、Yoga シリーズの量販店モデル、IdeaPad Vibe Gen 12（2026 年 12 月 4 日発売）
- VAIO：SX14-R の標準仕様の内訳
- 量販店オリジナル：ジョーシンの FMV・LAVIE N16 の「違い」（商品ページにも記載がない）、ビックカメラ・ノジマの専用型番が本当にその店だけかの確認、店頭だけのモデル
- 未確認の項目（重さ・電池・型番など）を埋める
