/* ===== 買い場の設定：カメラ =====
   画面のしくみは PC と同じ。ここには、カメラの条件・比べる項目・クイズだけを置く。 / Department config for cameras */
const DP={id:'camera',title:'カメラ接客トレーナー',item:'カメラ',corner:'カメラコーナー',store:'psc1',pre:'psc2.',data:'data-camera.json',app:'camera-sales-trainer',file:'camera-trainer',
 wq:'「F 値って何？」',ph:'機種名・型番・マウント',eg:'例：R50、ZV-E10、Osmo、GoPro、運動会',
 cft:'重さは電池とカードこみで、レンズは別です。',chs:'撮りたいもの・形・重さ',chn:'価格と在庫は、値札で確かめてください。重さは本体だけで、レンズは別です。',
 pool:()=>true,soft:'',quizOk:m=>!mono(m),ser:m=>m.id,unk:()=>true};

/* ---------- お客様の型と、聞くこと / personas and needs ---------- */
const ORDER=['kids','travel','stepup','oshi','bird','active','gimbal','vlog','work'];
const BASE={kids:['#c239b3','people'],travel:['#038387','person'],vlog:['#4f6bed','person'],oshi:['#8764b8','person'],bird:['#ca5010','person'],work:['#8e562e','briefcase'],stepup:['#0f6cbd','person'],active:['#498205','person'],gimbal:['#e3008c','people']};
const NEED={use:'撮りたいもの',far:'撮る距離',place:'明るさと場所',pain:'今の不満',carry:'荷物と重さ',budget:'予算',first:'カメラの経験',after:'撮ったあとの使い方',self:'自分も写るか',look:'見た目の好み',style:'動画の撮り方',sound:'音の悩み',length:'続けて撮る長さ',lens:'手持ちのレンズ',print:'プリントの大きさ',rule:'会場の決まり',video:'動画',site:'使う現場',users:'使う人',glove:'手袋での操作',date:'日付の写し込み',when:'いつ・何台要るか',wear:'付ける所',cold:'寒さ・水',hands:'撮り方',keep:'続けたいこと',want:'直したいこと',baby:'撮る相手',story:'打ち解けると聞ける話'};
const FROM={budget:['budget'],tele:['far'],af:['use','far'],low:['place','site'],weight:['carry'],vari:['self'],video:['style','video'],sr:['style','place','far'],water:['site'],evf:['place'],mount:['lens'],easy:['users'],ruled:['rule'],stock:['when'],steady:['pain','use'],clip:['wear','hands','use'],view:['hands','use'],cold:['cold','place'],run:['length']};
const CHOICES=['purpose','purpose_more','subject_far','place','current_cam','pain','carry','budget','user','deadline','years','experience','lens','video','selfie','edit','setup','battery','preference','smartphone','slr_vs','worry','warranty','wear'];
const KMAP={purpose:'聞く 6',purpose_more:'聞く 6',subject_far:'寄れる長さ',place:'暗い所',carry:'重さの見方',budget:'聞く 6',lens:'手持ちのレンズ',video:'動画で見る所',selfie:'画面の動き',edit:'スマホに送る',spec_jargon:'専門用語',summarize:'聞く 6',explain:'専門用語',push_product:'聞く 6',slr_vs:'ミラーレス・コンパクト',wear:'付けて撮る',battery:'電池・手入れ',setup:'最初の設定',warranty:'延長保証',trade_in:'下取り',tell_price:'総額の伝え方',closing:'総額の伝え方',compare_other:'迷い・反論',show:'見せ方の順番'};
const KIC={flow:'people',base:'sparkle',lens:'search',type:'product',scene:'star',now:'product',after:'shield'};
const KCOL={flow:'#038387',base:'#4f6bed',lens:'#8764b8',type:'#ca5010',scene:'#c239b3',now:'#eaa300',after:'#8e562e'};
const ACTS=['show_try','show_zoom','show_finder','show_weight','show_tag'],ACTL={show_try:'その場で撮ってもらう',show_zoom:'ズームの違いを見てもらう',show_finder:'ファインダーをのぞいてもらう',show_weight:'実機を持ってもらう',show_tag:'値札を一緒に見る'};

/* ---------- 機種の値の読み方 / reading product values ---------- */
const kindOf=x=>x.type;
const noOis=x=>x.mount==='M'||x.mount==='XCD'; // 手ブレ補正付きのレンズがない仲間
const mono=m=>/Monochrome|モノクローム/.test(m.name); // 白黒専用は、すすめる 3 台とクイズに出さない
const TYPE={mirrorless:'ミラーレス',compact:'コンパクト',action:'アクションカム'},FORM={wide:'アクションカム',mini:'小型アクションカム','360':'360 度カメラ',gimbal:'ジンバルカメラ'},typeT=x=>x.form?FORM[x.form]:TYPE[x.type],GRADE={1:'入門',2:'標準',3:'上級',4:'プロ向け'};
const SRANK={'1/3 型':1,'1/2.8 型':1.3,'1/2.3 型':2,'1/2 型':2.2,'1/1.9 型':2.3,'1/1.8 型':2.4,'1/1.3 型':2.7,'1/1.28 型':2.71,'1/1.1 型':2.9,'1 型':3,'1.4 型':4,'4/3 型':5,'APS-C':6,'フルサイズ':7,'中判':8};
const srk=x=>SRANK[x.sensor]||0,ilc=x=>x.type==='mirrorless',act=x=>x.type==='action',cmp=x=>x.type==='compact',sensT=x=>x.sensor||'センサー 未確認',crop=x=>({'中判':.8,'フルサイズ':1,'APS-C':x.maker==='canon'?1.6:1.5,'4/3 型':2}[x.sensor]||1);
// レンズキット：数字を 35 mm 判に直し、いちばん寄れるセットを出す / kit lenses in 35 mm terms
const kEq=(x,v)=>Math.round(v*crop(x)),kRange=(x,k)=>{const a=Math.min(...k.lenses.map(l=>l[0])),b=Math.max(...k.lenses.map(l=>l[1]));return a===b?`${kEq(x,a)} mm`:`${kEq(x,a)}〜${kEq(x,b)} mm`},kFar=(x,k)=>kEq(x,Math.max(...k.lenses.map(l=>l[1]))),kWt=(x,k)=>x.weightG+Math.max(...k.lenses.map(l=>l[2]));
const reach=x=>x.lens?x.lens.tele:x.kits?.length?Math.max(...x.kits.map(k=>kFar(x,k))):null;
const kitT=x=>!x.kits?.length?null:x.kits.map(k=>`${k.name} ${kRange(x,k)}（${kWt(x,k)} g）`).join('\n');
const viewT=x=>x.form==='360'?'360 度ぜんぶ':x.lens?lensT(x)+' 相当':x.fov?`視野 ${x.fov}°`:x.mount?x.mount+' マウント':null;
const W=x=>x.weightG,tele=x=>x.lens?x.lens.tele:null,mpx=v=>v==null?null:`約 ${v.toLocaleString()} 万画素`,gr=v=>v==null?null:`約 ${v.toLocaleString()} g`;
const selfS=x=>x.screen==null?null:/バリアングル|自分撮り|前後|フリップ|着脱|回転/.test(x.screen)||x.form==='360',isHow=x=>x.ibis===true?'ボディ内':x.ibis||'なし',isOk=x=>x.ibis===true||x.ibis==='レンズ内'||(act(x)&&!!x.ibis);
const vidT=x=>x.videoK==null?null:x.videoK===0?'撮れない':x.videoK===2?'フル HD まで':`${x.videoK}K${x.videoK>4?'':x.video4kFps?` ${x.video4kFps}p`:''}`,v4=x=>x.videoK==null?null:x.videoK<4?0:x.video4kFps??null;
const lensT=x=>!x.lens?null:x.lens.wide===x.lens.tele?`${x.lens.wide} mm`:`${x.lens.wide}〜${x.lens.tele} mm`,fT=x=>!x.lens||x.lens.f==null?null:x.lens.fTele?`F${x.lens.f}〜${x.lens.fTele}`:`F${x.lens.f}`;
const evfT=x=>x.evf===true?'あり':x.evf===false?'なし':x.evf||null,weaT=x=>x.weather===true?'対応':x.weather===false?'なし':x.weather||null;
const subT=x=>x.subjects?.length?x.subjects.join('・'):null,runT=x=>x.runMin?`約 ${x.runMin} 分`:null,gbT=x=>x.storageGB?`約 ${x.storageGB} GB`:'なし（カードが要る）';
const autoDiff=()=>[];

/* ---------- 絞る・並べる / filters and sorting ---------- */
let FGC=null;
function FG(){return FGC||(FGC=[
 {k:'type',t:'形',m:'or',o:[['mirrorless','ミラーレス',x=>x.type==='mirrorless'],['compact','コンパクト',x=>x.type==='compact'],['action','アクションカム',act]]},
 {k:'form',t:'アクションカムの形',m:'or',o:[['wide','ふつうの形',x=>x.form==='wide'],['mini','小型（体に付ける）',x=>x.form==='mini'],['360','360 度',x=>x.form==='360'],['gimbal','ジンバル',x=>x.form==='gimbal']]},
 {k:'maker',t:'メーカー',m:'or',o:D.makers.map(m=>[m.maker,m.makerName,x=>x.maker===m.maker])},
 {k:'sensor',t:'センサー',m:'or',o:[['ff','フルサイズ・中判',x=>srk(x)>=7],['apsc','APS-C',x=>srk(x)===6],['m43','4/3 型',x=>srk(x)===5],['one','1 型・1.4 型',x=>srk(x)===3||srk(x)===4],['small','1 型より小さい',x=>srk(x)>0&&srk(x)<3]]},
 {k:'wt',t:'重さ（レンズは別）',m:'one',u:W,un:'重さ',o:[['100','100 g 未満',lt(W,100)],['300','300 g 未満',lt(W,300)],['450','450 g 未満',lt(W,450)],['600','600 g 未満',lt(W,600)]]},
 {k:'tele',t:'寄れる長さ（レンズのセットこみ）',m:'one',o:[['100','100 mm 以上',ge(reach,100)],['200','200 mm 以上',ge(reach,200)],['300','300 mm 以上',ge(reach,300)],['600','600 mm 以上',ge(reach,600)]]},
 {k:'use',t:'使い勝手',m:'and',o:[['self','画面を自分に向けられる',x=>selfS(x)===true],['evf','ファインダー',x=>!!x.evf],['is','ボディ内手ブレ補正',x=>x.ibis===true],['wea','防塵防滴',x=>x.weather===true],['water','防水（水に入れられる）',x=>!!x.waterM],['flash','内蔵フラッシュ',x=>x.flash===true],['touch','タッチ',x=>x.touch===true],['two','カードが 2 枚入る',x=>x.slots===2],['mic','マイク端子',x=>x.mic===true],['dz','レンズ 2 本のセットがある',x=>!!x.kits?.some(k=>k.lenses.length>1)]]},
 {k:'sub',t:'ピントが見つけるもの',m:'and',c:1,o:[['a','動物',x=>!!x.subjects?.includes('動物')],['b','鳥',x=>!!x.subjects?.includes('鳥')],['c','乗り物',x=>!!x.subjects?.includes('乗り物')]]},
 {k:'mov',t:'動画',m:'one',c:1,o:[['60','4K 60p 以上',ge(v4,60)],['120','4K 120p',ge(v4,120)],['6','5.7K 以上',x=>x.videoK>4]]},
 {k:'fps',t:'連写',m:'one',c:1,u:x=>x.fps??x.fpsMech,un:'連写の速さ',o:[['10','秒 10 コマ以上',ge(x=>x.fps??x.fpsMech,10)],['20','秒 20 コマ以上',ge(x=>x.fps??x.fpsMech,20)],['m10','メカシャッターで秒 10 コマ以上',ge(x=>x.fpsMech,10)]]},
 {k:'mount',t:'マウント',m:'or',c:1,o:['RF','Z','E','X','G','L','マイクロフォーサーズ','M','XCD'].map(v=>[v,({M:'M（ライカ）',XCD:'XCD（ハッセルブラッド）'})[v]||v,x=>x.mount===v])},
 {k:'grade',t:'位置づけの目安',m:'or',c:1,o:[1,2,3,4].map(n=>[String(n),GRADE[n],x=>x.grade===n])},
 {k:'yr',t:'発売の時期',m:'or',c:1,o:[['2026','2026 年',x=>x.year===2026],['2025','2025 年',x=>x.year===2025],['2023','2023〜2024 年',x=>x.year===2023||x.year===2024],['old','2022 年以前',x=>x.year&&x.year<=2022]]}])}
const USES=[['kids','子どもの行事','レンズ交換式・秒 10 コマ以上',{type:['mirrorless'],fps:['10'],grade:['1','2']}],['trip','旅行と普段使い','450 g 未満・1 型以上のセンサー',{sensor:['ff','apsc','m43','one'],wt:['450']}],['vlog','動画・自撮り','画面を自分に・4K 60p',{use:['self'],mov:['60']}],['live','ライブ・舞台','レンズ一体・100 mm 以上・1 型以上',{type:['compact'],sensor:['ff','apsc','m43','one'],tele:['100']}],['bird','野鳥・飛行機','秒 20 コマ以上・ファインダー',{use:['evf'],fps:['20']}],['act','体や自転車に付ける','アクションカム・水に強い',{type:['action'],use:['water']}],['walk','歩きながら動画','揺れにくいジンバル',{form:['gimbal']}],['wet','海・山・現場','水に入れられる',{use:['water']}]];
const MS={name:['機種',x=>x.mk+x.name,1,'名前の順'],sensor:['センサー',srk,-1,'センサーが大きい順'],mp:['画素',x=>x.mp,-1,'画素が多い順'],wt:['重さ',W,1,'軽い順'],fps:['連写',x=>x.fps??x.fpsMech,-1,'連写が速い順'],tele:['レンズ',reach,-1,'遠くまで寄れる順'],shots:['電池',x=>x.shots,-1,'電池が長持ちな順'],run:['動画の時間',x=>x.runMin,-1,'動画を長く撮れる順'],new:['発売',x=>x.released||(x.year?String(x.year):null),-1,'新しい順']};

/* ---------- 比べる項目 / comparison rows ---------- */
const yn=(v,y='あり',n='なし')=>v===true?y:v===false?n:null;
const r1=v=>Math.round(v*10)/10,r2=v=>Math.round(v*100)/100;
const CR=[
 {k:'type',s:'写り',l:'形',t:typeT},
 {k:'sensor',s:'写り',l:'センサー',t:x=>x.sensor,v:srk,d:1,b:'いちばん大きい',u:null,pop:'大きいほど、暗い所とぼけに強い'},
 {k:'mp',s:'写り',l:'画素数',t:x=>mpx(x.mp),v:x=>x.mp,u:null,pop:'スマホやはがきなら、1,000 万画素でも足りる'},
 {k:'ibis',s:'写り',l:'手ブレ補正',t:isHow,n:x=>act(x)?(x.ibis==='3 軸ジンバル'?'カメラごと動いて揺れを消す':'広く撮って、揺れを切り取る'):x.isSteps?`最大 ${x.isSteps} 段`:x.ibis===false&&ilc(x)&&!noOis(x)?'補正付きのレンズなら使える':''},
 {k:'iso',s:'写り',l:'暗い所の感度（常用 ISO の上限）',f:ilc,t:x=>x.isoMax?x.isoMax.toLocaleString():null,pop:'センサーが同じ大きさどうしで比べる目安'},
 {k:'sub',s:'動くもの',l:'ピントが見つけるもの',f:ilc,t:subT,pop:'見つけた相手の目や体に、自動でピントを合わせ続ける'},
 {k:'fps',s:'動くもの',f:x=>!act(x),l:'連写（いちばん速い設定）',t:x=>x.fps?`秒 ${x.fps} コマ`:null,v:x=>x.fps,d:1,b:'いちばん速い',u:' コマ',bar:1,pop:'電子シャッターの数字のことが多い'},
 {k:'fpsm',s:'動くもの',f:x=>!act(x),l:'連写（メカシャッター）',t:x=>x.fpsMech?`秒 ${x.fpsMech} コマ`:null,v:x=>x.fpsMech,d:1,b:'いちばん速い',u:' コマ',bar:1},
 {k:'mount',s:'レンズ',l:'マウント',t:x=>x.mount||'レンズ一体'},
 {k:'lens',s:'レンズ',l:'写せる範囲',t:x=>ilc(x)?'付けるレンズで変わる':viewT(x),v:tele,d:1,b:'いちばん寄れる',u:' mm'},
 {k:'kits',s:'レンズ',l:'レンズのセット',f:ilc,t:x=>x.kits.length?kitT(x):'ボディのみで売られている',pop:'写せる範囲は 35 mm 判に直した長さ。重さはいちばん重いレンズを付けた合計'},
 {k:'zoom',s:'レンズ',l:'光学ズーム',f:x=>!!x.lens,t:x=>!x.lens?null:x.lens.zoom>1?`${x.lens.zoom} 倍`:'ズームなし'},
 {k:'fnum',s:'レンズ',l:'レンズの明るさ',f:x=>!ilc(x),t:x=>fT(x)||(x.fNum?'F'+x.fNum:null),pop:'数字が小さいほど明るい'},
 {k:'vid',s:'動画',l:'動画',t:vidT},
 {k:'v4',s:'動画',f:x=>x.videoK!==0,l:'4K のなめらかさ',t:x=>v4(x)?`${v4(x)}p`:v4(x)===0?'4K は撮れない':null,v:v4,d:1,b:'いちばんなめらか',u:'p',bar:1,pop:'スローの撮影も含む、いちばん大きい数'},
 {k:'run',s:'動画',l:'続けて撮れる時間',f:act,t:runT,n:x=>x.runNote||'',v:x=>x.runMin,d:1,b:'いちばん長い',u:' 分',bar:1,pop:'測り方が機種ごとに違うので、条件も見る'},
 {k:'mic',s:'動画',l:'マイク端子',f:ilc,t:x=>yn(x.mic)},
 {k:'screen',s:'画面',l:'画面の動き',t:x=>x.screen==='なし'?'画面が付いていない':x.screen,n:x=>selfS(x)?'自分に向けられる':''},
 {k:'touch',s:'画面',l:'タッチ',t:x=>yn(x.touch,'対応')},
 {k:'evf',s:'画面',l:'ファインダー',f:x=>!act(x),t:evfT,n:x=>x.evfMag?`倍率 ${x.evfMag.toFixed(2)} 倍`:''},
 {k:'wt',s:'持ち運び',l:'重さ',t:x=>gr(x.weightG),n:x=>x.weightNote||(ilc(x)?'レンズは別':''),v:W,d:-1,b:'いちばん軽い',u:' g',bar:1},
 {k:'size',s:'持ち運び',l:'幅 × 高さ × 奥行',t:x=>x.sizeMm?x.sizeMm.map(v=>Math.round(v)).join(' × ')+' mm':null},
 {k:'shots',s:'持ち運び',f:x=>!act(x),l:'電池（撮れる枚数）',t:x=>x.shots?`約 ${x.shots.toLocaleString()} 枚`:null,n:x=>x.shotsEvf&&x.shotsEvf!==x.shots?`ファインダーでは約 ${x.shotsEvf} 枚`:'',v:x=>x.shots,d:1,b:'いちばん長持ち',u:' 枚',bar:1,pop:'決まった測り方の目安。連写ならもっと撮れる'},
 {k:'wea',s:'丈夫さ',l:'防塵防滴',t:weaT,pop:'小雨やほこりまで。水には入れられない'},
 {k:'water',s:'丈夫さ',l:'防水',t:x=>x.waterM?`水深 ${x.waterM} m`:'なし'},
 {k:'temp',s:'丈夫さ',l:'使える寒さ',f:act,t:x=>x.tempMin==null?null:x.tempMin<0?`−${-x.tempMin} ℃ まで`:`${x.tempMin} ℃ まで`,v:x=>x.tempMin==null?null:-x.tempMin,d:1,b:'いちばん寒さに強い',u:null},
 {k:'gb',s:'使い勝手',l:'内蔵メモリ（使える量）',f:act,t:gbT},
 {k:'usb',s:'使い勝手',l:'USB で本体を充電',f:ilc,t:x=>yn(x.usbCharge,'できる')},
 {k:'slots',s:'使い勝手',l:'カードの差し込み口',t:x=>x.slots===0?'入らない':x.slots?`${x.slots} 枚`:null},
 {k:'flash',s:'使い勝手',f:x=>!act(x),l:'内蔵フラッシュ',t:x=>yn(x.flash)},
 {k:'grade',s:'買うとき',l:'位置づけの目安',t:x=>GRADE[x.grade],pop:'メーカーの中での位置を、このアプリで分けたもの'},
 {k:'year',s:'買うとき',l:'発売',t:x=>x.released?x.released.replace(/-0?/g,'/'):x.year?x.year+' 年':null}];
const CRB=CR.map(r=>r.k).filter(k=>!['slots','size','iso','usb'].includes(k));

/* よいところ・確かめるところ / strengths and things to check */
const only=(L,x,f)=>f(x)===true&&L.every(y=>y===x||f(y)===false);
function merits(L,x){const o=[],by=(f,d,fmt,min)=>{const V=L.map(f);if(V.some(v=>v==null))return;const me=f(x),O=L.filter(y=>y!==x).map(f),nx=d>0?Math.max(...O):Math.min(...O),df=(me-nx)*d;if(df>0&&df>=min)o.push(fmt(df,me))};
 if(L.length>1){by(srk,1,()=>`センサーがいちばん大きい（${x.sensor}）`,1);by(W,-1,d=>`いちばん軽い（次より ${d} g 軽い）`,20);by(x=>x.fps??x.fpsMech,1,(d,m)=>`連写がいちばん速い（秒 ${m} コマ）`,3);if(L.every(y=>y.lens))by(tele,1,(d,m)=>`いちばん遠くまで寄れる（${m} mm 相当）`,30);by(x=>x.shots,1,(d,m)=>`電池がいちばん長持ち（約 ${m} 枚）`,60);by(x=>x.runMin,1,(d,m)=>`続けて撮れる時間がいちばん長い（約 ${m} 分）`,20);by(x=>act(x)?x.waterM:null,1,(d,m)=>`いちばん深くまで潜れる（水深 ${m} m）`,3);
  if(only(L,x,y=>y.ibis===true))o.push('ボディ内手ブレ補正があるのはこの機種だけ');if(only(L,x,y=>selfS(y)))o.push('画面を自分に向けられるのはこの機種だけ');if(only(L,x,y=>!!y.evf))o.push('ファインダーがあるのはこの機種だけ');if(only(L,x,y=>!!y.waterM))o.push('水に入れられるのはこの機種だけ')}
 const AB=x=>[[x.form==='360','全部の向きを一度に撮り、あとから向きを選べる','向き'],[x.form==='gimbal','歩いても揺れにくい 3 軸ジンバル','手ブレ'],[x.form==='mini'&&W(x)<=60,`体に付けても気にならない軽さ（${W(x)} g）`,'軽'],[!!x.waterM,`水深 ${x.waterM} m の防水`,'水'],[ilc(x)&&reach(x)>=300,`遠くまで寄れるレンズのセットがある（${reach(x)} mm 相当）`,'寄れる'],[!!x.subjects?.includes('鳥'),'鳥や動物を見つけてピントを合わせ続ける','ピント'],[srk(x)>=7,'暗い所とぼけに強い大きなセンサー','センサー'],[cmp(x)&&srk(x)>=5,'小さいのに、センサーが大きい','センサー'],[W(x)&&W(x)<=300,`軽い（${x.weightG} g）`,'軽い'],[x.ibis===true,'ボディ内手ブレ補正','手ブレ'],[tele(x)>=600,`遠くまで寄れる（${tele(x)} mm 相当）`,'寄れる'],[(x.fps??0)>=20,`連写が速い（秒 ${x.fps} コマ）`,'連写'],[v4(x)>=60,`4K ${v4(x)}p のなめらかな動画`,'動画'],[selfS(x)===true&&x.form!=='360','画面を自分に向けられる','自分'],[x.runMin>=200,`続けて約 ${x.runMin} 分撮れる`,'続けて'],[x.storageGB>=100,`メモリを ${x.storageGB} GB 内蔵`,'メモリ'],[x.weather===true,'防塵防滴','防塵'],[!!x.evf,'晴れた屋外で見やすいファインダー','ファインダー'],[x.shots>=600,`電池が長持ち（約 ${x.shots} 枚）`,'電池']];
 const T=L.map(AB);AB(x).forEach(([ok,t,k],i)=>{if(o.length<3&&ok&&(L.length===1||!T.every(a=>a[i][0]))&&!o.some(y=>y.includes(k)))o.push(t)});return o.slice(0,4)}
function checks(L,x){const o=[];if(mono(x))o.push('白黒の写真だけ。カラーは撮れない');if(x.mount==='M')o.push('ピントは手で合わせる');if(x.videoK===0)o.push('動画は撮れない');if(x.screen==='なし')o.push('本体に画面がない。スマホで見る');if(ilc(x))o.push('「ボディのみ」か「レンズ付き」かを値札で確かめる');if(x.form==='gimbal')o.push('防水ではない。海や雨の中には向かない');if(x.form==='360')o.push('撮ったあとに、スマホなどで向きを選ぶひと手間がある');if(x.form==='mini'&&x.weightNote)o.push('水に入れられるのはカメラだけ。画面の付いた台は水しぶきまで');if(act(x)&&!x.storageGB)o.push('内蔵メモリがない。カードを一緒に用意する');if(x.niche)o.unshift(x.niche);if(x.maker==='gopro'&&x.form==='mini')o.push('手ブレ補正は、スマホのアプリに送ってからかかる');
 if(act(x)&&!(tele(x)>=60)&&(L.length===1||!L.every(act)))o.push('広く写すカメラ。遠くは寄れない');if(cmp(x)&&x.lens.wide===x.lens.tele)o.push('ズームはできない');if(!isOk(x)&&ilc(x))o.push(noOis(x)?'手ブレ補正がない。速いシャッターか三脚で防ぐ':'ボディ内に手ブレ補正がない。補正付きのレンズと組み合わせる');if(srk(x)&&srk(x)<=2.5)o.push('暗い所は苦手');if(x.evf===false&&ilc(x))o.push('ファインダーがない');if(x.videoK===2&&L.some(y=>y.videoK>2))o.push('4K の動画は撮れない');if(x.weather==='条件つき')o.push('防塵防滴には条件がある');
 if(L.length>1&&x.weightG&&L.every(y=>y===x||(y.weightG&&x.weightG-y.weightG>=150)))o.push('この中でいちばん重い');return o.slice(0,3)}
function feats(x){const o=[typeT(x)];if(x.mount)o.push(x.mount+' マウント');if(isOk(x))o.push(x.ibis===true?'ボディ内手ブレ補正':act(x)?x.ibis+(x.form==='gimbal'?'':'手ブレ補正'):'レンズ内手ブレ補正');if(selfS(x)&&x.form!=='360')o.push('画面を自分に向けられる');if(x.evf)o.push('ファインダー');if(x.kits?.length)o.push('セット：'+x.kits.map(k=>k.name).join('・'));if(runT(x))o.push(runT(x)+'撮れる');if(x.storageGB)o.push(`内蔵 ${x.storageGB} GB`);if(vidT(x))o.push('動画 '+vidT(x));if(x.waterM)o.push(`防水 ${x.waterM} m`);else if(x.weather===true)o.push('防塵防滴');if(x.flash)o.push('内蔵フラッシュ');if(x.slots===2)o.push('カード 2 枚');o.push(GRADE[x.grade]);return o}
const mkey=x=>[['センサー',x.sensor],['画素数',x.mp?`${x.mp.toLocaleString()} 万`:null],ilc(x)?['マウント',x.mount]:['写せる範囲',viewT(x)],['重さ',x.weightG?x.weightG+' g':null],act(x)?['続けて撮れる時間',runT(x)]:['連写',x.fps||x.fpsMech?`秒 ${x.fps??x.fpsMech} コマ`:null],['動画',vidT(x)]];

/* ---------- 一覧と札に出す中身 / what lists and tags show ---------- */
const mWhen=x=>x.year?x.year+' 年':'',mText=x=>[x.name,x.partNumber,x.mk,TYPE[x.type],typeT(x),x.mount?x.mount+'マウント':'レンズ一体',(x.sensor||'').replace(/ /g,''),(x.kits||[]).map(k=>k.name+'キット').join(' '),x.form==='360'?'360度':'',x.waterM?'防水':'',x.name.replace(/α/g,'a')].join(' ');
const fpsT=x=>x.fps||x.fpsMech?`秒 ${x.fps??x.fpsMech} コマ`:'';
const mThin=x=>[x.sensor||'',x.mp?x.mp.toLocaleString()+' 万画素':'',ilc(x)?x.mount:viewT(x),x.weightG?x.weightG+' g':'',act(x)?(x.waterM?`防水 ${x.waterM} m`:''):fpsT(x)];
const mPick=m=>[typeT(m),m.sensor,viewT(m),m.weightG?`${m.weightG} g`:'',fpsT(m),vidT(m)?'動画 '+vidT(m):''];
const mOne=x=>`${esc(x.mk)}・${typeT(x)}・${esc(sensT(x))}${x.name.includes(x.partNumber)?'':'・'+esc(x.partNumber)}`;
const mNarrow=x=>`<div class="mcs"><span>${typeT(x)}・${esc(sensT(x))}・${esc(ilc(x)?(x.mount==='マイクロフォーサーズ'?'M4/3':x.mount)+' マウント':viewT(x)||'')}</span></div><div class="mcg"><span><small>画素</small>${x.mp?x.mp.toLocaleString()+' 万':'—'}</span><span><small>重さ</small>${x.weightG?x.weightG+' g':'—'}</span><span><small>${act(x)?'防水':'連写'}</small>${act(x)?(x.waterM?x.waterM+' m':'なし'):x.fps||x.fpsMech?`${x.fps??x.fpsMech} コマ`:'—'}</span><span><small>電池</small>${x.runMin?x.runMin+' 分':x.shots?x.shots.toLocaleString()+' 枚':'—'}</span></div>`;
const mKeyCell=x=>`<b>${typeT(x)}・${esc(sensT(x))}</b><span>${[x.mp?x.mp.toLocaleString()+' 万画素':'—',x.weightG?x.weightG+' g':'重さ —'].map(t=>`<i>${esc(t)}</i>`).join('・')}</span><span>${[viewT(x)||'写せる範囲 —',act(x)?(x.waterM?`防水 ${x.waterM} m`:'防水なし'):fpsT(x)||'連写 —'].map(t=>`<i>${esc(t)}</i>`).join('・')}</span>`;
const MCOLS=[['sensor','',(x,na)=>`<td class="cp">${x.sensor?esc(x.sensor):na}</td>`],['mp','r',(x,na)=>`<td class="r">${x.mp?x.mp.toLocaleString()+' 万':na}</td>`],['tele','r',(x,na)=>`<td class="r">${ilc(x)?esc(x.mount==='マイクロフォーサーズ'?'M4/3':x.mount):esc(x.form==='360'?'360 度':x.lens?lensT(x):viewT(x)||'')||na}</td>`],['fps','r',(x,na)=>`<td class="r">${act(x)?'<span class="na">—</span>':x.fps||x.fpsMech?`${x.fps??x.fpsMech} コマ`:na}</td>`],['wt','r',(x,na)=>`<td class="r">${x.weightG?x.weightG.toLocaleString()+' g':na}</td>`],['shots','r',(x,na)=>`<td class="r">${x.runMin?x.runMin+' 分':x.shots?x.shots.toLocaleString()+' 枚':na}</td>`]];

/* ---------- 買い場の機種で選ぶ：条件に当てる / judge real products against the customer's rules ----------
   練習の候補はレンズこみの架空の機種。ミラーレスは、レンズのセットの長さで判断し、届かないときは「要確認」にする */
const HARD=new Set(['minTele','minLow','needWater','needVari','needRuled','needEasy','form','needClip','need360','needCold','photo']);
function judgeReal(m,k){const o=[],add=(key,l,st,t)=>o.push({key,l,st,t}),num=(key,l,v,ok,t)=>add(key,l,v==null?'unk':ok?'ok':'ng',v==null?'未確認（店頭で確かめる）':t),I=ilc(m),fps=m.fps??m.fpsMech;
 for(const [key,v] of Object.entries(k)){
  if(key==='minTele'&&act(m))add(key,'寄れる長さ','ng','広く写すカメラで、遠くは寄れない');
  else if((key==='minAf'||key==='minFps')&&act(m))add('minAf','連写','ng','写真の連写には向かない');
  else if(key==='photo'&&v){if(act(m))add(key,'写真','ng','動画が中心のカメラ')}
  else if(key==='needClip'&&v)add(key,'付けて撮る',act(m)&&m.form!=='gimbal'?'ok':'ng',act(m)&&m.form!=='gimbal'?'体や自転車に付けられる':'手で持って撮る形');
  else if(key==='need360'&&v)add(key,'向き',m.form==='360'?'ok':'ng',m.form==='360'?'撮ったあとに向きを選べる':'向けた方だけが写る');
  else if(key==='needCold'&&v)act(m)?num(key,'寒さ',m.tempMin,m.tempMin<=v,`−${-m.tempMin} ℃ まで`):add(key,'寒さ','unk','使える温度を確かめる');
  else if(key==='minRun')num(key,'続けて撮る',act(m)?m.runMin:null,m.runMin>=v,`約 ${m.runMin} 分`);
  else if(key==='minTele'&&I&&reach(m)>=v)add(key,'寄れる長さ','ok',`${m.kits.find(k=>kFar(m,k)===reach(m)).name}のセットで ${reach(m)} mm 相当（${v} mm 以上）`);
  else if(key==='minTele')I?add(key,'寄れる長さ','unk',`${Math.ceil(v/crop(m)/10)*10} mm くらいまで寄れるレンズを組み合わせる（${v} mm 相当）`):num(key,'寄れる長さ',tele(m),tele(m)>=v,`${tele(m)} mm 相当（${v} mm 以上）`);
  else if(key==='minAf'||key==='minFps'){const n=key==='minFps'?v:v>=3?15:8;num('minAf','連写',fps,fps>=n,`秒 ${fps} コマ（${n} コマ以上）`)}
  else if(key==='minLow'){const br=v<3&&srk(m)===2&&m.lens?.f<=2;num(key,'暗い所',m.sensor&&srk(m),br||srk(m)>=(v>=3&&!act(m)?6:3),br?`${m.sensor}だが、レンズが明るい（F${m.lens.f}）`:`${m.sensor}のセンサー（${v>=3&&!act(m)?'APS-C':'1 型'} 以上）`)}
  else if(key==='needSteady'){const g=m.form==='gimbal'?3:act(m)||m.ibis===true?2:1;add(key,'揺れ',g>=v?'ok':'ng',g===3?'3 軸ジンバル':act(m)?'電子式の補正':g===2?'ボディ内手ブレ補正':'歩く揺れは残りやすい')}
  else if(key==='hand'&&v){if(act(m)&&m.form!=='gimbal')add(key,'持ち方','ng','体に付ける形で、手で持つ動画には画面が小さい')}
  else if(key==='maxWeight')I?(()=>{const F=(m.kits||[]).filter(q=>!k.minTele||kFar(m,q)>=k.minTele),q=(F.length?F:m.kits||[]).slice().sort((a,b)=>kWt(m,a)-kWt(m,b))[0];q?num(key,'重さ',m.weightG,kWt(m,q)<=v,`${q.name}のセットで ${kWt(m,q)} g（${v} g まで）`):num(key,'重さ',m.weightG,m.weightG<=v-150,`本体 ${m.weightG} g（レンズこみで ${v} g まで）`)})():num(key,'重さ',m.weightG,m.weightG<=v,`${m.weightG} g（${v} g まで）`);
  else if(key==='bodyMax')num(key,'重さ',m.weightG,m.weightG<=v,`${m.weightG} g（${v} g まで）`);
  else if(key==='needVari'&&v)num(key,'自撮り',selfS(m),selfS(m),selfS(m)?'画面を自分に向けられる':m.screen==='なし'?'画面が付いていない':`画面は${m.screen}`);
  else if(key==='need60'&&v)num(key,'動画',v4(m),v4(m)>=60,v4(m)?`4K ${v4(m)}p`:'4K は撮れない');
  else if(key==='needSr'&&v)add(key,'手ブレ補正',isOk(m)?'ok':'ng',isHow(m));
  else if(key==='needWater'&&v)add(key,'防水',(m.waterM||0)>=v?'ok':'ng',m.waterM?`水深 ${m.waterM} m`:'水には入れられない');
  else if(key==='needWeather'&&v)num(key,'防塵防滴',m.weather,m.weather===true,weaT(m));
  else if(key==='needEvf'&&v)num(key,'ファインダー',m.evf,!!m.evf,evfT(m));
  else if(key==='needMount'&&v)I?add(key,'手持ちのレンズ','unk',`${m.mount} マウント。お持ちのレンズのメーカーと合うか確かめる`):add(key,'手持ちのレンズ','ng','レンズを付けられない');
  else if(key==='needEasy'&&v)add(key,'簡単さ',I?'ng':'ok',I?'レンズの付け替えがある':'レンズ一体');
  else if(key==='needRuled'&&v)add(key,'会場の決まり',I?'ng':'ok',I?'レンズ交換式':'レンズ一体');
  else if(key==='form')add(key,'形',({ilc:'mirrorless',cmp:'compact',act:'action'})[v]===m.type?'ok':'ng',typeT(m))}
 // 使い道がはっきり決まった機種（niche）は、丈夫さを求める方以外には「惜しい」にとどめる / special-purpose models
 if(m.niche&&!k.needWater)add('niche','ふだん使い','ng',m.niche);
 // 撮り方に対して、性能と重さが余る機種は過剰と見る / flag pro bodies for simple needs
 const want=(act(m)||k.minAf>=3||k.minLow>=3||k.minFps>=15||k.need60)?3:2;if(m.grade>want)add('over','用途とのつり合い','ng',`${GRADE[m.grade]}の機種で、撮り方に対して性能と重さが余る`);
 const ng=o.filter(x=>x.st==='ng');return{m,o,fit:!ng.length?2:ng.length===1&&!HARD.has(ng[0].key)?1:0,unk:o.filter(x=>x.st==='unk').length}}
const realRs=m=>`<span class="rs">${typeT(m)}・${esc(sensT(m))}<br>${ilc(m)?esc(m.mount)+' マウント'+(m.kits?.length?`・セットで ${esc(kRange(m,m.kits.find(k=>kFar(m,k)===reach(m))))}`:'（レンズ別）'):esc(viewT(m)||'写せる範囲 未確認')}<br>${m.weightG?m.weightG+' g':'重さ 未確認'}・画面 ${esc(m.screen||'未確認')}<br>${m.waterM?`水深 ${m.waterM} m の防水`:act(m)?'防水ではない':`ファインダー ${evfT(m)||'未確認'}`}</span>`;

/* ---------- クイズ：買い場の機種で答える / quizzes built from the product DB ---------- */
const DBQ=[
 {id:'cd-water',cat:'type',kid:'c-tough',q:'「水たまりに落としても平気なのがいい」',g:m=>!!m.waterM,b:m=>!m.waterM&&!ilc(m)&&(cmp(m)||m.form==='gimbal'),show:[],why:m=>m.waterM?`水深 ${m.waterM} m の防水`:'水には入れられない',ex:'「防塵防滴」は小雨まで。水に落とすなら「水深◯ m」と書かれた機種を選びます。'},
 {id:'cd-event',cat:'lens',kid:'c-tele',q:'「コンパクトで、運動会の反対側まで撮りたい。暗い室内でも使います」',g:m=>cmp(m)&&tele(m)>=300&&srk(m)>=3&&m.weightG<500,b:m=>cmp(m)&&(tele(m)<=100||srk(m)<=2)&&!m.waterM,show:['lens'],why:m=>`${lensT(m)} 相当・${m.sensor}`,ex:'300 mm 相当以上の長さと、1 型以上のセンサーの両方を満たすものを選びます。倍率ではなく mm で比べましょう。'},
 {id:'cd-self',cat:'type',kid:'c-screen',q:'「三脚に付けて、自分を見ながら話したい」',g:m=>/バリアングル/.test(m.screen||'')&&m.grade<4,b:m=>!act(m)&&(m.screen==='固定'||m.screen==='チルト'),show:['screen'],why:m=>`画面は${m.screen}`,ex:'横に開いて回る画面なら、三脚に当たらず正面から見えます。'},
 {id:'cd-sun',cat:'type',kid:'c-screen',q:'「晴れたグラウンドで、走る子を追いかけて撮ります」。レンズ交換式から選ぶなら？',g:m=>ilc(m)&&!!m.evf&&(m.fps??m.fpsMech)>=10&&m.grade<4,b:m=>ilc(m)&&m.evf===false,show:['evf'],why:m=>`ファインダー ${evfT(m)}`,ex:'明るい屋外では画面が見づらくなります。のぞくファインダーがあると、動く子を見失いにくいです。'},
 {id:'cd-light',cat:'type',kid:'c-weight',q:'「旅行で一日持ち歩きます。レンズを替えられて、とにかく軽いのを」',g:m=>ilc(m)&&m.weightG&&m.weightG<=380,b:m=>ilc(m)&&m.weightG>=600,show:['wt'],why:m=>`本体 約 ${m.weightG} g`,ex:'重さはレンズを付けた合計で比べます。本体が軽くても、付けるレンズで大きく変わります。'},
 {id:'cd-night',cat:'base',kid:'c-sensor',q:'「ポケットに入る大きさで、夜の街をきれいに撮りたい」',g:m=>cmp(m)&&srk(m)>=6&&m.weightG<=540,b:m=>cmp(m)&&srk(m)<=2,show:[],why:m=>`${m.sensor}のセンサー`,ex:'同じコンパクトでも、センサーの大きさが違います。大きいほど、夜の雰囲気がざらつかずに残ります。'},
 {id:'cd-rule',cat:'scene',kid:'c-rule',q:'「会場の案内に、レンズが交換できるカメラは不可と書いてありました。席は後ろのほうです」',g:m=>cmp(m)&&tele(m)>=200&&srk(m)>=3&&m.weightG<500,b:m=>ilc(m),show:['lens'],why:m=>ilc(m)?'レンズ交換式':`レンズ一体・${viewT(m)}`,ex:'まず会場の決まりで絞り、そのあと席の距離で選びます。最新の公式案内も見てもらいましょう。'},
 {id:'cd-walk',cat:'scene',kid:'c-video',q:'「歩きながら話す動画を撮ります。揺れを減らしたい」',g:m=>ilc(m)&&m.ibis===true&&selfS(m)&&v4(m)>=60&&m.grade<4,b:m=>ilc(m)&&m.ibis===false,show:['ibis'],why:m=>`手ブレ補正 ${isHow(m)}`,ex:'歩き撮りは、ボディ内の手ブレ補正と、広く写るレンズが効きます。'},
 {id:'cd-ef',cat:'lens',kid:'c-mount',q:'「昔のキヤノンの EF レンズを、アダプターで使い続けたい」',g:m=>m.mount==='RF'&&m.grade<4,b:m=>ilc(m)&&m.maker!=='canon',show:['mount'],why:m=>`${m.mount} マウント`,ex:'EF のレンズは、純正アダプターで RF マウントのミラーレスに付けられます。'},
 {id:'cd-over',cat:'flow',kid:'c-steps',q:'「子どもと公園で遊ぶときに撮るくらいです」。性能と重さが、いちばん余りやすいのは？',g:m=>m.grade===4&&!act(m),b:m=>m.grade===1&&!act(m),show:['wt'],why:m=>`${GRADE[m.grade]}・約 ${m.weightG??'—'} g`,ex:'プロ向けの機種は、重さも値段も上がります。使い方に合わないと、持ち出さなくなってしまいます。'},
 {id:'cd-batt',cat:'after',kid:'c-care',q:'「一日中、充電できない所で撮ります」。レンズ交換式で、撮れる枚数がいちばん多いのは？',max:m=>m.shots,g:m=>m.type==='mirrorless'&&m.shots>=700,b:m=>m.type==='mirrorless'&&m.shots&&m.shots<=450,show:['shots'],why:m=>`約 ${m.shots} 枚`,ex:'同じ測り方の数字どうしで比べます。一日撮る方には、予備の電池もすすめましょう。'},
 {id:'cd-kit',cat:'lens',kid:'c-kit',q:'「運動会で、反対側まで大きく撮りたい。レンズは持っていません」。セットで選ぶなら？',g:m=>ilc(m)&&reach(m)>=300&&m.grade<=2,b:m=>ilc(m)&&m.kits.length&&reach(m)<=120,show:['kits'],why:m=>`セットで ${reach(m)} mm 相当まで`,ex:'同じミラーレスでも、付いているレンズで写せる範囲が変わります。運動会なら 300 mm 相当くらいのセットを選びます。'},
 {id:'cd-find',cat:'base',kid:'c-subject',q:'「飛んでいる鳥を、カメラに見つけてもらってピントを合わせたい」',g:m=>ilc(m)&&!!m.subjects?.includes('鳥')&&m.grade<4&&(m.fps??0)>=15,b:m=>ilc(m)&&!!m.subjects&&!m.subjects.includes('鳥')&&m.maker!=='panasonic',show:['sub'],why:m=>`見つけるもの：${subT(m)}`,ex:'「人・動物・鳥・乗り物」のどこまで見つけられるかは、機種で違います。撮りたい相手が入っているかを見ます。'},
 {id:'cd-dive',cat:'type',kid:'c-act',q:'「シュノーケリングで、水深 8 m くらいまで。ケースなしで使いたい」',g:m=>act(m)&&m.waterM>=10&&m.form!=='360',b:m=>act(m)&&!(m.waterM>5),show:[],why:m=>m.waterM?`本体だけで水深 ${m.waterM} m`:'防水ではない',ex:'アクションカムでも、5 m までのものや、防水ではないジンバルの形があります。深さは必ず確かめます。'},
 {id:'cd-360',cat:'type',kid:'c-360',q:'「スキーの仲間も景色も一度に撮って、向きは帰ってから決めたい」',g:m=>m.form==='360',b:m=>act(m)&&m.form!=='360',show:[],why:m=>m.form==='360'?'全部の向きを一度に撮れる':'向けた方だけが写る',ex:'360 度カメラは、撮ったあとで見せたい向きを切り出せます。選ぶひと手間があることも伝えましょう。'},
 {id:'cd-walk2',cat:'scene',kid:'c-gimbal',q:'「夜の部屋で、歩きだした子を追いかけて撮りたい。水には入れない」',g:m=>m.form==='gimbal',b:m=>act(m)&&srk(m)<2.5&&m.form!=='gimbal',show:[],why:m=>`${typeT(m)}・${sensT(m)}`,ex:'大きめのセンサーと、カメラごと動いて揺れを消すジンバルが、夜の部屋の追いかけ撮りに向きます。'},
 {id:'cd-wear',cat:'scene',kid:'c-wear',q:'「帽子や胸に付けて、重さを感じずに撮りたい」。アクションカムで合うのは？',g:m=>act(m)&&m.weightG<=60,b:m=>act(m)&&m.weightG>=140,show:['wt'],why:m=>`約 ${m.weightG} g`,ex:'体に付けるなら、50 g 前後の小型が楽です。首や頭に付けると、100 g の差がはっきり分かります。'},
 {id:'cd-cold',cat:'type',kid:'c-act',q:'「朝のゲレンデは −15 ℃くらいです」。使える寒さで選ぶなら？',g:m=>act(m)&&m.tempMin!=null&&m.tempMin<=-20,b:m=>act(m)&&m.tempMin!=null&&m.tempMin>=-10,show:['temp'],why:m=>`使えるのは ${m.tempMin<0?'−'+-m.tempMin:m.tempMin} ℃ まで`,ex:'使える温度の下限は機種で違います。寒いと電池も早く減るので、予備を内ポケットで温めておくよう伝えます。'}];
const tagHtml=(m,show)=>`<span class="date">${esc(m.mk)}</span><b>${esc(m.name)}</b><span class="rs">${typeT(m)}・${esc(sensT(m))}<br>${act(m)?esc(viewT(m)||''):m.lens?(show.includes('lens')?esc(lensT(m))+' 相当':m.lens.zoom>1?`光学 ${m.lens.zoom} 倍ズーム`:'ズームなし'):`${esc(m.mount)} マウント`}${show.includes('kits')?`<br>セット：${esc(m.kits.map(k=>k.name+' '+kRange(m,k)).join('、'))}`:''}${show.includes('sub')?`<br>見つけるもの：${esc(subT(m)||'未確認')}`:''}${show.includes('temp')?`<br>使える寒さ：${m.tempMin<0?'−'+-m.tempMin:m.tempMin} ℃ まで`:''}${show.includes('wt')?`<br>${ilc(m)?'本体 ':''}約 ${m.weightG??'—'} g`:''}${show.includes('screen')?`<br>画面：${esc(m.screen)}`:''}${show.includes('evf')?`<br>連写 ${fpsT(m)||'未確認'}・ファインダー ${evfT(m)}`:''}${show.includes('ibis')?`<br>手ブレ補正：${esc(isHow(m))}`:''}${show.includes('shots')?`<br>約 ${m.shots} 枚`:''}</span>`;

/* ---------- 条件から 3 台 / three picks ---------- */
const CH={use:['撮りたいもの',[['kids','子どもの行事','300 mm 相当・秒 8 コマ・1 型以上',{minTele:300,minFps:8,minLow:2}],['trip','旅行・普段','500 g まで・1 型以上',{minLow:2,bodyMax:500,photo:true}],['vlog','動画・自撮り','画面を自分に・4K 60p',{needVari:true,need60:true,hand:true}],['live','ライブ・イベント','レンズ一体・200 mm 相当・1 型以上',{minTele:200,minLow:2,form:'cmp'}],['bird','野鳥・飛行機','秒 15 コマ以上・ファインダー',{minFps:15,needEvf:true,minTele:600}],['act','体や自転車に付けて','付けて撮る・水深 10 m',{needClip:true,needWater:10}],['work','水辺・現場の写真','水深 10 m 以上',{needWater:10,photo:true}]]],
 form:['形',[['ilc','レンズ交換式','あとからレンズを足せる',{form:'ilc'}],['cmp','コンパクト','付け替えなし・すぐ撮れる',{form:'cmp'}],['act','アクションカム','小さい・動画が中心',{form:'act'}]]],
 size:['重さ',[['s','300 g まで','ポケットや小さなバッグ',{bodyMax:300}],['m','450 g まで','レンズは別',{bodyMax:450}]]],
 need:['必要なもの',[['evf','ファインダー','',{needEvf:true}],['self','画面を自分に','',{needVari:true}],['is','手ブレ補正','',{needSr:true}],['v60','4K 60p','',{need60:true}],['wea','防塵防滴','',{needWeather:true}],['low','暗い所に強い','',{minLow:3}]]]};
const CH0={use:'kids',form:null,size:null};
const relOf=m=>String(m.released||m.year||'0000');
function chPick(){const k=chRules(),A=chJudge(k).filter(x=>!mono(x.m)),G0=A.filter(x=>x.fit===2),sure=x=>!x.o.some(o=>o.st==='unk'&&o.key!=='minTele'&&o.key!=='needMount'),G1=G0.filter(sure),G=G1.length>2?G1:G0,N=A.filter(x=>x.fit===1),out=[],used=new Set,key=x=>x.m.id,nw=(a,b)=>relOf(b.m).localeCompare(relOf(a.m)),n0=v=>v??0,
  ex=x=>Math.abs(x.m.grade-(k.minLow>=3||k.minFps>=15?3:2))+Math.max(0,2024-(x.m.year||2020))*.4+x.unk*.1+(x.m.weightG||500)/900+(k.minFps&&ilc(x.m)&&(x.m.fpsMech??0)<k.minFps?1.5:0),
  take=(L,why,f)=>{const x=L.filter(x=>!used.has(key(x))).sort(f)[0];if(x&&out.length<3){used.add(key(x));out.push({...x,why})}};
 take(G,'条件にちょうどよい',(a,b)=>ex(a)-ex(b)||nw(a,b));take(G.filter(x=>x.m.weightG),'軽さで選ぶなら',(a,b)=>a.m.weightG-b.m.weightG);
 if(k.minTele)take(G.filter(x=>x.m.lens),'レンズの付け替えなしで選ぶなら',(a,b)=>srk(b.m)-srk(a.m)||tele(b.m)-tele(a.m));
 take(G,'写りの余裕で選ぶなら',(a,b)=>srk(b.m)-srk(a.m)||nw(a,b));take(G,'新しさで選ぶなら',nw);
 while(out.length<3&&N.some(x=>!used.has(key(x))))take(N,'ひとつ惜しい',(a,b)=>ex(a)-ex(b)||nw(a,b));
 return{out,g:G0.length,n:N.length}}
/* 前の世代との差分クイズは、カメラではまだ出さない / no generation-diff quiz for cameras yet */
const newPairs=()=>[],newMake=()=>null;
