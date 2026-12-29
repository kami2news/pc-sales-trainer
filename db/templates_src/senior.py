from common import *
t = dict(
 id='senior', title='Windows 10 から買い替えたい年配のお客様', difficulty=2, maxTurns=6,
 summary='{who_summary}', situation='平日の昼。{who_scene}',
 defaultSpeaker='お客様', knownTerms=['Windows'],
 knows='ニュースで「Windows 10 のサポートが終わった」と聞いた', doesNotKnow='メモリ・SSD・Copilot+ PC・ESU などの言葉',
 honestWorry='新しくして使い方が分からなくなること／{dataWorry}',
 opening=['ああ、Windows 10 がもう終わったって聞いてね、買い替えたほうがいいのかと思って。', 'ああ、うちのパソコンが古くなってね、新しいのを見に来たんだよ。'],
 params=dict(
  who=dict(label='来店者', options=dict(
   man=dict(label='70 代の男性（1 人）', values=dict(who_summary='70 代の男性。10 年使ったノートの買い替え', who_scene='新聞の切り抜きを持って、売り場の入口で立ち止まっている。', partnerLine='わたしと家内だね。家内はほとんど写真を見るだけ。')),
   couple=dict(label='70 代の夫婦', values=dict(who_summary='70 代の夫婦。10 年使ったノートの買い替え', who_scene='夫婦で、大きな画面の機種の前で話している。', partnerLine='2 人で使うよ。家内は料理のレシピを見るのに使ってる。')),
   woman=dict(label='60 代の女性（1 人）', values=dict(who_summary='60 代の女性。10 年使ったノートの買い替え', who_scene='娘に勧められて、メモを持って来店した。', partnerLine='わたし 1 人で使います。')),
  )),
  eyes=dict(label='画面の見やすさ', options=dict(
   big=dict(label='字が小さくて目が疲れる', values=dict(painLine=['字が小さくてね、目が疲れるんだ。あと、とにかく遅い。','最近は目が悪くなって、字が見づらいんだよ。動きも遅いし。'], screenLine='大きい方がいいね。今のは字が小さくて目が疲れるんだ。', sizeReasonShort='目が疲れやすい人', eyesNeed='画面の文字が小さくて目が疲れる'), constraints=dict(minSize=15.5)),
   normal=dict(label='特に不満なし（遅いだけ）', values=dict(painLine=['とにかく遅くてね。電源を入れてもなかなか動かない。','動きが遅いのが一番困ってるね。'], screenLine='今くらいの大きさで十分だよ。', eyesNeed='動きが遅いのが一番の不満')),
  )),
  place=dict(label='置き場所', options=dict(
   wide=dict(label='居間の広い机', values=dict(placeLine='居間の机だね。わりと広いよ。', carryLine='いや、居間の机に置きっぱなしだよ。', placeShort='居間の広い机')),
   narrow=dict(label='狭い机・たまに移動', values=dict(placeLine='台所の横の小さい机でね。使わないときは片付けるんだ。', carryLine='使わないときは棚にしまうよ。', placeShort='狭い机や片付ける使い方'), constraints=dict(maxSize=16)),
  )),
  printer=dict(label='プリンター', options=dict(
   old=dict(label='古いプリンターを使う', values=dict(printerLine='プリンターがあるよ。5、6 年前に買ったやつ。そのまま使えるのかな。', appsShort='5、6 年前のプリンター', printerNeed='5、6 年前のプリンターをそのまま使いたい'), constraints=dict(appsCheck=True)),
   none=dict(label='プリンターなし', values=dict(printerLine='プリンターはないよ。年賀状はお店に頼んでる。', printerNeed='プリンターは使わない')),
  )),
  office=dict(label='Office', options=dict(
   word=dict(label='Word で町内会のお知らせ', values=dict(officeLine='Word で町内会のお知らせを作るくらいかな。', officeNeedShort='町内会のお知らせづくり', useExtra='、町内会のお知らせを Word で'), constraints=dict(office='home')),
   mail=dict(label='Outlook でメール', values=dict(officeLine='メールは Outlook ってやつで見てるよ。あれがないと困る。', officeNeedShort='いつものメール', useExtra=''), constraints=dict(office='hb')),
  )),
  budget=dict(label='予算', options=dict(
   b20=dict(label='20 万円まで', values=dict(budgetLine='20 万円くらいで何とかならないかね。'), constraints=dict(budget=20)),
   b25=dict(label='25 万円まで', values=dict(budgetLine='25 万円くらいまでなら考えるよ。'), constraints=dict(budget=25)),
   b30=dict(label='30 万円まで', values=dict(budgetLine='長く使うから、30 万円くらいまでなら出すよ。'), constraints=dict(budget=30)),
  )),
  help=dict(label='頼れる人', options=dict(
   none=dict(label='近くに頼れる人がいない', values=dict(setupLine='自信ないね。息子も遠くに住んでるし。', dataWorry='写真が消えること')),
   son=dict(label='息子が近くにいる', values=dict(setupLine='息子が近くにいるから、たぶん手伝ってくれるよ。', dataWorry='写真が消えること')),
  )),
 ),
 people=[dict(id='customer', name='お客様', profile='{who_summary}。ていねいだが、カタカナ語は苦手。')],
 needs=[
  dict(id='reason', label='10 年使っていて遅い。サポート終了のニュースが気になった', weight=1),
  dict(id='use', label='用途：メール・ネット・孫の写真{useExtra}', weight=2),
  dict(id='place', label='置き場所：{placeShort}', weight=1),
  dict(id='eyes', label='{eyesNeed}', weight=2),
  dict(id='data', label='写真とメールを必ず移したい', weight=2),
  dict(id='printer', label='{printerNeed}', weight=1),
  dict(id='support', label='設定の手助け：{setupLine}', weight=2),
  dict(id='budget', label='予算の目安', weight=1),
 ],
 responses=dict(
  greet=[R(['パソコンを買い替えようと思ってね。','新しいパソコンを見たいんだけど。'])],
  current_pc=[R(['10 年くらいかな。最近は電源を入れてもなかなか動かなくてね。','もう 10 年使ってるよ。Windows 10 ってやつ。'], ['reason'], 'good', '買い替えの理由が分かると、何を一番よくするかが決まります。')],
  pain=[R('{painLine}', ['eyes','reason'], 'key', '不満を聞くと、説明の最初に話すことが決まります。')],
  purpose=[R(['メールとインターネット。あとは孫の写真を見たり。','メールと、孫の写真を見るのが一番だね。'], ['use'], 'key', '用途が分かると、必要以上に高い性能をすすめずに済みます。')],
  purpose_more=[R('{officeLine}', ['use'], 'good')],
  carry=[R('{carryLine}', ['place'], 'good', '置き場所が分かると、画面の大きさや一体型を選べます。')],
  place=[R('{placeLine}', ['place'], 'good')],
  screen=[R('{screenLine}', ['eyes'], 'key')],
  data=[R(['それは絶対。写真が全部入ってるから。','写真とメールは全部残したいね。'], ['data'], 'key', 'データ移行は、このお客様にとって購入の条件です。')],
  peripherals=[R('{printerLine}', ['printer'], 'good', '型番を聞けば、新しい Windows で使えるか確認できます。')],
  setup=[R('{setupLine}', ['support'], 'key', '設定の不安が分かると、設定サービスの案内が「押し売り」でなく「助け」になります。')],
  experience=[R('メールくらいはできるけど、設定とかはさっぱりだね。', ['support'], 'good')],
  budget=[R('{budgetLine}', ['budget'], 'good')],
  user=[R('{partnerLine}', [], 'good')],
  office=[R('{officeLine}', ['use'], 'good')],
  worry=[R('新しいのにしても、使い方が変わって分からなくなったら困るんだよね。', ['support'], 'good')],
  ai_interest=[R('AI？よく分からないけど、難しいのはいいよ。', [], 'weak', '用途に関係ない最新機能から話すと、「自分には難しい」と感じさせます。')],
  deadline=[R('急がないけど、年賀状の前には何とかしたいね。', [], 'good')],
  years=[R('まあ、また 10 年は使いたいね。', [], 'good')],
  smartphone=[R('らくらくスマホを使ってるよ。孫の写真はスマホにも来るんだ。', ['use'], 'good')],
  security=[R('最近、変なメールが来るから、それは心配だね。', [], 'good')],
  warranty=[R('長く使うから、保証はあった方がいいね。', [], 'good')],
 ),
 candidates=[
  C('a','16 型スタンダード A','Core Ultra 5 325（シリーズ3）',2,16,512,21.8,'21 万円台',16,1.8,'hb',8),
  C('b','14 型モバイル B','Snapdragon X2 Plus',2,16,512,23.8,'23 万円台',14,1.2,'hb',20, arch='arm', copilot=True),
  C('c','23.8 型一体型 C','Core 5 330（シリーズ3）',2,16,1000,24.8,'24 万円台',23.8,None,'hb',None, kind='aio'),
  C('d','15.6 型スタンダード D','Core 5 320（シリーズ3）',2,16,512,17.8,'17 万円台',15.6,1.7,'home',8),
  C('e','27 型一体型 E','Core Ultra 7 355（シリーズ3）',3,32,1000,31.8,'31 万円台',27,None,'hb',None, kind='aio'),
  C('f','14 型スタンダード F','Core 5 320（シリーズ3）',2,8,256,13.8,'13 万円台',14,1.4,'home',9),
  C('g','15.6 型スタンダード G','Core 5 320（シリーズ3）',2,16,512,19.8,'19 万円台',15.6,1.7,'hb',8),
 ],
 constraints=dict(minMem=16),
 values=dict(memReasonShort='長く快適に使う目安'),
 variants=[
  dict(id='a', title='標準：目が疲れる・古いプリンター', difficulty=2, params=dict(who='man',eyes='big',place='wide',printer='old',office='word',budget='b25',help='none'), concern='change', firstKeys=['size']),
  dict(id='b', title='Outlook が必須・予算 20 万円', difficulty=2, params=dict(who='woman',eyes='normal',place='wide',printer='none',office='mail',budget='b20',help='son'), concern='mail', firstKeys=['office']),
  dict(id='c', title='夫婦で大画面・予算 30 万円', difficulty=1, params=dict(who='couple',eyes='big',place='wide',printer='none',office='mail',budget='b30',help='none'), concern='big', firstKeys=['size'], preferBy='size'),
  dict(id='d', title='狭い机で片付ける', difficulty=3, params=dict(who='man',eyes='big',place='narrow',printer='old',office='word',budget='b20',help='son'), concern='change', firstKeys=['size','sizemax']),
  dict(id='e', title='ESU で様子見したい', difficulty=3, params=dict(who='man',eyes='normal',place='wide',printer='old',office='word',budget='b20',help='none'), concern='esu', firstKeys=['budget']),
 ],
 concerns=dict(
  change=dict(line='新しいのにしても、使い方が変わって分からなくなったら困るんだよね。', options=[
   dict(id='c1', text='Windows 11 は 10 とほとんど同じなので、すぐ慣れますよ。', score=1, feedback='安心させたいのは良いですが、変わる点を言わないと家で戸惑います。'),
   dict(id='c2', text='スタートボタンが真ん中に移るなど、少し変わるところがあります。よく使うメールと写真の開き方を、お渡しのときに一緒に確認しましょう。', score=2, feedback='変わる点を正直に伝え、使い始めの手助けまで約束できています。'),
   dict(id='c3', text='慣れるまでは大変かもしれませんね…', score=0, feedback='共感だけで、不安を減らす手段がありません。')]),
  mail=dict(line='今のメールって、新しいパソコンでもそのまま見られるの？', options=[
   dict(id='c1', text='Outlook が入った機種なので、同じように使えます。メールの設定はアカウントの情報が要るので、プロバイダの書類をお持ちいただければ、設定サービスで移せます。', score=2, feedback='使えることと、必要な準備（アカウント情報）を具体的に伝えています。'),
   dict(id='c2', text='メールは全部自動で移りますよ。', score=0, feedback='メールの種類によっては設定が要ります。言い切りは後で困らせます。'),
   dict(id='c3', text='メールのことは、プロバイダに聞いてください。', score=1, feedback='間違いではないですが、店でできる手助けを先に伝えると安心します。')]),
  big=dict(line='大きいのは見やすいけど、置き場所に困らないかね？', options=[
   dict(id='c1', text='机の幅と奥行きを教えていただければ、置けるか一緒に確かめます。仕様表に幅と奥行きが載っているので、その場で比べられます。', score=2, feedback='数字と確かめ方を出し、買ってから困ることを防いでいます。'),
   dict(id='c2', text='たぶん大丈夫ですよ。', score=0, feedback='根拠がなく、置けなかったときに困らせます。'),
   dict(id='c3', text='心配なら小さいノートにしますか？', score=1, feedback='選択肢を出せていますが、まず置けるかを確かめる方が先です。')]),
  esu=dict(line='ニュースで、あと 1 年くらい使えるって聞いたけど、今買わなくてもいいのかね？', options=[
   dict(id='c1', text='はい、今の Windows 10 も申し込めば 2027 年 10 月 12 日まで安全のための更新を受けられます。ただ動きが遅いのは変わらないので、困っていることに合わせて時期を決めましょう。', score=2, feedback='正しい期限を伝え、あおらずに判断の材料を出せています。'),
   dict(id='c2', text='もう危ないので、今すぐ替えた方がいいですよ。', score=0, feedback='不安をあおっていて、事実とも合いません。'),
   dict(id='c3', text='まだ使えるので、急がなくて大丈夫です。', score=1, feedback='事実ですが、遅さという今の困りごとへの答えになっていません。')]),
 ),
 flowAsk='買い替えの理由と用途を聞き、画面の見やすさ・置き場所・データ・プリンター・設定の不安を確かめる。',
 closing='写真とメールの移し方と、初期設定の手助けを先に約束する。',
 remember=[
  dict(key='画面', text='目が疲れる人には、大きく映り込みの少ない画面から話す', knowledgeId='form-size', when=dict(eyes='big')),
  dict(key='移行', text='写真とメールは「絶対に残したい」もの。移し方を先に約束する', knowledgeId='after-migration'),
  dict(key='プリンター', text='古いプリンターは型番で Windows 11 の対応を確かめる。Arm の機種は特に注意', knowledgeId='ai-snapdragon', when=dict(printer='old')),
  dict(key='Outlook', text='Outlook でメールを見ている人には Office Home & Business', knowledgeId='soft-office', when=dict(office='mail')),
  dict(key='ESU', text='Windows 10 は 2027/10/12 まで ESU で更新を受けられる。あおらない', knowledgeId='soft-win10'),
 ],
)
from extra import apply
apply(t)
save(t)
