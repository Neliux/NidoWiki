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
  const noticeKey = 'nido-news-notices';
  const read = (key, fallback) => {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
  };
  const save = (key, value) => {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
  };
  let seen = new Set(read(readKey, []));
  let entries = [];
  let loaded = false;
  let enabled = read(noticeKey, false);
  const notified = new Set(read('nido-news-delivered', []));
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
    for (const item of entries) {
      const card = document.createElement('article');
      card.className = item.destacado ? 'news-story news-feature' : 'news-story';
      const heading = document.createElement('h3');
      heading.textContent = item.titulo;
      const body = document.createElement('p');
      body.textContent = item.texto;
      card.append(heading, body);
      if (item.enlace) {
        const url = new URL(item.enlace);
        if (url.protocol === 'https:') {
          const link = document.createElement('a');
          link.href = url.href;
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
          link.textContent = 'Leer en MANGA Plus Creators';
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
    if (enabled) {
      enabled = false;
      status.textContent = 'Avisos desactivados.';
    } else {
      if (!('Notification' in window) || !('serviceWorker' in navigator)) {
        status.textContent = 'Este navegador no admite avisos web en esta vista.';
        return;
      }
      try {
        if (await Notification.requestPermission() !== 'granted') {
          status.textContent = 'El navegador no concedió permiso para mostrar avisos.';
          return;
        }
        await navigator.serviceWorker.register('noticias-sw.js');
        for (const item of entries) notified.add(item.id);
        save('nido-news-delivered', [...notified]);
        enabled = true;
        status.textContent = 'Avisos activados mientras la wiki esté abierta.';
      } catch {
        status.textContent = 'No se pudieron activar los avisos.';
        return;
      }
    }
    save(noticeKey, enabled);
    updateToggle();
  };
  async function refresh() {
    try {
      const response = await fetch('noticias.json', {cache:'no-store'});
      if (!response.ok) throw Error('Noticias no disponibles');
      entries = await response.json();
      loaded = true;
      draw();
      if (panel.open) markSeen();
      else updateBadge();
      if (!enabled || window.Notification?.permission !== 'granted') return;
      const registration = await navigator.serviceWorker.getRegistration();
      if (!registration?.active) return;
      for (const item of entries) {
        if (seen.has(item.id) || notified.has(item.id)) continue;
        await registration.showNotification(item.titulo, {
          body:item.texto, icon:'sello.webp', tag:'nido-news-' + item.id
        });
        notified.add(item.id);
        save('nido-news-delivered', [...notified]);
      }
    } catch {
      if (!loaded && panel.open) status.textContent = 'No se pudieron cargar las noticias. Intenta de nuevo.';
    }
  }
  trigger.onclick = () => {
    status.textContent = enabled ? 'Avisos activados mientras la wiki esté abierta.' : '';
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
  updateToggle();
  updateBadge();
  refresh();
  if (new URLSearchParams(location.search).has("noticias")) trigger.click();
  setInterval(refresh, 60000);
})();
