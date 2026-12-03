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

function addCharacterLikes({projectUrl, publicKey}) {
  const character = location.pathname.split('/').at(-1).replace(/\.html$/, '');
  const aside = document.querySelector('main aside');
  if (!aside || !character) return;

  const holder = document.createElement('div');
  holder.className = 'character-likes';
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = 'Me gusta';
  button.setAttribute('aria-pressed', 'false');
  const status = document.createElement('span');
  status.setAttribute('role', 'status');
  holder.append(button, status);
  aside.append(holder);

  let visitor;
  try {
    visitor = localStorage.getItem('nido-like-visitor') || crypto.randomUUID();
    localStorage.setItem('nido-like-visitor', visitor);
  } catch {
    visitor = crypto.randomUUID();
  }

  let liked = false;
  let loaded = false;
  async function sync(next) {
    button.disabled = true;
    status.textContent = 'Cargando…';
    try {
      const response = await fetch(projectUrl + '/rest/v1/rpc/nido_likes', {
        method: 'POST',
        headers: {apikey: publicKey, 'Content-Type': 'application/json'},
        body: JSON.stringify({character_id: character, visitor_token: visitor, liked: next}),
      });
      if (!response.ok) throw new Error('Likes unavailable');
      const result = await response.json();
      liked = result.liked;
      loaded = true;
      button.setAttribute('aria-pressed', String(liked));
      status.textContent = result.count + (result.count === 1 ? ' voto' : ' votos');
    } catch {
      status.textContent = 'No se pudieron cargar los votos.';
      loaded = false;
    } finally {
      button.textContent = loaded ? liked ? 'Quitar me gusta' : 'Me gusta' : 'Reintentar';
      button.disabled = false;
    }
  }
  button.addEventListener('click', () => sync(loaded ? !liked : null));
  sync(null);
}

addCharacterLikes({"projectUrl":"https://eyvzpzwagdccphsktogu.supabase.co","publicKey":"sb_publishable_TuwjOiBnavNXWkxzGye_Jw_20vuNP8E"});
