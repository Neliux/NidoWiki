const tabs=[...document.querySelectorAll('.bar a')],sections=[...document.querySelectorAll('section')];
function selectTab(hash,move){
const active=tabs.find(a=>a.hash===hash)||tabs[0];
tabs.forEach((a,i)=>{a.classList.toggle('active',a===active);a.setAttribute('aria-current',a===active?'page':'false');sections[i].hidden=a!==active});
if(move){active.scrollIntoView({inline:'nearest',block:'nearest'});document.querySelector('.tabs').scrollIntoView({block:'start'})}
}
tabs.forEach(a=>a.onclick=e=>{e.preventDefault();history.pushState(null,'',a.hash);selectTab(a.hash,true)});
function sync(){if(location.hash==='#comunidad')return;selectTab(location.hash,tabs.some(a=>a.hash===location.hash))}
window.onhashchange=sync;window.onpopstate=sync;sync();
document.querySelector('.share').onclick=async()=>{const url=location.href.split('#')[0]+'#'+(document.body.id==='claw'?'ficha':'ficha');try{await navigator.clipboard.writeText(url);const s=document.querySelector('.share span');s.textContent='¡Enlace copiado!';document.querySelector('.share').querySelector('svg').style.color='#55cf87';setTimeout(()=>{s.textContent='Compartir ficha';document.querySelector('.share svg').style.color=''},2200)}catch{const d=document.querySelector('#enlace');d.showModal();d.querySelector('input').value=url;d.querySelector('input').select()}};
try{let key='visitas-'+location.pathname.split('/').pop().split('.')[0];localStorage.setItem(key,Number(localStorage.getItem(key)||0)+1)}catch{}
