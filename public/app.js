import{stories,twists,sets}from'./content.js';
const app=document.getElementById('app'),$=s=>app.querySelector(s);
const peso=n=>(n<0?'-':'')+'₱'+Math.abs(n).toLocaleString('en-PH');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const START=5000;

// Characters. The mask goes on in the replay.
const looks={
 job:{bg:'#ffd21f',hair:'M22 50Q18 18 50 17T78 50L80 78H68V46Q50 42 38 34 34 44 32 48V78H20Z',shirt:'#e22a1c'},
 shop:{bg:'#ff9d8f',hair:'M25 46Q20 16 50 16T75 46Q68 32 50 32T25 46ZM42 18a9 9 0 1 1 17 0Z',shirt:'#1c3fd0'},
 mule:{bg:'#9fd0ff',hair:'M24 40Q24 18 50 18T76 40H88V46H24Z',shirt:'#14183a'}};
const face=(k,mask)=>{const c=looks[k];return `<svg class="face" viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" fill="${c.bg}"/><path d="M14 100Q16 76 50 76T86 100Z" fill="${c.shirt}"/><path d="M42 64h16v16q-8 7-16 0Z" fill="#a9683f"/><ellipse cx="50" cy="49" rx="23" ry="26" fill="#c98556"/><path d="${c.hair}" fill="#1b1420"/>${mask?'<path d="M24 41Q50 36 76 41V55Q62 60 50 53 38 60 24 55Z" fill="#14183a"/><path d="M33 48q6-5 12 1M55 49q6-6 12-1" stroke="#fff" stroke-width="4" fill="none"/><path d="M39 65q12 7 21-3" stroke="#5b2a18" stroke-width="3" fill="none" stroke-linecap="round"/>':'<circle cx="41" cy="50" r="3" fill="#1b1420"/><circle cx="59" cy="50" r="3" fill="#1b1420"/><path d="M41 62q9 8 18 0" stroke="#5b2a18" stroke-width="3" fill="none" stroke-linecap="round"/>'}</svg>`};

const shuffle=a=>{for(let i=a.length;i--;){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const mark=q=>{const g=x=>q.order.filter((n,i)=>!!sets[q.set][n].m===x&&q.ans[i]===x).length;return{scam:g(true),real:g(false),all:g(true)+g(false)}};

const KEY='modus-v1';
let S={scr:'home',done:{},v:0},busy=false,tick,run=0;
try{S.v=+localStorage.getItem('modus-twist')||0}catch{}
const save=()=>{try{localStorage.setItem('modus-twist',(S.v+1)%2)}catch{}};

const lines=(n,fresh)=>n.say.map(t=>t[0]==='*'?`<div class="m sys${fresh}">${t.slice(1)}</div>`:`<div class="m${fresh}">${t}</div>`).join('');
const phone=x=>`<section class="phone"><div class="glass">${x}</div></section>`;
const kept=()=>Object.values(S.done).reduce((a,d)=>a+d.cash,0);
const count=k=>Object.values(S.done).reduce((a,d)=>a+d.log.filter(l=>l[k]).length,0);

function show(cls,html,focus=true){
 clearInterval(tick);const red=S.scr==='reveal'&&S.depth>0;document.body.classList.toggle('caught',red);document.querySelector('meta[name=theme-color]').content=red?'#e22a1c':'#1c3fd0';
 app.className=cls;app.innerHTML=html;
 if(focus){scrollTo(0,0);app.querySelector('h1,h2')?.focus({preventScroll:true})}
}
/* Installing. It is offered only after the reveal: a game about modus should not
 push an install on someone who has not seen what it is yet. */
let prompt=null;
const standalone=()=>matchMedia('(display-mode:standalone)').matches||navigator.standalone===true;
const ua=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1),inApp=/FBAN|FBAV|FB_IAB|Messenger|Instagram|TikTok|musical_ly/i.test(ua);
const offer=()=>{
 if(!S.ended||standalone())return'';
 if(inApp)return`<p class="get">Para ma-install ang Modus, buksan muna ang page na ito sa ${ios?'Safari':'Chrome'}.</p>`;
 if(prompt)return'<button class="plain" data-do="install">I-install ang Modus</button>';
 return ios?'<p class="get">Para ma-install: pindutin ang Share, tapos Add to Home Screen.</p>':'';
};
const paint=()=>{const e=$('#get');if(e)e.innerHTML=offer()};
addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt=e;paint()});
addEventListener('appinstalled',()=>{prompt=null;paint()});
const views={
home(){
 const n=Object.keys(S.done).length;
 show('two',`<div class="side"><h1 tabindex="-1">Maloloko ka ba?</h1>
 <p>Tatlong mensahe ang dumating. Sagutin mo na parang totoo.</p>
 <p>Play money lang ito at wala kang ita-type. Babala: may isang beses na lolokohin ka ng laro mismo.</p>
 ${!S.pre&&!S.skip?'<button data-do="pre">Simulan</button>':''}${n?`<button data-do="score">${n<3?'Tapusin na at tingnan ang score':'Tingnan ang final score'}</button>`:''}<div id="get">${offer()}</div></div>
 ${phone(`<div class="glass lock"><div class="clock">9:41</div>${Object.entries(stories).map(([k,s])=>`<button class="note${S.done[k]?' done':''}" data-story="${k}">${face(k,S.done[k])}<span><b>${s.who}</b>${S.done[k]?'Tapos na. Ulitin?':s.tease}</span></button>`).join('')}</div>`)}`,!!S.moved);
},
chat(){
 const s=stories[S.k];
 show('two play',`<div class="side"><h1 tabindex="-1">${s.who}</h1><p>${s.sub}. May ${peso(START)} ka sa wallet. Anong isasagot mo?</p></div>
 ${phone(`<div class="bar"><button class="back" data-do="home" aria-label="Bumalik sa mga mensahe"><svg width="12" height="20" viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2 2 10l8 8" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button>${face(S.k)}<div><b>${s.who}</b>${s.sub}</div><span class="cash" id="cash" aria-label="Laman ng wallet"></span></div><div class="chat" id="chat" role="log" aria-live="polite" tabindex="0" aria-label="Chat"></div><div class="opts" id="opts"></div>`)}`);
 for(const l of S.log)$('#chat').insertAdjacentHTML('beforeend',lines(s.nodes[l.n],'')+`<div class="m me">${l.a}</div>`);
 cash();ask();
},
replay(){
 const s=stories[S.k],d=S.done[S.k],bad=d.log.filter(l=>l.bad).length,wrong=d.log.some(l=>l.wrong);
 const h=bad?S.k==='mule'?'Ikaw ang naging tagapasa':(d.cash?'Nakagat mo ang pain':'Naubos ang laman ng wallet'):wrong&&S.k!=='mule'?'Sobra naman ang duda mo':'Hindi ka nadala';
 const p=bad?`${peso(d.cash)} ang natira sa ${peso(START)} mo. Ganito ka nila nadala.`:wrong?'Naiwasan mo ang modus, pero tinanggihan mo rin ang totoo.':`${peso(d.cash)} ang nasa wallet mo. Ito ang mga taktikang ginamit sa iyo.`;
 show('page',`<div class="top">${face(S.k,1)}<div><h1 tabindex="-1">${h}</h1><p>${p}</p></div></div>
 <ol class="replay">${d.log.map(l=>{const n=s.nodes[l.n];return `<li><div class="said">${lines(n,'')}<div class="m me">${l.a}</div></div><div class="why"><b>${n.trick}</b><p>${n.why}</p>${l.bad?'<span class="tag bad">Kumagat ka rito</span>':l.wrong?'<span class="tag bad">Totoo pala ito</span>':''}</div></li>`}).join('')}</ol>
 <div class="acts"><button data-do="home">${Object.keys(S.done).length<3?'Sunod na mensahe':'Bumalik sa phone'}</button><button class="plain" data-story="${S.k}">Ulitin ito</button></div>`);
},
score(){
 const n=Object.keys(S.done).length;
 show('two',`<div class="side"><h1 tabindex="-1">Tapos na ang laro</h1><p>${count('bad')?`${count('bad')} beses kang kumagat sa pain.`:'Hindi ka kumagat kahit isang beses.'} Salamat sa paglalaro.</p></div>
 ${phone(`<div class="glass offer"><p>Naitabi mong pera</p><div class="big">${peso(kept())}</div><dl class="rows">${Object.entries(S.done).map(([k,d])=>`<div><dt>${stories[k].who}</dt><dd>${peso(d.cash)}</dd></div>`).join('')}</dl><button data-do="twist">Tapusin</button></div>`)}`);
},
twist(){
 const st=twists[S.v].steps[S.step];let t=S.left??89;
 const f=()=>{const e=$('#t');if(e)e.textContent=`${Math.floor(t/60)}:${String(t%60).padStart(2,'0')}`};
 show('two',`<div class="side"><h1 tabindex="-1">Tapos na ang laro</h1><p>Naitabi mo ang ${peso(kept())}.</p></div>
 ${phone(`<div class="glass offer">${st.big?`<div class="big">${st.big}</div>`:''}<h2>${st.h}</h2><p>${st.p}</p><p class="t" aria-hidden="true">Natitirang oras <span id="t"></span></p>${st.go.map(g=>`<button data-do="bite">${g}</button>`).join('')}<button class="plain" data-do="decline">Huwag na</button></div>`)}`);
 f();tick=setInterval(()=>{t=t?t-1:89;S.left=t;f()},1000);
},
quiz(){
 const q=S.q,i=q.ans.length,x=sets[q.set][q.order[i]],pre=q.phase==='pre';
 show('two play',`<div class="side"><h1 tabindex="-1">${pre?'Bago ang laro':'Isa pang subok'}</h1><p>Anim na mensahe. Alin ang modus at alin ang totoo? Makikita mo ang mga sagot sa dulo.</p></div>
 ${phone(`<div class="bar flush"><div><b>${x.who}</b></div><span class="cash">${i+1} ng 6</span></div><div class="quiz"><h2 tabindex="-1">Modus o totoo?</h2><p>${x.ctx}</p><div class="m">${x.t}</div></div><div class="opts pair"><button data-ans="1">Modus</button><button data-ans="0">Totoo</button>${pre?'<button class="plain" data-do="skip">Laktawan ito</button>':''}</div>`)}`);
 const h=$('.quiz h2');if(getComputedStyle($('.side')).display==='none')h.focus({preventScroll:true});
},
result(){
 const a=mark(S.pre),b=mark(S.post),d=b.all-a.all,row=(l,n)=>`<div>${l}<i><b class="w${n}"></b></i><span>${n} ng 3</span></div>`;
 const p=b.real<a.real?'Mas marami kang pinagdudahang totoo ngayon. Bago mag-block, tingnan muna kung tugma ang mensahe sa ginawa mo.':b.scam<3?'May modus pang nakalusot. Balikan ang mga paliwanag sa ibaba.':b.real<3?'Nahuli mo ang lahat ng modus, pero may totoong mensahe kang tinanggihan.':'Nahuli mo ang lahat ng modus at nakilala mo ang lahat ng totoo.';
 const list=q=>q.order.map((n,i)=>{const x=sets[q.set][n],ok=!!x.m===q.ans[i];return `<li><div class="said"><b>${x.who}</b><div class="m">${x.t}</div></div><div class="why"><b>${x.m?'Modus ito':'Totoo ito'}</b><p>${x.why}</p>${ok?'':`<span class="tag bad">Sagot mo: ${q.ans[i]?'modus':'totoo'}</span>`}</div></li>`}).join('');
 show('page',`<h1 tabindex="-1">${d>0?'Mas matalas ka na':d<0?'Bumaba ang score mo':'Pareho ang score mo'}</h1><p class="lead">${a.all} ng 6 bago maglaro, ${b.all} ng 6 pagkatapos. ${p}</p>
 <section class="gain"><div><h2>Modus na nahuli</h2>${row('Bago',a.scam)}${row('Pagkatapos',b.scam)}</div><div><h2>Totoong nakilala</h2>${row('Bago',a.real)}${row('Pagkatapos',b.real)}</div></section>
 <p class="fine">Anim na mensahe lang ang bawat subok, kaya gabay lang ito at hindi grado.</p>
 <h2 class="gap">Mga sagot pagkatapos ng laro</h2><ol class="replay">${list(S.post)}</ol>
 <h2 class="gap">Mga sagot bago ang laro</h2><ol class="replay">${list(S.pre)}</ol>
 <div class="acts"><button data-do="copytest">Kopyahin ang resulta ng subok</button><button class="plain" data-do="again">Maglaro ulit</button></div><p id="said" role="status"></p><div id="get">${offer()}</div>`);
},
reveal(){
 const full=S.depth>=3,some=S.depth>0;
 show('page reveal',`<h1 tabindex="-1">${full?'Na-scam ka.':some?'Muntik ka na.':'Hindi ka naloko.'}</h1>
 <p>${full?'You have been scammed. Tapos na ang laro, pero hindi pa tapos ang modus. Walang premyo, at walang kinuha sa iyo. Kung totoo ito, hawak na nila ang account mo.':some?`Umatras ka pagkatapos ng ${S.depth} tap. Sa totoong modus, sapat na minsan ang isang maling link.`:'Ang huling alok ang tunay na pagsubok ng laro, at tinanggihan mo agad.'}</p>
 <h2>Ito ang mga senyales</h2>
 <ol class="replay">${twists[S.v].signs.map(([a,b])=>`<li><div class="why"><b>${a}</b></div><p>${b}</p></li>`).join('')}</ol>
 <h2>Kung mangyari ito sa totoong buhay</h2>
 <ul class="real"><li><b>Tawagan agad ang bank o e-wallet mo.</b> Hilinging i-hold ang transaction at i-lock ang account.</li><li><b>Tumawag sa 1326,</b> ang National Anti-Scam Hotline, o mag-report sa eReport ng eGovPH app.</li><li><b>I-screenshot ang lahat</b> bago mag-block: chat, profile, number at resibo.</li><li><b>Huwag magbayad sa nag-aalok na bawiin ang pera mo.</b> May modus din na ganoon.</li></ul>
 ${S.pre?`<p class="ask">${S.post?'Tapos mo na ang huling subok.':'Tumalas ba ang pandama mo? Anim na bagong mensahe.'}</p>`:''}<div class="acts">${S.pre?`<button data-do="${S.post?'result':'post'}">${S.post?'Tingnan ang resulta':'Subukan'}</button>`:''}<button${S.pre?' class="plain"':''} data-do="copy">Kopyahin ang resulta para sa tropa</button><button class="plain" data-do="again">Maglaro ulit</button></div><p id="said" role="status"></p><div id="get">${offer()}</div>
 <p class="src">Kathang-isip ang lahat ng tao at kuwento rito. Mga batayan: <a href="https://lawphil.net/statutes/repacts/ra2024/ra_12010_2024.html">RA 12010</a> at <a href="https://verafiles.org/articles/almost-scammed">VERA Files tungkol sa 1326 at eReport</a>. <a href="/privacy.html">Privacy</a></p>`);
}};
// Progress stays on this device only, so a closed app opens where the player left off.
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
const go=(scr,x)=>{run++;busy=false;S={...S,scr,moved:1,...x};
 // One history entry, so Android's back button returns to the phone instead of closing the app.
 if(scr!=='home'&&!history.state?.in)history.pushState({in:1},'');
 keep();views[scr]()};

function cash(){const e=$('#cash');e.textContent=peso(S.cash);e.classList.toggle('down',S.cash<START)}
const wait=ms=>new Promise(r=>setTimeout(r,calm?0:ms));
async function ask(){
 const id=run,n=stories[S.k].nodes[S.n],c=$('#chat'),o=$('#opts');busy=true;o.innerHTML='';
 for(const t of n.say){
  if(t[0]!=='*'){c.insertAdjacentHTML('beforeend','<div class="m type" aria-hidden="true"><i></i><i></i><i></i></div>');c.scrollTop=c.scrollHeight;await wait(450+t.length*7);if(id!==run)return;c.querySelector('.type')?.remove()}
  c.insertAdjacentHTML('beforeend',lines({say:[t]},' new'));c.scrollTop=c.scrollHeight;await wait(180);if(id!==run)return}
 o.innerHTML=n.opts.map((x,i)=>`<button data-opt="${i}">${x[0]}</button>`).join('');c.scrollTop=c.scrollHeight;busy=false;
}
function pick(i){
 if(busy)return;const [a,next,e={}]=stories[S.k].nodes[S.n].opts[i];
 S.log.push({n:S.n,a,bad:e.bad,wrong:e.wrong});S.cash=e.zero?0:S.cash+(e.cash||0);
 if(next==='end')return go('replay',{done:{...S.done,[S.k]:{cash:S.cash,log:S.log}}});
 S.n=next;keep();cash();$('#chat').insertAdjacentHTML('beforeend',`<div class="m me new">${a}</div>`);$('#chat').focus({preventScroll:true});ask();
}
const start=phase=>{const pre=phase==='pre',set=pre?(Math.random()<.5?'A':'B'):S.pre.set==='A'?'B':'A';go('quiz',{q:{phase,set,order:shuffle([0,1,2,3,4,5]),ans:[]}})};
function answer(v){const q={...S.q,ans:[...S.q.ans,v]};
 if(q.ans.length<6)return go('quiz',{q});
 q.phase==='pre'?go('home',{pre:q,q:null}):go('result',{post:q,q:null})}
async function put(t,ok){try{await navigator.clipboard.writeText(t);$('#said').textContent=ok}catch{$('#said').textContent=t}}
const acts={
 async install(){if(!prompt)return;const p=prompt;prompt=null;await p.prompt();await p.userChoice;paint()},
 pre:()=>start('pre'),post:()=>start('post'),result:()=>go('result'),skip:()=>go('home',{skip:1,q:null}),
 copytest(){const a=mark(S.pre),b=mark(S.post);
  return put(`Modus test | set ${S.pre.set}-${S.post.set} | bago ${a.all}/6 (modus ${a.scam}/3, totoo ${a.real}/3) | pagkatapos ${b.all}/6 (modus ${b.scam}/3, totoo ${b.real}/3) | kagat sa kuwento ${count('bad')} | twist ${S.depth}/3`,'Nakopya. Walang pangalan o number na kasama.')},
 home:()=>go('home'),score:()=>go('score'),twist:()=>go('twist',{step:0,left:89}),
 bite:()=>S.step<2?go('twist',{step:S.step+1}):(save(),go('reveal',{depth:3,ended:1})),
 decline:()=>{save();go('reveal',{depth:S.step,ended:1})},
 again:()=>go('home',{done:{},v:(S.v+1)%2,depth:0,pre:null,post:null,skip:1}),
 async copy(){
  // The twist stays a secret in the shared text.
  const t=`Naglaro ako ng Modus. ${peso(kept())} ang naitabi ko, at ${count('bad')} beses akong kumagat sa pain. Ikaw, maloloko ka ba?`;
  return put(t,'Nakopya. Hindi binanggit ang twist para masubukan din nila.');
 }};
app.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.ans)answer(d.ans==='1');else if(d.opt)pick(+d.opt);else if(d.story&&!S.pre&&!S.skip)start('pre');else if(d.story)go('chat',{k:d.story,n:stories[d.story].start,cash:START,log:[]});else if(d.do)acts[d.do]()});

const flags=document.getElementById('flags');
const draw=()=>{const w=flags.clientWidth,n=Math.ceil(w/46),y=x=>12+22*Math.sin(Math.PI*((x/w*2)%1));
 flags.setAttribute('viewBox',`0 0 ${w} 64`);
 flags.innerHTML=Array.from({length:n},(_,i)=>{const x=i*46+5;return `<path d="M${x} ${y(x)}L${x+36} ${y(x+36)}L${x+18} ${y(x+18)+28}Z" fill="${['#ffd21f','#fff','#e22a1c','#8fb4ff'][i%4]}"/>`}).join('')};
const seen=new ResizeObserver(draw);seen.observe(flags);


addEventListener('popstate',()=>{if(S.scr!=='home')go('home',{q:null})});
// Ignore saved progress that no longer fits the content, such as a story that was rewritten.
const fits=o=>o&&views[o.scr]&&(o.scr!=='chat'||stories[o.k]?.nodes[o.n]);
try{const old=JSON.parse(localStorage.getItem(KEY));if(fits(old))S=old}catch{}
try{views[S.scr]()}catch{S={scr:'home',done:{},v:0};views.home()}
// Offline copy. By now every file this page needs is loaded, so a new version can take over
// in the background and simply appears the next time the app is opened. No reload mid-story.
if('serviceWorker'in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{});
