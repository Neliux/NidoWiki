const tabs=[...document.querySelectorAll('.bar a')],sections=[...document.querySelectorAll('section')];
function selectTab(hash,move){
const active=tabs.find(a=>a.hash===hash)||tabs[0];
tabs.forEach((a,i)=>{a.classList.toggle('active',a===active);a.setAttribute('aria-current',a===active?'page':'false');sections[i].hidden=a!==active});
if(move){active.scrollIntoView({inline:'nearest',block:'nearest'});document.querySelector('.tabs').scrollIntoView({block:'start'})}
}
tabs.forEach(a=>a.onclick=e=>{e.preventDefault();history.pushState(null,'',a.hash);selectTab(a.hash,true)});
function sync(){if(location.hash==='#comunidad')return;selectTab(location.hash,tabs.some(a=>a.hash===location.hash))}
window.onhashchange=sync;window.onpopstate=sync;sync();
const shareButton=document.querySelector('.share');
const shareDialog=document.querySelector('#enlace');
const shareInput=shareDialog.querySelector('input');
const copyButton=document.createElement('button');
const copyStatus=document.createElement('p');
copyButton.textContent='Copiar enlace';
copyStatus.setAttribute('role','status');
shareDialog.append(copyButton,copyStatus);
shareButton.onclick=()=>{
  shareInput.value=new URL(location.pathname,location.origin).href;
  copyStatus.textContent='';
  shareDialog.showModal();
  shareInput.select();
};
copyButton.onclick=async()=>{
  try{
    await navigator.clipboard.writeText(shareInput.value);
    copyStatus.textContent='Enlace copiado.';
  }catch{
    shareInput.select();
    copyStatus.textContent='El enlace está seleccionado. Puedes copiarlo desde el menú de tu dispositivo.';
  }
};

try{let key='visitas-'+location.pathname.split('/').pop().split('.')[0];localStorage.setItem(key,Number(localStorage.getItem(key)||0)+1)}catch{}
