const messages = [
  'Invítame pa’ la causa', 'Te amo', 'Invítame un café', 'Quiero plata', 'Tengo hambre we',
  'No le digo que no a una empanadita', 'Quiero merendar',
  'Pague ahora o no pague', 'Dame dinero, cariño', 'Me ruge la panza',
  'Que no me falte el tereré', 'El arco no se paga solo',
];
const roarLines = ['¡GHH-RAAK!', '¡GRRRAAAH!', '¡RAAAWR!'];
const message = document.querySelector('#message');
const mascot = document.querySelector('#claw-mascot');
const sprite = mascot.querySelector('.claw-sprite');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const lines = [...messages, ...roarLines];
let previousLine;
let phraseQueue = [];
const clickSound = new Audio('claw-pop.mp3');
clickSound.preload = 'auto';
let bounce;

mascot.addEventListener('click', () => {
  if (!phraseQueue.length) {
    phraseQueue = [...lines];
    for (let i = phraseQueue.length - 1; i > 0; i--) {
      const pick = Math.floor(Math.random() * (i + 1));
      [phraseQueue[i], phraseQueue[pick]] = [phraseQueue[pick], phraseQueue[i]];
    }
    if (phraseQueue[0] === previousLine) {
      [phraseQueue[0], phraseQueue[1]] = [phraseQueue[1], phraseQueue[0]];
    }
  }
  previousLine = phraseQueue.shift();
  message.textContent = previousLine;
  try {
    clickSound.currentTime = 0;
    clickSound.play().catch(() => {});
  } catch {}
  if (reducedMotion.matches) return;
  bounce?.cancel();
  bounce = sprite.animate([
    {transform:'scale(1)'},
    {transform:'scale(.81,.86)',offset:.27},
    {transform:'scale(1.08,1.05)',offset:.65},
    {transform:'scale(1)'}
  ], {duration:330,easing:'ease-out'});
});

function scheduleBlink() {
  setTimeout(() => {
    if (!document.hidden && !reducedMotion.matches) {
      const blink = duration => {
        sprite.classList.add('blink');
        setTimeout(() => sprite.classList.remove('blink'), duration);
      };
      if (Math.random() < .5) blink(150);
      else {
        blink(90);
        setTimeout(() => blink(90), 165);
      }
    }
    scheduleBlink();
  }, 5000 + Math.random() * 5000);
}
scheduleBlink();
