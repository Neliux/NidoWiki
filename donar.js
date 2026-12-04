const messages = [
  'Invita pa’ la causa', 'Te amo', 'Invítame un café', 'Quiero plata', 'Tengo hambre we',
  'Una empanadita no se niega', 'Claw pide merienda',
  'Pague ahora o no pague', 'Dame dinero, cariño', '*Rugido de panza*',
  'Que no falte el tereré', 'El arco no se paga solo',
];
const message = document.querySelector('#message');
const sound = document.querySelector('#sound');
let position = 0;
let context;
const music = new Audio('donar-ambiente.mp3');
music.loop = true;
music.volume = .40;
music.preload = 'none';
let enabled = false;

function note(frequency, time, duration, loudness) {
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(.001, time);
  gain.gain.exponentialRampToValueAtTime(loudness, time + .035);
  gain.gain.exponentialRampToValueAtTime(.001, time + duration);
  oscillator.connect(gain).connect(context.destination);
  oscillator.start(time);
  oscillator.stop(time + duration);
}

async function startSound() {
  try {
    await music.play();
    enabled = true;
    sound.textContent = 'Silenciar';
    sound.setAttribute('aria-pressed', 'true');
  } catch {}
}
function stopSound() {
  enabled = false;
  music.pause();
  sound.textContent = 'Activar sonido';
  sound.setAttribute('aria-pressed', 'false');
}

sound.addEventListener('click', () => enabled ? stopSound() : startSound());
document.querySelector('#reason').addEventListener('click', () => {
  position = (position + 1) % messages.length;
  message.textContent = messages[position];
  message.classList.remove('pop');
  void message.offsetWidth;
  message.classList.add('pop');
  if (enabled) {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      context ||= new AudioContext();
      context.resume().then(() => {
        if (enabled) [523.25, 783.99].forEach((pitch, index) => note(pitch, context.currentTime + index * .06, .18, .085));
      }).catch(() => {});
    } catch {}
  }
});
addEventListener('pagehide', stopSound);
if (location.hash === '#sonido') startSound();
