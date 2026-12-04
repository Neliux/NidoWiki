(async function countVisitors({projectUrl, publicKey}) {
  const label=document.querySelector('[data-visitor-count]');
  if(!label)return;
  let visitor=null;
  try {
    visitor=localStorage.getItem('nido-like-visitor');
    if(!visitor){
      visitor=crypto.randomUUID();
      localStorage.setItem('nido-like-visitor',visitor);
    }
  } catch {
    visitor=null;
  }
  try {
    const response=await fetch(projectUrl+'/rest/v1/rpc/nido_visitors',{
      method:'POST',
      headers:{apikey:publicKey,'Content-Type':'application/json'},
      body:JSON.stringify({visitor_token:visitor}),
    });
    if(!response.ok)throw new Error('Counter unavailable');
    label.textContent=new Intl.NumberFormat('es-PY').format(await response.json());
  } catch {
    label.parentElement.textContent='Contador no disponible';
  }
})({"projectUrl":"https://eyvzpzwagdccphsktogu.supabase.co","publicKey":"sb_publishable_TuwjOiBnavNXWkxzGye_Jw_20vuNP8E"});
