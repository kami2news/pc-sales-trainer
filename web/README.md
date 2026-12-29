# Web 試作 / Web prototype

Flutter 版を作る前に、画面の流れと会話 DB の動きを確かめるための Web 試作。デザインは 2026-11-30 のキャンバス（KM1）に合わせている。

*A web prototype to check the screen flow and the conversation DB before the Flutter app. The look follows the KM1 design canvas.*

- 中身：ホーム、ロールプレイ（ヒアリング → 機種の提案 → 説明の順番 → 不安への対応 → 締め → 結果 → ふりかえり）、知識、クイズ、機種
- 機種はお客様に見せる前提の比較表（横に機種・縦に項目、モバイル 12〜14 型／ノート 15〜18 型／一体型）。項目は仕様をそのまま並べ（お客様の言葉への言い換えは店員がする）、型番・店員メモ・出典は「店員メモ」を入れたときだけ出す。「お客様に見せる」で、ナビを隠して選んだ機種を大きく表示する。量販店オリジナルは機種名の下に「オリジナル（店名）」と出し、「店オリジナル」で絞り込める。店オリジナルの「元モデルと並べる」（通常モデル側は「店オリジナルと並べる」）で、元モデルと横に並べ、仕様が違うセルを色で示す
- 言葉の判定は `tools/matcher.py` と同じ手順を JavaScript に写したもの。検査の文など 972 文で同じ結果になることを確かめている
- 練習の記録は、開いたブラウザにだけ残る（localStorage）
- 「見せる・触ってもらう」のボタンと、練習のあとに機種 DB の実在の機種から選ぶ画面がある
- クイズは、4 択・売り場の機種（機種 DB から作る）・自分の言葉（キーワードで採点。自分で正解に直せる）の 3 種類。正解が続くほど、次に復習に出る日が延びる
- 伝わらなかった言葉は端末に残り、ホームからまとめて写せる
- 機種の価格は載せない（`data.json` にも入れない）

## 作り方 / Build

```
python3 tools/build_web.py   # web/src/ と db/ から web/index.html と web/data.json を作る
cd web && python3 -m http.server 8000   # http://localhost:8000 で開く
```

直すのは `web/src/`（`head.html` が見た目、`app.js` が動き）。`web/index.html` と `web/data.json` は作られるもの。`web/km1/` は KM1 デザイン標準の写し。

## 公開ページ / Live page

`main` に push すると GitHub Actions（`.github/workflows/pages.yml`）が作り直して GitHub Pages に出します。
On every push to `main`, GitHub Actions rebuilds the prototype and deploys it to GitHub Pages.

https://kami2news.github.io/pc-sales-trainer/
