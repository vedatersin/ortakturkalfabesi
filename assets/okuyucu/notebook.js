(() => {
  'use strict';
  if (!window.BOOK_STORY) return;
  const key = 'pdf-reader-' + book.id + '-notebook-v2';
  const dialog = $('#storyDialog');
  const body = $('#storyDialogBody');
  const typeNames = {note: 'Not', quote: 'Alıntı', highlight: 'Vurgu', activity: 'Etkinlik'};
  let editing = false;
  let selectionDraft = null;

  function validateEntry(entry) {
    return entry && typeof entry.id === 'string' && entry.id.length > 0 &&
      Object.hasOwn(typeNames, entry.type) &&
      Number.isInteger(entry.page) && entry.page >= 0 && entry.page < book.pages.length &&
      ['title','note','quote','revision','createdAt','updatedAt'].every(field => typeof entry[field] === 'string') &&
      Number.isFinite(Date.parse(entry.updatedAt)) && Number.isFinite(Date.parse(entry.createdAt)) &&
      Array.isArray(entry.rects) && entry.rects.every(rect => Array.isArray(rect) && rect.length === 4 &&
        rect.every(Number.isFinite) && rect[0] >= 0 && rect[1] >= 0 && rect[2] > 0 && rect[3] > 0 &&
        rect[0]+rect[2] <= 100.01 && rect[1]+rect[3] <= 100.01);
  }

  function read() {
    const raw = localStorage.getItem(key);
    if (!raw) return {version: 2, bookId: book.id, entries: [], activities: {}};
    const state = JSON.parse(raw);
    if (state.version !== 2 || state.bookId !== book.id || !Array.isArray(state.entries) ||
        !state.entries.every(validateEntry) || !state.activities || typeof state.activities !== 'object' ||
        Array.isArray(state.activities)) throw new Error('Defter verisi okunamadı. Kaydı dışa aktararak saklayabilirsin.');
    return state;
  }

  function write(state) {
    try { localStorage.setItem(key, JSON.stringify(state)); }
    catch { throw new Error('Defter kaydedilemedi. Tarayıcı depolama alanını kontrol edip yeniden dene.'); }
    renderHighlights(state.entries);
  }

  function saveEntry(values, expectedUpdate) {
    const state = read();
    const existing = state.entries.find(entry => entry.id === values.id);
    if (expectedUpdate && existing?.updatedAt !== expectedUpdate) {
      throw new Error('Bu not başka bir sekmede değişti. Defteri yeniden açıp güncel kaydı düzenle.');
    }
    const now = new Date().toISOString();
    const entry = {
      id: values.id || crypto.randomUUID(),
      type: values.type || 'note',
      page: values.page ?? current(),
      title: values.title || '',
      note: values.note || '',
      quote: values.quote || '',
      rects: values.rects || [],
      revision: values.revision || book.revision,
      createdAt: existing?.createdAt || now,
      updatedAt: now
    };
    if (!validateEntry(entry)) throw new Error('Notun sayfa bilgisi veya içeriği geçersiz.');
    state.entries = state.entries.filter(item => item.id !== entry.id);
    state.entries.push(entry);
    write(state);
    return entry;
  }

  function saveActivity(id, value) {
    const state = read();
    state.activities[id] = value;
    write(state);
  }

  function show(title) {
    closeMenu();
    $('#selectionActions').hidden = true;
    $('#storyDialogTitle').textContent = title;
    body.replaceChildren();
    if (!dialog.open) dialog.showModal();
  }

  function download(filename, content, mime) {
    const link = document.createElement('a');
    const url = URL.createObjectURL(new Blob([content], {type: mime}));
    link.href = url;
    link.download = filename;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function markdown(state) {
    return ['# ' + book.title + ' · Defterim', '', ...state.entries.map(entry =>
      '## ' + (entry.title || typeNames[entry.type]) + '\n\n' +
      pageNumber(entry.page) + '. sayfa\n\n' +
      (entry.quote ? '> ' + entry.quote.replaceAll('\n','\n> ') + '\n\n' : '') +
      entry.note + '\n')].join('\n');
  }

  function importBackup(raw) {
    const incoming = JSON.parse(raw);
    if (incoming.version !== 2 || incoming.bookId !== book.id ||
        !Array.isArray(incoming.entries) || !incoming.entries.every(validateEntry) ||
        !incoming.activities || typeof incoming.activities !== 'object' || Array.isArray(incoming.activities)) {
      throw new Error('Bu kitap için geçerli bir defter yedeği seç.');
    }
    const state = read();
    const entries = new Map(state.entries.map(entry => [entry.id, entry]));
    let merged = 0;
    for (const entry of incoming.entries) {
      const existing = entries.get(entry.id);
      if (!existing || Date.parse(entry.updatedAt) > Date.parse(existing.updatedAt)) {
        entries.set(entry.id, entry);
        merged++;
      }
    }
    state.entries = [...entries.values()];
    // Each activity carries an update time so a restore preserves newer work.
    for (const [id, value] of Object.entries(incoming.activities)) {
      if (['recognize','evidence','writing','comparison'].includes(id) &&
          value && typeof value === 'object' &&
          typeof value.updatedAt === 'string' && Number.isFinite(Date.parse(value.updatedAt)) &&
          (!state.activities[id] || Date.parse(value.updatedAt) > Date.parse(state.activities[id].updatedAt))) {
        state.activities[id] = value;
      }
    }
    write(state);
    return merged;
  }

  function open(message = '') {
    editing = false;
    show('Defterim');
    let state;
    try { state = read(); }
    catch (error) {
      const text = document.createElement('p');
      text.textContent = error.message;
      const backup = document.createElement('button');
      backup.textContent = 'Defter verisini dışa aktar';
      backup.onclick = () => download(book.id + '-defter-kurtarma.json', localStorage.getItem(key) || '{}', 'application/json');
      body.append(text, backup);
      return;
    }
    body.innerHTML = `
      <div class="story-controls">
        <button id="newNote">Yeni not</button>
        <button id="exportNotebook">JSON yedeği al</button>
        <button id="exportMarkdown">Metin olarak indir</button>
        <label class="notebook-import">Yedek yükle<input id="importNotebook" type="file" accept=".json,application/json"></label>
      </div>
      <p class="tool-instruction">Notların bu tarayıcıda saklanır. Başka bir cihazda açmak için JSON yedeğini yükleyebilirsin.</p>
      <p id="notebookStatus" role="status">${escapeHTML(message)}</p>
      <div class="notebook-filters">
        <input id="noteSearch" type="search" placeholder="Defterinde ara" aria-label="Defterinde ara">
        <select id="noteFilter" aria-label="Kayıt türü"><option value="">Bütün kayıtlar</option>${Object.entries(typeNames).map(([id,label]) => `<option value="${id}">${label}</option>`).join('')}</select>
      </div>
      <div id="noteList"></div>`;
    const render = () => {
      const query = $('#noteSearch').value.toLocaleLowerCase('tr');
      const filter = $('#noteFilter').value;
      const list = $('#noteList');
      list.replaceChildren();
      const entries = state.entries.filter(entry => (!filter || entry.type === filter) &&
        [entry.title,entry.quote,entry.note].join(' ').toLocaleLowerCase('tr').includes(query))
        .sort((a,b) => b.updatedAt.localeCompare(a.updatedAt));
      if (!entries.length) {
        list.textContent = 'Henüz bu görünüme uygun bir kayıt yok. Yeni not ekleyebilir veya kitapta bir metin seçebilirsin.';
      }
      for (const entry of entries) {
        const article = document.createElement('article');
        article.className = 'notebook-entry';
        const heading = document.createElement('h3');
        heading.textContent = entry.title || typeNames[entry.type];
        const meta = document.createElement('p');
        meta.className = 'entry-meta';
        meta.textContent = typeNames[entry.type] + ' · ' + pageNumber(entry.page) + '. sayfa · ' +
          new Intl.DateTimeFormat('tr-TR',{dateStyle:'short',timeStyle:'short'}).format(new Date(entry.updatedAt));
        article.append(heading, meta);
        if (entry.quote) {
          const quote = document.createElement('blockquote');
          quote.textContent = entry.quote;
          article.append(quote);
        }
        if (entry.note) {
          const note = document.createElement('p');
          note.className = 'note-content';
          note.textContent = entry.note;
          article.append(note);
        }
        const actions = document.createElement('div');
        actions.className = 'story-controls';
        const go = document.createElement('button');
        go.textContent = 'Sayfada gör';
        go.onclick = () => { dialog.close(); jump(entry.page); };
        const edit = document.createElement('button');
        edit.textContent = 'Düzenle';
        edit.onclick = () => editor(entry);
        const remove = document.createElement('button');
        remove.textContent = 'Sil';
        remove.onclick = () => {
          if (remove.dataset.confirm !== 'yes') {
            remove.dataset.confirm = 'yes';
            remove.textContent = 'Silme işlemini onayla';
            return;
          }
          try {
            const latest = read();
            latest.entries = latest.entries.filter(item => item.id !== entry.id);
            write(latest);
            open('Kayıt silindi.');
          } catch { $('#notebookStatus').textContent = 'Kayıt silinemedi. Yeniden dene.'; }
        };
        actions.append(go, edit, remove);
        article.append(actions);
        list.append(article);
      }
    };
    $('#noteSearch').oninput = render;
    $('#noteFilter').onchange = render;
    $('#newNote').onclick = () => editor({page:current()});
    $('#exportNotebook').onclick = () => {
      try { download(book.id + '-defterim.json', JSON.stringify(read(), null, 2), 'application/json'); }
      catch { $('#notebookStatus').textContent = 'Yedek hazırlanamadı.'; }
    };
    $('#exportMarkdown').onclick = () => download(book.id + '-defterim.md', markdown(state), 'text/markdown;charset=utf-8');
    $('#importNotebook').onchange = async event => {
      const file = event.target.files[0];
      if (!file) return;
      try {
        const merged = importBackup(await file.text());
        open(merged + ' kayıt eklendi veya güncellendi. Etkinlik yanıtları da birleştirildi.');
      } catch (error) { $('#notebookStatus').textContent = error instanceof SyntaxError ? 'JSON dosyası okunamadı.' : error.message; }
    };
    render();
    document.dispatchEvent(new CustomEvent('notespanelready'));
  }

  function editor(entry = {}) {
    editing = true;
    show(entry.id ? 'Kaydı düzenle' : 'Defterine ekle');
    const type = entry.type || 'note';
    const isActivity = type === 'activity';
    body.innerHTML = `
      <form id="notebookEditor">
        <label class="notebook-field">Başlık<input id="entryTitle" maxlength="160" value="${escapeHTML(entry.title || '')}"></label>
        <label class="notebook-field">Sayfa<select id="entryPage">${book.pages.map((page,index) =>
          `<option value="${index}">${escapeHTML(page.label === 'Ön kapak' ? 'Ön kapak' : pageNumber(index) + '. sayfa')}</option>`).join('')}</select></label>
        ${entry.quote ? `<label class="notebook-field">${isActivity ? 'Soru' : 'Seçtiğin alıntı'}<textarea id="entryQuote" readonly>${escapeHTML(entry.quote)}</textarea></label>` : ''}
        <label class="notebook-field">${isActivity ? 'Cevabın' : 'Notun'}<textarea id="entryNote" ${isActivity || !entry.quote ? 'required' : ''}>${escapeHTML(entry.note || '')}</textarea></label>
        <div class="story-controls"><button type="submit">Kaydet</button><button id="cancelNote" type="button">Defterime dön</button></div>
        <p id="entryStatus" role="status"></p>
      </form>`;
    $('#entryPage').value = entry.page ?? current();
    $('#cancelNote').onclick = () => open();
    $('#notebookEditor').onsubmit = event => {
      event.preventDefault();
      try {
        const page = Number($('#entryPage').value);
        saveEntry({...entry, type, page, title:$('#entryTitle').value.trim(), note:$('#entryNote').value.trim(),
                   rects:page === entry.page ? entry.rects || [] : []}, entry.updatedAt);
        editing = false;
        open('Kayıt kaydedildi.');
      } catch (error) { $('#entryStatus').textContent = error.message || 'Not kaydedilemedi.'; }
    };
  }

  function renderHighlights(entries) {
    document.querySelectorAll('.pdf-user-highlight').forEach(element => element.remove());
    for (const entry of entries.filter(item => item.type === 'highlight' && item.revision === book.revision)) {
      for (const page of document.querySelectorAll(`.pdf-page[data-index="${entry.page}"]`)) {
        for (const [x,y,w,h] of entry.rects) {
          const highlight = document.createElement('span');
          highlight.className = 'pdf-user-highlight';
          highlight.dataset.noteId = entry.id;
          highlight.style.cssText = `left:${x}%;top:${y}%;width:${w}%;height:${h}%`;
          page.append(highlight);
        }
      }
    }
  }

  function captureSelection() {
    const selection = window.getSelection();
    const actions = $('#selectionActions');
    if (dialog.open || !selection?.rangeCount || selection.isCollapsed || flip.getState() !== 'read') {
      actions.hidden = true;
      return;
    }
    const range = selection.getRangeAt(0);
    const start = range.startContainer.parentElement?.closest('.pdf-page');
    const end = range.endContainer.parentElement?.closest('.pdf-page');
    if (!start || start !== end || !range.toString().trim()) { actions.hidden = true; return; }
    const bounds = start.getBoundingClientRect();
    const rects = [...range.getClientRects()].filter(rect => rect.width > 1 && rect.height > 1).map(rect => {
      const left = Math.max(bounds.left,rect.left);
      const top = Math.max(bounds.top,rect.top);
      return [(left-bounds.left)/bounds.width*100, (top-bounds.top)/bounds.height*100,
              (Math.min(bounds.right,rect.right)-left)/bounds.width*100,
              (Math.min(bounds.bottom,rect.bottom)-top)/bounds.height*100];
    }).filter(rect => rect[2]>0 && rect[3]>0);
    selectionDraft = {page:Number(start.dataset.index), quote:range.toString().trim(), rects, revision:book.revision};
    const listen = $('#listenSelection');
    const first = rects[0];
    const index = first && window.readerNarration?.wordAt(start,
      bounds.left + first[0] * bounds.width / 100 + 2,
      bounds.top + (first[1] + first[3] / 2) * bounds.height / 100, 3);
    listen.hidden = index == null;
    listen.onclick = () => {
      selection.removeAllRanges();
      actions.hidden = true;
      window.readerNarration.listenWord(index);
    };
    actions.hidden = false;
  }

  document.addEventListener('selectionchange', () => {
    if (!$('#selectionActions').matches(':hover')) captureSelection();
  });
  $('#selectionActions').addEventListener('pointerdown', event => event.preventDefault());
  $('#selectionActions').addEventListener('click', event => {
    const type = event.target.closest('[data-selection-type]')?.dataset.selectionType;
    if (!type || !selectionDraft) return;
    const draft = {...selectionDraft, type};
    window.getSelection().removeAllRanges();
    $('#selectionActions').hidden = true;
    if (type === 'highlight') {
      try { saveEntry(draft); toast('Seçtiğin metin vurgulandı ve defterine eklendi.'); }
      catch { toast('Vurgu kaydedilemedi. Tarayıcı kaydını kontrol et.'); }
    } else {
      editor(draft);
    }
  });

  window.addEventListener('storage', event => {
    if (event.key !== key) return;
    try {
      const state = read();
      renderHighlights(state.entries);
      if (dialog.open && $('#noteList') && !editing) open('Defter başka bir sekmede güncellendi.');
    } catch { toast('Defter kaydı okunamadı.'); }
  });

  try {
    const state = read();
    const legacy = localStorage.getItem('pdf-reader-' + book.id + '-notes-v1');
    if (legacy && !state.legacyMigrated) {
      if (!state.entries.some(entry => entry.id === 'legacy-v1')) {
        const now = new Date().toISOString();
        state.entries.push({id:'legacy-v1',type:'note',page:0,title:'Önceki notum',note:legacy,
          quote:'',rects:[],revision:book.revision,createdAt:now,updatedAt:now});
      }
      state.legacyMigrated = true;
      write(state);
    } else { renderHighlights(state.entries); }
  } catch { /* Keep unreadable or unavailable storage intact. The notebook reports the error on opening. */ }

  window.readerNotebook = {open, editor, read, saveEntry, saveActivity};
})();
