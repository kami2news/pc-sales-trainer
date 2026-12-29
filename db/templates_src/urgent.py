from common import *
t = dict(
 id='urgent', title='急いでいる個人事業主', difficulty=3, maxTurns=5,
 summary='50 代の個人事業主。今朝パソコンが起動しなくなった', situation='開店直後。少し焦った様子で、ノートの棚を見ていた。',
 defaultSpeaker='お客様', knownTerms=['Outlook','Excel','OneDrive'],
 knows='{officeKnow}・会計ソフトを毎日使う', doesNotKnow='データの取り出し方、ライセンスの移し方',
 honestWorry='{deadlineWorry}／会計ソフトがすぐ入るか',
 opening=['あ、助かります、パソコンが壊れちゃって、すぐ使えるのがほしいんです。', 'あ、はい、急ぎで要るんです、今朝から動かなくて。'],
 params=dict(
  deadline=dict(label='期限', options=dict(
   tomorrow=dict(label='明日の朝', values=dict(deadlineLine=['明日の朝です。請求書を出さないといけなくて。','明日の朝には使えないと困るんです。'], deadlineShort='明日の朝', deadlineWorry='明日の請求書に間に合うか', deadlineNeed='明日の朝から使う。請求書を出す'), constraints=dict(needStock=True)),
   week=dict(label='来週まで', values=dict(deadlineLine=['来週の月曜までに使えれば大丈夫です。','今週中に何とかなれば。'], deadlineShort='来週', deadlineWorry='来週の締めに間に合うか', deadlineNeed='来週の月曜までに使えればよい')),
  )),
  office=dict(label='Office', options=dict(
   outlook=dict(label='Outlook と Excel', values=dict(officeKnow='Outlook・Excel', useLine='Outlook でメール、Excel で請求書、あとは会計ソフトです。', officeNeedShort='Outlook のメール', officeLine='Outlook と Excel は毎日使います。'), constraints=dict(office='hb')),
   excel=dict(label='Excel だけ（メールは Gmail）', values=dict(officeKnow='Excel と Gmail', useLine='Excel で請求書、メールは Gmail です。あとは会計ソフト。', officeNeedShort='Excel の請求書', officeLine='Excel は使います。メールは Gmail なので Outlook は要らないです。'), constraints=dict(office='home')),
  )),
  data=dict(label='データ', options=dict(
   onedrive=dict(label='一部が OneDrive', values=dict(dataLine='わからないんです。一部は OneDrive に入ってたと思うけど…', dataNeed='データの状態は不明。一部は OneDrive')),
   backup=dict(label='外付けにバックアップあり', values=dict(dataLine='先月、外付けのハードディスクにバックアップを取りました。', dataNeed='先月の外付けバックアップがある')),
  )),
  place=dict(label='使う場所', options=dict(
   office=dict(label='事務所の机', values=dict(carryLine='事務所で使うだけです。', placeNeed='事務所の机で使う')),
   visit=dict(label='取引先に持ち歩く', values=dict(carryLine='取引先に持っていくことも多いです。', placeNeed='取引先に持ち歩く', carryShort='取引先への持ち歩き'), constraints=dict(maxWeight=1.4)),
  )),
  budget=dict(label='予算', options=dict(
   b15=dict(label='15 万円まで', values=dict(budgetLine='なるべく抑えたいです。15 万円くらいで。'), constraints=dict(budget=15)),
   b18=dict(label='18 万円まで', values=dict(budgetLine='なるべく抑えたいけど、仕事が止まるのが一番困る。18 万円くらいまで。'), constraints=dict(budget=18)),
  )),
 ),
 people=[dict(id='customer', name='お客様', profile='50 代の個人事業主。今朝パソコンが起動しなくなった。少し焦っている。')],
 needs=[
  dict(id='urgent', label='{deadlineNeed}', weight=2),
  dict(id='use', label='用途：{useLine}', weight=2),
  dict(id='data', label='{dataNeed}', weight=2),
  dict(id='setup', label='メールや会計ソフトの設定に自信がない', weight=2),
  dict(id='budget', label='予算の目安', weight=1),
  dict(id='place', label='{placeNeed}', weight=1),
 ],
 responses=dict(
  greet=[R(['パソコンが壊れちゃって…','急ぎでパソコンを探してます。'])],
  deadline=[R('{deadlineLine}', ['urgent'], 'key', '期限が最優先の条件だと分かり、在庫の機種に絞れます。')],
  pain=[R('今朝から電源を入れても動かないんです。', ['urgent'], 'good')],
  purpose=[R('{useLine}', ['use'], 'key', 'Office の種類と、会計ソフトの移行の確認が必要だと分かります。')],
  software=[R('{useLine}', ['use'], 'key')],
  office=[R('{officeLine}', ['use'], 'good')],
  data=[R('{dataLine}', ['data'], 'key', '今日戻せるデータと、別に相談すべきデータを分けて話せます。')],
  setup=[R('前は業者の人にやってもらったから、自信ないです。', ['setup'], 'key', '明日使えるかは設定次第です。設定サービスの案内につながります。')],
  budget=[R('{budgetLine}', ['budget'], 'good')],
  carry=[R('{carryLine}', ['place'], 'good')],
  place=[R('{carryLine}', ['place'], 'good')],
  current_pc=[R('6 年前のノートです。今朝から動かなくなって。', ['urgent'], 'good')],
  push_product=[R('今日は性能より、すぐ使えるかなんです。', [], 'weak', '急いでいるお客様に、目的と関係ない機種をすすめています。')],
 ),
 candidates=[
  C('a','15.6 型スタンダード A','Core 5 320（シリーズ3）',2,16,512,17.8,'17 万円台',15.6,1.7,'hb',8, stock=True),
  C('b','14 型モバイル B','Core Ultra 7 355（シリーズ3）',3,16,512,21.8,'21 万円台',14,1.2,'hb',15, stock=False, arrive='3 日'),
  C('c','15.6 型スタンダード C','Core 5 320（シリーズ3）',2,16,512,13.8,'13 万円台',15.6,1.7,'none',8, stock=True),
  C('d','14 型モバイル D','Core 5 330（シリーズ3）',2,16,512,16.8,'16 万円台',14,1.3,'home',12, stock=True),
  C('e','13.3 型 軽量 E','Core Ultra 5 325（シリーズ3）',2,16,512,18.8,'18 万円台',13.3,1.0,'hb',14, stock=False, arrive='5 日'),
  C('f','15.6 型スタンダード F','Core 5 320（シリーズ3）',2,16,512,15.8,'15 万円台',15.6,1.7,'home',8, stock=True),
 ],
 constraints=dict(minMem=16),
 values=dict(memReasonShort='仕事で快適に使う量'),
 variants=[
  dict(id='a', title='標準：明日の朝・Outlook', difficulty=3, params=dict(deadline='tomorrow',office='outlook',data='onedrive',place='office',budget='b18'), concern='license', firstKeys=['stock']),
  dict(id='b', title='明日の朝・Excel だけ・予算 15 万円', difficulty=3, params=dict(deadline='tomorrow',office='excel',data='backup',place='office',budget='b15'), concern='data', firstKeys=['stock']),
  dict(id='c', title='来週まで・取引先に持ち歩く', difficulty=2, params=dict(deadline='week',office='outlook',data='backup',place='visit',budget='b18'), concern='license', firstKeys=['weight']),
  dict(id='d', title='明日の朝・持ち歩く・Excel', difficulty=3, params=dict(deadline='tomorrow',office='excel',data='onedrive',place='visit',budget='b18'), concern='data', firstKeys=['stock','weight']),
 ],
 concerns=dict(
  license=dict(line='会計ソフトって、新しいパソコンにもすぐ入れられるのかな？', options=[
   dict(id='c1', text='会計ソフトは、ソフトごとにライセンスの移し方が違います。お手元のシリアル番号と、ソフト会社のサイトの手順を一緒に確認しましょう。', score=2, feedback='確かめる点（ライセンス・手順）を具体的に示し、その場で一緒に動けています。'),
   dict(id='c2', text='大丈夫です、入れ直せば使えます。', score=0, feedback='根拠なく言い切っています。ライセンスによっては手続きが要ります。'),
   dict(id='c3', text='会計ソフトのメーカーに問い合わせてみてください。', score=1, feedback='間違いではないですが、確認すべき点を添えると安心につながります。')]),
  data=dict(line='壊れたパソコンのデータって、取り出せるんですか？', options=[
   dict(id='c1', text='取り出せる場合もありますが、壊れ方によっては取り出せないこともあります。まずバックアップや OneDrive から戻せるものを今日戻し、残りは別に相談・見積もりにしましょう。', score=2, feedback='できないこともあると正直に伝え、今日できることと分けています。'),
   dict(id='c2', text='大丈夫です、全部取り出せますよ。', score=0, feedback='約束できないことを約束しています。取り出せなかったときに大きな不満になります。'),
   dict(id='c3', text='データのことは修理の窓口で聞いてください。', score=1, feedback='間違いではないですが、今日戻せるデータの話が抜けています。')]),
 ),
 flowAsk='いつから使うかを最初に聞き、使うソフト・データの状態・設定の不安・予算を確かめる。',
 closing='壊れた PC のデータは取り出せない場合もあると先に伝え、今日戻せるデータから戻す。',
 remember=[
  dict(key='在庫', text='急ぐ人には「今日持ち帰れるか」を最初に話す', knowledgeId='flow-order', when=dict(deadline='tomorrow')),
  dict(key='Outlook', text='Outlook が要るなら Office Home & Business', knowledgeId='soft-office', when=dict(office='outlook')),
  dict(key='Office', text='Excel だけでメールが Gmail なら、Office Home で足りる', knowledgeId='soft-office', when=dict(office='excel')),
  dict(key='データ', text='壊れた PC のデータは取り出せない場合もある。約束しない', knowledgeId='after-migration'),
 ],
)
from extra import apply
apply(t)
save(t)
