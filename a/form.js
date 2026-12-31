// 견적문의 쪽(estimate/)에서만 쓴다. 사진은 브라우저에서 긴 쪽 1600칸 안으로 줄여 보내고, 촬영 위치와 기기 정보도 이때 빠진다
{
const f=document.querySelector('#write form'),at=n=>f.elements[n],say=f.querySelector('.msg'),row=f.querySelector('.th'),pick=at('photo'),go=f.querySelector('.btn'),MAX=5,TEL='010-2074-6138';let pics=[],busy=Promise.resolve();
const el=(t,o={},...c)=>{const e=Object.assign(document.createElement(t),o);e.append(...c);return e};

// 분야 쪽이나 현장 쪽에서 오면 공사 종류가 골라져 있다: estimate/#deck
const o=document.getElementById(location.hash.slice(1)),mine=o&&o.matches('.state-tap')?o:null;if(o&&o.tagName=='OPTION')o.selected=true;
if(mine){document.getElementById(mine.dataset.for).selected=true;mine.querySelector('input').checked=true}   // 작업별 쪽에서 오면 그 작업이 눌려 있다: estimate/#sofa
const refBox=f.querySelector('.selected-job');
const linked=new URL(location.href).searchParams.get('case');
const jobs=JSON.parse(f.dataset.jobs||'{}');
let selected=Object.prototype.hasOwnProperty.call(jobs,linked)?jobs[linked]:null;
const clearRef=()=>{selected=null;refBox.hidden=true;refBox.querySelector('strong').textContent='';const u=new URL(location.href);u.searchParams.delete('case');u.hash=at('work').selectedOptions[0].id||'write';history.replaceState(null,'',u)};
if(selected){
 const option=document.getElementById(selected[0]);
 if(option?.tagName==='OPTION')option.selected=true;
 refBox.hidden=false;refBox.querySelector('strong').textContent=selected[1];
 refBox.querySelector('button').addEventListener('click',()=>{clearRef();free();at('work').focus()});
}
// 공사 종류에 맞는 말만 보인다. 하나라도 누르거나 참고 현장이 있으면 글은 적지 않아도 된다
const state=f.querySelector('.state'),chips=[...f.querySelectorAll('.state-tap')],opt=f.querySelector('.opt'),tap=()=>chips.filter(c=>!c.hidden&&c.firstChild.checked).map(c=>c.firstChild.value);
const free=()=>{const ok=!!selected||tap().length>0;at('memo').required=!ok;opt.hidden=!ok;opt.previousElementSibling.textContent=ok?'더 하실 말씀':'고칠 내용';if(ok)at('memo').setCustomValidity('')};
const sort=()=>{const k=at('work').selectedOptions[0].id;for(const c of chips)c.hidden=c.dataset.for!=k||(c.id&&c!=mine);state.hidden=!chips.some(c=>!c.hidden);free()};
state.addEventListener('change',free);
const said=()=>[selected&&'[참고 현장] '+selected[1],tap().join(', '),at('memo').value.trim()].filter(Boolean).join('\n');
at('work').addEventListener('change',()=>{if(selected)clearRef();sort()});sort();
if(selected||mine||o?.tagName==='OPTION')window.addEventListener('load',()=>document.querySelector('#write').scrollIntoView({block:'start',behavior:'instant'}),{once:true});

// 빠진 칸은 브라우저가 알려 준다. 말만 바꾼다
const num=()=>at('tel').value.replace(/\D/g,'').replace(/^82/,'0'),bad=()=>/^0\d{8,10}$/.test(num())?'':'연락받으실 번호를 확인해 주세요.';
const need={place:'현장 위치를 적어 주세요.',memo:'어떤 일인지 누르거나 적어 주세요.',agree:'동의에 표시해 주셔야 보낼 수 있습니다.'};
for(const n in need){at(n).addEventListener('invalid',()=>at(n).setCustomValidity(need[n]));at(n).addEventListener('input',()=>at(n).setCustomValidity(''))}
const tel=()=>at('tel').setCustomValidity(bad());at('tel').addEventListener('input',tel);tel();
at('tel').addEventListener('blur',()=>{if(!bad())at('tel').value=num().replace(/^(02|0\d\d)(\d{3,4})(\d{4})$/,'$1-$2-$3')});

const small=async p=>{
 const b=await createImageBitmap(p,{imageOrientation:'from-image'});let r;
 for(const[m,q]of[[1600,.8],[1280,.75],[1000,.7]]){   // 아스콘처럼 무늬가 촘촘해 35만 바이트가 넘으면 한 번 더 줄인다. 다섯 장이 커지면 메일 보내는 프로그램의 무료 처리 시간(10ms)을 넘긴다
  const s=Math.min(1,m/Math.max(b.width,b.height)),c=el('canvas',{width:Math.round(b.width*s),height:Math.round(b.height*s)}),x=c.getContext('2d');
  x.imageSmoothingQuality='high';x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(b,0,0,c.width,c.height);
  r=await new Promise((ok,no)=>c.toBlob(v=>v?ok(v):no(Error('그림')),'image/jpeg',q));if(r.size<35e4)break;
 }
 b.close();return r;
};
const show=()=>{
 for(const i of row.querySelectorAll('img'))URL.revokeObjectURL(i.src);
 row.replaceChildren(...pics.map((p,i)=>{const b=el('button',{type:'button',onclick:()=>{pics=pics.filter(q=>q!=p);say.textContent='';show();pick.focus()}});b.setAttribute('aria-label',`사진 ${i+1} 빼기`);b.innerHTML='<svg aria-hidden="true"><use href="#i-x"/></svg>';return el('li',{},el('img',{src:URL.createObjectURL(p),alt:`고른 사진 ${i+1}`}),b)}));
 pick.parentNode.classList.toggle('full',pics.length>=MAX);
};
pick.addEventListener('change',()=>{
 const L=[...pick.files];pick.value='';say.textContent='';
 busy=busy.then(async()=>{let no=0,over=0;for(const p of L){if(pics.length>=MAX){over++;continue}try{pics.push(await small(p));show()}catch{no++}}
  if(no||over)say.textContent=[no&&`사진 ${no}장은 이 브라우저에서 열 수 없어 뺐습니다. 문자로 보내 주세요.`,over&&`사진은 ${MAX}장까지 보낼 수 있습니다.`].filter(Boolean).join(' ')});
});

// 어디를 거쳐 왔는지. 쪽마다 머리에 있는 한 줄이 이 창에서 처음 본 쪽을 적어 둔다
const from=()=>{try{
 const[r,t,u]=JSON.parse(sessionStorage.from),h=(u||(r?new URL(r).hostname:'')).toLowerCase(),N=[['chatgpt','챗지피티'],['openai','챗지피티'],['gemini','제미나이'],['perplexity','퍼플렉시티'],['claude','클로드'],['copilot','코파일럿'],['blog.naver','네이버 블로그'],['naver','네이버'],['google','구글'],['bing','빙'],['daum','다음'],['instagram','인스타그램'],['youtube','유튜브'],['soomgo','숨고'],['kakao','카카오톡'],['donghai','']];
 const k=N.find(n=>h.includes(n[0]));return `${(k?k[1]:h)||'알 수 없음(주소를 바로 열었을 때)'}, 처음 본 쪽: ${t.split(' | ')[0]}`}catch{return ''}};

f.addEventListener('submit',async e=>{
 e.preventDefault();if(go.disabled)return;
 go.disabled=true;go.textContent='보내는 중입니다';say.textContent='';
 try{
  await busy;const d=new FormData(f);d.delete('state');d.set('memo',said());
  d.delete('photo');pics.forEach((p,i)=>d.append('photo',p,`photo-${i+1}.jpg`));d.append('from',from());
  const r=await(await fetch(f.action,{method:'POST',body:d,signal:AbortSignal.timeout?.(6e4)})).json();if(!r.ok)throw r;
  const n=at('tel').value,box=el('div',{className:'done',tabIndex:-1},el('p',{},'남겨 주신 ',el('span',{className:'num',textContent:n}),'번으로 연락드리겠습니다. 연락 시간은 오전 8시부터 밤 10시까지입니다.'),el('p',{},'급하시면 ',el('a',{className:'num',href:'tel:01020746138',textContent:TEL}),'로 전화 주세요.'));
  if(!pics.length)box.append(matchMedia('(hover:hover) and (pointer:fine)').matches?el('p',{textContent:'사진이 있으시면 같은 번호로 문자 보내 주세요.'}):el('a',{className:'btn',href:'sms:01020746138?&body='+encodeURIComponent(`[홈페이지] 방금 견적문의를 남긴 ${n}입니다. 사진을 보냅니다.`),textContent:'문자로 사진 보내기'}));
  const h=document.querySelector('#write h2');h.textContent='문의가 전달됐습니다';h.nextElementSibling.remove();
  f.replaceChildren(box);box.focus({preventScroll:true});document.getElementById('write').scrollIntoView();
 }catch(x){   // 적은 것은 그대로 두고, 휴대폰이면 적은 내용이 담긴 문자로 이어 준다
  const t=['[홈페이지]',at('work').value,at('place').value,said()].filter(Boolean).join('\n');
  say.replaceChildren(x.say||'지금은 보내지 못했습니다.',' 적으신 내용은 그대로 있습니다. ',el('a',{href:'tel:01020746138',textContent:'전화하기'}),' ',el('a',{href:'sms:01020746138?&body='+encodeURIComponent(t),textContent:'문자로 보내기'}));
  go.disabled=false;go.textContent='문의 보내기';say.scrollIntoView({block:'center'});
 }
});
}
