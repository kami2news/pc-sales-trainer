from common import *
t = dict(
 id='student', title='大学に入る前の新入生', difficulty=1, maxTurns=6,
 summary='{who_summary}', situation='3 月の売り場。{who_scene}',
 defaultSpeaker='お客様', knownTerms=[],
 knows='大学の案内の紙（{schoolKnow}）', doesNotKnow='CPU・SSD・Copilot+ PC などの言葉',
 honestWorry='{worry}',
 opening=['大学で使うノートパソコンを探してるんですけど、種類が多くてよくわからなくて…','大学用のパソコンって、どれを選べばいいんですか？'],
 params=dict(
  who=dict(label='来店者', options=dict(
   mother=dict(label='母と来店', values=dict(who_summary='春から大学 1 年生の女性と、その母親', who_scene='2 人で値札を見比べている。', payer='お母さま', worry='大学の Office が本当に使えるか／重いと持ち歩けないか')),
   alone=dict(label='1 人で来店', values=dict(who_summary='春から大学 1 年生の男性（1 人で来店）', who_scene='1 人でスマホのメモを見ながら機種を見比べている。', payer='お客様', worry='自分で選んで失敗しないか／4 年もつか')),
   father=dict(label='父と来店', values=dict(who_summary='春から大学 1 年生の女性と、その父親', who_scene='父親が値札を、娘がキーボードを見ている。', payer='お父さま', worry='高い買い物で失敗しないか／すぐ壊れないか')),
  )),
  commute=dict(label='通学', options=dict(
   train=dict(label='電車で 1 時間・毎日', values=dict(carryLine=['電車で 1 時間くらいです。たぶん毎日持っていきます。','毎日、電車で 1 時間かけて通います。持っていくと思います。'], carryShort='毎日の電車通学', carryNeed='毎日、電車で 1 時間かけて持ち運ぶ'), constraints=dict(maxWeight=1.35)),
   bike=dict(label='自転車で 10 分・毎日', values=dict(carryLine=['自転車で 10 分くらいです。毎日リュックに入れていきます。','近いので自転車です。毎日持っていくと思います。'], carryShort='毎日の自転車通学', carryNeed='毎日、自転車で持ち運ぶ（リュック）'), constraints=dict(maxWeight=1.5)),
   home=dict(label='オンライン中心・ほぼ家', values=dict(carryLine=['授業はオンラインが多いので、ほとんど家で使います。たまに持っていくくらいです。','家で使うことが多いと思います。持っていくのは週 1 回くらいかな。'], carryShort='家での利用中心', carryNeed='ほとんど家で使う（オンライン授業中心）', sizeReasonShort='家での長い作業'), constraints=dict(minSize=15)),
  )),
  office=dict(label='Office', options=dict(
   m365=dict(label='大学の Microsoft 365 あり', values=dict(officeLine='Office は大学で使えるって書いてあった気がします。', schoolKnowOffice='Office は大学で使える', officeExtraShort='大学の Office が使える', officeNoneReason='大学の Office を使えば、付けない分を性能と予算に回せる', officeAnswer='大学で使えるって書いてあった気がするんですけど…どうなんでしょう？'), constraints=dict(office='none')),
   self=dict(label='Office は自分で用意', values=dict(officeLine='Office は各自で用意してくださいって書いてありました。', schoolKnowOffice='Office は各自で用意', officeNeedShort='レポートやプレゼン', officeAnswer='Word と PowerPoint は使うって聞きました。自分で用意しないといけないみたいです。'), constraints=dict(office='home')),
  )),
  memReq=dict(label='大学の推奨メモリ', options=dict(
   m16=dict(label='16 GB 以上', values=dict(memReq='16', memReasonShort='大学の推奨（16 GB 以上）'), constraints=dict(minMem=16)),
   m8=dict(label='8 GB 以上', values=dict(memReq='8', memReasonShort='大学の推奨（8 GB 以上）'), constraints=dict(minMem=8)),
  )),
  faculty=dict(label='学部', options=dict(
   humanities=dict(label='文系（レポート中心）', values=dict(useLine=['レポートとか、オンラインの授業とか…プレゼンの資料も作るって聞きました。','授業のレポートと、オンライン授業ですね。ゼミで発表もあるみたいです。'], useShort='レポート・オンライン授業', moreLine='サークルの写真をちょっと編集するかもしれないです。', tierReasonShort='4 年間のレポートと授業')),
   science=dict(label='理系（プログラミング・データ分析）', values=dict(useLine=['情報系の授業でプログラミングをするのと、実験データを分析するって聞きました。','プログラミングの授業と、実験のデータ処理に使います。'], useShort='プログラミング・データ分析', moreLine='趣味で簡単なゲームを作ってみたいです。', tierReasonShort='プログラミングやデータ分析'), constraints=dict(minTier=3)),
   design=dict(label='デザイン系（画像編集）', values=dict(useLine=['デザイン学科なので、Photoshop や Illustrator で課題を作ります。','画像編集のソフトで課題を作るって聞きました。'], useShort='画像編集・デザイン課題', moreLine='イラストも描きたいので、ペンが使えるといいかも。', memReasonShort='大きな画像を扱うデザインの課題', tierReasonShort='画像編集ソフト'), constraints=dict(minMem=32, minTier=3)),
  )),
  budget=dict(label='予算', options=dict(
   b14=dict(label='14 万円まで', values=dict(budgetLine=['14 万円くらいまでで考えてて…','できれば 14 万円以内だと助かります。']), constraints=dict(budget=14)),
   b18=dict(label='18 万円まで', values=dict(budgetLine=['18 万円くらいまでなら…','18 万円くらいが目安です。']), constraints=dict(budget=18)),
   b25=dict(label='25 万円まで', values=dict(budgetLine=['25 万円までなら大丈夫です。','4 年使うなら、25 万円くらいまでは考えてます。']), constraints=dict(budget=25)),
  )),
 ),
 values=dict(schoolKnow='メモリ {memReq} GB 以上。{schoolKnowOffice}'),
 people=[
  dict(id='student', name='お客様', profile='18 歳。春から大学 1 年生。PC は学校で触った程度で、専門用語は分からない。'),
  dict(id='parent', name='{payer}', profile='お金を出す人。値段と「長く使えるか」を気にする。', when=dict(who=['mother','father'])),
 ],
 needs=[
  dict(id='use', label='用途：{useShort}', weight=2),
  dict(id='carry', label='{carryNeed}', weight=2),
  dict(id='school', label='大学の案内：メモリ {memReq} GB 以上。{schoolKnowOffice}', weight=2),
  dict(id='years', label='卒業までの 4 年間使いたい', weight=1),
  dict(id='budget', label='予算の目安を聞く', weight=1),
  dict(id='first', label='自分のパソコンは初めて。4 月の授業までに設定を終えたい', weight=1),
 ],
 responses=dict(
  greet=[R('{opening_hint}', when=dict(who='never'))] + [R(['大学で使うノートパソコンを探してるんですけど…','大学に入るので、パソコンを見に来ました。'])],
  purpose=[R('{useLine}', ['use'], 'key', '用途から聞くと、必要な性能と説明の順番が決まります。')],
  purpose_more=[R('{moreLine}', ['use'], 'good', '授業以外の使い方まで聞けると、提案の幅が広がります。')],
  carry=[R('{carryLine}', ['carry'], 'key', '持ち運ぶかどうかで、画面サイズと重さの候補が大きく変わります。')],
  place=[R('大学と、家の自分の部屋ですね。', ['carry'], 'good', when=dict(commute=['train','bike'])), R('家の自分の部屋がほとんどです。', ['carry'], 'good')],
  battery=[R('授業で一日使うので、もつと助かります。', ['carry'], 'good', when=dict(commute=['train','bike'])), R('家なので、あまり気にしてないです。', [], 'good')],
  school_info=[R(['推奨スペックの紙が来てました。メモリ {memReq} GB 以上って。{officeLine}'], ['school'], 'key', '学校の案内は最強の判断材料です。Office を付けるかどうかにも直結します。', speaker='{payer}')],
  office=[R('{officeAnswer}', ['school'], 'good', speaker='{payer}')],
  years=[R(['卒業までの 4 年間は使ってほしいです。','4 年間は使うつもりです。'], ['years'], 'good', '長く使うなら、後から増やせないメモリを優先する理由になります。', speaker='{payer}')],
  budget=[R('{budgetLine}', ['budget'], 'key', '用途を聞いたあとなら、自然に聞けます。', speaker='{payer}')],
  current_pc=[R(['家族共用の古いのがあるだけで、自分のは初めてです。','自分のパソコンは初めてです。'], ['first'], 'good', '初めてと分かると、初期設定の案内まで含めた提案ができます。')],
  experience=[R('学校の授業で少し使ったくらいです。', ['first'], 'good')],
  deadline=[R(['4 月の授業が始まる前には使えるようにしたいです。','入学式の前には欲しいです。'], ['first'], 'good')],
  setup=[R('設定とか、自分でできるか不安です…', ['first'], 'good', '不安を聞けると、設定サービスの案内が「助け」になります。')],
  user=[R('この子が使います。', [], 'good', speaker='{payer}', when=dict(who=['mother','father'])), R('自分で使います。', [], 'good')],
  pain=[R('今は家族で使ってる古いのしかなくて、遅いんです。', ['first'], 'good')],
  worry=[R('{worry}が心配です。', [], 'good')],
  screen=[R('家で長く使うので、大きい方がいいかもしれないです。', ['carry'], 'good', when=dict(commute='home')), R('持ち歩くので、そんなに大きくなくていいです。', ['carry'], 'good')],
  game=[R('ゲームはあんまりしないです。', [], 'good')],
  warranty=[R('4 年間使うので、保証は長い方が安心です。', ['years'], 'good', speaker='{payer}')],
  smartphone=[R('iPhone です。スマホの写真をパソコンでも使いたいです。', [], 'good')],
 ),
 candidates=[
  C('a','14 型モバイル A','Core Ultra 5 325（シリーズ3）',2,16,512,17.8,'17 万円台',14,1.2,'none',12),
  C('b','15.6 型スタンダード B','Core 5 320（シリーズ3）',2,8,256,13.8,'13 万円台',15.6,1.7,'hb',8),
  C('c','14 型モバイル C','Core Ultra 5 325（シリーズ3）',2,16,512,20.8,'20 万円台',14,1.2,'hb',12),
  C('d','13.3 型 軽量 D','Core 5 330（シリーズ3）',2,16,512,18.8,'18 万円台',13.3,0.98,'home',14),
  C('e','14 型ハイスペック E','Core Ultra 7 355（シリーズ3）',3,32,1000,25.8,'25 万円台',14,1.3,'none',15),
  C('f','16 型クリエイター F','Core Ultra 7 355（シリーズ3）',3,32,1000,24.8,'24 万円台',16,1.8,'none',10),
  C('g','15.6 型エントリー G','Core 3 100U（前の世代）',1,8,256,10.8,'10 万円台',15.6,1.65,'home',8),
  C('h','14 型スタンダード H','Core 5 320（シリーズ3）',2,8,256,12.8,'12 万円台',14,1.45,'home',10),
  C('i','15.6 型スタンダード I','Core 5 320（シリーズ3）',2,16,512,16.8,'16 万円台',15.6,1.7,'home',9),
 ],
 constraints=dict(minTier=2),
 variants=[
  dict(id='a', title='標準：電車通学・大学の Office あり', difficulty=1, params=dict(who='mother',commute='train',office='m365',memReq='m16',faculty='humanities',budget='b18'), concern='office', firstKeys=['weight']),
  dict(id='b', title='理系・予算 25 万円', difficulty=2, params=dict(who='alone',commute='bike',office='m365',memReq='m16',faculty='science',budget='b25'), concern='years', firstKeys=['tier','mem']),
  dict(id='c', title='Office は自分で・予算 14 万円', difficulty=2, params=dict(who='father',commute='bike',office='self',memReq='m8',faculty='humanities',budget='b14'), concern='cheap', firstKeys=['budget','office']),
  dict(id='d', title='オンライン授業中心・家で使う', difficulty=2, params=dict(who='mother',commute='home',office='self',memReq='m8',faculty='humanities',budget='b18'), concern='office_self', firstKeys=['size']),
  dict(id='e', title='デザイン系・重さも気になる', difficulty=3, params=dict(who='alone',commute='train',office='m365',memReq='m16',faculty='design',budget='b25'), concern='heavy', firstKeys=['mem']),
 ],
 concerns=dict(
  office=dict(line='大学の Office って、本当に使えるんですか？あとで使えなかったら困るんですけど…', options=[
   dict(id='c1', text='大学の案内に書いてあるなら大丈夫です！', score=1, feedback='安心させたい気持ちは伝わりますが、根拠が弱いです。案内の文面を一緒に確認するのが確実です。'),
   dict(id='c2', text='大学の Microsoft 365 は在学中に使えることが多いです。案内の書類か大学のサイトを一緒に確認しましょう。もし使えなくても、Office だけ後から買えます。', score=2, feedback='根拠・確かめ方・もしものときの手段がそろっていて、不安が残りません。'),
   dict(id='c3', text='心配でしたら、Office 付きにしておけば間違いないですよ。', score=0, feedback='不安に乗って予算を超える提案になり、確認を飛ばしています。')]),
  years=dict(line='4 年間、ちゃんと使えますかね？途中で遅くなったりしませんか？', options=[
   dict(id='c1', text='プログラミングやデータ分析も見込んで、メモリと性能に余裕のある機種にしています。保証を延ばしておくと、4 年間の故障にも備えられます。', score=2, feedback='根拠（余裕のある性能）と備え（保証）の両方を示せています。'),
   dict(id='c2', text='最新の機種なので、ずっと速いままですよ。', score=0, feedback='ずっと速いとは言い切れません。根拠のない約束は後で信頼を失います。'),
   dict(id='c3', text='4 年後のことは分からないですね…', score=1, feedback='正直ですが、今できる備え（性能の余裕・保証）を伝えると安心につながります。')]),
  cheap=dict(line='もっと安いのもありますよね？10 万円くらいのとか…', options=[
   dict(id='c1', text='10 万円台もあります。ただ前の世代の CPU やメモリ 8 GB の機種が多く、4 年間のレポートや授業だと途中で遅く感じるかもしれません。差額で何が変わるか、並べて見てみましょう。', score=2, feedback='安い選択肢を否定せず、違いを比べて本人に選んでもらえています。'),
   dict(id='c2', text='安いのはおすすめしません。', score=0, feedback='理由がなく、押し売りに聞こえます。'),
   dict(id='c3', text='安いのでも大丈夫ですよ。', score=1, feedback='お客様に合わせていますが、4 年使う前提での違いを伝えていません。')]),
  office_self=dict(line='Office って別に買うと高いんですよね？付いてる方がいいんですか？', options=[
   dict(id='c1', text='大学で Office が用意されない場合は、付いている機種の方が手間も少なくなります。Word と PowerPoint があれば足りるので、Outlook なしの Office Home で十分です。', score=2, feedback='必要な範囲（Word・PowerPoint）に合わせて、余計なものをすすめていません。'),
   dict(id='c2', text='Outlook も入っている上のものにしましょう。', score=0, feedback='使わない機能まですすめていて、予算を圧迫します。'),
   dict(id='c3', text='Office はなくても何とかなりますよ。', score=1, feedback='大学で用意されないなら、課題で困ります。必要かどうかの確認が先です。')]),
  heavy=dict(line='性能がいいのは分かったんですけど、重いのは嫌なんです…毎日持っていくので。', options=[
   dict(id='c1', text='このクラスの性能で約 1.3 kg は軽い方です。実際に持ってみて、いつものリュックに入れたときの感じを確かめてみませんか？', score=2, feedback='数字だけでなく、その場で確かめる方法を出せています。'),
   dict(id='c2', text='性能を考えたら、重さは我慢するしかないですね。', score=0, feedback='お客様の大事な条件を切り捨てています。'),
   dict(id='c3', text='もっと軽いのもありますが、性能は落ちます。', score=1, feedback='事実ですが、今の候補でどれくらい軽いかを先に伝えると安心につながります。')]),
 ),
 flowAsk='用途（{useShort}）と、{carryShort}かどうか、大学の案内を聞く。',
 closing='初めての自分のパソコンなので、初期設定と Microsoft アカウントの準備を案内する。',
 remember=[
  dict(key='{memReq} GB', text='大学の推奨メモリは最低ライン。後から増やせないので、長く使うほど余裕を持たせる', knowledgeId='spec-memory'),
  dict(key='Office', text='大学の Microsoft 365 が使えるなら、その分を性能に回せる', knowledgeId='soft-office', when=dict(office='m365')),
  dict(key='Office', text='大学で用意されないなら、Word と PowerPoint が入った Office Home で足りる', knowledgeId='soft-office', when=dict(office='self')),
  dict(key='重さ', text='毎日持ち運ぶ人には、重さから説明を始める', knowledgeId='form-size', when=dict(commute=['train','bike'])),
  dict(key='画面', text='家で長く使うなら、15.6 型以上の見やすい画面を優先する', knowledgeId='form-size', when=dict(commute='home')),
 ],
)
t['responses']['greet'] = [R(['大学で使うノートパソコンを探してるんですけど…','大学に入るので、パソコンを見に来ました。'])]
from extra import apply
apply(t)
save(t)
