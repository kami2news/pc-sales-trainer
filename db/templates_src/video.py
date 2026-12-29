from common import *
t = dict(
 id='video', title='動画編集を始めたい 20 代', difficulty=2, maxTurns=7,
 summary='20 代の会社員。{goal}', situation='休日の夕方。ゲーミングノートとモバイルノートの間を行き来している。',
 defaultSpeaker='お客様', knownTerms=['GPU','メモリ','SSD','GB','TB','CPU','スペック'],
 knows='{softwareName} の名前、GPU が大事らしいこと', doesNotKnow='ノート用の GPU の型番ごとの違い',
 honestWorry='{worryShort}',
 opening=['あ、はい、動画編集を始めたくて、どれくらいの性能が要るのか見てたんです。', 'あ、YouTube 用の動画を作りたくて、それで見てました。'],
 params=dict(
  footage=dict(label='素材', options=dict(
   k4=dict(label='4K の素材', values=dict(useLine=['旅行の動画を YouTube に上げたくて。素材はスマホとアクションカメラで撮った 4K です。','4K で撮った旅行の動画を編集したいんです。'], useShort='4K 動画の編集', goal='4K の旅行動画を YouTube に上げたい', memReasonShort='4K の素材を並べて編集する量', ssdReasonShort='4K の素材', dataLine='旅行 1 回で 100 GB くらいあるかも…'), constraints=dict(needGpu=True, minMem=32, minSsd=1000)),
   fhd=dict(label='フル HD の素材', values=dict(useLine=['スマホで撮った日常の動画を、フル HD で短く編集したいです。','Vlog みたいな短い動画を作りたいです。画質はフル HD で十分です。'], useShort='フル HD の短い動画の編集', goal='フル HD の Vlog を作りたい', memReasonShort='フル HD の編集に足りる量', ssdReasonShort='動画の素材', dataLine='1 本で 10 GB くらいだと思います。'), constraints=dict(minMem=16, minSsd=512, minTier=3)),
  )),
  software=dict(label='編集ソフト', options=dict(
   davinci=dict(label='DaVinci Resolve（無料版）', values=dict(softwareName='DaVinci Resolve', softwareLine='DaVinci Resolve の無料版を使おうと思ってます。')),
   premiere=dict(label='Premiere Pro（月額）', values=dict(softwareName='Premiere Pro', softwareLine='Premiere Pro を月額で使おうと思ってます。会社の先輩が使ってて。')),
  )),
  place=dict(label='使う場所', options=dict(
   home=dict(label='家の机だけ', values=dict(carryLine='家だけです。机はけっこう広いです。', placeLine='自分の部屋の机です。けっこう広いです。', placeNeed='家の机だけで使う')),
   cafe=dict(label='カフェにも持っていく', values=dict(carryLine='週末はカフェで編集したいので、持ち歩きます。', placeLine='家とカフェですね。', placeNeed='週末はカフェに持ち歩く', carryShort='カフェへの持ち歩き'), constraints=dict(maxWeight=1.7)),
  )),
  monitor=dict(label='モニター', options=dict(
   yes=dict(label='27 型モニターあり', values=dict(monitorLine='27 インチのモニターがあります。HDMI でつながれば。', monitorNeed='27 型のモニターを持っている')),
   no=dict(label='モニターなし', values=dict(monitorLine='モニターは持ってないです。', monitorNeed='モニターは持っていない'), constraints=dict(needMonitor=True)),
  )),
  budget=dict(label='予算', options=dict(
   b25=dict(label='25 万円まで', values=dict(budgetLine='25 万円くらいまでで考えてます。'), constraints=dict(budget=25)),
   b30=dict(label='30 万円まで', values=dict(budgetLine='30 万円くらいまでで考えてます。'), constraints=dict(budget=30)),
   b35=dict(label='35 万円まで', values=dict(budgetLine='いいものを買いたいので、35 万円までは出せます。'), constraints=dict(budget=35)),
  )),
  game=dict(label='ゲーム', options=dict(
   yes=dict(label='たまにゲーム', values=dict(gameLine='たまに Steam で少し。', worryShort='ゲーミング PC はファンがうるさいのでは')),
   no=dict(label='ゲームはしない', values=dict(gameLine='ゲームはしないです。', worryShort='ゲーミング PC はファンがうるさいのでは')),
  )),
 ),
 people=[dict(id='customer', name='お客様', profile='20 代の会社員。{goal}。用語は少し分かる。')],
 needs=[
  dict(id='use', label='用途：{useShort}', weight=2),
  dict(id='software', label='{softwareName} を使う予定', weight=1),
  dict(id='place', label='{placeNeed}', weight=1),
  dict(id='monitor', label='{monitorNeed}', weight=1),
  dict(id='storage', label='素材の量：{dataLine}', weight=2),
  dict(id='budget', label='予算の目安', weight=2),
  dict(id='office', label='Office は要らない（仕事は会社の PC）', weight=1),
 ],
 responses=dict(
  greet=[R(['動画編集を始めたくて。','動画編集用のパソコンを見に来ました。'])],
  purpose=[R('{useLine}', ['use'], 'key', '素材の画質が分かると、GPU とメモリがどれだけ要るか判断できます。')],
  purpose_more=[R('{gameLine}', [], 'good')],
  software=[R('{softwareLine}', ['software'], 'good', 'ソフトが決まっていれば、その推奨環境に合わせて提案できます。')],
  carry=[R('{carryLine}', ['place'], 'good', '持ち運ぶかどうかで、ゲーミングノートか軽いクリエイター向けかが変わります。')],
  place=[R('{placeLine}', ['place'], 'good')],
  peripherals=[R('{monitorLine}', ['monitor'], 'good', 'モニターの有無で、デスクトップも選べるかが変わります。')],
  data=[R('{dataLine}', ['storage'], 'key', '保存容量と、外付け SSD の提案の根拠になります。')],
  budget=[R('{budgetLine}', ['budget'], 'key', '性能の上限が決まり、比べる機種を絞れます。')],
  game=[R('{gameLine}', [], 'good')],
  office=[R('仕事は会社のパソコンなので、いらないです。', ['office'], 'good', 'Office を外して、その分を性能に回せます。')],
  spec_jargon=[R('GPU は大事って聞きました。ほかはよく分からないです。', [], 'good', 'このお客様は用語を少し知っています。ただ、用途から聞いた方が確実です。')],
  current_pc=[R('今は会社のパソコンしかないです。', [], 'good')],
  worry=[R('ゲーミング PC って、ファンの音がうるさくないですか？', [], 'good')],
  battery=[R('カフェで 2〜3 時間使えれば十分です。', ['place'], 'good', when=dict(place='cafe')), R('家なので、あまり気にしないです。', ['place'], 'good')],
  push_product=[R('軽さはあんまり…家で使うので。', [], 'weak', '聞く前にすすめると、用途とずれた提案になります。', when=dict(place='home')), R('えっと、まず何が要るのか知りたくて…', [], 'weak', '聞く前にすすめると、用途とずれた提案になります。')],
 ),
 candidates=[
  C('a','16 型ゲーミングノート A','Core Ultra 7 255HX',3,32,1000,29.8,'29 万円台',16,2.3,'none',6, gpuName='GeForce RTX 5060 Laptop GPU'),
  C('b','14 型モバイル B','Core Ultra 7 355（シリーズ3）',3,16,512,25.8,'25 万円台',14,1.1,'none',18),
  C('c','タワー型デスクトップ C','Core Ultra 7 265（デスクトップ）',3,32,2000,34.8,'34 万円台',0,None,'none',None, kind='desktop', gpuName='GeForce RTX 5070'),
  C('d','14 型クリエイターノート D','Core Ultra 7 355（シリーズ3）',3,32,1000,32.8,'32 万円台',14,1.6,'none',10, gpuName='GeForce RTX 5050 Laptop GPU'),
  C('e','15.6 型ゲーミングノート E','Core 7 240H',2,16,512,22.8,'22 万円台',15.6,2.1,'none',5, gpuName='GeForce RTX 5050 Laptop GPU'),
  C('f','14 型スタンダード F','Core Ultra 7 355（シリーズ3）',3,16,1000,20.8,'20 万円台',14,1.4,'none',14),
 ],
 constraints=dict(office='none'),
 values=dict(officeExtraShort='仕事は会社の PC で、Office は要らない', officeNoneReason='Office を付けない分、性能に予算を回せる'),
 variants=[
  dict(id='a', title='標準：4K・家の机・モニターあり', difficulty=2, params=dict(footage='k4',software='davinci',place='home',monitor='yes',budget='b30',game='yes'), concern='noise', firstKeys=['gpu']),
  dict(id='b', title='4K・カフェにも持ち歩く', difficulty=3, params=dict(footage='k4',software='premiere',place='cafe',monitor='yes',budget='b35',game='no'), concern='weight', firstKeys=['gpu','weight']),
  dict(id='c', title='フル HD の Vlog・予算 25 万円', difficulty=2, params=dict(footage='fhd',software='davinci',place='cafe',monitor='no',budget='b25',game='no'), concern='enough', firstKeys=['tier']),
  dict(id='d', title='4K・モニターなし・予算 35 万円', difficulty=3, params=dict(footage='k4',software='davinci',place='home',monitor='no',budget='b35',game='yes'), concern='desktop', firstKeys=['gpu']),
 ],
 concerns=dict(
  noise=dict(line='ゲーミング PC って、ファンの音がうるさくないですか？', options=[
   dict(id='c1', text='編集の書き出し中はファンが回ります。静音モードで抑えられるので、展示機に負荷をかけた音を一緒に聞いてみましょう。', score=2, feedback='事実を伝えたうえで、その場で確かめる方法を出せています。'),
   dict(id='c2', text='全然うるさくないですよ。', score=0, feedback='事実と違う可能性があり、家で音に気づいたときに不満になります。'),
   dict(id='c3', text='デスクトップなら本体を机の下に置けるので、音は気になりにくいです。ただ予算を少し超えます。', score=1, feedback='選択肢として正しいですが、まず本命の音を確かめていません。')]),
  weight=dict(line='GPU 付きだと、やっぱり重いですよね？カフェに持っていけますかね…', options=[
   dict(id='c1', text='この機種は GPU 付きで約 1.6 kg と、ゲーミングノートより 700 g ほど軽いです。AC アダプターも合わせて持ってみて、いつものバッグで確かめませんか？', score=2, feedback='数字で比べ、その場で確かめる方法も出せています。'),
   dict(id='c2', text='重いのは仕方ないです。', score=0, feedback='お客様の大事な条件を切り捨てています。'),
   dict(id='c3', text='カフェでは軽い作業だけにすればいいですよ。', score=1, feedback='使い方の提案ですが、お客様のやりたいことを狭めています。')]),
  enough=dict(line='フル HD なら、GPU なしでも本当に大丈夫なんですか？', options=[
   dict(id='c1', text='フル HD の短い動画なら、性能の高い CPU とメモリ 16 GB で編集できます。もし 4K に広げたくなったら、そのときは GPU 付きが必要になります。', score=2, feedback='今の用途で足りる理由と、足りなくなる条件の両方を伝えています。'),
   dict(id='c2', text='GPU があった方が絶対いいですよ。', score=0, feedback='用途に合わない上位機をすすめ、予算を超えさせます。'),
   dict(id='c3', text='たぶん大丈夫だと思います。', score=1, feedback='根拠がなく、お客様は判断できません。')]),
  desktop=dict(line='デスクトップの方が速いって聞くんですけど、ノートでいいんですか？', options=[
   dict(id='c1', text='同じ予算ならデスクトップの方が速いです。ただモニターをお持ちでないので、モニター代を足すと予算を超えます。家だけで使うなら、モニターを足したデスクトップか、今のノートかを並べて比べましょう。', score=2, feedback='事実を認めたうえで、モニター代を含めた総額で比べています。'),
   dict(id='c2', text='ノートの方が便利なので、ノートにしましょう。', score=0, feedback='お客様の疑問に答えていません。'),
   dict(id='c3', text='デスクトップの方が速いので、そちらにしますか？', score=1, feedback='事実ですが、モニターがないことを見落としています。')]),
 ),
 flowAsk='素材の画質（{useShort}）と編集ソフト、使う場所、モニターの有無、素材の量、予算を聞く。',
 closing='素材が増えたときのために、外付け SSD での保存のしかたも案内する。',
 remember=[
  dict(key='GPU', text='4K 編集は専用 GPU が効く。内蔵 GPU では厳しい', knowledgeId='spec-gpu', when=dict(footage='k4')),
  dict(key='フル HD', text='フル HD の短い動画なら、GPU なしでも性能の高い CPU で編集できる', knowledgeId='spec-cpu', when=dict(footage='fhd')),
  dict(key='メモリ', text='4K の素材を並べるならメモリは 32 GB が安心', knowledgeId='spec-memory', when=dict(footage='k4')),
  dict(key='モニター', text='デスクトップはモニター代も含めて総額で比べる', knowledgeId='form-types', when=dict(monitor='no')),
  dict(key='外付け', text='素材は外付け SSD に分けると容量に困らない', knowledgeId='spec-storage'),
 ],
)
from extra import apply
apply(t)
save(t)
