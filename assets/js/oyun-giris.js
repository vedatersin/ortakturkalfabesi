(() => {
  const intro = document.querySelector('.oyun-giris');
  const game = document.querySelector('.oynatici');
  const trail = intro.querySelector('.sayfa-yolu');
  const frame = game.querySelector('iframe');
  const start = document.querySelector('#oyunu-ac');
  const preview = document.getElementById('oynanis');
  const pause = intro.querySelector('.oyun-dur');
  const watch = intro.querySelector('.oyun-izle');
  const modal = document.getElementById('oyun-video');
  const clip = modal.querySelector('video');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let manualPause = motion.matches;
  preview.muted = true;
  function reflectState() {
    const label = preview.paused ? 'Oynanışı başlat' : 'Oynanışı duraklat';
    pause.title = label;
    pause.setAttribute('aria-label', label);
    pause.querySelector('path').setAttribute('d', preview.paused ? 'M6 4 19 12 6 20Z' : 'M8 5v14M16 5v14');
  }
  function sync() {
    if (manualPause || document.hidden || intro.hidden || modal.open) preview.pause();
    else preview.play().catch(reflectState);
  }
  function playGame() {
    if (modal.open) modal.close();
    game.querySelector('.oynatici-ust').prepend(trail);
    intro.hidden = true;
    game.hidden = false;
    sync();
    if (!frame.hasAttribute('src')) frame.src = frame.dataset.src;
    frame.focus({preventScroll:true});
    window.scrollTo(0, 0);
  }
  preview.addEventListener('play', reflectState);
  preview.addEventListener('pause', reflectState);
  preview.addEventListener('error', () => {
    intro.classList.add('videosuz');
    intro.querySelector('.oyun-kumanda').hidden = true;
  });
  pause.addEventListener('click', () => { manualPause = !preview.paused; sync(); });
  watch.addEventListener('click', () => {
    modal.showModal();
    sync();
    if (!clip.hasAttribute('src')) clip.src = preview.src;
    else clip.currentTime = 0;
    clip.play().catch(() => {});
  });
  modal.querySelector('button').addEventListener('click', () => modal.close());
  modal.addEventListener('click', e => { if (e.target === modal) modal.close(); });
  modal.addEventListener('close', () => { clip.pause(); sync(); });
  start.addEventListener('click', playGame);
  document.addEventListener('visibilitychange', sync);
  motion.addEventListener('change', () => { manualPause = motion.matches; sync(); });
  reflectState();
  if(location.hash==='#oyna') playGame();
  else sync();
})();
