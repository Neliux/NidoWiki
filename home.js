if(['#arrow','#ficha','#apariencia','#habilidades','#personalidad','#curiosidades'].includes(location.hash))location.replace('arrow.html'+location.hash);
const $=s=>document.querySelector(s),grid=$('.grid'),cards=[...grid.children],q=$('form input'),norm=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function sort(){try{const visits=a=>Number(localStorage.getItem('visitas-'+a.dataset.id)||0);cards.sort((a,b)=>visits(b)-visits(a)).forEach(a=>grid.append(a))}catch{}}
function search(){
 const val=norm(q.value.trim());
 for(const card of cards) card.hidden=!val.split(/\s+/).every(word=>norm(card.dataset.text).includes(word));
 const count=cards.filter(card=>!card.hidden).length;
 $('.heading h2').textContent=val?'Resultados':'Personajes';
 $('.heading span').textContent=String(count).padStart(2,'0')+(count===1?' PERSONAJE':' PERSONAJES');
 $('#empty').hidden=count>0;
 $('.hint').hidden=!!val;
}
onpageshow=()=>{sort();search()};q.oninput=search;$('form').onsubmit=e=>{e.preventDefault();if(!q.value.trim())$('#personajes').scrollIntoView();else if(cards.some(a=>!a.hidden))location.assign(cards.find(a=>!a.hidden).getAttribute('href'));else $('#empty').scrollIntoView()};$('#empty button').onclick=()=>{q.value='';search();q.focus()};
