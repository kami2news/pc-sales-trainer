/* ===== 買い場の設定：プリンター =====
   画面のしくみは PC・カメラと同じ。ここには、プリンターの条件・比べる項目・クイズだけを置く。 / Department config for printers */
const DP={id:'printer',title:'プリンター接客トレーナー',item:'プリンター',corner:'プリンターコーナー',store:'psr1',pre:'psr2.',data:'data-printer.json',app:'printer-sales-trainer',file:'printer-trainer',
 wq:'「染料って何？」',ph:'機種名・型番・インク',eg:'例：EP-889A、TS8930、タンク、レーザー、年賀状',
 cft:'印刷の費用は公式の値（A4 文書は紙が別、写真は紙こみ）です。大きさは収納時です。',chs:'刷るもの・形・置く幅',chn:'本体の価格と在庫は、値札で確かめてください。大きさは収納時で、使うときは前に 20 cm ほど伸びます。',
 pool:x=>!x.preorder,soft:'',quizOk:()=>true,ser:m=>m.id,unk:()=>true};

/* ---------- お客様の型と、聞くこと / personas and needs ---------- */
const ORDER=['nenga','study','remote','photo','single','shop','broken'];
const BASE={nenga:['#c239b3','person'],study:['#0f6cbd','person'],remote:['#038387','briefcase'],photo:['#8764b8','person'],single:['#498205','person'],shop:['#8e562e','briefcase'],broken:['#ca5010','person']};
const NEED={use:'刷るもの',more:'ほかの使い道',volume:'枚数と回数',paper:'紙の種類と大きさ',size:'刷る大きさ',quality:'仕上がり',scan:'コピー・スキャン',fax:'ファクス',pain:'今の不満',place:'置く場所',connect:'つなぐ機器',budget:'予算',user:'使う人',first:'設定の不安',after:'終わったあとの使い道',years:'使う年数',when:'いつ要るか',worry:'止まったときの心配',story:'打ち解けると聞ける話'};
const FROM={color:['use'],photo:['use'],text:['use','more'],cost:['volume'],costc:['volume'],scan:['use','more','scan','fax'],adf:['use','scan'],adf2:['scan'],dup:['use','volume'],a3:['paper','size','use'],hag:['use','volume'],tray:['volume'],front:['place'],size:['place'],speed:['volume'],wifi:['connect','use'],fax:['fax'],budget:['budget'],stock:['when','use']};
const CHOICES=['purpose','purpose_more','volume','paper','quality','scan','current_printer','pain','ink_cost','place','connect','budget','user','deadline','years','experience','setup','preference','type_vs','worry','warranty','stock'];
const KMAP={purpose:'聞く 6',purpose_more:'聞く 6',volume:'1 枚の費用',paper:'紙の種類',quality:'染料と顔料',scan:'コピー・スキャン',pain:'詰まり',ink_cost:'1 枚の費用',place:'置く場所',connect:'最初の設定',budget:'聞く 6',setup:'最初の設定',type_vs:'レーザーと',spec_jargon:'専門用語',summarize:'聞く 6',explain:'専門用語',push_product:'聞く 6',deadline:'急いでいる',stock:'急いでいる',warranty:'保証と修理',trade_in:'処分',tell_price:'値上がり',tell_cost:'1 枚の費用',tell_clog:'詰まり',tell_store:'コンビニ',closing:'総額の伝え方',compare_other:'迷い・反論',show:'見せ方の順番'};
const KIC={flow:'people',base:'sparkle',cost:'product',type:'search',scene:'star',now:'product',after:'shield'};
const KCOL={flow:'#038387',base:'#4f6bed',cost:'#ca5010',type:'#8764b8',scene:'#c239b3',now:'#eaa300',after:'#8e562e'};
const ACTS=['show_print','show_tray','show_ink','show_size','show_tag'],ACTL={show_print:'見本を見比べてもらう',show_tray:'紙の入れ方を見てもらう',show_ink:'インクの替え方を見てもらう',show_size:'使うときの大きさを見てもらう',show_tag:'値札を一緒に見る'};

/* ---------- 機種の値の読み方 / reading product values ---------- */
const kindOf=x=>x.form;
const FORM={mfp:'複合機',single:'印刷だけ',mobile:'持ち運び用',photo:'はがき・写真の小型機'},SUP={cart:'カートリッジ',big:'大容量カートリッジ',tank:'タンク（ボトル）',toner:'レーザー（トナー）'},SUPS={cart:'カートリッジ',big:'大容量',tank:'タンク',toner:'レーザー'},INK={dye:'全色が染料',pig:'全色が顔料',hyb:'黒は顔料',toner:'粉のトナー'};
const SRK={cart:1,toner:2,big:3,tank:4},laser=x=>x.type==='laser',isA3=x=>/^A[23]/.test(x.maxPaper),wid=x=>x.sizeMm[0]==null?null:Math.round(x.sizeMm[0]);
const colT=x=>x.mono?'モノクロ':laser(x)?'カラー（レーザー）':`${x.colors} 色`,colF=x=>x.mono?`モノクロだけ・${INK[x.inkKind]}`:`${x.colors} 色・${INK[x.inkKind]}`;
// 写真のきれいさの目安：6 色以上と写真の小型機が 3、4〜5 色が 2、モノクロ・レーザー・4 色とも顔料は 1 / rough photo level
const phL=x=>laser(x)||x.mono?1:x.colors>=6||x.form==='photo'?3:x.inkKind==='pig'?1:2,PH={1:'書類向き',2:'きれい',3:'とてもきれい'};
const yen=v=>v==null?null:`約 ${v} 円`,ipm=v=>v==null?null:`約 ${v} 枚`,spN=x=>laser(x)?'続けて刷るときの速さ':x.speedMono==null?'':'決まった測り方の値（ipm）';
const trayM=x=>x.trayFront==null&&x.trayBack==null?null:Math.max(x.trayFront||0,x.trayBack||0),trayT=x=>{const f=x.trayFront,b=x.trayBack;return trayM(x)==null?null:[f>1?`前 ${f} 枚`:'',b>1?`後ろ ${b} 枚`:''].filter(Boolean).join('・')},trayN=x=>x.trayFront>1&&x.trayBack===1?'ほかに、1 枚ずつ差し込む口がある':'';
const dupT=x=>x.duplexHagaki?'普通紙もはがきも自動':x.duplex?'普通紙だけ自動':'手で裏返す',adfT=x=>x.form==='single'||x.form==='photo'?'読み取りなし':x.adf?`${x.adf} 枚`:'1 枚ずつ置く';
const canScan=x=>x.form==='mfp',wifiT=x=>!x.wifi?'なし':x.wifi5?'2.4・5 GHz':'2.4 GHz だけ',lcdT=x=>x.lcd?`${x.lcd} 型${x.touch?'（タッチ）':''}`:x.touch?'タッチ（大きさは未確認）':null,retail=x=>x.shops.filter(s=>s!=='直販'),shopT=x=>x.shopsPartial?'ヨドバシ（ほかの店は未確認）':`${x.preorder?'予約だけ：':''}量販店 8 社のうち ${retail(x).length} 社${x.shops.includes('直販')?'・直販':''}`,sizeT=x=>x.sizeMm.some(v=>v==null)?null:x.sizeMm.map(v=>Math.round(v)).join(' × ')+' mm';
const autoDiff=()=>[],le=(g,v)=>x=>g(x)!=null&&g(x)<=v;

/* ---------- 絞る・並べる / filters and sorting ---------- */
let FGC=null;
function FG(){return FGC||(FGC=[
 {k:'form',t:'形',m:'or',o:[['mfp','複合機（コピーも）',x=>x.form==='mfp'],['single','印刷だけ',x=>x.form==='single'],['mobile','持ち運び用',x=>x.form==='mobile'],['photo','はがき・写真の小型機',x=>x.form==='photo']]},
 {k:'sup',t:'インクの形',m:'or',o:Object.keys(SUP).map(k=>[k,SUP[k],x=>x.supply===k])},
 {k:'maker',t:'メーカー',m:'or',o:D.makers.map(m=>[m.maker,m.makerName,x=>x.maker===m.maker])},
 {k:'use',t:'使い勝手',m:'and',o:[['a3','A3 が刷れる',isA3],['adf','原稿を続けて読む',x=>x.adf>0],['dup','自動の両面',x=>x.duplex],['duph','はがきも自動の両面',x=>x.duplexHagaki],['front','前から紙を入れる',x=>x.trayFront>1],['fax','ファクス',x=>x.fax],['phone','電話の子機',x=>x.phone],['disc','CD・DVD に印刷',x=>x.disc],['sd','SD カード',x=>x.sd]]},
 {k:'col',t:'色',m:'or',o:[['six','6 色以上',x=>x.colors>=6],['five','5 色',x=>x.colors===5],['four','4 色',x=>x.colors===4],['mono','モノクロだけ',x=>x.mono]]},
 {k:'ink',t:'インクの種類',m:'or',o:[['hyb','黒は顔料・カラーは染料',x=>x.inkKind==='hyb'],['pig','全色が顔料',x=>x.inkKind==='pig'],['dye','全色が染料',x=>x.inkKind==='dye']]},
 {k:'cm',t:'モノクロ 1 枚の費用',m:'one',u:x=>x.costMono,un:'モノクロの費用',o:[['1','1 円まで',le(x=>x.costMono,1)],['2','2 円まで',le(x=>x.costMono,2)],['4','4 円まで',le(x=>x.costMono,4)],['6','6 円まで',le(x=>x.costMono,6)]]},
 {k:'cc',t:'カラー 1 枚の費用',m:'one',u:x=>x.mono?0:x.costColor,un:'カラーの費用',o:[['2','2 円まで',x=>!x.mono&&le(x=>x.costColor,2)(x)],['5','5 円まで',x=>!x.mono&&le(x=>x.costColor,5)(x)],['13','13 円まで',x=>!x.mono&&le(x=>x.costColor,13)(x)]]},
 {k:'w',t:'本体の幅',m:'one',u:wid,un:'幅',o:[['380','38 cm まで',le(wid,380)],['400','40 cm まで',le(wid,400)],['450','45 cm まで',le(wid,450)]]},
 {k:'tr',t:'一度に入る紙',m:'one',c:1,u:trayM,un:'給紙の枚数',o:[['150','150 枚以上',ge(trayM,150)],['250','250 枚以上',ge(trayM,250)]]},
 {k:'sp',t:'速さ（モノクロ・1 分）',m:'one',c:1,u:x=>x.speedMono,un:'速さ',o:[['15','15 枚以上',ge(x=>x.speedMono,15)],['20','20 枚以上',ge(x=>x.speedMono,20)],['30','30 枚以上',ge(x=>x.speedMono,30)]]},
 {k:'net',t:'つなぎ方',m:'and',c:1,o:[['wf','Wi-Fi',x=>x.wifi],['w5','5 GHz の Wi-Fi',x=>x.wifi5],['lan','有線 LAN',x=>x.lan],['bat','電池で動く',x=>x.battery]]},
 {k:'yr',t:'発売の時期',m:'or',c:1,o:[['2026','2026 年から',x=>x.year>=2026],['2025','2025 年',x=>x.year===2025],['2023','2023〜2024 年',x=>x.year===2023||x.year===2024],['old','2022 年以前',x=>x.year&&x.year<=2022]]},
 {k:'gen',t:'型の新しさ・売っている店',m:'or',c:1,o:[['prev','旧型（後継が出ている）',x=>!!x.next],['pre','予約だけ',x=>x.preorder],['few','扱う店が少ない（2 社まで）',x=>!x.preorder&&!x.shopsPartial&&retail(x).length<=2]]}])}
const USES=[['nenga','年賀状・写真','6 色・はがきも自動の両面',{col:['six'],use:['duph']}],['study','塾のコピー','続けて読む・モノクロ 1 円まで',{use:['adf'],cm:['1']}],['a3','過去問・A3','A3 が刷れる複合機',{form:['mfp'],use:['a3']}],['docs','書類が中心','黒が顔料・自動の両面・幅 40 cm まで',{form:['mfp'],ink:['hyb','pig'],use:['dup'],w:['400']}],['much','たくさん刷る','大容量・タンク',{sup:['big','tank']}],['office','事務所','ファクス・給紙 250 枚以上',{use:['fax'],tr:['250']}],['rare','たまにしか使わない書類','乾かないレーザー',{sup:['toner'],w:['410']}],['go','持ち運ぶ','電池で動く',{form:['mobile']}]];
const MS={name:['機種',x=>x.mk+x.name,1,'名前の順'],sup:['インクの形',x=>SRK[x.supply],-1,'インクの形の順'],cm:['黒 1 枚',x=>x.costMono,1,'モノクロの費用が低い順'],cc:['カラー 1 枚',x=>x.costColor,1,'カラーの費用が低い順'],sp:['速さ',x=>x.speedMono,-1,'速い順'],tray:['給紙',trayM,-1,'紙がたくさん入る順'],w:['幅',wid,1,'幅が小さい順'],kg:['重さ',x=>x.weightKg,1,'軽い順'],lphoto:['写真',x=>x.costPhoto,1,'写真の費用が低い順'],new:['発売',x=>x.released||(x.year?String(x.year):null),-1,'新しい順']};

/* ---------- 比べる項目 / comparison rows ---------- */
const yn=(v,y='あり',n='なし')=>v===true?y:v===false?n:null;
const r1=v=>Math.round(v*10)/10,r2=v=>Math.round(v*100)/100;
const CR=[
 {k:'form',s:'形',l:'形',t:x=>FORM[x.form],n:x=>x.form==='photo'?'A4 は刷れない':''},
 {k:'sup',s:'インクと費用',l:'インクの形',t:x=>SUP[x.supply]},
 {k:'col',s:'インクと費用',l:'色とインク',t:colF,v:x=>x.colors,u:null,pop:'黒が顔料だと普通紙の文字がくっきり。色が多いと肌や空がなめらか'},
 {k:'cm',s:'インクと費用',l:'モノクロ 1 枚',t:x=>yen(x.costMono),n:x=>laser(x)&&x.costMono?'トナーだけの値':'',v:x=>x.costMono,d:-1,b:'いちばん低い',u:' 円',bar:1,pop:'A4 文書。紙の代金は別'},
 {k:'cc',s:'インクと費用',l:'カラー 1 枚',t:x=>x.mono?'カラーは刷れない':yen(x.costColor),v:x=>x.costColor,d:-1,b:'いちばん低い',u:' 円',bar:1,pop:'A4 文書。紙の代金は別'},
 {k:'cl',s:'インクと費用',l:'L 判写真 1 枚',t:x=>x.mono?'写真には向かない':yen(x.costPhoto),v:x=>x.costPhoto,d:-1,b:'いちばん低い',u:' 円',bar:1,pop:'写真用紙の代金もこみ'},
 {k:'ph',s:'仕上がり',l:'写真の仕上がりの目安',t:x=>PH[phL(x)],v:phL,d:1,b:'いちばん写真向き',u:null,pop:'色の数とインクの種類から、このアプリで分けたもの'},
 {k:'spm',s:'速さ',l:'モノクロ（1 分）',t:x=>ipm(x.speedMono),n:spN,v:x=>x.speedMono,d:1,b:'いちばん速い',u:' 枚',bar:1},
 {k:'spc',s:'速さ',l:'カラー（1 分）',t:x=>x.mono?'カラーは刷れない':ipm(x.speedColor),v:x=>x.speedColor,d:1,b:'いちばん速い',u:' 枚',bar:1},
 {k:'max',s:'紙',l:'刷れる大きさ',t:x=>x.maxPaper+' まで',n:x=>isA3(x)&&canScan(x)?(x.scanA3?'A3 の原稿も読める':'置いて読むのは A4 まで'):''},
 {k:'tray',s:'紙',l:'一度に入る紙',t:trayT,n:trayN,v:trayM,d:1,b:'いちばん多い',u:' 枚',bar:1},
 {k:'hag',s:'紙',l:'はがき',t:x=>x.hagaki?`${x.hagaki} 枚`:null,v:x=>x.hagaki,d:1,b:'いちばん多い',u:' 枚',bar:1},
 {k:'dup',s:'紙',l:'両面印刷',t:dupT,pop:'はがきは、使える種類が限られる'},
 {k:'adf',s:'コピー・スキャン',l:'原稿を続けて読む',f:canScan,t:adfT,n:x=>x.adfDuplex?'表と裏を続けて読める':x.adf?'片面ずつ':'',v:x=>x.adf,d:1,b:'いちばん多い',u:' 枚',bar:1},
 {k:'fax',s:'コピー・スキャン',l:'ファクス',t:x=>x.fax?(x.phone?'あり（電話も）':'あり'):'なし'},
 {k:'disc',s:'使い勝手',l:'CD・DVD に印刷',t:x=>yn(x.disc,'できる','できない')},
 {k:'sd',s:'使い勝手',l:'SD カード',t:x=>yn(x.sd)},
 {k:'lcd',s:'使い勝手',l:'本体の画面',t:x=>lcdT(x),pop:'公式の表に大きさがない機種は「未確認」'},
 {k:'wifi',s:'つなぎ方',l:'Wi-Fi',t:wifiT},
 {k:'lan',s:'つなぎ方',l:'有線 LAN',t:x=>yn(x.lan)},
 {k:'w',s:'置く場所',l:'本体の幅',t:x=>wid(x)?`${wid(x)} mm`:null,v:wid,d:-1,b:'いちばん小さい',u:' mm',bar:1},
 {k:'size',s:'置く場所',l:'幅 × 奥行 × 高さ（収納時）',t:sizeT,pop:'使うときは、前に 20 cm ほど伸びる機種が多い'},
 {k:'kg',s:'置く場所',l:'重さ',t:x=>x.weightKg?`約 ${x.weightKg} kg`:null,v:x=>x.weightKg,d:-1,b:'いちばん軽い',u:' kg',bar:1},
 {k:'year',s:'買うとき',l:'発売',t:x=>x.released?x.released.replace(/-0?/g,'/')+(x.preorder?'（予定）':''):x.year?x.year+' 年':null},
 {k:'next',s:'買うとき',l:'後継の機種',t:x=>x.next?`${x.next}（こちらは旧型）`:'なし'},
 {k:'shop',s:'買うとき',l:'売っている店',t:shopT,n:x=>[!x.shopsPartial&&retail(x).length<=2&&retail(x).length?retail(x).join('・'):'',x.paused?'ヨドバシは品切れで止まっている':''].filter(Boolean).join('。'),pop:'2026-12-31 に、各社の公式サイトで確かめた数。在庫は毎日変わる'}];
const CRB=CR.map(r=>r.k).filter(k=>!['sd','disc','lcd','lan','size','spc'].includes(k));

/* よいところ・確かめるところ / strengths and things to check */
const only=(L,x,f)=>f(x)===true&&L.every(y=>y===x||f(y)===false);
function merits(L,x){const o=[],by=(f,d,fmt,min)=>{const V=L.map(f);if(V.some(v=>v==null))return;const me=f(x),O=L.filter(y=>y!==x).map(f),nx=d>0?Math.max(...O):Math.min(...O),df=(me-nx)*d;if(df>0&&df>=min)o.push(fmt(r1(df),me))};
 if(L.length>1){by(x=>x.costMono,-1,(d,m)=>`モノクロ 1 枚の費用がいちばん低い（約 ${m} 円）`,.5);by(x=>x.mono?null:x.costColor,-1,(d,m)=>`カラー 1 枚の費用がいちばん低い（約 ${m} 円）`,1);by(phL,1,()=>`写真がいちばんきれい（${colT(x)}）`,1);by(x=>x.speedMono,1,(d,m)=>`いちばん速い（1 分に約 ${m} 枚）`,4);by(trayM,1,(d,m)=>`紙がいちばん多く入る（${m} 枚）`,50);by(wid,-1,d=>`幅がいちばん小さい（次より ${d} mm）`,15);by(x=>x.weightKg,-1,d=>`いちばん軽い（次より ${d} kg）`,1);
  if(only(L,x,isA3))o.push('A3 が刷れるのはこの機種だけ');if(only(L,x,y=>y.adf>0))o.push('原稿を続けて読めるのはこの機種だけ');if(only(L,x,y=>y.fax))o.push('ファクスが付くのはこの機種だけ');if(only(L,x,y=>y.duplexHagaki))o.push('はがきの両面が自動なのはこの機種だけ')}
 const AB=x=>[[x.supply==='tank',`ボトルで補充。モノクロ 1 枚 ${yen(x.costMono)||'の費用が低い'}`,'モノクロ 1 枚'],[x.supply==='big','替え方はそのままで、1 枚の費用が低い','1 枚の費用'],[laser(x),'使わない間も詰まらず、水ににじみにくい','詰まら'],[phL(x)===3,'肌や空がなめらかな、写真向け','写真'],[x.inkKind==='pig'&&x.colors<6,x.mono?'黒が顔料で、書類がにじみにくい':'全色が顔料で、書類がにじみにくい','顔料'],[isA3(x),`${x.maxPaper} まで刷れる`,'A3'],[x.adfDuplex,`原稿の両面を続けて読める（${x.adf} 枚）`,'原稿'],[x.adf>0,`原稿を ${x.adf} 枚まで続けて読める`,'原稿'],[x.phone,'電話の子機が付く','電話'],[x.fax,'ファクス付き','ファクス'],[x.duplexHagaki,'はがきの両面も自動','はがき'],[trayM(x)>=250,`紙が ${trayM(x)} 枚入る`,'紙が'],[x.battery,'電池で動き、持ち運べる','電池'],[x.speedMono>=28,`1 分に約 ${x.speedMono} 枚の速さ`,'1 分'],[wid(x)&&wid(x)<=375&&x.form==='mfp',`幅 ${wid(x)} mm の小さめの本体`,'幅'],[x.inkKind==='hyb','黒が顔料で、普通紙の文字がくっきり','文字'],[x.trayFront>1,'前から紙を入れる、棚に置ける形','前から']];
 const T=L.map(AB);AB(x).forEach(([ok,t,k],i)=>{if(o.length<3&&ok&&(L.length===1||!T.every(a=>a[i][0]))&&!o.some(y=>y.includes(k)))o.push(t)});return o.slice(0,4)}
function checks(L,x){const o=[];if(x.preorder)o.push('まだ発売前。いまは予約だけ');if(x.paused)o.push('ヨドバシでは品切れ中（12/31）。在庫を先に確かめる');if(x.next)o.push(`旧型。後継は ${x.next}。残りの台数を確かめる`);if(x.form==='photo')o.push('A4 の書類は刷れない。コピーもできない');if(x.form==='single'&&(L.length===1||L.some(canScan)))o.push('コピーとスキャンはできない');if(x.mono&&(L.length===1||!L.every(y=>y.mono)))o.push('カラーは刷れない');if(!x.wifi)o.push('Wi-Fi がない。USB か有線でつなぐ');if(isA3(x)&&canScan(x)&&!x.scanA3)o.push('A3 は刷るだけ。置いて読むのは A4 まで');
 if(!x.duplex)o.push('両面は手で裏返す');if(x.inkKind==='dye'&&x.form!=='photo')o.push('普通紙の細かい字や蛍光ペンは苦手');if(x.costMono>=7)o.push('1 枚の費用が高め。月の枚数を聞いてから');if(x.trayFront<=1&&x.trayBack>1)o.push('後ろから紙を入れる。後ろと上に空きが要る');if(x.id==='canon-tr163')o.push('電池は別売り');if(x.costMono==null&&x.costColor==null)o.push('公式の 1 枚の費用が見つからない。値札で確かめる');if(x.weightKg>=15)o.push(`約 ${x.weightKg} kg。置く台の強さを確かめる`);if(x.inkKind==='pig'&&!x.mono&&x.colors<6)o.push('つやのある写真には向かない');
 if(L.length>1&&wid(x)&&L.every(y=>y===x||(wid(y)&&wid(x)-wid(y)>=50)))o.push('この中でいちばん幅を取る');return o.slice(0,3)}
function feats(x){const o=[FORM[x.form],SUP[x.supply],colF(x)];if(isA3(x))o.push(x.maxPaper);if(x.adf)o.push(`原稿を続けて ${x.adf} 枚${x.adfDuplex?'（両面）':''}`);if(x.duplexHagaki)o.push('はがきも自動の両面');else if(x.duplex)o.push('自動の両面');if(trayT(x))o.push('給紙 '+trayT(x));if(x.phone)o.push('電話の子機');if(x.fax)o.push('ファクス');if(x.disc)o.push('CD・DVD に印刷');if(x.sd)o.push('SD カード');if(x.battery)o.push('電池で動く');if(x.lan)o.push('有線 LAN');if(!x.wifi)o.push('Wi-Fi なし');return o}
const mkey=x=>[['インクの形',SUPS[x.supply]],['色',colT(x)],['モノクロ 1 枚',yen(x.costMono)],x.mono?['速さ',x.speedMono?`${x.speedMono} 枚／分`:null]:['カラー 1 枚',yen(x.costColor)],['給紙',trayT(x)],['幅',wid(x)?wid(x)+' mm':null]];

/* ---------- 一覧と札に出す中身 / what lists and tags show ---------- */
const mWhen=x=>x.preorder?'予約だけ':(x.year?x.year+' 年':'')+(x.next?'・旧型':''),mText=x=>[x.name,x.partNumber,x.mk,FORM[x.form],SUP[x.supply],INK[x.inkKind],colT(x),x.maxPaper,x.adf?'ADF 続けて読む':'',x.fax?'ファクス ファックス FAX':'',x.phone?'電話 子機':'',laser(x)?'レーザー':'インクジェット',x.supply==='tank'?'エコタンク ギガタンク 大容量':'',x.form==='photo'||phL(x)===3?'写真 年賀状 はがき':'',x.next?'旧型 型落ち 前のモデル':'',x.preorder?'予約 発売前':''].join(' ');
const mThin=x=>[SUPS[x.supply],colT(x),x.costMono!=null?`黒 ${x.costMono} 円`:'',x.costColor!=null?`カラー ${x.costColor} 円`:'',wid(x)?`幅 ${wid(x)} mm`:'',isA3(x)?'A3':''];
const mPick=m=>[FORM[m.form],SUPS[m.supply],colT(m),yen(m.costMono)?`モノクロ 1 枚 ${yen(m.costMono)}`:'',trayT(m)?'給紙 '+trayT(m):'',wid(m)?`幅 ${wid(m)} mm`:''];
const mOne=x=>`${esc(x.mk)}・${FORM[x.form]}・${SUPS[x.supply]}・${colT(x)}`;
const mNarrow=x=>`<div class="mcs"><span>${FORM[x.form]}・${SUPS[x.supply]}・${colT(x)}${isA3(x)?'・A3':''}</span></div><div class="mcg"><span><small>黒 1 枚</small>${x.costMono!=null?x.costMono+' 円':'—'}</span><span><small>カラー</small>${x.mono?'なし':x.costColor!=null?x.costColor+' 円':'—'}</span><span><small>給紙</small>${trayM(x)?trayM(x)+' 枚':'—'}</span><span><small>幅</small>${wid(x)?wid(x)+' mm':'—'}</span></div>`;
const mKeyCell=x=>`<b>${FORM[x.form]}・${SUPS[x.supply]}・${colT(x)}</b><span>${[x.costMono!=null?`黒 ${x.costMono} 円`:'黒 —',x.mono?'カラーなし':x.costColor!=null?`カラー ${x.costColor} 円`:'カラー —'].map(t=>`<i>${esc(t)}</i>`).join('・')}</span><span>${[trayM(x)?`給紙 ${trayM(x)} 枚`:'給紙 —',wid(x)?`幅 ${wid(x)} mm`:'幅 —'].map(t=>`<i>${esc(t)}</i>`).join('・')}</span>`;
const MCOLS=[['sup','',(x,na)=>`<td class="cp">${SUPS[x.supply]}<br><small>${colT(x)}</small></td>`],['cm','r',(x,na)=>`<td class="r">${x.costMono!=null?x.costMono+' 円':na}</td>`],['cc','r',(x,na)=>`<td class="r">${x.mono?'<span class="na">—</span>':x.costColor!=null?x.costColor+' 円':na}</td>`],['sp','r',(x,na)=>`<td class="r">${x.speedMono!=null?x.speedMono+' 枚':na}</td>`],['tray','r',(x,na)=>`<td class="r">${trayM(x)?trayM(x)+' 枚':na}</td>`],['w','r',(x,na)=>`<td class="r">${wid(x)?wid(x)+' mm':na}</td>`]];

/* ---------- 買い場の機種で選ぶ：条件に当てる / judge real products against the customer's rules ---------- */
const HARD=new Set(['needColor','needScan','needA3','needFax','needWifi','form','laser','bat','needPhone']);
function judgeReal(m,k){const o=[],add=(key,l,st,t)=>o.push({key,l,st,t}),num=(key,l,v,ok,t)=>add(key,l,v==null?'unk':ok?'ok':'ng',v==null?'未確認（値札で確かめる）':t),yes=(key,l,v,y,n)=>add(key,l,v?'ok':'ng',v?y:n);
 for(const [key,v] of Object.entries(k)){
  if(key==='needColor'&&v)yes(key,'カラー',!m.mono,colT(m),'モノクロだけ');
  else if(key==='minPhoto')add(key,'写真',phL(m)>=v?'ok':'ng',`${PH[phL(m)]}（${colF(m)}）`);
  else if(key==='needText'&&v)yes(key,'文字',m.inkKind!=='dye',INK[m.inkKind],'黒も染料で、普通紙の字がにじみやすい');
  else if(key==='maxCost')num(key,'モノクロの費用',m.costMono,m.costMono<=v,`1 枚 ${yen(m.costMono)}（${v} 円まで）`);
  else if(key==='maxCostC')m.mono?add(key,'カラーの費用','ng','カラーは刷れない'):num(key,'カラーの費用',m.costColor,m.costColor<=v,`1 枚 ${yen(m.costColor)}（${v} 円まで）`);
  else if(key==='needScan'&&v)yes(key,'コピー・スキャン',canScan(m),'できる','印刷だけ');
  else if(key==='needAdf'&&v)yes(key,'原稿を続けて読む',m.adf>0,`${m.adf} 枚`,'1 枚ずつ置く');
  else if(key==='needAdf2'&&v)yes(key,'原稿の両面',m.adfDuplex,'続けて読める','片面ずつ');
  else if(key==='needDup'&&v)add(key,'両面',(m.duplexHagaki?2:m.duplex?1:0)>=v?'ok':'ng',dupT(m));
  else if(key==='needA3'&&v)yes(key,'A3',isA3(m),`${m.maxPaper} まで`,`${m.maxPaper} まで`);
  else if(key==='minHag')num(key,'はがき',m.hagaki??(laser(m)?0:null),(m.hagaki||0)>=v,`${m.hagaki||0} 枚（${v} 枚以上）`);
  else if(key==='minTray')num(key,'給紙',trayM(m),trayM(m)>=v,`${trayM(m)} 枚（${v} 枚以上）`);
  else if(key==='needFront'&&v)num(key,'給紙の向き',m.trayFront,m.trayFront>1,m.trayFront>1?'前から入れる':'後ろから入れる');
  else if(key==='maxW')num(key,'置く幅',wid(m),wid(m)<=v,`幅 ${wid(m)} mm（${v} mm まで）`);
  else if(key==='minSpeed')num(key,'速さ',m.speedMono,m.speedMono>=v,`1 分に約 ${m.speedMono} 枚（${v} 枚以上）`);
  else if(key==='needWifi'&&v)yes(key,'Wi-Fi',m.wifi,'あり','なし');
  else if(key==='need5'&&v)yes(key,'5 GHz の Wi-Fi',m.wifi5,'対応','2.4 GHz だけ');
  else if(key==='needLan'&&v)yes(key,'有線 LAN',m.lan,'あり','なし');
  else if(key==='needFax'&&v)yes(key,'ファクス',m.fax,'あり','なし');
  else if(key==='needPhone'&&v)yes(key,'電話の子機',m.phone,'あり','なし');
  else if(key==='needDisc'&&v)yes(key,'CD・DVD に印刷',m.disc,'できる','できない');
  else if(key==='laser'&&v)yes(key,'詰まりにくさ',laser(m),'乾かないトナー','使わないと、インクが固まることがある');
  else if(key==='bat'&&v)yes(key,'電池',m.battery,'電池で動く','コンセントが要る');
  else if(key==='form')add(key,'形',m.form===v?'ok':'ng',FORM[m.form])}
 // 使い方に対して、大きすぎる機種と費用が余る機種は過剰と見る / flag machines far beyond the need
 if(((m.weightKg>17||wid(m)>500)&&!k.needA3||m.weightKg>30)&&!(k.minSpeed>=20))add('over','用途とのつり合い','ng',`約 ${m.weightKg} kg・幅 ${wid(m)} mm で、使い方に対して大きすぎる`);
 if(m.form==='photo'&&k.form!=='photo'&&(k.needScan||k.needText||k.maxCost))add('a4','A4 の書類','ng','はがきと写真だけで、A4 は刷れない');
 if(m.form==='mobile'&&!k.bat&&k.form!=='mobile')add('mob','用途とのつり合い','ng','持ち運び用で、紙が少なく費用も高め');
 const ng=o.filter(x=>x.st==='ng');return{m,o,fit:!ng.length?2:ng.length===1&&!HARD.has(ng[0].key)?1:0,unk:o.filter(x=>x.st==='unk').length}}
const realRs=m=>`<span class="rs">${FORM[m.form]}・${SUP[m.supply]}<br>${colF(m)}・${m.maxPaper} まで<br>モノクロ 1 枚 ${yen(m.costMono)||'未確認'}${m.mono?'':`・カラー ${yen(m.costColor)||'未確認'}`}<br>給紙 ${trayT(m)||'未確認'}・幅 ${wid(m)?wid(m)+' mm':'未確認'}</span>`;

/* ---------- クイズ：買い場の機種で答える / quizzes built from the product DB ---------- */
const homeMfp=m=>m.form==='mfp'&&!laser(m)&&!(m.weightKg>12);
const DBQ=[
 {id:'pd-hag',cat:'scene',kid:'p-dup',q:'「年賀状の裏と宛名を、裏返さずに続けて刷りたい」',g:m=>homeMfp(m)&&m.duplexHagaki,b:m=>homeMfp(m)&&!m.duplexHagaki,show:['dup'],why:m=>dupT(m),ex:'「自動両面」と書いてあっても、普通紙だけの機種があります。はがきも自動かを確かめます。'},
 {id:'pd-cost',cat:'cost',kid:'p-cost',q:'「毎月 200 枚、モノクロの書類を刷ります」。1 枚の費用で選ぶなら？',g:m=>homeMfp(m)&&m.costMono!=null&&m.costMono<=1,b:m=>homeMfp(m)&&m.costMono>=4.5,show:['cm'],why:m=>`モノクロ 1 枚 ${yen(m.costMono)}`,ex:'1 枚の差に 200 枚と 12 か月を掛けると、1 年で 1 万円を超えることもあります。'},
 {id:'pd-photo',cat:'scene',kid:'p-photo',q:'「孫の写真を、L 判できれいに残したい」',g:m=>homeMfp(m)&&phL(m)===3,b:m=>m.form==='mfp'&&phL(m)===1&&!(m.weightKg>16),show:[],why:m=>`${colF(m)}・写真は${PH[phL(m)]}`,ex:'肌や空のなめらかさは、6 色の機種で差が出ます。全色が顔料の機種は、つやのある写真が苦手です。'},
 {id:'pd-adf',cat:'type',kid:'p-adf',q:'「塾のプリント 20 枚を、置いたまま続けてコピーしたい」',g:m=>homeMfp(m)&&m.adf>=20,b:m=>homeMfp(m)&&!m.adf,show:['adf'],why:m=>m.adf?`続けて ${m.adf} 枚`:'1 枚ずつ置く',ex:'束を差しておくと、離れていても終わります。似た型番に、付いていない機種があるので気をつけます。'},
 {id:'pd-a3',cat:'type',kid:'p-a3',q:'「過去問を、A3 の解答用紙の大きさで刷りたい」',g:m=>m.form==='mfp'&&isA3(m)&&!(m.weightKg>30),b:m=>homeMfp(m)&&!isA3(m),show:['max'],why:m=>`${m.maxPaper} まで`,ex:'A4 の冊子を拡大するなら、読む台が A4 の家庭用でも足ります。'},
 {id:'pd-stamp',cat:'base',kid:'p-ink',q:'「はんこを押す書類です。にじまないのがいい」',g:m=>m.form==='mfp'&&(m.inkKind==='pig'||laser(m))&&!(m.weightKg>16),b:m=>homeMfp(m)&&m.inkKind==='dye',show:['ink'],why:m=>INK[m.inkKind],ex:'顔料は紙の上に残り、トナーは粉を熱でつけるので、水ににじみにくいです。'},
 {id:'pd-rare',cat:'type',kid:'p-laser',q:'「書類だけ。半年使わないこともある」。詰まりの心配がいちばん少ないのは？',g:m=>laser(m)&&m.mono&&!(m.weightKg>12),b:m=>homeMfp(m),show:['sup'],why:m=>laser(m)?'粉のトナーで、乾かない':'インクが固まることがある',ex:'インクジェットを選ぶなら、月に 1 回カラーで刷ってもらいます。'},
 {id:'pd-shelf',cat:'type',kid:'p-place',q:'「幅 38 cm の棚の中に置いて、紙は入れっぱなしにしたい」',g:m=>homeMfp(m)&&wid(m)<=378&&m.trayFront>1,b:m=>homeMfp(m)&&(wid(m)>=400||!(m.trayFront>1)),show:['w','tray'],why:m=>`幅 ${wid(m)} mm・給紙 ${trayT(m)}`,ex:'棚の中なら、前から紙を入れる形を選びます。使うときに前へ伸びる長さも確かめましょう。'},
 {id:'pd-fax',cat:'type',kid:'p-fax',q:'「電話の子機も、これ 1 台で済ませたい」',g:m=>m.phone&&!laser(m),b:m=>homeMfp(m)&&!m.phone,show:['fax'],why:m=>m.phone?'ファクスと電話の子機が付く':m.fax?'ファクスだけ':'ファクスなし',ex:'ブラザーは、MFC-J で始まり末尾が DN の機種に子機が付きます。ファクス付きと、子機付きは別です。'},
 {id:'pd-go',cat:'type',kid:'p-mobile',q:'「訪問先で、コンセントなしで契約書を刷りたい」',g:m=>m.battery,b:m=>m.form==='photo'||(m.form==='single'&&!laser(m)&&m.weightKg<6),show:['kg'],why:m=>m.battery?`電池で動く・約 ${m.weightKg} kg`:'コンセントが要る',ex:'TR163 のように、電池が別売りの機種もあります。値札で確かめます。'},
 {id:'pd-colorcost',cat:'cost',kid:'p-supply',q:'「カラーのチラシを、月に 300 枚」。1 枚の費用で選ぶなら？',g:m=>m.form==='mfp'&&m.costColor!=null&&m.costColor<=4.5,b:m=>m.form==='mfp'&&m.costColor>=13&&!(m.weightKg>16),show:['cc'],why:m=>`カラー 1 枚 ${yen(m.costColor)}`,ex:'タンク式は約 1〜3 円、大容量カートリッジは約 4 円、入門のカートリッジは 16 円以上です。'},
 {id:'pd-tray',cat:'scene',kid:'s-work',q:'「月末に 200 枚、一気に刷ります」。紙を足す回数が少ないのは？',g:m=>m.form==='mfp'&&trayM(m)>=250&&!(m.weightKg>16),b:m=>m.form==='mfp'&&trayM(m)&&trayM(m)<=100,show:['tray'],why:m=>`給紙 ${trayT(m)}`,ex:'枚数の多い日がある方には、給紙 250 枚と、1 分の枚数を一緒に見せます。'},
 {id:'pd-old',cat:'base',kid:'p-ink',q:'「学校のプリントが中心。蛍光ペンも引きます」。普通紙の文字がにじみやすいのは？',g:m=>homeMfp(m)&&m.inkKind==='dye',b:m=>homeMfp(m)&&m.inkKind!=='dye',show:['ink'],why:m=>INK[m.inkKind],ex:'全色が染料の機種は写真向けです。書き込む紙には、黒が顔料の機種をすすめます。'},
 {id:'pd-photocost',cat:'cost',kid:'p-photo',q:'「L 判の写真を、毎月 50 枚」。1 枚の費用（紙こみ）がいちばん低いのは？',max:m=>-m.costPhoto,g:m=>homeMfp(m)&&m.costPhoto!=null&&m.costPhoto<=13,b:m=>homeMfp(m)&&m.costPhoto>=23,show:['cl'],why:m=>`L 判 1 枚 ${yen(m.costPhoto)}`,ex:'紙こみの値どうしで比べます。月 50 枚なら、1 枚 15 円の差が年 9 千円になります。'}];
const tagHtml=(m,show)=>`<span class="date">${esc(m.mk)}</span><b>${esc(m.name)}</b><span class="rs">${FORM[m.form]}・${show.includes('sup')||!show.length?SUPS[m.supply]+'・':''}${show.includes('ink')?colF(m):colT(m)}${show.includes('max')?`<br>${m.maxPaper} まで`:''}${show.includes('cm')?`<br>モノクロ 1 枚 ${yen(m.costMono)}`:''}${show.includes('cc')?`<br>カラー 1 枚 ${yen(m.costColor)}`:''}${show.includes('cl')?`<br>L 判写真 1 枚 ${yen(m.costPhoto)}`:''}${show.includes('adf')?`<br>原稿：${m.adf?`続けて ${m.adf} 枚`:'1 枚ずつ置く'}`:''}${show.includes('dup')?`<br>両面：${dupT(m)}`:''}${show.includes('tray')?`<br>給紙 ${trayT(m)||'未確認'}`:''}${show.includes('w')?`<br>幅 ${wid(m)??'—'} mm`:''}${show.includes('fax')?`<br>ファクス ${m.fax?'あり':'なし'}`:''}${show.includes('kg')?`<br>約 ${m.weightKg??'—'} kg`:''}</span>`;

/* ---------- 条件から 3 台 / three picks ---------- */
const CH={use:['刷るもの',[['docs','学校・役所の書類','黒が顔料・自動の両面',{needText:true,needDup:1,needScan:true}],['nenga','年賀状・たまの写真','6 色・はがき 40 枚',{minPhoto:3,minHag:40,needColor:true}],['photo','写真をたくさん','6 色・カラー 1 枚 5 円まで',{minPhoto:3,maxCostC:5}],['study','塾のコピー','続けて読む・モノクロ 1 円まで',{needAdf:true,maxCost:1,needText:true}],['a3','過去問・A3','A3 が刷れて、コピーもできる',{needA3:true,needScan:true}],['work','仕事でたくさん','給紙 250 枚・1 分 15 枚・モノクロ 4 円まで',{needText:true,minTray:250,minSpeed:15,maxCost:4,needScan:true}],['rare','書類を、たまに','乾かないレーザー',{laser:true}]]],
 form:['形',[['mfp','複合機','コピーとスキャンも',{form:'mfp'}],['single','印刷だけ','コピーは使わない',{form:'single'}],['mobile','持ち運び用','外に持って出る',{form:'mobile'}]]],
 size:['置く幅',[['s','38 cm まで','棚やカラーボックス',{maxW:380}],['m','40 cm まで','',{maxW:400}],['l','45 cm まで','',{maxW:450}]]],
 need:['必要なもの',[['adf','原稿を続けて読む','',{needAdf:true}],['duph','はがきも自動の両面','',{needDup:2}],['front','前から紙を入れる','',{needFront:true}],['fax','ファクス','',{needFax:true}],['phone','電話の子機','',{needPhone:true}],['five','5 GHz の Wi-Fi','',{need5:true}],['lan','有線 LAN','',{needLan:true}],['disc','CD・DVD に印刷','',{needDisc:true}]]]};
const CH0={use:'docs',form:'mfp',size:null};
const relOf=m=>String(m.released||m.year||'0000');
// 1 か月 50 枚を刷る見当で、費用と大きさのつり合いがよい順に出す / balance running cost and footprint
function chPick(){const k=chRules(),A=chJudge(k),G0=A.filter(x=>x.fit===2),G1=G0.filter(x=>!x.unk),G=G1.length>2?G1:G0,N=A.filter(x=>x.fit===1),out=[],used=new Set,key=x=>x.m.id,nw=(a,b)=>relOf(b.m).localeCompare(relOf(a.m)),n0=(v,d)=>v??d,
  ex=x=>n0(x.m.costMono,6)*.3+n0(x.m.costColor,x.m.mono?0:18)*.06+(n0(wid(x.m),420)-350)/60+n0(x.m.weightKg,8)*.12+Math.max(0,2025-(x.m.year||2020))*.35+x.unk*.3+(x.m.wifi?0:1.5),
  take=(L,why,f)=>{const x=L.filter(x=>!used.has(key(x))).sort(f)[0];if(x&&out.length<3){used.add(key(x));out.push({...x,why})}};
 take(G,'条件にちょうどよい',(a,b)=>ex(a)-ex(b)||nw(a,b));
 take(G.filter(x=>x.m.costMono!=null),'1 枚の費用で選ぶなら',(a,b)=>a.m.costMono-b.m.costMono||n0(a.m.costColor,99)-n0(b.m.costColor,99));
 take(G.filter(x=>wid(x.m)&&x.m.wifi),'小ささで選ぶなら',(a,b)=>wid(a.m)-wid(b.m)||n0(a.m.weightKg,9)-n0(b.m.weightKg,9));
 take(G,'新しさで選ぶなら',nw);
 while(out.length<3&&N.some(x=>!used.has(key(x))))take(N,'ひとつ惜しい',(a,b)=>ex(a)-ex(b)||nw(a,b));
 return{out,g:G0.length,n:N.length}}
/* 前の世代との差分クイズは、プリンターではまだ出さない / no generation-diff quiz for printers yet */
const newPairs=()=>[],newMake=()=>null;
