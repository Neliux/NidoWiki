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
  audio.playbackRate = 1.8;
  const totalDuration = 60000;
  const wholeDuration = 5000;
  const decimalInterval = 500;
  const decimalSteps = (totalDuration - wholeDuration) / decimalInterval;
  const decimalFormat = new Intl.NumberFormat('es', {maximumFractionDigits: 5});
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
      if (elapsed >= totalDuration) {
        audio.pause();
        countdown.textContent = 'Música pausada.';
        return;
      }
      const whole = elapsed < wholeDuration;
      const index = whole ? Math.floor(elapsed / 1000) : Math.floor((elapsed - wholeDuration) / decimalInterval);
      const decimal = .5 - (.5 - .00001) * index / (decimalSteps - 1);
      countdown.textContent = 'Pausando la música en: ' + (whole ? 5 - index : decimalFormat.format(decimal));
      const next = whole ? (index + 1) * 1000 : wholeDuration + (index + 1) * decimalInterval;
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
