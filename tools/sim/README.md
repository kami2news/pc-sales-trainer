# 仮想の店員で試す / Virtual clerks

公開しているのと同じ画面を、性格の違う仮想の店員に通しで使わせて、聞き取り・返事・採点・画面の崩れを数える道具。人が使った感想の代わりにはならない。

*Drives the real pages with scripted virtual clerks to count misheard lines, odd replies, scoring errors and layout problems. It is not a substitute for people trying the app.*

```
python3 tools/build_web.py
python3 tools/sim/run.py 1000 /tmp/sim      # PC とカメラで 1000 人ずつ（2 コアで約 30 分）
python3 tools/sim/report.py /tmp/sim -v     # まとめ。-v で、直す用の外れだけを並べる
```

- `phrases_pc.py`・`phrases_camera.py`：店員が話す言葉。DB の言い方の例を見る前に書いた
- **直す用と測る用**：言葉の 1・3・5 番目は直すとき用、2・4・6 番目は測るとき用。測る用の外れは中身を見ない・DB に足さない（足すと、次から実力を測れない）
- 店員の違い：話し方 7 種（ふつう・ていねい・くだけた・たどたどしい・前置きが長い・短い・音声入力で「？」なし）、腕前 5 種、画面 11 種（320〜1366 px、縦と横）
- 直した言い方は `db/tests/natural_cases.json` の `sim` に入れてあり、push のたびに確かめる

## 声の対話の検査 / Voice tests

`python3 tools/sim/voice_test.py [画面を残す場所]` は、マイクと読み上げを模した部品で、交互に話す流れ・許可がないとき・反応しないとき・途中の操作・画面の崩れを確かめる。本物の声と端末は確かめられない。

## ボタンの検査 / Button tests

- `python3 tools/sim/tap_test.py [chromium webkit]`：各段階のボタンを 1 つずつ指でタップし、何も起きない・ほかの物が重なる・キーボードに隠れるボタンを見つける
- `python3 tools/sim/walk_test.py [webkit-393 webkit-820 chromium-1640]`：全部の場面を、タップ 1 回ずつで結果まで進める
- `python3 tools/sim/nav_test.py [回数] [乱数の種]`：どの URL で開いても・途中で読み込み直しても・戻っても進めるかと、でたらめな順に押したときの無反応、画面と URL の食い違いを見つける
- `python3 tools/sim/resume_test.py`：練習の全部の段で読み込み直し、画面・会話・書きかけの言葉がそのまま戻るか。壊れた保存・なくなった場面・古い保存・2 つのタブも見る
- WebKit は `python3 -m playwright install webkit` で入れる。キーボードは模したもので、本物の iPhone・iPad は確かめられない

## find_test.py

機種 DB を買い場で使う場面の検査。値札の型番すべてが 1 台に決まるか、話し言葉（「富士通」「14型 16GB」など）が値で当たるか、「条件から 3 台」が日付によらず新しい機種を出すかを確かめる（1 分ほど）。
