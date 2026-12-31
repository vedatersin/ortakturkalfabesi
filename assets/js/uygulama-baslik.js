// Araçları oyunun kendi belgesine taşı. Tam ekran düğmesinin dinleyicisi korunur.
(() => {
  const shell = document.querySelector('[data-uygulama]');
  const frame = shell.querySelector('iframe');
  const tools = shell.querySelector('.uygulama-arac');
  const css = new URL('../css/uygulama-arac.css?v=95', document.currentScript.src);
  function connect() {
    const page = frame.contentDocument;
    if (!page || page.URL === 'about:blank' || tools.ownerDocument === page) return;
    const game = shell.dataset.uygulama;
    page.documentElement.dataset.uyg = game;
    const style = page.createElement('link');
    style.rel = 'stylesheet';
    style.href = css.href;
    style.onload = () => {
      tools.hidden = false;
      if (game === 'bozkirda-harf-carki') page.scrollingElement.scrollTop = 0;
    };
    page.head.appendChild(style);
    if (game === 'soz-izi') page.querySelector('header nav').appendChild(tools);
    else if (game === 'soz-obasi') page.body.prepend(tools);
    else page.querySelector('.oyun-sahnesi').prepend(tools);
    frame.contentWindow.OyunSes?.araclariBagla(tools);
  }
  frame.addEventListener('load', connect);
  if (frame.contentDocument?.readyState === 'complete') connect();
})();
