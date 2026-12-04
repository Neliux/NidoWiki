(() => {
  const settings = document.querySelector('#gear');
  const date = new Date();
  if (!settings || date.getMonth() !== 3 || date.getDate() !== 1) return;

  const card = document.createElement('button');
  card.type = 'button';
  card.className = 'april-card';
  card.textContent = 'Día de los Inocentes';
  card.setAttribute('aria-haspopup', 'dialog');
  settings.after(card);

  const dialog = document.createElement('dialog');
  dialog.id = 'april-dialog';
  dialog.setAttribute('aria-labelledby', 'april-title');
  dialog.innerHTML = '<h2 id="april-title">¡Feliz día de los inocentes!</h2><button type="button" class="april-pause">Pausar la música</button><p class="april-count" hidden></p><form method="dialog"><button type="submit">Cerrar</button></form>';
  document.body.append(dialog);

  const pause = dialog.querySelector('.april-pause');
  const countdown = dialog.querySelector('.april-count');
  const audio = new Audio('gemi2.mp3');
  audio.loop = true;
  audio.playbackRate = 1.5;
  const decimals = ['0,5','0,4','0,3','0,2','0,1','0,05','0,04','0,03','0,02','0,01','0,005','0,001','0,0005','0,0001','0,00005','0,00001'];
  let timer;

  card.onclick = () => {
    pause.disabled = false;
    countdown.hidden = true;
    dialog.showModal();
    audio.currentTime = 0;
    audio.play().catch(() => {
      if (!dialog.open) return;
      pause.disabled = true;
      countdown.hidden = false;
      countdown.textContent = 'No se pudo reproducir la música.';
    });
  };
  pause.onclick = () => {
    const start = performance.now();
    pause.disabled = true;
    countdown.hidden = false;
    function tick(){
      const elapsed = performance.now() - start;
      if (elapsed >= 20000) {
        audio.pause();
        countdown.textContent = 'Música pausada.';
        return;
      }
      const whole = elapsed < 18000;
      const index = whole ? Math.floor(elapsed / 3600) : Math.floor((elapsed - 18000) * decimals.length / 2000);
      countdown.textContent = 'Pausando la música en: ' + (whole ? 5-index : decimals[index]);
      const next = whole ? (index + 1) * 3600 : 18000 + (index + 1) * 2000 / decimals.length;
      timer = setTimeout(tick, Math.max(1, Math.ceil(next - elapsed)));
    }
    tick();
  };
  dialog.addEventListener('close', () => {
    clearTimeout(timer);
    audio.pause();
  });
  addEventListener('pagehide', () => {
    if (dialog.open) dialog.close();
    audio.pause();
  });
})();
