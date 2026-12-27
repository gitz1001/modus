import{stories,twists,sets}from'./content.js';
const app=document.getElementById('app'),$=s=>app.querySelector(s);
const peso=n=>(n<0?'-':'')+'₱'+Math.abs(n).toLocaleString('en-PH');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const START=5000;

// Characters. The mask goes on in the replay.
const looks={
 job:{bg:'#ffd21f',hair:'M22 50Q18 18 50 17T78 50L80 78H68V46Q50 42 38 34 34 44 32 48V78H20Z',shirt:'#e22a1c'},
 shop:{bg:'#ff9d8f',hair:'M25 46Q20 16 50 16T75 46Q68 32 50 32T25 46ZM42 18a9 9 0 1 1 17 0Z',shirt:'#1c3fd0'},
 scatter:{bg:'#ffb84d',hair:'M26 42Q22 14 52 16T76 42Q74 30 60 30L40 36Q30 34 26 42ZM30 44h16v10q-8 5-16 0ZM54 44h16v10q-8 5-16 0ZM46 46h8v3h-8Z',shirt:'#0f7d63'},
 cashout:{bg:'#b9e0c8',hair:'M27 40Q28 20 50 19T73 40Q50 28 27 40ZM36 68q14 12 28 0 0 10-14 10T36 68Z',shirt:'#f4f4f4'},
 mule:{bg:'#9fd0ff',hair:'M24 40Q24 18 50 18T76 40H88V46H24Z',shirt:'#14183a'}};
// Apps have an icon instead of a face. The scammer's mask still goes on in the replay.
const icons={
 parcel:'<rect width="100" height="100" fill="#e22a1c"/><path d="M22 38 50 24l28 14v32L50 84 22 70Z" fill="#e8b26b"/><path d="M22 38l28 14 28-14M50 52v32" fill="none" stroke="#8a5a24" stroke-width="4"/><path d="M36 31l28 14v10l-8-4V49L28 35Z" fill="#fff"/>',
 wallet:'<rect width="100" height="100" fill="#0f7d63"/><rect x="20" y="32" width="60" height="42" rx="8" fill="#fff"/><path d="M26 32l38-12 6 12Z" fill="#bfe8dc"/><rect x="58" y="46" width="26" height="16" rx="8" fill="#ffd21f"/><circle cx="67" cy="54" r="3.5" fill="#14183a"/>',
 call:'<rect width="100" height="100" fill="#4b5578"/><path d="M34 24l10 0 5 15-7 6q4 9 13 13l6-7 15 5v10q-1 9-10 9Q28 72 25 34q0-9 9-10Z" fill="#fff"/>'};
const band='<path d="M6 40Q50 32 94 40V60Q70 68 50 56 30 68 6 60Z" fill="#14183a"/><path d="M20 51q9-9 19 1M61 52q10-10 19-1" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>';
const face=(k,mask)=>{const c=looks[k];if(!c)return`<svg class="face" viewBox="0 0 100 100" aria-hidden="true">${icons[k]}${mask?band:''}</svg>`;return `<svg class="face" viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" fill="${c.bg}"/><path d="M14 100Q16 76 50 76T86 100Z" fill="${c.shirt}"/><path d="M42 64h16v16q-8 7-16 0Z" fill="#a9683f"/><ellipse cx="50" cy="49" rx="23" ry="26" fill="#c98556"/><path d="${c.hair}" fill="#1b1420"/>${mask?'<path d="M24 41Q50 36 76 41V55Q62 60 50 53 38 60 24 55Z" fill="#14183a"/><path d="M33 48q6-5 12 1M55 49q6-6 12-1" stroke="#fff" stroke-width="4" fill="none"/><path d="M39 65q12 7 21-3" stroke="#5b2a18" stroke-width="3" fill="none" stroke-linecap="round"/>':'<circle cx="41" cy="50" r="3" fill="#1b1420"/><circle cx="59" cy="50" r="3" fill="#1b1420"/><path d="M41 62q9 8 18 0" stroke="#5b2a18" stroke-width="3" fill="none" stroke-linecap="round"/>'}</svg>`};

const shuffle=a=>{for(let i=a.length;i--;){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const mark=q=>{const g=x=>q.order.filter((n,i)=>!!sets[q.set][n].m===x&&q.ans[i]===x).length;return{scam:g(true),real:g(false),all:g(true)+g(false)}};

const KEY='modus-v1';
let S={scr:'home',done:{},v:0},busy=false,tick,run=0;
try{S.v=+localStorage.getItem('modus-twist')||0}catch{}
const save=()=>{try{localStorage.setItem('modus-twist',(S.v+1)%2)}catch{}};

const link=(t,live)=>t.replace(/\[\[(.+?)\]\]/,live?'<button class="link" data-opt="0">$1</button>':'<u>$1</u>');
const lines=(n,fresh,live)=>n.say.map(t=>t[0]==='*'?`<div class="m sys${fresh}">${t.slice(1)}</div>`:`<div class="m${fresh}">${link(t,live)}</div>`).join('');
const mine=(l,fresh='')=>`<div class="m ${l.act?'sys':'me'}${fresh}">${l.a}</div>`;
const back=`<button class="back" data-do="leave" aria-label="Bumalik"><svg width="12" height="20" viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2 2 10l8 8" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`;
const events=Object.keys(stories).filter(k=>stories[k].during),all=Object.keys(stories).filter(k=>!stories[k].during);
// A player can leave out the gambling story.
let chats=all;const list=()=>{chats=all.filter(k=>!(S.out||[]).includes(k))};
const got=()=>S.got||[];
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
 list();
 const n=Object.keys(S.done).length;
 show('two',`<div class="side"><h1 tabindex="-1">Maloloko ka ba?</h1>
 <p>May mga mensaheng dumating, at baka may sumingit pa habang naglalaro ka. Sagutin mo na parang totoo.</p>
 <p>Play money lang ito at wala kang ita-type. Babala: may isang beses na lolokohin ka ng laro mismo.</p>
 ${!S.pre&&!S.skip?'<button data-do="pre">Simulan</button>':''}${n?`<button data-do="score">${n<chats.length+events.length?'Tapusin na at tingnan ang score':'Tingnan ang final score'}</button>`:''}<a class="guide" href="/gabay.html">Gabay sa mga modus</a><div id="get">${offer()}</div></div>
 ${phone(`<div class="glass lock"><div class="clock">9:41</div>${[...got()].reverse().concat(chats).map(k=>[k,stories[k]]).map(([k,s])=>`<button class="note${S.done[k]?' done':''}" data-story="${k}">${face(k,S.done[k])}<span><b>${s.who}</b>${S.done[k]?'Tapos na. Ulitin?':s.tease}</span></button>`).join('')}</div>`)}`,!!S.moved);
},
chat(){
 const s=stories[S.k],n=s.nodes[S.n];
 if(n.view==='web')return web(n);
 if(n.view==='slot')return slot(n);
 const call=n.view==='call';
 if(n.ring){show('two play',`<div class="side"><h1 tabindex="-1">${s.who}</h1><p>May tumatawag. Sasagutin mo ba?</p></div>
 ${phone(`<div class="glass ring">${face(S.k)}<h2>${s.who}</h2><p>${s.sub}</p><div><button class="no" data-opt="1">Tanggihan</button><button class="yes" data-opt="0">Sagutin</button></div></div>`)}`);return}
 show('two play',`<div class="side"><h1 tabindex="-1">${n.mine?'Bangko Mayumi':s.who}</h1><p>${s.sub}. May ${peso(START)} ka sa simula. Anong gagawin mo?</p></div>
 ${phone(`<div class="bar${call?' incall':''}">${back}${face(S.k)}<div><b>${n.mine?'Bangko Mayumi':s.who}</b>${n.mine?'Number sa likod ng card mo':call?'Nasa tawag':s.sub}</div><span class="cash" id="cash" aria-label="Laman ng wallet"></span></div><div class="chat${call?' incall':''}" id="chat" role="log" aria-live="polite" tabindex="0" aria-label="${call?'Sinasabi sa tawag':'Usapan'}"></div><div class="opts" id="opts"></div>`)}`);
 // Pages and calls already left behind are shown as one line, not replayed in the chat.
 if(!call)for(const l of S.log){const o=s.nodes[l.n];$('#chat').insertAdjacentHTML('beforeend',(o.view?'':lines(o,''))+mine(o.view?{...l,act:1}:l))}
 cash();ask();
},
replay(){
 list();
 const more=chats.some(k=>!S.done[k])||got().some(k=>!S.done[k]);
 const s=stories[S.k],d=S.done[S.k],bad=d.log.filter(l=>l.bad).length,wrong=d.log.some(l=>l.wrong);
 const h=bad?S.k==='mule'?'Ikaw ang naging tagapasa':(d.cash?'Nakagat mo ang pain':'Naubos ang laman ng wallet'):wrong&&S.k!=='mule'?'Sobra naman ang duda mo':'Hindi ka nadala';
 const p=bad?`${peso(d.cash)} ang natira sa ${peso(START)} mo. Ganito ka nila nadala.`:wrong?'Naiwasan mo ang modus, pero tinanggihan mo rin ang totoo.':`${peso(d.cash)} ang nasa wallet mo. Ito ang mga taktikang ginamit sa iyo.`;
 show('page',`<div class="top">${face(S.k,1)}<div><h1 tabindex="-1">${h}</h1><p>${p}</p></div></div>
 <ol class="replay">${d.log.map(l=>{const n=s.nodes[l.n];return `<li><div class="said">${lines(n,'')}${n.view==='slot'?chart(n,l.g):''}${mine(l)}</div><div class="why"><b>${n.trick}</b><p>${n.why}</p>${l.peek?'<span class="tag">Tiningnan mo ang address</span> ':''}${l.bad?'<span class="tag bad">Kumagat ka rito</span>':l.wrong?'<span class="tag bad">Totoo pala ito</span>':''}</div></li>`}).join('')}</ol>
 <h2 class="gap">Sa totoong buhay</h2><ul class="real">${s.life.map(x=>`<li>${x}</li>`).join('')}</ul><p class="fine"><a href="/gabay.html#${s.guide}">Basahin pa ang modus na ito</a></p>
 <div class="acts">${S.back?`<button data-do="resume">Bumalik kay ${stories[S.back.k].who}</button>`:`<button data-do="home">${more?'Sunod na mensahe':'Bumalik sa phone'}</button>`}<button class="plain" data-story="${S.k}">Ulitin ito</button></div>`);
},
warn(){
 show('two',`<div class="side"><h1 tabindex="-1">May sugal sa susunod na kuwento</h1><p>Ipinapakita nito kung paano ka hinahawakan ng scatter, gamit ang kunwaring laro at play money. Kung pinaglalabanan mo ang pagsusugal, okay lang na laktawan ito.</p><p>Bukas 24 oras ang National Problem Gambling Helpline: <b>(02) 8248-9568</b></p><div class="acts"><button data-do="outstory">Laktawan ang kuwento</button><button class="plain" data-do="okay">Ituloy</button></div></div>`);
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
 <p class="src">Kathang-isip ang lahat ng tao at kuwento rito. Mga batayan: <a href="https://lawphil.net/statutes/repacts/ra2024/ra_12010_2024.html">RA 12010</a> at mga pinagkunan sa <a href="/gabay.html">Gabay sa mga modus</a>. <a href="/privacy.html">Privacy</a></p>`);
}};
// Progress stays on this device only, so a closed app opens where the player left off.
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
const go=(scr,x)=>{run++;busy=false;S={...S,scr,moved:1,...x};
 // One history entry, so Android's back button returns to the phone instead of closing the app.
 if(scr!=='home'&&!history.state?.in)history.pushState({in:1},'');
 keep();views[scr]()};

// A page in the pretend browser. Tapping the address opens it up, as on a real phone.
function web(n){
 const [pre,own,path]=n.url;
 show('two play',`<div class="side"><h1 tabindex="-1">Bumukas ang isang website</h1><p>Pindutin ang address para makita nang buo.</p></div>
 ${phone(`<div class="url"><button data-opt="1" aria-label="Isara ang page"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 2l12 12M14 2 2 14" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg></button><button class="addr" data-do="peek" aria-expanded="false" aria-controls="peek"><svg width="12" height="15" viewBox="0 0 12 15" aria-hidden="true"><rect y="6" width="12" height="9" rx="2" fill="currentColor"/><path d="M3 7V4a3 3 0 0 1 6 0v3" fill="none" stroke="currentColor" stroke-width="2"/></svg><span>${pre+own+path}</span></button></div>
 <div class="peek" id="peek" hidden><p>${pre}<b>${own}</b>${path}</p><p>Ang naka-highlight ang tunay na may-ari ng page.</p></div>
 <div class="site ${S.k}"><header>${n.brand}</header><h2 tabindex="-1">${n.h}</h2><p>${n.p}</p><dl>${n.rows.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl><button data-opt="0">${n.opts[0][0]}</button></div>`)}`);
}
/* The pretend slot game. Every result comes from the script in content.js. */
const sym={
 S:'<circle cx="50" cy="50" r="22" fill="#ffd21f"/><path d="M50 8v14M50 78v14M8 50h14M78 50h14M20 20l10 10M70 70l10 10M80 20 70 30M30 70 20 80" stroke="#ffd21f" stroke-width="8" stroke-linecap="round"/><circle cx="50" cy="50" r="13" fill="#e22a1c"/>',
 M:'<path d="M30 34Q52 14 72 36T62 82Q36 92 26 66 22 46 30 34Z" fill="#ff9d1f"/><path d="M36 42q8-10 18-8" stroke="#ffd98a" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M50 26q4-16 24-14-4 16-24 14Z" fill="#0f7d63"/>',
 D:'<path d="M10 34h72l8 22v18H10Z" fill="#e22a1c"/><path d="M18 40h14v14H18ZM38 40h14v14H38ZM58 40h18l5 14H58Z" fill="#cfe4ff"/><path d="M10 60h80" stroke="#ffd21f" stroke-width="5"/><circle cx="28" cy="76" r="9" fill="#14183a"/><circle cx="72" cy="76" r="9" fill="#14183a"/>',
 F:'<g fill="#fff"><ellipse cx="50" cy="27" rx="12" ry="19"/><ellipse cx="50" cy="73" rx="12" ry="19"/><ellipse cx="27" cy="50" rx="19" ry="12"/><ellipse cx="73" cy="50" rx="19" ry="12"/></g><circle cx="50" cy="50" r="10" fill="#ffd21f"/>',
 B:'<circle cx="50" cy="50" r="34" fill="#c9ced9"/><circle cx="50" cy="50" r="25" fill="#e8b26b"/><path d="M43 66V35h10q11 0 11 9t-11 9H43M37 41h29M37 48h29" stroke="#7a4a16" stroke-width="5" fill="none"/>'};
const cell=x=>`<svg viewBox="0 0 100 100" aria-hidden="true">${sym[x]}</svg>`;
const near=x=>'SMDFB'['SMDFB'.indexOf(x)+1]||'M';
const reels=m=>[...m].map((x,i)=>`<div>${cell(near(near(x)))}${cell(x)}${cell(near(m[(i+1)%3]))}</div>`).join('');
// Balance after each of the first g spins.
const run3=(n,g)=>{const b=[n.bal];for(let i=0;i<g;i++){const at=b[i];b.push(at-Math.min(n.bet,at)+n.spins[i][1])}return b};
const chart=(n,g=0)=>{const b=run3(n,g),top=Math.max(...b,1),w=100/b.length;return g?`<figure><svg viewBox="0 0 100 40" preserveAspectRatio="none" role="img" aria-label="Balance mula ${peso(b[0])} hanggang ${peso(b[g])}">${b.map((v,i)=>`<rect x="${i*w+.6}" y="${40-Math.max(v/top*40,.6)}" width="${w-1.2}" height="${Math.max(v/top*40,.6)}" fill="${i&&v<b[i-1]?'#e22a1c':'#1c3fd0'}"/>`).join('')}</svg><figcaption>${peso(b[0])} papuntang ${peso(b[g])} sa ${g} ikot</figcaption></figure>`:''};
function slot(n){
 const g=S.g||0,b=run3(n,g),bal=b[g],last=g?n.spins[g-1]:null,over=g>=n.spins.length;
 const won=last?.[1],msg=!last?'Tatlong araw, x10 ang panalo':last[0]==='SSS'?`x10! Ang ${peso(won/10)}, naging ${peso(won)}`:won?`PANALO! ${peso(won)}`:(last[0].match(/S/g)||[]).length===2?'Muntik na!':'Subukan ulit';
 const quit=n.opts.length-1;
 show('two play',`<div class="side"><h1 tabindex="-1">Sinag Scatter</h1><p>Kunwaring laro ito. ${peso(S.cash)} pa ang laman ng wallet mo.</p></div>
 ${phone(`<div class="glass slot${won?' won':''}"><header><h2 tabindex="-1">Sinag Scatter</h2><span>Wallet ${peso(S.cash)}</span></header><div class="reels" id="reels">${reels(last?last[0]:'MSD')}</div><p class="msg" id="msg" role="status">${msg}</p><dl><div><dt>Balance</dt><dd>${peso(bal)}</dd></div><div><dt>Taya</dt><dd>${peso(Math.min(n.bet,bal)||n.bet)}</dd></div></dl>
 <div class="go">${over?n.opts.map((o,i)=>`<button${i?' class="dim"':''} data-opt="${i}">${o[0]}</button>`).join(''):`<button data-do="spin">Paikutin</button><button class="plain" data-opt="${quit}">${n.opts[quit][0]}</button>`}</div></div>`)}`,!g);
 if(g)app.querySelector('.go button').focus({preventScroll:true});
}
async function spin(){
 if(busy)return;const id=run,n=stories[S.k].nodes[S.n],box=$('#reels');busy=true;
 $('.slot').classList.remove('won');$('#msg').textContent='';
 if(!calm)for(let i=0;i<9;i++){box.innerHTML=reels([0,1,2].map(()=>'MDFB'[Math.random()*4|0]).join(''));await wait(70);if(id!==run)return}
 busy=false;S.g=(S.g||0)+1;keep();slot(n);
}
/* An event drops in while the player is busy with someone else. It stays until they act on it,
 and if they ignore it, it waits on the phone screen like any other notification. */
async function interrupt(id){
 const k=events.find(e=>stories[e].during===S.k);
 if(!k||S.back||S.done[k]||got().includes(k)||!S.log.length)return;
 await wait(1100);if(id!==run)return;
 S.got=[...got(),k];keep();
 const s=stories[k],ring=s.nodes[s.start].ring;
 $('.glass').insertAdjacentHTML('beforeend',`<div class="drop${ring?' ringing':''}" role="alert">${face(k)}<div><b>${s.who}</b><p>${ring?'Tumatawag, '+s.sub:s.tease}</p></div><div class="do">${ring?`<button class="no" data-do="shut">Tanggihan</button><button class="yes" data-event="${k}">Sagutin</button>`:`<button class="plain" data-do="shut">Isara</button><button data-event="${k}">Buksan</button>`}</div></div>`);
 if(!calm)try{navigator.vibrate?.(ring?[300,150,300]:120)}catch{}
}
const begin=(k,x={})=>{const s=stories[k];go('chat',{k,n:s.start,cash:START,log:[],peek:0,g:0,...x})};
const enter=(k,x)=>stories[k].warn&&!S.okay?go('warn',{k}):begin(k,x);
function openEvent(k){
 const from={k:S.k,n:S.n,cash:S.cash,log:S.log},ring=stories[k].nodes[stories[k].start].ring;
 // Answering from the banner skips the ringing screen.
 begin(k,ring?{back:from,n:'b',log:[{n:'a',a:stories[k].nodes.a.opts[0][0],act:1}]}:{back:from});
}
function cash(){const e=$('#cash');if(!e)return;e.textContent=peso(S.cash);e.classList.toggle('down',S.cash<START)}
const wait=ms=>new Promise(r=>setTimeout(r,calm?0:ms));
const icon='<svg class="face" viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" fill="#6b2fa0"/><path d="M18 44 50 22l32 22ZM26 50h10v22H26ZM45 50h10v22H45ZM64 50h10v22H64ZM18 76h64v7H18Z" fill="#fff"/></svg>';
async function ask(){
 const id=run,n=stories[S.k].nodes[S.n],c=$('#chat'),o=$('#opts');busy=true;o.innerHTML='';
 for(const t of n.say){
  if(t[0]!=='*'){c.insertAdjacentHTML('beforeend','<div class="m type" aria-hidden="true"><i></i><i></i><i></i></div>');c.scrollTop=c.scrollHeight;await wait(450+t.length*7);if(id!==run)return;c.querySelector('.type')?.remove()}
  c.insertAdjacentHTML('beforeend',lines({say:[t]},' new',1));c.scrollTop=c.scrollHeight;await wait(180);if(id!==run)return}
 // Replies that are links or notification buttons are tapped where they appear, not in the list.
 const inline=n.push?2:n.say.some(t=>t.includes('[['))?1:0;
 if(n.push)$('.glass').insertAdjacentHTML('beforeend',`<div class="drop" role="alert">${icon}<div><b>${n.push[0]}</b><p>${n.push[1]}</p></div><div class="do"><button class="no" data-opt="1">Tanggihan</button><button class="yes" data-opt="0">Aprubahan</button></div></div>`);
 o.innerHTML=n.opts.map((x,i)=>i<inline?'':`<button data-opt="${i}">${x[0]}</button>`).join('');c.scrollTop=c.scrollHeight;busy=false;
 interrupt(id);
}
function pick(i){
 if(busy)return;const s=stories[S.k],now=s.nodes[S.n],[text,next,e={}]=now.opts[i],l={n:S.n,a:text,bad:e.bad,wrong:e.wrong,act:e.act,peek:S.peek,g:S.g};
 S.log.push(l);S.peek=0;S.g=0;S.cash=e.zero?0:S.cash+(e.cash||0);
 if(next==='end')return go('replay',{done:{...S.done,[S.k]:{cash:S.cash,log:S.log}}});
 const to=s.nodes[next];S.n=next;S.cash+=to.enter||0;
 // Moving between a chat, a page and a call redraws the phone.
 if(now.view!==to.view||to.view==='web'||to.view==='slot'||now.ring||to.mine)return go('chat');
 $('.drop [data-opt]')?.closest('.drop').remove();
 keep();cash();$('#chat').insertAdjacentHTML('beforeend',mine(l,' new'));$('#chat').focus({preventScroll:true});ask();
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
  return put(`Modus test | set ${S.pre.set}-${S.post.set} | bago ${a.all}/6 (modus ${a.scam}/3, totoo ${a.real}/3) | pagkatapos ${b.all}/6 (modus ${b.scam}/3, totoo ${b.real}/3) | kuwento ${Object.keys(S.done).length}/${chats.length+events.length} | kagat ${count('bad')} | twist ${S.depth}/3`,'Nakopya. Walang pangalan o number na kasama.')},
 home:()=>go('home',{back:null}),
 spin,okay:()=>{S.okay=1;begin(S.k,{back:null})},
 outstory:()=>go('home',{out:[...(S.out||[]),S.k],got:[...new Set([...got(),stories[S.k].release])]}),
 leave:()=>S.back?acts.resume():acts.home(),
 resume:()=>go('chat',{...S.back,back:null}),
 shut:()=>$('.drop')?.remove(),
 peek(){const p=$('#peek'),b=$('.addr');p.hidden=!p.hidden;b.setAttribute('aria-expanded',String(!p.hidden));S.peek=1;keep()},
 score:()=>go('score'),twist:()=>go('twist',{step:0,left:89}),
 bite:()=>S.step<2?go('twist',{step:S.step+1}):(save(),go('reveal',{depth:3,ended:1})),
 decline:()=>{save();go('reveal',{depth:S.step,ended:1})},
 again:()=>go('home',{done:{},v:(S.v+1)%2,depth:0,pre:null,post:null,skip:1,got:[],back:null,out:[],okay:0}),
 async copy(){
  // The twist stays a secret in the shared text.
  const t=`Naglaro ako ng Modus. ${peso(kept())} ang naitabi ko, at ${count('bad')} beses akong kumagat sa pain. Ikaw, maloloko ka ba?`;
  return put(t,'Nakopya. Hindi binanggit ang twist para masubukan din nila.');
 }};
app.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.ans)answer(d.ans==='1');else if(d.opt)pick(+d.opt);else if(d.story&&!S.pre&&!S.skip)start('pre');else if(d.event)openEvent(d.event);else if(d.story)enter(d.story,S.scr==='replay'?{}:{back:null});else if(d.do)acts[d.do]()});

const flags=document.getElementById('flags');
const draw=()=>{const w=flags.clientWidth,n=Math.ceil(w/46),y=x=>12+22*Math.sin(Math.PI*((x/w*2)%1));
 flags.setAttribute('viewBox',`0 0 ${w} 64`);
 flags.innerHTML=Array.from({length:n},(_,i)=>{const x=i*46+5;return `<path d="M${x} ${y(x)}L${x+36} ${y(x+36)}L${x+18} ${y(x+18)+28}Z" fill="${['#ffd21f','#fff','#e22a1c','#8fb4ff'][i%4]}"/>`}).join('')};
const seen=new ResizeObserver(draw);seen.observe(flags);


addEventListener('popstate',()=>{if(S.scr!=='home')go('home',{q:null,back:null})});
// Ignore saved progress that no longer fits the content, such as a story that was rewritten.
const fits=o=>o&&views[o.scr]&&(!['chat','warn'].includes(o.scr)||stories[o.k])&&(o.scr!=='chat'||stories[o.k].nodes[o.n]);
try{const old=JSON.parse(localStorage.getItem(KEY));if(fits(old))S=old}catch{}
try{list();views[S.scr]()}catch{S={scr:'home',done:{},v:0};views.home()}
// Offline copy. By now every file this page needs is loaded, so a new version can take over
// in the background and simply appears the next time the app is opened. No reload mid-story.
if('serviceWorker'in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{});
