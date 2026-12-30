# Web 試作 / Web prototype

Flutter 版を作る前に、画面の流れと会話 DB の動きを確かめるための Web 試作。デザインは 2026-11-30 のキャンバス（KM1）に合わせている。

*A web prototype to check the screen flow and the conversation DB before the Flutter app. The look follows the KM1 design canvas.*

- 中身：ホーム、ロールプレイ（ヒアリング → 機種の提案（買い場から絞る → 比べる）→ 説明の順番 → 不安への対応 → 締め → 結果 → ふりかえり）、知識、クイズ、機種
- 買い場は PC（`index.html`）・カメラ（`camera.html`、2026-12-30）・プリンター（`printer.html`、2026-12-31）。画面のしくみは共通で、買い場だけの中身（条件・比べる項目・言葉・クイズの作り方）は `src/dept/<買い場>.js`、データは `data.json`・`data-camera.json` に分ける。記録も別（PC は `pst1`、カメラは `psc1`）。買い場を足すときは、`db/<買い場>/`・`src/dept/<買い場>.js`・`tools/rules_<買い場>.py` を作り、`tools/build_web.py` と `tools/generate.py` の `DEPTS` に足す
- 買い場の切り替えと設定は `src/settings.js`（KM1 版だけ、2026-12-30）。切り替えは、iPad では左の列のいちばん上、スマホでは題名の右。押すと一覧が開き、移った先でも同じ画面が出る。設定（明るさ・文字の大きさ・ヒントのボタン・クイズの問題数）は localStorage `pstset` にあり、全部の買い場で共通。記録の書き出し・読み込み・消去も設定の画面にある。「大きめ」は `html.big` の `zoom` で、画面の高さと幅は `--z` で割って合わせる（`100dvh` などを直に書かない）
- KM2 で組んだ画面もある（`km2.html`、2026-12-30）。計算と中身は `src/app.js`・`src/models.js` を KM1 版と共有し、画面だけ `src/km2/app.js` で作る。記録も共通
- くり返しと記録（段ごとのやり直し、今日の 3 分、記録と伸び、書き出し・読み込み、条件から 3 台、新しい機種の変わった点）は `src/plus.js`（KM1 版だけ、2026-12-30）。記録は端末の localStorage `pst1` にあり、会話は新しい 120 回ぶんを残す。オフライン対応は入れない方針
- まとめて探す（左の列の「探す」、`/`、Ctrl+K）と、元に戻す（Ctrl+Z）は `src/tools.js`（KM1 版だけ、2026-12-30）。クイズと確認問題の答えは成績に残るので戻せない
- 機種の詳細は、iPad では一覧の右、スマホでは専用の画面に開く（`#model=機種の id`）
- 機種は「探す」と「比べる」に分けた（`src/models.js`、2026-12-30）
  - 探す：1 機種 1 行の一覧。使い方のボタン 6 つ、条件 14 まとまり（選択肢ごとの台数つき）、見出しで並べ替え。機種名を押すと仕様が全部開く。値が未確認で外れた台数も出す
  - 比べる：2〜6 台。42 項目から選べる（最初は 28 項目）。「よい点」「確かめる点」を値から作り、数の項目は棒と「いちばん」との差を出す。「違いだけ」では、同じ項目を 1 行にまとめる
  - 比べている機種は URL（`#compare=…`）に残るので、戻る・共有ができる。「お客様に見せる」では型番・メモ・出典を出さない
- 言葉の判定は `tools/matcher.py` と同じ手順を JavaScript に写したもの。検査の文など 972 文で同じ結果になることを確かめている
- 練習の記録は、開いたブラウザにだけ残る（localStorage）
- 「見せる・触ってもらう」のボタンと、練習のあとに機種 DB の実在の機種から選ぶ画面がある
- クイズは、4 択・買い場の機種（機種 DB から作る）・自分の言葉（キーワードで採点。自分で正解に直せる）の 3 種類。正解が続くほど、次に復習に出る日が延びる
- 伝わらなかった言葉は端末に残り、ホームからまとめて写せる
- 機種の価格は載せない（`data.json` にも入れない）

## 画面の幅 / Layout

- 〜699px（スマホ）：移動は下、1 列。700〜1023px（iPad 縦・分割表示）：移動は左、2 列。1024px〜（iPad 横）：練習中は右にお客様メモを出し続ける
- 幅の区切りは CSS（`head.html`）と `isPhone()`・`wkey()`（`app.js`）でそろえる
- 押せる所は 44px 以上（小さく見せるものは `::after` で範囲を広げる）、入力欄の文字は 16px 以上（iOS が自動で拡大しないように）
- 検索は入力欄を残して結果だけを描き直す（`renderPart`）。入力欄ごと描き直すと、iPad の日本語入力が途中で切れる
- ホーム画面に追加すると、Safari とは別の記録になる（iOS の仕様）

## 作り方 / Build

```
python3 tools/build_web.py   # web/src/ と db/ から web/index.html・web/data.json・web/version.json を作る
cd web && python3 -m http.server 8000   # http://localhost:8000 で開く
```

直すのは `web/src/`（`head.html` が見た目、`app.js` が動き）。`web/index.html`・`web/data.json`・`web/version.json` は作られるもの。`version.json` は版の番号で、開いたままのページがこれと見比べ、古ければ「更新する」を出す。`web/km1/` は KM1 デザイン標準の写し。`src/km2/` の `km2.css`・`kata.css`・`parts.css` は KM2 の正本の写しで直さない。直すのは `src/km2/app.css` と `src/km2/app.js`。`web/km2.html` は作られるもの。

## 公開ページ / Live page

`main` に push すると GitHub Actions（`.github/workflows/pages.yml`）が作り直して GitHub Pages に出します。
On every push to `main`, GitHub Actions rebuilds the prototype and deploys it to GitHub Pages.

https://kami2news.github.io/pc-sales-trainer/（PC）
https://kami2news.github.io/pc-sales-trainer/camera.html（カメラ）

https://kami2news.github.io/pc-sales-trainer/printer.html（プリンター）
