{
const $=(s,r=document)=>r.querySelector(s),all=(s,r=document)=>[...r.querySelectorAll(s)],root=document.documentElement;
const mark=()=>{root.classList.toggle('solid',scrollY>8);root.classList.toggle('past',scrollY>innerHeight*.8)};addEventListener('scroll',mark,{passive:true});mark();

// 휴대폰 메뉴는 고르면 닫힌다
const menu=$('.menu');
menu.addEventListener('toggle',()=>root.classList.toggle('open',menu.open));
menu.addEventListener('click',e=>{if(e.target.closest('a'))menu.open=false});
addEventListener('keydown',e=>{if(e.key=='Escape'&&menu.open){menu.open=false;$('summary',menu).focus()}});

// PC에서는 문자 앱이 없으니 QR을 띄운다
const qr=$('#qr');
for(const a of all('a[href^="sms:"]'))a.addEventListener('click',e=>{if(matchMedia('(hover:hover) and (pointer:fine)').matches){e.preventDefault();qr.showModal()}});
qr.addEventListener('click',e=>{if(e.target===qr)qr.close()});

// 휴대폰: 고른 분야가 보이는 자리로
const cats=$('.cats'),cur=cats&&$('[aria-current]',cats);if(cur)cats.scrollLeft=cur.offsetLeft-cats.offsetLeft-(cats.clientWidth-cur.offsetWidth)/2;

// 게시판에서 찾기: 적는 대로 목록이 바뀐다(분야 쪽에서는 게시판으로 넘어가 찾는다). 찾기 목록은 처음 쓸 때 한 번만 받는다
const find=$('.find[data-base]');
if(find){
 const box=$('input',find),list=$('#list'),own=[...list.children],rest=all('.pages,.say2'),none=$('.none'),base=find.dataset.base;let get=0,no=0;
 const flat=t=>t.toLowerCase().replace(/휀스/g,'펜스').replace(/닥트/g,'덕트').replace(/스테인리스|스테인레스|스텐레스/g,'스텐').replace(/[\s·,.]/g,'');
 const run=async()=>{
  const n=++no,q=box.value.trim(),url=new URL(location);q?url.searchParams.set('q',q):url.searchParams.delete('q');history.replaceState(null,'',url);
  if(q){const D=await(get||=fetch(base+'cases/list.json').then(r=>r.json()));if(n!=no)return;
   const W=q.split(/\s+/).map(flat).filter(Boolean),hit=D.filter(d=>W.every(w=>flat(d.k).includes(w)));
   list.replaceChildren(...hit.map(d=>{const t=document.createElement('template');t.innerHTML=d.h.replaceAll('{b}',base);return t.content.firstChild}));none.hidden=hit.length>0;
  }else{list.replaceChildren(...own);none.hidden=true}
  for(const r of rest)r.hidden=!!q;
 };
 let t=0;box.addEventListener('input',()=>{clearTimeout(t);t=setTimeout(run,160)});
 find.addEventListener('submit',e=>{e.preventDefault();clearTimeout(t);run();box.blur()});
 const q=new URLSearchParams(location.search).get('q');if(q){box.value=q;run()}
}
}

// 문자를 누르면 무엇을 보고 보내는지와 적을 칸이 미리 들어가 있다. 첫 줄의 [홈페이지]로 홈페이지에서 온 문자를 가려낸다
{
const job=document.body.dataset.job,body=encodeURIComponent(['[홈페이지] 문의드립니다.',job,'지역(시·군·구): ','내용: '].filter(Boolean).join('\n'));
for(const a of document.querySelectorAll('a[href="sms:01020746138"]'))a.href+='?&body='+body;
// 밤 10시부터 아침 8시까지는 전화 대신 문의를 남기도록 알린다(한국 시각)
const h=new Date(Date.now()+324e5).getUTCHours();
if(h>=22||h<8)for(const e of document.querySelectorAll('.hours'))e.textContent='지금은 상담 시간이 아닙니다. 문의를 남겨 주시면 오전 8시부터 연락드립니다.';
}
