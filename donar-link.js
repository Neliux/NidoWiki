document.querySelectorAll('.donate-link').forEach(link=>{
  link.addEventListener('click',event=>{
    if(event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    event.preventDefault();
    if(link.dataset.transitioning)return;
    link.dataset.transitioning='true';
    link.classList.add('donate-burst');
    setTimeout(()=>location.assign(link.href),360);
  });
});
