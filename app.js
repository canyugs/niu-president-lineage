(()=>{'use strict';
const S=window.STUDENTS,$=i=>document.getElementById(i),EMPTY=[111,114];
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const stage=$('stage'),world=$('world'),nodes=$('nodes'),lines=$('lines'),dlg=$('dlg');
let closed=new Set(),v={x:0,y:0,k:1},hit=S,view='tree',moved=false,box,pos={};
const narrow=()=>stage.clientWidth<700;
const uniq=a=>[...new Set(a)];
const opts=(s,all,a)=>{s.append(new Option(all,''));a.forEach(([v,t])=>s.append(new Option(t,v)))};
opts($('fd'),'全部學位',['碩士','博士'].map(d=>[d,d]));
opts($('fy'),'全部學年度',uniq(S.map(s=>s.year)).map(y=>[y,y+' 學年度']));
opts($('fc'),'共同指導',[['*','有共同指導'],['-','無共同指導紀錄'],...uniq(S.map(s=>s.co).filter(Boolean)).map(c=>[c,c])]);
const ST=['國圖論文系統已驗證','國圖開放資料已驗證','其他書目佐證','僅研究室網頁'];
opts($('fs'),'全部驗證狀態',ST.map(t=>[t,`${t}（${S.filter(s=>s.status===t).length}）`]));
const known=s=>s.title!=='公開資料未查得';
const active=()=>$('q').value.trim()||$('fd').value||$('fy').value||$('fc').value||$('fs').value;

function apply(){
 const q=$('q').value.trim().toLowerCase().split(/\s+/).filter(Boolean),d=$('fd').value,y=$('fy').value,c=$('fc').value,st=$('fs').value;
 hit=S.filter(s=>q.every(w=>(s.name+' '+(known(s)?s.title:'')).toLowerCase().includes(w))&&(!d||s.degree===d)&&(!y||s.year==y)&&(!st||s.status===st)&&(!c||(c==='*'?s.co:c==='-'?!s.co:s.co===c)));
 $('count').textContent=`${active()?'符合':'共'} ${hit.length} 筆／${uniq(hit.map(s=>s.name)).length} 人`;
 $('clear').hidden=!active();document.querySelectorAll('.empty').forEach(e=>e.hidden=hit.length>0);
 closed.clear();draw();home();list();
}
function years(){const m=new Map();if(!active())EMPTY.forEach(y=>m.set(y,[]));hit.forEach(s=>m.has(s.year)?m.get(s.year).push(s):m.set(s.year,[s]));return [...m].sort((a,b)=>a[0]-b[0])}
function draw(){
 const keep=document.activeElement&&document.activeElement.dataset.key;
 nodes.textContent='';lines.textContent='';pos={};
 let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
 const put=(key,cls,x,y,w,h)=>{const b=el('button','n '+cls);b.type='button';b.dataset.key=key;b.style.cssText='';Object.assign(b.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});nodes.append(b);pos[key]={x,y,w,h};x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x+w);y1=Math.max(y1,y+h);return b};
 const path=d=>{const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',d);lines.append(p)};
 const root=(x,y,w,h)=>{const b=put('root','root',x,y,w,h);b.append(el('b','','陳威戎'),el('small','','國立宜蘭大學第七任校長'));b.onclick=president};
 const year=(y,ss,x,t,w,h)=>{const b=put('y'+y,'yr'+(ss.length?'':' none'),x,t,w,h),o=!closed.has(y);b.append(el('span','',y+' 學年度'));
  if(ss.length){b.append(el('small','',`${ss.length} 筆 ${o?'−':'＋'}`));b.setAttribute('aria-expanded',o);b.onclick=()=>toggle(y)}else{b.append(el('small','','查無'));b.setAttribute('aria-disabled','true');b.title='國圖論文系統查無紀錄'}};
 const stu=(s,x,y,w,h)=>{const b=put('s'+s.id,'st'+(s.degree==='博士'?' phd':''),x,y,w,h);b.append(el('b','',s.name));if(s.co)b.append(el('small','','共同 '+s.co));b.append(el('span','g',s.degree));b.setAttribute('aria-label',`${s.name}，${s.year} 學年度${s.degree}${s.co?'，共同指導 '+s.co:''}`);b.onclick=()=>detail(s)};
 const Y=years();
 if(narrow()){
  root(0,0,350,76);let t=92,last=0;
  for(const [y,ss] of Y){year(y,ss,26,t,190,44);last=t+22;path(`M10 ${last}H26`);t+=52;
   if(!closed.has(y)&&ss.length){const a=t-8;let e;for(const s of ss){stu(s,72,t,278,44);e=t+22;path(`M48 ${e}H72`);t+=50}path(`M48 ${a}V${e}`)}t+=4}
  if(Y.length)path(`M10 76V${last}`);
 }else{
  const H=32,G=8,hs=Y.map(([y,ss])=>(closed.has(y)?1:Math.max(1,ss.length))*H+G),sum=hs.reduce((a,b)=>a+b,0);
  let acc=0,cut=Y.length;for(let i=0;i<Y.length;i++){if(acc+hs[i]/2>sum/2){cut=i;break}acc+=hs[i]}
  if(Y.length<2)cut=0;
  root(-115,-48,230,96);
  [[Y.slice(0,cut),hs.slice(0,cut),-1],[Y.slice(cut),hs.slice(cut),1]].forEach(([ys,h,d])=>{
   let t=-h.reduce((a,b)=>a+b,0)/2;
   ys.forEach(([y,ss],i)=>{const c=t+h[i]/2,yw=164,sw=236,yx=d>0?185:-185-yw;year(y,ss,yx,c-15,yw,30);
    path(`M${d*115} 0C${d*155} 0 ${d*145} ${c} ${d*185} ${c}`);
    if(!closed.has(y))ss.forEach((s,j)=>{const sy=t+G/2+j*H+H/2,a=d*(185+yw),b=d*(185+yw+50);stu(s,d>0?b:b-sw,sy-14,sw,28);path(`M${a} ${c}C${a+d*28} ${c} ${b-d*28} ${sy} ${b} ${sy}`)});
    t+=h[i]})});
 }
 box={x:x0,y:y0,w:x1-x0,h:y1-y0};
 if(keep){const k=nodes.querySelector(`[data-key="${keep}"]`);if(k)k.focus({preventScroll:true})}
}
const paint=()=>{world.style.transform=`translate(${v.x}px,${v.y}px) scale(${v.k})`};
function fit(){const p=16,b=narrow()?68:0,W=stage.clientWidth,H=stage.clientHeight-b;if(W<1||H<1)return;v.k=Math.min((W-2*p)/box.w,(H-p)/box.h,1.3);v.x=(W-box.w*v.k)/2-box.x*v.k;v.y=(H-box.h*v.k)/2-box.y*v.k;paint();moved=false}
function home(){fit();if(narrow()){const k=Math.min((stage.clientWidth-24)/box.w,1.3);if(v.k<k){v.k=k;v.x=12-box.x*k;v.y=12-box.y*k;paint()}}}
function zoom(f,x=stage.clientWidth/2,y=stage.clientHeight/2){const k=Math.max(.12,Math.min(3,v.k*f));v.x=x-(x-v.x)*k/v.k;v.y=y-(y-v.y)*k/v.k;v.k=k;moved=true;paint()}
function toggle(y){const a=pos['y'+y];closed.has(y)?closed.delete(y):closed.add(y);draw();const b=pos['y'+y];v.x+=(a.x-b.x)*v.k;v.y+=(a.y-b.y)*v.k;moved=true;paint()}
function reveal(key){const n=pos[key];if(!n)return;const l=n.x*v.k+v.x,t=n.y*v.k+v.y,r=l+n.w*v.k,b=t+n.h*v.k,W=stage.clientWidth,H=stage.clientHeight-64;if(l<0)v.x+=12-l;else if(r>W)v.x-=r-W+12;if(t<0)v.y+=12-t;else if(b>H)v.y-=b-H+12;paint()}
stage.addEventListener('focusin',e=>{stage.scrollTo(0,0);if(e.target.dataset.key&&e.target.matches(':focus-visible')){reveal(e.target.dataset.key);moved=true}});
stage.addEventListener('scroll',()=>stage.scrollTo(0,0));

const P=new Map();let start,dragged=false;
stage.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button)return;if(!P.size)dragged=false;P.set(e.pointerId,{x:e.clientX,y:e.clientY});start={x:e.clientX,y:e.clientY}});
addEventListener('pointermove',e=>{const p=P.get(e.pointerId);if(!p)return;const n={x:e.clientX,y:e.clientY};
 if(P.size===1){if(!dragged&&Math.hypot(n.x-start.x,n.y-start.y)<6)return;if(!dragged){dragged=true;stage.classList.add('drag')}v.x+=n.x-p.x;v.y+=n.y-p.y;moved=true;paint()}
 else if(P.size===2){dragged=true;const o=[...P].find(([i])=>i!==e.pointerId)[1],r=stage.getBoundingClientRect(),d0=Math.hypot(p.x-o.x,p.y-o.y)||1,d1=Math.hypot(n.x-o.x,n.y-o.y);v.x+=(n.x-p.x)/2;v.y+=(n.y-p.y)/2;zoom(d1/d0,(n.x+o.x)/2-r.left,(n.y+o.y)/2-r.top)}
 P.set(e.pointerId,n)});
const up=e=>{if(P.delete(e.pointerId)&&!P.size)stage.classList.remove('drag')};
addEventListener('pointerup',up);addEventListener('pointercancel',up);
stage.addEventListener('click',e=>{if(dragged&&e.detail){e.stopPropagation();e.preventDefault()}dragged=false},true);
stage.addEventListener('dragstart',e=>e.preventDefault());
stage.addEventListener('wheel',e=>{e.preventDefault();const r=stage.getBoundingClientRect(),dy=e.deltaMode?e.deltaY*16:e.deltaY;zoom(Math.exp(-Math.max(-120,Math.min(120,dy))*(e.ctrlKey?.01:.002)),e.clientX-r.left,e.clientY-r.top)},{passive:false});
stage.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key,key=e.target.dataset.key;let ok=true;
 if(k==='+'||k==='=')zoom(1.25);else if(k==='-')zoom(.8);else if(k==='0')fit();
 else if(key&&(k==='ArrowDown'||k==='ArrowUp')){const n=e.target[k==='ArrowDown'?'nextElementSibling':'previousElementSibling'];if(n)n.focus({preventScroll:true})}
 else if(key&&key[0]==='y'&&(k==='ArrowRight'||k==='ArrowLeft')){const y=+key.slice(1);if(e.target.onclick&&closed.has(y)===(k==='ArrowRight'))toggle(y)}
 else if(!key&&k.startsWith('Arrow')){v.x+=k==='ArrowLeft'?60:k==='ArrowRight'?-60:0;v.y+=k==='ArrowUp'?60:k==='ArrowDown'?-60:0;moved=true;paint()}
 else ok=false;if(ok)e.preventDefault()});
$('zi').onclick=()=>zoom(1.25);$('zo').onclick=()=>zoom(.8);$('fit').onclick=fit;
$('exp').onclick=()=>{closed.clear();draw();home()};$('col').onclick=()=>{closed=new Set(hit.map(s=>s.year));draw();home()};

function list(){$('rows').replaceChildren(...hit.map(s=>{const li=el('li'),b=el('button',s.degree==='博士'?'phd':'');b.type='button';b.append(el('span','y',s.year+' 學年度'),el('span','n1',s.name),el('span','d',s.degree),el('span','t'+(known(s)?'':' miss'),known(s)?s.title:'題目未查得'),el('span','c',s.co?'共同指導 '+s.co:''),el('span','v',s.status));b.onclick=()=>detail(s);li.append(b);return li}))}
const link=(u,t)=>{const a=el('a','',t||u);a.href=u;a.target='_blank';a.rel='noopener noreferrer';return a};
function show(title,items,extra){const h=el('h2','',title);h.id='dt';const dl=el('dl');items.forEach(([k,...x])=>{const d=el('dd');d.append(...x);dl.append(el('dt','',k),d)});$('db').replaceChildren(h,...(extra||[]),dl);if(!dlg.open)dlg.showModal();dlg.scrollTop=0}
function detail(s){
 const mates=S.filter(o=>o.name===s.name&&o.id!==s.id).map(o=>{const b=el('button','jump',`查看${o.degree}紀錄（${o.year} 學年度）`);b.type='button';b.onclick=()=>{detail(o);$('x').focus()};return b});
 const note=s.note?s.note.split(/(https?:\/\/[^\s）]+)/).map(p=>/^https?:/.test(p)?link(p):p):['無'];
 show(s.name,[['畢業學年度',s.year+' 學年度'],['學位',s.degree],['學校',s.school],['系所',s.dept],['論文題目',s.title],['指導教授',s.adv],['共同指導教授',s.co||'無紀錄'],['驗證狀態',s.status+'（2026-12-26 查核）',el('br'),link(s.url,'開啟國家圖書館論文頁')],['其他佐證',s.evurl?link(s.evurl,s.ev):'無'],['備註',...note]],mates)}
function president(){show('陳威戎',[['現職','國立宜蘭大學第七任校長（2024-08-01 就任）'],['教職','生物技術與動物科學系特聘教授，2005 年 2 月起任教'],['指導紀錄','碩士 54 筆、博士 3 筆，合計 56 人，全部經國家圖書館論文系統驗證'],['師承','碩、博士指導教授都沒有查到公開佐證'],['來源',link('https://www.niu.edu.tw/p/412-1000-5905.php','校長簡歷'),el('br'),link('https://www.niu.edu.tw/p/406-1000-58551,r43.php','就任新聞')]])}
$('x').onclick=()=>dlg.close();dlg.addEventListener('click',e=>{if(e.target===dlg){const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom)dlg.close()}});

const tabs=['tree','list','notes'];
function tab(n,f){view=n;tabs.forEach(t=>{const b=$('t-'+t),on=t===n;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1;$(t).hidden=!on;if(on&&f)b.focus()});if(n==='tree'&&!moved)home()}
tabs.forEach((t,i)=>{$('t-'+t).onclick=()=>tab(t);$('t-'+t).onkeydown=e=>{const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?2:0;if(d)tab(tabs[(i+d)%3],true)}});
const leave=()=>{if(view==='notes')tab('tree')};
$('q').oninput=()=>{leave();apply()};['fd','fy','fc','fs'].forEach(i=>$(i).onchange=()=>{leave();apply()});
$('clear').onclick=()=>{['q','fd','fy','fc','fs'].forEach(i=>$(i).value='');apply();$('q').focus()};
const root=document.documentElement,mq=matchMedia('(prefers-color-scheme:dark)');
const dark=()=>root.dataset.theme?root.dataset.theme==='dark':mq.matches,label=()=>{$('theme').textContent=dark()?'淺色':'深色'};
try{const t=localStorage.getItem('theme');if(t==='dark'||t==='light')root.dataset.theme=t}catch{}
$('theme').onclick=()=>{root.dataset.theme=dark()?'light':'dark';try{localStorage.setItem('theme',root.dataset.theme)}catch{}label()};mq.onchange=label;label();
let was;new ResizeObserver(()=>{if(!stage.clientWidth)return;const n=narrow();if(n!==was){was=n;draw();home()}else if(!moved)home()}).observe(stage);
was=narrow();apply();tab('tree');
})();
