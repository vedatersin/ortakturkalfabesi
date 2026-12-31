(() => {
  'use strict';

  const story = window.BOOK_STORY;
  if (!story) return;

  const dialog = $('#storyDialog');
  const body = $('#storyDialogBody');
  const prompt = activities.find(a => a.view === 'activity' && a.question);
  const entries = window.BOOK_READING?.glossary || [];

  document.querySelectorAll('[data-story-control]').forEach(element => { element.hidden = false; });
  $('[data-story-view="activity"]').hidden = !prompt;
  $('[data-story-view="words"]').hidden = !entries.length;
  $('#referenceStory').href = story.sourceUrl;
  $('#book [data-index="0"] .pdf-image').alt = story.coverAlt || book.title + ' · Ön kapak';
  $('#startReading').onclick = () => { closeMenu(); jump(1); };
  window.updateStoryControls = page => { $('#startReading').hidden = page !== 0; };

  function openView(title, markup) {
    closeMenu();
    $('#storyDialogTitle').textContent = title;
    body.innerHTML = markup;
    dialog.showModal();
  }

  dialog.addEventListener('close', () => {
    body.querySelector('audio')?.pause();
    body.replaceChildren();
  });

  function textAndAudio() {
    document.dispatchEvent(new CustomEvent('opensyncedreading'));
  }

  function glossary() {
    openView('Sözlük', `<dl class="word-list">${entries.map(({ word, definition, page }) =>
      `<dt>${escapeHTML(word)}</dt><dd>${escapeHTML(definition)}
        <button class="inline-link" data-word-page="${page}">${pageNumber(page)}. sayfada gör</button></dd>`).join('')}</dl>`);
    body.querySelectorAll('[data-word-page]').forEach(button => {
      button.onclick = () => { dialog.close(); jump(button.dataset.wordPage); };
    });
  }

  function notes() {
    window.readerNotebook.open();
  }

  function workshop() {
    if (!prompt) return;
    jump(prompt.page);
    window.readerNotebook.editor({type: 'activity', page: prompt.page, title: prompt.title, quote: prompt.question});
  }

  const views = { letters: () => document.dispatchEvent(new CustomEvent('openletterstops')), listen: textAndAudio, paragraphs: () => document.dispatchEvent(new CustomEvent('openparagraphreading')), words: glossary, activity: workshop, notes };
  document.addEventListener('bookactivity', event => views[event.detail]?.());
  document.querySelectorAll('[data-story-view]').forEach(button => {
    button.onclick = views[button.dataset.storyView];
  });
})();
