(() => {
  const player = document.querySelector('.oynatici, [data-tam-ekran]');
  const frame = player.querySelector('iframe');
  const toggle = document.getElementById('genislet');
  const expanded = () => document.fullscreenElement === player || player.classList.contains('buyut');
  function sync() {
    const active = expanded();
    const label = active ? 'Tam ekrandan çık' : 'Tam ekran';
    toggle.setAttribute('aria-label', label);
    toggle.setAttribute('aria-pressed', String(active));
    toggle.querySelector('span').textContent = label;
    toggle.querySelector('path').setAttribute('d', active ?
      'M3 9h6V3m6 0v6h6m0 6h-6v6m-6 0v-6H3' : 'M3 9V3h6m6 0h6v6m0 6v6h-6M9 21H3v-6');
  }
  toggle.addEventListener('click', async () => {
    if (document.fullscreenElement === player) await document.exitFullscreen();
    else if (player.classList.contains('buyut')) player.classList.remove('buyut');
    else {
      try { await player.requestFullscreen(); }
      catch { player.classList.add('buyut'); }
    }
    sync();
    frame?.focus({preventScroll:true});
  });
  document.addEventListener('fullscreenchange', sync);
  function onEscape(event) {
    if (event.key === 'Escape' && player.classList.contains('buyut') && !event.target.ownerDocument.querySelector('dialog[open]')) {
      player.classList.remove('buyut');
      sync();
    }
  }
  document.addEventListener('keydown', onEscape);
  frame?.addEventListener('load', () => {
    frame.contentDocument?.addEventListener('keydown', onEscape);
    if (document.activeElement === document.body) frame.focus({preventScroll:true});
  });
})();
