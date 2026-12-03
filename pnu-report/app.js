document.documentElement.classList.add('js');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const scenes=[...document.querySelectorAll('[data-title]')];
const links=[...document.querySelectorAll('nav a')];
let current=0,ticking=false;
const reveal=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');reveal.unobserve(e.target);}}),{threshold:.1});
document.querySelectorAll('.reveal').forEach(el=>reveal.observe(el));
function update(){const y=scrollY,h=innerHeight;document.querySelector('.progress').style.width=`${y/(document.documentElement.scrollHeight-h)*100}%`;let active=0;scenes.forEach((s,i)=>{if(s.getBoundingClientRect().top<h*.5)active=i});current=active;document.getElementById('chapter').textContent=scenes[current].dataset.title;links.forEach(a=>a.classList.toggle('active',(a.hash==='#'+scenes[current].id||(a.hash==='#overview'&&['alley-demo','academy'].includes(scenes[current].id))||(a.hash==='#survey'&&(scenes[current].id==='reviews'||scenes[current].id.startsWith('review-'))))));if(!reduced)document.querySelectorAll('.parallax').forEach(el=>{const r=el.parentElement.getBoundingClientRect();if(r.bottom>0&&r.top<h)el.style.transform=`translateY(${r.top*-.13}px)`});ticking=false;}
addEventListener('scroll',()=>{if(!ticking){requestAnimationFrame(update);ticking=true;}},{passive:true});addEventListener('resize',update);update();
function go(delta){if(advanceBubble(delta))return;scenes[Math.max(0,Math.min(scenes.length-1,current+delta))].scrollIntoView({behavior:reduced?'instant':'smooth'});}
document.getElementById('prev').onclick=()=>go(-1);document.getElementById('nextbtn').onclick=()=>go(1);
addEventListener('keydown',e=>{if(/INPUT|TEXTAREA|SELECT|BUTTON|SUMMARY/.test(e.target.tagName))return;if(e.key==='ArrowRight'||e.key==='PageDown'){e.preventDefault();go(1)}if(e.key==='ArrowLeft'||e.key==='PageUp'){e.preventDefault();go(-1)}});
const fs=document.getElementById('fullscreen');fs.onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{fs.textContent='브라우저 F11 사용'}};document.addEventListener('fullscreenchange',()=>fs.textContent=document.fullscreenElement?'전체 화면 종료':'전체 화면');

// Participation count and a single, short celebration on arrival.
const countNode=document.querySelector('[data-count]');
const countPanel=countNode.closest('.total');
function burstConfetti(){
  if(reduced)return;
  const canvas=document.createElement('canvas');
  canvas.className='confetti-canvas';canvas.setAttribute('aria-hidden','true');
  const ctx=canvas.getContext('2d');if(!ctx)return;
  const w=innerWidth,h=innerHeight,dpr=Math.min(devicePixelRatio||1,2);
  canvas.width=w*dpr;canvas.height=h*dpr;ctx.scale(dpr,dpr);
  document.body.appendChild(canvas);
  const rect=countNode.getBoundingClientRect();
  const ox=Math.max(40,Math.min(w-40,rect.left+rect.width*.5));
  const oy=Math.max(80,Math.min(h*.7,rect.top+rect.height*.45));
  const colors=['#b9dce9','#eab776','#cf8e70','#94aa80','#d4acba','#a5805d'];
  const pieces=Array.from({length:w<620?90:150},()=>({
    x:ox,y:oy,vx:(Math.random()-.5)*20,vy:-7-Math.random()*12,
    size:5+Math.random()*7,rotation:Math.random()*Math.PI,
    spin:(Math.random()-.5)*.23,color:colors[Math.floor(Math.random()*colors.length)]
  }));
  let start,last;
  function frame(now){
    if(start===undefined){start=now;last=now;}
    const age=now-start,dt=Math.min((now-last)/16.667,2);last=now;
    ctx.clearRect(0,0,w,h);
    for(const p of pieces){
      p.vx*=Math.pow(.986,dt);p.vy+=.23*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.rotation+=p.spin*dt;
      ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rotation);
      ctx.globalAlpha=Math.max(0,Math.min(1,(3100-age)/700));ctx.fillStyle=p.color;
      ctx.fillRect(-p.size/2,-p.size/3,p.size,p.size*.65);ctx.restore();
    }
    if(age<3100)requestAnimationFrame(frame);else canvas.remove();
  }
  requestAnimationFrame(frame);
}
function animateParticipation(){
  const target=Number(countNode.dataset.count);
  if(reduced){countNode.textContent=target.toLocaleString('ko-KR');return;}
  const start=performance.now(),duration=1900;
  countNode.textContent='0';
  function tick(now){
    const progress=Math.max(0,Math.min(1,(now-start)/duration));
    const eased=1-Math.pow(1-progress,3);
    const value=progress<1?Math.min(target-1,Math.floor(eased*target)):target;
    countNode.textContent=value.toLocaleString('ko-KR');
    if(progress<1)requestAnimationFrame(tick);
    else{countPanel.classList.add('celebrate');burstConfetti();}
  }
  requestAnimationFrame(tick);
}
const countObserver=new IntersectionObserver(entries=>{
  if(entries.some(entry=>entry.isIntersecting)){
    countObserver.disconnect();animateParticipation();
  }
},{threshold:.65});
countObserver.observe(countPanel);

// Load the real experience near its scene; keep presentation scrolling outside it.
const demoSection=document.getElementById('alley-demo');
const demoFrame=document.getElementById('live-experience');
const demoToggle=document.getElementById('demo-toggle');
const demoNote=document.getElementById('demo-note');
const demoLoader=new IntersectionObserver(entries=>{
 if(entries.some(e=>e.isIntersecting)){
  demoFrame.src=demoFrame.dataset.src;demoLoader.disconnect();
 }
},{rootMargin:'350px'});
demoLoader.observe(demoSection);
demoToggle.addEventListener('click',()=>{
 const active=demoToggle.getAttribute('aria-pressed')!=='true';
 demoToggle.setAttribute('aria-pressed',String(active));
 demoSection.classList.toggle('is-interactive',active);
 demoFrame.tabIndex=active?0:-1;
 demoToggle.textContent=active?'발표 스크롤로 돌아가기':'직접 체험하기';
 demoNote.textContent=active?'화면 안에서 체험할 수 있습니다. 이어서 발표하려면 위 버튼을 다시 누르세요.':'실제 운영 페이지입니다. 화면이 나타나지 않으면 원본 페이지를 열어주세요.';
});

// Scroll advances a conversation on the existing photo, rather than a review list below.
const reviewStory=document.getElementById('reviews');
const reviewBubbles=[...reviewStory.querySelectorAll('.review-bubble')];
let bubbleIndex=-1;
function bubbleState(){
 const top=reviewStory.getBoundingClientRect().top;
 const travel=Math.max(1,reviewStory.offsetHeight-innerHeight);
 return {travel,index:Math.max(0,Math.min(reviewBubbles.length-1,Math.floor(Math.max(0,-top)/travel*reviewBubbles.length)))};
}
function updateBubbles(){
 const index=bubbleState().index;
 if(index===bubbleIndex)return;
 const slots=innerWidth<=620||innerHeight<740?2:3;
 reviewBubbles.forEach((bubble,i)=>{
  const shown=i<=index&&i>index-slots;
  bubble.classList.toggle('bubble-shown',shown);
  bubble.classList.toggle('bubble-enter',i===index);
  bubble.setAttribute('aria-hidden',String(!shown));
 });
 reviewStory.classList.add('bubble-ready');
 document.getElementById('bubble-progress').textContent=`${index+1} / ${reviewBubbles.length}`;
 bubbleIndex=index;
}
function advanceBubble(delta){
 if(scenes[current].id!=='reviews')return false;
 const {travel,index}=bubbleState(),next=index+delta;
 if(next<0||next>=reviewBubbles.length)return false;
 const top=scrollY+reviewStory.getBoundingClientRect().top;
 window.scrollTo({top:top+travel*(next+.12)/reviewBubbles.length,behavior:reduced?'instant':'smooth'});
 return true;
}
addEventListener('scroll',updateBubbles,{passive:true});
addEventListener('resize',()=>{bubbleIndex=-1;updateBubbles()});
updateBubbles();
