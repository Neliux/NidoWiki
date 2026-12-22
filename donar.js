const messages = [
  'Invita pa’ la causa', 'Te amo', 'Invítame un café', 'Quiero plata', 'Tengo hambre we',
  'Una empanadita no se niega', 'Claw pide merienda',
  'Pague ahora o no pague', 'Dame dinero, cariño', '*Rugido de panza*',
  'Que no falte el tereré', 'El arco no se paga solo',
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
let audioContext;
let bounce;

function playRoar() {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  audioContext ||= new Audio();
  audioContext.resume().catch(() => {});
  const start = audioContext.currentTime;
  const voice = audioContext.createOscillator();
  const gain = audioContext.createGain();
  const duration = .46;
  voice.type = 'triangle';
  voice.frequency.setValueAtTime(115, start);
  voice.frequency.exponentialRampToValueAtTime(42, start + duration);
  gain.gain.setValueAtTime(.001, start);
  gain.gain.exponentialRampToValueAtTime(.20, start + .018);
  gain.gain.exponentialRampToValueAtTime(.001, start + duration);
  voice.connect(gain).connect(audioContext.destination);
  voice.start(start);
  voice.stop(start + duration);
}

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
    if (roarLines.includes(previousLine)) setTimeout(playRoar, 140);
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
