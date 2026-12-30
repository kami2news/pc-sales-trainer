{
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ic=(n,f)=>`<svg class="i km1-icon--b" aria-hidden="true"><use href="#km1-${n}-${f?'filled':'regular'}"/></svg>`;
const pick=a=>Array.isArray(a)?a[Math.floor(Math.random()*a.length)]:a;
let D=null,P=null;

/* ===== 当てはめ（tools/matcher.py と同じ手順） ===== */
const PUNCT=/[\s、。,.!！?？「」『』（）()・…〜~ー\-]+/g;
const k2h=s=>s.replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-0x60));
const reEsc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
function norm(t,strip=true){let s=t.normalize('NFKC');
 for(const [a,b] of D.dict.polite||[])s=s.replaceAll(a,b);
 for(const [a,b] of D.dict.synonyms)s=s.replace(new RegExp(reEsc(a.normalize('NFKC')),'gi'),()=>b);
 s=k2h(s.toLowerCase()).replace(PUNCT,'');
 if(strip){let ch=true;while(ch){ch=false;for(const f of D.dict.fillers||[]){const f2=k2h(f);if(s.startsWith(f2)&&s.length>f2.length+3){s=s.slice(f2.length);ch=true}}}}
 if(strip)for(const e of D.dict.endings){const e2=k2h(e);if(s.length>e2.length+2&&s.endsWith(e2)){s=s.slice(0,-e2.length);break}}
 return s}
const bi=s=>{if(s.length<2)return new Set([s]);const o=new Set();for(let i=0;i<s.length-1;i++)o.add(s.slice(i,i+2));return o};
const dice=(a,b)=>{const A=bi(a),B=bi(b);let n=0;for(const x of A)if(B.has(x))n++;return 2*n/(A.size+B.size)};
function scoreAll(t){const n=norm(t),full=norm(t,false),w=D.dict.match,out=[];
 for(const it of P){let ex=0;for(const e of it.ex)ex=Math.max(ex,dice(n,e));let hit=0;for(const k of it.kw)if(k&&(n.includes(k)||full.includes(k)))hit=Math.max(hit,k.length);
  const kw=hit?Math.min(1,.85+.05*hit):0;let s=Math.max(w.exampleWeight*ex+w.keywordWeight*kw,w.exampleOnlyWeight*ex);if(ex===1)s=1;out.push({s,id:it.id,ex,kw})}
 out.sort((a,b)=>(b.s-a.s)||(a.id<b.id?1:a.id>b.id?-1:0)||(b.ex-a.ex)||(b.kw-a.kw));return out}
const kindOfI=id=>(D.intents.find(i=>i.id===id)||{}).kind||'ask';
// 言い換えて説明している回は「専門用語で聞いた」と数えない（tools/matcher.py と同じ）
const isExp=h=>!!D.intents.find(i=>i.id===h)?.explains,noJ=hs=>hs.some(isExp)?hs.filter(h=>h!=='spec_jargon'):hs;
function matchOne(t,only){const w=D.dict.match;let sc=scoreAll(t);if(only)sc=sc.filter(r=>only(r.id));const hits=[];const prio=new Set(D.intents.filter(i=>i.priority).map(i=>i.id));
 const k=sc.findIndex(r=>prio.has(r.id)&&r.kw>0&&r.s>=w.threshold);if(k>0)sc=[sc[k],...sc.slice(0,k),...sc.slice(k+1)];
 if(sc.length&&sc[0].s>=w.threshold){hits.push(sc[0].id);for(const r of sc.slice(1,3))if(r.s>=w.secondaryThreshold&&r.kw&&!(kindOfI(r.id)==='chat'&&kindOfI(hits[0])!=='chat'))hits.push(r.id)}return hits}
// 文が分かれていれば文ごとに当てはめてつなぐ（tools/matcher.py の match と同じ）
// 「動画編集ですね」のような聞き返し（復唱）は、質問ではなく相づち（tools/matcher.py の is_echo と同じ）
const isEcho=(t,mark='')=>{if(/[?？]/.test(mark))return false;const s=t.normalize('NFKC').replace(PUNCT,'');return /(ね|よね|ねえ)$/.test(s)&&!/(か|かな|かね|でしょう|でしょうか|ですかね)$/.test(s)&&!/(くださいね|下さいね)$/.test(s)};
const demote=(h,t,mark)=>(!h.length||(D.intents.find(i=>i.id===h[0])||{}).echo)&&isEcho(t,mark)?['acknowledge']:h;
const idSet=f=>new Set(D.intents.filter(f).map(i=>i.id));
const SOCIAL=new Set(['greet','acknowledge','thanks','wait']),isAskI=id=>kindOfI(id)==='ask'&&!SOCIAL.has(id);
// 「あれ？」のような引用の中の？は、質問の印にしない（tools/matcher.py の split_parts と同じ）
function splitParts(t){const bits=t.split(/([。！？!?\n]+)/),out=[];for(let i=0;i<bits.length;i+=2){let m=bits[i+1]||'';if(i+2<bits.length&&/^[」』]/.test(bits[i+2]))m='';if(norm(bits[i]))out.push([bits[i],m])}return out}
const isAskS=(t,m='')=>{if(/[?？]/.test(m))return true;const s=norm(t,false);return /(か|かね|かな|でしょう|っけ|かしら)$/.test(s)||D.dict.askWords.some(w=>s.includes(norm(w,false)))};
// 聞き取りが外れたとき、言いたかったことを選び直す。会話はそこからやり直し、言葉は「伝わらなかった言葉」に残す
// When a line is misread, pick what was meant: the turn is replayed with that topic and the phrase is kept
const CHOICES=['purpose','purpose_more','user','carry','place','budget','deadline','years','current_pc','pain','experience','data','setup','peripherals','software','office','game','screen','battery','preference','school_info','internet','worry','warranty','security'];
const chooseHtml=ap=>`<div class="fix" role="group" aria-label="言いたかったことを選ぶ"><b>${ap?'どんな声かけでしたか':'何を聞きましたか'}</b><div class="acts">${(ap?APK:CHOICES).map(c=>`<button type="button" class="act" data-fix="${c}">${esc(ap?D.approach.kinds[c].label:lab(c))}</button>`).join('')}</div></div>`;
function fixAs(id){const m=R.log.filter(m=>m.t==='me').pop(),text=m.text;if(m.appr){Object.assign(R,R.back);keepWord(text,`声かけ → 正しくは「${D.approach.kinds[id].label}」`);apprSend(text,id);const x=R.log.filter(m=>m.t==='me').pop();x.fixed=true;return render()}
 const got=m.got&&m.got.length?m.got.map(lab).join('・'):'聞き取れず';Object.assign(R,R.back);send(text,id);keepWord(text,`「${got}」→ 正しくは「${lab(id)}」`);R.log.filter(m=>m.t==='me').pop().fixed=true;render()}
const askPart=t=>splitParts(t).filter(([p,m])=>isAskS(p,m)).map(([p,m])=>p+(m||'。')).join('');
const TAIL=/^.*(?:けど|けれど|ので|んで|が|から)、/;
function askHits(p){const tail=p.replace(TAIL,'');for(const t of [...(tail!==p&&[...norm(tail)].length>=4?[tail]:[]),p]){const h=matchOne(t,isAskI);if(h.length)return h}return[]}
// 質問の文があれば、そこだけで聞きたいことを決める（tools/matcher.py の match と同じ）
const HEARING=new Set(['purpose','purpose_more','carry','place','current_pc','pain','user','budget','deadline','years','data','peripherals','software','screen','experience','preference','worry','internet','game']);
const flat=t=>{let s=t.normalize('NFKC');for(const [a,b] of D.dict.polite||[])s=s.replaceAll(a,b);return s};
const TELLS=/(ます|です|ました|でした|ません|ですね|ますね|ましたね|ですよ|ますよ|ですよね|ますよね|ください|くださいね)$/;
const isTelling=t=>{const P=splitParts(t);return P.length>0&&P.every(([p,m])=>!isAskS(p,m)&&TELLS.test(flat(p).replace(PUNCT,'')))};
// 言い切りの文だけなら、聞き出す話題は外す（tools/matcher.py と同じ） / a plain statement never counts as asking
function match(t){const h=matchAll(t);if(!h.length||!isTelling(t))return h;const k=h.filter(x=>!HEARING.has(x));return k.length?k:matchOne(t,i=>!HEARING.has(i)).slice(0,1)}
function matchAll(t){const parts=splitParts(t),whole=matchOne(t),WH=idSet(i=>i.priority===true),PR=idSet(i=>i.priority),AC=idSet(i=>i.action);
 const one=demote(noJ(whole),t,parts.length?parts[parts.length-1][1]:''),w0=whole.length&&WH.has(whole[0]);
 if(parts.length<=1){if(parts.length&&TAIL.test(t)&&isAskS(...parts[0])&&!w0){const h=noJ([...askHits(parts[0][0]).slice(0,1),...one.filter(x=>!isAskI(x))].slice(0,3));return h.length?h:one}return one}
 const qs=parts.filter(([p,m])=>isAskS(p,m)),got=[];for(const [p] of qs)for(const h of askHits(p).slice(0,1))if(!got.includes(h))got.push(h);
 if(qs.length&&!got.length){const q=qs[qs.length-1],i=parts.findIndex(x=>x[0]===q[0]&&x[1]===q[1]);if(i&&!matchOne(q[0]).length)got.push(...askHits(parts[i-1][0]+'。'+q[0]).slice(0,1))}
 if(w0&&!got.length)return one;
 const other=[];for(const [p,m] of parts)for(const h of demote(matchOne(p),p,m).slice(0,1)){if(AC.has(h)&&/(ね|よね|ねえ)$/.test(p.normalize('NFKC').replace(PUNCT,'')))continue;if(!other.includes(h)&&!got.includes(h)&&(!qs.length||!isAskI(h)))other.push(h)}
 if(w0&&whole[0]!=='summarize'&&!other.includes(whole[0]))other.unshift(whole[0]);
 if(qs.length&&!got.length&&other.every(h=>SOCIAL.has(h)))return other.filter(h=>h==='greet').slice(0,1);
 const lead=other.filter(h=>PR.has(h)).slice(0,1);return noJ([...lead,...got,...other.filter(h=>!lead.includes(h))].slice(0,3))}
const casual=t=>{const s=t.normalize('NFKC').replace(PUNCT,'');return D.dict.casualEndings.some(e=>s.endsWith(e))};
const jargon=t=>{const s=t.normalize('NFKC').toLowerCase();return D.dict.jargon.filter(j=>s.includes(j.toLowerCase()))};
const coverage=(sc,rev)=>{const tot=sc.needs.reduce((a,n)=>a+n.weight,0)||1;return sc.needs.filter(n=>rev.has(n.id)).reduce((a,n)=>a+n.weight,0)/tot};
// 会話のあいだ持ち回る状態（tools/matcher.py の new_state と同じ）
const newState=()=>({rapport:0,aside:-1,run:0,chats:0,shown:0,confided:false,nudged:0,stage:0,over:false});
// お客様の持ち時間を減らし、段階が進んだらしぐさや「そろそろ…」を足す（tools/matcher.py の spend と同じ）
function spend(sc,st,cost,lines,notes){const pe=sc.persona,P=D.dict.patience;if(st.patience==null)st.patience=pe.patience;st.patience-=cost;
 const r=st.patience/pe.patience,stage=st.patience<=0?3:r<=P.stages[1]?2:r<=P.stages[0]?1:0;
 if(stage>st.stage){const key=['','act','wrap','over'][stage];lines.push({speaker:key==='act'?'':pe.defaultSpeaker,text:pe.cues[key],kind:key});
  if(key==='over')notes.push({intent:null,quality:'tip',feedback:P.notes[key]});st.stage=stage;if(stage===3){st.over=true;st.aside=-1}}}
// 質問の形か。質問でない説明は、分からなくても聞き返さない（tools/matcher.py の is_question と同じ）
const isQuestion=t=>{if(/[?？]/.test(t))return true;const s=t.normalize('NFKC').replace(PUNCT,'');return /(か|かね|かな|でしょう)$/.test(s)||s.length<=4};
// お客様の返事（tools/matcher.py の reply と同じ手順。言い回しはランダムに選ぶ）
function reply(sc,text,asked,rev,turn,state,force){const st={...(state||newState())},pe=sc.persona,C=D.dict.chat,who=pe.defaultSpeaker;
 const prio=new Set(D.intents.filter(i=>i.priority||i.topic).map(i=>i.id));let hits=force?[force]:match(text);
 const biz=hits.filter(h=>!['talk','chat'].includes(kindOfI(h))||prio.has(h));const lines=[],reveals=[],notes=[];
 if(st.aside>=0){const n=norm(text,false),told=norm(splitParts(text).filter(([p,m])=>!isAskS(p,m)).map(([p])=>p+'。').join(''),false),cue=C.cues.some(c=>n.includes(norm(c,false)))&&(!biz.length||C.cues.some(c=>told.includes(norm(c,false))));
  const got=cue||!biz.length||hits.some(h=>kindOfI(h)==='chat'||h==='acknowledge');
  if(got){st.rapport++;notes.push({intent:null,quality:'good',feedback:C.notes[biz.length?'asideBack':'asideOnly']});if(!biz.length)lines.push({speaker:who,text:pe.asides[st.aside].follow,kind:'follow'})}
  else notes.push({intent:null,quality:'tip',feedback:C.notes.asideIgnored});st.aside=-1}
 if(!hits.length&&!lines.length&&!isQuestion(text)){const L=[{speaker:who,text:pick(D.dict.heard)}],N=[...notes,{intent:null,quality:'info',feedback:D.dict.heardFeedback}];
  spend(sc,st,D.dict.patience.cost.chat,L,N);return{intents:[],lines:L,reveals:[],notes:N,state:st}}
 if(!hits.length&&!lines.length){const L=[{speaker:who,text:pick(D.dict.fallback)}],N=[...notes,{intent:null,quality:'miss',feedback:D.dict.missFeedback}];
  spend(sc,st,D.dict.patience.cost.miss,L,N);return{intents:[],lines:L,reveals:[],notes:N,state:st}}
 if(hits.length>1&&asked.has(hits[0])&&!asked.has(hits[1]))hits=[hits[1],hits[0],...hits.slice(2)];
 hits=[...hits.filter(h=>kindOfI(h)==='chat'),...hits.filter(h=>kindOfI(h)!=='chat')];
 const answered=[];let repeat=false;
 for(let iid of hits){if(asked.has(iid)&&(answered.length||(biz.length&&kindOfI(iid)==='chat')))continue;if(lines.length&&!biz.length)continue;
  if(biz.length&&kindOfI(iid)==='talk'&&!prio.has(iid)){answered.push(iid);continue}
  const base=D.intents.find(i=>i.id===iid);let r=sc.responses[iid],q=null,fb=null;const af=base.afterHearing;
  if(af&&coverage(sc,rev)>=af.minCoverage){r=sc.responses[af.answerKey]||{text:[af.genericAnswer],reveals:[]};q=af.quality;fb=r.feedback||af.feedback;iid=af.answerKey}
  if(!r)r={text:[base.genericAnswer],reveals:[]};let t=pick(r.text);
  const isChat=kindOfI(iid)==='chat';
  if(isChat&&asked.has(iid)){r={...r,reveals:[],feedback:C.notes.again,quality:'good'};t=D.dict.repeatPrefix+t}
  else if(asked.has(iid)&&(r.reveals||[]).length){t=D.dict.repeatPrefix+t;repeat=true}
  if(isChat){st.chats++;const g=r.rapport??1;if(!asked.has(iid)&&g)st.rapport+=g}
  if(!(isChat&&r.rapport===0&&biz.length))lines.push({speaker:r.speaker||who,text:t});
  reveals.push(...(r.reveals||[]));notes.push({intent:iid,quality:q||r.quality||base.defaultQuality,feedback:fb||r.feedback||base.feedback||''});answered.push(iid)}
 if(answered.length)hits=answered;
 st.run=biz.length?0:st.run+1;let ex=null;
 if(st.run>=(pe.chatRunLimit||2)){ex={speaker:who,text:pe.nudge,kind:'nudge'};notes.push({intent:null,quality:'tip',feedback:C.notes.overChat});st.nudged++;st.run=0}
 else if(pe.confide&&!st.confided&&turn>=2&&st.rapport>=(pe.confideAt||2)){ex={speaker:who,text:pe.confide,kind:'confide'};reveals.push('story');notes.push({intent:null,quality:'key',feedback:C.notes.confide});st.confided=true}
 else if(st.shown<(pe.asides||[]).length&&(pe.asideTurns||[]).includes(turn)){ex={speaker:who,text:pe.asides[st.shown].text,kind:'aside'};st.aside=st.shown;st.shown++}
 if(ex)lines.push(ex);
 if(casual(text)&&!st.casual&&(st.casual=true))notes.push({intent:null,quality:'tip',feedback:D.dict.casualTip});
 const j=jargon(text).filter(x=>!(pe.knownTerms||[]).includes(x));
 if(j.length&&!hits.includes('spec_jargon')&&!hits.some(isExp))notes.push({intent:null,quality:'tip',feedback:`「${j[0]}」はお客様の言葉に言い換えると伝わります。`});
 const c=D.dict.patience.cost;let cost=biz.length?c.ask:(pe.mood.id==='hurried'?c.chatHurried:c.chat);
 if(notes.some(x=>x.quality==='weak'||x.quality==='tip'))cost+=c.weak;if(repeat)cost+=c.repeat;if(ex&&ex.kind==='nudge')cost+=c.nudge;if(st.rapport>=2)cost-=c.rapportBonus;
 spend(sc,st,cost,lines,notes);
 return{intents:hits,lines,reveals:[...new Set(reveals)].sort(),notes,state:st}}
function nextAsk(sc,turn,last,done){const A=sc.customerAsks||[];
 return A.find(a=>!done.has(a.id)&&last.includes(a.trigger.afterIntent))||A.find(a=>!done.has(a.id)&&a.trigger.afterTurn!=null&&turn>=a.trigger.afterTurn)||null}
function judge(a,ans){const n=norm(ans,false),has=k=>{const x=norm(k,false);return!!x&&n.includes(x)};
 for(const g of a.ng||[])if(g.keywords.some(has))return{score:0,ng:true,feedback:g.feedback};
 const cov=a.points.filter(p=>p.keywords.some(has)).map(p=>p.label),mis=a.points.map(p=>p.label).filter(l=>!cov.includes(l));
 const need=Math.min(a.need||2,a.points.length),score=cov.length>=need?2:cov.length?1:0;
 return{score,feedback:score===2?'大事なところを押さえて答えられています。'+(mis.length?`「${mis[0]}」も添えるとさらに安心です。`:''):score===1?`「${cov[0]}」はできています。「${mis[0]}」も添えましょう。`:`お客様の聞きたいことに届いていません。「${mis[0]}」から答えましょう。`}}

/* ===== 記録（この端末だけ） ===== */
let ST={records:[],read:{},quiz:[],mastered:{}};
try{ST=Object.assign(ST,JSON.parse(localStorage.getItem('pst1')||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem('pst1',JSON.stringify(ST))}catch(e){}};
// 描き直しても、読んでいた位置を保つ / re-render without losing the scroll position
const keepScroll=f=>{const els=[...document.querySelectorAll('.kdet,.scroll')],tops=els.map(e=>e.scrollTop),y=window.scrollY;f();[...document.querySelectorAll('.kdet,.scroll')].forEach((e,i)=>{if(tops[i]!=null)e.scrollTop=tops[i]});window.scrollTo(0,y)};

/* ===== 見た目の部品 ===== */
const BASE={student:['#038387','people'],senior:['#ca5010','person'],video:['#4f6bed','person'],family:['#c239b3','people'],aipc:['#8764b8','person'],urgent:['#8e562e','person'],gaming:['#107c10','people'],biz:['#005b70','person'],photo:['#986f0b','person']};
const DIFF=['','やさしい','ふつう','むずかしい'];
const NEED={use:'使い道',carry:'持ち運び',school:'大学の案内',years:'使う年数',budget:'予算',first:'パソコンの経験',place:'置き場所',eyes:'困っていること',printer:'プリンター',data:'写真やメール',disc:'CD・DVD',call:'ビデオ通話',support:'設定の手助け',office:'Office',users:'使う人',kids:'子どものこと',current:'今のパソコン',urgent:'いつまでに',setup:'設定',monitor:'モニター',storage:'保存する量',software:'使うソフト',interest:'AI への関心',apps:'仕事のソフトと機器',reason:'買い替えの理由',story:'打ち解けると聞ける話',who:'使う人',network:'会社のネットワーク',deadline:'必要な日',receipt:'領収書',parent:'親御さんの心配',study:'勉強での使い方'};
const av=(b,size=40)=>{const [c,i]=BASE[b]||['#7a7574','person'];return `<span class="av" style="width:${size}px;height:${size}px;background:color-mix(in srgb,${c} 16%,var(--surface));border-color:color-mix(in srgb,${c} 45%,transparent);--is:${Math.round(size*.46)}px">${ic(i)}</span>`};
function ring(v,size=40,sw=4,col){const r=(size-sw)/2,c=2*Math.PI*r,p=Math.max(0,Math.min(1,(v||0)/100));col=col||(v>=80?'var(--brand)':v>=60?'var(--brand)':'var(--warning-ink)');
 return `<span class="ring" style="width:${size}px;height:${size}px"><svg width="${size}" height="${size}"><circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="var(--surface-pressed)" stroke-width="${sw}"/>${v==null?'':`<circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-dasharray="${c*p} ${c}"/>`}</svg><b class="num" style="font-size:${Math.round(size*.3)}px">${v==null?'':Math.round(v)}</b></span>`}
const meter=(v,cls='')=>`<div class="meter ${cls}"><i style="width:${Math.max(0,Math.min(100,v))}%"></i></div>`;
const ORDER=['student','senior','video','family','aipc','urgent','gaming','biz','photo'];
const bases=()=>ORDER.map(b=>D.scenarios.find(s=>s.id===b+'-a')).filter(Boolean);
const recs=b=>ST.records.filter(r=>r.base===b);
const best=b=>{const r=recs(b);return r.length?Math.max(...r.map(x=>x.score)):null};

/* ===== 画面の切り替え ===== */
const S={view:'home',base:null,kcat:null,kcard:null,kq:'',pf:{maker:'all',cp:false,light:false,odd:false,orig:false,store:'all'},quiz:null,msel:[],msort:'new',mkind:'mobile',mq:'',mopen:null,mcmp:false,mdiff:false,mcmpB:null};
let R=null;
const NAV=[['home','home','ホーム'],['learn','book','知識'],['play','chat','ロールプレイ'],['quiz','task-list','クイズ'],['models','product','機種']];
function navHtml(){const cur=S.view==='scenes'?'play':S.view;
 return [`<aside class="side"><div class="t">PC接客トレーナー</div><div class="st">接客の練習と知識</div><nav aria-label="画面">${NAV.map(([id,i,l])=>`<a href="#${id}"${cur===id?' aria-current="page"':''}>${ic(i,cur===id)}${l}</a>`).join('')}</nav><div class="ft">designed by KM1</div></aside>`,
  `<nav class="bnav" aria-label="画面">${NAV.map(([id,i,l])=>`<a href="#${id}"${cur===id?' aria-current="page"':''}>${ic(i,cur===id)}${l}</a>`).join('')}</nav>`]}
function go(){const h=location.hash.slice(1)||'home';S.view=['home','scenes','play','learn','quiz','models'].includes(h)?h:'home';if(S.view==='play'&&!R)S.view='scenes';render()}
window.addEventListener('hashchange',go);

/* ===== ホーム ===== */
function nextScenario(){const bs=bases();const un=bs.find(s=>!recs(s.base).length);if(un)return un;
 return bs.slice().sort((a,b)=>best(a.base)-best(b.base))[0]}
function weekly(){const now=new Date(),d=(now.getDay()+6)%7,mon=new Date(now.getFullYear(),now.getMonth(),now.getDate()-d).getTime();
 const c=[0,0,0,0,0,0,0];const wk=ST.records.filter(r=>r.t>=mon);wk.forEach(r=>c[(new Date(r.t).getDay()+6)%7]++);
 const avg=wk.length?Math.round(wk.reduce((a,r)=>a+r.score,0)/wk.length):null;return{c,d,n:wk.length,avg}}
function missedOf(b){const m={};recs(b).forEach(r=>(r.missed||[]).forEach(x=>m[x]=(m[x]||0)+1));return Object.entries(m).sort((a,b)=>b[1]-a[1]).slice(0,2).map(x=>NEED[x[0]]||x[0])}
function home(){const now=new Date(),wd='日月火水木金土'[now.getDay()],ns=nextScenario(),bs=best(ns.base),mi=missedOf(ns.base),w=weekly();
 const mx=Math.max(1,...w.c);
 const wcard=`<div class="card pad"><div style="display:flex;justify-content:space-between"><div><div class="date">今週の練習</div><span class="big num">${w.n}</span> <span class="date">回</span></div><div style="text-align:right"><div class="date">平均点</div><span class="big num">${w.avg??'—'}</span> <span class="date">${w.avg==null?'':'点'}</span></div></div>
  <div class="wk" style="margin-top:12px">${w.c.map((v,i)=>`<div class="${i===w.d?'td':''}"><i class="${v?'':'z'}" style="height:${v?Math.max(12,90*v/mx):6}px"></i>${'月火水木金土日'[i]}</div>`).join('')}</div></div>`;
 const qs=ST.quiz.slice(-20),qr=qs.length?Math.round(100*qs.filter(x=>x.ok).length/qs.length):null;
 const catR=D.knowledge.categories.map(c=>{const a=ST.quiz.filter(x=>x.cat===c.id);return{c,r:a.length?Math.round(100*a.filter(x=>x.ok).length/a.length):null}}).filter(x=>x.r!=null).sort((a,b)=>a.r-b.r).slice(0,3);
 const qcard=`<div class="card pad"><div style="display:flex;gap:16px;align-items:center">${qr==null?ring(null,64,6).replace('</b>','—</b>'):ring(qr,64,6)}<div><div class="date">クイズ正答率（直近 ${qs.length} 問）</div><b style="font-size:17px">${catR.length?'苦手な分類':'まだ解いていません'}</b></div></div>
  ${catR.map(x=>`<div style="display:grid;grid-template-columns:minmax(0,1fr) 48px 96px;gap:10px;align-items:center;margin-top:14px;font-size:14px"><span>${esc(x.c.name)}</span><b class="num">${x.r} %</b>${meter(x.r,x.r<70?'o':'')}</div>`).join('')}
  ${dueIds().length?`<button class="km1-btn" style="width:100%;margin-top:18px;min-height:44px;font-weight:700" data-qs="__rev">今日の復習 ${dueIds().length} 問</button>`:`<a class="km1-btn" style="width:100%;margin-top:18px;min-height:44px;font-weight:700" href="#quiz">クイズを解く</a>`}</div>`;
 const all=D.knowledge.items,km=all.filter(k=>mastered(k.id)).length,kp=Math.round(100*km/all.length);
 const nextK=all.find(k=>!mastered(k.id)&&ST.read[k.id])||all.find(k=>!mastered(k.id));
 const weakK=all.filter(k=>wrongK(k.id)&&!mastered(k.id)).slice(0,3);
 const kcard=`<div class="card pad"><div style="display:flex;gap:16px;align-items:center">${ring(kp,64,6,'var(--brand)')}<div><div class="date">知識の習得（確認問題に全問正解）</div><b style="font-size:17px">${all.length} 枚中 ${km} 枚</b></div></div>
  ${weakK.length?`<div class="date" style="margin-top:14px">苦手なカード</div>${weakK.map(k=>`<button class="rowi" style="padding:8px 0;min-height:44px" data-kcard="${k.id}"><span class="qb weak">苦手</span><span class="tx" style="margin-left:8px">${esc(k.title)}</span>${ic('chevron-right')}</button>`).join('')}`:''}
  ${nextK?`<button class="km1-btn" style="width:100%;margin-top:14px;min-height:44px;font-weight:700" data-kcard="${nextK.id}">次に学ぶ：${esc(nextK.title)}</button>`:''}</div>`;
 const list=`<div class="lbl"><span>場面ごとの最高点</span><span>${bases().length} 場面</span></div><div class="card rows">${bases().map(s=>{const b=best(s.base),n=recs(s.base).length;
  return `<button class="rowi" style="--c:${BASE[s.base][0]}" data-base="${s.base}">${av(s.base)}<span class="tx"><span class="tt">${esc(s.title)}</span><br><span class="ss">${DIFF[s.difficulty]}・${n?n+' 回':'未練習'}</span></span>${b==null?'<span class="tag0">未練習</span>':ring(b,40,4,b<70?'var(--warning-ink)':'var(--brand)')}</button>`}).join('')}</div>`;
 const next=`<div class="accent"><div style="display:flex;gap:20px;align-items:center">${av(ns.base,72)}<div><div style="color:var(--brand-ink);font-weight:700;font-size:14px">次の練習</div><div style="font:700 24px/32px var(--font-sans);margin:4px 0">${esc(ns.title)}</div><div class="date">${bs!=null?`最高 ${bs} 点。${mi.length?`<b style="color:var(--ink)">${mi.map(esc).join('</b>と<b style="color:var(--ink)">')}</b>を聞き逃しがちです。`:''}`:esc(ns.summary)}</div></div></div>
  <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:18px"><span class="chipm">${esc(ns.persona.mood.label)}</span><span class="chipm">約 5 分</span><button class="km1-btn km1-btn--primary" style="margin-left:auto;min-height:48px;padding:0 28px;font-weight:700" data-start="${ns.id}">練習を始める</button></div></div>`;
 return `<div class="page"><div class="scroll"><div class="date">${now.getMonth()+1}/${now.getDate()}（${wd}）</div><h1 class="h1">今日の練習</h1>
  <div class="two"><div>${next}${list}</div><div style="display:grid;gap:16px">${wcard}<div class="card pad"><div class="date">1 分で 1 問</div><b style="font-size:17px">声かけだけ練習する</b><p class="date" style="margin:4px 0 12px">PC を見ているお客様や、作業中に来たお客様に、最初のひと言をかけます。</p><button class="km1-btn" id="apDrill" style="width:100%;min-height:44px;font-weight:700">声かけの練習を始める</button></div><div class="card pad"><div class="date">1 分で 1 問</div><b style="font-size:17px">締めだけ練習する</b><p class="date" style="margin:4px 0 12px">「いったん帰ります」「主人に相談して…」に、何と返しますか。</p><button class="km1-btn" id="toDrill" style="width:100%;min-height:44px;font-weight:700">締めの練習を始める</button></div>${kcard}${qcard}${wordsCard()}</div></div></div></div>`}

/* ===== 場面を選ぶ ===== */
function scenes(){const b=S.base||bases()[0].base,L=D.scenarios.filter(s=>s.base===b);
 return `<div class="page"><header class="bar"><a class="iconbtn" href="#home" aria-label="戻る">${ic('arrow-left')}</a><h1>場面を選ぶ<span class="sub">${D.scenarios.length} 場面</span></h1></header><div class="scroll">
  <button class="km1-btn km1-btn--primary" id="anyone" style="min-height:48px;margin-bottom:16px;font-weight:700">だれが来るか分からない練習</button>
  <div class="chips">${bases().map(s=>`<button class="km1-chip${s.base===b?' km1-chip--selected':''}" data-base="${s.base}">${esc(s.title)}</button>`).join('')}</div>
  <div class="card rows">${L.map(s=>{const r=ST.records.filter(x=>x.sid===s.id),bb=r.length?Math.max(...r.map(x=>x.score)):null;
   return `<button class="rowi" style="--c:${BASE[s.base][0]}" data-start="${s.id}">${av(s.base)}<span class="tx"><span class="tt">${esc(s.variant)}</span><br><span class="ss">${DIFF[s.difficulty]}・${esc(s.persona.mood.label)}</span></span>${bb==null?'<span class="tag0">未練習</span>':ring(bb,40,4)}</button>`}).join('')}</div></div></div>`}

/* ===== ロールプレイ ===== */
const STEPS=['声かけ','ヒアリング','機種の提案','説明の順番','不安への対応','締め'];
const STAGE_I={approach:0,hear:1,compare:2,explain:3,concern:4,close:5};
/* 声かけ：お客様から話しかけることはない。見えるのは様子だけで、店員の最初のひと言から始まる */
// The clerk always speaks first: only the customer's behaviour is visible until the first line lands
function start(id,opt={}){const sc=D.scenarios.find(s=>s.id===id),a=sc.approach,work=Math.random()<.5;
 R={sc,stage:'approach',turn:0,st:newState(),asked:new Set,rev:new Set,log:[],utt:[],asks:[],done:new Set,dodged:new Set,back:null,pending:null,pickId:null,order:[],concern:null,memo:false,diffOnly:false,staffMemo:false,cmpB:null,hints:0,
  appr:{...newAppr(),work,scene:work?pick(D.approach.work)+a.come:a.seen,said:[],drill:!!opt.drill,end:null}};
 if(location.hash!=='#play')location.hash='play';else render()}
const newAppr=()=>({tries:0,push:0,cold:0,left:false,talked:false,greeted:false,touched:false});
const hasK=(n,ks)=>ks.some(k=>{const x=norm(k,false);return!!x&&n.includes(x)});
// ひと言が、どの種類の声かけか（tools/matcher.py の approach_kind と同じ）
function apprKind(ap,t){const n=norm(t.replace(/(決め|買わ|買い|契約し)なく/g,''),false),K=D.approach.kinds,open=/どんな|どういう|どういった|どのような|何に使|なにに使|何用|どうされ|どうかされ/.test(t);
 if(hasK(n,K.push.keywords))return'push';if(hasK(n,[...K.touch.keywords,...ap.words]))return'touch';if(hasK(n,K.leave.keywords))return'leave';const h=match(t);
 if(hasK(n,K.search.keywords)&&!open)return'search';if(h.some(isAskI)||open)return'ask';if(h.some(x=>kindOfI(x)==='chat'))return'chat';return hasK(n,K.greet.keywords)?'greet':'other'}
function apprStep(ap,st0,t,kind){const k=kind||apprKind(ap,t),st={...st0};st.tries++;let out='stay';
 if(k==='push'){if(++st.push>=2)out='lost'}else if(k==='touch'){st.touched=true;out='open'}else if(k==='leave'){if(st.left)out='lost';st.left=true}
 else if(k==='ask'||k==='search'){const quiet=ap.cue===D.approach.cues.quiet;if(ap.ready||st.left||st.talked||(k==='ask'&&!quiet&&!st.push&&!st.cold))out='open';else st.cold++}
 else if(k==='chat')st.talked=true;else if(k==='greet')st.greeted=true;
 if(out==='stay'&&st.tries>=D.approach.maxTries)out='lost';return[k,out,st]}
const apprPts=()=>{const a=R.appr,P=D.approach.points;return a?Math.max(P.min,P.max-P.push*a.push-(a.touched?0:P.noTouch)-P.cold*a.cold-(a.tries>3?P.slow:0)):0};
function apprSend(text,kind){const sc=R.sc,ap=sc.approach,K=D.approach.kinds;snap();const watch=text===null,[k,out,st]=apprStep(ap,R.appr,text||'',watch?'leave':kind),X=K[k],who=sc.persona.defaultSpeaker,
  fb={k:out==='open'?'ok':k==='push'||k==='other'?'ng':k==='leave'&&out==='stay'?'ok':k==='greet'||k==='chat'?'in':'wa',text:out==='open'&&k==='search'?(st.left||st.talked?X.warm:'急いでいる方や話しやすい方は、これでも答えてくれます。見ているものにふれると、もっと自然です。'):out==='open'||k!=='ask'?(k==='leave'&&out==='lost'?X.again:X.feedback):X.cold},
  said=[...R.appr.said,{text:watch?'（少し離れて、様子を見た）':text,k,out,fb:fb.text}];
 R.appr={...R.appr,...st,said};const me=watch?{t:'cu',who:'',text:'（少し離れて、様子を見た）',kind:'act'}:{t:'me',text,fbs:[fb],appr:true,got:[]};
 const act=t=>R.log.push({t:'cu',who:'',text:t,kind:'act'});
 if(out==='open'){const line=pick(sc.opening);
  if(R.appr.drill){R.log.push(me,{t:'cu',who,text:line});R.appr.end='open';return render()}
  R.stage='hear';const q=match(text).filter(isAskI);
  if(q.length&&k!=='search')send(text,null,{fb,line});else{R.log.push(me,{t:'cu',who,text:line})}
  if(sc.persona.mood.id!=='normal')R.log.push({t:'sys',text:`お客様の様子（${sc.persona.mood.label}）：${sc.persona.mood.note}`});return render()}
 R.log.push(me);if(X.lines&&!watch)R.log.push({t:'cu',who,text:pick(X.lines)});
 if(out==='lost'){act(k==='push'?D.approach.lost.push:D.approach.lost.long);R.appr.end='lost';return render()}
 if(X.act)act(X.act.replace('{target}',ap.target));if(k==='leave')act('少しすると、'+ap.signal);render()}
const APK=['touch','leave','chat','greet','search','ask','push'];
function apprView(){const sc=R.sc,ap=sc.approach,a=R.appr,e=a.end,pts=apprPts();
 const scene=`<div class="scene"><div class="date">${a.work?'PC コーナーで作業中':'PC コーナーを見回っているところ'}</div><p>${esc(a.scene)}${ap.cue?esc(ap.cue):''}</p><div class="look">${ic('people')}${esc(ap.look)}</div>${R.log.length?'':'<p class="lead">お客様は、まだこちらに話しかけていません。様子を見て、あなたから声をかけましょう。</p>'}</div>`;
 const end=e?`<div class="card pad rres ${e==='open'?(pts>=8?'ok':'wa'):'ng'}" id="cEnd" style="margin-top:16px">${ic(e==='open'?(pts>=8?'status-success':'status-warning'):'status-error',1)}<div><b>${e==='open'?`話してもらえました（${pts} / 10 点）`:'声をかける機会を逃しました'}</b><p>${esc(e==='open'?a.said[a.said.length-1].fb:D.approach.lost.tip)}</p><div class="tell" style="margin-top:10px"><b>言い方の例</b>「${esc(ap.model)}」</div></div></div>`:'';
 return `<div class="page full">${playBar(a.drill?'声かけの練習':'売り場','',a.drill)}${a.drill?'':segsHtml()}<div class="hear"><div class="hmain">${scene}
  <div class="log" id="log" aria-live="polite">${logHtml()}${end}</div>
  ${e?`<div class="foot">${e==='open'?`<button class="km1-btn" id="apGo">このまま接客を続ける</button><button class="km1-btn km1-btn--primary" id="apNext">もう 1 問</button>`:`<button class="km1-btn" id="${a.drill?'apNext':'anyone'}">別のお客様に声をかける</button><button class="km1-btn km1-btn--primary" id="apAgain">同じお客様で、もう一度</button>`}</div>`
  :`<form class="comp" id="f"><div class="top"><button class="hint" type="button" id="apHint">${ic('sparkle')}ヒント</button><span style="flex:1"></span>${a.left?'':'<button class="lk" type="button" id="apWatch">少し離れて様子を見る</button>'}</div><div class="box"><div class="field"><label for="in">${a.tries?'もうひと言、声をかける':'最初のひと言'}</label><textarea id="in" rows="2" placeholder="お客様に話しかけるように書いてください"></textarea></div><button class="say-btn" type="submit">${ic('send',1)}声をかける</button></div></form>`}</div>
  <aside class="hside"><div class="memo"><h2>お客様メモ</h2><p class="date" style="margin:8px 0 0">話してもらえると、聞けたことがここにたまります。</p></div><h2 style="margin-top:28px;margin-bottom:8px">声をかける合図</h2><ul class="pts"><li>同じ商品をじっと見ている</li><li>商品に手がふれた</li><li>値札を調べ始めた</li><li>何かを探している、首をかしげている</li></ul><button class="kn" data-kcard="flow-approach">${ic('book')}<span style="flex:1"><b>声かけ</b><span>様子を見て、店員から始める</span></span>${ic('chevron-right')}</button></aside></div></div>`}
function apprHint(){const a=R.appr,ap=R.sc.approach;R.hints++;R.log.push({t:'sys',text:a.cold&&!a.left?'ヒント：「見てるだけ」と言われたら、「ごゆっくりご覧ください」と一度引いて、様子を見ましょう。':`ヒント：お客様が見ているのは「${ap.target}」です。それにひと言ふれてみましょう。たとえば「${ap.model}」`});render()}
function anyone(drill){const last=R?.sc?.base;start(pick(D.scenarios.filter(s=>s.base!==last)).id,{drill})}
function stepsHtml(){const k=STAGE_I[R.stage]??6;
 return `<div class="steps">${STEPS.map((l,i)=>`${i?'<hr>':''}<span class="s ${i===k?'on':i<k?'done':''}"><span class="n">${i+1}</span>${l}</span>`).join('')}</div>`}
function segsHtml(){const k=STAGE_I[R.stage]??6;return `<div class="segs">${['声かけ','聞く','機種','説明','不安','締め'].map((l,i)=>`<span class="${i===k?'on':i<k?'dn':''}"><i></i>${l}</span>`).join('')}</div>`}
function playBar(title,extra='',noSteps=false){const k=STAGE_I[R.stage];
 return `<header class="bar"><a class="iconbtn" href="#home" aria-label="戻る">${ic('arrow-left')}</a><h1>${title}</h1>${extra}${k!=null&&!noSteps?stepsHtml()+`<span class="num phone-only" style="font-size:14px;color:var(--ink-secondary)">${k+1} / 6</span>`:''}</header>`}
function memoHtml(){const sc=R.sc,got=sc.needs.filter(n=>R.rev.has(n.id)).length;
 return `<ul>${sc.needs.map(n=>R.rev.has(n.id)?`<li><span class="okc">${ic('status-success',1)}</span><span>${esc(n.label)}</span></li>`:`<li class="off"><span class="dash"></span><span>${esc(NEED[n.id]||'まだ聞けていないこと')}</span></li>`).join('')}</ul>`}
function fbHtml(fbs){return (fbs||[]).map(f=>`<div class="fb ${f.k}">${ic(f.k==='ok'?'status-success':f.k==='ng'?'status-error':f.k==='wa'?'status-warning':'sparkle',f.k!=='in')}<span>${esc(f.text)}</span></div>`).join('')}
function wrongHtml(m,i){const last=R.back&&!R.log.slice(i+1).some(x=>x.t==='me');if(m.fixed)return `<div class="wrong"><span>選び直しました。この言い方は「伝わらなかった言葉」に残しました</span></div>`;
 return `<div class="wrong">${last?`<button type="button" id="fixT" aria-expanded="${!!m.pick}">意味が違って伝わった</button><button type="button" id="takeBack">取り消して言い直す</button>${m.pick?chooseHtml(m.appr):''}`:m.kept?'<span>伝わらなかった言葉に残しました</span>':`<button type="button" data-wrong="${i}">意味が違って伝わった</button>`}</div>`}
function logHtml(){return R.log.map((m,i)=>{
 if(m.t==='sys')return `<div class="lr sys"><span class="who"></span><div class="say">${esc(m.text)}</div></div>`;
 if(m.t==='me')return `<div class="lr me${m.act?' actd':''}"><span class="who">あなた</span><div><div class="say">${esc(m.text)}</div>${fbHtml(m.fbs)}${m.got&&!m.act?wrongHtml(m,i):''}</div></div>`;
 if(m.kind==='act')return `<div class="lr act"><span class="who"></span><div class="say">${esc(m.text)}</div></div>`;
 const tag={aside:'雑談',confide:'打ち明け話'}[m.kind];
 return `<div class="lr cu${m.ask?' ask':''}${m.kind?' '+m.kind:''}"><span class="who">${esc(m.who)}</span><div class="say">${tag?`<span class="ltag">${tag}</span>`:''}${esc(m.text)}</div></div>`}).join('')}
// お客様の様子：数字は出さず、打ち解け具合と持ち時間をことばで伝える / the customer's demeanor instead of a counter
function demeanor(){const st=R.st,M=D.dict.patience.moods;if(st.over)return[M.over,2];if(st.stage>=2)return[M.wrap,2];if(st.stage===1)return[M.act,1];
 if(st.rapport>=2)return[M.warm2,0];if(st.rapport===1)return[M.warm1,0];if(R.sc.persona.mood.id==='hurried')return[M.hurried,1];return[R.turn===0?M.tense:M.normal,0]}
function rapHtml(){const [t,lv]=demeanor();return `<span class="rap lv${lv}" aria-live="polite"><span>お客様の様子</span><b>${esc(t)}</b></span>`}
function knowCards(){const ids=(R.sc.remember||[]).map(r=>r.knowledgeId);return [...new Set(ids)].map(id=>D.knowledge.items.find(k=>k.id===id)).filter(Boolean)}
function hear(){const sc=R.sc,left=!R.st.over,got=sc.needs.filter(n=>R.rev.has(n.id)).length,kc=knowCards();
 const comp=R.pending?`<form class="comp" id="f"><div class="top"><span>お客様の質問に答えてください</span></div><div class="box"><div class="field"><label for="in">お客様への答え</label><textarea id="in" rows="2" placeholder="例：大学の案内を一緒に確認しましょう"></textarea></div><button class="say-btn" type="submit">${ic('send',1)}答える</button></div></form>`
  :`<form class="comp" id="f"><div class="top"><button class="hint" type="button" id="hint">${ic('sparkle')}ヒント</button>${rapHtml()}<span style="flex:1"></span><button class="lk" type="button" id="toCmp">提案に進む</button></div>
   ${left?actsHtml()+`<div class="box"><div class="field"><label for="in">お客様にかける言葉</label><textarea id="in" rows="2" placeholder="例：どんなことにお使いになりますか？"></textarea></div><button class="say-btn" type="submit">${ic('send',1)}話す</button></div>`:`<div class="fb in" style="font-size:14px">${ic('sparkle')}<span>お客様は提案を待っています。「提案に進む」で機種を選びましょう。</span></div>`}</form>`;
 return `<div class="page full">${playBar(esc(sc.title))}<div class="stick">${segsHtml()}
 <div class="memobar"><button type="button" id="memoT" aria-expanded="${R.memo}"><b>お客様メモ</b><span class="num" style="font-size:13px;color:var(--ink-secondary)">${got} / ${sc.needs.length} 件</span>${meter(100*got/sc.needs.length,'g')}${ic(R.memo?'chevron-down':'chevron-right')}</button>${R.memo?`<div class="memo">${memoHtml()}</div>`:''}</div></div>
 <div class="hear"><div class="hmain"><div class="persona">${av(sc.base,52)}<div style="flex:1;min-width:0"><b style="font-size:16px">${esc(sc.summary)}</b><div class="date">${esc(sc.situation)}</div></div></div>
  <div class="log" id="log" aria-live="polite">${logHtml()}</div>${comp}</div>
  <aside class="hside"><div class="memo"><h2>お客様メモ <span class="num" style="font-size:14px;font-weight:400;color:var(--ink-secondary)"><b style="font-size:18px;color:var(--ink)">${got}</b> / ${sc.needs.length} 件</span></h2><div style="margin-top:8px">${meter(100*got/sc.needs.length,'g')}</div>${memoHtml()}</div>
  <h2 style="margin-top:28px;margin-bottom:8px">この場面で使う知識 <span style="font-size:12px;font-weight:400;color:var(--ink-secondary)">${kc.length} 枚</span></h2>
  ${kc.map(k=>`<button class="kn" data-kcard="${k.id}">${ic('book')}<span style="flex:1"><b>${esc(k.title)}</b><span>${esc(k.summary.slice(0,34))}${k.summary.length>34?'…':''}</span></span>${ic('chevron-right')}</button>`).join('')}</aside></div></div>`}
// 直前のひと言を取り消せるように、話す前の状態を残す / keep the state before each line so it can be taken back
const SNAP=['stage','appr','turn','st','asked','rev','log','utt','asks','done','pending','dodged'];
const copyV=v=>v instanceof Set?new Set(v):Array.isArray(v)?[...v]:v&&typeof v==='object'?{...v}:v;
function snap(){R.back=Object.fromEntries(SNAP.map(k=>[k,k==='pending'?R[k]:copyV(R[k])]))}
function takeBack(){if(!R.back)return;const last=R.log.filter(m=>m.t==='me').pop();Object.assign(R,R.back);R.back=null;render();const f=$('#in');if(f){f.value=last?last.text:'';f.focus()}}
function send(text,force,pre){const sc=R.sc;if(!pre)snap();let say=text,head=pre?{fb:pre.fb}:null,dodge=false;
 // お客様の質問に答える番。答えに続けて質問したら、その質問も聞き取る。答えずに質問だけ返したら、お客様が一度だけ聞き直す
 // Answering the customer: a follow-up question in the same line is heard too; a dodged question is asked once more
 if(R.pending){const a=R.pending,j=judge(a,text),q=R.stage==='explain'?'':askPart(text),qi=force?[force]:q?match(q).filter(isAskI):[];
  dodge=!j.score&&!j.ng&&qi.length>0&&!R.dodged.has(a.id);
  if(dodge){R.dodged.add(a.id);head={fb:{k:'wa',text:'お客様の質問にまだ答えていません。先に答えてから聞くと、話がかみ合います。'}}}
  else{R.asks.push({a,j,text});R.done.add(a.id);R.pending=null;head={fb:{k:['ng','wa','ok'][j.score],text:j.feedback},model:a.model};
   if(!qi.length){R.log.push({t:'me',text,fbs:[head.fb]});R.log.push({t:'sys',text:'お手本：'+a.model,ex:R.stage==='explain'});return render()}}
  say=q||text}
 R.turn++;const r=reply(sc,say,R.asked,R.rev,R.turn,R.st,force),newly=r.reveals.filter(x=>!R.rev.has(x)&&sc.needs.some(n=>n.id===x)),again=r.intents.some(i=>isAskI(i)&&R.asked.has(i));
 r.intents.forEach(i=>R.asked.add(i));r.reveals.forEach(x=>R.rev.add(x));R.st=r.state;
 const fbs=[...(head?[head.fb]:[]),...[...new Set(newly)].filter(x=>x!=='story').map(x=>({k:'ok',text:`${NEED[x]||'要望'}を聞けました`}))];
 r.notes.forEach(n=>{if(n.quality==='weak'||n.quality==='tip')fbs.push({k:'wa',text:n.feedback});else if(n.quality==='miss')fbs.push({k:'ng',text:n.feedback});else if(n.quality==='info')fbs.push({k:'in',text:n.feedback});else if(!n.intent&&n.feedback)fbs.push({k:'ok',text:n.feedback});else if(!newly.length&&n.feedback&&n.intent)fbs.push({k:'in',text:n.feedback})});
 R.utt.push({pre:!!pre,text:say,intents:r.intents,notes:r.notes,newly,again});
 const lost=!r.intents.length&&!force;if(lost)keepWord(say,'（聞き取れず）');
 R.log.push({t:'me',text,fbs,got:r.intents,kept:lost,act:/^（.*）$/.test(text),appr:!!pre});if(pre)R.log.push({t:'cu',who:sc.persona.defaultSpeaker,text:pre.line});if(head?.model)R.log.push({t:'sys',text:'お手本：'+head.model});r.lines.forEach(l=>R.log.push({t:'cu',who:l.speaker,text:l.text,kind:l.kind}));
 // お客様が雑談や打ち明け話をした回は、逆質問を次に回す / hold the customer's question while they chat
 if(dodge&&!R.st.over){R.log.push({t:'cu',who:R.pending.speaker||sc.persona.defaultSpeaker,text:'それで、さっきの質問なんですけど…。'+R.pending.line,ask:true});return render()}
 if(dodge)R.pending=null;
 const a=head||r.lines.some(l=>l.kind&&l.kind!=='follow')||R.st.over?null:nextAsk(sc,R.turn,r.intents,R.done);if(a&&R.turn>=2){R.pending=a;R.log.push({t:'cu',who:a.speaker||sc.persona.defaultSpeaker,text:a.line,ask:true})}
 render()}
function hint(){const sc=R.sc,need=sc.needs.filter(n=>!R.rev.has(n.id)).sort((a,b)=>b.weight-a.weight)[0];
 if(R.st.aside>=0){R.hints++;R.log.push({t:'sys',text:'ヒント：お客様が雑談をしています。「そうなんですね」「いいですね」とひと言受け止めてから、本題に戻りましょう。'});return render()}
 if(need&&need.via==='rapport'){R.hints++;R.log.push({t:'sys',text:`ヒント：大事なことは聞けています。雑談で打ち解けると、お客様が自分から話してくれることがあります。たとえば「${D.intents.find(i=>i.id==='chat_life').model}」`});return render()}
 if(!need){R.log.push({t:'sys',text:'ヒント：大事なことは聞けています。「提案に進む」で機種を選びましょう。'});return render()}
 const iid=Object.keys(sc.responses).find(k=>(sc.responses[k].reveals||[]).includes(need.id)&&D.intents.some(i=>i.id===k&&(i.kind||'ask')==='ask'&&i.defaultQuality!=='weak'));
 const it=D.intents.find(i=>i.id===iid);R.hints++;
 R.log.push({t:'sys',text:`ヒント：「${NEED[need.id]||'要望'}」をまだ聞けていません。${it?`たとえば「${it.model}」`:''}`});render()}

// 伝わらなかった言葉：この端末にだけ残し、まとめて写せる。DB の言い方の例を増やすのに使う
// Words the app misread: kept on this device only, copied out by hand to grow the DB
const lab=i=>(D.intents.find(x=>x.id===i)||{}).label||i;
function keepWord(text,got){ST.words=(ST.words||[]).filter(w=>w.text!==text);ST.words.push({text,got,scene:R.sc.title,t:Date.now()});ST.words=ST.words.slice(-300);save()}
const wordsText=()=>(ST.words||[]).map(w=>`${w.text}\t${w.got}\t${w.scene}`).join('\n');
function wordsCard(){const W=ST.words||[];if(!W.length)return '';return `<div class="card pad words"><div class="date">伝わらなかった言葉</div><b style="font-size:16px">${W.length} 件</b><ul>${W.slice(-3).reverse().map(w=>`<li>「${esc(w.text)}」<span>${esc(w.got)}</span></li>`).join('')}</ul><p>この端末にだけ残っています。まとめて写して開発側に渡すと、聞き取れるようになります。</p><div style="display:flex;gap:8px"><button class="km1-btn" id="wcopy">${ic('document')}まとめて写す</button><button class="km1-btn km1-btn--subtle" id="wclear">一覧を空にする</button></div></div>`}

/* 見せる・触ってもらう */
const ACTS=['show_task','show_tag','show_screen','show_touch','show_weight'],ACTL={show_task:'タスクマネージャーを見せる',show_tag:'値札を一緒に見る',show_screen:'画面を見比べてもらう',show_touch:'キーボードを触ってもらう',show_weight:'実機を持ってもらう'};
const actsHtml=()=>`<div class="acts" role="group" aria-label="見せる・触ってもらう">${ACTS.map(a=>`<button type="button" class="act${R.asked.has(a)?' did':''}" data-act="${a}">${ACTL[a]}</button>`).join('')}</div>`;

/* 売り場の機種で選ぶ：機種 DB の本物の機種を、お客様の条件に当てる（価格は DB にないので値札で確かめる） */
const HARD=new Set(['minMem','minTier','needGpu','office','needIntel','needCopilot','needPro']);
function judgeReal(m,k){const c=mcpu(m.cpu),o=[],add=(key,l,st,t)=>o.push({key,l,st,t}),num=(key,l,v,ok,t)=>add(key,l,v==null?'unk':ok?'ok':'ng',v==null?'未確認（店頭で確かめる）':t);
 for(const [key,v] of Object.entries(k)){
  if(key==='minMem')num(key,'メモリ',m.memoryGB,m.memoryGB>=v,`${m.memoryGB} GB（${v} GB 以上）`);
  else if(key==='minTier')num(key,'性能',c.tier,c.tier>=v,m.cpu);
  else if(key==='minSsd')num(key,'保存容量',m.storageGB,m.storageGB>=v,`${gb(m.storageGB)}（${gb(v>=1000?1024:v)} 以上）`);
  else if(key==='maxWeight')kindOf(m)==='desk'?add(key,'重さ','ng','持ち運べない形'):num(key,'重さ',m.weightKg,m.weightKg<=v,`約 ${m.weightKg} kg（${v} kg まで）`);
  else if(key==='minSize')num(key,'画面',m.display.inch,m.display.inch>=v,`${m.display.inch} 型（${v} 型以上）`);
  else if(key==='maxSize')num(key,'大きさ',m.display.inch,m.display.inch<=v,`${m.display.inch} 型（${v} 型まで）`);
  else if(key==='needGpu'&&v)m.gpu&&c.arch==='Arm'?add(key,'GPU','unk',m.gpu+'。Arm なので、使うソフトが動くか確かめる'):add(key,'GPU',m.gpu?'ok':'ng',m.gpu||'専用 GPU なし');
  else if(key==='needDisc'&&v)num(key,'CD・DVD',m.opticalDrive,m.opticalDrive,m.opticalDrive?'ドライブあり':'ドライブなし');
  else if(key==='needTouch'&&v)num(key,'タッチ',m.display.touch,m.display.touch,m.display.touch?'対応':'なし');
  else if(key==='needCopilot'&&v)num(key,'Copilot+ PC',m.copilotPlus,m.copilotPlus,m.copilotPlus?'対応':'対応なし');
  else if(key==='needIntel'&&v)num(key,'CPU のメーカー',c.vendor,c.vendor==='Intel',m.cpu);
  else if(key==='appsCheck'&&v)num(key,'ソフトの動作',c.arch,c.arch!=='Arm',c.arch==='Arm'?'Arm なので動作を確かめる':'Intel・AMD');
  else if(key==='minBattery')m.batteryVideoHours==null&&m.batteryOther?add(key,'電池','unk',`${m.batteryOther.hours} 時間（${m.batteryOther.how}）。測り方が違うので比べにくい`):num(key,'電池',m.batteryVideoHours,m.batteryVideoHours>=v,`約 ${m.batteryVideoHours} 時間（${v} 時間以上）`);
  else if(key==='office'&&v!=='none')num(key,'Office',m.office,!/^なし/.test(m.office||''),m.office);
  else if(key==='needPro'&&v)add(key,'Windows','unk','Home か Pro かを店頭で確かめる')}
 // 用途に専用 GPU が要らないお客様には、ゲーミングや制作向けは過剰と見る
 if(m.gpu&&!k.needGpu)add('over','用途とのつり合い','ng','専用 GPU 付きで、使い方に対して性能が余る');
 // GPU 付きは数が少ないので、メモリと保存容量だけ届かない機種は「惜しい」とみる（増設や注文時の変更で補えることがある）
 const ng=o.filter(x=>x.st==='ng'),soft=k.needGpu&&ng.every(x=>x.key==='minSsd'||(x.key==='minMem'&&m.memoryGB>=16));return{m,o,fit:!ng.length?(o.some(x=>x.key==='needDisc'&&x.st==='unk')?1:2):soft||(ng.length===1&&!HARD.has(ng[0].key))?1:0,unk:o.filter(x=>x.st==='unk').length}}
function realPool(){const st=ST.shop||'all';return allModels().filter(x=>!x.os).filter(x=>!x.original||(st!=='all'&&x.original.store===st)).map(m=>judgeReal(m,R.sc.proposal.rules||{}))}
const some=(a,n)=>shuf(a.length).slice(0,n).map(i=>a[i]);
function realNew(){const P=realPool(),g=some(P.filter(x=>x.fit===2),2),near=some(P.filter(x=>x.fit===1),2),bad=some(P.filter(x=>x.fit===0),6-g.length-near.length),L=[...g,...near,...bad];R.real={L:shuf(L.length).map(i=>L[i]),pick:null}}
const STL={ok:['status-success','合う'],ng:['status-error','合わない'],unk:['status-warning','要確認']};
function real(){const sc=R.sc,z=R.real,P=realPool(),good=P.filter(x=>x.fit===2),done=z.pick!=null,x=done?z.L[z.pick]:null,V={2:['status-success','条件に合います','ok'],1:['status-warning','ひとつ惜しいところがあります','wa'],0:['status-error','このお客様には合いません','ng']};
 const stores=[...new Set(allModels().map(m=>m.original?.store).filter(Boolean))];
 return `<div class="page full"><header class="bar"><button class="iconbtn" id="realBack" aria-label="結果に戻る">${ic('arrow-left')}</button><h1>売り場の機種で選ぶ</h1></header><div class="scroll"><div class="rcond"><b>お客様の条件</b><div class="conds">${(sc.proposal.conditions||[]).filter(c=>c.key!=='budget'&&c.key!=='stock').map(condChip).join('')}</div>
  <label class="rsel">扱う機種 <select id="shopSel"><option value="all">通常モデルだけ</option>${stores.map(s=>`<option${ST.shop===s?' selected':''} value="${esc(s)}">通常モデルと ${esc(s)} のオリジナル</option>`).join('')}</select></label></div>
  ${x?`<div class="card pad rres ${V[x.fit][2]}" aria-live="polite">${ic(V[x.fit][0],1)}<div><b>${esc(x.m.name)}：${V[x.fit][1]}</b><p>${x.fit===2?'価格と在庫は DB にないので、値札と在庫を確かめてからすすめます。':(x.fit===1?'気になるところは「':'合わない理由は「')+x.o.filter(y=>y.st==='ng'||(x.fit===1&&y.key==='needDisc'&&y.st==='unk')).map(y=>`${y.l}：${y.t}`).join('」「')+'」です。'}${x.unk?' 「要確認」の項目は、実機か仕様表で確かめましょう。':''}</p></div></div>`:'<p class="date" style="margin:0 0 14px;font-size:15px">この 6 台から、最初にお見せする 1 台を選んでください。</p>'}
  <div class="rgrid">${z.L.map((y,i)=>{const m=y.m;return `<button class="card rcard${z.pick===i?' on':''}" data-real="${i}"${done?' disabled':''}><span class="date">${esc(m.mk)}</span><b>${esc(m.name)}</b><span class="rpn">${esc(m.partNumber||'')}${m.original?` ・ ${esc(m.original.store)}${m.original.confirmed===false?'の専用型番':'オリジナル'}`:''}</span>
   ${done?`<span class="rj">${y.o.map(q=>`<span class="st-${q.st==='unk'?'warn':q.st}">${ic(STL[q.st][0],1)}<span>${esc(q.l)}：${esc(q.t)}</span></span>`).join('')}</span>`:`<span class="rs">${esc(m.cpu)}<br>メモリ ${gb(m.memoryGB)}・${stx(m)}<br>${m.display.inch} 型・${kg(m.weightKg)}<br>CD・DVD ${m.opticalDrive==null?'未確認':m.opticalDrive?'あり':'なし'}${m.gpu?'<br>'+esc(m.gpu):''}</span>`}</button>`}).join('')}</div>
  ${!good.length?'<p class="date" style="margin-top:16px;font-size:14px">機種 DB の中に、条件をすべて満たす機種がありません。惜しい機種から、足りないところをどう補うかを考えましょう。</p>':''}</div>
  <div class="foot"><span class="msg">${done?`機種 DB の中で条件に合うのは <b>${good.length}</b> 機種`:''}</span>${done&&good.length?`<button class="km1-btn" id="realAll">合う機種を比べる</button>`:''}<button class="km1-btn km1-btn--primary" id="realNew">${done?'別の 6 台で選ぶ':'6 台を入れ替える'}</button></div></div>`}

/* 比べる */
// 比べる条件が、どの要望から来ているか。聞けていなければ、その条件は「まだ聞けていない」と見せる
// Which need each condition comes from; an unheard one is shown as such instead of giving the answer away
const FROM={budget:['budget'],weight:['carry','place','who'],office:['office','use','school'],size:['eyes','carry','school'],sizemax:['place'],arm:['printer','apps','software'],battery:['carry'],copilot:['interest'],stock:['urgent','deadline'],disc:['disc'],ssd:['storage','use'],gpu:['use'],monitor:['monitor'],pro:['network'],touch:['kids','school','use'],mem:['use','users'],tier:['use','users']};
const heard=c=>{const L=(FROM[c.key]||[]).filter(x=>R.sc.needs.some(n=>n.id===x));return !L.length||L.some(x=>R.rev.has(x))};
const condText=c=>heard(c)?c.text:'まだ聞けていません';
const condChip=c=>heard(c)?`<span class="cond">${ic('status-success',1)}${esc(c.text)}</span>`:`<span class="cond off">${ic('status-warning',1)}${esc(c.label)}：まだ聞けていません</span>`;
const DOT=['#038387','#7a7574','#4f6bed'];
const sIc={ok:['status-success','合う'],warn:['status-warning','注意'],ng:['status-error','合わない']};
function compare(){const sc=R.sc,C=sc.proposal.candidates,conds=sc.proposal.conditions||[],narrow=matchMedia('(max-width:899px)').matches;
 let cols=C.map((c,i)=>({c,i}));
 if(narrow){const a=cols.find(x=>x.c.id===R.pickId)||cols[0];const others=cols.filter(x=>x!==a);const b=others.find(x=>x.c.id===R.cmpB)||others[0];cols=[a,b]}
 let keys=conds.map(c=>c.key);if(R.diffOnly)keys=keys.filter(k=>new Set(cols.map(x=>x.c.checks.find(y=>y.key===k)?.status)).size>1);
 const n=conds.length,okc=c=>c.checks.filter(x=>x.status==='ok').length;
 const tmpl=`grid-template-columns:${narrow?'':'170px '}repeat(${cols.length},minmax(0,1fr))`;
 const head=(narrow?'':`<div class="c rh head" style="display:flex;align-items:flex-end;font-size:12px;color:var(--ink-secondary)">お客様にとって<br>大事な順</div>`)+cols.map(({c,i})=>`<div class="c head" style="border-left:${narrow&&cols[0].c===c?'0':''}"><button class="hc${R.pickId===c.id?' on':''}" data-pickc="${c.id}" aria-pressed="${R.pickId===c.id}"><span class="nm"><i style="background:${DOT[i]}"></i>${esc(c.name)}${R.pickId===c.id?'<span class="honmei">本命</span>':''}</span><div class="pr">${esc(c.price)}</div><div class="ft">条件に <b style="color:var(--ink);font-size:14px">${okc(c)}</b> / ${n} 合う</div><div class="sg">${conds.map((_,k)=>`<i class="${k<okc(c)?'on':''}"></i>`).join('')}</div>${R.staffMemo?`<div class="ft" style="margin-top:6px">${esc(c.feedback)}</div>`:''}</button></div>`).join('');
 const rows=keys.map(k=>{const cd=conds.find(x=>x.key===k);
  const cells=cols.map(({c},ci)=>{const ck=c.checks.find(x=>x.key===k)||{};const [ii,l]=sIc[ck.status]||sIc.ok;
   return `<div class="c${R.pickId===c.id?' sel':''}" style="${narrow&&ci===0?'border-left:0':''}"><div class="v"><b>${esc(ck.value)}</b><small class="st-${ck.status}">${ic(ii,1)}${narrow?'':l}</small></div><div class="note">${esc(ck.note)}</div></div>`}).join('');
  return (narrow?`<div class="c rh" style="grid-column:1/-1;background:var(--surface-subtle);padding:8px 12px"><b style="display:inline">${esc(cd.label)}</b> <span>${esc(condText(cd))}</span></div>`:`<div class="c rh"><b>${esc(cd.label)}</b><span>${esc(condText(cd))}</span></div>`)+cells}).join('');
 const p=C.find(c=>c.id===R.pickId);const sh=p?p.name.split(' ').pop():'';
 const msg=p?`<b>${esc(sh)}</b> は ${n} つの条件${okc(p)===n?'すべてに合います。':`のうち ${okc(p)} つに合います。`}`:'本命にする機種を選んでください（見出しをタップ）。';
 return `<div class="page full">${playBar(`${narrow?cols.length+' 台を比べる':'パソコンを比べる'}<span class="sub">${narrow?'':C.length+' 台'}</span>`,`${narrow?`<button class="km1-btn km1-btn--subtle" id="swap" style="color:var(--brand-ink);font-weight:700">入れ替える</button>`:`<button class="tg" id="diffOnly" aria-pressed="${R.diffOnly}"><i></i>違いがある行だけ</button><button class="tg" id="staffMemo" aria-pressed="${R.staffMemo}"><i></i>店員メモ</button>`}`,!narrow)}${segsHtml()}
 <div class="scroll"><div class="conds">${narrow?'':'<span style="font-size:12px;font-weight:700;color:var(--ink-secondary)">お客様の条件</span>'}${conds.map(condChip).join('')}</div>
 <div class="card cmp" style="${tmpl}">${head}${rows}</div>
 <div class="legend"><span class="st-ok">${ic('status-success',1)}合う</span><span class="st-warn">${ic('status-warning',1)}注意</span><span class="st-ng">${ic('status-error',1)}合わない</span></div></div>
 <div class="foot"><span class="msg">${msg}</span><button class="km1-btn km1-btn--primary" id="toExplain">${p?esc(sh)+' の説明へ':'本命を選ぶ'}</button></div></div>`}
/* 説明の順番 */
function explain(){const sc=R.sc,T=sc.proposal.talkPoints,p=sc.proposal.candidates.find(c=>c.id===R.pickId);
 const ask=R.pending?`<div class="card pad" style="margin-bottom:20px"><div class="lr cu ask" style="margin:0"><span class="who">${esc(R.pending.speaker||sc.persona.defaultSpeaker)}</span><div class="say">${esc(R.pending.line)}</div></div>
  <form id="f" style="margin-top:12px" class="box"><div class="field"><label for="in">お客様への答え</label><textarea id="in" rows="2"></textarea></div><button class="say-btn" type="submit">${ic('send',1)}答える</button></form></div>`:'';
 const lastAsk=R.asks.length&&R.asks[R.asks.length-1].stage==='explain'?'':'';
 return `<div class="page full">${playBar(esc(sc.title))}${segsHtml()}<div class="scroll" style="max-width:820px">
 ${ask}${R.log.slice(-1).some(m=>m.ex)&&!R.pending?`<div class="card pad" style="margin-bottom:20px">${logHtml.call(null).split('<div class="lr').slice(-2).map(x=>'<div class="lr'+x).join('')}</div>`:''}
 <h2 style="font:700 20px/28px var(--font-sans);margin:0 0 4px">「${esc(p.name)}」の何から話しますか</h2><p class="date" style="margin:0 0 16px">話す順にタップして、2 つ選びます。お客様の使い方に効くことから話すと伝わります。</p>
 <div class="pick">${T.map(t=>{const k=R.order.indexOf(t.id);return `<button class="tp${k>=0?' on':''}" data-tp="${t.id}"><i>${k>=0?k+1:''}</i>${esc(t.text)}</button>`}).join('')}</div></div>
 <div class="foot"><span class="msg">${R.order.length} / 2 選びました</span><button class="km1-btn km1-btn--primary" id="toConcern">この順で話す</button></div></div>`}
/* 不安への対応 */
function concern(){const sc=R.sc;
 return `<div class="page full">${playBar(esc(sc.title))}${segsHtml()}<div class="scroll" style="max-width:820px">
 <div class="lr cu ask" style="margin-bottom:16px"><span class="who">${esc(sc.concern.speaker||sc.persona.defaultSpeaker)}</span><div class="say">${esc(sc.concern.line)}</div></div>
 <h2 style="font:700 20px/28px var(--font-sans);margin:0 0 12px">どう答えますか</h2><div class="pick">${sc.concern.options.map(o=>`<button class="tp" data-con="${o.id}">${esc(o.text)}</button>`).join('')}</div></div></div>`}
/* 締め：帰る・相談する・比べる・決めるお客様に、自由な言葉で答える。1 回目が惜しいときは、もう一度だけ話せる */
const cPat=id=>D.closing.patterns.find(p=>p.id===id);
const cJudge=(p,t)=>judge({...p,ng:[...(p.ng||[]),D.closing.pressure]},t);
const cPushy=(p,t)=>{const n=norm(t,false);return[...(p.ng||[]),D.closing.pressure].some(g=>g.keywords.some(k=>n.includes(norm(k,false))))};
const closePts=()=>{const c=R.close;return!c||!c.end?0:c.j.score===2?(c.tries.length===1?10:8):c.j.score===1?5:0};
function closeOpen(sc,drill){const c=sc.closing;R.close={id:c.id,line:c.line,again:c.again,who:sc.closing.speaker||sc.persona.defaultSpeaker,tries:[],j:null,end:false,drill:!!drill};R.stage='close'}
function closeSend(text){const c=R.close,p=cPat(c.id);if(c.end)return;const bad=cPushy(p,text);c.tries.push(text);c.j=bad?cJudge(p,text):cJudge(p,c.tries.join('。'));
 c.end=bad||c.j.score===2||c.tries.length>=2;render();const f=$('#in');if(f)f.focus();const e=$('#cEnd');if(e)e.scrollIntoView({block:'nearest'})}
function close(){const c=R.close,p=cPat(c.id),sc=R.sc,q=c.j?.score,O=D.closing.outcome,o=c.end&&(O[c.id]||O.default)[q],K=['ng','wa','ok'][q];
 const cu=(t,ask)=>`<div class="lr cu${ask?' ask':''}"><span class="who">${esc(c.who)}</span><div class="say">${esc(t)}</div></div>`,me=(t,f)=>`<div class="lr me"><span class="who">あなた</span><div><div class="say">${esc(t)}</div>${f||''}</div></div>`;
 return `<div class="page full">${playBar(c.drill?'締めの練習':esc(sc.title),'',c.drill)}${c.drill?'':segsHtml()}<div class="scroll" style="max-width:820px">
 ${c.drill?`<p class="date" style="margin:0 0 12px">${esc(sc.summary)}　説明が終わり、最後のひと言です。</p>`:''}
 <div class="log" aria-live="polite" style="padding:0">${cu(c.line,!c.tries.length)}
 ${c.tries.map((t,i)=>me(t,i===c.tries.length-1?fbHtml([{k:K,text:c.j.feedback}]):'')+(i===0&&(c.tries.length>1||!c.end)?cu(c.again,!c.end):'')).join('')}
 ${c.end?cu(p.react[q]):''}</div>
 ${c.end?`<div class="card pad rres ${['ng','wa','ok'][q]}" id="cEnd" style="margin-top:16px">${ic(['status-error','status-warning','status-success'][q],1)}<div><b>${esc(o[0])}</b><p>${esc(o[1])}</p></div></div>
  <div class="card pad"><div class="date">押さえたいこと</div><ul class="cpt">${p.points.map(x=>{const h=x.keywords.some(k=>norm(c.tries.join('。'),false).includes(norm(k,false)));return `<li class="${h?'on':''}">${h?ic('status-success',1):'<span class="dash"></span>'}<span>${esc(x.label)}</span></li>`}).join('')}</ul><div class="tell"><b>言い方の例</b>「${esc(p.model)}」</div></div>`
 :`<form class="comp" id="f" style="padding:16px 0 0;background:none;border-top:0;position:static"><div class="box"><div class="field"><label for="in">${c.tries.length?'もうひと言、伝えましょう':'どう答えますか'}</label><textarea id="in" rows="3" placeholder="お客様に話すように書いてください"></textarea></div><button class="km1-btn km1-btn--primary">${ic('send',1)}話す</button></div></form>`}</div>
 ${c.end?`<div class="foot">${c.drill?`<button class="km1-btn" data-start="${sc.id}">この場面を最初から</button><button class="km1-btn km1-btn--primary" id="cNext">もう 1 問</button>`:`<button class="km1-btn km1-btn--primary" id="toResult">結果を見る</button>`}</div>`:''}</div>`}
function drill(){const last=R?.close?.drill?R.close.id:null,A=D.scenarios.filter(s=>s.closing.id!==last);const sc=pick(A);
 R={sc,stage:'close',turn:0,st:newState(),asked:new Set,rev:new Set,log:[],utt:[],asks:[],done:new Set,pending:null,order:[],concern:null};closeOpen(sc,true)}
/* 結果 */
// 雑談の点（0〜1）：時間がないお客様には雑談しないほど良い。ほかは打ち解けるほど良く、雑談しすぎると下がる
function rapScore(){const sc=R.sc,st=R.st;if(sc.persona.mood.id==='hurried')return st.chats===0?1:st.chats===1?.5:0;
 return Math.max(0,(st.rapport>=2?1:st.rapport===1?.5:0)-(st.nudged?.5:0))}
function scoreOf(){const sc=R.sc,cov=coverage(sc,R.rev),q=R.utt.flatMap(u=>u.notes.filter(n=>(n.intent&&kindOfI(n.intent)!=='chat')||n.quality==='miss').map(n=>n.quality)),qr=q.length?q.filter(x=>x==='key'||x==='good').length/q.length:0;
 const ak=R.asks.length?R.asks.reduce((a,x)=>a+x.j.score,0)/(2*R.asks.length):qr,rp=rapScore();
 const h=Math.max(0,Math.round(cov*21+qr*3+ak*3+rp*3)-(R.st.over?3:0)),pk=sc.proposal.candidates.find(c=>c.id===R.pickId),pr=pk?.fit===2?25:pk?.fit===1?12:0;
 const T=sc.proposal.talkPoints,f=T.find(t=>t.id===R.order[0]),s2=T.find(t=>t.id===R.order[1]);
 const ex=(f?(f.bestFirst?9:f.relevant?4:0):0)+(s2&&s2.relevant?6:0),co=(R.concern?.score||0)*5,cl=closePts(),ap=apprPts();
 return{ap,h,pr,ex,co,cl,tot:ap+h+pr+ex+co+cl}}
function finish(){const s=scoreOf();R.score=s;const prev=ST.records.filter(r=>r.sid===R.sc.id).slice(-1)[0];R.prev=prev?prev.score:null;
 ST.records.push({sid:R.sc.id,base:R.sc.base,score:s.tot,t:Date.now(),missed:R.sc.needs.filter(n=>!R.rev.has(n.id)&&n.weight>=2).map(n=>n.id)});save();R.stage='result';render()}
const verdict=t=>t>=80?'良い接客です':t>=60?'あと一歩です':'基本から見直しましょう';
function nextPoints(){const sc=R.sc,out=[],s0=apprPts();
 sc.needs.filter(n=>!R.rev.has(n.id)).sort((a,b)=>b.weight-a.weight).slice(0,2).forEach(n=>{out.push({warn:1,t:`${NEED[n.id]||'要望'}を聞き逃しました`,s:n.label})});
 const T=sc.proposal.talkPoints,b=T.find(t=>t.bestFirst);if(b&&R.order[0]!==b.id&&out.length<2)out.push({warn:1,t:'最初の説明は、お客様の使い方に効くことから',s:b.text});
 const rp=rapScore(),hu=sc.persona.mood.id==='hurried';
 if(R.st.over)out.unshift({warn:1,t:'お客様を待たせすぎました',s:'様子が変わったら、聞くことを絞って提案へ。同じことのくり返しや、伝わらない聞き方は時間を使います。'});
 else if(R.st.stage>=1)out.push({warn:1,t:R.st.stage>=2?'お客様は提案を待っていました':'お客様がそわそわしていました',s:'しぐさや「そろそろ…」に気づいたら、聞くことを絞って提案に進みましょう。'});
 if(rp<1&&out.length<2)out.push({warn:1,t:hu?'時間がないお客様に雑談が多めでした':R.st.nudged?'雑談が長くなりました':'雑談で打ち解けましょう',s:hu?'用件から聞いて、やりとりを短くまとめましょう。':R.st.nudged?'ひと言受け止めたら、使い方の話に戻しましょう。':'天気や今日のこと、お客様の暮らしを少し聞くと、自分から話してくれることがあります。'});
 else if(R.st.confided&&out.length<3)out.push({warn:0,t:'雑談で打ち解けられました',s:'お客様が自分から「'+(sc.needs.find(n=>n.id==='story')||{label:''}).label.replace(/（雑談から）$/,'')+'」と話してくれました。'});
 if(R.appr){const bad=R.appr.said.find(x=>x.k==='push'||x.k==='search'||(x.k==='ask'&&x.out!=='open'));if(s0<8&&bad)out.unshift({warn:1,t:'声かけ：見ているものにふれてから',s:bad.fb});else if(s0>=9)out.push({warn:0,t:'声かけで、自然に話を始められました',s:'様子を見て、店員から声をかけられました。'})}
 if(R.close?.end){const p=cPat(R.close.id),q=R.close.j.score,o=(D.closing.outcome[p.id]||D.closing.outcome.default)[q];if(q<2&&out.length<3)out.push({warn:1,t:`締め：${o[0]}`,s:o[1]});else if(q===2)out.push({warn:0,t:`締め：${o[0]}`,s:o[1]})}
 // 聞けた要望と、それを引き出した質問の説明を組にする / pair the need with the note of the question that got it
 let g=null;for(const u of R.utt)for(const x of u.newly){const n=x!=='story'&&u.notes.find(n=>n.quality==='key'&&n.intent&&n.feedback&&(sc.responses[n.intent]?.reveals||[]).includes(x));if(n&&!g)g={x,n}}
 if(g)out.push({warn:0,t:`${NEED[g.x]||'要望'}を聞けました`,s:g.n.feedback});
 return out}
function result(){const sc=R.sc,s=R.score,d=R.prev==null?null:s.tot-R.prev;
 const met=(icn,l,v,m)=>`<div class="card pad met"><div class="k">${ic(icn)}${l}</div><div class="vv"><b class="num">${v}</b> <span>/ ${m}</span></div>${meter(100*v/m,v===m?'g':'')}</div>`;
 const np=nextPoints();
 return `<div class="page full"><header class="bar"><a class="iconbtn" href="#home" aria-label="戻る">${ic('arrow-left')}</a><h1>練習の結果</h1></header><div class="scroll"><div class="two eq">
 <div><div class="accent hero">${ring(s.tot,150,14,'var(--brand)').replace(/font-size:\d+px">(\d+)<\/b>/,'font-size:52px">$1<br><span style="font-size:13px;font-weight:400;color:var(--ink-secondary)">/ 100 点</span></b>')}<div><div style="color:var(--brand-ink);font-weight:700;font-size:14px">${esc(sc.title)}</div><div class="verd">${verdict(s.tot)}</div>${d!=null?`<span class="plus" style="${d<0?'background:var(--warning-tint);color:var(--warning-ink)':''}">前回から ${d>=0?'+':''}${d} 点</span>`:''}</div></div>
  <div class="mets">${met('people','声かけ',s.ap,10)}${met('chat','ヒアリング',s.h,30)}${met('people','機種の提案',s.pr,25)}${met('list','説明の順番',s.ex,15)}${met('status-success','不安への対応',s.co,10)}${met('chat','締め',s.cl,10)}</div></div>
 <div><div class="lbl" style="margin-top:0"><span>次に意識すること</span></div><div class="card"><ul class="nx">${np.map((x,i)=>`<li><span>${x.warn?`<span class="no">${i+1}</span>`:`<span class="okc">${ic('status-success',1)}</span>`}</span><span><b>${esc(x.t)}</b><span>${esc(x.s)}</span></span></li>`).join('')}</ul></div>
  ${knowCards().length?`<div class="lbl"><span>この場面で使う知識</span><span>確認問題で習得しましょう</span></div><div class="card rows">${knowCards().map(k=>`<button class="rowi" data-kcard="${k.id}">${kState(k)}<span class="tx"><span class="tt">${esc(k.title)}</span><br><span class="ss">${mastered(k.id)?'習得済み':'まだ習得していません'}</span></span>${ic('chevron-right')}</button>`).join('')}</div>`:''}
  ${sc.proposal.rules&&realPool().some(x=>x.fit)?`<div class="lbl"><span>つぎは本物の機種で</span></div><div class="card pad"><b style="font-size:16px">このお客様に、売り場のどれを見せますか</b><p class="date" style="margin:4px 0 12px">機種 DB の実在の機種 6 台から選びます。点数には入りません。</p><button class="km1-btn km1-btn--primary" id="toReal">売り場の機種で選ぶ</button></div>`:''}${wordsCard()?`<div class="lbl"><span>聞き取りを良くする</span></div>${wordsCard()}`:''}
  <div class="lbl"><span>模範の流れ</span></div><div class="card"><ul class="nx fl">${(sc.modelFlow||[]).map((x,i)=>`<li><span class="no">${i+1}</span><span style="font-size:14px">${esc(x)}</span></li>`).join('')}</ul></div></div></div></div>
 <div class="foot"><button class="km1-btn" id="toReview">言葉ごとのふりかえり</button><button class="km1-btn km1-btn--primary" data-start="${sc.id}">もう一度練習する</button></div></div>`}
/* ふりかえり */
const kByTitle=t=>D.knowledge.items.find(k=>k.title.includes(t));
const KMAP={purpose:'聞く 7',purpose_more:'聞く 7',carry:'画面サイズ',office:'Office',spec_jargon:'専門用語',budget:'聞く 7',school_info:'聞く 7',ai_interest:'Copilot+',summarize:'聞く 7',explain:'専門用語',push_product:'説明の順番'};
function review(){const sc=R.sc,s=R.score;
 const card=(lab,text,q,model,ex,kid)=>{const kk=kid&&D.knowledge.items.find(k=>k.id===kid);return `<div class="card rv"><div class="k"><span>${lab?`お客様「${esc(lab)}」への答え`:'あなたの言葉'}</span><span class="qb ${{lost:'miss',again:'weak'}[q]||q}">${{good:'良い',weak:'もう一歩',miss:'聞き逃し',lost:'伝わらず',again:'くり返し'}[q]}</span></div><div class="w">${esc(text)}</div>${model?`<div class="tell"><b>こう言うと伝わる</b>「${esc(model)}」</div>`:''}<p>${esc(ex)}</p>${kk?`<a href="#learn" data-kcard="${kk.id}">${ic('book')} 知識：${esc(kk.title)}</a>`:''}</div>`};
 // 質問を先に見る。通じたか・くり返しか・気をつけたいことがあるかで分ける / judge each line by its question first
 const first=(R.appr?.said||[]).map(x=>card('',x.text,x.out==='open'||x.k==='leave'?'good':x.k==='push'||x.k==='search'||x.k==='ask'||x.k==='other'?'weak':'good',(x.out==='open'&&x.k==='touch')||x.k==='leave'?'':sc.approach.model,'声かけ：'+x.fb,'flow-approach'));
 const mine=first.concat(R.utt.filter(u=>!u.pre).map(u=>{const iid=u.intents.find(isAskI)||u.intents.find(x=>!SOCIAL.has(x)),it=D.intents.find(i=>i.id===iid),miss=u.notes.some(n=>n.quality==='miss'),bad=u.notes.find(n=>n.quality==='weak'||n.quality==='tip'),got=u.newly.filter(x=>x!=='story').map(x=>NEED[x]||'要望');
  const q=miss?'lost':bad?'weak':u.again&&!got.length?'again':'good',ask=it&&isAskI(iid)&&!it.model.startsWith('（');
  const ex=miss?'お客様に伝わりませんでした。短く区切って、ひとつずつ聞くと伝わります。':q==='again'?'同じことをもう一度聞いています。お客様メモで、聞けたことを確かめましょう。':[got.length?`${got.join('・')}を聞けました。`:'',(bad||u.notes.find(n=>n.feedback)||{}).feedback||''].join('')||(ask?`「${it.label}」の質問として伝わりました。`:'お客様に伝わりました。');
  const kk=KMAP[iid]?kByTitle(KMAP[iid]):null;return card('',u.text,q,ask&&q!=='good'?it.model:'',ex,kk&&kk.id)})).concat(R.asks.map(x=>card(x.a.line,x.text,['weak','weak','good'][x.j.score],x.a.model,x.j.feedback)));
 const missed=sc.needs.filter(n=>!R.rev.has(n.id)).sort((a,b)=>b.weight-a.weight).slice(0,2).map(n=>{const k=Object.keys(sc.responses).find(k=>(sc.responses[k].reveals||[]).includes(n.id)&&D.intents.some(i=>i.id===k&&(i.kind||'ask')==='ask'));const it=D.intents.find(i=>i.id===k);
  return card('','（まだ聞けていない）','miss',it?it.model:'',`${n.label}。聞けると提案の決め手になります。`,(KMAP[k]&&kByTitle(KMAP[k])||{}).id)});
 const top=sc.needs.filter(n=>!R.rev.has(n.id)).sort((a,b)=>b.weight-a.weight)[0];
 return `<div class="page full"><header class="bar"><a class="iconbtn" href="#home" aria-label="戻る">${ic('arrow-left')}</a><h1>ふりかえり</h1><span class="num" style="font-size:14px;color:var(--ink-secondary)">${s.tot} 点</span></header><div class="scroll"><div class="two">
 <div><div class="lbl" style="margin-top:0"><span>あなたの言葉を見直す</span><span>${mine.length} 件</span></div><div style="display:grid;gap:14px">${mine.join('')+(R.close?.end?card('',R.close.tries.join(' ／ '),R.close.j.score===2?'good':'weak',cPat(R.close.id).model,'締め：'+R.close.j.feedback,'flow-closing'):'')||'<p class="empty">話した言葉はありません。</p>'}</div></div>
 <div style="display:grid;gap:14px;align-content:start"><div class="accent" style="display:flex;gap:18px;align-items:center;padding:20px">${ring(s.tot,80,8,'var(--brand)')}<div><b style="font-size:18px">${verdict(s.tot)}</b><div class="date">${top?`いちばん伸びるのは<b style="color:var(--ink)">${esc(NEED[top.id]||'要望')}を聞くこと</b>です。`:'大事なことはすべて聞けました。'}</div></div></div>
  ${missed.join('')}
  <div class="lbl"><span>この場面で覚えること</span></div><div class="card mem">${(sc.remember||[]).map(r=>`<b>${esc(r.key)}</b><span>${esc(r.text)}</span>`).join('')}</div></div></div></div>
 <div class="foot"><button class="km1-btn" id="toCards">カードで復習</button><button class="km1-btn km1-btn--primary" data-start="${sc.id}">もう一度練習する</button></div></div>`}
function play(){return R.stage==='approach'?apprView():R.stage==='hear'?hear():R.stage==='compare'?compare():R.stage==='explain'?explain():R.stage==='concern'?concern():R.stage==='close'?close():R.stage==='review'?review():R.stage==='real'?real():result()}

/* ===== 知識 ===== */
const KIC={flow:'people',spec:'product',ai:'sparkle',now:'star',form:'keyboard',soft:'document',connect:'link',after:'shield'};
const KCOL={flow:'#038387',spec:'#4f6bed',ai:'#8764b8',now:'#eaa300',form:'#ca5010',soft:'#c239b3',connect:'#0099bc',after:'#8e562e'};
const kav=c=>`<span class="av" style="width:40px;height:40px;background:color-mix(in srgb,${KCOL[c]} 14%,var(--surface));border-color:color-mix(in srgb,${KCOL[c]} 40%,transparent)">${ic(KIC[c]||'book')}</span>`;
const itemsOf=c=>D.knowledge.items.filter(k=>k.category===c);
// 進捗は「習得」だけで数える：確認問題にすべて正解したカード。読んだだけでは進まない
// Progress counts mastered cards only (all check questions right); opening a card does not count
const mastered=id=>!!(ST.mastered||{})[id];
const masterPct=c=>{const L=itemsOf(c);return L.length?Math.round(100*L.filter(k=>mastered(k.id)).length/L.length):0};
const wrongK=id=>ST.quiz.some(x=>x.kid===id&&!x.ok);
const kState=k=>mastered(k.id)?`<span class="okc" title="習得">${ic('status-success',1)}</span>`:ST.read[k.id]?'<span class="dash half" title="読んだ（確認問題がまだ）"></span>':'<span class="dash" style="border-style:solid" title="まだ"></span>';
const shuf=n=>{const a=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function learn(){const narrow=matchMedia('(max-width:899px)').matches,q=S.kq.trim().toLowerCase();
 const cats=D.knowledge.categories,all=D.knowledge.items,nm=all.filter(k=>mastered(k.id)).length,tot=Math.round(100*nm/all.length);
 if(!S.kcard&&!narrow)S.kcard=(itemsOf(S.kcat||cats[0].id).find(k=>!mastered(k.id))||itemsOf(S.kcat||cats[0].id)[0]).id;
 const card=S.kcard&&all.find(k=>k.id===S.kcard);if(card)S.kcat=card.category;
 const text=k=>[k.title,k.summary,...(k.points||[]),...(k.sections||[]).flatMap(x=>[x.h,x.p,...(x.list||[]),...((x.table||{}).rows||[]).flat()]),...(k.faq||[]).flatMap(f=>[f.q,f.a])].join(' ').toLowerCase();
 const found=q?all.filter(k=>text(k).includes(q)):null;
 const list=`<div class="search">${ic('search')}<input id="kq" type="search" placeholder="知識カードを探す" value="${esc(S.kq)}" aria-label="知識カードを探す"></div>
  ${found?`<div class="card rows">${found.map(k=>`<button class="rowi" data-kcard="${k.id}">${kav(k.category)}<span class="tx"><span class="tt">${esc(k.title)}</span><br><span class="ss">${esc(k.summary.slice(0,40))}</span></span></button>`).join('')||'<p class="empty">見つかりませんでした。</p>'}</div>`
  :`${narrow&&!S.kcard?today():''}<div class="lbl"><span>分類</span><span>${all.length} 枚中 ${nm} 枚を習得</span></div><div class="card rows">${cats.map(c=>{const L=itemsOf(c.id),r=masterPct(c.id),open=S.kcat===c.id&&!narrow;
   return `<button class="rowi" style="--c:${open?'var(--brand)':'transparent'};${open?'background:var(--brand-tint)':''}" data-kcat="${c.id}">${kav(c.id)}<span class="tx"><span class="tt">${esc(c.name)}</span><br><span class="ss">${L.length} 枚中 ${L.filter(k=>mastered(k.id)).length} 枚を習得</span></span><span style="width:64px;text-align:right"><b class="num" style="font-size:14px">${r} %</b>${meter(r,r>=80?'g':r<50?'o':'')}</span></button>
   ${open?`<div class="sub2">${L.map(k=>`<button class="rowi${k.id===S.kcard?' cur':''}" data-kcard="${k.id}">${kState(k)}<span class="tx" style="${k.id===S.kcard?'font-weight:700':''}">${esc(k.title)}</span>${wrongK(k.id)&&!mastered(k.id)?'<span class="qb weak">苦手</span>':''}</button>`).join('')}</div>`:''}`}).join('')}</div>
  <p class="date" style="font-size:12px;margin-top:10px">${ic('status-success',1)} 習得：確認問題にすべて正解　<span class="dash half" style="display:inline-block;vertical-align:-3px"></span> 読んだが確認がまだ（進捗には数えません）</p>`}`;
 if(narrow){if(card)return detailPage(card);if(S.kcat&&!found)return catPage();return `<div class="page"><div class="scroll"><h1 class="h1">知識</h1>${list}</div></div>`}
 return `<div class="page"><div class="kgrid"><div class="klist"><div style="display:flex;justify-content:space-between;align-items:baseline"><h1 class="h1" style="margin-bottom:16px">知識</h1><span class="date">習得 ${tot} %</span></div>${list}</div><div class="kdet">${card?detail(card):''}</div></div></div>`}
function today(){const c=D.knowledge.categories.slice().sort((a,b)=>masterPct(a.id)-masterPct(b.id))[0],k=itemsOf(c.id).find(x=>!mastered(x.id))||itemsOf(c.id)[0],tot=Math.round(100*D.knowledge.items.filter(x=>mastered(x.id)).length/D.knowledge.items.length);
 return `<div class="accent" style="margin-bottom:8px"><div style="display:flex;gap:16px;align-items:center">${ring(tot,72,7,'var(--brand)')}<div><div style="color:var(--brand-ink);font-weight:700;font-size:13px">今日の 1 枚</div><b style="font-size:18px">${esc(k.title)}</b><div class="date">${esc(c.name)}で、まだ習得していないカードです</div></div></div><button class="km1-btn km1-btn--primary" style="width:100%;margin-top:16px;min-height:48px;font-weight:700" data-kcard="${k.id}">学ぶ（約 ${k.minutes||3} 分＋確認問題 ${(k.check||[]).length} 問）</button></div>`}
function catPage(){const c=D.knowledge.categories.find(x=>x.id===S.kcat),L=itemsOf(c.id);
 return `<div class="page"><header class="bar"><button class="iconbtn" id="kback" aria-label="戻る">${ic('arrow-left')}</button><h1>${esc(c.name)}</h1></header><div class="scroll"><p class="date" style="margin-top:0">${esc(c.description)}</p><div class="card rows">${L.map(k=>`<button class="rowi" data-kcard="${k.id}">${kState(k)}<span class="tx"><span class="tt">${esc(k.title)}</span><br><span class="ss">${esc(k.summary.slice(0,40))}</span></span>${ic('chevron-right')}</button>`).join('')}</div></div></div>`}
function nbr(card){const L=itemsOf(card.category),i=L.findIndex(k=>k.id===card.id);return{L,i,prev:L[i-1],next:L[i+1]}}
function splitT(t){const m=t.match(/^(.*?)（(.*)）$/);return m?`${esc(m[1])}<span>（${esc(m[2])}）</span>`:esc(t)}
// 確認問題：毎回、選択肢の並びを変える。3 問すべて正解で習得 / check: shuffled each try, all right = mastered
function chkOf(card){if(!S.kchk||S.kchk.id!==card.id)S.kchk={id:card.id,ord:(card.check||[]).map(q=>shuf(q.choices.length)),ans:(card.check||[]).map(()=>null),done:false};return S.kchk}
function checkHtml(card){const C=card.check||[];if(!C.length)return '';const z=chkOf(card),got=z.ans.filter(a=>a!=null).length,ok=C.filter((q,i)=>z.ans[i]!=null&&z.ord[i][z.ans[i]]===q.answer).length;
 const head=mastered(card.id)&&!got?`<div class="fb ok" style="font-size:14px">${ic('status-success',1)}<span>習得済みです。もう一度解いて確かめることもできます。</span></div>`:'';
 const qs=C.map((q,i)=>{const a=z.ans[i];return `<div class="cq"><div class="cqq"><span class="no">${i+1}</span>${esc(q.q)}</div><div class="ops" style="grid-template-columns:minmax(0,1fr)">${z.ord[i].map((oi,j)=>`<button class="op${a!=null?(oi===q.answer?' right':j===a?' wrong':''):''}" data-kc="${i}" data-j="${j}" ${a!=null?'aria-disabled="true"':''}>${esc(q.choices[oi])}</button>`).join('')}</div>
  ${a!=null?`<p class="cqe"><b>${z.ord[i][a]===q.answer?'正解':'ちがいます'}</b>　${esc(q.explanation)}</p>`:''}</div>`}).join('');
 const res=got<C.length?`<p class="date" style="margin:4px 0 0">${got} / ${C.length} 問 解きました。すべて正解すると「習得」になります。</p>`
  :ok===C.length?`<div class="fb ok" style="font-size:15px;margin-top:8px">${ic('status-success',1)}<b>${C.length} 問すべて正解。このカードを習得しました</b></div>`
  :`<div class="fb ng" style="font-size:15px;margin-top:8px">${ic('status-error',1)}<b>${C.length} 問中 ${ok} 問 正解。習得にはすべて正解が必要です</b></div><p class="date" style="margin:6px 0 10px">まちがえたところをもう一度読んでから、解き直しましょう。選択肢の並びは毎回変わります。</p><button class="km1-btn km1-btn--primary" data-kretry="${card.id}">もう一度解く</button>`;
 return `<section class="card pad kcheck" aria-label="理解の確認"><h3 style="display:flex;gap:8px;align-items:center;margin:0 0 4px">${ic('task-list')}理解の確認（${C.length} 問）</h3>${head}${qs}${res}</section>`}
function secHtml(x){return `<section class="ksec"><h3>${esc(x.h)}</h3>${x.p?`<p>${esc(x.p)}</p>`:''}${(x.list||[]).length?`<ul class="pts">${x.list.map(l=>`<li>${esc(l)}</li>`).join('')}</ul>`:''}
 ${x.table?`<div class="ktabw"><table class="ktab"><thead><tr>${x.table.head.map(h=>`<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${x.table.rows.map(r=>`<tr>${r.map((c,j)=>j?`<td>${esc(c)}</td>`:`<th scope="row">${esc(c)}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`:''}</section>`}
function detail(card){if(!ST.read[card.id]){ST.read[card.id]=1;save()}const {L,i,prev,next}=nbr(card),c=D.knowledge.categories.find(x=>x.id===card.category);
 const rel=(card.related||[]).map(id=>D.knowledge.items.find(k=>k.id===id)).filter(Boolean);
 return `<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap"><span class="pbadge">${esc(c.name)}</span><span class="date">${i+1} / ${L.length} 枚・約 ${card.minutes||3} 分</span>${mastered(card.id)?`<span class="qb good">習得</span>`:''}<span style="margin-left:auto;display:flex;gap:8px" class="pc-only"><button class="km1-btn" style="min-width:44px;min-height:44px" ${prev?`data-kcard="${prev.id}"`:''} aria-label="前のカード">${ic('chevron-left')}</button><button class="km1-btn" style="min-width:44px;min-height:44px" ${next?`data-kcard="${next.id}"`:''} aria-label="次のカード">${ic('chevron-right')}</button></span></div>
 <div class="kt">${splitT(card.title)}</div><p style="font-size:16px;margin:0 0 16px">${esc(card.summary)}</p>
 ${(card.points||[]).length?`<div class="lbl" style="margin-top:0"><span>要点</span></div><ul class="pts">${card.points.map(p=>`<li>${esc(p)}</li>`).join('')}</ul>`:''}
 ${(card.sections||[]).length?`<div class="lbl"><span>くわしく</span></div>${card.sections.map(secHtml).join('')}`:''}
 ${(card.customerTalk||[]).length?`<div class="lbl"><span>お客様への言い方</span></div><div style="display:grid;gap:8px">${card.customerTalk.map(t=>`<div class="card quote"><span>${esc(t.replace(/^「|」$/g,''))}</span></div>`).join('')}</div>`:''}
 ${(card.faq||[]).length?`<div class="lbl"><span>こう聞かれたら</span></div><div class="card rows faq">${card.faq.map(f=>`<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('')}</div>`:''}
 ${(card.cautions||[]).map(t=>`<div class="warnbox">${ic('status-warning',1)}<span>${esc(t)}</span></div>`).join('')}
 <div style="margin-top:20px">${checkHtml(card)}</div>
 ${rel.length?`<div class="lbl"><span>あわせて読む</span></div><div class="chips">${rel.map(k=>`<button class="km1-chip" data-kcard="${k.id}">${esc(k.title)}</button>`).join('')}</div>`:''}
 ${(card.sources||[]).length?`<p class="date" style="font-size:12px;margin-top:16px">出典：${card.sources.map((s,j)=>`<a href="${esc(s)}" target="_blank" rel="noopener">${j+1}</a>`).join(' ')}</p>`:''}`}
function detailPage(card){const {prev,next}=nbr(card),c=D.knowledge.categories.find(x=>x.id===card.category);const html=detail(card);
 const nm=k=>esc(k.title.replace(/（.*$/,''));
 return `<div class="page full"><header class="bar"><button class="iconbtn" id="kback" aria-label="戻る">${ic('arrow-left')}</button><h1>${esc(c.name)}</h1></header><div class="scroll">${html.replace('class="pc-only"','class="pc-only" hidden')}</div>
 <div class="foot">${prev?`<button class="km1-btn" data-kcard="${prev.id}">‹ ${nm(prev)}</button>`:'<span></span>'}${next?`<button class="km1-btn km1-btn--primary" data-kcard="${next.id}">次：${nm(next)} ›</button>`:`<button class="km1-btn km1-btn--primary" id="kback2">分類に戻る</button>`}</div></div>`}

/* ===== クイズ ===== */
// クイズの問題：quiz.json と、知識カードの確認問題。選択肢は毎回並べ替える / pool = quiz.json + card checks, shuffled
const quizPool=()=>[...D.quiz.questions,...D.knowledge.items.flatMap(k=>(k.check||[]).map(q=>({id:q.id,category:k.category,question:q.q,choices:q.choices,answer:q.answer,explanation:q.explanation,knowledgeId:k.id})))];
/* 復習：正解が続くほど、次に出す日を空ける（1・3・7・14・30 日後）。まちがえたら、すぐ復習に戻る */
// Spaced review: each correct answer in a row pushes the next date further out; a miss brings it back at once
const GAP=[0,1,3,7,14,30],DAY=864e5;
// 同じ日に何度正解しても 1 回と数える / several right answers on one day count once
function qStat(){const m={};ST.quiz.forEach(x=>{if(!x.qid)return;const s=m[x.qid]||(m[x.qid]={run:0,t:0,n:0});s.n++;s.run=!x.ok?0:s.run===0||dayOf(x.t||0)>dayOf(s.t)?s.run+1:s.run;s.t=x.t||0});return m}
const dayOf=t=>{const d=new Date(t);return new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime()};
const isDue=s=>s.run===0||dayOf(s.t)+GAP[Math.min(s.run,5)]*DAY<=Date.now();
const wrongIds=()=>new Set(Object.entries(qStat()).filter(([,s])=>!s.run).map(([k])=>k));
const dueIds=()=>Object.entries(qStat()).filter(([k,s])=>isDue(s)&&qExists(k)).sort((a,b)=>a[1].run-b[1].run||a[1].t-b[1].t).map(([k])=>k);
/* 売り場の機種で答える：機種 DB の値から、毎回ちがう 4 台を出す。値が分からない機種は使わない */
const isArm=m=>mcpu(m.cpu).arch==='Arm',win=m=>!m.os,stx=m=>`${m.storageType||'SSD'} ${gb(m.storageGB)}`,lap=m=>m.display.inch<20,yn2=(v,a,b)=>v?a:b;
const DBQ=[
 {id:'db-disc',cat:'form',kid:'form-types',q:'「年賀状のソフトが CD なんです。そのまま使えるのがいいな」',g:m=>win(m)&&m.opticalDrive===true,b:m=>m.opticalDrive===false&&lap(m),show:['odd'],why:m=>`CD・DVD ${yn2(m.opticalDrive,'あり','なし')}`,ex:'CD を使う方には、まずドライブの有無で絞ります。ない機種でも、外付けのドライブを足す方法があります。'},
 {id:'db-light',cat:'form',kid:'form-size',q:'「毎日、電車で持って歩きます。とにかく軽いのを」',g:m=>win(m)&&m.weightKg&&m.weightKg<=1.05,b:m=>m.weightKg>=1.35&&lap(m),show:['weight'],why:m=>`約 ${m.weightKg} kg`,ex:'毎日持ち運ぶなら 1 kg 前後が楽です。軽い機種は、端子や画面の大きさも一緒に確かめましょう。'},
 {id:'db-cp',cat:'ai',kid:'ai-copilotplus',q:'「Copilot+ PC がいいって聞いたんですけど、この中だとどれですか？」',g:m=>m.copilotPlus===true&&!m.gpu,b:m=>m.copilotPlus===false&&win(m)&&!m.gpu,show:[],why:m=>`${m.cpu}・${m.memoryGB} GB → ${m.copilotPlus?'要件を満たす':'満たさない'}`,ex:'NPU 40 TOPS 以上の CPU・メモリ 16 GB 以上・SSD 256 GB 以上がそろう機種です。値札では CPU の名前で見分けます。'},
 {id:'db-gpu',cat:'spec',kid:'spec-gaming',q:'「息子が 3D のゲームをしたいって。ちゃんと動くのはどれですか？」',g:m=>!!m.gpu&&!isArm(m),b:m=>!m.gpu&&win(m)&&lap(m),show:['gpu'],why:m=>m.gpu||'専用 GPU なし',ex:'重い 3D ゲームは専用 GPU 付きから選びます。遊ぶゲームの名前を聞いて、必要な性能も確かめましょう。'},
 {id:'db-touch',cat:'form',kid:'form-types',q:'「画面をさわって使えるのがいいんですけど」',g:m=>m.display.touch===true&&win(m),b:m=>m.display.touch===false&&win(m),show:['touch'],why:m=>`タッチ ${yn2(m.display.touch,'対応','なし')}`,ex:'見た目では分からないので、仕様で確かめます。展示機でさわってもらうのがいちばん早いです。'},
 {id:'db-mem',cat:'spec',kid:'spec-memory',q:'「4K の動画を編集します。いくつもソフトを開くので、机は広めがいいです」',g:m=>win(m)&&!isArm(m)&&m.memoryGB>=32&&!!m.gpu,b:m=>win(m)&&m.memoryGB<=16&&!m.gpu,show:['gpu'],why:m=>`メモリ ${m.memoryGB} GB・${m.gpu||'専用 GPU なし'}`,ex:'4K の編集は、専用 GPU と 32 GB 以上のメモリが目安です。どちらも後から足しにくい部分です。'},
 {id:'db-desk',cat:'form',kid:'form-types',q:'「リビングに置きっぱなしで、家族みんなで大きい画面で使いたい」',g:m=>win(m)&&m.display.inch>=23,b:m=>win(m)&&m.display.inch<=16.5,show:[],why:m=>`${m.display.inch} 型${m.display.inch>=20?'の一体型':''}`,ex:'持ち運ばないなら、一体型はモニターもスピーカーも 1 つにまとまります。'},
 {id:'db-arm',cat:'ai',kid:'ai-snapdragon',q:'「古いスキャナーと、会社の専用ソフトを使い続けたい」。動くかどうかの確認が、いちばん要るのは？',g:m=>win(m)&&isArm(m),b:m=>win(m)&&!isArm(m)&&!m.gpu,show:[],why:m=>`${m.cpu}（${isArm(m)?'Arm':'Intel・AMD'}）`,ex:'Snapdragon などの Arm の機種は、古いドライバや一部のソフトが動かないことがあります。CPU の名前で気づけるようにしましょう。'},
 {id:'db-over',cat:'spec',kid:'spec-gpu',q:'「ネットと写真を見るくらいです」。使い方に対して、性能が余りやすいのは？',g:m=>!!m.gpu&&m.weightKg>=1.9,b:m=>win(m)&&!m.gpu&&m.weightKg&&m.weightKg<1.9&&lap(m),show:['weight','gpu'],why:m=>`${m.gpu||'専用 GPU なし'}・約 ${m.weightKg} kg`,ex:'専用 GPU は、使わない方には重さと電池の短さになります。別の機種で、費用も抑えられます。'},
 {id:'db-batt',cat:'form',kid:'form-battery',q:'「コンセントのない所で使います」。動画再生時の電池が、いちばん長いのは？',max:m=>m.batteryVideoHours,g:m=>win(m)&&lap(m)&&m.batteryVideoHours>=18,b:m=>win(m)&&lap(m)&&m.batteryVideoHours&&m.batteryVideoHours<=12,show:['batt'],why:m=>`動画再生時 約 ${m.batteryVideoHours} 時間`,ex:'同じ測り方の数字どうしで比べます。実際の使い方では短くなることも伝えましょう。'}];
function dbMake(id){const T=DBQ.find(x=>x.id===id),A=allModels().filter(m=>m.memoryGB&&m.storageGB),g=pick(A.filter(T.g));if(!g)return null;const L=[g],used=new Set([g.series+g.mk]);
 for(const m of some(A.filter(T.b),400)){if(L.length===4)break;const k=m.series+m.mk;if(used.has(k))continue;used.add(k);L.push(m)}
 if(L.length<4)return null;const o=shuf(4);return{kind:'db',id:T.id,category:T.cat,question:T.q,models:o.map(i=>L[i]),answer:o.indexOf(0),explanation:T.ex,knowledgeId:T.kid,T}}
const tagHtml=(m,show)=>`<span class="date">${esc(m.mk)}${m.original?`・${esc(m.original.store)}${m.original.confirmed===false?'の専用型番':'オリジナル'}`:''}</span><b>${esc(m.name)}</b><span class="rs">${esc(m.cpu)}<br>メモリ ${gb(m.memoryGB)}・${stx(m)}<br>${m.display.inch} 型${show.includes('weight')?`・${kg(m.weightKg)}`:''}${show.includes('odd')?`<br>CD・DVD ${m.opticalDrive?'あり':'なし'}`:''}${show.includes('touch')?`<br>タッチ ${m.display.touch?'対応':'なし'}`:''}${show.includes('gpu')?`<br>${esc(m.gpu||'CPU に内蔵の GPU')}`:''}${show.includes('batt')?`<br>動画再生時 約 ${m.batteryVideoHours} 時間`:''}</span>`;
/* 出題 */
const WR=()=>(D.quiz.written||[]).map(q=>({...q,kind:'w'}));
const qAll=()=>[...quizPool(),...WR()];
const qExists=id=>DBQ.some(x=>x.id===id)||qAll().some(q=>q.id===id);
const qPrep=q=>{if(!q||q.kind)return q;const o=shuf(q.choices.length);return{...q,kind:'mc',choices:o.map(i=>q.choices[i]),answer:o.indexOf(q.answer)}};
const qById=id=>DBQ.some(x=>x.id===id)?dbMake(id):qPrep(qAll().find(q=>q.id===id));
// 出す順：まだ解いていない問題と、復習の日が来た問題を先に / unseen and due questions first
function qPick(pool,n){const st=qStat();return pool.map(q=>[(!st[q.id]?0:isDue(st[q.id])?.3:1.2)+Math.random()*.9,q]).sort((a,b)=>a[0]-b[0]).slice(0,n).map(x=>x[1])}
const QN=()=>[5,10,20].includes(ST.qn)?ST.qn:5;
function quizStart(cat){const n=QN();let L;
 if(cat==='__rev'||cat==='__wrong')L=dueIds().slice(0,n).map(qById);
 else if(cat==='__db'){const T=some(DBQ,DBQ.length);L=Array.from({length:n},(_,i)=>dbMake(T[i%T.length].id))}
 else if(cat==='__w')L=qPick(WR(),n);
 else if(cat)L=qPick(qAll().filter(q=>q.category===cat),n).map(qPrep);
 else{const d=Math.round(n*.3),w=Math.round(n*.2);L=[...qPick(quizPool(),n-d-w).map(qPrep),...some(DBQ,d).map(x=>dbMake(x.id)),...qPick(WR(),w)];L=some(L,L.length)}
 S.quiz={cat,list:L.filter(Boolean),i:0,ans:null,ok:0,log:[]}}
function quizMark(ok){const z=S.quiz,q=z.list[z.i];if(ok)z.ok++;z.log.push({q,ok});ST.quiz.push({qid:q.id,ok,cat:q.category,kid:q.knowledgeId,t:Date.now()});ST.quiz=ST.quiz.slice(-3000);
 if(!ok&&q.knowledgeId&&mastered(q.knowledgeId)){delete ST.mastered[q.knowledgeId];z.lost=(z.lost||[]).concat(q.knowledgeId)}save()}
function quizWrite(text){const z=S.quiz,q=z.list[z.i];if(z.ans!=null)return;z.ans=text;z.j=judge(q,text);quizMark(z.j.score===2);render();window.scrollTo(0,0)}
// 採点が合わないときは、自分で「言えていた」に直せる。言葉は「伝わらなかった言葉」に残す
function quizOverride(){const z=S.quiz,q=z.list[z.i],l=z.log[z.log.length-1],r=ST.quiz[ST.quiz.length-1];if(!l||l.ok)return;l.ok=r.ok=true;z.ok++;z.own=true;
 ST.words=(ST.words||[]).filter(w=>w.text!==z.ans);ST.words.push({text:z.ans,got:`クイズの採点：${z.j.score} 点`,scene:q.question,t:Date.now()});ST.words=ST.words.slice(-300);save();render()}
const seg=()=>`<div class="qn" role="group" aria-label="1 回の問題数">${[5,10,20].map(n=>`<button type="button" class="act${QN()===n?' sel':''}" data-qn="${n}" aria-pressed="${QN()===n}">${n} 問</button>`).join('')}</div>`;
function quiz(){const cats=D.knowledge.categories,z=S.quiz;
 if(!z){const due=dueIds(),st=qStat(),fix=Object.values(st).filter(s=>s.run>=3).length,all=qAll().length+DBQ.length;
  const row=(k,col,t,sub)=>`<button class="rowi" data-qs="${k}">${kav(col)}<span class="tx"><span class="tt">${t}</span><br><span class="ss">${sub}</span></span>${ic('chevron-right')}</button>`;
  return `<div class="page"><div class="scroll" style="max-width:820px"><h1 class="h1">クイズ</h1>
  <div class="accent" style="margin-bottom:16px;display:flex;gap:16px;align-items:center;flex-wrap:wrap"><div style="flex:1;min-width:220px"><div class="date">今日の復習</div><b style="font-size:20px">${due.length?`${due.length} 問`:'ありません'}</b><div class="date">${due.length?'忘れたころに、もう一度出します。正解が続くと、次に出る日が延びます。':Object.keys(st).length?'次の復習の日まで、新しい問題を解きましょう。':'問題を解くと、復習の日が決まります。'}</div></div>${due.length?`<button class="km1-btn km1-btn--primary" data-qs="__rev" style="min-height:44px">復習する</button>`:''}</div>
  <div class="qtop"><span class="date">1 回の問題数</span>${seg()}</div>
  <div class="card rows">${row('','flow','おまかせ','4 択・売り場の機種・自分の言葉をまぜて出す')}${row('__db','form','売り場の機種で答える',`お客様のひと言に合う 1 台を選ぶ。毎回ちがう機種（${DBQ.length} 種類）`)}${row('__w','soft','自分の言葉で答える',`「メモリって何？」に、書いて答える（${WR().length} 問）`)}</div>
  <div class="lbl"><span>分類から選ぶ</span><span>${all} 問中 ${fix} 問が定着</span></div>
  <div class="card rows">${cats.map(c=>{const a=ST.quiz.filter(x=>x.cat===c.id).slice(-30),r=a.length?Math.round(100*a.filter(x=>x.ok).length/a.length):null;return row(c.id,c.id,esc(c.name),`${qAll().filter(q=>q.category===c.id).length} 問・${r==null?'まだ解いていません':'最近の正答率 '+r+' %'}`)}).join('')}</div>
  <p class="date" style="margin-top:12px">「定着」は、日を空けて 3 回続けて正解した問題です。</p></div></div>`}
 if(z.i>=z.list.length)return `<div class="page"><div class="scroll" style="max-width:820px"><h1 class="h1">クイズの結果</h1><div class="accent" style="display:flex;gap:20px;align-items:center">${ring(z.list.length?100*z.ok/z.list.length:0,96,9,'var(--brand)')}<div><b style="font-size:22px">${z.list.length} 問中 ${z.ok} 問 正解</b><div class="date">${z.ok<z.list.length?'まちがえた問題は、次の復習でもう一度出ます。':'すべて正解です。次は日を空けて出します。'}</div></div></div>
  ${z.log.some(x=>!x.ok)?`<div class="lbl"><span>見直す問題</span></div><div style="display:grid;gap:12px">${z.log.filter(x=>!x.ok).map(({q})=>{const k=D.knowledge.items.find(x=>x.id===q.knowledgeId);return `<div class="card pad"><b style="font-size:15px;line-height:24px">${esc(q.question)}</b><p class="qa">${ic('status-success',1)}<span>${esc(q.kind==='w'?q.model:q.kind==='db'?`${q.models[q.answer].name}（${q.T.why(q.models[q.answer])}）`:q.choices[q.answer])}</span></p><p class="date" style="margin:4px 0 0">${esc(q.explanation||'')}</p>${k?`<a href="#learn" data-kcard="${k.id}" class="klink">${ic('book')} 知識：${esc(k.title)}</a>`:''}</div>`}).join('')}</div>`:''}
  <div style="display:flex;gap:12px;margin-top:20px;flex-wrap:wrap"><button class="km1-btn" id="qback">クイズの一覧に戻る</button>${z.cat==='__rev'&&!dueIds().length?'':`<button class="km1-btn km1-btn--primary" data-qs="${z.cat||''}">${z.cat==='__rev'?'残りを復習する':'つづけて解く'}</button>`}</div></div></div>`;
 const q=z.list[z.i],k=q.knowledgeId&&D.knowledge.items.find(x=>x.id===q.knowledgeId),done=z.ans!=null,ok=done&&z.log[z.log.length-1].ok;
 const body=q.kind==='db'?`<div class="rgrid qdb">${q.models.map((m,j)=>`<button class="card rcard${done?(j===q.answer?' right':j===z.ans?' wrong':''):''}" data-qa="${j}" ${done?'aria-disabled="true"':''}>${tagHtml(m,q.T.show)}${done?`<span class="rj"><span class="st-${j===q.answer?'ok':'ng'}">${ic(j===q.answer?'status-success':'status-error',1)}<span>${esc(q.T.why(m))}</span></span></span>`:''}</button>`).join('')}</div>`
  :q.kind==='w'?(done?`<div class="mine"><span class="date">あなたの答え</span>${esc(z.ans)}</div>`:`<form id="f" class="qw"><div class="field"><label for="in">お客様に話すように書いてください</label><textarea id="in" rows="3"></textarea></div><button class="km1-btn km1-btn--primary">${ic('send',1)}答える</button></form>`)
  :`<div class="ops" style="grid-template-columns:minmax(0,1fr)">${q.choices.map((o,j)=>`<button class="op${done?(j===q.answer?' right':j===z.ans?' wrong':''):''}" data-qa="${j}" ${done?'aria-disabled="true"':''}>${esc(o)}</button>`).join('')}</div>`;
 const w=q.kind==='w'&&done?`<p style="margin:6px 0 0;font-size:14px">${esc(z.own?'自分で「言えていた」に直しました。':z.j.feedback)}</p><ul class="cpt">${q.points.map(x=>{const h=x.keywords.some(y=>norm(z.ans,false).includes(norm(y,false)));return `<li class="${h?'on':''}">${h?ic('status-success',1):'<span class="dash"></span>'}<span>${esc(x.label)}</span></li>`}).join('')}</ul><div class="tell"><b>言い方の例</b>「${esc(q.model)}」</div>${ok?'':`<button type="button" class="klink" id="qown" style="background:none;border:0;padding:10px 0 0;cursor:pointer;text-decoration:underline;display:flex;min-height:36px">意味は言えていた（正解にする）</button>`}`:'';
 return `<div class="page"><header class="bar"><button class="iconbtn" id="qback" aria-label="戻る">${ic('arrow-left')}</button><h1>${{__rev:'復習',__db:'売り場の機種で答える',__w:'自分の言葉で答える'}[z.cat]||'クイズ'}<span class="sub">${z.i+1} / ${z.list.length} 問</span></h1></header><div class="scroll" style="max-width:820px">
 <div class="card pad q1"><span class="pbadge">${esc((cats.find(c=>c.id===q.category)||{}).name||'')}</span><div style="font:700 18px/28px var(--font-sans);margin:12px 0 4px">${esc(q.question)}</div>${q.kind==='db'&&!done?'<p class="date" style="margin:0 0 12px">値札のつもりで、1 台選んでください。</p>':''}
 ${body}
 ${done?`<div class="fb ${ok?'ok':q.kind==='w'&&z.j.score===1?'wa':'ng'}" id="qres" style="font-size:15px;margin-top:14px">${ic(ok?'status-success':q.kind==='w'&&z.j.score===1?'status-warning':'status-error',1)}<b>${ok?'正解です':q.kind==='w'&&z.j.score===1?'あとひと言です':'ちがいます'}</b></div>${w}${q.explanation?`<p style="margin:6px 0 0;font-size:14px">${esc(q.explanation)}</p>`:''}${k&&(z.lost||[]).includes(k.id)&&!ok?`<p class="date" style="margin:6px 0 0;color:var(--warning-ink)">「${esc(k.title)}」の習得を外しました。読み直して、確認問題に解き直しましょう。</p>`:''}${k?`<a href="#learn" data-kcard="${k.id}" class="klink">${ic('book')} 知識：${esc(k.title)}</a>`:''}`:''}</div></div>
 ${done?`<div class="foot"><button class="km1-btn km1-btn--primary" id="qnext">${z.i+1<z.list.length?'次の問題':'結果を見る'}</button></div>`:''}</div>`}

/* ===== 機種（比べる前提のリスト） ===== */
// 発売日が分からない機種は、時期（2025 冬 など）の始まりの月で並べる / unknown release dates fall back to the season's first month
const seasonDate=x=>{const [y,s]=x.season.split(' ');return`${y}-${{春:'01',夏:'06',秋:'09',秋冬:'10',冬:'10'}[s]||'01'}-01`};
// 型番の検索は、ハイフン・空白・スラッシュのあるなしを気にしない / model codes match with or without hyphens, spaces and slashes
const codeKey=s=>s.normalize('NFKC').toLowerCase().replace(/[-\s\/]/g,''),mcodes=x=>codeKey([x.name,x.partNumber||'',...(x.codes||[]),...(x.notes||[])].join('|'));
const MSORT={new:['新しい順',x=>-Date.parse(x.released||seasonDate(x))],weight:['軽い順',x=>x.weightKg??99],battery:['電池の長い順',x=>-(x.batteryVideoHours??0)]};
let AMC=null;const allModels=()=>AMC||(AMC=D.makers.flatMap(m=>m.models.map(x=>({...x,maker:m.maker,mk:m.makerName.split('（')[0]}))));
const mById=id=>allModels().find(x=>x.id===id);
const mKids=id=>allModels().filter(x=>x.original?.baseId===id);
const kindOf=x=>x.display.inch<15?'mobile':x.display.inch<20?'note':'desk';
// 元モデルとの違いを仕様から出す（元モデルそのものと紐づくときだけ） / spec differences against the linked base model
const AUTO=[['cpu',x=>x.cpu,v=>v],['mem',x=>x.memoryGB,v=>v+' GB'],['ssd',x=>x.storageGB,v=>'SSD '+gb(v)],['touch',x=>x.display.touch,v=>v?'タッチあり':'タッチなし'],['odd',x=>x.opticalDrive,v=>v?'光学ドライブあり':'光学ドライブなし']];
const autoDiff=x=>{const o=x.original,b=o?.baseExact&&mById(o.baseId);if(!b)return [];return AUTO.filter(([,f])=>f(x)!=null&&f(b)!=null&&f(x)!==f(b)).map(([k,f,fmt])=>[k,fmt(f(b)),fmt(f(x))])};
const mcpu=n=>D.cpus.find(c=>c.name===n)||{};
const gb=v=>v==null?'未確認':v>=1024?v/1024+' TB':v+' GB';
const kg=v=>v==null?'未確認':`約 ${v} kg`,hr=v=>v==null?'未確認':`約 ${v} 時間`;
const MROWS_BASIC=['cpu','cp','mem','ssd','disp','weight','batt','odd','office','orig','season'];let MROWS_ALL=MROWS_BASIC;
function mrowsSel(){if(!S.mrows){let v=null;try{v=JSON.parse(localStorage.getItem('pst1.mrows')||'null')}catch(e){}S.mrows=Array.isArray(v)&&v.length?v:[...MROWS_BASIC]}return new Set(S.mrows)}
function mrowsSave(){try{localStorage.setItem('pst1.mrows',JSON.stringify(S.mrows))}catch(e){}}
function models(){const f=S.pf,q=(S.mq||'').trim().toLowerCase(),narrow=matchMedia('(max-width:899px)').matches;
 const KINDS=[['mobile','モバイル','12〜14 型'],['note','ノート','15〜18 型'],['desk','一体型','23〜27 型']].filter(([k])=>allModels().some(x=>kindOf(x)===k));
 let L=allModels().filter(x=>kindOf(x)===S.mkind&&(f.maker==='all'||x.maker===f.maker)&&(!f.cp||x.copilotPlus===true)&&(!f.light||(x.weightKg&&x.weightKg<1))&&(!f.odd||x.opticalDrive===true)&&(!f.gpu||!!x.gpu)&&(!f.orig||!!x.original)&&(f.store==='all'||x.original?.store===f.store)&&(!q||(x.name+x.cpu+x.mk+(x.original?'オリジナル'+x.original.store+x.original.label:'')).toLowerCase().includes(q)||(/^(?=.*\d)[a-z0-9]{3,}$/.test(codeKey(q))&&mcodes(x).includes(codeKey(q))))&&(!S.monly||S.msel.includes(x.id)));
 L.sort((a,b)=>MSORT[S.msort][1](a)-MSORT[S.msort][1](b));
 // 選んだ機種を左に寄せる / checked models come first
 L=[...L.filter(x=>S.msel.includes(x.id)),...L.filter(x=>!S.msel.includes(x.id))];
 // 「選んだ機種だけ」のときは選んだ順（元モデルが左） / keep the picked order when showing only picked models
 if(S.monly)L.sort((a,b)=>S.msel.indexOf(a.id)-S.msel.indexOf(b.id));
 const chip=(k,v,l)=>{const on=k==='maker'?f.maker===v:f[k];return `<button class="km1-chip${on?' km1-chip--selected':''}" data-pf="${k}" data-v="${v}" aria-pressed="${on}">${l}</button>`};
 const best=(vals,dir)=>{const v=vals.filter(x=>x!=null);if(v.length<2||v.length<vals.length)return null;const m=dir<0?Math.min(...v):Math.max(...v);return v.filter(x=>x===m).length===1?m:null};
 const staff=!!S.mstaff,show=!!S.mshow,unk=staff?'未確認':'—';
 if(show&&S.msel.length)L=L.filter(x=>S.msel.includes(x.id)).sort((a,b)=>S.msel.indexOf(a.id)-S.msel.indexOf(b.id));
 const yn=(v,y='あり',n='なし')=>v===true?y:v===false?n:unk,P=x=>x.ports||{},cnt=v=>v==null?unk:v?v+' 個':'なし';
 const pick=mrowsSel();if(f.gpu)pick.add('gpu');const T=(x,v)=>`<b>${v==null||v===''?unk:esc(String(v))}</b>`;
 // 店オリジナルで値が分からないときは、元モデルの値を「元モデルの値」と断って見せる
 const bv=(x,k,u)=>{const b=x.original?.baseId&&mById(x.original.baseId);return b&&b[k]!=null?`<div class="note">元モデルは約 ${b[k]} ${u}</div>`:''};
 const ALL=[
  ['cpu','基本','CPU',x=>`<b>${esc(x.cpu)}</b>${staff?`<div class="note">${esc(mcpu(x.cpu).family||'')}</div>`:''}`,x=>x.cpu,0,''],
  ['npu','基本','NPU',x=>T(x,mcpu(x.cpu).npuTops!=null?mcpu(x.cpu).npuTops+' TOPS':null),x=>mcpu(x.cpu).npuTops??null,1,'いちばん高い'],
  ['gpu','基本','GPU',x=>T(x,x.gpu||'CPU に内蔵'),x=>x.gpu||null,0,''],
  ['cp','基本','Copilot+ PC',x=>`<b>${x.copilotPlus===true?'対応':x.copilotPlus===false?'—':unk}</b>`,x=>x.copilotPlus,0,''],
  ['os','基本','OS',x=>T(x,x.os||'Windows'),x=>x.os||'Windows',0,''],
  ['mem','基本','メモリ',x=>T(x,x.memoryGB?x.memoryGB+' GB':null),x=>x.memoryGB,1,'いちばん多い'],
  ['ssd','基本','ストレージ',x=>T(x,x.storageGB?stx(x):null),x=>x.storageGB,1,'いちばん多い'],
  ['disp','基本','画面',x=>`<b>${x.display.inch} 型</b><div class="note">${[x.display.resolution,!pick.has('touch')&&x.display.touch?'タッチ対応':''].filter(Boolean).map(esc).join('・')}</div>`,x=>x.display.inch+(x.display.resolution||''),0,''],
  ['surface','基本','画面の表面',x=>T(x,x.surface),x=>x.surface??null,0,''],
  ['touch','基本','タッチ',x=>`<b>${yn(x.display.touch,'対応','なし')}</b>`,x=>x.display.touch??null,0,''],
  ['weight','持ち運び','重さ',x=>T(x,x.weightKg?`約 ${x.weightKg} kg`:null)+(x.weightKg?'':bv(x,'weightKg','kg')),x=>x.weightKg,-1,'いちばん軽い'],
  ['thick','持ち運び','厚さ',x=>T(x,x.thicknessMm?`約 ${x.thicknessMm} mm`:null),x=>x.thicknessMm??null,-1,'いちばん薄い'],
  ['batt','持ち運び','バッテリー',x=>x.batteryVideoHours?`<b>約 ${x.batteryVideoHours} 時間</b><div class="note">動画再生時</div>`:x.batteryOther?`<b>約 ${x.batteryOther.hours} 時間</b><div class="note">${esc(x.batteryOther.how)}。ほかの機種と測り方が違う</div>`:kindOf(x)==='desk'?'<b>—</b><div class="note">据え置き</div>':T(x,null)+bv(x,'batteryVideoHours','時間'),x=>x.batteryVideoHours,1,'いちばん長い'],
  ['rbatt','持ち運び','交換式バッテリー',x=>`<b>${x.replaceableBattery===true?'対応':unk}</b>`,x=>x.replaceableBattery??null,0,''],
  ['usbc','つなぐ','USB Type-C',x=>`<b>${cnt(P(x).usbC)}</b>`,x=>P(x).usbC??null,0,''],
  ['usba','つなぐ','USB Type-A',x=>`<b>${cnt(P(x).usbA)}</b>`,x=>P(x).usbA??null,0,''],
  ['hdmi','つなぐ','HDMI',x=>`<b>${yn(P(x).hdmi)}</b>`,x=>P(x).hdmi??null,0,''],
  ['card','つなぐ','カードスロット',x=>`<b>${'card' in P(x)?esc(P(x).card||'なし'):unk}</b>`,x=>'card' in P(x)?P(x).card||'なし':null,0,''],
  ['wifi','つなぐ','Wi-Fi',x=>T(x,x.wifi),x=>x.wifi??null,0,''],
  ['odd','その他','光学ドライブ',x=>`<b>${yn(x.opticalDrive)}</b>`,x=>x.opticalDrive,0,''],
  ['bio','その他','顔認証・指紋',x=>T(x,x.biometrics),x=>x.biometrics??null,0,''],
  ['cam','その他','カメラ',x=>T(x,x.camera),x=>x.camera??null,0,''],
  ['tenkey','その他','テンキー',x=>`<b>${yn(x.tenkey)}</b>`,x=>x.tenkey??null,0,''],
  ['office','その他','Office',x=>`<span class="sm2">${esc(x.office||unk)}</span>`,x=>x.office,0,''],
  ['color','その他','色',x=>`<span class="sm2">${x.colors?.length?x.colors.map(esc).join('・'):unk}</span>`,x=>x.colors?.join()??null,0,''],
  ['orig','その他','店オリジナル',x=>{const o=x.original;if(!o){const k=mKids(x.id);return k.length?`<b>通常モデル</b><div class="note">この機種をもとにした店オリジナル：${k.map(y=>esc(y.original.store)).filter((v,i,a)=>a.indexOf(v)===i).join('・')}（${k.length} 機種）</div>${show?'':`<button class="km1-btn mpair" data-mpair="${x.id}">${ic('store')}店オリジナルと並べる</button>`}`:'<span class="sm2">通常モデル</span>'}
   const b=o.baseId&&mById(o.baseId),ad=autoDiff(x);
   return `<div class="optm">${ic('star',1)}オリジナルポイント</div><b>${esc(o.label)}</b>${o.confirmed===false?'<div class="note">店の表記はなく、型番から判断</div>':''}<div class="note">${esc(o.diff||'店の説明では違いを確認できていない')}</div>${ad.length?`<div class="note">元モデルとの仕様の違い：${ad.map(([,a,c])=>`${esc(a)} → <b>${esc(c)}</b>`).join('、')}</div>`:o.baseExact&&b?'<div class="note">CPU・メモリ・SSD・タッチ・光学ドライブは元モデルと同じ</div>':''}
   ${b?`<div class="mbase"><span class="note">${o.baseExact?'元モデル':'近い通常モデル（元モデルは DB にない）'}</span><b>${esc(b.name)}</b>${b.partNumber&&!b.name.includes(b.partNumber)?`<span class="note">${esc(b.partNumber)}</span>`:''}${o.baseWhy?`<span class="note">根拠：${esc(o.baseWhy)}</span>`:''}${show?'':`<button class="km1-btn mpair" data-mpair="${x.id}">${ic('link')}${o.baseExact?'元モデル':'通常モデル'}と並べる</button>`}</div>`:`<div class="note">元モデル：DB に未登録${o.baseModel?`（${esc(o.baseModel)}）`:''}</div>`}`},x=>x.original?x.original.store+(x.original.diff||'')+(x.original.baseId||''):'base:'+mKids(x.id).length,0,''],
  ['warr','その他','保証',x=>`<span class="sm2">${esc(x.warranty||unk)}</span>`,x=>x.warranty??null,0,''],
  ['season','その他','発売',x=>`<b>${esc(x.season)}</b>${x.released?`<div class="note">${esc(x.released)}</div>`:''}`,x=>x.season,0,''],
 ];
 MROWS_ALL=ALL.map(r=>r[0]);
 const ROWS=[...ALL.filter(r=>pick.has(r[0])).map(([k,,l,h,v,d,lab])=>[l,h,v,d,lab,0,k]),...(staff?[
  ['型番',x=>`<span class="sm2">${esc(x.partNumber||'未確認')}</span>`,x=>x.partNumber,0,'',1],
  ['店員メモ',x=>x.notes.length?`<ul class="mnotes">${x.notes.map(n=>`<li>${esc(n)}</li>`).join('')}</ul>`:'<span class="note">—</span>',x=>x.notes.join(),0,'',1],
  ['出典',x=>`<span class="note">${x.sources.map((u,i)=>`<a href="${esc(u)}" target="_blank" rel="noopener">${i+1}</a>`).join(' ')}</span>`,x=>null,0,'',1]]:[])];
 // 項目を選ぶパネル / row picker panel
 const GR=['基本','持ち運び','つなぐ','その他'];
 const known=r=>L.filter(x=>{const v=r[4](x);return v!=null&&v!==''}).length;
 const picker=S.mrowsOpen?`<section class="mrows card" aria-label="表に出す項目"><div class="mrh"><b>表に出す項目</b><span class="note">${pick.size} / ${ALL.length} 項目</span><span style="margin-left:auto;display:flex;gap:8px"><button class="km1-btn" data-mrp="basic">基本の項目に戻す</button><button class="km1-btn" data-mrp="all">すべて出す</button><button class="iconbtn" id="mrowsClose" aria-label="項目の選択を閉じる">${ic('dismiss')}</button></span></div>
  ${GR.map(g=>`<div class="mrg"><span class="mrgl">${g}</span><div class="chips">${ALL.filter(r=>r[1]===g).map(r=>{const on=pick.has(r[0]),k=known(r);return `<button class="km1-chip${on?' km1-chip--selected':''}" data-mrow="${r[0]}" aria-pressed="${on}">${on?ic('check'):''}${r[2]}<span class="mrc" title="今の表で値が分かっている台数">${k}/${L.length}</span></button>`}).join('')}</div></div>`).join('')}
  <p class="note" style="margin:6px 0 0">右の数字は、今の表で値が分かっている台数です。分からない値は「${staff?'未確認':'—'}」と出ます。</p></section>`:'';
 const rowsBtn=`<button class="km1-btn" id="mrowsBtn" aria-expanded="${!!S.mrowsOpen}" style="min-height:36px">${ic('list')}${narrow&&show?'項目':'項目を選ぶ'}（${pick.size}）</button>`;
 const optK=x=>new Set([...(x.original?.points||[]),...autoDiff(x).map(d=>d[0])]);const isOpt=(x,k)=>{if(!x.original)return false;if(k==='orig')return true;const P=optK(x);return P.has(k)||(k==='disp'&&['touch','surface'].some(q=>P.has(q)&&!pick.has(q)))};
 const rows=ROWS.filter(([l,,v,,,st])=>!S.mdiff||st||new Set(L.map(x=>String(v(x)))).size>1).map(([l,html,v,dir,lab,st,k])=>{const bv=dir&&L.length>1?best(L.map(v),dir):null;
  return `<tr class="${st?'staffrow':''}"><th scope="row">${l}</th>${L.map(x=>{const o=isOpt(x,k);return `<td class="${!show&&S.msel.includes(x.id)?'sel':''}${o?' opt':''}">${o&&k!=='orig'?`<div class="optm">${ic('star',1)}オリジナルポイント</div>`:''}${html(x)}${bv!=null&&v(x)===bv?`<div class="bestm">${ic('status-success',1)}${lab}</div>`:''}</td>`}).join('')}</tr>`}).join('');
 const head=`<tr><th class="corner" scope="col"><span>${L.length} 台</span></th>${L.map(x=>{const on=S.msel.includes(x.id),c=mcpu(x.cpu);return `<th scope="col" class="${!show&&on?'sel':''}">${show?'':`<div class="mh"><button class="mck${on?' on':''}" data-msel="${x.id}" aria-pressed="${on}" aria-label="${esc(x.name)} を選ぶ">${on?ic('check'):''}</button><span class="mk">${esc(x.mk)}</span></div>`}${show?`<div class="mk">${esc(x.mk)}</div>`:''}<div class="mnm">${esc(x.name)}</div>${x.original?`<div class="obadge${x.original.confirmed===false?' guess':''}" title="${esc(x.original.label)}">${ic('store')}${x.original.confirmed===false?'専用型番':'オリジナル'}（${esc(x.original.store)}）</div>`:''}${staff?`<div class="mtags">${c.arch==='Arm'?'<span class="qb weak sm">Arm</span>':''}</div>`:''}</th>`}).join('')}</tr>`;
 const table=L.length?`<div class="mtab card${show?' show':''}"><table><thead>${head}</thead><tbody>${rows}</tbody></table></div>`:'<p class="empty">条件に合う機種はありません。</p>';
 if(show)return `<div class="page full"><header class="bar"><button class="iconbtn" id="mshowOff" aria-label="店員の画面に戻る">${ic('arrow-left')}</button><h1>${narrow?'比較':'パソコンを比べる'}<span class="sub">${L.length} 台</span></h1><span style="display:flex;gap:14px;align-items:center">${rowsBtn}<button class="tg" id="mdiff" aria-pressed="${!!S.mdiff}"><i></i>${narrow?'違いだけ':'違いがある行だけ'}</button></span></header>
  <div class="scroll">${picker}${table}<div class="legend" style="color:var(--success-ink)">${ic('status-success',1)}<span style="font-weight:400;color:var(--ink-secondary)">は、この中で 1 台だけがいちばんの値です。バッテリーは動画再生時の目安です。</span></div></div></div>`;
 return `<div class="page"><div class="scroll"><div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:12px"><h1 class="h1" style="margin:0">機種</h1><span style="display:flex;gap:16px;align-items:center"><button class="tg" id="mstaff" aria-pressed="${staff}"><i></i>店員メモ</button><button class="km1-btn km1-btn--primary" id="mshowOn" style="min-height:40px;font-weight:700">お客様に見せる${S.msel.length?`（${S.msel.length} 台）`:''}</button></span></div>
 <div class="km1-tablist mkinds" role="tablist" aria-label="機種の種類">${KINDS.map(([k,l,sz])=>`<button class="km1-tab" role="tab" aria-selected="${S.mkind===k}" data-mkind="${k}">${l}<span class="mks">${sz}・${allModels().filter(x=>kindOf(x)===k).length}</span></button>`).join('')}</div>
 <div class="search">${ic('search')}<input id="mq" type="search" placeholder="機種名・型番・CPU・店名で探す" value="${esc(S.mq||'')}" aria-label="機種を探す"></div>
 <div class="chips">${chip('maker','all','すべて')}${D.makers.map(m=>chip('maker',m.maker,m.makerName.split('（')[0])).join('')}</div>
 <div class="chips" style="align-items:center">${chip('cp',1,'Copilot+ PC')}${chip('light',1,'1 kg 未満')}${chip('odd',1,'DVD・CD')}${chip('gpu',1,'専用 GPU')}${chip('orig',1,'店オリジナル')}
  <span style="margin-left:auto;display:flex;gap:14px;align-items:center;flex-wrap:wrap"><button class="tg" id="monly" aria-pressed="${!!S.monly}"><i></i>選んだ機種だけ（${S.msel.length}）</button><button class="tg" id="mdiff" aria-pressed="${!!S.mdiff}"><i></i>違いがある行だけ</button>${rowsBtn}
  <select class="km1-input" id="mstoreSel" style="min-height:36px" aria-label="店で絞る"><option value="all">店：すべて</option>${[...new Set(allModels().filter(x=>x.original).map(x=>x.original.store))].map(st=>`<option value="${esc(st)}"${f.store===st?' selected':''}>${esc(st)}（${allModels().filter(x=>x.original?.store===st).length}）</option>`).join('')}</select>
  <select class="km1-input" id="msortSel" style="min-height:36px" aria-label="並べ順">${Object.entries(MSORT).map(([k,[l]])=>`<option value="${k}"${S.msort===k?' selected':''}>${l}</option>`).join('')}</select></span></div>
 <p class="date" style="font-size:12px;margin:4px 0 10px">お客様に見せる前提の表です（仕様をそのまま並べます）。型番・メモ・出典は「店員メモ」で出します。チェックした機種は左に寄り、「お客様に見せる」で大きく表示します。</p>
 ${picker}${table}</div></div>`}

/* ===== 描画とイベント ===== */
function render(){const [side,bnav]=navHtml();
 const body=S.view==='home'?home():S.view==='scenes'?scenes():S.view==='play'?play():S.view==='learn'?learn():S.view==='quiz'?quiz():models();
 const pres=S.view==='models'&&!!S.mshow;$('#app').classList.toggle('pres',pres);
 $('#app').innerHTML=(pres?'':side)+`<main>${body}</main>`+(body.startsWith('<div class="page full"')?'':bnav);
 const lg=$('#log');if(lg)window.scrollTo(0,document.documentElement.scrollHeight);
 const inp=$('#in');if(inp)inp.focus({preventScroll:true})}
document.addEventListener('click',e=>{const t=e.target.closest('button,a[data-kcard]');if(!t)return;const d=t.dataset;
 if(d.start){start(d.start);return}
 if(d.base){S.base=d.base;if(location.hash!=='#scenes')location.hash='scenes';else render();return}
 if(d.kcard){e.preventDefault();S.kcard=d.kcard;S.kq='';if(location.hash!=='#learn')location.hash='learn';else render();window.scrollTo(0,0);return}
 if(d.kcat){S.kcat=d.kcat;S.kcard=matchMedia('(max-width:899px)').matches?null:(itemsOf(d.kcat)[0]||{}).id;render();return}
 if(t.id==='kback'||t.id==='kback2'){if(S.kcard)S.kcard=null;else S.kcat=null;render();return}
 // 確認問題の答え・解き直し。画面の位置はそのままにする / answer a check question, keep the scroll position
 if(d.kc!==undefined&&S.kchk){const card=D.knowledge.items.find(k=>k.id===S.kchk.id),z=S.kchk,i=+d.kc;if(z.ans[i]!=null)return;z.ans[i]=+d.j;
  const q=card.check[i],ok=z.ord[i][z.ans[i]]===q.answer;ST.quiz.push({qid:q.id,ok,cat:card.category,kid:card.id,t:Date.now()});
  if(z.ans.every(x=>x!=null)){const all=card.check.every((q,k)=>z.ord[k][z.ans[k]]===q.answer);if(all){ST.mastered=ST.mastered||{};ST.mastered[card.id]=Date.now()}}
  save();keepScroll(render);return}
 if(d.kretry){S.kchk=null;keepScroll(render);return}
 if(d.qs!==undefined){quizStart(d.qs||null);if(location.hash!=='#quiz')location.hash='quiz';else render();return}
 if(d.qn){ST.qn=+d.qn;save();render();return}
 if(d.qa!==undefined&&S.quiz&&S.quiz.ans==null){const z=S.quiz;z.ans=+d.qa;quizMark(z.ans===z.list[z.i].answer);keepScroll(render);const e=$('#qres');if(e)e.scrollIntoView({block:'nearest'});return}
 if(t.id==='qown'){quizOverride();return}
 if(t.id==='qnext'){S.quiz.i++;S.quiz.ans=null;S.quiz.own=false;render();window.scrollTo(0,0);return}
 if(t.id==='qback'){S.quiz=null;render();return}
 if(d.pf){const k=d.pf;if(k==='maker')S.pf.maker=d.v;else S.pf[k]=!S.pf[k];render();return}
 if(d.msel){const i=S.msel.indexOf(d.msel);if(i>=0)S.msel.splice(i,1);else S.msel.push(d.msel);if(!S.msel.length)S.monly=false;render();return}
 if(d.mkind){S.mkind=d.mkind;render();return}
 if(d.mpair){const x=mById(d.mpair),ids=x.original?[x.original.baseId,x.id]:[x.id,...mKids(x.id).map(y=>y.id)];S.msel=ids;S.monly=true;S.mkind=kindOf(x);S.pf={...S.pf,maker:'all',cp:false,light:false,odd:false,gpu:false,orig:false,store:'all'};S.mq='';render();toast(`${ids.length} 台を並べました。「選んだ機種だけ」を切ると一覧に戻ります。`);return}
 if(t.id==='mstaff'){S.mstaff=!S.mstaff;render();return}
 if(t.id==='mshowOn'){S.mshow=true;render();window.scrollTo(0,0);return}
 if(t.id==='mshowOff'){S.mshow=false;render();return}
 if(t.id==='monly'){if(!S.msel.length){toast('機種名の上のチェックで選んでください。');return}S.monly=!S.monly;render();return}
 if(t.id==='mdiff'){S.mdiff=!S.mdiff;render();return}
 if(t.id==='mrowsBtn'){S.mrowsOpen=!S.mrowsOpen;render();return}
 if(t.id==='mrowsClose'){S.mrowsOpen=false;render();$('#mrowsBtn')?.focus();return}
 if(d.mrow){const i=S.mrows.indexOf(d.mrow);if(i>=0){if(S.mrows.length===1){toast('項目は 1 つ以上選んでください。');return}S.mrows.splice(i,1)}else S.mrows=MROWS_ALL.filter(k=>k===d.mrow||S.mrows.includes(k));mrowsSave();render();$(`[data-mrow="${d.mrow}"]`)?.focus();return}
 if(d.mrp){S.mrows=d.mrp==='all'?[...MROWS_ALL]:[...MROWS_BASIC];mrowsSave();render();return}
 if(t.id==='wcopy'){const x=wordsText();(navigator.clipboard?navigator.clipboard.writeText(x):Promise.reject()).then(()=>toast(`${ST.words.length} 件を写しました。`),()=>{const a=document.createElement('textarea');a.value=x;document.body.append(a);a.select();document.execCommand('copy');a.remove();toast(`${ST.words.length} 件を写しました。`)});return}
 if(t.id==='wclear'){ST.words=[];save();render();toast('一覧を空にしました。');return}
 if(t.id==='anyone'){anyone();window.scrollTo(0,0);return}
 if(t.id==='apDrill'||t.id==='apNext'){anyone(true);window.scrollTo(0,0);return}
 if(t.id==='apAgain'){start(R.sc.id,{drill:R.appr.drill});return}
 if(t.id==='apGo'){R.appr.drill=false;R.appr.end=null;R.back=null;R.stage='hear';render();return}
 if(t.id==='apWatch'){apprSend(null);return}
 if(t.id==='apHint'){apprHint();return}
 if(t.id==='toDrill'){drill();if(location.hash!=='#play')location.hash='play';else render();window.scrollTo(0,0);return}
 if(!R)return;
 if(d.act){send(`（${ACTL[d.act]}）`);return}
 if(t.id==='takeBack'){takeBack();return}
 if(t.id==='fixT'){const m=R.log.filter(m=>m.t==='me').pop();m.pick=!m.pick;render();const f=$('.fix');if(f)f.scrollIntoView({block:'nearest'});return}
 if(d.fix){fixAs(d.fix);return}
 if(d.wrong){const m=R.log[+d.wrong];keepWord(m.text,'「'+(m.got.map(lab).join('・'))+'」と受け取った');m.kept=true;render();return}
 if(t.id==='toReal'){realNew();R.stage='real';render();window.scrollTo(0,0);return}
 if(t.id==='realNew'){realNew();render();window.scrollTo(0,0);return}
 if(t.id==='realBack'){R.stage='result';render();window.scrollTo(0,0);return}
 if(d.real){R.real.pick=+d.real;render();window.scrollTo(0,0);return}
 if(t.id==='realAll'){const G=realPool().filter(x=>x.fit===2),k=kindOf(R.real.L.find(x=>x.fit===2)?.m||G[0].m),L=G.filter(x=>kindOf(x.m)===k).sort((a,b)=>a.unk-b.unk).slice(0,8);S.msel=L.map(x=>x.m.id);S.monly=true;S.mkind=k;S.pf={...S.pf,maker:'all',cp:false,light:false,odd:false,gpu:false,orig:false,store:'all'};S.mq='';location.hash='models';toast(`条件に合う ${G.length} 機種のうち ${L.length} 機種を並べました。`);return}
 if(t.id==='memoT'){R.memo=!R.memo;render();return}
 if(t.id==='hint'){hint();return}
 if(t.id==='toCmp'){R.stage='compare';render();window.scrollTo(0,0);return}
 if(d.pickc){R.pickId=d.pickc;render();return}
 if(t.id==='swap'){const C=R.sc.proposal.candidates.filter(c=>c.id!==(R.pickId||R.sc.proposal.candidates[0].id));const cur=C.findIndex(c=>c.id===R.cmpB);R.cmpB=C[(cur+1)%C.length].id;render();return}
 if(t.id==='diffOnly'){R.diffOnly=!R.diffOnly;render();return}
 if(t.id==='staffMemo'){R.staffMemo=!R.staffMemo;render();return}
 if(t.id==='toExplain'){if(!R.pickId)return;const c=R.sc.proposal.candidates.find(x=>x.id===R.pickId);R.log.push({t:'me',text:`「${c.name}」をおすすめします。`,fbs:[{k:c.fit===2?'ok':c.fit===1?'wa':'ng',text:c.feedback}]});
  const a=(R.sc.customerAsks||[]).find(x=>!R.done.has(x.id)&&x.trigger.afterIntent==='propose');if(a)R.pending=a;R.stage='explain';render();window.scrollTo(0,0);return}
 if(d.tp){const i=R.order.indexOf(d.tp);if(i>=0)R.order.splice(i,1);else if(R.order.length<2)R.order.push(d.tp);render();return}
 if(t.id==='toConcern'){if(R.pending){$('#in').focus();return}if(R.order.length<2)return;R.stage='concern';render();window.scrollTo(0,0);return}
 if(d.con){R.concern=R.sc.concern.options.find(o=>o.id===d.con);closeOpen(R.sc);render();window.scrollTo(0,0);return}
 if(t.id==='toResult'){finish();window.scrollTo(0,0);return}
 if(t.id==='cNext'){drill();render();window.scrollTo(0,0);return}
 if(t.id==='toReview'){R.stage='review';render();window.scrollTo(0,0);return}
 if(t.id==='toCards'){const k=knowCards()[0];if(k){S.kcard=k.id;location.hash='learn'}return}});
document.addEventListener('input',e=>{const id=e.target.id;if(id==='kq'||id==='mq'){if(id==='kq')S.kq=e.target.value;else S.mq=e.target.value;const pos=e.target.selectionStart;render();const k=$('#'+id);k.focus();k.setSelectionRange(pos,pos)}});
document.addEventListener('change',e=>{if(e.target.id==='shopSel'){ST.shop=e.target.value;save();realNew();render();return}if(e.target.id==='msortSel'){S.msort=e.target.value;render()}if(e.target.id==='mstoreSel'){S.pf.store=e.target.value;render()}});
function toast(m){let t=$('#toast');if(!t){t=document.createElement('div');t.id='toast';t.className='toast';t.setAttribute('role','status');document.body.appendChild(t)}t.textContent=m;t.classList.add('on');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('on'),2600)}
document.addEventListener('submit',e=>{e.preventDefault();const v=$('#in').value.trim();if(!v)return;if(S.view==='quiz')quizWrite(v);else if(R.stage==='close')closeSend(v);else if(R.stage==='approach')apprSend(v);else send(v)});
document.addEventListener('keydown',e=>{if(e.target.id==='in'&&e.key==='Enter'&&!e.isComposing&&!e.shiftKey){e.preventDefault();$('#f').requestSubmit()}});
let lastW=innerWidth;addEventListener('resize',()=>{if((innerWidth<900)!==(lastW<900)){lastW=innerWidth;render()}});
fetch('data.json').then(r=>r.json()).then(d=>{D=d;P=D.intents.map(it=>({id:it.id,ex:it.examples.map(e=>norm(e)),kw:it.keywords.map(k=>norm(k,false))}));go()})
 .catch(()=>{$('#app').innerHTML='<p style="padding:32px">データを読み込めませんでした。ページを開き直してください。</p>'});
}
