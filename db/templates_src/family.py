from common import *
t = dict(
 id='family', title='家族みんなで使う 1 台', difficulty=1, maxTurns=6,
 summary='40 代の母親。{kidSummary}', situation='週末の売り場。{kidScene}',
 defaultSpeaker='お客様', knownTerms=['Excel'],
 knows='学校で{kidSchool}があること', doesNotKnow='メモリやストレージの違い、保護者機能',
 honestWorry='{worryShort}',
 opening=['あ、すみません、家族で使えるのが 1 台ほしくて、見てたんです。', 'あ、はい、家族用のパソコンを探してて…'],
 params=dict(
  kid=dict(label='子ども', options=dict(
   g5=dict(label='小学 5 年生', values=dict(kidSummary='小学 5 年生の息子がいる', kidScene='子どもが展示機でタイピングを試している。', kidSchool='タイピングの授業', userLine='家族みんなです。小 5 の息子が学校でタイピングをやってて、家でも練習したいって。')),
   g2=dict(label='小学 2 年生', values=dict(kidSummary='小学 2 年生の娘がいる', kidScene='子どもが展示機の画面をさわろうとしている。', kidSchool='タブレットの学習', userLine='家族みんなです。小 2 の娘が、学校のタブレットみたいに画面をさわって使いたがってて。', touchReasonShort='小さい子が画面をさわって学ぶ'), constraints=dict(needTouch=True)),
   j1=dict(label='中学 1 年生', values=dict(kidSummary='中学 1 年生の息子がいる', kidScene='子どもがゲーミング PC の棚を見ている。', kidSchool='プログラミングの授業', userLine='家族みんなです。中 1 の息子が授業でプログラミングを習ってて。')),
  )),
  parent=dict(label='親の使い方', options=dict(
   excel=dict(label='家計簿を Excel で', values=dict(useLine='私は家計簿を Excel でつけたくて。あとはネットで買い物とか。', officeLine='Excel は使いたいです。Word は…たぶん使わないかな。', officeNeedShort='Excel の家計簿', useShort='家計簿（Excel）とネット'), constraints=dict(office='home')),
   web=dict(label='ネットと写真だけ', values=dict(useLine='私はネットで買い物と、写真を見るくらいです。', officeLine='Office は…たぶん使わないです。', officeExtraShort='Office は使わない', officeNoneReason='Office を付けない分、価格を抑えられる', useShort='ネットと写真'), constraints=dict(office='none')),
  )),
  budget=dict(label='予算', options=dict(
   b10=dict(label='10 万円前後', values=dict(budgetLine='10 万円前後だとうれしいです。'), constraints=dict(budget=10)),
   b13=dict(label='13 万円前後', values=dict(budgetLine='13 万円前後だとうれしいです。'), constraints=dict(budget=13)),
   b16=dict(label='16 万円まで', values=dict(budgetLine='長く使えるなら、16 万円くらいまでは。'), constraints=dict(budget=16)),
  )),
  worry=dict(label='心配', options=dict(
   web=dict(label='変なサイトを見ないか', values=dict(worryLine='変なサイトを見ちゃわないかが心配です。', worryShort='子どもが変なサイトを見ること')),
   break_=dict(label='落として壊さないか', values=dict(worryLine='子どもが落として壊さないかが心配で…', worryShort='子どもが落として壊すこと')),
   time=dict(label='使いすぎないか', values=dict(worryLine='ずっと使ってしまわないかが心配です。時間を決めたくて。', worryShort='子どもが使いすぎること')),
  )),
 ),
 people=[dict(id='customer', name='お客様', profile='40 代の母親。{kidSummary}。パソコンは結婚前に使っていた程度。')],
 needs=[
  dict(id='users', label='家族 4 人で使う。{kidSummary}', weight=2),
  dict(id='use', label='親の用途：{useShort}', weight=2),
  dict(id='kids', label='心配：{worryShort}', weight=2),
  dict(id='place', label='主にリビング。たまに子ども部屋へ', weight=1),
  dict(id='budget', label='予算の目安', weight=2),
  dict(id='current', label='今はスマホだけ。パソコンは久しぶり', weight=1),
  dict(id='office', label='{officeLine}', weight=1),
 ],
 responses=dict(
  greet=[R(['家族で使えるパソコンが 1 台ほしくて。','家族用のパソコンを探してます。'])],
  user=[R('{userLine}', ['users'], 'key', '使う人が分かると、アカウントの分け方や見守り機能の話につながります。')],
  purpose=[R('{useLine}', ['use','office'], 'key', '親の使い方まで聞けると、Office の要否まで決められます。')],
  purpose_more=[R('{userLine}', ['users'], 'good')],
  worry=[R('{worryLine}', ['kids'], 'key', '不安を先に聞くと、説明の最初に話すことが決まります。')],
  place=[R('リビングです。たまに子ども部屋に持っていくかも。', ['place'], 'good')],
  carry=[R('家の中だけです。リビングと子ども部屋くらい。', ['place'], 'good')],
  budget=[R('{budgetLine}', ['budget'], 'key')],
  current_pc=[R('スマホだけですね。パソコンは結婚前に使ってたくらいで。', ['current'], 'good')],
  experience=[R('久しぶりなので、ちょっと不安です。', ['current'], 'good')],
  office=[R('{officeLine}', ['office'], 'good')],
  game=[R('ゲームはあんまりさせたくなくて…', [], 'good')],
  setup=[R('最初の設定、教えてもらえると助かります。', ['current'], 'good')],
  years=[R('子どもが中学を出るくらいまでは使いたいです。', [], 'good')],
  push_product=[R('ゲームはあんまりさせたくなくて…', [], 'weak', '子どもが喜ぶかより、親の不安と目的を優先します。')],
  warranty=[R('{worryLine}', ['kids'], 'key', '心配ごとが保証で備えられるものだと分かりました。', when=dict(worry='break_')), R('保証はあった方が安心です。', [], 'good')],
  security=[R('{worryLine}', ['kids'], 'key', '見守りの機能につながる不安を聞けました。', when=dict(worry=['web','time'])), R('ウイルスとかは怖いですね。', [], 'good')],
  smartphone=[R('スマホは iPhone です。子どもの写真をパソコンにも残したくて。', [], 'good')],
 ),
 candidates=[
  C('a','15.6 型スタンダード A','Core 5 320（シリーズ3）',2,16,512,14.8,'14 万円台',15.6,1.7,'home',8),
  C('b','15.6 型エントリー B','Intel プロセッサー N150',1,8,256,8.8,'8 万円台',15.6,1.7,'none',7),
  C('c','15.6 型スタンダード C','Core 5 320（シリーズ3）',2,16,512,12.8,'12 万円台',15.6,1.7,'none',8),
  C('d','14 型 2 in 1 D','Core 5 320（シリーズ3）',2,16,512,16.8,'16 万円台',14,1.4,'home',10, touch=True),
  C('e','15.6 型エントリー E','Core 3 100U（前の世代）',1,8,256,11.8,'11 万円台',15.6,1.65,'home',8),
  C('f','14 型 2 in 1 F','Core 3 100U（前の世代）',1,8,256,10.8,'10 万円台',14,1.35,'none',10, touch=True),
  C('g','15.6 型スタンダード G','Core 5 320（シリーズ3）',2,16,512,13.8,'13 万円台',15.6,1.7,'home',8),
  C('h','15.6 型スタンダード H','Ryzen 5 7535HS（前の世代）',2,16,512,9.8,'9 万円台',15.6,1.75,'none',7),
 ],
 constraints=dict(minMem=16, minTier=2),
 values=dict(memReasonShort='家族 4 人で長く使う量', tierReasonShort='家族 4 人で長く使う'),
 variants=[
  dict(id='a', title='標準：小 5・Excel の家計簿', difficulty=1, params=dict(kid='g5',parent='excel',budget='b13',worry='web'), concern='break', firstKeys=['office','budget']),
  dict(id='b', title='小 2・画面をさわって使いたい', difficulty=2, params=dict(kid='g2',parent='excel',budget='b16',worry='break_'), concern='break', firstKeys=['touch']),
  dict(id='c', title='ネットだけ・予算 10 万円', difficulty=3, params=dict(kid='j1',parent='web',budget='b10',worry='time'), concern='cheap', firstKeys=['budget']),
  dict(id='d', title='中 1・使いすぎが心配', difficulty=2, params=dict(kid='j1',parent='web',budget='b13',worry='time'), concern='time', firstKeys=['mem','tier']),
 ],
 concerns=dict(
  break_=dict(line='子どもが壊しちゃわないか心配で…落としたりとか。', options=[
   dict(id='c1', text='落としたり水をこぼしたりした故障は、メーカー保証では直せないことが多いです。物損にも使える保証があるか、内容と料金を一緒に確認しましょう。', score=2, feedback='保証の範囲を正しく伝え、確かめる行動につなげています。'),
   dict(id='c2', text='最近のパソコンは丈夫なので大丈夫ですよ。', score=0, feedback='根拠がなく、壊れたときに信頼を失います。'),
   dict(id='c3', text='リビングで使うなら、ケースに入れておくと安心です。', score=1, feedback='対策としては良いですが、壊れたときの保証の話が抜けています。')]),
  cheap=dict(line='10 万円を切るのがあったら、それでいいんですけど…', options=[
   dict(id='c1', text='8 万円台の機種もあります。ただメモリが 8 GB で、家族 4 人で何年も使うと遅く感じやすいです。差額で何年快適に使えるかを並べて見てみましょう。', score=2, feedback='安い選択肢を否定せず、長く使う前提での違いを示せています。'),
   dict(id='c2', text='安いのはすぐ遅くなるのでやめた方がいいです。', score=0, feedback='「やめた方がいい」と決めつけ、押し売りに聞こえます。'),
   dict(id='c3', text='では一番安いのにしましょう。', score=1, feedback='希望に合わせていますが、家族で長く使う前提の違いを伝えていません。')]),
  time=dict(line='ゲームとか動画で、ずっと使っちゃわないか心配なんです。', options=[
   dict(id='c1', text='Windows のファミリー機能で、お子さまのアカウントに使える時間や曜日を決められます。最初の設定を一緒にやりましょう。', score=2, feedback='標準の機能で解決でき、設定まで手伝う約束をしています。'),
   dict(id='c2', text='それはご家庭でルールを決めてもらうしかないですね。', score=0, feedback='使える機能があるのに案内していません。'),
   dict(id='c3', text='有料の見守りソフトを入れれば安心です。', score=1, feedback='選択肢ですが、まず無料の標準機能でできることを伝えるべきです。')]),
 ),
 flowAsk='使う人と親の使い方、子どもが使うときの心配、予算を聞く。',
 closing='お子さま用のアカウントとファミリー機能の設定を、お渡しのときに一緒にする。',
 remember=[
  dict(key='見守り', text='ファミリーセーフティで、見られるサイトと使う時間を決められる', knowledgeId='after-security'),
  dict(key='保証', text='落下・水こぼしはメーカー保証の外。物損の保証を確かめる', knowledgeId='after-warranty', when=dict(worry='break_')),
  dict(key='Office', text='Excel だけなら Office Home 2024 で足りる', knowledgeId='soft-office', when=dict(parent='excel')),
  dict(key='メモリ', text='家族で長く使うならメモリ 16 GB。安さだけで 8 GB にしない', knowledgeId='spec-memory'),
 ],
)
t['concerns']['break'] = t['concerns'].pop('break_')
from extra import apply
apply(t)
save(t)
