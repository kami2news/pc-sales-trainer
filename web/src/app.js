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
// 「？」を付けない話し方（音声入力など）も、聞く言葉と「〜ます」で終われば質問とみなす（tools/matcher.py の _open_ask と同じ）
// Spoken input often has no question mark: a question word plus a plain ending still counts as asking
const OPENA=/(どんな|どう(?!ぞ|も)|どの(?!よう|メーカー|機種)|どこ(?!でも)|どちら(?!でも|も)|どれ(?!でも|も)|誰|いつ(?!でも)|何(?!か|でも|度か)|なに(?!か)|いくら(?!でも)|いくつ(?!か)).*(ます|です|ました)$|(って|とか|ところ|こと|もの|くらい).*(あります|います|ありました|されます|使います|ですか)$|(って|とか|何か).*(てます|分かります)$|たりします$/,
 CLOSEDA=/か(は|で|に|を|が|も|によ|どうか)|ください|ますので|ますから|変わ|決まり|で決ま|次第|できます|こともあります|場合|私|僕|うち|当店|こちら|お店|みなさん/;
const openAsk=t=>{const s=flat(t).replace(PUNCT,'');return s.length<=32&&OPENA.test(s)&&!CLOSEDA.test(s)};
const isAskS=(t,m='')=>{if(/[?？]/.test(m)||(!m&&openAsk(t)))return true;const s=norm(t,false);return /(か|かね|かな|でしょう|っけ|かしら)$/.test(s)||D.dict.askWords.some(w=>s.includes(norm(w,false)))};
// 聞き取りが外れたとき、言いたかったことを選び直す。会話はそこからやり直し、言葉は「伝わらなかった言葉」に残す
// When a line is misread, pick what was meant: the turn is replayed with that topic and the phrase is kept
const chooseHtml=ap=>`<div class="fix" role="group" aria-label="言いたかったことを選ぶ"><b>${ap?'どんな声かけでしたか':'何を聞きましたか'}</b><div class="acts">${(ap?APK:CHOICES).map(c=>`<button type="button" class="act" data-fix="${c}">${esc(ap?D.approach.kinds[c].label:lab(c))}</button>`).join('')}</div></div>`;
function fixAs(id){const m=R.log.filter(m=>m.t==='me').pop(),text=m.text;if(m.appr){Object.assign(R,R.back);keepWord(text,`声かけ → 正しくは「${D.approach.kinds[id].label}」`);apprSend(text,id);const x=R.log.filter(m=>m.t==='me').pop();x.fixed=true;return render()}
 const got=m.got&&m.got.length?m.got.map(lab).join('・'):'聞き取れず';Object.assign(R,R.back);send(text,id);keepWord(text,`「${got}」→ 正しくは「${lab(id)}」`);R.log.filter(m=>m.t==='me').pop().fixed=true;render()}
const askPart=t=>splitParts(t).filter(([p,m])=>isAskS(p,m)).map(([p,m])=>p+(m||'。')).join('');
const TAIL=/^.*(?:けど|けれど|ので|んで|が|から)、/;
function askHits(p){const tail=p.replace(TAIL,'');for(const t of [...(tail!==p&&[...norm(tail)].length>=4?[tail]:[]),p]){const h=matchOne(t,isAskI);if(h.length)return h}return[]}
// 質問の文があれば、そこだけで聞きたいことを決める（tools/matcher.py の match と同じ）
const HEARING=new Set(['volume','paper','quality','scan','current_printer','ink_cost','connect','subject_far','current_cam','lens','edit','video','selfie','purpose','purpose_more','carry','place','current_pc','pain','user','budget','deadline','years','data','peripherals','software','screen','experience','preference','worry','internet','game']);
const flat=t=>{let s=t.normalize('NFKC');for(const [a,b] of D.dict.polite||[])s=s.replaceAll(a,b);return s};
const TELLS=/(ます|です|ました|でした|ません|ですね|ますね|ましたね|ですよ|ますよ|ですよね|ますよね|ください|くださいね)$/;
const isTelling=t=>{const P=splitParts(t);return P.length>0&&P.every(([p,m])=>!isAskS(p,m)&&TELLS.test(flat(p).replace(PUNCT,'')))};
// 言い切りの文だけなら、聞き出す話題は外す（tools/matcher.py と同じ） / a plain statement never counts as asking
// 質問の文に、あいさつ・相づち・説明の言葉がまざっていても、聞いたことのほうを受け取る（tools/matcher.py の _prefer_ask と同じ）
// A question that happens to contain a greeting, a nod or an explaining phrase is still a question
function preferAsk(t,h){const p=splitParts(t);if(!h.length||p.length!==1||!isAskS(...p[0]))return h;const ex=h[0]==='explain'&&!jargon(t).length&&!/ね$/.test(flat(t).replace(PUNCT,''));
 if(!ex&&!['acknowledge','thanks'].includes(h[0]))return h;const q=askHits(p[0][0]);return q.length?q.slice(0,1):h}
function match(t){const h=preferAsk(t,matchAll(t));if(!h.length||!isTelling(t))return h;const k=h.filter(x=>!HEARING.has(x));return k.length?k:matchOne(t,i=>!HEARING.has(i)).slice(0,1)}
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
const isNoise=t=>!/[ぁ-んァ-ヶ一-龠]{2}/.test(t)||/(.)\1{7}/u.test(t);
// お客様の返事（tools/matcher.py の reply と同じ手順。言い回しはランダムに選ぶ）
function reply(sc,text,asked,rev,turn,state,force){const st={...(state||newState())},pe=sc.persona,C=D.dict.chat,who=pe.defaultSpeaker;
 const prio=new Set(D.intents.filter(i=>i.priority||i.topic).map(i=>i.id));let hits=force?[force]:match(text);
 // 本題を聞かれたら、あいさつの返事（来店の用件）をもう一度言わない / the topic wins over the greeting
 if(hits.some(h=>!SOCIAL.has(h)))hits=hits.filter(h=>h!=='greet');
 const biz=hits.filter(h=>!['talk','chat'].includes(kindOfI(h))||prio.has(h));const lines=[],reveals=[],notes=[];
 if(st.aside>=0){const n=norm(text,false),told=norm(splitParts(text).filter(([p,m])=>!isAskS(p,m)).map(([p])=>p+'。').join(''),false),cue=C.cues.some(c=>n.includes(norm(c,false)))&&(!biz.length||C.cues.some(c=>told.includes(norm(c,false))));
  const got=cue||!biz.length||hits.some(h=>kindOfI(h)==='chat'||h==='acknowledge');
  // 絵文字や 1 文字だけの入力は、受け止めたことにしない / noise is not a reaction
  if(!hits.length&&!cue&&isNoise(text)){}else if(got){st.rapport++;notes.push({intent:null,quality:'good',feedback:C.notes[biz.length?'asideBack':'asideOnly']});if(!biz.length)lines.push({speaker:who,text:pe.asides[st.aside].follow,kind:'follow'})}
  else notes.push({intent:null,quality:'tip',feedback:C.notes.asideIgnored});if(hits.length||cue||!isNoise(text))st.aside=-1}
 if(!hits.length&&!lines.length&&!isQuestion(text)){const L=[{speaker:who,text:pick(D.dict.heard)}],N=[...notes,{intent:null,quality:'info',feedback:D.dict.heardFeedback}];
  spend(sc,st,D.dict.patience.cost.chat,L,N);return{intents:[],lines:L,reveals:[],notes:N,state:st}}
 if(!hits.length&&!lines.length){const L=[{speaker:who,text:pick(D.dict.fallback)}],N=[...notes,{intent:null,quality:'miss',feedback:D.dict.missFeedback}];
  spend(sc,st,D.dict.patience.cost.miss,L,N);return{intents:[],lines:L,reveals:[],notes:N,state:st}}
 if(hits.length>1&&asked.has(hits[0])&&!asked.has(hits[1]))hits=[hits[1],hits[0],...hits.slice(2)];
 hits=[...hits.filter(h=>kindOfI(h)==='chat'),...hits.filter(h=>kindOfI(h)!=='chat')];
 const answered=[];let repeat=false,cool=false;
 for(let iid of hits){if(asked.has(iid)&&(answered.length||(biz.length&&kindOfI(iid)==='chat')))continue;if(lines.length&&!biz.length)continue;
  if(biz.length&&kindOfI(iid)==='talk'&&!prio.has(iid)){answered.push(iid);continue}
  const base=D.intents.find(i=>i.id===iid);let r=sc.responses[iid],q=null,fb=null;const af=base.afterHearing;
  if(af&&coverage(sc,rev)>=af.minCoverage){r=sc.responses[af.answerKey]||{text:[af.genericAnswer],reveals:[]};q=af.quality;fb=r.feedback||af.feedback;iid=af.answerKey}
  if(!r)r={text:[base.genericAnswer],reveals:[]};let t=pick(r.text);
  const isChat=kindOfI(iid)==='chat';
  if(isChat&&asked.has(iid)){r={...r,reveals:[],feedback:C.notes.again,quality:'good'};t=D.dict.repeatPrefix+t}
  else if(asked.has(iid)&&(r.reveals||[]).length){t=D.dict.repeatPrefix+t;repeat=true}
  if(isChat){st.chats++;const g=r.rapport??1;if(!asked.has(iid)&&g)st.rapport+=g;if(!g)cool=true}
  if(!(isChat&&r.rapport===0&&biz.length))lines.push({speaker:r.speaker||who,text:t});
  reveals.push(...(r.reveals||[]));notes.push({intent:iid,quality:q||r.quality||base.defaultQuality,feedback:fb||r.feedback||base.feedback||''});answered.push(iid)}
 if(answered.length)hits=answered;
 st.run=biz.length?0:st.run+1;let ex=null;
 if(st.run>=(pe.chatRunLimit||2)){ex={speaker:who,text:pe.nudge,kind:'nudge'};notes.push({intent:null,quality:'tip',feedback:C.notes.overChat});st.nudged++;st.run=0}
 else if(pe.confide&&!st.confided&&!cool&&turn>=2&&st.rapport>=(pe.confideAt||2)){ex={speaker:who,text:pe.confide,kind:'confide'};reveals.push('story');notes.push({intent:null,quality:'key',feedback:C.notes.confide});st.confided=true}
 else if(st.shown<(pe.asides||[]).length&&(pe.asideTurns||[]).includes(turn)){ex={speaker:who,text:pe.asides[st.shown].text,kind:'aside'};st.aside=st.shown;st.shown++}
 if(ex)lines.push(ex);
 if(casual(text)&&!st.casual&&(st.casual=true))notes.push({intent:null,quality:'tip',feedback:D.dict.casualTip});
 const j=jargon(text).filter(x=>!(pe.knownTerms||[]).includes(x));
 if(j.length&&!hits.includes('spec_jargon')&&!hits.some(isExp))notes.push({intent:null,quality:'tip',feedback:`「${j[0]}」はお客様の言葉に言い換えると伝わります。`});
 const c=D.dict.patience.cost;let cost=biz.length?c.ask:(pe.mood.id==='hurried'?c.chatHurried:c.chat);
 if(notes.some(x=>x.quality==='weak'||x.quality==='tip'))cost+=c.weak;if(repeat)cost+=c.repeat;if(ex&&ex.kind==='nudge')cost+=c.nudge;if(st.rapport>=2)cost-=c.rapportBonus;
 spend(sc,st,cost,lines,notes);
 // 大事なことを聞けていれば、時間切れを失敗と言わない / running out after hearing what matters is not a failure
 if(st.over&&heardEnough(sc,[...rev,...reveals])){const x=notes.find(x=>x.feedback===D.dict.patience.notes.over);if(x){x.quality='good';x.feedback=D.dict.patience.notes.overOk}}
 return{intents:hits,lines,reveals:[...new Set(reveals)].sort(),notes,state:st}}
const heardEnough=(sc,ids)=>coverage(sc,new Set(ids))>=D.dict.patience.enough;
function nextAsk(sc,turn,last,done){const A=sc.customerAsks||[];
 return A.find(a=>!done.has(a.id)&&last.includes(a.trigger.afterIntent))||A.find(a=>!done.has(a.id)&&a.trigger.afterTurn!=null&&turn>=a.trigger.afterTurn)||null}
const NEGA=/^.{0,10}?(とは(言|い)|とは限|とはかぎ|とまでは|わけでは|わけじゃ|保証は|約束は)/;
function judge(a,ans){const n=norm(ans,false),has=k=>{const x=norm(k,false);return!!x&&n.includes(x)};
 // 「必ずできるとは言えません」のような打ち消しは、言い切りと数えない / a negated promise is not a promise
 const bad=k=>{const x=norm(k,false);if(!x)return false;for(let i=n.indexOf(x);i>=0;i=n.indexOf(x,i+1))if(!NEGA.test(n.slice(i+x.length,i+x.length+16)))return true;return false};
 for(const g of a.ng||[])if(g.keywords.some(bad))return{score:0,ng:true,feedback:g.feedback};
 const cov=a.points.filter(p=>p.keywords.some(has)).map(p=>p.label),mis=a.points.map(p=>p.label).filter(l=>!cov.includes(l));
 const need=Math.min(a.need||2,a.points.length),score=cov.length>=need?2:cov.length?1:0;
 return{score,feedback:score===2?'大事なところを押さえて答えられています。'+(mis.length?`「${mis[0]}」も添えるとさらに安心です。`:''):score===1?`「${cov[0]}」はできています。「${mis[0]}」も添えましょう。`:`お客様の聞きたいことに届いていません。「${mis[0]}」から答えましょう。`}}

/* ===== 記録（この端末だけ） ===== */
let ST={records:[],read:{},quiz:[],mastered:{}};
try{ST=Object.assign(ST,JSON.parse(localStorage.getItem(DP.store)||'{}'))}catch(e){}
// 会話は新しい 120 回ぶんだけ残す。入りきらないときは、古い会話から手放して点数を守る / keep scores even when storage is full
const save=()=>{const put=()=>localStorage.setItem(DP.store,JSON.stringify(ST));try{put()}catch(e){const L=ST.records.filter(r=>r.log);L.slice(0,Math.ceil(L.length*.7)).forEach(r=>delete r.log);try{put()}catch(e){}}};
/* 6 つの段：見出し・満点・アイコン。合格は 100 点中 70 点 / the six graded steps and the pass mark */
const PASS=70,PARTS={ap:['声かけ',10,'people'],h:['ヒアリング',30,'chat'],pr:['機種の提案',25,'product'],ex:['説明の順番',15,'list'],co:['不安への対応',10,'status-success'],cl:['締め',10,'chat']};
// 会話を [だれ, 言葉] で残す（0 店員・1 お客様・2 様子） / compact transcript
function talkLog(){const c=R.close,L=R.log.filter(m=>m.t!=='sys').map(m=>[m.t==='me'?0:m.kind==='act'?2:1,m.text]);
 if(R.order.length)L.push([0,R.order.map(id=>ptext(R.sc.proposal.talkPoints.find(t=>t.id===id)||{})).join('。')]);if(R.concern)L.push([1,R.sc.concern.line],[0,R.concern.text]);
 if(c){L.push([1,c.line]);c.tries.forEach((t,i)=>{L.push([0,t]);if(!i&&c.tries.length>1)L.push([1,c.again])})}return L}
// 描き直しても、読んでいた位置を保つ / re-render without losing the scroll position
const keepScroll=f=>{const els=[...document.querySelectorAll('.kdet,.scroll')],tops=els.map(e=>e.scrollTop),y=window.scrollY;f();[...document.querySelectorAll('.kdet,.scroll')].forEach((e,i)=>{if(tops[i]!=null)e.scrollTop=tops[i]});window.scrollTo(0,y)};

/* ===== 見た目の部品 ===== */
const DIFF=['','やさしい','ふつう','むずかしい'];
const av=(b,size=40)=>{const [c,i]=BASE[b]||['#7a7574','person'];return `<span class="av" style="width:${size}px;height:${size}px;background:color-mix(in srgb,${c} 16%,var(--surface));border-color:color-mix(in srgb,${c} 45%,transparent);--is:${Math.round(size*.46)}px">${ic(i)}</span>`};
function ring(v,size=40,sw=4,col){const r=(size-sw)/2,c=2*Math.PI*r,p=Math.max(0,Math.min(1,(v||0)/100));col=col||(v>=80?'var(--brand)':v>=60?'var(--brand)':'var(--warning-ink)');
 return `<span class="ring" style="width:${size}px;height:${size}px"><svg width="${size}" height="${size}"><circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="var(--surface-pressed)" stroke-width="${sw}"/>${v==null?'':`<circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-dasharray="${c*p} ${c}"/>`}</svg><b class="num" style="font-size:${Math.round(size*.3)}px">${v==null?'':Math.round(v)}</b></span>`}
const meter=(v,cls='')=>`<div class="meter ${cls}"><i style="width:${Math.max(0,Math.min(100,v))}%"></i></div>`;
const bases=()=>ORDER.map(b=>D.scenarios.find(s=>s.id===b+'-a')).filter(Boolean);
const recs=b=>ST.records.filter(r=>r.base===b);
const best=b=>{const r=recs(b);return r.length?Math.max(...r.map(x=>x.score)):null};

/* ===== 画面の切り替え ===== */
const S={view:'home',base:null,kcat:null,kcard:null,kq:'',quiz:null,msel:[],mq:'',mv:'list',mf:{}};
let R=null;
// 記録・段ごとの練習・今日の 3 分・条件から 3 台（plus.js、KM1 版だけ） / extra views live in plus.js, KM1 build only
const PLUS=typeof recordsPage==='function';
const NAV=[['home','home','ホーム'],['learn','book','知識'],['play','chat','ロールプレイ'],['quiz','task-list','クイズ'],['models','product','機種']];
function navHtml(){const cur={scenes:'play',records:'home',day:'home',settings:isPhone()?'home':'settings',choose:'models'}[S.view]||S.view;
 const L=NAV.map(([id,i,l])=>`<a href="#${id}"${cur===id?' aria-current="page"':''}>${ic(i,cur===id)}${l}</a>`).join('');
 return [`<aside class="side">${isPhone()?'':deptBtn()}<nav aria-label="画面">${L}</nav>${isPhone()?'':toolBtns(1,1,'rtl')}</aside>`,`<nav class="bnav" aria-label="画面">${L}</nav>`]}
/* 探す・元に戻す（動きは tools.js）。iPad は左の列の下、スマホは題名の右 / search and undo buttons; behaviour lives in tools.js */
const toolBtns=(find,un,c='hdt')=>{if(typeof openFind!=='function')return '';const u=un&&undoShown(),n=undoTop(),lab=c==='rtl';
 return `<div class="${c}">${find?`<button type="button" class="${lab?'rtb':'iconbtn'}" id="findBtn" ${lab?'':'aria-label="まとめて探す"'}>${ic('search')}${lab?'探す':''}</button>`:''}${u?`<button type="button" class="${lab?'rtb':'iconbtn'}" id="undoBtn" aria-disabled="${!n}" aria-label="${n?`元に戻す：${esc(n.l)}`:'元に戻す'}">${ic('undo')}${lab?'元に戻す':''}</button>`:''}${PLUS&&lab?`<a class="rtb" href="#settings"${S.view==='settings'?' aria-current="page"':''}>${ic('settings',S.view==='settings')}設定</a>`:''}</div>`};
// 画面の題名。スマホでは右に、探す・元に戻す / page title row
const ttl=(t,sub='',find=1)=>`<div class="hd1"><h1 class="h1">${t}${sub?`<span>${sub}</span>`:''}</h1>${isPhone()?deptBtn()+toolBtns(find,1).replace(/<\/div>$/,PLUS&&S.view==='home'?`<a class="iconbtn" href="#settings" aria-label="設定">${ic('settings')}</a></div>`:'</div>'):''}</div>`;
// 最高点。輪のグラフをやめ、数字だけを右にそろえる / best score as a plain right-aligned number
/* 買い場：[id, 名前, ページ, アイコン, 中身]。切り替えの動きは settings.js / departments; the menu lives in settings.js */
const DEPTS=[['pc','PC','./','devices','ノート・一体型'],['camera','カメラ','camera.html','camera','ミラーレス・コンパクト・アクションカム'],['printer','プリンター','printer.html','print','家庭用インクジェット・レーザー']];
const deptBtn=()=>{if(!PLUS)return '';const x=DEPTS.find(d=>d[0]===DP.id);return `<button type="button" class="dbtn" id="deptBtn" aria-haspopup="true" aria-expanded="false" aria-label="買い場：${x[1]}。切り替える">${ic(x[3],1)}<span>${x[1]}${ic('chevron-down')}</span></button>`};
const score=v=>v==null?'<span class="sc0">まだ</span>':`<span class="sc0 on"><b class="num">${Math.round(v)}</b> 点</span>`;
/* 画面の幅：スマホ／iPad 縦／iPad 横 / breakpoints shared with the CSS */
const PHONE='(max-width:699px)',isPhone=()=>matchMedia(PHONE).matches,TOUCH=matchMedia('(pointer:coarse)').matches;
function go(){let h=location.hash.slice(1)||'home';S.wipe=false;S.mshow=false;S.mfopen=false;
 // #compare=機種,機種 で比べる画面を開く（戻る・共有ができる） / the compared models live in the URL
 if(h.startsWith('compare=')){const I=decodeURIComponent(h.slice(8)).split(',').filter(mById).slice(0,MCMAX);S.mv=I.length?'cmp':'list';if(I.length)S.msel=I;h='models'}else if(h.startsWith('model=')){const id=decodeURIComponent(h.slice(6));S.mv='list';S.mdet=mById(id)?id:null;h='models'}else if(h==='models'){S.mv='list';S.mdet=null}else if(PLUS&&(h==='records'||h.startsWith('records='))){S.rec=+h.slice(8)||null;h='records'}
 S.view=['home','scenes','play','learn','quiz','models',...(PLUS?['records','choose','settings',...(S.day?['day']:[])]:[])].includes(h)?h:'home';if(S.view==='play'&&!R)S.view='scenes';
 // 出せない画面のときは別の画面を出し、URL もそれに合わせる。食い違ったままだと、次に押しても「もう開いている」とみなされて動かない
 // When a screen is unavailable, fix the URL too: a stale #play made the next press look like "already there" and do nothing
 if(S.view!==h)history.replaceState(null,'','#'+S.view);
 render()}
// 画面を移る。URL が同じでも、必ず画面を選び直す / always re-resolve the view, even when the hash is unchanged
const nav=h=>{if(location.hash!=='#'+h)location.hash=h;else go()};
window.addEventListener('hashchange',go);

/* ===== ホーム ===== */
function nextScenario(){const bs=bases();const un=bs.find(s=>!recs(s.base).length);if(un)return un;
 return bs.slice().sort((a,b)=>best(a.base)-best(b.base))[0]}
function weekly(){const now=new Date(),d=(now.getDay()+6)%7,mon=new Date(now.getFullYear(),now.getMonth(),now.getDate()-d).getTime();
 const c=[0,0,0,0,0,0,0];const wk=ST.records.filter(r=>r.t>=mon);wk.forEach(r=>c[(new Date(r.t).getDay()+6)%7]++);
 const avg=wk.length?Math.round(wk.reduce((a,r)=>a+r.score,0)/wk.length):null;return{c,d,n:wk.length,avg}}
function missedOf(b){const m={};recs(b).forEach(r=>(r.missed||[]).forEach(x=>m[x]=(m[x]||0)+1));return Object.entries(m).sort((a,b)=>b[1]-a[1]).slice(0,2).map(x=>NEED[x[0]]||x[0])}
const canResume=()=>R&&!R.only&&!R.appr?.drill&&!R.close?.drill&&['approach','hear','compare','explain','concern','close'].includes(R.stage)&&(R.log.length||R.stage!=='approach');
function home(){const now=new Date(),wd='日月火水木金土'[now.getDay()],ns=nextScenario(),bs=best(ns.base),mi=missedOf(ns.base),w=weekly();
 const mx=Math.max(1,...w.c),stt=(t,v,p,c)=>`<div class="stt"><span>${t}</span><b class="num">${v}</b>${meter(p,c)}</div>`;
 const wcard=`<div class="lbl"><span>今週の練習</span><a class="klink" href="#records">記録と伸び</a></div><div class="wks"><div class="fig"><b class="num">${w.n}</b> 回<small>${w.avg==null?'まだ練習していません':`平均 ${w.avg} 点`}</small></div><div class="wk" role="img" aria-label="今週は ${w.n} 回練習">${w.c.map((v,i)=>`<div class="${i===w.d?'td':''}"><i class="${v?'':'z'}" style="height:${v?Math.max(10,40*v/mx):2}px"></i>${'月火水木金土日'[i]}</div>`).join('')}</div></div>`;
 const qs=ST.quiz.slice(-20),qr=qs.length?Math.round(100*qs.filter(x=>x.ok).length/qs.length):null;
 const catR=D.knowledge.categories.map(c=>{const a=ST.quiz.filter(x=>x.cat===c.id);return{c,r:a.length?Math.round(100*a.filter(x=>x.ok).length/a.length):null}}).filter(x=>x.r!=null&&x.r<80).sort((a,b)=>a.r-b.r).slice(0,3);
 const due=dueIds().length;
 const qcard=`<div class="lbl"><span>クイズ</span><span>${qs.length?`直近 ${qs.length} 問`:''}</span></div>${stt('正答率',qr==null?'まだ':`${qr} %`,qr||0)}
  ${catR.map(x=>`<button class="rowi sm" data-qs="${x.c.id}"><span class="qb weak">苦手</span><span class="tx">${esc(x.c.name)}</span><span class="sc0 on"><b class="num">${x.r}</b> %</span>${ic('chevron-right')}</button>`).join('')}`;
 const all=D.knowledge.items,km=all.filter(k=>mastered(k.id)).length,kp=Math.round(100*km/all.length);
 const nextK=all.find(k=>!mastered(k.id)&&ST.read[k.id])||all.find(k=>!mastered(k.id));
 const weakK=all.filter(k=>wrongK(k.id)&&!mastered(k.id)).slice(0,3);
 const kcard=`<div class="lbl"><span>知識</span><span>確認問題に全問正解で習得</span></div>${stt('習得したカード',`${km} / ${all.length} 枚`,kp)}
  ${weakK.map(k=>`<button class="rowi sm" data-kcard="${k.id}"><span class="qb weak">苦手</span><span class="tx">${esc(k.title)}</span>${ic('chevron-right')}</button>`).join('')}
  ${nextK?`<button class="rowi sm" data-kcard="${nextK.id}"><span class="pbadge">次に学ぶ</span><span class="tx">${esc(nextK.title)}</span>${ic('chevron-right')}</button>`:''}`;
 const list=`<div class="lbl"><span>場面を選んで練習</span><span>右は最高点</span></div><div class="rows">${bases().map(s=>{const b=best(s.base),n=recs(s.base).length,m=D.scenarios.filter(x=>x.base===s.base).length;
  return `<button class="rowi" data-base="${s.base}"><span class="tx"><span class="tt">${esc(s.title)}</span><span class="ss">${DIFF[s.difficulty]}・${m} 場面${n?`・${n} 回練習`:''}</span></span>${score(b)}${ic('chevron-right')}</button>`}).join('')}</div>`;
 const next=`<section class="band"><div class="tx"><small>次の練習</small><div class="ttl">${esc(ns.title)}</div><p>${bs!=null?`最高 ${bs} 点。${mi.length?`<b>${mi.map(esc).join('</b>と<b>')}</b>を聞き逃しがちです。`:''}`:esc(ns.summary)}（${esc(ns.persona.mood.label)}・約 5 分）</p></div><div class="go"><button class="km1-btn" data-start="${ns.id}">練習を始める</button>${canResume()?'<a class="km1-btn sec" href="#play">途中の練習に戻る</a>':''}</div></section>
  <div class="quick" role="group" aria-label="短い練習"><button type="button" class="d3" id="dayGo"><b>今日の 3 分</b><span>${dayDone()?`${ic('status-success',1)}おわりました`:'復習・知識・声かけ'}</span></button><button type="button" id="apDrill"><b>声かけだけ</b><span>1 分</span></button><button type="button" id="toDrill"><b>締めだけ</b><span>1 分</span></button>${due?`<button type="button" data-qs="__rev"><b>今日の復習</b><span>${due} 問</span></button>`:`<button type="button" data-qs=""><b>クイズ</b><span>${QN()} 問</span></button>`}</div>`;
 return `<div class="page"><div class="scroll">${ttl('今日の練習',`${now.getMonth()+1}/${now.getDate()}（${wd}）`)}${next}
  <div class="two" style="margin-top:32px"><div>${list}</div><div>${wcard}${kcard}${qcard}${wordsCard()}<p class="note" style="margin:32px 0 0">${DP.title}　designed by KM1</p></div></div></div></div>`}

/* ===== 場面を選ぶ ===== */
function scenes(){const b=S.base||bases()[0].base,L=D.scenarios.filter(s=>s.base===b),ph=isPhone(),cur=bases().find(s=>s.base===b);
 const list=`<div class="rows">${L.map(s=>{const r=ST.records.filter(x=>x.sid===s.id),bb=r.length?Math.max(...r.map(x=>x.score)):null;
   return `<button class="rowi" data-start="${s.id}"><span class="tx"><span class="tt">${esc(s.variant)}</span><span class="ss">${DIFF[s.difficulty]}・${esc(s.persona.mood.label)}</span></span>${score(bb)}${ic('chevron-right')}</button>`}).join('')}</div>`;
 const any=`<button class="km1-btn" id="anyone">${ic('people')}だれが来るか分からない練習</button>`;
 if(ph)return `<div class="page"><header class="bar"><a class="iconbtn" href="#home" aria-label="ホームに戻る">${ic('arrow-left')}</a><h1 class="one">場面を選ぶ<span class="sub">${D.scenarios.length} 場面</span></h1></header><div class="scroll">${any.replace('class="km1-btn"','class="km1-btn" style="width:100%"')}
  <div class="chips chipscroll" style="margin-top:8px">${bases().map(s=>`<button class="km1-chip${s.base===b?' km1-chip--selected':''}" data-base="${s.base}" aria-pressed="${s.base===b}">${esc(s.title)}</button>`).join('')}</div>
  <div class="lbl" style="margin-top:12px"><span>${esc(cur.title)}</span><span>${L.length} 場面</span></div>${list}</div></div>`;
 return `<div class="page"><div class="kgrid"><div class="klist">${ttl('場面を選ぶ')}${any.replace('class="km1-btn"','class="km1-btn" style="width:100%"')}<div class="lbl" style="margin-top:20px"><span>お客様</span><span>${D.scenarios.length} 場面</span></div><div class="rows">${bases().map(s=>`<button class="rowi${s.base===b?' cur':''}" data-base="${s.base}" ${s.base===b?'aria-current="true"':''}><span class="tx">${esc(s.title)}</span>${best(s.base)==null?'':score(best(s.base))}</button>`).join('')}</div></div>
  <div class="kdet"><h2 class="kt" style="margin-top:0">${esc(cur.title)}</h2><p class="date" style="margin:0 0 16px">${esc(cur.summary)}</p><div class="lbl" style="margin-top:0"><span>場面</span><span>${L.length} 場面・右は最高点</span></div>${list}</div></div></div>`}

/* ===== ロールプレイ ===== */
const STEPS=['声かけ','ヒアリング','機種の提案','説明の順番','不安への対応','締め'];
const STAGE_I={approach:0,hear:1,compare:2,explain:3,concern:4,close:5};
/* 声かけ：お客様から話しかけることはない。見えるのは様子だけで、店員の最初のひと言から始まる */
// The clerk always speaks first: only the customer's behaviour is visible until the first line lands
const newRun=sc=>({sc,stage:'approach',turn:0,st:newState(),asked:new Set,rev:new Set,log:[],utt:[],asks:[],done:new Set,dodged:new Set,back:null,pending:null,pickId:null,order:[],concern:null,memo:false,short:[],short0:null,sf:{},cmpOn:false,diffOnly:false,staffMemo:false,cmpB:null,hints:0,appr:null});
function start(id,opt={}){const sc=D.scenarios.find(s=>s.id===id),a=sc.approach,work=Math.random()<.5;
 R={...newRun(sc),appr:{...newAppr(),work,scene:work?pick(D.approach.work)+a.come:a.seen,said:[],drill:!!opt.drill,day:!!opt.day,end:null}};
 nav('play')}
const newAppr=()=>({tries:0,push:0,cold:0,left:false,talked:false,greeted:false,touched:false});
const hasK=(n,ks)=>ks.some(k=>{const x=norm(k,false);return!!x&&n.includes(x)});
// 目の前のものを指しているか / does the line point at what the customer is looking at?
const pointsAt=(ap,t)=>{const s=t.replace(/^(いらっしゃいませ|こんにちは|こんばんは|おはようございます|あ、じゃあ|あ|えっと|えーっと|あのー?|その(?=、)|ちなみに|では|ってことは|すみません)[、。!！…]*/,'').replace(/^すみません、/,'');if(/^(それ|これ|その|この|そちら|こちら|あちら)(?![、,]?(あと|後|へん|辺|近|たび|度|節))(?!、)/.test(s)||/^(それ|これ|そちら|こちら)、/.test(s))return true;
 return isTelling(t)&&['ノート','パソコン','ゲーミング','展示機','ポップ','カメラ','レンズ','箱','棚','ズーム'].some(w=>ap.target.includes(w)&&t.includes(w))};
// ひと言が、どの種類の声かけか（tools/matcher.py の approach_kind と同じ）
function apprKind(ap,t){const n=norm(t.replace(/(決め|買わ|買い|契約し)なく/g,''),false),K=D.approach.kinds,vague=/(何か|なにか|なんか)(お手伝い|お困り|手伝)|(お伺い|伺い|お聞き)(し)?ましょう/.test(t),open=/用ですか|どんな|どういう|どういった|どのような|何に使|なにに使|何用|どうされ|どうかされ/.test(t);
 if(hasK(n,K.push.keywords))return'push';
 // 「何かお手伝いしましょうか」は、見ているものにふれていない。「それ、〜」「この棚の〜」は、ふれている（tools/matcher.py と同じ）
 if(hasK(n,[...K.touch.keywords.filter(k=>!vague||!/手伝|お困り/.test(k)),...ap.words]))return'touch';if(!vague&&pointsAt(ap,t))return'touch';if(vague)return'search';if(hasK(n,K.leave.keywords))return'leave';const h=match(t);
 if(hasK(n,K.search.keywords)&&!open)return'search';if(h.some(isAskI)||open)return'ask';if(h.some(x=>kindOfI(x)==='chat'))return'chat';return hasK(n,K.greet.keywords)?'greet':'other'}
function apprStep(ap,st0,t,kind){const k=kind||apprKind(ap,t),st={...st0};st.tries++;let out='stay';
 if(k==='push'){if(++st.push>=2)out='lost'}else if(k==='touch'){st.touched=true;out='open'}else if(k==='leave'){if(st.left)out='lost';st.left=true}
 else if(k==='ask'||k==='search'){const quiet=ap.cue===D.approach.cues.quiet;if(ap.ready||st.left||st.talked||(k==='ask'&&!quiet&&!st.push&&!st.cold))out='open';else st.cold++}
 else if(k==='chat')st.talked=true;else if(k==='greet')st.greeted=true;
 if(out==='stay'&&st.tries>=D.approach.maxTries)out='lost';return[k,out,st]}
// 見ているものにふれた声かけは、「機種をすすめた」とは数えない / touching on the shelf is not pushing a product
const SELL=new Set(['push_product','spec_jargon','closing','stock','warranty']);
const apprPts=()=>{const a=R.appr,P=D.approach.points;return a?Math.max(P.min,P.max-P.push*a.push-(a.touched?0:P.noTouch)-P.cold*a.cold-(a.tries>3?P.slow:0)):0};
function apprSend(text,kind){const sc=R.sc,ap=sc.approach,K=D.approach.kinds;snap();const watch=text===null,[k,out,st]=apprStep(ap,R.appr,text||'',watch?'leave':kind),X=K[k],who=sc.persona.defaultSpeaker,
  fb={k:out==='open'?'ok':k==='push'||k==='other'?'ng':k==='leave'&&out==='stay'?'ok':k==='greet'||k==='chat'?'in':'wa',text:out==='open'&&k==='search'?(st.left||st.talked?X.warm:'急いでいる方や話しやすい方は、これでも答えてくれます。見ているものにふれると、もっと自然です。'):out==='open'||k!=='ask'?(k==='leave'&&out==='lost'?X.again:X.feedback):X.cold},
  said=[...R.appr.said,{text:watch?'（少し離れて、様子を見た）':text,k,out,fb:fb.text}];
 R.appr={...R.appr,...st,said};const me=watch?{t:'cu',who:'',text:'（少し離れて、様子を見た）',kind:'act'}:{t:'me',text,fbs:[fb],appr:true,got:[]};
 const act=t=>R.log.push({t:'cu',who:'',text:t,kind:'act'});
 if(out==='open'){const line=pick(sc.opening);
  if(R.appr.drill){R.log.push(me,{t:'cu',who,text:line});R.appr.end='open';partSaved('ap',apprPts());return render()}
  R.stage='hear';const q=match(text).filter(x=>isAskI(x)&&(k!=='touch'||!SELL.has(x)));
  if(q.length&&k!=='search')send(text,null,{fb,line});else{R.log.push(me,{t:'cu',who,text:line})}
  if(sc.persona.mood.id!=='normal')R.log.push({t:'sys',text:`お客様の様子（${sc.persona.mood.label}）：${sc.persona.mood.note}`});return render()}
 R.log.push(me);if(X.lines&&!watch)R.log.push({t:'cu',who,text:pick(X.lines)});
 if(out==='lost'){act(k==='push'?D.approach.lost.push:D.approach.lost.long);R.appr.end='lost';if(R.appr.drill)partSaved('ap',0);return render()}
 if(X.act)act(X.act.replace('{target}',ap.target));if(k==='leave')act('少しすると、'+ap.signal);render()}
const APK=['touch','leave','chat','greet','search','ask','push'];
function apprView(){const sc=R.sc,ap=sc.approach,a=R.appr,e=a.end,pts=apprPts();
 const scene=`<div class="scene"><div class="date">${DP.corner}${a.work?'で作業中':'を見回っているところ'}</div><p>${esc(a.scene)}${ap.cue?esc(ap.cue):''}</p><div class="look">${ic('people')}<span>${esc(ap.look)}</span></div>${R.log.length?'':'<p class="lead">お客様は、まだこちらに話しかけていません。様子を見て、あなたから声をかけましょう。</p>'}</div>`;
 const end=e?`<div class="card pad rres ${e==='open'?(pts>=8?'ok':'wa'):'ng'}" id="cEnd" style="margin-top:16px">${ic(e==='open'?(pts>=8?'status-success':'status-warning'):'status-error',1)}<div><b>${e==='open'?`話してもらえました（${pts} / 10 点）`:'声をかける機会を逃しました'}</b><p>${esc(e==='open'?a.said[a.said.length-1].fb:D.approach.lost.tip)}</p><div class="tell"><b>言い方の例</b>「${esc(ap.model)}」</div></div></div>`:'';
 return `<div class="page full">${playBar(a.day?'今日の 3 分<span class="sub">3 / 3 声かけ</span>':a.drill?'声かけの練習':'買い場','',a.drill)}${a.drill?'':segsHtml()}<div class="hear"><div class="hmain">${scene}
  <div class="log" id="log" aria-live="polite">${logHtml()}${end}</div>
  ${e?`<div class="foot">${a.day?`<button class="km1-btn" id="apAgain">同じお客様で、もう一度</button><button class="km1-btn km1-btn--primary" id="dayEnd">今日の 3 分をおわる</button>`:e==='open'?`<button class="km1-btn" id="apGo">このまま接客を続ける</button><button class="km1-btn km1-btn--primary" id="apNext">もう 1 問</button>`:`<button class="km1-btn" id="${a.drill?'apNext':'anyone'}">別のお客様に声をかける</button><button class="km1-btn km1-btn--primary" id="apAgain">同じお客様で、もう一度</button>`}</div>`
  :`<form class="comp" id="f"><div class="acts">${noHint()?'':`<button class="act" type="button" id="apHint">${ic('sparkle')}ヒント</button>`}${VX('chip')}${a.left?'':'<button class="act" type="button" id="apWatch">少し離れて様子を見る</button>'}</div>${inputBox(a.tries?'もうひと言、声をかける':'最初のひと言','声をかける')}</form>`}</div>
  <aside class="hside"><div class="memo"><h2>お客様メモ</h2><p class="date" style="margin:8px 0 0">話してもらえると、聞けたことがここにたまります。</p></div><h2 class="nxt">声をかける合図</h2><ul class="pts"><li>同じ商品をじっと見ている</li><li>商品に手がふれた</li><li>値札を調べ始めた</li><li>何かを探している、首をかしげている</li></ul><button class="rowi" data-kcard="flow-approach">${ic('book')}<span class="tx"><span class="tt">声かけ</span><span class="ss">様子を見て、店員から始める</span></span>${ic('chevron-right')}</button></aside></div></div>`}
// 声で練習（voice.js）は KM1 版だけ / voice controls exist only in the KM1 build
const VX=(k,...a)=>PLUS?{mic:vMic,stat:vStat,chip:vChip,after:vAfter}[k](...a):'';
const inputBox=(l,go,rows=1)=>`${VX('stat')}<div class="box">${VX('mic')}<div class="field"><textarea id="in" rows="${rows}" aria-label="${l}" placeholder="${l}" enterkeyhint="send" autocomplete="off"></textarea></div><button class="say-btn" type="submit" aria-label="${go}">${ic('send',1)}<span>${go}</span></button></div>`;
function apprHint(){const a=R.appr,ap=R.sc.approach;R.hints++;R.log.push({t:'sys',text:a.cold&&!a.left?'ヒント：「見てるだけ」と言われたら、「ごゆっくりご覧ください」と一度引いて、様子を見ましょう。':`ヒント：お客様が見ているのは「${ap.target}」です。それにひと言ふれてみましょう。たとえば「${ap.model}」`});render()}
function anyone(drill){const last=R?.sc?.base;start(pick(D.scenarios.filter(s=>s.base!==last)).id,{drill})}
function stepsHtml(){const k=STAGE_I[R.stage]??6;
 return `<div class="steps">${STEPS.map((l,i)=>`${i?'<hr>':''}<span class="s ${i===k?'on':i<k?'done':''}"><span class="n">${i+1}</span>${l}</span>`).join('')}</div>`}
function segsHtml(){if(R.only)return'';const k=STAGE_I[R.stage]??6;return `<div class="segs">${['声かけ','聞く','機種','説明','不安','締め'].map((l,i)=>`<span class="${i===k?'on':i<k?'dn':''}"><i></i>${l}</span>`).join('')}</div>`}
function playBar(title,extra='',noSteps=false){const k=STAGE_I[R.stage];if(R.only){title=PARTS[R.only][0]+'だけの練習';noSteps=true}
 return `<header class="bar"><a class="iconbtn" href="#home" aria-label="戻る">${ic('arrow-left')}</a><h1${title.includes('<')||title.length<14?' class="one"':''}>${title}</h1>${extra}${k!=null&&!noSteps?stepsHtml():''}</header>`}
function memoHtml(){const sc=R.sc,got=sc.needs.filter(n=>R.rev.has(n.id)).length;
 return `<ul>${sc.needs.map(n=>R.rev.has(n.id)?`<li><span class="okc">${ic('status-success',1)}</span><span>${esc(n.label)}</span></li>`:`<li class="off"><span class="dash"></span><span>${esc(NEED[n.id]||'まだ聞けていないこと')}</span></li>`).join('')}</ul>`}
function fbHtml(fbs){return (fbs||[]).map(f=>`<div class="fb ${f.k}">${ic(f.k==='ok'?'status-success':f.k==='ng'?'status-error':f.k==='wa'?'status-warning':'sparkle',f.k!=='in')}<span>${esc(f.text)}</span></div>`).join('')}
function wrongHtml(m,i){const last=R.back&&!R.log.slice(i+1).some(x=>x.t==='me');if(!last&&!m.fixed&&!m.kept)return'';if(m.fixed)return `<div class="wrong"><span>選び直しました。この言い方は「伝わらなかった言葉」に残しました</span></div>`;
 return `<div class="wrong">${last?`<button type="button" id="fixT" aria-expanded="${!!m.pick}">意味が違って伝わった</button><button type="button" id="takeBack">取り消して言い直す</button>${m.pick?chooseHtml(m.appr):''}`:'<span>伝わらなかった言葉に残しました</span>'}</div>`}
function logHtml(){return R.log.map((m,i)=>{
 if(m.t==='sys')return `<div class="lr sys"><span class="who"></span><div class="say">${esc(m.text)}</div></div>`;
 if(m.t==='me')return `<div class="lr me${m.act?' actd':''}"><span class="who">あなた</span><div><div class="say">${esc(m.text)}</div>${fbHtml(m.fbs)}${m.got&&!m.act?wrongHtml(m,i):''}</div></div>`;
 if(m.kind==='act')return `<div class="lr act"><span class="who"></span><div class="say">${esc(m.text)}</div></div>`;
 const tag={aside:'雑談',confide:'打ち明け話'}[m.kind];
 return `<div class="lr cu${m.ask?' ask':''}${m.kind?' '+m.kind:''}"><span class="who">${esc(m.who)}</span><div class="say">${tag?`<span class="ltag">${tag}</span>`:''}${esc(m.text)}</div></div>`}).join('')}
// お客様の様子：数字は出さず、打ち解け具合と持ち時間をことばで伝える / the customer's demeanor instead of a counter
function demeanor(){const st=R.st,M=D.dict.patience.moods;if(st.over)return[M.over,2];if(st.stage>=2)return[M.wrap,2];if(st.stage===1)return[M.act,1];
 if(st.rapport>=2)return[M.warm2,0];if(st.rapport===1)return[M.warm1,0];if(R.sc.persona.mood.id==='hurried')return[M.hurried,1];return[R.turn===0?M.tense:M.normal,0]}
function rapHtml(){const [t,lv]=demeanor();return `<span class="rap lv${lv}" aria-live="polite">お客様：<b>${esc(t)}</b></span>`}
function knowCards(){const ids=(R.sc.remember||[]).map(r=>r.knowledgeId);return [...new Set(ids)].map(id=>D.knowledge.items.find(k=>k.id===id)).filter(Boolean)}
function hear(){const sc=R.sc,left=!R.st.over,got=sc.needs.filter(n=>R.rev.has(n.id)).length,kc=knowCards();
 const comp=R.pending?`<form class="comp" id="f"><div class="top"><b style="color:var(--ink)">お客様の質問に答えてください</b></div>${inputBox('お客様への答え','答える')}</form>`
  :`<form class="comp" id="f"><div class="top">${rapHtml()}<button class="km1-btn" type="button" id="toCmp">提案に進む${ic('chevron-right')}</button></div>
   ${left?actsHtml()+inputBox('お客様にかける言葉','話す'):`<div class="fb in">${ic('sparkle')}<span>お客様は提案を待っています。「提案に進む」で機種を選びましょう。</span></div>`}</form>`;
 return `<div class="page full">${playBar(esc(sc.title))}${stickHtml()}
 <div class="hear"><div class="hmain"><div class="persona"><div><b>${esc(sc.summary)}</b><div class="date">${esc(sc.situation)}</div></div></div>
  <div class="log" id="log" aria-live="polite">${logHtml()}</div>${comp}</div>
  ${sideHtml(kc)}</div></div>`}
// iPad 縦とスマホ：進み具合と、開け閉めできるお客様メモ / progress and a foldable memo on narrow screens
function stickHtml(){const sc=R.sc,got=sc.needs.filter(n=>R.rev.has(n.id)).length;return `<div class="stick">${segsHtml()}<div class="memobar"><button type="button" id="memoT" aria-expanded="${R.memo}"><b>お客様メモ</b><span class="num date">${got} / ${sc.needs.length} 件</span>${meter(100*got/sc.needs.length,'g')}${ic(R.memo?'chevron-down':'chevron-right')}</button>${R.memo?`<div class="memo">${memoHtml()}</div>`:''}</div></div>`}
// 右の列：聞けた要望と使う知識。提案より後の画面でも見返せる / the notes stay visible beside the later steps too
function sideHtml(kc=knowCards()){const sc=R.sc,got=sc.needs.filter(n=>R.rev.has(n.id)).length;return `<aside class="hside" aria-label="お客様メモ"><div class="memo"><h2>お客様メモ <span class="num date">${got} / ${sc.needs.length} 件</span></h2><div style="margin-top:8px">${meter(100*got/sc.needs.length,'g')}</div>${memoHtml()}</div>
  <h2 class="nxt">この場面で使う知識</h2>
  ${kc.map(k=>`<button class="rowi" data-kcard="${k.id}"><span class="tx"><span class="tt" style="font-size:14px">${esc(k.title)}</span></span>${ic('chevron-right')}</button>`).join('')}</aside>`}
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
function wordsCard(){const W=ST.words||[];if(!W.length)return '';return `<div class="lbl"><span>伝わらなかった言葉</span><span>${W.length} 件</span></div><div class="words" style="margin-top:0"><ul>${W.slice(-3).reverse().map(w=>`<li>「${esc(w.text)}」<span>${esc(w.got)}</span></li>`).join('')}</ul><p class="date">この端末にだけ残っています。まとめて写して開発側に渡すと、聞き取れるようになります。</p><div class="btns"><button class="km1-btn" id="wcopy">${ic('document')}まとめて写す</button><button class="km1-btn km1-btn--subtle" id="wclear">一覧を空にする</button></div></div>`}

/* 見せる・触ってもらう */
// 設定で「出さない」にすると、ヒントなしの本番に近い練習になる / hints can be switched off in settings
const noHint=()=>PLUS&&SET.hint==='off';
const actsHtml=()=>`<div class="acts" role="group" aria-label="ヒントと、見せる・触ってもらう">${noHint()?'':`<button type="button" class="act" id="hint">${ic('sparkle')}ヒント</button>`}${VX('chip')}${ACTS.map(a=>`<button type="button" class="act${R.asked.has(a)?' did':''}" data-act="${a}">${ACTL[a]}</button>`).join('')}</div>`;

/* 買い場の機種で選ぶ：機種 DB の本物の機種を、お客様の条件に当てる（価格は DB にないので値札で確かめる） */
function realPool(){const st=ST.shop||'all';return allModels().filter(DP.real||DP.pool).filter(x=>!x.original||(st!=='all'&&x.original.store===st)).map(m=>judgeReal(m,R.sc.proposal.rules||{}))}
const some=(a,n)=>shuf(a.length).slice(0,n).map(i=>a[i]);
function realNew(){const P=realPool(),g=some(P.filter(x=>x.fit===2),2),near=some(P.filter(x=>x.fit===1),2),bad=some(P.filter(x=>x.fit===0),6-g.length-near.length),L=[...g,...near,...bad];R.real={L:shuf(L.length).map(i=>L[i]),pick:null}}
const STL={ok:['status-success','合う'],ng:['status-error','合わない'],unk:['status-warning','要確認']};
function real(){const sc=R.sc,z=R.real,P=realPool(),good=P.filter(x=>x.fit===2),done=z.pick!=null,x=done?z.L[z.pick]:null,V={2:['status-success','条件に合います','ok'],1:['status-warning','ひとつ惜しいところがあります','wa'],0:['status-error','このお客様には合いません','ng']};
 const stores=[...new Set(allModels().map(m=>m.original?.store).filter(Boolean))];
 return `<div class="page full"><header class="bar"><button class="iconbtn" id="realBack" aria-label="結果に戻る">${ic('arrow-left')}</button><h1>買い場の機種で選ぶ</h1></header><div class="scroll"><div class="conds">${(sc.proposal.conditions||[]).filter(c=>c.key!=='budget'&&c.key!=='stock').map(condChip).join('')}</div>
  ${stores.length?`<label class="rsel">扱う機種 <select id="shopSel"><option value="all">通常モデルだけ</option>${stores.map(s=>`<option${ST.shop===s?' selected':''} value="${esc(s)}">通常モデルと ${esc(s)} のオリジナル</option>`).join('')}</select></label>`:''}
  ${x?`<div class="card pad rres ${V[x.fit][2]}" aria-live="polite">${ic(V[x.fit][0],1)}<div><b>${esc(x.m.name)}：${V[x.fit][1]}</b><p>${x.fit===2?'価格と在庫は DB にないので、値札と在庫を確かめてからすすめます。':(x.fit===1?'気になるところは「':'合わない理由は「')+x.o.filter(y=>y.st==='ng'||(x.fit===1&&y.key===DP.soft&&y.st==='unk')).map(y=>`${y.l}：${y.t}`).join('」「')+'」です。'}${x.unk?' 「要確認」の項目は、実機か仕様表で確かめましょう。':''}</p></div></div>`:'<h2 class="h2" style="margin-bottom:12px">最初にお見せする 1 台を選んでください</h2>'}
  <div class="rgrid">${z.L.map((y,i)=>{const m=y.m;return `<button class="card rcard${z.pick===i?' on':''}" data-real="${i}"${done?' disabled':''}><span class="date">${esc(m.mk)}</span><b>${esc(m.name)}</b><span class="rpn">${esc(m.partNumber||'')}${m.original?` ・ ${esc(m.original.store)}${m.original.confirmed===false?'の専用型番':'オリジナル'}`:''}</span>
   ${done?`<span class="rj">${y.o.map(q=>`<span class="st-${q.st==='unk'?'warn':q.st}">${ic(STL[q.st][0],1)}<span>${esc(q.l)}：${esc(q.t)}</span></span>`).join('')}</span>`:realRs(m)}</button>`}).join('')}</div>
  ${!good.length?'<p class="date" style="margin-top:16px">機種 DB の中に、条件をすべて満たす機種がありません。惜しい機種から、足りないところをどう補うかを考えましょう。</p>':''}</div>
  <div class="foot"><span class="msg">${done?`機種 DB の中で条件に合うのは <b>${good.length}</b> 機種`:''}</span>${done&&good.length?`<button class="km1-btn" id="realAll">合う機種を比べる</button>`:''}<button class="km1-btn km1-btn--primary" id="realNew">${done?'別の 6 台で選ぶ':'6 台を入れ替える'}</button></div></div>`}

/* 比べる */
// 比べる条件が、どの要望から来ているか。聞けていなければ、その条件は「まだ聞けていない」と見せる
// Which need each condition comes from; an unheard one is shown as such instead of giving the answer away
const heard=c=>{const L=(FROM[c.key]||[]).filter(x=>R.sc.needs.some(n=>n.id===x));return !L.length||L.some(x=>R.rev.has(x))};
const condText=c=>heard(c)?c.text:'まだ聞けていません';
const condChip=c=>heard(c)?`<span class="cond">${ic('status-success',1)}${esc(c.text)}</span>`:`<span class="cond off">${ic('status-warning',1)}${esc(c.label)}：まだ聞けていません</span>`;
const sIc={ok:['status-success','合う'],warn:['status-warning','注意'],ng:['status-error','合わない']};
// 買い場の棚（PC・プリンター）：場面には合い方だけがあり、名前・仕様・値段は D.shelf にある。読み込んだときに 1 つにまとめる
// Scenarios store only the fit; names, specs and prices live in D.shelf and are merged once at load
function shelfJoin(){const by=new Map((D.shelf||[]).map(m=>[m.id,m]));D.scenarios.forEach(({proposal:P})=>{if(!P.shelf)return;
 const say=(i,v)=>P.notes[i].replaceAll('{v}',v);
 P.shelf=P.shelf.map(x=>{const checks=x.checks.map(([status,value,n],i)=>({key:P.conditions[i].key,label:P.conditions[i].label,status,value,note:say(n,value)})),bad=checks.filter(c=>c.status!=='ok');
  return{...by.get(x.id),...x,checks,points:Object.fromEntries(Object.entries(x.points).map(([k,n])=>[k,say(n,checks.find(c=>c.key===k).value)])),
   feedback:bad.length?bad.map(c=>c.note).join(''):checks.slice(0,3).map(c=>c.note).join('、')+'。条件をすべて満たします。'+(x.more||'')}});
 P.candidates=P.model.map(id=>P.shelf.find(x=>x.id===id))})}
const hasShelf=()=>PLUS&&!!R.sc.proposal.shelf;
const cand=id=>(R.sc.proposal.shelf||R.sc.proposal.candidates).find(c=>c.id===id);
const shortOf=c=>c.short||c.name.split(' ').pop();
// 比べている機種：棚があれば自分で絞った 2〜3 台、なければ決まった 3 台 / the machines being compared
const cmpSet=()=>hasShelf()?R.short.map(cand):R.sc.proposal.candidates;
// 話すことの文は、選んだ機種の仕様で出す / talking points follow the machine that was picked
const ptext=t=>cand(R.pickId)?.points?.[t.key]||t.text;
const SHMAX=3;
function shelfHit(){const {shelf,filters}=R.sc.proposal;return shelf.filter((c,i)=>Object.entries(R.sf).every(([g,v])=>filters.find(f=>f.g===g&&f.t===v)?.at.includes(i)))}
/* 買い場の棚から、比べる 2〜3 台に絞る。合う・合わないはここでは見せない / narrow the shelf; no verdicts shown here */
function shelf(){const P=R.sc.proposal,H=shelfHit(),n=R.short.length,on=Object.keys(R.sf).length,G=[...new Set(P.filters.map(f=>f.g))];
 const card=c=>{const k=R.short.indexOf(c.id);return `<button class="card rcard shc${k>=0?' on':''}" data-short="${c.id}" aria-pressed="${k>=0}"><span class="shm"><span>${esc(c.mk)}</span>${k>=0?`<span class="honmei">候補 ${k+1}</span>`:''}</span><b>${esc(c.name.slice(c.mk.length+1))}</b><span class="shp num">${esc(c.price)}</span><span class="rs">${c.specs.map(esc).join('<br>')}</span>${c.tags.length?`<span class="sht">${c.tags.map(t=>`<span class="tag0">${esc(t)}</span>`).join('')}</span>`:''}</button>`};
 return `<div class="page full">${playBar(`買い場から絞る<span class="sub">${P.shelf.length} 台</span>`)}${segsHtml()}
 <div class="scroll"><div class="conds">${P.conditions.map(condChip).join('')}</div>
 <div class="sfs" role="group" aria-label="仕様で絞る">${G.map(g=>`<label><span>${g}</span><select data-sf="${g}"${R.sf[g]?' class="on"':''}><option value="">すべて</option>${P.filters.filter(f=>f.g===g).map(f=>`<option${R.sf[g]===f.t?' selected':''}>${esc(f.t)}</option>`).join('')}</select></label>`).join('')}</div>
 <div class="shn"><span aria-live="polite"><b class="num">${H.length}</b> 台${on?` / ${P.shelf.length} 台`:''}</span>${on?'<button type="button" class="km1-btn km1-btn--subtle" id="sfClr">絞り込みを外す</button>':'<span class="date">値段と在庫は練習用です</span>'}</div>
 ${H.length?`<div class="rgrid">${H.map(card).join('')}</div>`:'<div class="mem0"><b>この組み合わせに合う機種はありません</b><span class="date">絞り込みを 1 つ外してみましょう。</span></div>'}</div>
 <div class="foot"><span class="msg keep">${n?`<span class="shl">候補：${R.short.map(id=>esc(shortOf(cand(id)))).join('、')}</span>`:'お見せする機種を 2〜3 台選びます'}</span><button class="km1-btn km1-btn--primary" id="shGo"${n<2?' aria-disabled="true"':''}>${n<2?'比べる':`この ${n} 台を比べる`}</button></div></div>`}
function compare(){if(hasShelf()&&!R.cmpOn)return shelf();const sc=R.sc,C=cmpSet(),conds=sc.proposal.conditions||[],narrow=isPhone();
 let cols=C.map(c=>({c}));
 if(narrow&&cols.length>2){const a=cols.find(x=>x.c.id===R.pickId)||cols[0];const others=cols.filter(x=>x!==a);const b=others.find(x=>x.c.id===R.cmpB)||others[0];cols=[a,b]}
 let keys=conds.map(c=>c.key);if(R.diffOnly)keys=keys.filter(k=>new Set(cols.map(x=>x.c.checks.find(y=>y.key===k)?.status)).size>1);
 const n=conds.length,okc=c=>c.checks.filter(x=>x.status==='ok').length;
 const tmpl=`grid-template-columns:${narrow?'':'minmax(96px,152px) '}repeat(${cols.length},minmax(0,1fr))`;
 const head=(narrow?'':`<div class="c rh head note" style="display:flex;align-items:flex-end">大事な順</div>`)+cols.map(({c})=>`<div class="c head" style="border-left:${narrow&&cols[0].c===c?'0':''}"><button class="hc${R.pickId===c.id?' on':''}" data-pickc="${c.id}" aria-pressed="${R.pickId===c.id}"><span class="nm">${esc(c.name)}${R.pickId===c.id?'<span class="honmei">本命</span>':''}</span><div class="pr">${esc(c.price)}</div><div class="ft">条件に <b style="color:var(--ink)">${okc(c)}</b> / ${n} 合う</div><div class="sg">${conds.map((_,k)=>`<i class="${k<okc(c)?'on':''}"></i>`).join('')}</div>${R.staffMemo?`<div class="ft" style="margin-top:6px">${esc(c.feedback)}</div>`:''}</button></div>`).join('');
 const rows=keys.map(k=>{const cd=conds.find(x=>x.key===k);
  const cells=cols.map(({c},ci)=>{const ck=c.checks.find(x=>x.key===k)||{};const [ii,l]=sIc[ck.status]||sIc.ok;
   return `<div class="c${R.pickId===c.id?' sel':''}" style="${narrow&&ci===0?'border-left:0':''}"><div class="v"><b>${esc(ck.value)}</b><small class="st-${ck.status}">${ic(ii,1)}${l}</small></div><div class="note">${esc(ck.note)}</div></div>`}).join('');
  return (narrow?`<div class="c rh full"><b>${esc(cd.label)}</b><span>${esc(condText(cd))}</span></div>`:`<div class="c rh"><b>${esc(cd.label)}</b><span>${esc(condText(cd))}</span></div>`)+cells}).join('');
 const p=C.find(c=>c.id===R.pickId);const sh=p?shortOf(p):'';
 const msg=p?`<b>${esc(sh)}</b> は ${n} つの条件${okc(p)===n?'すべてに合います。':`のうち ${okc(p)} つに合います。`}`:'上の機種名を押して、本命を選んでください。';
 return `<div class="page full">${playBar(`${narrow?cols.length+' 台を比べる':DP.item+'を比べる'}<span class="sub">${narrow?'':C.length+' 台'}</span>`,`${narrow?(C.length>2?`<button class="km1-btn" id="swap">入れ替える</button>`:''):`<button class="tg" id="diffOnly" aria-pressed="${R.diffOnly}"><i></i>違いがある行だけ</button><button class="tg" id="staffMemo" aria-pressed="${R.staffMemo}"><i></i>店員メモ</button>`}`,!narrow)}${segsHtml()}
 <div class="scroll"><div class="conds">${conds.map(condChip).join('')}</div>
 <div class="cmp" style="${tmpl}">${head}${rows}</div>
 <div class="legend"><span class="st-ok">${ic('status-success',1)}合う</span><span class="st-warn">${ic('status-warning',1)}注意</span><span class="st-ng">${ic('status-error',1)}合わない</span></div></div>
 <div class="foot"><span class="msg${p?'':' keep'}">${msg}</span>${hasShelf()?'<button class="km1-btn" id="shBack">選び直す</button>':''}<button class="km1-btn km1-btn--primary" id="toExplain"${p?'':' aria-disabled="true"'}>${p?esc(sh)+' の説明へ':'説明へ'}</button></div></div>`}
/* 説明の順番 */
// お客様が質問しているあいだは、質問と答えの欄だけにする。並べて出すと、答えるまで先へ進めないことに気づけない
// While the customer waits for an answer, show only that; mixing it with the next task hid why the button did nothing
function explain(){const sc=R.sc,T=sc.proposal.talkPoints,p=cand(R.pickId);
 const ask=R.pending?`<h2 class="h2" style="margin-bottom:12px">お客様の質問に答えましょう</h2><p class="date" style="margin:0 0 16px">答えると、「${esc(p.name)}」の説明に進みます。</p><div style="margin-bottom:24px"><div class="lr cu ask" style="margin:0"><span class="who">${esc(R.pending.speaker||sc.persona.defaultSpeaker)}</span><div class="say">${esc(R.pending.line)}</div></div>
  <form id="f" style="margin-top:12px">${inputBox('お客様への答え','答える',2)}</form></div>`:'';
 const lastAsk=R.asks.length&&R.asks[R.asks.length-1].stage==='explain'?'':'';
 return `<div class="page full">${playBar(esc(sc.title))}${stickHtml()}<div class="hear"><div class="hmain"><div class="scroll"><div class="prose">
 ${ask}${R.log.slice(-1).some(m=>m.ex)&&!R.pending?`<div style="margin-bottom:24px">${logHtml.call(null).split('<div class="lr').slice(-2).map(x=>'<div class="lr'+x).join('')}</div>`:''}
 ${R.pending?'':`<h2 class="h2">「${esc(p.name)}」の何から話しますか</h2><p class="date" style="margin:0 0 16px">話す順にタップして、2 つ選びます。お客様の使い方に効くことから話すと伝わります。</p>
 <div class="pick">${T.map(t=>{const k=R.order.indexOf(t.id);return `<button class="tp${k>=0?' on':''}" data-tp="${t.id}"><i>${k>=0?k+1:''}</i>${esc(ptext(t))}</button>`}).join('')}</div>`}</div></div>
 ${R.pending?'':`<div class="foot"><span class="msg keep num">${R.order.length} / 2 選びました</span><button class="km1-btn km1-btn--primary" id="toConcern" ${R.order.length<2?'aria-disabled="true"':''}>この順で話す</button></div>`}</div>${sideHtml()}</div></div>`}
/* 不安への対応 */
function concern(){const sc=R.sc;
 return `<div class="page full">${playBar(esc(sc.title))}${stickHtml()}<div class="hear"><div class="hmain"><div class="scroll"><div class="prose">
 <div class="lr cu ask" style="margin:0 0 24px"><span class="who">${esc(sc.concern.speaker||sc.persona.defaultSpeaker)}</span><div class="say">${esc(sc.concern.line)}</div></div>
 <h2 class="h2" style="margin-bottom:12px">どう答えますか</h2><div class="pick">${sc.concern.options.map(o=>`<button class="tp" data-con="${o.id}">${esc(o.text)}</button>`).join('')}</div></div></div></div>${sideHtml()}</div></div>`}
/* 締め：帰る・相談する・比べる・決めるお客様に、自由な言葉で答える。1 回目が惜しいときは、もう一度だけ話せる */
const cPat=id=>D.closing.patterns.find(p=>p.id===id);
const cJudge=(p,t)=>judge({...p,ng:[...(p.ng||[]),D.closing.pressure]},t);
const cPushy=(p,t)=>{const n=norm(t,false);return[...(p.ng||[]),D.closing.pressure].some(g=>g.keywords.some(k=>n.includes(norm(k,false))))};
// 急かしてはいないが、ひと言足りないとき（0 点でも、怒って帰る反応にはしない） / too little said, but no pressure
const cPlain=c=>c.j?.score===0&&!c.j.ng;
const closePts=()=>{const c=R.close;return!c||!c.end?0:c.j.score===2?(c.tries.length===1?10:8):c.j.score===1?5:0};
function closeOpen(sc,drill){const c=sc.closing;R.close={id:c.id,line:c.line,again:c.again,who:sc.closing.speaker||sc.persona.defaultSpeaker,tries:[],j:null,end:false,drill:!!drill};R.stage='close'}
function closeSend(text){const c=R.close,p=cPat(c.id);if(c.end)return;const bad=cPushy(p,text);c.tries.push(text);c.j=bad?cJudge(p,text):cJudge(p,c.tries.join('。'));
 c.end=bad||c.j.score===2||c.tries.length>=2;if(c.end&&c.drill)partSaved('cl',closePts());render();const f=$('#in');if(f)f.focus();const e=$('#cEnd');if(e)e.scrollIntoView({block:'nearest'})}
function close(){const c=R.close,p=cPat(c.id),sc=R.sc,q=c.j?.score,O=D.closing.outcome,o=c.end&&(cPlain(c)?O.plain:(O[c.id]||O.default)[q]),K=['ng','wa','ok'][q];
 const cu=(t,ask)=>`<div class="lr cu${ask?' ask':''}"><span class="who">${esc(c.who)}</span><div class="say">${esc(t)}</div></div>`,me=(t,f)=>`<div class="lr me"><span class="who">あなた</span><div><div class="say">${esc(t)}</div>${f||''}</div></div>`;
 return `<div class="page full">${playBar(c.drill?'締めの練習':esc(sc.title),'',c.drill)}${c.drill?'':stickHtml()}<div class="hear"${c.drill?' style="grid-template-columns:minmax(0,1fr)"':''}><div class="hmain"><div class="persona"><div><b>${esc(sc.summary)}</b><div class="date">説明が終わりました。最後のひと言で、次につなげます。</div></div></div>
 <div class="log" ${c.end?'':'id="log"'} aria-live="polite">${cu(c.line,!c.tries.length)}
 ${c.tries.map((t,i)=>me(t,i===c.tries.length-1?fbHtml([{k:K,text:c.j.feedback}]):'')+(i===0&&(c.tries.length>1||!c.end)?cu(c.again,!c.end):'')).join('')}
 ${c.end?cu(cPlain(c)?p.plain:p.react[q]):''}
 ${c.end?`<div class="prose"><div class="card pad rres ${['ng','wa','ok'][q]}" id="cEnd" style="margin-top:12px">${ic(['status-error','status-warning','status-success'][q],1)}<div><b>${esc(o[0])}</b><p>${esc(o[1])}</p></div></div>
  <div class="lbl" style="margin-top:20px"><span>押さえたいこと</span></div><div><ul class="cpt">${p.points.map(x=>{const h=x.keywords.some(k=>norm(c.tries.join('。'),false).includes(norm(k,false)));return `<li class="${h?'on':''}">${h?ic('status-success',1):'<span class="dash"></span>'}<span>${esc(x.label)}</span></li>`}).join('')}</ul><div class="tell"><b>言い方の例</b>「${esc(p.model)}」</div></div></div>`:''}</div>
 ${c.end?'':`<form class="comp" id="f">${inputBox(c.tries.length?'もうひと言、伝えましょう':'お客様にどう答えますか','話す')}</form>`}
 ${c.end?`<div class="foot">${c.drill?`<button class="km1-btn" data-start="${sc.id}">この場面を最初から</button><button class="km1-btn km1-btn--primary" id="cNext">もう 1 問</button>`:`<button class="km1-btn km1-btn--primary" id="toResult">結果を見る</button>`}</div>`:''}</div>${c.drill?'':sideHtml()}</div></div>`}
// 段だけの練習の点を残す（plus.js） / single-step practice results
const partSaved=(k,p)=>{if(PLUS)partSave(k,p)},dayDone=()=>PLUS&&(ST.days||[]).includes(dayOf(Date.now()));
function drill(){const last=R?.close?.drill?R.close.id:null,A=D.scenarios.filter(s=>s.closing.id!==last);const sc=pick(A);
 R={...newRun(sc),stage:'close'};closeOpen(sc,true)}
/* 結果 */
// 雑談の点（0〜1）：時間がないお客様には雑談しないほど良い。ほかは打ち解けるほど良く、雑談しすぎると下がる
function rapScore(){const sc=R.sc,st=R.st;if(sc.persona.mood.id==='hurried')return st.chats===0?1:st.chats===1?.5:0;
 return Math.max(0,(st.rapport>=2?1:st.rapport===1?.5:0)-(st.nudged?.5:0))}
// 機種の提案 25 点：棚から絞る 10 点（合う機種が入っている 4・合わない機種を混ぜない 6）と本命 15 点。棚がない買い場は本命だけで 25 点
// 選び直しても、絞る点は最初に比べた組み合わせで付ける / the first shortlist is the one that counts
const shortPts=()=>{const L=(R.short0||[]).map(cand);return L.length?(L.some(c=>c.fit===2)?4:0)+Math.round(6*L.filter(c=>c.fit>0).length/L.length):0};
function propPts(){const f=cand(R.pickId)?.fit;return R.short0?.length?shortPts()+(f===2?15:f===1?7:0):f===2?25:f===1?12:0}
function scoreOf(){const sc=R.sc,cov=coverage(sc,R.rev),q=R.utt.flatMap(u=>u.notes.filter(n=>(n.intent&&kindOfI(n.intent)!=='chat')||n.quality==='miss').map(n=>n.quality)),qr=q.length?q.filter(x=>x==='key'||x==='good').length/q.length:0;
 const ak=R.asks.length?R.asks.reduce((a,x)=>a+x.j.score,0)/(2*R.asks.length):qr,rp=rapScore();
 const h=Math.max(0,Math.round(cov*21+qr*3+ak*3+rp*3)-(R.st.over&&!heardEnough(sc,R.rev)?3:0)),pr=propPts();
 const T=sc.proposal.talkPoints,f=T.find(t=>t.id===R.order[0]),s2=T.find(t=>t.id===R.order[1]);
 const ex=(f?(f.bestFirst?9:f.relevant?4:0):0)+(s2&&s2.relevant?6:0),co=(R.concern?.score||0)*5,cl=closePts(),ap=apprPts();
 return{ap,h,pr,ex,co,cl,tot:ap+h+pr+ex+co+cl}}
function finish(){const s=scoreOf();R.score=s;const prev=ST.records.filter(r=>r.sid===R.sc.id).slice(-1)[0];R.prev=prev?prev.score:null;
 ST.records.push({sid:R.sc.id,base:R.sc.base,score:s.tot,t:Date.now(),missed:R.sc.needs.filter(n=>!R.rev.has(n.id)&&n.weight>=2).map(n=>n.id),parts:Object.fromEntries(Object.keys(PARTS).map(k=>[k,s[k]])),log:talkLog()});
 ST.records.filter(r=>r.log).slice(0,-120).forEach(r=>delete r.log);save();R.stage='result';render()}
const verdict=t=>t>=85?'良い接客です':t>=PASS?'合格です':t>=50?'あと一歩です':'基本から見直しましょう';
// いちばん点を落とした段。8 割以上とれていれば選ばない / the step that lost the most points
const weakest=s=>Object.keys(PARTS).filter(k=>s[k]/PARTS[k][1]<.8).sort((a,b)=>(PARTS[b][1]-s[b])-(PARTS[a][1]-s[a]))[0]||null;
function nextPoints(){const sc=R.sc,out=[],s0=apprPts();
 sc.needs.filter(n=>!R.rev.has(n.id)).sort((a,b)=>b.weight-a.weight).slice(0,2).forEach(n=>{out.push({warn:1,t:`${NEED[n.id]||'要望'}を聞き逃しました`,s:n.label})});
 const T=sc.proposal.talkPoints,b=T.find(t=>t.bestFirst);if(b&&R.order[0]!==b.id&&out.length<2)out.push({warn:1,t:'最初の説明は、お客様の使い方に効くことから',s:ptext(b)});
 if(R.short0?.length&&shortPts()<8&&out.length<3){const L=R.short0.map(cand),x=L.find(c=>!c.fit);out.push(x?{warn:1,t:'絞る段で、合わない機種が残りました',s:`${x.name}：${x.feedback}`}:{warn:1,t:'条件をすべて満たす機種が、候補に入っていませんでした',s:`たとえば ${cand(sc.proposal.model[0]).name} が合います。`})}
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
 const met=k=>{const [l,m,icn]=PARTS[k],v=s[k];return `<li><button type="button" class="mrow" data-part="${k}" aria-label="${l} ${m} 点中 ${v} 点。この段だけ練習する">${ic(icn)}<span>${l}</span>${meter(100*v/m,v===m?'g':v<m*.6?'o':'')}<span class="num"><b>${v}</b> / ${m}</span>${ic('chevron-right')}</button></li>`};
 const np=nextPoints(),wk=weakest(s);
 return `<div class="page full"><header class="bar"><a class="iconbtn" href="#home" aria-label="戻る">${ic('arrow-left')}</a><h1>練習の結果</h1></header><div class="scroll"><div class="two eq">
 <div><div class="accent hero">${ring(s.tot,isPhone()?120:144,12,'var(--brand-stroke)').replace(/font-size:\d+px">(\d+)<\/b>/,`font-size:${isPhone()?28:40}px">$1<br><span class="note" style="font-weight:400">/ 100 点</span></b>`)}<div><div class="eyebrow">${esc(sc.title)}</div><div class="verd">${verdict(s.tot)}</div><div class="date" style="margin:-4px 0 8px">${s.tot>=PASS?`合格ラインは ${PASS} 点です`:`合格まで あと ${PASS-s.tot} 点`}</div>${d!=null?`<span class="plus" style="${d<0?'background:var(--warning-tint);color:var(--warning-ink)':''}">前回から ${d>=0?'+':'−'}${Math.abs(d)} 点</span>`:''}</div></div>
  <div class="lbl"><span>項目ごとの点</span><span>押すと、その段だけ練習</span></div><ul class="mets">${Object.keys(PARTS).map(met).join('')}</ul>
  ${R.short0?.length?`<div class="lbl"><span>買い場で絞った機種</span><span>${sc.proposal.shelf.length} 台から ${R.short0.length} 台</span></div><ul class="nx">${R.short0.map(cand).map(c=>okRow(c.fit===2,c.name,c.feedback)).join('')}</ul>`:''}
  <div class="lbl"><span>お手本の流れ</span></div><ul class="nx fl">${(sc.modelFlow||[]).map((x,i)=>`<li><span class="no">${i+1}</span><span>${esc(x)}</span></li>`).join('')}</ul></div>
 <div><div class="lbl"><span>次に意識すること</span></div><div><ul class="nx">${np.map((x,i)=>`<li><span>${x.warn?`<span class="no">${i+1}</span>`:`<span class="okc">${ic('status-success',1)}</span>`}</span><span><b>${esc(x.t)}</b><span>${esc(x.s)}</span></span></li>`).join('')}</ul></div>
  <button class="rowi" id="toReview"><span class="tx"><span class="tt">言葉ごとのふりかえり</span><span class="ss">話した言葉を、ひとつずつ見直す</span></span>${ic('chevron-right')}</button>
  ${knowCards().length?`<div class="lbl"><span>この場面で使う知識</span><span>確認問題で習得</span></div><div class="rows">${knowCards().map(k=>`<button class="rowi" data-kcard="${k.id}">${kState(k)}<span class="tx"><span class="tt">${esc(k.title)}</span><br><span class="ss">${mastered(k.id)?'習得済み':'まだ習得していません'}</span></span>${ic('chevron-right')}</button>`).join('')}</div>`:''}
  ${sc.proposal.rules&&realPool().some(x=>x.fit)?`<div class="lbl"><span>つぎは本物の機種で</span></div><div><b>このお客様に、買い場のどれを見せますか</b><p class="date" style="margin:4px 0 12px">機種 DB の実在の機種 6 台から選びます。点数には入りません。</p><button class="km1-btn" id="toReal">買い場の機種で選ぶ</button></div>`:''}${wordsCard()}
 </div></div></div>
 <div class="foot"><button class="km1-btn${wk?'':' km1-btn--primary'}" data-start="${sc.id}">最初からもう一度</button>${wk?`<button class="km1-btn km1-btn--primary" data-part="${wk}">${PARTS[wk][0]}だけやり直す</button>`:''}</div></div>`}
/* ふりかえり */
const kByTitle=t=>D.knowledge.items.find(k=>k.title.includes(t));
function review(){const sc=R.sc,s=R.score;
 const card=(lab,text,q,model,ex,kid)=>{const kk=kid&&D.knowledge.items.find(k=>k.id===kid);return `<div class="rv"><div class="k"><span>${lab?`お客様「${esc(lab)}」への答え`:'あなたの言葉'}</span><span class="qb ${{lost:'miss',again:'weak'}[q]||q}">${{good:'良い',weak:'もう一歩',miss:'聞き逃し',lost:'伝わらず',again:'くり返し'}[q]}</span></div><div class="w">${esc(text)}</div>${model?`<div class="tell"><b>こう言うと伝わる</b>「${esc(model)}」</div>`:''}<p>${esc(ex)}</p>${kk?`<a href="#learn" class="klink" data-kcard="${kk.id}">${ic('book')}知識：${esc(kk.title)}</a>`:''}</div>`};
 // 質問を先に見る。通じたか・くり返しか・気をつけたいことがあるかで分ける / judge each line by its question first
 const first=(R.appr?.said||[]).map(x=>card('',x.text,x.out==='open'||x.k==='leave'?'good':x.k==='push'||x.k==='search'||x.k==='ask'||x.k==='other'?'weak':'good',(x.out==='open'&&x.k==='touch')||x.k==='leave'?'':sc.approach.model,'声かけ：'+x.fb,'flow-approach'));
 const mine=first.concat(R.utt.filter(u=>!u.pre).map(u=>{const iid=u.intents.find(isAskI)||u.intents.find(x=>!SOCIAL.has(x)),it=D.intents.find(i=>i.id===iid),miss=u.notes.some(n=>n.quality==='miss'),bad=u.notes.find(n=>n.quality==='weak'||n.quality==='tip'),got=u.newly.filter(x=>x!=='story').map(x=>NEED[x]||'要望');
  const q=miss?'lost':bad?'weak':u.again&&!got.length?'again':'good',ask=it&&isAskI(iid)&&!it.model.startsWith('（');
  const ex=miss?'お客様に伝わりませんでした。短く区切って、ひとつずつ聞くと伝わります。':q==='again'?'同じことをもう一度聞いています。お客様メモで、聞けたことを確かめましょう。':[got.length?`${got.join('・')}を聞けました。`:'',(bad||u.notes.find(n=>n.feedback)||{}).feedback||''].join('')||(ask?`「${it.label}」の質問として伝わりました。`:'お客様に伝わりました。');
  const kk=KMAP[iid]?kByTitle(KMAP[iid]):null;return card('',u.text,q,ask&&q!=='good'?it.model:'',ex,kk&&kk.id)})).concat(R.asks.map(x=>card(x.a.line,x.text,['weak','weak','good'][x.j.score],x.a.model,x.j.feedback)));
 const missed=sc.needs.filter(n=>!R.rev.has(n.id)).sort((a,b)=>b.weight-a.weight).slice(0,2).map(n=>{const k=Object.keys(sc.responses).find(k=>(sc.responses[k].reveals||[]).includes(n.id)&&D.intents.some(i=>i.id===k&&(i.kind||'ask')==='ask'));const it=D.intents.find(i=>i.id===k);
  return card('','（まだ聞けていない）','miss',it?it.model:'',`${n.label}。聞けると提案の決め手になります。`,(KMAP[k]&&kByTitle(KMAP[k])||{}).id)});
 const top=sc.needs.filter(n=>!R.rev.has(n.id)).sort((a,b)=>b.weight-a.weight)[0];
 return `<div class="page full"><header class="bar"><a class="iconbtn" href="#home" aria-label="戻る">${ic('arrow-left')}</a><h1>ふりかえり</h1><span class="num date">${s.tot} 点</span></header><div class="scroll"><div class="two">
 <div><div class="lbl"><span>あなたの言葉を見直す</span><span>${mine.length} 件</span></div><div style="margin-top:0">${mine.join('')+(R.close?.end?card('',R.close.tries.join(' ／ '),R.close.j.score===2?'good':'weak',cPat(R.close.id).model,'締め：'+R.close.j.feedback,'flow-closing'):'')||'<p class="empty">話した言葉はありません。</p>'}</div></div>
 <div><div class="accent hero">${ring(s.tot,80,8,'var(--brand-stroke)')}<div><b>${verdict(s.tot)}</b><div class="date">${top?`いちばん伸びるのは<b style="color:var(--ink)">${esc(NEED[top.id]||'要望')}を聞くこと</b>です。`:'大事なことはすべて聞けました。'}</div></div></div>
  ${missed.length?`<div class="lbl"><span>聞き逃したこと</span></div><div style="margin-top:0">${missed.join('')}</div>`:''}
  <div class="lbl"><span>この場面で覚えること</span></div><div class="mem">${(sc.remember||[]).map(r=>`<b>${esc(r.key)}</b><span>${esc(r.text)}</span>`).join('')}</div></div></div></div>
 <div class="foot"><button class="km1-btn" id="toCards">カードで復習</button><button class="km1-btn km1-btn--primary" data-start="${sc.id}">もう一度練習する</button></div></div>`}
function play(){return R.stage==='approach'?apprView():R.stage==='hear'?hear():R.stage==='compare'?compare():R.stage==='explain'?explain():R.stage==='concern'?concern():R.stage==='close'?close():R.stage==='review'?review():R.stage==='real'?real():R.stage==='part'?partView():result()}

/* ===== 知識 ===== */
const kav=c=>`<span class="av" style="width:40px;height:40px;background:color-mix(in srgb,${KCOL[c]} 14%,var(--surface));border-color:color-mix(in srgb,${KCOL[c]} 40%,transparent)">${ic(KIC[c]||'book')}</span>`;
const itemsOf=c=>D.knowledge.items.filter(k=>k.category===c);
// 進捗は「習得」だけで数える：確認問題にすべて正解したカード。読んだだけでは進まない
// Progress counts mastered cards only (all check questions right); opening a card does not count
const mastered=id=>!!(ST.mastered||{})[id];
const masterPct=c=>{const L=itemsOf(c);return L.length?Math.round(100*L.filter(k=>mastered(k.id)).length/L.length):0};
const wrongK=id=>ST.quiz.some(x=>x.kid===id&&!x.ok);
const kState=k=>mastered(k.id)?`<span class="okc" title="習得">${ic('status-success',1)}</span>`:ST.read[k.id]?'<span class="dash half" title="読んだ（確認問題がまだ）"></span>':'<span class="dash" style="border-style:solid" title="まだ"></span>';
const shuf=n=>{const a=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function learn(){const narrow=isPhone(),q=S.kq.trim().toLowerCase();
 const cats=D.knowledge.categories,all=D.knowledge.items,nm=all.filter(k=>mastered(k.id)).length,tot=Math.round(100*nm/all.length);
 if(!S.kcard&&!narrow)S.kcard=(itemsOf(S.kcat||cats[0].id).find(k=>!mastered(k.id))||itemsOf(S.kcat||cats[0].id)[0]).id;
 const card=S.kcard&&all.find(k=>k.id===S.kcard);if(card)S.kcat=card.category;
 const text=k=>[k.title,k.summary,...(k.points||[]),...(k.sections||[]).flatMap(x=>[x.h,x.p,...(x.list||[]),...((x.table||{}).rows||[]).flat()]),...(k.faq||[]).flatMap(f=>[f.q,f.a])].join(' ').toLowerCase();
 const found=q?all.filter(k=>text(k).includes(q)):null;
 const list=`<div class="search">${ic('search')}<input id="kq" type="search" placeholder="知識カードを探す" value="${esc(S.kq)}" aria-label="知識カードを探す" enterkeyhint="search" autocomplete="off"></div><div class="kres">
  ${found?`<div class="rows">${found.map(k=>`<button class="rowi" data-kcard="${k.id}">${kav(k.category)}<span class="tx"><span class="tt">${esc(k.title)}</span><span class="ss">${esc(k.summary.slice(0,40))}</span></span></button>`).join('')||'<p class="empty">見つかりませんでした。</p>'}</div>`
  :`${narrow&&!S.kcard?today():''}<div class="lbl"><span>分類</span><span>${all.length} 枚中 ${nm} 枚を習得</span></div><div class="rows">${cats.map(c=>{const L=itemsOf(c.id),r=masterPct(c.id),open=S.kcat===c.id&&!narrow;
   return `<button class="rowi" data-kcat="${c.id}" aria-expanded="${open}">${kav(c.id)}<span class="tx"><span class="tt">${esc(c.name)}</span></span><span class="kpct"><span class="num">${L.filter(k=>mastered(k.id)).length} / ${L.length} 枚</span>${meter(r,r>=80?'g':'')}</span></button>
   ${open?`<div class="sub2">${L.map(k=>`<button class="rowi${k.id===S.kcard?' cur':''}" data-kcard="${k.id}">${kState(k)}<span class="tx">${esc(k.title)}</span>${wrongK(k.id)&&!mastered(k.id)?'<span class="qb weak">苦手</span>':''}</button>`).join('')}</div>`:''}`}).join('')}</div>
  <div class="kleg"><span><span class="okc" style="display:inline-flex">${ic('status-success',1)}</span>習得（確認問題に全問正解）</span><span><span class="dash half"></span>読んだだけ</span></div>`}</div>`;
 if(narrow){if(card)return detailPage(card);if(S.kcat&&!found)return catPage();return `<div class="page"><div class="scroll">${ttl('知識','',0)}${list}</div></div>`}
 return `<div class="page"><div class="kgrid"><div class="klist">${ttl('知識')}${list}</div><div class="kdet">${card?detail(card):''}</div></div></div>`}
function today(){const c=D.knowledge.categories.slice().sort((a,b)=>masterPct(a.id)-masterPct(b.id))[0],k=itemsOf(c.id).find(x=>!mastered(x.id))||itemsOf(c.id)[0];
 return `<div class="accent"><div class="eyebrow">今日の 1 枚</div><div class="h2">${esc(k.title)}</div><div class="date">${esc(c.name)}で、まだ習得していないカードです</div><button class="km1-btn km1-btn--primary" style="width:100%;margin-top:16px;min-height:48px" data-kcard="${k.id}">学ぶ（約 ${k.minutes||3} 分＋確認問題 ${(k.check||[]).length} 問）</button></div>`}
function catPage(){const c=D.knowledge.categories.find(x=>x.id===S.kcat),L=itemsOf(c.id);
 return `<div class="page"><header class="bar"><button class="iconbtn" id="kback" aria-label="戻る">${ic('arrow-left')}</button><h1 class="one">${esc(c.name)}</h1></header><div class="scroll"><p class="date" style="margin:0 0 12px">${esc(c.description)}</p><div class="rows" style="border-top:2px solid var(--brand-stroke)">${L.map(k=>`<button class="rowi" data-kcard="${k.id}">${kState(k)}<span class="tx"><span class="tt">${esc(k.title)}</span><span class="ss">${esc(k.summary.slice(0,40))}${k.summary.length>40?'…':''}</span></span>${ic('chevron-right')}</button>`).join('')}</div></div></div>`}
function nbr(card){const L=itemsOf(card.category),i=L.findIndex(k=>k.id===card.id);return{L,i,prev:L[i-1],next:L[i+1]}}
function splitT(t){const m=t.match(/^(.*?)（(.*)）$/);return m?`${esc(m[1])}<span>（${esc(m[2])}）</span>`:esc(t)}
// 確認問題：毎回、選択肢の並びを変える。3 問すべて正解で習得 / check: shuffled each try, all right = mastered
function chkOf(card){if(!S.kchk||S.kchk.id!==card.id)S.kchk={id:card.id,ord:(card.check||[]).map(q=>shuf(q.choices.length)),ans:(card.check||[]).map(()=>null),done:false};return S.kchk}
function checkHtml(card){const C=card.check||[];if(!C.length)return '';const z=chkOf(card),got=z.ans.filter(a=>a!=null).length,ok=C.filter((q,i)=>z.ans[i]!=null&&z.ord[i][z.ans[i]]===q.answer).length;
 const head=mastered(card.id)&&!got?`<div class="fb ok">${ic('status-success',1)}<span>習得済みです。もう一度解いて確かめることもできます。</span></div>`:'';
 const qs=C.map((q,i)=>{const a=z.ans[i];return `<div class="cq"><div class="cqq"><span class="no">${i+1}</span>${esc(q.q)}</div><div class="ops">${z.ord[i].map((oi,j)=>`<button class="op${a!=null?(oi===q.answer?' right':j===a?' wrong':''):''}" data-kc="${i}" data-j="${j}" ${a!=null?'aria-disabled="true"':''}>${esc(q.choices[oi])}</button>`).join('')}</div>
  ${a!=null?`<p class="cqe"><b>${z.ord[i][a]===q.answer?'正解':'ちがいます'}</b>　${esc(q.explanation)}</p>`:''}</div>`}).join('');
 const res=got<C.length?`<p class="date" style="margin:12px 0 0">${got} / ${C.length} 問 解きました。すべて正解すると「習得」になります。</p>`
  :ok===C.length?`<div class="fb ok" style="margin-top:12px">${ic('status-success',1)}<b>${C.length} 問すべて正解。このカードを習得しました</b></div>`
  :`<div class="fb ng" style="margin-top:12px">${ic('status-error',1)}<b>${C.length} 問中 ${ok} 問 正解。習得にはすべて正解が必要です</b></div><p class="date" style="margin:6px 0 10px">まちがえたところをもう一度読んでから、解き直しましょう。選択肢の並びは毎回変わります。</p><button class="km1-btn km1-btn--primary" data-kretry="${card.id}">もう一度解く</button>`;
 return `<section class="kcheck" aria-label="理解の確認"><div class="lbl"><span>理解の確認</span><span>${C.length} 問</span></div>${head}${qs}${res}</section>`}
function secHtml(x){return `<section class="ksec"><h3>${esc(x.h)}</h3>${x.p?`<p>${esc(x.p)}</p>`:''}${(x.list||[]).length?`<ul class="pts">${x.list.map(l=>`<li>${esc(l)}</li>`).join('')}</ul>`:''}
 ${x.table?`<div class="ktabw"><table class="ktab"><thead><tr>${x.table.head.map(h=>`<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${x.table.rows.map(r=>`<tr>${r.map((c,j)=>j?`<td>${esc(c)}</td>`:`<th scope="row">${esc(c)}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`:''}</section>`}
function detail(card){if(!ST.read[card.id]){ST.read[card.id]=1;save()}const {L,i,prev,next}=nbr(card),c=D.knowledge.categories.find(x=>x.id===card.category);
 const rel=(card.related||[]).map(id=>D.knowledge.items.find(k=>k.id===id)).filter(Boolean);
 return `<div class="khead"><span class="pbadge">${esc(c.name)}</span><span class="date">${i+1} / ${L.length} 枚・約 ${card.minutes||3} 分</span>${mastered(card.id)?`<span class="qb good">習得</span>`:''}<span class="nav pc-only"><button class="km1-btn" ${prev?`data-kcard="${prev.id}"`:'disabled'} aria-label="前のカード">${ic('chevron-left')}</button><button class="km1-btn" ${next?`data-kcard="${next.id}"`:'disabled'} aria-label="次のカード">${ic('chevron-right')}</button></span></div>
 <div class="kt">${splitT(card.title)}</div><p class="lead1">${esc(card.summary)}</p>
 ${(card.points||[]).length?`<div class="lbl"><span>要点</span></div><ul class="pts">${card.points.map(p=>`<li>${esc(p)}</li>`).join('')}</ul>`:''}
 ${(card.sections||[]).length?`<div class="lbl"><span>くわしく</span></div>${card.sections.map(secHtml).join('')}`:''}
 ${(card.customerTalk||[]).length?`<div class="lbl"><span>お客様への言い方</span></div><div class="stack">${card.customerTalk.map(t=>`<div class="quote">「${esc(t.replace(/^「|」$/g,''))}」</div>`).join('')}</div>`:''}
 ${(card.faq||[]).length?`<div class="lbl"><span>こう聞かれたら</span></div><div class="faq" style="margin-top:0">${card.faq.map(f=>`<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('')}</div>`:''}
 ${(card.cautions||[]).map(t=>`<div class="warnbox">${ic('status-warning',1)}<span>${esc(t)}</span></div>`).join('')}
 ${checkHtml(card)}
 ${rel.length?`<div class="lbl"><span>あわせて読む</span></div><div class="chips">${rel.map(k=>`<button class="km1-chip" data-kcard="${k.id}">${esc(k.title)}</button>`).join('')}</div>`:''}
 ${(card.sources||[]).length?`<p class="date" style="margin-top:24px">出典：${card.sources.map((s,j)=>`<a class="srcl" href="${esc(s)}" target="_blank" rel="noopener">${j+1}</a>`).join('')}</p>`:''}`}
function detailPage(card){const {prev,next}=nbr(card),c=D.knowledge.categories.find(x=>x.id===card.category);const html=detail(card);
 const nm=k=>esc(k.title.replace(/（.*$/,''));
 return `<div class="page full"><header class="bar"><button class="iconbtn" id="kback" aria-label="戻る">${ic('arrow-left')}</button><h1 class="one">${esc(c.name)}</h1></header><div class="scroll">${html}</div>
 <div class="foot">${prev?`<button class="km1-btn" data-kcard="${prev.id}" aria-label="前のカード：${nm(prev)}" style="flex:none;min-width:48px">${ic('chevron-left')}</button>`:''}${next?`<button class="km1-btn km1-btn--primary" data-kcard="${next.id}">次：${nm(next)}</button>`:`<button class="km1-btn km1-btn--primary" id="kback2">分類に戻る</button>`}</div></div>`}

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
/* 買い場の機種で答える：機種 DB の値から、毎回ちがう 4 台を出す。値が分からない機種は使わない */
function dbMake(id){const T=DBQ.find(x=>x.id===id),A=allModels().filter(DP.quizOk),g=pick(A.filter(T.g));if(!g)return null;const L=[g],used=new Set([DP.ser(g)]);
 for(const m of some(A.filter(T.b),400)){if(L.length===4)break;const k=DP.ser(m);if(used.has(k))continue;used.add(k);L.push(m)}
 if(L.length<4)return null;const o=shuf(4);return{kind:'db',id:T.id,category:T.cat,question:T.q,models:o.map(i=>L[i]),answer:o.indexOf(0),explanation:T.ex,knowledgeId:T.kid,T}}
/* 出題 */
const WR=()=>(D.quiz.written||[]).map(q=>({...q,kind:'w'}));
const qAll=()=>[...quizPool(),...WR()];
const qExists=id=>(PLUS&&id.startsWith('new-')&&!!newMake(id))||DBQ.some(x=>x.id===id)||qAll().some(q=>q.id===id);
const qPrep=q=>{if(!q||q.kind)return q;const o=shuf(q.choices.length);return{...q,kind:'mc',choices:o.map(i=>q.choices[i]),answer:o.indexOf(q.answer)}};
const qById=id=>PLUS&&id.startsWith('new-')?newMake(id):DBQ.some(x=>x.id===id)?dbMake(id):qPrep(qAll().find(q=>q.id===id));
// 出す順：まだ解いていない問題と、復習の日が来た問題を先に / unseen and due questions first
function qPick(pool,n){const st=qStat();return pool.map(q=>[(!st[q.id]?0:isDue(st[q.id])?.3:1.2)+Math.random()*.9,q]).sort((a,b)=>a[0]-b[0]).slice(0,n).map(x=>x[1])}
// 問題数は全部の買い場で共通（設定の画面にもある） / shared across departments
const QN=()=>{const n=PLUS&&SET.qn||ST.qn;return[5,10,20].includes(n)?n:5};
function quizStart(cat){const n=QN();let L;
 if(cat==='__rev'||cat==='__wrong')L=dueIds().slice(0,n).map(qById);
 else if(cat==='__db'){const T=some(DBQ,DBQ.length);L=Array.from({length:n},(_,i)=>dbMake(T[i%T.length].id))}
 else if(cat==='__new')L=some(newPairs(),n).map(p=>newMake('new-'+p.x.id));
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
  const row=(k,col,t,sub,r='')=>`<button class="rowi" data-qs="${k}">${col?kav(col):''}<span class="tx"><span class="tt">${t}</span><span class="ss">${sub}</span></span>${r}${ic('chevron-right')}</button>`;
  return `<div class="page"><div class="scroll">${ttl('クイズ')}<div class="two eq"><div>
  <div class="accent" style="display:flex;gap:16px;align-items:center;flex-wrap:wrap"><div style="flex:1 1 200px"><div class="eyebrow">今日の復習</div><b style="font-size:20px;line-height:28px">${due.length?`${due.length} 問`:'ありません'}</b><div class="date">${due.length?'忘れたころに、もう一度出します。正解が続くと、次に出る日が延びます。':Object.keys(st).length?'次の復習の日まで、新しい問題を解きましょう。':'問題を解くと、復習の日が決まります。'}</div></div><button class="km1-btn km1-btn--primary" data-qs="${due.length?'__rev':''}">${due.length?'復習する':`おまかせで ${QN()} 問解く`}</button></div>
  <div class="lbl"><span>出し方を選ぶ</span></div><div class="qtop" style="margin-top:8px"><span class="date">1 回の問題数</span>${seg()}</div>
  <div class="rows">${row('','','おまかせ','4 択・買い場の機種・自分の言葉をまぜて出す')}${row('__db','','買い場の機種で答える',`お客様のひと言に合う 1 台を選ぶ。毎回ちがう機種（${DBQ.length} 種類）`)}${row('__w','','自分の言葉で答える',`${DP.wq}に、書いて答える（${WR().length} 問）`)}${PLUS&&newPairs().length?row('__new','','新しい機種の変わった点',`同じ名前の前の機種と、何が変わったかを答える（${newPairs().length} 機種）`):''}</div></div>
  <div><div class="lbl"><span>分類から選ぶ</span><span>${all} 問中 ${fix} 問が定着</span></div>
  <div class="rows">${cats.map(c=>{const a=ST.quiz.filter(x=>x.cat===c.id).slice(-30),r=a.length?Math.round(100*a.filter(x=>x.ok).length/a.length):null;return row(c.id,c.id,esc(c.name),`${qAll().filter(q=>q.category===c.id).length} 問`,r==null?'<span class="sc0">まだ</span>':`<span class="sc0 on"><b class="num">${r}</b> %</span>`)}).join('')}</div>
  <p class="date" style="margin-top:12px">右は最近の正答率です。「定着」は、日を空けて 3 回続けて正解した問題です。</p></div></div></div></div>`}
 if(z.i>=z.list.length)return `<div class="page"><div class="scroll"><div class="prose"><h1 class="h1">クイズの結果</h1><div class="accent hero">${ring(z.list.length?100*z.ok/z.list.length:0,96,8,'var(--brand-stroke)')}<div><b style="font-size:20px;line-height:28px">${z.list.length} 問中 ${z.ok} 問 正解</b><div class="date">${z.ok<z.list.length?'まちがえた問題は、次の復習でもう一度出ます。':'すべて正解です。次は日を空けて出します。'}</div></div></div>
  ${z.log.some(x=>!x.ok)?`<div class="lbl"><span>見直す問題</span></div><div style="margin-top:0">${z.log.filter(x=>!x.ok).map(({q})=>{const k=D.knowledge.items.find(x=>x.id===q.knowledgeId);return `<div class="rv"><b>${esc(q.question)}</b><p class="qa">${ic('status-success',1)}<span>${esc(q.kind==='w'?q.model:q.kind==='db'?`${q.models[q.answer].name}（${q.T.why(q.models[q.answer])}）`:q.choices[q.answer])}</span></p><p class="date" style="margin:4px 0 0">${esc(q.explanation||'')}</p>${k?`<a href="#learn" data-kcard="${k.id}" class="klink">${ic('book')}知識：${esc(k.title)}</a>`:''}</div>`}).join('')}</div>`:''}
  <div class="btns" style="margin-top:24px"><button class="km1-btn" id="qback">クイズの一覧に戻る</button>${z.cat==='__rev'&&!dueIds().length?'':`<button class="km1-btn km1-btn--primary" data-qs="${z.cat||''}">${z.cat==='__rev'?'残りを復習する':'つづけて解く'}</button>`}</div></div></div></div>`;
 const q=z.list[z.i],k=q.knowledgeId&&D.knowledge.items.find(x=>x.id===q.knowledgeId),done=z.ans!=null,ok=done&&z.log[z.log.length-1].ok;
 const body=q.kind==='db'?`<div class="rgrid qdb">${q.models.map((m,j)=>`<button class="card rcard${done?(j===q.answer?' right':j===z.ans?' wrong':''):''}" data-qa="${j}" ${done?'aria-disabled="true"':''}>${tagHtml(m,q.T.show)}${done?`<span class="rj"><span class="st-${j===q.answer?'ok':'ng'}">${ic(j===q.answer?'status-success':'status-error',1)}<span>${esc(q.T.why(m))}</span></span></span>`:''}</button>`).join('')}</div>`
  :q.kind==='w'?(done?`<div class="mine"><span class="date">あなたの答え</span>${esc(z.ans)}</div>`:`<form id="f" class="qw">${VX('stat')}<div class="field"><textarea id="in" rows="3" aria-label="お客様に話すように書いてください" placeholder="お客様に話すように書いてください" enterkeyhint="send" autocomplete="off"></textarea></div>${VX('mic')}<button class="km1-btn km1-btn--primary">${ic('send',1)}答える</button></form>`)
  :`<div class="ops">${q.choices.map((o,j)=>`<button class="op${done?(j===q.answer?' right':j===z.ans?' wrong':''):''}" data-qa="${j}" ${done?'aria-disabled="true"':''}>${esc(o)}</button>`).join('')}</div>`;
 const w=q.kind==='w'&&done?`<p style="margin:4px 0 0;font-size:14px;line-height:24px">${esc(z.own?'自分で「言えていた」に直しました。':z.j.feedback)}</p><ul class="cpt">${q.points.map(x=>{const h=x.keywords.some(y=>norm(z.ans,false).includes(norm(y,false)));return `<li class="${h?'on':''}">${h?ic('status-success',1):'<span class="dash"></span>'}<span>${esc(x.label)}</span></li>`}).join('')}</ul><div class="tell"><b>言い方の例</b>「${esc(q.model)}」</div>${ok?'':`<button type="button" class="klink" id="qown" style="background:none;border:0;padding:0;cursor:pointer;text-decoration:underline">意味は言えていた（正解にする）</button>`}`:'';
 return `<div class="page full"><header class="bar"><button class="iconbtn" id="qback" aria-label="クイズをやめて一覧に戻る">${ic('arrow-left')}</button><h1 class="one">${{__rev:'復習',__db:'買い場の機種で答える',__w:'自分の言葉で答える',__new:'新しい機種の変わった点',__day:'今日の 3 分'}[z.cat]||'クイズ'}<span class="sub">${z.cat==='__day'?`1 / 3 クイズ ${z.i+1} 問目`:`${z.i+1} / ${z.list.length} 問`}</span></h1></header>${meter(100*(z.i+(done?1:0))/z.list.length)}<div class="scroll">
 <div class="prose q1"><div class="qh"><span class="pbadge">${esc((cats.find(c=>c.id===q.category)||{}).name||'')}</span><h2 class="qq">${esc(q.question)}</h2>${q.kind==='db'&&!done?'<p class="date" style="margin:-8px 0 12px">値札のつもりで、1 台選んでください。</p>':''}</div>
 <div class="qb0">${body}</div>
 ${done?`<div class="qr"><div class="fb ${ok?'ok':q.kind==='w'&&z.j.score===1?'wa':'ng'}" id="qres" style="font-size:16px;line-height:24px;margin-top:16px">${ic(ok?'status-success':q.kind==='w'&&z.j.score===1?'status-warning':'status-error',1)}<b>${ok?'正解です':q.kind==='w'&&z.j.score===1?'あとひと言です':'ちがいます'}</b></div>${w}${q.explanation?`<p style="margin:4px 0 0">${esc(q.explanation)}</p>`:''}${k&&(z.lost||[]).includes(k.id)&&!ok?`<p class="date" style="margin:8px 0 0;color:var(--warning-ink)">「${esc(k.title)}」の習得を外しました。読み直して、確認問題に解き直しましょう。</p>`:''}${k?`<a href="#learn" data-kcard="${k.id}" class="klink">${ic('book')}知識：${esc(k.title)}</a>`:''}</div>`:''}</div></div>
 ${done?`<div class="foot"><button class="km1-btn km1-btn--primary" id="qnext">${z.i+1<z.list.length?'次の問題':z.cat==='__day'?'次は知識 1 枚':'結果を見る'}</button></div>`:''}</div>`}

/* ===== 描画とイベント ===== */
// 画面ごとの読む位置。新しい画面は先頭から、機種・知識の一覧に戻ったときは見ていた所から / scroll memory per screen
if('scrollRestoration' in history)history.scrollRestoration='manual';
const POS={};let lastKey=null;
const viewKey=()=>S.view==='play'?'play:'+R.stage:S.view==='learn'?(isPhone()?`learn:${S.kcat&&!S.kcard?S.kcat:''}:${S.kcard||''}`:'learn'):S.view==='quiz'?'quiz:'+(S.quiz?S.quiz.i:'')+(S.quiz?'q':''):S.view==='models'?'models:'+S.mv+(S.mshow?'s':'')+(S.mv==='list'&&S.mdet?(isPhone()?':'+S.mdet:':pane'):''):S.view==='records'?'records:'+(S.rec||''):S.view==='day'?'day'+S.day?.st:S.view;
// 横に送る列と、別に動く列は、描き直しても位置を保つ / panes keep their own scroll across re-renders
const PANES=['.klist','.mside','.msb','.hside','.muse','.acts','.chipscroll','.ctools.nr','.memobar .memo'];
function bodyHtml(){return S.view==='home'?home():S.view==='scenes'?scenes():S.view==='play'?play():S.view==='learn'?learn():S.view==='quiz'?quiz():S.view==='records'?recordsPage():S.view==='choose'?choosePage():S.view==='day'?dayPage():S.view==='settings'?settingsPage():models()}
function render(){const [side,bnav]=navHtml(),key0=lastKey,y0=window.scrollY,inp0=$('#in'),had=document.activeElement===inp0&&!!inp0,draft=inp0?inp0.value:'';
 const pane=PANES.map(q=>{const e=$(q);return e&&[q,e.scrollTop,e.scrollLeft]}).filter(Boolean);
 const body=bodyHtml(),key=viewKey(),same=key===key0,pres=S.view==='models'&&!!S.mshow;
 if(!same&&key0)POS[key0]=y0;lastKey=key;
 $('#app').classList.toggle('pres',pres);document.documentElement.classList.toggle('lock',S.view==='models'&&!!S.mfopen);
 $('#app').innerHTML=(pres?'':side)+`<main>${body}</main>`+(body.startsWith('<div class="page full')?'':bnav);
 for(const [q,a,b] of pane){const e=$(q);if(e&&(same||(q!=='.hside'&&q!=='.klist'))){e.scrollTop=a;e.scrollLeft=b}}
 const br=isPhone()&&!pres&&$('main>.page>.bar');if(br)br.insertAdjacentHTML('beforeend',toolBtns(!/^(play|quiz)$/.test(S.view)&&!(S.view==='models'&&S.mv==='cmp'),1));
 const cur=$('.chipscroll .km1-chip--selected');if(cur&&!same){const p=cur.parentElement;p.scrollLeft=cur.offsetLeft-p.offsetLeft-16}
 if(PLUS&&S.view==='records')drawTrend();
 const lg=$('#log'),inp=$('#in');if(inp&&same&&S.keepDraft){inp.value=draft;grow(inp)}S.keepDraft=false;
 if(lg)window.scrollTo(0,document.documentElement.scrollHeight);
 else if(!same)window.scrollTo(0,/^(models:list$|learn:|scenes)/.test(key)&&POS[key]?POS[key]:0);
 // 指で使うときは、話している途中だけ入力欄に戻す。開いただけではキーボードを出さない / no surprise keyboard on touch
 if(inp&&(had||S.refocus||!TOUCH))inp.focus({preventScroll:true});S.refocus=false;VX('after')}
/* 検索は、入力欄をそのまま残して結果だけを描き直す（iPad の日本語入力が途中で切れない） / keep the input node so IME is not interrupted */
function renderPart(...qs){const t=document.createElement('template');t.innerHTML=bodyHtml();for(const q of qs){const a=$('main '+q),b=t.content.querySelector(q);if(a&&b)a.replaceWith(b);else if(a)a.remove()}}
/* 入力欄は文の長さに合わせて伸ばす / auto-grow */
const grow=e=>{e.style.height='auto';if(e.value)e.style.height=Math.min(144,e.scrollHeight)+'px'};
/* 画面キーボードの高さだけ、入力欄を持ち上げる / lift the composer above the on-screen keyboard */
if(window.visualViewport){const vv=visualViewport,fit=()=>{const on=TOUCH&&document.activeElement?.matches?.('input,textarea')&&vv.scale<1.05,kb=on?Math.max(0,Math.round(document.documentElement.clientHeight-vv.height-vv.offsetTop)):0,de=document.documentElement;de.style.setProperty('--kb',(kb>80?kb/(+getComputedStyle(de).getPropertyValue('--z')||1):0)+'px');const was=de.classList.contains('kb'),now=on&&document.documentElement.clientHeight-vv.height>120;de.classList.toggle('kb',now);
  // 画面の途中にある答えの欄は、送るボタンまで見える所へ動かす / keep the send button of an inline form above the keyboard
  if(now&&!was)document.querySelector('.prose form#f,form.qw')?.scrollIntoView({block:'nearest'})};
 vv.addEventListener('resize',fit);vv.addEventListener('scroll',fit);document.addEventListener('focusout',()=>setTimeout(fit,60))}
document.addEventListener('touchstart',()=>{},{passive:true});
document.addEventListener('click',e=>{const t=e.target.closest('button,a[data-kcard]');if(!t)return;const d=t.dataset;
 if(d.start){start(d.start);return}
 if(d.base){S.base=d.base;nav('scenes');return}
 if(d.kcard){e.preventDefault();S.kcard=d.kcard;S.kq='';const here=location.hash==='#learn';nav('learn');if(here)window.scrollTo(0,0);return}
 if(d.kcat){S.kcat=d.kcat;S.kcard=isPhone()?null:(itemsOf(d.kcat)[0]||{}).id;render();return}
 if(t.id==='kback'||t.id==='kback2'){if(S.kcard)S.kcard=null;else S.kcat=null;render();return}
 // 確認問題の答え・解き直し。画面の位置はそのままにする / answer a check question, keep the scroll position
 if(d.kc!==undefined&&S.kchk){const card=D.knowledge.items.find(k=>k.id===S.kchk.id),z=S.kchk,i=+d.kc;if(z.ans[i]!=null)return;z.ans[i]=+d.j;
  const q=card.check[i],ok=z.ord[i][z.ans[i]]===q.answer;ST.quiz.push({qid:q.id,ok,cat:card.category,kid:card.id,t:Date.now()});
  if(z.ans.every(x=>x!=null)){const all=card.check.every((q,k)=>z.ord[k][z.ans[k]]===q.answer);if(all){ST.mastered=ST.mastered||{};ST.mastered[card.id]=Date.now()}}
  save();keepScroll(render);return}
 if(d.kretry){S.kchk=null;keepScroll(render);return}
 if(d.qs!==undefined){quizStart(d.qs||null);nav('quiz');return}
 if(d.qn){ST.qn=+d.qn;save();if(PLUS)setSave('qn',ST.qn);render();return}
 if(d.qa!==undefined&&S.quiz&&S.quiz.ans==null){const z=S.quiz;z.ans=+d.qa;quizMark(z.ans===z.list[z.i].answer);keepScroll(render);const e=$('#qres');if(e)e.scrollIntoView({block:'nearest'});return}
 if(t.id==='qown'){quizOverride();return}
 if(t.id==='qnext'){S.quiz.i++;S.quiz.ans=null;S.quiz.own=false;render();window.scrollTo(0,0);return}
 if(t.id==='qback'){S.quiz=null;render();return}
 if(S.view==='models'&&modelsClick(t,d))return;
 if(t.id==='wcopy'){const x=wordsText();(navigator.clipboard?navigator.clipboard.writeText(x):Promise.reject()).then(()=>toast(`${ST.words.length} 件を写しました。`),()=>{const a=document.createElement('textarea');a.value=x;document.body.append(a);a.select();document.execCommand('copy');a.remove();toast(`${ST.words.length} 件を写しました。`)});return}
 if(t.id==='wclear'){ST.words=[];save();render();toast('一覧を空にしました。');return}
 if(t.id==='anyone'){anyone();window.scrollTo(0,0);return}
 if(t.id==='apDrill'||t.id==='apNext'){anyone(true);window.scrollTo(0,0);return}
 if(t.id==='apAgain'){start(R.sc.id,{drill:R.appr.drill,day:R.appr.day});return}
 if(t.id==='apGo'){R.appr.drill=false;R.appr.end=null;R.back=null;R.stage='hear';render();return}
 if(t.id==='apWatch'){apprSend(null);return}
 if(t.id==='apHint'){apprHint();return}
 if(t.id==='toDrill'){drill();nav('play');window.scrollTo(0,0);return}
 if(!R)return;
 if(d.act){send(`（${ACTL[d.act]}）`);return}
 if(t.id==='takeBack'){typeof undo==='function'&&undoTop()?undo():takeBack();return}
 if(t.id==='fixT'){const m=R.log.filter(m=>m.t==='me').pop();m.pick=!m.pick;render();const f=$('.fix');if(f)f.scrollIntoView({block:'nearest'});return}
 if(d.fix){fixAs(d.fix);return}
 if(d.wrong){const m=R.log[+d.wrong];keepWord(m.text,'「'+(m.got.map(lab).join('・'))+'」と受け取った');m.kept=true;render();return}
 if(t.id==='toReal'){realNew();R.stage='real';render();window.scrollTo(0,0);return}
 if(t.id==='realNew'){realNew();render();window.scrollTo(0,0);return}
 if(t.id==='realBack'){R.stage='result';render();window.scrollTo(0,0);return}
 if(d.real){R.real.pick=+d.real;render();window.scrollTo(0,0);return}
 if(t.id==='realAll'){const G=realPool().filter(x=>x.fit===2),k=kindOf(R.real.L.find(x=>x.fit===2)?.m||G[0].m),L=G.filter(x=>kindOf(x.m)===k).sort((a,b)=>a.unk-b.unk).slice(0,4);mOpen(L.map(x=>x.m.id));toast(`条件に合う ${G.length} 機種のうち ${L.length} 機種を並べました。`);return}
 if(t.id==='memoT'){R.memo=!R.memo;S.keepDraft=true;render();return}
 if(t.id==='hint'){hint();return}
 if(t.id==='toCmp'){R.stage='compare';render();window.scrollTo(0,0);return}
 if(d.short){const i=R.short.indexOf(d.short);if(i>=0)R.short.splice(i,1);else if(R.short.length<SHMAX)R.short.push(d.short);else{toast(`比べるのは ${SHMAX} 台までです。先にどれかを外してください。`);return}keepScroll(render);$(`[data-short="${d.short}"]`)?.focus({preventScroll:true});return}
 if(t.id==='sfClr'){R.sf={};keepScroll(render);$('.sfs select')?.focus({preventScroll:true});return}
 if(t.id==='shGo'){if(R.short.length<2){toast('比べる機種を 2 台以上選んでください。');return}const L=R.short.map(cand);
  if(!R.short0){R.short0=[...R.short];R.log.push({t:'me',text:`こちらの ${L.length} 台で比べてみましょう。${L.map(c=>c.name).join('、')} です。`,fbs:[]})}
  if(!R.short.includes(R.pickId))R.pickId=null;R.cmpOn=true;render();window.scrollTo(0,0);return}
 if(t.id==='shBack'){R.cmpOn=false;render();window.scrollTo(0,0);return}
 if(d.pickc){if(R.pickId===d.pickc){toast(`本命に選んでいます。下の「${shortOf(cand(d.pickc))} の説明へ」で進みます。`);return}R.pickId=d.pickc;render();return}
 if(t.id==='swap'){const A=cmpSet(),C=A.filter(c=>c.id!==(R.pickId||A[0].id));const cur=Math.max(0,C.findIndex(c=>c.id===R.cmpB));R.cmpB=C[(cur+1)%C.length].id;render();return}
 if(t.id==='diffOnly'){R.diffOnly=!R.diffOnly;render();return}
 if(t.id==='staffMemo'){R.staffMemo=!R.staffMemo;render();return}
 if(t.id==='toExplain'){if(!R.pickId){toast('先に、上の機種名を押して本命を選んでください。');window.scrollTo({top:0});return}const c=cand(R.pickId);R.log.push({t:'me',text:`「${c.name}」をおすすめします。`,fbs:[{k:c.fit===2?'ok':c.fit===1?'wa':'ng',text:c.feedback}]});
  const a=(R.sc.customerAsks||[]).find(x=>!R.done.has(x.id)&&x.trigger.afterIntent==='propose');if(a)R.pending=a;R.stage='explain';render();window.scrollTo(0,0);return}
 if(d.tp){const i=R.order.indexOf(d.tp);if(i>=0)R.order.splice(i,1);else if(R.order.length<2)R.order.push(d.tp);else{R.order[1]=d.tp;toast('選べるのは 2 つまでなので、2 番目を入れ替えました。')}render();return}
 if(t.id==='toConcern'){if(R.pending){toast('先に、お客様の質問に答えてください。');$('#in')?.scrollIntoView({block:'center'});$('#in')?.focus();return}if(R.order.length<2){toast('話すことを 2 つ選んでください。');return}R.stage='concern';render();window.scrollTo(0,0);return}
 if(d.con){R.concern=R.sc.concern.options.find(o=>o.id===d.con);closeOpen(R.sc);render();window.scrollTo(0,0);return}
 if(t.id==='toResult'){finish();window.scrollTo(0,0);return}
 if(t.id==='cNext'){drill();render();window.scrollTo(0,0);return}
 if(t.id==='toReview'){R.stage='review';render();window.scrollTo(0,0);return}
 if(t.id==='toCards'){const k=knowCards()[0];if(k){S.kcard=k.id;location.hash='learn'}return}});
document.addEventListener('input',e=>{const id=e.target.id;if(id==='kq'||id==='mq'){if(id==='kq'){S.kq=e.target.value;renderPart('.kres')}else{S.mq=e.target.value;S.mshowN=0;renderPart(S.mdet?'.mmain':'.mwrap')}}else if(id==='in')grow(e.target)});
document.addEventListener('change',e=>{const g=e.target.dataset?.sf;if(g){if(e.target.value)R.sf={...R.sf,[g]:e.target.value};else{const o={...R.sf};delete o[g];R.sf=o}keepScroll(render);$(`[data-sf="${g}"]`)?.focus({preventScroll:true});return}if(e.target.id==='shopSel'){ST.shop=e.target.value;save();realNew();render();return}if(e.target.id==='msort2'){const k=e.target.value;S.msort2=[k,MS[k][2]];render();$('#msort2')?.focus()}});
function toast(m,un){let t=$('#toast');if(!t){t=document.createElement('div');t.id='toast';t.className='toast';t.setAttribute('role','status');document.body.appendChild(t)}t.textContent=m;t.classList.toggle('act',!!un);if(un)t.insertAdjacentHTML('beforeend','<button type="button" class="km1-btn" id="undoT">元に戻す</button>');t.classList.add('on');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('on'),un?6000:2600)}
document.addEventListener('submit',e=>{e.preventDefault();const v=$('#in').value.trim();if(!v){toast(S.view==='play'?'お客様にかける言葉を入れてから、押してください。':'答えを入れてから、押してください。');$('#in').focus({preventScroll:true});return}S.refocus=!(PLUS&&TOUCH&&vOn()&&!vKb());if(S.view==='quiz')quizWrite(v);else if(R.stage==='close')closeSend(v);else if(R.stage==='approach')apprSend(v);else send(v)});
document.addEventListener('keydown',e=>{if(e.target.id==='in'&&e.key==='Enter'&&!e.isComposing&&e.keyCode!==229&&!e.shiftKey){e.preventDefault();$('#f').requestSubmit()}});
/* 向きを変えたら組み直す。書きかけの言葉は残す / re-layout on rotation, keep the draft */
const wkey=()=>[700,1024,1100].filter(x=>innerWidth>=x).length;let lastW=wkey();addEventListener('resize',()=>{if(wkey()!==lastW){lastW=wkey();S.keepDraft=true;render()}});
/* ===== 途中の練習を残す =====
   読み込み直しても、アプリを開き直しても、同じ所から続けられるようにする。この端末のブラウザーの中だけに、買い場ごとに 1 つ残す。
   Keep the running practice in this browser so a reload or a new visit continues where it stopped. */
const LIVE=DP.pre+'live',LIVE_DAYS=7;
const liveOk=()=>!!R&&!R.only&&!R.appr?.drill&&!R.close?.drill&&['approach','hear','compare','explain','concern','close'].includes(R.stage)&&!R.appr?.end;
const liveGet=()=>{try{return JSON.parse(localStorage.getItem(LIVE)||'null')}catch(e){return null}};
function liveSave(){if(!D||!R||S.view!=='play')return;
 try{if(!liveOk()){const o=R.lid&&liveGet();if(o&&o.lid===R.lid)localStorage.removeItem(LIVE);return} // おわった練習は残さない / a finished run is removed, another tab's is not
  if(!R.lid)R.lid=Date.now()+Math.random();const {sc,...x}=R;
  localStorage.setItem(LIVE,JSON.stringify({lid:R.lid,t:Date.now(),sid:sc.id,draft:$('#in')?.value||'',R:x},(k,v)=>v instanceof Set?{$set:[...v]}:v))}catch(e){}}
function liveLoad(){const drop=()=>{R=null;try{localStorage.removeItem(LIVE)}catch(e){}};
 try{const o=liveGet();if(!o)return;const sc=D.scenarios.find(s=>s.id===o.sid);if(!sc||Date.now()-o.t>LIVE_DAYS*864e5)return drop();
  const x=JSON.parse(JSON.stringify(o.R),(k,v)=>v&&v.$set?new Set(v.$set):v);R={...newRun(sc),...x,sc};
  // 更新で候補の機種や説明が変わっていたら、提案の始めに戻す / if an update changed the shelf, go back to the start of the proposal
  const ids=new Set([...(sc.proposal.shelf||[]),...sc.proposal.candidates].map(c=>c.id)),tps=new Set(sc.proposal.talkPoints.map(t=>t.id));
  if([...R.short,...(R.short0||[]),R.pickId,R.cmpB].some(i=>i&&!ids.has(i))||R.order.some(i=>!tps.has(i)))Object.assign(R,{stage:'compare',short:[],short0:null,pickId:null,cmpB:null,cmpOn:false,order:[],pending:null,concern:null,close:null});
  S.base=sc.base;play();S.back=o.draft||'';S.resumed=R.lid}catch(e){drop()}}
for(const n of['click','submit','input','change'])document.addEventListener(n,()=>setTimeout(liveSave));
addEventListener('pagehide',liveSave);document.addEventListener('visibilitychange',()=>{if(document.hidden)liveSave()});
// 続きを開いたとき：書きかけの言葉を戻し、続きであることを知らせる / restore the draft and say so
function liveShown(){if(!S.resumed||S.view!=='play'||!R)return;const mine=R.lid===S.resumed;S.resumed=null;if(!mine)return;const i=$('#in');if(i&&S.back){i.value=S.back;grow(i)}S.back='';toast('途中の練習の続きです。')}
addEventListener('hashchange',()=>setTimeout(liveShown));

/* 版の確認：開いたときに古ければ取り直し、タブに戻ったときに新しい版があれば知らせる / update check */
const VER='__VER__';
const upd=v=>{location.replace(location.pathname+'?v='+v+location.hash)};
async function verCheck(first){try{const {v}=await fetch('version.json?t='+Date.now(),{cache:'no-store'}).then(r=>r.json());if(!v||v===VER)return;
 if(first&&!location.search.includes(v)){upd(v);return}
 newV=v;updShow()}catch(e){}}
// 新しい版のお知らせ。ボタンに重ならないよう画面の上に場所を取って置き、練習とクイズの途中には出さない
// The update notice takes its own space at the top and never appears mid-practice, so it cannot cover a button
let newV=null;function updShow(){const o=$('#upd'),busy=/^(play|quiz|day)$/.test(S.view);if(!newV||busy){o?.remove();return}if(o)return;
 const b=document.createElement('div');b.id='upd';b.className='updbar';b.setAttribute('role','status');b.innerHTML='<span>新しい版があります。練習の記録はそのまま残ります。</span><button type="button" class="km1-btn">更新する</button>';b.querySelector('button').onclick=()=>upd(newV);document.body.prepend(b)}
addEventListener('hashchange',()=>setTimeout(updShow));
verCheck(true);let hidAt=0;document.addEventListener('visibilitychange',()=>{if(document.hidden)hidAt=Date.now();else if(Date.now()-hidAt>3e4)verCheck()});addEventListener('pageshow',e=>{if(e.persisted)verCheck()});setInterval(()=>{if(!document.hidden)verCheck()},6e5);
fetch(DP.data+'?v='+VER).then(r=>r.json()).then(d=>{D=d;shelfJoin();P=D.intents.map(it=>({id:it.id,ex:it.examples.map(e=>norm(e)),kw:it.keywords.map(k=>norm(k,false))}));liveLoad();go();liveShown()})
 .catch(()=>{$('#app').innerHTML='<p style="padding:32px">データを読み込めませんでした。ページを開き直してください。</p>'});
}
