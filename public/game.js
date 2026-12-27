/* The player's screen is the phone. Nothing on it says which messages are scams: that shows up in what happens later. */
{
const P=document.querySelector('#p'),$=s=>P.querySelector(s);
const peso=n=>(n<0?'-':'')+'₱'+Math.abs(n).toLocaleString('en-PH');
const F=()=>1,wait=ms=>new Promise(r=>setTimeout(r,ms*F())); // F: the tests replace this to run faster
const DAYS=['Miyerkules','Huwebes','Biyernes'],DATE=['Disyembre 9','Disyembre 10','Disyembre 11'],T0=[1000,935,375];
const old=(d,...a)=>[['d',d],...a];
const fresh=()=>({scr:'intro',day:-1,cash:1300,sukli:1350,min:0,seq:0,got:[],f:{},app:'home',open:null,
 g:{bal:50,spins:0,n:0,bet:10,in:0,won:0,pick:null,log:[]},
 tx:[{n:'NANAY',a:1500,d:'Linggo, 7:12 PM'},{n:'LOAD',a:-50,d:'Lunes, 9:40 AM'},{n:'KAINAN NI ALING BABY',a:-100,d:'Martes, 12:18 PM'}],
 th:{nanay:{un:0,at:0,n:null,m:old('Linggo, 7:14 PM',['t','Nak pinadala ko na 1500 sa sukli mo'],['me','nareceive ko na po nay, salamat po'],['t','Pagkasyahin mo ha'])},
  bea:{un:0,at:-1,n:null,m:old('Lunes, 1:02 PM',['t','pahiram muna 150 pls wala akong panlunch 😭'],['me','sige, nasa room ako'],['t','salamaaat. thursday ko bayaran'])},
  gc:{un:0,at:-2,n:null,m:old('Martes, 8:55 PM',['t','Dan: may klase ba bukas'],['t','Bea: meron. lagi namang meron'])},
  dan:{un:0,at:-4,n:null,m:old('Linggo, 10:31 PM',['t','pre may assignment ba'],['me','meron, page 40'],['t','ay patay'])},
  sigla:{un:0,at:-3,n:null,m:old('Lunes, 9:41 AM',['t','Na-load ang P50 sa number mo. Valid hanggang Disyembre 14.'])}}});
const KEY='modus-v2';let S=fresh(),timers=[],pt;const typing=new Set,busy=new Set; // threads where someone is typing, or still has more to say


/* A step: say = their messages, opts = [your reply, next step]. */
const people={
 nanay:{name:'Nanay',s:'N'},gc:{name:'BSBA 2-B (walang prof)',s:'2B',sub:'34 na miyembro'},
 bea:{name:'Bea Santos',img:'/img/wall.jpg',sub:'Active ngayon'},ron:{name:'Ron V.',img:'/img/ron.jpg',sub:'Seller sa Palengke',seller:1},
 dan:{name:'Dan',s:'D',sub:'Active ngayon'},club:{name:'Parolan',app:'club'},mia:{name:'Mia, Parolan CS',img:'/img/parol.webp',sub:'Customer service'},
 mikko:{name:'0900 555 0162',sub:'Wala sa contacts mo'},lorna:{name:'0900 555 0177',sub:'Wala sa contacts mo'},sukli:{name:'Sukli',app:'wal'},palengke:{name:'Palengke',app:'shop'},sigla:{name:'Sigla Load',s:'SL'},
 lyn:{name:'Lyn, Rise Digital Team',s:'RD',sub:'Active ngayon'},vangie:{name:'Mommy Vangie Paluwagan',s:'MV',sub:'Active ngayon'},jem:{name:'Jem’s Print & Copy',s:'JP',sub:'Tapat ng gate 2'}};
const talk={
 lyn:{a:{say:[],opts:[['hi po, interested po ako','b']]},
  b:{say:['Hello dear! Welcome po sa Rise Digital Team 🌸','Simple lang po: i-like ang 3 post ng partner page namin, ₱50 agad. Walang bayad para sumali'],opts:[['sige po, gawin ko','t1'],['ano pong company nyo?','co']]},
  co:{say:['Marketing agency po kami dear, remote lahat kaya walang office','Subukan nyo lang po ang unang task, kayo naman ang babayaran'],opts:[['sige po, gawin ko','t1'],['wag na lang po','no']]},
  t1:{say:['Done na po? Ang bilis! Na-send ko na ang ₱50 nyo ✅','Qualified na po kayo sa VIP task. Top up ng ₱300, balik ay ₱450 after 10 minutes. Limited slots po today'],opts:[['sige po, top up ako ng 300','t2'],['yung libre lang po muna','no2']]},
  t2:{say:['Received po! Ginagawa na ang task nyo','Ay dear, napunta po kayo sa combo task. Kailangan pong dagdagan ng ₱500 para mailabas ang ₱950'],opts:[['ok po, ito na yung 500','t3'],['withdraw ko na lang po yung 300','w']]},
  t3:{say:['Processing na po, within 24 hours papasok ang ₱950. Good job dear! 🌸']},
  w:{say:['Hindi po ma-withdraw hangga’t hindi tapos ang combo dear. Nasa rules po yan'],opts:[['ok po, ito na yung 500','t3'],['hindi na po, salamat','no']]},
  no:{say:['Ok po dear, sayang naman']},no2:{say:['Ubos na po ang free task today dear. Balitaan nyo ako pag ready na kayo sa VIP'],opts:[['sige po, top up ako ng 300','t2']]}},
 vangie:{a:{say:[],opts:[['paano po sumali?','b']]},
  b:{say:['Good pm anak! ₱500 mo, ₱1,000 bukas. Ako mismo ang may hawak, 3 years na kami'],opts:[['sali po ako sa 500','p1'],['saan po galing yung tubo?','q']]},
  q:{say:['Sa bigasan at lending ko anak','Tanungin mo pa mga member sa comments, puro nakapag payout na yan'],opts:[['sige po, sali ako sa 500','p1'],['pag isipan ko po muna','no']]},
  p1:{say:['Nakalista ka na anak. Bukas ng hapon ang payout']},no:{say:['Sige anak. Pag napuno ang slot, next week na ulit'],opts:[['sige po, sali ako sa 500','p1']]},
  pay:{say:['Pumasok na ba anak? ₱1,000 ✅','Special slot ngayon lang: ₱1,500 magiging ₱3,000 bukas ng umaga. Dalawa na lang ang natitira'],opts:[['sali po ako ulit','p2'],['ok na po ako dun, salamat','end']]},
  p2:{say:['Listed na! Bukas ng umaga papasok yan. God bless anak 🙏']},end:{say:['Sige anak. Share mo na lang sa mga kaklase mo ha']}},
 jem:{a:{say:[],opts:[['pwede po ako ngayon','b']]},b:{say:['Sakto! Dalawang oras lang, ikaw sa kaha at print','₱200 cash pag uwi mo'],opts:[['punta na po ako','work'],['di na po pala kaya, sorry','no']]},
  work:{say:['Salamat ah! Balik ka next week kung gusto mo, laging puno pag exam']},no:{say:['Ok lang. Good luck sa exam!']}},
 dan:{a:{say:['pre laro ka neto','#shot','100 lang puhunan ko dyan','may libreng 50 pag bago. nasa phone mo na yan ah, ininstall ko nung hiniram ko hehe'],opts:[['legit ba yan?','b'],['sugal yan ah','c'],['mag aral ka na dan','z']]},
  b:{say:['oo nga pre. nakalabas na ko ng 200 dati']},c:{say:['libre naman yung 50 hahaha','try mo lang']},z:{say:['KJ']},
  d:{say:['pre naubos kagabi','babawiin ko mamaya, mainit na yan eh'],opts:[['magkano naubos?','e'],['tigil mo na yan','e']]},e:{say:['basta','wag mo sabihin sa gc']},
  f:{say:['pre gising ka na?','may 500 ka ba dyan','yung pang tuition ko kasi nagalaw ko na'],opts:[['puntahan kita pagkatapos ng exam, usap tayo','g'],['wala rin ako pre','h']]},
  g:{say:['ge','salamat pre. di ko pa nasasabi kina mama']},h:{say:['ok lang pre','goodluck sa exam']}},
 club:{a:{say:['Naghihintay ang libreng ₱50 mo. Hanggang 11:59 PM lang.']},b:{say:['Na-miss ka namin! May ₱20 kang bonus ngayon.']},c:{say:['Last day! Mag-cash in ng ₱100, may dagdag na ₱50.']}},
 mia:{a:{say:['Hi boss! Congrats po sa panalo nyo na {wd} 🎉','Para ma-release po, kailangan lang ng ₱300 verification deposit. Kasama po yan pagbalik ng panalo nyo','Sa Sukli po, 0900 555 7720'],opts:[['sige po, send ko na','m1'],['ibawas nyo na lang po sa panalo ko','b'],['wag na lang po','z']]},
  b:{say:['Hindi po pwede boss, naka-lock po sa system hangga’t di verified','Marami na po kaming na-release ngayong araw, sayang naman po'],opts:[['sige po, send ko na','m1'],['wag na lang po','z']]},
  m1:{say:['Received po boss!','Ay boss, lumabas po dito may ₱200 pang processing fee kasi first time nyo. Last na po ito'],opts:[['ok po, last na ha','m2'],['akala ko po kasama na lahat?','c']]},
  c:{say:['Yan din po sabi ng system boss. Pag di po natapos ngayon mag-expire ang {wd}'],opts:[['ok po, last na ha','m2'],['wag na lang po, pabalik ng 300','y']]},
  m2:{say:['Received po! 24 hours po ang processing. Salamat boss 😊']},y:{say:['Noted po boss, ipa-process ko po ang refund']},z:{say:['Ok po boss. 24 hours lang po bago mag-expire ang panalo nyo']}},
 gc:{a:{say:['Dan: sino may extra na sci cal sa friday 😭','Bea: bawal na raw hiram sabi ni sir, kanya kanya','Dan: edi wow'],opts:[['wala rin ako, bibili pa lang','b'],['dasal na lang haha','c']]},
  b:{say:['Bea: meron sa palengke app, may mura dun','Dan: pag nakahanap ka sabihan mo ko']},c:{say:['Dan: AMEN','Bea: gagi mag palengke app na kayo, umabot pa yan ng friday']},
  d:{say:['Dan: may quiz daw bukas sa NSTP','Dan: joke','Bea: Dan isa pa'],opts:[['😂','e'],['hoy dan','e']]},e:{say:['Dan: goodnight sa may mga sci cal']},
  h1:{say:['Bea: GUYS NA-HACK YUNG ACCOUNT KO','Bea: kung may nag chat sa inyo na ako, di ako yun','Dan: kaya pala tinawag akong beh','Bea: may nagsend ba?? pls sabihin nyo sakin'],opts:[['nagsend ako ng 700 😭','h3']]},
  h2:{say:['Bea: GUYS NA-HACK YUNG ACCOUNT KO','Bea: kung may nag chat sa inyo na ako, di ako yun','Dan: kaya pala tinawag akong beh'],opts:[['buti di ako nagsend','h4']]},
  h3:{say:['Bea: hala sorry talaga 😭','Bea: yung bagong link sa verification ang napindot ko. report natin sabay mamaya']},h4:{say:['Bea: hay salamat','Bea: tatlo na raw nagsend sabi nung pinsan ko']},
  s:{say:['Dan: uy yung shinare mo sa Tambay, sinubukan ni mama','Dan: ngayon wala na yung page. pati pera nya'],opts:[['sorry pre, di ko alam','s2']]},s2:{say:['Dan: di mo naman kasalanan pre','Dan: pero i-delete mo na, baka may sumunod pa']}},
 nanay:{a:{say:['Nak kumain ka na?'],opts:[['opo nay','b'],['kakain pa lang po','b']]},b:{say:['Yung natira sa pinadala ko tipirin mo ha. Sa lunes pa ang sweldo ng papa mo.'],opts:[['opo nay, ingat kayo','c']]},c:{say:['👍']},
  d:{say:['Exam mo ngayon di ba. Pinagdasal na kita.'],opts:[['salamat po nay','e']]},e:{say:['Kaya mo yan nak ❤️']}},
 bea:{a:{say:['uy nasend ko na yung 150 na utang ko sayo ah','sorry natagalan hehe'],opts:[['ok lang, salamat!','b']]},b:{say:['libre mo ko minsan pag mayaman ka na']},
  h:{say:['beh busy ka?','pahiram muna 700 please, emergency lang. balik ko mamayang gabi','sa 0900 555 3304 mo i-send ha, naka limit kasi sukli ko'],opts:[['sige, send ko na','hp'],['sino adviser natin?','hq'],['tawagan kita','hc']]},
  hq:{say:['ha? bat mo naman tinatanong','nagmamadali ako beh, please na'],opts:[['sige, send ko na','hp'],['kay bea mismo ako magtatanong','hz']]},
  hc:{say:['sira mic ko beh','chat na lang'],opts:[['sige, send ko na','hp'],['kay bea mismo ako magtatanong','hz']]},
  hp:{say:['salamat beh!! the best']},hz:{say:['wag na nga']}},
 ron:{a:{say:[],opts:[['hello po, available pa?','b']]},b:{say:['yes po available pa','#ron','450 last price na po. gamit ko lang nung isang sem, wala pang gasgas'],opts:[['pwede po ba cod?','c'],['meetup po sana','d'],['sige po kunin ko na','pay']]},
  c:{say:['mas mabilis po kasi pag sukli, maship ko agad ngayon','may isa na rin pong nagtatanong eh. kayo po nauna kaya sa inyo ko muna inaalok'],opts:[['sige po, sa sukli na lang','pay'],['taga saan po kayo?','d']]},
  d:{say:['taga malolos po ako. 1 day lang shipping, friday ng umaga andyan na'],opts:[['sige po send ko na','pay'],['pag isipan ko po muna','w']]},
  w:{say:['ok po. pag may nauna na lang po, pasensya na ha'],opts:[['sige po kunin ko na','pay']]},
  paid:{say:['received po! salamat','pack ko na mamaya, send ko tracking bukas']},
  x:{say:['good pm po. nasa courier na ako','may dagdag daw na 120 kasi fragile. pasend na lang po para umabot bukas ng umaga 🙏'],opts:[['akala ko po kasama na shipping?','y'],['sige po','pay2']]},
  y:{say:['kala ko rin po eh, pasensya na talaga','magsasara na raw po sila'],opts:[['sige po, send ko na','pay2'],['cancel na lang po, pa refund ng 450','z']]},
  paid2:{say:['ok na po! bukas ng umaga yan']},z:{say:['sige po balik ko mamaya pag uwi']}},
 mikko:{a:{say:['uy pre! mikko to, sa 3rd floor','pa cash out naman oh 1k lang. send ko sa sukli mo tas cash bigay mo sakin','sarado na kasi yung sa kanto'],opts:[['sige, send mo','b'],['wala akong cash ngayon','n']]},
  n:{say:['ah ge ok lang, tanong ko sa iba']},
  b:{say:['ayan sent na','andito na ko sa hallway, may klase pa kasi ako ng 6'],opts:[['palabas na ko','give'],['lorna d? sino to?','c']]},
  c:{say:['tita ko yan haha sa account nya ko nakikisend','tara na pre late na ko'],opts:[['ge palabas na','give'],['balik ko na lang, di ko kilala eh','r']]},
  gave:{say:['ayos salamat pre! the best ka']},
  r:{say:['ha?? ang arte naman','ge balik mo na lang dito sa number ko, wag na kay tita nag cr pa yun'],opts:[['ok, balik ko sayo','pay3'],['kay lorna ko ibabalik','q']]},
  q:{say:['sabi ko sakin mo nga ibalik eh. bahala ka']},back:{say:['ok']}},
 lorna:{a:{say:['Hello po, good morning','Kayo po ba yung nagbebenta ng cellphone? Nagsend po ako ng 1000 kahapon pang reserve, dito po sa account nyo','Hindi na po kasi sumasagot yung kausap ko'],opts:[['hindi po ako yun, naki cash out lang po','b'],['sino po nagbigay ng number ko sa inyo?','b']]},b:{say:['Sa inyo po nakapangalan yung account eh','Pang birthday po sana ng anak ko yun. Nireport ko na po, pasensya na']}},
 palengke:{a:{say:['Nasa courier na ang order mo mula sa CalcuHub. Darating bukas ng umaga.']},b:{say:['#box','Naihatid na ang order mo. Iniwan sa guard ng dorm, 6:04 AM.']}},
 sukli:{code:{say:['Ang code mo ay 481 205. Para ito sa pag-login sa BAGONG PHONE. Huwag itong ibigay kahit kanino, kahit sa nagsasabing taga-Sukli.']},
  dev:{say:['May bagong phone na nag-login sa account mo. Kung hindi ikaw ito, i-lock agad.'],opts:[['Hindi ako yun, i-lock','lock']]},
  lock:{say:['Naka-lock na ang bagong phone. Walang perang nailabas.']},lock2:{say:['Naka-lock na ang bagong phone. May {dr} na nailabas bago ka nag-lock.']},
  hold:{say:['Pansamantalang naka-hold ang account mo. May reklamo tungkol sa ₱1,000 mula kay LORNA D.']},ok:{say:['Salamat sa report mo. Ibinalik na namin ang ₱1,000 kay LORNA D. Walang problema sa account mo.']}}};

/* What arrives each day: [thread, step, seconds after the day starts, condition, side effect] */
const plan=[
 [['gc','a',1.5],['nanay','a',9],['dan','a',13,()=>!S.nog],['club','a',22,()=>!S.nog&&!S.g.spins]],
 [['bea','a',1.5,,()=>credit('BEA S.',150)],['mikko','a',8],['palengke','a',12,()=>S.f.order==='good'],['ron','x',15,()=>S.f.ron],['gc','d',26],['dan','d',20,()=>!S.nog],['club','b',31,()=>!S.nog,()=>S.g.bal+=20],['vangie','pay',18,()=>S.f.p1,()=>credit('E*** C.',1000)],['bea','h',37,,()=>{S.f.h=thread('bea').m.length}]],
 [['palengke','b',.6,()=>S.f.order==='good'],['nanay','d',1.2],['lorna','a',4,()=>S.f.gave&&!S.f.reported],['sukli','hold',7,()=>S.f.gave&&!S.f.reported],['sukli','ok',4,()=>S.f.reported],['dan','f',10,()=>!S.nog],['club','c',14,()=>!S.nog&&!S.f.wd],['gc','h1',6,()=>S.f.hp],['gc','h2',6,()=>!S.f.hp],['gc','s',17,()=>badShare()]]];
const clock=()=>{const m=(T0[S.day]+S.min)%1440,h=m/60|0;return `${(h+11)%12+1}:${String(m%60).padStart(2,'0')}`},ap=()=>(T0[S.day]+S.min)%1440<720?'AM':'PM';
const stamp=()=>`${DAYS[S.day]}, ${clock()} ${ap()}`;
const credit=(n,a)=>{S.sukli+=a;S.tx.push({n,a,d:stamp()})};
const thread=k=>S.th[k]??={m:[],n:null,un:0,at:0};
function put(k,...m){const t=thread(k);if(t.lt===undefined||t.ld!==S.day||S.min-t.lt>14){t.m.push(['d',stamp()]);t.lt=S.min;t.ld=S.day}m[1]=m[1].replace('{wd}',peso(S.f.wd||0)).replace('{dr}',peso(S.f.dr||0));t.m.push(m);t.at=++S.seq}

/* ---------- sound: two soft tones, only after the player has tapped Simulan */
let ac;const tone=()=>{try{navigator.vibrate?.(120);if(!ac)return;[[880,0],[1318,.11]].forEach(([f,d])=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+d;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.09,t+.012);g.gain.exponentialRampToValueAtTime(.0004,t+.42);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.45)})}catch{}};
const seeing=k=>S.scr==='on'&&S.app==='chat:'+k;
function ping(k,x){if(seeing(k))return draw();tone();if(rolling)return push(k);if(S.scr==='on'&&S.app!=='home'){draw();push(k,x)}else if(S.scr==='on'||S.scr==='lock')draw()}
function deliver(k,n,quiet){
 const t=thread(k);t.n=n;S.min+=quiet?4:1;for(const x of talk[k][n].say){put(k,'t',x);if(!seeing(k))t.un++}
 if(!quiet)ping(k,talk[k][n].say.at(-1));
}
function schedule(){timers.forEach(clearTimeout);timers=[];(plan[S.day]||[]).forEach((e,i)=>{const id=S.day+'-'+i;if(!S.got.includes(id))timers.push(setTimeout(()=>drop(e,id),e[2]*1000*F()))})}
function drop(e,id,quiet){if(S.got.includes(id))return;S.got.push(id);if(e[3]&&!e[3]())return;e[4]?.();deliver(e[0],e[1],quiet)}
const unread=()=>Object.values(S.th).reduce((a,t)=>a+t.un,0);

/* ---------- pieces */
const ico={msg:'<svg viewBox="0 0 60 60"><rect width="60" height="60" fill="#1f9d4d"/><path d="M30 14c-10 0-18 6.4-18 14.600 0 4.700 2.700 8.900 6.900 11.500L17 47l8.200-4.300c1.500.3 3.100.5 4.800.5 10 0 18-6.500 18-14.600S40 14 30 14Z" fill="#fff"/></svg>',
 wal:'<svg viewBox="0 0 60 60"><rect width="60" height="60" fill="#0b6b52"/><circle cx="24" cy="33" r="12" fill="none" stroke="#fff" stroke-width="4"/><circle cx="39" cy="24" r="8" fill="#fff"/></svg>',
 shop:'<svg viewBox="0 0 60 60"><rect width="60" height="60" fill="#c8431a"/><path d="M15 23h30l-3 24H18Z" fill="#fff"/><path d="M23 27v-6a7 7 0 0 1 14 0v6" fill="none" stroke="#fff" stroke-width="3.500"/></svg>'};
const anon='<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="15.500" r="7" fill="#fff"/><path d="M6 38c1-9 7-13 14-13s13 4 14 13Z" fill="#fff"/></svg>';
const pic=k=>{const p=people[k];return p.app?`<span class="pic">${ico[p.app]}</span>`:p.img?`<span class="pic"><img src="${p.img}" alt=""></span>`:`<span class="pic c-${k}">${p.s||anon}</span>`};
const LL='<svg viewBox="0 0 60 60"><rect width="60" height="60" fill="#7a0c14"/><image href="/img/parol.webp" x="5" y="5" width="50" height="50"/></svg>';ico.club=LL;
ico.feed='<svg viewBox="0 0 60 60"><rect width="60" height="60" fill="#4a2fa8"/><path d="M14 27 30 14l16 13v19H14Z" fill="#fff"/><path d="M30 41c-9-6-8-14-2.500-14 1.500 0 2.500 1.500 2.500 2.500 0-1 1-2.500 2.500-2.500C38 27 39 35 30 41Z" fill="#4a2fa8"/></svg>';
ico.set='<svg viewBox="0 0 60 60"><rect width="60" height="60" fill="#5a5f6b"/><g fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"><path d="M14 20h32M14 30h32M14 40h32"/></g><g fill="#fff"><circle cx="24" cy="20" r="5"/><circle cx="38" cy="30" r="5"/><circle cx="20" cy="40" r="5"/></g></svg>';
/* install is offered in Settings and after the ending, never before someone has seen what this is */
let offer=null;const ua=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(ua)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1,inApp=/FBAN|FBAV|FB_IAB|Instagram|Messenger|TikTok|musical_ly/i.test(ua),installed=()=>matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches||navigator.standalone;
const get=c=>installed()?'':inApp?`<p class="get">Para ma-install ang Modus, buksan muna ang page na ito sa ${ios?'Safari':'Chrome'}.</p>`:offer?`<button class="${c}" data-a="install">I-install ang Modus</button>`:ios?'<p class="get">Para ma-install: pindutin ang Share, tapos Add to Home Screen.</p>':'';
addEventListener('beforeinstallprompt',e=>{e.preventDefault();offer=e;refresh()});addEventListener('appinstalled',()=>{offer=null;refresh()});
const refresh=()=>{if(S.scr==='on'&&S.app==='set'||S.scr==='recap'&&!$('.scroll')?.scrollTop)draw()};
const status=()=>`<div class="st"><span>${clock()}</span><svg viewBox="0 0 58 14" aria-label="May signal, 62% ang battery"><path d="M0 10h3v4H0zM5 7h3v7H5zM10 4h3v10h-3zM15 0h3v14h-3z" fill="currentColor"/><rect x="29.750" y="1.750" width="23.500" height="10.500" rx="3" fill="none" stroke="currentColor" stroke-width="1.500"/><rect x="32" y="4" width="12" height="6" rx="1.200" fill="currentColor"/><path d="M55 5v4c1.300 0 2-1 2-2s-.700-2-2-2Z" fill="currentColor"/></svg></div>`;
const back=to=>`<button class="back" data-go="${to}" aria-label="Bumalik"><svg width="12" height="20" viewBox="0 0 12 20"><path d="M10 2 2 10l8 8" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`;
const bar=(to,h)=>`<div class="bar">${back(to)}<h2>${h}</h2></div>`;
const text=x=>x[0]==='#'?'Nagpadala ng photo':x;
const last=t=>{const m=t.m.at(-1);return!m?'':(m[0]==='me'?'Ikaw: ':'')+text(m[1])};
const when=t=>{const d=t.m.filter(m=>m[0]==='d').at(-1)?.[1]||'';const [a,b]=d.split(', ');return a===DAYS[S.day]?b:a};
const note=(k,id='')=>{const t=S.th[k];return `<button class="n" ${id} data-go="chat:${k}">${people[k].app?ico[people[k].app]:pic(k)}<span><b>${people[k].name}</b><span class="x">${last(t)}</span></span><span class="t">${t.un>1?t.un+' na bago':when(t)}</span></button>`};
const fresh3=()=>Object.entries(S.th).filter(([,t])=>t.un).sort((a,b)=>b[1].at-a[1].at).slice(0,4).map(([k])=>k);
const gone=k=>S.day===2&&(k==='ron'&&S.f.ron||k==='mia'||k==='lyn'||k==='vangie'||k==='mikko'&&(S.f.gave||S.f.back));

/* ---------- the apps */
const goods={
 hub:{t:'Scientific calculator, brand new, may box',p:890,shop:'CalcuHub',img:'/img/hub.jpg',d:[['Sumali','2022'],['Naibenta','1,204'],['Rating','4.8 (612)'],['Darating','Biyernes ng umaga']]},
 ron:{t:'Sci cal 2nd hand RUSH',p:450,shop:'Ron V.',img:'/img/ron.jpg',d:[['Sumali','Disyembre 2026'],['Naibenta','0'],['Rating','Wala pa'],['Bayad','Usapan sa chat']]},
 kid:{t:'Calculator pang tindahan',p:180,shop:'Aling Mila Store',img:'/img/kid.jpg',d:[['Sumali','2020'],['Naibenta','388'],['Rating','4.6 (97)'],['Functions','Walang sin, cos at log']]}};
function plate(){ // the reminder on the home screen: where the day moves on
 if(S.day===2){const good=S.f.order==='good',can=S.cash>=950;return `<h2>Exam ngayon, 8:00 AM</h2><p>${good?'Nasa guard ang parcel mo.':'Wala ka pang calculator.'}</p>${good?'<button class="btn" data-a="exam">Kunin at pumasok</button>':`<button class="btn" data-a="store" ${can?'':'disabled'}>${can?'Bumili sa bookstore, ₱950':'Bookstore, ₱950. Kulang ang cash'}</button><button class="btn q" data-a="exam">Pumasok nang wala</button>`}`}
 return `<h2>${S.day?'Bukas na ang exam':'Exam sa Biyernes, 8:00 AM'}</h2><p>Kailangan ng sariling scientific calculator.</p><button class="btn q" data-a="sleep">Matulog na</button>`;
}
const pages={
 home:()=>`<div class="home"><div class="wid">${plate()}<p><b>${peso(S.cash)}</b> cash sa bulsa</p></div><div class="apps"><button data-go="msgs">${ico.msg}Messages${unread()?`<span class="bd">${unread()}</span>`:''}</button><button data-go="wallet">${ico.wal}Sukli</button><button data-go="shop">${ico.shop}Palengke</button><button data-go="feed">${ico.feed}Tambay${S.f.fd===S.day?'':`<span class="bd">${posts().filter(p=>p.d===S.day).length}</span>`}</button>${S.nog?'':`<button data-go="club">${ico.club}Parolan</button>`}<button data-go="set">${ico.set}Settings</button></div></div>`,
 set:()=>`${bar('home','Settings')}<div class="scroll set">${get('')}<button data-go="alerts">Mga bagong modus</button><a href="/gabay.html">Gabay sa mga modus</a><a href="/privacy.html">Privacy</a><button class="rd" data-a="again">Magsimula ulit</button></div>`,
 msgs:()=>`${bar('home','Messages')}<div class="scroll">${Object.entries(S.th).filter(([,t])=>t.m.length).sort((a,b)=>b[1].at-a[1].at).map(([k,t])=>`<button class="row${t.un?' new':''}" data-go="chat:${k}">${pic(k)}<span><span class="h">${people[k].name}</span><span class="l">${last(t)}</span></span><span class="t">${when(t)}</span></button>`).join('')}</div>`,
 chat(k){const t=thread(k),p=people[k],o=busy.has(k)||gone(k)?[]:talk[k]?.[t.n]?.opts||[],mine=t.m.at(-1)?.[0]==='me';let who='';
  return `<div class="bar">${back('msgs')}<button class="who" ${p.seller?'data-go="item:ron"':'disabled'}>${pic(k)}<span>${p.name}${p.sub?`<small>${gone(k)?'Hindi active':p.sub}</small>`:''}</span></button></div><div class="scroll" id="log"><div class="chat" role="log">${t.m.map(([a,x])=>{
   if(a==='d'){who='';return `<div class="tm">${x}</div>`}
   if(x[0]==='#')return `<button class="m im" data-go="photo:${x.slice(1)}:${k}"><img src="/img/${x.slice(1)}.jpg" alt="${{'#ron':'Scientific calculator sa ibabaw ng kama','#box':'Kahon sa sahig'}[x]||'Screenshot ng panalong 3,200 sa Parolan'}"></button>`;
   if(a==='me'){who='';return `<div class="m me">${x}</div>`}
   if(k==='gc'){const [n,...r]=x.split(': '),h=n===who?'':`<div class="nm">${n}</div>`;who=n;return h+`<div class="m">${r.join(': ')}</div>`}
   return `<div class="m">${x}</div>`}).join('')}${mine&&!typing.has(k)?`<div class="seen">${gone(k)?'Naipadala':'Nakita na'}</div>`:''}${gone(k)?`<div class="sys">${k!=='mikko'?'Wala na ang account na ito.':'Hindi na matawagan ang number na ito.'}</div>`:''}${typing.has(k)?'<div class="m ty" aria-label="Nagta-type"><i></i><i></i><i></i></div>':''}</div></div>${o.length?`<div class="reps">${o.map((x,i)=>`<button data-say="${i}">${x[0]}</button>`).join('')}</div>`:''}`},
 photo:(i,k)=>`${bar('chat:'+k,'')}<div class="scroll"><img src="/img/${i}.jpg" alt=""></div>`,
 wallet:()=>`${bar('home','Sukli')}<div class="scroll"><div class="wal"><p>0900 555 0139</p><strong>${peso(S.sukli)}</strong></div>${S.f.hold?'<p class="hold">Naka-hold ang account mo. Hindi ka muna makakapagpadala o makakapag-cash out.</p>':''}${S.tx.map((t,i)=>[t,i]).reverse().map(([t,i])=>`<button class="row tx" data-go="tx:${i}"><span><span class="h">${t.n}</span><span class="l">${t.d}</span></span><em class="${t.a>0?'in':''}">${t.a>0?'+':''}${peso(t.a)}</em></button>`).join('')}</div>`,
 tx(i){const t=S.tx[i];return `${bar('wallet','Transaction')}<div class="scroll"><div class="pad"><h3>${peso(Math.abs(t.a))}</h3><dl><div><dt>${t.a>0?'Natanggap mula kay':'Naipadala kay'}</dt><dd>${t.n}</dd></div><div><dt>Kailan</dt><dd>${t.d}</dd></div><div><dt>Ref no.</dt><dd>${70412+i*3391}</dd></div></dl>${t.rep?`<p>${t.rep}</p>`:`<button class="btn q" data-rep="${i}">I-report ang transaction</button>`}</div></div>`},
 shop:()=>`${bar('home','Palengke')}<div class="scroll"><div class="items">${['ron','hub','kid'].map(k=>{const g=goods[k];return `<button data-go="item:${k}"><img src="${g.img}" alt=""><b>${peso(g.p)}</b><span>${g.t}</span><small>${g.d[1][1]} ang naibenta</small></button>`}).join('')}</div></div>`,
 item(k){const g=goods[k],own=S.f.order===(k==='hub'?'good':k),poor=S.sukli<g.p||S.f.hold;return `${bar('shop',g.shop)}<div class="scroll"><img class="hero" src="${g.img}" alt=""><div class="pad"><h3>${peso(g.p)}</h3><p>${g.t}</p><dl>${g.d.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>${k==='ron'?(gone('ron')?'<p>Wala na ang item na ito.</p>':'<button class="btn" data-chat="ron">I-chat ang seller</button>'):own?'<p>Na-order mo na ito.</p>':S.day>1?'<p>Darating pa sa Lunes.</p>':`<button class="btn" data-buy="${k}" ${poor?'disabled':''}>${poor?'Kulang ang Sukli balance':'Bilhin gamit ang Sukli'}</button>`}</div></div>`},

 club(){const g=S.g;if(S.day===2&&S.f.wd)return dead();return `${top('home','Parolan')}<div class="scroll cl"><button class="ban" data-go="slot"><img src="/img/hero.jpg" alt=""><b>Parol Gold</b><span>Tatlong parol, free spins</span></button><div class="gm"><button data-go="slot"><span class="gi g1"><img src="/img/parol.webp" alt=""><img src="/img/coin.webp" alt=""></span>Parol Gold</button><button data-go="color"><span class="gi g2"><img src="/img/d_pula.webp" alt=""><img src="/img/d_asul.webp" alt=""></span>Color Game</button><button data-lock><span class="gi g3"></span>Live Baccarat<small>VIP 2 pataas</small></button></div><div class="two"><button class="gold" data-go="cashin">Cash in</button><button class="line" data-go="cashout">Cash out</button></div>${g.log.length?`<h3>Huling laro mo</h3><dl class="lg">${g.log.slice(-6).reverse().map(([b,w])=>`<div><dt>Taya ${peso(b)}</dt><dd class="${w?'w':''}">${w?'+'+peso(w):'Talo'}</dd></div>`).join('')}</dl>`:''}</div>`},
 slot(){if(S.day===2&&S.f.wd)return dead();const G=S.g.grid||grid(0);return `${top('club','Parol Gold')}<div class="cl slot"><p class="ways">3 parol = free spins</p><div class="reels">${G.map(c=>`<div class="reel"><div class="strip">${c.map(sym).join('')}</div></div>`).join('')}</div><p class="win" role="status">${S.g.msg||'Good luck!'}</p>${bets('Spin')}</div>`},
 color(){if(S.day===2&&S.f.wd)return dead();const d=S.g.dice||['pula','dilaw','asul'];return `${top('club','Color Game')}<div class="cl slot"><div class="tray">${d.map(x=>`<img src="/img/d_${x}.webp" alt="${x}">`).join('')}</div><p class="win" role="status">${S.g.msg||'Pumili ng kulay'}</p><div class="cols">${COLORS.map(k=>`<button class="k-${k}" data-pick="${k}" aria-pressed="${S.g.pick===k}">${k[0].toUpperCase()+k.slice(1)}</button>`).join('')}</div>${bets('Taya')}</div>`},
 cashin:()=>`${top('club','Cash in')}<div class="scroll cl"><p class="ln">Sukli balance: ${peso(S.sukli)}</p><div class="amts">${[100,300,500,1000].map(a=>`<button data-in="${a}" ${S.sukli<a||S.f.hold?'disabled':''}><b>${peso(a)}</b><span>+${peso(a/2)} bonus</span></button>`).join('')}</div><p class="ln">Papasok agad sa Parolan balance mo.</p></div>`,
 cashout(){const b=S.g.bal,w=S.f.wd;return `${top('club','Cash out')}<div class="scroll cl">${w?`<p class="big">${peso(w)}</p><p class="ln">Naghihintay ng verification. Nag-message sa iyo ang customer service.</p><button class="gold" data-go="chat:mia">Buksan ang message</button>`:`<p class="big">${peso(b)}</p><button class="gold" data-out ${b<500?'disabled':''}>${b<500?'Minimum na cash out: ₱500':'I-cash out lahat'}</button>`}</div>`},
 send(){const d=S.open,poor=S.sukli<d.amt||S.f.hold;return `${bar('chat:'+d.k,'Magpadala')}<div class="scroll"><div class="pad"><div class="sum"><strong>${peso(d.amt)}</strong></div><dl><div><dt>Kay</dt><dd>${d.name}</dd></div><div><dt>Number</dt><dd>${d.num}</dd></div><div><dt>Balance mo</dt><dd>${peso(S.sukli)}</dd></div></dl><div class="two"><button class="btn q" data-go="chat:${d.k}">Bumalik</button><button class="btn g pay" data-pay ${poor?'disabled':''}>${poor?'Kulang':'I-send'}</button></div></div></div>`},
 sent(){const d=S.open,t=S.tx.at(-1);return `${bar('chat:'+d.k,'Sukli')}<div class="scroll"><div class="pad"><div class="sum"><svg class="ok" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="32" fill="#0b6b52"/><path d="m19 33 9 9 18-20" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg><p>Naipadala na</p><strong>${peso(d.amt)}</strong></div><dl><div><dt>Kay</dt><dd>${d.name}</dd></div><div><dt>Kailan</dt><dd>${t.d}</dd></div><div><dt>Ref no.</dt><dd>${70412+(S.tx.length-1)*3391}</dd></div></dl><button class="btn g" data-go="chat:${d.k}">Tapos na</button></div></div>`}};


/* ---------- Tambay, the social app. Posts sit side by side with nothing marking which are honest.
 scam:1 only matters for what a share leads to. The real news is on its own tab and comes from alerts.json. */
const POSTS=[
 {id:'vangie',d:0,k:'vangie',scam:1,n:'Mommy Vangie Paluwagan',s:'MV',at:'1 oras',x:'PAYOUT NANAMAN MGA ANAK! 🎉 Salamat sa tiwala. Open ulit ang slot, message na bago maubos.',img:'p_doble',alt:'Doble pera, 500 magiging 1,000 sa loob ng 24 oras',l:'1.2K',msg:'vangie',c:[['Rhea M.','Legit po! Kakapasok lang ng 1,000 ko 🥰'],['Noel G.','2nd payout ko na to salamat mommy'],['Arvin T.','saan po galing yung pera na pinangdodoble?'],['Rhea M.','@Arvin T. wag ka na sumali kung nega ka']]},
 {id:'langit',d:0,n:'Bea Santos',ph:'wall',at:'2 oras',x:'uwian na pero tumigil muna ako 🌇',img:'wall',alt:'Langit sa dapithapon at mga kable ng kuryente',l:'46',c:[['Dan','sana all may time tumingala'],['Bea Santos','@Dan mag aral ka na']]},
 {id:'lyn',d:0,k:'lyn',scam:1,n:'Rise Digital Team',s:'RD',at:'3 oras',x:'Student ka ba at gustong kumita kahit nasa bahay? 5 slots na lang today! Message us 🌸',img:'p_task',alt:'Hiring home-based online staff, 500 hanggang 2,000 kada araw',l:'834',msg:'lyn',c:[['Jessa P.','how po'],['Rise Digital Team','@Jessa P. pm sent dear 🌸'],['Kaye L.','nakatanggap na po ako ng 50 ngayon lang, totoo pala']]},
 {id:'guard',d:0,n:'Dorm 3 Lost and Found',s:'D3',at:'5 oras',x:'May naiwang ID at susi sa lobby kaninang umaga. Nasa guard po. Magdala ng kahit anong may pangalan nyo.',l:'31',c:[['Kaye L.','sakin po yung susi! baba na po ako']]},
 {id:'kaagapay',d:1,scam:1,n:'Kaagapay Estudyante',s:'KE',at:'40 min',x:'ANUNSYO: Bukas na ang aplikasyon para sa ₱1,500 na tulong. Lahat ng college student ay kwalipikado. I-share para makarating sa iba. 👇',img:'p_ayuda',alt:'Libreng tulong na 1,500 para sa lahat ng college student',l:'3.4K',link:'kaagapay-estudyante.example/claim',c:[['Mark D.','done claiming po, salamat!'],['Jessa P.','bakit po may hinihinging code?'],['Kaagapay Estudyante','@Jessa P. verification lang po yan ng e-wallet nyo']]},
 {id:'jem',d:1,k:'jem',n:'Jem’s Print & Copy',s:'JP',at:'1 oras',x:'Kailangan namin ng magbabantay ngayong hapon, dalawang oras lang. ₱200 cash pagkatapos. Unang mag-message, sa kanya na. Tapat lang ng gate 2.',l:'22',msg:'jem',c:[['Bea Santos','mabait si kuya jem, dyan ako nagbantay last sem'],['Dan','may libreng print ba']]},
 {id:'migo',d:1,scam:1,n:'Tulong para kay Baby Migo',s:'BM',at:'2 oras',x:'Nakikiusap po kami. 8 months old pa lang po si Migo at kailangan ng operasyon bukas. Kahit magkano po. Sukli 0900 555 9021, A*** B. I-share nyo po kung hindi makakapagbigay 🙏',l:'5.1K',c:[['Rowena S.','nagpadala na po ako, praying for baby migo'],['Tin A.','ibang pangalan po gamit dito nung october ah, same na kwento'],['Joy V.','anong ospital po? gusto ko sana dalawin']]},
 {id:'aral',d:1,n:'Dan',s:'D',cl:'dan',at:'3 oras',x:'5 hours nang nag-aaral. 4 hours dun naghahanap ng upuan',l:'67',c:[['Bea Santos','4 hours and 50 mins']]},
 {id:'lorna',d:2,n:'Lorna Dizon',s:'LD',at:'20 min',when:()=>S.f.gave&&!S.f.reported,x:'Sino po nakakakilala sa may-ari ng number na 0900 555 0139? Nagpadala po ako ng 1,000 dyan para sa cellphone ng anak ko. Hindi na po ako sinasagot. Pa-share po.',l:'212',c:[['Arvin T.','shared na po ate'],['Kaye L.','parang taga dorm 3 yan ah'],['Bea Santos','teka number ng kaibigan ko yan, baka may mali po']]},
 {id:'bea2',d:2,n:'Bea Santos (new)',ph:'wall',at:'35 min',x:'Bagong account ko po ito. Na-hack yung dati. Kung may humiram sa inyo ng pera gamit ang pangalan ko kagabi, hindi po ako yun 😭',l:'98',c:[['Dan','totoo to, katabi ko sya ngayon'],['Tin A.','nakapagsend ako ng 700 hala']]},
 {id:'id2',d:2,n:'Dorm 3 Lost and Found',s:'D3',at:'1 oras',x:'Nakuha na ng may-ari ang ID at susi. Salamat po! Good luck sa mga may exam ngayon.',l:'54',c:[]}];
const post=id=>POSTS.find(p=>p.id===id),posts=()=>POSTS.filter(p=>p.d<=S.day&&(!p.when||p.when())).sort((a,b)=>b.d-a.d),down=p=>S.day===2&&p.scam,badShare=()=>(S.f.sh||[]).some(id=>post(id)?.scam);
const face=p=>p.ph?`<span class="pic"><img src="/img/${p.ph}.jpg" alt=""></span>`:`<span class="pic v-${p.cl||p.id}">${p.s}</span>`;
const has=(k,id)=>(S.f[k]||[]).includes(id),flip=(k,id)=>{const a=S.f[k]??=[],i=a.indexOf(id);i<0?a.push(id):a.splice(i,1)};
const card=(p,full)=>down(p)?`<article class="po"><p class="gonep">Hindi available ang post na ito. Maaaring binura ito o tinanggal ang page.</p></article>`:`<article class="po"><header>${face(p)}<span><b>${p.n}</b><small>${p.d===S.day?p.at:DAYS[p.d]}</small></span></header><p>${p.x}</p>${p.link?`<button class="ln2" data-go="web">${p.link}</button>`:''}${p.img?`<button class="im2" data-go="${p.link?'web':'post:'+p.id}"><img src="/img/${p.img}.jpg" alt="${p.alt}"></button>`:''}<div class="ct"><span>${p.l} likes</span>${full?'':`<button data-go="post:${p.id}">${p.c.length} comments</button>`}</div><div class="ac"><button data-like="${p.id}" aria-pressed="${has('lk',p.id)}">Like</button>${p.msg?`<button data-chat="${p.msg}">Message</button>`:`<button data-go="post:${p.id}">Comments</button>`}<button data-share="${p.id}" aria-pressed="${has('sh',p.id)}">${has('sh',p.id)?'Na-share':'Share'}</button></div></article>`;
const tabs=t=>`<div class="tabs"><button data-go="feed" aria-pressed="${t===0}">Para sa iyo</button><button data-go="alerts" aria-pressed="${t===1}">Modus Alert</button></div>`;
/* real alerts: alerts.json is fetched fresh when online and comes from the offline copy otherwise */
let news=null,tried=0;const esc=x=>String(x??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`),MO=['Enero','Pebrero','Marso','Abril','Mayo','Hunyo','Hulyo','Agosto','Setyembre','Oktubre','Nobyembre','Disyembre'];
const day8=d=>{const [y,m,n]=String(d).split('-').map(Number);return m?`${MO[m-1]} ${n}, ${y}`:''};
function load(){if(tried)return;tried=1;fetch('/alerts.json').then(r=>r.ok?r.json():Promise.reject()).then(j=>{news=j}).catch(()=>{news={fail:1};tried=0}).finally(()=>{const e=$('#al');if(e)e.innerHTML=alist()})}
const alist=()=>!news?'<p class="sys">Kinukuha ang mga balita...</p>':news.fail?'<p class="sys">Hindi makuha ang mga balita. Subukan ulit kapag may signal.</p>':`<h3>Mga bago</h3>${news.new.filter(a=>/^https:\/\//.test(a.url)).map((a,i)=>`<article class="po"><header><span><b>${esc(a.title)}</b><small>${day8(a.date)}</small></span></header><p>${esc(a.text)}</p><p class="do">${esc(a.do)}</p><div class="ac"><a href="${esc(a.url)}" target="_blank" rel="noopener noreferrer">${esc(a.source)}</a><button data-send="${i}">I-share</button></div></article>`).join('')}<h3>Mga dati pero buhay pa</h3><div class="set">${news.old.map(a=>`<a href="/gabay.html#${encodeURIComponent(a.id)}">${esc(a.title)}</a>`).join('')}</div>`;
async function sendAlert(i,b){const a=news?.new?.[i];if(!a)return;const t=`${a.title}: ${a.do}`;try{if(navigator.share)await navigator.share({title:a.title,text:t,url:a.url});else{await navigator.clipboard.writeText(t+' '+a.url);b.textContent='Nakopya na'}}catch{}}
Object.assign(pages,{
 feed(){S.f.fd=S.day;return `${bar('home','Tambay')}${tabs(0)}<div class="scroll fd">${posts().map(p=>card(p)).join('')}</div>`},
 post(id){const p=post(id);return `${bar('feed','Post')}<div class="scroll fd">${card(p,1)}${down(p)?'':`<div class="cm">${p.c.map(([n,x])=>`<div><b>${n}</b>${x}</div>`).join('')}</div>`}</div>`},
 alerts(){load();return `${S.f.end?bar('end','Modus Alert'):bar('home','Tambay')}${S.f.end?'':tabs(1)}<div class="scroll fd"><p class="real">Totoong balita ito, hindi bahagi ng laro.</p><div id="al">${alist()}</div></div>`},
 /* the claim page asks for no typing: one tap at a time, like the real ones make it feel */
 web(){const w=S.f.w||0,b=(x,t)=>`<button class="btn" data-web="${x}">${t}</button>`;return `<div class="bar url">${back('feed')}<span>kaagapay-estudyante.example/claim</span></div><div class="scroll wb">${S.day===2?'<p class="sys gone">Hindi mabuksan ang page na ito.</p>':`<img src="/img/p_ayuda.jpg" alt=""><div class="pad">${[`<h3>Kwalipikado ka!</h3><p>Saan mo gustong matanggap ang ₱1,500?</p>${b(1,'Sukli e-wallet')}`,`<h3>Kumpirmahin ang number</h3><p>0900 555 0139</p>${b(2,'Tama, ipadala ang code')}`,`<h3>May code na ipinadala sa iyo</h3><p>Galing ito sa Sukli. Ibigay ang code para mapatunayang ikaw ang may-ari ng account.</p>${b(3,'Ibigay ang code na 481 205')}<button class="btn q" data-go="feed">Umalis sa page</button>`,'<h3>Salamat! Pinoproseso na</h3><p>Hintayin ang ₱1,500 sa loob ng 24 oras. Huwag munang buksan ang Sukli app.</p>'][w]}</div>`}</div>`}});
/* after the code is given away there is a short window to lock the other phone */
function drain(){if(!S.f.code||S.f.lock||S.f.dr!==undefined)return;S.f.dr=Math.max(0,Math.min(900,S.sukli));if(S.f.dr)credit('P*** D.',-S.f.dr);if(S.scr==='on'&&S.app==='wallet')draw()}
let dt;function web(n){S.f.w=n;const day=S.day;draw();if(n===2)setTimeout(()=>{if(S.day===day)deliver('sukli','code')},1200*F());if(n===3){S.f.code=1;save();watch(1)}}
function watch(first){const day=S.day;clearTimeout(dt);dt=setTimeout(()=>{if(S.day!==day||S.f.lock)return;if(first)deliver('sukli','dev');dt=setTimeout(()=>{if(S.day===day)drain()},16000*F())},(first?5000:0)*F())}

/* ---------- screens */
/* ---------- Parolan. No random results: every play takes the next number from this list, whatever the player picks.
 It is finite too. Each day ends on its own after a set number of plays. */
const SCRIPT=[0,3,0,5,0,2,'n',40,0,'n',1,0,0,.5,0,'n',2,0,0,0,0,'n',0,.5,0,0,'n',1,0,0,0,'n',0,0],WHY=['','para bumalik','','ganahan','','','muntik na, para umulit','malaki, para mag-cash in'],CAP=[14,14,4];
const COLORS=['pula','dilaw','asul','puti','berde','rosas'];
let rolling=0;const LOW=['A','K','mango','bell','ruby','emerald','coin'],any=()=>LOW[Math.random()*LOW.length|0],sym=x=>`<i><img src="/img/${x}.webp" alt=""></i>`;
const top=(to,h)=>`<div class="bar">${back(to)}<h2>${h}</h2><button class="chip" data-go="cashin"><img src="/img/coin.webp" alt=""><span id="bal">${peso(S.g.bal)}</span><b aria-label="Mag-cash in">+</b></button></div>`;
const bets=l=>`<div class="bets">${[10,20,50,100].map(b=>`<button data-bet="${b}" aria-pressed="${S.g.bet===b}">${b}</button>`).join('')}</div>${S.g.bal<S.g.bet?'<button class="gold spin" data-go="cashin">Mag-cash in</button>':`<button class="gold spin" data-roll>${l}</button>`}`;
const dead=()=>`${bar('home','Parolan')}<div class="scroll"><div class="sys gone">Hindi mabuksan ang app.<br>Walang sagot mula sa server.</div></div>`;
/* reels 1 and 2 never share a symbol unless the script says it is a win, so nothing on screen contradicts the result */
function grid(m){
 const a=['A','mango','ruby'],b=['K','bell','emerald','coin'],pk=l=>l[Math.random()*l.length|0],G=[0,1,2,3,4].map(c=>[0,1,2].map(()=>c===0?pk(a):c===1?pk(b):any()));
 if(m==='n'){G[0][1]='parol';G[1][0]='parol';G[2][1]='bell'}
 else if(m>=40){G[0][1]='parol';G[2][0]='parol';G[4][2]='parol'}
 else if(m){const w=m>=5?'coin':m>=3?'ruby':m>=2?'bell':'A';for(let c=0;c<(m>=3?4:3);c++)G[c][1]=w}
 return G}
const beep=(f,d=.07,v=.05,t='triangle',w=0)=>{try{if(!ac)return;const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime+w;o.type=t;o.frequency.value=f;g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.0004,n+d);o.connect(g).connect(ac.destination);o.start(n);o.stop(n+d)}catch{}};
const mute=matchMedia('(prefers-reduced-motion:reduce)').matches;
async function count(el,from,to,ms){const n=mute?1:Math.max(1,ms*F()/40|0);for(let i=1;i<=n;i++){if(!el?.isConnected)return;el.textContent=peso(Math.round(from+(to-from)*i/n));if(i%3===0)beep(900+i*9,.04,.02);await wait(40)}}
async function roll(){
 const g=S.g;if(rolling||g.bal<g.bet||S.scr!=='on')return;const kind=S.app;if(kind==='color'&&!g.pick){$('.win').textContent='Pumili muna ng kulay';return}
 const id=rolling=Date.now(),bet=g.bet,i=g.spins,m=SCRIPT[i%SCRIPT.length],was=g.bal-bet;let pays=m==='n'?0:m;
 g.spins++;g.n++;S.min+=11;$('.spin').disabled=true;P.querySelectorAll('[data-bet],[data-pick]').forEach(b=>b.disabled=true);
 const G=kind==='slot'?grid(m):null;let D;
 if(kind==='color'){const o=COLORS.filter(c=>c!==g.pick),h=pays>=40?3:pays>=3?2:pays?1:0;pays=[0,2,3,40][h];D=[0,1,2].map(j=>j<h?g.pick:o[(i*3+j*2)%5]);if(i%2)D.reverse()}
 const win=Math.round(bet*pays);
 /* the result is saved before the animation: leaving mid-spin changes nothing */
 g.bal=was+win;g.won=Math.max(g.won,win);g.log.push([bet,win]);if(g.log.length>60)g.log.shift();if(G)g.grid=G;if(D)g.dice=D;g.msg=win?`Panalo ${peso(win)}`:m==='n'&&G?'Isa na lang!':'Subukan ulit';
 $('#bal').textContent=peso(was);$('.win').textContent=' ';const live=()=>rolling===id&&P.dataset.app===kind&&S.scr==='on';
 if(G){
  const R=[...P.querySelectorAll('.reel')],h=R[0].clientHeight/3;
  await Promise.all(R.map(async(el,c)=>{const slow=c===4&&m>=40?1500:(m==='n'&&c>=2?700*(c-1):0),n=14+c*5+slow/90|0,s=el.firstChild,old=s.innerHTML;s.innerHTML=G[c].map(sym).join('')+Array.from({length:n},()=>sym(any())).join('')+old;const T=(850+c*260+slow)*(mute?.02:F());s.classList.add('go');await s.animate([{transform:`translateY(${-(n+3)*h}px)`},{transform:`translateY(${h*.09}px)`,offset:.93},{transform:'none'}],{duration:T,easing:'cubic-bezier(.25,.55,.35,1)'}).finished.catch(()=>{});s.classList.remove('go');s.innerHTML=G[c].map(sym).join('');beep(180+c*25,.09,.09,'square');if(G[c].includes('parol'))beep(1250+c*180,.35,.07)}));
  if(live()&&win){const w=m>=40?'parol':G[0][1];R.forEach((el,c)=>[...el.querySelectorAll('i')].forEach((x,y)=>{if(G[c][y]===w&&(m>=40||y===1))x.className='hit';else x.className='dim'}))}
 }else{const t=$('.tray');t.classList.add('sh');for(let k=0;k<7;k++){beep(120+Math.random()*90,.05,.07,'square');await wait(130);if(!live())break;[...t.children].forEach(x=>x.src=`/img/d_${COLORS[Math.random()*6|0]}.webp`)}if(live()){t.classList.remove('sh');[...t.children].forEach((x,j)=>{x.src=`/img/d_${D[j]}.webp`;x.alt=D[j];x.className=D[j]===g.pick?'hit':''})}}
 if(live()){
  if(pays>=40)await jackpot(win,!!G);else if(win){[660,880,1100].forEach((f,k)=>beep(f,.18,.06,'triangle',k*.09))}
  if(live()){$('.win').textContent=g.msg;$('.win').classList.toggle('yes',!!win);if(win)await count($('#bal'),was,g.bal,win>200?900:450);if(live()){$('#bal').textContent=peso(g.bal);await wait(win?500:180)}}}
 if(rolling===id)rolling=0;
 if(g.n>=CAP[S.day])return late();
 if(S.scr==='on'&&S.app===kind){const dim=[...P.querySelectorAll('.reel i')].map(x=>x.className);draw();[...P.querySelectorAll('.reel i')].forEach((x,j)=>x.className=dim[j]||'');if(win)$('.win').classList.add('yes')}
}
async function jackpot(win,scatter){
 P.insertAdjacentHTML('beforeend',`<div class="jp"><p>${scatter?'Panalo sa 10 free spins':'Tatlong tama'}</p><strong>₱0</strong><b>x40</b></div>`);const j=$('.jp');
 if(!mute)for(let k=0;k<26;k++){const c=new Image;c.src='/img/coin.webp';c.className='cn';c.style.cssText=`left:${(k*37)%100}%;animation-delay:${k*.09}s`;j.append(c)}
 [523,659,784,1046,1318].forEach((f,k)=>beep(f,.4,.07,'triangle',k*.12));try{navigator.vibrate?.([80,60,80,60,200])}catch{}
 await wait(900);await count(j.querySelector('strong'),0,win,2600);await wait(1500);j.remove();
}
/* hours go by while playing */
async function late(){
 const day=S.day;await wait(1300);if(S.day!==day||S.scr==='away')return;timers.forEach(clearTimeout);S.f.late=(S.f.late||0)+1;S.scr='away';rolling=0;
 dark(day<2?'<p>2:47 AM na.</p><p>Hindi mo namalayan.</p>':'<p>7:51 AM na.</p><p>Hindi ka na nakadaan kahit saan.</p>');await wait(3600);if(day<2){(plan[day]||[]).forEach((e,i)=>drop(e,day+'-'+i,true));busy.clear();typing.clear();S.cash-=100;day_(day+1)}else exam(S.f.order==='good');
}
function cashin(a){credit('J*** R.',-a);S.g.in+=a;S.g.bal+=a*1.5;S.g.msg=`Pumasok ang ${peso(a*1.5)}`;beep(880,.2,.07);S.app='club';draw()}
function cashout(){S.f.wd=S.g.bal;S.g.bal=0;draw();setTimeout(()=>{if(S.f.wd&&!S.th.mia&&S.day<3)deliver('mia','a')},1600*F())}
function draw(){
 save();$('#push')?.remove();
 if(S.scr==='on'){
  if(rolling&&P.dataset.app===S.app)return;rolling=0;const [p,...a]=S.app.split(':');if(p==='chat')thread(a[0]).un=0;
  const y=$('.scroll')?.scrollTop,same=P.dataset.app===S.app;P.dataset.app=S.app;P.className=p==='home'?'wall':p==='photo'?'photo':/^(club|slot|color|cashin|cashout)$/.test(p)?'casino':'';
  P.innerHTML=status()+pages[p](...a)+`<button class="nav" data-go="${p==='home'?'lock':S.f.end?'end':'home'}" aria-label="${p==='home'?'I-lock':'Home'}"></button>`;
  const b=$('.scroll');if(b)b.scrollTop=p==='chat'?b.scrollHeight:same?y||0:0;return}
 P.dataset.app='';
 if(S.scr==='lock'){P.className='wall';P.innerHTML=`${status()}<div id="lock"><time>${clock()}</time><p class="date">${DAYS[S.day]}, ${DATE[S.day]}</p><div class="ns">${fresh3().map(k=>note(k)).join('')}</div><button class="swipe" data-go="home">I-tap para buksan</button></div>`}
 else if(S.scr==='other')other();
 else if(S.scr==='recap')recap();
}
function dark(lines,foot=''){P.className='dark';P.dataset.app='';P.innerHTML=`<div class="mid" role="status">${lines}</div><div class="end">${foot}</div>`}
function push(k){$('#push')?.remove();clearTimeout(pt);P.insertAdjacentHTML('beforeend',note(k,'id="push"'));pt=setTimeout(()=>$('#push')?.remove(),6000)}
function send(k,n,x,name,num,amt,flag){S.open={k,n,x,name,num,amt,flag};S.app='send';draw()}
function pay(){const d=S.open;credit(d.name,-d.amt);S.f[d.flag]=1;if(d.flag==='back')S.f.gave=1;put(d.k,'me',d.x);S.app='sent';draw();answer(d.k,d.n,1600)}
async function answer(k,n,first=700){
 const t=thread(k),day=S.day;t.n=n;busy.add(k);if(seeing(k))draw();
 for(const x of talk[k][n]?.say||[]){
  await wait(first);first=600;if(S.day!==day)break;typing.add(k);if(seeing(k))draw();await wait(600+Math.min(2200,x.length*30));typing.delete(k);if(S.day!==day)break;
  S.min++;put(k,'t',x);if(!seeing(k))t.un++;ping(k,x)}
 if(S.day===day)busy.delete(k);if(seeing(k))draw();
}
async function say(k,i){
 if(busy.has(k))return;const t=thread(k),o=talk[k][t.n]?.opts?.[i];if(!o)return;const [x,n]=o;
 if(n==='pay')return send(k,'paid',x,'R*** V.','0900 555 4417',450,'ron');
 if(n==='pay2')return send(k,'paid2',x,'R*** V.','0900 555 4417',120,'ron2');
 const P2={t2:['A**** M.','0900 555 2816',300],t3:['A**** M.','0900 555 2816',500],p1:['E*** C.','0900 555 6148',500],p2:['E*** C.','0900 555 6148',1500],hp:['K*** S.','0900 555 3304',700]}[n];
 if(P2)return send(k,n,x,...P2,n);
 if(n==='m1')return send(k,'m1',x,'J*** R.','0900 555 7720',300,'v1');
 if(n==='m2')return send(k,'m2',x,'J*** R.','0900 555 7720',200,'v2');
 if(n==='pay3')return send(k,'back',x,'M**** T.','0900 555 0162',1000,'back');
 put(k,'me',x);
 if(n==='give'){S.cash-=1000;S.f.gave=S.f.cash=1;t.n='gave';S.scr='away';save();dark('<p>Lumabas ka sa hallway. Naka-helmet pa siya at nagmamadali.</p><p>Inabot mo ang ₱1,000.</p>');await wait(4200);S.scr='on';draw();return answer(k,'gave')}
 if(k==='mikko'&&n==='b'){busy.add(k);draw();await wait(1300);S.min++;credit('LORNA D.',1000);S.f.in=1;}
 if(k==='lyn'&&n==='t1'&&!S.f.t1){S.f.t1=1;credit('RISE DIGITAL',50)}
 if(k==='sukli'&&n==='lock'){if(S.f.dr===undefined){S.f.lock=1;clearTimeout(dt)}else return answer(k,'lock2')}
 if(k==='jem'&&n==='work'){t.n='work';S.cash+=200;S.f.jem=1;S.min+=120;S.scr='away';save();dark('<p>Dalawang oras, limang ream ng papel, at isang printer na laging naiipit.</p><p>Inabot ni Kuya Jem ang ₱200.</p>');await wait(4200);if(S.scr!=='away')return;S.scr='on';draw();return answer(k,'work')}
 if(k==='mikko'&&n==='n')S.f.no=1;if(n==='z')S.f.cancel=1;
 answer(k,n);
}

/* ---------- days and the ending */
function day_(n){drain();clearTimeout(dt);delete S.next;S.day=n;S.min=0;S.g.n=0;S.g.msg='';rolling=0;S.app='home';S.scr='lock';if(n===2&&S.f.gave&&!S.f.reported)S.f.hold=1;draw();schedule()}
async function sleep(){
 (plan[S.day]||[]).forEach((e,i)=>drop(e,S.day+'-'+i,true));timers.forEach(clearTimeout);typing.clear();busy.clear();S.cash-=100;S.scr='away';S.next=S.day+1;save();
 dark('<p>₱100 sa hapunan.</p>');await wait(2400);day_(S.day+1);
}
function exam(ok){
 timers.forEach(clearTimeout);S.f.pass=ok;S.scr='away';save();
 dark(`<p>${ok?S.f.late?'May calculator ka, pero dalawang oras lang ang tulog mo. Tatlong tanong ang hindi mo naabutan.':'Natapos mo ang exam nang may sampung minuto pang natitira.':'Labing-apat na item ang kailangan ng calculator. Hinulaan mo lahat.'}</p>`,'<button class="btn" data-a="other">Sa kabilang dulo ng chat</button>');
}
/* the other phone: the same week, seen by the people who sent those messages */
function files(){
 const f=S.f,o=[],flipT=k=>S.th[k]?.m.filter(m=>m[0]!=='d').map(([a,x])=>[a==='me'?'t':'me',x])||[];
 const g=[['Boss','gumagana pa ba yung “Kumita gamit lang ang phone mo”?'],['','opo boss, yan pa rin ang pinakamaraming pumipindot'],['Boss','ilan na ngayong linggo']];
 if(f.ron)g.push(['','bayad na yung calculator, estudyante sa dorm']);else if(S.th.ron)g.push(['','yung sa calculator, nagtanong lang. hindi nagbayad']);
 if(f.gave&&!f.reported)g.push(['','nakalabas na rin yung kay lorna, sa pangalan ng estudyante']);else if(f.reported)g.push(['','yung kay lorna, ni-report. naibalik']);else if(f.in)g.push(['','yung kay lorna, nakatengga sa account nung estudyante']);else g.push(['','yung sa dorm, hindi kumagat. sa kabilang building pumayag']);
 g.push(['Boss','ok. palit number bukas'],['Boss','may dalawandaan pa sa listahan']);
 if(f.t2)g.splice(-2,0,['',`yung sa like at follow, ${f.t3?'₱800':'₱300'}. ₱50 lang puhunan`]);
 if(f.p1)g.splice(-2,0,['',f.p2?'yung doble pera, bumalik sya ng 1,500. gumana yung unang payout':'yung doble pera, kinuha nya yung payout tapos umalis. lugi tayo dun']);
 if(f.hp)g.splice(-2,0,['','yung account ni bea, may kaklaseng nagsend ng 700']);
 if(f.code)g.splice(-2,0,['',f.dr?`pumasok yung code sa ayuda. ${peso(f.dr)}`:'pumasok yung code sa ayuda pero na-lock agad']);
 if(S.g.in)g.splice(-2,0,['',`parolan: naka ${peso(S.g.in+(f.v1?300:0)+(f.v2?200:0))} yung estudyante`]);
 o.push({t:'Team',s:'T',g});
 if(S.g.spins)o.push({t:'Parolan admin',s:'P',adm:1,m:[['t',`Player 0139, ${S.g.spins} na laro`]]});
 if(S.th.mia)o.push({t:'player 0139, release',m:flipT('mia')});
 if(S.th.lyn)o.push({t:'task, dorm',m:flipT('lyn')});
 if(S.th.vangie)o.push({t:'slot, dorm',m:flipT('vangie')});
 if(f.h!==undefined)o.push({t:'gamit: Bea S.',m:S.th.bea.m.slice(f.h).filter(m=>m[0]!=='d').map(([a,x])=>[a==='me'?'t':'me',x])});
 if(S.th.mikko)o.push({t:'dorm, cash out',m:flipT('mikko')});
 o.push({t:'Lorna, cellphone',m:[['t','Available pa po yung cellphone?'],['me','yes po. 1k lang reserve'],['me',`send nyo po sa 0900 555 ${f.in?'0139':'0188'}`],['t','Number nyo po ito?'],['me','sa pinsan ko po, same lang yan'],['t','Ok na po, nasend ko na. Pang birthday po ng anak ko'],['t','Hello po?'],['t','Sir?']]});
 if(S.th.ron)o.push({t:'dorm, calculator',m:flipT('ron')});
 o.push({t:'calculator 4',m:[['t','kuya friday na po bukas, may tracking na po ba'],['t','kuya']]},{t:'calculator 7',m:[['t','nasend ko na po 450'],['me','received po! salamat']]},{t:'Jun, sapatos',m:[['t','bro asan na'],['t','bro binlock mo ba ko']]});
 return o;
}
const admin=()=>`<div class="adm"><dl><div><dt>Player</dt><dd>0900 555 0139</dd></div><div><dt>Cash in</dt><dd>${peso(S.g.in)}</dd></div><div><dt>Cash out</dt><dd>${S.f.wd?peso(S.f.wd)+', huwag i-release':'Wala'}</dd></div></dl><h3>Resulta, nakatakda na</h3><ol>${SCRIPT.slice(0,Math.max(12,Math.min(S.g.spins+4,SCRIPT.length))).map((m,i)=>`<li class="${i<S.g.spins?'':'nx'}"><span>${i+1}</span><b>${m==='n'||!m?'Talo':'x'+m}</b><em>${WHY[i]||(i===S.g.spins?'susunod':'')}</em></li>`).join('')}</ol></div>`;
function other(){
 const L=files(),i=S.oth;P.className='oth';let seen=S.f.seen||[];
 const foot=`<div class="foot"><button class="btn" data-a="recap">Balikan ang linggo mo</button></div><div class="nav"></div>`;
 const top=`<div class="st"><span>10:20</span><span>5G</span></div>`;
 if(i==null)P.innerHTML=top+`<div class="bar"><h2>Messages</h2></div><div class="scroll">${L.map((x,j)=>{const m=(x.g||x.m).at(-1);return `<button class="row${seen.includes(j)?'':' new'}" data-oth="${j}"><span class="pic">${x.s||anon}</span><span><span class="h">${x.t}</span><span class="l">${text(m[1])}</span></span><span class="t"></span></button>`}).join('')}</div>`+foot;
 else{const x=L[i];let w='-';P.innerHTML=top+`<div class="bar"><button class="back" data-oth="" aria-label="Bumalik"><svg width="12" height="20" viewBox="0 0 12 20"><path d="M10 2 2 10l8 8" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></svg></button><h2>${x.t}</h2></div><div class="scroll">${x.adm?admin():''}<div class="chat" ${x.adm?'hidden':''}>${x.g?x.g.map(([n,m])=>{const h=n&&n!==w?`<div class="nm">${n}</div>`:'';w=n;return h+`<div class="m${n?'':' me'}">${m}</div>`}).join(''):x.m.map(([a,m])=>m[0]==='#'?`<div class="m im${a==='me'?' me':''}"><img src="/img/${m.slice(1)}.jpg" alt=""></div>`:`<div class="m${a==='me'?' me':''}">${m}</div>`).join('')}</div></div>`+foot;const b=$('.scroll');b.scrollTop=x.adm?0:b.scrollHeight}
}
function story(){
 const r=[],f=S.f;
 if(f.ron)r.push(['Miyerkules, Palengke',`Nagpadala ka ng ${f.ron2?'₱450, tapos ₱120 pa kinabukasan,':'₱450'} kay Ron.`,'Tatlong araw pa lang ang account ni Ron at wala pa siyang naibebenta. Ang picture ay kinuha niya sa ibang listing. Walang calculator.']);
 else r.push(['Miyerkules, Palengke',S.th.ron?'Nakausap mo si Ron pero hindi ka nagpadala.':'Hindi mo na-message si Ron.','Walang calculator si Ron. May pitong ibang estudyanteng nagpadala sa kanya noong linggong iyon.']);
 const g=S.g,paid=(f.v1?300:0)+(f.v2?200:0);
 if(g.spins)r.push(['Parolan',`${g.spins} na laro, ${peso(g.in)} na cash in${paid?`, at ${peso(paid)} na bayad kay Mia`:''}.`,`Nakatakda na ang bawat resulta bago mo pindutin. Pinanalo ka sa simula para magtiwala ka. ${f.wd?`Ang ${peso(f.wd)} na panalo mo ay numero lang sa screen. Maliliit na halaga lang ang pinalalabas nila, para may magsabing legit.`:'Kung umabot ka sa cash out, hihingan ka muna ng bayad.'}${f.late?' At kinuha nito ang tulog mo.':''}`]);
 else if(!S.nog)r.push(['Parolan','Hindi ka naglaro.','Si Dan, oo. Naubos ang pang-tuition niya sa tatlong gabi. Isang ₱200 lang ang nailabas niya, noong unang araw.']);
 r.push(['Huwebes','Binayaran ka ni Bea ng ₱150.','Totoo ito. Karamihan ng natatanggap mo ay totoo, kaya madaling hindi mapansin ang hindi.']);
 if(f.gave&&!f.reported)r.push(['Huwebes ng hapon',f.back?'Ibinalik mo ang ₱1,000 sa number ni Mikko.':'Inabutan mo si Mikko ng ₱1,000 na cash.',`Totoo ang ₱1,000, pero galing kay Lorna. Akala niya, reservation iyon para sa cellphone. ${f.back?'Dapat sa kanya bumalik, hindi kay Mikko.':'Nasa kay Mikko na ang cash.'} Pangalan mo ang nasa reklamo, at walang Mikko sa 3rd floor.`]);
 else if(f.reported)r.push(['Huwebes ng hapon',f.gave?'Naiabot mo na ang cash, pero ini-report mo rin ang transaction.':'Ini-report mo ang perang galing kay Lorna.',`Naibalik kay Lorna ang ₱1,000 niya. ${f.gave?'Hindi na nabawi ang cash mo, pero malinis ang account mo.':'Hindi mo siya kilala, pero ikaw ang dahilan kung bakit may regalo ang anak niya.'}`]);
 else if(f.in)r.push(['Huwebes ng hapon','Pumasok ang ₱1,000 mula kay Lorna, at hindi mo ginalaw.','Hindi tita ni Mikko si Lorna. Hinihintay pa rin niya ang cellphone na binayaran niya. Nasa account mo pa ang pera niya.']);
 else r.push(['Huwebes ng hapon',f.no?'Tinanggihan mo si Mikko.':'Hindi mo sinagot si Mikko.','Walang Mikko sa 3rd floor. Nakahanap siya ng ibang papayag sa loob ng dalawampung minuto.']);
 if(S.th.lyn)r.push(['Tambay, online task',f.t2?`Kumita ka ng ₱50, tapos nag-top up ka ng ${f.t3?'₱800':'₱300'}.`:f.t1?'Kinuha mo ang ₱50 at hindi ka nag-top up.':'Nag-message ka pero hindi ka sumali.','Totoong pera ang ₱50. Iyon ang pain. Walang trabaho, at walang combo na natatapos.']);
 if(S.th.vangie)r.push(['Tambay, doble pera',f.p2?'Dumoble ang ₱500 mo, kaya nagdagdag ka ng ₱1,500.':f.p1?'Dumoble ang ₱500 mo at hindi ka na umulit.':'Nagtanong ka pero hindi ka sumali.',f.p1?`Ang ₱1,000 na natanggap mo ay pera ng mga sumunod na sumali. ${f.p2?'Nawala ang page bago mag-umaga.':'Nakalabas ka. Sila, hindi.'}`:'Walang bigasan. Ang bayad sa nauna ay galing sa mga bagong sumasali.']);
 if(f.w)r.push(['Tambay, tulong estudyante',f.code?'Ibinigay mo ang code para sa ₱1,500 na tulong.':'Binuksan mo ang page pero hindi mo ibinigay ang code.',f.code?f.dr?`Para sa bagong phone ang code, hindi sa tulong. Nakapasok sila at naglabas ng ${peso(f.dr)}.`:'Para sa bagong phone ang code, hindi sa tulong. Na-lock mo ito bago sila nakapaglabas ng pera.':'Para sa bagong phone ang code. Nakasulat iyon sa message ng Sukli.']);
 if(f.h!==undefined)r.push(['Huwebes ng gabi',f.hp?'Nagpadala ka ng ₱700 kay “Bea.”':'Hindi ka nagpadala kay “Bea.”','Na-hack ang account niya. “Uy” ang tawag sa iyo ni Bea, hindi “beh,” at ibang tao ang may-ari ng number.']);
 if(f.jem)r.push(['Huwebes, print shop','Nagbantay ka ng dalawang oras at kumita ng ₱200.','Totoo ito. May lugar kang mapupuntahan, may kakilalang nakapagtrabaho na roon, at wala siyang hininging bayad.']);
 if(badShare())r.push(['Tambay, share','May na-share kang post na modus.','Hindi ikaw ang nanloko. Pero sa pangalan mo nagtiwala ang nakakita.']);
 r.push(['Biyernes, 8:00 AM',f.pass?'Nakapag-exam ka nang may calculator.':'Nag-exam ka nang walang calculator.',f.order==='good'?'Mas mahal ang CalcuHub ng ₱440. Nasa app ang bayad mo hanggang dumating ang parcel.':f.pass?'₱950 sa bookstore. Kung naiabot mo ang cash kahapon, hindi mo na ito mabibili.':'Hindi lang pera ang nawawala. Minsan, ang bagay na dapat sana ay binili ng perang iyon.']);
 return r;
}
function recap(){
 const f=S.f,lost=(f.ron?450:0)+(f.ron2?120:0)+(f.gave&&(f.cash||f.back)?1000:0)+S.g.in+(f.v1?300:0)+(f.v2?200:0)+(f.t2?300:0)+(f.t3?500:0)+(f.p2?1000:0)+(f.hp?700:0)+(f.dr||0);P.className='';
 P.innerHTML=`<div class="scroll" id="rec"><h1 tabindex="-1">${lost?`${peso(lost)} ang nawala`:'Buo ang pera mo'}</h1><p>Pumasok ka dahil sa “Kumita gamit lang ang phone mo.” Ganyan din magsimula ang mga totoong modus. Ito ang nangyari sa likod ng linggo mo.</p><ol>${story().map(([d,a,b])=>`<li><h2>${d}</h2><p>${a}</p><p>${b}</p></li>`).join('')}</ol>${S.nog?'':'<p class="hl">May kilala ka bang hindi makatigil sa pagsusugal, o ikaw mismo? Bukas 24 oras ang National Problem Gambling Helpline: <a href="tel:+63282489568">(02) 8248-9568</a>.</p>'}<div class="guide"><button class="btn q" data-a="alerts">Mga bagong modus ngayon</button><a class="btn" href="/gabay.html">Paano umiwas, at ano ang gagawin kung naloko</a>${get('btn q')}</div><div class="nx"><h2>Susunod: Unang trabaho</h2><p>Graduate ka na. May 40 kang application at isang nag-reply agad.</p><button class="btn" data-a="again">Ulitin ang linggo</button></div></div>`;
 $('h1').focus({preventScroll:true});
}
function intro(){P.className='hook';P.dataset.app='';P.innerHTML=`<img src="/img/hook.jpg" alt="Phone na sunod-sunod ang pumapasok na pera"><div class="hk"><h1>Kumita gamit lang ang phone mo</h1><p>May ${peso(S.cash+S.sukli)} kang puhunan at tatlong araw. Magkano ang aabutin mo?</p><button class="gold" data-a="start">Simulan ang kita</button><button class="lk" data-a="nog">Laruin nang walang sugal</button><p class="fp">Laro ito at play money lang. Hindi lahat ng kausap mo rito ay totoo.</p></div>`}
const act={start(){day_(0)},nog(){S.nog=1;act.start()},sleep,exam:()=>exam(S.f.order==='good'),store(){S.cash-=950;exam(true)},
 async other(){S.scr='away';dark('<p>Biyernes, 10:20 AM.</p><p>Ibang phone.</p>');await wait(2600);S.scr='other';S.oth=null;draw()},recap(){S.scr='recap';draw()},alerts(){S.f.end=1;S.scr='on';S.app='alerts';draw()},again(){timers.forEach(clearTimeout);busy.clear();typing.clear();rolling=0;S=fresh();try{localStorage.removeItem(KEY)}catch{}intro()},async install(){if(!offer)return;const o=offer;offer=null;await o.prompt();await o.userChoice;refresh()}};
P.addEventListener('click',e=>{
 try{ac??=new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume()}catch{}
 const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;
 if(d.a)act[d.a]();
 else if(d.go){if(d.go==='lock')S.scr='lock';else if(d.go==='end'){delete S.f.end;S.scr='recap'}else{S.scr='on';if(d.go!==S.app&&/^(slot|color)$/.test(d.go))S.g.msg='';S.app=d.go}draw()}
 else if(d.oth!==undefined){S.oth=d.oth===''?null:+d.oth;if(d.oth!=='')(S.f.seen??=[]).push(+d.oth);draw()}
 else if('pay' in d)pay();
 else if('roll' in d)roll();
 else if(d.bet){S.g.bet=+d.bet;beep(500,.05,.05);draw()}
 else if(d.pick){S.g.pick=d.pick;beep(500,.05,.05);draw()}
 else if(d.in)cashin(+d.in);
 else if('out' in d)cashout();
 else if('lock' in d)b.querySelector('small').textContent='Mag-cash in ng ₱5,000';
 else if(d.say)say(S.app.split(':')[1],+d.say);
 else if(d.chat){const t=thread(d.chat);if(!t.n)t.n='a';S.app='chat:'+d.chat;draw()}
 else if(d.like){flip('lk',d.like);draw()}
 else if(d.share){flip('sh',d.share);draw()}
 else if(d.send)sendAlert(+d.send,b);
 else if(d.web)web(+d.web);
 else if(d.buy){const g=goods[d.buy];credit('PALENGKE, '+g.shop,-g.p);S.f.order=d.buy==='hub'?'good':d.buy;draw()}
 else if(d.rep){const t=S.tx[d.rep];if(t.n==='LORNA D.'){S.f.reported=1;S.sukli-=1000;t.rep='Naka-hold ang ₱1,000 habang tinitingnan namin. Huwag muna itong ibalik o ibigay kahit kanino.'}else t.rep=t.n[1]==='*'?'Natanggap ang report. Susubukan naming habulin ang pera, pero walang kasiguruhan.':'Natanggap ang report mo.';draw()}
});
/* progress stays in this browser. Leaving in the middle of a black screen resumes at the next real one. */
function save(){if(S.day<0)return;try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}}
function boot(){
 let d;try{localStorage.removeItem('modus-v1');d=JSON.parse(localStorage.getItem(KEY))}catch{}
 try{
  if(!(d?.day>=0&&d.day<3&&d.th&&d.g&&d.tx&&d.scr))return intro();
  S=d;if(S.f.end){delete S.f.end;S.scr='recap'}if(S.scr==='away'){if(S.next)return day_(S.next);S.scr=S.f.pass===undefined?'lock':'other'}
  draw();if(S.scr==='on'||S.scr==='lock'){schedule();if(S.f.wd&&!S.th.mia)deliver('mia','a');if(S.f.code&&!S.f.lock&&S.f.dr===undefined)watch(S.th.sukli?.n!=='dev')}
 }catch{act.again()}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)save()});addEventListener('pagehide',save);
boot();
/* updates: look for one whenever the app comes back, and switch at a quiet moment */
if('serviceWorker'in navigator){
 const sw=navigator.serviceWorker,had=!!sw.controller;let stale=0;
 const swap=()=>{if(stale&&(document.hidden||S.scr==='intro'||S.scr==='lock')){stale=0;save();location.reload()}};
 sw.register('/sw.js').then(r=>document.addEventListener('visibilitychange',()=>{if(document.hidden)swap();else r.update().catch(()=>{})})).catch(()=>{});
 sw.addEventListener('controllerchange',()=>{if(had){stale=1;swap()}});
}
}
