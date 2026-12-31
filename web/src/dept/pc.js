/* ===== 買い場の設定：PC =====
   画面のしくみ（app.js・models.js・plus.js・tools.js）は、どの買い場でも同じ。ここには PC だけの中身を置く。
   別の買い場（camera.js）も、同じ名前の部品をそろえる。 / Department config: everything PC-specific lives here */
const DP={id:'pc',title:'PC 接客トレーナー',item:'パソコン',corner:'PC コーナー',store:'pst1',pre:'pst2.',data:'data.json',app:'pc-sales-trainer',file:'pc-trainer',
 km2:'km2.html',wq:'「メモリって何？」',ph:'機種名・型番・CPU・店名',eg:'例：C77-L3、Ryzen AI 7、メモリ、写真',
 cft:'電池は動画再生時の目安です。※ は測り方が違う時間です。',chs:'使い道・持ち運び・必要なもの',chn:'Windows の機種から選んでいます。価格と在庫は、値札で確かめてください。',
 // 練習に出す機種・条件が分からないときの扱い / which models practice uses
 qx:pcQuery,
 pool:x=>!x.os&&x.memoryGB!=null&&x.storageGB!=null,
 // 画面のないデスクトップは、練習では専用 GPU 付きだけ、条件から 3 台では「画面なし」を選んだときだけ出す / screenless desktops appear only where they fit
 real:x=>DP.pool(x)&&(!noScr(x)||!!x.gpu),chk:(x,r)=>noScr(x)===!!r.box,soft:'needDisc',quizOk:m=>m.memoryGB&&m.storageGB,ser:m=>m.series+m.mk,unk:x=>!sit(x)};

/* ---------- お客様の型と、聞くこと / personas and needs ---------- */
const ORDER=['student','senior','video','family','aipc','urgent','gaming','biz','photo'];
const BASE={student:['#038387','people'],senior:['#ca5010','person'],video:['#4f6bed','person'],family:['#c239b3','people'],aipc:['#8764b8','person'],urgent:['#8e562e','person'],gaming:['#107c10','people'],biz:['#005b70','person'],photo:['#986f0b','person']};
const NEED={use:'使い道',carry:'持ち運び',school:'大学の案内',years:'使う年数',budget:'予算',first:'パソコンの経験',place:'置き場所',eyes:'困っていること',printer:'プリンター',data:'写真やメール',disc:'CD・DVD',call:'ビデオ通話',support:'設定の手助け',office:'Office',users:'使う人',kids:'子どものこと',current:'今のパソコン',urgent:'いつまでに',setup:'設定',monitor:'モニター',storage:'保存する量',software:'使うソフト',interest:'AI への関心',apps:'仕事のソフトと機器',reason:'買い替えの理由',story:'打ち解けると聞ける話',who:'使う人',network:'会社のネットワーク',deadline:'必要な日',receipt:'領収書',parent:'親御さんの心配',study:'勉強での使い方'};
const FROM={budget:['budget'],weight:['carry','place','who'],office:['office','use','school'],size:['eyes','carry','school'],sizemax:['place'],arm:['printer','apps','software'],battery:['carry'],copilot:['interest'],stock:['urgent','deadline'],disc:['disc'],ssd:['storage','use'],gpu:['use'],monitor:['monitor'],pro:['network'],touch:['kids','school','use'],mem:['use','users'],tier:['use','users']};
const CHOICES=['purpose','purpose_more','user','carry','place','budget','deadline','years','current_pc','pain','experience','data','setup','peripherals','software','office','game','screen','battery','preference','school_info','internet','worry','warranty','security'];
const KMAP={purpose:'聞く 7',purpose_more:'聞く 7',carry:'画面サイズ',office:'Office',spec_jargon:'専門用語',budget:'聞く 7',school_info:'聞く 7',ai_interest:'Copilot+',summarize:'聞く 7',explain:'専門用語',push_product:'説明の順番'};
const KIC={flow:'people',spec:'product',ai:'sparkle',now:'star',form:'keyboard',soft:'document',connect:'link',after:'shield'};
const KCOL={flow:'#038387',spec:'#4f6bed',ai:'#8764b8',now:'#eaa300',form:'#ca5010',soft:'#c239b3',connect:'#0099bc',after:'#8e562e'};
const ACTS=['show_task','show_tag','show_screen','show_touch','show_weight'],ACTL={show_task:'タスクマネージャーを見せる',show_tag:'値札を一緒に見る',show_screen:'画面を見比べてもらう',show_touch:'キーボードを触ってもらう',show_weight:'実機を持ってもらう'};

/* ---------- 機種の値の読み方 / reading product values ---------- */
// 発売日が分からない機種は、時期（2025 冬 など）の始まりの月で並べる / unknown release dates fall back to the season's first month
const seasonDate=x=>{const [y,s]=x.season.split(' ');return`${y}-${{春:'01',夏:'06',秋:'09',秋冬:'10',冬:'10'}[s]||'01'}-01`};
// 画面のないデスクトップ（タワー・スリム・小型）は form を持ち、display.inch は null。0 として比べないよう、画面の大きさは必ずここを通す / desktops without a built-in screen
const noScr=x=>!!x.form,sit=x=>noScr(x)||x.display.inch>=20,scT=x=>noScr(x)?'画面なし':x.display.inch+' 型',scS=x=>noScr(x)?'なし':x.display.inch+' 型';
const kindOf=x=>noScr(x)?'box':x.display.inch<15?'mobile':x.display.inch<20?'note':'desk';
const mcpu=n=>D.cpus.find(c=>c.name===n)||{};
const kg=v=>v==null?'未確認':`約 ${v} kg`,hr=v=>v==null?'未確認':`約 ${v} 時間`;
const TIER={1:'入門',2:'標準',3:'高性能'};
/* 解像度の呼び名を画素数にそろえる / resolution names to pixels */
const RESP={'WUXGA':[1920,1200],'フル HD':[1920,1080],'WQXGA':[2560,1600]};
const px=x=>{const r=x.display.resolution;if(!r)return null;if(RESP[r])return RESP[r];const m=r.match(/^(\d+)×(\d+)$/);return m?[+m[1],+m[2]]:null};
const ppi=x=>{const p=px(x);return p?Math.round(Math.hypot(...p)/x.display.inch):null};
const aspect=x=>{const p=px(x);if(!p)return null;const r=p[0]/p[1];return Math.abs(r-1.6)<.02?'16:10':Math.abs(r-16/9)<.02?'16:9':Math.abs(r-1.5)<.02?'3:2':`${r.toFixed(2)}:1`};
const offK=x=>{const o=x.office;return o==null?null:/選べる/.test(o)?'選べる':/^なし/.test(o)?'なし':'付き'};
const warrY=x=>{const m=(x.warranty||'').match(/(\d) 年/);return m?+m[1]:null};
// 元モデルとの違いを仕様から出す（元モデルそのものと紐づくときだけ） / spec differences against the linked base model
const AUTO=[['cpu',x=>x.cpu,v=>v],['mem',x=>x.memoryGB,v=>v+' GB'],['ssd',x=>x.storageGB,v=>'SSD '+gb(v)],['touch',x=>x.display.touch,v=>v?'タッチあり':'タッチなし'],['odd',x=>x.opticalDrive,v=>v?'光学ドライブあり':'光学ドライブなし']];
const autoDiff=x=>{const o=x.original,b=o?.baseExact&&mById(o.baseId);if(!b)return [];return AUTO.filter(([,f])=>f(x)!=null&&f(b)!=null&&f(x)!==f(b)).map(([k,f,fmt])=>[k,fmt(f(b)),fmt(f(x))])};

// 重さは持ち運びのための値。画面のない機種は、軽くても持ち運び用ではないので比べない / weight is compared for carrying only
const W=x=>noScr(x)?null:x.weightKg,BT=x=>x.batteryVideoHours,P0=x=>x.ports||{};
// Mac・Surface などは JEITA の動画再生時間を出していない。絞り込みから黙って消えないよう、別の測り方の値も使い「※」を付ける / models without the JEITA figure stay in the filter, marked with ※
const BX=x=>x.batteryVideoHours??x.batteryOther?.hours??null,btT=x=>x.batteryVideoHours?x.batteryVideoHours+' 時間':x.batteryOther?x.batteryOther.hours+' 時間※':null;

/* ---------- 絞る・並べる / filters and sorting ---------- */
let FGC=null;
function FG(){return FGC||(FGC=[
 {k:'size',t:'画面の大きさ',m:'or',o:[['s13','13 型台まで',x=>!noScr(x)&&x.display.inch<13.95],['s14','14 型',x=>x.display.inch>=13.95&&x.display.inch<15],['s15','15 型台',x=>x.display.inch>=15&&x.display.inch<15.95],['s16','16 型以上',x=>x.display.inch>=15.95&&x.display.inch<20],['desk','一体型（23〜27 型）',x=>x.display.inch>=20],['box','画面なし（タワー・小型）',noScr]]},
 {k:'maker',t:'メーカー',m:'or',o:D.makers.map(m=>[m.maker,m.makerName.split('（')[0],x=>x.maker===m.maker])},
 {k:'store',t:'店',m:'or',o:[['base','通常モデル',x=>!x.original],...[...new Set(allModels().filter(x=>x.original).map(x=>x.original.store))].map(s=>[s,`${s}だけの機種`,x=>x.original?.store===s])]},
 {k:'mem',t:'メモリ',m:'or',o:[['8','8 GB まで',x=>x.memoryGB&&x.memoryGB<=8],['16','12〜16 GB',x=>x.memoryGB>8&&x.memoryGB<=16],['32','24〜32 GB',x=>x.memoryGB>16&&x.memoryGB<=32],['64','48 GB 以上',x=>x.memoryGB>32]]},
 {k:'ssd',t:'ストレージ',m:'or',o:[['256','256 GB まで',x=>x.storageGB&&x.storageGB<=256],['512','512 GB',x=>x.storageGB>256&&x.storageGB<=512],['1t','1 TB 以上',x=>x.storageGB>512]]},
 {k:'wt',t:'重さ',m:'one',u:W,un:'重さ',o:[['1','1 kg 未満',lt(W,1)],['1.3','1.3 kg 未満',lt(W,1.3)],['1.5','1.5 kg 未満',lt(W,1.5)]]},
 {k:'bt',t:'電池（動画再生）',m:'one',u:BX,un:'電池の時間',nt:L=>L.some(x=>!BT(x)&&x.batteryOther)?'※ の電池は、動画配信の視聴など測り方が違う時間です。ほかの機種とそのまま比べられません。':'',o:[['10','10 時間以上',ge(BX,10)],['15','15 時間以上',ge(BX,15)],['20','20 時間以上',ge(BX,20)]]},
 {k:'tier',t:'CPU の性能の目安',m:'or',c:1,o:[3,2,1].map(n=>[String(n),TIER[n],x=>mcpu(x.cpu).tier===n])},
 {k:'cv',t:'CPU のメーカー',m:'or',c:1,o:[...new Set(D.cpus.map(c=>c.vendor))].map(v=>[v,v,x=>mcpu(x.cpu).vendor===v])},
 {k:'use',t:'使い勝手',m:'and',c:1,o:[['odd','光学ドライブ（DVD）',x=>x.opticalDrive===true],['bd','ブルーレイ',x=>x.opticalType==='ブルーレイ'],['ten','テンキー',x=>x.tenkey===true],['kl','キーボードのライト',x=>x.keyboardBacklight===true],['face','顔認証',x=>/顔/.test(x.biometrics||'')],['fin','指紋認証',x=>/指紋/.test(x.biometrics||'')],['gpu','専用 GPU',x=>!!x.gpu],['cp','Copilot+ PC',x=>x.copilotPlus===true],['mup','メモリを増やせる',x=>x.memoryExpandable===true],['rb','電池を自分で交換できる',x=>x.replaceableBattery===true]]},
 {k:'scr',t:'画面の種類',m:'and',c:1,o:[['touch','タッチ対応',x=>x.display.touch===true],['conv','2-in-1（回る・外れる）',x=>x.convertible===true],['oled','有機 EL',x=>x.panel==='有機 EL'],['hz','120 Hz 以上',ge(x=>x.refreshHz,120)],['fine','細かい（200 ppi 以上）',ge(ppi,200)],['ng','非光沢',x=>x.surface==='非光沢']]},
 {k:'port',t:'端子・通信',m:'and',c:1,o:[['hdmi','HDMI',x=>P0(x).hdmi===true],['lan','有線 LAN',x=>!!x.wiredLanGbps],['sd','SD カード（大きいまま）',x=>P0(x).card==='SD'],['msd','microSD',x=>P0(x).card==='microSD'],['tb','USB4・Thunderbolt',x=>!!x.usb4],['a2','USB-A が 2 個以上',ge(x=>P0(x).usbA,2)],['w7','Wi-Fi 7',x=>/7/.test(x.wifi||'')]]},
 {k:'off',t:'Office',m:'or',c:1,o:[['選べる','選べる',x=>offK(x)==='選べる'],['付き','付き',x=>offK(x)==='付き'],['なし','なし',x=>offK(x)==='なし']]},
 {k:'yr',t:'発売の時期',m:'or',c:1,o:(Y=>Y.slice(0,3).map((y,i)=>[y,i===2?`${y} 年以前`:`${y} 年`,x=>i===2?x.season.slice(0,4)<=y:x.season.startsWith(y)]))([...new Set(allModels().map(x=>x.season.slice(0,4)))].sort().reverse())}])}
/* 使い方から選ぶ。条件の組み合わせを一度に入れる / presets fill in several conditions at once */
const USES=[['move','毎日持ち歩く','1.3 kg 未満・10 時間以上',{wt:['1.3'],bt:['10']}],['home','家で CD・DVD も使う','15 型以上・光学ドライブ',{size:['s15','s16','desk'],use:['odd']}],['work','仕事・書類づくり','テンキー・16 GB 以上',{mem:['16','32','64'],use:['ten']}],['big','大きい画面で見る','16 型以上',{size:['s16','desk']}],['edit','動画編集・ゲーム','専用 GPU・16 GB 以上',{mem:['16','32','64'],use:['gpu']}],['long','長く使う','32 GB・性能は標準以上',{mem:['32','64'],tier:['2','3']}]];
const scoreOfCpu=x=>mcpu(x.cpu).passmark??null;
// [見出し, 値, 最初の向き(1 小さい順 / -1 大きい順), 並べ順の言葉]
const MS={name:['機種',x=>x.mk+x.name,1,'名前の順'],cpu:['CPU',scoreOfCpu,-1,'CPU の点数が高い順'],mem:['メモリ',x=>x.memoryGB,-1,'メモリが多い順'],ssd:['SSD',x=>x.storageGB,-1,'SSD が大きい順'],inch:['画面',x=>x.display.inch,-1,'画面が大きい順'],wt:['重さ',W,1,'軽い順'],bt:['電池',BT,-1,'電池が長い順'],new:['発売',x=>x.released||seasonDate(x),-1,'新しい順']};

/* ---------- 比べる項目 / comparison rows ---------- */
// k 印の名前, s まとまり, l 項目名, t 値の文字, n 補足, v 比べる値, d 良い向き(1 大きい / -1 小さい), b 良い値の言葉, u 差の単位, bar 棒, pop 項目の説明
const yn=(v,y='あり',n='なし')=>v===true?y:v===false?n:null;
const r1=v=>Math.round(v*1000)/1000,r2=v=>Math.round(v*100)/100;
const CR=[
 {k:'cpu',s:'基本の性能',l:'CPU',t:x=>x.cpu,n:x=>[mcpu(x.cpu).family,mcpu(x.cpu).arch==='Arm'?'Arm 系':''].filter(Boolean).join('・')},
 {k:'tier',s:'基本の性能',l:'性能の目安',t:x=>TIER[mcpu(x.cpu).tier]||null},
 {k:'score',s:'基本の性能',l:'CPU の点数',t:x=>scoreOfCpu(x)?.toLocaleString()||null,v:scoreOfCpu,d:1,b:'いちばん速い',u:'',bar:1,pop:'PassMark の CPU スコア。大きいほど速い目安'},
 {k:'mem',s:'基本の性能',l:'メモリ',t:x=>x.memoryGB?x.memoryGB+' GB':null,v:x=>x.memoryGB,d:1,b:'いちばん多い',u:' GB',bar:1},
 {k:'memup',s:'基本の性能',l:'メモリの増設',t:x=>x.memoryExpandable===true?(x.memoryMaxGB&&x.memoryMaxGB>x.memoryGB?`最大 ${x.memoryMaxGB} GB まで`:'できる'):x.memoryExpandable===false?'できない':null,n:x=>x.memorySlots?`差し込み口 ${x.memorySlots} つ・空き ${x.memoryFreeSlots??'—'}`:''},
 {k:'memty',s:'基本の性能',l:'メモリの種類',t:x=>x.memoryType},
 {k:'ssd',s:'基本の性能',l:'ストレージ',t:x=>x.storageGB?stx(x):null,v:x=>x.storageGB,d:1,b:'いちばん大きい',u:' GB',bar:1},
 {k:'gpu',s:'基本の性能',l:'GPU',t:x=>x.gpu||'CPU に内蔵'},
 {k:'npu',s:'基本の性能',l:'NPU（AI 用）',t:x=>mcpu(x.cpu).npuTops!=null?(mcpu(x.cpu).npuTops?mcpu(x.cpu).npuTops+' TOPS':'なし'):null,v:x=>mcpu(x.cpu).npuTops??null,d:1,b:'いちばん高い',u:' TOPS',bar:1,pop:'40 TOPS 以上が Copilot+ PC の条件のひとつ'},
 {k:'cp',s:'基本の性能',l:'Copilot+ PC',t:x=>yn(x.copilotPlus,'対応','対応しない')},
 {k:'os',s:'基本の性能',l:'OS',t:x=>x.os||'Windows'},
 {k:'disp',s:'画面',l:'大きさ',t:x=>noScr(x)?'なし（モニターは別）':scT(x),v:x=>x.display.inch},
 {k:'res',s:'画面',l:'解像度',t:x=>px(x)?px(x).join('×'):x.display.resolution||null,f:x=>!noScr(x),n:x=>RESP[x.display.resolution]?x.display.resolution:''},
 {k:'ppi',s:'画面',l:'細かさ',f:x=>!noScr(x),t:x=>ppi(x)?ppi(x)+' ppi':null,v:ppi,d:1,b:'いちばん細かい',u:' ppi',bar:1,pop:'1 インチに並ぶ点の数。解像度と大きさから計算'},
 {k:'asp',s:'画面',l:'縦横の比',f:x=>!noScr(x),t:aspect},
 {k:'panel',s:'画面',l:'パネル',f:x=>!noScr(x),t:x=>x.panel},
 {k:'hz',s:'画面',l:'なめらかさ',f:x=>!noScr(x),t:x=>x.refreshHz?x.refreshHz+' Hz':null,v:x=>x.refreshHz??null,d:1,b:'いちばんなめらか',u:' Hz',bar:1,pop:'1 秒に画面を書き換える回数'},
 {k:'surface',s:'画面',l:'表面',f:x=>!noScr(x),t:x=>x.surface},
 {k:'touch',s:'画面',l:'タッチ',f:x=>!noScr(x),t:x=>yn(x.display.touch,'対応','なし')},
 {k:'conv',s:'画面',l:'形',t:x=>noScr(x)?`デスクトップ（${x.form}）`:kindOf(x)==='desk'?'一体型':x.convertible?'2-in-1':'ノート'},
 {k:'weight',s:'持ち運び',l:'重さ',t:x=>x.weightKg?(x.weightKg<1?`約 ${Math.round(x.weightKg*1000)} g`:`約 ${x.weightKg} kg`):null,v:W,d:-1,b:'いちばん軽い',u:' kg',bar:1},
 {k:'thick',s:'持ち運び',l:'厚さ',f:x=>!noScr(x),t:x=>x.thicknessMm&&!sit(x)?`${x.thicknessMm} mm`:null,v:x=>sit(x)?null:x.thicknessMm??null,d:-1,b:'いちばん薄い',u:' mm',bar:1},
 {k:'foot',s:'持ち運び',l:'幅 × 奥行',t:x=>x.widthMm?`${Math.round(x.widthMm)} × ${Math.round(x.depthMm)} mm`:null,n:x=>x.heightMm?`高さ ${Math.round(x.heightMm)} mm`:'',v:x=>x.widthMm?Math.round(x.widthMm*x.depthMm/100):null,d:-1,b:'いちばん小さい',u:null,pop:'A4 の紙は 297 × 210 mm'},
 {k:'batt',s:'持ち運び',l:'電池（動画再生）',t:x=>x.batteryVideoHours?`約 ${x.batteryVideoHours} 時間`:x.batteryOther?`約 ${x.batteryOther.hours} 時間`:sit(x)?'据え置き':null,n:x=>!x.batteryVideoHours&&x.batteryOther?`${x.batteryOther.how}。ほかの機種と測り方が違う`:'',v:x=>x.batteryVideoHours??null,d:1,b:'いちばん長い',u:' 時間',bar:1},
 {k:'idle',s:'持ち運び',l:'電池（待機）',f:x=>!sit(x),t:x=>x.batteryIdleHours?`約 ${x.batteryIdleHours} 時間`:null,v:x=>x.batteryIdleHours??null,d:1,b:'いちばん長い',u:' 時間',bar:1,pop:'画面をつけて何もしないときの時間'},
 {k:'rbatt',s:'持ち運び',l:'電池の交換',t:x=>x.replaceableBattery===true?'自分でできる':null},
 {k:'pd',s:'持ち運び',l:'USB-C で充電',t:x=>x.usbPd===true?'できる':null},
 {k:'usbc',s:'つなぐ',l:'USB-C',t:x=>cnt0(P0(x).usbC),v:x=>P0(x).usbC??null,n:x=>x.usb4?`${x.usb4} 対応`:''},
 {k:'usba',s:'つなぐ',l:'USB-A',t:x=>cnt0(P0(x).usbA),v:x=>P0(x).usbA??null},
 {k:'hdmi',s:'つなぐ',l:'HDMI',t:x=>yn(P0(x).hdmi)},
 {k:'vout',s:'つなぐ',l:'モニターをつなぐ端子',f:noScr,t:x=>x.videoOut},
 {k:'card',s:'つなぐ',l:'カードの差し込み口',t:x=>'card' in P0(x)?P0(x).card||'なし':null},
 {k:'lan',s:'つなぐ',l:'有線 LAN',t:x=>x.wiredLanGbps?`あり（${x.wiredLanGbps} Gbps）`:x.wiredLanGbps===0?'なし':null},
 {k:'wifi',s:'つなぐ',l:'Wi-Fi',t:x=>x.wifi},
 {k:'odd',s:'使い勝手',l:'光学ドライブ',t:x=>x.opticalDrive===true?x.opticalType||'あり':yn(x.opticalDrive)},
 {k:'kbm',s:'使い勝手',l:'キーボードとマウス',f:noScr,t:x=>yn(x.kbMouse,'付属','別売り')},
 {k:'tenkey',s:'使い勝手',l:'テンキー',f:x=>!noScr(x),t:x=>yn(x.tenkey)},
 {k:'kl',s:'使い勝手',l:'キーボードのライト',f:x=>!noScr(x),t:x=>yn(x.keyboardBacklight)},
 {k:'bio',s:'使い勝手',l:'顔認証・指紋',f:x=>!noScr(x)||!!x.biometrics,t:x=>x.biometrics},
 {k:'cam',s:'使い勝手',l:'カメラ',f:x=>!noScr(x),t:x=>x.camera},
 {k:'office',s:'買うとき',l:'Office',t:offK,n:x=>offK(x)==='なし'?'':(x.office||'')},
 {k:'warr',s:'買うとき',l:'保証',t:x=>x.warranty,v:warrY,d:1,b:'いちばん長い',u:null},
 {k:'color',s:'買うとき',l:'色',t:x=>x.colors?.length?x.colors.join('・'):null},
 {k:'season',s:'買うとき',l:'発売',t:x=>x.season,n:x=>x.released?x.released.replace(/-0?/g,'/'):''}];
function cnt0(v){return v==null?null:v?v+' 個':'なし'}
const CRB=['cpu','tier','score','mem','memup','ssd','gpu','cp','disp','res','ppi','touch','weight','thick','batt','usbc','usba','hdmi','vout','card','lan','wifi','odd','kbm','tenkey','bio','office','warr','color','season'];
/* よいところ・確かめるところ / strengths and things to check, written from the compared values */
const only=(L,x,f)=>f(x)===true&&L.every(y=>y===x||f(y)===false);
function merits(L,x){const o=[],bestBy=(k,fmt,min)=>{const r=CR.find(r=>r.k===k),V=L.map(y=>r.v(y));if(V.some(v=>v==null))return;const me=r.v(x),O=L.filter(y=>y!==x).map(y=>r.v(y)),nx=r.d>0?Math.max(...O):Math.min(...O),df=r1((me-nx)*r.d);if(df>0&&df>=min(nx))o.push(fmt(df,nx,me))};
 if(L.length>1){bestBy('weight',d=>`いちばん軽い（次より ${d<1?Math.round(d*1000)+' g':r2(d)+' kg'} 軽い）`,()=>.03);
 bestBy('batt',d=>`電池がいちばん長い（次より ${r1(d)} 時間）`,()=>.5);
 bestBy('score',(d,n)=>`CPU がいちばん速い（点数が次より ${Math.round(100*d/n)} % 高い）`,n=>n*.05);
 bestBy('mem',(d,n,m)=>`メモリがいちばん多い（${m} GB）`,()=>1);bestBy('ssd',(d,n,m)=>`保存できる量がいちばん多い（${gb(m)}）`,()=>1);
 bestBy('ppi',()=>'画面がいちばん細かい',n=>n*.08);
 if(only(L,x,y=>y.opticalDrive))o.push(`CD・DVD が使えるのはこの機種だけ${x.opticalType==='ブルーレイ'?'（ブルーレイも）':''}`);
 if(only(L,x,y=>!!y.gpu))o.push(`専用 GPU があるのはこの機種だけ`);if(only(L,x,y=>y.display.touch))o.push('タッチできるのはこの機種だけ');if(only(L,x,y=>y.copilotPlus))o.push('Copilot+ PC はこの機種だけ')}
 const w=warrY(x);if(w>1)o.push(`メーカー保証が ${w} 年`);if(x.original?.diff&&!/^公開されている|^近い通常/.test(x.original.diff)&&!o.length)o.push(`${x.original.store}の独自仕様：${x.original.diff}`);
 // 1 位でなくても、それだけで勧められる点を足す / absolute strengths, not only first places
 const AB=x=>[[W(x)&&W(x)<1&&!sit(x),'1 kg を切る軽さ','軽い'],[BT(x)>=15,`電池が長い（動画再生 ${BT(x)} 時間）`,'電池'],[scoreOfCpu(x)>=25000&&mcpu(x.cpu).tier===3,'CPU が高性能','CPU'],[x.memoryGB>=32,`メモリが多い（${x.memoryGB} GB）`,'メモリ'],[ppi(x)>=200,'画面が細かい','細かい'],[x.refreshHz>=120,`画面がなめらか（${x.refreshHz} Hz）`,'なめらか'],[x.panel==='有機 EL','色が鮮やかな有機 EL','有機'],[x.display.touch===true,'タッチできる','タッチ'],[x.convertible,'画面を回してタブレットのように使える','回'],[x.replaceableBattery,'電池を自分で交換できる','交換'],[x.copilotPlus===true,'Copilot+ PC の AI 機能が使える','Copilot'],[x.memoryExpandable===true,'メモリを後から増やせる','増や'],[P0(x).hdmi&&P0(x).usbA>=2&&x.wiredLanGbps,'変換なしで HDMI・USB・有線 LAN につなげる','HDMI']];
 // どの機種にも当てはまることは、選ぶ決め手にならないので出さない / skip what every compared model shares
 const T=L.map(AB);AB(x).forEach(([ok,t,k],i)=>{if(o.length<3&&ok&&(L.length===1||!T.every(a=>a[i][0]))&&!o.some(y=>y.includes(k)))o.push(t)});
 return o.slice(0,4)}
function checks(L,x){const o=[],c=mcpu(x.cpu);if(noScr(x))o.push(`画面は付いていない。モニター${x.kbMouse===false?'・キーボード・マウス':''}が別に要る`);if(x.os)o.push(`${x.os}。Windows のソフトは動かない`);else if(c.arch==='Arm')o.push('Arm 系の CPU。使うソフトとプリンターが動くか確かめる');
 if(x.memoryGB&&x.memoryGB<=8)o.push('メモリが 8 GB。同時に多く開くと遅くなりやすい');if(x.memoryExpandable===false&&x.memoryGB<=16)o.push('メモリは後から増やせない');
 if(L.length>1&&x.opticalDrive===false&&L.some(y=>y.opticalDrive))o.push('CD・DVD は外付けのドライブが要る');if(offK(x)==='なし')o.push('Office は付いていない');if(L.length>1&&P0(x).hdmi===false&&L.some(y=>P0(y).hdmi))o.push('テレビにつなぐには HDMI の変換が要る');
 if(L.length>1&&W(x)&&L.every(y=>y===x||(y.weightKg&&x.weightKg-y.weightKg>=.3)))o.push('この中でいちばん重い');
 if(L.length>1&&x.batteryVideoHours&&L.every(y=>y===x||(y.batteryVideoHours&&y.batteryVideoHours-x.batteryVideoHours>=2)))o.push('この中で電池がいちばん短い');
 return o.slice(0,3)}

/* 一覧の 2 行目。開かなくても違いが分かるよう、値が分かっている特徴だけを並べる / the feature line under each row */
function feats(x){const P=P0(x),o=[],p=px(x);
 if(noScr(x))o.push(x.form,x.kbMouse?'キーボード・マウス付き':'');if(p)o.push(p.join('×'));if(x.refreshHz>60)o.push(x.refreshHz+' Hz');if(x.panel==='有機 EL')o.push('有機 EL');if(x.display.touch)o.push('タッチ');if(x.convertible)o.push('2-in-1');
 if(x.opticalDrive)o.push(x.opticalType||'光学ドライブ');if(x.tenkey)o.push('テンキー');if(x.biometrics&&x.biometrics!=='なし')o.push(x.biometrics);
 const t=[P.usbC?`USB-C ${P.usbC}`:'',P.usbA?`USB-A ${P.usbA}`:'',P.hdmi?'HDMI':'',P.card||'',x.wiredLanGbps?'有線 LAN':''].filter(Boolean);o.push(...t);if(x.wifi)o.push(x.wifi);
 if(x.memoryExpandable)o.push(x.memoryMaxGB>x.memoryGB?`メモリ最大 ${x.memoryMaxGB} GB`:'メモリ増設');if(x.replaceableBattery)o.push('電池交換');if(x.copilotPlus)o.push('Copilot+ PC');const f=offK(x);if(f)o.push(f==='なし'?'Office なし':f==='付き'?'Office 付き':'Office 選べる');const w=warrY(x);if(w>1)o.push(`保証 ${w} 年`);return o.filter(Boolean)}
const mkey=x=>[['CPU',x.cpu+(x.gpu?`・${x.gpu.replace('GeForce ','').replace(/（.*/,'')}`:'')],['メモリ',x.memoryGB?x.memoryGB+' GB':null],['ストレージ',x.storageGB?gb(x.storageGB):null],['画面',noScr(x)?'なし（モニターは別）':scT(x)],['重さ',x.weightKg?x.weightKg+' kg':null],['電池',btT(x)||(sit(x)?'据え置き':null)]];
/* ---------- 一覧と札に出す中身 / what lists and tags show ---------- */
// メーカーの別の呼び方。値札や会話ではカタカナや会社名で呼ぶ / other names people use for the makers
const ALIAS={fmv:'富士通 fujitsu ライフブック',nec:'ラビー ラヴィ ラビエ 日本電気',dynabook:'ダイナブック 東芝 toshiba',lenovo:'レノボ',dell:'デル',asus:'エイスース アスース',apple:'アップル mac マック',microsoft:'マイクロソフト サーフェス',hp:'エイチピー ヒューレットパッカード',vaio:'バイオ ソニー',msi:'エムエスアイ',acer:'エイサー',gigabyte:'ギガバイト',panasonic:"パナソニック レッツノート let's note letsnote",lg:'エルジー グラム'};
const YOMI=[['MacBook','マックブック'],['iMac','アイマック'],['Mac mini','マックミニ'],['Mac Studio','マックスタジオ']],mWhen=x=>x.season,mText=x=>[x.name.replace(/モデル/g,''),...YOMI.filter(([n])=>x.name.includes(n)).map(a=>a[1]),x.cpu,x.mk,ALIAS[x.maker]||'',noScr(x)?'デスクトップ '+x.form:'',x.gpu||'',x.os==='ChromeOS'?'クロームブック chromebook':'',(x.colors||[]).join(' ').replace(/バイオレット/g,'紫'),x.original?'オリジナル'+x.original.store+x.original.label.replace(/モデル/g,''):''].join(' ');
/* 検索の言葉を仕様の値に直す。「5」が型番やほかの数字に当たらないよう、CPU・容量・大きさは値で比べる / turn spec words into value checks */
function pcQuery(q){const P=[],eat=(re,f)=>{q=q.replace(re,(...a)=>{const p=f(...a);if(!p)return a[0];P.push(p);return' '})},cp=re=>x=>re.test(mfold(x.cpu));
 q=q.replace(/うるとら/g,'ultra').replace(/らいぜん/g,'ryzen').replace(/すなどら(ごん)?|すなっぷどらごん/g,'snapdragon').replace(/いんち|inch/g,'型').replace(/こあ(?=\s*(ultra|i?\d))/g,'core');
 eat(/(?:core\s*)?ultra\s*(x?\d)(?:\s*(\d{3}\w*))?(?!\w)/g,(m,a,b)=>cp(new RegExp(`^core ultra ${a}(?!\\d)`+(b?`.*${b}`:''))));
 eat(/ryzen\s*ai\s*(\d)(?!\d)(?:\s*(\d{3}))?(?!\w)/g,(m,a,b)=>cp(new RegExp(`^ryzen ai ${a}(?!\\d)`+(b?`.*${b}`:''))));
 eat(/ryzen\s*(\d)(?!\d)(?:\s*(\d{2,4}\w*))?(?!\w)/g,(m,a,b)=>cp(new RegExp(`^ryzen (ai )?${a}(?!\\d)`+(b?`.*${b}`:''))));
 eat(/(?:core\s*)?(?<![a-z0-9])i([3579])(?:[\s-]*(\d{4,5}\w*))?(?!\w)/g,(m,a,b)=>cp(new RegExp(`^core i${a}`+(b?`-${b}`:''))));
 eat(/core\s*([3579])(?!\d)(?:\s*(\d{3}\w*))?(?!\w)/g,(m,a,b)=>cp(new RegExp(`^core ${a}(?!\\d)`+(b?`.*${b}`:''))));
 eat(/(?:rtx\s*)(\d{4})(?:\s*(ti))?/g,(m,a,b)=>x=>mfold(x.gpu).includes('rtx '+a+(b?' ti':'')));
 eat(/(?<![\d.a-z])(\d+)\s*tb?(?!\w)/g,(m,n)=>x=>x.storageGB>=n*1000&&x.storageGB<=n*1024);
 eat(/(?<![\d.a-z])(\d+)\s*(?:gb?|ぎが)(?!\w)/g,(m,n)=>+n===5?null:+n>=128?x=>x.storageGB===+n||x.memoryGB===+n:x=>x.memoryGB===+n);
 // 「1 kg 以下」「14 型」 / weight limits and screen sizes
 eat(/(?<![\d.a-z])(\d(?:\.\d+)?)\s*(?:kg|きろ)\s*(以下|未満|まで|より軽い|切り|ぎり)?/g,(m,n)=>x=>W(x)!=null&&W(x)<=+n);
 eat(/(?<![\d.a-z])(\d\d(?:\.\d+)?)\s*型/g,(m,n)=>n.includes('.')?x=>x.display.inch===+n:x=>!noScr(x)&&Math.floor(x.display.inch+.05)===+n||x.display.inch>=20&&Math.round(x.display.inch)===+n);
 for(const [re,f] of PCWORD)eat(re,()=>f);
 return{P,rest:q.replace(/(?<=^|\s)(の|で|と|が|付き|つき|あり|対応|搭載|めもり|ssd|ぱそこん|pc|画面|型)(?=\s|$)/g,' ')}}
const PCWORD=[[/紫(色|い)?|ぱーぷる|ばいおれっと/g,x=>/紫|パープル|バイオレット/.test((x.colors||[]).join())],[/2\s*in\s*1|つーいんわん|こんばーちぶる/g,x=>x.convertible===true||/2.?in.?1/i.test(x.name)],[/たっち(ぱねる)?/g,x=>x.display.touch===true],[/ぶるーれい|blu-?ray/g,x=>x.opticalType==='ブルーレイ'],[/(?<![a-z])(?:dvd|cd)(?![a-z])|光学(どらいぶ)?|でぃすくどらいぶ/g,x=>x.opticalDrive===true],
 [/有機\s*el|oled/g,x=>x.panel==='有機 EL'],[/てんきー/g,x=>x.tenkey===true],[/画面\s*(なし|無し)|もにたー\s*(なし|無し|別売り?)|本体(だけ|のみ)/g,noScr],[/みに\s*(ぴーしー|pc|ぱそこん)|小型\s*(pc|ですくとっぷ)/g,x=>x.form==='小型'],[/一体型|おーるいんわん/g,x=>x.display.inch>=20],[/ですくとっぷ/g,sit],[/たわー/g,x=>x.form==='タワー'||/タワー/.test(x.name)],[/げーみんぐ|ぐらぼ|専用\s*gpu/g,x=>!!x.gpu],[/copilot\s*\+?|こぱいろっと(ぷらす)?|(?<![a-z])ai\s*pc/g,x=>x.copilotPlus===true],[/顔認証/g,x=>/顔/.test(x.biometrics||'')],[/指紋(認証)?/g,x=>/指紋/.test(x.biometrics||'')],
 [/軽い|軽量/g,x=>W(x)!=null&&W(x)<1.1],[/もばいる/g,x=>kindOf(x)==='mobile'],[/有線\s*lan/g,x=>!!x.wiredLanGbps],[/(?:office|おふぃす)\s*(?:なし|無し|無)/g,x=>/^なし/.test(x.office||'')],[/(?<![a-z])office(?![a-z])|おふぃす/g,x=>x.office!=null&&!/^なし/.test(x.office)],[/黒(色|い)?|ぶらっく/g,x=>/黒|ブラック|ダーク/.test((x.colors||[]).join())],[/白(色|い)?|ほわいと/g,x=>/白|ホワイト|パール/.test((x.colors||[]).join())],[/赤(色|い)?|れっど/g,x=>/赤|レッド/.test((x.colors||[]).join())],[/ぴんく|ろーず/g,x=>/ピンク|ローズ|コーラル/.test((x.colors||[]).join())],[/青(色|い)?|ぶるー(?!れい)/g,x=>/青|ブルー|ネイビー/.test((x.colors||[]).join())],[/しるばー|銀色?/g,x=>/シルバー|プラチナ/.test((x.colors||[]).join())],[/ごーるど|金色/g,x=>/ゴールド/.test((x.colors||[]).join())]];
const mThin=x=>[x.cpu+(x.gpu?' + '+x.gpu.replace('GeForce ','').replace(/（.*/,''):''),x.memoryGB?x.memoryGB+' GB':'',x.storageGB?gb(x.storageGB):'',scT(x),x.weightKg?x.weightKg+' kg':''];
const mPick=m=>[m.cpu,m.memoryGB?m.memoryGB+' GB':'',stx(m),scT(m),m.weightKg?m.weightKg+' kg':'',m.batteryVideoHours?`電池 ${m.batteryVideoHours} 時間`:''];
const mOne=x=>`${esc(x.mk)}・${esc(x.cpu)}・${scT(x)}・${esc(x.partNumber)}`;
const mNarrow=x=>`<div class="mcs"><span>${esc(x.cpu)}${x.gpu?`・${esc(x.gpu.replace(/（.*/,''))}`:''}</span></div><div class="mcg"><span><small>メモリ</small>${x.memoryGB?x.memoryGB+' GB':'—'}</span><span><small>SSD</small>${x.storageGB?gb(x.storageGB):'—'}</span><span><small>画面</small>${scS(x)}</span><span><small>重さ</small>${x.weightKg?x.weightKg+' kg':'—'}</span><span><small>電池</small>${btT(x)||'—'}</span></div>`;
const mKeyCell=x=>`<b>${esc(x.cpu)}</b>${x.gpu?`<span>${esc(x.gpu)}</span>`:''}<span>${[x.memoryGB?x.memoryGB+' GB':'—',x.storageGB?stx(x):'—'].map(t=>`<i>${esc(t)}</i>`).join('・')}</span><span>${[scT(x),x.weightKg?(x.weightKg<1?Math.round(x.weightKg*1000)+' g':x.weightKg+' kg'):'重さ —',btT(x)?'電池 '+btT(x):sit(x)?'据え置き':'電池 —'].map(t=>`<i>${t}</i>`).join('・')}</span>`;
const cpuPts=(x,sk)=>{const s=sk==='cpu'&&scoreOfCpu(x);return s?`<span class="msc num">${s.toLocaleString()} 点</span>`:''};
const MCOLS=[['cpu','',(x,na,sk)=>`<td class="cp">${esc(x.cpu)}${cpuPts(x,sk)}${x.gpu?`<span class="mlg">${esc(x.gpu.replace('GeForce ','').replace(/（.*/,''))}</span>`:''}</td>`],
 ['mem','r',(x,na,sk)=>`<td class="r">${x.memoryGB?x.memoryGB+' GB':na}</td>`],
 ['ssd','r',(x,na,sk)=>`<td class="r">${x.storageGB?gb(x.storageGB):na}</td>`],
 ['inch','r',(x,na,sk)=>`<td class="r">${scS(x)}</td>`],
 ['wt','r',(x,na,sk)=>`<td class="r">${x.weightKg?x.weightKg+' kg':na}</td>`],
 ['bt','r',(x,na,sk)=>`<td class="r">${btT(x)||na}</td>`]];
/* ---------- 買い場の機種で選ぶ：条件に当てる / judge real products against the customer's rules ---------- */
const HARD=new Set(['box','minMem','minTier','needGpu','office','needIntel','needCopilot','needPro','portable']);
function judgeReal(m,k){const c=mcpu(m.cpu),o=[],add=(key,l,st,t)=>o.push({key,l,st,t}),num=(key,l,v,ok,t)=>add(key,l,v==null?'unk':ok?'ok':'ng',v==null?'未確認（店頭で確かめる）':t);
 for(const [key,v] of Object.entries(k)){
  if(key==='minMem')num(key,'メモリ',m.memoryGB,m.memoryGB>=v,`${m.memoryGB} GB（${v} GB 以上）`);
  else if(key==='minTier')num(key,'性能',c.tier,c.tier>=v,m.cpu);
  else if(key==='minSsd')num(key,'保存容量',m.storageGB,m.storageGB>=v,`${gb(m.storageGB)}（${gb(v>=1000?1024:v)} 以上）`);
  else if(key==='maxWeight')sit(m)?add('portable','重さ','ng','持ち運べない形'):num(key,'重さ',m.weightKg,m.weightKg<=v,`約 ${m.weightKg} kg（${v} kg まで）`);
  else if((key==='minSize'||key==='maxSize')&&noScr(m))add(key,'画面','ng','画面なし（モニターが別に要る）');
  else if(key==='box'&&v)add(key,'形',noScr(m)?'ok':'ng',noScr(m)?`${m.form}。モニターは別に要る`:'画面付き');
  else if(key==='needMonitor'&&v){if(noScr(m))add(key,'モニター','ng','モニターを持っていないので、別に要る')}
  else if(key==='minSize')num(key,'画面',m.display.inch,m.display.inch>=v,`${m.display.inch} 型（${v} 型以上）`);
  else if(key==='maxSize')num(key,'大きさ',m.display.inch,m.display.inch<=v,`${m.display.inch} 型（${v} 型まで）`);
  else if(key==='needGpu'&&v)m.gpu&&c.arch==='Arm'?add(key,'GPU','unk',m.gpu+'。Arm なので、使うソフトが動くか確かめる'):add(key,'GPU',m.gpu?'ok':'ng',m.gpu||'専用 GPU なし');
  else if(key==='needDisc'&&v)num(key,'CD・DVD',m.opticalDrive,m.opticalDrive,m.opticalDrive?'ドライブあり':'ドライブなし');
  else if((key==='needTouch'||key==='minBattery')&&v&&noScr(m))add(key,key==='needTouch'?'タッチ':'電池','ng',key==='needTouch'?'モニターしだい':'コンセントにつないで使う形');
  else if(key==='needTouch'&&v)num(key,'タッチ',m.display.touch,m.display.touch,m.display.touch?'対応':'なし');
  else if(key==='needCopilot'&&v)num(key,'Copilot+ PC',m.copilotPlus,m.copilotPlus,m.copilotPlus?'対応':'対応なし');
  else if(key==='needIntel'&&v)num(key,'CPU のメーカー',c.vendor,c.vendor==='Intel',m.cpu);
  else if(key==='appsCheck'&&v)num(key,'ソフトの動作',c.arch,c.arch!=='Arm',c.arch==='Arm'?'Arm なので動作を確かめる':'Intel・AMD');
  else if(key==='minBattery')m.batteryVideoHours==null&&m.batteryOther?add(key,'電池','unk',`${m.batteryOther.hours} 時間（${m.batteryOther.how}）。測り方が違うので比べにくい`):num(key,'電池',m.batteryVideoHours,m.batteryVideoHours>=v,`約 ${m.batteryVideoHours} 時間（${v} 時間以上）`);
  else if(key==='office'&&v!=='none')num(key,'Office',m.office,!/^なし/.test(m.office||''),m.office);
  else if(key==='needPro'&&v)add(key,'Windows','unk','Home か Pro かを店頭で確かめる')}
 if(noScr(m)&&!k.box&&!o.some(x=>/画面|モニター/.test(x.l)))add('screen','画面','unk','画面なし。モニターを持っているか確かめる');
 // 用途に専用 GPU が要らないお客様には、ゲーミングや制作向けは過剰と見る
 if(m.gpu&&!k.needGpu)add('over','用途とのつり合い','ng','専用 GPU 付きで、使い方に対して性能が余る');
 // GPU 付きは数が少ないので、メモリと保存容量だけ届かない機種は「惜しい」とみる（増設や注文時の変更で補えることがある）
 const ng=o.filter(x=>x.st==='ng'),soft=k.needGpu&&ng.every(x=>x.key==='minSsd'||(x.key==='minMem'&&m.memoryGB>=16));return{m,o,fit:!ng.length?(o.some(x=>x.key==='needDisc'&&x.st==='unk')?1:2):soft||(ng.length===1&&!HARD.has(ng[0].key))?1:0,unk:o.filter(x=>x.st==='unk').length}}
const realRs=m=>`<span class="rs">${esc(m.cpu)}<br>メモリ ${gb(m.memoryGB)}・${stx(m)}<br>${scT(m)}・${kg(m.weightKg)}<br>CD・DVD ${m.opticalDrive==null?'未確認':m.opticalDrive?'あり':'なし'}${m.gpu?'<br>'+esc(m.gpu):''}</span>`;

/* ---------- クイズ：買い場の機種で答える / quizzes built from the product DB ---------- */
const isArm=m=>mcpu(m.cpu).arch==='Arm',win=m=>!m.os,stx=m=>`${m.storageType||'SSD'} ${gb(m.storageGB)}`,lap=m=>!sit(m),yn2=(v,a,b)=>v?a:b;
const DBQ=[
 {id:'db-disc',cat:'form',kid:'form-types',q:'「年賀状のソフトが CD なんです。そのまま使えるのがいいな」',g:m=>win(m)&&m.opticalDrive===true,b:m=>m.opticalDrive===false&&lap(m),show:['odd'],why:m=>`CD・DVD ${yn2(m.opticalDrive,'あり','なし')}`,ex:'CD を使う方には、まずドライブの有無で絞ります。ない機種でも、外付けのドライブを足す方法があります。'},
 {id:'db-light',cat:'form',kid:'form-size',q:'「毎日、電車で持って歩きます。とにかく軽いのを」',g:m=>win(m)&&lap(m)&&m.weightKg&&m.weightKg<=1.05,b:m=>m.weightKg>=1.35&&lap(m),show:['weight'],why:m=>`約 ${m.weightKg} kg`,ex:'毎日持ち運ぶなら 1 kg 前後が楽です。軽い機種は、端子や画面の大きさも一緒に確かめましょう。'},
 {id:'db-cp',cat:'ai',kid:'ai-copilotplus',q:'「Copilot+ PC がいいって聞いたんですけど、この中だとどれですか？」',g:m=>m.copilotPlus===true&&!m.gpu,b:m=>m.copilotPlus===false&&win(m)&&!m.gpu,show:[],why:m=>`${m.cpu}・${m.memoryGB} GB → ${m.copilotPlus?'要件を満たす':'満たさない'}`,ex:'NPU 40 TOPS 以上の CPU・メモリ 16 GB 以上・SSD 256 GB 以上がそろう機種です。値札では CPU の名前で見分けます。'},
 {id:'db-gpu',cat:'spec',kid:'spec-gaming',q:'「息子が 3D のゲームをしたいって。ちゃんと動くのはどれですか？」',g:m=>!!m.gpu&&!isArm(m),b:m=>!m.gpu&&win(m)&&lap(m),show:['gpu'],why:m=>m.gpu||'専用 GPU なし',ex:'重い 3D ゲームは専用 GPU 付きから選びます。遊ぶゲームの名前を聞いて、必要な性能も確かめましょう。'},
 {id:'db-touch',cat:'form',kid:'form-types',q:'「画面をさわって使えるのがいいんですけど」',g:m=>m.display.touch===true&&win(m),b:m=>m.display.touch===false&&win(m),show:['touch'],why:m=>`タッチ ${yn2(m.display.touch,'対応','なし')}`,ex:'見た目では分からないので、仕様で確かめます。展示機でさわってもらうのがいちばん早いです。'},
 {id:'db-mem',cat:'spec',kid:'spec-memory',q:'「4K の動画を編集します。いくつもソフトを開くので、机は広めがいいです」',g:m=>win(m)&&!isArm(m)&&m.memoryGB>=32&&!!m.gpu,b:m=>win(m)&&m.memoryGB<=16&&!m.gpu,show:['gpu'],why:m=>`メモリ ${m.memoryGB} GB・${m.gpu||'専用 GPU なし'}`,ex:'4K の編集は、専用 GPU と 32 GB 以上のメモリが目安です。どちらも後から足しにくい部分です。'},
 {id:'db-desk',cat:'form',kid:'form-types',q:'「リビングに置きっぱなしで、家族みんなで大きい画面で使いたい」',g:m=>win(m)&&m.display.inch>=23,b:m=>win(m)&&lap(m)&&m.display.inch<=16.5,show:[],why:m=>`${m.display.inch} 型${m.display.inch>=20?'の一体型':''}`,ex:'持ち運ばないなら、一体型はモニターもスピーカーも 1 つにまとまります。'},
 {id:'db-box',cat:'form',kid:'form-types',q:'「モニターは今あるのを使います。本体だけ買い替えたいんです」',g:m=>win(m)&&noScr(m),b:m=>win(m)&&!noScr(m),show:[],why:m=>noScr(m)?`${m.form}・画面なし`:`${m.display.inch} 型の画面付き`,ex:'画面のないデスクトップなら、今のモニターをそのまま使えます。モニターの端子（HDMI・DisplayPort）と、キーボード・マウスの有無を先に確かめましょう。'},
 {id:'db-arm',cat:'ai',kid:'ai-snapdragon',q:'「古いスキャナーと、会社の専用ソフトを使い続けたい」。動くかどうかの確認が、いちばん要るのは？',g:m=>win(m)&&isArm(m),b:m=>win(m)&&!isArm(m)&&!m.gpu,show:[],why:m=>`${m.cpu}（${isArm(m)?'Arm':'Intel・AMD'}）`,ex:'Snapdragon などの Arm の機種は、古いドライバや一部のソフトが動かないことがあります。CPU の名前で気づけるようにしましょう。'},
 {id:'db-over',cat:'spec',kid:'spec-gpu',q:'「ネットと写真を見るくらいです」。使い方に対して、性能が余りやすいのは？',g:m=>!!m.gpu&&lap(m)&&m.weightKg>=1.9,b:m=>win(m)&&!m.gpu&&m.weightKg&&m.weightKg<1.9&&lap(m),show:['weight','gpu'],why:m=>`${m.gpu||'専用 GPU なし'}・約 ${m.weightKg} kg`,ex:'専用 GPU は、使わない方には重さと電池の短さになります。別の機種で、費用も抑えられます。'},
 {id:'db-batt',cat:'form',kid:'form-battery',q:'「コンセントのない所で使います」。動画再生時の電池が、いちばん長いのは？',max:m=>m.batteryVideoHours,g:m=>win(m)&&lap(m)&&m.batteryVideoHours>=18,b:m=>win(m)&&lap(m)&&m.batteryVideoHours&&m.batteryVideoHours<=12,show:['batt'],why:m=>`動画再生時 約 ${m.batteryVideoHours} 時間`,ex:'同じ測り方の数字どうしで比べます。実際の使い方では短くなることも伝えましょう。'}];
const tagHtml=(m,show)=>`<span class="date">${esc(m.mk)}${m.original?`・${esc(m.original.store)}${m.original.confirmed===false?'の専用型番':'オリジナル'}`:''}</span><b>${esc(m.name)}</b><span class="rs">${esc(m.cpu)}<br>メモリ ${gb(m.memoryGB)}・${stx(m)}<br>${scT(m)}${show.includes('weight')?`・${kg(m.weightKg)}`:''}${show.includes('odd')?`<br>CD・DVD ${m.opticalDrive?'あり':'なし'}`:''}${show.includes('touch')?`<br>タッチ ${m.display.touch?'対応':'なし'}`:''}${show.includes('gpu')?`<br>${esc(m.gpu||'CPU に内蔵の GPU')}`:''}${show.includes('batt')?`<br>動画再生時 約 ${m.batteryVideoHours} 時間`:''}</span>`;

/* ---------- 条件から 3 台 / three picks ---------- */
const CH={use:['使い道',[['net','ネット・動画','メモリ 8 GB 以上',{minMem:8}],['work','仕事・大学','16 GB 以上・性能は標準以上',{minMem:16,minTier:2}],['photo','写真の編集','16 GB・1 TB 以上',{minMem:16,minTier:2,minSsd:1000}],['video','動画の編集','32 GB 以上・専用 GPU',{minMem:32,minTier:2,needGpu:true}],['game','3D のゲーム','16 GB 以上・専用 GPU',{minMem:16,minTier:2,needGpu:true}]]],
 carry:['持ち運び',[['day','毎日','1.3 kg まで',{maxWeight:1.3}],['some','ときどき','1.6 kg まで',{maxWeight:1.6}]]],
 size:['画面',[['s','小さめ','14 型まで',{maxSize:14}],['l','大きめ','15 型以上',{minSize:15}],['d','一体型','20 型以上',{minSize:20}],['b','画面なし','モニターは別',{box:true}]]],
 need:['必要なもの',[['disc','CD・DVD','',{needDisc:true}],['office','Office 付き','',{office:'need'}],['touch','タッチ','',{needTouch:true}],['batt','電池 10 時間以上','',{minBattery:10}],['cp','Copilot+ PC','',{needCopilot:true}],['apps','古い機器・専用ソフト','Arm を避ける',{appsCheck:true}]]]};
const CH0={use:'work',carry:null,size:null};
const relOf=m=>(m.released||seasonDate(m)).slice(0,7);
function chPick(){const k=chRules(),A=chJudge(k),G=A.filter(x=>x.fit===2),N=A.filter(x=>x.fit===1),out=[],used=new Set,key=x=>x.m.mk+x.m.series,
  ex=x=>(x.m.memoryGB-(k.minMem||8))/8+((mcpu(x.m.cpu).tier||1)-(k.minTier||1))+(x.m.gpu&&!k.needGpu?3:0)+Math.max(0,(x.m.storageGB||0)-(k.minSsd||512))/512+x.unk*1.5,
  take=(L,why,f)=>{const x=L.filter(x=>!used.has(key(x))).sort(f)[0];if(x&&out.length<3){used.add(key(x));out.push({...x,why})}},nw=(a,b)=>relOf(b.m).localeCompare(relOf(a.m)),big=v=>v??-1;
 // この 1 年に出た機種から選び、足りなければ前の機種も使う。暦の年で区切ると、1 月に「今年の機種」がなくなる / prefer the last 12 months, not the calendar year
 const y=(d=>`${d.getFullYear()-1}-${String(d.getMonth()+1).padStart(2,'0')}`)(new Date()),fr=L=>{const n=L.filter(x=>relOf(x.m)>=y);return n.length>=3?n:L},g0=fr(G),g=g0.filter(x=>!x.unk).length>=3?g0.filter(x=>!x.unk):g0;
 take(g,'条件にちょうどよい',(a,b)=>ex(a)-ex(b)||nw(a,b));
 if(chS().carry||chS().size==='s'){take(g.filter(x=>x.m.weightKg),'軽さで選ぶなら',(a,b)=>a.m.weightKg-b.m.weightKg);take(g.filter(x=>x.m.batteryVideoHours),'電池の長さで選ぶなら',(a,b)=>b.m.batteryVideoHours-a.m.batteryVideoHours)}
 // 条件を大きく超える機種（2 画面・クリエイター向けなど）は、余裕ではなく過剰 / headroom, not overkill
 const rm=g.filter(x=>ex(x)<=3.2);take(rm.some(x=>!used.has(key(x)))?rm:g,'性能の余裕で選ぶなら',(a,b)=>big(mcpu(b.m.cpu).passmark)-big(mcpu(a.m.cpu).passmark)||nw(a,b));take(g,'新しさで選ぶなら',nw);
 while(out.length<3&&N.some(x=>!used.has(key(x))))take(fr(N).some(x=>!used.has(key(x)))?fr(N):N,'ひとつ惜しい',(a,b)=>ex(a)-ex(b)||nw(a,b));
 return{out,g:G.length,n:N.length}}

/* ---------- 新しい機種の変わった点 / what changed since the previous generation ----------
   名前の付け方で前の世代がはっきり分かる FMV・NEC・dynabook だけを使う。メモリと保存容量は構成の差かもしれないので、答えにはしない */
const genKey=m=>{const p=m.partNumber||'';let r;if(m.name.startsWith('FMV Note')||m.name.startsWith('FMV Desktop'))return(r=m.name.match(/ ([A-Z]{1,2}\d{0,3})-[A-Z]\d$/))?'f'+r[1]:null;if(r=p.match(/^PC-([A-Z]{1,2}\d{2}[0-9A-Z]{2})[A-Z]A/))return'n'+r[1];if(/^dynabook/.test(m.name)&&(r=p.match(/^P\d([A-Z]{1,2}\d)/)))return'd'+r[1];return null};
let NEWP=null;
function newPairs(){if(NEWP)return NEWP;const G={};for(const m of allModels()){if(m.original||!m.memoryGB)continue;const k=genKey(m);if(k)(G[m.mk+m.series+m.display.inch+k]||(G[m.mk+m.series+m.display.inch+k]=[])).push(m)}
 const mo=m=>{const [y,n]=relOf(m).split('-');return y*12+ +n};
 return NEWP=Object.values(G).flatMap(L=>{L.sort((a,b)=>mo(a)-mo(b));const x=L.at(-1),p=L.filter(m=>mo(m)<=mo(x)-3).at(-1);return p&&relOf(x)>='2026-04'&&newDiff(x,p).yes.length&&newDiff(x,p).no.length>2?[{x,p}]:[]})}
function newDiff(x,p){const yes=[],cfg=[],same=[],no=[],both=f=>f(x)!=null&&f(p)!=null,w=m=>m.weightKg,b=m=>m.batteryVideoHours,t=m=>m.display.touch,c=m=>m.copilotPlus,o=m=>m.opticalDrive;
 if(x.cpu!==p.cpu)yes.push(`CPU が ${p.cpu} から ${x.cpu} に`);else{same.push('CPU');no.push('CPU が新しい世代に')}
 if(x.memoryGB!==p.memoryGB)cfg.push(`メモリが ${p.memoryGB} GB から ${x.memoryGB} GB に`);else{same.push(`メモリ ${x.memoryGB} GB`);no.push(`メモリが ${x.memoryGB} GB から ${x.memoryGB*2} GB に`)}
 if(x.storageGB&&p.storageGB){if(x.storageGB!==p.storageGB)cfg.push(`保存容量が ${gb(p.storageGB)} から ${gb(x.storageGB)} に`);else{same.push(`保存容量 ${gb(x.storageGB)}`);no.push(`保存容量が ${gb(x.storageGB)} から ${gb(x.storageGB*2)} に`)}}
 if(both(w)){const d=x.weightKg-p.weightKg;if(Math.abs(d)>=.03)yes.push(`重さが 約 ${p.weightKg} kg から 約 ${x.weightKg} kg に`);else{same.push('重さ');no.push('重さが 約 300 g 軽く')}}
 if(both(b)){const d=x.batteryVideoHours-p.batteryVideoHours;if(Math.abs(d)>=1)yes.push(`動画再生時の電池が 約 ${p.batteryVideoHours} 時間から 約 ${x.batteryVideoHours} 時間に`);else{same.push('電池の長さ');no.push(`動画再生時の電池が 約 ${x.batteryVideoHours} 時間から 約 ${x.batteryVideoHours+6} 時間に`)}}
 if(both(t)){if(t(x)!==t(p))yes.push(t(x)?'タッチパネルが付いた':'タッチパネルがなくなった');else no.push(t(x)?'タッチパネルがなくなった':'タッチパネルが付いた')}
 if(both(c)){if(c(x)!==c(p))yes.push(c(x)?'Copilot+ PC になった':'Copilot+ PC ではなくなった');else no.push(c(x)?'Copilot+ PC ではなくなった':'Copilot+ PC になった')}
 if(both(o)){if(o(x)!==o(p))yes.push(o(x)?'CD・DVD ドライブが付いた':'CD・DVD ドライブがなくなった');else no.push(o(x)?'CD・DVD ドライブがなくなった':'CD・DVD ドライブが付いた')}
 return{yes,cfg,same,no}}
function newMake(id){const q=newPairs().find(p=>'new-'+p.x.id===id);if(!q)return null;const {x,p}=q,{yes,cfg,same,no}=newDiff(x,p),a=pick(yes),C=[a,...some(no,3)],o=shuf(4);
 return{kind:'mc',id,category:'now',question:`「${x.name}」（${x.season}）は、「${p.name}」（${p.season}）から何が変わりましたか`,choices:o.map(i=>C[i]),answer:o.indexOf(0),explanation:`変わった点：${[...yes,...cfg].join('、')}。${same.length?`変わらない点：${same.join('・')}。`:''}`}}

