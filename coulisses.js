// Réutilise les films et le lecteur du portfolio, y compris après un changement de catalogue.
(() => {
  const box = document.getElementById('plans');
  const shots = UsinerFilms.list.filter(f => (f.poster || Films.media(f.url)?.poster)
    && Films.media(f.url)?.type !== 'Instagram');
  const lead = shots.findIndex(f => Films.media(f.url)?.id === 'Z2Fl4zc_oDY');
  if (lead > 0) shots.unshift(shots.splice(lead, 1)[0]);
  if (!shots.length) return;
  const $ = sel => box.querySelector(sel);
  const number = n => String(n).padStart(2, '0');
  const watch = $('.plans-watch'), pause = $('.plans-pause');
  const images = [], steps = [];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const language = (fr,en) => document.documentElement.lang === 'en' ? en : fr;
  let index = 0, visible = false, timer, startX, startY;
  let stopped = !window.usinerMotion.enabled() || reduce.matches;
  function refresh() {
    const film = shots[index];
    const count = number(index + 1) + ' / ' + number(shots.length);
    $('.plans-watch small').textContent = language('Voir le film','Watch film')+'   ·   '+count;
    $('.plans-watch strong').textContent = film.title;
    box.setAttribute('aria-label',language('Extraits du portfolio','Portfolio highlights'));
    $('.plans-prev').setAttribute('aria-label',language('Image précédente','Previous image'));
    $('.plans-next').setAttribute('aria-label',language('Image suivante','Next image'));
    pause.setAttribute('aria-label',stopped ? language('Démarrer le diaporama','Play slideshow') : language('Mettre le diaporama en pause','Pause slideshow'));
    pause.querySelector('path').setAttribute('d', stopped ? 'M6 3l14 9-14 9z' : 'M5 4h5v16H5zM14 4h5v16h-5z');
    watch.setAttribute('aria-live', stopped ? 'polite' : 'off');
    images.forEach((img,i) => {
      img.classList.toggle('actif', i === index);
      steps[i].classList.toggle('actif', i === index);
    });
  }
  function schedule(){
    clearTimeout(timer);
    if (!stopped && visible && shots.length>1 && !document.hidden && !document.querySelector('dialog[open]')) {
      timer = setTimeout(()=>move(1,false), 7000);
    }
  }
  function move(delta,manual=true){
    if(manual) stopped = true;
    index = (index + delta + shots.length) % shots.length;
    refresh();
    schedule();
  }
  for(const film of shots){
    const img = new Image(), step = document.createElement('i');
    img.loading = 'lazy';
    img.dataset.film = Films.media(film.url)?.id || film.url;
    $('.plans-images').append(img);
    $('.plans-position').append(step);
    images.push(img);
    steps.push(step);
    Films.cover(img,film);
  }
  watch.onclick = () => UsinerFilms.watch([shots[index]]);
  pause.onclick = () => { stopped = !stopped; refresh(); schedule() };
  $('.plans-prev').onclick = () => move(-1);
  $('.plans-next').onclick = () => move(1);
  if(shots.length === 1) $('.plans-cycle').style.display='none';
  box.addEventListener('keydown',e=>{
    if(e.key==='ArrowRight' || e.key==='ArrowLeft'){
      e.preventDefault();
      move(e.key==='ArrowRight' ? 1 : -1);
    }
  });
  box.addEventListener('focusin', e=>{
    if(e.target.matches(':focus-visible') && e.target!==pause){stopped=true;refresh();schedule()}
  });
  box.addEventListener('pointerdown', e=>{
    if(!e.isPrimary || e.target.closest('button'))return;
    startX=e.clientX;startY=e.clientY;
  });
  box.addEventListener('pointercancel',()=>{startX=null});
  box.addEventListener('pointerup', e=>{
    if(startX==null || !e.isPrimary)return;
    const dx=e.clientX-startX,dy=e.clientY-startY;startX=null;
    if(Math.abs(dx)>Math.max(42,Math.abs(dy)*1.7))move(dx<0 ? 1 : -1);
  });
  new MutationObserver(refresh).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  const modalObserver = new MutationObserver(schedule);
  document.querySelectorAll('dialog').forEach(el=>modalObserver.observe(el,{attributes:true,attributeFilter:['open']}));
  document.addEventListener('visibilitychange',schedule);
  reduce.addEventListener?.('change',()=>{stopped=true;refresh();schedule()});
  box.hidden=false;
  refresh();
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry])=>{visible=entry.intersectionRatio>=.3;schedule()},{threshold:[0,.3]}).observe(box);
  }
})();
