/* ===== 元に戻す / undo =====
   いま見ている画面（会話・機種）の操作だけを戻す。画面の移動は戻さない（それは端末の「戻る」）。
   クイズと確認問題の答えは成績に残るので、戻せるようにしない / answers count toward the score, so they are not undoable */
const HI={};
const undoTop=()=>S.view==='play'&&/^(result|review|real|part)$/.test(R?.stage)?null:HI[S.view]?.at(-1)||null;
const undoShown=()=>!!undoTop()||(S.view==='play'?!!R&&/^(approach|hear|compare|explain|concern|close)$/.test(R.stage)&&!R.appr?.end&&!R.close?.end:S.view==='models');
const cpR=()=>{if(!R)return null;const o={};for(const k in R)o[k]=/^(sc|pending|back|real)$/.test(k)?R[k]:copyV(R[k]);if(R.appr)o.appr={...R.appr,said:[...R.appr.said]};if(R.close)o.close={...R.close,tries:[...R.close.tries]};return o};
const cpS=()=>JSON.parse(JSON.stringify({mf:S.mf,msel:S.msel,mq:S.mq,msort2:S.msort2||null}));
function undoPush(l,o={}){const H=HI[S.view]||(HI[S.view]=[]);H.push({l,t:Date.now(),hash:location.hash,R:S.view==='play'?cpR():null,S:S.view==='models'?cpS():null,...o});if(H.length>60)H.shift()}
function undo(){const e=undoTop()&&HI[S.view].pop();if(!e){toast('この画面に、元に戻せる操作はありません。');return}
 if(e.S){Object.assign(S,e.S);if(!e.S.msort2)delete S.msort2;S.mshowN=0}
 if(e.R){R=e.R;const W=(ST.words||[]).filter(w=>w.t<e.t);if(W.length!==(ST.words||[]).length){ST.words=W;save()}}
 if(e.w){ST.words=e.w;save()}
 const de=$('#in')&&document.activeElement===$('#in');
 if(e.hash!==location.hash&&!(e.S&&/^#model/.test(e.hash)&&/^#model/.test(location.hash))){history.replaceState(null,'',e.hash);go()}else keepSide(render);
 // 言葉を戻したときは、入力欄に書き直せる形で返す / give the words back for editing
 const f=$('#in');if(f&&e.say){f.value=e.say;grow(f);if(de||!TOUCH)f.focus({preventScroll:true})}
 toast(`「${e.l}」を元に戻しました。`)}
const undoLabel=(t,d)=>{const nm=id=>mById(id)?.name||'';
 if(S.view==='models'){
  if(d.mfk){const o=FG().find(g=>g.k===d.mfk)?.o.find(o=>o[0]===d.v);return `${o?.[1]} で絞る`+(mfOn(d.mfk,d.v)?'のをやめる':'')}
  if(d.mfx)return '条件を外す';if(d.muse)return USES.find(u=>u[0]===d.muse)[1]+' で絞る';
  if(d.msel)return `${nm(d.msel)} を${S.msel.includes(d.msel)?'外す':'選ぶ'}`;if(d.mleft)return '並びを替える';if(d.madd)return '機種を足す';if(d.msrt)return '並べ替える';
  return{mclear:'すべて外す',mfclr:'条件をすべて外す',mqclr:'検索を消す'}[t.id]}
 if(S.view==='play'&&R){if(d.short)return R.short.includes(d.short)?'候補から外す':R.short.length<SHMAX?'候補に入れる':'';if(d.pickc)return R.pickId===d.pickc?'':'本命を選ぶ';if(d.tp)return '話す順を選ぶ';if(d.con)return '答えを選ぶ';if(d.act)return ACTL[d.act];if(d.fix)return '意味を選び直す';
  if(t.id==='toExplain')return R.pickId?'説明に進む':'';if(t.id==='toConcern')return R.pending||R.order.length<2?'':'この順で話す';
  return{toCmp:'提案に進む',sfClr:'絞り込みを外す',shGo:R.short.length<2?'':'比べる',shBack:'選び直す',apWatch:'少し離れて様子を見る'}[t.id]}
 if(t.id==='wclear')return '一覧を空にする'};
let undoSay=null;
document.addEventListener('click',e=>{const t=e.target.closest('button');undoSay=null;if(!t||t.disabled||t.closest('#find'))return;const d=t.dataset,l=undoLabel(t,d);
 if(l){undoPush(l,t.id==='wclear'?{w:[...(ST.words||[])],R:null}:{});
  // 一度に多くが消える操作は、下のお知らせからも戻せる / bigger changes also offer undo in the toast
  undoSay={mclear:'選んだ機種をすべて外しました。',mfclr:'条件をすべて外しました。',wclear:'一覧を空にしました。'}[t.id]||(d.msel&&S.mv==='cmp'&&S.msel.length>1?`${mById(d.msel).name} を外しました。`:null)}
 // 新しい練習を始めたとき・点が決まったときは、前の会話には戻さない / a new or finished session clears the history
 if(d.start||/^(toResult|apDrill|apNext|apAgain|toDrill|cNext|anyone)$/.test(t.id))HI.play=[]},true);
document.addEventListener('submit',()=>{const v=$('#in')?.value.trim();if(v&&S.view==='play')undoPush(`「${v.slice(0,12)}${v.length>12?'…':''}」と話す`,{say:v})},true);
document.addEventListener('change',e=>{if(e.target.id==='msort2')undoPush('並べ替える');if(e.target.dataset?.sf)undoPush('仕様で絞る')},true);
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;if(undoSay){toast(undoSay,true);undoSay=null}
 if(t.id==='undoBtn'||t.id==='undoT'){undo();if(t.id==='undoBtn')$('#undoBtn')?.focus({preventScroll:true})}if(t.id==='findBtn')openFind()});

/* ===== まとめて探す / one search for everything =====
   機種・知識・場面を 1 か所で。型番、カタカナとひらがなの違い、全角・半角は気にしない */
const skey=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
let FD=null,fq='';
let FR=[];try{FR=JSON.parse(localStorage.getItem(DP.pre+'found')||'[]')}catch(e){}
const frow=(at,t,s,r='')=>`<button type="button" class="rowi" ${at}><span class="tx"><span class="tt">${esc(t)}</span><span class="ss">${s}</span></span>${r}${ic('chevron-right')}</button>`;
const F={m:x=>frow(`data-fm="${x.id}"`,x.name,`${ogt(x)}${mOne(x)}`),
 k:k=>frow(`data-kcard="${k.id}" data-fr="k:${k.id}"`,k.title,esc(k.summary)),
 s:s=>frow(`data-base="${s.base}" data-fr="s:${s.id}"`,s.title,`${esc(s.variant)}・${DIFF[s.difficulty]}`)};
const fget=r=>{const [k,i]=r.split(':'),x=k==='m'?mById(i):(k==='k'?D.knowledge.items:D.scenarios).find(y=>y.id===i);return x?F[k](x):''};
function findHtml(){const q=fq.trim(),sec=(t,n,L,f,more='')=>n?`<div class="lbl"><span>${t}</span><span>${n} 件</span></div><div class="rows">${L.map(f).join('')}${more}</div>`:'';
 if(!q)return FR.length?`<div class="lbl"><span>前に探したもの</span></div><div class="rows">${FR.map(fget).join('')}</div>`:`<p class="date" style="margin:16px 0 0">${DP.eg}</p>`;
 if(!FD)FD={k:D.knowledge.items.map(k=>[skey([k.title,k.summary,...(k.points||[]),...(k.sections||[]).flatMap(x=>[x.h,x.p,...(x.list||[]),...((x.table||{}).rows||[]).flat()]),...(k.faq||[]).flatMap(f=>[f.q,f.a])].join(' ')),skey(k.title),k]),s:D.scenarios.map(s=>[skey(`${s.title} ${s.variant} ${s.summary}`),s])};
 const W=skey(q).split(/\s+/),has=t=>W.every(w=>t.includes(w)),q0=S.mq;S.mq=q.normalize('NFKC');const M=mSorted(mSearch(allModels()));S.mq=q0;
 const K=FD.k.filter(a=>has(a[0])).sort((a,b)=>has(b[1])-has(a[1])).map(a=>a[2]),Z=[...new Map(FD.s.filter(a=>has(a[0])).map(a=>[a[1].base,a[1]])).values()];
 const ms=sec('機種',M.length,M.slice(0,5),F.m,M.length>5?`<button type="button" class="rowi all" data-fall="m"><span class="tx">${M.length} 件を一覧で見る</span>${ic('chevron-right')}</button>`:''),ks=sec('知識',K.length,K.slice(0,5),F.k,K.length>5?`<button type="button" class="rowi all" data-fall="k"><span class="tx">${K.length} 件を一覧で見る</span>${ic('chevron-right')}</button>`:''),kt=FD.k.some(a=>has(a[1]));
 // 題名に合う知識があれば、知識を先に出す / knowledge first when a card title matches
 return (kt?ks+ms:ms+ks)+sec('場面',Z.length,Z.slice(0,5),F.s)
  ||`<div class="mem0"><b>「${esc(q)}」は見つかりませんでした</b><span class="date">言葉を短くするか、型番の一部で探せます。</span></div>`}
function openFind(){if(!D||$('#find'))return;fq='';const e=document.createElement('div');e.id='find';
 e.innerHTML=`<button type="button" class="scrim" id="findX" tabindex="-1" aria-label="探すのを閉じる"></button><div class="fnd" role="dialog" aria-modal="true" aria-label="まとめて探す"><div class="fndh"><div class="search">${ic('search')}<input id="fq" type="search" aria-label="機種・知識・場面を探す" placeholder="機種・知識・場面を探す" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false"></div><button type="button" class="km1-btn km1-btn--subtle" id="findC">閉じる</button></div><div class="fndr" id="fr" aria-live="polite">${findHtml()}</div></div>`;
 document.body.append(e);$('#app').inert=true;document.documentElement.classList.add('lock');$('#fq').focus()}
function shutFind(back){const e=$('#find');if(!e)return;e.remove();$('#app').inert=false;document.documentElement.classList.toggle('lock',S.view==='models'&&!!S.mfopen);if(back)$('#findBtn')?.focus({preventScroll:true})}
document.addEventListener('input',e=>{if(e.target.id==='fq'){fq=e.target.value;$('#fr').innerHTML=findHtml();$('#fr').scrollTop=0}});
// 選んだら先に閉じる。移る先の処理は、ふだんのボタンと同じ / close first, then let the normal handlers navigate
document.addEventListener('click',e=>{const t=e.target.closest('#find button');if(!t)return;const d=t.dataset;if(t.id==='findX'||t.id==='findC')return shutFind(true);
 const r=d.fm?'m:'+d.fm:d.fr;if(r){FR=[r,...FR.filter(x=>x!==r)].slice(0,6);try{localStorage.setItem(DP.pre+'found',JSON.stringify(FR))}catch(e){}}
 const q=fq.trim(),live=S.view==='play'&&canResume();shutFind();
 if(d.fm){S.mv='list';mDet(d.fm);if(!isPhone())setTimeout(mShowRow,60)}
 if(d.fall==='m'){if(S.view==='models')undoPush('探した機種を一覧で見る');S.mq=q;S.mf={};S.mdet=null;S.mv='list';if(location.hash!=='#models')location.hash='models';else render();window.scrollTo(0,0)}
 if(d.fall==='k'){S.kq=q;S.kcard=isPhone()?null:S.kcard;if(location.hash!=='#learn')location.hash='learn';else render()}
 if(live)toast('練習は途中のまま残っています。ホームから戻れます。')},true);
document.addEventListener('keydown',e=>{const tx=/INPUT|TEXTAREA|SELECT/.test(e.target.tagName),c=e.ctrlKey||e.metaKey,k=e.key.toLowerCase();
 if($('#find')){if(e.key==='Escape'){e.preventDefault();shutFind(true)}else if(e.target.id==='fq'&&e.key==='Enter'&&!e.isComposing&&e.keyCode!==229)$('#fr .rowi')?.click();
  else if(e.key==='Tab'){const L=[...document.querySelectorAll('#find .fnd input,#find .fnd button')],i=L.indexOf(document.activeElement);if(e.shiftKey?i===0:i===L.length-1){e.preventDefault();L[e.shiftKey?L.length-1:0].focus()}}return}
 if((k==='/'&&!tx)||(k==='k'&&c)){e.preventDefault();openFind()}else if(k==='z'&&c&&!e.shiftKey&&!tx){e.preventDefault();undo()}});
