{
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),AB='ABCD',calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const wait=ms=>new Promise(r=>setTimeout(r,calm?Math.min(ms,250):ms));
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem('yyl:'+k))??d}catch{return d}},keep=(k,v)=>{try{v===null?localStorage.removeItem('yyl:'+k):localStorage.setItem('yyl:'+k,JSON.stringify(v))}catch{}};

/* 難度設定在 config.js */
const TIERS=window.TIERS;
TIERS.forEach(t=>{t.need=Math.ceil(t.n*t.rate-1e-9);});
const EL='木土水火金',C={金:'#8a6a12',木:'#2f6b3c',水:'#1f5a8c',火:'#c42d1a',土:'#7a5230',光:'#a8780a',暗:'#3a2450',癒:'#1f7a5c',蓄:'#24405f'};
const SP={光:{c:2,x:1.8,t:'傷害 1.8 倍'},暗:{c:3,x:2.6,t:'2.6 倍，但下次答錯多碎一枚'},癒:{c:2,x:.5,t:'補一枚勾玉'},蓄:{c:1,x:.5,t:'下一擊 2.5 倍'}};
/* ------------------------------------------------------------------ */

let Q={},G={},S=null,busy=false,sel=-1,mute=load('mute',false);
const tier=()=>TIERS[S.d],cur=()=>Q[S.queue[0]],save=()=>keep('save',S);
const show=v=>{for(const i of['home','battle','page'])$(i).hidden=i!==v;if(v!=='battle')$('panel').innerHTML='';if(v!=='page')$('page').innerHTML='';$('sheet').hidden=true;scrollTo(0,0)};
const mix=a=>{a=[...a];for(let i=a.length;i-->1;){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};

/* 出題：優先沒看過的題目，歷史、地理、公民平均分配，同一題組排在一起 */
function draw(t){
 const seen=load('seen',{}),take=(list,n)=>{
  const by={};for(const q of mix(list).sort((a,b)=>(seen[a.id]||0)-(seen[b.id]||0)))(by[q.s]??=[]).push(q);
  const out=[],k=mix(Object.keys(by));for(let i=0;out.length<n&&k.some(s=>by[s].length);i++){const q=by[k[i%k.length]].shift();if(q)out.push(q)}return out};
 const all=Object.values(Q).filter(q=>q.p>=t.lo&&q.p<t.hi);
 const qs=t.core?[...take(all.filter(q=>q.p<t.core),t.coreN),...take(all.filter(q=>q.p>=t.core),t.n-t.coreN)]:take(all,t.n);
 const m=mix(qs),out=[];for(const q of m)if(!out.includes(q))q.g?out.push(...m.filter(x=>x.g===q.g).sort((a,b)=>a.n-b.n)):out.push(q);
 return out.map(q=>q.id)}

/* ---------- 音效 ---------- */
let ac;const tone=(f,t,d,type='sine',v=.2,to)=>{if(mute||!ac)return;const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime+t;o.type=type;o.frequency.setValueAtTime(f,n);if(to)o.frequency.exponentialRampToValueAtTime(to,n+d);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(g).connect(ac.destination);o.start(n);o.stop(n+d)};
const hiss=(t,d,f,v=.18)=>{if(mute||!ac)return;const b=ac.createBuffer(1,ac.sampleRate*d,ac.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*(1-i/a.length)**2;const s=ac.createBufferSource(),q=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;q.type='bandpass';q.frequency.value=f;g.gain.value=v;s.connect(q).connect(g).connect(ac.destination);s.start(ac.currentTime+t)};
const drum=(t=0,v=.5)=>{tone(130,t,.4,'sine',v,46);hiss(t,.08,900,.12)};
const SND={ok(){[587,784,1047].forEach((f,i)=>tone(f,i*.07,.5,'triangle',.13))},no(){tone(196,0,.5,'sawtooth',.07,82);drum(.32,.55)},hit(){hiss(0,.3,2400,.2);drum(.34,.6)},win(){[392,523,587,784,1047].forEach((f,i)=>tone(f,.1+i*.13,.9,'triangle',.14));drum();drum(.4);drum(.8,.7)},fall(){tone(220,0,1.4,'triangle',.16,55);drum(.5)}};
addEventListener('pointerdown',()=>{try{ac??=new(window.AudioContext||webkitAudioContext)();ac.state==='suspended'&&ac.resume()}catch{}},{passive:true});

/* ---------- 咒術特效 ---------- */
const cv=$('fx'),cx=cv.getContext('2d');
function anim(ms,fn){return new Promise(done=>{const b=cv.getBoundingClientRect(),r=Math.min(2,devicePixelRatio||1),W=b.width,H=b.height;cv.width=W*r;cv.height=H*r;if(calm||!W)return done();const t0=performance.now();(function f(n){const t=Math.min(1,(n-t0)/ms);cx.setTransform(r,0,0,r,0,0);cx.clearRect(0,0,W,H);fn(t,W,H);if(t<1)requestAnimationFrame(f);else{cx.clearRect(0,0,W,H);done()}})(t0)})}
const spot=i=>{const a=$(i).getBoundingClientRect(),b=$('stage').getBoundingClientRect();return[a.left-b.left+a.width/2,a.top-b.top+a.height/2,a.height]};
const rnd=(a,b)=>a+Math.random()*(b-a),line=(p,w,c,al=1)=>{cx.globalAlpha=Math.max(0,al);cx.strokeStyle=c;cx.lineWidth=w;cx.lineCap='round';cx.lineJoin='round';cx.beginPath();p.forEach((q,i)=>i?cx.lineTo(q[0],q[1]):cx.moveTo(q[0],q[1]));cx.stroke();cx.globalAlpha=1};
const dot=(x,y,r,c,al=1)=>{cx.globalAlpha=Math.max(0,al);cx.fillStyle=c;cx.beginPath();cx.arc(x,y,Math.max(0,r),0,7);cx.fill();cx.globalAlpha=1};
const PF={},puff=(x,y,r,c,al=1)=>{if(r<1||al<=0)return;const s=PF[c]??=(()=>{const k=document.createElement('canvas');k.width=k.height=64;const g=k.getContext('2d'),d=g.createRadialGradient(32,32,2,32,32,32);d.addColorStop(0,c);d.addColorStop(.35,c+'cc');d.addColorStop(1,c+'00');g.fillStyle=d;g.fillRect(0,0,64,64);return k})();cx.globalAlpha=Math.min(1,al);cx.drawImage(s,x-r,y-r*1.5,r*2,r*3);cx.globalAlpha=1};
const ofuda=(x,y,a,k,s=1)=>{cx.save();cx.translate(x,y);cx.rotate(a);cx.scale(s,s);cx.fillStyle='#fbf5e2';cx.strokeStyle='#17161a';cx.lineWidth=2;cx.fillRect(-13,-26,26,52);cx.strokeRect(-13,-26,26,52);cx.fillStyle='#c42d1a';cx.font='24px Boku,serif';cx.textAlign='center';cx.textBaseline='middle';cx.fillText(k,0,2);cx.restore()};
async function spell(k){
 const[mx,my,mh]=spot('mage'),[ex,ey,eh]=spot('mon'),sx=mx+mh*.38,sy=my-mh*.3,P=Array.from({length:64},()=>({a:rnd(0,6.28),r:rnd(.2,1),s:rnd(.5,1.4),d:rnd(0,.35),x:rnd(-1,1),y:rnd(-1,1)}));
 await anim(340,t=>{const e=t*t*(3-2*t);for(let i=4;i--;){const u=Math.max(0,e-i*.06);cx.globalAlpha=1-i*.24;ofuda(sx+(ex-sx)*u,sy+(ey-sy)*u-Math.sin(u*3.14)*44,u*9,k,.9)}cx.globalAlpha=1});
 const R=eh*.5,ph=(t,p)=>Math.max(0,Math.min(1,(t-p.d)/(1-p.d)));
 const F={
 火:t=>{P.forEach((p,i)=>{const u=ph(t,p),x=ex+p.x*R*.85*(1-u*.55)+Math.sin(u*8+p.a)*10,y=ey+R*.95-u*R*2.5*p.r;puff(x,y,(1-u*.8)*R*.34*p.s,i%3?'#d8341d':'#7c160c',1-u*u)});cx.globalCompositeOperation='lighter';P.forEach((p,i)=>{if(i%2)return;const u=ph(t,p),x=ex+p.x*R*.5*(1-u*.6)+Math.sin(u*9+p.a)*7,y=ey+R*.85-u*R*1.9*p.r;puff(x,y,(1-u)*R*.24*p.s,'#ffb13b',.8*(1-u))});cx.globalCompositeOperation='source-over'},
 水:t=>{for(let i=0;i<7;i++){const u=t*1.5-i*.09;if(u<0||u>1.2)continue;const x=ex-R*1.7+u*R*2.6;for(let j=0;j<4;j++){cx.globalAlpha=.9*(1.2-u);cx.strokeStyle=['#e9f3f8','#4f93c0','#1f5a8c','#123a5e'][j];cx.lineWidth=7-j;cx.beginPath();cx.arc(x-j*9,ey+R*.35-i*12,R*(.62-j*.12),3.4,6.5);cx.stroke()}}cx.globalAlpha=1;P.forEach(p=>dot(ex+p.x*R*1.2*t,ey-Math.sin(t*3.1)*R*p.r*1.3+t*t*R*.8,5*p.s,'#dff0f8',1-t))},
 木:t=>{for(let i=0;i<6;i++){const u=Math.min(1,t*1.7),q=[];for(let s=0;s<=u;s+=.05)q.push([ex+(i-2.5)*R*.3+Math.sin(s*7+i)*R*.22,ey+R-s*R*(1.5+i%3*.25)]);if(q.length>1)line(q,8-i%3*2,i%2?'#1e4a29':'#3b7d45',1-Math.max(0,t-.7)*3.3)}P.forEach(p=>{const u=ph(t,p);cx.save();cx.translate(ex+Math.cos(p.a+u*3)*R*p.r*1.2*u,ey+Math.sin(p.a+u*3)*R*p.r*1.2*u);cx.rotate(p.a+u*6);cx.globalAlpha=1-u;cx.fillStyle=p.x>0?'#5d9b4c':'#24532e';cx.beginPath();cx.ellipse(0,0,12*p.s,5*p.s,0,0,7);cx.fill();cx.restore()});cx.globalAlpha=1},
 金:t=>{for(let i=0;i<6;i++){const u=(t-i*.09)/.3;if(u<0)continue;const a=-.9+i*.62+(i%2?2.2:0),k=Math.min(1,u),L=R*1.5,x0=ex-Math.cos(a)*L,y0=ey-Math.sin(a)*L,al=1-Math.max(0,u-1)*.7;line([[x0,y0],[x0+Math.cos(a)*2*L*k,y0+Math.sin(a)*2*L*k]],11,'#d9a92e',al*.7);line([[x0,y0],[x0+Math.cos(a)*2*L*k,y0+Math.sin(a)*2*L*k]],4,'#fffbe8',al)}P.forEach(p=>dot(ex+Math.cos(p.a)*R*1.4*t*p.r,ey+Math.sin(p.a)*R*1.4*t*p.r,3*p.s,'#ffe48a',1-t))},
 土:t=>P.slice(0,30).forEach(p=>{const u=ph(t,p),x=ex+p.x*R,y=ey-R*1.7+Math.min(1,u*1.5)**2*R*(2.2+p.y*.3),z=17*p.s*(1-Math.max(0,u-.75)*4);cx.save();cx.translate(x,y);cx.rotate(p.a+u*4);cx.fillStyle=['#5a3d24','#8a6440','#3a2716'][p.a*3|0]||'#5a3d24';cx.beginPath();for(let i=0;i<7;i++){const g=i*.9,h=z*(1+.28*Math.sin(p.a*9+i*2.4));cx.lineTo(Math.cos(g)*h*1.15,Math.sin(g)*h)}cx.closePath();cx.fill();cx.strokeStyle='#17161a';cx.lineWidth=2;cx.stroke();cx.restore();if(u>.6)puff(x+p.y*30*u,y+14,34*p.s*u,'#b89a72',.8*(1-u))}),
 光:t=>{for(let i=0;i<9;i++){const a=(i-4)*.13,w=26*(1-Math.abs(t-.45)*1.6);if(w>0)line([[ex+a*60,-20],[ex+a*R*3.2,ey+R*1.1]],w,i%2?'#fff6cf':'#ffdc7a',.55)}puff(ex,ey,R*1.5*Math.sin(t*3.14),'#fff3c4',.95);P.forEach(p=>dot(ex+p.x*R*1.2,ey+R-t*R*2.2*p.r,4*p.s,'#fff',1-t))},
 暗:t=>{P.forEach(p=>{const u=Math.min(1,t*1.35),d=(1-u)*R*2.4*p.r+(t>.75?(t-.75)*R*5*p.r:0),a=p.a+u*7;dot(ex+Math.cos(a)*d,ey+Math.sin(a)*d*.8,26*p.s*(t>.75?(1-t)*4:.5+u*.6),p.x>0?'#0b0910':'#3a2450',.9)});puff(ex,ey,R*1.2*Math.sin(t*3.14),'#1a0f28',.8);if(t>.7)dot(ex,ey,R*1.6*(t-.7)*3.3,'#6a3f92',1-(t-.7)*3.3)},
 癒:t=>{P.forEach(p=>{const u=ph(t,p);dot(mx+p.x*mh*.4,my+mh*.5-u*mh*1.1*p.r,8*p.s*(1-u),p.y>0?'#8fe0b8':'#f7fff6',1-u)});slash(t)},
 蓄:t=>{const r=mh*.5*Math.min(1,t*2),q=[];for(let i=0;i<6;i++)q.push([mx+Math.sin(i*4*Math.PI/5+t*2)*r,my+mh*.1-Math.cos(i*4*Math.PI/5+t*2)*r]);line(q,5,'#8fc3ff',1.2-t);cx.globalAlpha=Math.max(0,1.1-t);cx.beginPath();cx.arc(mx,my+mh*.1,r*1.06,0,7);cx.stroke();cx.globalAlpha=1;slash(t)}};
 const slash=t=>{const u=Math.min(1,t*2.4);line([[ex-R*.6,ey-R*.5],[ex-R*.6+R*1.2*u,ey-R*.5+R*u]],7,'#fff',1-t)};
 await anim(780,F[k])}
const claw=()=>{const[x,y,h]=spot('mage');return anim(520,t=>{for(let i=0;i<3;i++){const u=Math.min(1,Math.max(0,t*3-i*.35));line([[x+h*.45-i*20,y-h*.42],[x+h*.45-i*20-h*.62*u,y-h*.42+h*.85*u]],9,'#17161a',1.2-t);line([[x+h*.45-i*20,y-h*.42],[x+h*.45-i*20-h*.62*u,y-h*.42+h*.85*u]],4,'#e8452c',1.2-t)}})};
const burst=()=>{const[x,y,h]=spot('mon'),P=Array.from({length:90},()=>({a:rnd(0,6.28),r:rnd(.2,1.6),s:rnd(3,20)}));return anim(1300,t=>{const e=1-(1-t)**3;P.forEach(p=>dot(x+Math.cos(p.a)*h*p.r*e,y+Math.sin(p.a)*h*.7*p.r*e+t*t*60,p.s*(1-t),p.s>15?'#c42d1a':'#111015',1-t*t))})};
const play=(id,c)=>{const e=$(id);e.classList.remove(c);void e.offsetWidth;e.classList.add(c);if(!'dead fall'.includes(c))setTimeout(()=>e.classList.remove(c),1300)};

/* ---------- 畫面元件 ---------- */
const tama=(on,c)=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a8 8 0 0 1 8 9c-1 7-8 11-14 11 4-2 6-4 6-6a7 7 0 0 1 0-14Z" fill="${on?c:'none'}" stroke="${on?'#fff':'#ffffff99'}" stroke-width="1.6"/><circle cx="12.5" cy="9" r="2" fill="${on?'#fff':'none'}"/></svg>`;
function hud(){const t=tier(),left=Math.max(0,t.need-S.hits);
 $('stage').style.backgroundImage=`url(art/${t.bg}.webp)`;const m=`art/${t.art}.webp`;if(!$('monimg').src.endsWith(m))$('monimg').src=m;
 $('mname').textContent=t.mon;$('mhp').textContent=S.down?'已收服':`再答對 ${left} 題`;$('hp').style.transform=`scaleX(${left/t.need})`;
 $('tick').style.background=`repeating-linear-gradient(90deg,#0000 0 calc(${100/t.need}% - 1.5px),#0b0a0e 0 ${100/t.need}%)`;
 $('hearts').innerHTML='勾玉 '+(S.round===2?'不滅':Array.from({length:t.hp},(_,i)=>tama(i<S.hp,'#d8341d')).join(''));$('hearts').title=`勾玉 ${S.hp}`;
 $('mp').innerHTML='靈力 '+Array.from({length:5},(_,i)=>tama(i<S.mp,'#3f8fd0')).join('');
 $('elm').hidden=!!S.down;$('elm').innerHTML=`妖怪屬<b>${S.el}</b>`;$('snd').textContent=mute?'靜音':'有聲'}
const figs=(f,alt)=>(f||[]).map(([s,w,h,g])=>{const r=h/w,mw=g?420:r>1.15?300:r>.8?380:r>.42?520:700;return`<button class="fig" style="max-width:${mw}px" data-z="${s}" aria-label="放大附圖"><img src="img/${s}" width="${w}" height="${h}" alt="${alt}" loading="lazy"></button>`}).join('');
function body(q,o={}){const g=q.g&&G[q.g],alt=`${q.y} 年第 ${q.n} 題附圖`;
 const pas=g?`<details class="pass" ${o.fold?'':'open'}><summary>題組短文</summary>${g.t.split('\n').map(p=>`<p>${esc(p)}</p>`).join('')}${figs(g.f,alt)}</details>`:'';
 const ops=[0,1,2,3].map(i=>{let c='',tag='';if(o.reveal){if(i===q.a){c='ok';tag='正確答案'}else if(i===o.pick){c='no';tag='你選的'}}else if(o.out===i){c='no';tag='上次選的'}
  return`<button class="opt ${c}" data-o="${i}" ${o.reveal?'disabled':`aria-pressed="${sel===i}"`}><i>${AB[i]}</i><span>${q.o?esc(q.o[i]):''}${tag?`<span class="tag">${tag}</span>`:''}</span></button>`}).join('');
 return`<div class="meta">${o.head||''}<span>${q.y} 年會考第 ${q.n} 題</span><span>${q.s}</span></div>${pas}${q.q.split('\n').map(p=>`<p class="stem">${esc(p)}</p>`).join('')}${figs(q.f,alt)}<div class="opts ${q.o?'':'im'}">${ops}</div>`}
const why=q=>`<div class="exp"><h3>解析<small>AI 撰寫</small></h3><p>${esc(q.e)}</p><p class="n">考點：${esc(q.k)}。<br>全國 ${q.p}% 考生答對，最多人誤選 ${AB[q.w[0]]}（${q.w[1]}%）。</p></div>`;
const sheet=h=>{$('sheet').innerHTML=h;$('sheet').hidden=false;$('sheet').scrollTop=0};
const ask=h=>{$('dlg').innerHTML=h;$('dlg').open||$('dlg').showModal()};

/* ---------- 戰鬥流程 ---------- */
function question(){sel=-1;busy=false;S.step='q';save();$('sheet').hidden=true;const q=cur(),t=tier(),no=t.n-S.queue.length+1,prev=S.last&&Q[S.last];
 const h=S.round===2?`<b>第二輪</b><span>還有 ${S.queue.length} 題可打</span>`:`<b>第 ${no} 題</b><span>共 ${t.n} 題${S.down?'・追擊':''}</span>`;
 $('panel').innerHTML=body(q,{head:h,fold:prev&&prev.g&&prev.g===q.g,out:S.round===2&&S.pick[q.id]!==undefined?S.pick[q.id]:-1})+`<div class="dock"><button class="go" id="send" disabled>選一個答案</button></div>`;hud()}
async function send(){if(sel<0||busy)return;busy=true;const q=cur(),ok=sel===q.a,isNew=S.first[q.id]===undefined;
 if(isNew)S.first[q.id]=ok?1:0;if(!ok||isNew)S.pick[q.id]=sel;S.last=q.id;
 if(isNew){const s=load('seen',{});s[q.id]=(s[q.id]||0)+1;keep('seen',s)}
 $('send').disabled=true;scrollTo({top:0,behavior:calm?'auto':'smooth'});
 if(ok){if(!isNew)S.fixed[q.id]=1;S.streak++;S.best=Math.max(S.best,S.streak);S.mp=Math.min(5,S.mp+(S.streak>=3?2:1));SND.ok();
  if(S.down){S.score+=150;S.queue.shift();S.step='q';sheet(`<h2>答對了</h2><p class="t">追擊成功，咒力加 150。</p><button class="go" data-a="next">${S.queue.length?'下一題':'看結算'}</button>`);save();busy=false;return}
  S.step='spell';save();hud();spells();busy=false;return}
 S.streak=0;const hurt=S.round===1&&!S.down?(S.curse?2:1):0;S.curse=0;S.hp=Math.max(0,S.hp-hurt);S.queue.shift();
 const again=S.round===2&&!S.down;if(again)S.queue.push(q.id);else S.wrong.push(q.id);
 const dead=S.round===1&&!S.down&&S.hp<=0;S.step=dead?'review':'after';save();
 if(!S.down){SND.no();play('mon','atk');await wait(380);play('stage','quake');play('mage',dead?'fall':'hurt');await claw()}hud();
 if(dead){SND.fall();await wait(700);sheet(`<h2>勾玉碎光了</h2><p class="t">先別急，把答錯的題目看懂，就能復活再戰。</p><button class="go" data-a="review">回顧錯題</button>`)}
 else if(again){$('panel').innerHTML=body(q,{reveal:1,pick:sel,fold:1})+why(q)+`<div class="dock"><button class="go" data-a="next">看懂了，等一下再考一次</button></div>`}
 else sheet(`<h2>答錯了</h2><p class="t">${S.down?'這題先記下，結算後再訂正。':`妖怪反擊，碎了 ${hurt} 枚勾玉。這題先記下，之後一起看解析。`}</p><button class="go" data-a="next">${S.queue.length?'下一題':'繼續'}</button>`);busy=false}
function spells(){const c=(k,x)=>{const s=SP[k],off=s&&S.mp<s.c;return`<button class="sp" style="--c:${C[k]}" data-s="${k}" ${off?'disabled':''} aria-label="${k}，${x.replace('<br>','，')}"><b>${k}</b><span>${x}</span></button>`};
 sheet(`<h2>答對了，選一張咒符</h2><p class="t">妖怪現在屬<b>${S.el}</b>。金剋木，木剋土，土剋水，水剋火，火剋金。${S.buff?'蓄力中，這一擊 2.5 倍！':''}</p><div class="cards">${[...'金木水火土'].map(k=>c(k,'免靈力')).join('')}</div><div class="cards s">${Object.keys(SP).map(k=>c(k,`${SP[k].c} 靈力<br>${SP[k].t}`)).join('')}</div>`)}
async function cast(k){if(busy)return;busy=true;const s=SP[k],t=tier();let x,note='';
 if(s){S.mp-=s.c;x=s.x;if(k==='癒'&&S.round===1)S.hp=Math.min(t.hp,S.hp+1);if(k==='暗')S.curse=1}
 else{const beats=EL[(EL.indexOf(k)+1)%5]===S.el,weak=EL[(EL.indexOf(S.el)+1)%5]===k;x=beats?1.6:weak?.7:1;note=beats?'剋中屬性！':weak?'被屬性剋制':''}
 if(S.buff&&k!=='蓄'){x*=2.5;note=note||'蓄力一擊！'}S.buff=k==='蓄'?1:0;
 if(S.streak>=3)note=(note?note+' ':'')+S.streak+' 連擊';const d=Math.round(100*x*(1+Math.min(10,S.streak-1)*.1));
 S.score+=d;S.hits++;S.queue.shift();if(S.hits%3===0)S.el=mix([...EL].filter(e=>e!==S.el))[0];S.step='after';save();
 $('sheet').hidden=true;$('kan').textContent=k;play('kan','on');play('mage','cast');SND.hit();await spell(k);play('mon','hit');play('stage','quake');$('dmg').innerHTML=`${d}<small>${note}</small>`;play('dmg','on');hud();await wait(850);busy=false;next()}
async function next(){const t=tier();
 if(S.hits>=t.need&&!S.down){S.down=1;busy=true;SND.win();play('mon','dead');hud();save();await burst();await wait(300);busy=false;
  const left=S.queue.filter(i=>S.first[i]===undefined).length;S.queue=S.queue.filter(i=>S.first[i]===undefined);
  if(left){S.step='ask';save();return sheet(`<h2>收服${t.mon}了！</h2><p class="t">已經達到過關標準。還有 ${left} 題沒做，要練完嗎？追擊時答錯不會受傷。</p><div class="acts" style="margin-bottom:0"><button class="go" data-a="chase">把 ${left} 題練完</button><button class="alt" data-a="result">直接看結算</button></div>`)}
  return result()}
 if(!S.queue.length)return S.down?result():tired();question()}
function tired(){S.step='review';save();sheet(`<h2>題目用完了，妖怪還在</h2><p class="t">把答錯的題目看懂，再回來補上最後幾擊。</p><button class="go" data-a="review">回顧錯題</button>`)}

/* ---------- 回顧：看完全部錯題才能復活 ---------- */
function review(){S.step='review';S.rv??=0;save();show('page');const L=S.wrong,i=Math.min(S.rv,L.length-1),q=Q[L[i]],end=i===L.length-1;
 $('page').innerHTML=`<h2>回顧錯題</h2><p class="lead">第 ${i+1} 題，共 ${L.length} 題。全部看完就能復活。</p><div class="prog"><i style="width:${(i+1)/L.length*100}%"></i></div>${body(q,{reveal:1,pick:S.pick[q.id]})}${why(q)}${i?'<button class="quiet" data-a="rvback">回上一題</button>':''}<div class="dock"><button class="go" data-a="${end?'revive':'rvnext'}">${end?'我懂了，復活再戰':'下一題'}</button></div>`}
function revive(){S.round=2;S.queue=[...S.queue,...S.wrong];S.wrong=[];S.rv=0;S.curse=0;S.streak=0;S.mp=Math.max(2,S.mp);enter();sheet(`<h2>復活！第二輪</h2><p class="t">你現在不會再倒下。先打完剩下的題目，再重考剛才的錯題，答錯的會排到最後，直到收服妖怪。</p><button class="go" data-a="next">再戰</button>`)}
function enter(){show('battle');for(const i of['mon','mage'])$(i).className='';if(S.down)$('mon').className='dead';hud()}

/* ---------- 結算與訂正 ---------- */
const todo=()=>Object.keys(S.first).filter(i=>!S.first[i]&&!S.fixed[i]);
function result(){S.step='result';const t=tier(),ids=Object.keys(S.first),n=ids.length,f=ids.filter(i=>S.first[i]).length,fx=ids.filter(i=>S.first[i]||S.fixed[i]).length,p=f/n,re=S.round===2;
 const rank=re?'陰陽生':p>=.95?'陰陽頭':p>=.88?'陰陽博士':'陰陽師',lv=['陰陽生','陰陽師','陰陽博士','陰陽頭'],best=load('best',{});
 if(!S.logged){S.logged=1;const b=best[t.id];if(!b||lv.indexOf(rank)>lv.indexOf(b.r)||rank===b.r&&S.score>b.s)best[t.id]={r:rank,s:S.score};keep('best',best)}save();show('page');
 const left=todo().length,sb=['歷史','地理','公民'].map(s=>{const a=ids.filter(i=>Q[i].s===s),b=a.filter(i=>S.first[i]).length;return a.length?`<div><b>${s}</b><i><u style="width:${b/a.length*100}%"></u></i><span>${b} / ${a.length} 題</span></div>`:''}).join('');
 $('page').innerHTML=`<div class="win" style="background-image:url(art/${t.bg}.webp)"><div><div><h2>收服${t.mon}</h2><p>${t.lv}${re?'，復活後過關':'，一口氣過關'}</p></div><b class="seal">${rank}</b></div></div>
 <div class="nums"><div><b>${Math.round(p*100)}%</b><span>第一次作答正確率</span></div><div><b>${Math.round(fx/n*100)}%</b><span>訂正後正確率</span></div><div><b>${S.score.toLocaleString()}</b><span>咒力總分</span></div><div><b>${S.best}</b><span>最高連續答對</span></div></div>
 <div class="sub3">${sb}</div>
 <div class="acts">${left?`<button class="go" data-a="fix">訂正 ${left} 題錯題</button>`:f<n?'<p><b>錯題都訂正完了，做得好。</b></p>':'<p><b>全部一次答對，太厲害了。</b></p>'}<button class="${left?'alt':'go'}" data-a="again">再戰一場</button><button class="alt" data-a="home">回首頁</button></div>
 <h2>這一場的解析</h2><p class="lead">點開可以看題目和解析。</p>${[...ids].sort((a,b)=>S.first[a]-S.first[b]).map(i=>{const q=Q[i],o=S.first[i];return`<details class="li" data-i="${i}"><summary><b class="${o?'y':'x'}">${o?'○':S.fixed[i]?'△':'✕'}</b><span>${esc(q.q)}</span></summary><div></div></details>`}).join('')}`}
function fix(){if(!S.fq?.length){S.fq=null;return result()}S.step='fix';sel=-1;save();show('page');const q=Q[S.fq[0]];
 $('page').innerHTML=`<h2>訂正</h2><p class="lead">還有 ${S.fq.length} 題。再想一次，答完就會出現解析。</p>${body(q,{out:S.pick[q.id]})}<div class="dock"><button class="go" id="send" data-fix="1" disabled>選一個答案</button></div>`}
function fixSend(){if(sel<0)return;const q=Q[S.fq.shift()],ok=sel===q.a;if(ok){S.fixed[q.id]=1;SND.ok()}else{S.fq.push(q.id);tone(196,0,.4,'sawtooth',.06,98)}save();scrollTo(0,0);
 $('page').innerHTML=`<h2>${ok?'訂正成功':'還差一點'}</h2><p class="lead">${ok?'看看解析，確認自己的想法對不對。':'看完解析，等一下會再考你一次。'}</p>${body(q,{reveal:1,pick:sel})}${why(q)}<div class="dock"><button class="go" data-a="fixnext">${S.fq.length?'下一題':'完成訂正'}</button></div>`}

/* ---------- 首頁 ---------- */
function home(){show('home');const best=load('best',{}),s=load('save',null);
 $('tiers').innerHTML=TIERS.map((t,i)=>`<button class="tier" data-t="${i}" style="background-image:url(art/${t.bg}.webp)"><img src="art/${t.art}.webp" alt=""><span><b>${t.lv}</b><span>${t.mon}<br>${t.n} 題，答對 ${t.need} 題過關</span></span>${best[t.id]?`<em>${best[t.id].r}</em>`:'<i></i>'}</button>`).join('');
 const on=s&&s.first&&!(s.step==='result');$('resume').hidden=!on;if(on)$('resume').innerHTML=`<button class="go" data-a="resume">繼續上次的戰鬥：${TIERS[s.d].lv}，已答 ${Object.keys(s.first).length} 題</button>`}
function brief(i){const t=TIERS[i],o=load('save',null);ask(`<h2>${t.lv}：${t.mon}</h2><p>${t.tip}</p><ul><li>共 ${t.n} 題。每答對一題就選一張咒符攻擊，答對 ${t.need} 題（${Math.round(t.rate*100)}%）就能收服妖怪。</li><li>你有 ${t.hp} 枚勾玉，答錯碎一枚，可以用「癒」補回來。</li><li>勾玉碎光時，看完錯題的解析就能復活一次，再把妖怪打倒。</li><li>妖怪的屬性會變，選對相剋的五行，咒力更高。</li>${o&&o.step!=='result'?'<li><b>開始後，上次沒打完的戰鬥會被取代。</b></li>':''}</ul><div class="acts"><button class="go" data-go="${i}">開始除妖</button><button class="alt" data-a="close">再想想</button></div>`)}
function begin(d){const t=TIERS[d];S={v:2,d,queue:draw(t),round:1,hp:t.hp,mp:1,streak:0,best:0,score:0,hits:0,el:mix(EL)[0],first:{},pick:{},fixed:{},wrong:[]};enter();question()}
function resume(){if(S.v===1){const t=tier();if(S.round===1&&S.hp>0)S.hp+=t.hp-(t.n-t.need-1);S.v=2;save()}const k=S.step;if(k==='result')return result();if(k==='fix')return fix();if(k==='review')return review();enter();if(k==='spell'){question();sel=-1;S.step='spell';save();$('send').hidden=true;spells()}else if(k==='ask'){sheet(`<h2>妖怪已經收服</h2><p class="t">還有 ${S.queue.length} 題沒做。</p><div class="acts" style="margin-bottom:0"><button class="go" data-a="chase">把題目練完</button><button class="alt" data-a="result">直接看結算</button></div>`)}else next()}
const ACT={next,review,chase:question,result,rvnext(){S.rv++;review()},rvback(){S.rv--;review()},revive,fix(){S.fq=todo();fix()},fixnext:fix,again(){const d=S.d;keep('save',null);brief(d)},home,close(){$('dlg').close()},resume(){S=load('save',null);S?resume():home()},leave(){$('dlg').close();save();home()}};

document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;
 if(d.z){zoom(d.z)}else if(d.o!==undefined){sel=+d.o;b.parentNode.querySelectorAll('.opt').forEach((x,i)=>x.setAttribute('aria-pressed',i===sel));const s=$('send');if(s){s.disabled=false;s.textContent=`確定選 ${AB[sel]}`}}
 else if(b.id==='send')d.fix?fixSend():send();else if(d.s)cast(d.s);else if(d.t)brief(+d.t);else if(d.go){$('dlg').close();const s=load('save',null);begin(+d.go)}
 else if(d.a&&!busy)ACT[d.a]();else if(b.id==='snd'){mute=!mute;keep('mute',mute);hud()}
 else if(b.id==='quit')ask('<h2>先休息一下？</h2><p style="margin:8px 0 16px">進度會存在這台裝置，下次從首頁繼續。</p><div class="acts"><button class="go" data-a="close">繼續戰鬥</button><button class="alt" data-a="leave">離開</button></div>')});
document.addEventListener('toggle',e=>{const d=e.target,i=d.dataset?.i;if(i&&d.open&&!d.lastElementChild.childElementCount)d.lastElementChild.innerHTML=body(Q[i],{reveal:1,pick:S.first[i]?undefined:S.pick[i]})+why(Q[i])},true);
addEventListener('keydown',e=>{if($('dlg').open||!$('zoom').hidden){if(e.key==='Escape')$('zoom').hidden=true;return}const i='1234'.indexOf(e.key)>=0?'1234'.indexOf(e.key):'abcd'.indexOf(e.key.toLowerCase());if(e.key.length===1&&i>=0){const o=[...document.querySelectorAll('.opt')].filter(x=>x.offsetParent&&!x.disabled)[i];if(o&&$('sheet').hidden){o.click();o.focus()}}});
/* 看大圖 */
let zw=1;const zfit=()=>{$('zimg').style.width=`${zw*100}%`;$('zimg').style.maxWidth='none'};
function zoom(s){$('zimg').src='img/'+s;zw=innerWidth>900?.7:1;zfit();$('zoom').hidden=false;$('zoom').scrollTo(0,0)}
$('zi').onclick=()=>{zw=Math.min(4,zw*1.5);zfit()};$('zo').onclick=()=>{zw=Math.max(.5,zw/1.5);zfit()};$('zx').onclick=()=>{$('zoom').hidden=true};

const start=async d=>{try{const[a,b]=await Promise.all(['questions.json','passages.json'].map(f=>fetch(f).then(r=>{if(!r.ok)throw r.status;return r.json()})));a.forEach(q=>Q[q.id]=q);b.forEach(g=>G[g.id]=g)}catch{$('foot').textContent='題庫沒有載入成功，請重新整理頁面。';return}
 if(d?.S?.first&&d.live){S=d.S;resume()}else home()};
window.claude?.hot?.snapshot?.(()=>({S,live:$('home').hidden}));
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});
}
