(() => {
  'use strict';
  const data = window.BOOK_READING;
  if (!data) return;

  const language = $('#book').lang || 'tr';
  const recordingPath = data.audioSource || window.BOOK_STORY?.sourceAudio;
  const hasAudio = Boolean(recordingPath && data.duration > 0);
  const words = data.words;
  const {glossary = [], stops = [], occurrences = []} = data;
  const sentenceWords = data.sentences.map(() => []);
  const pageWords = book.pages.map(() => []);
  const pageCues = [];
  words.forEach((word, index) => {
    sentenceWords[word.sentence].push(index);
    pageWords[word.page].push(index);
    const previous = words[index - 1];
    if (previous?.page !== word.page) {
      pageCues.push({page: word.page, start: word.start, gap: Math.max(0, word.start - (previous?.end ?? 0))});
    }
  });
  const audio = $('#recordedAudio');
  const player = $('#syncedPlayer');
  const dialog = $('#storyDialog');
  const body = $('#storyDialogBody');
  const status = $('#syncStatus');
  const toggle = $('#audioToggle');
  const nextParagraph = $('#audioNext');
  const elapsed = $('#audioElapsed');
  const duration = $('#audioDuration');
  const discoveriesKey = book.id + '-letter-discoveries-v1';
  toggle.hidden = !hasAudio;
  if (!hasAudio) {
    $('#audioPending').hidden = false;
    $('#readingModeLabel').textContent = 'Metni oku';
    $('[data-story-view="paragraphs"]').hidden = true;
    document.querySelectorAll('[data-needs-audio]').forEach(item => { item.hidden = true; });
  }
  const recording = hasAudio ? new URL(recordingPath, document.baseURI) : null;
  // Ses dosyası ile kelime zamanları tarayıcıda aynı sürümden gelsin.
  const slug = book.source.split('/')[1];
  const revision = slug === 'salur-kazan-yagma' ? 'salur-1' : 'bogac-10';
  if (recording && location.protocol !== 'file:') recording.searchParams.set('v', revision);
  const source = recording?.href;
  recording?.searchParams.set('stream', '1');
  const streamSource = recording?.href;
  let playbackRequest = 0;
  let activeWord = -1;
  let animationFrame = 0;
  let textSize = 19;
  let textView = false;
  let resumePage = null;
  let navigation = null;
  let discoveries = [];
  try {
    const saved = JSON.parse(localStorage.getItem(discoveriesKey) || '[]');
    if (Array.isArray(saved)) discoveries = saved.filter(id => stops.some(stop => stop.id === id));
  } catch {}

  function rectangle(element, rect) {
    const [x, y, width, height] = rect;
    element.style.cssText = `left:${x}%;top:${y}%;width:${width}%;height:${height}%`;
  }

  function showDialog(title) {
    closeMenu();
    // A tool can replace another tool while the recording continues.
    body.replaceChildren();
    textView = false;
    $('#storyDialogTitle').textContent = title;
    if (!dialog.open) dialog.showModal();
  }

  // Wait for this specific worker, never send the virtual audio URL to the
  // static host while a previous version is still controlling this frame.
  function workerReady() {
    if (!window.readerAudioWorker || !audio.hasAttribute('data-stream')) return false;
    const workers = navigator.serviceWorker;
    const expected = new URL('book-audio-sw.js?v=83', document.baseURI).href;
    if (workers.controller?.scriptURL === expected) return true;
    return new Promise(resolve => {
      function ready() {
        if (workers.controller?.scriptURL === expected) finish(true);
      }
      function finish(stream) {
        clearTimeout(timeout);
        workers.removeEventListener('controllerchange', ready);
        resolve(stream);
      }
      const timeout = setTimeout(() => finish(false), 2000);
      workers.addEventListener('controllerchange', ready);
      window.readerAudioWorker.then(registration => {
        if (!registration) finish(false);
        else ready();
      }, () => finish(false));
    });
  }

  // Private browsing can disable workers. Assemble the same slices in order
  // for a seekable Blob instead of requesting an additional full-size asset.
  async function seekableCopy() {
    const metadata = await fetch('books/' + slug + '/audio/parts.json?v=83');
    if (!metadata.ok) throw new Error('Ses dizini alınamadı');
    const tracks = await metadata.json();
    const {first, chunk, size, version, mime = 'audio/mpeg'} = language === 'tr' ? tracks : tracks.languages[language];
    const count = 1 + Math.ceil(Math.max(0, size - first) / chunk);
    const parts = new Array(count);
    let next = 0;
    const abort = new AbortController();
    async function getParts() {
      while (next < count) {
        const index = next++;
        const base = index ? first + (index - 1) * chunk : 0;
        const expected = Math.min(index ? chunk : first, size - base);
        const name = String(index).padStart(3, '0') + '.bin?v=' + version;
        const url = new URL('parts/' + name, source);
        const timeout = setTimeout(() => abort.abort(), 15000);
        try {
          for (const cache of ['force-cache', 'reload']) {
            const response = await fetch(url, {cache, signal: abort.signal});
            if (!response.ok) continue;
            const bytes = await response.arrayBuffer();
            if (bytes.byteLength === expected) {
              parts[index] = bytes;
              break;
            }
          }
          if (!parts[index]) throw new Error('Eksik ses verisi');
        } finally {
          clearTimeout(timeout);
        }
      }
    }
    try {
      await Promise.all(Array.from({length: Math.min(5, count)}, getParts));
      return URL.createObjectURL(new Blob(parts, {type: mime}));
    } finally {
      abort.abort();
    }
  }

  let localRecording;
  let usingCopy = false;
  let desiredTime = 0;
  function loadCopy() {
    usingCopy = true;
    localRecording ??= seekableCopy().then(url => {
      audio.src = url;
    }).catch(error => {
      localRecording = null;
      throw error;
    });
    return localRecording;
  }
  async function prepareAudio() {
    if (location.protocol === 'file:') audio.src = source;
    else if (await workerReady()) audio.src = streamSource;
    else await loadCopy();
  }
  const audioReady = hasAudio && prepareAudio().catch(() => {}); // Retry on play.

  function fallback() {
    if (usingCopy || audio.src !== streamSource) return;
    const time = audio.currentTime || desiredTime;
    usingCopy = true;
    if (playbackActive() || player.hasAttribute('data-playing')) playFrom(time);
    else loadCopy().catch(() => {});
  }

  async function playFrom(time) {
    if (!hasAudio) return;
    navigation = null;
    pausedSeek = null;
    const request = ++playbackRequest;
    player.setAttribute('aria-busy', 'true');
    if (!audio.readyState) status.textContent = 'Ses kaydı hazırlanıyor…';
    try {
      desiredTime = time ?? audio.currentTime;
      if (!audio.src) await audioReady;
      if (usingCopy) await loadCopy();
      if (request !== playbackRequest) return;
      if (audio.error) audio.load();
      if (time !== null) audio.currentTime = time;
      await audio.play();
    } catch (error) {
      if (request !== playbackRequest) return;
      if (!usingCopy && audio.src === streamSource && error.name === 'NotSupportedError') {
        fallback();
        return;
      }
      setActive(-1);
      toast('Ses kaydı oynatılamadı. Yeniden deneyebilirsin.');
    } finally {
      if (request === playbackRequest) {
        player.removeAttribute('aria-busy');
        status.textContent = '';
        updatePlayer();
      }
    }
  }

  function playSelection(page, time) {
    if (page != null && (navigation || turning || !onScreen(page)) && beginNavigation(page, time)) {
      finishNavigation();
      return;
    }
    playFrom(time);
  }

  function listenWord(index) {
    const word = words[index];
    if (!word) return;
    playSelection(word.page, word.start);
    setActive(index);
  }

  // The printed text is part of an image. Hit-test its timed word boxes,
  // leaving the transparent text layer available for selecting and copying.
  function wordAt(page, x, y, tolerance = 1) {
    const bounds = page.getBoundingClientRect();
    const sx = bounds.width / 100, sy = bounds.height / 100;
    x -= bounds.left;
    y -= bounds.top;
    const pageIndex = Number(page.dataset.index);
    let nearest = null, best = tolerance * tolerance;
    for (const index of pageWords[pageIndex]) {
      const [left, top, width, height] = words[index].rect;
      const dx = Math.max(left * sx - x, 0, x - (left + width) * sx);
      const dy = Math.max(top * sy - y, 0, y - (top + height) * sy);
      const distance = dx * dx + dy * dy;
      if (distance === 0) return index;
      if (distance < best) {
        nearest = index;
        best = distance;
      }
    }
    return nearest;
  }

  function listen(index) {
    const sentence = data.sentences[index];
    if (sentence) playSelection(words[sentenceWords[index][0]]?.page, sentence.start);
  }

  // A spread can begin with an illustration and have text on its right page only.
  function firstSpokenWord(page) {
    return words.find(word => word.page >= page) || words[0];
  }

  function selectedReadingPage() {
    const point = timedIndex(words, audio.currentTime);
    if (point >= 0 && (!audio.paused || resumePage === current()) && !audio.ended) {
      return words[point].page;
    }
    return firstSpokenWord(current()).page;
  }

  function listenPage(page) {
    if (page === 0) { playFrom(0); return; }
    const cue = pageCues.find(cue => cue.page === page ||
      (page === current() && cue.page > page && onScreen(cue.page)));
    if (cue) {
      playFrom(cue.start);
    } else {
      updatePlayer();
      toast('Bu sayfada seslendirme yok.');
    }
  }

  function pausePlayback(reset = false) {
    resumePage = reset || navigation ? null : current();
    navigation = null;
    playbackRequest++;
    audio.pause();
    if (reset && audio.readyState) audio.currentTime = 0;
    player.removeAttribute('aria-busy');
    status.textContent = '';
    setActive(-1);
    updatePlayer();
  }

  toggle.onclick = () => {
    if (playbackActive()) {
      pausePlayback();
      return;
    }
    const page = current();
    if (pausedSeek !== null) {
      playFrom(pausedSeek);
      return;
    }
    if (resumePage === page && audio.currentTime > 0 && !audio.ended) {
      playFrom(null);
      return;
    }
    listenPage(audio.ended && onScreen(pageCues.at(-1)?.page) ? 0 : page);
  };

  function setActive(index) {
    if (activeWord === index) return;
    document.querySelectorAll('.is-audio-current').forEach(element => element.classList.remove('is-audio-current'));
    activeWord = index;
    if (index < 0) return;
    const word = words[index];
    document.querySelectorAll(`[data-audio-word="${index}"]`).forEach(element => element.classList.add('is-audio-current'));
    const page = word.page;
    if (dialog.open && textView) {
      const selected = $('#syncPage');
      if (selected && Number(selected.value) !== page) {
        selected.value = page;
        renderTextPage(page);
      }
      const selectedWord = body.querySelector(`[data-audio-word="${index}"]`);
      selectedWord?.classList.add('is-audio-current');
      if (selectedWord) {
        const bounds = selectedWord.getBoundingClientRect();
        const viewport = dialog.getBoundingClientRect();
        if (bounds.top < viewport.top + 12 || bounds.bottom > viewport.bottom - 12) {
          selectedWord.scrollIntoView({block: 'nearest', behavior: 'auto'});
        }
      }
    }
  }

  function timedIndex(items, time) {
    let low = 0;
    let high = items.length - 1;
    while (low <= high) {
      const middle = Math.floor((low + high) / 2);
      if (items[middle].start <= time) low = middle + 1;
      else high = middle - 1;
    }
    return high;
  }

  let turning = false;
  let coverMotion = null;

  function playbackActive() {
    return !!navigation || !audio.paused || player.hasAttribute('aria-busy');
  }

  function onScreen(page) {
    const first = current();
    return page === first || (first > 0 && flip.getOrientation() === 'landscape' && page === first + 1);
  }

  // Remember an explicit page, including the right-hand page of a spread.
  // For arrows and drags, PageFlip supplies the destination when the turn ends.
  function beginNavigation(target = null, time = null) {
    if (!playbackActive()) return false;
    if (!navigation) {
      pausePlayback();
      resumePage = null;
      navigation = {from: current(), target, time};
      updatePlayer();
    } else if (target !== null) {
      navigation.target = target;
      navigation.time = time;
    }
    return true;
  }

  function finishNavigation() {
    if (!navigation || !['read', 'fold_corner'].includes(flip.getState())) return;
    const {from, target, time} = navigation;
    if (target !== null && !onScreen(target)) {
      turnTo(target);
      if (turning) return;
    }
    navigation = null;
    if (time !== null) {
      playFrom(time);
    } else if (target === null && current() === from) {
      playFrom(null); // The reader released a dragged page without turning it.
    } else {
      listenPage(target ?? current());
    }
  }

  if (hasAudio) window.readerNarration = {
    wordAt,
    listenWord,
    // A separate player can audition a word without moving the story clock.
    async sampleSource() {
      await audioReady;
      if (!audio.src) await loadCopy();
      return audio.src;
    },
    hold() {
      const resume = playbackActive();
      const pending = player.hasAttribute('aria-busy') && !audio.readyState ? desiredTime : null;
      if (resume) pausePlayback();
      const request = playbackRequest;
      return () => {
        if (resume && playbackRequest === request && audio.paused && !audio.ended) playFrom(pending);
      };
    },
    navigate(page) {
      if (!beginNavigation(page)) return false;
      closePageThumbnails();
      finishNavigation();
      return true;
    },
    pause() {
      if (playbackActive()) pausePlayback();
    }
  };

  flip.on('changeState', ({data: state}) => {
    if (!turning && (state === 'user_fold' || state === 'flipping')) beginNavigation();
    if (state !== 'read') return;
    if (turning) {
      turning = false;
      coverMotion?.cancel();
      coverMotion = null;
      positionActivityStickers();
      if (audio.paused && resumePage !== null) resumePage = current();
    }
    // PageFlip publishes 'read' before updating getState() and clearing the fold.
    if (navigation) requestAnimationFrame(finishNavigation);
  });

  function turnTo(target) {
    closePageThumbnails();
    if (zoom !== 1) resetView();
    if (reduceTurnMotion.matches) {
      showPage(target);
      return;
    }
    const visible = current();
    prepareImages(target);
    // PageFlip emits 'flipping' synchronously. Don't mistake our own turn for a swipe.
    turning = true;
    flip.flip(target, 'bottom');
    turning = flip.getState() === 'flipping';
    if (!turning) {
      showPage(target);
      return;
    }
    // Move the centered cover into the open spread as the sheet curls.
    const last = book.pages.length - 1;
    if (flip.getOrientation() === 'landscape' && (visible === 0 || target === 0 || visible === last || target === last)) {
      const shift = target === 0 ? -25 : target === last ? 25 : 0;
      coverMotion = shell.animate([
        {transform: getComputedStyle(shell).transform},
        {transform: 'translateX(' + shift + '%)'}
      ], {duration: flip.getSettings().flippingTime, easing: 'ease-in-out', fill: 'forwards'});
    }
  }

  function followReadingPage(time) {
    if (navigation || audio.seeking || turning || !['read', 'fold_corner'].includes(flip.getState())) return;
    const duration = reduceTurnMotion.matches ? 0 : flip.getSettings().flippingTime;
    const span = duration / 1000 * audio.playbackRate;
    let index = timedIndex(pageCues, time);
    const upcoming = pageCues[index + 1];
    // Use the pause between pages. For continuous speech, center the turn on the boundary.
    if (upcoming && upcoming.start - time <= (span + Math.min(span, upcoming.gap)) / 2) index++;
    if (index < 0) return;
    const target = pageCues[index].page;
    if (!onScreen(target)) turnTo(target);
  }

  const paragraphs = data.sentences.filter((sentence, i) =>
    !i || sentence.paragraph !== data.sentences[i - 1].paragraph);
  const progress = $('#audioProgress');
  const previousParagraph = $('#audioPrevious');
  const speed = $('#audioSpeed');
  const rewind = $('#audioRewind');
  const forward = $('#audioForward');
  let scrubbing = false;
  let renderedTenth = -1;
  let pausedSeek = null;

  function lengthInSeconds() {
    return Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : data.duration;
  }

  // A silent page turn changes the cue without downloading audio for every intermediate page.
  function position() {
    if (pausedSeek !== null) return pausedSeek;
    if (playbackActive() || resumePage === current()) return audio.currentTime;
    if (audio.ended && onScreen(pageCues.at(-1)?.page)) return lengthInSeconds();
    if (!current()) return 0;
    return pageCues.find(cue => cue.page >= current())?.start ?? lengthInSeconds();
  }

  function formatTime(seconds) {
    const total = Number.isFinite(seconds) ? Math.floor(seconds) : 0;
    return Math.floor(total / 60) + ':' + String(total % 60).padStart(2, '0');
  }

  function updateClock(time = position()) {
    if (!hasAudio || scrubbing) return;
    const length = lengthInSeconds();
    const tenth = Math.round(time * 10);
    if (renderedTenth === tenth && Number(progress.max) === length) return;
    renderedTenth = tenth;
    const currentTime = formatTime(time);
    const totalTime = formatTime(length);
    if (duration.textContent !== totalTime) duration.textContent = totalTime;
    if (elapsed.textContent !== currentTime) elapsed.textContent = currentTime;
    if (Number(progress.max) !== length) progress.max = length;
    const value = currentTime + ' / ' + totalTime;
    if (progress.getAttribute('aria-valuetext') !== value) progress.setAttribute('aria-valuetext', value);
    if (Math.abs(progress.valueAsNumber - time) >= .05) progress.value = time;
    progress.style.setProperty('--progress', Math.min(100, time / length * 100) + '%');
    const group = timedIndex(paragraphs, time);
    previousParagraph.disabled = group <= 0;
    nextParagraph.disabled = group >= paragraphs.length - 1;
    rewind.disabled = time <= 0;
    forward.disabled = time >= length;
  }

  function updatePlayer() {
    const playing = !!navigation || (!audio.paused && !audio.ended);
    const label = playing ? 'Seslendirmeyi duraklat' : 'Seslendirmeyi başlat';
    player.toggleAttribute('data-playing', playing);
    toggle.setAttribute('aria-label', label);
    toggle.title = label;
    const textToggle = $('#toggleSyncedAudio');
    if (textToggle) textToggle.textContent = playing ? 'Duraklat' : (audio.currentTime && !audio.ended ? 'Dinlemeye devam et' : 'Dinle');
    updateClock();
  }

  function syncAudio() {
    if (!audio.readyState || audio.paused || audio.ended || audio.seeking) return;
    followReadingPage(audio.currentTime);
    const index = timedIndex(words, audio.currentTime);
    setActive(index >= 0 && audio.currentTime < words[index].end ? index : -1);
    updateClock();
  }

  // Playing seeks use the existing synchronized page turn. With the voice paused,
  // move the book immediately and keep the exact position for the next Play.
  async function seek(time) {
    if (!hasAudio || !Number.isFinite(time)) return;
    time = Math.max(0, Math.min(lengthInSeconds(), time));
    const page = pageCues[timedIndex(pageCues, time)]?.page ?? 0;
    updateClock(time);
    if (playbackActive()) {
      playSelection(page, time);
      return;
    }
    const request = ++playbackRequest;
    pausedSeek = time;
    if (!canTurn()) return; // Applied by the read event when the current sheet settles.
    if (!onScreen(page)) {
      if (zoom !== 1) resetView();
      showPage(page);
    }
    resumePage = current();
    desiredTime = time;
    if (!audio.src) await audioReady;
    if (request !== playbackRequest || !audio.src) return;
    audio.currentTime = time;
    pausedSeek = null;
    updateClock(time);
  }

  if (hasAudio) {
    progress.disabled = toggle.disabled = false;
    progress.addEventListener('input', () => {
      scrubbing = true;
      renderedTenth = -1;
      const time = progress.valueAsNumber;
      elapsed.textContent = formatTime(time);
      progress.style.setProperty('--progress', time / Number(progress.max) * 100 + '%');
    });
    progress.addEventListener('change', () => {
      scrubbing = false;
      seek(progress.valueAsNumber);
    });
    progress.addEventListener('pointercancel', () => { scrubbing = false; updateClock(); });
    previousParagraph.onclick = () => seek(paragraphs[timedIndex(paragraphs, position()) - 1]?.start);
    nextParagraph.onclick = () => seek(paragraphs[timedIndex(paragraphs, position()) + 1]?.start);
    rewind.onclick = () => seek(position() - 15);
    forward.onclick = () => seek(position() + 15);
    const rates = [1, 1.25, 1.5, 1.75, 2, .75];
    speed.onclick = () => {
      const rate = rates[(rates.indexOf(audio.playbackRate) + 1) % rates.length];
      audio.defaultPlaybackRate = audio.playbackRate = rate;
      const value = rate.toLocaleString('tr-TR');
      speed.textContent = value + '×';
      speed.title = 'Oynatma hızı, ' + value + ' kat';
      speed.setAttribute('aria-label', speed.title);
    };
    audio.addEventListener('durationchange', () => updateClock());
    flip.on('flip', () => {
      if (!playbackActive() && pausedSeek === null && resumePage !== current()) resumePage = null;
      updateClock();
    });
    flip.on('changeState', ({data: state}) => {
      if (state === 'read' && pausedSeek !== null) requestAnimationFrame(() => seek(pausedSeek));
    });
    updatePlayer();
  }

  function trackAudio() {
    syncAudio();
    if (!audio.paused && !audio.ended) animationFrame = requestAnimationFrame(trackAudio);
  }
  audio.addEventListener('play', () => {
    cancelAnimationFrame(animationFrame);
    updatePlayer();
    trackAudio();
  });
  audio.addEventListener('pause', () => { cancelAnimationFrame(animationFrame); setActive(-1); updatePlayer(); });
  audio.addEventListener('seeked', () => {
    syncAudio();
  });
  audio.addEventListener('timeupdate', syncAudio);
  audio.addEventListener('ended', () => { cancelAnimationFrame(animationFrame); resumePage = null; setActive(-1); updatePlayer(); });
  let stallTimeout;
  function monitorStream() {
    if (usingCopy || audio.src !== streamSource) return;
    clearTimeout(stallTimeout);
    stallTimeout = setTimeout(() => {
      if (playbackActive() && (audio.seeking || audio.readyState < 3)) fallback();
    }, 8000);
  }
  audio.addEventListener('waiting', monitorStream);
  audio.addEventListener('stalled', monitorStream);
  audio.addEventListener('playing', () => clearTimeout(stallTimeout));
  audio.addEventListener('error', () => {
    if (audio.src === streamSource) {
      fallback();
      return;
    }
    if (player.hasAttribute('data-playing') && !player.hasAttribute('aria-busy')) {
      pausePlayback(true);
      toast('Ses kaydı açılamadı. Yeniden deneyebilirsin.');
    }
  });

  // Translated paragraphs can run over a page break. Keep opening quotation
  // marks with the first word of the next page, and punctuation with the last.
  function pageFragment(index, page) {
    const {text} = data.sentences[index];
    const ids = sentenceWords[index];
    const first = ids.findIndex(id => words[id].page === page);
    const after = ids.findIndex(id => words[id].page > page);
    const boundary = position => text.slice(0, words[ids[position]].startOffset).search(/\S*$/u);
    const start = first > 0 ? boundary(first) : 0;
    const end = after >= 0 ? boundary(after) : text.length;
    return {start, end, text: text.slice(start, end).trim(), ids: ids.slice(first, after >= 0 ? after : ids.length)};
  }

  function renderTextPage(page) {
    const text = $('#syncedText');
    text.lang = language;
    text.replaceChildren();
    const indexes = data.sentences.flatMap((sentence, index) =>
      sentence.rects.some(rect => rect.page === page) ? [index] : []);
    let paragraph = -1;
    let container;
    for (const index of indexes) {
      const sentence = data.sentences[index];
      if (sentence.paragraph !== paragraph) {
        container = document.createElement('p');
        text.append(container);
        paragraph = sentence.paragraph;
      }
      const part = pageFragment(index, page);
      if (!hasAudio) {
        container.append(part.text, ' ');
        continue;
      }
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'synced-sentence';
      button.dataset.audioSentence = index;
      let offset = part.start;
      for (const wordIndex of part.ids) {
        const word = words[wordIndex];
        button.append(sentence.text.slice(offset,word.startOffset));
        const span = document.createElement('span');
        span.className = 'synced-word';
        span.dataset.audioWord = wordIndex;
        span.textContent = sentence.text.slice(word.startOffset,word.endOffset);
        span.classList.toggle('is-audio-current',wordIndex === activeWord);
        window.alphabetMode?.decorateText(span, wordIndex);
        button.append(span);
        offset = word.endOffset;
      }
      button.append(sentence.text.slice(offset, part.end).trimEnd());
      button.title = 'Sözcük seçerek buradan dinle';
      button.onclick = event => {
        const selectedWord = event.target.closest('[data-audio-word]');
        if (!selectedWord) return part.start ? listenWord(part.ids[0]) : listen(index);
        listenWord(Number(selectedWord.dataset.audioWord));
        window.alphabetMode?.onWord(Number(selectedWord.dataset.audioWord), selectedWord);
      };
      container.append(button, ' ');
    }
    text.style.setProperty('--story-size', textSize + 'px');
  }

  function syncedReading() {
    showDialog($('#readingModeLabel').textContent);
    textView = true;
    body.innerHTML = `
      <p class="tool-instruction">${hasAudio ? "Dinlemeye başlamak için bir sözcüğe dokun." : "Bu dili şimdilik metin olarak okuyabilirsin."}</p>
      <div class="story-controls">
        <label for="syncPage">Sayfa</label>
        <select id="syncPage">${[...new Set(words.map(word => word.page))].map(page => `<option value="${page}">${escapeHTML(pageName(page))}</option>`).join('')}</select>
        <button id="syncTextSmaller" aria-label="Metni küçült">A−</button>
        <button id="syncTextLarger" aria-label="Metni büyüt">A+</button>
      </div>
      <div class="story-controls" ${hasAudio ? "" : "hidden"}><button id="toggleSyncedAudio" type="button"></button><button id="stopSyncedAudio" type="button">Durdur</button></div>
      <div id="syncedText"></div>`;
    const select = $('#syncPage');
    select.value = selectedReadingPage();
    select.onchange = () => {
      const page = Number(select.value);
      jump(page);
      renderTextPage(page);
    };
    const resize = value => {
      textSize = Math.min(31, Math.max(15, value));
      $('#syncedText').style.setProperty('--story-size', textSize + 'px');
      $('#syncTextSmaller').disabled = textSize === 15;
      $('#syncTextLarger').disabled = textSize === 31;
    };
    $('#syncTextSmaller').onclick = () => resize(textSize - 2);
    $('#syncTextLarger').onclick = () => resize(textSize + 2);
    $('#toggleSyncedAudio').onclick = () => {
      if (playbackActive()) {
        pausePlayback();
        return;
      }
      if (audio.currentTime > 0 && !audio.ended && resumePage === current() && selectedReadingPage() === Number(select.value)) {
        playFrom(null);
        return;
      }
      listenPage(Number(select.value));
    };
    $('#stopSyncedAudio').onclick = () => pausePlayback(true);
    renderTextPage(Number(select.value));
    resize(textSize);
    updatePlayer();
    body.querySelector('.is-audio-current')?.scrollIntoView({block:'nearest'});
  }

  function paragraphReading() {
    showDialog('Paragraftan dinle');
    const selectedPage = selectedReadingPage();
    const pages = new Set(data.sentences.flatMap(sentence => sentence.rects.map(rect => rect.page)));
    pages.add(selectedPage);
    body.innerHTML = `
      <p class="tool-instruction">Dinlemek istediğin paragrafı seç. Seslendirme seçtiğin yerden başlayıp devam eder.</p>
      <div class="story-controls">
        <label for="paragraphPage">Sayfa</label>
        <select id="paragraphPage">${[...pages].sort((a, b) => a - b).map(page =>
          `<option value="${page}">${escapeHTML(pageName(page))}</option>`).join('')}</select>
      </div>
      <div id="paragraphChoices" class="paragraph-choices" aria-live="polite"></div>`;
    const select = $('#paragraphPage');
    const render = () => {
      const page = Number(select.value);
      const groups = new Map();
      data.sentences.forEach((sentence, index) => {
        if (!sentence.rects.some(rect => rect.page === page)) return;
        const part = pageFragment(index, page);
        if (!groups.has(sentence.paragraph)) {
          groups.set(sentence.paragraph, {index, continued: part.start > 0, firstWord: part.ids[0], sentences: []});
        }
        groups.get(sentence.paragraph).sentences.push(part.text);
      });
      const choices = $('#paragraphChoices');
      choices.replaceChildren();
      if (!groups.size) {
        const empty = document.createElement('p');
        empty.textContent = 'Bu sayfada seslendirilecek paragraf yok. Sayfa listesinden başka bir sayfa seçebilirsin.';
        choices.append(empty);
        return;
      }
      let number = 0;
      for (const {index, continued, firstWord, sentences} of groups.values()) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'paragraph-choice';
        button.dataset.paragraphSentence = index;
        const title = document.createElement('strong');
        const continuation = continued || (index > 0 && data.sentences[index - 1].paragraph === data.sentences[index].paragraph);
        title.textContent = `${++number}. paragraf${continuation ? ' (devamı)' : ''}`;
        const preview = document.createElement('span');
        preview.className = 'paragraph-preview';
        preview.lang = language;
        preview.textContent = sentences.join(' ');
        const action = document.createElement('span');
        action.className = 'paragraph-play';
        action.textContent = 'Buradan dinle →';
        button.append(title, preview, action);
        button.onclick = () => { dialog.close(); continued ? listenWord(firstWord) : listen(index); };
        choices.append(button);
      }
    };
    select.value = selectedPage;
    select.onchange = render;
    render();
  }
  if (hasAudio) document.addEventListener('openparagraphreading', paragraphReading);
  document.addEventListener('opensyncedreading', syncedReading);
  dialog.addEventListener('close', () => { textView = false; });

  function wordCard(term, occurrence) {
    const entry = glossary.find(word => word.id === term);
    showDialog(entry.word);
    const definition = document.createElement('p');
    definition.textContent = entry.definition;
    const quote = document.createElement('blockquote');
    quote.textContent = data.sentences[occurrence.sentence].text;
    const actions = document.createElement('div');
    actions.className = 'story-controls';
    const listenButton = document.createElement('button');
    listenButton.textContent = 'Cümleyi dinle';
    listenButton.onclick = () => { dialog.close(); listen(occurrence.sentence); };
    if (hasAudio) actions.append(listenButton);
    const stop = stops.find(item => item.term === term);
    if (stop) {
      const discovery = document.createElement('button');
      discovery.textContent = 'Harf durağını aç';
      discovery.onclick = () => letterCard(stop);
      actions.append(discovery);
    }
    body.append(definition, quote, actions);
  }

  function connectLetterMotion(stop) {
    const phase = $('#letterPhase');
    const tiles = $('#letterTiles');
    const button = $('#playLetterMotion');
    const message = $('#letterMotionStatus');
    const pairs = [[stop.tr,stop.az],[stop.az,stop.common]];
    const reducedMotion = matchMedia('(prefers-reduced-motion:reduce)');
    let run = 0;
    phase.value = stop.az === stop.common ? '0' : '1';
    const render = () => {
      run++;
      tiles.getAnimations({subtree:true}).forEach(animation => animation.cancel());
      const [from,to] = pairs[Number(phase.value)];
      tiles.replaceChildren();
      tiles.setAttribute('role','img');
      tiles.setAttribute('aria-label',from+' yazımından '+to+' yazımına dönüşüm');
      Array.from(from).forEach((character,index) => {
        const tile = document.createElement('span');
        tile.className = 'letter-tile';
        tile.textContent = character;
        tile.classList.toggle('letter-changed',character !== Array.from(to)[index]);
        tiles.append(tile);
      });
      button.disabled = from === to;
      button.textContent = 'Dönüşümü göster';
      message.textContent = from === to ? 'Bu örnekte iki yazım aynıdır.' : '';
    };
    phase.onchange = render;
    button.onclick = async () => {
      const request = ++run;
      tiles.getAnimations({subtree:true}).forEach(animation => animation.cancel());
      const [from,to] = pairs[Number(phase.value)];
      const before = Array.from(from);
      const after = Array.from(to);
      button.disabled = true;
      message.textContent = '';
      tiles.querySelectorAll('.letter-tile').forEach((tile,index) => { tile.textContent = before[index]; });
      await Promise.all([...tiles.children].map(async (tile,index) => {
        if (before[index] === after[index]) return;
        try {
          if (!reducedMotion.matches) {
            await tile.animate([{transform:'rotateX(0deg)',opacity:1},{transform:'rotateX(90deg)',opacity:.2}],
              {duration:150,easing:'ease-in',fill:'forwards'}).finished;
          }
          if (request !== run || !tile.isConnected) return;
          tile.textContent = after[index] || '';
          if (!reducedMotion.matches) {
            await tile.animate([{transform:'rotateX(-90deg)',opacity:.2},{transform:'rotateX(0deg)',opacity:1}],
              {duration:150,easing:'ease-out',fill:'forwards'}).finished;
          }
        } catch { /* Changing the selected writing system cancels the prior animation. */ }
      }));
      if (request !== run || !button.isConnected) return;
      tiles.getAnimations({subtree:true}).forEach(animation => animation.cancel());
      button.disabled = false;
      button.textContent = 'Yeniden göster';
      message.textContent = from+' → '+to;
    };
    render();
  }

  function letterCard(stop) {
    showDialog('Harf durağı · ' + stop.focus);
    body.innerHTML = `
      <div class="letter-comparison">
        <div><small>Türkiye Türkçesi</small><strong>${escapeHTML(stop.tr)}</strong></div>
        <div><small>Azerbaycan Türkçesi</small><strong lang="az">${escapeHTML(stop.az)}</strong></div>
        <div><small>Ortak alfabe çevriyazısı</small><strong>${escapeHTML(stop.common)}</strong></div>
      </div>
      <p>${escapeHTML(stop.note)}</p>
      <section class="letter-motion" aria-label="Harf dönüşümü">
        <label for="letterPhase">Yazım geçişi</label>
        <select id="letterPhase"><option value="0">Türkiye Türkçesi – Azerbaycan Türkçesi</option><option value="1">Azerbaycan Türkçesi – ortak alfabe</option></select>
        <div id="letterTiles" class="letter-tiles"></div>
        <div class="story-controls"><button id="playLetterMotion" type="button">Dönüşümü göster</button></div>
        <p id="letterMotionStatus" role="status"></p>
      </section>
      <form id="letterQuiz">
        <fieldset><legend>${escapeHTML(stop.question)}</legend>
          ${stop.options.map((option,index) => `<label><input name="letterAnswer" type="radio" required value="${index}"> ${escapeHTML(option)}</label>`).join('')}
        </fieldset>
        <div class="story-controls"><button type="submit">Kontrol et</button><button id="saveDiscovery" type="button" hidden>Keşif kartımı kaydet</button></div>
      </form>
      <p id="discoveryStatus" role="status">${discoveries.includes(stop.id) ? 'Bu kart keşif defterinde kayıtlı.' : ''}</p>
      <div class="story-controls"><button id="showStopPage">Kitapta gör</button><button id="showAllStops">Bütün harf durakları</button></div>
      <details><summary>Örneğin kaynağı</summary><p>Azerbaycan Türkçesi metni ve ortak alfabe çevriyazısı, kaynak hikâyenin dil sürümünden alınmıştır.</p><a href="${data.sources.story}" target="_blank" rel="noopener">Kaynak hikâye</a> · <a href="${data.sources.alphabet}" target="_blank" rel="noopener">TDK ortak alfabe açıklaması</a></details>`;
    connectLetterMotion(stop);
    $('#letterQuiz').onsubmit = event => {
      event.preventDefault();
      const correct = Number(new FormData(event.currentTarget).get('letterAnswer')) === stop.answer;
      $('#discoveryStatus').textContent = correct ? 'Doğru. Keşif kartını defterine ekleyebilirsin.' : 'Üç yazımı yeniden karşılaştır ve bir daha dene.';
      $('#saveDiscovery').hidden = !correct;
    };
    $('#saveDiscovery').onclick = () => {
      const next = [...new Set([...discoveries, stop.id])];
      try {
        localStorage.setItem(discoveriesKey, JSON.stringify(next));
        discoveries = next;
        $('#discoveryStatus').textContent = 'Keşif kartın kaydedildi.';
        $('#saveDiscovery').hidden = true;
      } catch {
        $('#discoveryStatus').textContent = 'Tarayıcı kayda izin vermiyor. Bu kartı kaydedemedik.';
      }
    };
    $('#showStopPage').onclick = () => { dialog.close(); jump(stop.page); };
    $('#showAllStops').onclick = letterStops;
  }

  function letterStops() {
    showDialog('Harf durakları');
    body.innerHTML = `<p>${discoveries.length} / ${stops.length} keşif kartı kaydedildi.</p><div class="letter-stop-list">${stops.map(stop =>
      `<button type="button" data-letter-card="${stop.id}"><strong>${escapeHTML(stop.tr)} · ${escapeHTML(stop.focus)}</strong><span>${stop.page}. sayfa · ${discoveries.includes(stop.id) ? 'Kaydedildi' : 'Keşfet'}</span></button>`).join('')}</div>`;
    body.querySelectorAll('[data-letter-card]').forEach(button => {
      button.onclick = () => letterCard(stops.find(stop => stop.id === button.dataset.letterCard));
    });
  }
  document.addEventListener('openletterstops', letterStops);
  document.addEventListener('notespanelready', () => {
    if (!discoveries.length) return;
    const heading = document.createElement('h3');
    heading.textContent = 'Keşif kartlarım';
    const list = document.createElement('div');
    list.className = 'story-controls';
    for (const stop of stops.filter(item => discoveries.includes(item.id))) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = stop.tr + ' · ' + stop.focus;
      button.onclick = () => letterCard(stop);
      list.append(button);
    }
    body.append(heading, list);
  });

  if (hasAudio) {
    pageWords.forEach((indexes, page) => {
      if (indexes.length) $(`.pdf-page[data-index="${page}"]`).classList.add('spoken-page');
    });
    words.forEach((word,index) => {
      const highlight = document.createElement('span');
      highlight.className = 'pdf-audio-highlight';
      highlight.dataset.audioWord = index;
      rectangle(highlight, word.rect);
      $(`.pdf-page[data-index="${word.page}"]`).append(highlight);
    });
  }

  occurrences.forEach((occurrence, index) => {
    const entry = glossary.find(word => word.id === occurrence.term);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'pdf-term';
    button.dataset.term = entry.id;
    button.setAttribute('aria-label', occurrence.text + ', anlamını göster');
    button.title = entry.word + (hasAudio ? ' · Buradan dinle' : ' · Anlamını gör');
    rectangle(button, occurrence.rect);
    button.dataset.wordOccurrence = index;
    $(`.pdf-page[data-index="${occurrence.page}"]`).append(button);
  });

  stops.forEach(stop => {
    const occurrence = occurrences.find(item => item.term === stop.term);
    const page = $(`.pdf-page[data-index="${stop.page}"]`);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'pdf-letter-stop';
    button.dataset.letterStop = stop.id;
    button.textContent = stop.focus;
    button.title = 'Harf durağı · ' + stop.tr;
    button.setAttribute('aria-label', stop.tr + ', harf durağını aç');
    button.style.top = Math.max(5, occurrence.rect[1] - 1) + '%';

    page.append(button);
  });

  // A tap on an underlined word also starts narration. Keep its definition
  // available without covering the passage with a dialog as the voice starts.
  const meaning = document.createElement('button');
  meaning.type = 'button';
  meaning.className = 'word-meaning';
  meaning.hidden = true;
  $('.reader-frame').append(meaning);
  function hideMeaning() { meaning.hidden = true; }
  flip.on('flip', hideMeaning);
  function offerMeaning(occurrence) {
    const entry = glossary.find(item => item.id === occurrence.term);
    meaning.textContent = entry.word + ' · Anlamını gör';
    meaning.hidden = false;
    meaning.onclick = () => {
      hideMeaning();
      wordCard(occurrence.term, occurrence);
    };
  }

  // Use the original pointer position. Mobile browsers can snap a click to a
  // nearby glossary button. Ignore a drag, long press, pinch or page turn.
  const pages = $('#book');
  let press = null;
  pages.addEventListener('pointerdown', event => {
    press = null;
    hideMeaning();
    const page = event.target.closest('.spoken-page');
    if (!page || !event.isPrimary || event.button !== 0 ||
        event.target.closest('button:not(.pdf-term),a,input') ||
        !['read','fold_corner'].includes(flip.getState())) return;
    const {clientX:x, clientY:y, pointerType, timeStamp} = event;
    const index = wordAt(page, x, y, pointerType === 'touch' ? 5 : 1.5);
    if (index !== null) press = {index, x, y, timeStamp};
  }, true);
  pages.addEventListener('pointercancel', () => { press = null; }, true);
  pages.addEventListener('pointermove', event => {
    if (press && Math.hypot(event.clientX - press.x, event.clientY - press.y) > 8) press = null;
  }, true);
  pages.addEventListener('click', event => {
    const tap = press;
    press = null;
    const stop = event.target.closest('.pdf-letter-stop');
    if (stop) {
      letterCard(stops.find(item => item.id === stop.dataset.letterStop));
      return;
    }
    const term = event.target.closest('.pdf-term');
    if (term && (!hasAudio || event.detail === 0)) {
      const occurrence = occurrences[Number(term.dataset.wordOccurrence)];
      wordCard(occurrence.term, occurrence);
      return;
    }
    if (!tap || event.timeStamp - tap.timeStamp > 550 || event.button !== 0 ||
        !window.getSelection().isCollapsed || !['read','fold_corner'].includes(flip.getState()) ||
        !onScreen(words[tap.index].page)) return;
    listenWord(tap.index);
    window.alphabetMode?.onWord(tap.index);
    const word = words[tap.index];
    const occurrence = occurrences.find(item => item.page === word.page &&
      item.rect[0] === word.rect[0] && item.rect[1] === word.rect[1]);
    if (occurrence) offerMeaning(occurrence);
  });

  for (const event of ['mousedown', 'touchstart', 'pointerdown']) {
    $('#book').addEventListener(event, e => {
      if (e.target.closest('.pdf-term,.pdf-letter-stop')) e.stopPropagation();
    }, {capture: true, passive: true});
  }
})();
