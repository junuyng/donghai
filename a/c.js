{
const $=(s,r=document)=>r.querySelector(s),all=(s,r=document)=>[...r.querySelectorAll(s)];
const root=document.documentElement;   // 윈도우 '애니메이션 효과'를 꺼 둔 PC에서도 똑같이 움직인다. 저절로 도는 칸에는 모두 멈추는 단추가 있다
const hero=$('.hero'),lead=b=>{b.removeAttribute('aria-current');void b.offsetWidth;b.setAttribute('aria-current','true')}; // lead: 차오르는 선을 처음부터

// 스크롤할 때마다 자리를 직접 잰다(IntersectionObserver는 링크 미리보기처럼 끼워 넣은 화면에서 자리를 잘못 잰다)
// 1) 머리 아래 선 2) 메뉴에서 지금 칸 3) 맨 위로 단추 4) 떠오르기 5) 저절로 도는 칸은 화면에 들어왔을 때만 6) 가려 둔 사진은 세 화면 앞에서 미리 받기
let wait=all('.rv'),far=[];const plays=[],watch=(el,f)=>plays.push({el,f,on:false});
const nav=all('.top>.in>nav a[href^="#"]');
const mark=()=>{
 const H=innerHeight,h=hero.getBoundingClientRect();
 root.classList.toggle('solid',scrollY>8);root.classList.toggle('past',h.bottom<H*.5);
 for(const n of nav){const r=$(n.hash).getBoundingClientRect(),on=r.top<=H*.45&&r.bottom>H*.45;if(on!==n.hasAttribute('aria-current'))on?n.setAttribute('aria-current','true'):n.removeAttribute('aria-current')}
 far=far.filter(e=>{if(e.getBoundingClientRect().top>H*3)return true;all('img',e).forEach(i=>{i.loading='eager'});return false});
 wait=wait.filter(e=>{const r=e.getBoundingClientRect();if(r.top<H*.84){e.classList.add('on');return false}return true});
 for(const p of plays){const r=p.el.getBoundingClientRect(),on=r.top<H*.72&&r.bottom>H*.28;if(on!=p.on){p.on=on;p.f(on)}}
};
let due=0;const soon=()=>{due||(due=requestAnimationFrame(()=>{due=0;mark()}))};
addEventListener('scroll',soon,{passive:true,capture:true});addEventListener('resize',soon);addEventListener('load',mark);mark();

// 겹쳐 둔 사진 가운데 하나만 보이기
const swap=(L,B,i,was)=>{
 L.forEach((l,k)=>{l.classList.toggle('on',k==i);l.classList.toggle('was',k==was&&k!=i)});
 B.forEach((b,k)=>k==i?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'));
};

// 첫 화면: 6초마다 넘어간다. 멈춤 단추가 있고, 화면 밖이거나 글쇠로 고르는 동안에는 쉰다
{
 const S=all('.s',hero),B=all('.bar button:not(.pause)',hero),btn=$('.pause',hero);
 let i=0,t=0,hold=false,busy=false;
 const arm=()=>{clearTimeout(t);if(!hold&&!busy)t=setTimeout(()=>{hero.getBoundingClientRect().bottom>80&&!document.hidden?go(i+1):arm()},6000)};
 const go=k=>{const was=i;i=(k+S.length)%S.length;if(i!=was)swap(S,B,i,was);arm()};
 const show=()=>{hero.classList.toggle('held',hold);btn.setAttribute('aria-label',hold?'자동 넘김 켜기':'자동 넘김 멈춤')};
 B.forEach((b,k)=>b.addEventListener('click',()=>go(k)));
 btn.addEventListener('click',()=>{hold=!hold;show();arm()});
 hero.addEventListener('focusin',e=>{busy=e.target.matches(':focus-visible');arm()});
 hero.addEventListener('focusout',()=>{busy=false;arm()});
 let x0=null; // 손가락으로 옆으로 밀기
 hero.addEventListener('pointerdown',e=>{x0=e.pointerType=='touch'&&!e.target.closest('button')?e.clientX:null});
 hero.addEventListener('pointerup',e=>{if(x0!==null&&Math.abs(e.clientX-x0)>40)go(i+(e.clientX<x0?1:-1));x0=null});
 show();arm();
}

// 시공 분야(PC): 늘 한 칸이 넓게 열려 있고, 마우스를 올린 칸으로 옮겨 간다. 칸은 겹쳐 두고 자리만 옮겨 글자와 사진이 떨리지 않는다
{
 const fan=$('.fan'),L=all('li',fan),wide=matchMedia('(min-width:1121px)');let k=0,t=0;
 const lay=still=>{
  fan.classList.toggle('go',wide.matches);if(!wide.matches)return;
  if(still)fan.classList.add('cut');
  const C=fan.clientWidth,h=$('.im',fan).offsetHeight,g=Math.round(C*.0085),W=Math.round(Math.min(C*.285,h*.66)),w=(C-W-g*7)/7,iw=Math.max(W,h*2/3);
  for(const [n,v] of [['--W',W],['--gp',g],['--iw',iw]])fan.style.setProperty(n,v+'px');
  L.forEach((l,i)=>{const on=i==k,x=parseFloat(l.style.getPropertyValue('--x'))/100;l.classList.toggle('on',on);
   l.style.transform=`translateX(${Math.round(i*(w+g)+(i>k?W-w:0))}px)`;$('img',l).style.transform=`translateX(${-Math.round(on?(iw-W)/2:Math.min(iw-w,Math.max(0,iw*x-w/2)))}px)`});
  if(still){void fan.offsetWidth;fan.classList.remove('cut')}
 };
 const open=i=>{clearTimeout(t);if(i!=k){k=i;lay()}};
 L.forEach((l,i)=>{l.addEventListener('pointerenter',e=>{clearTimeout(t);if(e.pointerType=='mouse')t=setTimeout(open,90,i)});l.addEventListener('focusin',()=>open(i))});
 fan.addEventListener('pointerleave',()=>clearTimeout(t));
 addEventListener('resize',()=>lay(1));lay(1);
}

// 시공 전후: 화면에 들어오면 전에서 후로 저절로 바뀐다. Before · After를 누르면 그쪽에 멈추고, 한 번 더 누르면 다시 돈다. 화면을 벗어나면 처음으로 돌아간다
{
 const flip=(el,T,late=0)=>{                                   // T: 전에 머무는 때, 쓸고 지나가는 때, 후에 머무는 때(ms)
  const B=all('.sw button',el);let t=0,q=0,side=0,lock=-1,seen=false;
  const back=()=>{el.classList.add('cut','pre');el.classList.remove('to','out');void el.offsetWidth;el.classList.remove('cut')};
  const show=k=>{
   side=k;clearTimeout(q);B.forEach((b,i)=>b.classList.toggle('on',i==k));el.style.setProperty('--t',(k?T[1]+T[2]:T[0])+'ms');
   if(k){el.classList.remove('out');el.classList.add('to')}
   else if(el.classList.contains('to')){el.classList.add('out');q=setTimeout(back,800)}   // 후 사진이 옅어진 뒤 처음 자리로
   else el.classList.add('pre');
  };
  const A=$('.aft img',el),turn=()=>{if(!side&&!A.complete)t=setTimeout(turn,150);else{show(1-side);next()}};   // 후 사진을 다 받은 뒤에 바꾼다
  const next=()=>{clearTimeout(t);if(seen&&lock<0)t=setTimeout(turn,side?T[1]+T[2]:T[0])};
  const pin=k=>{lock=k;el.classList.toggle('lock',k>=0);B.forEach((b,i)=>b.setAttribute('aria-pressed',i==k))};
  B.forEach((b,i)=>b.addEventListener('click',()=>{pin(lock==i?-1:i);if(side!=i||!b.classList.contains('on'))show(i);next()}));
  el.style.setProperty('--sweep',T[1]+'ms');
  return on=>{seen=on;clearTimeout(t);if(on)t=setTimeout(()=>{show(0);next()},late);else{clearTimeout(q);pin(-1);back();side=0;B.forEach(b=>b.classList.remove('on'))}};
 };
 const wide=$('.ba.wide');watch(wide,flip(wide,[2500,1700,3600]));
 const F=all('.four .ba').map((b,i)=>flip(b,[2700,1200,3700],i*170));watch($('.four'),on=>F.forEach(f=>f(on)));   // 넷은 왼쪽부터 물결처럼
}

// 시공 과정: 3.6초마다 한 장씩 왼쪽으로. 앞뒤로 한 벌씩 더 붙여 끝없이 이어지고, 끌거나 위쪽 막대를 눌러도 넘어간다
{
 const box=$('#steps'),flow=$('.flow'),ol=$('ol',flow),own=[...ol.children],n=own.length,B=all('.seg button:not(.pause)',box),btn=$('.pause',box);
 const twin=()=>own.map(l=>{const c=l.cloneNode(true);c.setAttribute('aria-hidden','true');return c});ol.prepend(...twin());ol.append(...twin());flow.style.setProperty('--n',n);
 const L=[...ol.children],mod=j=>(j%n+n)%n,step=()=>L[1].offsetLeft-L[0].offsetLeft;
 let k=0,t=0,hold=false,seen=false,busy=false;
 const still=f=>{flow.classList.add('cut');f();void ol.offsetWidth;flow.classList.remove('cut')};
 const home=()=>{if(k!=mod(k))still(()=>{k=mod(k);flow.style.setProperty('--k',k)})};   // 덧붙인 벌에 들어갔으면 가운데 벌의 같은 자리로
 const arm=()=>{clearTimeout(t);if(!hold&&!busy&&seen)t=setTimeout(()=>document.hidden?arm():go(k+1),3600)};
 const go=j=>{k=j;flow.style.setProperty('--k',k);L.forEach((l,i)=>l.classList.toggle('on',i%n==mod(k)));B.forEach((b,i)=>i==mod(k)?lead(b):b.removeAttribute('aria-current'));arm()};
 ol.addEventListener('transitionend',e=>{if(e.target==ol&&e.propertyName=='transform')home()});
 B.forEach((b,i)=>b.addEventListener('click',()=>{home();go([i-n,i,i+n].reduce((a,c)=>Math.abs(c-k)<Math.abs(a-k)?c:a))}));                 // 가까운 쪽으로 돈다
 const show=()=>{box.classList.toggle('held',hold);btn.setAttribute('aria-label',hold?'자동 넘김 켜기':'자동 넘김 멈춤')};
 btn.addEventListener('click',()=>{hold=!hold;show();arm()});
 box.addEventListener('focusin',e=>{busy=e.target.matches(':focus-visible')&&e.target!=btn;arm()});box.addEventListener('focusout',()=>{busy=false;arm()});
 let x0=null,off=0,dx=0;                                        // 손가락이나 마우스로 끌기: 움직이던 자리에서 그대로 잡힌다
 flow.addEventListener('pointerdown',e=>{if(!e.button){x0=e.clientX;dx=0}});
 flow.addEventListener('pointermove',e=>{
  if(x0===null)return;dx=e.clientX-x0;
  if(!flow.classList.contains('drag')){if(Math.abs(dx)<5)return;home();off=new DOMMatrix(getComputedStyle(ol).transform).m41+(n+k)*step();clearTimeout(t);flow.classList.add('drag','cut');flow.setPointerCapture(e.pointerId)}
  flow.style.setProperty('--dx',off+dx+'px')});
 const drop=()=>{const d=x0!==null&&flow.classList.contains('drag');x0=null;if(!d)return;void ol.offsetWidth;flow.classList.remove('drag','cut');flow.style.setProperty('--dx','0px');go(k-(Math.abs(dx)>36?Math.sign(dx)*Math.max(1,Math.round(Math.abs(dx)/step())):0))};
 flow.addEventListener('pointerup',drop);flow.addEventListener('pointercancel',drop);flow.addEventListener('dragstart',e=>e.preventDefault());
 watch(flow,on=>{seen=on;on&&!hold?go(k):arm()});show();go(0);
}

// 현장 작업
{
 const S=all('#field .s'),B=all('.picks button');let i=0;
 B.forEach((b,k)=>b.addEventListener('click',()=>{if(k!=i){swap(S,B,k,i);i=k}}));
}

// 마감 전에 남긴 내부 기록
const tabs=all('[role=tab]'),pick=(k,f)=>tabs.forEach((t,i)=>{
 t.setAttribute('aria-selected',i==k);t.tabIndex=i==k?0:-1;$('#'+t.getAttribute('aria-controls')).hidden=i!=k;
 if(i==k&&f){t.focus({preventScroll:true});const b=t.parentNode;b.scrollTo({left:t.offsetLeft-b.offsetLeft-b.clientWidth/2+t.offsetWidth/2,behavior:'smooth'})}});
tabs.forEach((t,i)=>{
 t.addEventListener('click',()=>pick(i,1));
 t.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowLeft:-1,Home:-i,End:tabs.length-1-i}[e.key];if(d!==undefined){e.preventDefault();pick((i+d+tabs.length)%tabs.length,1)}});
});
pick(0);

// 시공 전후 크게 보기
const zoom=$('#zoom'),P=all('.four .pic');let z=0;
const big=k=>{
 z=(k+P.length)%P.length;const from=all('img',P[z]);
 all('.zb img',zoom).forEach((m,i)=>{m.src=from[i].src;m.alt=from[i].alt});
 $('h3',zoom).textContent=$('p',P[z].parentNode).textContent;$('.no',zoom).textContent=`${z+1} / ${P.length}`;
};
P.forEach((b,k)=>b.addEventListener('click',()=>{big(k);zoom.showModal()}));
$('.prev',zoom).addEventListener('click',()=>big(z-1));$('.next',zoom).addEventListener('click',()=>big(z+1));
zoom.addEventListener('keydown',e=>{if(e.key=='ArrowLeft')big(z-1);if(e.key=='ArrowRight')big(z+1)});

// PC에서는 문자 앱이 없으니 QR을 띄운다
const qr=$('#qr');
for(const a of all('a[href^="sms:"]'))a.addEventListener('click',e=>{if(matchMedia('(hover:hover) and (pointer:fine)').matches){e.preventDefault();qr.showModal()}});
for(const d of [qr,zoom])d.addEventListener('click',e=>{if(e.target===d)d.close()});

// 휴대폰 메뉴는 고르면 닫힌다
const menu=$('.menu');
menu.addEventListener('toggle',()=>root.classList.toggle('open',menu.open));
menu.addEventListener('click',e=>{if(e.target.closest('a'))menu.open=false});
addEventListener('keydown',e=>{if(e.key=='Escape'&&menu.open){menu.open=false;$('summary',menu).focus()}});
far=all('.ba.wide,.four,.flow');mark();
}

{const go=()=>{for(const e of document.querySelectorAll('.hero [data-later]')){for(const a of ['srcset','src'])if(e.dataset[a]){e[a]=e.dataset[a];e.removeAttribute('data-'+a)}e.removeAttribute('data-later')}};document.readyState=='complete'?go():addEventListener('load',go)}

// 문자를 누르면 무엇을 보고 보내는지와 적을 칸이 미리 들어가 있다. 첫 줄의 [홈페이지]로 홈페이지에서 온 문자를 가려낸다
{
const job=document.body.dataset.job,body=encodeURIComponent(['[홈페이지] 문의드립니다.',job,'지역(시·군·구): ','내용: '].filter(Boolean).join('\n'));
for(const a of document.querySelectorAll('a[href="sms:01020746138"]'))a.href+='?&body='+body;
// 밤 10시부터 아침 8시까지는 전화 대신 문의를 남기도록 알린다(한국 시각)
const h=new Date(Date.now()+324e5).getUTCHours();
if(h>=22||h<8)for(const e of document.querySelectorAll('.hours'))e.textContent='지금은 상담 시간이 아닙니다. 문의를 남겨 주시면 오전 8시부터 연락드립니다.';
}
