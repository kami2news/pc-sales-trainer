/* ===== 機種：探す（一覧）→ 比べる（2〜6 台の表） =====
   主役:        一覧は条件に合う機種、比べる画面は各機種の「よい点」
   次の一歩:     「3 台を比べる」
   画面の型:     絞る → 比べる → お客様に見せる（KM1 patterns.md「絞り込みと比較」）
   まとまり:     使い方・条件・一覧 / 基本の性能・画面・持ち運び・つなぐ・使い勝手・買うとき
   使う部品:     FilterPanel・CompareTray・CompareTable の決まり、km1-chip・km1-btn・km1-input */
// 型番の検索は、ハイフン・空白・スラッシュ・+ のあるなしを気にしない / model codes match with or without hyphens, spaces and slashes
const codeKey=s=>s.normalize('NFKC').toLowerCase().replace(/[-\s\/+]/g,''),mcodes=x=>x._k||(x._k=codeKey([x.name,x.partNumber||'',...(x.codes||[])].join('|'))),mnotes=x=>x._n||(x._n=codeKey((x.notes||[]).join('|')));
// refOnly は量販店で売っていない元モデル。一覧・検索・練習には出さず、店オリジナルとの比較にだけ使う / base models not sold in stores, kept for comparison only
let AEV=null;const everyModel=()=>AEV||(AEV=D.makers.flatMap(m=>m.models.map(x=>({...x,maker:m.maker,mk:m.makerName.split('（')[0]}))));
let AMC=null;const allModels=()=>AMC||(AMC=everyModel().filter(x=>!x.refOnly));
let MIX=null;const mById=id=>(MIX||(MIX=new Map(everyModel().map(x=>[x.id,x])))).get(id);
let KIX=null;const mKids=id=>{if(!KIX){KIX=new Map();for(const x of allModels()){const b=x.original?.baseId;if(b)KIX.set(b,[...(KIX.get(b)||[]),x])}}return KIX.get(id)||[]};
const gb=v=>v==null?'未確認':v>=1024?v/1024+' TB':v+' GB';
/* ---------- 条件 / filters ---------- */
const MCMAX=6,PAGE=40;
const lt=(g,n)=>x=>g(x)!=null&&g(x)<n,ge=(g,n)=>x=>g(x)!=null&&g(x)>=n;
const mfNow=()=>S.mf||(S.mf={});
const mfOn=(k,v)=>(mfNow()[k]||[]).includes(v);
const grpOk=(g,x,sel)=>{const O=g.o.filter(o=>sel.includes(o[0]));return !O.length||(g.m==='and'?O.every(o=>o[2](x)):O.some(o=>o[2](x)))};
// 全角・半角、大文字・小文字、カタカナ・ひらがなのちがいを気にしない / fold width, case and kana
const mfold=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96)),mtx=x=>x._t||(x._t=mfold(mText(x)));
// 「14型 16GB」「Core Ultra 5」のような仕様の言葉は、買い場ごとの DP.qx が値で当てる。残りの言葉は名前か型番で当てる / spec words match values (DP.qx); the rest match names or codes
function mSearch(L){const q=(S.mq||'').trim();if(!q)return L;const c=codeKey(q),isC=c=>/^(?=.*\d)[a-z0-9]{3,}$/.test(c);
 const {P,rest}=DP.qx?DP.qx(mfold(q)):{P:[],rest:mfold(q)},ws=rest.split(/\s+/).filter(Boolean).map(w=>{const k=codeKey(w),re=/^[a-z0-9]{1,2}$/.test(w)&&new RegExp(`(?<![a-z0-9])${w}(?![a-z0-9])`);return x=>(re?re.test(mtx(x)):mtx(x).includes(w))||(isC(k)&&mcodes(x).includes(k))});
 // 値札の型番をそのまま打ったときは、その 1 台だけを出す。続きのある別の型番（末尾が店の文字など）は出さない / an exact shelf code returns just that machine
 const exact=isC(c)&&c.length>5?L.filter(x=>[x.partNumber,...(x.codes||[])].some(k=>k&&codeKey(k)===c)):[];if(exact.length)return exact;
 // 空白やハイフン入りの型番は、つなげた形でも当てる。メモの中の型番は、ほかに見つからないときだけ使う / joined codes match too; codes inside notes are a fallback
 const R=L.filter(x=>P.every(f=>f(x))&&ws.every(f=>f(x))||(!P.length&&isC(c)&&mcodes(x).includes(c)));return R.length||!isC(c)||c.length<5?R:L.filter(x=>mnotes(x).includes(c))}
function mFilter(skip){const f=mfNow();return mSearch(allModels()).filter(x=>FG().every(g=>g.k===skip||!f[g.k]?.length||grpOk(g,x,f[g.k])))}
const mCount=()=>Object.values(mfNow()).reduce((a,v)=>a+v.length,0);
const useOn=u=>{const f=mfNow(),K=Object.keys(f).filter(k=>f[k].length);return K.length===Object.keys(u[3]).length&&K.every(k=>u[3][k]&&u[3][k].join()===f[k].join())};

/* ---------- 並べ替え / sorting ---------- */
function mSorted(L){const [k,d]=S.msort2||['new',-1],g=MS[k][1];return L.map(x=>[g(x),x]).sort((a,b)=>a[0]==null?b[0]==null?0:1:b[0]==null?-1:(a[0]<b[0]?-1:a[0]>b[0]?1:0)*d).map(a=>a[1])}

/* ---------- 比べる項目 / comparison rows ---------- */
const CSEC=[...new Set(CR.map(r=>r.s))];
let MROWS_ALL=CR.map(r=>r.k);
function mrowsSel(){if(!S.mrows){let v=null;try{v=JSON.parse(localStorage.getItem(DP.pre+'mrows')||'null')}catch(e){}S.mrows=Array.isArray(v)&&v.length?v.filter(k=>MROWS_ALL.includes(k)):[...CRB]}return new Set(S.mrows)}
function mrowsSave(){try{localStorage.setItem(DP.pre+'mrows',JSON.stringify(S.mrows))}catch(e){}}
// 店オリジナルで値が分からないときは、元モデルの値を「元モデルの値」と断って見せる / fall back to the base model's value, and say so
const NOINH=new Set(['weight','batt','color','warr','season','office','cpu','mem','ssd','biometrics']);
function cell(r,x){if(r.f&&!r.f(x))return{t:'—',n:'',v:null,off:1};const t=r.t(x);if(t!=null&&t!=='')return{t,n:r.n?.(x)||'',v:r.v?r.v(x):null};const o=x.original,b=o?.baseExact&&!NOINH.has(r.k)&&mById(o.baseId),u=b&&r.t(b);return u!=null&&u!==false&&u!==''?{t:u,n:'元モデルの値',v:null,inh:1}:{t:null,n:'',v:null}}

const SHORT={'ヨドバシカメラ':'ヨドバシ','ビックカメラ':'ビック','ヤマダデンキ':'ヤマダ','ケーズデンキ':'ケーズ'},shop=s=>SHORT[s]||s;
/* ---------- 部品 / pieces ---------- */
const cbox=(on,l,at)=>`<button type="button" class="mck${on?' on':''}" role="checkbox" aria-checked="${on}" aria-label="${esc(l)}" ${at}>${on?ic('check'):''}</button>`;
function fpanel(n,sheet){const f=mfNow();return `<div class="mfp">${FG().map(g=>{const sel=f[g.k]||[],base=mFilter(g.m==='and'?null:g.k),open=S.mfo?.[g.k]??(!g.c||sel.length>0);
  return `<section class="mfg"><button type="button" class="mfh" data-mfo="${g.k}" aria-expanded="${open}"><span>${g.t}</span>${sel.length?`<span class="mfn">${sel.length} つ選択</span>`:''}${ic(open?'chevron-down':'chevron-right')}</button>${open?`<div role="group" aria-label="${g.t}">${g.o.map(([v,l,p])=>{const on=sel.includes(v),c=base.filter(p).length;if(!c&&!on&&!allModels().some(p))return'';
   return `<button type="button" class="mfo${on?' on':''}" role="${g.m==='one'?'radio':'checkbox'}" aria-checked="${on}" data-mfk="${g.k}" data-v="${esc(v)}" ${!c&&!on?'disabled':''}><span class="mfb${g.m==='one'?' r':''}">${on?(g.m==='one'?'<i></i>':ic('check')):''}</span><span class="mfl">${esc(l)}</span><span class="mfc">${c}</span></button>`}).join('')}</div>`:''}</section>`}).join('')}</div>`}
function specList(x,bare){const G=CSEC.map(s=>[s,CR.filter(r=>r.s===s).map(r=>[r,cell(r,x)]).filter(a=>a[1].t!=null&&!a[1].off)]).filter(g=>g[1].length),un=CR.filter(r=>cell(r,x).t==null).map(r=>r.l),o=x.original,b=o&&mById(o.baseId),K=mKids(x.id);
 return `<div class="mdt"><div class="mdg">${G.map(([s,R])=>`<section><h3>${s}</h3><dl>${R.map(([r,c])=>`<div><dt>${r.l}</dt><dd>${esc(c.t)}${c.n?`<span class="note">${esc(c.n)}</span>`:''}</dd></div>`).join('')}</dl></section>`).join('')}</div>
 ${o?`<p class="mdo"><b>${esc(o.label)}</b>　${esc(o.diff||'店の説明では違いを確認できていない')}<span class="note">元モデル：${esc(b?.name||o.baseModel||'')}（根拠：${esc(o.baseWhy||'')}）</span></p>`:''}
 ${x.notes.length?`<ul class="mnotes">${x.notes.map(n=>`<li>${esc(n)}</li>`).join('')}</ul>`:''}
 <p class="note">型番 ${esc([x.partNumber,...(x.codes||[])].join('、'))}　出典 ${x.sources.map((u,i)=>`<a class="srcl" href="${esc(u)}" target="_blank" rel="noopener">${i+1}</a>`).join('')}${un.length?`<br>未確認：${un.join('・')}`:''}</p>
 ${bare?'':`<div class="mda">${o&&b?`<button type="button" class="km1-btn" data-mpair="${x.id}">${ic('link')}元モデルと比べる</button>`:''}${K.length?`<button type="button" class="km1-btn" data-mpair="${x.id}">${ic('store')}店オリジナル ${K.length} 機種と比べる</button>`:''}</div>`}</div>`}
const tray=()=>S.msel.length?`<div class="mtr" role="region" aria-label="比べる機種"><div class="mtri">${S.msel.map(id=>{const x=mById(id);return x?`<span class="mtrc"><span>${esc(x.name)}</span><button type="button" data-msel="${id}" aria-label="${esc(x.name)} を外す">${ic('dismiss')}</button></span>`:''}).join('')}</div><div class="mtra">${S.msel.length<2?'<span class="note">あと 1 台選ぶ</span>':''}<button type="button" class="km1-btn km1-btn--subtle" id="mclear">すべて外す</button><button type="button" class="km1-btn km1-btn--primary" id="mgo" ${S.msel.length<2?'aria-disabled="true"':''}>${S.msel.length} 台を比べる</button></div></div>`:'';

/* ---------- 詳細 / detail ----------
   iPad は一覧を残したまま右に、スマホは専用の画面に開く。#model=機種 で直接開ける / list-detail on iPad, its own page on phones */
const ogt=x=>x.original?`<i class="og">${esc(shop(x.original.store))}${x.original.confirmed===false?' 専用型番':' オリジナル'}</i>`:'';
const mline=x=>`${ogt(x)}${esc(x.mk)}${mWhen(x)?'・'+esc(mWhen(x)):''}${x.name.includes(x.partNumber)?'':`・${esc(x.partNumber)}`}`;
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
const mShowRow=()=>{const l=$('.klist'),r=$('.klist .mcl .sel0');if(l&&r)l.scrollTop+=(r.getBoundingClientRect().top-l.getBoundingClientRect().top)/zoomOf()-l.clientHeight/3};

/* ---------- 一覧 / list ---------- */
function mlist(){const f=mfNow(),L=mSorted(mFilter()),narrow=isPhone(),cur=S.mdet&&mById(S.mdet),pane=!!cur&&!narrow,wide=!pane&&matchMedia('(min-width:1100px)').matches,n=Math.max(S.mshowN||PAGE,pane?Math.ceil((L.indexOf(cur)+1)/PAGE)*PAGE:0),[sk,sd]=S.msort2||['new',-1],N=mCount();
 if(cur&&narrow)return mdetail(cur);
 const act=FG().flatMap(g=>(f[g.k]||[]).map(v=>[g,g.o.find(o=>o[0]===v)])).filter(a=>a[1]);
 // 未確認で外れた台数を断る / say how many were left out because the value is unknown
 const unk=FG().filter(g=>g.u&&f[g.k]?.length).map(g=>{const c=mFilter(g.k).filter(x=>g.u(x)==null&&DP.unk(x)).length;return c?`${g.un}が未確認の ${c} 台`:''}).filter(Boolean);
 const nts=FG().filter(g=>g.nt&&f[g.k]?.length).map(g=>g.nt(L)).filter(Boolean);
 const th=(k,c='')=>`<th scope="col" class="${c}" ${sk===k?`aria-sort="${sd>0?'ascending':'descending'}"`:''}><button type="button" data-msrt="${k}">${MS[k][0]}${sk===k?ic(sd>0?'sort-up':'sort-down'):''}</button></th>`;
 S.mshownNow=n; // いま実際に出ている台数。「さらに表示」はここから足す / the next page starts from what is on screen
 const A=L.slice(0,n),na='<span class="na">—</span>';
 const nm=(x,ln=1)=>`<button type="button" class="mln" data-mdet="${x.id}" ${S.mdet===x.id?'aria-current="true"':''}><b>${esc(x.name)}</b>${ln?`<span class="mlk">${mline(x)}</span>`:''}</button>`;
 // 詳細を開いている間の細い一覧 / the narrow list beside an open detail
 const thin=x=>`<li class="${S.msel.includes(x.id)?'sel':''}${S.mdet===x.id?' sel0':''}">${cbox(S.msel.includes(x.id),x.name+' を比べる',`data-msel="${x.id}"`)}<button type="button" class="mln" data-mdet="${x.id}" ${S.mdet===x.id?'aria-current="true"':''}><b>${esc(x.name)}</b><span class="mcs">${mThin(x).filter(Boolean).map(t=>`<span>${esc(t)}</span>`).join('・')}</span><span class="mlk">${mline(x)}</span></button></li>`;
 const list=!L.length?mEmpty():pane?`<ul class="mcl thin" role="list">${A.map(thin).join('')}</ul>`:narrow?`<ul class="mcl" role="list">${A.map(x=>`<li class="${S.msel.includes(x.id)?'sel':''}">${cbox(S.msel.includes(x.id),x.name+' を比べる',`data-msel="${x.id}"`)}<div class="mcb">${nm(x)}${mNarrow(x)}<p class="mft">${ftxt(x)}</p></div></li>`).join('')}</ul>`
  :`<table class="mlt"><thead><tr><th class="c0"><span class="vh">比べる</span></th>${th('name')}${MCOLS.map(c=>th(c[0],c[1])).join('')}</tr></thead><tbody>${A.map(x=>{const on=S.msel.includes(x.id);return `<tr class="${on?'sel':''}"><td class="c0">${cbox(on,x.name+' を比べる',`data-msel="${x.id}"`)}</td><td class="nm">${nm(x,0)}</td>${MCOLS.map(c=>c[2](x,na,sk)).join('')}</tr><tr class="ft${on?' sel':''}"><td></td><td colspan="${MCOLS.length+1}"><span class="mlk">${mline(x)}</span>${ftxt(x)}</td></tr>`}).join('')}</tbody></table>`;
 const head=`<div class="mres"><h2 aria-live="polite"><b>${L.length}</b> 台</h2>${act.map(([g,o])=>`<button type="button" class="km1-chip km1-chip--selected" data-mfk="${g.k}" data-v="${esc(o[0])}" aria-label="${esc(o[1])} を外す">${esc(o[1])}${ic('dismiss')}</button>`).join('')}${N?`<button type="button" class="km1-btn km1-btn--subtle" id="mfclr">条件をすべて外す</button>`:''}<span class="mrs">${!wide?`<button type="button" class="km1-btn" id="mfopen">${ic('filter')}条件${N?`（${N}）`:''}</button>`:''}<select class="km1-input" id="msort2" aria-label="並べ順">${Object.entries(MS).map(([k,a])=>`<option value="${k}"${sk===k?' selected':''}>${sk===k&&sd!==a[2]?a[3]+'の逆':a[3]}</option>`).join('')}</select></span></div>${unk.length?`<p class="note" style="margin:0 0 8px">${unk.join('、')}は出していません。</p>`:''}${nts.map(t=>`<p class="note" style="margin:0 0 8px">${t}</p>`).join('')}`;
 const sheet=!wide&&S.mfopen?`<button type="button" class="scrim" id="mfscrim" tabindex="-1" aria-label="条件を閉じる"></button><div class="msheet" role="dialog" aria-modal="true" aria-label="条件で絞る"><header class="bar"><h1 class="one">条件で絞る</h1><button type="button" class="iconbtn" id="mfclose" aria-label="閉じる">${ic('dismiss')}</button></header><div class="msb">${fpanel(L.length,1)}</div><footer class="foot"><button type="button" class="km1-btn" id="mfclr">すべて外す</button><button type="button" class="km1-btn km1-btn--primary" id="mfapply">${L.length?`${L.length} 台を表示`:'当てはまる機種がない'}</button></footer></div>`:'';
 const more=L.length>n?`<button type="button" class="km1-btn mmore" id="mmore">さらに ${Math.min(PAGE,L.length-n)} 台を表示（残り ${L.length-n} 台）</button>`:'';
 const box=`<div class="search">${ic('search')}<input id="mq" type="search" value="${esc(S.mq||'')}" aria-label="機種を探す" placeholder="${DP.ph}" enterkeyhint="search" autocomplete="off" autocapitalize="off"></div>`;
 if(pane)return `<div class="page mpg${S.msel.length?' hastr':''}"><div class="kgrid mgrid"><div class="klist">${ttl('機種')}${box}<div class="mmain">${head}${list}${more}</div></div><div class="kdet">${mdetail(cur)}</div></div>${tray()}${sheet}</div>`;
 return `<div class="page mpg${S.msel.length?' hastr':''}"><div class="scroll"><div class="mtop">${ttl('機種','',0)}${box}</div>
 <div class="muse" role="group" aria-label="使い方から選ぶ">${PLUS?'<a class="mu ch" href="#choose"><b>条件から 3 台を選ぶ</b><span>'+DP.chs+'</span></a>':''}${USES.map(u=>{const on=useOn(u);return `<button type="button" class="mu${on?' on':''}" data-muse="${u[0]}" aria-pressed="${on}"><b>${u[1]}</b><span>${u[2]}</span></button>`}).join('')}</div>
 <div class="mwrap">${!wide?'':`<aside class="mside" aria-label="条件">${fpanel(L.length)}</aside>`}<div class="mmain">${head}${list}${more}</div></div></div>${tray()}${sheet}</div>`}
function mEmpty(){const f=mfNow(),T=FG().filter(g=>f[g.k]?.length).map(g=>[g,mFilter(g.k).length]).filter(a=>a[1]).sort((a,b)=>b[1]-a[1]).slice(0,3);
 return `<div class="mem0"><b>条件に合う機種はありません</b>${T.map(([g,c])=>`<button type="button" class="km1-btn" data-mfx="${g.k}">「${g.t}」を外すと ${c} 台</button>`).join('')}${S.mq?`<button type="button" class="km1-btn" id="mqclr">「${esc(S.mq)}」の検索を消す</button>`:''}</div>`}

/* ---------- 比べる / compare ---------- */
function mcompare(){const L=S.msel.map(mById).filter(Boolean),show=!!S.mshow,staff=!!S.mstaff&&!show,narrow=isPhone(),diff=S.mdiff!==false&&L.length>1,pick=mrowsSel();
 const na=`<span class="na">${staff?'未確認':'—'}</span>`,opt=x=>new Set([...(x.original?.points||[]),...autoDiff(x).map(d=>d[0])]);const OP=new Map(L.map(x=>[x.id,opt(x)])),OK={mem:'mem',ssd:'ssd',warr:'warr',batt:'batt',bio:'bio',cam:'cam',surface:'surface',color:'color',os:'os',touch:'touch',cpu:'cpu',odd:'odd'};
 let unknown=[];const allSame=[];const sameTd=S0=>`<td colspan="${L.length}">${S0.map(([l,t])=>`<span><b>${l}</b> ${esc(t)}</span>`).join('')}</td>`;
 const sec=CSEC.map(s=>{const same=[];const rows=CR.filter(r=>r.s===s&&pick.has(r.k)&&(!r.f||L.some(r.f))).map(r=>{const C=L.map(x=>cell(r,x));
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
 <tbody class="csum"><tr><th scope="row">主な仕様</th>${L.map(x=>`<td class="ckey">${mKeyCell(x)}</td>`).join('')}</tr><tr><th scope="row">よい点</th>${M.map(a=>`<td>${li(a,'status-success','ok','ほかとの差は小さい')}</td>`).join('')}</tr>${K.some(a=>a.length)?`<tr><th scope="row">確かめる点</th>${K.map(a=>`<td>${li(a,'status-warning','wa','とくになし')}</td>`).join('')}</tr>`:''}${orig}</tbody>${sec}${sr}</table></div>
 <p class="note cft">棒は、並べた中の最大を 100 % にした長さです。「+」「−」は、いちばんの機種との差です。${DP.cft}</p>${show?'':`<button type="button" class="km1-btn" id="mback2">${ic('add')}一覧から機種を足す</button>`}`:'<p class="empty">比べる機種がありません。</p>'}</div></div>`}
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
 if(d.mrp){const was=[...mrowsSel()].sort().join();S.mrows=d.mrp==='all'?[...MROWS_ALL]:[...CRB];if([...mrowsSel()].sort().join()===was)toast(d.mrp==='all'?'もう、すべての項目を出しています。':'もう、おすすめの項目になっています。');mrowsSave();keepSide(render);return 1}
 const I={mdx(){mDet(null)},mgo(){if(S.msel.length<2)toast('比べるには、あと 1 台選んでください。');else mOpen(S.msel)},mclear(){S.msel=[];keepSide(render)},mfclr(){S.mf={};S.mshowN=0;render()},mqclr(){S.mq='';render()},mfopen(){S.mfopen=true;render();$('#mfclose')?.focus()},mfclose(){S.mfopen=false;render();$('#mfopen')?.focus()},mfscrim(){S.mfopen=false;render()},mfapply(){S.mfopen=false;render();window.scrollTo(0,0)},
  mmore(){S.mshowN=(S.mshownNow||PAGE)+PAGE;keepSide(render)},mback(){location.hash='models'},mback2(){location.hash='models'},mstaff(){S.mstaff=!S.mstaff;keepSide(render)},mshowOn(){S.mshow=true;S.mrowsOpen=false;render();window.scrollTo(0,0)},mshowOff(){S.mshow=false;render()},mdiff(){if(S.msel.length<2){toast('違いを見るには、2 台以上を並べてください。');return}S.mdiff=S.mdiff===false;keepSide(render);refocus('#mdiff')},mrowsBtn(){S.mrowsOpen=!S.mrowsOpen;render();refocus('#mrowsBtn')},mrowsClose(){S.mrowsOpen=false;render();refocus('#mrowsBtn')}};
 if(I[t.id]){I[t.id]();return 1}
 return 0}
document.addEventListener('keydown',e=>{if(e.key!=='Escape'||S.view!=='models')return;if(S.mfopen){S.mfopen=false;render()}else if(S.mrowsOpen){S.mrowsOpen=false;render()}else if(S.mshow){S.mshow=false;render()}else if(S.mdet&&S.mv==='list'&&!document.querySelector('#find'))mDet(null)});
