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
let position = -1;
let audioContext;
let bounce;

function playEffect(roar) {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  audioContext ||= new Audio();
  audioContext.resume().catch(() => {});
  const start = audioContext.currentTime;
  const voice = audioContext.createOscillator();
  const gain = audioContext.createGain();
  const duration = roar ? .46 : .13;
  voice.type = roar ? 'triangle' : 'sine';
  voice.frequency.setValueAtTime(roar ? 115 : 520, start);
  voice.frequency.exponentialRampToValueAtTime(roar ? 42 : 130, start + duration);
  gain.gain.setValueAtTime(.001, start);
  gain.gain.exponentialRampToValueAtTime(roar ? .20 : .12, start + .018);
  gain.gain.exponentialRampToValueAtTime(.001, start + duration);
  voice.connect(gain).connect(audioContext.destination);
  voice.start(start);
  voice.stop(start + duration);
}

mascot.addEventListener('click', () => {
  const lines = [...messages, ...roarLines];
  position = (position + 1) % lines.length;
  message.textContent = lines[position];
  try { playEffect(position >= messages.length); } catch {}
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
      sprite.classList.add('blink');
      setTimeout(() => sprite.classList.remove('blink'), 150);
    }
    scheduleBlink();
  }, 11000 + Math.random() * 9000);
}
scheduleBlink();
