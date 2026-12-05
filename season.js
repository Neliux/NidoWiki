function season(date){
 const d=(date.getMonth()+1)*100+date.getDate();
 if(d>=1219&&d<=1225)return 'nieve';
 if(d===1231||d===101)return 'fuegos';
 return ({214:'corazones',422:'hojas',730:'confeti',921:'pétalos',1031:'murciélagos'})[d]||'';
}
if(typeof document!=='undefined'){
 const canvas=document.querySelector('canvas.ambient');
 if(canvas){
  const c=canvas.getContext('2d'),motion=matchMedia('(prefers-reduced-motion: reduce)');let frame,mode,w,h,last=0;
  const rand=Math.random,particles=Array.from({length:88},()=>({x:rand(),y:rand(),s:.4+rand()*.9,k:rand(),phase:rand()*7,spin:rand()*6}));
  function resize(){const r=Math.min(devicePixelRatio||1,2);w=innerWidth;h=innerHeight;canvas.width=w*r;canvas.height=h*r;c.setTransform(r,0,0,r,0,0)}
  addEventListener('resize',resize,{passive:true});resize();
  let activePlushSound;
  function playPlushSound(){
    activePlushSound?.pause();
    const doubleSound=Math.random()<.30;
    const first=new Audio('teto-sound.mp3');
    first.playbackRate=1;
    activePlushSound=first;
    if(doubleSound){
      const replay=()=>{
        if(!Number.isFinite(first.duration)||first.duration<=0||first.currentTime<first.duration*.8)return;
        first.removeEventListener('timeupdate',replay);
        first.pause();
        const second=new Audio('teto-sound.mp3');
        second.playbackRate=2;
        activePlushSound=second;
        second.play().catch(()=>{});
      };
      first.addEventListener('timeupdate',replay);
    }
    first.play().catch(()=>{});
  }
  const plushies=Array.from({length:6},(_,index)=>{
    const button=document.createElement('button');
    button.className='teto-particle';
    button.type='button';
    button.hidden=true;
    button.setAttribute('aria-label','Reproducir sonido de Teto');
    const image=new Image();
    image.alt='';
    image.src=index%2?'plush-side-cut.png':'plush-front-cut.png';
    button.append(image);
    button.onclick=playPlushSound;
    document.body.append(button);
    return button;
  });
  let fallTime=0;
  const plushY=plushies.map((_,i)=>i*innerHeight/6);
  function draw(ms){
   const t=ms/1000,step=Math.min((ms-last)/1000,.04);last=ms;c.clearRect(0,0,w,h);
   if(mode==='fuegos'){
    for(let i=0;i<6;i++){const f=(t*.32+i*.173)%1,px=w*(.1+((i*37)%80)/100),py=h*(.13+((i*19)%39)/100);c.save();c.translate(px,py);c.globalAlpha=Math.pow(1-f,1.5);c.strokeStyle=['#e5be69','#fff2cc','#e5525e','#f3d998'][i%4];c.lineWidth=1.6;c.shadowColor=c.strokeStyle;c.shadowBlur=13;for(let j=0;j<40;j++){const a=j*Math.PI/20,r=h*(.09+.052*(j%3))*Math.sqrt(f),fall=f*f*32;c.beginPath();c.moveTo(Math.cos(a)*r*.7,Math.sin(a)*r*.7+fall);c.lineTo(Math.cos(a)*r,Math.sin(a)*r+fall);c.stroke()}c.restore()}
   }else if(mode==='teto'){
    const count=w<680?3:6;
    fallTime+=step;
    plushies.forEach((button,i)=>{
      button.hidden=i>=count;
      if(button.hidden)return;
      const size=(w<680?46:58)+i%3*8;
      plushY[i]+=step*(90+i*13);
      if(plushY[i]>screen.height+size)plushY[i]=-size*2;
      const y=plushY[i];
      const x=(i+.5)*w/count+Math.sin(fallTime*1.4+i)*12;
      button.style.width=size+'px';
      button.style.transform=`translate3d(${x-size/2}px,${y}px,0) rotate(${Math.sin(fallTime+i)*.23}rad)`;
    });
   }else{
    for(let i=0;i<(mode==='nieve'?24:particles.length);i++){
     const p=particles[i],x=p.x*w+Math.sin(t*.45+p.phase)*17,y=(p.y*(h+64)+t*(mode==='nieve'?5+9*p.s:12+20*p.s))%(h+64)-32;c.save();c.translate(x,y);c.globalAlpha=.3+.5*p.k;c.rotate(Math.sin(t*.7+p.phase)*.55);
     if(mode==='nieve'){c.globalAlpha=.28+.32*p.k;c.fillStyle='#fff';c.shadowColor='#b7e4ef';c.shadowBlur=5;c.beginPath();c.arc(0,0,1+1.6*p.s,0,Math.PI*2);c.fill();if(i%11===0){c.strokeStyle='#fff9';c.lineWidth=1;c.beginPath();for(let a=0;a<6;a++){const z=a*Math.PI/3;c.moveTo(0,0);c.lineTo(Math.cos(z)*6,Math.sin(z)*6)}c.stroke()}}
     else if(mode==='confeti'){c.fillStyle=['#e3ae39','#e45e58','#47a6a1','#8b79bd'][i%4];c.fillRect(-2,-5,4,10)}
     else if(mode==='murciélagos'){c.translate((t*(18+24*p.s)+p.x*w)%(w+70)-35,Math.sin(t*1.6+p.phase)*13);c.scale(.5+p.s*.4,.7);c.fillStyle='#241a32';c.fill(new Path2D('M-20 -7 Q-10 -8 -3 0 L-2 -5 L0 -2 L3 -5 L3 0 Q10 -8 20 -7 Q14 -4 14 3 Q7 1 0 9 Q-6 1 -14 3 Q-14 -4 -20 -7'))}
     else if(mode==='corazones'){c.fillStyle=i%2?'#d34d70':'#e690a6';c.font=(10+12*p.s)+'px Georgia';c.fillText('♥',0,0)}
     else{c.fillStyle=mode==='hojas'?(i%2?'#648f45':'#31866a'):(i%2?'#bf6c88':'#e1adbd');c.beginPath();c.ellipse(0,0,3+p.s*2,7+p.s*4,0,0,Math.PI*2);c.fill()}
     c.restore();p.y+=step*(mode==='nieve'?0:.015+p.s*.013);if(p.y>1.2)p.y=-.08;p.spin+=step*(.2+p.s*.3);
    }
   }
   if(!motion.matches&&!document.hidden&&!document.body.classList.contains('calm'))frame=requestAnimationFrame(draw)
  }
  function refresh(){cancelAnimationFrame(frame);last=0;let selected='auto';try{selected=localStorage.getItem('nido-theme')||'auto'}catch{}if(selected==='rosa')selected='teto';const holiday=season(new Date());mode=holiday||(selected==='auto'||selected==='off'?'':selected);const picker=document.querySelector('#theme');if(picker){picker.disabled=Boolean(holiday);picker.value=holiday||selected;picker.title=holiday?'Ambiente fijado por la fecha':''}plushies.forEach(button=>{button.hidden=true});document.body.dataset.ambient=mode;c.clearRect(0,0,w,h);if(mode&&!document.hidden&&!motion.matches&&!document.body.classList.contains('calm'))frame=requestAnimationFrame(draw)}
  addEventListener('nido-theme-change',refresh);new MutationObserver(refresh).observe(document.body,{attributes:true,attributeFilter:['class']});refresh();motion.addEventListener?.('change',refresh);document.addEventListener('visibilitychange',refresh);setInterval(refresh,60000)
 }
}

(function showTetoEntrance(){
  if(!document.querySelector('main article') || document.body.dataset.ambient!=='teto')return;
  const entrance=document.createElement('div');
  entrance.className='teto-entrance';
  entrance.setAttribute('aria-hidden','true');
  const plush=new Image();
  plush.alt='';
  plush.src='plush-front-cut.png';
  plush.addEventListener('load',()=>{
    if(document.body.dataset.ambient!=='teto')return;
    const entranceSound=new Audio('teto-sound.mp3');
    entranceSound.preload='auto';
    entranceSound.playbackRate=.68;
    entranceSound.preservesPitch=false;
    entranceSound.webkitPreservesPitch=false;
    entranceSound.mozPreservesPitch=false;
    entrance.append(plush);
    document.body.append(entrance);
    entranceSound.play().catch(()=>{});
    setTimeout(()=>entrance.remove(),2100);
  },{once:true});
})();
