# 機種 DB / Product DB

量販店で売られている 2026 年以降のノート PC を、メーカーごとに 1 ファイルで持つ。接客練習の候補、比較ページ、知識カードの例に使う。少しずつ足していく。

*Retail laptops sold in Japanese electronics stores from 2026 on, one file per maker. Used for role-play candidates, the comparison page and knowledge cards. Grown in small batches.*

## ファイル / Files

| ファイル | 中身 |
|---|---|
| `cpus.json` | CPU の一覧。世代（family）、性能の格（tier：1 入門・2 標準・3 上位）、NPU の TOPS、Copilot+ PC の要件を満たすか |
| `fmv.json` `nec.json` `dynabook.json` `lenovo.json` `vaio.json` | メーカーごとのシリーズ（`series`）と機種（`models`） |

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
| `original` | 量販店オリジナル（その店だけで売る仕様）のときだけ置く。`store`（量販 7 社のどれか）、`label`（店の呼び方。例：ヨドバシカメラ限定、Joshin オリジナル）、`baseModel`（元の型番。分からなければ `null`）、`diff`（通常モデルとの違い。分からなければ `null` にして `notes` に「違いは未確認」と書く） |
| `notes` `sources` | 接客で使える特徴と、出典（https） |

端子から色までの項目は、出典で確かめられたものだけ入れる（ない項目は「分からない」と同じ）。

**分からないことは `null` にする。** 推測で埋めない。記事から推定したものは `notes` に「要確認」と書く。

## 決まり / Rules

- **価格は入れない。** 店頭の価格は日々変わり、比較表にも出さないため（`check_products.py` が `price` の欄を見つけたら止める）
- 量販店で売る標準仕様（店頭モデル）を入れる。直販だけの構成は入れない
- **量販店オリジナルは `original` で必ず明記する。** 調べる店は量販 7 社（ヨドバシカメラ・ビックカメラ〈コジマ〉・ヤマダデンキ・エディオン・ケーズデンキ・ジョーシン・ノジマ）。比較表では機種名の下に「オリジナル（店名）」と出し、「店オリジナル」で絞り込める
- 2026-12-04 の調べでは、ビックカメラ（コジマ）の 2026 年発売のオリジナル機（この 5 メーカー）は見つからなかった（新生活の限定セットはある）
- 検査（`python3 tools/check_products.py`、`tools/check.py` からも呼ばれる）：CPU が `cpus.json` にあるか、`id` の重複、値の範囲、Copilot+ PC の食い違い（CPU が要件を満たさない・メモリ 16 GB 未満）、価格の欄がないこと、機種の出典

## いま入っている機種（50 件、2026-12-04 時点） / Current models

| メーカー | 機種 | 店 | 時期 | CPU | メモリ / SSD | 画面 | 重さ | Copilot+ |
|---|---|---|---|---|---|---|---|---|
| FMV | FMV Note U UX-L3 |  | 2026 冬 | Core Ultra 7 355 | 16 GB / 512 GB | 14.0 型 | 0.634 kg | ○ |
| FMV | FMV Note U U77-L3 |  | 2026 冬 | Ryzen AI 7 445 | 16 GB / 512 GB | 14.0 型 | 0.869 kg | ○ |
| FMV | FMV Note U U59-L3 |  | 2026 冬 | Ryzen AI 5 430 | 16 GB / 512 GB | 14.0 型 | 0.932 kg | ○ |
| FMV | FMV Note U U55-L3 |  | 2026 冬 | Ryzen AI 5 430 | 16 GB / 512 GB | 14.0 型 | 0.876 kg | ○ |
| FMV | FMV Note U UQ-L3 |  | 2026 冬 | Snapdragon X X1-26-100 | 16 GB / 512 GB | 14.0 型 | 0.876 kg | ○ |
| FMV | FMV Note C C77-L3 |  | 2026 冬 | Ryzen AI 7 445 | 16 GB / 512 GB | 13.3 型 | 1.111 kg | ? |
| FMV | FMV Note M M55-L3 |  | 2026 冬 | Core 5 315 | 16 GB / 512 GB | 14.0 型 | 1.39 kg | — |
| FMV | FMV Note A A79-L3 |  | 2026 冬 | Ryzen AI 7 445 | 16 GB / 512 GB | 16.0 型 | 1.89 kg | ○ |
| FMV | FMV Note A A77-L3 |  | 2026 冬 | Ryzen AI 7 445 | 16 GB / 512 GB | 16.0 型 | 1.9 kg | ○ |
| FMV | FMV Note A A55-L3 |  | 2026 冬 | Ryzen AI 5 430 | 16 GB / 512 GB | 16.0 型 | 1.9 kg | ○ |
| FMV | FMV Note U UQ-L1 |  | 2026 春 | Snapdragon X X1-26-100 | 16 GB / 512 GB | 14.0 型 | 0.876 kg | ○ |
| FMV | FMV Note U U59-L1 |  | 2026 春 | Core Ultra 5 226V | ? / 512 GB | 14.0 型 | 0.908 kg | ○ |
| FMV | FMV Note A A76-L2 FMVA76L2SK | オリジナル（ケーズデンキ） | 2026 夏 | Ryzen 7 7735U | 32 GB / 512 GB | 16.0 型 | ? | — |
| FMV | FMV Note A A53-L2 FMVA53L2SK | オリジナル（ケーズデンキ） | 2026 夏 | Ryzen 5 7535U | 16 GB / 512 GB | 16.0 型 | 1.9 kg | — |
| NEC | LAVIE X14 |  | 2026 秋冬 | Core Ultra 7 355 | 32 GB / 512 GB | 14.0 型 | 1.021 kg | ○ |
| NEC | LAVIE S13 |  | 2026 秋冬 | Core Ultra 7 355 | 16 GB / 512 GB | 13.3 型 | 1.088 kg | ○ |
| NEC | LAVIE N13 |  | 2026 秋冬 | Core 5 320 | 16 GB / 256 GB | 13.3 型 | 1.177 kg | — |
| NEC | LAVIE N15 N1575/NAS |  | 2026 秋冬 | Snapdragon X X1-26-100 | 16 GB / 256 GB | 15.3 型 | 1.6 kg | ○ |
| NEC | LAVIE N15 N1570/NAS |  | 2026 秋冬 | Snapdragon X X1-26-100 | 16 GB / 256 GB | 15.3 型 | 1.6 kg | ○ |
| NEC | LAVIE N16 N1675 |  | 2026 夏 | Ryzen AI 7 445 | 16 GB / 512 GB | 16.0 型 | 2.0 kg | ○ |
| NEC | LAVIE N16 N1665 |  | 2026 夏 | Ryzen AI 5 430 | 16 GB / 256 GB | 16.0 型 | 2.0 kg | ? |
| NEC | LAVIE N16 N1655 |  | 2026 夏 | Ryzen 5 230 | 16 GB / 256 GB | 16.0 型 | 2.0 kg | — |
| NEC | LAVIE A27 |  | 2026 夏 | Core i5-1335U | 16 GB / 512 GB | 27.0 型 | ? | — |
| NEC | LAVIE A23 |  | 2026 夏 | Core i5-1335U | 16 GB / 512 GB | 23.8 型 | ? | — |
| NEC | LAVIE N16 N1685/L |  | 2026 春 | Ryzen 7 7735U | 32 GB / 1 TB | 16.0 型 | ? | — |
| NEC | LAVIE N16 PC-N1655LAL-Y | オリジナル（ヤマダデンキ） | 2026 春 | Core i5-1335U | 16 GB / 512 GB | 16.0 型 | ? | — |
| NEC | LAVIE N16 PC-N1655LAW-J | オリジナル（ジョーシン） | 2026 春 | Core i5-1335U | 16 GB / 512 GB | 16.0 型 | ? | — |
| dynabook | dynabook XP9 P1P9ARBL |  | 2026 秋冬 | Core Ultra 7 355 | 32 GB / 512 GB | 14.0 型 | 0.999 kg | ○ |
| dynabook | dynabook XP7 P1P7ARBL |  | 2026 秋冬 | Core Ultra 5 322 | 16 GB / 512 GB | 14.0 型 | 0.999 kg | ○ |
| dynabook | dynabook X9 |  | 2026 秋冬 | Core Ultra 7 355 | 16 GB / 512 GB | 13.3 型 | 0.948 kg | ○ |
| dynabook | dynabook X7 |  | 2026 秋冬 | Core Ultra 5 322 | 16 GB / 512 GB | 13.3 型 | 0.948 kg | ○ |
| dynabook | dynabook G9 |  | 2026 秋冬 | Core Ultra 7 355 | 16 GB / 512 GB | 13.3 型 | 0.899 kg | ○ |
| dynabook | dynabook T7 |  | 2026 秋冬 | Core 7 150U | 16 GB / 512 GB | 16.0 型 | 1.99 kg | — |
| dynabook | dynabook T6 |  | 2026 秋冬 | Core 7 150U | 16 GB / 512 GB | 16.0 型 | 1.99 kg | — |
| dynabook | dynabook C7 P1C7A3PL |  | 2026 秋冬 | Core 7 150U | 16 GB / 512 GB | 16.0 型 | 1.85 kg | — |
| dynabook | dynabook T9（2026 春） |  | 2026 春 | Core 7 150U | 32 GB / 1 TB | 16.0 型 | ? | — |
| dynabook | dynabook G6 P1G6ADBL | オリジナル（ヨドバシカメラ） | 2026 夏 | Core Ultra 5 125U | 16 GB / 512 GB | 13.3 型 | 0.927 kg | — |
| dynabook | dynabook C6 P1C6ABDL | オリジナル（ヨドバシカメラ） | 2026 夏 | Core i5-1334U | 16 GB / 512 GB | 15.6 型 | ? | — |
| dynabook | dynabook T8 P3T8ALBE | オリジナル（エディオン） | 2026 春 | Core 7 150U | 32 GB / 512 GB | 16.0 型 | 1.99 kg | — |
| dynabook | dynabook C7 P3C7ALEE | オリジナル（エディオン） | 2026 春 | Core 7 150U | 16 GB / 512 GB | 16.0 型 | 1.85 kg | — |
| dynabook | dynabook M6 P4M6ALEE | オリジナル（エディオン） | 2026 春 | Core 5 120U | 16 GB / 512 GB | 14.0 型 | 1.38 kg | — |
| Lenovo | IdeaPad Slim 5 Gen 10 83HX00CVJP |  | 2026 春 | Ryzen AI 5 330 | 16 GB / 512 GB | 14.0 型 | ? | ○ |
| Lenovo | IdeaPad Slim 3i Gen 11 83UQ003MJP |  | 2026 夏 | Core Ultra 7 355 | 16 GB / 512 GB | 14.0 型 | ? | ○ |
| Lenovo | IdeaPad Slim 3i Gen 11 83US0007JP |  | 2026 夏 | Core Ultra 7 355 | 16 GB / 512 GB | 16.0 型 | ? | ○ |
| Lenovo | IdeaPad Slim 5i Gen 10 83NC002YJP |  | 2026 秋 | Core Ultra 5 225H | 24 GB / 512 GB | 14.0 型 | ? | — |
| VAIO | VAIO S13（2026 年 11 月） |  | 2026 秋冬 | Core 5 320 | 16 GB / 512 GB | 13.3 型 | 0.976 kg | — |
| VAIO | VAIO F16（2026 年 11 月・Core 5） |  | 2026 秋冬 | Core 5 320 | 16 GB / 512 GB | 16.0 型 | 1.57 kg | — |
| VAIO | VAIO F16（2026 年 11 月・Core 7） |  | 2026 秋冬 | Core 7 350 | 32 GB / 512 GB | 16.0 型 | 1.57 kg | — |
| VAIO | VAIO SX14-R（2026 年 5 月・標準仕様） |  | 2026 夏 | Core Ultra（シリーズ3） | ? / ? | 14.0 型 | ? | ○ |
| VAIO | VAIO T（2026 年 9 月） | オリジナル（ノジマ） | 2026 秋冬 | Core Ultra 5 325 | ? / ? | 13.3 型 | 1.262 kg | ? |

○ は Copilot+ PC、— は違う、? は未確認。「店」の欄は量販店オリジナル（その店だけで売る仕様）。

## 次に足すもの / Next batches

- dynabook：T9・T5（2026 秋冬）、C6・C5、XD5
- FMV：Note Q、FMV Desktop F、Note P（2026 春）、Note A の春・夏モデル
- NEC：LAVIE S13・N13 の店頭型番、LAVIE NEXTREME（2026 夏）、LAVIE N16 の夏モデルの CPU と型番の対応
- Lenovo：IdeaPad Slim 5a Gen 11、Yoga シリーズの量販店モデル、IdeaPad Vibe Gen 12（2026 年 12 月 4 日発売）
- VAIO：SX14-R の標準仕様の内訳
- 量販店オリジナル：ヨドバシカメラの C7 限定（P1C7ABDL）、エディオンの T5（P1T5ASEE・P3T5A3SE）、ケーズデンキの LAVIE N16（PC-N1676KKB など）、ジョーシンの G6・GS5、オリジナルの「違い」の未確認分
- 未確認の項目（重さ・電池・型番など）を埋める
