(() => {
  const gear = document.querySelector('#gear');
  if (!gear) return;
  const bell = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></svg>';
  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'news-trigger';
  trigger.innerHTML = bell + '<span hidden></span>';
  trigger.setAttribute('aria-haspopup', 'dialog');
  gear.after(trigger);
  const badge = trigger.querySelector('span');
  const panel = document.createElement('dialog');
  panel.className = 'news-panel';
  panel.setAttribute('aria-labelledby', 'news-title');
  panel.innerHTML = '<div class="news-head"><h2 id="news-title">Noticias de El Nido</h2><button type="button" class="news-notify"></button><button type="button" class="news-close" aria-label="Cerrar noticias">×</button></div><p class="news-status" role="status"></p><div class="news-list"></div>';
  document.body.append(panel);
  const list = panel.querySelector('.news-list');
  const status = panel.querySelector('.news-status');
  const toggle = panel.querySelector('.news-notify');
  const readKey = 'nido-news-read';
  const read = (key, fallback) => {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
  };
  const save = (key, value) => {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
  };
  let seen = new Set(read(readKey, []));
  let entries = [];
  let loaded = false;
  let enabled = false;
  const pushApi = 'https://eyvzpzwagdccphsktogu.supabase.co/functions/v1/nido-news-push';
  const pushKey = 'BJ4KDWOpnEYW8H1EJjD26bMiGQ2dfjZza12XQdvnZcRSU-Xq8t12qdRzsgBf2f07hElCYwk9a29tDlE1oBYopBQ';
  const worker = 'noticias-sw.js';
  let pushRegistration;
  async function send(action, subscription, token) {
    const response = await fetch(pushApi, {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({action, subscription, token})
    });
    if (!response.ok) throw Error('Push subscription failed');
  }
  function updateBadge() {
    const total = entries.filter(item => !seen.has(item.id)).length;
    badge.hidden = total === 0;
    badge.textContent = total;
    trigger.setAttribute('aria-label', total ? 'Noticias: ' + total + ' sin leer' : 'Noticias');
  }
  function markSeen() {
    for (const item of entries) seen.add(item.id);
    save(readKey, [...seen]);
    updateBadge();
  }
  function draw() {
    list.replaceChildren();
    for (const item of [...entries].reverse()) {
      const card = document.createElement('article');
      card.className = item.destacado ? 'news-story news-feature' : 'news-story';
      const heading = document.createElement('h3');
      heading.textContent = item.titulo;
      const body = document.createElement('p');
      body.textContent = item.texto;
      const meta = document.createElement('div');
      meta.className = 'news-meta';
      meta.textContent = item.tipo === 'capitulo' ? 'Nuevo capítulo' : 'Aviso de la wiki';
      if (item.fecha) {
        const date = document.createElement('time');
        date.dateTime = item.fecha;
        date.textContent = new Intl.DateTimeFormat('es-PY', {dateStyle:'long', timeZone:'UTC'}).format(new Date(item.fecha));
        meta.append(' · ', date);
      }
      card.append(meta, heading, body);
      if (item.detalle) {
        const detail = document.createElement('p');
        detail.textContent = item.detalle;
        card.append(detail);
      }
      if (item.enlace) {
        const url = new URL(item.enlace);
        if (url.protocol === 'https:') {
          const link = document.createElement('a');
          link.href = url.href;
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
          link.textContent = item.tipo === 'capitulo' ? 'Leer capítulo en MANGA Plus Creators' : 'Abrir enlace';
          card.append(link);
        }
      }
      list.append(card);
    }
  }
  function updateToggle() {
    toggle.innerHTML = bell + (enabled ? ' Desactivar avisos' : ' Activar avisos');
    toggle.setAttribute('aria-pressed', String(enabled));
  }
  toggle.onclick = async () => {
    if (!('Notification' in window) || !('serviceWorker' in navigator) || !('PushManager' in window)) {
      status.textContent = 'Si usas iPhone o iPad, añade la wiki a la pantalla de inicio y ábrela desde allí.';
      return;
    }
    if (!pushRegistration) {
      status.textContent = 'Estamos preparando los avisos. Vuelve a pulsar en unos segundos.';
      return;
    }
    toggle.disabled = true;
    try {
      const registration = pushRegistration;
      let subscription;
      let token = read('nido-push-token', '');
      if (enabled) {
        subscription = await registration.pushManager.getSubscription();
        if (subscription && token) await send('unsubscribe', subscription, token);
        if (subscription) await subscription.unsubscribe();
        save('nido-push-active', false);
        enabled = false;
        status.textContent = 'Notificaciones desactivadas.';
      } else {
        const key = Uint8Array.from(atob(pushKey.replace(/-/g,'+').replace(/_/g,'/') + '='), c => c.charCodeAt(0));
        subscription ??= await registration.pushManager.subscribe({userVisibleOnly:true, applicationServerKey:key});
        token ||= Array.from(crypto.getRandomValues(new Uint8Array(32)), n => n.toString(16).padStart(2,'0')).join('');
        save('nido-push-token', token);
        await send('subscribe', subscription, token);
        save('nido-push-active', true);
        enabled = true;
        status.textContent = 'Recibirás novedades incluso con la wiki cerrada.';
      }
    } catch {
      status.textContent = 'No se pudo cambiar la suscripción. Revisa los permisos de notificaciones e inténtalo de nuevo.';
    } finally {
      toggle.disabled = false;
      updateToggle();
    }
  };
  if ('serviceWorker' in navigator && 'PushManager' in window) {
    navigator.serviceWorker.register(worker).then(() => navigator.serviceWorker.ready).then(async registration => {
      pushRegistration = registration;
      enabled = Boolean(read('nido-push-active', false) && window.Notification?.permission === 'granted' &&
        await registration?.pushManager.getSubscription());
      updateToggle();
    }).catch(() => {});
  }
  async function refresh() {
    try {
      const response = await fetch('noticias.json', {cache:'no-store'});
      if (!response.ok) throw Error('Noticias no disponibles');
      entries = await response.json();
      loaded = true;
      draw();
      if (panel.open) markSeen();
      else updateBadge();
    } catch {
      if (!loaded && panel.open) status.textContent = 'No se pudieron cargar las noticias. Intenta de nuevo.';
    }
  }
  trigger.onclick = () => {
    status.textContent = enabled ? 'Notificaciones activadas para este dispositivo.' : '';
    panel.showModal();
    markSeen();
    refresh();
  };
  panel.querySelector('.news-close').onclick = () => panel.close();
  window.addEventListener('storage', event => {
    if (event.key === readKey) {
      seen = new Set(read(readKey, []));
      updateBadge();
    }
  });
  const footer = document.querySelector('footer');
  if (footer) {
    const note = document.createElement('div');
    note.className = 'news-footer-note';
    note.innerHTML = '<p>Recarga la página de vez en cuando: hacemos cambios sin aviso.</p><button type="button" class="news-footer-toggle" aria-expanded="false" aria-controls="news-footer-info">Sobre la wiki y los avisos</button><p id="news-footer-info" hidden>MARCE creó el manga y Neliux creó la wiki. Los enlaces externos se rigen por las condiciones de sus respectivos sitios. Si activas los avisos, guardamos la suscripción de tu navegador para enviarte noticias. Puedes desactivarlos desde la campana.</p>';
    const footerToggle = note.querySelector('.news-footer-toggle');
    const footerInfo = note.querySelector('#news-footer-info');
    footerToggle.addEventListener('click', () => {
      footerInfo.hidden = !footerInfo.hidden;
      footerToggle.setAttribute('aria-expanded', String(!footerInfo.hidden));
    });
    footer.append(note);
  }
  updateToggle();
  updateBadge();
  refresh();
  if (new URLSearchParams(location.search).has("noticias")) trigger.click();
  setInterval(refresh, 60000);
})();
