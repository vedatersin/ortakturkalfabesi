(() => {
  'use strict';

  const dialog = document.getElementById('languageDialog');
  const trigger = document.getElementById('chooseLanguage');
  const choices = Array.from(dialog.querySelectorAll('button[data-lang]'));
  const url = new URL(location.href);
  let outer;
  try {
    if (window.parent !== window && parent.location.origin === location.origin) {
      outer = new URL(parent.location.href);
    }
  } catch { /* The reader can also be embedded on another origin. */ }

  const slug = (url.searchParams.get('kitap') || outer?.searchParams.get('kitap')) === 'salur-kazan-yagma'
    ? 'salur-kazan-yagma' : 'bogac-han';
  const requested = url.searchParams.get('lang') || outer?.searchParams.get('lang');
  const linked = choices.find(button => button.dataset.lang === requested);
  const selected = linked || choices[0];
  const language = selected.dataset.lang;
  const page = Number(url.searchParams.get('sayfa') || outer?.searchParams.get('sayfa'));
  const startPage = Number.isInteger(page) && page > 0 ? page : 0;

  // A desktop spread starts on its left page. Keep an explicit right-hand
  // page or the one being narrated when changing editions.
  function readingPage() {
    if (typeof current !== 'function') return startPage;
    const first = current();
    const active = document.querySelector('#book .is-audio-current')?.closest('[data-index]');
    const target = active ? Number(active.dataset.index) : startPage;
    if (first > 0 && flip.getOrientation() === 'landscape' && target === first + 1) return target;
    return first;
  }

  trigger.querySelector('img').src = selected.querySelector('img').src;
  trigger.setAttribute('aria-label', 'Dil seç, geçerli dil ' + selected.title);
  let targetPage;

  function placeLanguages() {
    const button = trigger.getBoundingClientRect();
    // On a short landscape screen the list can use the entire bottom edge.
    const bottom = button.top >= 285 ? innerHeight - button.top + 8 : 6;
    dialog.style.setProperty('--above-dock', bottom + 'px');
    dialog.style.setProperty('--picker-center', (button.left + button.width / 2) + 'px');
  }

  function chooseLanguage() {
    if (dialog.open) return;
    targetPage = readingPage();
    window.readerNarration?.pause();
    document.getElementById('recordedAudio').pause();
    placeLanguages();
    trigger.setAttribute('aria-expanded', 'true');
    dialog.showModal();
    selected.focus({preventScroll: true});
    window.addEventListener('resize', placeLanguages);
  }

  trigger.addEventListener('click', chooseLanguage);
  document.getElementById('closeLanguage').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    window.removeEventListener('resize', placeLanguages);
    trigger.setAttribute('aria-expanded', 'false');
    trigger.focus({preventScroll: true});
  });

  for (const button of choices) {
    button.setAttribute('aria-pressed', String(button === selected));
    button.addEventListener('click', () => {
      if (button === selected) {
        dialog.close();
        return;
      }
      url.searchParams.set('lang', button.dataset.lang);
      url.searchParams.set('sayfa', targetPage);
      location.replace(url.href);
    });
  }

  dialog.addEventListener('keydown', event => {
    // The reader has its own shortcuts, including Escape for the thumbnail view.
    event.stopPropagation();
    const index = choices.indexOf(event.target);
    if (index < 0 || event.ctrlKey || event.altKey || event.metaKey) return;
    const count = choices.length;
    const next = {ArrowUp: (index + count - 1) % count, ArrowDown: (index + 1) % count,
      Home: 0, End: count - 1}[event.key];
    if (!Number.isInteger(next)) return;
    event.preventDefault();
    choices[next].focus();
  });

  function loadScript(source) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.async = false;
      script.src = source;
      script.onload = resolve;
      script.onerror = reject;
      document.head.append(script);
    });
  }

  async function openBook() {
    const edition = language === 'tr' ? '' : language + '/';
    // Each edition stores the four reader datasets together as gzip-compressed JSON.
    const response = await fetch('books/' + slug + '/' + edition + 'book.bin?v=90');
    if (!response.ok) throw new Error('Kitap verisi eksik.');
    const json = response.body.pipeThrough(new DecompressionStream('gzip'));
    const {config, story, reading, activities} = await new Response(json).json();
    if (!config || !reading) throw new Error('Kitap verisi eksik.');
    window.BOOK_CONFIG = config;
    window.BOOK_STORY = story;
    window.BOOK_READING = reading;
    window.BOOK_ACTIVITIES = activities;
    document.getElementById('bookTitle').lang = language;
    document.getElementById('book').lang = language;
    await Promise.all(['app.js?v=91', 'story.js?v=bogac-8',
      'reading-enhancements.js?v=91', 'notebook.js?v=bogac-8'].map(loadScript));
    if (startPage) jump(startPage);
    // Every edition in this reader uses the same alphabet guide and its own timed words.
    if (window.AlphabetMode && window.readerNarration) {
      window.alphabetMode = new AlphabetMode(window.BOOK_CONFIG, window.BOOK_READING, window.readerNarration, flip);
    }
    if (outer && linked) {
      outer.searchParams.set('lang', language);
      if (startPage || outer.searchParams.has('sayfa')) outer.searchParams.set('sayfa', startPage);
      try {
        if (parent.location.href !== outer.href) parent.history.replaceState(parent.history.state, '', outer.href);
      } catch {}
    }
    if (linked && url.searchParams.has('sayfa') && document.hasFocus()) trigger.focus({preventScroll: true});
  }
  openBook().catch(() => {
    const message = document.getElementById('toast');
    message.textContent = 'Kitabın ' + selected.title + ' sürümü yüklenemedi. Başka bir dil seçebilir veya sayfayı yenileyebilirsin.';
    document.getElementById('readerStatus').textContent = 'Kitap yüklenemedi';
    message.style.display = 'block';
  });
})();
