/* ===== くり返しと記録（KM1 版） / practice loops and history =====
   段ごとのやり直し・今日の 3 分・記録と伸び・書き出し／読み込み・条件から 3 台・新しい機種の変わった点 */
const partNow=()=>Date.now(),PK=Object.keys(PARTS);
function partSave(k,p){(ST.drills||(ST.drills=[])).push({k,sid:R.sc.id,p,m:PARTS[k][1],t:partNow()});ST.drills=ST.drills.slice(-600);save()}
// その段の前回の点：段だけの練習と、通しの練習の新しいほう / last score of one step, from either kind of practice
function partPrev(k,sid,before=Infinity){return partRuns(k).filter(x=>x.sid===sid&&x.t<before).at(-1)||null}
function partRuns(k){return[...(ST.drills||[]).filter(d=>d.k===k).map(d=>({t:d.t,p:d.p,sid:d.sid})),...ST.records.filter(r=>r.parts).map(r=>({t:r.t,p:r.parts[k],sid:r.sid}))].sort((a,b)=>a.t-b.t)}

/* ---------- 段だけの練習 / one step at a time ---------- */
function partStart(k,id){const sc=D.scenarios.find(s=>s.id===id)||pick(D.scenarios);HI.play=[];
 if(k==='ap')return start(sc.id,{drill:true});
 R=newRun(sc);
 if(k==='cl')closeOpen(sc,true);
 else{R.only=k;
  if(k==='h'){R.stage='hear';R.log=[{t:'cu',who:'',text:'声かけのあと、お客様が話し始めました。',kind:'act'},{t:'cu',who:sc.persona.defaultSpeaker,text:pick(sc.opening)}];if(sc.persona.mood.id!=='normal')R.log.push({t:'sys',text:`お客様の様子（${sc.persona.mood.label}）：${sc.persona.mood.note}`})}
  else{sc.needs.forEach(n=>R.rev.add(n.id));R.stage={pr:'compare',ex:'explain',co:'concern'}[k];if(k!=='pr')R.pickId=(sc.proposal.candidates.find(c=>c.fit===2)||sc.proposal.candidates[0]).id}}
 if(location.hash!=='#play')location.hash='play';else render();window.scrollTo(0,0)}
function partEnd(){const k=R.only,p=scoreOf()[k],prev=partPrev(k,R.sc.id);partSave(k,p);R.part={k,p,m:PARTS[k][1],prev:prev&&prev.p};R.stage='part';HI.play=[];render();window.scrollTo(0,0)}
// 要望を聞き出せる質問の手本 / a model question that would have surfaced the need
function askFor(sc,n){const i=Object.keys(sc.responses).find(k=>(sc.responses[k].reveals||[]).includes(n.id)&&D.intents.some(i=>i.id===k&&(i.kind||'ask')==='ask'&&i.defaultQuality!=='weak'));return D.intents.find(x=>x.id===i)?.model||''}
const okRow=(ok,t,s='')=>`<li><span class="${ok?'okc':'wac'}">${ic(ok?'status-success':'status-warning',1)}</span><span><b>${esc(t)}</b>${s?`<span>${esc(s)}</span>`:''}</span></li>`;
function partView(){const {k,p,m,prev}=R.part,sc=R.sc,P=sc.proposal,r=p/m,ok=r>=PASS/100,C=P.candidates.find(c=>c.id===R.pickId);let L='',h='見直すところ';
 if(k==='h'){h='聞けたこと・聞き逃したこと';L=sc.needs.slice().sort((a,b)=>R.rev.has(a.id)-R.rev.has(b.id)||b.weight-a.weight).map(n=>{const g=R.rev.has(n.id),q=g?'':askFor(sc,n);return okRow(g,NEED[n.id]||n.label,g?n.label:n.via==='rapport'?'雑談で打ち解けると、お客様から話してくれることがあります。':q?`たとえば「${q}」`:'')}).join('')}
 if(k==='pr'){const b=P.candidates.find(c=>c.fit===2);h='選んだ機種';L=okRow(C.fit===2,C.name,C.feedback)+(b&&C.fit!==2?okRow(1,`条件に合うのは「${b.name}」`,b.feedback):'')}
 if(k==='ex'){h='話した順番';const T=R.order.map(id=>P.talkPoints.find(t=>t.id===id)),b=P.talkPoints.find(t=>t.bestFirst);L=T.map((t,i)=>okRow(i?t.relevant:t.bestFirst,`${i+1} 番目：${t.text}`,i?(t.relevant?'お客様の使い方に関わる話です。':'このお客様の使い方には、あまり関わりません。'):t.bestFirst?'お客様の使い方に、いちばん効く話です。':t.relevant?'関わる話ですが、最初に話すと伝わるものがほかにあります。':'このお客様の使い方には、あまり関わりません。')).join('')+(b&&R.order[0]!==b.id?okRow(1,'最初に話すとよいこと',b.text):'')}
 if(k==='co'){const b=sc.concern.options.find(o=>o.score===2),o=R.concern;h='お客様の不安への答え';L=`<li><span></span><span><span>お客様「${esc(sc.concern.line)}」</span></span></li>`+okRow(o.score===2,o.text,o.feedback)+(o.score<2&&b?okRow(1,'お手本：'+b.text,b.feedback):'')}
 const d=prev==null?null:p-prev;
 return `<div class="page full"><header class="bar"><a class="iconbtn" href="#home" aria-label="ホームに戻る">${ic('arrow-left')}</a><h1 class="one">${PARTS[k][0]}だけの練習の結果</h1></header><div class="scroll"><div class="prose"><div class="accent"><div class="eyebrow">${esc(sc.title)}・${esc(sc.variant)}</div><div class="fig"><b class="num">${p}</b> / ${m} 点</div>${meter(100*r,ok?'g':'o')}<p style="margin:12px 0 0"><b>${ok?'合格ラインに届きました':`合格ラインまで あと ${Math.ceil(m*PASS/100)-p} 点`}</b>${d==null?'':`<span class="date nw">　前回${d>0?`から +${d} 点`:d<0?`から −${-d} 点`:'と同じ点'}</span>`}</p></div>
 <div class="lbl"><span>${h}</span></div><ul class="nx">${L}</ul></div></div>
 <div class="foot"><button class="km1-btn" data-start="${sc.id}">最初から通して練習</button><button class="km1-btn km1-btn--primary" data-part="${k}">${PARTS[k][0]}だけもう一度</button></div></div>`}

/* ---------- 今日の 3 分：クイズ 3 問 → 知識 1 枚 → 声かけ 1 回 / the daily three minutes ---------- */
function dayStart(){const due=dueIds().map(id=>({id})).slice(0,12).map(x=>qById(x.id)).filter(q=>q&&q.kind!=='w').slice(0,3),used=new Set(due.map(q=>q.id)),
  L=[...due,...qPick(quizPool().filter(q=>!used.has(q.id)),3-due.length).map(qPrep)],A=D.knowledge.items,un=A.filter(k=>!mastered(k.id)),k=un.find(k=>wrongK(k.id))||un.find(k=>ST.read[k.id])||un[0]||pick(A);
 S.day={st:1,kid:k.id,n:L.length,ok:0,ap:null};S.kchk=null;S.quiz={cat:'__day',list:L,i:0,ans:null,ok:0,log:[]};if(location.hash!=='#quiz')location.hash='quiz';else render();window.scrollTo(0,0)}
const goDay=()=>{if(location.hash!=='#day')location.hash='day';else render();window.scrollTo(0,0)};
function dayPage(){const z=S.day,k=D.knowledge.items.find(x=>x.id===z.kid),bar=t=>`<header class="bar"><a class="iconbtn" href="#home" aria-label="ホームに戻る">${ic('arrow-left')}</a><h1 class="one">今日の 3 分<span class="sub">${t}</span></h1></header>`;
 if(z.st===1)return `<div class="page full">${bar('1 / 3 クイズ')}<div class="scroll"><div class="prose"><p>クイズが途中です。</p></div></div><div class="foot"><button class="km1-btn km1-btn--primary" id="dayGo">最初から始める</button></div></div>`;
 if(z.st===2){if(!ST.read[k.id]){ST.read[k.id]=1;save()}
  return `<div class="page full">${bar('2 / 3 知識')}${meter(100/3)}<div class="scroll"><div class="prose"><div class="kt" style="margin-top:0">${splitT(k.title)}</div><p class="lead1">${esc(k.summary)}</p>${(k.points||[]).length?`<div class="lbl"><span>要点</span></div><ul class="pts">${k.points.map(p=>`<li>${esc(p)}</li>`).join('')}</ul>`:''}${(k.customerTalk||[]).length?`<div class="lbl"><span>お客様への言い方</span></div><div class="quote">「${esc(k.customerTalk[0].replace(/^「|」$/g,''))}」</div>`:''}${checkHtml(k)}</div></div>
  <div class="foot"><button class="km1-btn km1-btn--primary" id="dayAp">次は声かけ 1 回</button></div></div>`}
 const w=weekDays(),rw=(ok,t,v)=>`<li><span class="${ok?'okc':'wac'}">${ic(ok?'status-success':'status-warning',1)}</span><span><b>${t}</b><span>${v}</span></span></li>`;
 return `<div class="page full">${bar('')}<div class="scroll"><div class="prose"><div class="accent"><div class="eyebrow">今週 ${w} 日目</div><div class="verd" style="margin:4px 0 0">今日の 3 分、おわりです</div></div><ul class="nx" style="margin-top:16px">${rw(z.ok===z.n,'クイズ',`${z.n} 問中 ${z.ok} 問 正解${z.ok<z.n?'。まちがえた問題は、次の復習で出ます。':''}`)}${rw(mastered(k.id),'知識',`${esc(k.title)}${mastered(k.id)?'を習得しました':'は、確認問題がまだ残っています'}`)}${z.ap==null?'':rw(z.ap>=7,'声かけ',`10 点中 ${z.ap} 点`)}</ul></div></div>
 <div class="foot"><a class="km1-btn" href="#home">ホームに戻る</a><button class="km1-btn km1-btn--primary" data-start="${nextScenario().id}">通して練習する</button></div></div>`}
const weekDays=()=>{const n=new Date(),m=new Date(n.getFullYear(),n.getMonth(),n.getDate()-(n.getDay()+6)%7).getTime();return(ST.days||[]).filter(d=>d>=m).length};

/* ---------- 記録と伸び / history and progress ---------- */
const dt=(t,y)=>{const d=new Date(t);return `${y?d.getFullYear()+'/':''}${d.getMonth()+1}/${d.getDate()}`},tm=t=>{const d=new Date(t);return `${d.getHours()}:${String(d.getMinutes()).padStart(2,'0')}`};
const scOf=r=>D.scenarios.find(s=>s.id===r.sid),avgOf=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
function recordsPage(){const A=ST.records,r=S.rec&&A.find(x=>x.t===S.rec);if(r)return recPage(r);
 const n=A.length,ok=A.filter(x=>x.score>=PASS).length,show=A.slice().reverse().slice(0,S.recN||12);
 const items=PK.map(k=>{const L=partRuns(k).map(x=>100*x.p/PARTS[k][1]),a=avgOf(L.slice(-5)),b=avgOf(L.slice(-10,-5)),d=a==null||b==null?null:Math.round(a-b);
  return `<li><button type="button" class="mrow" data-part="${k}" data-any="1" aria-label="${PARTS[k][0]}だけ練習する">${ic(PARTS[k][2])}<span>${PARTS[k][0]}</span>${meter(a||0,a==null?'':a>=PASS?'g':'o')}<span class="num">${a==null?'まだ':`<b>${Math.round(a)}</b> %`}<small>${d?(d>0?'+':'−')+Math.abs(d):''}</small></span>${ic('chevron-right')}</button></li>`}).join('');
 const bk=ST.bk?`最後に書き出した日：${dt(ST.bk,1)}`:'まだ書き出していません';
 return `<div class="page full"><header class="bar"><a class="iconbtn" href="#home" aria-label="ホームに戻る">${ic('arrow-left')}</a><h1 class="one">記録と伸び</h1></header><div class="scroll"><div class="two eq"><div>
  <div class="lbl"><span>点数の変化</span><span>${n?`${n} 回のうち ${ok} 回 合格`:''}</span></div>${n>1?'<div class="trend" id="trend"></div><p class="date num" id="trendT" aria-live="polite"></p>':`<p class="date" style="margin:12px 0 0">${n?'もう 1 回練習すると、変化がグラフになります。':'通しの練習を終えると、ここに点数がたまります。'}合格ラインは ${PASS} 点です。</p>`}
  <div class="lbl"><span>項目ごとの力</span><span>最近 5 回の平均。押すと練習</span></div><ul class="mets dl">${items}</ul></div>
  <div><div class="lbl"><span>練習の記録</span><span>${n?`${n} 回`:''}</span></div>${n?`<div class="rows">${show.map(x=>{const s=scOf(x);return `<button class="rowi" data-rec="${x.t}"><span class="tx"><span class="tt">${esc(s?.title||'')}</span><span class="ss">${dt(x.t)} ${tm(x.t)}・${esc(s?.variant||'')}</span></span>${x.score>=PASS?'<span class="qb good">合格</span>':''}${score(x.score)}${ic('chevron-right')}</button>`}).join('')}</div>${n>show.length?`<button class="km1-btn" id="recMore" style="width:100%;margin-top:12px">前の記録も見る（残り ${n-show.length} 回）</button>`:''}`:'<p class="empty">まだ記録がありません。</p>'}
  <div class="lbl"><span>記録を守る</span><span>${bk}</span></div><p class="date" style="margin:12px 0">記録は、この端末のブラウザの中だけにあります。Safari では、しばらく開かないと消えることがあります。ときどき書き出しておくと、消えたときや別の端末でも、読み込んで続けられます。</p>
  <div class="btns"><button class="km1-btn" id="bkOut">記録を書き出す</button><button class="km1-btn" id="bkIn">記録を読み込む</button><input type="file" id="bkF" accept=".json,application/json" hidden></div></div></div></div></div>`}
// 点数の折れ線：最近 20 回。1 本だけなので凡例は置かず、合格ラインに名前を付ける / single-series trend of the last 20 runs
function drawTrend(){const e=$('#trend');if(!e)return;const L=ST.records.slice(-20),W=Math.max(260,e.clientWidth),H=190,l=32,r=16,t=12,b=26,x=i=>l+(W-l-r)*(L.length<2?.5:i/(L.length-1)),y=v=>t+(H-t-b)*(1-v/100),n=L.length-1;
 e.innerHTML=`<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" tabindex="0" role="img" aria-label="最近 ${L.length} 回の点数。最初は ${L[0].score} 点、いちばん新しい回は ${L[n].score} 点。左右の矢印キーで 1 回ずつ見られます">${[0,50,100].map(v=>`<line x1="${l}" x2="${W-r}" y1="${y(v)}" y2="${y(v)}" class="gl"/><text x="${l-8}" y="${y(v)+4}" text-anchor="end">${v}</text>`).join('')}<line x1="${l}" x2="${W-r}" y1="${y(PASS)}" y2="${y(PASS)}" class="pl"/><text x="${l+4}" y="${y(PASS)-6}" class="pt">合格 ${PASS}</text><line class="cu" y1="${t}" y2="${H-b}"/><polyline points="${L.map((q,i)=>`${x(i)},${y(q.score)}`).join(' ')}"/>${L.map((q,i)=>`<circle cx="${x(i)}" cy="${y(q.score)}" r="4"/>`).join('')}<text x="${x(0)}" y="${H-6}">${dt(L[0].t)}</text><text x="${x(n)}" y="${H-6}" text-anchor="end">${dt(L[n].t)}</text></svg>`;
 let cur=n;const sv=e.firstChild,C=[...sv.querySelectorAll('circle')],ln=sv.querySelector('.cu'),at=i=>{cur=Math.max(0,Math.min(n,i));const q=L[cur];C.forEach((c,j)=>c.setAttribute('class',j===cur?'on':''));ln.setAttribute('x1',x(cur));ln.setAttribute('x2',x(cur));$('#trendT').innerHTML=`<b>${q.score} 点</b>　${dt(q.t)}　${esc(scOf(q)?.title||'')}`};at(n);
 const mv=ev=>{const g=sv.getBoundingClientRect();at(Math.round((ev.clientX-g.left-l)/((W-l-r)/n)))};sv.addEventListener('pointermove',mv);sv.addEventListener('pointerdown',mv);sv.addEventListener('keydown',ev=>{const d={ArrowLeft:-1,ArrowRight:1}[ev.key];if(d){ev.preventDefault();at(cur+d)}})}
function recPage(r){const s=scOf(r),who=s?.persona.defaultSpeaker||'お客様',P=r.parts,wk=P&&weakest(P);
 return `<div class="page full"><header class="bar"><button class="iconbtn" id="recBack" aria-label="記録の一覧に戻る">${ic('arrow-left')}</button><h1 class="one">${dt(r.t,1)} ${tm(r.t)} の練習</h1></header><div class="scroll"><div class="two"><div><h2 class="kt" style="margin:0">${esc(s?.title||'')}</h2><p class="date" style="margin:4px 0 0">${esc(s?.variant||'')}</p>
  <div class="lbl"><span>会話</span>${r.log?'<button type="button" class="klink" id="recCopy">会話を写す</button>':''}</div>${r.log?`<div class="log" style="padding:0">${r.log.map(([w,t])=>w===2?`<div class="lr act"><span class="who"></span><div class="say">${esc(t)}</div></div>`:`<div class="lr ${w?'cu':'me'}"><span class="who">${w?esc(who):'あなた'}</span><div class="say">${esc(t)}</div></div>`).join('')}</div>`:'<p class="date" style="margin:12px 0 0">この回の会話は残っていません。</p>'}</div>
  <div><div class="accent"><div class="fig"><b class="num">${r.score}</b> / 100 点</div><b>${verdict(r.score)}</b></div>${P?`<div class="lbl"><span>項目ごとの点</span><span>押すと、その段だけ練習</span></div><ul class="mets">${PK.map(k=>{const [l,m,i]=PARTS[k],v=P[k];return `<li><button type="button" class="mrow" data-part="${k}" data-sid="${r.sid}" aria-label="${l} ${m} 点中 ${v} 点。この段だけ練習する">${ic(i)}<span>${l}</span>${meter(100*v/m,v===m?'g':v<m*.6?'o':'')}<span class="num"><b>${v}</b> / ${m}</span>${ic('chevron-right')}</button></li>`}).join('')}</ul>`:''}</div></div></div>
  <div class="foot"><button class="km1-btn${wk?'':' km1-btn--primary'}" data-start="${r.sid}">同じ場面を最初から</button>${wk?`<button class="km1-btn km1-btn--primary" data-part="${wk}" data-sid="${r.sid}">${PARTS[wk][0]}だけやり直す</button>`:''}</div></div>`}

/* 書き出し・読み込み：ファイルは自分の手元だけ。読み込みは足し合わせで、今の記録は消さない / backup is a local file; import merges, never overwrites */
async function bkOut(){const d=new Date(),nm=`pc-trainer-${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}.json`,f=new File([JSON.stringify({app:'pc-sales-trainer',v:1,at:Date.now(),data:ST})],nm,{type:'application/json'});
 try{if(TOUCH&&navigator.canShare?.({files:[f]}))await navigator.share({files:[f],title:nm});else{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=nm;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4e4)}}catch(e){if(e.name!=='AbortError')toast('書き出せませんでした。もう一度押してください。');return}
 ST.bk=Date.now();save();render();toast(`練習 ${ST.records.length} 回ぶんを書き出しました。`)}
function bkMerge(x){const T=v=>Number.isFinite(+v)?Math.max(0,+v):0,str=(v,n=600)=>String(v??'').slice(0,n),arr=v=>Array.isArray(v)?v.filter(y=>y&&typeof y==='object'):[],n0=ST.records.length,uni=(a,b,key)=>{const m=new Map([...a,...b].map(y=>[key(y),y]));a.forEach(y=>m.set(key(y),y));return[...m.values()].sort((p,q)=>p.t-q.t)},sid=y=>D.scenarios.find(s=>s.id===y.sid),kn=id=>D.knowledge.items.some(k=>k.id===id);
 const rec=arr(x.records).filter(y=>sid(y)&&Number.isFinite(y.score)&&y.t>0).map(y=>{const o={sid:y.sid,base:sid(y).base,score:Math.min(100,Math.round(T(y.score))),t:T(y.t),missed:(Array.isArray(y.missed)?y.missed:[]).filter(i=>NEED[i])};if(y.parts&&PK.every(k=>Number.isFinite(y.parts[k])))o.parts=Object.fromEntries(PK.map(k=>[k,Math.min(PARTS[k][1],T(y.parts[k]))]));if(Array.isArray(y.log))o.log=y.log.filter(Array.isArray).slice(0,400).map(([w,t])=>[[0,1,2].includes(w)?w:1,str(t)]);return o});
 ST.records=uni(ST.records,rec,y=>y.t+y.sid);
 ST.quiz=uni(ST.quiz,arr(x.quiz).map(y=>({qid:str(y.qid,80),ok:!!y.ok,cat:str(y.cat,40),...(kn(y.kid)?{kid:y.kid}:{}),t:T(y.t)})),y=>y.t+y.qid).slice(-3000);
 ST.drills=uni(ST.drills||[],arr(x.drills).filter(y=>sid(y)&&PARTS[y.k]).map(y=>({k:y.k,sid:y.sid,p:Math.min(PARTS[y.k][1],T(y.p)),m:PARTS[y.k][1],t:T(y.t)})),y=>y.t+y.k).slice(-600);
 ST.words=uni(ST.words||[],arr(x.words).map(y=>({text:str(y.text),got:str(y.got),scene:str(y.scene),t:T(y.t)})),y=>y.text).slice(-300);
 ST.days=[...new Set([...(ST.days||[]),...(Array.isArray(x.days)?x.days.map(T):[])])].sort();
 for(const k of Object.keys(x.read||{}))if(kn(k))ST.read[k]=1;for(const [k,v] of Object.entries(x.mastered||{}))if(kn(k)&&!ST.mastered[k])ST.mastered[k]=T(v)||1;
 save();return ST.records.length-n0}
async function bkRead(f){try{const j=JSON.parse(await f.text());if(j?.app!=='pc-sales-trainer'||!j.data||typeof j.data!=='object')throw 0;const n=bkMerge(j.data);render();toast(n?`練習 ${n} 回ぶんを足しました。`:'新しい記録はありませんでした。今の記録はそのままです。')}catch(e){toast('このアプリの記録ファイルではないようです。今の記録はそのままです。')}}

/* ---------- 条件から 3 台 / three picks from the customer's conditions ----------
   仕様はそのまま並べる。お客様の言葉への言い換えは店員の仕事。価格は DB にないので扱わない */
const CH={use:['使い道',[['net','ネット・動画','メモリ 8 GB 以上',{minMem:8}],['work','仕事・大学','16 GB 以上・性能は標準以上',{minMem:16,minTier:2}],['photo','写真の編集','16 GB・1 TB 以上',{minMem:16,minTier:2,minSsd:1000}],['video','動画の編集','32 GB 以上・専用 GPU',{minMem:32,minTier:2,needGpu:true}],['game','3D のゲーム','16 GB 以上・専用 GPU',{minMem:16,minTier:2,needGpu:true}]]],
 carry:['持ち運び',[['day','毎日','1.3 kg まで',{maxWeight:1.3}],['some','ときどき','1.6 kg まで',{maxWeight:1.6}]]],
 size:['画面',[['s','小さめ','14 型まで',{maxSize:14}],['l','大きめ','15 型以上',{minSize:15}],['d','一体型','20 型以上',{minSize:20}]]],
 need:['必要なもの',[['disc','CD・DVD','',{needDisc:true}],['office','Office 付き','',{office:'need'}],['touch','タッチ','',{needTouch:true}],['batt','電池 10 時間以上','',{minBattery:10}],['cp','Copilot+ PC','',{needCopilot:true}],['apps','古い機器・専用ソフト','Arm を避ける',{appsCheck:true}]]]};
const chS=()=>S.ch||(S.ch={use:'work',carry:null,size:null,need:[]});
const chOn=(g,k)=>g==='need'?chS().need.includes(k):chS()[g]===k;
const chRules=(skip)=>Object.assign({},...Object.entries(CH).flatMap(([g,[,O]])=>O.filter(o=>chOn(g,o[0])&&skip!==g+':'+o[0]).map(o=>o[3])));
function chJudge(rules){const st=ST.shop||'all';return allModels().filter(x=>!x.os&&(!x.original||(st!=='all'&&x.original.store===st))).map(m=>judgeReal(m,rules))}
const relOf=m=>(m.released||seasonDate(m)).slice(0,7);
function chPick(){const k=chRules(),A=chJudge(k),G=A.filter(x=>x.fit===2),N=A.filter(x=>x.fit===1),out=[],used=new Set,key=x=>x.m.mk+x.m.series,
  ex=x=>(x.m.memoryGB-(k.minMem||8))/8+((mcpu(x.m.cpu).tier||1)-(k.minTier||1))+(x.m.gpu&&!k.needGpu?3:0)+Math.max(0,(x.m.storageGB||0)-(k.minSsd||512))/512+x.unk*1.5,
  take=(L,why,f)=>{const x=L.filter(x=>!used.has(key(x))).sort(f)[0];if(x&&out.length<3){used.add(key(x));out.push({...x,why})}},nw=(a,b)=>relOf(b.m).localeCompare(relOf(a.m)),big=v=>v??-1;
 // 新しい機種から選び、足りなければ前の年の機種も使う / prefer this year's machines
 const y=String(new Date().getFullYear()),fr=L=>{const n=L.filter(x=>relOf(x.m)>=y);return n.length>=3?n:L},g0=fr(G),g=g0.filter(x=>!x.unk).length>=3?g0.filter(x=>!x.unk):g0;
 take(g,'条件にちょうどよい',(a,b)=>ex(a)-ex(b)||nw(a,b));
 if(chS().carry||chS().size==='s'){take(g.filter(x=>x.m.weightKg),'軽さで選ぶなら',(a,b)=>a.m.weightKg-b.m.weightKg);take(g.filter(x=>x.m.batteryVideoHours),'電池の長さで選ぶなら',(a,b)=>b.m.batteryVideoHours-a.m.batteryVideoHours)}
 take(g,'性能の余裕で選ぶなら',(a,b)=>big(mcpu(b.m.cpu).passmark)-big(mcpu(a.m.cpu).passmark)||nw(a,b));take(g,'新しさで選ぶなら',nw);
 while(out.length<3&&N.some(x=>!used.has(key(x))))take(fr(N).some(x=>!used.has(key(x)))?fr(N):N,'ひとつ惜しい',(a,b)=>ex(a)-ex(b)||nw(a,b));
 return{out,g:G.length,n:N.length}}
function choosePage(){const {out,g,n}=chPick(),stores=[...new Set(allModels().map(m=>m.original?.store).filter(Boolean))],
  grp=Object.entries(CH).map(([gk,[t,O]])=>`<div class="lbl"><span>${t}</span>${gk==='need'?'<span>いくつでも</span>':''}</div><div class="chg" role="group" aria-label="${t}">${O.map(([k,l,s])=>{const on=chOn(gk,k);return `<button type="button" class="act${on?' sel':''}" data-ch="${gk}:${k}" aria-pressed="${on}"><span><b>${l}</b>${s?`<small>${s}</small>`:''}</span></button>`}).join('')}</div>`).join(''),
  loose=g?[]:Object.entries(CH).flatMap(([gk,[,O]])=>O.filter(o=>gk!=='use'&&chOn(gk,o[0])).map(o=>[gk+':'+o[0],o[1],chJudge(chRules(gk+':'+o[0])).filter(x=>x.fit===2).length])).filter(x=>x[2]).sort((a,b)=>b[2]-a[2]).slice(0,2);
 const card=x=>{const m=x.m,ng=x.o.filter(o=>o.st!=='ok');return `<section class="pk"><div class="eyebrow">${x.why}</div><h3>${esc(m.name)}</h3><p class="date">${mline(m)}</p><p class="pks">${[m.cpu,m.memoryGB?m.memoryGB+' GB':'',stx(m),m.display.inch+' 型',m.weightKg?m.weightKg+' kg':'',m.batteryVideoHours?`電池 ${m.batteryVideoHours} 時間`:''].filter(Boolean).map(t=>`<span>${esc(t)}</span>`).join('・')}</p>
   <ul class="pko">${ng.map(o=>`<li class="st-${o.st==='ng'?'warn':'warn'}">${ic('status-warning',1)}<span>${o.st==='ng'?'惜しい点':'要確認'}：${esc(o.l)}　${esc(o.t)}</span></li>`).join('')}${x.o.filter(o=>o.st==='ok').map(o=>`<li class="st-ok">${ic('status-success',1)}<span>${esc(o.l)}　${esc(o.t)}</span></li>`).join('')}</ul><a class="klink" href="#model=${encodeURIComponent(m.id)}">仕様をすべて見る</a></section>`};
 return `<div class="page full"><header class="bar"><a class="iconbtn" href="#models" aria-label="機種の一覧に戻る">${ic('arrow-left')}</a><h1 class="one">条件から 3 台を選ぶ</h1></header><div class="scroll"><div class="chw"><div class="chl">${grp}<label class="rsel" style="margin-top:24px">扱う機種 <select id="chShop"><option value="all">通常モデルだけ</option>${stores.map(s=>`<option${ST.shop===s?' selected':''} value="${esc(s)}">通常モデルと ${esc(s)} のオリジナル</option>`).join('')}</select></label></div>
  <div class="chr" aria-live="polite"><div class="lbl"><span>${g?`条件に合う機種は ${g} 台`:'すべてに合う機種はありません'}</span><span>${n?`惜しい機種 ${n} 台`:''}</span></div>${loose.length?`<div class="btns" style="margin:12px 0">${loose.map(l=>`<button type="button" class="km1-btn" data-ch="${l[0]}">「${l[1]}」を外すと ${l[2]} 台</button>`).join('')}</div>`:''}${out.map(card).join('')||'<p class="empty">条件をゆるめると、候補が出ます。</p>'}<p class="date" style="margin:16px 0 0">Windows の機種から選んでいます。価格と在庫は、値札で確かめてください。</p></div></div></div>
  ${out.length>1?`<div class="foot"><button class="km1-btn km1-btn--primary" id="chCmp">この ${out.length} 台を比べる</button></div>`:''}</div>`}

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

/* ---------- 操作 / events ---------- */
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t||t.closest('#find'))return;const d=t.dataset,stop=()=>e.stopImmediatePropagation();
 // 段だけの練習では、次の段に進まずに結果へ / a single-step run ends instead of moving on
 if(S.view==='play'&&R?.only&&R.stage!=='part'){const k=R.only;if(k==='h'&&t.id==='toCmp'||k==='pr'&&t.id==='toExplain'&&R.pickId||k==='ex'&&t.id==='toConcern'&&R.order.length===2||k==='co'&&d.con){if(d.con)R.concern=R.sc.concern.options.find(o=>o.id===d.con);stop();partEnd();return}}
 if(d.part){stop();partStart(d.part,d.any?null:d.sid||R?.sc.id);return}
 if(S.view==='quiz'&&S.quiz?.cat==='__day'){const z=S.quiz;if(t.id==='qback'){stop();S.quiz=null;S.day=null;location.hash='home';return}if(t.id==='qnext'&&z.i+1>=z.list.length){stop();S.day.ok=z.ok;S.day.st=2;S.quiz=null;S.kchk=null;goDay();return}}
 const I={dayGo:dayStart,dayAp(){start(pick(D.scenarios).id,{drill:true,day:true});window.scrollTo(0,0)},dayEnd(){if(!S.day)S.day={st:4,kid:D.knowledge.items[0].id,n:0,ok:0};S.day.ap=R.appr.end==='open'?apprPts():0;S.day.st=4;ST.days=[...new Set([...(ST.days||[]),dayOf(Date.now())])].slice(-400);save();R=null;goDay()},
  recMore(){S.recN=(S.recN||12)+24;keepScroll(render)},recBack(){location.hash='records'},recCopy(){const r=ST.records.find(x=>x.t===S.rec),x=r.log.map(([w,s])=>`${w===2?'':w?'お客様：':'店員：'}${s}`).join('\n');(navigator.clipboard?navigator.clipboard.writeText(x):Promise.reject()).then(()=>toast('会話を写しました。'),()=>toast('写せませんでした。文字を長押しして選んでください。'))},
  bkOut,bkIn(){$('#bkF').click()},chCmp(){mOpen(chPick().out.map(x=>x.m.id));window.scrollTo(0,0)}}[t.id];
 if(I){stop();I();return}
 if(d.rec){stop();location.hash='records='+d.rec;return}
 if(d.ch){stop();const [g,k]=d.ch.split(':'),c=chS();if(g==='need')c.need=c.need.includes(k)?c.need.filter(x=>x!==k):[...c.need,k];else if(g==='use')c.use=k;else c[g]=c[g]===k?null:k;keepScroll(render);document.querySelector(`.chg [data-ch="${d.ch}"]`)?.focus({preventScroll:true})}},true);
document.addEventListener('change',e=>{if(e.target.id==='bkF'){const f=e.target.files[0];e.target.value='';if(f)bkRead(f)}else if(e.target.id==='chShop'){ST.shop=e.target.value;save();keepScroll(render)}});
addEventListener('resize',()=>{if(S.view==='records')drawTrend()});
