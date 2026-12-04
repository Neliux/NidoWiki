const messages = [
  'Invita pa’ la causa', 'Te amo', 'Invítame un café', 'Quiero plata', 'Tengo hambre we',
  'Una empanadita no se niega', 'Claw pide merienda',
  'Pague ahora o no pague', 'Dame dinero, cariño', '*Rugido de panza*',
  'Que no falte el tereré', 'El arco no se paga solo',
];
const message = document.querySelector('#message');
let position = 0;
document.querySelector('#reason').addEventListener('click', () => {
  position = (position + 1) % messages.length;
  message.textContent = messages[position];
  message.classList.remove('pop');
  void message.offsetWidth;
  message.classList.add('pop');
});
