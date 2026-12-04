const messages = [
  'Invita pa la causa', 'Te amo', 'Invítame un café', 'Quiero plata', 'Tengo hambre we',
  'Una empanadita no se niega', 'Oleada de chipitas', 'Claw pide merienda',
  'Que no falte el tereré', 'El arco no se paga solo',
];
const message = document.querySelector('#message');
const sound = document.querySelector('#sound');
let position = 0;
let context;
let loop;
let beat = 0;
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

function musicBeat() {
  const chords = [[130.81,164.81,196,246.94],[110,130.81,164.81,196],[87.31,110,130.81,164.81],[98,123.47,146.83,174.61]];
  const chord = chords[Math.floor(beat / 8) % chords.length];
  const time = context.currentTime;
  const phrase = [0,2,1,3,2,1,3,2];
  note(chord[phrase[beat % 8]] * 2, time, .45, .025);
  if (beat % 4 === 0) note(chord[0], time, .9, .018);
  beat++;
}

async function startSound() {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;
  try {
    context ||= new AudioContext();
    await context.resume();
    if (enabled || context.state !== 'running') return;
    enabled = true;
    sound.textContent = 'Silenciar';
    sound.setAttribute('aria-pressed', 'true');
    musicBeat();
    loop = setInterval(musicBeat, 380);
  } catch {}
}
function stopSound() {
  enabled = false;
  clearInterval(loop);
  if (context) context.suspend().catch(() => {});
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
  if (enabled) [523.25, 783.99].forEach((pitch, index) => note(pitch, context.currentTime + index * .06, .18, .085));
});
addEventListener('pagehide', stopSound);
if (location.hash === '#sonido') startSound();
