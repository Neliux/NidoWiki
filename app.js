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
  button.textContent = '♡ Me gusta';
  button.setAttribute('aria-pressed', 'false');
  const status = document.createElement('span');
  status.setAttribute('role', 'status');
  holder.append(button, status);
  aside.querySelector('h3').after(holder);
  const skin = document.createElement('style');
  skin.textContent = `
    .character-likes {display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;padding:14px 16px;border-bottom:1px solid #ad667766;background:color-mix(in srgb,#ad2549 10%,var(--ambient-paper,#fff))}
    .character-likes button {min-height:44px;padding:8px 13px;border:1px solid #ab2046;border-radius:9px;background:#ab2046;color:#fff;font-weight:700}
    .character-likes button[aria-pressed="true"] {background:#fce4ec;color:#861838}
    .character-likes button:focus-visible {outline:2px solid #ff7da1;outline-offset:3px}
    .character-likes button:disabled {cursor:wait}
    .character-likes span[role="status"] {font-size:.85rem;color:var(--ambient-ink,#17191f)}
    .character-likes strong {font-size:1.22rem;font-variant-numeric:tabular-nums}
  `;
  document.head.append(skin);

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
    if (!loaded) status.textContent = 'Cargando…';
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
      const count = document.createElement('strong');
      count.textContent = new Intl.NumberFormat('es-PY').format(result.count);
      status.replaceChildren(count, ' Me gusta');
    } catch {
      status.textContent = 'No se pudieron cargar los votos.';
      loaded = false;
    } finally {
      button.textContent = loaded ? liked ? '♥ Te gusta' : '♡ Me gusta' : 'Reintentar';
      button.disabled = false;
    }
  }
  button.addEventListener('click', () => sync(loaded ? !liked : null));
  sync(null);
}

addCharacterLikes({"projectUrl":"https://eyvzpzwagdccphsktogu.supabase.co","publicKey":"sb_publishable_TuwjOiBnavNXWkxzGye_Jw_20vuNP8E"});
