/* ===== 機種：探す（一覧）→ 比べる（2〜6 台の表） =====
   主役:        一覧は条件に合う機種、比べる画面は各機種の「よい点」
   次の一歩:     「3 台を比べる」
   画面の型:     絞る → 比べる → お客様に見せる（KM1 patterns.md「絞り込みと比較」）
   まとまり:     使い方・条件・一覧 / 基本の性能・画面・持ち運び・つなぐ・使い勝手・買うとき
   使う部品:     FilterPanel・CompareTray・CompareTable の決まり、km1-chip・km1-btn・km1-input */
// 発売日が分からない機種は、時期（2025 冬 など）の始まりの月で並べる / unknown release dates fall back to the season's first month
const seasonDate=x=>{const [y,s]=x.season.split(' ');return`${y}-${{春:'01',夏:'06',秋:'09',秋冬:'10',冬:'10'}[s]||'01'}-01`};
// 型番の検索は、ハイフン・空白・スラッシュ・+ のあるなしを気にしない / model codes match with or without hyphens, spaces and slashes
const codeKey=s=>s.normalize('NFKC').toLowerCase().replace(/[-\s\/+]/g,''),mcodes=x=>x._k||(x._k=codeKey([x.name,x.partNumber||'',...(x.codes||[]),...(x.notes||[])].join('|')));
// refOnly は量販店で売っていない元モデル。一覧・検索・練習には出さず、店オリジナルとの比較にだけ使う / base models not sold in stores, kept for comparison only
let AEV=null;const everyModel=()=>AEV||(AEV=D.makers.flatMap(m=>m.models.map(x=>({...x,maker:m.maker,mk:m.makerName.split('（')[0]}))));
let AMC=null;const allModels=()=>AMC||(AMC=everyModel().filter(x=>!x.refOnly));
let MIX=null;const mById=id=>(MIX||(MIX=new Map(everyModel().map(x=>[x.id,x])))).get(id);
let KIX=null;const mKids=id=>{if(!KIX){KIX=new Map();for(const x of allModels()){const b=x.original?.baseId;if(b)KIX.set(b,[...(KIX.get(b)||[]),x])}}return KIX.get(id)||[]};
const kindOf=x=>x.display.inch<15?'mobile':x.display.inch<20?'note':'desk';
const mcpu=n=>D.cpus.find(c=>c.name===n)||{};
const gb=v=>v==null?'未確認':v>=1024?v/1024+' TB':v+' GB';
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

/* ---------- 条件 / filters ---------- */
const MCMAX=6,PAGE=40;
const lt=(g,n)=>x=>g(x)!=null&&g(x)<n,ge=(g,n)=>x=>g(x)!=null&&g(x)>=n;
const W=x=>x.weightKg,BT=x=>x.batteryVideoHours,P0=x=>x.ports||{};
let FGC=null;
function FG(){return FGC||(FGC=[
 {k:'size',t:'画面の大きさ',m:'or',o:[['s13','13 型台まで',x=>x.display.inch<13.95],['s14','14 型',x=>x.display.inch>=13.95&&x.display.inch<15],['s15','15 型台',x=>x.display.inch>=15&&x.display.inch<15.95],['s16','16 型以上',x=>x.display.inch>=15.95&&x.display.inch<20],['desk','一体型（23〜27 型）',x=>x.display.inch>=20]]},
 {k:'maker',t:'メーカー',m:'or',o:D.makers.map(m=>[m.maker,m.makerName.split('（')[0],x=>x.maker===m.maker])},
 {k:'store',t:'店',m:'or',o:[['base','通常モデル',x=>!x.original],...[...new Set(allModels().filter(x=>x.original).map(x=>x.original.store))].map(s=>[s,`${s}だけの機種`,x=>x.original?.store===s])]},
 {k:'mem',t:'メモリ',m:'or',o:[['8','8 GB まで',x=>x.memoryGB&&x.memoryGB<=8],['16','12〜16 GB',x=>x.memoryGB>8&&x.memoryGB<=16],['32','24〜32 GB',x=>x.memoryGB>16&&x.memoryGB<=32],['64','48 GB 以上',x=>x.memoryGB>32]]},
 {k:'ssd',t:'ストレージ',m:'or',o:[['256','256 GB まで',x=>x.storageGB&&x.storageGB<=256],['512','512 GB',x=>x.storageGB>256&&x.storageGB<=512],['1t','1 TB 以上',x=>x.storageGB>512]]},
 {k:'wt',t:'重さ',m:'one',u:W,un:'重さ',o:[['1','1 kg 未満',lt(W,1)],['1.3','1.3 kg 未満',lt(W,1.3)],['1.5','1.5 kg 未満',lt(W,1.5)]]},
 {k:'bt',t:'電池（動画再生）',m:'one',u:BT,un:'電池の時間',o:[['10','10 時間以上',ge(BT,10)],['15','15 時間以上',ge(BT,15)],['20','20 時間以上',ge(BT,20)]]},
 {k:'tier',t:'CPU の性能の目安',m:'or',c:1,o:[3,2,1].map(n=>[String(n),TIER[n],x=>mcpu(x.cpu).tier===n])},
 {k:'cv',t:'CPU のメーカー',m:'or',c:1,o:[...new Set(D.cpus.map(c=>c.vendor))].map(v=>[v,v,x=>mcpu(x.cpu).vendor===v])},
 {k:'use',t:'使い勝手',m:'and',c:1,o:[['odd','光学ドライブ（DVD）',x=>x.opticalDrive===true],['bd','ブルーレイ',x=>x.opticalType==='ブルーレイ'],['ten','テンキー',x=>x.tenkey===true],['kl','キーボードのライト',x=>x.keyboardBacklight===true],['face','顔認証',x=>/顔/.test(x.biometrics||'')],['fin','指紋認証',x=>/指紋/.test(x.biometrics||'')],['gpu','専用 GPU',x=>!!x.gpu],['cp','Copilot+ PC',x=>x.copilotPlus===true],['mup','メモリを増やせる',x=>x.memoryExpandable===true],['rb','電池を自分で交換できる',x=>x.replaceableBattery===true]]},
 {k:'scr',t:'画面の種類',m:'and',c:1,o:[['touch','タッチ対応',x=>x.display.touch===true],['conv','2-in-1（回る・外れる）',x=>x.convertible===true],['oled','有機 EL',x=>x.panel==='有機 EL'],['hz','120 Hz 以上',ge(x=>x.refreshHz,120)],['fine','細かい（200 ppi 以上）',ge(ppi,200)],['ng','非光沢',x=>x.surface==='非光沢']]},
 {k:'port',t:'端子・通信',m:'and',c:1,o:[['hdmi','HDMI',x=>P0(x).hdmi===true],['lan','有線 LAN',x=>!!x.wiredLanGbps],['sd','SD カード（大きいまま）',x=>P0(x).card==='SD'],['msd','microSD',x=>P0(x).card==='microSD'],['tb','USB4・Thunderbolt',x=>!!x.usb4],['a2','USB-A が 2 個以上',ge(x=>P0(x).usbA,2)],['w7','Wi-Fi 7',x=>/7/.test(x.wifi||'')]]},
 {k:'off',t:'Office',m:'or',c:1,o:[['選べる','選べる',x=>offK(x)==='選べる'],['付き','付き',x=>offK(x)==='付き'],['なし','なし',x=>offK(x)==='なし']]},
 {k:'yr',t:'発売の時期',m:'or',c:1,o:['2026','2025','2024'].map(y=>[y,y==='2024'?'2024 年以前':`${y} 年`,x=>y==='2024'?x.season.slice(0,4)<='2024':x.season.startsWith(y)])}])}
/* 使い方から選ぶ。条件の組み合わせを一度に入れる / presets fill in several conditions at once */
const USES=[['move','毎日持ち歩く','1.3 kg 未満・10 時間以上',{wt:['1.3'],bt:['10']}],['home','家で CD・DVD も使う','15 型以上・光学ドライブ',{size:['s15','s16','desk'],use:['odd']}],['work','仕事・書類づくり','テンキー・16 GB 以上',{mem:['16','32','64'],use:['ten']}],['big','大きい画面で見る','16 型以上',{size:['s16','desk']}],['edit','動画編集・ゲーム','専用 GPU・16 GB 以上',{mem:['16','32','64'],use:['gpu']}],['long','長く使う','32 GB・性能は標準以上',{mem:['32','64'],tier:['2','3']}]];
const mfNow=()=>S.mf||(S.mf={});
const mfOn=(k,v)=>(mfNow()[k]||[]).includes(v);
const grpOk=(g,x,sel)=>{const O=g.o.filter(o=>sel.includes(o[0]));return !O.length||(g.m==='and'?O.every(o=>o[2](x)):O.some(o=>o[2](x)))};
function mSearch(L){const q=(S.mq||'').trim().toLowerCase();if(!q)return L;const c=codeKey(q),code=/^(?=.*\d)[a-z0-9]{3,}$/.test(c),ws=q.split(/\s+/);
 return L.filter(x=>{const t=(x.name+' '+x.cpu+' '+x.mk+' '+(x.gpu||'')+(x.original?'オリジナル'+x.original.store+x.original.label:'')).toLowerCase();return ws.every(w=>t.includes(w))||(code&&mcodes(x).includes(c))})}
function mFilter(skip){const f=mfNow();return mSearch(allModels()).filter(x=>FG().every(g=>g.k===skip||!f[g.k]?.length||grpOk(g,x,f[g.k])))}
const mCount=()=>Object.values(mfNow()).reduce((a,v)=>a+v.length,0);
const useOn=u=>{const f=mfNow(),K=Object.keys(f).filter(k=>f[k].length);return K.length===Object.keys(u[3]).length&&K.every(k=>u[3][k]&&u[3][k].join()===f[k].join())};

/* ---------- 並べ替え / sorting ---------- */
const scoreOfCpu=x=>mcpu(x.cpu).passmark??null;
// [見出し, 値, 最初の向き(1 小さい順 / -1 大きい順), 並べ順の言葉]
const MS={name:['機種',x=>x.mk+x.name,1,'名前の順'],cpu:['CPU',scoreOfCpu,-1,'CPU の点数が高い順'],mem:['メモリ',x=>x.memoryGB,-1,'メモリが多い順'],ssd:['SSD',x=>x.storageGB,-1,'SSD が大きい順'],inch:['画面',x=>x.display.inch,-1,'画面が大きい順'],wt:['重さ',W,1,'軽い順'],bt:['電池',BT,-1,'電池が長い順'],new:['発売',x=>x.released||seasonDate(x),-1,'新しい順']};
function mSorted(L){const [k,d]=S.msort2||['new',-1],g=MS[k][1];return L.map(x=>[g(x),x]).sort((a,b)=>a[0]==null?b[0]==null?0:1:b[0]==null?-1:(a[0]<b[0]?-1:a[0]>b[0]?1:0)*d).map(a=>a[1])}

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
 {k:'disp',s:'画面',l:'大きさ',t:x=>x.display.inch+' 型',v:x=>x.display.inch},
 {k:'res',s:'画面',l:'解像度',t:x=>px(x)?px(x).join('×'):x.display.resolution||null,n:x=>RESP[x.display.resolution]?x.display.resolution:''},
 {k:'ppi',s:'画面',l:'細かさ',t:x=>ppi(x)?ppi(x)+' ppi':null,v:ppi,d:1,b:'いちばん細かい',u:' ppi',bar:1,pop:'1 インチに並ぶ点の数。解像度と大きさから計算'},
 {k:'asp',s:'画面',l:'縦横の比',t:aspect},
 {k:'panel',s:'画面',l:'パネル',t:x=>x.panel},
 {k:'hz',s:'画面',l:'なめらかさ',t:x=>x.refreshHz?x.refreshHz+' Hz':null,v:x=>x.refreshHz??null,d:1,b:'いちばんなめらか',u:' Hz',bar:1,pop:'1 秒に画面を書き換える回数'},
 {k:'surface',s:'画面',l:'表面',t:x=>x.surface},
 {k:'touch',s:'画面',l:'タッチ',t:x=>yn(x.display.touch,'対応','なし')},
 {k:'conv',s:'画面',l:'形',t:x=>kindOf(x)==='desk'?'一体型':x.convertible?'2-in-1':'ノート'},
 {k:'weight',s:'持ち運び',l:'重さ',t:x=>x.weightKg?(x.weightKg<1?`約 ${Math.round(x.weightKg*1000)} g`:`約 ${x.weightKg} kg`):null,v:W,d:-1,b:'いちばん軽い',u:' kg',bar:1},
 {k:'thick',s:'持ち運び',l:'厚さ',t:x=>x.thicknessMm&&kindOf(x)!=='desk'?`${x.thicknessMm} mm`:null,v:x=>kindOf(x)==='desk'?null:x.thicknessMm??null,d:-1,b:'いちばん薄い',u:' mm',bar:1},
 {k:'foot',s:'持ち運び',l:'幅 × 奥行',t:x=>x.widthMm?`${Math.round(x.widthMm)} × ${Math.round(x.depthMm)} mm`:null,v:x=>x.widthMm?Math.round(x.widthMm*x.depthMm/100):null,d:-1,b:'いちばん小さい',u:null,pop:'A4 の紙は 297 × 210 mm'},
 {k:'batt',s:'持ち運び',l:'電池（動画再生）',t:x=>x.batteryVideoHours?`約 ${x.batteryVideoHours} 時間`:x.batteryOther?`約 ${x.batteryOther.hours} 時間`:kindOf(x)==='desk'?'据え置き':null,n:x=>!x.batteryVideoHours&&x.batteryOther?`${x.batteryOther.how}。ほかの機種と測り方が違う`:'',v:x=>x.batteryVideoHours??null,d:1,b:'いちばん長い',u:' 時間',bar:1},
 {k:'idle',s:'持ち運び',l:'電池（待機）',t:x=>x.batteryIdleHours?`約 ${x.batteryIdleHours} 時間`:null,v:x=>x.batteryIdleHours??null,d:1,b:'いちばん長い',u:' 時間',bar:1,pop:'画面をつけて何もしないときの時間'},
 {k:'rbatt',s:'持ち運び',l:'電池の交換',t:x=>x.replaceableBattery===true?'自分でできる':null},
 {k:'pd',s:'持ち運び',l:'USB-C で充電',t:x=>x.usbPd===true?'できる':null},
 {k:'usbc',s:'つなぐ',l:'USB-C',t:x=>cnt0(P0(x).usbC),v:x=>P0(x).usbC??null,n:x=>x.usb4?`${x.usb4} 対応`:''},
 {k:'usba',s:'つなぐ',l:'USB-A',t:x=>cnt0(P0(x).usbA),v:x=>P0(x).usbA??null},
 {k:'hdmi',s:'つなぐ',l:'HDMI',t:x=>yn(P0(x).hdmi)},
 {k:'card',s:'つなぐ',l:'カードの差し込み口',t:x=>'card' in P0(x)?P0(x).card||'なし':null},
 {k:'lan',s:'つなぐ',l:'有線 LAN',t:x=>x.wiredLanGbps?`あり（${x.wiredLanGbps} Gbps）`:x.wiredLanGbps===0?'なし':null},
 {k:'wifi',s:'つなぐ',l:'Wi-Fi',t:x=>x.wifi},
 {k:'odd',s:'使い勝手',l:'光学ドライブ',t:x=>x.opticalDrive===true?x.opticalType||'あり':yn(x.opticalDrive)},
 {k:'tenkey',s:'使い勝手',l:'テンキー',t:x=>yn(x.tenkey)},
 {k:'kl',s:'使い勝手',l:'キーボードのライト',t:x=>yn(x.keyboardBacklight)},
 {k:'bio',s:'使い勝手',l:'顔認証・指紋',t:x=>x.biometrics},
 {k:'cam',s:'使い勝手',l:'カメラ',t:x=>x.camera},
 {k:'office',s:'買うとき',l:'Office',t:offK,n:x=>offK(x)==='なし'?'':(x.office||'')},
 {k:'warr',s:'買うとき',l:'保証',t:x=>x.warranty,v:warrY,d:1,b:'いちばん長い',u:null},
 {k:'color',s:'買うとき',l:'色',t:x=>x.colors?.length?x.colors.join('・'):null},
 {k:'season',s:'買うとき',l:'発売',t:x=>x.season,n:x=>x.released?x.released.replace(/-0?/g,'/'):''}];
function cnt0(v){return v==null?null:v?v+' 個':'なし'}
const CRB=['cpu','tier','score','mem','memup','ssd','gpu','cp','disp','res','ppi','touch','weight','thick','batt','usbc','usba','hdmi','card','lan','wifi','odd','tenkey','bio','office','warr','color','season'];
const CSEC=[...new Set(CR.map(r=>r.s))];
let MROWS_ALL=CR.map(r=>r.k);
function mrowsSel(){if(!S.mrows){let v=null;try{v=JSON.parse(localStorage.getItem('pst2.mrows')||'null')}catch(e){}S.mrows=Array.isArray(v)&&v.length?v.filter(k=>MROWS_ALL.includes(k)):[...CRB]}return new Set(S.mrows)}
function mrowsSave(){try{localStorage.setItem('pst2.mrows',JSON.stringify(S.mrows))}catch(e){}}
// 店オリジナルで値が分からないときは、元モデルの値を「元モデルの値」と断って見せる / fall back to the base model's value, and say so
const NOINH=new Set(['weight','batt','color','warr','season','office','cpu','mem','ssd','biometrics']);
function cell(r,x){const t=r.t(x);if(t!=null&&t!=='')return{t,n:r.n?.(x)||'',v:r.v?r.v(x):null};const o=x.original,b=o?.baseExact&&!NOINH.has(r.k)&&mById(o.baseId),u=b&&r.t(b);return u!=null&&u!==false&&u!==''?{t:u,n:'元モデルの値',v:null,inh:1}:{t:null,n:'',v:null}}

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
 const AB=x=>[[W(x)&&W(x)<1&&kindOf(x)!=='desk','1 kg を切る軽さ','軽い'],[BT(x)>=15,`電池が長い（動画再生 ${BT(x)} 時間）`,'電池'],[scoreOfCpu(x)>=25000,'CPU が高性能','CPU'],[x.memoryGB>=32,`メモリが多い（${x.memoryGB} GB）`,'メモリ'],[ppi(x)>=200,'画面が細かい','細かい'],[x.refreshHz>=120,`画面がなめらか（${x.refreshHz} Hz）`,'なめらか'],[x.panel==='有機 EL','色が鮮やかな有機 EL','有機'],[x.display.touch===true,'タッチできる','タッチ'],[x.convertible,'画面を回してタブレットのように使える','回'],[x.replaceableBattery,'電池を自分で交換できる','交換'],[x.copilotPlus===true,'Copilot+ PC の AI 機能が使える','Copilot'],[x.memoryExpandable===true,'メモリを後から増やせる','増や'],[P0(x).hdmi&&P0(x).usbA>=2&&x.wiredLanGbps,'変換なしで HDMI・USB・有線 LAN につなげる','HDMI']];
 // どの機種にも当てはまることは、選ぶ決め手にならないので出さない / skip what every compared model shares
 const T=L.map(AB);AB(x).forEach(([ok,t,k],i)=>{if(o.length<3&&ok&&(L.length===1||!T.every(a=>a[i][0]))&&!o.some(y=>y.includes(k)))o.push(t)});
 return o.slice(0,4)}
function checks(L,x){const o=[],c=mcpu(x.cpu);if(x.os)o.push(`${x.os}。Windows のソフトは動かない`);else if(c.arch==='Arm')o.push('Arm 系の CPU。使うソフトとプリンターが動くか確かめる');
 if(x.memoryGB&&x.memoryGB<=8)o.push('メモリが 8 GB。同時に多く開くと遅くなりやすい');if(x.memoryExpandable===false&&x.memoryGB<=16)o.push('メモリは後から増やせない');
 if(L.length>1&&x.opticalDrive===false&&L.some(y=>y.opticalDrive))o.push('CD・DVD は外付けのドライブが要る');if(offK(x)==='なし')o.push('Office は付いていない');if(L.length>1&&P0(x).hdmi===false&&L.some(y=>P0(y).hdmi))o.push('テレビにつなぐには HDMI の変換が要る');
 if(L.length>1&&x.weightKg&&L.every(y=>y===x||(y.weightKg&&x.weightKg-y.weightKg>=.3)))o.push('この中でいちばん重い');
 if(L.length>1&&x.batteryVideoHours&&L.every(y=>y===x||(y.batteryVideoHours&&y.batteryVideoHours-x.batteryVideoHours>=2)))o.push('この中で電池がいちばん短い');
 return o.slice(0,3)}

/* 一覧の 2 行目。開かなくても違いが分かるよう、値が分かっている特徴だけを並べる / the feature line under each row */
function feats(x){const P=P0(x),o=[],p=px(x);
 if(p)o.push(p.join('×'));if(x.refreshHz>60)o.push(x.refreshHz+' Hz');if(x.panel==='有機 EL')o.push('有機 EL');if(x.display.touch)o.push('タッチ');if(x.convertible)o.push('2-in-1');
 if(x.opticalDrive)o.push(x.opticalType||'光学ドライブ');if(x.tenkey)o.push('テンキー');if(x.biometrics&&x.biometrics!=='なし')o.push(x.biometrics);
 const t=[P.usbC?`USB-C ${P.usbC}`:'',P.usbA?`USB-A ${P.usbA}`:'',P.hdmi?'HDMI':'',P.card||'',x.wiredLanGbps?'有線 LAN':''].filter(Boolean);o.push(...t);if(x.wifi)o.push(x.wifi);
 if(x.memoryExpandable)o.push(x.memoryMaxGB>x.memoryGB?`メモリ最大 ${x.memoryMaxGB} GB`:'メモリ増設');if(x.replaceableBattery)o.push('電池交換');if(x.copilotPlus)o.push('Copilot+ PC');const f=offK(x);if(f)o.push(f==='なし'?'Office なし':f==='付き'?'Office 付き':'Office 選べる');const w=warrY(x);if(w>1)o.push(`保証 ${w} 年`);return o}
const SHORT={'ヨドバシカメラ':'ヨドバシ','ビックカメラ':'ビック','ヤマダデンキ':'ヤマダ','ケーズデンキ':'ケーズ'},shop=s=>SHORT[s]||s;
/* ---------- 部品 / pieces ---------- */
const cbox=(on,l,at)=>`<button type="button" class="mck${on?' on':''}" role="checkbox" aria-checked="${on}" aria-label="${esc(l)}" ${at}>${on?ic('check'):''}</button>`;
function fpanel(n,sheet){const f=mfNow();return `<div class="mfp">${FG().map(g=>{const sel=f[g.k]||[],base=mFilter(g.m==='and'?null:g.k),open=S.mfo?.[g.k]??(!g.c||sel.length>0);
  return `<section class="mfg"><button type="button" class="mfh" data-mfo="${g.k}" aria-expanded="${open}"><span>${g.t}</span>${sel.length?`<span class="mfn">${sel.length} つ選択</span>`:''}${ic(open?'chevron-down':'chevron-right')}</button>${open?`<div role="group" aria-label="${g.t}">${g.o.map(([v,l,p])=>{const on=sel.includes(v),c=base.filter(p).length;if(!c&&!on&&!allModels().some(p))return'';
   return `<button type="button" class="mfo${on?' on':''}" role="${g.m==='one'?'radio':'checkbox'}" aria-checked="${on}" data-mfk="${g.k}" data-v="${esc(v)}" ${!c&&!on?'disabled':''}><span class="mfb${g.m==='one'?' r':''}">${on?(g.m==='one'?'<i></i>':ic('check')):''}</span><span class="mfl">${esc(l)}</span><span class="mfc">${c}</span></button>`}).join('')}</div>`:''}</section>`}).join('')}</div>`}
function specList(x,bare){const G=CSEC.map(s=>[s,CR.filter(r=>r.s===s).map(r=>[r,cell(r,x)]).filter(a=>a[1].t!=null)]).filter(g=>g[1].length),un=CR.filter(r=>cell(r,x).t==null).map(r=>r.l),o=x.original,b=o&&mById(o.baseId),K=mKids(x.id);
 return `<div class="mdt"><div class="mdg">${G.map(([s,R])=>`<section><h3>${s}</h3><dl>${R.map(([r,c])=>`<div><dt>${r.l}</dt><dd>${esc(c.t)}${c.n?`<span class="note">${esc(c.n)}</span>`:''}</dd></div>`).join('')}</dl></section>`).join('')}</div>
 ${o?`<p class="mdo"><b>${esc(o.label)}</b>　${esc(o.diff||'店の説明では違いを確認できていない')}<span class="note">元モデル：${esc(b?.name||o.baseModel||'')}（根拠：${esc(o.baseWhy||'')}）</span></p>`:''}
 ${x.notes.length?`<ul class="mnotes">${x.notes.map(n=>`<li>${esc(n)}</li>`).join('')}</ul>`:''}
 <p class="note">型番 ${esc([x.partNumber,...(x.codes||[])].join('、'))}　出典 ${x.sources.map((u,i)=>`<a class="srcl" href="${esc(u)}" target="_blank" rel="noopener">${i+1}</a>`).join('')}${un.length?`<br>未確認：${un.join('・')}`:''}</p>
 ${bare?'':`<div class="mda">${o&&b?`<button type="button" class="km1-btn" data-mpair="${x.id}">${ic('link')}元モデルと比べる</button>`:''}${K.length?`<button type="button" class="km1-btn" data-mpair="${x.id}">${ic('store')}店オリジナル ${K.length} 機種と比べる</button>`:''}</div>`}</div>`}
const tray=()=>S.msel.length?`<div class="mtr" role="region" aria-label="比べる機種"><div class="mtri">${S.msel.map(id=>{const x=mById(id);return x?`<span class="mtrc"><span>${esc(x.name)}</span><button type="button" data-msel="${id}" aria-label="${esc(x.name)} を外す">${ic('dismiss')}</button></span>`:''}).join('')}</div><div class="mtra">${S.msel.length<2?'<span class="note">あと 1 台選ぶ</span>':''}<button type="button" class="km1-btn km1-btn--subtle" id="mclear">すべて外す</button><button type="button" class="km1-btn km1-btn--primary" id="mgo" ${S.msel.length<2?'aria-disabled="true"':''}>${S.msel.length} 台を比べる</button></div></div>`:'';

/* ---------- 詳細 / detail ----------
   iPad は一覧を残したまま右に、スマホは専用の画面に開く。#model=機種 で直接開ける / list-detail on iPad, its own page on phones */
const mkey=x=>[['CPU',x.cpu+(x.gpu?`・${x.gpu.replace('GeForce ','').replace(/（.*/,'')}`:'')],['メモリ',x.memoryGB?x.memoryGB+' GB':null],['ストレージ',x.storageGB?gb(x.storageGB):null],['画面',x.display.inch+' 型'],['重さ',x.weightKg?x.weightKg+' kg':null],['電池',x.batteryVideoHours?x.batteryVideoHours+' 時間':kindOf(x)==='desk'?'据え置き':null]];
const ogt=x=>x.original?`<i class="og">${esc(shop(x.original.store))}${x.original.confirmed===false?' 専用型番':' オリジナル'}</i>`:'';
const mline=x=>`${ogt(x)}${esc(x.mk)}・${esc(x.season)}${x.name.includes(x.partNumber)?'':`・${esc(x.partNumber)}`}`;
const ftxt=x=>feats(x).map(f=>`<span>${esc(f)}</span>`).join('・');
function mdetail(x){const o=x.original,b=o&&mById(o.baseId),K=mKids(x.id),on=S.msel.includes(x.id),ph=isPhone(),n=S.msel.length;
 const sel=(pri)=>`<button type="button" class="km1-btn${pri?' km1-btn--primary':''}" data-msel="${x.id}">${on?'比べるから外す':'比べる機種に入れる'}</button>`,
  pair=o&&b?`<button type="button" class="km1-btn" data-mpair="${x.id}">元モデルと比べる</button>`:K.length?`<button type="button" class="km1-btn" data-mpair="${x.id}">店オリジナル ${K.length} 機種と比べる</button>`:'';
 const top=`<p class="date mdl">${mline(x)}</p><dl class="mkey">${mkey(x).map(([l,v])=>`<div><dt>${l}</dt><dd>${v?esc(v):'<span class="na">未確認</span>'}</dd></div>`).join('')}</dl>`;
 if(ph)return `<div class="page full"><header class="bar"><button type="button" class="iconbtn" id="mdx" aria-label="一覧に戻る">${ic('arrow-left')}</button><h1 class="one">機種の詳細</h1></header><div class="scroll"><h2 class="kt" style="margin-top:0">${esc(x.name)}</h2>${top}${pair?`<div class="mda">${pair}</div>`:''}${specList(x,1)}</div><div class="foot">${sel(n<2&&!on)}${n>1?`<button type="button" class="km1-btn km1-btn--primary" id="mgo">${n} 台を比べる</button>`:''}</div></div>`;
 return `<div class="mdh"><h2 class="kt">${esc(x.name)}</h2><button type="button" class="iconbtn" id="mdx" aria-label="詳細を閉じる">${ic('dismiss')}</button></div>${top}<div class="mda">${sel(!n)}${pair}</div>${specList(x,1)}`}
// 開く・閉じる。見ていた行が画面から外れないようにする / keep the tapped row in view while the layout changes
function mDet(id){if(isPhone()||S.view!=='models'||S.mv!=='list'){location.hash=id?'model='+id:'models';return}
 const was=S.mdet;S.mdet=id;history.replaceState(null,'',id?'#model='+id:'#models');render();
 if(id){window.scrollTo(0,0);if(!was)mShowRow()}else{const r=$(`.mln[data-mdet="${was}"]`);if(r){const t=r.getBoundingClientRect().top;if(t<60||t>innerHeight-120)window.scrollBy(0,t-innerHeight/3)}}}
const mShowRow=()=>{const l=$('.klist'),r=$('.klist .mcl .sel0');if(l&&r)l.scrollTop+=r.getBoundingClientRect().top-l.getBoundingClientRect().top-l.clientHeight/3};

/* ---------- 一覧 / list ---------- */
function mlist(){const f=mfNow(),L=mSorted(mFilter()),narrow=isPhone(),cur=S.mdet&&mById(S.mdet),pane=!!cur&&!narrow,wide=!pane&&matchMedia('(min-width:1100px)').matches,n=Math.max(S.mshowN||PAGE,pane?Math.ceil((L.indexOf(cur)+1)/PAGE)*PAGE:0),[sk,sd]=S.msort2||['new',-1],N=mCount();
 if(cur&&narrow)return mdetail(cur);
 const act=FG().flatMap(g=>(f[g.k]||[]).map(v=>[g,g.o.find(o=>o[0]===v)])).filter(a=>a[1]);
 // 未確認で外れた台数を断る / say how many were left out because the value is unknown
 const unk=FG().filter(g=>g.u&&f[g.k]?.length).map(g=>{const c=mFilter(g.k).filter(x=>g.u(x)==null&&x.display.inch<20).length;return c?`${g.un}が未確認の ${c} 台`:''}).filter(Boolean);
 const th=(k,c='')=>`<th scope="col" class="${c}" ${sk===k?`aria-sort="${sd>0?'ascending':'descending'}"`:''}><button type="button" data-msrt="${k}">${MS[k][0]}${sk===k?ic(sd>0?'sort-up':'sort-down'):''}</button></th>`;
 const A=L.slice(0,n),na='<span class="na">—</span>';
 const nm=(x,ln=1)=>`<button type="button" class="mln" data-mdet="${x.id}" ${S.mdet===x.id?'aria-current="true"':''}><b>${esc(x.name)}</b>${ln?`<span class="mlk">${mline(x)}</span>`:''}</button>`;
 const sc=x=>{const s=sk==='cpu'&&scoreOfCpu(x);return s?`<span class="msc num">${s.toLocaleString()} 点</span>`:''};
 // 詳細を開いている間の細い一覧 / the narrow list beside an open detail
 const thin=x=>`<li class="${S.msel.includes(x.id)?'sel':''}${S.mdet===x.id?' sel0':''}">${cbox(S.msel.includes(x.id),x.name+' を比べる',`data-msel="${x.id}"`)}<button type="button" class="mln" data-mdet="${x.id}" ${S.mdet===x.id?'aria-current="true"':''}><b>${esc(x.name)}</b><span class="mcs">${[x.cpu+(x.gpu?' + '+x.gpu.replace('GeForce ','').replace(/（.*/,''):''),x.memoryGB?x.memoryGB+' GB':'',x.storageGB?gb(x.storageGB):'',x.display.inch+' 型',x.weightKg?x.weightKg+' kg':''].filter(Boolean).map(t=>`<span>${esc(t)}</span>`).join('・')}</span><span class="mlk">${mline(x)}</span></button></li>`;
 const list=!L.length?mEmpty():pane?`<ul class="mcl thin" role="list">${A.map(thin).join('')}</ul>`:narrow?`<ul class="mcl" role="list">${A.map(x=>`<li class="${S.msel.includes(x.id)?'sel':''}">${cbox(S.msel.includes(x.id),x.name+' を比べる',`data-msel="${x.id}"`)}<div class="mcb">${nm(x)}<div class="mcs"><span>${esc(x.cpu)}${x.gpu?`・${esc(x.gpu.replace(/（.*/,''))}`:''}</span></div><div class="mcg"><span><small>メモリ</small>${x.memoryGB?x.memoryGB+' GB':'—'}</span><span><small>SSD</small>${x.storageGB?gb(x.storageGB):'—'}</span><span><small>画面</small>${x.display.inch} 型</span><span><small>重さ</small>${x.weightKg?x.weightKg+' kg':'—'}</span><span><small>電池</small>${x.batteryVideoHours?x.batteryVideoHours+' 時間':'—'}</span></div><p class="mft">${ftxt(x)}</p></div></li>`).join('')}</ul>`
  :`<table class="mlt"><thead><tr><th class="c0"><span class="vh">比べる</span></th>${th('name')}${th('cpu')}${th('mem','r')}${th('ssd','r')}${th('inch','r')}${th('wt','r')}${th('bt','r')}</tr></thead><tbody>${A.map(x=>{const on=S.msel.includes(x.id);return `<tr class="${on?'sel':''}"><td class="c0">${cbox(on,x.name+' を比べる',`data-msel="${x.id}"`)}</td><td class="nm">${nm(x,0)}</td><td class="cp">${esc(x.cpu)}${sc(x)}${x.gpu?`<span class="mlg">${esc(x.gpu.replace('GeForce ','').replace(/（.*/,''))}</span>`:''}</td><td class="r">${x.memoryGB?x.memoryGB+' GB':na}</td><td class="r">${x.storageGB?gb(x.storageGB):na}</td><td class="r">${x.display.inch} 型</td><td class="r">${x.weightKg?x.weightKg+' kg':na}</td><td class="r">${x.batteryVideoHours?x.batteryVideoHours+' 時間':na}</td></tr><tr class="ft${on?' sel':''}"><td></td><td colspan="7"><span class="mlk">${mline(x)}</span>${ftxt(x)}</td></tr>`}).join('')}</tbody></table>`;
 const head=`<div class="mres"><h2 aria-live="polite"><b>${L.length}</b> 台</h2>${act.map(([g,o])=>`<button type="button" class="km1-chip km1-chip--selected" data-mfk="${g.k}" data-v="${esc(o[0])}" aria-label="${esc(o[1])} を外す">${esc(o[1])}${ic('dismiss')}</button>`).join('')}${N?`<button type="button" class="km1-btn km1-btn--subtle" id="mfclr">条件をすべて外す</button>`:''}<span class="mrs">${!wide?`<button type="button" class="km1-btn" id="mfopen">${ic('filter')}条件${N?`（${N}）`:''}</button>`:''}<select class="km1-input" id="msort2" aria-label="並べ順">${Object.entries(MS).map(([k,a])=>`<option value="${k}"${sk===k?' selected':''}>${sk===k&&sd!==a[2]?a[3]+'の逆':a[3]}</option>`).join('')}</select></span></div>${unk.length?`<p class="note" style="margin:0 0 8px">${unk.join('、')}は出していません。</p>`:''}`;
 const sheet=!wide&&S.mfopen?`<button type="button" class="scrim" id="mfscrim" tabindex="-1" aria-label="条件を閉じる"></button><div class="msheet" role="dialog" aria-modal="true" aria-label="条件で絞る"><header class="bar"><h1 class="one">条件で絞る</h1><button type="button" class="iconbtn" id="mfclose" aria-label="閉じる">${ic('dismiss')}</button></header><div class="msb">${fpanel(L.length,1)}</div><footer class="foot"><button type="button" class="km1-btn" id="mfclr">すべて外す</button><button type="button" class="km1-btn km1-btn--primary" id="mfapply">${L.length?`${L.length} 台を表示`:'当てはまる機種がない'}</button></footer></div>`:'';
 const more=L.length>n?`<button type="button" class="km1-btn mmore" id="mmore">さらに ${Math.min(PAGE,L.length-n)} 台を表示（残り ${L.length-n} 台）</button>`:'';
 const box=`<div class="search">${ic('search')}<input id="mq" type="search" value="${esc(S.mq||'')}" aria-label="機種を探す" placeholder="機種名・型番・CPU・店名" enterkeyhint="search" autocomplete="off" autocapitalize="off"></div>`;
 if(pane)return `<div class="page mpg${S.msel.length?' hastr':''}"><div class="kgrid mgrid"><div class="klist">${ttl('機種')}${box}<div class="mmain">${head}${list}${more}</div></div><div class="kdet">${mdetail(cur)}</div></div>${tray()}${sheet}</div>`;
 return `<div class="page mpg${S.msel.length?' hastr':''}"><div class="scroll"><div class="mtop">${ttl('機種','',0)}${box}</div>
 <div class="muse" role="group" aria-label="使い方から選ぶ">${PLUS?'<a class="mu ch" href="#choose"><b>条件から 3 台を選ぶ</b><span>使い道・持ち運び・必要なもの</span></a>':''}${USES.map(u=>{const on=useOn(u);return `<button type="button" class="mu${on?' on':''}" data-muse="${u[0]}" aria-pressed="${on}"><b>${u[1]}</b><span>${u[2]}</span></button>`}).join('')}</div>
 <div class="mwrap">${!wide?'':`<aside class="mside" aria-label="条件">${fpanel(L.length)}</aside>`}<div class="mmain">${head}${list}${more}</div></div></div>${tray()}${sheet}</div>`}
function mEmpty(){const f=mfNow(),T=FG().filter(g=>f[g.k]?.length).map(g=>[g,mFilter(g.k).length]).filter(a=>a[1]).sort((a,b)=>b[1]-a[1]).slice(0,3);
 return `<div class="mem0"><b>条件に合う機種はありません</b>${T.map(([g,c])=>`<button type="button" class="km1-btn" data-mfx="${g.k}">「${g.t}」を外すと ${c} 台</button>`).join('')}${S.mq?`<button type="button" class="km1-btn" id="mqclr">「${esc(S.mq)}」の検索を消す</button>`:''}</div>`}

/* ---------- 比べる / compare ---------- */
function mcompare(){const L=S.msel.map(mById).filter(Boolean),show=!!S.mshow,staff=!!S.mstaff&&!show,narrow=isPhone(),diff=S.mdiff!==false&&L.length>1,pick=mrowsSel();
 const na=`<span class="na">${staff?'未確認':'—'}</span>`,opt=x=>new Set([...(x.original?.points||[]),...autoDiff(x).map(d=>d[0])]);const OP=new Map(L.map(x=>[x.id,opt(x)])),OK={mem:'mem',ssd:'ssd',warr:'warr',batt:'batt',bio:'bio',cam:'cam',surface:'surface',color:'color',os:'os',touch:'touch',cpu:'cpu',odd:'odd'};
 let unknown=[];const allSame=[];const sameTd=S0=>`<td colspan="${L.length}">${S0.map(([l,t])=>`<span><b>${l}</b> ${esc(t)}</span>`).join('')}</td>`;
 const sec=CSEC.map(s=>{const same=[];const rows=CR.filter(r=>r.s===s&&pick.has(r.k)).map(r=>{const C=L.map(x=>cell(r,x));
   if(C.every(c=>c.t==null)){unknown.push(r.l);return''}
   const kn=C.filter(c=>c.t!=null),un=C.length-kn.length,eq=L.length>1&&kn.length>1&&new Set(kn.map(c=>c.t)).size===1;if(eq&&diff){same.push([r.l,kn[0].t+(un?`（${un} 台は未確認）`:'')]);return''}
   const V=C.map(c=>c.v),full=V.every(v=>v!=null),kv=V.filter(v=>v!=null),bv=r.d&&kv.length>1&&full?(r.d>0?Math.max(...kv):Math.min(...kv)):null,uniq=bv!=null&&new Set(kv).size>1,mxv=Math.max(...kv,0);
   return `<tr class="${eq?'eq':''}"><th scope="row">${r.l}${r.pop?`<span class="note">${r.pop}</span>`:''}</th>${C.map((c,i)=>{const x=L[i],b=uniq&&c.v===bv,star=x.original&&OK[r.k]&&OP.get(x.id).has(r.k);
     let df='';if(uniq&&!b&&c.v!=null&&r.u!=null){const d=r.k==='weight'?r1(c.v-bv):r2(c.v-bv);df=`<span class="cdf">${d>0?'+':'−'}${r.k==='weight'&&Math.abs(d)<1?Math.round(Math.abs(d)*1000)+' g':r.k==='ssd'?gb(Math.abs(d)):Math.abs(d).toLocaleString()+r.u}</span>`}
     return `<td class="${b?'best':''}${c.inh?' inh':''}">${c.t==null?na:`<span class="cv">${esc(c.t)}</span>`}${r.bar&&c.v!=null&&mxv&&kv.length>1&&!eq?`<span class="cbar"><i style="width:${Math.max(2,Math.round(100*c.v/mxv))}%"></i></span>`:''}${b?`<span class="cbl">${ic('check')}${r.b}</span>`:df}${star?`<span class="cst">${ic('star',1)}${esc(x.original.store)}の独自仕様</span>`:''}${c.n?`<span class="note">${esc(c.n)}</span>`:''}</td>`}).join('')}</tr>`}).join('');
  if(!rows){if(same.length)allSame.push([s,same]);return''}
  return `<tbody><tr class="csec"><th scope="rowgroup" colspan="${L.length+1}"><span>${s}</span></th></tr>${rows}${same.length?`<tr class="csame"><th scope="row">どれも同じ</th>${sameTd(same)}</tr>`:''}</tbody>`}).join('')+(allSame.length?`<tbody><tr class="csec"><th scope="rowgroup" colspan="${L.length+1}"><span>違いがないところ</span></th></tr>${allSame.map(([s,a])=>`<tr class="csame"><th scope="row">${s}</th>${sameTd(a)}</tr>`).join('')}</tbody>`:'');
 const M=L.map(x=>merits(L,x)),K=L.map(x=>checks(L,x));
 const li=(A,i,c,no)=>A.length?`<ul class="cml ${c}">${A.map(t=>`<li>${ic(i,c==='ok'?1:0)}<span>${esc(t)}</span></li>`).join('')}</ul>`:`<span class="na">${no}</span>`;
 const rel=x=>{const b=x.original&&mById(x.original.baseId),k=mKids(x.id).filter(y=>!S.msel.includes(y.id));return show?'':b&&!S.msel.includes(b.id)?`<button type="button" class="km1-btn csm" data-madd="${b.id}">${ic('add')}${x.original.baseExact?'元モデル':'近い通常モデル'}</button>`:k.length&&!x.original?`<button type="button" class="km1-btn csm" data-mpair="${x.id}">${ic('store')}店オリジナル ${k.length} 機種</button>`:''};
 const orig=L.some(x=>x.original||rel(x))?`<tr><th scope="row">店オリジナル</th>${L.map(x=>{const o=x.original,b=o&&mById(o.baseId);return `<td>${o?`<span class="cv">${esc(o.label)}</span><span class="note">${esc(o.diff||'店の説明では違いを確認できていない')}</span>${b&&staff?`<span class="note">${o.baseExact?'元モデル':'近い通常モデル'}：${esc(b.name)}</span>`:''}${staff&&o.baseWhy?`<span class="note">根拠：${esc(o.baseWhy)}</span>`:''}${staff&&o.confirmed===false?'<span class="note">店の表記はなく、型番から判断</span>':''}`:`<span class="cv">通常モデル</span>${x.refOnly?'<span class="note">量販店では扱いなし（比較用）</span>':''}`}${rel(x)}</td>`}).join('')}</tr>`:'';
 const sr=staff?`<tbody><tr class="csec"><th scope="rowgroup" colspan="${L.length+1}"><span>店員メモ</span></th></tr><tr><th scope="row">型番</th>${L.map(x=>`<td><span class="cv">${esc(x.partNumber)}</span>${x.codes?.length?`<span class="note">${esc(x.codes.join('、'))}</span>`:''}</td>`).join('')}</tr><tr><th scope="row">メモ</th>${L.map(x=>`<td>${x.notes.length?`<ul class="mnotes">${x.notes.map(n=>`<li>${esc(n)}</li>`).join('')}</ul>`:na}</td>`).join('')}</tr><tr><th scope="row">出典</th>${L.map(x=>`<td>${x.sources.map((u,i)=>`<a class="srcl" href="${esc(u)}" target="_blank" rel="noopener">${i+1}</a>`).join('')}</td>`).join('')}</tr>${unknown.length?`<tr><th scope="row">どれも未確認</th><td colspan="${L.length}">${unknown.join('・')}</td></tr>`:''}</tbody>`:'';
 const picker=S.mrowsOpen?`<section class="mrows" aria-label="表に出す項目"><div class="mrh"><b>表に出す項目</b><span class="note">${pick.size} / ${CR.length}</span><span style="margin-left:auto;display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="km1-btn" data-mrp="basic">おすすめの項目</button><button type="button" class="km1-btn" data-mrp="all">すべて</button><button type="button" class="iconbtn" id="mrowsClose" aria-label="項目の選択を閉じる">${ic('dismiss')}</button></span></div>${CSEC.map(g=>`<div class="mrg"><span class="mrgl">${g}</span><div class="chips">${CR.filter(r=>r.s===g).map(r=>{const on=pick.has(r.k);return `<button type="button" class="km1-chip${on?' km1-chip--selected':''}" data-mrow="${r.k}" aria-pressed="${on}">${on?ic('check'):''}${r.l}</button>`}).join('')}</div></div>`).join('')}</section>`:'';
 const go=`<button type="button" class="km1-btn km1-btn--primary" id="mshowOn">お客様に見せる</button>`,tools=`<button type="button" class="tg" id="mdiff" aria-pressed="${diff}"><i></i>違いだけ</button>${show?'':`<button type="button" class="tg" id="mstaff" aria-pressed="${staff}"><i></i>店員メモ</button>`}<button type="button" class="km1-btn" id="mrowsBtn" aria-expanded="${!!S.mrowsOpen}">${ic('list')}項目</button>${show?'':narrow?'':go}`;
 return `<div class="page full cmpp${show?' show':''}"><header class="bar"><button type="button" class="iconbtn" id="${show?'mshowOff':'mback'}" aria-label="${show?'店員の画面に戻る':'一覧に戻る'}">${ic('arrow-left')}</button><h1 class="one">${L.length} 台を比べる</h1><span class="ctools">${narrow?(show?'':go):tools}</span></header>
 ${narrow?`<div class="ctools nr">${tools}</div>`:''}<div class="scroll">${picker}
 ${L.length?`<div class="cwrap"><table class="ctab" style="--n:${L.length}"><thead><tr><th class="corner"><span class="vh">項目</span></th>${L.map((x,i)=>`<th scope="col"><div class="chd"><span class="mlk">${esc(x.mk)}</span>${show?'':`<span class="cho">${i?`<button type="button" class="cx" data-mleft="${x.id}" aria-label="${esc(x.name)} を左へ">${ic('chevron-left')}</button>`:''}<button type="button" class="cx" data-msel="${x.id}" aria-label="${esc(x.name)} を外す">${ic('dismiss')}</button></span>`}</div><div class="cnm">${esc(x.name)}</div>${ogt(x)}</th>`).join('')}</tr></thead>
 <tbody class="csum"><tr><th scope="row">主な仕様</th>${L.map(x=>`<td class="ckey"><b>${esc(x.cpu)}</b>${x.gpu?`<span>${esc(x.gpu)}</span>`:''}<span>${[x.memoryGB?x.memoryGB+' GB':'—',x.storageGB?stx(x):'—'].map(t=>`<i>${esc(t)}</i>`).join('・')}</span><span>${[x.display.inch+' 型',x.weightKg?(x.weightKg<1?Math.round(x.weightKg*1000)+' g':x.weightKg+' kg'):'重さ —',x.batteryVideoHours?'電池 '+x.batteryVideoHours+' 時間':kindOf(x)==='desk'?'据え置き':'電池 —'].map(t=>`<i>${t}</i>`).join('・')}</span></td>`).join('')}</tr><tr><th scope="row">よい点</th>${M.map(a=>`<td>${li(a,'status-success','ok','ほかとの差は小さい')}</td>`).join('')}</tr>${K.some(a=>a.length)?`<tr><th scope="row">確かめる点</th>${K.map(a=>`<td>${li(a,'status-warning','wa','とくになし')}</td>`).join('')}</tr>`:''}${orig}</tbody>${sec}${sr}</table></div>
 <p class="note cft">棒は、並べた中の最大を 100 % にした長さです。「+」「−」は、いちばんの機種との差です。電池は動画再生時の目安です。</p>${show?'':`<button type="button" class="km1-btn" id="mback2">${ic('add')}一覧から機種を足す</button>`}`:'<p class="empty">比べる機種がありません。</p>'}</div></div>`}
function models(){return S.mv==='cmp'&&S.msel.length?mcompare():mlist()}

/* ---------- 操作 / events ---------- */
const cmpHash=()=>'compare='+S.msel.join(',');
function mOpen(ids){S.msel=[...new Set(ids)].filter(mById).slice(0,MCMAX);S.mv='cmp';if(location.hash.slice(1)!==cmpHash())location.hash=cmpHash();else render()}
const keepSide=f=>{const s=$('.mside'),m=$('.msb'),w=$('.cmpp .scroll'),a=s?.scrollTop,b=m?.scrollTop,c=[w?.scrollLeft,w?.scrollTop];keepScroll(f);if(a!=null&&$('.mside'))$('.mside').scrollTop=a;if(b!=null&&$('.msb'))$('.msb').scrollTop=b;const z=$('.cmpp .scroll');if(w&&z){z.scrollLeft=c[0];z.scrollTop=c[1]}};
const refocus=(q)=>{const e=document.querySelector(q);if(e)e.focus({preventScroll:true})};
function modelsClick(t,d){
 if(d.mfk){const f=mfNow(),g=FG().find(g=>g.k===d.mfk),a=f[g.k]||[],on=a.includes(d.v);f[g.k]=g.m==='one'?(on?[]:[d.v]):on?a.filter(v=>v!==d.v):[...a,d.v];S.mshowN=0;keepSide(render);refocus(`.mfo[data-mfk="${g.k}"][data-v="${CSS.escape(d.v)}"]`);return 1}
 if(d.mfo){S.mfo=S.mfo||{};S.mfo[d.mfo]=t.getAttribute('aria-expanded')!=='true';keepSide(render);refocus(`[data-mfo="${d.mfo}"]`);return 1}
 if(d.mfx){mfNow()[d.mfx]=[];render();return 1}
 if(d.muse){const u=USES.find(u=>u[0]===d.muse);S.mf=useOn(u)?{}:JSON.parse(JSON.stringify(u[3]));S.mshowN=0;keepSide(render);refocus(`[data-muse="${d.muse}"]`);return 1}
 if(d.msrt){const [k,s]=S.msort2||['new',-1];S.msort2=k===d.msrt?[k,-s]:[d.msrt,MS[d.msrt][2]];keepSide(render);refocus(`[data-msrt="${d.msrt}"]`);return 1}
 if(d.mdet){mDet(d.mdet);refocus(`.mln[data-mdet="${d.mdet}"]`);return 1}
 if(d.msel){const i=S.msel.indexOf(d.msel);if(i>=0)S.msel.splice(i,1);else if(S.msel.length>=MCMAX){toast(`比べられるのは ${MCMAX} 台までです。先に 1 台外してください。`);return 1}else S.msel.push(d.msel);
  if(S.mv==='cmp'){if(!S.msel.length){location.hash='models';return 1}history.replaceState(null,'','#'+cmpHash())}keepSide(render);refocus(`.mck[data-msel="${d.msel}"]`);return 1}
 if(d.mleft){const i=S.msel.indexOf(d.mleft);[S.msel[i-1],S.msel[i]]=[S.msel[i],S.msel[i-1]];history.replaceState(null,'','#'+cmpHash());keepSide(render);return 1}
 if(d.madd){if(S.msel.length>=MCMAX){toast(`比べられるのは ${MCMAX} 台までです。`);return 1}S.msel.push(d.madd);history.replaceState(null,'','#'+cmpHash());keepSide(render);return 1}
 if(d.mpair){const x=mById(d.mpair),k=x.original?[x]:mKids(x.id).slice().sort((a,b)=>(b.original.points.length-a.original.points.length)),b=x.original?mById(x.original.baseId):x;mOpen([b.id,...k.map(y=>y.id)]);if(k.length+1>MCMAX)toast(`違いの多い ${MCMAX-1} 機種を元モデルと並べました（ほかに ${k.length+1-MCMAX} 機種）。`);return 1}
 if(d.mrow){const i=S.mrows.indexOf(d.mrow);if(i>=0){if(S.mrows.length===1){toast('項目は 1 つ以上選んでください。');return 1}S.mrows.splice(i,1)}else S.mrows=MROWS_ALL.filter(k=>k===d.mrow||S.mrows.includes(k));mrowsSave();keepSide(render);refocus(`[data-mrow="${d.mrow}"]`);return 1}
 if(d.mrp){S.mrows=d.mrp==='all'?[...MROWS_ALL]:[...CRB];mrowsSave();keepSide(render);return 1}
 const I={mdx(){mDet(null)},mgo(){if(S.msel.length<2)toast('比べるには、あと 1 台選んでください。');else mOpen(S.msel)},mclear(){S.msel=[];keepSide(render)},mfclr(){S.mf={};S.mshowN=0;render()},mqclr(){S.mq='';render()},mfopen(){S.mfopen=true;render();$('#mfclose')?.focus()},mfclose(){S.mfopen=false;render();$('#mfopen')?.focus()},mfscrim(){S.mfopen=false;render()},mfapply(){S.mfopen=false;render();window.scrollTo(0,0)},
  mmore(){S.mshowN=(S.mshowN||PAGE)+PAGE;keepSide(render)},mback(){location.hash='models'},mback2(){location.hash='models'},mstaff(){S.mstaff=!S.mstaff;keepSide(render)},mshowOn(){S.mshow=true;S.mrowsOpen=false;render();window.scrollTo(0,0)},mshowOff(){S.mshow=false;render()},mdiff(){S.mdiff=S.mdiff===false;keepSide(render);refocus('#mdiff')},mrowsBtn(){S.mrowsOpen=!S.mrowsOpen;render();refocus('#mrowsBtn')},mrowsClose(){S.mrowsOpen=false;render();refocus('#mrowsBtn')}};
 if(I[t.id]){I[t.id]();return 1}
 return 0}
document.addEventListener('keydown',e=>{if(e.key!=='Escape'||S.view!=='models')return;if(S.mfopen){S.mfopen=false;render()}else if(S.mrowsOpen){S.mrowsOpen=false;render()}else if(S.mshow){S.mshow=false;render()}else if(S.mdet&&S.mv==='list'&&!document.querySelector('#find'))mDet(null)});
