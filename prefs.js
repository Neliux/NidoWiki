(()=>{
const gear=document.querySelector('#gear'),panel=document.createElement('dialog');
panel.id='settings';panel.setAttribute('aria-label','Ajustes');
panel.innerHTML=`<button class="close" aria-label="Cerrar ajustes">×</button><h2>Ajustes</h2>
<label>Modo oscuro<input type="checkbox" id="night"></label>
<label>Texto grande<input type="checkbox" id="large"></label>
<label>Reducir animaciones<input type="checkbox" id="calm"></label>
<label class="theme-row">Ambiente<select id="theme"><option value="auto">Según la fecha</option><option value="nieve">Navidad</option><option value="fuegos">Año Nuevo</option><option value="corazones">San Valentín</option><option value="hojas">Día de la Tierra</option><option value="confeti">Día de la Amistad</option><option value="pétalos">Primavera</option><option value="murciélagos">Halloween</option><option value="teto">Teto</option><option value="off">Sin efectos</option></select></label>
<button class="listen">Escuchar música</button>
`;
document.body.append(panel);
const get=(key,def)=>{try{return localStorage.getItem('nido-'+key)??def}catch{return def}},set=(key,val)=>{try{localStorage.setItem('nido-'+key,val)}catch{}};
const find=s=>panel.querySelector(s),audio=new Audio('gemi2.mp3'),button=find('.listen');
audio.loop=true;audio.preload='metadata';audio.volume=1;audio.playbackRate=1.5;
gear.onclick=()=>panel.showModal();find('.close').onclick=()=>panel.close();panel.onclick=e=>{if(e.target===panel){let r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close()}};

let source='',waiting=false;
const theme=find('#theme');let savedTheme=get('theme','auto');if(savedTheme==='rosa'){savedTheme='teto';set('theme','teto')}theme.value=savedTheme;theme.onchange=()=>{set('theme',theme.value);dispatchEvent(new Event('nido-theme-change'))};
const today=()=>{const d=new Date();return d.getMonth()===11&&d.getDate()===28};
let pauseTimer, countdownActive=false;
function update(){if(countdownActive)return;let playing=!audio.paused;button.textContent=playing?'Pausar música':'Escuchar música';gear.classList.toggle('playing',playing)}
audio.onplaying=audio.onpause=update;
function stop(){clearTimeout(pauseTimer);countdownActive=false;button.disabled=false;waiting=false;audio.pause();source='';try{sessionStorage.setItem('nido-paused','1');sessionStorage.removeItem('track')}catch{}update()}
async function play(kind){waiting=false;source=kind;audio.volume=1;audio.playbackRate=1.5;try{await audio.play();try{sessionStorage.removeItem('nido-paused')}catch{}update()}catch(e){if(e.name==='NotAllowedError'){waiting=true}}}
const pauseCountdown=[
  ...Array.from({length:15},(_,index)=>String(15-index)),
  '0,5','0,4','0,3','0,2','0,1','0,05','0,04','0,03','0,02','0,01',
];
let pauseDeadline=0;
function startPauseCountdown(deadline=Date.now()+15000){
  pauseDeadline=deadline;
  countdownActive=true;
  button.disabled=true;
  function tick(){
    const remaining=pauseDeadline-Date.now();
    if(remaining<=0){
      countdownActive=false;
      button.disabled=false;
      pauseDeadline=0;
      update();
      return;
    }
    const elapsed=15000-Math.min(15000,remaining);
    const index=elapsed<12000?Math.floor(elapsed/800):15+Math.floor((elapsed-12000)/300);
    button.textContent='Pausar música en '+pauseCountdown[index];
    const next=index<15?(index+1)*800:12000+(index-14)*300;
    pauseTimer=setTimeout(tick,Math.max(1,next-elapsed));
  }
  tick();
}
button.onclick=()=>{
  if(countdownActive)return;
  if(!audio.paused){stop();return}
  audio.currentTime=0;
  play('manual').then(()=>{if(!audio.paused)startPauseCountdown()});
};
for(const box of panel.querySelectorAll('[type=checkbox]')){box.checked=get(box.id,'0')==='1';document.body.classList.toggle(box.id,box.checked);box.onchange=()=>{set(box.id,+box.checked);document.body.classList.toggle(box.id,box.checked)}}
function resume(){let saved,paused=false;try{saved=JSON.parse(sessionStorage.getItem('track'));sessionStorage.removeItem('track');paused=sessionStorage.getItem('nido-paused')==='1'}catch{}
if(saved&&Date.now()-saved.at<30000&&(saved.kind==='manual'||(today()))){audio.currentTime=saved.t;play(saved.kind).then(()=>{if(!audio.paused&&saved.pauseDeadline>Date.now())startPauseCountdown(saved.pauseDeadline)})}
else if(today()&&!paused)play('holiday')}
addEventListener('pageshow',resume);
addEventListener('pagehide',()=>{clearTimeout(pauseTimer);countdownActive=false;button.disabled=false;if(!audio.paused){try{sessionStorage.setItem('track',JSON.stringify({at:Date.now(),kind:source,t:audio.currentTime,pauseDeadline}))}catch{}audio.pause()}waiting=false});
for(const type of ['click','keydown'])document.addEventListener(type,e=>{if(waiting&&!panel.contains(e.target)&&!gear.contains(e.target))play(source)},true);
let last=today();setInterval(()=>{if(last===today())return;last=today();if(last&&audio.paused)play('holiday');if(!last&&source==='holiday')stop()},30000)
})();
