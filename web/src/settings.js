/* ===== 買い場の切り替えと設定（KM1 版） / department menu and settings =====
   買い場は、どの画面でも同じ場所に置く：iPad は左の列のいちばん上、スマホは題名の右。
   設定は全部の買い場で共通（記録だけは買い場ごと）。見た目の設定は、描く前に head で当てている */
let SET={};try{SET=JSON.parse(localStorage.getItem('pstset')||'{}')||{}}catch(e){}
const setSave=(k,v)=>{SET[k]=v;try{localStorage.setItem('pstset',JSON.stringify(SET))}catch(e){}window.look?.(SET)};
const zoomOf=()=>SET.size==='big'?1.125:1;
// 移った先でも同じ画面を開く。練習や問題の途中は、買い場ごとに中身がちがうので入口へ / same screen in the other department
const deptHash=()=>({scenes:'scenes',play:'scenes',learn:'learn',quiz:'quiz',models:'models',choose:'models',records:'records',settings:'settings'}[S.view]||'home');
function openDept(){if($('#dept'))return;const b=$('#deptBtn');if(!b)return;const h=deptHash(),live=canResume(),e=document.createElement('div');e.id='dept';
 e.innerHTML=`<button type="button" class="scrim clear" id="deptX" tabindex="-1" aria-label="買い場の一覧を閉じる"></button><nav class="dmenu" aria-label="買い場"><h2>買い場</h2>${DEPTS.map(([id,l,u,i,s])=>`<a href="${id===DP.id?'':u}#${h}"${id===DP.id?' aria-current="page"':''}>${ic(i,id===DP.id)}<span><b>${l}</b><small>${s}</small></span>${id===DP.id?ic('check'):''}</a>`).join('')}<p>${live?'途中の練習は、この買い場に戻ると続きから始められます。':'練習の記録は、買い場ごとに分けて残ります。'}</p></nav>`;
 document.body.append(e);$('#app').inert=true;b.setAttribute('aria-expanded','true');const m=e.querySelector('.dmenu');
 if(isPhone()){const r=b.getBoundingClientRect(),z=zoomOf();m.style.top=(r.bottom+4)/z+'px'}
 m.querySelector('a').focus({preventScroll:true})}
function shutDept(back){const e=$('#dept');if(!e)return;e.remove();$('#app').inert=false;$('#deptBtn')?.setAttribute('aria-expanded','false');if(back)$('#deptBtn')?.focus({preventScroll:true})}

/* ---------- 設定の画面 / settings ---------- */
const sseg=(k,l,cur,O)=>`<div class="qn" role="group" aria-label="${l}">${O.map(([v,t])=>`<button type="button" class="act${cur===v?' sel':''}" data-set="${k}" data-v="${v}" aria-pressed="${cur===v}">${t}</button>`).join('')}</div>`;
const srow=(t,s,c)=>`<div class="srow"><div><b>${t}</b>${s?`<span>${s}</span>`:''}</div>${c}</div>`;
const recN=()=>[ST.records.length,ST.quiz.length,Object.keys(ST.mastered||{}).length];
function settingsPage(){const [a,q,m]=recN(),none=!a&&!q&&!m&&!(ST.drills||[]).length&&!(ST.words||[]).length,d=new Date(ST.bk||0),upd=D.makers.map(x=>x.updated||'').sort().at(-1),ph=isPhone();
 const body=`<div class="prose">
 <div class="lbl"><span>見た目</span></div>
 ${srow('明るさ','',sseg('theme','明るさ',SET.theme||'auto',[['auto','端末に合わせる'],['light','明るい'],['dark','暗い']]))}
 ${srow('文字の大きさ','「大きめ」は、画面全体を一回り大きくします。',sseg('size','文字の大きさ',SET.size||'std',[['std','標準'],['big','大きめ']]))}
 <div class="lbl"><span>練習</span></div>
 ${srow('ヒントのボタン','「出さない」にすると、本番に近い形で練習できます。',sseg('hint','ヒントのボタン',SET.hint||'on',[['on','出す'],['off','出さない']]))}
 ${srow('クイズの問題数','1 回に出る数です。',sseg('qn','クイズの問題数',String(QN()),[['5','5 問'],['10','10 問'],['20','20 問']]))}
 ${vSettings()}
 <div class="lbl"><span>${DEPTS.find(x=>x[0]===DP.id)[1]} の記録</span><span>買い場ごと・この端末だけ</span></div>
 ${srow('残っている記録',`練習 ${a} 回・クイズ ${q} 問・習得した知識 ${m} 枚`,'<a class="km1-btn" href="#records">記録と伸び</a>')}
 ${srow('書き出し・読み込み',`${ST.bk?`最後に書き出した日：${d.getFullYear()}/${d.getMonth()+1}/${d.getDate()}`:'まだ書き出していません'}。Safari では、しばらく開かないと記録が消えることがあります。読み込みは足し合わせで、今の記録は消えません。`,'<div class="btns"><button type="button" class="km1-btn" id="bkOut">書き出す</button><button type="button" class="km1-btn" id="bkIn">読み込む</button><input type="file" id="bkF" accept=".json,application/json" hidden></div>')}
 ${S.wipe?`<div class="srow wipe" role="group" aria-label="記録を消す確認"><div><b>${DEPTS.find(x=>x[0]===DP.id)[1]} の記録をすべて消しますか</b><span>練習 ${a} 回・クイズ ${q} 問・習得した知識 ${m} 枚と、伝わらなかった言葉が消えます。元には戻せません。ほかの買い場の記録と、設定は残ります。</span></div><div class="btns"><button type="button" class="km1-btn" id="wipeNo">消さずに戻る</button><button type="button" class="km1-btn danger" id="wipeYes">すべて消す</button></div></div>`:srow('記録を消す',none?'消す記録はありません。':'端末をほかの人に渡すときなどに使います。',none?'':'<button type="button" class="km1-btn" id="wipe">記録を消す</button>')}
 <div class="lbl"><span>このアプリ</span></div>
 ${srow('機種データ',`${allModels().length} 台${upd?`・${upd.replaceAll('-','/')} 時点`:''}。価格は入っていません。`,'')}
 ${srow('版',`<span class="num">${VER}</span>`,'<button type="button" class="km1-btn" id="verNow">新しい版を確かめる</button>')}
 ${TOUCH?'':srow('キーボード','<kbd>/</kbd> まとめて探す　<kbd>Ctrl</kbd>＋<kbd>Z</kbd> 元に戻す　<kbd>Enter</kbd> 話す・答える','')}
 ${DP.km2?srow('KM2 版','画面の組み方がちがう見比べ用です。記録は同じものを使います。',`<a class="km1-btn" href="${DP.km2}#home">KM2 版を開く</a>`):''}
 <p class="note" style="margin:24px 0 0">${DP.title}　designed by KM1</p></div>`;
 return ph?`<div class="page full"><header class="bar"><a class="iconbtn" href="#home" aria-label="ホームに戻る">${ic('arrow-left')}</a><h1 class="one">設定</h1></header><div class="scroll">${body}</div></div>`:`<div class="page"><div class="scroll">${ttl('設定')}${body}</div></div>`}
function wipe(){const {shop,qn}=ST;for(const k in ST)delete ST[k];Object.assign(ST,{records:[],read:{},quiz:[],mastered:{}},shop&&{shop},qn&&{qn});save();for(const k in HI)delete HI[k];R=null;try{localStorage.removeItem(LIVE)}catch(e){}S.quiz=S.day=S.rec=S.kchk=null;S.wipe=false}
async function verNow(){try{const {v}=await fetch('version.json?t='+Date.now(),{cache:'no-store'}).then(r=>r.json());if(v&&v!==VER)upd(v);else toast('いちばん新しい版です。')}catch(e){toast('確かめられませんでした。通信できる所で、もう一度押してください。')}}

document.addEventListener('click',e=>{const t=e.target.closest('button,a');if(!t)return;const d=t.dataset;
 if(t.id==='deptBtn')return openDept();if(t.id==='deptX')return shutDept(true);
 if(t.closest('#dept')){if(t.hasAttribute('aria-current'))e.preventDefault();return shutDept(t.hasAttribute('aria-current'))}
 if(d.set){if(d.set==='qn'){ST.qn=+d.v;save();setSave('qn',+d.v)}else setSave(d.set,d.v);keepScroll(render);$(`[data-set="${d.set}"][data-v="${d.v}"]`)?.focus({preventScroll:true});return}
 if(t.id==='wipe'){S.wipe=true;keepScroll(render);$('.wipe')?.scrollIntoView({block:'nearest'});$('#wipeNo')?.focus({preventScroll:true})}
 else if(t.id==='wipeNo'){S.wipe=false;keepScroll(render);$('#wipe')?.focus({preventScroll:true})}
 else if(t.id==='wipeYes'){wipe();keepScroll(render);toast('記録を消しました。')}
 else if(t.id==='verNow')verNow()});
document.addEventListener('keydown',e=>{if(!$('#dept'))return;if(e.key==='Escape'){e.preventDefault();shutDept(true)}
 else if(/^(Tab|ArrowDown|ArrowUp)$/.test(e.key)){const L=[...document.querySelectorAll('#dept a')],i=L.indexOf(document.activeElement),n=e.key==='ArrowUp'||(e.key==='Tab'&&e.shiftKey)?-1:1;e.preventDefault();L[(i+n+L.length)%L.length].focus()}});
addEventListener('resize',()=>shutDept());
