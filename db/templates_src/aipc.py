from common import *
t = dict(
 id='aipc', title='AI パソコンが気になる会社員', difficulty=3, maxTurns=6,
 summary='40 代の会社員。{interestSummary}', situation='仕事帰りの夜。Copilot+ PC のポップを読んでいる。',
 defaultSpeaker='お客様', knownTerms=['AI','Copilot'],
 knows='「AI パソコン」という言葉、{interestKnow}', doesNotKnow='NPU・TOPS・Snapdragon と Intel の違い',
 honestWorry='AI に勝手にパソコンの中を見られないか',
 opening=['ああ、最近よく聞くので、AI パソコンってどうなのかなと思って…', 'あ、はい、AI パソコンっていうのが気になってて…'],
 params=dict(
  interest=dict(label='AI への期待', options=dict(
   caption=dict(label='会議の文字起こし・翻訳', values=dict(aiLine=['正直よくわかってなくて…会議の文字起こしとか？','海外とのオンライン会議があるので、字幕や翻訳ができたらいいなと。'], interestSummary='オンライン会議の字幕や翻訳に AI を使いたい', interestKnow='会議の文字起こしができるらしいこと', aiShort='会議の字幕や翻訳', aiNeed='会議の字幕・翻訳に AI を使いたい'), constraints=dict(needCopilot=True)),
   unsure=dict(label='よく分からないが気になる', values=dict(aiLine=['何ができるのかよく分からないんですけど、これから必要になるのかなと思って。','ニュースで見て、乗り遅れたくないなと…'], interestSummary='AI で何ができるかはよく分からないが気になる', interestKnow='「これから必要になる」という評判', aiShort='AI', aiNeed='AI で何ができるか分かっていない')),
  )),
  apps=dict(label='使うソフト・機器', options=dict(
   vpn=dict(label='会社の VPN と古いスキャナー', values=dict(appsLine='会社の VPN ソフトと、家にある古いスキャナーを使ってます。', appsShort='会社の VPN ソフトと古いスキャナー', appsNeed='会社の VPN ソフトと古いスキャナーを使う'), constraints=dict(appsCheck=True)),
   intel=dict(label='会社が Intel 搭載を指定', values=dict(appsLine='会社の決まりで、Intel の CPU のパソコンにしてくれって言われてます。', appsShort='会社の決まり', appsNeed='会社の決まりで Intel 搭載が必要'), constraints=dict(needIntel=True)),
   none=dict(label='特別なソフトなし', values=dict(appsLine='ブラウザと Office くらいで、特別なものはないです。', appsShort='使うソフト', appsNeed='特別なソフトや機器はない')),
  )),
  carry=dict(label='持ち運び', options=dict(
   trip=dict(label='出張が多い（新幹線）', values=dict(carryLine='出張が月に 2 回くらいあって、新幹線で作業します。', batteryLine='新幹線で作業することが多くて、電池は長いほうがいいです。', carryShort='出張の持ち運び', batteryReasonShort='新幹線での作業', carryNeed='出張が月 2 回。新幹線で作業する'), constraints=dict(maxWeight=1.4, minBattery=15)),
   home=dict(label='在宅勤務が中心', values=dict(carryLine='ほとんど在宅勤務です。家の中で移動するくらい。', batteryLine='家なので、電池はそんなに気にしないです。', carryNeed='在宅勤務が中心で、ほぼ持ち運ばない')),
  )),
  budget=dict(label='予算', options=dict(
   b22=dict(label='22 万円まで', values=dict(budgetLine='22 万円くらいまでかな。'), constraints=dict(budget=22)),
   b25=dict(label='25 万円まで', values=dict(budgetLine='25 万円くらいまでかな。'), constraints=dict(budget=25)),
   b30=dict(label='30 万円まで', values=dict(budgetLine='仕事で毎日使うので、30 万円くらいまでなら。'), constraints=dict(budget=30)),
  )),
 ),
 people=[dict(id='customer', name='お客様', profile='40 代の会社員。新しいもの好き。{interestSummary}。')],
 needs=[
  dict(id='interest', label='{aiNeed}', weight=2),
  dict(id='use', label='家で仕事の資料作りとオンライン会議', weight=2),
  dict(id='carry', label='{carryNeed}', weight=2),
  dict(id='apps', label='{appsNeed}', weight=2),
  dict(id='budget', label='予算の目安', weight=1),
  dict(id='current', label='5 年前のノートが重く、電池がすぐ切れる', weight=1),
 ],
 responses=dict(
  greet=[R(['AI パソコンが気になってて。','最近話題の AI パソコンを見に来ました。'])],
  ai_interest=[R('{aiLine}', ['interest'], 'key', '期待を先に聞くと、できること・できないことを正しく話せます。')],
  purpose=[R(['家で仕事の資料を作ったり、オンライン会議です。','仕事の資料作りと、オンライン会議がメインです。'], ['use'], 'key')],
  purpose_more=[R('{aiLine}', ['interest'], 'good')],
  carry=[R('{carryLine}', ['carry'], 'key', '持ち運びの多さで、重さと電池の優先度が決まります。')],
  battery=[R('{batteryLine}', ['carry'], 'key')],
  software=[R('{appsLine}', ['apps'], 'key', '使うソフトや機器は、Snapdragon（Arm）機を選ぶ前に必ず確かめます。')],
  peripherals=[R('{appsLine}', ['apps'], 'key')],
  budget=[R('{budgetLine}', ['budget'], 'good')],
  current_pc=[R('5 年前のノートで、重くて電池がすぐ切れるんです。', ['current'], 'good')],
  pain=[R('重いのと、電池がすぐ切れるのが不満ですね。', ['current'], 'good')],
  worry=[R('AI の機能って、勝手にパソコンの中を見られたりしないんですか？', [], 'good')],
  office=[R('会社の Microsoft 365 があるので、Office は要らないです。', [], 'good')],
  spec_jargon=[R('スナップ…？ちょっとそこは分からないです。', [], 'weak', '用途も使うソフトも聞かずに型番の話をすると、家で動かないソフトが出る恐れがあります。')],
  push_product=[R('えっと…何が違うのか、まだよく分かってなくて。', [], 'weak', '何に AI を使いたいかを聞く前にすすめると、期待とずれます。')],
 ),
 candidates=[
  C('a','14 型 Copilot+ PC A（Intel）','Core Ultra 7 355（NPU 約 50 TOPS）',3,16,512,25.8,'25 万円台',14,1.2,'none',18, copilot=True, maker='intel'),
  C('b','14 型 Copilot+ PC B（Snapdragon）','Snapdragon X2 Elite（NPU 80 TOPS）',3,16,1000,26.8,'26 万円台',14,1.2,'none',22, copilot=True, arch='arm', maker='qualcomm'),
  C('c','16 型スタンダード C','Core i7-1355U（第 13 世代・NPU なし）',3,16,512,17.8,'17 万円台',16,1.9,'none',9, maker='intel'),
  C('d','14 型 Copilot+ PC D（AMD）','Ryzen AI 7 445（NPU 最大 60 TOPS 級）',3,16,512,22.8,'22 万円台',14,1.3,'none',16, copilot=True, maker='amd'),
  C('e','13 型 Copilot+ PC E（Snapdragon）','Snapdragon X2 Plus',2,16,512,18.8,'18 万円台',13,1.2,'none',18, copilot=True, arch='arm', maker='qualcomm'),
  C('f','14 型 Copilot+ PC F（Intel）','Core Ultra 5 325（シリーズ3）',2,16,512,21.8,'21 万円台',14,1.25,'none',17, copilot=True, maker='intel'),
 ],
 constraints=dict(minMem=16, minTier=2),
 values=dict(memReasonShort='仕事で快適に使う量', tierReasonShort='仕事の資料作りと会議'),
 variants=[
  dict(id='a', title='標準：字幕に興味・VPN と古いスキャナー・出張', difficulty=3, params=dict(interest='caption',apps='vpn',carry='trip',budget='b25'), concern='privacy', firstKeys=['battery','arm']),
  dict(id='b', title='会社が Intel 指定・在宅中心', difficulty=2, params=dict(interest='caption',apps='intel',carry='home',budget='b22'), concern='copilot', firstKeys=['arm','copilot']),
  dict(id='c', title='よく分からない・特別なソフトなし', difficulty=2, params=dict(interest='unsure',apps='none',carry='trip',budget='b22'), concern='copilot', firstKeys=['battery']),
  dict(id='d', title='出張・予算 30 万円・ソフトの確認が要る', difficulty=3, params=dict(interest='unsure',apps='vpn',carry='trip',budget='b30'), concern='privacy', firstKeys=['arm']),
 ],
 concerns=dict(
  privacy=dict(line='AI の機能って、勝手にパソコンの中を見られたりしないんですか？', options=[
   dict(id='c1', text='画面を記録して探す Recall は、ご自分でオンにしない限り動きません。止めたり記録を消したりもできるので、設定画面を一緒に見てみましょう。', score=2, feedback='何がどう動くかを具体的に伝え、その場で確かめられます。'),
   dict(id='c2', text='マイクロソフトの製品なので大丈夫です。', score=0, feedback='根拠になっていません。'),
   dict(id='c3', text='心配でしたら、AI の機能は使わなければいいだけです。', score=1, feedback='選べることは伝わりますが、どう守られているかの説明がありません。')]),
  copilot=dict(line='今のパソコンでも Copilot って使えるんですか？わざわざ買う意味あります？', options=[
   dict(id='c1', text='Copilot のチャットは今のパソコンでも使えます。Copilot+ PC は、それに加えて会議の字幕や翻訳などが PC の中で動きます。何に使いたいかで、買う意味があるか一緒に考えましょう。', score=2, feedback='正しい事実を伝え、お客様の目的に合わせて判断できるようにしています。'),
   dict(id='c2', text='Copilot+ PC でないと Copilot は使えません。', score=0, feedback='誤りです。不正確な説明は信頼を落とします。'),
   dict(id='c3', text='これからは AI の時代なので、買っておいて損はないですよ。', score=1, feedback='あおりに近く、お客様の目的との関係を説明していません。')]),
 ),
 flowAsk='AI に何を期待しているかと用途、持ち運び、使うソフトや機器、予算を聞く。',
 closing='「Copilot のチャットは今の PC でも使える」と正しく伝え、プライバシーの不安には設定を見せて答える。',
 remember=[
  dict(key='Copilot', text='Copilot のチャットは今の PC でも使える。言い間違えない', knowledgeId='ai-copilotplus'),
  dict(key='Arm', text='Snapdragon 機は、使うソフトと古い機器が動くか先に確かめる', knowledgeId='ai-snapdragon', when=dict(apps=['vpn','intel'])),
  dict(key='電池', text='出張が多い人には、動画再生時の電池の値で比べて伝える', knowledgeId='form-battery', when=dict(carry='trip')),
  dict(key='Recall', text='画面を記録する機能は自分でオンにしない限り動かない', knowledgeId='ai-recall'),
 ],
)
from extra import apply
apply(t)
save(t)
