/* ===== 声で練習（KM1 版・設定でオン） / voice practice, opt-in =====
   マイク（ブラウザーの聞き取り）で話し、対話モードではお客様の返事も声で出す。採点と返事のしくみは文字のときと同じ。
   iPhone・iPad では、聞き取りが始まっても音が届かない不具合がある（WebKit 321436）。そのときはキーボードのマイクで続けられる。
   Speech in, speech out on top of the same matcher; falls back to keyboard dictation where the browser's recogniser is broken. */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition,SY=window.speechSynthesis;
const IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const vOn=()=>['mic','talk'].includes(SET.voice),vTalk=()=>SET.voice==='talk',vAuto=()=>SET.vsend!=='check';
// armed：一度マイクを押したあとは、お客様が話し終わると自動で聞き始める / after the first tap, turns alternate by themselves
const V={st:'idle',msg:'',alt:false,kb:false,rec:null,txt:'',drop:false,again:false,armed:false,job:0,tm:0,slow:0};
const vKb=()=>SET.vin==='kb'||V.kb||!SR;
const VT={idle:()=>vKb()?'欄を押して、キーボードのマイクで話してください':'マイクを押して、話してください',kb:()=>`キーボードのマイクで話してください${vAuto()?'。話し終わると送ります':''}`,
 hear:()=>`聞いています${vAuto()?'。話し終わると送ります':''}`,say:()=>'お客様が話しています',check:()=>'よければ「話す」を押してください',err:()=>V.msg};
const vLab=()=>V.st==='hear'?'聞き取りをおわる':V.st==='say'?'お客様の話をとばして、話し始める':'マイクで話す';
const vMic=()=>vOn()?`<button type="button" class="vxm${V.st==='hear'?' on':''}" id="vxMic" aria-label="${vLab()}">${ic('mic',V.st==='hear')}</button>`:'';
const vStat=()=>vOn()?`<div class="vxs" id="vxS"><span role="status">${esc(VT[V.st]())}</span>${V.alt?'<button type="button" class="klink" id="vxKb">キーボードのマイクを使う</button>':''}</div>`:'';
const vChip=()=>`<button type="button" class="act${vTalk()?' sel':''}" id="vxTog" aria-pressed="${vTalk()}">${ic('mic',vTalk())}声で対話</button>`;
function vPaint(){const s=$('#vxS'),m=$('#vxMic');if(s){const x=s.querySelector('[role=status]'),t=VT[V.st]();if(x.textContent!==t)x.textContent=t;const k=s.querySelector('#vxKb');if(!!k!==V.alt){if(k)k.remove();else s.insertAdjacentHTML('beforeend','<button type="button" class="klink" id="vxKb">キーボードのマイクを使う</button>')}}
 if(m){m.classList.toggle('on',V.st==='hear');m.setAttribute('aria-label',vLab());m.innerHTML=ic('mic',V.st==='hear')}}
function vSet(st,msg='',alt=false){V.st=st;V.msg=msg;V.alt=alt&&!vKb();vPaint()}

/* ---------- お客様の声 / the customer's voice ---------- */
const VF=/Nanami|Kyoko|O-?ren|Haruka|Ayumi|Sayaka|Mayu|Shiori|Aoi|Google/i,VMN=/Keita|Otoya|Hattori|Ichiro|Daichi|Naoki/i,VGOOD=/Natural|Neural|Premium|Enhanced|拡張|プレミアム/i;
// 話す人の性別・年代は、場面の「見た目」から決める / gender and age come from the scene's visible description
function vWho(sp){const sc=R&&R.sc;if(!sc)return{f:true,age:40};const look=sc.approach.look,g=(look.match(/女性|女の子|男性|男の子/)||[])[0]||(sc.persona.people[0].profile.match(/女性|母親|男性/)||['男性'])[0];
 const f=/お母|奥さま|妻/.test(sp||'')?true:/お父|ご主人|夫/.test(sp||'')?false:/女|母/.test(g),age=/お母|お父/.test(sp||'')?45:+(look.match(/(\d+)\s*代/)||[0,/高校生/.test(look)?16:40])[1];return{f,age}}
const vJa=()=>SY?SY.getVoices().filter(v=>/^ja/i.test(v.lang)):[];
function vPick(f){const J=vJa(),L=J.filter(v=>(f?VF:VMN).test(v.name)),s=v=>(VGOOD.test(v.name)?2:0)+(v.localService?1:0);return{v:(L.length?L:J).slice().sort((a,b)=>s(b)-s(a))[0]||null,own:!!L.length}}
// 読み上げに向く形にする：しぐさ・記号を外し、単位を読める言葉に / make a written line speakable
const vRead=t=>t.replace(/（[^）]*）/g,'').replace(/[「」『』]/g,'').replace(/(\d)\s+(?=\S)/g,'$1').replace(/(\d)\s*[〜~]\s*(?=\d)/g,'$1から').replace(/GB/g,'ギガ').replace(/TB/g,'テラ').replace(/(\d)kg/g,'$1キロ').replace(/(\d)mm/g,'$1ミリ').replace(/(\d)Hz/g,'$1ヘルツ').replace(/[…‥]+/g,'、').replace(/^[、\s]+/,'').replace(/、+(?=[。？！?!])/g,'').trim();
const vWait=(ms,j)=>new Promise(r=>setTimeout(()=>r(V.job===j),ms));
function vSpeak(t,sp,j){return new Promise(done=>{const x=vRead(t);if(!SY||!x)return done();const w=vWho(sp),p=vPick(w.f),u=new SpeechSynthesisUtterance(x),hu=R?.sc?.persona.mood.id==='hurried';
 u.lang='ja-JP';if(p.v)u.voice=p.v;u.rate=(w.age>=70?.9:w.age>=60?.95:1)*(hu?1.12:1);u.pitch=Math.max(.5,(w.age<20?1.12:w.age>=60?.92:1)*(w.f||p.own?1:.7));
 let end=false;const fin=()=>{if(!end){end=true;clearTimeout(z);done()}},z=setTimeout(fin,x.length*280+4000);u.onend=u.onerror=fin;V.u=u;SY.speak(u)})}
async function vSay(L){const j=++V.job;vCut();SY?.cancel();if(L.some(x=>!x.act))vSet('say');
 // 聞き取りが閉じてから話す（音の取り合いを避ける） / wait for the recogniser to close before speaking
 for(let i=0;V.rec&&i<30;i++)if(!await vWait(100,j))return;
 for(const x of L){if(x.act){if(!await vWait(500,j))return;continue}await vSpeak(x.text,x.who,j);if(V.job!==j)return}
 vSet('idle');if($('#in')&&V.armed)vHear()}
function vHush(){V.job++;if(SY&&(SY.speaking||SY.pending))SY.cancel()}

/* ---------- 聞き取り / listening ---------- */
const vJoin=t=>t.replace(/([^\x00-\x7f])\s+(?=[^\x00-\x7f])/g,'$1').trim();
function vCut(){clearTimeout(V.tm);clearTimeout(V.slow);const r=V.rec;if(!r)return;V.drop=true;V.again=false;
 // iOS は自分で終わるのを少し待つ。途中で切ると、次から音が届かなくなることがある / let iOS sessions end on their own first
 setTimeout(()=>{if(V.rec===r)try{r.stop()}catch(e){}},IOS?1200:0);setTimeout(()=>{if(V.rec===r){try{r.abort()}catch(e){}V.rec=null}},IOS?2600:900)}
function vHear(){const f=$('#in');if(!f)return;vHush();V.armed=true;
 if(vKb()){vSet('kb');f.focus({preventScroll:true});return}
 if(V.rec){V.again=true;vSet('hear');return}
 const r=new SR();Object.assign(r,{lang:'ja-JP',interimResults:true,maxAlternatives:1,continuous:!TOUCH});V.rec=r;V.txt='';V.drop=false;V.again=false;
 r.onresult=e=>{if(V.rec!==r||V.drop)return;V.txt=vJoin([...e.results].map(x=>x[0].transcript).join(''));const i=$('#in');if(i){i.value=V.txt;grow(i)}clearTimeout(V.slow);if(V.alt){V.alt=false;vPaint()}
  clearTimeout(V.tm);V.tm=setTimeout(vDone,TOUCH?2000:1700)};
 r.onerror=e=>{if(V.rec!==r||V.drop||V.txt)return;const m={'not-allowed':'マイクが許可されていません。ブラウザーの設定で、このページのマイクを許可してください。','service-not-allowed':'この端末では聞き取りが使えません。iPhone・iPad は、設定の「音声入力」をオンにしてください。','audio-capture':'マイクが見つかりません。つながっているか確かめてください。',network:'聞き取りの通信ができませんでした。つながる所で、もう一度押してください。'}[e.error];
  V.err=m||''};
 r.onend=()=>{if(V.rec!==r)return;V.rec=null;clearTimeout(V.slow);const m=V.err;V.err='';if(V.again)return vHear();if(V.drop)return;if(V.txt)return vDone();vSet('err',m||'聞き取れませんでした。マイクを押して、もう一度話してください',true)};
 V.err='';try{r.start()}catch(e){V.rec=null;return vSet('err','聞き取りを始められませんでした。もう一度押してください',true)}
 vSet('hear');clearTimeout(V.slow);V.slow=setTimeout(()=>{if(V.rec===r&&!V.txt&&!V.drop){V.alt=true;vPaint()}},7000)}
// 指やマウスで押している最中に画面を描き直すと、その押した操作が消える。離すまで待つ / never re-render under a pressed finger
let vPress=0;for(const [n,v] of[['pointerdown',1],['pointerup',0],['pointercancel',0]])document.addEventListener(n,()=>{v?vPress=Date.now():setTimeout(()=>{vPress=0},60)},true);
function vDone(){clearTimeout(V.tm);if(vPress&&Date.now()-vPress<3000){V.tm=setTimeout(vDone,120);return}const t=V.txt,f=$('#in');vCut();if(!f)return vSet('idle');if(!t)return vSet('idle');f.value=t;grow(f);
 if(vAuto()){vSet('idle');$('#f').requestSubmit()}else vSet('check')}
function vQuiet(){vHush();vCut();V.st='idle';V.alt=false}

/* ---------- 画面とつなぐ / hooked to render ---------- */
// いま画面にあるお客様の言葉。読んだものは R.vs に残し、取り消したら忘れる / customer lines on screen, spoken once each
function vLines(){if(!R||S.view!=='play')return[];const st=R.stage,c=R.close;
 if(st==='approach'||st==='hear')return R.log.map((m,i)=>({...m,i})).filter(m=>m.t==='cu').map(m=>({k:m.i+m.text,text:m.text,who:m.who,act:m.kind==='act'}));
 if(st==='explain')return R.pending?[{k:'ex'+R.pending.id,text:R.pending.line,who:R.pending.speaker}]:[];
 if(st==='concern')return[{k:'con',text:R.sc.concern.line,who:R.sc.concern.speaker}];
 if(st==='close'&&c){const L=[c.line];if(c.tries.length>1||(c.tries.length&&!c.end))L.push(c.again);if(c.end)L.push(cPlain(c)?cPat(c.id).plain:cPat(c.id).react[c.j.score]);return L.map((t,i)=>({k:'cl'+i+t,text:t,who:c.who}))}
 return[]}
const vMark=()=>{if(R)R.vs=new Set(vLines().map(x=>x.k))};
let vKey='';
function vAfter(){const key=S.view==='play'&&R?'play'+R.stage:S.view==='quiz'?'quiz'+(S.quiz?S.quiz.i+':'+(S.quiz.ans!=null):''):S.view;
 if(!vOn()){if(V.rec||V.st!=='idle')vQuiet();vKey=key;return}
 if(key!==vKey){if(V.st!=='idle'||V.rec)vQuiet();vKey=key}
 if(vTalk()&&S.view==='play'&&R){const L=vLines(),now=new Set(L.map(x=>x.k)),had=R.vs||new Set,fresh=L.filter(x=>!had.has(x.k));R.vs=now;if(fresh.length){vSay(fresh);return}}
 vPaint()}
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;
 if(t.id==='vxMic'){if(V.st==='hear'){V.txt?vDone():(vCut(),vSet('idle'))}else{const i=$('#in');if(i&&V.st!=='kb')i.value='';vHear()}}
 else if(t.id==='vxKb'){V.kb=true;vCut();vHear();toast('キーボードのマイクに切り替えました。設定で戻せます。')}
 else if(t.id==='vxTog'){const on=!vTalk();setSave('voice',on?'talk':'off');if(!on)vQuiet();else{vMark();if(SY)SY.speak(Object.assign(new SpeechSynthesisUtterance('　'),{volume:0}))}S.keepDraft=true;render();if(on)vHear();else toast('声の対話をオフにしました。')}
 else if(t.id==='vxTry'){vHush();const j=V.job;vSpeak('こんにちは。声は聞こえていますか？','お母さま',j);if(!SY)toast('この端末では、声を出せません。');else if(SY.getVoices().length&&!vJa().length)toast('この端末に、日本語の声が入っていません。')}
 else if(t.dataset.set==='vin')V.kb=false});
// キーボードのマイク：文字が止まったら送る / keyboard dictation: send when the text settles
document.addEventListener('input',e=>{if(e.target.id!=='in'||V.st!=='kb')return;clearTimeout(V.tm);if(vAuto())V.tm=setTimeout(function go2(){if(vPress&&Date.now()-vPress<3000){V.tm=setTimeout(go2,120);return}const f=$('#in');if(V.st==='kb'&&f&&f.value.trim().length>1){vSet('idle');$('#f').requestSubmit()}},2200)});
document.addEventListener('focusin',e=>{if(e.target.id==='in'&&vOn()&&vKb()&&V.st==='idle')vSet('kb')});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&vOn()){vQuiet();vPaint()}});
SY?.getVoices();
const vSettings=()=>`<div class="lbl"><span>声で練習</span></div>
 ${srow('声の使い方','「声で対話」では、お客様の返事も声で出ます。練習の画面のボタンでも切り替えられます。',sseg('voice','声の使い方',SET.voice||'off',[['off','使わない'],['mic','マイクで入力'],['talk','声で対話']]))}
 ${vOn()?srow('話し終わったら','聞きまちがいが多いときは、「確かめてから」にします。',sseg('vsend','話し終わったら',SET.vsend||'auto',[['auto','すぐ送る'],['check','確かめてから']]))+
 srow('聞き取り',SR?'アプリのマイクで文字が出ないときは、「キーボードのマイク」にします。':'このブラウザーではアプリのマイクが使えないため、キーボードのマイクで話します。',SR?sseg('vin','聞き取り',vKb()?'kb':'app',[['app','アプリのマイク'],['kb','キーボードのマイク']]):'')+
 srow('お客様の声','声の種類は、端末に入っているものを使います。','<button type="button" class="km1-btn" id="vxTry">声を試す</button>'):''}
 <p class="note" style="margin:8px 0 0">話した声は、文字にするためにブラウザーの会社（Apple・Google など）へ送られることがあります。このアプリに録音は残りません。練習だけに使い、本物のお客様との会話には使わないでください。</p>`;
