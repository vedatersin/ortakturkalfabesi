// Yardım ve tam ekran uygulamaya aittir. Sayfa başlığında yalnızca yol ve ad kalır.
(() => {
  const shell = document.querySelector('[data-uygulama]');
  const frame = shell.querySelector('iframe');
  const tools = shell.querySelector('.uygulama-arac');
  const help = tools.querySelector('.oyun-yardim');
  const css = new URL('../css/uygulama-arac.css?v=95', document.currentScript.src);

  function connect() {
    const page = frame.contentDocument;
    if (!page || page.URL === 'about:blank' || tools.ownerDocument === page) return;
    const style = page.createElement('link');
    style.rel = 'stylesheet';
    style.href = css.href;
    style.onload = () => { tools.hidden = false; };
    page.head.appendChild(style);
    page.documentElement.dataset.uyg = shell.dataset.uygulama;
    help.disabled = true;
    switch (shell.dataset.uygulama) {
      case 'bozkirda-harf-carki': {
        const guide = page.getElementById('guide-watch');
        if (!guide) return;
        page.querySelector('.oyun-sahnesi').prepend(tools);
        help.onclick = () => guide.click();
        break;
      }
      case 'soz-izi': {
        const rules = page.getElementById('help');
        const tour = page.getElementById('watch');
        if (!rules || !tour) return;
        tour.lastChild.textContent = 'Örnek oyun';
        tour.setAttribute('aria-label', 'Örnek oyun');
        page.querySelector('header nav').appendChild(tools);
        help.onclick = () => rules.click();
        break;
      }
      case 'soz-obasi': {
        page.body.prepend(tools);
        help.onclick = () => frame.contentWindow.help();
        // Oyun sözlüğü yüklenince örnek oynanış hazır olur.
        if (typeof frame.contentWindow.help !== 'function') {
          page.addEventListener('load', function ready(event) {
            if (event.target.tagName !== 'SCRIPT' || typeof frame.contentWindow.help !== 'function') return;
            page.removeEventListener('load', ready, true);
            help.disabled = false;
          }, true);
          return;
        }
        break;
      }
    }
    help.disabled = false;
  }
  frame.addEventListener('load', connect);
  if (frame.contentDocument?.readyState === 'complete') connect();
})();
