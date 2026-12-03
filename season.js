function season(date){
 const d=(date.getMonth()+1)*100+date.getDate();
 if(d>=1219&&d<=1225)return 'nieve';
 if(d===1231||d===101)return 'fuegos';
 return ({214:'corazones',422:'hojas',730:'confeti',921:'pétalos',1031:'murciélagos'})[d]||'';
}
if(typeof document!=='undefined'){
 const canvas=document.querySelector('canvas.ambient, .cover canvas')||document.querySelector('canvas');
 if(canvas){
 const c=canvas.getContext('2d'),motion=matchMedia('(prefers-reduced-motion: reduce)');
 let frame,mode,w,h,last=0;
 const doll1=new Image(),doll2=new Image();doll1.src='plush-front-cut.png';doll2.src='plush-side-cut.png';
 const random=Math.random,particles=Array.from({length:78},()=>({x:random(),y:random(),s:.35+random()*.9,k:random(),phase:random()*7}));
 function resize(){w=canvas.clientWidth;h=canvas.clientHeight;const r=Math.min(devicePixelRatio||1,2);canvas.width=w*r;canvas.height=h*r;c.setTransform(r,0,0,r,0,0)}
 new ResizeObserver(resize).observe(canvas);resize();
 function draw(ms){
 const dt=Math.min((ms-last)/1000,.04);last=ms;const t=ms/1000;c.clearRect(0,0,w,h);
 if(mode==='fuegos'){
 for(let i=0;i<7;i++){const f=(t*.44+i*.147)%1,px=w*(.09+((i*37)%83)/100),py=h*(.16+((i*19)%50)/100);c.save();c.translate(px,py);c.globalAlpha=(1-f)**1.4;c.strokeStyle=['#e02628','#ffd754','#fff','#ffb72b','#ff667a'][i%5];c.lineWidth=1.8;c.shadowColor=c.strokeStyle;c.shadowBlur=12;for(let j=0;j<42;j++){const a=j*Math.PI/21,r=h*(.11+.055*(j%3))*Math.sqrt(f),tail=Math.sin(t*3+i+j)*2;c.beginPath();c.moveTo(Math.cos(a)*r*.76,Math.sin(a)*r*.76+f*f*34);c.lineTo(Math.cos(a)*r+tail,Math.sin(a)*r+f*f*34);c.stroke()}c.restore()}
 }else if(mode==='rosa'){
 particles.forEach((p,i)=>{let im=i%4===0?doll2:doll1;if(!im.complete||!im.naturalWidth)return;let scale=.08+p.s*.11,ww=Math.min(w*.19,im.naturalWidth*scale),hh=ww*im.naturalHeight/im.naturalWidth;c.save();c.globalAlpha=.16+.2*p.k;c.translate((p.x*w+Math.sin(t*.8+p.phase)*20),((p.y*(h+hh)+t*(9+13*p.s))%(h+hh))-hh/2);c.rotate(Math.sin(t*.6+p.phase)*.06);c.drawImage(im,-ww/2,-hh/2,ww,hh);c.restore()})
 }else particles.forEach((p,i)=>{
 c.save();let x=(p.x*w+Math.sin(t*.65+p.phase)*13),y=(p.y*(h+52)+t*(13+22*p.s))%(h+52)-26;c.translate(x,y);c.globalAlpha=.35+.48*p.k;c.rotate(Math.sin(t*.8+p.phase)*.7);
 if(mode==='nieve'){c.fillStyle='#fff';c.shadowColor='#8db5da';c.shadowBlur=6;c.beginPath();c.arc(0,0,1.2+2.8*p.s,0,Math.PI*2);c.fill()}
 else if(mode==='confeti'){c.fillStyle=['#ffbf26','#d32932','#39b0b8','#8859e3'][i%4];c.fillRect(-2,-5,4,10)}
 else if(mode==='murciélagos'){c.translate((t*(23+29*p.s))%(w+70)-35,Math.sin(t*2+p.phase)*17);c.scale(.5+p.s*.4,.68+Math.sin(t*8+p.phase)*.08);c.fillStyle='#20172b';c.fill(new Path2D('M-20 -7 Q-10 -8 -3 0 L-2 -5 L0 -2 L3 -5 L3 0 Q10 -8 20 -7 Q14 -4 14 3 Q7 1 0 9 Q-6 1 -14 3 Q-14 -4 -20 -7'))}
 else if(mode==='corazones'){c.fillStyle=i%2?'#ee3257':'#ff97ad';c.font=(12+14*p.s)+'px serif';c.fillText('♥',0,0)}
 else{c.fillStyle=mode==='hojas'?(i%2?'#668e35':'#309462'):(i%2?'#f899b3':'#ffd2de');c.beginPath();c.ellipse(0,0,3+p.s*2,7+p.s*4,0,0,Math.PI*2);c.fill()}c.restore()
 });
 if(!motion.matches&&!document.hidden&&!document.body.classList.contains('calm'))frame=requestAnimationFrame(draw)
 }
 function refresh(){cancelAnimationFrame(frame);last=0;let selected='auto';try{selected=localStorage.getItem('nido-theme')||'auto'}catch{}mode=selected==='auto'?season(new Date()):selected==='off'?'':selected;document.body.dataset.ambient=mode;c.clearRect(0,0,w,h);if(mode&&!document.hidden&&!document.body.classList.contains('calm'))frame=requestAnimationFrame(draw)}
 addEventListener('nido-theme-change',refresh);new MutationObserver(refresh).observe(document.body,{attributes:true,attributeFilter:['class']});refresh();motion.addEventListener?.('change',refresh);document.addEventListener('visibilitychange',refresh);setInterval(refresh,60000)
 }
}
