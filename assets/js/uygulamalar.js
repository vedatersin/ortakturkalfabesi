(() => {
  const area = document.querySelector('.oa-katalog');
  const one = s => area.querySelector(s);
  const hero = one('.oa-vitrin');
  const video = one('.oa-medya video');
  const caption = one('.oa-aciklama');
  const link = one('.oa-ac');
  const toggle = one('.oa-dur');
  const dialog = one('.oa-dialog');
  const sequence = [...area.querySelectorAll('.oa-kart')];
  const dots = one('.oa-adimlar');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const label = card => card.querySelector('h3 span').textContent;
  let item = 0, visible = true, paused = motion.matches;
  let previewSeconds = 0;
  // Tüm metinler aynı hücrede yer kaplar, video değiştiğinde kartlar kaymaz.
  const panels = sequence.map(card => {
    const panel = document.createElement('div');
    const heading = document.createElement('h2');
    heading.append(...card.querySelector('h3').cloneNode(true).childNodes);
    const info = document.createElement('p');
    info.textContent = card.querySelector('.oa-yazi p').textContent;
    panel.append(heading, info);
    return panel;
  });
  caption.replaceChildren(...panels);
  function markPaused(value) {
    const title = value ? 'Oynanışı başlat' : 'Oynanışı duraklat';
    toggle.classList.toggle('bekliyor',value);
    toggle.setAttribute('aria-label',title);
    toggle.title = title;
  }
  function sync() {
    if (dialog.open) return;
    if (paused || !visible || document.hidden) video.pause();
    else video.play().catch(e => { if(e.name !== 'AbortError') markPaused(true); });
    markPaused(video.paused);
  }
  dots.replaceChildren(...sequence.map((card,index) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('aria-label',label(card)+' videosu');
    btn.title = label(card);
    btn.onclick = () => select(index);
    return btn;
  }));
  function select(index, announce = true) {
    item = (index + sequence.length) % sequence.length;
    const card = sequence[item];
    dots.dataset.sira = (item+1) + ' / ' + sequence.length;
    const title = label(card);
    for(const other of area.querySelectorAll('.oa-kart.secili')) other.classList.remove('secili');
    card.classList.add('secili');
    [...dots.children].forEach((d,i) => d.setAttribute('aria-pressed',String(i===item)));
    dots.style.setProperty('--zaman',0);
    caption.querySelector('.aktif')?.classList.remove('aktif');
    panels[item].classList.add('aktif');
    caption.classList.remove('geldi');
    requestAnimationFrame(()=>caption.classList.add('geldi'));
    const target = new URL(card.querySelector('a').href);
    if(target.pathname.includes('/egitsel-oyunlar/')) target.hash = 'oyna';
    link.href = target.href;
    link.setAttribute('aria-label','Oyna — ' + title);
    if(announce) one('[role=status]').textContent = title + ', ' + (item+1) + ' / ' + sequence.length;
    video.setAttribute('aria-label',title+' oynanış videosu');
    video.poster = card.querySelector('img').src;
    // Otomatik geçişlerde kısa kesit, kartın oynat düğmesinde tam kayıt.
    previewSeconds = Number(card.dataset.onizleme || 0);
    video.src = card.dataset.oynanis;
    video.muted = true;
    sync();
  }
  one('.oa-geri').onclick = () => select(item-1);
  one('.oa-ileri').onclick = () => select(item+1);
  hero.onkeydown = e => {
    if(e.key==='ArrowLeft' || e.key==='ArrowRight'){
      e.preventDefault();
      select(item+(e.key==='ArrowLeft'?-1:1));
    }
  };
  const media = one('.oa-medya');
  let touch;
  media.addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null;},{passive:true});
  media.addEventListener('touchend',e=>{
    if(!touch)return;
    const x=e.changedTouches[0].clientX-touch.clientX, y=e.changedTouches[0].clientY-touch.clientY;
    if(Math.abs(x)>55 && Math.abs(x)>1.6*Math.abs(y)) select(item+(x<0?1:-1));
    touch=null;
  },{passive:true});
  toggle.onclick = () => {
    if(video.error) video.load();
    paused = !video.paused;
    sync();
  };
  video.addEventListener('play',()=>markPaused(false));
  video.addEventListener('pause',()=>markPaused(true));
  video.addEventListener('ended',()=>{
    if(paused || dialog.open) return;
    select(item+1,false);
  });
  video.addEventListener('timeupdate',()=>{
    if(!video.duration) return;
    const duration = previewSeconds || video.duration;
    dots.style.setProperty('--zaman',Math.min(1,video.currentTime/duration));
    if(previewSeconds && !paused && !dialog.open && video.currentTime>=duration) select(item+1,false);
  });
  video.addEventListener('error',()=>markPaused(true));
  document.addEventListener('visibilitychange',sync);
  motion.addEventListener('change',()=>{paused=motion.matches; sync();});
  if('IntersectionObserver' in window) new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    sync();
  }).observe(hero);
  // Aynı oynatıcıyı büyütmek, videoyu tekrar indirip başa sarmayı önler.
  function expand(){
    previewSeconds = 0;
    dialog.append(video);
    video.controls = true;
    dialog.showModal();
    video.play().catch(()=>{});
  }
  one('.oa-buyut').onclick = expand;
  dialog.querySelector('button').onclick = () => dialog.close();
  dialog.onclick = e => { if(e.target===dialog) dialog.close(); };
  dialog.addEventListener('close',()=>{
    video.controls = false;
    video.muted = true;
    media.prepend(video);
    if(video.ended) video.currentTime = 0;
    sync();
  });

  sequence.forEach((card,index)=>{
    card.querySelector('.oa-izle').onclick=()=>{
      select(index);
      expand();
    };
  });
  hero.hidden=false;
  select(0,false);
  function oldLink(){
    if(['#oyunlar','#uygulamalar'].includes(location.hash)) one('#kesfet').scrollIntoView();
  }
  oldLink();
  window.addEventListener('hashchange',oldLink);
})();
