if(['#arrow','#ficha','#apariencia','#habilidades','#personalidad','#curiosidades'].includes(location.hash))location.replace('arrow.html'+location.hash);
const $=s=>document.querySelector(s),grid=$('.grid'),cards=[...grid.children],q=$('form input'),norm=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function sort(){try{const visits=a=>Number(localStorage.getItem('visitas-'+a.dataset.id)||0);cards.sort((a,b)=>visits(b)-visits(a)).forEach(a=>grid.append(a))}catch{}}
let expanded=false;const allButton=$('#all');
allButton.onclick=()=>{expanded=!expanded;search()};
function search(){let val=norm(q.value.trim()),n=0;for(let a of cards){a.hidden=!val.split(/\s+/).every(w=>norm(a.dataset.text).includes(w));if(!a.hidden)n++}if(!val&&!expanded)cards.slice(2).forEach(a=>a.hidden=true);
$('.heading h2').textContent=val?'Resultados':expanded?'Personajes':'Más populares';
allButton.hidden=!!val;allButton.textContent=expanded?'Ver los 2 más populares ↑':'Ver los 3 personajes ↓';$('.heading span').textContent=String(n).padStart(2,'0')+(n===1?' PERSONAJE':' PERSONAJES');$('#empty').hidden=n>0;$('.hint').hidden=!!val}
document.querySelector('nav a[href="#personajes"]').onclick=()=>{expanded=true;q.value='';search()};
if(location.hash==='#personajes')expanded=true;
onpageshow=()=>{sort();search()};q.oninput=search;$('form').onsubmit=e=>{e.preventDefault();if(!q.value.trim())$('#personajes').scrollIntoView();else if(cards.some(a=>!a.hidden))location.assign(cards.find(a=>!a.hidden).getAttribute('href'));else $('#empty').scrollIntoView()};$('#empty button').onclick=()=>{expanded=true;q.value='';search();q.focus()};
