# 機種 DB / Product DB

量販店で売られている 2026 年以降のノート PC を、メーカーごとに 1 ファイルで持つ。FMV・Dell・dynabook・NEC は、買い場にまだ並ぶ 2025 年以前のモデルも入れている。接客練習の候補、比較ページ、知識カードの例に使う。少しずつ足していく。

*Retail laptops sold in Japanese electronics stores from 2026 on, one file per maker. Used for role-play candidates, the comparison page and knowledge cards. Grown in small batches.*

## ファイル / Files

| ファイル | 中身 |
|---|---|
| `cpus.json` | CPU の一覧。世代（family）、性能の格（tier：1 入門・2 標準・3 上位）、NPU の TOPS、Copilot+ PC の要件を満たすか、CPU の点数（passmark：PassMark の CPU スコア。価格.com の仕様表の値） |
| `fmv.json` `nec.json` `dynabook.json` `lenovo.json` `vaio.json` `dell.json` `asus.json` `hp.json` `apple.json` `microsoft.json` `msi.json` `acer.json` `gigabyte.json` `panasonic.json` `lg.json` | メーカーごとのシリーズ（`series`）と機種（`models`） |

## 機種の項目 / Model fields

| 項目 | 意味 |
|---|---|
| `id` | 全メーカーで重ならない名前（例：`fmv-ux-l3`） |
| `series` | 同じファイルの `series[].id` |
| `name` `partNumber` | 買い場での名前と型番。型番が分からなければ `null` |
| `codes` | 買い場で使う型番の表記（FMV ＋品名。例：FMVU77L3W）。色違いも並べる。機種の検索で使い、1 つの表記が 2 機種を指すと検査が止める |
| `season` `released` | 「2026 秋冬」などの時期と、発売日（YYYY-MM-DD） |
| `cpu` | `cpus.json` の `name` |
| `memoryGB` `storageGB` | メモリと SSD（GB） |
| `display` | `inch`・`resolution`・`touch` |
| `form` | 画面のないデスクトップだけに置く形：`タワー`・`スリム`・`小型`。このとき `display` の 3 つはすべて `null`（検査が止める）。画面では「画面なし」と出し、持ち運び・画面・タッチ・電池の条件には入れない |
| `videoOut` `kbMouse` `heightMm` | `form` のある機種だけ：モニターをつなぐ端子（例：HDMI 1・DisplayPort 3）、キーボードとマウスが付くか、高さ（mm） |
| `weightKg` `batteryVideoHours` | 重さと、動画再生時の電池（JEITA 3.0） |
| `opticalDrive` `office` `copilotPlus` | 光学ドライブ、Office、Copilot+ PC か |
| `ports` | 端子：`usbC`・`usbA`（数）、`hdmi`（あり・なし）、`card`（`SD`・`microSD`・なし） |
| `wifi` `biometrics` `camera` | Wi-Fi の規格、顔認証・指紋、カメラ |
| `surface` `thicknessMm` `tenkey` | 画面の表面（光沢・非光沢）、厚さ（mm）、テンキー |
| `replaceableBattery` `warranty` `colors` | 自分で替えられる電池、メーカー保証、色 |
| `memoryMaxGB` `memoryExpandable` `memorySlots` `memoryFreeSlots` `memoryType` | 最大メモリ、後から増やせるか、差し込み口の数と空き、種類（DDR5・LPDDR5X など） |
| `panel` `refreshHz` `convertible` | 画面のパネル（IPS 液晶・有機 EL）、1 秒の書き換え回数、2-in-1 か |
| `widthMm` `depthMm` `batteryIdleHours` `usbPd` | 幅と奥行（mm）、待機時の電池（JEITA 3.0 アイドル時）、USB-C で充電できるか |
| `usb4` `wiredLanGbps` | USB4・Thunderbolt の種類、有線 LAN の速さ（Gbps。端子がなければ 0） |
| `opticalType` `keyboardBacklight` | 光学ドライブの種類（DVD・ブルーレイ）、キーボードのライト |
| `original` | 量販店オリジナル（その店だけで売る仕様）のときだけ置く。`store`（量販 7 社のどれか）、`label`（店の呼び方。例：ヨドバシカメラ限定、Joshin オリジナル）、`baseModel`（元の型番。分からなければ `null`）、`baseId`（元モデル＝通常モデルの `id`。比較表で「元モデルと並べる」に使う）、`baseExact`（`true` は元モデルそのもの。`false` は近い通常モデルの仮の紐づけで、いまは 0 件）、`baseWhy`（元モデルと判断した根拠。型番の規則・メーカーや店の資料・同じ筐体と仕様など）、`diff`（通常モデルとの違い。分からなければ `null` にして `notes` に「違いは未確認」と書く）、`confirmed`（店が「オリジナル」「限定」と書いていれば `true`、型番から判断しただけなら `false`）、`points`（通常モデルと違う項目。比較表でそのセルを色で示す：`touch` `mem` `ssd` `warr` `batt` `bio` `cam` `surface` `color`、表にない項目は `os` `kb` `btn` `svc` `made`） |
| `refOnly` | 量販店で売っていないが、店オリジナルの元モデルなので残している機種だけ `true`。画面の一覧・検索・練習には出さず、店オリジナルとの比較にだけ使う |
| `gpu` | 専用 GPU があるときだけ、その名前（例：GeForce RTX 5060）。ないときは置かない（CPU に内蔵） |
| `batteryOther` | 動画再生以外の測り方の電池：`hours` と `how`（例：アイドル時、メーカー測定の最大値）。`batteryVideoHours` には混ぜない |
| `os` | Mac は `macOS`、Chromebook は `ChromeOS`。ないときは Windows。「買い場の機種で選ぶ」では Mac と Chromebook を出さない |
| `storageType` | 保存する部品が SSD でないときだけ `UFS` か `eMMC`。ないときは SSD |
| `notes` `sources` | 接客で使える特徴と、出典（https） |

端子から色までの項目は、出典で確かめられたものだけ入れる（ない項目は「分からない」と同じ）。

**分からないことは `null` にする。** 推測で埋めない。記事から推定したものは `notes` に「要確認」と書く。

## 決まり / Rules

- **価格は入れない。** 店頭の価格は日々変わり、比較表にも出さないため（`check_products.py` が `price` の欄を見つけたら止める）
- 量販店で売る標準仕様（店頭モデル）を入れる。直販だけの構成は入れない
- **量販店オリジナルは `original` で必ず明記する。** 調べる店は量販 7 社（ヨドバシカメラ・ビックカメラ〈コジマ〉・ヤマダデンキ・エディオン・ケーズデンキ・ジョーシン・ノジマ）。比較表では機種名の下に「オリジナル（店名）」と出し、「店オリジナル」で絞り込める
- 2026-12-04 の調べ（各店の通販サイトの一覧と商品ページ、富士通の仕様ページの店向け型番）：ヨドバシカメラ 40 件、エディオン 37 件、ヤマダデンキ 15 件、ジョーシン 15 件、ノジマ 13 件、ビックカメラ 11 件、ケーズデンキ 7 件。価格は入れていない
- 2026-12-29 の調べ（ヨドバシカメラの通販サイトの仕様欄）：専用 GPU 付き・一体型・Lenovo・Surface・Mac・MSI・Acer・GIGABYTE を 118 件足した。色違いは 1 件にまとめ、注文時に仕様を選ぶ機種と 8 型の携帯ゲーム機は入れていない。店オリジナルを調べた範囲は下にまとめた
- 2026-12-30 の調べ（富士通の仕様ページ）：FMV を 33 件足した（通常モデル 23 件・ノジマの専用型番 10 件）。2026 年 10 月以降の FMV は型名が K0 で始まるので、買い場の表記を `codes` に持たせた
- 2026-12-30 の調べ（2 回目）：Dell 33 件・dynabook 22 件・NEC 11 件を足した。dynabook の店モデルは、メーカーの店頭カタログ（`https://dynabook.com/c/catalog/dbi-番号.pdf`）に「当社とノジマとの独自仕様のモデル」とあるので `confirmed: true` にした
- 2026-12-30 の調べ（3 回目）：Lenovo を 13 件足した（うち Chromebook 3 件）。色違いの Yoga Slim 7i と IdeaPad Vibe は `codes` に入れた。83RS16C705・83RS16C505・82XN000GNJ は、レノボのサポートサイトに型番はあるが構成が載っていないので、CPU はシリーズ名まで、メモリと SSD は `null`
- 2026-12-30 の調べ（4 回目）：DB 全体と各メーカー・各店を 10 回に分けて捜索し、店オリジナル 105 件・通常モデル 18 件・CPU 6 種を足した。dynabook の店頭カタログで、ヤマダの 6 件も「独自仕様のモデル」と確かめたので `confirmed: true` に変えた
- 元の通常モデルが見つからなかった 7 件（FMV E51・E53・E55-K3、dynabook P5、Vivobook 14 M1405NAQ 2 件、Cyborg 15 B2RW）は `baseExact: false`（近い通常モデル）にした。画面にも「近い通常モデル」と出る
- 2026-12-30 の調べ（5 回目）：ASUS・MSI・Acer・GIGABYTE は、量販店で売っている機種だけにした。Acer の 7 件（ANV16-I31-N76Y55・N73Y56・A73Y57、ANV16-I51-N73Y57、ANV16-A71-N73Y56・N73Z57、ANV16S-41-N76Y56）は、メーカーの発表した販路や価格.com の取扱店が Amazon と直販なので消した。ASUS の 7 件は量販店の扱いがないので `refOnly` にした。Acer の新製品は、発表に「量販店」とあるものだけ入れる
- dynabook の型番の 2 文字目はメーカー保証の年数（P1＝1 年、P2＝2 年、P3＝3 年、P4＝4 年）。店頭カタログの記載と、ビックカメラ・エディオン・ヤマダの店モデルで一致した
- 2026-12-30 の調べ（価格.com の仕様表）：318 機種の仕様表を型番で突き合わせ、最大メモリ・寸法・リフレッシュレートなど 18 項目を足し、空いていた端子・カメラ・顔認証などを埋めた（合わせて約 3,900 個の値）。載っていない項目は「なし」とせず空のままにした
- 2026-12-30 の調べ（メーカーと店のサイト）：富士通・dynabook・NEC・Lenovo（PSREF）・Apple・Microsoft・Dell・ASUS の仕様ページと、ヨドバシカメラの仕様欄 355 件を型番で突き合わせ、約 3,400 個の値を足した。メーカーの表と違っていた値（FMV の店モデル 5 件のタッチ対応など）はメーカーに合わせた
- 2027-01-01 の調べ（買い場での実使用の確認）：ノジマ オンラインのパソコン全件と、ヨドバシカメラのノート PC 438 件・Chromebook 13 件を型番で突き合わせた。ヨドバシのノートで引けたのは 255 件だったので、133 件と色違いなどの型番 78 件を足した（新しいメーカーはレッツノートと LG gram）。すでにあった 273 型番の値はヨドバシの仕様欄と照合し、食い違いは 14 件。多くは Office の有無や容量が違う型番を 1 件にまとめていたもので、別の機種に分けた。FMV の重さ 2.0 kg は富士通の公式と同じなので変えていない
- Acer の Nitro V 6 件は、2026-12-30 に「量販店の扱いなし」として外したが、ヨドバシで売っているので戻した
- **Office の有無・容量・CPU が違う型番は、色違いとしてまとめず別の機種にする。** 値札の型番を打つと、その構成が 1 台だけ出るようにするため（`tools/sim/find_test.py` が全型番を確かめる）
- 2027-01-01 の調べ（画面のないデスクトップ）：49 件（Dell 15・ASUS 10・MSI 11・Apple 10・GIGABYTE 2・Acer 1）と CPU 16 種を足した。仕様はビックカメラの仕様欄、Dell の店頭カタログ、Apple・MSI の仕様ページ、発表記事。Dell のスリムは春モデル（GH）と秋冬モデル（GN）の構成が同じなので 1 件にまとめ、春の型番は `codes` に入れた。同時に、抜けていた Dell の一体型 EC24260・EC27260 を 6 件足した
- 画面のないデスクトップで入れていないもの：マウスコンピューター・GALLERIA などの組立メーカー、小さなメーカーのミニ PC、GIGABYTE の HAWK・GYRFALCON（寸法も時期も確かめられなかった）、AI 開発専用機、法人向け、注文時に仕様を選ぶ Mac
- 入れていないもの：携帯ゲーム機、注文時に仕様を選ぶ機種、中古・法人向け
- 販売が終わった機種（2024 年以前など）の空欄は追わない
- メーカーの仕様表に項目がない機能は「なし」にした（富士通・dynabook・NEC のキーボードのライト、顔認証・指紋）。店の仕様欄に書いていないだけのものは空のまま
- Mac の画面は実寸（13.6 型・14.2 型など）で入れる。細かさ（ppi）を正しく計算するため
- Dell の型番の末尾は、C と D が一般の市販モデル、N がノジマ、YD がヨドバシ、E6 がエディオン、J がジョーシン。D は店専用ではないので、C の機種の `codes` に入れる
- FMV・dynabook・NEC は店ごとに型番の末尾が違う（例：FMV はヨドバシ C・ヤマダ Y・ジョーシン Z・エディオン 6 / E・ケーズ K・ビック B・ノジマ N。J はジャパネット、H は量販 7 社でないため入れていない）。型番だけで判断したものは `confirmed: false`
- **どの機種にも型番を入れる。** 型番が分からない機種は入れない（`check_products.py` が止める）。色違いの型番はメモに書く
- **店オリジナルは元モデル（通常モデル）と `baseId` で紐づける。** 元モデルはメーカーや店の資料で確かめる（FMV は富士通の仕様ページに店頭向けの品名と型名が並ぶ。dynabook は型番の 7 文字目が店の文字で、P にすると通常モデル。NEC は番号に 1 を足して店向けにする〈N1675 → N1676〉。エディオンは商品説明に「一般の市販モデル〈型番〉をベースに」と書く） 元モデルが DB になければ、通常モデルとして足してから紐づける（2026-12-04 は価格.com の仕様表から 34 機種を足した）。`baseExact: true` のときは、CPU・メモリ・SSD・タッチ・光学ドライブの違いを比較表が自動で出し、そのセルも色を付ける
- 下の一覧表は `python3 tools/build_products_readme.py` で作り直す
- 検査（`python3 tools/check_products.py`、`tools/check.py` からも呼ばれる）：CPU が `cpus.json` にあるか、`id` の重複、値の範囲、Copilot+ PC の食い違い（CPU が要件を満たさない・メモリ 16 GB 未満）、価格の欄がないこと、機種の出典、`baseId` が同じメーカーの通常モデルを指しているか

## いま入っている機種（793 件、2027-01-01 時点） / Current models

| メーカー | 機種 | 型番 | 店 | 元モデル | 時期 | CPU | メモリ / SSD | 画面 | 重さ | GPU | Copilot+ |
|---|---|---|---|---|---|---|---|---|---|---|---|
| FMV | FMV Note U UX-L3 | K0N70000JP |  |  | 2026 冬 | Core Ultra 7 355 | 16 GB / 512 GB | 14.0 型 | 0.634 kg |  | ○ |
| FMV | FMV Note U U77-L3 | K0N60000JP |  |  | 2026 冬 | Ryzen AI 7 445 | 16 GB / 512 GB | 14.0 型 | 0.869 kg |  | ○ |
| FMV | FMV Note U U59-L3 | K0N60002JP |  |  | 2026 冬 | Ryzen AI 5 430 | 16 GB / 512 GB | 14.0 型 | 0.932 kg |  | ○ |
| FMV | FMV Note U U55-L3 | K0N60004JP |  |  | 2026 冬 | Ryzen AI 5 430 | 16 GB / 512 GB | 14.0 型 | 0.876 kg |  | ○ |
| FMV | FMV Note U UQ-L3 | K0NG0000JP |  |  | 2026 冬 | Snapdragon X X1-26-100 | 16 GB / 512 GB | 14.0 型 | 0.876 kg |  | ○ |
| FMV | FMV Note C C77-L3 | K0N90000JP |  |  | 2026 冬 | Ryzen AI 7 445 | 16 GB / 512 GB | 13.3 型 | 1.111 kg |  | ○ |
| FMV | FMV Note M M55-L3 | K0NA0000JP |  |  | 2026 冬 | Core 5 315 | 16 GB / 512 GB | 14.0 型 | 1.39 kg |  | — |
| FMV | FMV Note A A79-L3 | K0NF0000JP |  |  | 2026 冬 | Ryzen AI 7 445 | 16 GB / 512 GB | 16.0 型 | 1.89 kg |  | ○ |
| FMV | FMV Note A A77-L3 | K0AXJR01JF |  |  | 2026 冬 | Ryzen AI 7 445 | 16 GB / 512 GB | 16.0 型 | 1.9 kg |  | ○ |
| FMV | FMV Note A A55-L3 | K0AXJR03JF |  |  | 2026 冬 | Ryzen AI 5 430 | 16 GB / 512 GB | 16.0 型 | 1.9 kg |  | ○ |
| FMV | FMV Note U UQ-L1 | FMVUQSL1BA |  |  | 2026 春 | Snapdragon X X1-26-100 | 16 GB / 512 GB | 14.0 型 | 0.876 kg |  | ○ |
| FMV | FMV Note U U59-L1 | FMVU59L1BA |  |  | 2026 春 | Core Ultra 5 226V | 16 GB / 512 GB | 14.0 型 | 0.908 kg |  | ○ |
| FMV | FMV Note A FMVA75L2BC | FMVA75L2BC | オリジナル（ヨドバシカメラ） | FMVA75L2BA | 2026 夏 | Ryzen 7 7735U | 16 GB / 512 GB | 16.0 型 | 2.0 kg |  | — |
| FMV | FMV Note A FMVA53L2SC | FMVA53L2SC | オリジナル（ヨドバシカメラ） | FMVA53L2BA | 2026 夏 | Ryzen 5 7535U | 16 GB / 512 GB | 16.0 型 | 2.0 kg |  | — |
| FMV | FMV Note A K0AXJR20JF | K0AXJR20JF | オリジナル（ヨドバシカメラ） | K0AXJR03JF | 2026 冬 | Ryzen AI 5 430 | 16 GB / 512 GB | 16.0 型 | 2.0 kg |  | ○ |
| FMV | FMV Note A K0AXJR08JF | K0AXJR08JF | オリジナル（ヨドバシカメラ） | K0AXJR01JF | 2026 冬 | Ryzen AI 7 445 | 16 GB / 512 GB | 16.0 型 | 2.0 kg |  | ○ |
| FMV | FMV Note U UX-L3BC（K0N70009JP） | K0N70009JP | オリジナル（ヨドバシカメラ） | K0N70000JP | 2026 冬 | Core Ultra 7 355 | 16 GB / 512 GB | 14.0 型 | 0.634 kg |  | ○ |
| FMV | FMV Note U U77-L3BC（K0N7000AJP） | K0N7000AJP | オリジナル（ヨドバシカメラ） | K0N60000JP | 2026 冬 | Core Ultra 7 355 | 16 GB / 512 GB | 14.0 型 | 0.889 kg |  | ○ |
| FMV | FMV Note U U59-L3BC（K0N7000BJP） | K0N7000BJP | オリジナル（ヨドバシカメラ） | K0N60002JP | 2026 冬 | Core Ultra 5 322 | 16 GB / 512 GB | 14.0 型 | 0.932 kg |  | ○ |
| FMV | FMV Note M K0NA0002JP | K0NA0002JP | オリジナル（ヨドバシカメラ） | K0NA0000JP | 2026 冬 | Core 5 315 | 16 GB / 512 GB | 14.0 型 | 1.39 kg |  | — |
| FMV | FMV Note P FMVP75L1HC | FMVP75L1HC | オリジナル（ヨドバシカメラ） | FMVP75L1HA | 2026 春 | Ryzen 7 250 | 16 GB / 512 GB | 16.0 型 | 1.68 kg |  | — |
| FMV | FMV Note A A76-L2 FMVA76L2SK | FMVA76L2SK | オリジナル（ケーズデンキ） | FMVA75L2BA | 2026 夏 | Ryzen 7 7735U | 32 GB / 512 GB | 16.0 型 | 1.9 kg |  | — |
| FMV | FMV Note A A53-L2 FMVA53L2SK | FMVA53L2SK | オリジナル（ケーズデンキ） | FMVA53L2BA | 2026 夏 | Ryzen 5 7535U | 16 GB / 512 GB | 16.0 型 | 1.9 kg |  | — |
| FMV | FMV Note A FMVA77L2B6 | FMVA77L2B6 | オリジナル（エディオン） | FMVA77L2BA | 2026 夏 | Core i7-1355U | 32 GB / 512 GB | 16.0 型 | 2.0 kg |  | — |
| FMV | FMV Note A FMVA75L2B6 | FMVA75L2B6 | オリジナル（エディオン） | FMVA75L2BA | 2026 夏 | Ryzen 7 7735U | 16 GB / 512 GB | 16.0 型 | 1.9 kg |  | — |
| FMV | FMV Note A FMVA53L2S6 | FMVA53L2S6 | オリジナル（エディオン） | FMVA53L2BA | 2026 夏 | Ryzen 5 7535U | 16 GB / 512 GB | 16.0 型 | 1.9 kg |  | — |
| FMV | FMV Note A K0AXJR27JF | K0AXJR27JF | オリジナル（エディオン） | K0AXJR03JF | 2026 冬 | Ryzen AI 5 430 | 16 GB / 512 GB | 16.0 型 | 1.9 kg |  | ○ |
| FMV | FMV Note A K0AXJR12JF | K0AXJR12JF | オリジナル（エディオン） | K0AXJR01JF | 2026 冬 | Ryzen AI 7 445 | 16 GB / 512 GB | 16.0 型 | 1.9 kg |  | ○ |
| FMV | FMV Note C C77-L3 K0N90002JP | K0N90002JP | オリジナル（エディオン） | K0N90000JP | 2026 冬 | Ryzen AI 7 445 | 16 GB / 512 GB | 13.3 型 | 1.111 kg |  | ○ |
| FMV | FMV Note U U77-L3 K0N60007JP | K0N60007JP | オリジナル（エディオン） | K0N60000JP | 2026 冬 | Ryzen AI 7 445 | 16 GB / 512 GB | 14.0 型 | 0.869 kg |  | ○ |
| FMV | FMV Note U U59-L3BE（K0N6000BJP） | K0N6000BJP | オリジナル（エディオン） | K0N60002JP | 2026 冬 | Ryzen AI 5 430 | 16 GB / 512 GB | 14.0 型 | 0.932 kg |  | ○ |
| FMV | FMV Note M M55-L3 K0NA0004JP | K0NA0004JP | オリジナル（エディオン） | K0NA0000JP | 2026 冬 | Core 5 315 | 16 GB / 512 GB | 14.0 型 | 1.39 kg |  | — |
| FMV | FMV Note U FMVU59L2B6 | FMVU59L2B6 | オリジナル（エディオン） | FMVU59L2BA | 2026 夏 | Core Ultra 5 226V | 16 GB / 512 GB | 14.0 型 | 0.908 kg |  | ○ |
| FMV | FMV Note A FMVA77L2BY | FMVA77L2BY | オリジナル（ヤマダデンキ） | FMVA77L2BA | 2026 夏 | Core i7-1355U | 16 GB / 512 GB | 16.0 型 | 1.9 kg |  | — |
| FMV | FMV Note A FMVA75L2LY | FMVA75L2LY | オリジナル（ヤマダデンキ） | FMVA75L2BA | 2026 夏 | Ryzen 7 7735U | 16 GB / 512 GB | 16.0 型 | 1.9 kg |  | — |
| FMV | FMV Note A A77-L3WZ（K0AXJR15JF） | K0AXJR15JF | オリジナル（ジョーシン） | K0AXJR01JF | 2026 冬 | Ryzen AI 7 445 | 16 GB / 512 GB | 16.0 型 | 2.0 kg |  | ○ |
| FMV | FMV Note A A55-L3WZ | K0AXJR28JF | オリジナル（ジョーシン） | K0AXJR03JF | 2026 冬 | Ryzen AI 5 430 | 16 GB / 512 GB | 16.0 型 | 1.9 kg |  | ○ |
| FMV | FMV Note A A79-L3BZ（K0NF0002JP） | K0NF0002JP | オリジナル（ジョーシン） | K0NF0000JP | 2026 冬 | Ryzen AI 7 450 | 16 GB / 512 GB | 16.0 型 | 1.89 kg |  | ○ |
| FMV | FMV Note U U77-L3BZ（K0N60009JP） | K0N60009JP | オリジナル（ジョーシン） | K0N60000JP | 2026 冬 | Ryzen AI 7 445 | 16 GB / 512 GB | 14.0 型 | 0.889 kg |  | ○ |
| FMV | FMV Note U U59-L3BZ | K0N6000CJP | オリジナル（ジョーシン） | K0N60002JP | 2026 冬 | Ryzen AI 5 430 | 16 GB / 512 GB | 14.0 型 | 0.932 kg |  | ○ |
| FMV | FMV Note M M55-L3SZ（K0NA0005JP） | K0NA0005JP | オリジナル（ジョーシン） | K0NA0000JP | 2026 冬 | Core 5 315 | 16 GB / 512 GB | 14.0 型 | 1.39 kg |  | — |
| FMV | FMV Note A A53-L2 FMVA53L2BB | FMVA53L2BB | オリジナル（ビックカメラ） | FMVA53L2BA | 2026 夏 | Ryzen 5 7535U | 16 GB / 512 GB | 16.0 型 | 1.9 kg |  | — |
| FMV | FMV Note U U77-L3BN（K0N60006JP） | K0N60006JP | オリジナル（ノジマ） | K0N60000JP | 2026 冬 | Ryzen AI 7 445 | 32 GB / 512 GB | 14.0 型 | 0.869 kg |  | ○ |
| FMV | FMV Note A A78-L2 FMVA78L2LN | FMVA78L2LN | 専用型番（ノジマ） | FMVA75L2BA | 2026 夏 | Ryzen 7 7735U | 32 GB / 512 GB | 16.0 型 | 1.9 kg |  | — |
| FMV | FMV Note A A77-L2 | FMVA77L2BA |  |  | 2026 夏 | Core i7-1355U | 16 GB / 512 GB | 16.0 型 | 1.9 kg |  | — |
| FMV | FMV Note A A75-L2 | FMVA75L2BA |  |  | 2026 夏 | Ryzen 7 7735U | 16 GB / 512 GB | 16.0 型 | 1.9 kg |  | — |
| FMV | FMV Note A A53-L2 | FMVA53L2BA |  |  | 2026 夏 | Ryzen 5 7535U | 16 GB / 512 GB | 16.0 型 | 1.9 kg |  | — |
| FMV | FMV Note U U59-L2 | FMVU59L2BA |  |  | 2026 夏 | Core Ultra 5 226V | 16 GB / 512 GB | 14.0 型 | 0.908 kg |  | ○ |
| FMV | FMV Note P P75-L1 | FMVP75L1HA |  |  | 2026 春 | Ryzen 7 250 | 16 GB / 512 GB | 16.0 型 | 1.68 kg |  | — |
| FMV | FMV Note A A77-L3LN（K0AXJR07JF） | K0AXJR07JF | 専用型番（ノジマ） | K0AXJR01JF | 2026 冬 | Ryzen AI 7 445 | 16 GB / 512 GB | 16.0 型 | 1.9 kg |  | ○ |
| FMV | FMV Note A A77-L3BK（K0AXJR10JF） | K0AXJR10JF | 専用型番（ケーズデンキ） | K0AXJR01JF | 2026 冬 | Ryzen AI 7 445 | 16 GB / 512 GB | 16.0 型 | 1.9 kg |  | ○ |
| FMV | FMV Note A A55-L3BK（K0AXJR24JF） | K0AXJR24JF | 専用型番（ケーズデンキ） | K0AXJR03JF | 2026 冬 | Ryzen AI 5 430 | 16 GB / 512 GB | 16.0 型 | 1.9 kg |  | ○ |
| FMV | FMV Note A A77-L3BY（K0AXJR06JF） | K0AXJR06JF | 専用型番（ヤマダデンキ） | K0AXJR01JF | 2026 冬 | Ryzen AI 7 445 | 16 GB / 512 GB | 16.0 型 | 1.9 kg |  | ○ |
| FMV | FMV Note A A55-L3LY（K0AXJR21JF） | K0AXJR21JF | 専用型番（ヤマダデンキ） | K0AXJR03JF | 2026 冬 | Ryzen AI 5 430 | 16 GB / 512 GB | 16.0 型 | 1.9 kg |  | ○ |
| FMV | FMV Note A A77-L3BB（K0AXJR09JF） | K0AXJR09JF | 専用型番（ビックカメラ） | K0AXJR01JF | 2026 冬 | Ryzen AI 7 445 | 16 GB / 512 GB | 16.0 型 | 1.9 kg |  | ○ |
| FMV | FMV Note A A55-L3BB（K0AXJR16JF） | K0AXJR16JF | 専用型番（ビックカメラ） | K0AXJR03JF | 2026 冬 | Ryzen AI 5 430 | 16 GB / 512 GB | 16.0 型 | 1.9 kg |  | ○ |
| FMV | FMV Note M M55-L3BB（K0NA0003JP） | K0NA0003JP | 専用型番（ビックカメラ） | K0NA0000JP | 2026 冬 | Core 5 315 | 16 GB / 512 GB | 14.0 型 | 1.39 kg |  | — |
| FMV | FMV Note A A78-L2 FMVA78L2BZ | FMVA78L2BZ | 専用型番（ジョーシン） | FMVA75L2BA | 2026 夏 | Ryzen 7 7735U | 32 GB / 512 GB | 16.0 型 | 2.0 kg |  | — |
| FMV | FMV Note A A76-L2 FMVA76L2BZ | FMVA76L2BZ | 専用型番（ジョーシン） | FMVA75L2BA | 2026 夏 | Ryzen 7 7735U | 16 GB / 512 GB | 16.0 型 | 2.0 kg |  | — |
| FMV | FMV Note A A53-L2 FMVA53L2SZ | FMVA53L2SZ | 専用型番（ジョーシン） | FMVA53L2BA | 2026 夏 | Ryzen 5 7535U | 16 GB / 512 GB | 16.0 型 | 1.9 kg |  | — |
| FMV | FMV Note A A75-L2 FMVA75L2BB | FMVA75L2BB | 専用型番（ビックカメラ） | FMVA75L2BA | 2026 夏 | Ryzen 7 7735U | 16 GB / 512 GB | 16.0 型 | 1.9 kg |  | — |
| FMV | FMV Desktop F F55-L1 | FMVF55L1WA |  |  | 2026 春 | Ryzen 5 220 | 16 GB / 512 GB | 23.8 型 | 6.2 kg |  | — |
| FMV | FMV Desktop F F75-L1 | FMVF75L1BA |  |  | 2026 春 | Ryzen 7 250 | 16 GB / 512 GB | 23.8 型 | 6.2 kg |  | — |
| FMV | FMV Desktop F F77-L1 | FMVF77L1BA |  |  | 2026 春 | Ryzen AI 7 350 | 32 GB / 1 TB | 27.0 型 | 8.0 kg |  | ○ |
| FMV | FMV Desktop F F76-L1（ヨドバシ） | FMVF76L1BC | オリジナル（ヨドバシカメラ） | FMVF75L1BA | 2026 春 | Ryzen AI 7 350 | 16 GB / 512 GB | 23.8 型 | 6.2 kg |  | ○ |
| FMV | FMV Desktop F F76-L1（ノジマ） | FMVF76L1WN | 専用型番（ノジマ） | FMVF75L1BA | 2026 春 | Ryzen AI 7 350 | 16 GB / 512 GB | 23.8 型 | 6.2 kg |  | ○ |
| FMV | FMV Desktop F F76-L1（ジョーシン） | FMVF76L1BZ | 専用型番（ジョーシン） | FMVF75L1BA | 2026 春 | Ryzen 7 250 | 32 GB / 1 TB | 23.8 型 | 6.2 kg |  | — |
| FMV | FMV Desktop F F75-L1（エディオン） | FMVF75L1B6 | 専用型番（エディオン） | FMVF75L1BA | 2026 春 | Ryzen 7 250 | 16 GB / 512 GB | 23.8 型 | 6.2 kg |  | — |
| FMV | FMV Desktop F F55-L1（エディオン） | FMVF55L1B6 | 専用型番（エディオン） | FMVF55L1WA | 2026 春 | Ryzen 5 220 | 16 GB / 512 GB | 23.8 型 | 6.2 kg |  | — |
| FMV | FMV Desktop F F56-L1（ジョーシン） | FMVF56L1BZ | 専用型番（ジョーシン） | FMVF55L1WA | 2026 春 | Ryzen 5 220 | 16 GB / 1 TB | 23.8 型 | 6.2 kg |  | — |
| FMV | FMV Note A A79-L1 | FMVA79L1BA |  |  | 2026 春 | Ryzen AI 7 445 | 16 GB / 512 GB | 16.0 型 | 1.89 kg |  | ○ |
| FMV | FMV Note A A77-K3 | FMVA77K3BA |  |  | 2025 冬 | Ryzen 7 7735U | 16 GB / 512 GB | 16.0 型 | 1.9 kg |  | — |
| FMV | FMV Note A A75-K3 | FMVA75K3BA |  |  | 2025 冬 | Core i7-1355U | 16 GB / 256 GB | 16.0 型 | 1.9 kg |  | — |
| FMV | FMV Note A A53-K3 | FMVA53K3BA |  |  | 2025 冬 | Core i5-1335U | 16 GB / 256 GB | 16.0 型 | 1.9 kg |  | — |
| FMV | FMV LIFEBOOK AH53/J3 | FMVA53J3B |  |  | 2024 冬 | Ryzen 7 7735U | 16 GB / 512 GB | 16.0 型 | 1.9 kg |  | — |
| FMV | FMV LIFEBOOK AH50/J3 | FMVA50J3B |  |  | 2024 冬 | Core i7-1255U | 16 GB / 256 GB | 16.0 型 | 1.9 kg |  | — |
| FMV | FMV Note A A750-L3 | K0AYJR02JF |  |  | 2026 冬 | Ryzen 7 5825U | 16 GB / 512 GB | 15.6 型 | 1.7 kg |  | — |
| FMV | FMV Note A A700-L3 | K0AYJR03JF |  |  | 2026 冬 | Ryzen 7 5825U | 8 GB / 256 GB | 15.6 型 | 1.7 kg |  | — |
| FMV | FMV Note A A500-L1 | FMVA500L1S |  |  | 2026 春 | Ryzen 5 5625U | 16 GB / 256 GB | 15.6 型 | 1.7 kg |  | — |
| FMV | FMV Note A A750-K | FMVA750KSA |  |  | 2026 春 | Ryzen 7 5700U | 8 GB / 256 GB | 15.6 型 | 1.7 kg |  | — |
| FMV | FMV Note A A500-K3 | FMVA500K3S |  |  | 2025 冬 | Ryzen 5 7430U | 16 GB / 256 GB | 15.6 型 | 1.7 kg |  | — |
| FMV | FMV LIFEBOOK AH450/JA | FMVA450JSA |  |  | 2025 春 | Ryzen 5 5500U | 8 GB / 256 GB | 15.6 型 | 1.7 kg |  | — |
| FMV | FMV LIFEBOOK PH77/J3 | FMVP77J3H |  |  | 2024 冬 | Core Ultra 7 155H | 16 GB / 512 GB | 16.0 型 | 1.68 kg |  | — |
| FMV | FMV Note U UA-K1 | FMVUASK1BA |  |  | 2025 春 | Core Ultra 7 258V | 32 GB / 512 GB | 14.0 型 | 0.848 kg |  | ○ |
| FMV | FMV Note U UX-K3 | FMVUXSK3BA |  |  | 2025 冬 | Core Ultra 7 255U | 16 GB / 512 GB | 14.0 型 | 0.634 kg |  | — |
| FMV | FMV Note U U77-K3 | FMVU77K3BA |  |  | 2025 冬 | Core Ultra 7 155H | 16 GB / 512 GB | 14.0 型 | 0.869 kg |  | — |
| FMV | FMV LIFEBOOK UH90/J3 | FMVU90J3B |  |  | 2024 冬 | Core Ultra 7 155H | 16 GB / 512 GB | 14.0 型 | 0.848 kg |  | — |
| FMV | FMV LIFEBOOK UH-X/H1 | FMVUXH1B |  |  | 2023 春 | Core i7-1355U | 16 GB / 512 GB | 14.0 型 | 0.689 kg |  | — |
| FMV | FMV Note U U500-L2 | FMVU500L2B |  |  | 2026 夏 | Core Ultra 5 226V | 16 GB / 512 GB | 14.0 型 | 0.868 kg |  | ○ |
| FMV | FMV Note U U550-K3 | FMVU550K3W |  |  | 2025 冬 | Core i5-1335U | 16 GB / 512 GB | 14.0 型 | 0.89 kg |  | — |
| FMV | FMV Note U U500-K3 | FMVU500K3B |  |  | 2025 冬 | Core i5-1335U | 16 GB / 512 GB | 14.0 型 | 0.86 kg |  | — |
| FMV | FMV LIFEBOOK UH75/J3 | FMVU75J3B |  |  | 2024 冬 | Core i5-1235U | 16 GB / 256 GB | 14.0 型 | 0.868 kg |  | — |
| FMV | FMV Note C CZ-K1 | FMVCZSK1EA |  |  | 2025 春 | Core Ultra 5 134U | 16 GB / 256 GB | 13.3 型 | 1.187 kg |  | — |
| FMV | FMV Note A A79-L3BN（K0NF0001JP） | K0NF0001JP | 専用型番（ノジマ） | K0NF0000JP | 2026 冬 | Ryzen AI 7 445 | 32 GB / 512 GB | 16.0 型 | 1.89 kg |  | ○ |
| FMV | FMV Note A A80-L1 FMVA80L1BN | FMVA80L1BN | 専用型番（ノジマ） | FMVA79L1BA | 2026 春 | Ryzen AI 7 445 | 32 GB / 512 GB | 16.0 型 | 1.89 kg |  | ○ |
| FMV | FMV LIFEBOOK PH77/J3 FMVP77J3HN | FMVP77J3HN | 専用型番（ノジマ） | FMVP77J3H | 2024 冬 | Core Ultra 7 155H | 32 GB / 512 GB | 16.0 型 | 1.68 kg |  | — |
| FMV | FMV Note A A78-K3 FMVA78K3LN | FMVA78K3LN | 専用型番（ノジマ） | FMVA77K3BA | 2025 冬 | Ryzen 7 7735U | 32 GB / 512 GB | 16.0 型 | 1.9 kg |  | — |
| FMV | FMV LIFEBOOK AH58/J3 FMVA58J3LN | FMVA58J3LN | 専用型番（ノジマ） | FMVA53J3B | 2024 冬 | Ryzen 7 7735U | 32 GB / 512 GB | 16.0 型 | 1.9 kg |  | — |
| FMV | FMV Note A A76-K3 FMVA76K3BN | FMVA76K3BN | 専用型番（ノジマ） | FMVA75K3BA | 2025 冬 | Core i7-1355U | 16 GB / 512 GB | 16.0 型 | 1.9 kg |  | — |
| FMV | FMV LIFEBOOK AH51/J3 FMVA51J3BN | FMVA51J3BN | 専用型番（ノジマ） | FMVA50J3B | 2024 冬 | Core i7-1255U | 16 GB / 512 GB | 16.0 型 | 1.9 kg |  | — |
| FMV | FMV Note U U78-K3 FMVU78K3BN | FMVU78K3BN | 専用型番（ノジマ） | FMVU77K3BA | 2025 冬 | Core Ultra 7 155H | 32 GB / 512 GB | 14.0 型 | 0.869 kg |  | — |
| FMV | FMV LIFEBOOK UH90/J3 FMVU90J3BN | FMVU90J3BN | 専用型番（ノジマ） | FMVU90J3B | 2024 冬 | Core Ultra 7 155H | 32 GB / 512 GB | 14.0 型 | 0.848 kg |  | — |
| FMV | FMV LIFEBOOK UH-X/H FMVUXHBN | FMVUXHBN | 専用型番（ノジマ） | FMVUXH1B | 2023 冬 | Core i7-1355U | 16 GB / 512 GB | 14.0 型 | 0.689 kg |  | — |
| FMV | FMV Note A A53-K3（ヨドバシ） | FMVA53K3SC | オリジナル（ヨドバシカメラ） | FMVA53K3BA | 2025 冬 | Core i5-1335U | 16 GB / 512 GB | 16.0 型 | 1.9 kg |  | — |
| FMV | FMV Note A A53-K3（ビック） | FMVA53K3BB | 専用型番（ビックカメラ） | FMVA53K3BA | 2025 冬 | Core i5-1335U | 16 GB / 512 GB | 16.0 型 | 1.9 kg |  | — |
| FMV | FMV Note A A53-K3（エディオン） | FMVA53K3S5 | 専用型番（エディオン） | FMVA53K3BA | 2025 冬 | Core i5-1335U | 16 GB / 256 GB | 16.0 型 | 1.9 kg |  | — |
| FMV | FMV Note A A53-K3（ジョーシン） | FMVA53K3SZ | 専用型番（ジョーシン） | FMVA53K3BA | 2025 冬 | Core i5-1335U | 16 GB / 512 GB | 16.0 型 | 1.9 kg |  | — |
| FMV | FMV Note A A53-K3（ケーズ） | FMVA53K3BK | 専用型番（ケーズデンキ） | FMVA53K3BA | 2025 冬 | Core i5-1335U | 16 GB / 512 GB | 16.0 型 | 1.9 kg |  | — |
| FMV | FMV Note A A75-K3（ビック） | FMVA75K3BB | 専用型番（ビックカメラ） | FMVA75K3BA | 2025 冬 | Core i7-1355U | 16 GB / 512 GB | 16.0 型 | 1.9 kg |  | — |
| FMV | FMV Note A A75-K3（ヨドバシ） | FMVA75K3BC | オリジナル（ヨドバシカメラ） | FMVA75K3BA | 2025 冬 | Core i7-1355U | 32 GB / 512 GB | 16.0 型 | 1.9 kg |  | — |
| FMV | FMV Note A A75-K3（ヤマダ） | FMVA75K3LY | 専用型番（ヤマダデンキ） | FMVA75K3BA | 2025 冬 | Core i7-1355U | 16 GB / 512 GB | 16.0 型 | 1.9 kg |  | — |
| FMV | FMV Note A A75-K3（エディオン） | FMVA75K3B5 | 専用型番（エディオン） | FMVA75K3BA | 2025 冬 | Core i7-1355U | 16 GB / 512 GB | 16.0 型 | 1.9 kg |  | — |
| FMV | FMV Note A A75-K3（ジョーシン） | FMVA75K3BZ | 専用型番（ジョーシン） | FMVA75K3BA | 2025 冬 | Core i7-1355U | 16 GB / 512 GB | 16.0 型 | 1.9 kg |  | — |
| FMV | FMV Note A A76-K3（ジョーシン） | FMVA76K3BZ | 専用型番（ジョーシン） | FMVA75K3BA | 2025 冬 | Core i7-1355U | 16 GB / 1 TB | 16.0 型 | 2.0 kg |  | — |
| FMV | FMV Note A A76-K3（ケーズ） | FMVA76K3BK | 専用型番（ケーズデンキ） | FMVA75K3BA | 2025 冬 | Core i7-1355U | 32 GB / 512 GB | 16.0 型 | 1.9 kg |  | — |
| FMV | FMV Note A A77-K3（エディオン） | FMVA77K3B5 | 専用型番（エディオン） | FMVA77K3BA | 2025 冬 | Ryzen 7 7735U | 32 GB / 512 GB | 16.0 型 | 2.0 kg |  | — |
| FMV | FMV Note A A77-K3（ヤマダ） | FMVA77K3BY | 専用型番（ヤマダデンキ） | FMVA77K3BA | 2025 冬 | Ryzen 7 7735U | 16 GB / 512 GB | 16.0 型 | 1.9 kg |  | — |
| FMV | FMV Note U U77-K3（エディオン） | FMVU77K3B5 | 専用型番（エディオン） | FMVU77K3BA | 2025 冬 | Core Ultra 7 155H | 16 GB / 512 GB | 14.0 型 | 0.869 kg |  | — |
| FMV | FMV Note U U77-K3（ヨドバシ） | FMVU77K3BC | オリジナル（ヨドバシカメラ） | FMVU77K3BA | 2025 冬 | Core Ultra 7 155H | 16 GB / 512 GB | 14.0 型 | 0.889 kg |  | — |
| FMV | FMV Note U U77-K3（ジョーシン） | FMVU77K3BZ | オリジナル（ジョーシン） | FMVU77K3BA | 2025 冬 | Core Ultra 7 155H | 16 GB / 1 TB | 14.0 型 | 0.869 kg |  | — |
| FMV | FMV Note U U57-K3（ジョーシン） | FMVU57K3WZ | 専用型番（ジョーシン） | FMVU77K3BA | 2025 冬 | Core Ultra 5 125H | 16 GB / 512 GB | 14.0 型 | 0.899 kg |  | — |
| FMV | FMV Note U UX-K3（ヨドバシ） | FMVUXSK3BC | オリジナル（ヨドバシカメラ） | FMVUXSK3BA | 2025 冬 | Core Ultra 7 255U | 32 GB / 512 GB | 14.0 型 | 0.634 kg |  | — |
| FMV | FMV Note M M55-K3 | FMVM55K3BA |  |  | 2025 冬 | Ryzen 5 7535U | 16 GB / 256 GB | 14.0 型 | 1.3 kg |  | — |
| FMV | FMV Note M M55-K3（ノジマ） | FMVM55K3BAN | 専用型番（ノジマ） | FMVM55K3BA | 2025 冬 | Ryzen 5 7535U | 16 GB / 256 GB | 14.0 型 | 1.3 kg |  | — |
| FMV | FMV Note M M55-K3（エディオン） | FMVM55K3B5 | 専用型番（エディオン） | FMVM55K3BA | 2025 冬 | Ryzen 5 7535U | 16 GB / 256 GB | 14.0 型 | 1.3 kg |  | — |
| FMV | FMV Note M M55-K3（ビック） | FMVM55K3BB | 専用型番（ビックカメラ） | FMVM55K3BA | 2025 冬 | Ryzen 5 7535U | 16 GB / 256 GB | 14.0 型 | 1.3 kg |  | — |
| FMV | FMV Note M M55-K3（ジョーシン） | FMVM55K3SZ | 専用型番（ジョーシン） | FMVM55K3BA | 2025 冬 | Ryzen 5 7535U | 16 GB / 512 GB | 14.0 型 | 1.3 kg |  | — |
| FMV | FMV Note M M75-K3（ヨドバシ） | FMVM75K3BC | オリジナル（ヨドバシカメラ） | FMVM55K3BA | 2025 冬 | Ryzen 7 7735U | 16 GB / 512 GB | 14.0 型 | 1.3 kg |  | — |
| FMV | FMV Note E E550-K | FMVE550KBA |  |  | 2026 春 | Core i5-1235U | 16 GB / 256 GB | 15.6 型 | 1.7 kg |  | — |
| FMV | FMV Note E E53-K3（ヨドバシ） | FMVE53K3BC | オリジナル（ヨドバシカメラ） | FMVE550KBA | 2025 冬 | Core i5-1335U | 16 GB / 256 GB | 15.6 型 | 1.7 kg |  | — |
| FMV | FMV Note E E55-K3（ビック） | FMVE55K3BB | 専用型番（ビックカメラ） | FMVE550KBA | 2025 冬 | Core i5-1335U | 16 GB / 512 GB | 15.6 型 | 1.7 kg |  | — |
| FMV | FMV Note E E51-K3（ジョーシン） | FMVE51K3BZ | 専用型番（ジョーシン） | FMVE550KBA | 2025 冬 | Core i5-1335U | 16 GB / 256 GB | 15.6 型 | 1.7 kg |  | — |
| FMV | FMV Note A A79-L1（ヨドバシ） | FMVA79L1BC | オリジナル（ヨドバシカメラ） | FMVA79L1BA | 2026 春 | Ryzen AI 7 445 | 32 GB / 512 GB | 16.0 型 | 1.89 kg |  | ○ |
| FMV | FMV Note A A80-L1（ジョーシン） | FMVA80L1BZ | 専用型番（ジョーシン） | FMVA79L1BA | 2026 春 | Ryzen AI 7 445 | 32 GB / 1 TB | 16.0 型 | 1.89 kg |  | ○ |
| FMV | FMV Note U U59-L1（エディオン） | FMVU59L1B6 | 専用型番（エディオン） | FMVU59L1BA | 2026 春 | Core Ultra 5 226V | 16 GB / 512 GB | 14.0 型 | 0.908 kg |  | ○ |
| FMV | FMV Note U UQ-L1（ヨドバシ） | FMVUQSL1BC | オリジナル（ヨドバシカメラ） | FMVUQSL1BA | 2026 春 | Snapdragon X X1-26-100 | 16 GB / 512 GB | 14.0 型 | 0.876 kg |  | ○ |
| FMV | FMV Note A A700-L1 | FMVA700L1L |  |  | 2026 春 | Ryzen 7 5825U | 16 GB / 512 GB | 15.6 型 | 1.7 kg |  | — |
| NEC | LAVIE X14 | PC-X1475NAS |  |  | 2026 秋冬 | Core Ultra 7 355 | 32 GB / 512 GB | 14.0 型 | 1.021 kg |  | ○ |
| NEC | LAVIE S13 | PC-S1375NAS |  |  | 2026 秋冬 | Core Ultra 7 355 | 16 GB / 512 GB | 13.3 型 | 1.088 kg |  | ○ |
| NEC | LAVIE N13 | PC-N1355NAS |  |  | 2026 秋冬 | Core 5 320 | 16 GB / 256 GB | 13.3 型 | 1.177 kg |  | — |
| NEC | LAVIE N13 N135E/NAS（Office なし） | PC-N135ENAS |  |  | 2026 秋冬 | Core 5 320 | 16 GB / 256 GB | 13.3 型 | 1.177 kg |  | — |
| NEC | LAVIE N15 N1575/NAS | PC-N1575NAS |  |  | 2026 秋冬 | Snapdragon X X1-26-100 | 16 GB / 256 GB | 15.3 型 | 1.6 kg |  | ○ |
| NEC | LAVIE N15 N1570/NAS | PC-N1570NAS |  |  | 2026 秋冬 | Snapdragon X X1-26-100 | 16 GB / 256 GB | 15.3 型 | 1.6 kg |  | ○ |
| NEC | LAVIE N16 N1675 | PC-N1675MAL |  |  | 2026 夏 | Ryzen AI 7 445 | 16 GB / 512 GB | 16.0 型 | 2.0 kg |  | ○ |
| NEC | LAVIE N16 N1665 | PC-N1665MAL |  |  | 2026 夏 | Ryzen AI 5 430 | 16 GB / 256 GB | 16.0 型 | 2.0 kg |  | ○ |
| NEC | LAVIE N16 N1655 | PC-N1655MAL |  |  | 2026 夏 | Ryzen 5 230 | 16 GB / 256 GB | 16.0 型 | 2.0 kg |  | — |
| NEC | LAVIE A27 A2795/LA | PC-A2795LAB |  |  | 2026 春 | Core i7-1355U | 16 GB / 512 GB | 27.0 型 | 11.0 kg |  | — |
| NEC | LAVIE A23 A2355/LA | PC-A2355LAB |  |  | 2026 春 | Core i5-1335U | 16 GB / 512 GB | 23.8 型 | 9.6 kg |  | — |
| NEC | LAVIE N16 N1685/L | PC-N1685LAL |  |  | 2026 春 | Ryzen 7 7735U | 32 GB / 1 TB | 16.0 型 | 2.2 kg |  | — |
| NEC | LAVIE SOL PC-S1365LAS2-YC | PC-S1365LAS2-YC | オリジナル（ヨドバシカメラ） | PC-S1365LAS2 | 2026 夏 | Core Ultra 5 226V | 16 GB / 512 GB | 13.3 型 | 1.197 kg |  | ○ |
| NEC | LAVIE S13 PC-S1355NAS-YC | PC-S1355NAS-YC | オリジナル（ヨドバシカメラ） | PC-S1355NAS | 2026 秋冬 | Core Ultra 5 322 | 16 GB / 512 GB | 13.3 型 | 1.088 kg |  | ○ |
| NEC | LAVIE S13 PC-S1375NAS-YC | PC-S1375NAS-YC | オリジナル（ヨドバシカメラ） | PC-S1375NAS | 2026 秋冬 | Core Ultra 7 355 | 16 GB / 512 GB | 13.3 型 | 1.088 kg |  | ○ |
| NEC | LAVIE N13 PC-N1355NAS-YC | PC-N1355NAS-YC | オリジナル（ヨドバシカメラ） | PC-N1355NAS | 2026 秋冬 | Core 5 320 | 16 GB / 256 GB | 13.3 型 | 1.177 kg |  | — |
| NEC | LAVIE N16 PC-N1675MAL-YC | PC-N1675MAL-YC | オリジナル（ヨドバシカメラ） | PC-N1675MAL | 2026 夏 | Ryzen AI 7 445 | 16 GB / 512 GB | 16.0 型 | 2.0 kg |  | ○ |
| NEC | LAVIE N16 PC-N1665MAL-YC | PC-N1665MAL-YC | オリジナル（ヨドバシカメラ） | PC-N1665MAL | 2026 夏 | Ryzen AI 5 430 | 16 GB / 256 GB | 16.0 型 | 2.0 kg |  | ○ |
| NEC | LAVIE N16 PC-N1655MAL-YC | PC-N1655MAL-YC | オリジナル（ヨドバシカメラ） | PC-N1655MAL | 2026 夏 | Ryzen 5 230 | 16 GB / 256 GB | 16.0 型 | 2.0 kg |  | — |
| NEC | LAVIE N15 PC-N1575NAS-YC | PC-N1575NAS-YC | オリジナル（ヨドバシカメラ） | PC-N1575NAS | 2026 秋冬 | Snapdragon X X1-26-100 | 16 GB / 256 GB | 15.3 型 | 1.6 kg |  | ○ |
| NEC | LAVIE A23 PC-A2355LAB-YC | PC-A2355LAB-YC | オリジナル（ヨドバシカメラ） | PC-A2355LAB | 2026 春 | Core i5-1335U | 32 GB / 512 GB | 23.8 型 | 9.6 kg |  | — |
| NEC | LAVIE A23 PC-A2355LAB2-YC | PC-A2355LAB2-YC | オリジナル（ヨドバシカメラ） | PC-A2355LAB2 | 2026 夏 | Core i5-1335U | 16 GB / 512 GB | 23.8 型 | 9.6 kg |  | — |
| NEC | LAVIE N16 PC-N1655LKL | PC-N1655LKL | オリジナル（ケーズデンキ） | PC-N1655LAL | 2026 春 | Core i5-1335U | 16 GB / 512 GB | 16.0 型 | 2.2 kg |  | — |
| NEC | LAVIE N16 PC-N1676LKB | PC-N1676LKB | オリジナル（ケーズデンキ） | PC-N1675LAL | 2026 春 | Ryzen 7 7735U | 32 GB / 512 GB | 16.0 型 | 2.2 kg |  | — |
| NEC | LAVIE S13 PC-S1355NKS | PC-S1355NKS | オリジナル（ケーズデンキ） | PC-S1355NAS | 2026 秋冬 | Core Ultra 5 322 | 16 GB / 256 GB | 13.3 型 | 1.088 kg |  | ○ |
| NEC | LAVIE N15 PC-N1555KAL2-E6 | PC-N1555KAL2-E6 | オリジナル（エディオン） | PC-N1555KAL2 | 2026 秋冬 | Core i5-1335U | 16 GB / 256 GB | 15.6 型 | 2.2 kg |  | — |
| NEC | LAVIE N16 PC-N1675MAL-E6 | PC-N1675MAL-E6 | オリジナル（エディオン） | PC-N1675MAL | 2026 夏 | Ryzen AI 7 445 | 16 GB / 512 GB | 16.0 型 | 2.0 kg |  | ○ |
| NEC | LAVIE N16 PC-N1665MAS-E6 | PC-N1665MAS-E6 | オリジナル（エディオン） | PC-N1665MAL | 2026 夏 | Ryzen AI 5 430 | 16 GB / 256 GB | 16.0 型 | 2.0 kg |  | ○ |
| NEC | LAVIE N16 PC-N1655LAL-E6B | PC-N1655LAL-E6B | オリジナル（エディオン） | PC-N1655LAL | 2026 春 | Core i5-1335U | 16 GB / 256 GB | 16.0 型 | 2.2 kg |  | — |
| NEC | LAVIE N16 PC-N1635LAW-E6B | PC-N1635LAW-E6B | オリジナル（エディオン） | PC-N1635LAW | 2026 春 | Core i3-1315U | 16 GB / 256 GB | 16.0 型 | 2.2 kg |  | — |
| NEC | LAVIE S13 PC-S1375NAS-E6 | PC-S1375NAS-E6 | オリジナル（エディオン） | PC-S1375NAS | 2026 秋冬 | Core Ultra 7 355 | 16 GB / 512 GB | 13.3 型 | 1.088 kg |  | ○ |
| NEC | LAVIE S13 PC-S1355NAS-E6 | PC-S1355NAS-E6 | オリジナル（エディオン） | PC-S1355NAS | 2026 秋冬 | Core Ultra 5 322 | 16 GB / 256 GB | 13.3 型 | 1.088 kg |  | ○ |
| NEC | LAVIE N16 PC-N1655LAL-Y | PC-N1655LAL-Y | オリジナル（ヤマダデンキ） | PC-N1655LAL | 2026 春 | Core i5-1335U | 16 GB / 512 GB | 16.0 型 | 2.3 kg |  | — |
| NEC | LAVIE N16 PC-N1675LAE-Y | PC-N1675LAE-Y | オリジナル（ヤマダデンキ） | PC-N1675LAL | 2026 春 | Ryzen 7 7735U | 16 GB / 512 GB | 16.0 型 | ? |  | — |
| NEC | LAVIE N16 PC-N1665MAL-Y | PC-N1665MAL-Y | オリジナル（ヤマダデンキ） | PC-N1665MAL | 2026 夏 | Ryzen AI 5 430 | 16 GB / 256 GB | 16.0 型 | 2 kg |  | ○ |
| NEC | LAVIE S13 PC-S1376NAS-J | PC-S1376NAS-J | オリジナル（ジョーシン） | PC-S1375NAS | 2026 秋冬 | Core Ultra 7 355 | 32 GB / 512 GB | 13.3 型 | 1.088 kg |  | ○ |
| NEC | LAVIE S13 PC-S1355NAS-J | PC-S1355NAS-J | オリジナル（ジョーシン） | PC-S1355NAS | 2026 秋冬 | Core Ultra 5 322 | 16 GB / 512 GB | 13.3 型 | 1.088 kg |  | ○ |
| NEC | LAVIE N16 PC-N1686LAW-J-B | PC-N1686LAW-J-B | オリジナル（ジョーシン） | PC-N1685LAL | 2026 春 | Core i7-1355U | 32 GB / 1 TB | 16.0 型 | 2.2 kg |  | — |
| NEC | LAVIE N16 PC-N1676LAL-J-B | PC-N1676LAL-J-B | オリジナル（ジョーシン） | PC-N1675LAL | 2026 春 | Core i7-1355U | 16 GB / 512 GB | 16.0 型 | 2.2 kg |  | — |
| NEC | LAVIE N16 PC-N1655LAW-J-B | PC-N1655LAW-J-B | オリジナル（ジョーシン） | PC-N1655LAL | 2026 春 | Core i5-1335U | 16 GB / 512 GB | 16.0 型 | 2.2 kg |  | — |
| NEC | LAVIE N16 PC-N1656LZL-2 | PC-N1656LZL-2 | 専用型番（ビックカメラ） | PC-N1655LAL | 2026 春 | Core i5-1335U | 32 GB / 512 GB | 16.0 型 | 2.2 kg |  | — |
| NEC | LAVIE N16 PC-N1676MXL-32 | PC-N1676MXL-32 | 専用型番（ノジマ） | PC-N1675MAL | 2026 夏 | Ryzen AI 7 445 | 32 GB / 512 GB | 16.0 型 | ? |  | ○ |
| NEC | LAVIE N16 PC-N1675MXL-N | PC-N1675MXL-N | 専用型番（ノジマ） | PC-N1675MAL | 2026 夏 | Ryzen AI 7 445 | 16 GB / 256 GB | 16.0 型 | ? |  | ○ |
| NEC | LAVIE S13 PC-S1376NXB32 | PC-S1376NXB32 | 専用型番（ノジマ） | PC-S1375NAS | 2026 秋冬 | Core Ultra 7 355 | 32 GB / 512 GB | 13.3 型 | ? |  | ○ |
| NEC | LAVIE S13 S1355/NA | PC-S1355NAS |  |  | 2026 秋冬 | Core Ultra 5 322 | 16 GB / 512 GB | 13.3 型 | 1.088 kg |  | ○ |
| NEC | LAVIE SOL S1365/LA2 | PC-S1365LAS2 |  |  | 2026 夏 | Core Ultra 5 226V | 16 GB / 512 GB | 13.3 型 | 1.197 kg |  | ○ |
| NEC | LAVIE SOL S1360/LA2（Office なし） | PC-S1360LAS2 |  |  | 2026 夏 | Core Ultra 5 226V | 16 GB / 256 GB | 13.3 型 | 1.197 kg |  | ○ |
| NEC | LAVIE N16 N1655/LA | PC-N1655LAL |  |  | 2026 春 | Core i5-1335U | 16 GB / 512 GB | 16.0 型 | 2.2 kg |  | — |
| NEC | LAVIE N16 N1635/LA | PC-N1635LAW |  |  | 2026 春 | Core i3-1315U | 16 GB / 512 GB | 16.0 型 | 2.2 kg |  | — |
| NEC | LAVIE N16 N1675/LA | PC-N1675LAL |  |  | 2026 春 | Ryzen 7 7735U | 16 GB / 512 GB | 16.0 型 | 2.2 kg |  | — |
| NEC | LAVIE N15 N1555/KAL2 | PC-N1555KAL2 |  |  | 2026 秋冬 | Core i5-1335U | 16 GB / 256 GB | 15.6 型 | 2.2 kg |  | — |
| NEC | LAVIE A23 A2335/LA2 | PC-A2335LAB2 |  |  | 2026 夏 | Core i3-1315U | 16 GB / 512 GB | 23.8 型 | 9.6 kg |  | — |
| NEC | LAVIE A23 A2355/LA2 | PC-A2355LAB2 |  |  | 2026 夏 | Core i5-1335U | 16 GB / 512 GB | 23.8 型 | 9.6 kg |  | — |
| NEC | LAVIE A27 A2765/LA2 | PC-A2765LAB2 |  |  | 2026 夏 | Core i5-1335U | 16 GB / 512 GB | 27.0 型 | 11.0 kg |  | — |
| NEC | LAVIE SOL S1375/LA | PC-S1375LAS |  |  | 2025 秋冬 | Core Ultra 7 258V | 32 GB / 512 GB | 13.3 型 | 1.197 kg |  | ○ |
| NEC | LAVIE SOL S1365/LA | PC-S1365LAS |  |  | 2025 秋冬 | Core Ultra 5 226V | 16 GB / 512 GB | 13.3 型 | 1.197 kg |  | ○ |
| NEC | LAVIE SOL S1365/LA PC-S1365LASN | PC-S1365LASN | 専用型番（ノジマ） | PC-S1365LAS | 2025 秋冬 | Core Ultra 5 226V | 16 GB / 512 GB | 13.3 型 | 1.197 kg |  | ○ |
| NEC | LAVIE SOL S1355/LA | PC-S1355LAS |  |  | 2025 秋冬 | Core i5-1335U | 16 GB / 512 GB | 13.3 型 | 1.197 kg |  | — |
| NEC | LAVIE N13 Slim N1375/LA | PC-N1375LAM |  |  | 2025 秋冬 | Ryzen 7 7735HS | 16 GB / 512 GB | 13.3 型 | 1.175 kg |  | — |
| NEC | LAVIE N13 Slim N1355/LA | PC-N1355LAS |  |  | 2025 秋冬 | Ryzen 5 7535HS | 16 GB / 512 GB | 13.3 型 | 1.175 kg |  | — |
| NEC | LAVIE N13 Slim N135D/LA | PC-N135DLAM |  |  | 2026 夏 | Ryzen 5 7535HS | 16 GB / 512 GB | 13.3 型 | 1.175 kg |  | — |
| NEC | LAVIE A23 A2375/LA | PC-A2375LAB |  |  | 2026 春 | Core i7-1355U | 16 GB / 512 GB | 23.8 型 | 9.6 kg |  | — |
| NEC | LAVIE N15 N157C/LA | PC-N157CLAW |  |  | 2026 夏 | Core i7-1355U | 16 GB / 256 GB | 15.6 型 | 2.2 kg |  | — |
| NEC | LAVIE N15 N153C/KA | PC-N153CKAL |  |  | 2026 秋 | Core i3-1315U | 16 GB / 256 GB | 15.6 型 | 2.1 kg |  | — |
| NEC | LAVIE N16 PC-N1675LXL-N | PC-N1675LXL-N | 専用型番（ノジマ） | PC-N1675LAL | 2026 春 | Ryzen 7 7735U | 16 GB / 512 GB | 16.0 型 | 2.2 kg |  | — |
| NEC | LAVIE N16 PC-N1685LXL-N | PC-N1685LXL-N | 専用型番（ノジマ） | PC-N1685LAL | 2026 春 | Ryzen 7 7735U | 32 GB / 1 TB | 16.0 型 | 2.2 kg |  | — |
| NEC | LAVIE N16 PC-N1675MAL-J | PC-N1675MAL-J | 専用型番（ジョーシン） | PC-N1675MAL | 2026 夏 | Ryzen AI 7 445 | 16 GB / 512 GB | 16.0 型 | 2.0 kg |  | ○ |
| NEC | LAVIE N16 PC-N1666MAS-J | PC-N1666MAS-J | 専用型番（ジョーシン） | PC-N1665MAL | 2026 夏 | Ryzen AI 5 430 | 16 GB / 512 GB | 16.0 型 | 2.0 kg |  | ○ |
| NEC | LAVIE N16 PC-N1656MAS-J | PC-N1656MAS-J | 専用型番（ジョーシン） | PC-N1655MAL | 2026 夏 | Ryzen 5 230 | 16 GB / 512 GB | 16.0 型 | 2.0 kg |  | — |
| NEC | LAVIE N16 PC-N1655MAS-JJ | PC-N1655MAS-JJ | 専用型番（ジョーシン） | PC-N1655MAL | 2026 秋冬 | Ryzen 5 230 | 16 GB / 256 GB | 16.0 型 | 1.9 kg |  | — |
| NEC | LAVIE N16 PC-N1673MAS-JJ | PC-N1673MAS-JJ | 専用型番（ジョーシン） | PC-N1655MAL | 2026 秋冬 | Ryzen 7 250 | 16 GB / 256 GB | 16.0 型 | 1.9 kg |  | — |
| NEC | LAVIE N13 PC-N1356NAS-J | PC-N1356NAS-J | 専用型番（ジョーシン） | PC-N1355NAS | 2026 秋冬 | Core 5 320 | 16 GB / 512 GB | 13.3 型 | 1.177 kg |  | — |
| NEC | LAVIE N13 PC-N1355NAS-JW | PC-N1355NAS-JW | 専用型番（ジョーシン） | PC-N1355NAS | 2026 秋冬 | Core 5 320 | 16 GB / 256 GB | 13.3 型 | 1.177 kg |  | — |
| NEC | LAVIE SOL PC-S1365LAB2-J | PC-S1365LAB2-J | 専用型番（ジョーシン） | PC-S1365LAS2 | 2026 夏 | Core Ultra 5 226V | 16 GB / 512 GB | 13.3 型 | 1.197 kg |  | ○ |
| NEC | LAVIE A23 PC-A2355LAB2-J | PC-A2355LAB2-J | 専用型番（ジョーシン） | PC-A2355LAB2 | 2026 夏 | Core i5-1335U | 16 GB / 512 GB | 23.8 型 | 9.6 kg |  | — |
| NEC | LAVIE A23 PC-A2356LAB-J-B | PC-A2356LAB-J-B | オリジナル（ジョーシン） | PC-A2355LAB | 2026 春 | Core i5-1335U | 16 GB / 1 TB | 23.8 型 | 9.6 kg |  | — |
| NEC | LAVIE A27 PC-A2795LAB2-J | PC-A2795LAB2-J | 専用型番（ジョーシン） | PC-A2795LAB | 2026 夏 | Core i7-1355U | 16 GB / 512 GB | 27.0 型 | 11.0 kg |  | — |
| NEC | LAVIE N16 PC-N1635LAW-J-B | PC-N1635LAW-J-B | 専用型番（ジョーシン） | PC-N1635LAW | 2026 春 | Core i3-1315U | 16 GB / 512 GB | 16.0 型 | 2.2 kg |  | — |
| NEC | LAVIE A23 PC-A2355LAB2-E6 | PC-A2355LAB2-E6 | オリジナル（エディオン） | PC-A2355LAB2 | 2026 夏 | Core i5-1335U | 16 GB / 256 GB | 23.8 型 | 9.6 kg |  | — |
| NEC | LAVIE A23 PC-A2355LAB-E6B | PC-A2355LAB-E6B | オリジナル（エディオン） | PC-A2355LAB | 2026 春 | Core i5-1335U | 16 GB / 256 GB | 23.8 型 | 9.6 kg |  | — |
| NEC | LAVIE A27 PC-A2795LAB2-E6 | PC-A2795LAB2-E6 | オリジナル（エディオン） | PC-A2795LAB | 2026 夏 | Core i7-1355U | 16 GB / 256 GB | 27.0 型 | 11.0 kg |  | — |
| dynabook | dynabook XP9 P1P9ARBL | P1P9ARBL |  |  | 2026 秋冬 | Core Ultra 7 355 | 32 GB / 512 GB | 14.0 型 | 0.999 kg |  | ○ |
| dynabook | dynabook XP7 P1P7ARBL | P1P7ARBL |  |  | 2026 秋冬 | Core Ultra 5 322 | 16 GB / 512 GB | 14.0 型 | 0.999 kg |  | ○ |
| dynabook | dynabook X9 | P1X9APBL |  |  | 2026 秋冬 | Core Ultra 7 355 | 16 GB / 512 GB | 13.3 型 | 0.948 kg |  | ○ |
| dynabook | dynabook X7 | P1X7APBL |  |  | 2026 秋冬 | Core Ultra 5 322 | 16 GB / 512 GB | 13.3 型 | 0.948 kg |  | ○ |
| dynabook | dynabook G9 | P1G9APEB |  |  | 2026 秋冬 | Core Ultra 7 355 | 16 GB / 512 GB | 13.3 型 | 0.899 kg |  | ○ |
| dynabook | dynabook T7 | P2T7A3PL |  |  | 2026 秋冬 | Core 7 150U | 16 GB / 512 GB | 16.0 型 | 1.99 kg |  | — |
| dynabook | dynabook T6 | P1T6A3PL |  |  | 2026 秋冬 | Core 7 150U | 16 GB / 512 GB | 16.0 型 | 1.99 kg |  | — |
| dynabook | dynabook C7 P1C7A3PL | P1C7A3PL |  |  | 2026 秋冬 | Core 7 150U | 16 GB / 512 GB | 16.0 型 | 1.85 kg |  | — |
| dynabook | dynabook T9（2026 春） | P2T9APBL |  |  | 2026 春 | Core 7 150U | 32 GB / 1 TB | 16.0 型 | 1.99 kg |  | — |
| dynabook | dynabook G6 P1G6ADBL | P1G6ADBL | オリジナル（ヨドバシカメラ） | P1G6APEB | 2026 夏 | Core Ultra 5 125U | 16 GB / 512 GB | 13.3 型 | 0.927 kg |  | — |
| dynabook | dynabook G8 P1G8ADBL | P1G8ADBL | オリジナル（ヨドバシカメラ） | P1G8APEB | 2026 夏 | Core Ultra 7 155U | 16 GB / 512 GB | 13.3 型 | 0.927 kg |  | — |
| dynabook | dynabook G7 P1G7ADBL | P1G7ADBL | オリジナル（ヨドバシカメラ） | P1G7APEB | 2026 夏 | Core Ultra 5 322 | 16 GB / 512 GB | 13.3 型 | 0.977 kg |  | ○ |
| dynabook | dynabook GS5 P1S5ADBB | P1S5ADBB | オリジナル（ヨドバシカメラ） | P1S5APEB | 2026 夏 | Core Ultra 5 125U | 16 GB / 512 GB | 13.3 型 | 0.849 kg |  | — |
| dynabook | dynabook V6 P1V6ADBL | P1V6ADBL | オリジナル（ヨドバシカメラ） | P1V6APBL | 2026 夏 | Core Ultra 5 225U | 16 GB / 512 GB | 13.3 型 | 0.979 kg |  | — |
| dynabook | dynabook M6 P1M6A3DL | P1M6A3DL | オリジナル（ヨドバシカメラ） | P1M6APEL | 2026 秋冬 | Core 5 120U | 16 GB / 512 GB | 14.0 型 | 1.38 kg |  | — |
| dynabook | dynabook M P1M6A2DH | P1M6A2DH | オリジナル（ヨドバシカメラ） | P1M6A2PH | 2026 冬 | Core 7 350 | 16 GB / 512 GB | 14.0 型 | 1.199 kg |  | — |
| dynabook | dynabook R7 P1R7ADBL | P1R7ADBL | オリジナル（ヨドバシカメラ） | P1R7APBL | 2026 秋冬 | Core Ultra 5 225H | 16 GB / 512 GB | 14.0 型 | 0.95 kg |  | — |
| dynabook | dynabook X9 P1X9ADBL | P1X9ADBL | オリジナル（ヨドバシカメラ） | P1X9APBL | 2026 秋冬 | Core Ultra 7 355 | 16 GB / 512 GB | 13.3 型 | 0.95 kg |  | ○ |
| dynabook | dynabook T6 P1T6A3DL | P1T6A3DL | オリジナル（ヨドバシカメラ） | P1T6A3PL | 2026 秋冬 | Core 7 150U | 16 GB / 512 GB | 16.0 型 | 1.99 kg |  | — |
| dynabook | dynabook T5 P1T5A3VL | P1T5A3VL | オリジナル（ヨドバシカメラ） | P1T5A3PL | 2026 秋冬 | Core 5 120U | 16 GB / 512 GB | 16.0 型 | 1.99 kg |  | — |
| dynabook | dynabook C7 P1C7A3DL | P1C7A3DL | オリジナル（ヨドバシカメラ） | P1C7A3PL | 2026 秋冬 | Core 7 150U | 16 GB / 512 GB | 16.0 型 | 1.85 kg |  | — |
| dynabook | dynabook C6 P1C6A3DL | P1C6A3DL | オリジナル（ヨドバシカメラ） | P1C6A3PL | 2026 秋冬 | Core 5 120U | 16 GB / 512 GB | 16.0 型 | 1.85 kg |  | — |
| dynabook | dynabook T8 P3T8A3LE | P3T8A3LE | オリジナル（エディオン） | P1T6A3PL | 2026 秋冬 | Core 7 150U | 32 GB / 512 GB | 16.0 型 | 1.99 kg |  | — |
| dynabook | dynabook T5 P3T5A3SE | P3T5A3SE | オリジナル（エディオン） | P1T5A3PL | 2026 秋冬 | Core 5 120U | 16 GB / 512 GB | 16.0 型 | 1.99 kg |  | — |
| dynabook | dynabook C7 P3C7A3LE | P3C7A3LE | オリジナル（エディオン） | P1C7A3PL | 2026 秋冬 | Core 7 150U | 16 GB / 512 GB | 16.0 型 | 1.85 kg |  | — |
| dynabook | dynabook C5 P3C5A3SE | P3C5A3SE | オリジナル（エディオン） | P1C5A3PL | 2026 秋冬 | Core 3 100U | 16 GB / 512 GB | 16.0 型 | 1.85 kg |  | — |
| dynabook | dynabook T8 P3T8ABGE | P3T8ABGE | オリジナル（エディオン） | P2T7ABPL | 2026 夏 | Core i7-1360P | 32 GB / 512 GB | 15.6 型 | 1.98 kg |  | — |
| dynabook | dynabook T5 P1T5ABGE | P1T5ABGE | オリジナル（エディオン） | P1T5ABPG | 2026 夏 | Core i5-1334U | 16 GB / 512 GB | 15.6 型 | 1.98 kg |  | — |
| dynabook | dynabook G7 P4G7ALBE | P4G7ALBE | オリジナル（エディオン） | P1G7APEB | 2026 夏 | Core Ultra 5 322 | 16 GB / 512 GB | 13.3 型 | 0.899 kg |  | ○ |
| dynabook | dynabook M6 P4M6A2HE | P4M6A2HE | オリジナル（エディオン） | P1M6A2PH | 2026 冬 | Core 5 320 | 16 GB / 512 GB | 14.0 型 | 1.119 kg |  | — |
| dynabook | dynabook T7 P3T7ABYL | P3T7ABYL | オリジナル（ヤマダデンキ） | P2T7ABPL | 2026 夏 | Core i7-1360P | 32 GB / 512 GB | 15.6 型 | ? |  | — |
| dynabook | dynabook T6 P3T6ABYG | P3T6ABYG | オリジナル（ヤマダデンキ） | P1T6ABPG | 2026 夏 | Core i7-1355U | 16 GB / 512 GB | 15.6 型 | 1.98 kg |  | — |
| dynabook | dynabook T7 P3T7A3YG | P3T7A3YG | オリジナル（ヤマダデンキ） | P2T7A3PL | 2026 秋冬 | Core 7 150U | 16 GB / 512 GB | 16.0 型 | 1.99 kg |  | — |
| dynabook | dynabook T6 P3T6A3YL | P3T6A3YL | オリジナル（ヤマダデンキ） | P1T6A3PL | 2026 秋冬 | Core 7 150U | 16 GB / 512 GB | 16.0 型 | 1.99 kg |  | — |
| dynabook | dynabook S7 P3S7A2YB | P3S7A2YB | オリジナル（ヤマダデンキ） | P1G7APEB | 2026 冬 | Core Ultra 5 322 | 16 GB / 512 GB | 13.3 型 | 0.899 kg |  | ○ |
| dynabook | dynabook S6 P3S6AYES | P3S6AYES | オリジナル（ヤマダデンキ） | P1S6APES | 2026 春 | Core 5 120U | 16 GB / 512 GB | 13.3 型 | ? |  | — |
| dynabook | dynabook A5 P1A5ABBB | P1A5ABBB | 専用型番（ビックカメラ） | P1C6ABPL | 2026 夏 | Core i5-1334U | 16 GB / 256 GB | 15.6 型 | 1.77 kg |  | — |
| dynabook | dynabook A7 P1A7ABBB | P1A7ABBB | 専用型番（ビックカメラ） | P1C7ABPG | 2026 夏 | Core i7-1355U | 16 GB / 512 GB | 15.6 型 | 1.77 kg |  | — |
| dynabook | dynabook T6 P2T6ABBG | P2T6ABBG | 専用型番（ビックカメラ） | P1T6ABPG | 2026 夏 | Core i7-1355U | 16 GB / 512 GB | 15.6 型 | 1.98 kg |  | — |
| dynabook | dynabook G6 P2G6ABBB | P2G6ABBB | 専用型番（ビックカメラ） | P1G6APEB | 2026 夏 | Core Ultra 5 125U | 16 GB / 512 GB | 13.3 型 | 0.849 kg |  | — |
| dynabook | dynabook V6 P2V6ABBL | P2V6ABBL | 専用型番（ビックカメラ） | P1V6APBL | 2026 夏 | Core Ultra 5 225U | 16 GB / 512 GB | 13.3 型 | 0.979 kg |  | — |
| dynabook | dynabook E5 P1E5A3NG | P1E5A3NG | オリジナル（ノジマ） | P1T5A3PL | 2026 秋冬 | Core 5 120U | 16 GB / 512 GB | 16.0 型 | 1.99 kg |  | — |
| dynabook | dynabook E7 P1E7A3NL | P1E7A3NL | オリジナル（ノジマ） | P1T6A3PL | 2026 秋冬 | Core 7 150U | 16 GB / 512 GB | 16.0 型 | 1.99 kg |  | — |
| dynabook | dynabook E8 P1E8A3NL | P1E8A3NL | オリジナル（ノジマ） | P2T7A3PL | 2026 秋冬 | Core 7 150U | 16 GB / 512 GB | 16.0 型 | 1.99 kg |  | — |
| dynabook | dynabook E7 P1E7ABNL | P1E7ABNL | オリジナル（ノジマ） | P1T6ABPG | 2026 夏 | Core i7-1355U | 16 GB / 512 GB | 15.6 型 | 1.98 kg |  | — |
| dynabook | dynabook E5 P1E5ABNG | P1E5ABNG | オリジナル（ノジマ） | P1T5ABPG | 2026 夏 | Core i5-1334U | 16 GB / 256 GB | 15.6 型 | 1.98 kg |  | — |
| dynabook | dynabook G7 P1G7ANEB | P1G7ANEB | オリジナル（ノジマ） | P1G7APEB | 2026 夏 | Core Ultra 5 322 | 16 GB / 512 GB | 13.3 型 | 0.899 kg |  | ○ |
| dynabook | dynabook G6 | P1G6APEB |  |  | 2026 夏 | Core Ultra 5 125U | 16 GB / 512 GB | 13.3 型 | 0.849 kg |  | — |
| dynabook | dynabook G8 | P1G8APEB |  |  | 2026 夏 | Core Ultra 7 155U | 16 GB / 512 GB | 13.3 型 | 0.849 kg |  | — |
| dynabook | dynabook G7 | P1G7APEB |  |  | 2026 夏 | Core Ultra 5 322 | 16 GB / 512 GB | 13.3 型 | 0.899 kg |  | ○ |
| dynabook | dynabook GS5 P1S5APEB | P1S5APEB |  |  | 2026 夏 | Core Ultra 5 125U | 16 GB / 256 GB | 13.3 型 | 0.849 kg |  | — |
| dynabook | dynabook V6 P1V6APBL | P1V6APBL |  |  | 2026 夏 | Core Ultra 5 225U | 16 GB / 256 GB | 13.3 型 | 0.979 kg |  | — |
| dynabook | dynabook M6 P1M6A2PH | P1M6A2PH |  |  | 2026 冬 | Core 5 320 | 16 GB / 512 GB | 14.0 型 | 1.199 kg |  | — |
| dynabook | dynabook M6 P1M6APEL | P1M6APEL |  |  | 2026 秋冬 | Core 5 120U | 16 GB / 256 GB | 14.0 型 | 1.38 kg |  | — |
| dynabook | dynabook R7 P1R7APBL | P1R7APBL |  |  | 2026 秋冬 | Core Ultra 5 225H | 16 GB / 512 GB | 14.0 型 | 0.94 kg |  | — |
| dynabook | dynabook T5 P1T5A3PL | P1T5A3PL |  |  | 2026 秋冬 | Core 5 120U | 16 GB / 512 GB | 16.0 型 | 1.99 kg |  | — |
| dynabook | dynabook C6 P1C6A3PL | P1C6A3PL |  |  | 2026 秋冬 | Core 5 120U | 16 GB / 512 GB | 16.0 型 | 1.85 kg |  | — |
| dynabook | dynabook C5 P1C5A3PL | P1C5A3PL |  |  | 2026 秋冬 | Core 3 100U | 16 GB / 512 GB | 16.0 型 | 1.85 kg |  | — |
| dynabook | dynabook T5/AB P1T5ABPG | P1T5ABPG |  |  | 2026 夏 | Core i5-1334U | 16 GB / 256 GB | 15.6 型 | 1.98 kg |  | — |
| dynabook | dynabook T6/AB P1T6ABPG | P1T6ABPG |  |  | 2026 夏 | Core i7-1355U | 16 GB / 256 GB | 15.6 型 | 1.98 kg |  | — |
| dynabook | dynabook T7/AB P2T7ABPL | P2T7ABPL |  |  | 2026 夏 | Core i7-1360P | 16 GB / 512 GB | 15.6 型 | 1.98 kg |  | — |
| dynabook | dynabook S6 P1S6APES | P1S6APES |  |  | 2026 春 | Core 5 120U | 16 GB / 256 GB | 13.3 型 | 1.21 kg |  | — |
| dynabook | dynabook C6/AB P1C6ABPL | P1C6ABPL |  |  | 2026 夏 | Core i5-1334U | 16 GB / 256 GB | 15.6 型 | 1.77 kg |  | — |
| dynabook | dynabook C7/AB P1C7ABPG | P1C7ABPG |  |  | 2026 夏 | Core i7-1355U | 16 GB / 512 GB | 15.6 型 | 1.77 kg |  | — |
| dynabook | dynabook T9（Core 7 350） | P2T9A3PL |  |  | 2026 秋冬 | Core 7 350 | 32 GB / 512 GB | 16.0 型 | 1.99 kg |  | — |
| dynabook | dynabook C7/Y | P1C7YPEL |  |  | 2025 春 | Core i7-1355U | 16 GB / 512 GB | 16.0 型 | 1.85 kg |  | — |
| dynabook | dynabook T5/Y | P1T5YPEL |  |  | 2025 春 | Core i3-1305U | 16 GB / 256 GB | 16.0 型 | 1.99 kg |  | — |
| dynabook | dynabook C5/Y | P1C5YPES |  |  | 2025 春 | Core i3-1305U | 16 GB / 256 GB | 15.6 型 | 1.77 kg |  | — |
| dynabook | dynabook X8/Y | P1X8YPBL |  |  | 2024 秋冬 | Core i7-1360P | 16 GB / 512 GB | 13.3 型 | 0.937 kg |  | — |
| dynabook | dynabook G6/Y | P1G6YPBL |  |  | 2024 秋冬 | Core i5-1340P | 16 GB / 256 GB | 13.3 型 | 0.875 kg |  | — |
| dynabook | dynabook G6/Z | P1G6ZPEB |  |  | 2025 秋冬 | Core Ultra 5 125U | 16 GB / 512 GB | 13.3 型 | 0.849 kg |  | — |
| dynabook | dynabook M7/Y | P1M7YPEL |  |  | 2025 夏 | Core i7-1360P | 16 GB / 512 GB | 14.0 型 | 1.4 kg |  | — |
| dynabook | dynabook M7/A | P1M7APEL |  |  | 2026 春 | Core 7 150U | 16 GB / 512 GB | 14.0 型 | 1.38 kg |  | — |
| dynabook | dynabook C8 P1C8YNEG | P1C8YNEG | オリジナル（ノジマ） | P1C7YPEL | 2025 夏 | Core i7-1355U | 32 GB / 512 GB | 16.0 型 | 1.85 kg |  | — |
| dynabook | dynabook C7 P1C7YNEG | P1C7YNEG | オリジナル（ノジマ） | P1C7YPEL | 2025 春 | Core i7-1355U | 16 GB / 512 GB | 16.0 型 | 1.85 kg |  | — |
| dynabook | dynabook E6 P1E6YNEL | P1E6YNEL | オリジナル（ノジマ） | P1T5YPEL | 2025 春 | Core i5-1334U | 16 GB / 256 GB | 16.0 型 | 1.99 kg |  | — |
| dynabook | dynabook C5 P1C5YNES | P1C5YNES | オリジナル（ノジマ） | P1C5YPES | 2025 春 | Core i3-1305U | 16 GB / 256 GB | 15.6 型 | 1.77 kg |  | — |
| dynabook | dynabook X8 P1X8YNBL | P1X8YNBL | オリジナル（ノジマ） | P1X8YPBL | 2025 夏 | Core i7-1360P | 32 GB / 512 GB | 13.3 型 | 0.937 kg |  | — |
| dynabook | dynabook G6 P1G6ANEB | P1G6ANEB | オリジナル（ノジマ） | P1G6APEB | 2026 夏 | Core Ultra 5 125U | 16 GB / 512 GB | 13.3 型 | 0.849 kg |  | — |
| dynabook | dynabook G6 P1G6ZNBB | P1G6ZNBB | オリジナル（ノジマ） | P1G6ZPEB | 2025 秋冬 | Core Ultra 5 125U | 16 GB / 512 GB | 13.3 型 | 0.849 kg |  | — |
| dynabook | dynabook G6 P1G6YNBL | P1G6YNBL | オリジナル（ノジマ） | P1G6YPBL | 2024 秋冬 | Core i5-1340P | 16 GB / 512 GB | 13.3 型 | 0.875 kg |  | — |
| dynabook | dynabook M8 P1M8YNEL | P1M8YNEL | オリジナル（ノジマ） | P1M7YPEL | 2025 夏 | Core i7-1360P | 32 GB / 512 GB | 14.0 型 | 1.4 kg |  | — |
| dynabook | dynabook M7 P1M7YNEL | P1M7YNEL | オリジナル（ノジマ） | P1M7YPEL | 2025 夏 | Core i7-1360P | 16 GB / 512 GB | 14.0 型 | 1.4 kg |  | — |
| dynabook | dynabook M7 P1M7ANEL | P1M7ANEL | オリジナル（ノジマ） | P1M7APEL | 2026 春 | Core 7 150U | 16 GB / 256 GB | 14.0 型 | 1.38 kg |  | — |
| dynabook | dynabook M5 P1M5A3NL | P1M5A3NL | オリジナル（ノジマ） | P1M6APEL | 2026 冬 | Core 5 120U | 16 GB / 512 GB | 14.0 型 | 1.38 kg |  | — |
| dynabook | dynabook M6 P1M6A2NH | P1M6A2NH | オリジナル（ノジマ） | P1M6A2PH | 2026 冬 | Core 5 320 | 16 GB / 512 GB | 14.0 型 | 1.199 kg |  | — |
| dynabook | dynabook T6 P1T6APEL | P1T6APEL |  |  | 2026 春 | Core 7 150U | 16 GB / 512 GB | 16.0 型 | 1.99 kg |  | — |
| dynabook | dynabook T5 P1T5APEL | P1T5APEL |  |  | 2026 春 | Core 5 120U | 16 GB / 256 GB | 16.0 型 | 1.99 kg |  | — |
| dynabook | dynabook C7 P1C7APEL | P1C7APEL |  |  | 2026 春 | Core 7 150U | 16 GB / 512 GB | 16.0 型 | 1.85 kg |  | — |
| dynabook | dynabook C6 P1C6APEL | P1C6APEL |  |  | 2026 春 | Core 5 120U | 16 GB / 256 GB | 16.0 型 | 1.85 kg |  | — |
| dynabook | dynabook C5 P1C5APES | P1C5APES |  |  | 2026 春 | Core 3 100U | 16 GB / 256 GB | 16.0 型 | 1.85 kg |  | — |
| dynabook | dynabook C5/AB P1C5ABPS | P1C5ABPS |  |  | 2026 夏 | Core i3-1305U | 16 GB / 256 GB | 15.6 型 | 1.77 kg |  | — |
| dynabook | dynabook XP6 | P1P6APBL |  |  | 2025 冬 | Core Ultra 5 226V | 16 GB / 512 GB | 14.0 型 | 0.958 kg |  | ○ |
| dynabook | dynabook T7/Y | P2T7YPBL |  |  | 2025 春 | Core i7-1360P | 16 GB / 512 GB | 16.0 型 | 2.03 kg |  | — |
| dynabook | dynabook V8 P1V8APBL | P1V8APBL |  |  | 2026 夏 | Core Ultra 7 255U | 16 GB / 512 GB | 13.3 型 | 0.979 kg |  | — |
| dynabook | dynabook R8 P1R8APBL | P1R8APBL |  |  | 2026 夏 | Core Ultra 7 255H | 16 GB / 512 GB | 14.0 型 | 0.94 kg |  | — |
| dynabook | dynabook C8 P1C8A3PB | P1C8A3PB |  |  | 2026 冬 | Core Ultra 5 322 | 16 GB / 512 GB | 16.0 型 | 1.79 kg |  | ○ |
| dynabook | dynabook C9 P1C9A3PB | P1C9A3PB |  |  | 2026 冬 | Core Ultra 7 355 | 16 GB / 512 GB | 16.0 型 | 1.79 kg |  | ○ |
| dynabook | dynabook T6 P1T6ADBL | P1T6ADBL | オリジナル（ヨドバシカメラ） | P1T6APEL | 2026 春 | Core 7 150U | 32 GB / 512 GB | 16.0 型 | 1.99 kg |  | — |
| dynabook | dynabook C7 P1C7ADEL | P1C7ADEL | オリジナル（ヨドバシカメラ） | P1C7APEL | 2026 春 | Core 7 150U | 32 GB / 512 GB | 16.0 型 | 1.85 kg |  | — |
| dynabook | dynabook T5 P1T5ADEL | P1T5ADEL | オリジナル（ヨドバシカメラ） | P1T5APEL | 2026 春 | Core 5 120U | 16 GB / 512 GB | 16.0 型 | 1.99 kg |  | — |
| dynabook | dynabook C6 P1C6ADEL | P1C6ADEL | オリジナル（ヨドバシカメラ） | P1C6APEL | 2026 春 | Core 5 120U | 16 GB / 512 GB | 16.0 型 | 1.85 kg |  | — |
| dynabook | dynabook M7 P1M7ADEL | P1M7ADEL | オリジナル（ヨドバシカメラ） | P1M7APEL | 2026 春 | Core 7 150U | 16 GB / 512 GB | 14.0 型 | 1.38 kg |  | — |
| dynabook | dynabook S6 P1S6ADES | P1S6ADES | オリジナル（ヨドバシカメラ） | P1S6APES | 2026 春 | Core 5 120U | 16 GB / 256 GB | 13.3 型 | 1.21 kg |  | — |
| dynabook | dynabook T6 P2T6ABEL | P2T6ABEL | オリジナル（ビックカメラ） | P1T6APEL | 2026 春 | Core 7 150U | 16 GB / 512 GB | 16.0 型 | 1.99 kg |  | — |
| dynabook | dynabook C7 P2C7ABEL | P2C7ABEL | オリジナル（ビックカメラ） | P1C7APEL | 2026 春 | Core 7 150U | 16 GB / 512 GB | 16.0 型 | 1.85 kg |  | — |
| dynabook | dynabook T5 P2T5ABEL | P2T5ABEL | オリジナル（ビックカメラ） | P1T5APEL | 2026 春 | Core 5 120U | 16 GB / 256 GB | 16.0 型 | 1.99 kg |  | — |
| dynabook | dynabook C6 P2C6ABES | P2C6ABES | オリジナル（ビックカメラ） | P1C6APEL | 2026 春 | Core 5 120U | 16 GB / 256 GB | 16.0 型 | 1.85 kg |  | — |
| dynabook | dynabook M6 P2M6ABEL | P2M6ABEL | オリジナル（ビックカメラ） | P1M6APEL | 2026 春 | Core 5 120U | 16 GB / 512 GB | 14.0 型 | 1.38 kg |  | — |
| dynabook | dynabook T8 P3T8ALBE | P3T8ALBE | オリジナル（エディオン） | P1T6APEL | 2026 春 | Core 7 150U | 32 GB / 512 GB | 16.0 型 | 1.99 kg |  | — |
| dynabook | dynabook T5 P1T5ASEE | P1T5ASEE | オリジナル（エディオン） | P1T5APEL | 2026 春 | Core 5 120U | 16 GB / 512 GB | 16.0 型 | 1.99 kg |  | — |
| dynabook | dynabook C7 P3C7ALEE | P3C7ALEE | オリジナル（エディオン） | P1C7APEL | 2026 春 | Core 7 150U | 16 GB / 512 GB | 16.0 型 | 1.85 kg |  | — |
| dynabook | dynabook M6 P4M6ALEE | P4M6ALEE | オリジナル（エディオン） | P1M6APEL | 2026 春 | Core 5 120U | 16 GB / 512 GB | 14.0 型 | 1.38 kg |  | — |
| dynabook | dynabook T6/AB P1T6ABDG | P1T6ABDG | オリジナル（ヨドバシカメラ） | P1T6ABPG | 2026 夏 | Core i7-1355U | 16 GB / 512 GB | 15.6 型 | 1.98 kg |  | — |
| dynabook | dynabook T5/AB P1T5ABDG | P1T5ABDG | オリジナル（ヨドバシカメラ） | P1T5ABPG | 2026 夏 | Core i5-1334U | 16 GB / 512 GB | 15.6 型 | 1.98 kg |  | — |
| dynabook | dynabook T5/AB P1T5ABVG | P1T5ABVG | オリジナル（ヨドバシカメラ） | P1T5ABPG | 2026 夏 | Core i5-1334U | 16 GB / 512 GB | 15.6 型 | 1.98 kg |  | — |
| dynabook | dynabook C7/AB P1C7ABDG | P1C7ABDG | オリジナル（ヨドバシカメラ） | P1C7ABPG | 2026 夏 | Core i7-1355U | 16 GB / 512 GB | 15.6 型 | 1.77 kg |  | — |
| dynabook | dynabook C6/AB P1C6ABDG | P1C6ABDG | オリジナル（ヨドバシカメラ） | P1C6ABPL | 2026 夏 | Core i5-1334U | 16 GB / 512 GB | 15.6 型 | 1.77 kg |  | — |
| dynabook | dynabook E8/AB P1E8ABJL | P1E8ABJL | オリジナル（ジョーシン） | P2T7ABPL | 2026 夏 | Core i7-1360P | 32 GB / 512 GB | 15.6 型 | 1.98 kg |  | — |
| dynabook | dynabook E7/AB P1E7ABJG | P1E7ABJG | オリジナル（ジョーシン） | P1T6ABPG | 2026 夏 | Core i7-1355U | 16 GB / 512 GB | 15.6 型 | 1.98 kg |  | — |
| dynabook | dynabook E6/AB P1E6ABJG | P1E6ABJG | オリジナル（ジョーシン） | P1T5ABPG | 2026 夏 | Core i5-1334U | 16 GB / 512 GB | 15.6 型 | 1.98 kg |  | — |
| dynabook | dynabook C7/AB P3C7ABGE | P3C7ABGE | オリジナル（エディオン） | P1C7ABPG | 2026 夏 | Core i7-1355U | 16 GB / 512 GB | 15.6 型 | 1.77 kg |  | — |
| dynabook | dynabook C5/AB P1C5ABSE | P1C5ABSE | オリジナル（エディオン） | P1C5ABPS | 2026 夏 | Core i3-1305U | 16 GB / 256 GB | 15.6 型 | 1.77 kg |  | — |
| dynabook | dynabook G8 P1G8AJBB | P1G8AJBB | オリジナル（ジョーシン） | P1G8APEB | 2026 夏 | Core Ultra 7 155U | 16 GB / 512 GB | 13.3 型 | 0.927 kg |  | — |
| dynabook | dynabook G6 P1G6AJBB | P1G6AJBB | オリジナル（ジョーシン） | P1G6APEB | 2026 夏 | Core Ultra 5 125U | 16 GB / 512 GB | 13.3 型 | 0.849 kg |  | — |
| dynabook | dynabook V6 P1V6AJBL | P1V6AJBL | オリジナル（ジョーシン） | P1V6APBL | 2026 夏 | Core Ultra 5 225U | 16 GB / 512 GB | 13.3 型 | 0.979 kg |  | — |
| dynabook | dynabook P5 P1P5ABDB | P1P5ABDB | オリジナル（ヨドバシカメラ） | P1C6ABPL | 2026 夏 | Core i5-1340P | 16 GB / 512 GB | 15.6 型 | 1.77 kg |  | — |
| dynabook | dynabook E6 P1E6A3JL | P1E6A3JL | オリジナル（ジョーシン） | P1T5A3PL | 2026 秋冬 | Core 5 120U | 16 GB / 512 GB | 16.0 型 | 1.99 kg |  | — |
| dynabook | dynabook E7 P1E7A3JG | P1E7A3JG | オリジナル（ジョーシン） | P1T6A3PL | 2026 秋冬 | Core 7 150U | 16 GB / 512 GB | 16.0 型 | 1.99 kg |  | — |
| dynabook | dynabook E8 P1E8A3JL | P1E8A3JL | オリジナル（ジョーシン） | P1T6A3PL | 2026 秋冬 | Core 7 150U | 32 GB / 512 GB | 16.0 型 | 1.99 kg |  | — |
| dynabook | dynabook C6 P2C6A3BG | P2C6A3BG | 専用型番（ビックカメラ） | P1C6A3PL | 2026 秋冬 | Core 5 120U | 16 GB / 512 GB | 16.0 型 | 1.85 kg |  | — |
| dynabook | dynabook C7 P2C7A3BG | P2C7A3BG | 専用型番（ビックカメラ） | P1C7A3PL | 2026 秋冬 | Core 7 150U | 16 GB / 512 GB | 16.0 型 | 1.85 kg |  | — |
| dynabook | dynabook T5 P2T5A3BL | P2T5A3BL | 専用型番（ビックカメラ） | P1T5A3PL | 2026 秋冬 | Core 5 120U | 16 GB / 512 GB | 16.0 型 | 1.99 kg |  | — |
| dynabook | dynabook T6 P2T6A3BG | P2T6A3BG | 専用型番（ビックカメラ） | P1T6A3PL | 2026 秋冬 | Core 7 150U | 16 GB / 512 GB | 16.0 型 | 1.99 kg |  | — |
| dynabook | dynabook M6 P2M6A2BH | P2M6A2BH | 専用型番（ビックカメラ） | P1M6A2PH | 2026 冬 | Core 5 320 | 16 GB / 512 GB | 14.0 型 | 1.199 kg |  | — |
| dynabook | dynabook M6 P2M6A3BL | P2M6A3BL | 専用型番（ビックカメラ） | P1M6APEL | 2026 冬 | Core 5 120U | 16 GB / 512 GB | 14.0 型 | 1.38 kg |  | — |
| dynabook | dynabook M7 P1M7A3DL | P1M7A3DL | オリジナル（ヨドバシカメラ） | P1M7APEL | 2026 冬 | Core 7 150U | 16 GB / 512 GB | 14.0 型 | 1.38 kg |  | — |
| dynabook | dynabook M6 P4M6A3LE | P4M6A3LE | オリジナル（エディオン） | P1M6APEL | 2026 冬 | Core 5 120U | 16 GB / 512 GB | 14.0 型 | 1.38 kg |  | — |
| dynabook | dynabook G6/Z P1G6ZJBB | P1G6ZJBB | 専用型番（ジョーシン） | P1G6ZPEB | 2025 秋冬 | Core Ultra 5 125U | 16 GB / 512 GB | 13.3 型 | 0.927 kg |  | — |
| dynabook | dynabook G6/Y P1G6YJBL | P1G6YJBL | オリジナル（ジョーシン） | P1G6YPBL | 2025 春 | Core i7-1360P | 16 GB / 512 GB | 13.3 型 | 0.875 kg |  | — |
| dynabook | dynabook X8/Y P1X8YJBL | P1X8YJBL | 専用型番（ジョーシン） | P1X8YPBL | 2025 春 | Core i7-1360P | 32 GB / 1 TB | 13.3 型 | 0.937 kg |  | — |
| dynabook | dynabook E8/Y P1E8YJBL | P1E8YJBL | 専用型番（ジョーシン） | P2T7YPBL | 2025 春 | Core i7-1360P | 32 GB / 1 TB | 16.0 型 | ? |  | — |
| dynabook | dynabook E6/Y P1E6YJBG | P1E6YJBG | 専用型番（ジョーシン） | P1T5YPEL | 2025 春 | Core i5-1334U | 16 GB / 512 GB | 16.0 型 | 1.99 kg |  | — |
| dynabook | dynabook XD5 | P1D5ARBL |  |  | 2026 夏 | Snapdragon X Plus | 16 GB / 512 GB | 14.0 型 | 0.974 kg |  | ○ |
| Lenovo | IdeaPad Slim 5 Gen 10 83HX00CVJP | 83HX00CVJP |  |  | 2026 春 | Ryzen AI 5 330 | 16 GB / 512 GB | 14.0 型 | 1.47 kg |  | ○ |
| Lenovo | IdeaPad Slim 3i Gen 11 83UQ003MJP | 83UQ003MJP |  |  | 2026 夏 | Core Ultra 7 355 | 16 GB / 512 GB | 14.0 型 | 1.43 kg |  | ○ |
| Lenovo | IdeaPad Slim 3i Gen 11 83US0007JP | 83US0007JP |  |  | 2026 夏 | Core Ultra 7 355 | 16 GB / 512 GB | 16.0 型 | 1.73 kg |  | ○ |
| Lenovo | IdeaPad Slim 5i Gen 10 83NC002YJP | 83NC002YJP |  |  | 2026 秋 | Core Ultra 5 225H | 24 GB / 512 GB | 14.0 型 | 1.39 kg |  | — |
| Lenovo | IdeaPad Slim 3i Gen 11 83UQ003ME6 | 83UQ003ME6 | オリジナル（エディオン） | 83UQ003MJP | 2026 夏 | Core Ultra 7 355 | 16 GB / 512 GB | 14.0 型 | 1.43 kg |  | ○ |
| Lenovo | LOQ 15AHP11 | 83TN008SJP |  |  | 2026 夏 | Ryzen 7 250 | 16 GB / 1 TB | 15.3 型 | 2.1 kg | GeForce RTX 5060 | — |
| Lenovo | LOQ 17IRX10（16 GB） | 83JH00EXJP |  |  | 2026 夏 | Core i7-14700HX | 16 GB / 1 TB | 17.3 型 | 2.9 kg | GeForce RTX 5070 | — |
| Lenovo | LOQ 17IRX10（32 GB） | 83JH00EUJP |  |  | 2026 夏 | Core i7-14700HX | 32 GB / 1 TB | 17.3 型 | 2.9 kg | GeForce RTX 5070 | — |
| Lenovo | Legion 5i Gen 10 | 83LY00UVJP |  |  | 2026 夏 | Core i9-14900HX | 32 GB / 1 TB | 15.1 型 | 1.9 kg | GeForce RTX 5070 | — |
| Lenovo | IdeaPad Slim 3i Gen 11 83RS003DJP | 83RS003DJP |  |  | 2026 夏 | Core 3 304 | 8 GB / 256 GB | 16.0 型 | 1.68 kg |  | — |
| Lenovo | IdeaPad Slim 3i Gen 11 83RS003EJP（Office なし） | 83RS003EJP |  |  | 2026 夏 | Core 3 304 | 8 GB / 256 GB | 16.0 型 | 1.68 kg |  | — |
| Lenovo | IdeaPad Slim 3i Gen 11 83RS0014JP | 83RS0014JP |  |  | 2026 夏 | Core 5 320 | 16 GB / 512 GB | 16.0 型 | 1.68 kg |  | — |
| Lenovo | IdeaPad Slim 3i Gen 11 83WC0005YC | 83WC0005YC | 専用型番（ヨドバシカメラ） | 83RS0014JP | 2026 秋冬 | Core 5 320 | 16 GB / 512 GB | 16.0 型 | 1.68 kg |  | — |
| Lenovo | IdeaPad Slim 3i Gen 11 83RS0018JP | 83RS0018JP |  |  | 2026 夏 | Core 7 350 | 16 GB / 512 GB | 16.0 型 | 1.68 kg |  | — |
| Lenovo | IdeaPad Slim 3i Gen 11 83UQ003LJP | 83UQ003LJP |  |  | 2026 夏 | Core Ultra 5 322 | 16 GB / 512 GB | 14.0 型 | 1.43 kg |  | ○ |
| Lenovo | IdeaPad Slim 3i Gen 11 83US0008JP | 83US0008JP |  |  | 2026 春 | Core Ultra 5 322 | 16 GB / 512 GB | 16.0 型 | 1.73 kg |  | ○ |
| Lenovo | IdeaPad Slim 3x Gen 10 | 83N30080JP |  |  | 2026 夏 | Snapdragon X X1-26-100 | 16 GB / 512 GB | 15.3 型 | 1.55 kg |  | ○ |
| Lenovo | IdeaPad Slim 5i Ultra Gen 11（Core 5） | 83YV00CFJP |  |  | 2026 冬 | Core 5 320 | 16 GB / 512 GB | 14.0 型 | 1.14 kg |  | — |
| Lenovo | IdeaPad Slim 5i Ultra Gen 11（Core 5・有機 EL） | 83YV00AMJP |  |  | 2026 冬 | Core 5 320 | 16 GB / 512 GB | 14.0 型 | 1.06 kg |  | — |
| Lenovo | IdeaPad Slim 5i Ultra Gen 11（Core 7） | 83YV00CGJP |  |  | 2026 冬 | Core 7 350 | 16 GB / 512 GB | 14.0 型 | 1.14 kg |  | — |
| Lenovo | IdeaPad Slim 5i Ultra Gen 11（Core 7・有機 EL） | 83YV00ALJP |  |  | 2026 冬 | Core 7 350 | 16 GB / 512 GB | 14.0 型 | 1.06 kg |  | — |
| Lenovo | IdeaPad Vibe Gen 12 14 型（Ryzen AI 5） | 83XM001PJP |  |  | 2026 冬 | Ryzen AI 5 330 | 16 GB / 512 GB | 14.0 型 | 1.38 kg |  | ○ |
| Lenovo | IdeaPad Vibe Gen 12 14 型（Ryzen AI 7） | 83XK0019JP |  |  | 2026 冬 | Ryzen AI 7 445 | 16 GB / 512 GB | 14.0 型 | 1.38 kg |  | ○ |
| Lenovo | IdeaPad Vibe Gen 12 15.3 型（Ryzen AI 5） | 83XN001XJP |  |  | 2026 冬 | Ryzen AI 5 330 | 16 GB / 512 GB | 15.3 型 | 1.55 kg |  | ○ |
| Lenovo | IdeaPad Vibe Gen 12 15.3 型（Ryzen AI 7） | 83XL0012JP |  |  | 2026 冬 | Ryzen AI 7 445 | 16 GB / 512 GB | 15.3 型 | 1.55 kg |  | ○ |
| Lenovo | Yoga Slim 7i Gen 11 Aura Edition（Core Ultra 5） | 83QM007WJP |  |  | 2026 夏 | Core Ultra 5 322 | 16 GB / 512 GB | 14.0 型 | 1.14 kg |  | ○ |
| Lenovo | Yoga Slim 7i Gen 11 Aura Edition（Core Ultra 5・Office なし） | 83QM007VJP |  |  | 2026 夏 | Core Ultra 5 322 | 16 GB / 512 GB | 14.0 型 | 1.14 kg |  | ○ |
| Lenovo | Yoga Slim 7i Gen 11 Aura Edition（Core Ultra 7） | 83QM006GJP |  |  | 2026 夏 | Core Ultra 7 355 | 16 GB / 512 GB | 14.0 型 | 1.14 kg |  | ○ |
| Lenovo | Yoga Slim 7i Gen 11 Aura Edition（Core Ultra 7・Office なし） | 83QM0051JP |  |  | 2026 夏 | Core Ultra 7 355 | 16 GB / 512 GB | 14.0 型 | 1.14 kg |  | ○ |
| Lenovo | Yoga 9n 2-in-1 Gen 11 | 83N7002BJP |  |  | 2026 冬 | RTX Spark N1X | 64 GB / 1 TB | 16.0 型 | 1.94 kg | RTX（N1X に内蔵・6144 コア） | ○ |
| Lenovo | IdeaPad Vibe Gen 12 14 型（ヤマダ・Ryzen AI 5 430） | 83XK0058JP | オリジナル（ヤマダデンキ） | 83XK0019JP | 2026 冬 | Ryzen AI 5 430 | 16 GB / 512 GB | 14.0 型 | 1.38 kg |  | ○ |
| Lenovo | IdeaPad Vibe Gen 12 15.3 型（ヤマダ・Ryzen AI 5 430） | 83XL004EJP | オリジナル（ヤマダデンキ） | 83XL0012JP | 2026 冬 | Ryzen AI 5 430 | 16 GB / 512 GB | 15.3 型 | 1.55 kg |  | ○ |
| Lenovo | LOQ 17IRX10（ヨドバシ向け型番） | 83LJ22GWYC | 専用型番（ヨドバシカメラ） | 83JH00EUJP | 2026 冬 | Core i7-14700HX | 32 GB / 1 TB | 17.3 型 | 2.9 kg | GeForce RTX 5070 | — |
| Lenovo | IdeaPad Slim 5 Gen 10 16 型（32 GB・有機 EL） | 83HY0041JP |  |  | 2025 夏 | Ryzen AI 7 350 | 32 GB / 512 GB | 16.0 型 | 1.69 kg |  | ○ |
| Lenovo | IdeaPad Slim 3 Gen 10 16 型（Ryzen 7・1 TB） | 83K8007HJP |  |  | 2025 冬 | Ryzen 7 7735HS | 16 GB / 1 TB | 16.0 型 | 1.68 kg |  | — |
| Lenovo | IdeaPad Slim 3i Gen 10 16 型（Core i7） | 83K20019JP |  |  | 2025 春 | Core i7-13620H | 16 GB / 512 GB | 16.0 型 | 1.68 kg |  | — |
| Lenovo | Lenovo J13（Windows 11 Pro・5 年保証） | 83NV000SJP |  |  | 2025 秋 | Core 5 210H | 16 GB / 512 GB | 13.3 型 | 1.25 kg |  | — |
| Lenovo | Yoga Slim 7i Gen 10 Aura Edition（Core Ultra 5） | 83JX004YJP |  |  | 2025 夏 | Core Ultra 5 226V | 16 GB / 512 GB | 14.0 型 | 1.19 kg |  | ○ |
| Lenovo | IdeaPad Slim 5 Light Gen 10（Ryzen 7） | 83J20053JP |  |  | 2025 冬 | Ryzen 7 7735HS | 16 GB / 512 GB | 13.3 型 | 1.15 kg |  | — |
| Lenovo | IdeaPad Slim 5 Light Gen 10（Ryzen 5） | 83J20054JP |  |  | 2025 冬 | Ryzen 5 7535HS | 16 GB / 512 GB | 13.3 型 | 1.15 kg |  | — |
| Lenovo | Lenovo Chromebook m Gen 10（15.3 型） | 83W70014JP |  |  | 2026 夏 | MediaTek Kompanio 540 | 8 GB / 128 GB | 15.3 型 | 1.56 kg |  | — |
| Lenovo | Lenovo Chromebook m Gen 11（14 型） | 83SX003HJP |  |  | 2026 夏 | MediaTek Kompanio 540 | 8 GB / 128 GB | 14.0 型 | 1.36 kg |  | — |
| Lenovo | Lenovo Chromebook Duet Gen 9（10.95 型・2-in-1） | 83HH000UJP |  |  | 2024 秋 | MediaTek Kompanio 838 | 4 GB / 128 GB | 10.95 型 | 0.51 kg |  | — |
| Lenovo | IdeaPad Slim 3i Gen 11 83RS16C705 | 83RS16C705 |  |  | 2026 夏 | Core（シリーズ3） | ? / ? | 16.0 型 | ? |  | — |
| Lenovo | IdeaPad Slim 3i Gen 11 83RS16C505 | 83RS16C505 |  |  | 2026 夏 | Core（シリーズ3） | ? / ? | 16.0 型 | ? |  | — |
| Lenovo | IdeaPad Slim 3 Gen 8 82XN000GNJ | 82XN000GNJ |  |  | 2023 春 | Ryzen（7020 シリーズ） | ? / ? | 14.0 型 | ? |  | — |
| Lenovo | IdeaPad Slim 3i Gen 11 83UQ003LE6 | 83UQ003LE6 | オリジナル（エディオン） | 83UQ003LJP | 2026 夏 | Core Ultra 5 322 | 16 GB / 512 GB | 14.0 型 | 1.43 kg |  | ○ |
| Lenovo | ThinkPad X1 2-in-1 Gen 11 Aura Edition | 21V9007SJP |  |  | 2026 冬 | Core Ultra 5 325 | 32 GB / 512 GB | 14.0 型 | 1.16 kg |  | ○ |
| Lenovo | Lenovo Chromebook Plus Gen 10（14 型・有機 EL） | 83MY000CJP |  |  | 2025 夏 | MediaTek Kompanio Ultra 910 | 16 GB / 256 GB | 14.0 型 | 1.26 kg |  | — |
| VAIO | VAIO S13（2026 年 11 月） | VJS13795101B |  |  | 2026 秋冬 | Core 5 320 | 16 GB / 512 GB | 13.3 型 | 0.976 kg |  | — |
| VAIO | VAIO F16（2026 年 11 月・Core 5） | VJF16395103L |  |  | 2026 秋冬 | Core 5 320 | 16 GB / 512 GB | 16.0 型 | 1.57 kg |  | — |
| VAIO | VAIO F16（2026 年 11 月・Core 7・32 GB） | VJF16397301L |  |  | 2026 秋冬 | Core 7 350 | 32 GB / 512 GB | 16.0 型 | 1.57 kg |  | — |
| VAIO | VAIO F16（2026 年 11 月・Core 7・16 GB） | VJF16397102L |  |  | 2026 秋冬 | Core 7 350 | 16 GB / 512 GB | 16.0 型 | 1.57 kg |  | — |
| VAIO | VAIO SX14-R（2026 年 5 月） | VJS4R295103B |  |  | 2026 夏 | Core Ultra 5 325 | 16 GB / 512 GB | 14.0 型 | 0.967 kg |  | ○ |
| VAIO | VAIO SX14-R（2026 年 5 月・32 GB） | VJS4R295101B |  |  | 2026 夏 | Core Ultra 5 325 | 32 GB / 512 GB | 14.0 型 | ? |  | ○ |
| VAIO | VAIO T（2026 年 9 月） | VCTNN195103B | オリジナル（ノジマ） | VCTNN18 | 2026 秋冬 | Core Ultra 5 325 | 16 GB / 512 GB | 13.3 型 | 1.262 kg |  | ○ |
| VAIO | VAIO T（2026 年 9 月・32 GB） | VCTNN195101B | オリジナル（ノジマ） | VCTNN18 | 2026 秋冬 | Core Ultra 5 325 | 32 GB / 512 GB | 13.3 型 | 1.262 kg |  | ○ |
| VAIO | VAIO T VCTNN18（直販） | VCTNN18 |  |  | 2026 秋冬 | Core Ultra 5 325 | 16 GB / 512 GB | 13.3 型 | 1.262 kg |  | ○ |
| VAIO | VAIO F14（2025 年 11 月・Core 7） | VJF14297107L |  |  | 2025 秋冬 | Core 7 150U | 16 GB / 512 GB | 14.0 型 | 1.23 kg |  | — |
| VAIO | VAIO SX14（2025 年 11 月・Core 5） | VJS14795106S |  |  | 2025 秋冬 | Core 5 120U | 16 GB / 512 GB | 14.0 型 | 1.046 kg |  | — |
| Dell | Dell 15 DC15250（Core i5） | ND55-GWM3SC |  |  | 2026 夏 | Core i5-1334U | 16 GB / 512 GB | 15.6 型 | 1.62 kg |  | — |
| Dell | Dell 15 DC15250（Core i5・Office なし） | ND55-GWBC |  |  | 2026 夏 | Core i5-1334U | 16 GB / 512 GB | 15.6 型 | 1.62 kg |  | — |
| Dell | Dell 15 DC15250（Core i5、春夏） | ND55-GNM3SC |  |  | 2026 夏 | Core i5-1334U | 16 GB / 512 GB | 15.6 型 | 1.62 kg |  | — |
| Dell | Dell 15 D15260（Core Ultra 5） | ND65-GWM3SC |  |  | 2026 夏 | Core Ultra 5 225H | 16 GB / 512 GB | 15.6 型 | 1.66 kg |  | — |
| Dell | Dell 15 D15260（Core Ultra 5・Office なし） | ND65-GWBC |  |  | 2026 夏 | Core Ultra 5 225H | 16 GB / 512 GB | 15.6 型 | 1.66 kg |  | — |
| Dell | Dell 15 D15260（Core Ultra 7） | ND85-GWM3SC |  |  | 2026 夏 | Core Ultra 7 255H | 16 GB / 512 GB | 15.6 型 | 1.66 kg |  | — |
| Dell | Dell 15 D15260（Core Ultra 7・Office なし） | ND85-GWSC |  |  | 2026 夏 | Core Ultra 7 255H | 16 GB / 512 GB | 15.6 型 | 1.66 kg |  | — |
| Dell | Dell 14S DS14265（Ryzen AI 5） | MCS54T-GWM3C |  |  | 2026 夏 | Ryzen AI 5 430 | 16 GB / 512 GB | 14.0 型 | 1.51 kg |  | ○ |
| Dell | Dell 14S DS14265（Ryzen AI 5・Office なし） | MCS54T-GWC |  |  | 2026 夏 | Ryzen AI 5 430 | 16 GB / 512 GB | 14.0 型 | 1.51 kg |  | ○ |
| Dell | Dell 14S DS14265（Ryzen AI 7） | MCS84T-GWM3C |  |  | 2026 夏 | Ryzen AI 7 445 | 16 GB / 512 GB | 14.0 型 | 1.51 kg |  | ○ |
| Dell | Dell 14S DS14265（Ryzen AI 7・Office なし） | MCS84T-GWC |  |  | 2026 夏 | Ryzen AI 7 445 | 16 GB / 512 GB | 14.0 型 | 1.51 kg |  | ○ |
| Dell | Dell 16S DS16265（Ryzen AI 5） | NCS56T-GWM3C |  |  | 2026 夏 | Ryzen AI 5 430 | 16 GB / 512 GB | 16.0 型 | 1.81 kg |  | ○ |
| Dell | Dell 16S DS16265（Ryzen AI 5・Office なし） | NCS56T-GWC |  |  | 2026 夏 | Ryzen AI 5 430 | 16 GB / 512 GB | 16.0 型 | 1.81 kg |  | ○ |
| Dell | Dell 16S DS16265（Ryzen AI 7） | NCS86T-GWM3C |  |  | 2026 夏 | Ryzen AI 7 445 | 16 GB / 512 GB | 16.0 型 | 1.81 kg |  | ○ |
| Dell | Dell 16S DS16265（Ryzen AI 7・Office なし） | NCS86T-GWC |  |  | 2026 夏 | Ryzen AI 7 445 | 16 GB / 512 GB | 16.0 型 | 1.81 kg |  | ○ |
| Dell | Dell 14S DS14270（Core 5） | MAS54-GW1M3LIC |  |  | 2026 冬 | Core 5 320 | 16 GB / 512 GB | 14.0 型 | 1.15 kg |  | — |
| Dell | Dell 14S DS14270（Core 5・Office なし） | MAS54-GW1LIC |  |  | 2026 冬 | Core 5 320 | 16 GB / 512 GB | 14.0 型 | 1.15 kg |  | — |
| Dell | XPS 14 DA14260 | MCX94T-GWM3C |  |  | 2026 夏 | Core Ultra X7 358H | 32 GB / 512 GB | 14.0 型 | 1.36 kg |  | ○ |
| Dell | Dell 16 Plus 2-in-1 DB06250 | CCL76P-FWM3C |  |  | 2026 夏 | Core Ultra 7 256V | 16 GB / 1 TB | 16.0 型 | 2.03 kg |  | ○ |
| Dell | Dell 15 DC15250 ND55-GNM3SCYD | ND55-GNM3SCYD | オリジナル（ヨドバシカメラ） | ND55-GNM3SC | 2026 春 | Core i5-1334U | 16 GB / 512 GB | 15.6 型 | 1.62 kg |  | — |
| Dell | Dell 16 DC16250 ND46-GNM3SCYD | ND46-GNM3SCYD | オリジナル（ヨドバシカメラ） | ND56-GNM3SC | 2026 春 | Core 5 120U | 8 GB / 512 GB | 16.0 型 | 1.98 kg |  | — |
| Dell | Dell 16 DC16250 ND56-GNM3SCYD | ND56-GNM3SCYD | オリジナル（ヨドバシカメラ） | ND56-GNM3SC | 2026 春 | Core 5 120U | 16 GB / 512 GB | 16.0 型 | 1.98 kg |  | — |
| Dell | Dell 15 D15260 ND65-GNM3SCYD | ND65-GNM3SCYD | 専用型番（ヨドバシカメラ） | ND65-GWM3SC | 2026 夏 | Core Ultra 5 225H | 16 GB / 512 GB | 15.6 型 | 1.66 kg |  | — |
| Dell | Dell 14 Plus DB14255 MCL54-FWM3CYD | MCL54-FWM3CYD | 専用型番（ヨドバシカメラ） | MCL54-FNC | 2026 夏 | Ryzen AI 5 340 | 16 GB / 512 GB | 14.0 型 | 1.52 kg |  | ○ |
| Dell | Dell 16 Plus DB16255 NCL56-FWM3CYD | NCL56-FWM3CYD | 専用型番（ヨドバシカメラ） | NCL56-FNC | 2026 夏 | Ryzen AI 5 340 | 16 GB / 512 GB | 16.0 型 | 1.83 kg |  | ○ |
| Dell | Dell 14 DC14255 MCD44-GNM3SCYD | MCD44-GNM3SCYD | 専用型番（ヨドバシカメラ） | MCD44-FWM3SC | 2026 夏 | Ryzen AI 5 330 | 16 GB / 512 GB | 14.0 型 | 1.56 kg |  | ○ |
| Dell | XPS 13 DX13260 MAX53T-GWM3SCYD | MAX53T-GWM3SCYD | 専用型番（ヨドバシカメラ） | MAX53T-GWM3SC | 2026 夏 | Core 5 320 | 16 GB / 512 GB | 13.4 型 | 1.0 kg |  | — |
| Dell | XPS 13 DX13260 MAX43T-GWM3SCYD | MAX43T-GWM3SCYD | 専用型番（ヨドバシカメラ） | MAX43T-GWM3SC | 2026 夏 | Core 5 320 | 8 GB / 512 GB | 13.4 型 | 1.0 kg |  | — |
| Dell | XPS 13 DX13260 MAX53T-GWM3SE6 | MAX53T-GWM3SE6 | オリジナル（エディオン） | MAX53T-GWM3SC | 2026 夏 | Core 5 320 | 16 GB / 512 GB | 13.4 型 | 1.0 kg |  | — |
| Dell | Dell 15 DC15250 ND55-GWM3SE6 | ND55-GWM3SE6 | オリジナル（エディオン） | ND55-GWM3SC | 2026 秋冬 | Core i5-1334U | 16 GB / 512 GB | 15.6 型 | 1.62 kg |  | — |
| Dell | Dell 15 ND55-GNM3B | ND55-GNM3B | 専用型番（ヤマダデンキ） | ND55-GNM3SC | 2026 夏 | Core i5-1334U | 16 GB / 512 GB | 15.6 型 | ? |  | — |
| Dell | Dell 15 D15260 ND85-GWM3BJ | ND85-GWM3BJ | 専用型番（ジョーシン） | ND85-GWM3SC | 2026 夏 | Core Ultra 7 255H | 16 GB / 512 GB | 15.6 型 | ? |  | — |
| Dell | Dell 14 Plus MCL54-FNC | MCL54-FNC |  |  | 2026 夏 | Ryzen AI 5 340 | 16 GB / 512 GB | 14.0 型 | 1.52 kg |  | ○ |
| Dell | Dell 16 Plus NCL56-FNC | NCL56-FNC |  |  | 2026 夏 | Ryzen AI 5 340 | 16 GB / 512 GB | 16.0 型 | 1.83 kg |  | ○ |
| Dell | Dell 16 DC16250（直販） | ND56-GNM3SC |  |  | 2026 春 | Core 5 120U | 16 GB / 512 GB | 16.0 型 | 1.98 kg |  | — |
| Dell | Dell 16 DC16250（Core 7・32 GB・1 TB） | ND86-FWM3MD |  |  | 2026 春 | Core 7 150U | 32 GB / 1 TB | 16.0 型 | 1.98 kg |  | — |
| Dell | Dell 16 DC16250（Core 5） | ND56-FWM3SD |  |  | 2026 春 | Core 5 120U | 16 GB / 512 GB | 16.0 型 | 1.98 kg |  | — |
| Dell | Dell 14 DC14255 | MCD44-FWM3SC |  |  | 2026 夏 | Ryzen AI 5 330 | 16 GB / 512 GB | 14.0 型 | 1.56 kg |  | ○ |
| Dell | XPS 13 DX13260 MAX53T-GWM3SC | MAX53T-GWM3SC |  |  | 2026 秋冬 | Core 5 320 | 16 GB / 512 GB | 13.4 型 | 1.0 kg |  | — |
| Dell | XPS 13 DX13260（Core 5・16 GB・Office なし） | MAX53T-GWSD |  |  | 2026 秋冬 | Core 5 320 | 16 GB / 512 GB | 13.4 型 | 1.0 kg |  | — |
| Dell | XPS 13 DX13260 MAX53T-GWSCYD | MAX53T-GWSCYD | 専用型番（ヨドバシカメラ） | MAX53T-GWSD | 2026 秋冬 | Core 5 320 | 16 GB / 512 GB | 13.4 型 | 1.0 kg |  | — |
| Dell | XPS 13 DX13260 MAX43T-GWM3SC | MAX43T-GWM3SC |  |  | 2026 秋冬 | Core 5 320 | 8 GB / 512 GB | 13.4 型 | 1.0 kg |  | — |
| Dell | XPS 13 DX13260（Core 5・8 GB・Office なし） | MAX43T-GWSD |  |  | 2026 秋冬 | Core 5 320 | 8 GB / 512 GB | 13.4 型 | 1.0 kg |  | — |
| Dell | XPS 13 DX13260 MAX43T-GWSCYD | MAX43T-GWSCYD | 専用型番（ヨドバシカメラ） | MAX43T-GWSD | 2026 秋冬 | Core 5 320 | 8 GB / 512 GB | 13.4 型 | 1.0 kg |  | — |
| Dell | Alienware 15 DA15265 | NAA65-GNC |  |  | 2026 夏 | Ryzen 7 260 | 16 GB / 512 GB | 15.3 型 | 2.25 kg | GeForce RTX 5050 | — |
| Dell | Alienware 16X Aurora AC16251 | NAA96-GNC |  |  | 2026 夏 | Core Ultra 9 290HX Plus | 32 GB / 1 TB | 16.0 型 | 2.61 kg | GeForce RTX 5070 Ti | — |
| Dell | Alienware 18 Area-51 AA18250 | NAA108-GNC |  |  | 2026 夏 | Core Ultra 9 290HX Plus | 32 GB / 1 TB | 18.0 型 | 4.34 kg | GeForce RTX 5080 | — |
| Dell | Dell 24 オールインワン EC24250 | AD47-GHM3BC |  |  | 2026 春 | Core i5-1334U | 16 GB / 512 GB | 23.8 型 | 5.28 kg |  | — |
| Dell | Dell 15 ND55-GWM3BN | ND55-GWM3BN | 専用型番（ノジマ） | ND55-GWM3SC | 2026 夏 | Core i5-1334U | 16 GB / 512 GB | 15.6 型 | ? |  | — |
| Dell | Dell 14S DS14265（32 GB・1 TB） | MCS94T-GWM3C |  |  | 2026 夏 | Ryzen AI 7 445 | 32 GB / 1 TB | 14.0 型 | 1.51 kg |  | ○ |
| Dell | Dell 14S DS14265（32 GB・1 TB・Office なし） | MCS94T-GWC |  |  | 2026 夏 | Ryzen AI 7 445 | 32 GB / 1 TB | 14.0 型 | 1.51 kg |  | ○ |
| Dell | Dell 16S DS16265（32 GB・1 TB） | NCS96T-GWM3C |  |  | 2026 夏 | Ryzen AI 7 445 | 32 GB / 1 TB | 16.0 型 | 1.81 kg |  | ○ |
| Dell | Dell 16S DS16265（32 GB・1 TB・Office なし） | NCS96T-GWC |  |  | 2026 夏 | Ryzen AI 7 445 | 32 GB / 1 TB | 16.0 型 | 1.81 kg |  | ○ |
| Dell | Dell 16 Plus DB16255（Ryzen AI 5・Office 付き） | NCL56-FNHBC |  |  | 2025 夏 | Ryzen AI 5 340 | 16 GB / 512 GB | 16.0 型 | 1.83 kg |  | ○ |
| Dell | Dell 16 Plus DB16255（Ryzen AI 7・Office 付き） | NCL76-FNHBC |  |  | 2025 夏 | Ryzen AI 7 350 | 32 GB / 1 TB | 16.0 型 | 1.83 kg |  | ○ |
| Dell | Dell 14 Plus 2-in-1 DB04255（Ryzen AI 5・Office 付き） | CCL54P-FNHBC |  |  | 2025 夏 | Ryzen AI 5 340 | 16 GB / 512 GB | 14.0 型 | 1.59 kg |  | ○ |
| Dell | Alienware 15 DA15265（RTX 5060） | NAA75-GND |  |  | 2026 夏 | Ryzen 7 260 | 16 GB / 512 GB | 15.3 型 | 2.25 kg | GeForce RTX 5060 | — |
| Dell | Dell 16 DC16256（Ryzen AI 5） | NCD46-GWM3MD |  |  | 2026 夏 | Ryzen AI 5 330 | 16 GB / 512 GB | 16.0 型 | ? |  | ○ |
| Dell | Dell Pro 14 PC14255 | MCR54-GHHB |  |  | 2026 春 | Ryzen AI 5 PRO 340 | 16 GB / 512 GB | 14.0 型 | 1.37 kg |  | ○ |
| Dell | Dell 15 DC15250（Core i7・1 TB、2025 年） | ND85-FWHBB |  |  | 2025 秋 | Core i7-1355U | 16 GB / 1 TB | 15.6 型 | 1.62 kg |  | — |
| Dell | Dell 15 DC15250（Core i5、2025 年） | ND65-FWHBB |  |  | 2025 秋 | Core i5-1334U | 16 GB / 512 GB | 15.6 型 | 1.62 kg |  | — |
| Dell | Dell 15 DC15250（Core 3・8 GB、2025 年） | ND25-FWHBB |  |  | 2025 秋 | Core 3 100U | 8 GB / 512 GB | 15.6 型 | 1.62 kg |  | — |
| Dell | Dell 15 DC15250（Core i5、2025 年冬） | ND65-GHM3B |  |  | 2025 冬 | Core i5-1334U | 16 GB / 512 GB | 15.6 型 | 1.62 kg |  | — |
| Dell | Dell 15 DC15250（Core 3・8 GB、2025 年冬） | ND25-GHM3B |  |  | 2025 冬 | Core 3 100U | 8 GB / 512 GB | 15.6 型 | 1.62 kg |  | — |
| Dell | Dell 15 ND65-GNYHBB | ND65-GNYHBB |  |  | 2026 夏 | Core i5-1334U | 16 GB / ? | 15.6 型 | 1.62 kg |  | — |
| Dell | Dell 15 D15260（Core Ultra 7・32 GB・1 TB） | ND95-GWM3SC |  |  | 2026 夏 | Core Ultra 7 255H | 32 GB / 1 TB | 15.6 型 | 1.66 kg |  | — |
| Dell | Dell 15 D15260（Core Ultra 7・32 GB・1 TB・Office なし） | ND95-GWSC |  |  | 2026 夏 | Core Ultra 7 255H | 32 GB / 1 TB | 15.6 型 | 1.66 kg |  | — |
| Dell | Dell 15 D15260（Core Ultra 7、2026 年春） | ND85-GNM3SC |  |  | 2026 春 | Core Ultra 7 255H | 16 GB / 512 GB | 15.6 型 | 1.66 kg |  | — |
| Dell | XPS 13 DX13260（Core Ultra 7・32 GB・1 TB） | MCX83T-GW1M3SC |  |  | 2026 秋冬 | Core Ultra 7 355 | 32 GB / 1 TB | 13.4 型 | 1.0 kg |  | ○ |
| Dell | XPS 13 DX13260 MCX83T-GW1M3SCYD | MCX83T-GW1M3SCYD | 専用型番（ヨドバシカメラ） | MCX83T-GW1M3SC | 2026 秋冬 | Core Ultra 7 355 | 32 GB / 1 TB | 13.4 型 | 1.0 kg |  | ○ |
| Dell | XPS 13 DX13260（Core Ultra 7・32 GB・1 TB・Office なし） | MCX83T-GW1SC |  |  | 2026 秋冬 | Core Ultra 7 355 | 32 GB / 1 TB | 13.4 型 | 1.0 kg |  | ○ |
| Dell | XPS 13 DX13260 MCX83T-GW1SCYD | MCX83T-GW1SCYD | 専用型番（ヨドバシカメラ） | MCX83T-GW1SC | 2026 秋冬 | Core Ultra 7 355 | 32 GB / 1 TB | 13.4 型 | 1.0 kg |  | ○ |
| Dell | XPS 13 DX13260（Core Ultra 7・16 GB・512 GB） | MCX73T-GW1M3SC |  |  | 2026 秋冬 | Core Ultra 7 355 | 16 GB / 512 GB | 13.4 型 | 1.0 kg |  | ○ |
| Dell | XPS 13 DX13260 MCX73T-GW1M3SCYD | MCX73T-GW1M3SCYD | 専用型番（ヨドバシカメラ） | MCX73T-GW1M3SC | 2026 秋冬 | Core Ultra 7 355 | 16 GB / 512 GB | 13.4 型 | 1.0 kg |  | ○ |
| Dell | XPS 13 DX13260（Core Ultra 7・16 GB・512 GB・Office なし） | MCX73T-GW1SC |  |  | 2026 秋冬 | Core Ultra 7 355 | 16 GB / 512 GB | 13.4 型 | 1.0 kg |  | ○ |
| Dell | XPS 13 DX13260 MCX73T-GW1SCYD | MCX73T-GW1SCYD | 専用型番（ヨドバシカメラ） | MCX73T-GW1SC | 2026 秋冬 | Core Ultra 7 355 | 16 GB / 512 GB | 13.4 型 | 1.0 kg |  | ○ |
| Dell | Dell 15 D15260 ND95-GWM3SN | ND95-GWM3SN | 専用型番（ノジマ） | ND95-GWM3SC | 2026 夏 | Core Ultra 7 255H | 32 GB / 1 TB | 15.6 型 | 1.66 kg |  | — |
| Dell | Dell 15 D15260 ND85-GWM3SN | ND85-GWM3SN | 専用型番（ノジマ） | ND85-GWM3SC | 2026 夏 | Core Ultra 7 255H | 16 GB / 512 GB | 15.6 型 | 1.66 kg |  | — |
| Dell | Dell 15 D15260 ND85-GNM3SN | ND85-GNM3SN | 専用型番（ノジマ） | ND85-GNM3SC | 2026 春 | Core Ultra 7 255H | 16 GB / 512 GB | 15.6 型 | 1.66 kg |  | — |
| Dell | Dell 15 DC15250 ND85-FWHBBN | ND85-FWHBBN | 専用型番（ノジマ） | ND85-FWHBB | 2025 秋 | Core i7-1355U | 16 GB / 1 TB | 15.6 型 | 1.62 kg |  | — |
| Dell | Dell 15 DC15250 ND65-FWHBBN | ND65-FWHBBN | 専用型番（ノジマ） | ND65-FWHBB | 2025 秋 | Core i5-1334U | 16 GB / 512 GB | 15.6 型 | 1.62 kg |  | — |
| Dell | Dell 15 DC15250 ND25-FWHBBN | ND25-FWHBBN | 専用型番（ノジマ） | ND25-FWHBB | 2025 秋 | Core 3 100U | 8 GB / 512 GB | 15.6 型 | 1.62 kg |  | — |
| Dell | Dell 15 DC15250 ND65-GHM3BN | ND65-GHM3BN | 専用型番（ノジマ） | ND65-GHM3B | 2025 冬 | Core i5-1334U | 16 GB / 512 GB | 15.6 型 | 1.62 kg |  | — |
| Dell | Dell 15 DC15250 ND25-GHM3BN | ND25-GHM3BN | 専用型番（ノジマ） | ND25-GHM3B | 2025 冬 | Core 3 100U | 8 GB / 512 GB | 15.6 型 | 1.62 kg |  | — |
| Dell | XPS 13 DX13260 MCX83T-GW1M3SN | MCX83T-GW1M3SN | 専用型番（ノジマ） | MCX83T-GW1M3SC | 2026 秋冬 | Core Ultra 7 355 | 32 GB / 1 TB | 13.4 型 | 1.0 kg |  | ○ |
| Dell | XPS 13 DX13260 MCX83T-GW1SN | MCX83T-GW1SN | 専用型番（ノジマ） | MCX83T-GW1SC | 2026 秋冬 | Core Ultra 7 355 | 32 GB / 1 TB | 13.4 型 | 1.0 kg |  | ○ |
| Dell | XPS 13 DX13260 MCX73T-GW1M3SN | MCX73T-GW1M3SN | 専用型番（ノジマ） | MCX73T-GW1M3SC | 2026 秋冬 | Core Ultra 7 355 | 16 GB / 512 GB | 13.4 型 | 1.0 kg |  | ○ |
| Dell | XPS 13 DX13260 MCX73T-GW1SN | MCX73T-GW1SN | 専用型番（ノジマ） | MCX73T-GW1SC | 2026 秋冬 | Core Ultra 7 355 | 16 GB / 512 GB | 13.4 型 | 1.0 kg |  | ○ |
| Dell | Dell 14S DS14270 MAS54-GW1M3LIN | MAS54-GW1M3LIN | 専用型番（ノジマ） | MAS54-GW1M3LIC | 2026 冬 | Core 5 320 | 16 GB / 512 GB | 14.0 型 | 1.15 kg |  | — |
| Dell | XPS 13 DX13260 MAX53T-GWSE6 | MAX53T-GWSE6 | オリジナル（エディオン） | MAX53T-GWM3SC | 2026 夏 | Core 5 320 | 16 GB / 512 GB | 13.4 型 | 1.0 kg |  | — |
| Dell | XPS 13 DX13260 MAX43T-GWSE6 | MAX43T-GWSE6 | オリジナル（エディオン） | MAX43T-GWM3SC | 2026 秋冬 | Core 5 320 | 8 GB / 512 GB | 13.4 型 | 1.0 kg |  | — |
| Dell | XPS 16 DA16260 | MCX106T-GWM3C |  |  | 2026 夏 | Core Ultra X9 388H | 64 GB / 1 TB | 16.0 型 | 1.65 kg |  | ○ |
| Dell | XPS 16 Creator Edition DX16263（64 GB） | MCXN16T-GW1C |  |  | 2026 冬 | RTX Spark N1X | 64 GB / 1 TB | 16.0 型 | 2.02 kg | RTX（N1X に内蔵・6144 コア） | ○ |
| Dell | XPS 16 Creator Edition DX16263（128 GB） | MCXN26T-GW1C |  |  | 2026 冬 | RTX Spark N1X | 128 GB / 2 TB | 16.0 型 | 2.02 kg | RTX（N1X に内蔵・6144 コア） | ○ |
| Dell | Dell スリム ECS1250（i3-14100・Office なし） | SD20-GN |  |  | 2026 秋冬 | Core i3-14100 | 8 GB / 512 GB | なし（スリム） | 4.75 kg |  | — |
| Dell | Dell スリム ECS1250（i3-14100） | SD20-GNM3 |  |  | 2026 秋冬 | Core i3-14100 | 8 GB / 512 GB | なし（スリム） | 4.75 kg |  | — |
| Dell | Dell スリム ECS1250（i5-14400・Office なし） | SD40-GN |  |  | 2026 秋冬 | Core i5-14400 | 16 GB / 512 GB | なし（スリム） | 4.75 kg |  | — |
| Dell | Dell スリム ECS1250（i5-14400） | SD40-GNM3 |  |  | 2026 秋冬 | Core i5-14400 | 16 GB / 512 GB | なし（スリム） | 4.75 kg |  | — |
| Dell | Dell スリム ECS1250（Ultra 5 225・Office なし） | SAD50-GN |  |  | 2026 秋冬 | Core Ultra 5 225 | 16 GB / 512 GB | なし（スリム） | 4.75 kg |  | — |
| Dell | Dell スリム ECS1250（Ultra 5 225） | SAD50-GNM3 |  |  | 2026 秋冬 | Core Ultra 5 225 | 16 GB / 512 GB | なし（スリム） | 4.75 kg |  | — |
| Dell | Dell スリム ECS1250（i7-14700・Office なし） | SD60-GN |  |  | 2026 秋冬 | Core i7-14700 | 16 GB / 512 GB | なし（スリム） | 4.75 kg |  | — |
| Dell | Dell スリム ECS1250（i7-14700） | SD60-GNM3 |  |  | 2026 秋冬 | Core i7-14700 | 16 GB / 512 GB | なし（スリム） | 4.75 kg |  | — |
| Dell | Dell スリム ECS1250（Ultra 7 265・Office なし） | SAD70-GN |  |  | 2026 秋冬 | Core Ultra 7 265 | 32 GB / 1 TB | なし（スリム） | 4.75 kg |  | — |
| Dell | Dell スリム ECS1250（Ultra 7 265） | SAD70-GNM3 |  |  | 2026 秋冬 | Core Ultra 7 265 | 32 GB / 1 TB | なし（スリム） | 4.75 kg |  | — |
| Dell | Dell タワー ECT1250（Office なし） | DAD70-GHC |  |  | 2026 春 | Core Ultra 7 265K | 16 GB / 1 TB | なし（タワー） | 6.86 kg | GeForce RTX 5060 | — |
| Dell | Dell タワー ECT1250 | DAD70-GHM3C |  |  | 2026 春 | Core Ultra 7 265K | 16 GB / 1 TB | なし（タワー） | 6.86 kg | GeForce RTX 5060 | — |
| Dell | Dell タワー Plus EBT2250 | DAL80-GHC |  |  | 2026 春 | Core Ultra 7 265K | 32 GB / 1 TB | なし（タワー） | 12.94 kg | GeForce RTX 5060 Ti | — |
| Dell | Alienware Aurora ACT1250（RTX 5070） | DAA8K0-FNC |  |  | 2025 夏 | Core Ultra 7 265KF | 32 GB / 1 TB | なし（タワー） | 15.37 kg | GeForce RTX 5070 | — |
| Dell | Alienware Aurora ACT1250（RTX 5080） | DAA8X0-FNC |  |  | 2025 夏 | Core Ultra 7 265KF | 32 GB / 1 TB | なし（タワー） | 15.37 kg | GeForce RTX 5080 | — |
| Dell | Dell 24 オールインワン EC24260（Ultra 7 355・Office なし） | ACD87-GNWC |  |  | 2026 春 | Core Ultra 7 355 | 16 GB / 512 GB | 23.8 型 | 7.46 kg |  | ○ |
| Dell | Dell 24 オールインワン EC24260（Ultra 7 355） | ACD87-GNWM3C |  |  | 2026 春 | Core Ultra 7 355 | 16 GB / 512 GB | 23.8 型 | 7.46 kg |  | ○ |
| Dell | Dell 27 オールインワン EC27260（Ultra 5 325・Office なし） | ACD59-GNWC |  |  | 2026 春 | Core Ultra 5 325 | 16 GB / 512 GB | 27.0 型 | 9.19 kg |  | ○ |
| Dell | Dell 27 オールインワン EC27260（Ultra 5 325） | ACD59-GNWM3C |  |  | 2026 春 | Core Ultra 5 325 | 16 GB / 512 GB | 27.0 型 | 9.19 kg |  | ○ |
| Dell | Dell 27 オールインワン EC27260（Ultra 7 355・Office なし） | ACD89-GNWCT |  |  | 2026 春 | Core Ultra 7 355 | 16 GB / 1 TB | 27.0 型 | 9.19 kg |  | ○ |
| Dell | Dell 27 オールインワン EC27260（Ultra 7 355） | ACD89-GNWM3DT |  |  | 2026 春 | Core Ultra 7 355 | 16 GB / 1 TB | 27.0 型 | 9.19 kg |  | ○ |
| ASUS | Vivobook 16 M1607GA（Ryzen AI 7） | M1607GA-AI7165BU |  |  | 2026 春 | Ryzen AI 7 445 | 16 GB / 512 GB | 16.0 型 | 1.88 kg |  | ○ |
| ASUS | Vivobook 16 M1607GA（Ryzen AI 7）（Office 付き） | M1607GA-AI7165BUS |  |  | 2026 春 | Ryzen AI 7 445 | 16 GB / 512 GB | 16.0 型 | 1.88 kg |  | ○ |
| ASUS | Vivobook 16 X1607AA（Core Ultra 5） | X1607AA-U5165BUS |  |  | 2026 夏 | Core Ultra 5 325 | 16 GB / 512 GB | 16.0 型 | 1.88 kg |  | ○ |
| ASUS | Vivobook 16 X1607QA（Snapdragon） | X1607QA-PU85W |  |  | 2026 夏 | Snapdragon X X1-26-100 | 8 GB / 256 GB | 16.0 型 | 1.88 kg |  | — |
| ASUS | Vivobook 15 X1504MA（Core 5） | X1504MA-C5165SL |  |  | 2026 秋冬 | Core 5 315 | 16 GB / 512 GB | 15.6 型 | 1.7 kg |  | — |
| ASUS | Vivobook 15 X1504MA（Core 5）（Office 付き） | X1504MA-C5165SLS |  |  | 2026 秋冬 | Core 5 315 | 16 GB / 512 GB | 15.6 型 | 1.7 kg |  | — |
| ASUS | Vivobook S 16 S5608QA | S5608QA-PU162BU |  |  | 2026 秋冬 | Snapdragon X X1-26-101 | 16 GB / 256 GB | 16.0 型 | 1.6 kg |  | ○ |
| ASUS | Vivobook S 16 S5608QA（Office 付き） | S5608QA-PU162BUS |  |  | 2026 秋冬 | Snapdragon X X1-26-101 | 16 GB / 256 GB | 16.0 型 | 1.6 kg |  | ○ |
| ASUS | Vivobook S 14 S5408QA | S5408QA-PU162BU |  |  | 2026 冬 | Snapdragon X X1-26-101 | 16 GB / 256 GB | 14.0 型 | 1.28 kg |  | ○ |
| ASUS | Vivobook S 14 S5408QA（8 GB） | S5408QA-PU82BU |  |  | 2026 冬 | Snapdragon X X1-26-101 | 8 GB / 256 GB | 14.0 型 | 1.28 kg |  | — |
| ASUS | Vivobook S 14 S5408QA（8 GB・Office 付き） | S5408QA-PU82BUS |  |  | 2026 冬 | Snapdragon X X1-26-101 | 8 GB / 256 GB | 14.0 型 | 1.28 kg |  | — |
| ASUS | Vivobook S 14 S5408QA（Office 付き） | S5408QA-PU162BUS |  |  | 2026 冬 | Snapdragon X X1-26-101 | 16 GB / 256 GB | 14.0 型 | 1.28 kg |  | ○ |
| ASUS | Zenbook 14 UM3406GA（Ryzen AI 5） | UM3406GA-TAI5165WS |  |  | 2026 春 | Ryzen AI 5 430 | 16 GB / 512 GB | 14.0 型 | 1.28 kg |  | ○ |
| ASUS | Zenbook 14 UM3406GA（Ryzen AI 7） | UM3406GA-TAI7161WS |  |  | 2026 春 | Ryzen AI 7 445 | 16 GB / 1 TB | 14.0 型 | 1.28 kg |  | ○ |
| ASUS | Zenbook 14 UX3480KA（Ryzen AI 5） | UX3480KA-TAI5165BUS |  |  | 2026 冬 | Ryzen AI 5 330 | 16 GB / 512 GB | 14.0 型 | 1.3 kg |  | ○ |
| ASUS | Zenbook 14 UX3480KA（Ryzen AI 5・256 GB・Office なし） | UX3480KA-TAI5162BU |  |  | 2026 冬 | Ryzen AI 5 330 | 16 GB / 256 GB | 14.0 型 | 1.3 kg |  | ○ |
| ASUS | Zenbook 14 UX3480KA（Ryzen AI 7） | UX3480KA-TAI7165BUS |  |  | 2026 冬 | Ryzen AI 7 345 | 16 GB / 512 GB | 14.0 型 | 1.3 kg |  | ○ |
| ASUS | Zenbook 14 UX3480QA（Snapdragon） | UX3480QA-PU162BU |  |  | 2026 秋冬 | Snapdragon X X1-26-100 | 16 GB / 256 GB | 14.0 型 | 1.1 kg |  | ○ |
| ASUS | Zenbook 14 UX3480QA（Snapdragon）（Office 付き） | UX3480QA-PU162BUS |  |  | 2026 秋冬 | Snapdragon X X1-26-100 | 16 GB / 256 GB | 14.0 型 | 1.1 kg |  | ○ |
| ASUS | Zenbook SORA 16 UX3607QA | UX3607QA-PU16570GRS |  |  | 2026 夏 | Snapdragon X X1-26-100 | 16 GB / 512 GB | 16.0 型 | 1.1 kg |  | ○ |
| ASUS | Zenbook SORA 16 UX3607QA（Office なし） | UX3607QA-PU16570GR |  |  | 2026 夏 | Snapdragon X X1-26-100 | 16 GB / 512 GB | 16.0 型 | 1.1 kg |  | ○ |
| ASUS | Zenbook S14 UX5406AA | UX5406AA-T3U9321WHS |  |  | 2026 春 | Core Ultra 9 386H | 32 GB / 1 TB | 14.0 型 | 1.2 kg |  | ○ |
| ASUS | Zenbook DUO UX8407AA（Core Ultra X9・1 TB） | UX8407AA-X9H321WS |  |  | 2026 春 | Core Ultra X9 388H | 32 GB / 1 TB | 14.0 型 | 1.35 kg |  | ○ |
| ASUS | Zenbook DUO UX8407AA（Core Ultra X7・512 GB） | UX8407AA-X7H325WS |  |  | 2026 夏 | Core Ultra X7 358H | 32 GB / 512 GB | 14.0 型 | 1.35 kg |  | ○ |
| ASUS | TUF Gaming A16 FA608UMI | FA608UMI-R7R5060 |  |  | 2026 春 | Ryzen 7 260 | 16 GB / 512 GB | 16.0 型 | 2.2 kg | GeForce RTX 5060 | — |
| ASUS | Vivobook 16 M1607GA-AI7165WSBUE6 | M1607GA-AI7165WSBUE6 | オリジナル（エディオン） | M1607GA-AI7165BU | 2026 夏 | Ryzen AI 7 445 | 16 GB / 512 GB | 16.0 型 | 1.88 kg |  | ○ |
| ASUS | Vivobook S14 M3407KA-AI5165WSGRE6/EC | M3407KA-AI5165WSGRE6/EC | オリジナル（エディオン） | M3407KA-AI5165GRS | 2026 冬 | Ryzen AI 5 330 | 16 GB / 512 GB | 14.0 型 | 1.4 kg |  | ○ |
| ASUS | Zenbook 14 UX3480KA-TAI5162BUSE6 | UX3480KA-TAI5162BUSE6 | オリジナル（エディオン） | UX3480KA-TAI5165BUS | 2026 冬 | Ryzen AI 5 330 | 16 GB / 256 GB | 14.0 型 | 1.3 kg |  | ○ |
| ASUS | Zenbook 14 UX3480KA-TAI7165BUSE6 | UX3480KA-TAI7165BUSE6 | オリジナル（エディオン） | UX3480KA-TAI7165BUS | 2026 冬 | Ryzen AI 7 345 | 16 GB / 512 GB | 14.0 型 | 1.3 kg |  | ○ |
| ASUS | Vivobook 15 X1504MA-C385WSBUE6 | X1504MA-C385WSBUE6 | オリジナル（エディオン） | X1504MA-C385BUA | 2026 秋冬 | Core 3 304 | 8 GB / 512 GB | 15.6 型 | 1.7 kg |  | — |
| ASUS | Vivobook 15 X1504MA-C5165WSBUE6 | X1504MA-C5165WSBUE6 | オリジナル（エディオン） | X1504MA-C5165SL | 2026 秋冬 | Core 5 315 | 16 GB / 512 GB | 15.6 型 | 1.7 kg |  | — |
| ASUS | Vivobook 15 M1502NAQ-R7165WSBUE6 | M1502NAQ-R7165WSBUE6 | オリジナル（エディオン） | M1502NAQ-R7165SIRAS | 2026 春 | Ryzen 7 170 | 16 GB / 512 GB | 15.6 型 | 1.7 kg |  | — |
| ASUS | Vivobook 16 M1607KA-AI5YAWS | M1607KA-AI5YAWS | 専用型番（ヤマダデンキ） | M1607KA-AI5165WS3 | 2026 春 | Ryzen AI 5 330 | 16 GB / 512 GB | 16.0 型 | ? |  | ○ |
| ASUS | Vivobook Go 15 E1504FA-R385WSBLE6 | E1504FA-R385WSBLE6 | オリジナル（エディオン） | E1504FA-R385SIWS | 2026 夏 | Ryzen 3 7320U | 8 GB / 512 GB | 15.6 型 | 1.63 kg |  | — |
| ASUS | Vivobook Go 15 E1504FA-R5165WSBLE6 | E1504FA-R5165WSBLE6 | オリジナル（エディオン） | E1504FA-R5165SIWS | 2026 春 | Ryzen 5 7520U | 16 GB / 512 GB | 15.6 型 | 1.63 kg |  | — |
| ASUS | Vivobook S 14 M3407KA | M3407KA-AI5165GRS |  |  | 2026 冬 | Ryzen AI 5 330 | 16 GB / 512 GB | 14.0 型 | 1.4 kg |  | ○ |
| ASUS | Vivobook S 14 M3407KA（Office なし） | M3407KA-AI5165GR |  |  | 2026 冬 | Ryzen AI 5 330 | 16 GB / 512 GB | 14.0 型 | 1.4 kg |  | ○ |
| ASUS | Vivobook 16 M1607KA | M1607KA-AI5165WS3 |  |  | 2026 春 | Ryzen AI 5 330 | 16 GB / 512 GB | 16.0 型 | 1.88 kg |  | ○ |
| ASUS | TUF Gaming A15 FA506NCG | FA506NCG-R7R3050T16G |  |  | 2026 夏 | Ryzen 7 8845HS | 16 GB / 512 GB | 15.6 型 | 2.3 kg | GeForce RTX 3050 | — |
| ASUS | TUF Gaming A15 FA506NC | FA506NC-R7165R3050 |  |  | 2026 夏 | Ryzen 7 155 | 16 GB / 512 GB | 15.6 型 | 2.3 kg | GeForce RTX 3050 | — |
| ASUS | TUF Gaming A16 FA608UMI（32 GB） | FA608UMI-R7R5060S |  |  | 2026 夏 | Ryzen 7 260 | 32 GB / 1 TB | 16.0 型 | 2.2 kg | GeForce RTX 5060 | — |
| ASUS | TUF Gaming A14 FA401UH | FA401UH-R7R505016G |  |  | 2026 春 | Ryzen 7 260 | 16 GB / 512 GB | 14.0 型 | 1.46 kg | GeForce RTX 5050 | — |
| ASUS | TUF Gaming A16 FA608UHI | FA608UHI-R7R5050 |  |  | 2026 春 | Ryzen 7 260 | 16 GB / 512 GB | 16.0 型 | 2.2 kg | GeForce RTX 5050 | — |
| ASUS | TUF Gaming A14 FA401GM（16 GB） | FA401GM-AI9R506016G |  |  | 2026 春 | Ryzen AI 9 465 | 16 GB / 512 GB | 14.0 型 | 1.46 kg | GeForce RTX 5060 | ○ |
| ASUS | TUF Gaming A14 FA401GM（32 GB） | FA401GM-AI9R5060 |  |  | 2026 夏 | Ryzen AI 9 465 | 32 GB / 1 TB | 14.0 型 | 1.46 kg | GeForce RTX 5060 | ○ |
| ASUS | TUF Gaming F16 FX608JPR | FX608JPR-I7R5070321T |  |  | 2026 夏 | Core i7-14650HX | 32 GB / 1 TB | 16.0 型 | 2.3 kg | GeForce RTX 5070 | — |
| ASUS | ROG Strix G16 G614FR | G614FR-R9X3D5070TI300 |  |  | 2026 夏 | Ryzen 9 9955HX3D | 32 GB / 1 TB | 16.0 型 | 2.5 kg | GeForce RTX 5070 Ti | — |
| ASUS | ROG Strix SCAR 18 G835LWG | G835LWG-U9R5080 |  |  | 2026 夏 | Core Ultra 9 290HX Plus | 64 GB / 2 TB | 18.0 型 | 3.73 kg | GeForce RTX 5080 | — |
| ASUS | ROG Zephyrus G14 GA403GM | GA403GM-AI9R5060W |  |  | 2026 夏 | Ryzen AI 9 465 | 32 GB / 1 TB | 14.0 型 | 1.5 kg | GeForce RTX 5060 | ○ |
| ASUS | ROG Zephyrus G14 GU405AR | GU405AR-U9R5070TIG |  |  | 2026 夏 | Core Ultra 9 386H | 32 GB / 1 TB | 14.0 型 | 1.58 kg | GeForce RTX 5070 Ti | ○ |
| ASUS | ROG Zephyrus G16 GU606AP | GU606AP-U9R5070G |  |  | 2026 夏 | Core Ultra 9 386H | 32 GB / 1 TB | 16.0 型 | 1.85 kg | GeForce RTX 5070 | ○ |
| ASUS | ROG Zephyrus DUO GX651AX | GX651AX-U9R5090 |  |  | 2026 夏 | Core Ultra 9 386H | 64 GB / 2 TB | 16.0 型 | 2.3 kg | GeForce RTX 5090 | ○ |
| ASUS | ProArt P14 H7407BA | H7407BA-SUNX1281BLP |  |  | 2026 秋冬 | RTX Spark N1X | 128 GB / 1 TB | 14.0 型 | 1.48 kg | RTX（N1X に内蔵・6144 コア） | ○ |
| ASUS | ProArt P14 H7407BA（48 GB） | H7407BA-SUNX481BLP |  |  | 2026 秋冬 | RTX Spark N1X | 48 GB / 1 TB | 14.0 型 | 1.48 kg | RTX（N1X に内蔵・6144 コア） | ○ |
| ASUS | ProArt P16 H7607BA | H7607BA-NX1281BLP |  |  | 2026 秋冬 | RTX Spark N1X | 128 GB / 1 TB | 16.0 型 | 1.77 kg | RTX（N1X に内蔵・6144 コア） | ○ |
| ASUS | ProArt P16 H7607BA（48 GB） | H7607BA-NX481BLP |  |  | 2026 秋冬 | RTX Spark N1X | 48 GB / 1 TB | 16.0 型 | 1.77 kg | RTX（N1X に内蔵・6144 コア） | ○ |
| ASUS | ASUS V600 AiO VM640GA（Office なし） | VM640GA-WPC006W |  |  | 2026 夏 | Ryzen AI 5 430 | 16 GB / 512 GB | 23.8 型 | 5.76 kg |  | ○ |
| ASUS | ASUS V600 AiO VM640GA | VM640GA-WPC006WS |  |  | 2026 夏 | Ryzen AI 5 430 | 16 GB / 512 GB | 23.8 型 | 5.76 kg |  | ○ |
| ASUS | ASUS V600 AiO VM670GA（Office なし） | VM670GA-WPE047W |  |  | 2026 夏 | Ryzen AI 7 445 | 16 GB / 1 TB | 27.0 型 | 7.82 kg |  | ○ |
| ASUS | ASUS V600 AiO VM670GA | VM670GA-WPE005WS |  |  | 2026 夏 | Ryzen AI 7 445 | 16 GB / 1 TB | 27.0 型 | 7.82 kg |  | ○ |
| ASUS | Vivobook Go 14 E1404FA-YR5165W | E1404FA-YR5165W | オリジナル（ヨドバシカメラ） | E1404FA-AR5165SIWS | 2026 春 | Ryzen 5 40 | 16 GB / 512 GB | 14.0 型 | 1.38 kg |  | — |
| ASUS | Vivobook 14 X1404VA-C38D42SLSY | X1404VA-C38D42SLSY | オリジナル（ヨドバシカメラ） | X1404VA-C38D42BU | 2026 冬 | Core 3 100U | 8 GB / 256 GB | 14.0 型 | 1.4 kg |  | — |
| ASUS | Vivobook Go 14 E1404FA-A8512BWS | E1404FA-A8512BWS | 専用型番（ビックカメラ） | E1404FA-AR38512SIWS | 2026 春 | Athlon Silver 10 | 8 GB / 512 GB | 14.0 型 | 1.38 kg |  | — |
| ASUS | Vivobook Go 14 E1404FA-BIC8128NWP | E1404FA-BIC8128NWP | 専用型番（ビックカメラ） | E1404FA-AR38512SIWS | 2026 春 | Athlon Silver 10 | 8 GB / 128 GB | 14.0 型 | 1.38 kg |  | — |
| ASUS | Vivobook Go 15 E1504FA-R5165BWS6 | E1504FA-R5165BWS6 | 専用型番（ビックカメラ） | E1504FA-R5165SIWS | 2026 春 | Ryzen 5 40 | 16 GB / 512 GB | 15.6 型 | 1.63 kg |  | — |
| ASUS | Vivobook Go 15 E1504FA-R3165BWS6 | E1504FA-R3165BWS6 | 専用型番（ビックカメラ） | E1504FA-R385SIWS | 2026 夏 | Ryzen 3 30 | 16 GB / 512 GB | 15.6 型 | 1.63 kg |  | — |
| ASUS | Vivobook 16 M1607KA-AI5165SISB | M1607KA-AI5165SISB | 専用型番（ビックカメラ） | M1607KA-AI5165WS3 | 2026 春 | Ryzen AI 5 330 | 16 GB / 512 GB | 16.0 型 | 1.88 kg |  | ○ |
| ASUS | Vivobook 14 M1405NAQ-R5165YAWS | M1405NAQ-R5165YAWS | 専用型番（ヤマダデンキ） | M1502NAQ-R7165SIRAS | 2026 春 | Ryzen 5 150 | 16 GB / 512 GB | 14.0 型 | ? |  | — |
| ASUS | Vivobook 14 M1405NAQ-R7165YAWS | M1405NAQ-R7165YAWS | 専用型番（ヤマダデンキ） | M1502NAQ-R7165SIRAS | 2026 春 | Ryzen 7 170 | 16 GB / 512 GB | 14.0 型 | ? |  | — |
| ASUS | Vivobook Go 15 E1504FA-R385SIYAWS6 | E1504FA-R385SIYAWS6 | 専用型番（ヤマダデンキ） | E1504FA-R385SIWS | 2026 夏 | Ryzen 3 30 | 8 GB / 512 GB | 15.6 型 | 1.63 kg |  | — |
| ASUS | Zenbook SORA 14 UX3407QA | UX3407QA-PU16548GRS |  |  | 2025 春 | Snapdragon X X1-26-100 | 16 GB / 512 GB | 14.0 型 | 0.899 kg |  | ○ |
| ASUS | Zenbook SORA 14 UX3407QA（Office なし） | UX3407QA-PU16548GR |  |  | 2025 春 | Snapdragon X X1-26-100 | 16 GB / 512 GB | 14.0 型 | 0.899 kg |  | ○ |
| ASUS | Zenbook SORA 16 UX3607OA（X2 Elite Extreme・24 GB） | UX3607OA-GL245BES |  |  | 2026 夏 | Snapdragon X2 Elite Extreme | 24 GB / 512 GB | 16.0 型 | 1.2 kg |  | ○ |
| ASUS | Zenbook SORA 16 UX3607OA（X2 Elite Extreme・24 GB・Office なし） | UX3607OA-GL245BE |  |  | 2026 夏 | Snapdragon X2 Elite Extreme | 24 GB / 512 GB | 16.0 型 | 1.2 kg |  | ○ |
| ASUS | Zenbook SORA 16 UX3607OA（X2 Elite Extreme・48 GB） | UX3607OA-GL481BES |  |  | 2026 春 | Snapdragon X2 Elite Extreme | 48 GB / 1 TB | 16.0 型 | 1.2 kg |  | ○ |
| ASUS | Zenbook SORA 16 UX3607OA（X2 Elite Extreme・48 GB・Office なし） | UX3607OA-GL481BE |  |  | 2026 春 | Snapdragon X2 Elite Extreme | 48 GB / 1 TB | 16.0 型 | 1.2 kg |  | ○ |
| ASUS | Zenbook S16 UM5606GA | UM5606GA-TAI9321WH |  |  | 2026 春 | Ryzen AI 9 465 | 32 GB / 1 TB | 16.0 型 | 1.5 kg |  | ○ |
| ASUS | Vivobook 15 X1504VA（Core 7） | X1504VA-C7165BUS |  |  | 2025 冬 | Core 7 150U | 16 GB / 512 GB | 15.6 型 | 1.7 kg |  | — |
| ASUS | Vivobook 15 X1504VA（Core 7・Office なし） | X1504VA-C7165BU |  |  | 2025 冬 | Core 7 150U | 16 GB / 512 GB | 15.6 型 | 1.7 kg |  | — |
| ASUS | PURWA SE S3407QA | S3407QA-PU161GR |  |  | 2025 秋冬 | Snapdragon X X1-26-100 | 16 GB / 1 TB | 14.0 型 | 1.35 kg |  | ○ |
| ASUS | ROG Flow Z13 GZ302EA | GZ302EA-AI916C |  |  | 2025 春 | Ryzen AI Max+ 395 | 32 GB / 1 TB | 13.4 型 | 1.59 kg |  | ○ |
| ASUS | TUF Gaming F16 FX607VU | FX607VU-C516R512 |  |  | 2026 秋冬 | Core 5 210H | 16 GB / 512 GB | 16.0 型 | 2.2 kg | GeForce RTX 4050 | — |
| ASUS | ASUS Gaming V16 V3607VH | V3607VH-C7165R5050WP |  |  | 2025 夏 | Core 7 240H | 16 GB / 512 GB | 16.0 型 | 1.95 kg | GeForce RTX 5050 | — |
| ASUS | ASUS Chromebook CM15 | CM1505CM4A-8128GY |  |  | 2026 夏 | MediaTek Kompanio 540 | 8 GB / 128 GB | 15.6 型 | 1.56 kg |  | — |
| ASUS | ASUS Chromebook CX14 | CX1405CTA-S60592 |  |  | 2025 秋冬 | Intel N50 | 8 GB / 64 GB | 14.0 型 | 1.38 kg |  | — |
| ASUS | ASUS Chromebook Plus CX34 | CX3402CVA-MW1032 |  |  | 2025 冬 | Core 3 100U | 8 GB / 128 GB | 14.0 型 | 1.43 kg |  | — |
| ASUS | ASUS Chromebook CM32 Detachable（8 GB） | CM3206DM4A-TR0023 |  |  | 2026 夏 | MediaTek Kompanio 540 | 8 GB / 128 GB | 12.1 型 | 1.096 kg |  | — |
| ASUS | ASUS Chromebook CM32 Detachable（4 GB） | CM3206DM4A-TR0052 |  |  | 2026 夏 | MediaTek Kompanio 540 | 4 GB / 64 GB | 12.1 型 | 1.096 kg |  | — |
| ASUS | TUF Gaming TM500（RTX 3050） | TM500MH-R516G1TB3050 |  |  | 2026 夏 | Ryzen 5 220 | 16 GB / 1 TB | なし（タワー） | 5.9 kg | GeForce RTX 3050 | — |
| ASUS | TUF Gaming TM500（RTX 5050） | TM500MH-R516G5125050 |  |  | 2026 夏 | Ryzen 5 220 | 16 GB / 512 GB | なし（タワー） | 5.9 kg | GeForce RTX 5050 | — |
| ASUS | TUF Gaming TM500（RX 9060 XT） | TM500MH-0R7260067W |  |  | 2026 夏 | Ryzen 7 260 | 16 GB / 512 GB | なし（タワー） | 5.9 kg | Radeon RX 9060 XT | — |
| ASUS | TUF Gaming T500（RTX 5060 Ti） | T500MV-07240H259W |  |  | 2026 夏 | Core 7 240H | 16 GB / 512 GB | なし（タワー） | 5.9 kg | GeForce RTX 5060 Ti | — |
| ASUS | TUF Gaming T700 Mini（RTX 5060 Ti） | T700MF-05225F086W |  |  | 2026 夏 | Core Ultra 5 225F | 16 GB / 1 TB | なし（タワー） | 5.9 kg | GeForce RTX 5060 Ti | — |
| ASUS | TUF Gaming T700 Mini（RTX 5060） | T700MF-05225F089W |  |  | 2026 夏 | Core Ultra 5 225F | 16 GB / 1 TB | なし（タワー） | 5.9 kg | GeForce RTX 5060 | — |
| ASUS | TUF Gaming TM700（RTX 5060 Ti） | TM700TZ-R8400F035W |  |  | 2026 夏 | Ryzen 5 8400F | 32 GB / 1 TB | なし（タワー） | 16 kg | GeForce RTX 5060 Ti（8 GB） | — |
| ASUS | ROG G700（RX 9070 XT） | GM700TZ-R9800X427W |  |  | 2026 夏 | Ryzen 7 9800X3D | 32 GB / 2 TB | なし（タワー） | 16.65 kg | Radeon RX 9070 XT | — |
| ASUS | ProArt GR1X（1 TB） | GR1X-VG0042AN |  |  | 2026 冬 | RTX Spark N1X | 64 GB / 1 TB | なし（小型） | 1.48 kg | NVIDIA RTX Spark（CPU と一体） | ? |
| ASUS | ProArt GR1X（2 TB） | GR1X-VG0043AN |  |  | 2026 冬 | RTX Spark N1X | 64 GB / 2 TB | なし（小型） | 1.48 kg | NVIDIA RTX Spark（CPU と一体） | ? |
| HP | HP OmniBook 3 14 G1（Core 5） | DQ7M1PA-AAAB |  |  | 2026 冬 | Core 5 320 | 16 GB / 512 GB | 14.0 型 | 1.4 kg |  | — |
| HP | HP OmniBook 3 14 G1（Core 7） | DQ8X4PA-AAAB |  |  | 2026 冬 | Core 7 350 | 16 GB / 512 GB | 14.0 型 | 1.4 kg |  | — |
| HP | HP OmniBook 3 14 G1（Core Ultra 5） | D80NNPA-AAAD |  |  | 2026 冬 | Core Ultra 5 322 | 16 GB / 512 GB | 14.0 型 | 1.4 kg |  | ○ |
| HP | HP OmniBook 3 16 G1（Core 5） | DF7P1PA-AAAB |  |  | 2026 冬 | Core 5 315 | 16 GB / 512 GB | 16.0 型 | 1.64 kg |  | — |
| HP | HP OmniBook 3 16 G1（Core 7） | DF7P3PA-AAAB |  |  | 2026 冬 | Core 7 350 | 16 GB / 512 GB | 16.0 型 | 1.64 kg |  | — |
| HP | HP OmniBook 3 16 G1（Core Ultra 5） | D80S1PA-AAAD |  |  | 2026 冬 | Core Ultra 5 322 | 16 GB / 512 GB | 16.0 型 | 1.64 kg |  | ○ |
| HP | HP OmniBook 5 16 G1 | BF8P4PA-AAAV |  |  | 2026 春 | Ryzen 7 8840U | 16 GB / 512 GB | 16.0 型 | 1.79 kg |  | — |
| HP | HP OmniBook X 14 G1 | D9VP1PA-AAAB |  |  | 2026 夏 | Core Ultra 5 325 | 16 GB / 1 TB | 14.0 型 | 1.3 kg |  | ○ |
| HP | HP OmniBook X 14 G1（Office なし） | D9VP1PA-AAAA |  |  | 2026 夏 | Core Ultra 5 325 | 16 GB / 1 TB | 14.0 型 | 1.3 kg |  | ○ |
| HP | HyperX OMEN 15 G1 | D5DM6PA-AACB |  |  | 2026 秋冬 | Core i7-14650HX | 24 GB / 1 TB | 15.3 型 | 2.21 kg | GeForce RTX 5060 | — |
| HP | HP OmniBook 3 14 G1（Core Ultra 5 225U） | DD1V1PA-AAAB |  |  | 2026 夏 | Core Ultra 5 225U | 16 GB / 512 GB | 14.0 型 | 1.4 kg |  | — |
| HP | HP OmniBook 7 Aero 13-bg | BF8H3PA-AALV |  |  | 2026 冬 | Ryzen AI 5 340 | 16 GB / 512 GB | 13.3 型 | 0.97 kg |  | ○ |
| HP | HP OmniBook X Flip 14-fk | B9EE2PA-AAAA |  |  | 2026 冬 | Ryzen AI 5 340 | 16 GB / 512 GB | 14.0 型 | ? |  | ○ |
| Apple | MacBook Neo（256 GB） | MHFA4J/A |  |  | 2026 春 | Apple A18 Pro | 8 GB / 256 GB | 13.0 型 | 1.23 kg |  | — |
| Apple | MacBook Neo（512 GB） | MHFE4J/A |  |  | 2026 春 | Apple A18 Pro | 8 GB / 512 GB | 13.0 型 | 1.23 kg |  | — |
| Apple | MacBook Air 13 インチ M5（512 GB） | MDH74J/A |  |  | 2026 春 | Apple M5 | 16 GB / 512 GB | 13.6 型 | 1.23 kg |  | — |
| Apple | MacBook Air 13 インチ M5（1 TB） | MDH84J/A |  |  | 2026 春 | Apple M5 | 16 GB / 1 TB | 13.6 型 | 1.23 kg |  | — |
| Apple | MacBook Air 13 インチ M5（24 GB・1 TB） | MDHG4J/A |  |  | 2026 春 | Apple M5 | 24 GB / 1 TB | 13.6 型 | 1.23 kg |  | — |
| Apple | MacBook Air 15 インチ M5（512 GB） | MDV94J/A |  |  | 2026 春 | Apple M5 | 16 GB / 512 GB | 15.3 型 | 1.51 kg |  | — |
| Apple | MacBook Air 15 インチ M5（1 TB） | MDVA4J/A |  |  | 2026 春 | Apple M5 | 16 GB / 1 TB | 15.3 型 | 1.51 kg |  | — |
| Apple | MacBook Air 15 インチ M5（24 GB・1 TB） | MDVU4J/A |  |  | 2026 春 | Apple M5 | 24 GB / 1 TB | 15.3 型 | 1.51 kg |  | — |
| Apple | MacBook Pro 14 インチ M6（16 GB） | MHWT4J/A |  |  | 2026 冬 | Apple M6 | 16 GB / 1 TB | 14.2 型 | 1.55 kg |  | — |
| Apple | MacBook Pro 14 インチ M6（24 GB） | MHWU4J/A |  |  | 2026 冬 | Apple M6 | 24 GB / 1 TB | 14.2 型 | 1.55 kg |  | — |
| Apple | MacBook Pro 14 インチ M6（32 GB） | MHWV4J/A |  |  | 2026 冬 | Apple M6 | 32 GB / 1 TB | 14.2 型 | 1.55 kg |  | — |
| Apple | MacBook Pro 14 インチ M5 Pro（24 GB） | MJ2G4J/A |  |  | 2026 冬 | Apple M5 Pro | 24 GB / 1 TB | 14.2 型 | 1.38 kg |  | — |
| Apple | MacBook Pro 14 インチ M5 Pro（2026 年 3 月・2 TB・18 コア） | MGDP4J/A |  |  | 2026 春 | Apple M5 Pro | 24 GB / 2 TB | 14.2 型 | ? |  | — |
| Apple | MacBook Pro 14 インチ M5 Pro（2026 年 3 月・2 TB・15 コア） | MJLV4J/A |  |  | 2026 春 | Apple M5 Pro | 24 GB / 2 TB | 14.2 型 | ? |  | — |
| Apple | MacBook Pro 14 インチ M5 Pro（2026 年 3 月・1 TB） | MGDN4J/A |  |  | 2026 春 | Apple M5 Pro | 24 GB / 1 TB | 14.2 型 | ? |  | — |
| Apple | MacBook Pro 14 インチ M5 Pro（48 GB） | MMF64J/A |  |  | 2026 冬 | Apple M5 Pro | 48 GB / 1 TB | 14.2 型 | 1.38 kg |  | — |
| Apple | MacBook Pro 14 インチ M5 Max | MJ2J4J/A |  |  | 2026 冬 | Apple M5 Max | 36 GB / 2 TB | 14.2 型 | 1.4 kg |  | — |
| Apple | MacBook Pro 14 インチ M5 Max（2026 年 3 月） | MGDQ4J/A |  |  | 2026 春 | Apple M5 Max | 36 GB / 2 TB | 14.2 型 | ? |  | — |
| Apple | MacBook Pro 16 インチ M5 Pro（24 GB） | MJ2W4J/A |  |  | 2026 冬 | Apple M5 Pro | 24 GB / 1 TB | 16.2 型 | 1.82 kg |  | — |
| Apple | MacBook Pro 16 インチ M5 Pro（2026 年 3 月） | MGE44J/A |  |  | 2026 春 | Apple M5 Pro | 24 GB / 1 TB | 16.2 型 | ? |  | — |
| Apple | MacBook Pro 16 インチ M5 Pro（48 GB） | MMF94J/A |  |  | 2026 冬 | Apple M5 Pro | 48 GB / 1 TB | 16.2 型 | 1.82 kg |  | — |
| Apple | MacBook Pro 16 インチ M5 Max | MJ2X4J/A |  |  | 2026 冬 | Apple M5 Max | 36 GB / 2 TB | 16.2 型 | 1.84 kg |  | — |
| Apple | MacBook Pro 16 インチ M5 Max（2026 年 3 月） | MGE74J/A |  |  | 2026 春 | Apple M5 Max | 36 GB / 2 TB | 16.2 型 | ? |  | — |
| Apple | MacBook Pro 16 インチ M5 Max（48 GB・40 コア GPU） | MJ2Y4J/A |  |  | 2026 冬 | Apple M5 Max | 48 GB / 2 TB | 16.2 型 | 1.84 kg |  | — |
| Apple | iMac 24 インチ M6（10 コア） | MH064J/A |  |  | 2026 冬 | Apple M6 | 16 GB / 256 GB | 23.5 型 | 4.42 kg |  | — |
| Apple | iMac 24 インチ M6（12 コア・256 GB） | MH1D4J/A |  |  | 2026 冬 | Apple M6 | 16 GB / 256 GB | 23.5 型 | 4.44 kg |  | — |
| Apple | iMac 24 インチ M6（12 コア・512 GB） | MH1F4J/A |  |  | 2026 冬 | Apple M6 | 16 GB / 512 GB | 23.5 型 | 4.44 kg |  | — |
| Apple | iMac 24 インチ M6（24 GB） | MH1N4J/A |  |  | 2026 冬 | Apple M6 | 24 GB / 512 GB | 23.5 型 | 4.44 kg |  | — |
| Apple | Mac mini M6（16 GB・256 GB） | MHQK4J/A |  |  | 2026 秋冬 | Apple M6 | 16 GB / 256 GB | なし（小型） | 0.67 kg |  | — |
| Apple | Mac mini M6（16 GB・512 GB） | MHQL4J/A |  |  | 2026 秋冬 | Apple M6 | 16 GB / 512 GB | なし（小型） | 0.67 kg |  | — |
| Apple | Mac mini M6（24 GB・512 GB） | MHQM4J/A |  |  | 2026 秋冬 | Apple M6 | 24 GB / 512 GB | なし（小型） | 0.67 kg |  | — |
| Apple | Mac mini M5 Pro（24 GB・512 GB） | MHQN4J/A |  |  | 2026 秋冬 | Apple M5 Pro | 24 GB / 512 GB | なし（小型） | 0.73 kg |  | — |
| Apple | Mac mini M4（16 GB・256 GB・2024） | MU9D3J/A |  |  | 2024 冬 | Apple M4 | 16 GB / 256 GB | なし（小型） | 0.67 kg |  | — |
| Apple | Mac mini M4（16 GB・512 GB・2024） | MU9E3J/A |  |  | 2024 冬 | Apple M4 | 16 GB / 512 GB | なし（小型） | 0.67 kg |  | — |
| Apple | Mac mini M4（24 GB・512 GB・2024） | MCYT4J/A |  |  | 2024 冬 | Apple M4 | 24 GB / 512 GB | なし（小型） | 0.67 kg |  | — |
| Apple | Mac mini M4 Pro（24 GB・512 GB・2024） | MCX44J/A |  |  | 2024 冬 | Apple M4 Pro | 24 GB / 512 GB | なし（小型） | 0.73 kg |  | — |
| Apple | Mac Studio M5 Max | MHL64J/A |  |  | 2026 秋冬 | Apple M5 Max | 36 GB / 512 GB | なし（小型） | 2.7 kg |  | — |
| Apple | Mac Studio M5 Ultra | MHL74J/A |  |  | 2026 秋冬 | Apple M5 Ultra | 96 GB / 1 TB | なし（小型） | 3.6 kg |  | — |
| Microsoft | Surface Laptop 13 型（8 GB） | EP2-82092 |  |  | 2026 夏 | Snapdragon X Plus | 8 GB / 256 GB | 13.0 型 | 1.22 kg |  | — |
| Microsoft | Surface Laptop 13 型（16 GB） | EP2-36993 |  |  | 2025 夏 | Snapdragon X Plus | 16 GB / 256 GB | 13.0 型 | 1.22 kg |  | ○ |
| Microsoft | Surface Laptop 13 型（12 GB） | EP2-82093 |  |  | 2026 秋冬 | Snapdragon X Plus | 12 GB / 256 GB | 13.0 型 | 1.22 kg |  | — |
| Microsoft | Surface Laptop 13 インチ 第 2 世代（24 GB・512 GB） | EP2-77839 |  |  | 2026 秋冬 | Snapdragon X2 Plus | 24 GB / 512 GB | 13.0 型 | 1.23 kg |  | ○ |
| Microsoft | Surface Laptop 13 インチ 第 2 世代（512 GB） | EP2-77803 |  |  | 2026 秋冬 | Snapdragon X2 Plus | 16 GB / 512 GB | 13.0 型 | 1.23 kg |  | ○ |
| Microsoft | Surface Laptop 13 インチ 第 2 世代（256 GB） | EP2-77791 |  |  | 2026 秋冬 | Snapdragon X2 Plus | 16 GB / 256 GB | 13.0 型 | 1.23 kg |  | ○ |
| Microsoft | Surface Laptop 第 8 世代 13.8 型（X2 Plus・512 GB） | EP2-59027 |  |  | 2026 夏 | Snapdragon X2 Plus | 16 GB / 512 GB | 13.8 型 | 1.36 kg |  | ○ |
| Microsoft | Surface Laptop 第 7 世代 13.8 型（X Plus） | EP2-18282 |  |  | 2024 冬 | Snapdragon X Plus | 16 GB / 512 GB | 13.8 型 | 1.34 kg |  | ○ |
| Microsoft | Surface Laptop 第 8 世代 13.8 型（X2 Elite・32 GB・1 TB） | EP2-59608 |  |  | 2026 夏 | Snapdragon X2 Elite | 32 GB / 1 TB | 13.8 型 | 1.36 kg |  | ○ |
| Microsoft | Surface Laptop 第 8 世代 13.8 型（X2 Elite・1 TB） | EP2-59278 |  |  | 2026 夏 | Snapdragon X2 Elite | 16 GB / 1 TB | 13.8 型 | 1.36 kg |  | ○ |
| Microsoft | Surface Laptop 第 8 世代 13.8 型（X2 Elite・512 GB） | EP2-59481 |  |  | 2026 夏 | Snapdragon X2 Elite | 16 GB / 512 GB | 13.8 型 | 1.36 kg |  | ○ |
| Microsoft | Surface Laptop 第 8 世代 13.8 型（X2 Plus・24 GB） | EP2-60083 |  |  | 2026 夏 | Snapdragon X2 Plus | 24 GB / 512 GB | 13.8 型 | 1.36 kg |  | ○ |
| Microsoft | Surface Laptop 第 8 世代 13.8 型（X2 Plus・256 GB） | EP2-68055 |  |  | 2026 夏 | Snapdragon X2 Plus | 16 GB / 256 GB | 13.8 型 | 1.36 kg |  | ○ |
| Microsoft | Surface Laptop 第 8 世代 15 型 | EP2-60874 |  |  | 2026 夏 | Snapdragon X2 Plus | 16 GB / 512 GB | 15.0 型 | 1.66 kg |  | ○ |
| Microsoft | Surface Laptop 第 8 世代 15 型（X2 Elite・32 GB・1 TB） | EP2-60266 |  |  | 2026 夏 | Snapdragon X2 Elite | 32 GB / 1 TB | 15.0 型 | 1.66 kg |  | ○ |
| Microsoft | Surface Laptop 第 8 世代 15 型（X2 Elite・1 TB） | EP2-60121 |  |  | 2026 夏 | Snapdragon X2 Elite | 16 GB / 1 TB | 15.0 型 | 1.66 kg |  | ○ |
| Microsoft | Surface Laptop 第 8 世代 15 型（X2 Elite・24 GB） | EP2-60903 |  |  | 2026 夏 | Snapdragon X2 Elite | 24 GB / 512 GB | 15.0 型 | 1.66 kg |  | ○ |
| Microsoft | Surface Laptop 第 8 世代 15 型（X2 Elite・512 GB） | EP2-60193 |  |  | 2026 夏 | Snapdragon X2 Elite | 16 GB / 512 GB | 15.0 型 | 1.66 kg |  | ○ |
| Microsoft | Surface Laptop Ultra（24 GB） | EP2-58086 |  |  | 2026 秋冬 | RTX Spark N1X | 24 GB / 512 GB | 15.0 型 | 2.0 kg | RTX（N1X に内蔵・5120 コア） | ○ |
| Microsoft | Surface Laptop Ultra（32 GB・18 コア） | EP2-58026 |  |  | 2026 秋冬 | RTX Spark N1X | 32 GB / 1 TB | 15.0 型 | 2.0 kg | RTX（N1X に内蔵・5120 コア） | ○ |
| Microsoft | Surface Laptop Ultra（48 GB・20 コア） | EP2-80729 |  |  | 2026 秋冬 | RTX Spark N1X | 48 GB / 1 TB | 15.0 型 | 2.0 kg | RTX（N1X に内蔵・6144 コア） | ○ |
| Microsoft | Surface Laptop Ultra（32 GB・20 コア・英字キーボード） | EP2-80721 |  |  | 2026 秋冬 | RTX Spark N1X | 32 GB / 1 TB | 15.0 型 | 2.0 kg | RTX（N1X に内蔵・6144 コア） | ○ |
| Microsoft | Surface Laptop Ultra（32 GB・20 コア） | EP2-58050 |  |  | 2026 秋冬 | RTX Spark N1X | 32 GB / 1 TB | 15.0 型 | 2.0 kg | RTX（N1X に内蔵・6144 コア） | ○ |
| Microsoft | Surface Pro 12 型（8 GB） | EP2-81991 |  |  | 2026 夏 | Snapdragon X Plus | 8 GB / 256 GB | 12.0 型 | 0.686 kg |  | — |
| Microsoft | Surface Pro 12 インチ 第 2 世代（256 GB） | EP2-83415 |  |  | 2026 秋冬 | Snapdragon X2 Plus | 16 GB / 256 GB | 12.0 型 | 0.686 kg |  | ○ |
| Microsoft | Surface Pro 12 インチ 第 2 世代（512 GB） | EP2-74791 |  |  | 2026 秋冬 | Snapdragon X2 Plus | 16 GB / 512 GB | 12.0 型 | 0.686 kg |  | ○ |
| Microsoft | Surface Pro 第 12 世代 13 型（256 GB） | EP2-71937 |  |  | 2026 夏 | Snapdragon X2 Plus | 16 GB / 256 GB | 13.0 型 | 0.895 kg |  | ○ |
| Microsoft | Surface Pro 第 12 世代 13 型（512 GB） | EP2-73304 |  |  | 2026 夏 | Snapdragon X2 Plus | 16 GB / 512 GB | 13.0 型 | 0.895 kg |  | ○ |
| Microsoft | Surface Pro 第 12 世代 13 型（X2 Elite） | EP2-65227 |  |  | 2026 夏 | Snapdragon X2 Elite | 32 GB / 1 TB | 13.0 型 | 0.895 kg |  | ○ |
| MSI | Cyborg 15 Black Edition A13V | Cyborg-15-Black-Edition-A13VEO-5799JP |  |  | 2026 夏 | Core i7-13620H | 16 GB / 512 GB | 15.6 型 | 1.98 kg | GeForce RTX 4050 | — |
| MSI | Cyborg 15 C13W（16 GB） | Cyborg-15-C13WFO-5899JP |  |  | 2026 秋冬 | Core i7-13620H | 16 GB / 512 GB | 15.6 型 | 1.98 kg | GeForce RTX 5060 | — |
| MSI | Cyborg 15 C13W（32 GB） | Cyborg-15-C13WFO-5999JP |  |  | 2026 冬 | Core i7-13620H | 32 GB / 512 GB | 15.6 型 | 1.98 kg | GeForce RTX 5060 | — |
| MSI | Cyborg 15 B13W | Cyborg-15-B13WFKG-5066JP |  |  | 2026 春 | Core i7-13620H | 16 GB / 1 TB | 15.6 型 | 2.2 kg | GeForce RTX 5060 | — |
| MSI | Cyborg 17 B13W | Cyborg-17-B13WGKG-2759JP |  |  | 2026 秋冬 | Core i7-13620H | 16 GB / 1 TB | 17.3 型 | 2.6 kg | GeForce RTX 5070 | — |
| MSI | Crosshair A16 HX E8W | Crosshair-A16-HX-E8WFK-2719JP |  |  | 2026 夏 | Ryzen 7 8840HX | 32 GB / 1 TB | 16.0 型 | 2.3 kg | GeForce RTX 5060 | — |
| MSI | Crosshair A16 HX MLG Edition E8W | Crosshair-A16-HX-MLG-Edition-E8WGK-2800JP |  |  | 2026 秋冬 | Ryzen 9 8940HX | 32 GB / 1 TB | 16.0 型 | 2.3 kg | GeForce RTX 5070 | — |
| MSI | Crosshair A16 HX MLG Edition E8W（RTX 5060） | Crosshair-A16-HX-MLG-Edition-E8WFK-2900JP |  |  | 2026 秋冬 | Ryzen 9 8940HX | 32 GB / 1 TB | 16.0 型 | 2.3 kg | GeForce RTX 5060 | — |
| MSI | Crosshair 18 HX AI A2XW | Crosshair-18-HX-AI-A2XWGXKG-2680JP |  |  | 2026 夏 | Core Ultra 9 275HX | 32 GB / 1 TB | 18.0 型 | 3.1 kg | GeForce RTX 5070 | — |
| MSI | Raider 16 HX B2W（Core Ultra 7） | Raider-16-HX-B2WGX-2669JP |  |  | 2026 夏 | Core Ultra 7 251HX | 32 GB / 1 TB | 16.0 型 | 2.3 kg | GeForce RTX 5070 | — |
| MSI | Raider 16 HX B2W（Core Ultra 9） | Raider-16-HX-B2WH-2689JP |  |  | 2026 秋冬 | Core Ultra 9 275HX | 32 GB / 1 TB | 16.0 型 | 2.45 kg | GeForce RTX 5070 Ti | — |
| MSI | Stealth 16 AI+ B3W（RTX 5060） | Stealth-16-AI+B3WF-2679JP |  |  | 2026 夏 | Core Ultra 9 386H | 32 GB / 1 TB | 16.0 型 | 1.99 kg | GeForce RTX 5060 | ○ |
| MSI | Stealth 16 AI+ B3W（RTX 5070 Ti） | Stealth-16-AI+B3WH-2670JP |  |  | 2026 夏 | Core Ultra 9 386H | 32 GB / 1 TB | 16.0 型 | 1.99 kg | GeForce RTX 5070 Ti | ○ |
| MSI | Modern 14S G3M | Modern-14S-G3MG-2655JP |  |  | 2026 夏 | Core 7 350 | 16 GB / 512 GB | 14.0 型 | 1.4 kg |  | — |
| MSI | Modern 16S G3M | Modern-16S-G3MG-2645JP |  |  | 2026 夏 | Core 7 350 | 16 GB / 512 GB | 16.0 型 | 1.7 kg |  | — |
| MSI | Modern 16S AI+ G3M | Modern-16S-AI+G3MG-2649JP |  |  | 2026 夏 | Core Ultra 7 355 | 16 GB / 1 TB | 16.0 型 | 1.75 kg |  | ○ |
| MSI | Cyborg 15 C13W（エディオン） | Cyborg-15-C13WEO-0355JPNN | オリジナル（エディオン） | Cyborg-15-C13WFO-5899JP | 2026 夏 | Core i5-13420H | 16 GB / 512 GB | 15.6 型 | 1.98 kg | GeForce RTX 5050 | — |
| MSI | Cyborg 15 B2RW（エディオン） | Cyborg-15-B2RWFKG-0335JP | オリジナル（エディオン） | Cyborg-15-B13WFKG-5066JP | 2025 夏 | Core 7 240H | 32 GB / 512 GB | 15.6 型 | 1.95 kg | GeForce RTX 5060 | — |
| MSI | Crosshair 16 Max HX E2W | Crosshair-16-Max-HX-E2WGK-2740JP |  |  | 2026 秋冬 | Core Ultra 9 290HX Plus | 32 GB / 1 TB | 16.0 型 | 2.3 kg | GeForce RTX 5070 | — |
| MSI | Prestige 14 Flip AI+（ゴッホの絵の特別版） | Prestige-14-Flip-AI+Starry-Night-Over-the-Rhone-2710JP |  |  | 2026 秋 | Core Ultra X9 378H | 32 GB / 1 TB | 14.0 型 | 1.37 kg |  | ○ |
| MSI | Prestige N16 Flip AI+ C1XM（64 GB） | PRESTIGEN16C1XMT3200JP |  |  | 2026 秋冬 | RTX Spark N1X | 64 GB / 2 TB | 16.0 型 | 1.9 kg | RTX（N1X に内蔵・6144 コア） | ○ |
| MSI | Prestige N16 Flip AI+ C1XM（128 GB） | PRESTIGEN16C1XMT3100JP |  |  | 2026 秋冬 | RTX Spark N1X | 128 GB / 2 TB | 16.0 型 | 1.9 kg | RTX（N1X に内蔵・6144 コア） | ○ |
| MSI | Modern 15 F1M | Modern-15-F1MXG-5609JP |  |  | 2026 春 | Core 7 150U | 16 GB / 512 GB | 15.6 型 | ? |  | — |
| MSI | MAG Infinite E1 14NVP7-271JP | MAG Infinite E1 14NVP7-271JP |  |  | 2026 春 | Core i7-14700F | 16 GB / 1 TB | なし（タワー） | 7.6 kg | GeForce RTX 5070 | — |
| MSI | MAG Infinite E1 14NVM7-282JP | MAG Infinite E1 14NVM7-282JP |  |  | 2026 春 | Core i7-14700F | 16 GB / 512 GB | なし（タワー） | ? | GeForce RTX 5060 Ti（8 GB） | — |
| MSI | MAG Infinite E1 14NVL5-281JP | MAG Infinite E1 14NVL5-281JP |  |  | 2026 春 | Core i5-14400F | 16 GB / 512 GB | なし（タワー） | ? | GeForce RTX 5060 | — |
| MSI | MAG Infinite E1 14NTA5-283JP | MAG Infinite E1 14NTA5-283JP |  |  | 2026 春 | Core i5-14400F | 16 GB / 512 GB | なし（タワー） | ? | GeForce RTX 3050（6 GB） | — |
| MSI | MPG Infinite X3 AI 2NVR7-091JP | MPG Infinite X3 AI 2NVR7-091JP |  |  | 2025 夏 | Core Ultra 7 265K | 32 GB / 1 TB | なし（タワー） | 13.88 kg | GeForce RTX 5070 Ti | — |
| MSI | MEG Vision X AI 2NVV7-281JP | MEG Vision X AI 2NVV7-281JP |  |  | 2026 春 | Core Ultra 7 265K | 64 GB / 1 TB | なし（タワー） | 18.3 kg | GeForce RTX 5080 | — |
| MSI | MEG Vision X AI 2NVR7-282JP | MEG Vision X AI 2NVR7-282JP |  |  | 2026 春 | Core Ultra 7 265K | 64 GB / 1 TB | なし（タワー） | 18.3 kg | GeForce RTX 5070 Ti | — |
| MSI | Cubi 5 1MA-656JP | Cubi 5 1MA-656JP |  |  | 2026 夏 | Core 5 120U | 16 GB / 512 GB | なし（小型） | 0.6 kg |  | — |
| MSI | Cubi NUC AI+ 3MG-026JP（16 GB） | Cubi NUC AI+ 3MG-026JP |  |  | 2026 夏 | Core Ultra 5 322 | 16 GB / 512 GB | なし（小型） | 0.5 kg |  | ? |
| MSI | Cubi NUC AI+ 3MG-033JP（32 GB） | Cubi NUC AI+ 3MG-033JP |  |  | 2026 秋冬 | Core Ultra 5 322 | 32 GB / 512 GB | なし（小型） | 0.5 kg |  | ○ |
| MSI | PRO DP80 AI A2G-405JP | PRO DP80 AI A2G-405JP |  |  | 2026 秋冬 | Core Ultra 5 225 | 16 GB / 512 GB | なし（スリム） | 4 kg |  | — |
| Acer | Nitro V 15 ANV15-52 | ANV15-52-F76Z45 |  |  | 2026 春 | Core 7 240H | 16 GB / 1 TB | 15.6 型 | 2.16 kg | GeForce RTX 4050 | — |
| Acer | Nitro V 16 ANV16-I31（RTX 5060・1 TB） | ANV16-I31-N73Z56 |  |  | 2026 夏 | Core 7 240H | 32 GB / 1 TB | 16.0 型 | 2.1 kg | GeForce RTX 5060 | — |
| Acer | Nitro V 16S AI ANV16S-41（春） | ANV16S-41-A76Y56 |  |  | 2026 春 | Ryzen 7 260 | 16 GB / 512 GB | 16.0 型 | 2.1 kg | GeForce RTX 5060 | — |
| Acer | Nitro V 16 AI ANV16-A71（RTX 5060・1 TB） | ANV16-A71-N73Z56 |  |  | 2026 夏 | Ryzen AI 7 450 | 32 GB / 1 TB | 16.0 型 | 2.1 kg | GeForce RTX 5060 | ○ |
| Acer | Predator Helios Neo 16S AI（RTX 5060） | PHN16S-I51-N73Z56 |  |  | 2026 夏 | Core Ultra 7 356H | 32 GB / 1 TB | 16.0 型 | 2.16 kg | GeForce RTX 5060 | ○ |
| Acer | Predator Helios Neo 16S AI（RTX 5070） | PHN16S-I51-N93Z57 |  |  | 2026 夏 | Core Ultra 9 386H | 32 GB / 1 TB | 16.0 型 | 2.16 kg | GeForce RTX 5070 | ○ |
| Acer | Predator Helios 18 AI | PH18-I71-A93Z58/E |  |  | 2026 夏 | Core Ultra 9 290HX Plus | 32 GB / 1 TB | 18.0 型 | 3.5 kg | GeForce RTX 5080 | — |
| Acer | Aspire 14 AI（Core Ultra 5） | A14-I71M-N56Y/F |  |  | 2026 夏 | Core Ultra 5 322 | 16 GB / 512 GB | 14.0 型 | 1.22 kg |  | ○ |
| Acer | Aspire 14 AI（Core Ultra 7） | A14-I71M-N76Z/F |  |  | 2026 夏 | Core Ultra 7 355 | 16 GB / 1 TB | 14.0 型 | 1.22 kg |  | ○ |
| Acer | Nitro V 16 ANV16-I31（RTX 5060・512 GB） | ANV16-I31-N73Y56 |  |  | 2026 冬 | Core 7 240H | 32 GB / 512 GB | 16.0 型 | 2.1 kg | GeForce RTX 5060 | — |
| Acer | Nitro V 16 ANV16-I31（RTX 5070） | ANV16-I31-A73Y57 |  |  | 2026 冬 | Core 7 240H | 32 GB / 512 GB | 16.0 型 | 2.1 kg | GeForce RTX 5070 | — |
| Acer | Nitro V 16S AI ANV16S-41（冬） | ANV16S-41-N76Y56 |  |  | 2026 冬 | Ryzen 7 260 | 16 GB / 512 GB | 16.0 型 | 2.1 kg | GeForce RTX 5060 | — |
| Acer | Nitro V 16 AI ANV16-A71（RTX 5060・512 GB） | ANV16-A71-N73Y56 |  |  | 2026 冬 | Ryzen AI 7 450 | 32 GB / 512 GB | 16.0 型 | 2.1 kg | GeForce RTX 5060 | ○ |
| Acer | Nitro V 16 AI ANV16-A71（RTX 5070） | ANV16-A71-N73Z57 |  |  | 2026 冬 | Ryzen AI 7 450 | 32 GB / 1 TB | 16.0 型 | 2.1 kg | GeForce RTX 5070 | ○ |
| Acer | Nitro V 16 AI ANV16-I51 | ANV16-I51-N73Y57 |  |  | 2026 冬 | Core Ultra 7 355 | 32 GB / 512 GB | 16.0 型 | 2.15 kg | GeForce RTX 5070 | ○ |
| Acer | Aspire TC TC-102 | TC-102-N76Y/F |  |  | 2026 冬 | Core i7-14700 | 16 GB / 512 GB | なし（タワー） | 4.24 kg |  | — |
| GIGABYTE | GAMING A16（RTX 5050） | 3THK3JP893SP |  |  | 2026 夏 | Ryzen 7 260 | 16 GB / 512 GB | 16.0 型 | 2.2 kg | GeForce RTX 5050 | — |
| GIGABYTE | GAMING A16（RTX 5060） | EVHS3JP894SP |  |  | 2026 秋冬 | Core Ultra 9 185H | 16 GB / 1 TB | 16.0 型 | 2.2 kg | GeForce RTX 5060 | — |
| GIGABYTE | GAMING A16（RTX 5070） | EWHS3JP894SP |  |  | 2026 秋冬 | Core Ultra 9 185H | 16 GB / 1 TB | 16.0 型 | 2.2 kg | GeForce RTX 5070 | — |
| GIGABYTE | GAMING A18 PRO（RTX 5070 Ti） | DXJG3JPBC4JH |  |  | 2026 春 | Core 7 240H | 32 GB / 1 TB | 18.0 型 | 2.9 kg | GeForce RTX 5070 Ti | — |
| GIGABYTE | GAMING A18 PRO（RTX 5080） | DYJG3JPBC4JH |  |  | 2026 春 | Core 7 240H | 32 GB / 1 TB | 18.0 型 | 2.9 kg | GeForce RTX 5080 | — |
| GIGABYTE | AERO X16 | 4PHN4JPC64DH |  |  | 2026 夏 | Ryzen AI 9 465 | 32 GB / 1 TB | 16.0 型 | 1.9 kg | GeForce RTX 5070 | ○ |
| GIGABYTE | AORUS MASTER 16（RTX 5070 Ti） | 6XJM4JPE64SP |  |  | 2026 夏 | Ryzen 9 9955HX3D | 32 GB / 1 TB | 16.0 型 | 2.3 kg | GeForce RTX 5070 Ti | — |
| GIGABYTE | AORUS MASTER 16（RTX 5080） | 6YJM5JPE64SP |  |  | 2026 夏 | Ryzen 9 9955HX3D | 32 GB / 1 TB | 16.0 型 | 2.3 kg | GeForce RTX 5080 | — |
| GIGABYTE | AORUS MASTER 16（RTX 5090） | 6ZJM6JPE64SP |  |  | 2026 夏 | Ryzen 9 9955HX3D | 32 GB / 1 TB | 16.0 型 | 2.3 kg | GeForce RTX 5090 | — |
| GIGABYTE | AERO X16（RTX 5060・Ryzen AI 7） | 1VH93JPC64AH |  |  | 2025 夏 | Ryzen AI 7 350 | 32 GB / 1 TB | 16.0 型 | 1.9 kg | GeForce RTX 5060 | ○ |
| GIGABYTE | AERO X16（RTX 5070・Ryzen AI 7） | 1WH93JPC64DP |  |  | 2025 春 | Ryzen AI 7 350 | 32 GB / 1 TB | 16.0 型 | 1.9 kg | GeForce RTX 5070 | ○ |
| GIGABYTE | AORUS PRIME 5 | AP5A7N8-5103 |  |  | 2026 秋冬 | Ryzen 7 9800X3D | 32 GB / 2 TB | なし（タワー） | 13.82 kg | GeForce RTX 5080 | — |
| GIGABYTE | AORUS PRIME 3 | AP3A5N6T-5103P |  |  | 2026 秋冬 | Ryzen 5 9500F | 32 GB / 1 TB | なし（タワー） | 12.5 kg | GeForce RTX 5060 Ti（16 GB） | — |
| Panasonic | Let's note SC7（Core Ultra 5） | CF-SC7ADMCR |  |  | 2026 春 | Core Ultra 5 325 | 16 GB / 512 GB | 12.4 型 | 0.919 kg |  | ○ |
| Panasonic | Let's note SC7（Core Ultra 5・Office なし） | CF-SC7ADTCR |  |  | 2026 春 | Core Ultra 5 325 | 16 GB / 512 GB | 12.4 型 | 0.919 kg |  | ○ |
| Panasonic | Let's note SC7（Core Ultra 7・32 GB・1 TB） | CF-SC7BDPCR |  |  | 2026 春 | Core Ultra 7 356H | 32 GB / 1 TB | 12.4 型 | 0.919 kg |  | ○ |
| Panasonic | Let's note FC7（Core Ultra 5） | CF-FC7ADMCR |  |  | 2026 春 | Core Ultra 5 325 | 16 GB / 512 GB | 14.0 型 | 1.039 kg |  | ○ |
| Panasonic | Let's note FC7（Core Ultra 5・Office なし） | CF-FC7ADTCR |  |  | 2026 春 | Core Ultra 5 325 | 16 GB / 512 GB | 14.0 型 | 1.039 kg |  | ○ |
| Panasonic | Let's note FC7（Core Ultra 7・32 GB・1 TB） | CF-FC7BDPCR |  |  | 2026 春 | Core Ultra 7 356H | 32 GB / 1 TB | 14.0 型 | 1.039 kg |  | ○ |
| Panasonic | Let's note QR4（Core i7） | CF-QR4MDNCR |  |  | 2026 春 | Core i7-1360P | 16 GB / 512 GB | 12.4 型 | 1.029 kg |  | — |
| LG | LG gram 14 14U40V（8 GB） | 14U40V-GR52J |  |  | 2026 秋冬 | Core 5 315 | 8 GB / 256 GB | 14.0 型 | 1.29 kg |  | — |
| LG | LG gram 14 14U40V（16 GB） | 14U40V-GP65J |  |  | 2026 秋冬 | Core 5 315 | 16 GB / 512 GB | 14.0 型 | 1.29 kg |  | — |
| LG | LG gram 14 14Z95U（Ryzen AI 5） | 14Z95U-VP55J |  |  | 2026 春 | Ryzen AI 5 435 | 16 GB / 512 GB | 14.0 型 | 1.12 kg |  | ○ |
| LG | LG gram Pro 16 16Z90U（Core Ultra 7） | 16Z90U-GU85J |  |  | 2026 春 | Core Ultra 7 355 | 32 GB / 512 GB | 16.0 型 | 1.239 kg |  | ○ |
| LG | LG gram Pro 16 16Z90U（Core Ultra X7・有機 EL） | 16Z90U-KUB4J |  |  | 2026 秋冬 | Core Ultra X7 358H | 32 GB / 512 GB | 16.0 型 | 1.199 kg |  | ○ |
| LG | LG gram Pro 17 17Z90U（Core Ultra 7） | 17Z90U-GU85J |  |  | 2026 春 | Core Ultra 7 355 | 32 GB / 512 GB | 17.0 型 | 1.379 kg |  | ○ |
| LG | LG gram Pro 17 17Z90U（Core Ultra 5） | 17Z90U-VP55J |  |  | 2026 春 | Core Ultra 5 325 | 16 GB / 512 GB | 17.0 型 | 1.379 kg |  | ○ |
| LG | LG gram 2in1 14 14T90S | 14T90S-MA55J |  |  | 2024 春 | Core Ultra 5 125H | 16 GB / 512 GB | 14.0 型 | 1.25 kg |  | — |

○ は Copilot+ PC、— は違う、? は未確認。「元モデル」は店オリジナルのもとになった通常モデルの型番。「店」の欄の「オリジナル」は店がオリジナル・限定と書いているもの、「専用型番」は店の表記はないがその店向けの型番のもの。

## 次に足すもの / Next batches

- dynabook：XD5
- FMV：Note Q
- NEC：LAVIE NEXTREME（2026 夏）
- HP：OmniBook X Aero 14、ASUS：TUF Gaming 16 FX610JH・Zenbook S 16 UM5606GA・Zenbook SORA 16 UX3607OA、Acer：Swift Lite 14
- VAIO：SX14-R の標準仕様の内訳
- 店オリジナル：販売先が分からない型番（FMV の末尾 H、dynabook の P3T7ABXL・P3T3ABXG・P3T5A3XG、NEC の PC-N1550JAW-HE）、エディオンのマウスコンピューター（このメーカーは DB にない）、店頭だけのモデル
- 電池：ASUS・Dell・MSI の残り（店と価格.com の仕様欄に記載なし）

## 店オリジナルを調べた範囲（2026-12-30） / Retailer coverage

- 富士通：2025 年 10 月〜2026 年の仕様ページ 127 ページを読み、店向けの型番を拾った（末尾 J のジャパネットと、店の分からない H は入れていない）
- dynabook：2025 年 11 月以降の店頭カタログを全部読んだ。ヨドバシ・ビック・エディオン・ヤマダ・ノジマ・ジョーシン向けがあり、ケーズ向けは見つからなかった
- ジョーシン：NEC・富士通・dynabook・Dell のオリジナルがある
- ビックカメラ：ASUS にもグループだけの型番がある（コジマ・ソフマップも同じ品ぞろえ。コジマだけのオリジナルは見つからなかった）
- HP の -AAAV・-AAAW・-AAAR・-AAAS は、ビックとヨドバシの両方で売っているので店専用ではない

- エディオン：「オリジナル」の検索結果 16 件は ASUS・Dell・NEC・富士通だけ
- ケーズデンキ：「ケーズデンキオリジナルモデル」のパソコンは NEC・富士通だけ
- ヤマダデンキ：「ヤマダオリジナルモデル」は IdeaPad Vibe（Ryzen AI 5 430、メーカー保証 3 年）の 14 型・15.3 型
- 富士通の一体型：仕様ページの店向け型番 6 件（ヨドバシ C・ノジマ N・ジョーシン Z・エディオン 6）
- Dell の末尾の文字：C・D・文字なしは仕入れ先や店のグループの違い。D は店専用とは言えない（エディオンの説明）
