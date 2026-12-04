(()=>{
const gear=document.querySelector('#gear'),panel=document.createElement('dialog');
panel.id='settings';panel.setAttribute('aria-label','Ajustes');
panel.innerHTML=`<button class="close" aria-label="Cerrar ajustes">×</button><h2>Ajustes</h2>
<label>Modo oscuro<input type="checkbox" id="night"></label>
<label>Texto grande<input type="checkbox" id="large"></label>
<label>Reducir animaciones<input type="checkbox" id="calm"></label>
<label>Fondo navideño más visible<input type="checkbox" id="christmas-clear"></label>
<label class="theme-row">Ambiente<select id="theme"><option value="auto">Según la fecha</option><option value="nieve">Navidad</option><option value="fuegos">Año Nuevo</option><option value="corazones">San Valentín</option><option value="hojas">Día de la Tierra</option><option value="confeti">Día de la Amistad</option><option value="pétalos">Primavera</option><option value="murciélagos">Halloween</option><option value="teto">Teto</option><option value="off">Sin efectos</option></select></label>
`;
document.body.append(panel);
const get=(key,def)=>{try{return localStorage.getItem('nido-'+key)??def}catch{return def}},set=(key,val)=>{try{localStorage.setItem('nido-'+key,val)}catch{}};
const find=s=>panel.querySelector(s);
gear.onclick=()=>panel.showModal();find('.close').onclick=()=>panel.close();panel.onclick=e=>{if(e.target===panel){let r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close()}};

const theme=find('#theme');let savedTheme=get('theme','auto');if(savedTheme==='rosa'){savedTheme='teto';set('theme','teto')}theme.value=savedTheme;theme.onchange=()=>{set('theme',theme.value);dispatchEvent(new Event('nido-theme-change'))};
for(const box of panel.querySelectorAll('[type=checkbox]')){box.checked=get(box.id,'0')==='1';document.body.classList.toggle(box.id,box.checked);box.onchange=()=>{set(box.id,+box.checked);document.body.classList.toggle(box.id,box.checked)}}
})();
