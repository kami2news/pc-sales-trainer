// 仮想の店員。本物の画面のボタンと入力欄だけを押して、声かけから結果まで進む（tools/sim/run.py が読み込む）
// A virtual clerk that drives the real screens through their buttons and text box.
window.simRun=async(p,PH)=>{
 const S0=window.__sim,q=s=>document.querySelector(s),qa=s=>[...document.querySelectorAll(s)],R=()=>S0.R,D=S0.D;
 let seed=p.seed>>>0;const rnd=()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 Math.random=rnd;const one=a=>a[Math.floor(rnd()*a.length)],ch=x=>rnd()<x;
 const tick=()=>new Promise(r=>setTimeout(r,0));
 const out={id:p.id,lines:[],ui:{},asks:[],flow:[],log:null,score:null,end:'',ms:[]};
 const uis=(k,d)=>{const x=out.ui[k]=out.ui[k]||{n:0,d};x.n++};
 // 画面の検査 / checks on each screen
 const audit=w=>{const de=document.documentElement;
  if(de.scrollWidth>innerWidth+1){const bad=qa('main *').find(e=>e.getBoundingClientRect().right>innerWidth+1&&getComputedStyle(e).position!=='fixed');uis('横にはみ出す:'+w,(bad?bad.className||bad.tagName:'')+' '+de.scrollWidth+'>'+innerWidth)}
  const t=q('#app').innerText;const m=t.match(/.{0,20}(undefined|NaN|\[object|\{\w+\}).{0,20}/);if(m)uis('壊れた文字:'+w,m[0]);
  for(const b of qa('button,a[href]')){const r=b.getBoundingClientRect();if(!r.width||!r.height)continue;if(!b.innerText.trim()&&!b.getAttribute('aria-label')&&!b.getAttribute('title')&&!b.closest('[aria-hidden]'))uis('名前のないボタン:'+w,b.outerHTML.slice(0,90));
   if((r.height<24||r.width<24)&&['','none','normal'].includes(getComputedStyle(b,'::after').content))uis('小さいボタン:'+w,(b.innerText||b.getAttribute('aria-label')||'').slice(0,16)+` ${r.width|0}x${r.height|0}`);
   if(b.scrollWidth>b.clientWidth+2&&getComputedStyle(b).overflowX!=='visible'&&getComputedStyle(b).textOverflow!=='ellipsis')uis('ボタンの字切れ:'+w,b.innerText.slice(0,20))}
  const i=q('#in');if(i){const r=i.getBoundingClientRect();if(r.top>=0&&r.bottom<=innerHeight){const e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);if(e&&e!==i&&!i.contains(e)&&!e.contains(i))uis('入力欄が隠れる:'+w,e.className||e.tagName)}else uis('入力欄が画面の外:'+w,`${r.top|0}-${r.bottom|0}/${innerHeight}`)}
  if(w==='聞く'){const L=qa('#log .lr.cu'),l=L[L.length-1],c=q('.comp');if(l&&c){const a=l.getBoundingClientRect(),b=c.getBoundingClientRect();if(a.bottom>b.top+4&&b.top>0&&b.top<innerHeight)uis('お客様の返事が入力欄に隠れる',`${a.bottom|0}>${b.top|0}`);if(a.top<0)uis('お客様の返事が画面の上に外れる',`${a.top|0}`)}}
 };
 const click=async(s,w)=>{const e=typeof s==='string'?q(s):s;if(!e){uis('ボタンがない:'+w,String(s));throw new Error('no '+s)}e.click();await tick();audit(w)};
 const say=async(t,w)=>{const i=q('#in');if(!i){uis('入力欄がない:'+w,'');throw new Error('no input '+w)}i.value=t;i.dispatchEvent(new Event('input',{bubbles:true}));const t0=performance.now();q('#f').requestSubmit();out.ms.push(performance.now()-t0);await tick();audit(w)};
 // 話し方 / speaking styles
 const LEAD={teinei:['恐れ入りますが、','差し支えなければ、','もしよろしければお伺いしたいのですが、','失礼ですが、'],futsuu:['','','ちなみに、','では、'],kudake:['あ、じゃあ','ちなみに','ってことは、','あのー、'],tadotado:['えっと、','あの、','えーっと…すみません、','その、'],naga:['そうなんですね。使い方によって合うものがけっこう変わってくるので、','なるほど、ありがとうございます。合うものをご案内したいので、','たしかにそういう方は多いですよ。それでですね、','いろいろあって迷いますよね。先に少しだけ聞かせてください。'],mijikai:[''],onsei:['','えー','あ']};
 const dress=(t,ask)=>{const L=LEAD[p.style];let s=(ask||p.style!=='naga'?one(L):'')+t;if(!ask&&['teinei','naga'].includes(p.style))s=t;
  if(p.style==='onsei')s=s.replace(/[、。？！?!]/g,'');if(p.style==='mijikai')s=s.replace(/ご(?=[予使希])/,'').replace(/[？?]$/,'');return s};
 const lines=v=>v.split('\n').filter((_,i)=>i%2===(p.hold?1:0));
 const used=new Set;const phrase=v=>{const L=lines(v).filter(x=>!used.has(x));if(!L.length)return null;const x=one(L);used.add(x);return x};
 const spoke=(kind,ids,base,text)=>{const u=R().utt[R().utt.length-1],cu=R().log.slice(R().log.map(m=>m.t).lastIndexOf('me')+1).filter(m=>m.t==='cu').map(m=>m.text);
  out.lines.push({kind,ids,base,text,got:u?u.intents:[],newly:u?u.newly:[],miss:!!u&&u.notes.some(n=>n.quality==='miss'),cu,turn:R().turn,asked:[...R().asked]})};
 const answer=async()=>{const sc=R().sc,a=R().pending,A=PH.ASKS_BASE[sc.base+':'+a.id]||PH.ASKS[a.id],good=ch(p.know),t=dress(good?A[p.hold?1:0]:A[2],false),n=R().asks.length;await say(t,R().stage==='explain'?'説明':'聞く');const x=R().asks[n];
  out.asks.push({q:a.line,id:sc.base+':'+a.id,text:t,want:good?2:0,got:x?x.j.score:null,fb:x?x.j.feedback:''})};
 try{
  location.hash='#home';await tick();await tick();audit('ホーム');
  if(ch(.1)){location.hash='#records';await tick();await tick();audit('記録')}if(ch(.1)){location.hash='#settings';await tick();await tick();audit('設定')}
  const sc=D.scenarios.find(s=>s.id===p.scene);location.hash='#scenes';await tick();await tick();audit('場面選び');
  await click(`[data-base="${sc.base}"]`,'場面選び');await click(`[data-start="${sc.id}"]`,'声かけ');await tick();audit('声かけ');
  /* 声かけ */
  const A=PH.APPROACH,order={expert:['touch','touch'],normal:ch(.5)?['greet','touch','ask']:['search','leave','touch'],rookie:ch(.5)?['greet','search','leave','ask','touch']:['ask','leave','search','touch'],pushy:['push','ask','push'],odd:['greet','greet','chat','touch']}[p.skill];let k=0;
  while(R().stage==='approach'&&!R().appr.end&&k<6){const kd=order[Math.min(k,order.length-1)],v=kd==='touch'?A.touch[sc.base]:A[kd],b=phrase(v)||one(lines(v)),t=dress(b,false);await say(t,'声かけ');
   const x=R().appr.said[R().appr.said.length-1];out.lines.push({kind:'appr',ids:[kd],base:b,text:t,got:[x.k],out:x.out,cu:R().log.filter(m=>m.t==='cu').slice(-2).map(m=>m.text)});k++}
  if(R().stage==='approach'){out.end='声かけで終わり';out.score={tot:0};out.log=R().log.map(m=>[m.t,m.text]);return out}
  /* 聞く */
  const pool=Object.entries({...PH.ASK,...(PH.ASK_BASE[sc.base]||{})}).map(([ids,v])=>({ids:ids.split('|'),v}));
  const reveals=ids=>ids.flatMap(i=>(sc.responses[i]||{}).reveals||[]);
  const maxT={expert:14,normal:9,rookie:6,pushy:4,odd:7}[p.skill];let guard=0,first=true;
  while(R().stage==='hear'&&!R().st.over&&R().turn<maxT&&guard++<24){
   if(R().pending){await answer();continue}
   if(R().st.aside>=0&&ch(p.social)){const b=phrase(PH.SAY.acknowledge);if(b){await say(b,'聞く');spoke('aside',['acknowledge'],b,b);continue}}
   const todo=sc.needs.filter(n=>!R().rev.has(n.id)).sort((a,b)=>b.weight-a.weight);
   if(!todo.length&&p.skill!=='odd')break;
   const r=rnd();let kind='ask',e=null;
   if(p.skill==='pushy'&&r<.6){kind='weak'}else if(p.skill==='rookie'&&r<.25)kind='weak';else if(r>1-p.social*.22&&sc.persona.mood.id!=='hurried')kind='chat';else if(r>1-p.social*.22-.07)kind='say';
   if(kind==='ask'){let L=pool.filter(x=>lines(x.v).some(y=>!used.has(y)));if(['expert','normal'].includes(p.skill)){const w=todo.find(n=>L.some(x=>reveals([x.ids[0]]).includes(n.id)&&!R().asked.has(x.ids[0])));if(w)L=L.filter(x=>reveals([x.ids[0]]).includes(w.id)&&!R().asked.has(x.ids[0]))}e=one(L)}
   else e=one(Object.entries(kind==='weak'?PH.WEAK:kind==='chat'?PH.CHAT:PH.SAY).map(([ids,v])=>({ids:ids.split('|'),v})));
   if(!e)break;const b=phrase(e.v);if(!b)continue;const t=dress(b,kind==='ask');await say(t,'聞く');spoke(kind,e.ids,b,t);
   if(ch(.03)&&q('#takeBack')){const n=R().turn;out.lines[out.lines.length-1].undone=true;await click('#takeBack','取り消し');if(R().stage==='hear'&&R().turn>=n)uis('取り消しが効かない','');}
   if(ch(.03)&&q('#hint')){await click('#hint','ヒント')}
   if(ch(.05)&&q('#memoT')&&q('#memoT').offsetParent){await click('#memoT','メモ');await click('#memoT','メモ')}
   if(ch(.02)){for(const z of ['😀','a','。。。','<b>テスト</b>','あ'.repeat(600)]){if(R().pending||R().st.over||!q('#in'))break;await say(z,'聞く');if(qa('#log b').some(x=>x.textContent==='テスト'))uis('入力がそのままHTMLになる','')}}
   first=false}
  if(R().pending)await answer();
  if(R().pending)await answer();
  out.over=R().st.over;out.cov=R().sc.needs.filter(n=>R().rev.has(n.id)).length/R().sc.needs.length;
  out.flow.push('hear');const hid=R().st.over&&!q('#toCmp');if(hid)uis('提案に進めない','');
  await click('#toCmp','比べる');
  if(q('[data-short]')){ // 売り場の 12 台から絞る / narrow the shelf
   const H=sc.proposal.shelf,g=f=>H.filter(c=>c.fit===f),mix=a=>a.slice().sort(()=>rnd()-.5),good=ch(p.know);
   if(ch(.3)){const e=qa('[data-sf]')[Math.floor(rnd()*qa('[data-sf]').length)],o=[...e.options].slice(1);if(o.length){e.value=one(o).value;e.dispatchEvent(new Event('change',{bubbles:true}));await tick();audit('絞る');await click('#sfClr','絞る')}}
   const L=good?[...mix(g(2)).slice(0,2),...mix(g(1))].slice(0,ch(.5)?3:2):mix(H).slice(0,3);if(L.length<2)L.push(mix(g(0))[0]);
   for(const c of L)await click(`[data-short="${c.id}"]`,'絞る');out.short=L.map(c=>c.fit);await click('#shGo','比べる')}
  const C=R().short&&R().short.length?R().short.map(i=>sc.proposal.shelf.find(c=>c.id===i)):sc.proposal.candidates,fit={expert:.95,normal:.75,rookie:.45,pushy:.3,odd:.4}[p.skill],best=C.find(c=>c.fit===2),pk=ch(fit)&&best?best:one(C.filter(c=>c!==best));
  for(let i=0;i<4&&!q(`[data-pickc="${pk.id}"]`);i++)await click('#swap','比べる');await click(`[data-pickc="${pk.id}"]`,'比べる');await click('#toExplain','説明');
  if(R().pending)await answer();
  const T=sc.proposal.talkPoints,g=ch(p.know),t1=g?T.find(t=>t.bestFirst):one(T),t2=g?T.find(t=>t.relevant&&t!==t1):one(T.filter(t=>t!==t1));
  await click(`[data-tp="${t1.id}"]`,'説明');await click(`[data-tp="${t2.id}"]`,'説明');await click('#toConcern','不安');
  const O=sc.concern.options,co=ch(p.know)?O.find(o=>o.score===2):one(O.filter(o=>o.score<2));await click(`[data-con="${co.id}"]`,'締め');
  const cid=R().close.id,CL=PH.CLOSE[cid],ck=p.skill==='pushy'?3:ch(p.know)?(p.hold?1:0):2;let c=0;out.close={id:cid,want:ck<2?2:ck===3?0:1,tries:[]};
  while(!R().close.end&&c++<3){const t=dress(CL[c===1?ck:ck===3?3:2],false);await say(t,'締め');out.close.tries.push(t);if(c===1)out.close.got=R().close.j.score}
  await click('#toResult','結果');out.score={...R().score};await click('#toReview','ふりかえり');out.end='完走';
  out.log=R().log.map(m=>[m.t,m.text,(m.fbs||[]).map(f=>f.text).join('／')]);
 }catch(e){out.end='途中で止まった';out.err=String(e&&e.stack||e).slice(0,300);out.log=R()&&R().log.map(m=>[m.t,m.text])}
 /* ほかの画面 */
 try{
  if(p.id%4===0){location.hash='#quiz';await tick();await tick();audit('クイズ');const w=p.id%8===0?'__w':'';const b=qa('[data-qs]').find(x=>x.dataset.qs===w)||q('[data-qs]');await click(b,'クイズ');out.quiz=[];
   for(let i=0;i<20&&S0.S.quiz&&S0.S.quiz.i<S0.S.quiz.list.length;i++){const z=S0.S.quiz,x=z.list[z.i];if(x.kind==='w'){const g=ch(.7),t=PH.WRITTEN[x.id][g?(p.hold?1:0):2];await say(t,'クイズ');out.quiz.push({w:x.id,q:x.question,text:t,want:g?2:0,got:z.j.score})}
     else{const g=ch(p.know),B=qa('[data-qa]');await click(B[g?x.answer:Math.floor(rnd()*B.length)],'クイズ')}if(q('#qnext'))await click('#qnext','クイズ');else break}}
  if(p.id%4===1){location.hash='#learn';await tick();await tick();audit('知識');const K=D.knowledge.items[p.id>>2<<0?(p.id>>2)%D.knowledge.items.length:0];S0.S.kcard=K.id;S0.S.kcat=K.category;S0.render();audit('知識カード:');
   for(let i=0;i<(K.check||[]).length;i++){const b=qa(`[data-kc="${i}"]`);if(!b.length){uis('確認問題が出ない',K.id);break}const z=S0.S.kchk;await click(b.find(x=>z.ord[i][+x.dataset.j]===K.check[i].answer),'知識')}if(!(S0.ST.mastered||{})[K.id])uis('全問正解でも習得にならない',K.id)}
  if(p.id%4===2){location.hash='#models';await tick();await tick();audit('機種');const i=q('#mq'),M=D.makers.flatMap(m=>m.models.filter(x=>!x.refOnly)),m=one(M);if(i){const w=ch(.5)?m.name:((m.codes||[])[0]||m.name);i.value=w;i.dispatchEvent(new Event('input',{bubbles:true}));await new Promise(r=>setTimeout(r,30));audit('機種の検索');out.search={w,hit:q('#app').innerText.includes(m.name)}}}
  if(p.id%4===3){location.hash='#home';await tick();await tick();const b=q('#toDrill');if(b){await click(b,'締めの練習');for(let i=0;i<3;i++){const id=R().close.id;let c=0;while(!R().close.end&&c++<3)await say(PH.CLOSE[id][ch(.7)?(p.hold?1:0):2],'締めの練習');if(q('#cNext'))await click('#cNext','締めの練習')}}}
 }catch(e){out.err2=String(e&&e.stack||e).slice(0,300)}
 return out};
